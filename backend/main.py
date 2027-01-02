"""Loopback-only API and static frontend. Bedrock is opt-in per process."""

from contextlib import asynccontextmanager
from datetime import UTC, datetime
from hashlib import sha256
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

from . import backup, coaching, guides, library, passages, sources, study, tutor, vault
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
            excluded[item.get("id", "?")] = "Under review or unverified"
            continue
        if q.id in questions or q.selected is not None:
            raise ValueError(f"Invalid or duplicate question {q.id}")
        questions[q.id] = q
    return tasks, questions, excluded


def create_app(*, data_dir=None, vault_path=None, content_dir=None, clock=utcnow, demo=False):
    load_dotenv(ROOT / ".env")
    data = Path(data_dir or os.environ.get("DATA_DIR", ROOT / "data")).expanduser()
    source = Path(vault_path or os.environ.get("VAULT_PATH") or DEFAULT_VAULT).expanduser()
    content = Path(content_dir or ROOT / "content")
    path = data / "study.db"
    lock = RLock()

    def refresh():
        with lock:
            tasks, questions, excluded = read_content(content)
            skills = {(task["id"], skill) for task in tasks for skill in task["skills"]}
            catalog, guide_error = guides.load(
                content, skills, questions, getattr(app.state, "catalog", None))
            scanned = None
            try:
                scanned = vault.files(source.resolve())
            except (OSError, UnicodeError):
                error = "Couldn’t read the vault. Check file permissions and UTF-8 encoding."
            except ValueError as exc:
                error = str(exc)
            else:
                error = None
            with database(path, write=True) as db:
                index = library.build(db, content, scanned, tasks, questions)
                refs = sources.references(index, questions, content)
                cards = guides.resolve(catalog, questions, skills, index)
                study.register_sources(db, questions)
            previous = getattr(app.state, "passages", None)
            app.state.passages = passages.Passages(index, cards, refs)
            if previous:
                previous.db.close()
            app.state.index = index
            app.state.refs = refs
            app.state.catalog = catalog
            app.state.guides = cards
            app.state.guide_error = guide_error
            app.state.bank = questions
            app.state.coaching = coaching.load(content, questions)
            app.state.excluded = excluded
            app.state.error = error

    @asynccontextmanager
    async def lifespan(app):
        migrate(path)
        refresh()
        try:
            yield
        finally:
            app.state.passages.db.close()

    app = FastAPI(title="AWS GenAI Study Coach", lifespan=lifespan,
                  docs_url=None, redoc_url=None, openapi_url=None)
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1", "localhost"])

    @app.middleware("http")
    async def protect_local_files(request: Request, call_next):
        origin = request.headers.get("origin")
        if request.url.path.startswith("/api/"):
            if origin and origin != "http://" + request.headers.get("host", ""):
                return JSONResponse({"detail": "Origin not allowed."}, status_code=403)
            if request.headers.get("sec-fetch-site") == "cross-site":
                return JSONResponse({"detail": "Local access only."}, status_code=403)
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
        detail = ("Invalid backup or unsupported version."
                  if request.url.path == "/api/restore" else "Invalid request.")
        return JSONResponse({"detail": detail}, status_code=422)

    @app.get("/api/health")
    def health():
        with database(path) as db:
            total = db.execute("SELECT count(*) FROM notes WHERE active").fetchone()[0]
        return {"ok": True, "notes": total, "error": app.state.error}

    def guide_payload(bank):
        return {"guides": guides.visible(app.state.guides, bank),
                "guideError": app.state.guide_error}

    @app.get("/api/guides")
    def get_guides():
        with lock, database(path) as db:
            bank, _ = study.available(db, app.state.bank)
            return guide_payload(bank)

    @app.get("/api/state")
    def state():
        with lock, database(path) as db:
            bank, suspended = study.available(db, app.state.bank)
            info = vault.overview(db)
            for note in info["notes"]:
                if note["path"] in app.state.index.lessons:
                    note["lesson"] = app.state.index.lessons[note["path"]]
                if note["path"] in app.state.index.corrected:
                    note["corrected"] = True
                refs = sources.visible(app.state.refs.get(note["id"], []), suspended)
                note["sources"] = sorted({r["status"] for r in refs})
            return {**info, **app.state.index.report, **guide_payload(bank), "error": app.state.error,
                    "demo": demo, "coach": coaching.summary(db, app.state.coaching, bank, clock()),
                    "catalogSize": len(app.state.bank),
                    "catalogSkills": sorted({q.skill for q in app.state.bank.values()}),
                    "suspended": {**app.state.excluded, **suspended},
                    "questions": study.summaries(db, bank, clock()),
                    "history": [s.public(app.state.bank) for s in study.sessions(db)]}

    @app.post("/api/refresh")
    def reload_notes():
        refresh()
        if app.state.error:
            raise HTTPException(409, app.state.error)
        return {"ok": True, "guideError": app.state.guide_error}

    @app.get("/api/search")
    def search(q: str = Query(max_length=250)):
        with lock, database(path) as db:
            ids = vault.search(db, q)
            index = app.state.index
        return {"ids": ids, "hits": {key: index.hit(key, q) for key in ids}}

    @app.get("/api/notes/{key}")
    def get_note(key: str):
        with lock, database(path) as db:
            index = app.state.index
            if key not in index.rows:
                raise HTTPException(404, "Note not found.")
            _, suspended = study.available(db, app.state.bank)
            refs = sources.visible(app.state.refs.get(key, []), suspended)
            ids = [card["id"] for card in app.state.guides
                   if any(b["noteId"] == key for b in card["bindings"])]
            body = index.rows[key]["body"]
            return {"body": body, "version": sha256(body.encode()).hexdigest(), **index.context(key),
                    "references": refs, "guideIds": ids}

    @app.post("/api/notes/{key}")
    def patch_note(key: str, patch: NotePatch):
        with database(path, write=True) as db:
            changed = db.execute("""
                UPDATE notes SET read=coalesce(?,read), favorite=coalesce(?,favorite),
                                 opened=coalesce(?,opened) WHERE active AND id=?
            """, (patch.read, patch.favorite,
                  clock().isoformat() if patch.opened else None, key))
            if not changed.rowcount:
                raise HTTPException(404, "Note not found.")
        return {"ok": True}

    @app.post("/api/reconcile")
    def reconcile(selection: Reconcile):
        with database(path, write=True) as db:
            archived = db.execute("SELECT * FROM notes WHERE NOT active AND id=?",
                                  (selection.id,)).fetchone()
            if not archived:
                raise HTTPException(404, "Archived note not found.")
            updated = db.execute("""
                UPDATE notes SET read=read OR ?,favorite=favorite OR ?,
                  opened=CASE WHEN opened IS NULL OR opened<? THEN ? ELSE opened END
                WHERE active AND id=?
            """, (archived["read"], archived["favorite"], archived["opened"],
                  archived["opened"], selection.target))
            if not updated.rowcount:
                raise HTTPException(404, "Destination note not found.")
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
            return study.submit(db, key, request, clock(), app.state.bank)

    @app.post("/api/cards/{key}")
    def rate(key: str, request: study.RatingInput):
        with lock, database(path, write=True) as db:
            bank, _ = study.available(db, app.state.bank)
            if key not in bank:
                raise HTTPException(404, "Card unavailable.")
            return study.review(db, study.Review(id=key, rating=request.rating, at=clock()))

    @app.get("/api/backup")
    def export_backup(response: Response):
        response.headers["Content-Disposition"] = 'attachment; filename="study-coach.json"'
        with database(path) as db:
            return backup.export(db, clock())

    @app.post("/api/restore")
    def restore_backup(payload: backup.Backup | backup.BackupV2):
        with lock, database(path, write=True) as db:
            backup.restore(db, payload, app.state.bank)
            bank, _ = study.available(db, app.state.bank)
            coaching.restore(db, getattr(payload, "coach", None), app.state.coaching, bank)
        return {"ok": True}

    coaching.mount(app, database, path, lock, clock)
    tutor.mount(app, database, path, lock, demo=demo)
    static = ROOT / "frontend/out"
    if static.is_dir():
        app.mount("/", StaticFiles(directory=static, html=True))
    return app


app = create_app()
