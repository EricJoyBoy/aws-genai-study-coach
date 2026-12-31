"""Loopback-only API and static frontend. No AWS credentials or remote calls."""

from contextlib import asynccontextmanager
from datetime import UTC, datetime
import json
import os
from pathlib import Path
from threading import RLock

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import ValidationError
from starlette.middleware.trustedhost import TrustedHostMiddleware

from . import backup, study, vault
from .storage import database, migrate

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_VAULT = Path.home() / "Documents/Obsidian Vault/AWS-Generative-AI-Resources/obsidian-vault"


def utcnow():
    return datetime.now(UTC)


class NotePatch(study.Model):
    read: bool | None = None
    favorite: bool | None = None
    opened: bool = False


class Reconcile(study.Model):
    id: study.Key
    target: study.Key


def read_content(content):
    tasks = json.loads((content / "tasks.json").read_text(encoding="utf-8"))
    candidates = json.loads((content / "questions.json").read_text(encoding="utf-8"))
    questions, excluded = {}, {}
    for item in candidates:
        try:
            q = study.Question.model_validate(item)
        except ValidationError:
            excluded[item.get("id", "?")] = "In revisione o non verificata"
            continue
        if q.id in questions or q.selected is not None:
            raise ValueError(f"Domanda non valida o duplicata: {q.id}")
        questions[q.id] = q
    return tasks, questions, excluded


def create_app(*, data_dir=None, vault_path=None, content_dir=None, clock=utcnow):
    load_dotenv(ROOT / ".env")
    data = Path(data_dir or os.environ.get("DATA_DIR", ROOT / "data")).expanduser()
    source = Path(vault_path or os.environ.get("VAULT_PATH") or DEFAULT_VAULT).expanduser()
    content = Path(content_dir or ROOT / "content")
    path = data / "study.db"
    lock = RLock()

    def refresh():
        with lock:
            tasks, questions, excluded = read_content(content)
            try:
                scanned = vault.files(source.resolve())
            except (OSError, UnicodeError):
                error = "Impossibile leggere il vault. Controlla i permessi e la codifica UTF-8."
            except ValueError as exc:
                error = str(exc)
            else:
                error = None
            with database(path, write=True) as db:
                if not error:
                    vault.reindex(db, scanned, tasks)
                study.register_sources(db, questions)
                report = vault.link_report(db)
            app.state.bank = questions
            app.state.excluded = excluded
            app.state.report = report
            app.state.error = error

    @asynccontextmanager
    async def lifespan(app):
        migrate(path)
        refresh()
        yield

    app = FastAPI(title="AWS GenAI Study Coach", lifespan=lifespan,
                  docs_url=None, redoc_url=None, openapi_url=None)
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1", "localhost"])

    @app.middleware("http")
    async def protect_local_files(request: Request, call_next):
        origin = request.headers.get("origin")
        if request.url.path.startswith("/api/"):
            if origin and origin != "http://" + request.headers.get("host", ""):
                return JSONResponse({"detail": "Origine non consentita."}, status_code=403)
            if request.headers.get("sec-fetch-site") == "cross-site":
                return JSONResponse({"detail": "Accesso solo locale."}, status_code=403)
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["X-Frame-Options"] = "DENY"
        if request.url.path.startswith("/api/"):
            response.headers["Cache-Control"] = "no-store"
        else:
            response.headers["Content-Security-Policy"] = (
                "default-src 'self'; connect-src 'self'; "
                "script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; "
                "img-src 'self' data:; font-src 'self' data:; object-src 'none'; "
                "frame-src 'none'; frame-ancestors 'none'; base-uri 'none'"
            )
        return response

    @app.exception_handler(RequestValidationError)
    async def invalid_input(request, exc):
        detail = ("Backup non valido o versione non supportata."
                  if request.url.path == "/api/restore" else "Richiesta non valida.")
        return JSONResponse({"detail": detail}, status_code=422)

    @app.get("/api/health")
    def health():
        with database(path) as db:
            total = db.execute("SELECT count(*) FROM notes WHERE active").fetchone()[0]
        return {"ok": True, "notes": total, "error": app.state.error}

    @app.get("/api/state")
    def state():
        with lock, database(path) as db:
            bank, suspended = study.available(db, app.state.bank)
            return {**vault.overview(db), **app.state.report, "error": app.state.error,
                    "suspended": {**app.state.excluded, **suspended},
                    "questions": study.summaries(db, bank, clock()),
                    "history": [s.public() for s in study.sessions(db)]}

    @app.post("/api/refresh")
    def reload_notes():
        refresh()
        if app.state.error:
            raise HTTPException(409, app.state.error)
        return {"ok": True}

    @app.get("/api/search")
    def search(q: str = Query(max_length=250)):
        with database(path) as db:
            return {"ids": vault.search(db, q)}

    @app.get("/api/notes/{key}")
    def get_note(key: str):
        with database(path) as db:
            row = db.execute("SELECT body FROM notes WHERE active AND id=?", (key,)).fetchone()
        if not row:
            raise HTTPException(404, "Nota non trovata.")
        return {"body": row["body"]}

    @app.post("/api/notes/{key}")
    def patch_note(key: str, patch: NotePatch):
        with database(path, write=True) as db:
            changed = db.execute("""
                UPDATE notes SET read=coalesce(?,read), favorite=coalesce(?,favorite),
                                 opened=coalesce(?,opened) WHERE active AND id=?
            """, (patch.read, patch.favorite,
                  clock().isoformat() if patch.opened else None, key))
            if not changed.rowcount:
                raise HTTPException(404, "Nota non trovata.")
        return {"ok": True}

    @app.post("/api/reconcile")
    def reconcile(selection: Reconcile):
        with database(path, write=True) as db:
            archived = db.execute("SELECT * FROM notes WHERE NOT active AND id=?",
                                  (selection.id,)).fetchone()
            if not archived:
                raise HTTPException(404, "Nota archiviata non trovata.")
            updated = db.execute("""
                UPDATE notes SET read=read OR ?,favorite=favorite OR ?,
                  opened=CASE WHEN opened IS NULL OR opened<? THEN ? ELSE opened END
                WHERE active AND id=?
            """, (archived["read"], archived["favorite"], archived["opened"],
                  archived["opened"], selection.target))
            if not updated.rowcount:
                raise HTTPException(404, "Nota di destinazione non trovata.")
            db.execute("DELETE FROM notes WHERE id=?", (selection.id,))
        return {"ok": True}

    @app.post("/api/sessions")
    def start_session(request: study.NewSession):
        with lock, database(path, write=True) as db:
            bank, _ = study.available(db, app.state.bank)
            return study.start(db, bank, request, clock())

    @app.post("/api/sessions/{key}/answer")
    def submit(key: str, request: study.Answer):
        with database(path, write=True) as db:
            return study.submit(db, key, request, clock())

    @app.post("/api/cards/{key}")
    def rate(key: str, request: study.RatingInput):
        with lock, database(path, write=True) as db:
            bank, _ = study.available(db, app.state.bank)
            if key not in bank:
                raise HTTPException(404, "Carta non disponibile.")
            return study.review(db, study.Review(id=key, rating=request.rating, at=clock()))

    @app.get("/api/backup")
    def export_backup(response: Response):
        response.headers["Content-Disposition"] = 'attachment; filename="study-coach.json"'
        with database(path) as db:
            return backup.export(db, clock())

    @app.post("/api/restore")
    def restore_backup(payload: backup.Backup):
        with lock, database(path, write=True) as db:
            backup.restore(db, payload, app.state.bank)
        return {"ok": True}

    static = ROOT / "frontend/out"
    if static.is_dir():
        app.mount("/", StaticFiles(directory=static, html=True))
    return app


app = create_app()
