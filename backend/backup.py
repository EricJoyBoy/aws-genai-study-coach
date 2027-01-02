"""Portable, typed study data. Vault bodies and file system roots are never exported."""

import sqlite3
from datetime import UTC
from pathlib import PurePosixPath
from typing import Annotated, Literal
from uuid import uuid4

from fastapi import HTTPException
from pydantic import AwareDatetime, Field, model_validator

from . import coaching, study

Digest = Annotated[str, Field(pattern=r"^[a-f0-9]{64}$")]


class Progress(study.Model):
    path: study.Text
    digest: Digest
    read: bool
    favorite: bool
    opened: AwareDatetime | None


class Revision(study.Model):
    question_id: study.Key
    version: int
    digest: Digest


class Backup(study.Model):
    version: Literal[1]
    createdAt: AwareDatetime
    notes: list[Progress]
    history: list[study.Session]
    reviews: list[study.Review]
    revisions: list[Revision]

    @model_validator(mode="after")
    def unique_items(self):
        for keys in ([n.path for n in self.notes], [s.id for s in self.history],
                     [(r.question_id, r.version) for r in self.revisions]):
            if len(keys) != len(set(keys)):
                raise ValueError("The backup contains duplicate entries.")
        for note in self.notes:
            path = PurePosixPath(note.path)
            if path.is_absolute() or ".." in path.parts or path.suffix.casefold() != ".md":
                raise ValueError("Invalid note reference.")
        return self


class BackupV2(Backup):
    version: Literal[2]
    coach: coaching.Progress


def export(db, now):
    data = coaching.progress(db)
    with_coach = data.attempts or data.checks or data.exposed
    schema = BackupV2 if with_coach else Backup
    return schema(
        **({"version": 2, "coach": data} if with_coach else {"version": 1}),
        createdAt=now,
        notes=[dict(row) for row in db.execute("""
            SELECT path,digest,read,favorite,opened FROM notes
            WHERE read OR favorite OR opened IS NOT NULL""")],
        history=study.sessions(db),
        reviews=[dict(row) for row in db.execute("""
            SELECT question_id AS id, rating, reviewed_at AS 'at'
            FROM reviews ORDER BY rowid""")],
        revisions=[dict(row) for row in db.execute("SELECT * FROM revisions")],
    )


def restore(db: sqlite3.Connection, payload: Backup, bank):
    # The caller runs this inside one transaction. Reject ambiguous mappings instead
    # of silently assigning a favorite or a reading to the wrong file.
    db.execute("UPDATE notes SET read=0,favorite=0,opened=NULL")
    restored = set()
    for note in payload.notes:
        rows = db.execute("SELECT id FROM notes WHERE path=?", (note.path,)).fetchall()
        if not rows:
            rows = db.execute("SELECT id FROM notes WHERE digest=? AND active",
                              (note.digest,)).fetchall()
        if not rows:
            # Empty database or missing source. The next import will attach the
            # progress to its source file or expose it in the reconciliation list.
            path = PurePosixPath(note.path)
            key = uuid4().hex
            db.execute("""
                INSERT INTO notes(id,path,digest,title,category,body,domains,active)
                VALUES (?,?,?,?,?,'','[]',0)
            """, (key, note.path, note.digest, path.stem, path.parent.name or "index"))
        elif len(rows) == 1 and rows[0]["id"] not in restored:
            key = rows[0]["id"]
        else:
            raise HTTPException(409, "The backup contains ambiguous links to notes.")
        restored.add(key)
        opened = note.opened.astimezone(UTC).isoformat() if note.opened else None
        db.execute("UPDATE notes SET read=?,favorite=?,opened=? WHERE id=?",
                   (note.read, note.favorite, opened, key))

    db.execute("DELETE FROM sessions")
    for session in reversed(payload.history):
        db.execute("INSERT INTO sessions VALUES (?,?)", (session.id, session.model_dump_json()))
    db.execute("DELETE FROM revisions")
    db.executemany("INSERT INTO revisions VALUES(?,?,?)",
                   [(r.question_id, r.version, r.digest) for r in payload.revisions])
    study.register_sources(db, bank)
    db.execute("DELETE FROM reviews")
    try:
        # Deterministic replay reconstructs FSRS state from the original ratings.
        for entry in payload.reviews:
            entry.at = entry.at.astimezone(UTC)
            study.review(db, entry)
    except (ValueError, OverflowError) as exc:
        raise HTTPException(422, "Invalid review dates.") from exc
