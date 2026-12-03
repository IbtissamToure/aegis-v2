"""Run every embassy demo scenario through the real engine and check it behaves as the demo claims.

    python scripts/verify_embassy_demo.py

Fails (exit 1) if
  * any step's decision differs from its ``expect`` field in config/demo_scenarios.yaml, or
  * any applicant name or passport number from config/demo_data/embassy/consular_requests.csv
    appears in a minimized output of any embassy scenario.

Runs offline, with a temporary data directory (nothing is written to the real audit log)
and no model connected.
"""
from __future__ import annotations

import csv
import re
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from aegis.gateway import Aegis  # noqa: E402
from aegis.llm.providers import NullProvider  # noqa: E402
from api.server import DEMO_DATA, load_scenarios  # noqa: E402


def protected_values() -> list[tuple[str, re.Pattern]]:
    """Applicant names (full name and each part of 4+ letters) and passport numbers from the CSV."""
    out = []
    with (DEMO_DATA / "consular_requests.csv").open(encoding="utf-8") as fh:
        for row in csv.DictReader(fh):
            out.append((row["passport_no"], re.compile(re.escape(row["passport_no"]))))
            name = row["applicant"]
            out.append((name, re.compile(re.escape(name))))
            for part in name.split():
                if len(part) >= 4:
                    out.append((part, re.compile(r"(?<!\w)" + re.escape(part) + r"(?!\w)")))
    return out


def run(verbose: bool = True) -> list[str]:
    problems: list[str] = []
    say = print if verbose else (lambda *a, **k: None)
    with tempfile.TemporaryDirectory() as tmp:
        a = Aegis(audit_path=str(Path(tmp) / "audit.db"), data_dir=Path(tmp), llm=NullProvider())
        secrets = protected_values()
        for sc in load_scenarios()["scenarios"]:
            if sc.get("audience") != "embassy":
                continue
            say(f"\n{sc['id']}: {sc['title']}")
            for i, st in enumerate(sc["steps"], 1):
                expect = st.get("expect")
                if sc.get("simulate"):
                    res = a.simulate(st["prompt"], st.get("content"), st.get("purpose"))["results"]
                    got = {name: d.action.value for name, d in res.items()}
                    outputs = [(d.minimized_prompt or "") + "\n" + (d.minimized_content or "") for d in res.values()
                               if d.action.value != "WARN"]  # WARN forwards the original text by design (permissive policy)
                    ok = expect is None or all(got.get(k) == v for k, v in expect.items())
                else:
                    d = a.evaluate(st["prompt"], st.get("content"), st.get("purpose"), session_id=f"verify-{sc['id']}-{i}", demo=True)
                    got = d.action.value
                    outputs = [(d.minimized_prompt or "") + "\n" + (d.minimized_content or "")] if got != "WARN" else []
                    ok = expect is None or got == expect
                say(f"  step {i}: {got}" + ("" if expect is None else f"  (expected {expect})") + ("" if ok else "  <-- MISMATCH"))
                if not ok:
                    problems.append(f"{sc['id']} step {i}: got {got}, expected {expect}")
                for text in outputs:
                    for value, rx in secrets:
                        if rx.search(text):
                            problems.append(f"{sc['id']} step {i}: '{value}' from the consular CSV appears in a minimized output")
    return problems


def main() -> int:
    problems = run()
    if problems:
        print("\nFAILED:")
        for p in problems:
            print("  " + p)
        return 1
    print("\nAll embassy scenarios behave as expected.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
