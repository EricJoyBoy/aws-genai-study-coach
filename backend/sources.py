"""Local editorial annotations. A quiz verification never certifies a whole note."""

from collections import defaultdict
from hashlib import sha256
import json
from urllib.parse import urlsplit

from .links import matching_headings, norm


def check(index, key, heading, record):
    if not heading:
        return "stale", None
    status = record.get("status", "candidate")
    if record.get("lineDigest"):
        lines = index.rows[key]["body"].split("\n")
        found = [i + 1 for i in range(heading["line"], heading["end"])
                 if sha256(lines[i].strip().encode()).hexdigest() == record["lineDigest"]]
        return (status, found[0]) if len(found) == 1 else ("stale", None)
    if record.get("digest", heading["digest"]) != heading["digest"]:
        return "stale", None
    return status, None


def references(index, questions, content):
    path = content / "sources.json"
    catalog = json.loads(path.read_text(encoding="utf-8")) if path.is_file() else {}
    titles = catalog.get("titles", {})
    results = defaultdict(list)

    def add(note, section, record, urls, quiz=None):
        ids = index.titles.get(norm(note), [])
        if len(ids) != 1:
            return
        key = ids[0]
        matches = matching_headings(index.headings[key], norm(section))
        heading = matches[0] if len(matches) == 1 else None
        status, line = check(index, key, heading, record)
        sources = []
        for url in dict.fromkeys(urls):
            parts = urlsplit(url)
            if parts.scheme != "https" or parts.netloc not in ("docs.aws.amazon.com", "strandsagents.com"):
                continue
            title = titles.get(url, record.get("title", "AWS documentation"))
            sources.append({"url": url, "title": title})
        if sources:
            results[key].append({
                "question": quiz.id if quiz else None, "skill": quiz.skill if quiz else None,
                "verifiedAt": quiz.verifiedAt if quiz else None, "reviewedAt": record.get("reviewedAt"),
                "anchor": heading["id"] if heading else "", "section": section, "line": line,
                "claim": record.get("claim"),
                "status": status, "sources": sources,
            })

    for q in questions.values():
        record = catalog.get("claims", {}).get(q.id, {})
        if record.get("version") != q.version:
            record = {}
        add(q.note, q.section, record, [*record.get("additional", []), q.source], q)
    for record in catalog.get("supplements", []):
        add(record["note"], record["section"], record, [record["url"]])
    return results


def visible(records, suspended):
    # A suspended quiz must not lend its verification date to the current text.
    return [{**record, "suspended": record["question"] in suspended,
             "status": "stale" if record["question"] in suspended and record["status"] == "matched"
             else record["status"]} for record in records]
