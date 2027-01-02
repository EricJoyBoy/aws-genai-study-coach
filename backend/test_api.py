"""Integration tests with isolated SQLite databases, clock, and Obsidian vault."""

from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, UTC
from hashlib import sha256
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
        assert all(q["correct"] is q["explanations"] is q["reasoning"] is None for q in session["items"])
        assert "explanation" not in session["items"][0]["options"][0]
        url = f"/api/sessions/{session['id']}/answer"
        for index, q in enumerate(questions):
            selected = q["correct"] if index else ["a"]
            payload = {"id": q["id"], "selected": selected}
            response = client.post(url, json=payload).raise_for_status().json()
            assert response["items"][index]["correct"] == q["correct"]
            assert response["items"][index]["explanations"]
            assert response["items"][index]["reasoning"] == q["reasoning"]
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


def test_library_edits_stay_in_reader_and_index(env):
    source = env.vault / "Hybrid Search.md"
    original = source.read_bytes()
    edition = {
        "corrections": {source.name: {
            "digest": sha256(original).hexdigest(),
            "lines": {"2": "Reviewed wording for the retrieval scenario."},
        }},
        "relatedSections": {"Alternative": ["Hybrid Search", "when-to-use"]},
    }
    (env.content / "library.json").write_text(json.dumps(edition))
    (env.vault / "Overview.md").write_text("[[Alternative]]")
    with env.launch() as client:
        entry = note(client)
        document = "/api/notes/" + entry["id"]
        overview = "/api/notes/" + note(client, "Overview")["id"]
        assert entry["corrected"]
        assert "Reviewed wording" in client.get(document).json()["body"]
        assert client.get("/api/search?q=reviewed").json()["ids"] == [entry["id"]]
        assert "rag-01" not in state(client)["suspended"]
        link, = client.get(overview).json()["links"]
        assert (link["target"], link["anchor"]) == (entry["id"], "when-to-use")
        assert source.read_bytes() == original
        source.write_bytes(original + b"\nPersonal changes")
        (env.vault / "Alternative.md").write_text("# A dedicated note")
        client.post("/api/refresh").raise_for_status()
        assert not note(client).get("corrected")
        assert client.get(document).json()["body"] == source.read_text()
        assert "rag-01" in state(client)["suspended"]
        link, = client.get(overview).json()["links"]
        assert link["target"] == note(client, "Alternative")["id"]


def test_packaged_content_covers_all_tasks(tmp_path):
    with TestClient(create_app(data_dir=tmp_path, vault_path=tmp_path / "absent"),
                    base_url="http://127.0.0.1") as client:
        tasks = json.loads((ROOT / "content/tasks.json").read_text(encoding="utf-8"))
        info = state(client)
        bank = info["questions"]
        assert {q["task"] for q in bank} == {task["id"] for task in tasks}
        assert len({q["card"]["front"] for q in bank}) == info["catalogSize"] == 197
        assert len(info["catalogSkills"]) == 98
        assert set(info["catalogSkills"]) == {q["skill"] for q in bank}
        assert info["error"] and not info["guideError"]
        assert client.get("/api/guides").json() == {"guides": info["guides"], "guideError": None}
        assert len({g["url"] for g in info["guides"]}) == len(info["guides"]) == 58
        assert Counter(g["language"] for g in info["guides"]) == {"en": 58}
        bindings = [b for g in info["guides"] for b in g["bindings"]]
        assert all(g["status"] == "reviewed" and g["checkedAt"] for g in info["guides"])
        lesson_ids = {n["id"] for n in info["notes"] if n.get("lesson")}
        assert len(lesson_ids) == len(info["notes"]) == 8
        assert all(b["available"] for b in bindings)
        assert {b["noteId"] for b in bindings if b["noteId"]} == lesson_ids
        assert sum(bool(b["noteId"]) for b in bindings) == 15
        assert Counter(b["phase"] for b in bindings) == {1: 6, 2: 15, 3: 16, 4: 28, 5: 6, 6: 10, 7: 10}
        series = [b for b in bindings if b["phase"] == 4]
        assert Counter(b["practiceSet"] for b in series) == {1: 14, 2: 14}
        assert len({b["questionId"] for b in series}) == 28
        assert len({b["skill"] for b in series}) == 14
        assert sorted(b["skill"] for b in bindings if b["phase"] == 1) == [
            "1.5.1", "1.5.1", "2.4.2", "3.1.2", "4.3.2", "5.1.4",
        ]
        assert len({b["skill"] for b in bindings if b["phase"] == 2}) == 15
        assert {b["task"] for b in bindings} == {task["id"] for task in tasks}
        assert {b["questionId"] for b in bindings} == {
            q["id"] for q in bank if q["id"].startswith("aip-") and
            (q["id"].endswith("-01") or q["skill"] in {b["skill"] for b in series})}
        shared, = [g for g in info["guides"] if g["id"] == "alaudeen-part-2"]
        assert {b["skill"] for b in shared["bindings"]} == {"2.5.1", "3.3.3"}
        assert len({b["example"] for b in shared["bindings"]}) == 2
        assert len({b["decision"] for b in shared["bindings"]}) == 2
        assert info["history"] == [] and info["lastNote"] is None
        assert len(start(client, bank)["items"]) == 197


def test_guide_practice_round_trip_and_original_backup(env, tmp_path):
    # Export an actual pre-guides v1 backup, then restore into a fresh installation.
    packaged = json.loads((ROOT / "content/questions.json").read_text(encoding="utf-8"))
    env.questions[:] = [q for q in packaged if not q["id"].startswith("aip-")]
    env.save()
    with env.launch() as client:
        assert state(client)["guides"] == []
        client.post("/api/notes/" + note(client)["id"], json={"favorite": True}).raise_for_status()
        original = start(client, env.questions)
        client.post("/api/cards/rag-01", json={"rating": 3}).raise_for_status()
        first_card = state(client)["questions"][0]
        legacy = client.get("/api/backup").json()
        assert len(legacy["history"][0]["items"]) == 25 and legacy["version"] == 1

    app = create_app(vault_path=env.vault, data_dir=tmp_path / "upgraded", clock=lambda: env.now)
    with TestClient(app, base_url="http://127.0.0.1") as client:
        client.post("/api/restore", json=legacy).raise_for_status()
        restored = state(client)
        assert restored["history"] == [original] and note(client)["favorite"]
        assert restored["questions"][0] == first_card
        assert len(restored["guides"]) == 58
        added = [q for q in packaged if q["id"].startswith("aip-")]
        session = start(client, added)
        url = f"/api/sessions/{session['id']}/answer"
        for item, q in zip(session["items"], added, strict=True):
            assert item["correct"] is item["explanations"] is None
            assert all(set(o) == {"id", "text"} for o in item["options"])
            body = {"id": q["id"], "selected": q["correct"][::-1]}
            answered = client.post(url, json=body).raise_for_status().json()
            assert client.post(url, json=body).json() == answered
            client.post("/api/cards/" + q["id"], json={"rating": 3}).raise_for_status()
        assert all(q["isCorrect"] and q["explanations"] for q in answered["items"])
        multi = next(q for q in added if len(q["correct"]) == 2)
        partial = {"id": multi["id"], "selected": multi["correct"][:1]}
        assert client.post(url, json=partial).status_code == 409
        retry = start(client, [multi])
        result = client.post(f"/api/sessions/{retry['id']}/answer", json=partial).json()
        assert result["items"][0]["isCorrect"] is False
        assert client.post("/api/sessions", json={"label": "x", "ids": [multi["id"]] * 2}).status_code == 422
        before = state(client)
        backup = client.get("/api/backup").json()
        assert "guides" not in backup
        client.post("/api/restore", json=backup).raise_for_status()
        assert state(client) == before


@pytest.mark.parametrize("phase,size,skills,readings", [(1, 30, 27, 6), (2, 45, 42, 20), (3, 61, 58, 22), (7, 101, 98, 55)])
def test_previous_backup_restores_into_current_catalog(env, tmp_path, phase, size, skills, readings):
    # L1 originally shipped without a phase key. L2 also includes shared readings.
    catalog = json.loads((ROOT / "content/guides.json").read_text(encoding="utf-8"))
    bindings = [b for b in catalog["bindings"] if b.get("phase", 1) <= phase and b.get("practiceSet", 1) == 1]
    for binding in bindings:
        if binding.get("phase") == 1:
            binding.pop("phase")
    ids = {b["questionId"] for b in bindings}
    guides = {b["resourceId"] for b in bindings}
    catalog["bindings"] = bindings
    catalog["resources"] = [g for g in catalog["resources"] if g["id"] in guides]
    (env.content / "guides.json").write_text(json.dumps(catalog), encoding="utf-8")
    bank = json.loads((ROOT / "content/questions.json").read_text(encoding="utf-8"))
    env.questions[:] = [q for q in bank if q["id"] in ids or not q["id"].startswith("aip-")]
    env.save()
    pilot = [q for q in bank if q["id"] in ids]
    first = pilot[0]
    (env.vault / (first["note"] + ".md")).write_text(f"## {first['section']}\nPilot note\n")
    with env.launch() as client:
        original = state(client)
        assert original["catalogSize"] == size and len(original["catalogSkills"]) == skills
        assert len(original["guides"]) == readings and not original["guideError"]
        assert {b["phase"] for g in original["guides"] for b in g["bindings"]} == set(range(1, phase+1))
        key = note(client, first["note"])["id"]
        client.post("/api/notes/" + key, json={"favorite": True, "read": True}).raise_for_status()
        session = start(client, pilot)
        url = f"/api/sessions/{session['id']}/answer"
        client.post(url, json={"id": first["id"], "selected": first["correct"]}).raise_for_status()
        client.post("/api/cards/" + first["id"], json={"rating": 3}).raise_for_status()
        before = state(client)
        payload = client.get("/api/backup").raise_for_status().json()
        assert payload["version"] == 1 and len(payload["reviews"]) == 1
        assert any(r["question_id"] == first["id"] for r in payload["revisions"])

    app = create_app(vault_path=env.vault, data_dir=tmp_path / "l3", clock=lambda: env.now)
    with TestClient(app, base_url="http://127.0.0.1") as client:
        client.post("/api/restore", json=payload).raise_for_status()
        client.post("/api/refresh").raise_for_status()
        restored = state(client)
        assert restored["catalogSize"] == 197 and len(restored["guides"]) == 58
        assert not restored["suspended"] and not restored["guideError"]
        assert restored["history"] == before["history"]
        saved = note(client, first["note"])
        assert saved["favorite"] and saved["read"]
        old = {q["id"]: q for q in before["questions"]}
        current = {q["id"]: q for q in restored["questions"]}
        assert {key: current[key] for key in old} == old
        assert all(current[key]["reviews"] == 0 for key in current.keys() - old.keys())
        second = pilot[1]
        result = client.post(url, json={"id": second["id"], "selected": second["correct"]})
        assert result.raise_for_status().json()["items"][1]["isCorrect"]
        added = [q for q in bank if q["id"] not in old]
        assert len(start(client, added)["items"]) == 197 - size


def test_shared_skill_has_independent_cards_and_availability(env, tmp_path):
    bank = json.loads((ROOT / "content/questions.json").read_text(encoding="utf-8"))
    core, applied = [q for q in bank if q["skill"] == "2.1.4"]
    source = env.vault / (applied["note"] + ".md")
    source.write_text(f"## {applied['section']}\nInitial passage\n")
    app = create_app(vault_path=env.vault, data_dir=tmp_path / "sets", clock=lambda: env.now)
    with TestClient(app, base_url="http://127.0.0.1") as client:
        client.post("/api/cards/" + applied["id"], json={"rating": 3}).raise_for_status()
        reviews = {q["id"]: q["reviews"] for q in state(client)["questions"]}
        assert reviews[applied["id"]] == 1 and reviews[core["id"]] == 0
        source.write_text(f"## {applied['section']}\nEdited passage\n")
        client.post("/api/refresh").raise_for_status()
        bindings = [b for g in state(client)["guides"] for b in g["bindings"] if b["skill"] == "2.1.4"]
        assert {b["practiceSet"]: b["available"] for b in bindings} == {1: True, 2: False}
        assert start(client, [core])["items"][0]["id"] == core["id"]
        assert client.post("/api/cards/" + applied["id"], json={"rating": 3}).status_code == 404


@pytest.fixture
def guide_catalog(env):
    source = json.loads((ROOT / "content/guides.json").read_text(encoding="utf-8"))
    card = next(g for g in source["resources"] if g["id"] == "certup-chunking")
    binding = {"resourceId": card["id"], "questionId": "rag-01", "version": 1}
    return {"schemaVersion": 1, "resources": [card], "bindings": [binding]}


def test_guide_refresh_is_atomic_and_versioned(env, guide_catalog):
    path = env.content / "guides.json"
    path.write_text("{")
    with env.launch() as client:
        info = state(client)
        assert info["guideError"] and not info["guides"]
        assert len(info["questions"]) == 5
        path.write_text(json.dumps(guide_catalog))
        client.post("/api/refresh").raise_for_status()
        good = client.get("/api/guides").json()
        assert good["guideError"] is None and len(good["guides"]) == 1
        path.rename(path.with_suffix(".missing"))
        assert "Missing file" in client.post("/api/refresh").json()["guideError"]
        assert state(client)["guides"] == good["guides"]
        guide_catalog["resources"][0]["title"] = "Replacement"
        guide_catalog["bindings"][0]["version"] = 2
        path.write_text(json.dumps(guide_catalog))
        assert "rag-01 v2" in client.post("/api/refresh").json()["guideError"]
        assert state(client)["guides"] == good["guides"]
        env.questions[0]["version"] = 3
        env.save()
        client.post("/api/refresh").raise_for_status()
        stale = state(client)["guides"][0]
        assert stale["bindings"] == [] and stale["status"] == "stale"
        guide_catalog["bindings"][0]["version"] = 3
        path.write_text(json.dumps(guide_catalog))
        client.post("/api/refresh").raise_for_status()
        assert state(client)["guides"][0]["title"] == "Replacement"
        assert state(client)["guideError"] is None


def test_guide_anchors_and_suspension(env, guide_catalog):
    card = guide_catalog["resources"][0]
    guide_catalog["resources"].append({**card, "id": "draft", "url": card["url"] + "#draft",
                                       "status": "draft", "checkedAt": None})
    card["status"] = "unavailable"
    (env.content / "guides.json").write_text(json.dumps(guide_catalog))
    with env.launch() as client:
        before = state(client)
        assert len(before["guides"]) == 1
        guide = before["guides"][0]
        key = note(client)["id"]
        assert guide["status"] == "unavailable" and guide["bindings"][0]["available"]
        assert guide["bindings"][0]["noteId"] == key
        assert "correct" not in guide["bindings"][0]
        detail = client.get("/api/notes/" + key).json()
        assert detail["guideIds"] == [card["id"]]
        assert all(card["url"] != s["url"] for r in detail["references"] for s in r["sources"])
        original = start(client, [env.questions[0]])
        source = env.vault / "Hybrid Search.md"
        initial = source.read_text()
        source.write_text(initial + "\n## Unrelated\nMore text")
        client.post("/api/refresh").raise_for_status()
        after = state(client)
        binding = after["guides"][0]["bindings"][0]
        assert not binding["available"] and binding["noteId"] == key
        assert after["catalogSize"] == before["catalogSize"] and len(after["questions"]) == 4
        assert after["history"] == [original]
        assert client.post("/api/sessions", json={"label": "x", "ids": ["rag-01"]}).status_code == 404
        assert client.post("/api/cards/rag-01", json={"rating": 3}).status_code == 404
        for body in [initial + "\n## When to Use\n", "## Renamed\n"]:
            source.write_text(body)
            client.post("/api/refresh").raise_for_status()
            assert state(client)["guides"][0]["bindings"][0]["noteId"] is None
            assert client.get("/api/notes/" + key).json()["guideIds"] == []


def test_section_resolution_and_backlinks(env):
    for folder in ("a", "b"):
        (env.vault / folder).mkdir()
        (env.vault / folder / "Nota A.md").write_text("# Città\n## Costo\n## Costo\n")
    (env.vault / "a/index.md").write_text(
        "# Test\n[[Nota A]] [[b/Nota A#Città|Titolo]] [[#Test]] [locale](#test)\n"
        "[file](../b/Nota%20A.md#citt%C3%A0) [ambiguo](Nota%20A.md#costo)\n"
        "[salto](Nota%20A.md#costo-1) [assente](Nota%20A.md#cost)\n"
        "[fuori](%2e%2e/%2e%2e/a/Nota%20A.md) [[/a/Nota A]]\n\n"
        "|Nota|Colonna|\n|---|---|\n|[[Hybrid Search\\|nome]]|uno|\n|[[Hybrid Search|nome]]|due|\n"
        "\n`[[ignora]]` [etichetta [[ignora]]](https://example.com)\n"
        "~~~\n[[segreto]] [test](Nota%20A.md)\n~~~\n"
    )
    with env.launch() as client:
        notes = state(client)["notes"]
        a, b = [next(n["id"] for n in notes if n["path"] == f"{folder}/Nota A.md")
                for folder in ("a", "b")]
        key = note(client, "index")["id"]
        doc = client.get("/api/notes/" + key).json()
        refs = doc["links"]
        assert [r["status"] for r in refs] == [
            "ambiguous", "ok", "ok", "ok", "ok", "ambiguous", "ok",
            "section", "blocked", "blocked", "ok", "ok"
        ]
        assert {c["id"] for c in refs[0]["choices"]} == {a, b}
        assert refs[1]["target"] == refs[4]["target"] == b
        assert refs[1]["anchor"] == refs[4]["anchor"] == "città"
        assert refs[2]["target"] == refs[3]["target"] == key
        assert refs[6]["anchor"] == "costo-1"
        assert refs[6]["target"] == a
        assert len(doc["tableFixes"]) == 1
        assert "index → Nota A#cost" in state(client)["brokenSections"]
        endpoint = "/api/notes/" + note(client)["id"]
        first = client.get(endpoint).json()["incoming"]
        assert [r["line"] for r in first] == [9, 10]
        for _ in range(2):
            client.post("/api/refresh").raise_for_status()
            assert client.get(endpoint).json()["incoming"] == first
        (env.vault / "Hybrid Search.md").rename(env.vault / "Moved.md")
        client.post("/api/refresh").raise_for_status()
        assert client.get(endpoint).json()["incoming"] == first
    with env.launch() as client:
        assert client.get(endpoint).json()["incoming"] == first
        (env.vault / "Hybrid Search.md").write_text("different content")
        client.post("/api/refresh").raise_for_status()
        assert client.get(endpoint).json()["incoming"] == []


def test_source_scope_and_search_hits(env):
    from hashlib import sha256
    q = env.questions[0]
    line = "Sample content rag-01"
    record = {"version": q["version"], "status": "matched", "claim": "Sample",
              "lineDigest": sha256(line.encode()).hexdigest(),
              "additional": [q["source"], "https://example.org/no"]}
    (env.content / "sources.json").write_text(json.dumps({"claims": {q["id"]: record}}))
    with env.launch() as client:
        key = note(client)["id"]
        endpoint = "/api/notes/" + key
        ref, = client.get(endpoint).json()["references"]
        assert ref["status"] == "matched" and ref["line"] == 2
        assert not ref["suspended"] and len(ref["sources"]) == 1
        source = env.vault / "Hybrid Search.md"
        source.write_text("## When to Use\nChanged\n## Code\n```python\ncustom_function()\n```")
        client.post("/api/refresh").raise_for_status()
        after, = client.get(endpoint).json()["references"]
        assert after["status"] == "stale" and after["suspended"]
        hit = client.get("/api/search?q=custom_function").json()["hits"][key]
        assert hit["line"] == 5 and hit["section"] == "code"
        assert hit["excerpt"] == "custom_function()"


def test_old_backup_uses_english_feedback_for_matching_revisions(env):
    question = env.questions[0]
    key = question["id"]
    expected = {o["id"]: o["explanation"] for o in question["options"]}
    with env.launch() as client:
        session = start(client, [question])
        old_backup = client.get("/api/backup").json()
        item = old_backup["history"][0]["items"][0]
        for option in item["options"]:
            option["explanation"] = "Spiegazione precedente"
        client.post("/api/restore", json=old_backup).raise_for_status()
        assert state(client)["history"][0]["items"][0]["explanations"] is None
        assert client.get("/api/backup").json() == old_backup

        url = f"/api/sessions/{session['id']}/answer"
        payload = {"id": key, "selected": question["correct"]}
        result = client.post(url, json=payload).raise_for_status().json()["items"][0]
        assert result["explanations"] == expected
        assert state(client)["history"][0]["items"][0]["explanations"] == expected
        assert "explanationsEn" not in result and "cardEn" not in state(client)["questions"][0]
        saved = client.get("/api/backup").json()
        assert saved["history"][0]["items"][0]["options"] == item["options"]

        question["version"] += 1
        env.save()
        client.post("/api/refresh").raise_for_status()
        previous = state(client)["history"][0]["items"][0]
        assert set(previous["explanations"].values()) == {"Spiegazione precedente"}
