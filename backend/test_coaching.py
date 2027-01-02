"""Isolated API checks. No external traffic or changes to the learner's database."""
from copy import deepcopy
from datetime import datetime, UTC, timedelta
import json
import os
from pathlib import Path
from shutil import copytree
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from . import tutor
from .main import DEFAULT_VAULT, ROOT, create_app
from .evaluate_tutor import run, scores
from .storage import database, migrate


@pytest.fixture
def env(tmp_path):
    e = SimpleNamespace(now=datetime(2027, 1, 4, 18, tzinfo=UTC), vault=tmp_path / "notes",
                        content=copytree(ROOT / "content", tmp_path / "content"))
    e.vault.mkdir()

    def launch(name="test"):
        return TestClient(create_app(data_dir=tmp_path / name, content_dir=e.content,
                                     vault_path=e.vault, clock=lambda: e.now),
                          base_url="http://127.0.0.1")
    e.launch = launch
    return e


def get(c, path="state"):
    return c.get("/api/" + path).raise_for_status().json()


def post(c, path, status=200, **body):
    response = c.post("/api/" + path, json=body)
    assert response.status_code == status, (path, response.text[:200])
    return response.json()


def start(c, **body):
    return post(c, "coach/attempts", **body)


def act(c, a, op, **body):
    return post(c, "coach/attempts/" + a["id"] + "/" + op, **body)


def guided(c, key="rag-01"):
    a = start(c, lesson=key)
    act(c, a, "choices")
    return act(c, a, "answer", selected=["d"])


def test_guided_persistence_grading_and_card_isolation(env):
    with env.launch() as c:
        initial = get(c)
        assert len(initial["coach"]["lessons"]) == 2
        a = start(c, lesson="rag-01")
        assert not a["options"] and not a["clues"] and "feedback" not in a
        assert "source" not in a and a["correct"] is None
        act(c, a, "answer", selected=["b"], status=409)
        hint = act(c, a, "hint", revision=0)
        assert hint["assisted"] and len(hint["clues"]) == 1
        act(c, a, "choices", revision=0, status=409)
        choices = act(c, a, "choices", revision=1)
        assert all(set(o) == {"id", "text"} for o in choices["options"])
        act(c, a, "draft", selected=["x"], status=422)
        act(c, a, "draft", selected=["d"])
    with env.launch() as c:
        resumed = start(c, lesson="rag-01")
        assert resumed["id"] == a["id"] and resumed["draft"] == ["d"]
        assert resumed["options"] == choices["options"] and resumed["clues"] == hint["clues"]
        act(c, a, "hint")
        assert len(act(c, a, "hint")["clues"]) == 2
        result = act(c, a, "answer", selected=["d"])
        assert "generation" in result["recover"] and result["next"] == "contrast"
        assert not result["correct"] and result["feedback"]["correct"] == ["b"]
        assert act(c, a, "answer", selected=["d"], revision=0) == result
        act(c, a, "answer", selected=["b"], status=409)
        follow = start(c, origin=a["id"])
        assert "bulletin" in follow["question"] and follow["kind"] == "contrast"
        assert start(c, origin=a["id"]) == follow
        act(c, follow, "answer", selected=["c"])
        assert get(c, "coach/attempts/" + a["id"])["next"] == "contrast"
        after = get(c)
        assert len(after["coach"]["checks"]) == 1 and len(after["coach"]["attempts"]) == 2
        assert initial["questions"] == after["questions"] and not after["history"]


def test_catalog_isolation_and_suspension(env):
    file = env.content / "coaching.json"
    rows = json.loads(file.read_text())
    rows[0]["version"] += 1
    file.write_text(json.dumps(rows))
    with env.launch() as c:
        state = get(c)
        assert len(state["coach"]["lessons"]) == 1 and state["coach"]["warnings"]
        assert len(state["questions"]) == len(c.app.state.bank)
        start(c, lesson="rag-01", status=404)
        key = "aip-1-5-1-01"
        note = env.vault / (c.app.state.bank[key].note + ".md")
        note.write_text("Test")
        post(c, "refresh")
        a = start(c, lesson=key)
        note.write_text("Changed")
        post(c, "refresh")
        act(c, a, "hint", status=409)
        assert not get(c)["coach"]["lessons"]


def test_ordinary_practice_contrast_and_partial_answers(env):
    with env.launch() as c:
        ids = ["rag-0" + str(i) for i in range(1, 6)] + ["aip-4-3-2-01"]
        s = post(c, "sessions", ids=ids, label="Ordinary")["id"]
        start(c, origin=s, question=ids[0], status=409)
        for key in ids:
            q = c.app.state.bank[key]
            selection = ["d"] if key == ids[0] else q.correct[:1]
            post(c, "sessions/" + s + "/answer", id=key, selected=selection)
        info = get(c, "coach/followup/" + s + "/" + ids[0])
        assert info["kind"] == "contrast" and "generation" in info["recover"]
        assert "uncovered" in get(c, "coach/followup/" + s + "/" + ids[-1])["recover"]
        a = start(c, origin=s, question=ids[0])
        assert a["kind"] == "contrast"
        act(c, a, "answer", selected=["c"])
        assert len(get(c)["coach"]["checks"]) == 1
        post(c, "coach/exposed", ids=list(c.app.state.bank))
        assert start(c, origin=s, question=ids[-1])["kind"] == "repeat"
        b = guided(c)
        assert start(c, origin=b["id"])["kind"] == "repeat"


def test_suspended_contrast_falls_back_to_available_unseen_items(env):
    note = env.vault / "RAG Troubleshooting.md"
    note.write_text("Original")
    with env.launch() as c:
        origin = guided(c)["id"]
        contrast = start(c, origin=origin)
        assert contrast["kind"] == "contrast"
        note.write_text("Needs review")
        post(c, "refresh")
        act(c, contrast, "answer", selected=["c"], status=409)
        other = start(c, origin=origin)
        assert other["kind"] == "skill" and other["question"] == c.app.state.bank["rag-03"].question
        assert start(c, origin=guided(c)["id"])["kind"] == "objective"
        post(c, "coach/exposed", ids=[q.id for q in c.app.state.bank.values() if q.task == "1.5"])
        assert start(c, origin=guided(c)["id"])["kind"] == "repeat"


def test_delayed_first_exposure_backup_atomicity_and_exhaustion(env):
    with env.launch() as c:
        old = get(c, "backup")
        assert old["version"] == 1
        guided(c)
        due, = get(c)["coach"]["checks"]
        assert not due["due"] and not due["attempt"]
        env.now += timedelta(hours=167, minutes=59)
        guided(c)
        assert get(c)["coach"]["checks"] == [due]
        start(c, check=due["id"], status=409)
        env.now += timedelta(minutes=1)
        assert get(c)["coach"]["checks"][0]["due"]
        defer = "coach/checks/" + due["id"] + "/defer"
        post(c, defer)
        assert get(c)["coach"]["checks"][0]["deferred"]
        post(c, defer)
        a = start(c, check=due["id"])
        assert start(c, check=due["id"]) == a
        assert "feedback" not in a and not a["clues"] and "source" not in a
        act(c, a, "hint", status=409)
        snapshot = get(c, "backup")
        active = snapshot["coach"]["attempts"][-1]
        assert snapshot["version"] == 2 and a["question"] not in json.dumps(snapshot)
        assert active["correct"] is None and not set(active) & {"options", "explanations"}
        post(c, "sessions", label="Hidden", ids=[active["item"]], status=404)
        solution = c.app.state.coaching.cases[active["item"]].question.correct
    with env.launch("fresh") as c:
        post(c, "restore", **snapshot)
        assert start(c, check=due["id"]) == a
        before = get(c, "backup")
        invalid = deepcopy(snapshot)
        invalid["coach"]["attempts"][-1]["version"] += 1
        post(c, "restore", **invalid, status=409)
        assert before == get(c, "backup")
        result = act(c, a, "answer", selected=solution)
        assert result["correct"] and not result["assisted"]
        assert act(c, a, "answer", selected=solution) == result
        assert not get(c)["coach"]["checks"]
        guided(c)
        env.now += timedelta(days=7)
        second = start(c, check=get(c)["coach"]["checks"][0]["id"])
        assert second["question"] != a["question"]
        act(c, second, "assist")
        assert act(c, second, "skip")["assisted"]
        guided(c)
        env.now += timedelta(days=7)
        empty, = get(c)["coach"]["checks"]
        assert not empty["available"]
        start(c, check=empty["id"], status=409)
        post(c, "restore", **old)
        assert not get(c)["coach"]["attempts"]
        assert get(c, "backup")["version"] == 1


def test_v1_migration(tmp_path):
    path = tmp_path / "study.db"
    with database(path, write=True) as db:
        db.execute("CREATE TABLE sessions (id TEXT PRIMARY KEY, snapshot TEXT NOT NULL)")
        db.execute("INSERT INTO sessions VALUES ('prior','preserved')")
        db.execute("PRAGMA user_version=1")
    migrate(path)
    migrate(path)
    with database(path) as db:
        assert db.execute("PRAGMA user_version").fetchone()[0] == 2
        assert db.execute("SELECT snapshot FROM sessions").fetchone()[0] == "preserved"
        assert not db.execute("SELECT * FROM coach_checks").fetchall()


RATES = dict(enabled=True, region="us-east-1", model="test-model",
             inputRate=1, outputRate=2, limit=.1, budget=1)
QUERY = "How does the amber sensor work?"


def sensor(env):
    file = env.vault / "Meter.md"
    file.write_text("# Operation\nThe amber sensor signals low pressure.\n## Installation\nSecret wiring")
    return file


def test_tutor_local_sources_and_consent(env, monkeypatch):
    sensor(env)
    sent = []

    def fake(config, message):
        sent.append(json.loads(message))
        return json.dumps({"claims": [{"text": "Check the pressure.", "citation": "S1",
                                      "quote": "signals low pressure"}]})

    monkeypatch.setattr(tutor, "converse", fake)
    with env.launch() as c:
        assert not get(c, "tutor/settings")["enabled"]
        local = post(c, "tutor/preview", question=QUERY)
        hit, = local["passages"]
        assert not local["previewId"] and hit["heading"] == "Operation"
        assert hit["line"] == 2 and hit["version"] == get(c, "notes/" + hit["source"])["version"]
        post(c, "tutor/settings", enabled=True, status=422)
        post(c, "tutor/settings", **RATES)
        preview = post(c, "tutor/preview", question=QUERY, sources=[hit["source"]], section=hit["section"])
        token = preview["previewId"]
        assert token and not sent
        result = post(c, "tutor/ask", previewId=token)
        assert result["claims"][0]["citation"] == hit["id"]
        assert sent == [{"question": QUERY, "excerpts": {"S1": "The amber sensor signals low pressure."}}]
        post(c, "tutor/ask", previewId=token, status=409)
        assert get(c, "tutor/settings")["reserved"] == preview["estimate"]
        assert QUERY not in json.dumps(get(c, "backup"))
        post(c, "tutor/settings", **{**RATES, "budget": preview["estimate"]})
        assert not post(c, "tutor/preview", question=QUERY)["previewId"]
        post(c, "tutor/settings", **{**RATES, "limit": 1e-8})
        assert not post(c, "tutor/preview", question=QUERY)["previewId"]
        assert len(sent) == 1
    with env.launch() as c:
        assert not get(c, "tutor/settings")["enabled"]


def test_no_vault_guides_and_local_lessons(env):
    with env.launch() as c:
        local = post(c, "tutor/preview", question="hybrid search")
        lessons = {n["id"] for n in get(c)["notes"] if n.get("lesson")}
        assert any(h["source"].startswith("guide:") for h in local["passages"])
        assert any(h["source"] in lessons for h in local["passages"])
        for h in local["passages"]:
            if h["source"] in lessons:
                assert h["text"] in get(c, "notes/" + h["source"])["body"]
                continue
            guide = next(g for g in get(c)["guides"] if "guide:" + g["id"] == h["source"])
            assert guide["summary"].startswith(h["text"])
        assert not post(c, "tutor/preview", question="hybrid search", sources=["missing"])["passages"]


def test_preview_invalidated_by_change_expiration_or_conflict(env, monkeypatch):
    file = sensor(env)
    monkeypatch.setattr(tutor, "converse", lambda *_: pytest.fail("Unexpected model call"))
    with env.launch() as c:
        post(c, "tutor/settings", **RATES)
        preview = post(c, "tutor/preview", question=QUERY)
        file.write_text(file.read_text() + "\nRevision")
        post(c, "refresh")
        post(c, "tutor/ask", previewId=preview["previewId"], status=409)
        second = post(c, "tutor/preview", question=QUERY)
        monkeypatch.setattr(tutor, "monotonic", lambda: float("inf"))
        post(c, "tutor/ask", previewId=second["previewId"], status=409)
        for record in c.app.state.passages.records.values():
            if record[1] == "Meter" and record[3] == "Operation":
                record[-1].append({"question": None, "status": "conflict", "line": 2})
        warning = post(c, "tutor/preview", question=QUERY)
        assert not warning["previewId"] and "conflict" in warning["blocked"]
        assert get(c, "tutor/settings")["reserved"] == 0


@pytest.mark.parametrize("reply,code", [
    ("timeout", 503), ("", 502), ("{}", 502),
    ('{"claims":[{"text":"X","citation":"S2","quote":"signals low pressure"}]}', 502),
    ('{"claims":[{"text":"X","citation":"S1","quote":"invented quote"}]}', 502),
    ('{"claims":[]}', 200),
])
def test_reject_unsupported_or_empty_responses(env, monkeypatch, reply, code):
    sensor(env)

    def fake(*_):
        if reply == "timeout":
            raise TimeoutError()
        return reply

    monkeypatch.setattr(tutor, "converse", fake)
    with env.launch() as c:
        post(c, "tutor/settings", **RATES)
        preview = post(c, "tutor/preview", question=QUERY)
        result = post(c, "tutor/ask", previewId=preview["previewId"], status=code)
        if code == 200:
            assert not result["claims"] and result["answer"] == tutor.EMPTY
        assert get(c, "tutor/settings")["reserved"] == preview["estimate"]


def test_optional_sdk_converse_contract(monkeypatch):
    boto3 = pytest.importorskip("boto3")
    from botocore.stub import Stubber
    sdk = boto3.client("bedrock-runtime", region_name="us-east-1",
                       aws_access_key_id="fake", aws_secret_access_key="fake")
    monkeypatch.setattr(boto3, "client", lambda *args, **kwargs: sdk)
    text = '{"claims":[]}'
    result = {"output": {"message": {"role": "assistant", "content": [{"text": text}]}},
              "stopReason": "end_turn", "usage": {"inputTokens": 1, "outputTokens": 1, "totalTokens": 2},
              "metrics": {"latencyMs": 1}}
    with Stubber(sdk) as stub:
        stub.add_response("converse", result, {
            "modelId": RATES["model"], "system": [{"text": tutor.INSTRUCTION}],
            "messages": [{"role": "user", "content": [{"text": "sample"}]}],
            "inferenceConfig": {"maxTokens": 600}})
        assert tutor.converse(tutor.Settings(**RATES), "sample") == text
        stub.assert_no_pending_responses()


def test_reference_retrieval_and_conflicts(tmp_path):
    vault = Path(os.environ.get("AIP_TEST_VAULT") or DEFAULT_VAULT).expanduser()
    if not vault.is_dir():
        pytest.skip("Set AIP_TEST_VAULT to run tutor retrieval on the reference notes")
    with TestClient(create_app(data_dir=tmp_path, vault_path=vault),
                    base_url="http://127.0.0.1") as c:
        rows = list(run(c))
        assert len(rows) == 20
        assert scores(rows)["tutor"] >= 12 and scores(rows)["declined"] == 5
        for key in ("audit-01", "aip-2-5-1-01"):
            row = next(row for row in rows if row["key"] == key)
            assert not row["conflicts"] and any(hit["matched"] for hit in row["tutor"])
        assert scores(list(run(c, probes=True)))["tutor"] >= 4
