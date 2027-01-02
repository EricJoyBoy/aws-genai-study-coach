"""Combine packaged lessons with the read-only vault for the reader, search and tutor."""

import json
from hashlib import sha256

from . import links, vault

# Hidden directories are never scanned in an Obsidian vault.
PREFIX = ".study-coach/lessons/"


def build(db, content, scanned, tasks, questions):
    manifest = content / "library.json"
    edition = json.loads(manifest.read_text(encoding="utf-8")) if manifest.is_file() else {}
    if scanned is None:
        # A disconnected vault retains its last good snapshot. Packaged study
        # material can still be updated independently.
        scanned = {p: (digest, body) for p, digest, body in db.execute(
            "SELECT path,digest,body FROM notes WHERE active") if not p.startswith(PREFIX)}
    lessons = {}
    for number, lesson in enumerate(edition.get("lessons", []), 1):
        title = lesson["title"]
        if not title.strip() or "/" in title or "\\" in title:
            raise ValueError("Invalid lesson title")
        path = PREFIX + title + ".md"
        if path in lessons:
            raise ValueError(f"Duplicate lesson {title}")
        body = (content / "lessons" / (title + ".md")).read_text(encoding="utf-8")
        scanned[path] = sha256(body.encode()).hexdigest(), body
        lessons[path] = {**lesson, "number": number}

    # Keep the original bytes and source fingerprint for backup, rename
    # detection and quiz suspension. Only edit a known revision, line for line.
    rendered = {path: body for path, (_, body) in scanned.items()}
    corrected = set()
    for path, edit in edition.get("corrections", {}).items():
        if path not in scanned or scanned[path][0] != edit["digest"]:
            continue
        lines = rendered[path].split("\n")
        for line, replacement in edit["lines"].items():
            lines[int(line) - 1] = replacement
        rendered[path] = "\n".join(lines)
        corrected.add(path)

    documents = {p: links.extract(body) for p, body in rendered.items()}
    domains = vault.domain_mapping(documents, tasks)
    for q in questions.values():
        if PREFIX + q.note + ".md" in lessons:
            domains[q.note].add(int(q.skill[0]))
    vault.reindex(db, scanned, domains, rendered)
    rows = [dict(row, body=rendered[row["path"]]) for row in db.execute(
        "SELECT id,title,path FROM notes WHERE active ORDER BY path")]
    index = links.Index(rows, documents, db.execute("SELECT note_id,path FROM previous_paths"),
                        edition.get("relatedSections"))
    index.lessons = lessons
    index.corrected = corrected
    return index
