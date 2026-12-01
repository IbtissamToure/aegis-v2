"""Embassy edition of the website: text parity, honesty and security constraints."""
import json
import re
from pathlib import Path

from fastapi.testclient import TestClient

from api.server import app
from scripts.record_embassy_results import OUT as RECORDED, record

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web"
client = TestClient(app)


def _blocks():
    src = (WEB / "i18n.js").read_text(encoding="utf-8")
    en = src[src.index("  en: {"):src.index("  ar: {")]
    ar = src[src.index("  ar: {"):src.index("const LANG_KEY")]
    return en, ar


def test_embassy_keys_are_identical_in_english_and_arabic():
    en, ar = _blocks()
    keys = lambda block: re.findall(r'^\s*"(emb\.[^"]+)":', block, re.M)
    en_keys, ar_keys = keys(en), keys(ar)
    assert len(en_keys) > 200
    assert en_keys == ar_keys
    assert len(set(en_keys)) == len(en_keys)


def test_every_embassy_key_used_in_the_page_exists():
    en, _ = _blocks()
    defined = set(re.findall(r'"(emb\.[^"]+)":', en))
    html = (WEB / "index.html").read_text(encoding="utf-8")
    used = set(re.findall(r'data-i18n(?:-emb)?="(emb\.[^"]+)"', html))
    used |= set(re.findall(r't\("(emb\.[^"{]+)"', (WEB / "embassy.js").read_text(encoding="utf-8")))
    assert used - defined == set()


def test_no_em_dash_in_embassy_copy():
    for name in ("i18n.js", "embassy.js", "index.html", "embassy/guide.html"):
        assert "—" not in (WEB / name).read_text(encoding="utf-8"), name


def test_general_edition_is_the_default():
    html = client.get("/").text
    assert "Secure the way your organization uses AI." in html          # general hero copy is the static default
    assert 'class="hero-q emb-only' in html and "/static/embassy.css" in html
    css = (WEB / "embassy.css").read_text(encoding="utf-8")
    assert 'html:not([data-audience="embassy"]) .emb-only { display: none !important; }' in css
    i18n = (WEB / "i18n.js").read_text(encoding="utf-8")
    assert 'let AUDIENCE = "general";' in i18n
    # every embassy variant keeps its general key as the fallback
    for tag in re.findall(r"<[^>]*data-i18n-emb=[^>]*>", html):
        assert 'data-i18n="' in tag, tag


def test_pages_respect_the_content_security_policy():
    for name in ("index.html", "app.html", "embassy/guide.html"):
        html = (WEB / name).read_text(encoding="utf-8")
        assert not re.search(r"\sstyle=", html), name
        assert not re.search(r"\son[a-z]+=", html), name
        assert not re.search(r"<script(?![^>]*\bsrc=)[^>]*>", html), name
        assert "http://" not in html.replace("http://www.w3.org", "") and "https://" not in html, name


def test_guide_is_served_under_the_csp():
    r = client.get("/static/embassy/guide.html")
    assert r.status_code == 200
    assert "default-src 'self'" in r.headers["content-security-policy"]
    for asset in ("/static/embassy/guide.css", "/static/embassy/guide.js", "/static/embassy/recorded.json", "/static/embassy.js", "/static/embassy.css"):
        assert client.get(asset).status_code == 200, asset


def test_recorded_results_match_a_fresh_engine_run():
    saved = json.loads(RECORDED.read_text(encoding="utf-8"))
    fresh = record()
    assert saved["docs"] == fresh["docs"]

    def summary(run):
        res = run["result"]
        if run["mode"] == "sim":
            return {k: (v["action"], v["minimized_content"]) for k, v in res["results"].items()}
        if run["mode"] == "session":
            return [(s["action"], s["minimized_prompt"]) for s in res["steps"]]
        return (res["action"], res["minimized_prompt"], res["minimized_content"])

    assert [(r["mode"], r["prompt"], r["content"]) for r in saved["runs"]] == [(r["mode"], r["prompt"], r["content"]) for r in fresh["runs"]]
    assert [summary(r) for r in saved["runs"]] == [summary(r) for r in fresh["runs"]]


def test_lab_prompts_match_the_recording_script():
    """web/embassy.js and scripts/record_embassy_results.py must send the exact same texts."""
    from scripts.record_embassy_results import PROMPTS
    js = (WEB / "embassy.js").read_text(encoding="utf-8")
    for text in PROMPTS.values():
        assert json.dumps(text, ensure_ascii=False) in js, text
