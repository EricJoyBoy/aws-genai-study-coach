"""Integration tests with isolated SQLite databases, clock, and Obsidian vault."""

from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, UTC
import json
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from .main import ROOT, create_app


@pytest.fixture
def env(tmp_path):
    vault = tmp_path / "vault"
    content = tmp_path / "content"
    content.mkdir()
    vault.mkdir()
    source = (ROOT / "content/questions.json").read_text(encoding="utf-8")
    questions = json.loads(source)[:5]
    (content / "tasks.json").write_text(
        (ROOT / "content/tasks.json").read_text(encoding="utf-8"), encoding="utf-8"
    )
    for q in questions:
        note = vault / (q["note"] + ".md")
        with note.open("a", encoding="utf-8") as file:
            file.write(f"## {q['section']}\nSample content {q['id']}\n")
    env = SimpleNamespace(
        vault=vault, content=content, questions=questions,
        now=datetime(2026, 12, 31, 23, 59, 30, tzinfo=UTC),
    )

    def save():
        (content / "questions.json").write_text(json.dumps(questions), encoding="utf-8")

    def launch(db="data"):
        app = create_app(vault_path=vault, content_dir=content,
                         data_dir=tmp_path / db, clock=lambda: env.now)
        return TestClient(app, base_url="http://127.0.0.1")

    env.launch, env.save = launch, save
    env.save()
    return env


def state(client):
    return client.get("/api/state").raise_for_status().json()


def note(client, title="Hybrid Search"):
    return next(n for n in state(client)["notes"] if n["title"] == title)


def start(client, questions):
    payload = {"label": "Quiz RAG", "ids": [q["id"] for q in questions]}
    return client.post("/api/sessions", json=payload).raise_for_status().json()


def test_index_refresh_readonly_and_search(env):
    vault = env.vault
    (vault / ".hidden.md").write_text("hidden")
    (vault / ".obsidian").mkdir()
    (vault / ".obsidian/settings.md").write_text("hidden")
    (vault / "outside.md").symlink_to(env.content / "tasks.json")
    (vault / "other").symlink_to(env.content)
    (vault / "Amazon CloudWatch.md").write_text("metrics")
    (vault / "IAM for ML Workloads.md").write_text("identity")
    sample = ("[[Hybrid Search#When to Use|link]]\n"
              "[[CloudWatch]] [[IAM\\|alias]] [[Missing]] [[#anchor]]\n"
              "```python\n[[not a link]]\n```\n`[[ignore inline]]`")
    path = vault / "01 - Domain 1 - Overview.md"
    path.write_text(sample)
    with env.launch() as client:
        before = state(client)
        assert before["missing"] == {"Missing": 1}
        assert before["aliases"]["IAM"] == "IAM for ML Workloads"
        assert before["aliases"]["CloudWatch"] == "Amazon CloudWatch"
        assert note(client, "Amazon CloudWatch")["domains"] == [1, 4]
        assert len(before["notes"]) == len({q["note"] for q in env.questions}) + 3
        key = note(client)["id"]
        assert client.get("/api/search?q=Hybrid+Sear").json()["ids"][0] == key
        for query in ('("title" OR x*)', 'x " AND 9', '!!!', '*', "h'ello"):
            assert client.get("/api/search", params={"q": query}).is_success
        assert client.get("/api/notes/unknown").status_code == 404
        for _ in range(2):
            assert client.post("/api/refresh").is_success
        assert state(client) == before
    assert path.read_text() == sample


def test_progress_survives_refresh_and_bad_source(env):
    with env.launch() as client:
        key = note(client)["id"]
        endpoint = "/api/notes/" + key
        assert client.post(endpoint, json={"read": True, "favorite": True, "opened": True}).is_success
        source = env.vault / "Hybrid Search.md"
        source.write_text("changed source")
        assert client.post("/api/refresh").is_success
        assert "rag-01" in state(client)["suspended"]
        assert client.get(endpoint).json()["body"] == "changed source"
        assert note(client)["favorite"] and note(client)["read"]
        assert state(client)["lastNote"] == key
        source.write_bytes(b"\xff")
        assert client.post("/api/refresh").status_code == 409
        assert client.get(endpoint).json()["body"] == "changed source"
        env.vault.rename(env.vault.with_name("moved"))
    with env.launch() as client:
        assert client.get("/api/health").json()["error"]
        assert note(client)["id"] == key


def test_rename_and_ambiguous_reconciliation(env):
    with env.launch() as client:
        key = note(client)["id"]
        client.post("/api/notes/" + key, json={"favorite": True})
        source = (env.vault / "Hybrid Search.md").rename(env.vault / "Moved.md")
        assert client.post("/api/refresh").is_success
        assert note(client, "Moved")["id"] == key
        (env.vault / "Copy.md").write_text(source.read_text())
        source.rename(env.vault / "Original.md")
        assert client.post("/api/refresh").is_success
        archived = state(client)["renamed"][0]
        assert len(archived["candidates"]) == 2
        target = note(client, "Original")["id"]
        assert client.post("/api/reconcile", json={"id": key, "target": target}).is_success
        assert not state(client)["renamed"]
        assert note(client, "Original")["favorite"]
        assert not note(client, "Copy")["favorite"]


def test_rag_round_trip_and_retry(env):
    questions = env.questions
    with env.launch() as client:
        session = start(client, questions)
        assert all(q["correct"] is q["explanations"] is None for q in session["items"])
        assert "explanation" not in session["items"][0]["options"][0]
        url = f"/api/sessions/{session['id']}/answer"
        for index, q in enumerate(questions):
            selected = q["correct"] if index else ["a"]
            payload = {"id": q["id"], "selected": selected}
            response = client.post(url, json=payload).raise_for_status().json()
            assert response["items"][index]["correct"] == q["correct"]
            assert response["items"][index]["explanations"]
    original = questions[0]["question"]
    questions[0]["version"] += 1
    questions[0]["question"] = "New question"
    env.save()
    with env.launch() as client:
        first, = state(client)["history"]
        assert first["items"][0]["question"] == original
        assert sum(item["isCorrect"] for item in first["items"]) == 4
        assert all(item["answeredAt"] for item in first["items"])
        wrong = [item["id"] for item in first["items"]
                 if set(item["selected"]) != set(item["correct"])]
        assert wrong == ["rag-01"]
        assert first["items"][0]["note"] == "Hybrid Search"
        retry = start(client, questions[:1])
        assert retry["items"][0]["question"] == "New question"
        retry_url = f"/api/sessions/{retry['id']}/answer"
        payload = {"id": questions[0]["id"], "selected": questions[0]["correct"]}
        with ThreadPoolExecutor(max_workers=2) as pool:
            same = list(pool.map(lambda _: client.post(retry_url, json=payload).json(), [1, 2]))
        assert same[0] == same[1]
        assert client.post(retry_url, json={**payload, "selected": ["a"]}).status_code == 409
        assert state(client)["history"] == [same[0], first]


def test_question_validation_and_multiple_choices(env):
    env.questions[0]["correct"] = ["a", "c"]
    env.questions[1]["status"] = "draft"
    env.questions[2]["source"] = "https://example.com/unsafe"
    env.save()
    with env.launch() as client:
        assert len(state(client)["questions"]) == 3
        assert client.post("/api/sessions", json={"ids": ["rag-02"], "label": "x"}).status_code == 404
        session = start(client, env.questions[:1])
        assert session["items"][0]["count"] == 2
        url = f"/api/sessions/{session['id']}/answer"
        for invalid in ([], ["z"], ["a", "a"], ["a", "b", "c"]):
            assert client.post(url, json={"id": "rag-01", "selected": invalid}).status_code == 422
        answer = client.post(url, json={"id": "rag-01", "selected": ["c"]}).json()["items"][0]
        assert answer["isCorrect"] is False
        retry = start(client, env.questions[:1])
        url = f"/api/sessions/{retry['id']}/answer"
        answer = client.post(url, json={"id": "rag-01", "selected": ["c", "a"]}).json()["items"][0]
        assert answer["isCorrect"] is True


def test_fsrs_round_trip_and_restore_transaction(env):
    with env.launch() as client:
        key = note(client)["id"]
        client.post("/api/notes/" + key, json={"favorite": True, "opened": True})
        start(client, env.questions)
        assert client.post("/api/cards/rag-01", json={"rating": 0}).status_code == 422
        assert state(client)["questions"][0]["due"]
        client.post("/api/cards/rag-01", json={"rating": 1}).raise_for_status()
        assert not state(client)["questions"][0]["due"]
        env.now += timedelta(minutes=2)
        assert state(client)["questions"][0]["due"]
        client.post("/api/cards/rag-01", json={"rating": 3}).raise_for_status()
        before = state(client)
        assert before["questions"][0]["reviews"] == 2
        payload = client.get("/api/backup").json()
        assert "Sample content" not in json.dumps(payload)
    with env.launch("recovered") as client:
        client.post("/api/restore", json=payload).raise_for_status()
        client.post("/api/refresh").raise_for_status()
        after = state(client)
        assert before["history"] == after["history"]
        assert before["questions"] == after["questions"]
        assert note(client)["favorite"] and after["lastNote"] == note(client)["id"]
        malformed = {**payload, "reviews": list(reversed(payload["reviews"])), "history": []}
        assert client.post("/api/restore", json=malformed).status_code == 422
        assert client.post("/api/restore", json={"version": 2}).status_code == 422
        assert after == state(client)


def test_local_access_only(env):
    with env.launch() as client:
        assert client.get("/api/state", headers={"Host": "invalid.example"}).status_code == 400
        assert client.post("/api/refresh", headers={"Origin": "https://example.com"}).status_code == 403
        assert client.post("/api/refresh", headers={"Origin": "http://127.0.0.1"}).is_success
        assert client.get("/api/backup").headers["cache-control"] == "no-store"


def test_unavailable_vault_still_allows_practice_and_restoring_progress(env):
    with env.launch() as client:
        key = note(client)["id"]
        client.post("/api/notes/" + key, json={"favorite": True}).raise_for_status()
        payload = client.get("/api/backup").json()
    relocated = env.vault.rename(env.vault.with_name("elsewhere"))
    with env.launch("recovered") as client:
        assert not state(client)["notes"]
        assert state(client)["error"]
        assert len(state(client)["questions"]) == 5
        client.post("/api/restore", json=payload).raise_for_status()
        relocated.rename(env.vault)
        client.post("/api/refresh").raise_for_status()
        assert note(client)["favorite"]
        assert state(client)["error"] is None


def test_ambiguous_titles_and_explicit_reverification(env):
    (env.vault / "Duplicate").mkdir()
    duplicate = env.vault / "Duplicate" / "Hybrid Search.md"
    duplicate.write_text("Another document")
    (env.vault / "Example.md").write_text("[[Hybrid Search]]")
    with env.launch() as client:
        assert state(client)["ambiguous"] == {"Hybrid Search": 1}
        assert "rag-01" in state(client)["suspended"]
        duplicate.rename(duplicate.with_suffix(".txt"))
        client.post("/api/refresh").raise_for_status()
        assert not state(client)["suspended"]
        (env.vault / "Hybrid Search.md").write_text("## When to Use\nEdited")
        client.post("/api/refresh").raise_for_status()
        assert "rag-01" in state(client)["suspended"]
        env.questions[0]["version"] += 1
        env.save()
        client.post("/api/refresh").raise_for_status()
        assert not state(client)["suspended"]


def test_packaged_content_covers_all_tasks(tmp_path):
    with TestClient(create_app(data_dir=tmp_path, vault_path=tmp_path / "absent"),
                    base_url="http://127.0.0.1") as client:
        tasks = json.loads((ROOT / "content/tasks.json").read_text(encoding="utf-8"))
        bank = state(client)["questions"]
        assert {q["task"] for q in bank} == {task["id"] for task in tasks}
        assert len({q["card"]["front"] for q in bank}) >= 25
        for domain, minimum in enumerate([8, 6, 5, 3, 3], start=1):
            assert sum(q["task"].startswith(str(domain)) for q in bank) >= minimum
