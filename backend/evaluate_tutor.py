"""Run section retrieval checks on a temporary database. No excerpt text is printed."""
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory

from fastapi.testclient import TestClient

from .main import create_app, DEFAULT_VAULT

PROBES = [
    ["rag-01", "When to use hybrid search for alphanumeric identifiers?"],
    ["agent-02", "Can AWS Step Functions pause for human approval?"],
    ["aip-1-5-1-01", "Why are fewer parent chunks returned after hierarchical chunking?"],
    ["api-01", "What would a Python example of exponential backoff look like?"],
    ["aip-4-3-2-01", "How do I track Bedrock token metrics in Amazon CloudWatch?"],
]


def run(client, probes=False):
    index = client.app.state.index
    bank = client.app.state.bank
    cases = PROBES if probes else json.loads(Path(__file__).with_name("coach-eval.json").read_text())
    for key, query, *_ in cases:
        search = client.get("/api/search", params={"q": query}).raise_for_status().json()
        preview = client.post("/api/tutor/preview", json={"question": query}).raise_for_status().json()
        assert preview["previewId"] is None
        expected = (bank[key].note, bank[key].section) if key else None

        def entry(source, heading, anchor, line):
            title = index.rows[source]["title"] if source in index.rows else None
            return dict(source=source, section=anchor, line=line, matched=(title, heading) == expected)

        baseline = []
        for source in search["ids"][:3]:
            h = search["hits"][source] or {}
            baseline.append(entry(source, h.get("title"), h.get("section"), h.get("line")))
        tutor = [entry(h["source"], h["heading"], h["section"], h["line"]) for h in preview["passages"]]
        yield dict(key=key, baseline=baseline, tutor=tutor,
                   conflicts=[r["question"] for h in preview["passages"]
                              for r in h["references"] if r["status"] == "conflict"],
                   declined=key is None and not tutor and bool(preview["answer"]))


def scores(results):
    return {field: sum(any(r["matched"] for r in row[field]) for row in results)
            for field in ("baseline", "tutor")} | {"declined": sum(row["declined"] for row in results)}


if __name__ == "__main__":
    with TemporaryDirectory() as folder, TestClient(
        create_app(data_dir=folder, vault_path=os.environ.get("AIP_TEST_VAULT") or DEFAULT_VAULT),
        base_url="http://127.0.0.1",
    ) as client:
        index = client.app.state.index
        if len(index.rows) - len(index.lessons) != 97:
            raise SystemExit("Set AIP_TEST_VAULT to the 97-note reference vault.")
        for probes in (False, True):
            rows = list(run(client, probes))
            print(json.dumps(rows, indent=2))
            print("Additional probes" if probes else "Original cases", scores(rows))
