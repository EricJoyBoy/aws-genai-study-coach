"""Read-only vault indexing. Wiki targets are resolved only within the scanned files."""

from collections import Counter, defaultdict
from hashlib import sha256
from pathlib import Path
import json
import os
import re
from uuid import uuid4

from .links import ALIASES


def files(vault):
    if not vault.is_dir():
        raise ValueError("Invalid path. Check VAULT_PATH in the .env file and restart the app.")

    def fail(error):
        raise error

    scanned = {}
    for folder, directories, filenames in os.walk(vault, onerror=fail):
        root = Path(folder)
        directories[:] = sorted(d for d in directories
                                if not d.startswith(".") and not (root / d).is_symlink())
        for name in sorted(filenames):
            path = root / name
            if (name.startswith(".") or path.suffix.lower() != ".md" or
                    path.is_symlink() or not path.is_file() or
                    not path.resolve().is_relative_to(vault)):
                continue
            text = path.read_text(encoding="utf-8-sig")
            scanned[path.relative_to(vault).as_posix()] = (
                sha256(text.encode()).hexdigest(), text
            )
    if not scanned:
        raise ValueError("No readable Markdown notes found in VAULT_PATH.")
    return scanned


def domain_mapping(documents, tasks):
    mapping = defaultdict(set)
    for task in tasks:
        for title in task["notes"]:
            mapping[title].add(int(task["id"][0]))
    for path, (_, links, _) in documents.items():
        name = Path(path).stem
        if match := re.match(r"^0([1-5]) - Domain ", name):
            domain = int(match[1])
            mapping[name].add(domain)
            for ref in links:
                title = ref["raw"].split("#", 1)[0].strip().removesuffix(".md")
                mapping[ALIASES.get(title, title)].add(domain)
    return mapping


def reindex(db, scanned, mapping, rendered):
    previous = {row["path"]: row for row in db.execute("SELECT id,path,digest FROM notes")}
    absent = defaultdict(list)
    for path, note in previous.items():
        if path not in scanned:
            absent[note["digest"]].append(note["id"])
    new = Counter(digest for path, (digest, _) in scanned.items() if path not in previous)
    db.execute("UPDATE notes SET active=0")
    db.execute("DELETE FROM search")
    for path, (digest, body) in scanned.items():
        if path in previous:
            key = previous[path]["id"]
        elif new[digest] == 1 and len(absent[digest]) == 1:
            # One missing file and one new file with identical content.
            key = absent[digest][0]
            db.execute("INSERT OR IGNORE INTO previous_paths SELECT id,path FROM notes WHERE id=?", (key,))
        else:
            key = uuid4().hex
        title = Path(path).stem
        category = Path(path).parent.name or "index"
        domains = json.dumps(sorted(mapping[title]))
        db.execute("""
            INSERT INTO notes (id, path, digest, body, title, category, domains)
            VALUES(?,?,?,?,?,?,?)
            ON CONFLICT(id) DO UPDATE SET
              path=excluded.path, digest=excluded.digest, body=excluded.body,
              title=excluded.title, category=excluded.category,
              domains=excluded.domains, active=1
        """, (key, path, digest, body, title, category, domains))
        db.execute("INSERT INTO search VALUES(?,?,?)", (key, title, rendered[path]))


def overview(db):
    notes = []
    last = last_time = None
    for n in db.execute("""SELECT id,title,path,category,domains,read,favorite,opened
                            FROM notes WHERE active ORDER BY title COLLATE NOCASE"""):
        notes.append({"id": n["id"], "title": n["title"], "path": n["path"],
                      "category": n["category"],
                      "domains": json.loads(n["domains"]), "read": bool(n["read"]),
                      "favorite": bool(n["favorite"])})
        if n["opened"] and (not last_time or n["opened"] > last_time):
            last, last_time = n["id"], n["opened"]
    renamed = []
    for old in db.execute("SELECT * FROM notes WHERE NOT active AND (read OR favorite OR opened)"):
        possible = db.execute("SELECT id FROM notes WHERE active AND digest=?", (old["digest"],))
        renamed.append({"id": old["id"], "title": old["title"],
                        "candidates": [r["id"] for r in possible]})
    return {"notes": notes, "lastNote": last, "renamed": renamed}


def search(db, query):
    # Only emit quoted prefix tokens. User text never becomes an FTS operator.
    terms = re.findall(r"[^\W_]+", query)
    if not terms:
        return []
    match = " AND ".join('"' + t + '"*' for t in terms)
    rows = db.execute("""SELECT id FROM search WHERE search MATCH ?
                         ORDER BY title = ? COLLATE NOCASE DESC,
                                  bm25(search,0,12,1), title""", (match, query.strip()))
    return [r["id"] for r in rows]
