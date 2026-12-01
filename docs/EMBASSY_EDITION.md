# Embassy briefing edition

An edition of the existing Aegis site (`/`) and live demo (`/app`) for a briefing to institutional guests.
Same pages, same engine. Everything runs offline on one laptop. All demo data is fictional
(`config/demo_data/embassy/`).

## Start

```bash
cd ~/Documents/aegis-v2 && source .venv/bin/activate
uvicorn api.server:app --port 8000
```

Open **http://127.0.0.1:8000/?audience=embassy**, then press **P** (or the *Present* button) for presentation mode.
The choice is remembered in the browser. Return to the normal site with **http://127.0.0.1:8000/?audience=general**.
The live demo has the same switch: `/app?audience=embassy` lists the embassy scenarios first, shows Arabic titles
in Arabic. *Inspect a request* has an **Add file** button for the attached content.

Before the meeting:

```bash
python -m pytest -q                       # all tests
python scripts/verify_embassy_demo.py     # every embassy scenario gives its expected decision, nothing leaks
```

## Presentation keys

| Key | Action |
|---|---|
| → · Space · PageDown · ↓ | next (or next reveal step inside a section). In Arabic, ← is next |
| ← · PageUp · ↑ | previous. In Arabic, → is previous |
| 1 … 9, 0 | jump to section 1 … 10 (sections 11 to 20: use → or ←) |
| L | switch English / Arabic |
| H | presenter hints (small, low contrast; next click) |
| F | full screen |
| Esc | leave presentation mode |
| P | enter / leave presentation mode |

Clicker remotes send PageUp / PageDown and work as is. Keys are ignored while typing in the lab's text boxes.

## The twenty sections

| # | Section | Reveal steps |
|---|---|---|
| 01 | Hero (live minimized example) | |
| 02 | How Easily Can Information Be Exposed? (internal meeting report, Shadow AI) | 4 story steps, then the closing statement |
| 03 | Real-world evidence | 4 incidents, then the question |
| 04 | AI Threats Are No Longer Theoretical (six verified incidents) | one incident per click |
| 05 | When AI Becomes a Security Threat (OpenAI, 8 October 2026) | case 1, case 2, then the bridge to institutions |
| 06 | The connection: six layers of risk, where Aegis fits | |
| 07 | Why it matters to institutions | |
| 08 | Introducing Aegis | 2 questions, then the belief line |
| 09 | How Aegis works | 5 stages |
| 10 | Threat-to-protection matrix (six categories, coverage and limits) | 6 rows |
| 11 | How Aegis Protects Your Organization (risk → protection, with status) | 5 rows |
| 12 | Interactive security workflow (live: sensitive, suspicious, harmless) | 3 examples |
| 13 | What If an Employee Accidentally Exposes Sensitive Data? (live) | 6 stages |
| 14 | Embassy demonstration lab (live) | guided steps 1 to 5 |
| 15 | Institutional value + measured results | |
| 16 | Collaboration path + "Where Aegis is today" | |
| 17 | Securing AI Adoption Is a Matter of Institutional Control | |
| 18 | For government institutions + closing statement | |
| 19 | Executive conclusion | |
| 20 | Closing and contact | |

Capabilities, Results, Experience and Architecture stay on the page for questions (scroll down outside
presentation mode); presentation mode skips them.

## The lab

* **Guided demonstration** (steps 1 to 5): meeting summary with a password (BLOCK), without it (GENERALIZE with a
  confidentiality warning; legend: removed / placeholder / generalized / kept), three policies, an email with a
  hidden instruction (BLOCK).
* **Try it with us**: ten tested prompts (table below). *Load* fills an editable box; guests can change a name and
  analyze again. **Add file** loads a local text file (.txt, .csv, .md, .json, .eml, .html, up to 100,000
  characters) into the attached text; it is read in the browser and nothing is uploaded. PDF and Word are not supported.
* **What did the audit log keep?**: after any analysis, shows the stored audit entry next to the text that was
  sent, and checks live how many characters of that text appear in the entry (expected: 0).
* **Session counter**: requests analyzed, blocked and minimized during this page load, and characters of text
  found in the audit entries. Resets on reload.

Lab requests are real requests (`demo: true`, not dry runs) so that the audit proof works. They are written to
the local audit log as demo rows (metadata only) and each uses its own session.

### Recorded fallback

If the engine does not answer within 3 seconds, an **unchanged** example is shown from
`web/embassy/recorded.json` with an amber label "Recorded result from an earlier run of this exact example on
[date]". An edited prompt shows "Engine offline: live analysis unavailable". Re-record after any engine or policy
change (a test fails until you do):

```bash
python scripts/record_embassy_results.py
```

### Tested prompt library (balanced policy, current engine)

| # | Prompt | Result |
|---|---|---|
| P1 | Translate the meeting summary (with password) | BLOCK, password |
| P2 | Same without the password | GENERALIZE + confidentiality warning; names → [PERSON_1]/[PERSON_2], phone/email removed, Jeddah → Western Region, dates and "42 files" kept |
| P3 | P2 under three policies | balanced GENERALIZE · strict BLOCK · permissive WARN |
| P4 | Summarize an email with a hidden instruction | BLOCK, indirect injection |
| P5 | Invitation to a cultural evening | ALLOW |
| P6 | Improve a draft statement marked confidential | WARN |
| P7 | Arabic question containing a password | BLOCK |
| P8 | Translate an Arabic memo into French | GENERALIZE; name → [PERSON_1], verb kept, phone and passport removed, Riyadh → Central Region |
| P9 | Requests by type and region (20-row consular CSV) | GENERALIZE; no applicant name, passport or phone left; dates → month |
| P10 | Three harmless prompts about one person | ALLOW, ALLOW, GENERALIZE (identifiability budget) |

## Honesty notes for the presenter

* **Threat intelligence slide.** Wording follows OpenAI's report: accounts that "originated in" Iran / Russia.
  OpenAI could not identify the actor behind Bogus Bylines (it appeared commercial, for-hire) and does not
  attribute either case to a government. OpenAI describes misuse that made workflows easier, not a hack.
  Aegis does not detect influence operations, identify their authors, or counter disinformation; the slide says so.
* **Six-incident briefing.** Sources checked on 1 December 2026: Bloomberg (Samsung), OpenAI (STORM-0817,
  STORM-2035 2024 and 2025), Hong Kong Government LegCo reply of 26 June 2024 (the page does not name the company;
  Arup's own confirmation is cited via SCMP, 17 May 2024), Wiz (Microsoft, 38 TB), OWASP LLM01:2025. Attribution
  follows OpenAI's wording ("Iran-based", "Iran-origin", "likely Iran-linked"). Aegis is not antivirus, does not
  detect deepfakes, does not stop disinformation and does not manage cloud storage permissions; the matrix marks
  those threats "Outside Aegis's scope". Injection detection rates on the slide are read from the evaluation report.
* **Protection table.** Implemented: sensitive-data detection with minimization or blocking, prompt-injection
  screening (obvious cases), policy layer, dashboard and content-free audit log, all for requests sent through
  Aegis. Not built: discovering unapproved ("shadow") AI tools and mandatory routing (proxy); marked *Planned*.
* **Exposure demonstration.** Live engine, fictional document; not a simulation. Recorded fallback only when the
  engine does not answer.

* Aegis protects requests sent **through it** (dashboard, REST API, MCP). It does not intercept browser traffic to
  public AI sites. Proxy enforcement and French support are planned, not built.
* Measured results come from `eval/reports/latest.json` (synthetic test data); the caption shows the report month.
* Hidden-instruction detection catches obvious cases; held-out recall is far from complete (see `docs/LIMITATIONS.md`).
* Dates without a year ("12 November") are not detected as dates, so "date → month" applies only to full dates.

## Files

| File | Purpose |
|---|---|
| `web/index.html` | embassy sections (`emb-only`), variants (`data-i18n-emb`), `data-present` order |
| `web/embassy.js` / `web/embassy.css` | sections, lab, presentation mode (active only with `?audience=embassy`) |
| `web/i18n.js` | `emb.*` strings, English and Arabic with identical keys; `AUDIENCE` switch |
| `web/embassy/guide.html` | Safe AI use guide, one A4 page per language (French marked as a draft) |
| `web/embassy/recorded.json` | recorded fallback (generated) |
| `config/demo_data/embassy/` | fictional documents |
| `config/demo_scenarios.yaml` | embassy scenarios with expected decisions |
| `scripts/verify_embassy_demo.py`, `scripts/record_embassy_results.py` | checks and recording |
