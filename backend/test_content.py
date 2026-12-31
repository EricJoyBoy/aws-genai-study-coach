"""Offline checks for the packaged AIP-C01 study material.

Set AIP_TEST_VAULT to the reference obsidian-vault folder to check note anchors
on any machine. Never require network access or the user's study database.
"""

from collections import Counter, defaultdict
import os
from pathlib import Path
import re
from urllib.parse import urlsplit

import pytest

from . import vault
from .main import DEFAULT_VAULT, ROOT, read_content


@pytest.fixture(scope="module")
def material():
    tasks, bank, excluded = read_content(ROOT / "content")
    assert not excluded, f"Invalid or unverified entries: {excluded}"
    assert len(bank) == 25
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
    assert Counter(q.task for q in questions) == {k: v[1] for k, v in rows.items()}
    assert Counter(q.task[0] for q in questions) == {"1": 8, "2": 6, "3": 5, "4": 3, "5": 3}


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
    assert Counter(len(q.correct) for q in questions) == {1: 21, 2: 4}
    for q in questions:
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


def test_note_references_against_original_vault(material):
    configured = os.environ.get("AIP_TEST_VAULT")
    path = Path(configured).expanduser() if configured else DEFAULT_VAULT
    if not configured and not path.is_dir():
        pytest.skip("Set AIP_TEST_VAULT to check the original Markdown references")

    tasks, questions = material
    headings = defaultdict(list)
    for filename, (_, markdown) in vault.files(path.resolve()).items():
        prose = re.sub(r"^(`{3,}|~{3,}).*?^\1[ \t]*$", "", markdown, flags=re.M | re.S)
        headings[Path(filename).stem].append(set(re.findall(r"^#{1,6} (.+)$", prose, re.M)))
    titles = {title for t in tasks for title in t["notes"]} | {q.note for q in questions}
    assert not {t for t in titles if len(headings[t]) != 1}, "Missing or ambiguous source note"
    for q in questions:
        assert q.section in headings[q.note][0], (q.id, q.note, q.section)
