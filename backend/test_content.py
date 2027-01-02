"""Offline checks for the packaged AIP-C01 study material.

Set AIP_TEST_VAULT to the reference obsidian-vault folder to check note anchors
on any machine. Never require network access or the user's study database.
"""

from collections import Counter, defaultdict
import json
import os
from pathlib import Path
import re
from urllib.parse import urlsplit

import pytest

from . import guides, library, links, storage, vault
from .main import DEFAULT_VAULT, ROOT, read_content

# The matrix's "25" column describes the original bank, before the guide releases.
BASE_IDS = set("""
    rag-01 rag-02 rag-03 rag-04 rag-05 design-01 model-01 quality-01 vector-01
    prompt-01 agent-01 agent-02 deploy-01 access-01 api-01 tools-01 safety-01
    safety-02 privacy-01 audit-01 fairness-01 cost-01 speed-01 trace-01 eval-01
""".split())
L1 = {f"aip-{s.replace('.', '-')}-01": s for s in ["1.5.1", "2.4.2", "3.1.2", "4.3.2", "5.1.4"]}
L2 = {f"aip-{s.replace('.', '-')}-01": s for s in (
    "1.1.1", "1.2.3", "1.3.2", "1.4.2", "1.6.6", "2.1.3", "2.2.3", "2.3.1",
    "2.5.1", "3.2.1", "3.3.3", "3.4.1", "4.1.1", "4.2.2", "5.2.1",
)}
L3 = {f"aip-{s.replace('.', '-')}-01": s for s in (
    "1.1.3", "1.2.1", "1.2.4", "1.3.3", "1.3.4", "1.4.3", "1.4.4", "1.4.5",
    "1.5.2", "1.5.3", "1.5.5", "1.5.6", "1.6.1", "1.6.2", "1.6.4", "1.6.5",
)}


L4_TO_L7 = {f"aip-{s.replace('.', '-')}-01": s for s in (
    "2.1.1", "2.1.2", "2.1.4", "2.1.7", "2.2.2", "2.3.2", "2.3.4", "2.3.5",
    "2.4.1", "2.4.4", "2.5.2", "2.5.3", "2.5.5", "2.5.6",
    "3.1.4", "3.1.5", "3.2.3", "3.3.1", "3.3.2", "3.4.3",
    "4.1.2", "4.1.3", "4.2.3", "4.2.4", "4.2.5", "4.2.6", "4.3.3", "4.3.4",
    "4.3.5", "4.3.6",
    "5.1.1", "5.1.2", "5.1.3", "5.1.5", "5.1.7", "5.1.8", "5.1.9", "5.2.2",
    "5.2.3", "5.2.5",
)}


L4_APPLIED = {key[:-2] + "02": skill for key, skill in L4_TO_L7.items() if skill.startswith("2.")}


@pytest.fixture(scope="module")
def material():
    tasks, bank, excluded = read_content(ROOT / "content")
    assert not excluded, f"Invalid or unverified entries: {excluded}"
    original = BASE_IDS | L1.keys() | L2.keys() | L3.keys() | L4_TO_L7.keys() | L4_APPLIED.keys()
    counts = Counter(bank[key].skill for key in original)
    expansion = {"aip-" + k.replace(".", "-") + "-02" for k, n in counts.items() if n == 1}
    assert len(expansion) == 82 and bank.keys() == original | expansion
    return tasks, list(bank.values())


def test_study_plan_matches_matrix(material):
    tasks, questions = material
    rows = {}
    matrix = (ROOT / "MATRICE-AIP-C01.md").read_text(encoding="utf-8")
    for line in matrix.splitlines():
        if not re.match(r"^\|\s*\*\*\d+\.\d+\*\*", line):
            continue
        objective, notes, _, practice, _ = map(str.strip, line.strip("|").split("|"))
        key = objective.split("**")[1]
        assert key not in rows
        rows[key] = (re.findall(r"\[([^\]]+)\]\(", notes), int(practice))

    assert len(rows) == len(tasks) == 20
    assert {t["id"]: t["notes"] for t in tasks} == {k: v[0] for k, v in rows.items()}
    by_task = {t["id"]: t["skills"] for t in tasks}
    assert all(q.skill in by_task[q.task] for q in questions)
    assert all(t["name"].strip() and t["scenario"].strip() for t in tasks)
    original = [q for q in questions if q.id in BASE_IDS]
    assert Counter(q.task for q in original) == {k: v[1] for k, v in rows.items()}
    assert Counter(q.task[0] for q in original) == {"1": 8, "2": 6, "3": 5, "4": 3, "5": 3}
    through_l3 = [q for q in questions if q.id in BASE_IDS | L1.keys() | L2.keys() | L3.keys()]
    through_l2 = [q for q in through_l3 if q.id not in L3]
    through_l1 = [q for q in through_l2 if q.id not in L2]
    assert Counter(q.task[0] for q in through_l1) == {"1": 9, "2": 7, "3": 6, "4": 4, "5": 4}
    assert Counter(q.task[0] for q in through_l2) == {"1": 14, "2": 11, "3": 9, "4": 6, "5": 5}
    assert Counter(q.task[0] for q in through_l3) == {"1": 30, "2": 11, "3": 9, "4": 6, "5": 5}
    assert Counter(q.task[0] for q in questions) == {"1": 57, "2": 50, "3": 30, "4": 32, "5": 28}
    skills = {s for t in tasks for s in t["skills"]}
    assert len(skills) == 98
    assert len({q.skill for q in original}) == 22
    assert len({q.skill for q in through_l1}) == 27
    added = [q for q in through_l3 if q.id not in BASE_IDS]
    assert {q.id: q.skill for q in added} == L1 | L2 | L3
    assert Counter(q.task for q in added if q.id not in L3) == {key: 1 for key in by_task}
    assert len(through_l2) == 45 and len({q.skill for q in through_l2}) == 42
    covered = {q.skill for q in through_l3}
    assert len(through_l3) == 61 and len(covered) == 58
    assert Counter(s[0] for s in covered) == {"1": 28, "2": 11, "3": 9, "4": 6, "5": 4}
    assert {s for s in skills if s.startswith("1.")} <= covered
    assert skills - covered == set(L4_TO_L7.values())
    core = through_l3 + [q for q in questions if q.id in L4_TO_L7]
    assert len(core) == 101 and {q.skill for q in core} == skills
    assert len({q.skill for q in questions if q.task.startswith("2.")}) == 25
    assert len(questions) == 197 and {q.skill for q in questions} == skills


def test_scenario_pairs_and_reasoning(material):
    _, questions = material
    bank = {q.id: q for q in questions}
    assert Counter(Counter(q.skill for q in questions).values()) == {2: 97, 3: 1}
    assert len({q.reasoning.requirement for q in questions}) == len(bank)
    for q in questions:
        detail = q.reasoning
        assert detail.cue in q.question and detail.distractor.strip(), q.id
        other = bank[detail.related]
        assert other.id != q.id and other.skill == q.skill
        assert detail.change == other.reasoning.requirement
        assert other.card != q.card


def test_remaining_skills_match_register(material):
    tasks, questions = material
    register = (ROOT / "docs/REGISTRO-76-QUIZ-AIP-C01.md").read_text(encoding="utf-8")
    phase = None
    lots = defaultdict(dict)
    for line in register.splitlines():
        if heading := re.match(r"^## L([1-7])\b", line):
            phase = int(heading[1])
        elif line.startswith("|") and (row := re.search(r"(\d+\.\d+\.\d+).*?(aip-\d+-\d+-\d+-\d+)", line)):
            skill, key = row.groups()
            assert phase and key not in lots[phase]
            assert key == f"aip-{skill.replace('.', '-')}-01"
            lots[phase][key] = skill
    assert lots[1] == L1 and lots[2] == L2 and lots[3] == L3
    assert [len(lots[i]) for i in range(4, 8)] == [14, 6, 10, 10]
    assert lots[4] | lots[5] | lots[6] | lots[7] == L4_TO_L7
    assert {q.id: q.skill for q in questions if q.id in L4_TO_L7} == L4_TO_L7
    assert {s for t in tasks for s in t["skills"]} == {q.skill for q in questions}


def test_rag_pilot(material):
    _, questions = material
    pilot = questions[:5]
    assert [q.id for q in pilot] == [f"rag-{i:02}" for i in range(1, 6)]
    assert [q.skill for q in pilot] == ["1.5.4"] * 3 + ["5.2.4"] * 2
    assert all(len(q.correct) == 1 for q in pilot)
    first = pilot[0]
    assert first.note == "Hybrid Search" and first.section == "When to Use"
    assert "PRD-9821-X" in first.question
    correct = next(option for option in first.options if option.id == first.correct[0])
    assert "HYBRID" in correct.text


def test_questions_cards_and_sources(material):
    _, questions = material
    assert len({q.question.strip().casefold() for q in questions}) == len(questions)
    assert len({q.card.front.strip().casefold() for q in questions}) == len(questions)
    assert Counter(len(q.correct) for q in questions if q.id in BASE_IDS) == {1: 21, 2: 4}
    assert Counter(len(q.correct) for q in questions if q.id in L1) == {1: 4, 2: 1}
    assert Counter(len(q.correct) for q in questions if q.id in BASE_IDS | L1.keys() | L2.keys()) == {1: 36, 2: 9}
    assert Counter(len(q.correct) for q in questions) == {1: 169, 2: 28}
    applied = [q for q in questions if q.id in L4_APPLIED]
    assert {q.id: q.skill for q in applied} == L4_APPLIED
    assert Counter(len(q.correct) for q in applied) == {1: 11, 2: 3}
    assert {q.skill for q in applied if len(q.correct) == 2} == {"2.1.4", "2.3.5", "2.5.6"}
    assert {q.skill for q in questions if q.id in L4_TO_L7 and len(q.correct) == 2} == {
        "2.1.4", "2.3.5", "2.5.6", "3.1.4", "4.2.5", "5.1.5", "5.1.9", "5.2.2"
    }
    assert {q.skill for q in questions if q.id in L3 and len(q.correct) == 2} == {
        "1.1.3", "1.4.5", "1.6.4"
    }
    assert {q.skill for q in questions if q.id in L1 and len(q.correct) == 2} == {"4.3.2"}
    assert {q.skill for q in questions if q.id in L2 and len(q.correct) == 2} == {
        "1.2.3", "2.1.3", "3.2.1", "4.1.1"
    }
    sources = json.loads((ROOT / "content/sources.json").read_text(encoding="utf-8"))
    assert sources["claims"].keys() == {q.id for q in questions}
    assert not any(r["note"] == "AWS API Gateway" and r["section"] == "The Streaming Problem"
                   for r in sources["supplements"])
    for q in questions:
        claim = sources["claims"][q.id]
        assert claim["version"] == q.version
        if q.id not in BASE_IDS:
            assert claim["reviewedAt"]
            for field in ("digest", "lineDigest"):
                assert re.fullmatch(r"[a-f0-9]{64}", claim[field]), (q.id, field)
            assert set(claim.get("additional", [])) <= sources["titles"].keys(), q.id
            assert claim["status"] == "matched", q.id
        assert q.source in sources["titles"]
        assert q.selected is None and q.answeredAt is None, q.id
        assert re.fullmatch(r"[1-5]\.\d+\.\d+", q.skill), q.id
        assert all(s.strip() for s in (q.note, q.section, q.question, q.card.front, q.card.back)), q.id
        url = urlsplit(q.source)
        assert (url.scheme, url.netloc) == ("https", "docs.aws.amazon.com"), q.id
        assert url.path.endswith(".html") and not any(c.isspace() for c in q.source), q.id
        assert len(q.options) == 3 + len(q.correct), q.id
        assert ("Choose TWO" in q.question) == (len(q.correct) == 2), q.id
        for field in ("text", "explanation"):
            values = {getattr(o, field).strip().casefold() for o in q.options}
            assert "" not in values and len(values) == len(q.options), (q.id, field)


def test_note_references_against_original_vault(material, tmp_path):
    configured = os.environ.get("AIP_TEST_VAULT")
    path = Path(configured).expanduser() if configured else DEFAULT_VAULT
    if not configured and not path.is_dir():
        pytest.skip("Set AIP_TEST_VAULT to check the original Markdown references")

    tasks, questions = material
    headings = defaultdict(list)
    db_path = tmp_path / "source-check.db"
    storage.migrate(db_path)
    scanned = vault.files(path.resolve())
    with storage.database(db_path, write=True) as db:
        index = library.build(db, ROOT / "content", scanned, tasks, {q.id: q for q in questions})
        for row in db.execute("SELECT path,body FROM notes WHERE active"):
            assert scanned[row["path"]][1] == row["body"]
    assert len(index.lessons) == 8
    for key, row in index.rows.items():
        headings[row["title"]].append(index.headings[key])
    assert Counter(l["status"] for links_in_note in index.links.values()
                   for l in links_in_note) == {"ok": 1184}
    titles = {title for t in tasks for title in t["notes"]} | {q.note for q in questions}
    assert not {t for t in titles if len(headings[t]) != 1}, "Missing or ambiguous source note"
    claims = json.loads((ROOT / "content/sources.json").read_text(encoding="utf-8"))["claims"]
    for q in questions:
        matches = links.matching_headings(headings[q.note][0], q.section)
        assert len(matches) == 1, (q.id, q.section)
        if q.id not in BASE_IDS:
            assert matches[0]["digest"] == claims[q.id]["digest"], q.id


def test_reader_references(material, tmp_path):
    from fastapi.testclient import TestClient
    from .main import create_app

    configured = os.environ.get("AIP_TEST_VAULT")
    path = Path(configured).expanduser() if configured else DEFAULT_VAULT
    if not configured and not path.is_dir():
        pytest.skip("Set AIP_TEST_VAULT to check the original links")
    with TestClient(create_app(data_dir=tmp_path, vault_path=path),
                    base_url="http://127.0.0.1") as client:
        summary = client.get("/api/state").json()
        notes = {n["title"]: n for n in summary["notes"]}
        docs = {name: client.get("/api/notes/" + n["id"]).json()
                for name, n in notes.items() if n["sources"]}
        refs = {r["question"]: r for d in docs.values() for r in d["references"] if r["question"]}
        assert refs.keys() == {q.id for q in material[1]}
        assert not summary["guideError"] and len(summary["guides"]) == 58
        for guide in summary["guides"]:
            for binding in guide["bindings"]:
                note = notes[binding["note"]]
                assert binding["noteId"] == note["id"] and binding["available"]
                assert guide["id"] in docs[note["title"]]["guideIds"]
        for q in material[1]:
            ref = refs[q.id]
            assert ref["anchor"] and not ref["suspended"]
            assert q.source in {s["url"] for s in ref["sources"]}
            if q.id not in BASE_IDS:
                assert ref["line"] is not None, q.id
                assert ref["status"] == "matched", q.id
        gateway = [r for r in docs["AWS API Gateway"]["references"]
                   if r["section"] == "The Streaming Problem"]
        assert {r["question"] for r in gateway if r["status"] == "matched" and r["question"]} == {
            "aip-2-5-1-01", "aip-2-5-1-02"}
        if len(notes) == 105 and refs["rag-01"]["status"] == "matched":
            incoming = docs["Hybrid Search"]["incoming"]
            assert len(incoming) == 20
            assert len({r["source"] for r in incoming}) == 12
            assert any(r["source"] == notes["RAG Troubleshooting"]["id"] and r["line"] == 53
                       for r in incoming)
            assert refs["audit-01"]["status"] == "matched"
            assert refs["rag-02"]["sources"][0]["url"].endswith("/rerank.html")
            assert not [k for k, r in refs.items() if r["status"] == "stale"]


def test_english_study_material(material):
    tasks, questions = material
    assert tasks[0]["name"] == "Design a solution"
    assert questions[0].card.front.startswith("How would you search")
    assert all("nameEn" not in t and "scenarioEn" not in t for t in tasks)
    sources = json.loads((ROOT / "content/sources.json").read_text(encoding="utf-8"))
    assert all(isinstance(t, str) and t.strip() for t in sources["titles"].values())
    assert all(r["claim"].strip() for r in sources["claims"].values())
    assert all(r["claim"].strip() and r["title"].strip() for r in sources["supplements"])


@pytest.mark.parametrize("url", [
    "http://www.certup.it/lesson",
    "https://localhost/lesson",
    "https://www.certup.it.invalid/lesson",
    "https://reader@www.certup.it/lesson",
    "https://www.certup.it:9000/lesson",
    "https://www.certup.it/lesson\n",
    "https://github.com/aws-samples/repository/blob/main/lesson.md",
])
def test_guide_url_policy(url):
    source = json.loads((ROOT / "content/guides.json").read_text(encoding="utf-8"))
    card = next(g for g in source["resources"] if g["kind"] == "lesson")
    with pytest.raises(ValueError, match="approved guide host|pin a file"):
        guides.Resource.model_validate_json(json.dumps({**card, "url": url}), strict=True)


def test_guide_integrity(material):
    tasks, questions = material
    bank = {q.id: q for q in questions}
    skills = {(t["id"], skill) for t in tasks for skill in t["skills"]}
    catalog, error = guides.load(ROOT / "content", skills, bank)
    assert not error
    assert len({r.url for r in catalog.resources}) == len(catalog.resources) == 58
    assert len({r.example for r in catalog.resources if r.example}) == 58
    assert len({r.summary for r in catalog.resources}) == 58
    assert {r.language for r in catalog.resources} == {"en"}
    assert sum(r.cloudCost for r in catalog.resources) == 2
    assert all(r.reuse == "link-only" for r in catalog.resources)
    assert len(catalog.bindings) == 91
    for phase, expected, readings in [(1, L1, 6), (2, L2, 14), (3, L3, 8)]:
        selected = [b for b in catalog.bindings if b.phase == phase]
        assert {b.questionId for b in selected} == expected.keys()
        assert len({b.resourceId for b in selected}) == readings
    resources = {r.id: r for r in catalog.resources}
    previous = {b.resourceId for b in catalog.bindings if b.phase < 3}
    assert {b.resourceId for b in catalog.bindings if b.phase == 3} - previous == {
        "certup-model-selection", "certup-model-lifecycle"}
    for phase in range(4, 8):
        assert {b.questionId for b in catalog.bindings if b.phase == phase and b.practiceSet == 1} == {
            k for k, s in L4_TO_L7.items() if int(s[0]) + 2 == phase}
    applied = [b for b in catalog.bindings if b.practiceSet != 1]
    assert {(b.phase, b.practiceSet) for b in applied} == {(4, 2)}
    assert len(applied) == 14 and {b.questionId for b in applied} == L4_APPLIED.keys()
    new = {b.resourceId for b in applied} - {b.resourceId for b in catalog.bindings if b.practiceSet == 1}
    assert new == {"agent-memory-scope", "agent-mcp-tools", "async-inference-retries"}
    assert {r.id for r in catalog.resources if r.italianReading} == new
    assert len({resources[key].italianReading for key in new}) == 3
    for field in ("title", "summary", "example", "decision", "limitation"):
        applied_values = {getattr(b, field) or getattr(resources[b.resourceId], field) for b in applied}
        assert None not in applied_values and len(applied_values) == 14, field
        values = {getattr(b, field) or getattr(resources[b.resourceId], field)
                  for b in catalog.bindings if b.phase == 3}
        assert None not in values and len(values) == 16, field
    shared = [b for b in catalog.bindings if b.resourceId == "alaudeen-part-2"]
    assert {bank[b.questionId].skill for b in shared} == {"2.5.1", "3.3.3"}
    assert len({b.example for b in shared if b.example}) == 2
    assert len({b.decision for b in shared if b.decision}) == 2
    first = next(r for r in catalog.resources if r.kind == "lesson")
    binding = next(b for b in catalog.bindings if b.questionId == "aip-1-5-1-01")
    with pytest.raises(ValueError, match="duplicate guide ID"):
        duplicate = first.model_copy(update={"url": first.url + "#distinct"})
        catalog.model_copy(update={"resources": [*catalog.resources, duplicate]}).validate_links(bank, skills)
    with pytest.raises(ValueError, match="duplicate guide ID or URL"):
        duplicate = first.model_copy(update={"id": "copy", "url": first.url.rstrip("/")})
        catalog.model_copy(update={"resources": [*catalog.resources, duplicate]}).validate_links(bank, skills)
    with pytest.raises(ValueError, match="duplicate binding"):
        catalog.model_copy(update={"bindings": [*catalog.bindings, binding]}).validate_links(bank, skills)
    with pytest.raises(ValueError, match="inconsistent guide phases"):
        changed = binding.model_copy(update={"phase": 2})
        bindings = [changed if b == binding else b for b in catalog.bindings]
        catalog.model_copy(update={"bindings": bindings}).validate_links(bank, skills)
    with pytest.raises(ValueError, match="inconsistent guide phases or practice sets"):
        changed = binding.model_copy(update={"practiceSet": 2})
        bindings = [changed if b == binding else b for b in catalog.bindings]
        catalog.model_copy(update={"bindings": bindings}).validate_links(bank, skills)
    with pytest.raises(ValueError, match="Expected a CertUp lesson"):
        guides.Resource.model_validate({**first.model_dump(), "italianReading": "https://aws.amazon.com/learn/test"})
    with pytest.raises(ValueError, match="missing question binding"):
        catalog.model_copy(update={"bindings": []}).validate_links(bank, skills)
    with pytest.raises(ValueError, match="unknown skill"):
        catalog.validate_links(bank, set())
    with pytest.raises(ValueError, match="missing question"):
        catalog.validate_links({}, skills)
