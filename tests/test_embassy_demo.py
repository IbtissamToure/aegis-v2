"""The embassy demo does what it claims (runs scripts/verify_embassy_demo.py)."""
import pytest

from api.server import load_scenarios
from scripts.verify_embassy_demo import run


def test_embassy_scenarios_match_expectations_and_leak_nothing():
    assert run(verbose=False) == []


def test_every_scenario_has_arabic_title_and_audience():
    for sc in load_scenarios()["scenarios"]:
        assert sc.get("title_ar") and sc.get("audience") in {"general", "embassy"}, sc["id"]
        if sc["audience"] == "embassy":
            assert sc.get("note") is None or sc.get("note_ar"), sc["id"]
            assert all("expect" in st for st in sc["steps"]), sc["id"]


def test_content_file_is_inlined_and_not_exposed():
    sc = {s["id"]: s for s in load_scenarios()["scenarios"]}
    step = sc["emb-translate"]["steps"][0]
    assert "content_file" not in step and "Shared drive password" in step["content"]


def test_scenarios_endpoint_rejects_unknown_files(monkeypatch, tmp_path):
    import api.server as srv
    bad = tmp_path / "config"
    bad.mkdir()
    (bad / "demo_scenarios.yaml").write_text("scenarios:\n  - id: x\n    steps:\n      - prompt: hi\n        content_file: ../../.env\n")
    monkeypatch.setattr(srv, "ROOT", tmp_path)
    with pytest.raises(ValueError):
        srv.load_scenarios()
