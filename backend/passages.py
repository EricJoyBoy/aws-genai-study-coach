"""Short, linkable passages for the tutor. Never index assessment content."""
from hashlib import sha256
import re
import sqlite3

from . import sources


STOP = set("""a an am are as at and be can could by do does for from has have how i in into
is it its like me my of on or should that the their this to use using was what when where
which why will with would you your help about tell explain there give show find some between
please these through used need make""".split())


def tokens(text):
    text = re.sub(r"([a-z])([A-Z])", r"\1 \2", text)
    words = re.findall(r"[a-z0-9]+", text.lower())
    return [w for w in words if w not in STOP and (len(w) > 1 or w.isdigit())]


class Passages:
    def __init__(self, index, guides, refs):
        self.db = sqlite3.connect(":memory:", check_same_thread=False)
        self.db.execute("""CREATE VIRTUAL TABLE sections USING fts5(
            title, heading, body, source UNINDEXED, anchor UNINDEXED, tokenize='porter unicode61')""")
        self.records = {}
        for key, row in index.rows.items():
            lines = row["body"].splitlines()
            heads = index.headings[key]
            digest = sha256(row["body"].encode()).hexdigest()
            for i, h in enumerate(heads or [None]):
                start = h["line"] if h else 0
                end = heads[i+1]["line"] - 1 if i+1 < len(heads) else len(lines)
                if h and not any(s.strip() for s in lines[start:end]):
                    end = min(h["end"], start + 35)
                anchor = h["id"] if h else ""
                self.add(key, row["title"], anchor, h["title"] if h else row["title"],
                         lines[start:end], start + 1, digest,
                         [r for r in refs.get(key, []) if r["anchor"] == anchor])
        for g in guides:
            if g["status"] == "reviewed" and g["kind"] != "practice":
                self.add("guide:"+g["id"], g["title"], "summary", "Study guide",
                         [g["summary"]], 1, sha256(g["summary"].encode()).hexdigest(), [])
        self.db.commit()

    def add(self, key, title, anchor, heading, lines, offset, digest, refs):
        body = " ".join(lines)
        cur = self.db.execute("INSERT INTO sections VALUES (?,?,?,?,?)",
                              (" ".join(tokens(title)), " ".join(tokens(heading)), body, key, anchor))
        self.records[cur.lastrowid] = (key, title, anchor, heading, lines, offset, digest, refs)

    def search(self, question, selected, suspended, section=None):
        words = sorted(set(tokens(question)))
        if not words:
            return []
        query = " OR ".join(f'"{w}"' for w in words)
        clauses, params = ["sections MATCH ?"], [query]
        if selected:
            clauses.append("source IN (" + ",".join("?" for _ in selected) + ")")
            params.extend(selected)
        if section is not None:
            clauses.append("anchor=?")
            params.append(section)
        sql = "SELECT rowid FROM sections WHERE " + " AND ".join(clauses)
        rows = self.db.execute(sql + " ORDER BY bm25(sections, 5, 9, 1), title, anchor LIMIT 40", params)
        results = []
        for (rowid,) in rows:
            key, title, anchor, heading, lines, start, digest, refs = self.records[rowid]
            available = set(tokens(" ".join([title, heading, *lines])))
            if any(w.isnumeric() and len(w) >= 4 and w not in available for w in words):
                continue
            named = len(tokens(title)) >= 2 and set(tokens(title)) <= set(words)
            # A named service and subsection together pin down a more specific
            # passage than a general introduction or a list of related links.
            specific = named and heading != title and bool(tokens(heading)) and set(tokens(heading)) <= set(words)
            if not selected and not named and len(available.intersection(words)) < max(1, round(len(words)*.55)):
                continue
            reviewed = sources.visible(refs, suspended)
            warning = next((r for r in reviewed if r["status"] == "conflict"), None)
            priority = warning or next((r for r in reviewed if r["status"] == "matched"), None)
            line = max(range(len(lines)), default=0,
                       key=lambda i: len(set(tokens(lines[i])).intersection(words)))
            if priority and priority["line"] and start <= priority["line"] < start + len(lines):
                line = priority["line"] - start
            text = "\n".join(lines[line:line+5]).strip()[:680]
            if not text:
                continue
            results.append({
                "id": f"S{len(results)+1}", "source": key, "title": title, "section": anchor,
                "heading": heading, "line": start+line, "version": digest, "text": text,
                "references": reviewed, "conflict": bool(warning),
                "rank": (3 * named + 3 * (bool(reviewed) and named) + 8 * specific) - len(results),
            })
            if len(results) == 12:
                break
        top = sorted(results, key=lambda x: -x["rank"])[:3]
        return [dict(hit, id=f"S{i}") for i, hit in enumerate(top, 1)]
