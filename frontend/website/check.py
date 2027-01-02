"""Verify the Pages artifact and every local link without a web server."""

import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree

root = "https://ericjoyboy.github.io/aws-genai-study-coach/"
out = Path(__file__).parent / "dist"


class Document(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.links = []
        self.meta = {}
        self.headings = 0
        self.title = ""
        self.schema = ""
        self.language = ""
        self.collect = None
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if "id" in values:
            assert values["id"] not in self.ids, values["id"]
            self.ids.add(values["id"])
        for attr in ("src", "href"):
            if attr in values:
                self.links.append(values[attr])
        if tag == "html":
            self.language = values.get("lang")
        elif tag == "meta":
            self.meta[values.get("name") or values.get("property")] = values.get("content")
        elif tag == "title":
            self.collect = "title"
        elif tag == "link" and values.get("rel") == "canonical":
            self.meta["canonical"] = values["href"]
        elif tag == "h1":
            self.headings += 1
        elif tag == "script" and values.get("type") == "application/ld+json":
            self.collect = "schema"

    def handle_endtag(self, tag):
        if tag in ("title", "script"):
            self.collect = None

    def handle_data(self, data):
        if self.collect == "title":
            self.title += data
        elif self.collect == "schema":
            self.schema += data


urls = [e.text for e in ElementTree.parse(out / "sitemap.xml").iterfind(".//{*}loc")]
documents = {root + p.relative_to(out).as_posix().removesuffix("index.html"): Document(p)
             for p in out.rglob("index.html")}
assert root in documents and sorted(urls) == sorted(documents)
assets = {"assets/" + name for name in (
    "icon.svg", "summit.svg", "dashboard.png", "site.js", "studyPlan.js", "site.css", "inter.woff2",
    "manrope.woff2", "lucide-license.txt", "tailwind-license.txt", "inter-license.txt",
    "manrope-license.txt",
)}
assert "Sitemap: " + root + "sitemap.xml" in (out / "robots.txt").read_text()
expected = assets | {"404.html", "sitemap.xml", "robots.txt", ".nojekyll"} | {
    url.removeprefix(root) + "index.html" for url in urls}
actual = {p.relative_to(out).as_posix() for p in out.rglob("*") if p.is_file()}
assert actual == expected, actual.symmetric_difference(expected)
for name in assets:
    assert (out / name).stat().st_size
css = (out / "assets/site.css").read_text()
for asset in re.findall(r"url\((.*?)\)", css):
    assert "assets/" + asset in assets, asset

assert len(set(d.title for d in documents.values())) == len(urls)
assert len(set(d.meta["description"] for d in documents.values())) == len(urls)
for url, doc in documents.items():
    assert doc.headings == 1 and doc.language == "en" and doc.title, url
    assert doc.meta["canonical"] == doc.meta["og:url"] == url, url
    assert doc.meta["description"] == doc.meta["og:description"] and doc.meta["description"], url
    assert doc.meta["og:image"] == root + "assets/dashboard.png", url
    assert doc.meta["robots"].startswith("index,follow"), url
    graph = json.loads(doc.schema)["@graph"]
    assert graph[1]["url"] == url, url
    if url != root:
        assert graph[2]["itemListElement"][-1]["item"] == url
missing = Document(out / "404.html")
assert missing.meta["robots"] == "noindex"
for url, doc in [*documents.items(), (root + "404.html", missing)]:
    for link in doc.links:
        target = urljoin(url, link)
        parts = urlsplit(target)
        assert parts.scheme == "https", target
        if parts.hostname != urlsplit(root).hostname:
            assert parts.hostname in ("github.com", "docs.aws.amazon.com", "aws.amazon.com"), target
            continue
        page = target.split("#")[0]
        if page == url and parts.fragment in doc.ids:
            continue
        if page.removeprefix(root) in assets:
            continue
        assert page in documents, (url, link)
        assert not parts.fragment or parts.fragment in documents[page].ids, (url, link)
print(f"Verified {len(urls)} English pages, metadata, structured data, sitemap, assets and links.")
