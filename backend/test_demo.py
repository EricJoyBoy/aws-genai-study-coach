from fastapi.testclient import TestClient

from .demo import demo_app
from . import tutor


def test_demo_ignores_private_paths_and_denies_inference(tmp_path, monkeypatch):
    private = tmp_path / "private"
    private.mkdir()
    (private / "Personal.md").write_text("Private note")
    monkeypatch.setenv("DATA_DIR", str(private))
    monkeypatch.setenv("VAULT_PATH", str(private))
    calls = []
    monkeypatch.setattr(tutor, "converse", lambda *args: calls.append(args))
    with TestClient(demo_app(tmp_path), base_url="http://127.0.0.1") as c:
        state = c.get("/api/state").raise_for_status().json()
        assert state["demo"] and not state["history"]
        assert "Personal" not in {n["title"] for n in state["notes"]}
        hit = c.post("/api/tutor/preview", json={"question": "Finding product codes"}).json()
        assert hit["passages"][0]["title"] == "Parts catalog"
        assert not hit["previewId"]
        assert c.post("/api/tutor/settings", json={"enabled": True}).status_code == 403
        assert c.post("/api/tutor/ask", json={"previewId": "blocked"}).status_code == 403
        assert not calls
        assert not (private / "study.db").exists()
