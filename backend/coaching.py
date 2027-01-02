"""Guided exercises and independent checks. All writes run inside BEGIN IMMEDIATE."""
from collections import Counter
from dataclasses import dataclass
from datetime import timedelta
import json
from typing import Literal
from uuid import uuid4

from fastapi import HTTPException
from pydantic import AwareDatetime, Field, model_validator

from . import study
from .study import Model, Key, Text


class Lesson(Model):
    id: Key
    version: int
    title: Text
    prompt: Text
    hints: tuple[Text, Text]
    recover: dict[Key, Text]
    criteria: tuple[Text, Text]


class Variant(Model):
    root: Key
    rootVersion: int
    reference: Key
    referenceVersion: int
    role: Literal["contrast", "check"]
    question: study.Question


@dataclass
class Catalog:
    lessons: dict[str, Lesson]
    cases: dict[str, Variant]
    warnings: list[str]

    def available(self, bank):
        return {key: v.question for key, v in self.cases.items()
                if v.root in bank and v.reference in bank}

    def item(self, key, bank):
        return bank.get(key) or self.available(bank).get(key)


def load(content, bank):
    catalog = Catalog({}, {}, [])

    def rows(name):
        path = content / name
        if not path.exists():
            return
        try:
            records = json.loads(path.read_text(encoding="utf-8"))
            if not isinstance(records, list):
                raise ValueError()
        except (ValueError, OSError):
            catalog.warnings.append(f"Could not read {name}.")
            return
        ids = Counter(r["id"] for r in records if isinstance(r, dict) and isinstance(r.get("id"), str))
        for n, r in enumerate(records, 1):
            if isinstance(r, dict) and isinstance(r.get("id"), str) and ids[r["id"]] == 1:
                yield n, r
            else:
                catalog.warnings.append(f"Invalid or duplicate ID in {name}, entry {n}.")

    for n, row in rows("coaching.json"):
        try:
            lesson = Lesson.model_validate(row)
            q = bank[lesson.id]
            if lesson.version != q.version or set(lesson.recover) != {o.id for o in q.options} - set(q.correct):
                raise ValueError()
            catalog.lessons[q.id] = lesson
        except (KeyError, ValueError):
            catalog.warnings.append(f"Guided lesson {n} needs review.")
    for n, row in rows("coach-cases.json"):
        try:
            fields = {k: row.pop(k) for k in ("root", "reference", "rootVersion", "referenceVersion", "role")}
            ref, root = bank[fields["reference"]], catalog.lessons[fields["root"]]
            if (root.version != fields["rootVersion"] or ref.version != fields["referenceVersion"]
                    or row["id"] in bank or row["skill"] != bank[root.id].skill
                    or "selected" in row or "answeredAt" in row):
                raise ValueError()
            # Reuse the practice validator and grader. Never publish this as a card.
            question = study.Question(**row, task=bank[root.id].task, note=ref.note,
                                      section=ref.section, card=ref.card)
            catalog.cases[question.id] = Variant(**fields, question=question)
        except (KeyError, TypeError, ValueError):
            catalog.warnings.append(f"Coach case {n} needs review.")
    return catalog


class Attempt(Model):
    id: Key
    kind: Literal["guided", "contrast", "check", "skill", "objective", "repeat"]
    origin: Key | None = None
    root: Key
    item: Key
    version: int
    order: list[Key]
    createdAt: AwareDatetime
    choices: bool = False
    hints: int = Field(default=0, ge=0, le=2)
    draft: list[Key] = Field(default_factory=list)
    assisted: bool = False
    ended: AwareDatetime | None = None
    skipped: bool = False
    correct: bool | None = None
    revision: int = Field(default=0, ge=0)

    @model_validator(mode="after")
    def consistent(self):
        if (len(set(self.order)) != len(self.order) or len(set(self.draft)) != len(self.draft)
                or not set(self.draft) <= set(self.order) or (self.draft and not self.choices)
                or (self.hints and (self.kind != "guided" or not self.assisted))
                or (self.ended is not None) != (self.skipped or self.correct is not None)
                or (self.skipped and (self.correct is not None or self.kind != "check"))
                or (self.kind == "guided") != (self.origin is None)
                or (self.correct is not None and not self.draft)
                or (self.ended and self.ended < self.createdAt)):
            raise ValueError("Invalid attempt")
        return self


class Check(Model):
    id: Key
    root: Key
    origin: Key
    dueAt: AwareDatetime
    deferredUntil: AwareDatetime | None = None
    attempt: Key | None = None


class Progress(Model):
    attempts: list[Attempt]
    checks: list[Check]
    exposed: list[Key]

    def validate_catalog(self, catalog, bank):
        attempts = {a.id: a for a in self.attempts}
        used, open_roots, scheduled = set(), set(), set()
        if (len(attempts) != len(self.attempts) or len({c.id for c in self.checks}) != len(self.checks)
                or len(self.exposed) != len(set(self.exposed))):
            raise HTTPException(422, "Duplicate coach records.")
        for check in self.checks:
            origin = attempts.get(check.origin)
            a = attempts.get(check.attempt)
            if (not origin or origin.root != check.root or not origin.ended
                    or origin.kind not in ("guided", "contrast") or origin.skipped
                    or check.dueAt != origin.ended + timedelta(hours=168)
                    or (check.attempt and (not a or a.kind != "check" or a.root != check.root
                                           or a.origin != check.id or a.id in scheduled
                                           or a.createdAt < check.dueAt))):
                raise HTTPException(422, "Invalid independent check.")
            if a:
                scheduled.add(a.id)
            if not a or not a.ended:
                if check.root in open_roots:
                    raise HTTPException(422, "Duplicate pending check.")
                open_roots.add(check.root)
        for a in self.attempts:
            if a.kind == "check":
                if a.item in used or a.id not in scheduled:
                    raise HTTPException(422, "Invalid check attempt.")
                used.add(a.item)
            q = catalog.item(a.item, bank)
            v = catalog.cases.get(a.item)
            if (a.kind in ("check", "contrast") and v and (v.role != a.kind or v.root != a.root)
                    or a.kind not in ("check", "contrast") and v
                    or a.kind in ("check", "contrast") and a.item in bank):
                raise HTTPException(422, "Incorrect exercise type.")
            if a.ended:
                continue
            if (not q or q.version != a.version or {o.id for o in q.options} != set(a.order)
                    or len(a.draft) > len(q.correct)
                    or (a.kind == "guided" and (a.root != a.item or a.root not in catalog.lessons))
                    or (a.kind in ("check", "contrast") and not v)):
                raise HTTPException(409, "Restore requires the original coach exercise revision.")


def progress(db):
    return Progress(
        attempts=[Attempt.model_validate_json(r[0]) for r in db.execute(
            "SELECT snapshot FROM coach_attempts ORDER BY rowid")],
        checks=[Check.model_validate_json(r[0]) for r in db.execute(
            "SELECT snapshot FROM coach_checks ORDER BY rowid")],
        exposed=[r[0] for r in db.execute("SELECT id FROM coach_exposures ORDER BY id")])


def save(db, record):
    table = "coach_checks" if isinstance(record, Check) else "coach_attempts"
    db.execute(f"INSERT INTO {table} VALUES (?,?) ON CONFLICT(id) DO UPDATE SET snapshot=excluded.snapshot",
               (record.id, record.model_dump_json()))


def restore(db, data, catalog, bank):
    if data:
        data.validate_catalog(catalog, bank)
    db.execute("DELETE FROM coach_attempts")
    db.execute("DELETE FROM coach_checks")
    db.execute("DELETE FROM coach_exposures")
    if data:
        for record in [*data.attempts, *data.checks]:
            save(db, record)
        db.executemany("INSERT INTO coach_exposures VALUES (?)", [(i,) for i in data.exposed])


def reserve(root, p, catalog, bank):
    seen = {a.item for a in p.attempts} | set(p.exposed)
    return next((key for key, v in catalog.cases.items() if v.root == root and v.role == "check"
                 and key not in seen and key in catalog.available(bank)), None)


def summary(db, catalog, bank, now):
    p = progress(db)
    by_id = {a.id: a for a in p.attempts}
    checks = []
    for c in p.checks:
        a = by_id.get(c.attempt)
        if a and a.ended:
            continue
        if a:
            item = catalog.item(a.item, bank)
            ready = bool(item and a.version == item.version)
        else:
            ready = bool(reserve(c.root, p, catalog, bank))
        checks.append({"id": c.id, "origin": c.origin, "dueAt": c.dueAt, "due": now >= c.dueAt,
                       "deferred": bool(c.deferredUntil and c.deferredUntil > now),
                       "attempt": c.attempt, "available": ready})
    attempts = [{**a.model_dump(include={"id", "kind", "createdAt", "ended", "assisted",
                                          "correct", "skipped", "revision", "hints"}),
                 "title": "Independent check" if a.kind == "check" else
                 catalog.lessons[a.root].title if a.root in catalog.lessons else "Targeted practice",
                 "lesson": a.root if a.kind == "guided" else None} for a in reversed(p.attempts)]
    return {"lessons": [{"id": l.id, "title": l.title, "skill": bank[l.id].skill}
                        for l in catalog.lessons.values() if l.id in bank],
            "warnings": catalog.warnings, "checks": checks, "attempts": attempts}


class Start(Model):
    lesson: Key | None = None
    check: Key | None = None
    origin: Key | None = None
    question: Key | None = None


def find(items, key):
    for item in items:
        if item.id == key:
            return item
    raise HTTPException(404, "This activity is unavailable.")


def followup(db, request, p, catalog, bank):
    if request.question:
        session = find(study.sessions(db), request.origin)
        source = find(session.items, request.question)
        if not source.selected:
            raise HTTPException(409, "Submit the question first.")
        root = source.id
    else:
        source = find(p.attempts, request.origin)
        if source.kind != "guided" or not source.ended or source.skipped:
            raise HTTPException(409, "Finish guided practice first.")
        root = source.item
    if root not in bank or bank[root].version != source.version:
        raise HTTPException(409, "The original exercise needs review.")
    for a in p.attempts:
        if a.origin == request.origin and a.root == root and a.kind != "check":
            item = catalog.item(a.item, bank)
            if item and item.version == a.version:
                return root, a.item, a.kind
    seen = {q.id for s in study.sessions(db) for q in s.items}
    seen.update(a.item for a in p.attempts)
    seen.update(p.exposed)
    seen.update(row[0] for row in db.execute("SELECT DISTINCT question_id FROM reviews"))
    for key, q in catalog.available(bank).items():
        v = catalog.cases[key]
        if v.root == root and v.role == "contrast" and key not in seen:
            return root, key, "contrast"
    for field in ("skill", "task"):
        for q in bank.values():
            if q.id not in seen and getattr(q, field) == getattr(bank[root], field):
                return root, q.id, "skill" if field == "skill" else "objective"
    return root, root, "repeat"

def begin(db, request, p, catalog, bank, now):
    if (sum(bool(x) for x in (request.check, request.lesson, request.origin)) != 1
            or request.question and not request.origin):
        raise HTTPException(422, "Choose one activity.")
    check = None
    if request.check:
        check = find(p.checks, request.check)
        if check.attempt:
            return find(p.attempts, check.attempt)
        if now < check.dueAt:
            raise HTTPException(409, "This check is not due yet.")
        root, key, kind = check.root, reserve(check.root, p, catalog, bank), "check"
    elif request.lesson:
        root = key = request.lesson
        kind = "guided"
        if key not in catalog.lessons:
            raise HTTPException(404, "Lesson unavailable.")
    else:
        root, key, kind = followup(db, request, p, catalog, bank)
        for a in p.attempts:
            if (a.origin == request.origin and a.root == root and a.kind == kind and a.item == key
                    and a.version == catalog.item(key, bank).version):
                return a
    q = catalog.item(key, bank)
    if not q:
        raise HTTPException(409, "No new case available.")
    if kind == "guided":
        for previous in p.attempts:
            if previous.kind == kind and previous.root == root and not previous.ended:
                return previous
    order = [o.id for o in q.options]
    study.random.shuffle(order)
    a = Attempt(id=uuid4().hex, origin=request.check or request.origin, root=root, item=key,
                version=q.version, order=order, kind=kind, createdAt=now, choices=kind != "guided")
    if check:
        check.attempt = a.id
        check.deferredUntil = None
        save(db, check)
    save(db, a)
    return a


def current(a, catalog, bank):
    q = catalog.item(a.item, bank)
    if (not q or q.version != a.version or (a.kind == "guided" and a.root not in catalog.lessons)
            or set(a.order) != {o.id for o in q.options}):
        raise HTTPException(409, "This revision is unavailable. Refresh your library.")
    return q


def detail(a, catalog, bank, db):
    q = current(a, catalog, bank)
    lesson = catalog.lessons.get(q.id) if a.kind == "guided" else None
    opts = {o.id: o for o in q.options}
    result = a.model_dump(exclude={"item", "order", "version", "root"})
    result.update(question=q.question, count=len(q.correct), options=[
        {"id": k, "text": opts[k].text} for k in a.order] if a.choices else [],
        prompt=lesson.prompt if lesson else None, clues=lesson.hints[:a.hints] if lesson else [])
    if a.ended and not a.skipped:
        item = q.model_copy(update={"selected": a.draft, "answeredAt": a.ended})
        result["feedback"] = item.public()
        if lesson:
            result["criteria"] = lesson.criteria
            result["recover"] = lesson.recover.get(a.draft[0])
            result["next"] = followup(db, Start(origin=a.id), progress(db), catalog, bank)[2]
    return result


class Action(Model):
    selected: list[Key] = Field(default_factory=list)
    revision: int | None = None
    assisted: bool = False


def act(db, a, op, body, p, catalog, bank, now):
    q = current(a, catalog, bank)
    if a.ended:
        if op == "answer" and not a.skipped and sorted(body.selected) == sorted(a.draft):
            return
        raise HTTPException(409, "This attempt is already closed.")
    if body.revision is not None and body.revision != a.revision and op != "assist":
        raise HTTPException(409, "This attempt changed. Reload to continue.")
    if op == "choices":
        a.choices = True
    elif op == "hint" and a.kind == "guided":
        a.hints = min(a.hints + 1, 2)
        a.assisted = True
    elif op == "assist":
        a.assisted = True
    elif op == "skip" and a.kind == "check":
        a.ended, a.skipped = now, True
    elif op in ("draft", "answer") and a.choices:
        ids = set(body.selected)
        if (len(ids) != len(body.selected) or not ids <= set(a.order)
                or len(ids) > len(q.correct) or (op == "answer" and not ids)):
            raise HTTPException(422, "Invalid selection.")
        a.draft = body.selected
        a.assisted |= body.assisted
        if op == "answer":
            a.ended = now
            a.correct = ids == set(q.correct)
            existing = any(c.root == a.root and
                           (not c.attempt or not find(p.attempts, c.attempt).ended) for c in p.checks)
            if a.kind in ("guided", "contrast") and not existing:
                save(db, Check(id=uuid4().hex, root=a.root, origin=a.id, dueAt=now + timedelta(hours=168)))
    else:
        raise HTTPException(409, "Action unavailable for this step.")
    a.revision += 1
    save(db, a)


class Exposure(Model):
    ids: list[Key] = Field(max_length=study.MAX_PRACTICE_ITEMS)


def mount(app, database, path, lock, clock):
    @app.get("/api/coach/followup/{origin}/{question}")
    def recommendation(origin: str, question: str):
        with lock, database(path) as db:
            bank, _ = study.available(db, app.state.bank)
            catalog = app.state.coaching
            request = Start(origin=origin, question=question)
            root, _, kind = followup(db, request, progress(db), catalog, bank)
            source = find(find(study.sessions(db), origin).items, question)
            lesson = catalog.lessons.get(root)
            recover = None
            if set(source.selected) != set(source.correct):
                if lesson and len(source.correct) == 1:
                    recover = lesson.recover.get(source.selected[0])
                elif len(source.correct) > 1:
                    recover = "Which requirement does each option satisfy? Is any requirement still uncovered?"
            return {"kind": kind, "recover": recover}

    @app.post("/api/coach/exposed")
    def exposed(body: Exposure):
        with lock, database(path, write=True) as db:
            db.executemany("INSERT OR IGNORE INTO coach_exposures VALUES(?)",
                           [(key,) for key in body.ids if key in app.state.bank])
        return {"ok": True}

    @app.post("/api/coach/checks/{key}/defer")
    def defer(key: str):
        with database(path, write=True) as db:
            c = find(progress(db).checks, key)
            now = clock()
            if now < c.dueAt or (c.attempt and find(progress(db).attempts, c.attempt).ended):
                raise HTTPException(409, "Only due checks can be postponed.")
            c.deferredUntil = (None if c.deferredUntil and c.deferredUntil > now
                               else now + timedelta(hours=24))
            save(db, c)
        return {"ok": True}

    @app.post("/api/coach/attempts")
    def start(body: Start):
        with lock, database(path, write=True) as db:
            bank, _ = study.available(db, app.state.bank)
            a = begin(db, body, progress(db), app.state.coaching, bank, clock())
            return detail(a, app.state.coaching, bank, db)

    @app.get("/api/coach/attempts/{key}")
    def read(key: str):
        with lock, database(path) as db:
            bank, _ = study.available(db, app.state.bank)
            return detail(find(progress(db).attempts, key), app.state.coaching, bank, db)

    @app.post("/api/coach/attempts/{key}/{op}")
    def action(key: str, op: str, body: Action):
        with lock, database(path, write=True) as db:
            bank, _ = study.available(db, app.state.bank)
            p = progress(db)
            a = find(p.attempts, key)
            act(db, a, op, body, p, app.state.coaching, bank, clock())
            return detail(a, app.state.coaching, bank, db)
