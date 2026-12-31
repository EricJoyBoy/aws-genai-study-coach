"""Read-only vault indexing. Wiki targets are resolved only within the scanned files."""

from collections import Counter, defaultdict
from hashlib import sha256
from pathlib import Path
import json
import os
import re
from uuid import uuid4

ALIASES = {
    "CloudWatch": "Amazon CloudWatch",
    "IAM": "IAM for ML Workloads",
    "API Gateway": "AWS API Gateway",
    "Amazon Bedrock Guardrails": "Bedrock Guardrails",
    "Serverless Inference": "SageMaker Serverless Inference",
}


def wikilinks(text):
    fence = None
    for line in text.splitlines():
        if match := re.match(r"^\s*(`{3,}|~{3,})", line):
            marker = match[1]
            if fence is None:
                fence = marker
            elif marker.startswith(fence):
                fence = None
            continue
        if fence:
            continue
        line = re.sub(r"(`+)\S?.*?\1", "", line)
        for link in re.findall(r"\[\[([^\]]+)\]\]", line):
            target = link.split("|", 1)[0].rstrip("\\").split("#", 1)[0].strip()
            if target:
                yield target.removesuffix(".md")


def files(vault):
    if not vault.is_dir():
        raise ValueError("Percorso non valido. Controlla VAULT_PATH nel file .env e riavvia.")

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
        raise ValueError("Nessuna nota Markdown leggibile in VAULT_PATH.")
    return scanned


def domain_mapping(scanned, tasks):
    mapping = defaultdict(set)
    for task in tasks:
        for title in task["notes"]:
            mapping[title].add(int(task["id"][0]))
    for path, (_, body) in scanned.items():
        name = Path(path).stem
        if match := re.match(r"^0([1-5]) - Domain ", name):
            domain = int(match[1])
            mapping[name].add(domain)
            for title in wikilinks(body):
                mapping[ALIASES.get(title, title)].add(domain)
    return mapping


def reindex(db, scanned, tasks):
    mapping = domain_mapping(scanned, tasks)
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
        db.execute("INSERT INTO search VALUES(?,?,?)", (key, title, body))


def link_report(db):
    notes = db.execute("SELECT title,body,path FROM notes WHERE active").fetchall()
    counts = Counter(n["title"] for n in notes)
    paths = {n["path"].removesuffix(".md"): n["title"] for n in notes}
    aliases = {k: v for k, v in ALIASES.items() if not counts[k] and counts[v] == 1}
    missing = Counter()
    ambiguous = Counter()
    for note in notes:
        for target in wikilinks(note["body"]):
            if "/" in target and target in paths:
                aliases[target] = paths[target]
            name = aliases.get(target, target)
            if not counts[name]:
                missing[target] += 1
            if counts[name] > 1:
                ambiguous[target] += 1
    return {"aliases": aliases, "missing": missing, "ambiguous": ambiguous}


def overview(db):
    notes = []
    last = last_time = None
    for n in db.execute("""SELECT id,title,category,domains,read,favorite,opened
                            FROM notes WHERE active ORDER BY title COLLATE NOCASE"""):
        notes.append({"id": n["id"], "title": n["title"], "category": n["category"],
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
