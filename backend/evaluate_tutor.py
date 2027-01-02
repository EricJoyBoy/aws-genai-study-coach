"""Run section retrieval checks on a temporary database. No excerpt text is printed."""
import argparse
import json
from math import ceil
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from time import perf_counter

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
        start = perf_counter()
        search = client.get("/api/search", params={"q": query}).raise_for_status().json()
        middle = perf_counter()
        preview = client.post("/api/tutor/preview", json={"question": query}).raise_for_status().json()
        end = perf_counter()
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
                   ms={"baseline": (middle-start)*1000, "tutor": (end-middle)*1000},
                   conflicts=[r["question"] for h in preview["passages"]
                              for r in h["references"] if r["status"] == "conflict"],
                   declined=key is None and not tutor and bool(preview["answer"]))


def scores(results):
    return {field: sum(any(r["matched"] for r in row[field]) for row in results)
            for field in ("baseline", "tutor")} | {"declined": sum(row["declined"] for row in results)}


def metrics(rows):
    """Each positive query has one expected section. Negatives have a separate denominator."""
    positives = [r for r in rows if r["key"]]
    if not positives:
        raise ValueError("At least one question with a reference is required.")
    report = {"answerable": len(positives), "unsupported": len(rows)-len(positives),
              "declined": sum(r["declined"] for r in rows)}
    for engine in ("baseline", "tutor"):
        ranks = [next((n for n, hit in enumerate(row[engine][:3], 1) if hit["matched"]), 0)
                 for row in positives]
        timings = sorted(row["ms"][engine] for row in rows)
        report[engine] = {
            "recall@1": round(ranks.count(1)/len(ranks), 4),
            "recall@3": round(sum(bool(r) for r in ranks)/len(ranks), 4),
            "mrr@3": round(sum(1/r for r in ranks if r)/len(ranks), 4),
            "p50_ms": round(timings[ceil(len(timings)*.5)-1], 2),
            "p95_ms": round(timings[ceil(len(timings)*.95)-1], 2),
        }
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--summary", action="store_true", help="Output aggregate metrics only.")
    parser.add_argument("--repeats", type=int, default=1, help="Timed passes over each fixed set.")
    args = parser.parse_args()
    if not 1 <= args.repeats <= 100:
        parser.error("--repeats must be between 1 and 100")
    with TemporaryDirectory() as folder, TestClient(
        create_app(data_dir=folder, vault_path=os.environ.get("AIP_TEST_VAULT") or DEFAULT_VAULT),
        base_url="http://127.0.0.1",
    ) as client:
        index = client.app.state.index
        if len(index.rows) - len(index.lessons) != 97:
            raise SystemExit("Set AIP_TEST_VAULT to the 97-note reference vault.")
        report = {"passes": args.repeats}
        for probes in (False, True):
            samples = [row for _ in range(args.repeats) for row in run(client, probes)]
            report["probes" if probes else "original"] = metrics(samples)
            if not args.summary:
                print(json.dumps(samples, indent=2))
                print("Additional probes" if probes else "Original cases", scores(samples))
        print(json.dumps(report, indent=2))
