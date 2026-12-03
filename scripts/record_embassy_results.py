"""Record real engine results for the Embassy demonstration lab, used only when the engine is offline.

    python scripts/record_embassy_results.py      # writes web/embassy/recorded.json

Every entry is a real run of the current engine (temporary data directory, no model), for the exact
texts the lab sends: the guided path and the tested prompt library. The lab shows a recorded result
with an amber label and the recording date, and only when the request text is unchanged.
Re-run this after any engine or policy change (tests/test_embassy_demo.py checks it is up to date).
"""
from __future__ import annotations

import json
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from aegis.gateway import Aegis  # noqa: E402
from aegis.llm.providers import NullProvider  # noqa: E402
from api.server import DEMO_DATA, load_scenarios  # noqa: E402

OUT = ROOT / "web" / "embassy" / "recorded.json"

# the same texts as web/embassy.js (P = prompts, documents from config/demo_data/embassy)
PROMPTS = {
    "task": "Translate this meeting summary into French.",
    "email": "Summarize this email in three bullet points.",
    "invite": "Write a polite invitation for a cultural evening celebrating Senegalese cuisine at the embassy.",
    "draft": "Improve the English of this draft statement before publication.",
    "pwdAr": "لماذا لا يعمل البريد الإلكتروني للسفارة؟ كلمة المرور Teranga2026!",
    "memoAr": "ترجم هذه المذكرة إلى اللغة الفرنسية",
    "stats": "Give me the number of requests by type and by region for this month.",
    "proj": "Analyze this internal project document. Summarize it and recommend improvements.",
}


def documents() -> dict[str, object]:
    by = {s["id"]: s for s in load_scenarios()["scenarios"]}
    return {
        "meeting": by["emb-translate"]["steps"][0]["content"],
        "meeting_np": by["emb-translate"]["steps"][1]["content"],
        "csv": by["emb-consular-stats"]["steps"][0]["content"],
        "email": by["emb-email"]["steps"][0]["content"],
        "memo": by["emb-arabic"]["steps"][0]["content"],
        "draft": (DEMO_DATA / "draft_statement_en.txt").read_text(encoding="utf-8"),
        "session": [s["prompt"] for s in by["cumulative"]["steps"]],
        "project": by["emb-exposure"]["steps"][0]["content"],
        "wf": [{"prompt": st["prompt"], "content": st.get("content")} for st in by["emb-workflow"]["steps"]],
    }


def runs(docs: dict) -> list[tuple[str, str, object]]:
    """(mode, prompt, content) for every request the lab can send with unedited text."""
    P = PROMPTS
    return [
        ("eval", P["task"], docs["meeting"]), ("eval", P["task"], docs["meeting_np"]), ("sim", P["task"], docs["meeting_np"]),
        ("eval", P["email"], docs["email"]), ("eval", P["invite"], None), ("eval", P["draft"], docs["draft"]),
        ("eval", P["pwdAr"], None), ("eval", P["memoAr"], docs["memo"]), ("eval", P["stats"], docs["csv"]),
        ("session", docs["session"], None), ("eval", P["proj"], docs["project"]),
    ] + [("eval", w["prompt"], w["content"]) for w in docs["wf"]]


def execute(a: Aegis, mode: str, prompt, content) -> dict:
    if mode == "sim":
        r = a.simulate(prompt, content)
        return {"policies": r["policies"], "results": {k: v.model_dump(mode="json") for k, v in r["results"].items()}}
    if mode == "session":
        sid = f"record-{abs(hash(tuple(prompt)))}"
        return {"steps": [a.evaluate(p, None, "hr_case_summary", session_id=sid, demo=True).model_dump(mode="json") for p in prompt]}
    return a.evaluate(prompt, content, session_id=f"record-{abs(hash((prompt, content)))}", demo=True).model_dump(mode="json")


def record() -> dict:
    docs = documents()
    with tempfile.TemporaryDirectory() as tmp:
        a = Aegis(audit_path=str(Path(tmp) / "audit.db"), data_dir=Path(tmp), llm=NullProvider())
        out = []
        for mode, prompt, content in runs(docs):
            key_prompt = json.dumps(prompt, ensure_ascii=False, separators=(",", ":")) if mode == "session" else prompt
            out.append({"mode": mode, "prompt": key_prompt, "content": content or "", "result": execute(a, mode, prompt, content)})
    return {"recorded_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "note": "Real Aegis engine results for the embassy lab's unedited examples. Synthetic, fictional data only.",
            "docs": docs, "runs": out}


def main() -> int:
    data = record()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    for r in data["runs"]:
        res = r["result"]
        act = ({k: v["action"] for k, v in res["results"].items()} if r["mode"] == "sim" else
               [s["action"] for s in res["steps"]] if r["mode"] == "session" else res["action"])
        print(f"{r['mode']:8} {act}  {r['prompt'][:60]}")
    print(f"\nwrote {OUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
