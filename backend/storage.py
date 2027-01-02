"""SQLite connections, transactions and schema migrations."""

import sqlite3
from contextlib import contextmanager
from pathlib import Path


@contextmanager
def database(path: Path, *, write=False):
    db = sqlite3.connect(path, timeout=10)
    db.row_factory = sqlite3.Row
    try:
        # Acquire the writer lock *before* checking for duplicate submissions.
        db.execute("BEGIN IMMEDIATE" if write else "BEGIN")
        yield db
        db.commit()
    finally:
        db.close()  # Uncommitted writes roll back, including failed restores.


def migrate(path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    with database(path, write=True) as db:
        version = db.execute("PRAGMA user_version").fetchone()[0]
        if version > 2:
            raise RuntimeError("This database requires a newer version of the app.")
        if version == 0:
            db.executescript("""
                BEGIN IMMEDIATE;
                CREATE TABLE notes (
                    id TEXT PRIMARY KEY, path TEXT UNIQUE NOT NULL, digest TEXT NOT NULL,
                    title TEXT NOT NULL, category TEXT NOT NULL, body TEXT NOT NULL,
                    domains TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1,
                    read INTEGER NOT NULL DEFAULT 0, favorite INTEGER NOT NULL DEFAULT 0,
                    opened TEXT
                );
                CREATE VIRTUAL TABLE search USING fts5(
                    id UNINDEXED, title, body, tokenize='unicode61 remove_diacritics 2'
                );
                CREATE TABLE sessions (id TEXT PRIMARY KEY, snapshot TEXT NOT NULL);
                CREATE TABLE reviews (
                    question_id TEXT NOT NULL, rating INTEGER NOT NULL,
                    reviewed_at TEXT NOT NULL, card TEXT NOT NULL
                );
                CREATE INDEX reviews_by_id ON reviews(question_id);
                CREATE TABLE revisions (
                    question_id TEXT NOT NULL, version INTEGER NOT NULL, digest TEXT NOT NULL,
                    PRIMARY KEY(question_id, version)
                );
                PRAGMA user_version=1;
                COMMIT;
            """)
        if version < 2:
            if not db.in_transaction:
                db.execute("BEGIN IMMEDIATE")
            for table in ("coach_attempts", "coach_checks"):
                db.execute(f"CREATE TABLE {table} (id TEXT PRIMARY KEY, snapshot TEXT NOT NULL)")
            db.execute("CREATE TABLE coach_exposures (id TEXT PRIMARY KEY)")
            db.execute("PRAGMA user_version=2")
        # Additive cache for renamed files.
        db.execute("""CREATE TABLE IF NOT EXISTS previous_paths (
            note_id TEXT NOT NULL, path TEXT NOT NULL, PRIMARY KEY(note_id, path)
        )""")
