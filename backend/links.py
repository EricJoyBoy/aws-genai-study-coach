"""Derived Markdown index. Destinations can only be active IDs, never filesystem reads."""

from collections import Counter, defaultdict
from hashlib import sha256
from pathlib import PurePosixPath
import posixpath
import re
import unicodedata
from urllib.parse import unquote

from markdown_it import MarkdownIt

MD = MarkdownIt().enable(["table", "strikethrough"])
WIKI = re.compile(r"!?\[\[([^\]\n|]+)(?:\|([^\]\n]*))?\]\]")
SCHEME = re.compile(r"^[A-Za-z][\w+.-]*:")
ALIASES = {
    "CloudWatch": "Amazon CloudWatch",
    "IAM": "IAM for ML Workloads",
    "API Gateway": "AWS API Gateway",
    "Amazon Bedrock Guardrails": "Bedrock Guardrails",
    "Serverless Inference": "SageMaker Serverless Inference",
}


def norm(value):
    return unicodedata.normalize("NFC", value.strip())


def slug(value):
    return re.sub(r"[\W_]+", "-", norm(value).lower()).strip("-")


def excerpt(text, limit=190):
    plain = WIKI.sub(lambda m: m[2] or m[1], text)
    plain = re.sub(r"[\s|]+", " ", re.sub(r"[*`]", "", plain)).strip(" >#-")
    return plain[:limit].rstrip() + ("…" if len(plain) > limit else "")


def extract(body):
    """Use block maps for positions, inline tokens to exclude code, HTML and link labels."""
    lines = body.split("\n")
    headings, refs = [], []
    parents, used = [], set()
    tokens = MD.parse(body)
    # Obsidian allows unescaped aliases in a cell. Fix only confirmed table rows
    # for both parsers, preserving original line numbers, code and the stored body.
    fixes = {}
    for token in tokens:
        if token.type == "tr_open" and token.map:
            row = token.map[0]
            text = lines[row]
            fixed = re.sub(r"(\[\[[^\]|]+?)(?<!\\)\|(?=[^\]]*\]\])",
                           lambda m: m[1] + r"\|", text)
            if text != fixed:
                fixes[row] = fixed
    if fixes:
        tokens = MD.parse("\n".join(fixes.get(i, text) for i, text in enumerate(lines)))
    for i, block in enumerate(tokens):
        if block.type != "inline" or not block.map:
            continue
        row = block.map[0] + 1
        if tokens[i - 1].type == "heading_open":
            level = int(tokens[i - 1].tag[1:])
            text = "".join(c.content for c in block.children if c.type in ("text", "code_inline", "image"))
            title = WIKI.sub(lambda m: m[2] or m[1], text).strip() or "Section"
            base = slug(title) or "section"
            key, n = base, 1
            while key in used:
                key = f"{base}-{n}"
                n += 1
            used.add(key)
            while parents and parents[-1]["level"] >= level:
                parents.pop()
            heading = {"id": key, "title": title, "level": level, "line": row,
                       "trail": [p["title"] for p in parents]}
            headings.append(heading)
            parents.append(heading)
        inside = False
        for child in block.children:
            if child.type in ("softbreak", "hardbreak"):
                row += 1
            if child.type == "link_close":
                inside = False
            if inside:
                continue
            if child.type == "link_open":
                inside = True
                href = child.attrGet("href") or ""
                if not href or SCHEME.match(href):
                    continue
                targets = [href]
            elif child.type == "text":
                targets = [m[1].strip() for m in WIKI.finditer(child.content)]
            else:
                continue
            for raw in targets:
                refs.append({"raw": raw, "wiki": child.type == "text", "line": row,
                             "section": headings[-1]["id"] if headings else "",
                             "excerpt": excerpt(lines[row - 1])})
    for i, h in enumerate(headings):
        end = next((other["line"] - 1 for other in headings[i + 1:]
                    if other["level"] <= h["level"]), len(lines))
        h["end"] = end
        contents = "\n".join(lines[h["line"]:end]).strip()
        h["digest"] = sha256(contents.encode()).hexdigest()
    return headings, refs, fixes


def resolve_path(source, path, wiki):
    if (SCHEME.match(path) or path.startswith("/") or "\\" in path
            or any(ord(c) < 32 for c in path)):
        return None
    base = "" if wiki else posixpath.dirname(source)
    resolved = posixpath.normpath(posixpath.join(base, path))
    if resolved == ".." or resolved.startswith("../"):
        return None
    return re.sub(r"\.md$", "", norm(resolved), flags=re.I)


def matching_headings(headings, anchor):
    # A generated suffix (e.g. cost-1) is addressable, a repeated plain title needs a choice.
    literal = [h for h in headings if norm(h["title"]) == anchor]
    matches = literal or [h for h in headings if slug(h["title"]) == slug(anchor)]
    return matches or [h for h in headings if h["id"] == anchor]


class Index:
    """One immutable snapshot per refresh, also rebuilt from SQLite when the vault is offline."""

    def __init__(self, rows, documents, previous_paths, related_sections=None):
        self.related_sections = related_sections or {}
        self.rows = {r["id"]: r for r in rows}
        self.headings, self.links, self.incoming, self.preview = {}, {}, defaultdict(list), {}
        self.fixes = {}
        self.titles, self.paths = defaultdict(list), defaultdict(list)
        self.old = defaultdict(set)
        for key, row in self.rows.items():
            self.titles[norm(row["title"])].append(key)
            self.paths[norm(str(PurePosixPath(row["path"]).with_suffix("")))].append(key)
            self.headings[key], self.links[key], self.fixes[key] = documents[row["path"]]
            self.preview[key] = excerpt(next((s for s in row["body"].splitlines()
                                              if s.strip() and not s.startswith(("#", "---", "```"))), ""))
        for key, path in previous_paths:
            if key in self.rows:
                old = PurePosixPath(path)
                self.old[norm(str(old.with_suffix("")))].add(key)
                self.old[norm(old.stem)].add(key)
        aliases = {k: v for k, v in ALIASES.items()
                   if not self.titles.get(k) and len(self.titles.get(v, [])) == 1}
        for name, ids in self.old.items():
            if len(ids) == 1 and name not in self.titles:
                title = self.rows[next(iter(ids))]["title"]
                if len(self.titles[norm(title)]) == 1:
                    aliases.setdefault(name, title)
        self.aliases = aliases
        missing, ambiguous, sections = Counter(), Counter(), Counter()
        for key, refs in self.links.items():
            for ref in refs:
                self.resolve(key, ref)
                if ref["status"] in ("missing", "blocked"):
                    missing[ref["label"].split("#", 1)[0]] += 1
                elif ref["status"] == "section":
                    sections[self.rows[key]["title"] + " → " + ref["label"]] += 1
                elif ref["status"] == "ambiguous":
                    ambiguous[ref["label"]] += 1
                if ref["status"] == "ok" and ref["target"] != key:
                    self.incoming[ref["target"]].append({
                        "source": key, "section": ref["section"], "line": ref["line"],
                        "excerpt": ref["excerpt"], "anchor": ref["anchor"],
                    })
        self.report = {"aliases": aliases, "missing": missing, "ambiguous": ambiguous,
                       "brokenSections": sections}

    def resolve(self, source, ref):
        wiki = ref["wiki"]
        raw_path, _, fragment = ref["raw"].partition("#")
        path, anchor = norm(unquote(raw_path)), norm(unquote(fragment))
        ref["label"] = re.sub(r"\.md$", "", path, flags=re.I) + ("#" + anchor if anchor else "")
        if not path:
            choices = [source]
        else:
            name = resolve_path(self.rows[source]["path"], path, wiki)
            if name is None:
                ref["status"] = "blocked"
                return
            if wiki and "/" not in path:
                choices = self.titles.get(name) or self.titles.get(self.aliases.get(name)) or []
            else:
                choices = self.paths.get(name, [])
            if not choices:
                choices = sorted(self.old.get(name, []))
            # Only replace an absent, unqualified wiki target. Prefer real
            # notes and previous paths, including user-created ones.
            if not choices and wiki and not anchor and "/" not in path and name in self.related_sections:
                target, section = self.related_sections[name]
                matches = self.titles.get(target, [])
                if len(matches) == 1 and len(matching_headings(self.headings[matches[0]], section)) == 1:
                    choices, anchor = matches, section
        if not choices:
            ref["status"] = "missing"
            return
        if len(choices) > 1:
            ref.update(status="ambiguous", choices=[
                {"id": k, "anchor": anchor, "name": self.rows[k]["path"]} for k in choices])
            return
        key = choices[0]
        ref.update(target=key, anchor="", status="ok")
        if not anchor:
            return
        found = matching_headings(self.headings[key], anchor)
        if not found:
            ref["status"] = "section"
        elif len(found) > 1:
            ref.update(status="ambiguous", choices=[
                {"id": key, "anchor": h["id"],
                 "name": " › ".join([*h["trail"], h["title"]]), "line": h["line"]}
                for h in found])
        else:
            ref["anchor"] = found[0]["id"]

    def context(self, key):
        refs = self.links[key]
        targets = {r["target"] for r in refs if r.get("target")}
        return {"headings": self.headings[key], "links": refs, "tableFixes": self.fixes[key],
                "incoming": self.incoming.get(key, []),
                "previews": {k: self.preview[k] for k in targets}}

    def hit(self, key, query):
        """Locate a representative match within an FTS5-ranked document, including code."""
        def tokens(text):
            stripped = "".join(c for c in unicodedata.normalize("NFD", text.lower())
                               if not unicodedata.combining(c))
            return re.findall(r"[^\W_]+", stripped)

        terms = set(tokens(query))
        best, score = 0, 0
        lines = self.rows[key]["body"].splitlines()
        for i, line in enumerate(lines, 1):
            words = tokens(line)
            points = sum(any(w.startswith(t) for w in words) for t in terms)
            if points > score:
                best, score = i, points
            if score == len(terms):
                break
        if not best:
            return None
        h = next((h for h in reversed(self.headings[key]) if h["line"] <= best), None)
        return {"line": best, "section": h["id"] if h else "",
                "title": h["title"] if h else "", "excerpt": lines[best - 1].strip()[:210]}
