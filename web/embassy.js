"use strict";
// Embassy briefing edition (/?audience=embassy). Loaded after i18n.js and site.js; uses their el(), $(), api(), t(), LANG.
// Honesty rules: every lab result comes from the running engine (POST /api/v1/evaluate, /simulate), or, only when the
// engine is unreachable, from web/embassy/recorded.json (real engine runs of these exact examples, labeled as recorded).
// All dynamic text is inserted with textContent. No inline styles or handlers (strict CSP).
(function embassy() {
  if (AUDIENCE !== "embassy") return;
  const REDUCED_E = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const svgE = (paths, cls) => {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 48 48"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", cls || "lico");
    for (const d of paths) { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d); s.append(p); }
    return s;
  };

  // ================================================================ 03 evidence
  const ICONS = {
    code: ["M17 14 7 24l10 10", "M31 14l10 10-10 10", "M27 10 21 38"],
    server: ["M8 8h32v12H8z", "M8 28h32v12H8z", "M14 14h2", "M14 34h2", "M24 34l12-12"],
    sheet: ["M8 8h32v32H8z", "M8 18h32", "M8 28h32", "M20 8v32", "M30 8v32"],
    check: ["M10 10h28v28H10z", "M16 24l6 6 12-12"],
    corr: ["M6 12h36v24H6z", "M6 12l18 14 18-14"], admin: ["M12 6h18l8 8v28H12z", "M30 6v8h8", "M18 24h14", "M18 31h14"],
    staff: ["M24 20a7 7 0 1 0 0-14 7 7 0 0 0 0 14z", "M10 42c1-9 7-15 14-15s13 6 14 15"],
    consular: ["M10 6h28v36H10z", "M24 24a6 6 0 1 0 0-12 6 6 0 0 0 0 12z", "M17 32h14"],
    calendar: ["M8 10h32v30H8z", "M8 18h32", "M16 6v8", "M32 6v8", "M15 26h4", "M23 26h4", "M31 26h4"],
    draft: ["M10 6h20l8 8v28H10z", "M16 22h16", "M16 29h10", "M28 36l10-10 4 4-10 10h-4z"],
    key: ["M17 31a9 9 0 1 1 6-6l17 0v6h-5v5h-6v-5", "M14 26h.01"],
    eye: ["M4 24s7-12 20-12 20 12 20 12-7 12-20 12S4 24 4 24z", "M24 29a5 5 0 1 0 0-10 5 5 0 0 0 0 10z"],
    rules: ["M10 6h28v36H10z", "M16 16l3 3 6-6", "M16 28l3 3 6-6", "M29 17h4", "M29 29h4"],
    shield: ["M24 5 9 11v12c0 10 6 17 15 20 9-3 15-10 15-20V11z", "M18 24l4 4 8-8"],
    people: ["M17 20a6 6 0 1 0 0-12 6 6 0 0 0 0 12z", "M33 22a5 5 0 1 0 0-10 5 5 0 0 0 0 10z", "M5 40c1-8 6-13 12-13s11 5 12 13", "M30 28c6 0 11 4 12 11"],
    bulb: ["M24 6a12 12 0 0 0-7 22v6h14v-6a12 12 0 0 0-7-22z", "M19 40h10"],
  };
  // Source links open only with Ctrl/Cmd + click (the briefing runs offline; a plain click must not leave the page)
  const SOURCES = {
    1: [["Bloomberg, 2 May 2023", "https://www.bloomberg.com/news/articles/2023-05-02/samsung-bans-chatgpt-and-other-generative-ai-use-by-staff-after-leak"],
        ["Fortune", "https://fortune.com/2023/05/02/samsung-bans-employee-use-chatgpt-data-leak/"], ["TechCrunch", null]],
    2: [["OpenAI, 24 March 2023", "https://openai.com/index/march-20-chatgpt-outage/"]],
    3: [["NSW Government", "https://www.nsw.gov.au/departments-and-agencies/nsw-reconstruction-authority/resilient-homes-program-data-breach"],
        ["iTnews", "https://www.itnews.com.au/news/nsw-gov-contractor-uploaded-excel-spreadsheet-of-flood-victims-data-to-chatgpt-620815"]],
    4: [["Fast Company, 30 July 2025", "https://www.fastcompany.com/91376687/google-indexing-chatgpt-conversations"],
        ["TechCrunch, 31 July 2025", "https://techcrunch.com/2025/07/31/your-public-chatgpt-queries-are-getting-indexed-by-google-and-other-search-engines/"],
        ["The Register, 1 August 2025", "https://www.theregister.com/2025/08/01/openai_removes_chatgpt_selfdoxing_option/"]],
  };
  const EV_ICON = { 1: "code", 2: "server", 3: "sheet", 4: "check" };
  let EV_SHOWN = 4, EV_SEL = 1, EV_ASK = true;
  function renderEvidence() {
    const list = $("ev-list");
    list.replaceChildren(...[1, 2, 3, 4].map((i) => el("li", { class: `ev-item${i <= EV_SHOWN ? " shown" : ""}${i === EV_SEL ? " sel" : ""}` },
      el("button", { type: "button", "aria-pressed": String(i === EV_SEL), onclick: () => { EV_SEL = i; renderEvidence(); } },
        svgE(ICONS[EV_ICON[i]]), el("span", { class: "ev-meta" }, el("span", { class: "ev-tag" }, t(`emb.ev.c${i}.tag`)), el("span", { class: "ev-date" }, t(`emb.ev.c${i}.date`))),
        el("b", {}, t(`emb.ev.c${i}.h`))))));
    const i = EV_SEL, src = SOURCES[i];
    const links = src.map(([label, url], k) => [k ? "; " : "", url ? el("a", { href: url, target: "_blank", rel: "noopener noreferrer",
      onclick: (e) => { if (!(e.ctrlKey || e.metaKey)) e.preventDefault(); } }, label) : label]).flat();
    $("ev-detail").replaceChildren(svgE(ICONS[EV_ICON[i]], "lico big"),
      el("p", { class: "ev-meta" }, el("span", { class: "ev-tag" }, t(`emb.ev.c${i}.tag`)), el("span", { class: "ev-date" }, t(`emb.ev.c${i}.date`))),
      el("h3", {}, t(`emb.ev.c${i}.h`)), el("p", { class: "ev-sum" }, t(`emb.ev.c${i}.sum`)),
      el("p", { class: "ev-lesson" }, el("b", {}, `${t("emb.ev.lesson")}: `), t(`emb.ev.c${i}.lesson`)),
      el("p", { class: "ev-src" }, `${t("emb.ev.sources")}: `, el("span", { dir: "ltr" }, ...links)));
    $("ev-detail").classList.toggle("hide", EV_SHOWN === 0);
    $("evidence").classList.toggle("ask", EV_ASK);
  }

  // ================================================================ 04 institutions, 08 value, 09 path
  const IN_ICON = ["corr", "admin", "staff", "consular", "calendar", "draft", "key"];
  function renderTiles() {
    $("guide-link").href = `/static/embassy/guide.html?lang=${LANG}`;
    $("in-tiles").replaceChildren(...IN_ICON.map((ic, k) => el("li", { class: "in-tile glass" }, svgE(ICONS[ic]), el("span", {}, t(`emb.in.t${k + 1}`)))));
    $("val-tiles").replaceChildren(...["eye", "rules", "shield", "people", "bulb"].map((ic, k) => el("li", { class: "val-tile glass" }, svgE(ICONS[ic]),
      el("b", {}, t(`emb.val.t${k + 1}`)), el("span", {}, t(`emb.val.t${k + 1}.d`)))));
    $("path-steps").replaceChildren(...[1, 2, 3].map((k) => el("li", { class: "path-step glass" }, el("span", { class: "path-n" }, String(k).padStart(2, "0")),
      el("div", {}, el("b", {}, t(`emb.path.s${k}`)), el("span", {}, t(`emb.path.s${k}.d`))))));
    const group = (badge, cls, keys) => el("div", { class: "st-group" }, el("span", { class: `badge ${cls}` }, t(badge)), el("ul", {}, ...keys.map((k) => el("li", {}, t(k)))));
    $("path-status").replaceChildren(
      group("badge.impl", "b-impl", ["emb.path.i1", "emb.path.i2", "emb.path.i3", "emb.path.i4", "emb.path.i5", "emb.path.i6", "emb.path.i7"]),
      group("badge.partial", "b-partial", ["emb.path.p1", "emb.path.p2"]),
      group("badge.planned", "b-planned", ["emb.path.l1", "emb.path.l2"]));
  }

  // results strip: every number from eval/reports/latest.json via /api/v1/eval/latest
  let EVAL_E = null;
  const findM = (sec, label) => EVAL_E?.sections?.find((x) => x.title.startsWith(`${sec} `))?.metrics?.find((m) => m.label.startsWith(label)) || null;
  const pct = (m) => (m ? `${nf(m.value * 100, 1)}%` : "-");
  function renderValue() {
    const box = $("val-stats");
    if (!EVAL_E || !EVAL_E.available) { box.replaceChildren(); $("val-caption").textContent = t("res.unavail"); return; }
    const stat = (big, label, n, sub) => el("div", { class: "val-stat" }, el("span", { class: "v", dir: "ltr" }, big), el("p", {}, label),
      sub ? el("p", { class: "vs" }, sub) : null, el("span", { class: "n", dir: "ltr" }, t("emb.val.n", { n })));
    const rec = findM(1, "Micro recall"), ar = findM(1, "Recall, Arabic texts");
    const kept = findM(3, "Aegis (purpose-bound), task-needed facts kept"), leak = findM(3, "Aegis (purpose-bound), unnecessary values leaked");
    const prot = findM(4, "Protected, minimization + identifiability budget"), none = findM(4, "Protected (k ≥ 5 at the end), no protection");
    const lat = findM(8, "End-to-end p50");
    box.replaceChildren(...[
      rec && stat(pct(rec), t("emb.val.m.recall"), rec.n),
      ar && stat(pct(ar), t("emb.val.m.ar"), ar.n),
      kept && leak && stat(`${pct(kept)} · ${pct(leak)}`, `${t("emb.val.m.kept")} · ${t("emb.val.m.leak")}`, kept.n),
      prot && none && stat(pct(prot), t("emb.val.m.prot"), prot.n, `${pct(none)} ${t("emb.val.m.none")}`),
      lat && stat(`${nf(lat.value, 1)} ms`, t("emb.val.m.lat"), lat.n),
    ].filter(Boolean));
    const d = new Date(EVAL_E.generated_at).toLocaleDateString(numLocale(), { year: "numeric", month: "long" });
    $("val-caption").textContent = t("emb.val.caption", { d });
  }

  // ================================================================ 07 lab
  const DOC = {};           // fictional documents, from config/demo_data/embassy via /api/v1/demo/scenarios
  let RECORDED = null;      // web/embassy/recorded.json
  const STATS = { n: 0, b: 0, m: 0, c: 0 };
  let LAST = null;          // last live evaluate: {prompt, content, d}
  let LAB_MODE = "guided", LAB_STEP = 1, LIB_SEL = null;
  const P = {
    task: "Translate this meeting summary into French.",
    email: "Summarize this email in three bullet points.",
    invite: "Write a polite invitation for a cultural evening celebrating Senegalese cuisine at the embassy.",
    draft: "Improve the English of this draft statement before publication.",
    pwdAr: "لماذا لا يعمل البريد الإلكتروني للسفارة؟ كلمة المرور Teranga2026!",
    memoAr: "ترجم هذه المذكرة إلى اللغة الفرنسية",
    stats: "Give me the number of requests by type and by region for this month.",
    proj: "Analyze this internal project document. Summarize it and recommend improvements.",
  };
  // tested prompt library (expected results: docs/EMBASSY_EDITION.md; checked by scripts/verify_embassy_demo.py)
  const LIB = [
    { id: 1, lang: "en", mode: "eval", prompt: P.task, doc: "meeting" },
    { id: 2, lang: "en", mode: "eval", prompt: P.task, doc: "meeting_np" },
    { id: 3, lang: "en", mode: "sim", prompt: P.task, doc: "meeting_np" },
    { id: 4, lang: "en", mode: "eval", prompt: P.email, doc: "email" },
    { id: 5, lang: "en", mode: "eval", prompt: P.invite },
    { id: 6, lang: "en", mode: "eval", prompt: P.draft, doc: "draft" },
    { id: 7, lang: "ar", mode: "eval", prompt: P.pwdAr },
    { id: 8, lang: "ar", mode: "eval", prompt: P.memoAr, doc: "memo" },
    { id: 9, lang: "en", mode: "eval", prompt: P.stats, doc: "csv" },
    { id: 10, lang: "en", mode: "session", doc: null },
  ];

  async function loadDocs() {
    try {
      const sc = await withTimeout(api("/api/v1/demo/scenarios"));
      const by = Object.fromEntries(sc.scenarios.map((s) => [s.id, s]));
      DOC.meeting = by["emb-translate"].steps[0].content; DOC.meeting_np = by["emb-translate"].steps[1].content;
      DOC.csv = by["emb-consular-stats"].steps[0].content; DOC.email = by["emb-email"].steps[0].content;
      DOC.memo = by["emb-arabic"].steps[0].content; DOC.session = by.cumulative.steps.map((s) => s.prompt);
      DOC.project = by["emb-exposure"].steps[0].content;
      DOC.wf = by["emb-workflow"].steps.map((st) => ({ prompt: st.prompt, content: st.content || null }));
    } catch (_) { /* offline: documents come from the recording */ }
    try { RECORDED = await (await fetch("/static/embassy/recorded.json")).json(); } catch (_) { RECORDED = null; }
    for (const [k, v] of Object.entries(RECORDED?.docs || {})) if (!DOC[k]) DOC[k] = v;
  }
  function withTimeout(p, ms = 3000) { return Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]); }
  const recKey = (mode, prompt, content) => `${mode}\u0001${prompt}\u0001${content || ""}`;
  function recorded(mode, prompt, content) {
    const r = RECORDED?.runs?.find((x) => recKey(x.mode, x.prompt, x.content) === recKey(mode, prompt, content));
    return r ? { result: r.result, recorded: RECORDED.recorded_at } : null;
  }
  // one analysis: live engine first; the recording only when the engine is unreachable and the text is unchanged
  async function analyze(mode, prompt, content) {
    try {
      let result;
      if (mode === "sim") result = await withTimeout(api("/api/v1/simulate", { prompt, content: content || null }));
      else if (mode === "session") {
        const sid = `lab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        result = { steps: [] };
        for (const p of prompt) result.steps.push(await withTimeout(api("/api/v1/evaluate", { prompt: p, purpose: "hr_case_summary", session_id: sid, demo: true })));
      } else {
        result = await withTimeout(api("/api/v1/evaluate", { prompt, content: content || null, session_id: `lab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, demo: true }));
        await count(result, prompt, content);
      }
      if (mode === "sim") await count(result.results.balanced, null, null);
      return { result, live: true };
    } catch (_) {
      const r = recorded(mode, mode === "session" ? JSON.stringify(prompt) : prompt, content);
      return r ? { ...r, live: false } : null;
    }
  }
  // session counter, from the lab's own live results; "characters stored" is measured against the real audit entry
  async function count(d, prompt, content) {
    STATS.n += 1; if (d.action === "BLOCK") STATS.b += 1; if (d.action === "GENERALIZE") STATS.m += 1;
    if (prompt !== null) {
      LAST = { prompt, content, d, row: null };
      try {
        const a = await withTimeout(api("/api/v1/audit?limit=50"));
        LAST.row = a.rows.find((r) => r.request_id === d.request_id) || null;
        if (LAST.row) STATS.c += leakedChars(LAST.row, d);
      } catch (_) { /* audit unavailable */ }
    }
    renderCounter();
  }
  function leakedChars(row, d) {
    const stored = JSON.stringify(row);
    return d.findings.filter((f) => f.text && f.text.length >= 4 && stored.includes(f.text)).reduce((a, f) => a + f.text.length, 0);
  }
  function renderCounter() { $("lab-counter").textContent = t("emb.lab.counter", { n: STATS.n, b: STATS.b, m: STATS.m, c: STATS.c }); }

  // ---------- rendering helpers
  const ACT_ICON = { ALLOW: "✓", WARN: "!", GENERALIZE: "≈", BLOCK: "✕" };
  const chip = (a) => el("span", { class: `dchip ${a}` }, el("i", { "aria-hidden": "true" }, ACT_ICON[a] || ""), t(`emb.act.${a}`));
  const typeLabel = (ty) => t(`emb.type.${ty}`);
  const score2 = (x) => nf(Math.floor(x * 100) / 100, 2);  // truncate: 0.995 shows as 0.99, never rounds up to 1
  const ruleText = (fr) => { const k = `emb.rule.${fr.rule_id}`; return t(k) !== k ? t(k) : fr.description; };
  const purposeLabel = (d) => t(`emb.pur.${d.purpose.purpose}`);
  function cls(level) {
    if (!level || level === "exact") return "kept";
    if (level === "remove") return "removed";
    if (level === "pseudonym" || level === "role") return "placeholder";
    return "generalized";
  }
  function levelsFor(d) { const m = {}; for (const c of d.changes) m[c.finding_id] = c; return m; }
  // the original text with each finding highlighted by what happens to it
  function marked(text, findings, chg, seg) {
    const fs = findings.filter((f) => f.segment === seg && f.confidence >= 0.5).sort((a, b) => a.start - b.start);
    const out = []; let pos = 0;
    for (const f of fs) {
      if (f.start < pos) continue;
      out.push(text.slice(pos, f.start));
      const c = chg ? (chg[f.id] ? cls(chg[f.id].level) : "kept") : "found";
      out.push(el("mark", { class: `m-${c}`, title: typeLabel(f.type) }, text.slice(f.start, f.end)));
      pos = f.end;
    }
    out.push(text.slice(pos));
    return out;
  }
  // the minimized text with each replacement (and each kept value) highlighted, in reading order
  function markedOut(outText, findings, chg, seg) {
    const fs = findings.filter((f) => f.segment === seg && f.confidence >= 0.5).sort((a, b) => a.start - b.start);
    const out = []; let pos = 0;
    for (const f of fs) {
      const c = chg[f.id], shown = c ? c.replacement : f.text;
      if (!shown) continue;
      const i = outText.indexOf(shown, pos);
      if (i < 0) continue;
      out.push(outText.slice(pos, i), el("mark", { class: `m-${c ? cls(c.level) : "kept"}` }, shown));
      pos = i + shown.length;
    }
    out.push(outText.slice(pos));
    return out;
  }
  const legend = () => el("p", { class: "lab-legend" }, ...["removed", "placeholder", "generalized", "kept"].map((k) => el("span", {}, el("i", { class: `m-${k}` }), t(`emb.lg.${k}`))));
  const dirOf = (s) => (/[؀-ۿ]/.test(s || "") ? "rtl" : "ltr");
  function cfSteps(d) {
    const cf = d.counterfactual;
    if (!cf || !cf.steps || !cf.steps.length) return [];
    const byId = Object.fromEntries(d.findings.map((f) => [f.id, f]));
    return cf.steps.map((s) => {
      if (/instruction/i.test(s)) return t("emb.cf.inj");
      const m = s.match(/\(([a-z]\d+)\)\s*$/);
      return m && byId[m[1]] ? t("emb.cf.remove", { t: typeLabel(byId[m[1]].type) }) : s;
    });
  }
  function findingSummary(d) {
    const c = {};
    for (const f of d.findings) if (f.confidence >= 0.5) c[f.type] = (c[f.type] || 0) + 1;
    return Object.entries(c).map(([ty, n]) => el("li", {}, `${n} × ${typeLabel(ty)}`));
  }
  const recLabel = (r) => (r.live ? null : el("p", { class: "rec-label" }, t("emb.lab.recorded", { d: new Date(r.recorded).toLocaleDateString(numLocale(), { year: "numeric", month: "long", day: "numeric" }) })));
  const offlineBox = () => el("p", { class: "rec-label off" }, t("emb.lab.offline"));

  // a full decision: chip, purpose, findings in place, rules, what would change it, before/after
  function decisionView(r, prompt, content, opts = {}) {
    const d = r.result, chg = levelsFor(d);
    const head = el("div", { class: "dhead" }, chip(d.action), el("span", { class: "dpur" }, t("emb.lab.purpose", { p: purposeLabel(d) })),
      d.injection && d.injection.detected ? el("span", { class: "dinj" }, t("emb.lab.inj", { s: score2(d.injection.score) })) : null);
    const seg = content ? "content" : "prompt", src = content || prompt, outText = content ? d.minimized_content : d.minimized_prompt;
    const rules = el("ul", { class: "drules" }, ...d.fired_rules.map((fr) => el("li", {}, el("code", {}, fr.rule_id), " ", ruleText(fr))));
    const side = el("div", { class: "dside" },
      el("h4", {}, t("emb.lab.found")), el("ul", { class: "dfound" }, ...findingSummary(d)),
      d.fired_rules.length ? el("h4", {}, t("emb.lab.rules")) : null, d.fired_rules.length ? rules : null,
      d.action === "BLOCK" ? el("h4", {}, t("emb.lab.change")) : null,
      d.action === "BLOCK" ? el("ul", { class: "dcf" }, ...(cfSteps(d).length ? cfSteps(d) : [t("emb.cf.none")]).map((s) => el("li", {}, s))) : null);
    let body;
    if (d.action === "BLOCK" || !outText) {
      body = el("div", { class: "dbody" }, el("p", { class: "dblocked" }, t("emb.lab.blocked")),
        el("pre", { class: "doc", dir: dirOf(src) }, ...marked(src, d.findings, null, seg)));
    } else {
      body = el("div", { class: "dbody two" },
        el("div", {}, el("h4", {}, t("emb.lab.before")), el("pre", { class: "doc", dir: dirOf(src) }, ...marked(src, d.findings, chg, seg),
          opts.strike ? el("del", {}, opts.strike) : null)),
        el("div", {}, el("h4", {}, t("emb.lab.after")), el("pre", { class: "doc out", dir: dirOf(outText) }, ...markedOut(outText, d.findings, chg, seg))),
        legend());
    }
    return el("div", { class: `dview${opts.compact ? " compact" : ""}` }, recLabel(r), head, el("div", { class: "dgrid" }, body, side),
      opts.honesty ? el("p", { class: "honesty" }, t("emb.lab.honesty")) : null);
  }
  function simView(r) {
    const res = r.result.results;
    return el("div", { class: "dview" }, recLabel(r), el("div", { class: "simcols" }, ...r.result.policies.map((p) => {
      const d = res[p], txt = d.minimized_content || d.minimized_prompt || "";
      return el("div", { class: "simcol" }, el("h4", {}, t(`emb.pol.${p}`)), chip(d.action),
        d.action === "BLOCK" || !txt ? el("p", { class: "dblocked" }, t("emb.lab.blocked")) : el("pre", { class: "doc small", dir: dirOf(txt) }, txt));
    })));
  }
  function sessionView(r) {
    return el("div", { class: "dview" }, recLabel(r), el("h4", {}, t("emb.lab.session")), el("ol", { class: "sess" }, ...r.result.steps.map((d, i) =>
      el("li", {}, chip(d.action), el("span", { dir: "auto" }, d.minimized_prompt || t("emb.lab.blocked"))))));
  }

  // ---------- guided path
  const GUIDE = [1, 2, 3, 4, 5];
  function renderLabNav() {
    $("lab-steps").replaceChildren(...GUIDE.map((n) => el("li", {}, el("button", { type: "button", class: `lab-step${LAB_MODE === "guided" && LAB_STEP === n ? " active" : ""}`,
      "aria-current": LAB_MODE === "guided" && LAB_STEP === n ? "step" : "false", onclick: () => labStep(n) },
      el("span", { class: "ln" }, String(n)), el("span", {}, t(`emb.lab.s${n}`))))));
    document.querySelectorAll(".lab-tab").forEach((b) => b.classList.toggle("active", LAB_MODE === b.dataset.tab));
  }
  let LAB_TOKEN = 0;
  async function labStep(n) {
    LAB_MODE = "guided"; LAB_STEP = n; renderLabNav();
    const panel = $("lab-panel"), token = ++LAB_TOKEN;
    const intro = el("div", { class: "lintro" }, el("h3", {}, `${n} · ${t(`emb.lab.s${n}`)}`), el("p", {}, t(`emb.lab.s${n}.d`)));
    const task = (p) => el("p", { class: "ltask" }, el("b", {}, `${t("emb.lab.task")}: `), el("span", { dir: dirOf(p) }, p));
    const wait = el("p", { class: "lwait" }, t("emb.lab.analyzing"));
    if (n === 1) {
      panel.replaceChildren(intro, task(P.task), el("h4", {}, t("emb.lab.doc")), el("pre", { class: "doc", dir: "ltr" }, DOC.meeting || ""));
      return;
    }
    const spec = { 2: ["eval", P.task, DOC.meeting], 3: ["eval", P.task, DOC.meeting_np], 4: ["sim", P.task, DOC.meeting_np], 5: ["eval", P.email, DOC.email] }[n];
    if (n === 3) {
      const lines = (DOC.meeting || "").trimEnd().split("\n"), last = lines.pop();
      panel.replaceChildren(intro, task(P.task), el("pre", { class: "doc", dir: "ltr" }, lines.join("\n") + "\n", el("del", {}, last)), wait);
    } else panel.replaceChildren(intro, task(spec[1]), wait);
    const r = await analyze(...spec);
    if (token !== LAB_TOKEN) return;
    const strike = n === 3 ? (DOC.meeting || "").trimEnd().split("\n").pop() : null;
    const view = !r ? offlineBox() : spec[0] === "sim" ? simView(r) : decisionView(r, spec[1], spec[2], { honesty: n === 5, strike });
    if (n === 3) panel.replaceChildren(intro, task(P.task), view); else panel.replaceChildren(intro, task(spec[1]), view);
  }

  // ---------- try it with us
  function renderLibrary() {
    LAB_MODE = "try"; renderLabNav();
    const promptBox = el("textarea", { class: "lib-in", rows: "2", dir: "auto", maxlength: "20000", "aria-label": t("emb.lab.prompt") });
    const contentBox = el("textarea", { class: "lib-in", rows: "3", dir: "auto", maxlength: "100000", "aria-label": t("emb.lab.content") });
    const out = el("div", { class: "lib-out", "aria-live": "polite" });
    let mode = "eval";
    const load = (c) => {
      LIB_SEL = c.id; mode = c.mode;
      document.querySelectorAll(".lib-card").forEach((x) => x.classList.toggle("sel", Number(x.dataset.id) === c.id));
      if (c.mode === "session") { promptBox.value = (DOC.session || []).join("\n"); contentBox.value = ""; }
      else { promptBox.value = c.prompt; contentBox.value = c.doc ? DOC[c.doc] || "" : ""; }
      out.replaceChildren();
    };
    const cards = LIB.map((c) => el("li", { class: "lib-card", "data-id": String(c.id) },
      el("span", { class: "lib-n" }, `P${c.id}`), el("b", {}, t(`emb.lib.p${c.id}`)),
      el("span", { class: "lib-lang" }, t(`emb.lab.lang.${c.lang}`)),
      el("button", { type: "button", class: "btn btn-ghost btn-sm", onclick: () => load(c) }, t("emb.lab.load"))));
    const run = async () => {
      out.replaceChildren(el("p", { class: "lwait" }, t("emb.lab.analyzing")));
      const prompt = promptBox.value.trim(), content = contentBox.value.trim() ? contentBox.value : null;
      if (!prompt) { out.replaceChildren(); return; }
      let r;
      if (mode === "session") r = await analyze("session", prompt.split("\n").filter(Boolean), null);
      else r = await analyze(mode, prompt, content);
      out.replaceChildren(!r ? offlineBox() : mode === "sim" ? simView(r) : mode === "session" ? sessionView(r) : decisionView(r, prompt, content, { compact: true }));
    };
    $("lab-panel").replaceChildren(
      el("ul", { class: "lib-grid" }, ...cards),
      el("div", { class: "lib-edit" }, el("label", {}, el("span", {}, t("emb.lab.prompt")), promptBox),
        el("div", { class: "lib-content" }, el("label", {}, el("span", {}, t("emb.lab.content")), contentBox), fileControl(contentBox)),
        el("button", { type: "button", class: "btn btn-primary btn-sm", onclick: run }, t("emb.lab.analyze"))), out);
    if (LIB_SEL) load(LIB.find((c) => c.id === LIB_SEL));
  }

  // ---------- what did the audit log keep?
  function renderAudit() {
    LAB_MODE = "audit"; renderLabNav();
    const panel = $("lab-panel");
    if (!LAST || !LAST.row) { panel.replaceChildren(el("p", { class: "lwait" }, t("emb.lab.audit.none")), el("p", { class: "audit-cap" }, t("emb.lab.audit.caption"))); return; }
    const sent = [LAST.prompt, LAST.content].filter(Boolean).join("\n\n");
    const row = LAST.row, keep = ["request_id", "policy", "purpose", "action", "rules", "finding_types", "value_hashes", "injection_score", "latency_ms", "demo"];
    const val = (v) => (Array.isArray(v) ? v.join(", ") : v && typeof v === "object" ? Object.entries(v).map(([k, n]) => `${k}: ${n}`).join(", ") : String(v));
    panel.replaceChildren(el("p", { class: "audit-cap" }, t("emb.lab.audit.caption")),
      el("div", { class: "audit-cols" },
        el("div", {}, el("h4", {}, t("emb.lab.audit.sent")), el("pre", { class: "doc", dir: dirOf(sent) }, sent)),
        el("div", {}, el("h4", {}, t("emb.lab.audit.stored")), el("dl", { class: "audit-row", dir: "ltr" }, ...keep.filter((k) => k in row).map((k) => [el("dt", {}, k), el("dd", {}, val(row[k]))]).flat()))),
      el("p", { class: "audit-check" }, t("emb.lab.audit.check", { c: leakedChars(row, LAST.d) })));
  }
  document.querySelectorAll(".lab-tab").forEach((b) => b.addEventListener("click", () => (b.dataset.tab === "try" ? renderLibrary() : renderAudit())));

  // lab engine status (same check as the nav pill)
  async function labStatus() {
    const pill = $("lab-status"), label = pill.querySelector("span");
    try { await withTimeout(api("/api/v1/health")); pill.className = "status-pill ok"; label.textContent = t("status.ok"); }
    catch (_) { pill.className = "status-pill down"; label.textContent = t("status.down"); }
  }

  // ================================================================ six verified incidents (sources checked 1 December 2026)
  const extLink = (label, url) => el("a", { href: url, target: "_blank", rel: "noopener noreferrer",
    onclick: (e) => { if (!(e.ctrlKey || e.metaKey)) e.preventDefault(); } }, label);  // offline briefing: open only on purpose
  const I6_SRC = {
    1: [["Bloomberg, 2 May 2023", "https://www.bloomberg.com/news/articles/2023-05-02/samsung-bans-chatgpt-and-other-generative-ai-use-by-staff-after-leak"]],
    2: [["OpenAI, October 2024", "https://openai.com/index/disrupting-malicious-uses-of-ai-storm-0817/"]],
    3: [["OpenAI, October 2024", "https://openai.com/index/disrupting-malicious-uses-of-ai-storm-2035-2024/"],
        ["OpenAI, June 2025", "https://openai.com/index/disrupting-malicious-uses-of-ai-storm-2035-2025/"]],
    4: [["Hong Kong Government, LegCo reply, 26 June 2024", "https://www.info.gov.hk/gia/general/202406/26/P2024062600192.htm"],
        ["South China Morning Post, 17 May 2024 (Arup confirmation)", "https://scmp.com/news/hong-kong/law-and-crime/article/3263151/uk-multinational-arup-confirmed-victim-hk200-million-deepfake-scam-used-digital-version-cfo-dupe"]],
    5: [["Wiz Research, 18 September 2023", "https://www.wiz.io/blog/38-terabytes-of-private-data-accidentally-exposed-by-microsoft-ai-researchers"]],
    6: [["OWASP GenAI Security Project, LLM01:2025 Prompt Injection", "https://genai.owasp.org/llmrisk/llm01-prompt-injection/"]],
  };
  const I6_ICON = { 1: "draft", 2: "code", 3: "people", 4: "eye", 5: "sheet", 6: "key" };
  let I6_SEL = 1;
  function renderIntel() {
    $("i6-time").replaceChildren(...[1, 2, 3, 4, 5, 6].map((i) => el("li", { class: `i6-node${i === I6_SEL ? " sel" : ""}` },
      el("button", { type: "button", "aria-pressed": String(i === I6_SEL), onclick: () => { I6_SEL = i; renderIntel(); } },
        el("span", { class: "i6-n" }, String(i).padStart(2, "0")), svgE(ICONS[I6_ICON[i]]),
        el("span", { class: "i6-cat" }, t(`emb.in6.c${i}.cat`)), el("span", { class: "i6-when" }, `${t(`emb.in6.c${i}.who`)} · ${t(`emb.in6.c${i}.when`)}`)))));
    const i = I6_SEL, row = (k) => [el("dt", {}, t(`emb.in6.${k}`)), el("dd", {}, t(`emb.in6.c${i}.${k}`))];
    let measured = null;
    if (i === 6) {
      const m = (label) => findM(6, label);
      const a = m("Team-authored Arabic/English set, attacks detected"), b = m("In-the-wild jailbreaks, held-out (Dec-2023 release), attacks detected"),
        c = m("BIPIA indirect injection in emails (test), attacks detected");
      if (a && b && c) measured = el("p", { class: "i6-measured" }, t("emb.in6.measured", { a: pct(a), b: pct(b), c: pct(c) }));
    }
    $("i6-detail").replaceChildren(
      el("p", { class: "i6-kicker" }, el("span", { class: "i6-n" }, String(i).padStart(2, "0")), t(`emb.in6.c${i}.cat`)),
      el("h3", {}, `${t(`emb.in6.c${i}.who`)} · ${t(`emb.in6.c${i}.when`)}`),
      el("dl", { class: "i6-facts" }, ...row("what"), ...row("impact"), ...row("why"),
        el("dt", { class: "i6-aegis-t" }, t("emb.in6.aegis")), el("dd", { class: "i6-aegis" }, t(`emb.in6.c${i}.aegis`), measured)),
      el("p", { class: "i6-src" }, `${t("emb.in6.src")}: `, el("span", { dir: "ltr" }, ...I6_SRC[i].map(([l, u], k) => [k ? "; " : "", extLink(l, u)]).flat())));
  }

  // ================================================================ the connection: layers of risk
  const COV = { direct: "b-impl", partial: "b-partial", outside: "b-planned" };
  const covBadge = (c) => el("span", { class: `badge ${COV[c]}` }, t(`emb.cov.${c}`));
  const CN_COV = ["outside", "direct", "partial", "partial", "direct", "outside"];
  function renderConnect() {
    $("cn-layers").replaceChildren(...CN_COV.map((c, k) => el("li", { class: `cn-layer cov-${c}` },
      el("span", { class: "cn-n" }, String(k + 1)), el("b", {}, t(`emb.cn.l${k + 1}`)), covBadge(c))));
  }

  // ================================================================ threat-to-protection matrix (six incident categories)
  const MX_COV = ["direct", "outside", "outside", "outside", "outside", "partial"];
  function renderMatrix() {
    const H = ["threat", "vuln", "cap", "out", "lim", "cov"];
    $("mx").replaceChildren(el("div", { class: "mx-row mx-head", role: "row" }, ...H.map((h) => el("span", { role: "columnheader" }, t(`emb.mx.h.${h}`)))),
      ...MX_COV.map((c, k) => el("div", { class: `mx-row pstep${PRES ? "" : " on"}`, "data-pstep": String(k + 1), role: "row" },
        el("b", { role: "cell" }, t(`emb.in6.c${k + 1}.cat`)), ...["v", "c", "o", "l"].map((f) => el("span", { role: "cell", class: `mx-${f}` }, t(`emb.mx.r${k + 1}.${f}`))),
        el("span", { role: "cell" }, covBadge(c)))));
    $("mx-key").replaceChildren(...[["impl", "b-impl"], ["demo", "b-live"], ["plan", "b-planned"]].map(([k, b]) =>
      el("div", { class: "mx-k" }, el("span", { class: `badge ${b}` }, t(`emb.mx.k.${k}`)), el("span", {}, t(`emb.mx.k.${k}.d`)))));
    if (PRES && ORDER[IDX] === "matrix") applyStep("matrix", SUB);
  }

  // ================================================================ interactive security workflow (live engine)
  let WF_SEL = 1, WF_TOKEN = 0;
  const WF_R = {};
  function renderWfTabs() {
    $("wf-tabs").replaceChildren(...[1, 2, 3].map((n) => el("button", { type: "button", role: "tab", class: `wf-tab${n === WF_SEL ? " active" : ""}`,
      "aria-selected": String(n === WF_SEL), onclick: () => wfSelect(n) }, t(`emb.wf.e${n}`))));
  }
  async function wfSelect(n) {
    WF_SEL = n; renderWfTabs();
    const ex = (DOC.wf || [])[n - 1], token = ++WF_TOKEN;
    const node = (k, state, ...body) => el("li", { class: `wf-node ${state}` }, el("span", { class: "wf-k" }, String(k)), el("b", {}, t(`emb.wf.n${k}`)), el("div", { class: "wf-b" }, ...body));
    if (!ex) { $("wf").replaceChildren(offlineBox()); return; }
    const promptView = [el("p", { class: "wf-text", dir: dirOf(ex.prompt) }, ex.prompt), ex.content ? el("p", { class: "wf-att", dir: dirOf(ex.content) }, ex.content) : null];
    if (!WF_R[n]) {
      $("wf").replaceChildren(node(1, "on", el("p", {}, t("emb.wf.staff"))), node(2, "on", ...promptView), node(3, "wait", el("p", { class: "lwait" }, t("emb.lab.analyzing"))));
      WF_R[n] = await analyze("eval", ex.prompt, ex.content);
      if (token !== WF_TOKEN) return;
    }
    const r = WF_R[n];
    if (!r) { $("wf").replaceChildren(node(1, "on", el("p", {}, t("emb.wf.staff"))), node(2, "on", ...promptView), offlineBox()); return; }
    const d = r.result, sum = findingSummary(d), blocked = d.action === "BLOCK" || !d.minimized_prompt;
    const sent = [d.minimized_prompt, d.minimized_content].filter(Boolean).join("\n\n");
    $("wf").replaceChildren(
      ...[recLabel(r)].filter(Boolean),
      node(1, "on", el("p", {}, t("emb.wf.staff"))),
      node(2, "on", ...promptView),
      node(3, sum.length || d.injection.detected ? "warn" : "ok", sum.length ? el("ul", { class: "dfound chips" }, ...sum) : el("p", {}, t("emb.wf.none")),
        d.injection.score >= 0.3 ? el("p", { class: "dinj" }, t("emb.wf.inj", { s: score2(d.injection.score) })) : null),
      node(4, d.severity === "low" ? "ok" : "warn", el("p", {}, t("emb.wf.sev", { s: t(`emb.sev.${d.severity}`) })),
        d.fired_rules.length ? el("ul", { class: "wf-rules" }, ...d.fired_rules.map((fr) => el("li", {}, ruleText(fr)))) : null),
      node(5, d.action === "BLOCK" ? "bad" : d.action === "ALLOW" ? "ok" : "warn", chip(d.action)),
      node(6, blocked ? "bad" : "ok", blocked ? el("p", { class: "dblocked" }, t("emb.wf.nothing"))
        : [el("p", {}, t("emb.wf.sent")), el("p", { class: "wf-text", dir: dirOf(sent) }, ...markReplacements(sent, d.changes.map((c) => c.replacement)))]));
  }

  // ================================================================ strategic importance
  function renderSovereignty() {
    $("sv-needs").replaceChildren(...["shield", "eye", "rules", "check", "people", "bulb"].map((ic, k) => el("li", { class: "sv-need glass" }, svgE(ICONS[ic]), el("span", {}, t(`emb.sv.n${k + 1}`)))));
  }

  // ================================================================ threat intelligence (OpenAI, 8 October 2026)
  const OPENAI_REPORT = "https://openai.com/index/disrupting-ai-enabled-false-front-operations/";
  function renderThreats() {
    const a = $("th-src");
    a.href = OPENAI_REPORT;
    a.onclick = (e) => { if (!(e.ctrlKey || e.metaKey)) e.preventDefault(); };  // offline briefing: open only on purpose
    document.querySelectorAll("[data-th-case]").forEach((n) => { n.textContent = t("emb.th.case", { n: n.dataset.thCase }); });
  }

  // ================================================================ how Aegis protects: honest status per risk
  // impl = implemented and tested today; planned = not built (docs/LIMITATIONS.md)
  const PR_STATUS = ["impl", "planned", "impl", "impl", "impl"];
  function renderProtect() {
    const badge = { impl: ["badge.impl", "b-impl"], planned: ["badge.planned", "b-planned"] };
    const head = el("div", { class: "pr-row pr-headrow", role: "row" }, ...["h1", "h2", "h3"].map((h) => el("span", { role: "columnheader" }, t(`emb.pr.${h}`))));
    $("pr-table").replaceChildren(head, ...PR_STATUS.map((st, i) => el("div", { class: `pr-row pstep${PRES ? "" : " on"}`, "data-pstep": String(i + 1), role: "row" },
      el("b", { role: "cell" }, t(`emb.pr.t${i + 1}`)), el("span", { role: "cell" }, t(`emb.pr.d${i + 1}`)),
      el("span", { role: "cell" }, el("span", { class: `badge ${badge[st][1]}` }, t(badge[st][0]))))));
    if (PRES && ORDER[IDX] === "protect") applyStep("protect", SUB);
  }

  // ================================================================ governance tiles
  function renderGov() {
    $("gv-tiles").replaceChildren(...["admin", "people", "check", "rules", "eye"].map((ic, k) => el("li", { class: "gv-tile glass" }, svgE(ICONS[ic]), el("span", {}, t(`emb.gv.c${k + 1}`)))));
  }

  // ================================================================ exposure demonstration: six stages, one live engine run
  let EX_STAGE = 1, EX_R = null, EX_TOKEN = 0;
  const EX_CHECKS = ["injection", "detection", "purpose", "policy", "exposure", "generalization"];
  function renderExStages() {
    $("ex-stages").replaceChildren(...[1, 2, 3, 4, 5, 6].map((n) => el("li", { class: `ex-stage${n === EX_STAGE ? " cur" : ""}${n < EX_STAGE ? " done" : ""}` },
      el("button", { type: "button", "aria-current": n === EX_STAGE ? "step" : "false", onclick: () => exStage(n) },
        el("span", { class: "ln" }, n < EX_STAGE ? "✓" : String(n)), el("span", {}, t(`emb.ex.s${n}`))))));
  }
  async function exStage(n) {
    EX_STAGE = n; renderExStages();
    const panel = $("ex-panel"), token = ++EX_TOKEN, doc = DOC.project || "";
    const head = el("h3", {}, `${n} · ${t(`emb.ex.s${n}`)}`);
    const nav = el("div", { class: "ex-nav" }, n < 6
      ? el("button", { type: "button", class: "btn btn-primary btn-sm", onclick: () => exStage(n + 1) }, t("emb.ex.next"))
      : el("button", { type: "button", class: "btn btn-ghost btn-sm", onclick: () => exStage(1) }, t("emb.ex.restart")));
    if (n === 1) {
      EX_R = null;  // a new walkthrough analyzes the request again, live
      panel.replaceChildren(head, el("p", { class: "ltask" }, el("b", {}, `${t("emb.lab.task")}: `), P.proj), el("pre", { class: "doc", dir: "ltr" }, doc), nav);
      return;
    }
    if (!EX_R) {
      panel.replaceChildren(head, el("p", { class: "lwait" }, t("emb.lab.analyzing")));
      EX_R = await analyze("eval", P.proj, doc);
      if (token !== EX_TOKEN) return;
    }
    if (!EX_R) { panel.replaceChildren(head, offlineBox(), nav); return; }
    const d = EX_R.result, chg = levelsFor(d), lat = d.latency_ms || {};
    let body = [];
    if (n === 2) body = [el("p", {}, t("emb.ex.s2.d", { ms: nf(lat.total || 0, 1) })), el("ol", { class: "ex-checks" }, ...EX_CHECKS.filter((k) => k in lat).map((k) =>
      el("li", {}, el("i", { "aria-hidden": "true" }, "✓"), el("span", {}, t(`emb.ex.st.${k}`)), el("span", { class: "ms", dir: "ltr" }, `${nf(lat[k], 2)} ms`))))];
    if (n === 3) body = [el("ul", { class: "dfound chips" }, ...findingSummary(d)), el("pre", { class: "doc", dir: "ltr" }, ...marked(doc, d.findings, null, "content"))];
    if (n === 4) body = [el("p", {}, t("emb.ex.s4.d")), el("div", { class: "ex-warn" }, el("span", { class: "ex-warn-i", "aria-hidden": "true" }, "!"),
      el("ul", {}, ...d.fired_rules.map((fr) => el("li", {}, ruleText(fr)))))];
    if (n === 5) body = [chip(d.action), el("p", {}, t("emb.ex.s5.d", { p: t(`emb.pol.${d.policy}`) })), el("ul", { class: "ex-changes" }, ...d.changes.map((c) =>
      el("li", {}, el("span", { class: "ex-type" }, typeLabel(c.type)), el("mark", { class: `m-${cls(c.level)}`, dir: "ltr" }, c.replacement || "∅"), el("span", { class: "ex-lvl" }, t(`emb.lg.${cls(c.level)}`)))))];
    if (n === 6) body = [el("p", {}, t("emb.ex.s6.d")), el("div", { class: "dbody two" },
      el("div", {}, el("h4", {}, t("emb.lab.before")), el("pre", { class: "doc", dir: "ltr" }, ...marked(doc, d.findings, chg, "content"))),
      el("div", {}, el("h4", {}, t("emb.lab.after")), el("pre", { class: "doc out", dir: "ltr" }, ...markedOut(d.minimized_content || "", d.findings, chg, "content"))), legend())];
    panel.replaceChildren(...[recLabel(EX_R), head, ...body, nav].filter(Boolean));
  }

  // ================================================================ presentation mode
  const ORDER = ["hero", "problem", "evidence", "intel", "threats", "connect", "institutions", "meet", "how", "matrix", "protect", "workflow", "exposure",
    "lab", "value", "path", "sovereignty", "governance", "conclusion", "final"];
  // [first, last] reveal step per section
  const STEPS = { problem: [1, 5], evidence: [0, 5], intel: [1, 6], threats: [1, 3], meet: [0, 3], how: [1, 5], matrix: [0, 6], protect: [0, 5],
    workflow: [1, 3], exposure: [1, 6], lab: [1, 5] };
  let PRES = false, IDX = 0, SUB = 0, HINTS = false, QUIET_UNTIL = 0;
  const secEl = (i) => document.getElementById(ORDER[i]);
  function applyStep(id, sub) {
    if (id === "problem") document.querySelector(`.story-step[data-step="${Math.min(sub, 4)}"] button`)?.click();  // 5 = closing statement
    if (id === "evidence") { EV_SHOWN = Math.min(sub, 4); EV_SEL = Math.max(1, EV_SHOWN); EV_ASK = sub >= 5; renderEvidence(); }
    document.getElementById(id).dataset.sub = String(sub);
    document.querySelectorAll(`#${id} .pstep`).forEach((n) => {
      n.classList.toggle("on", Number(n.dataset.pstep) <= sub); n.classList.toggle("cur", Number(n.dataset.pstep) === sub);
    });
    if (id === "exposure" && EX_STAGE !== sub) exStage(sub);
    if (id === "intel" && I6_SEL !== sub) { I6_SEL = sub; renderIntel(); }
    if (id === "workflow" && WF_SEL !== sub) wfSelect(sub);
    if (id === "how") { $("pipe").setAttribute("data-touched", ""); setStage(sub, true); }
    if (id === "lab" && (LAB_MODE !== "guided" || LAB_STEP !== sub)) labStep(sub);
  }
  function show(i, sub, scroll = true) {
    IDX = Math.max(0, Math.min(ORDER.length - 1, i));
    const id = ORDER[IDX], range = STEPS[id];
    SUB = range ? Math.max(range[0], Math.min(range[1], sub)) : 0;
    if (range) applyStep(id, SUB);
    if (scroll) QUIET_UNTIL = Date.now() + 1500;
    if (scroll) secEl(IDX).scrollIntoView({ behavior: REDUCED_E ? "auto" : "smooth", block: "start" });
    $("pres-fill").style.width = `${((IDX + 1) / ORDER.length) * 100}%`;
    $("pres-count").textContent = `${String(IDX + 1).padStart(2, "0")} / ${ORDER.length}`;
    $("pres-hint").textContent = t(`emb.hint.${id}`);
  }
  function next() { const r = STEPS[ORDER[IDX]]; if (r && SUB < r[1]) show(IDX, SUB + 1, false); else if (IDX < ORDER.length - 1) show(IDX + 1, STEPS[ORDER[IDX + 1]]?.[0] ?? 0); }
  function prev() { const r = STEPS[ORDER[IDX]]; if (r && SUB > r[0]) show(IDX, SUB - 1, false); else if (IDX > 0) show(IDX - 1, STEPS[ORDER[IDX - 1]]?.[1] ?? 0); }
  function setPresenting(on) {
    PRES = on;
    document.documentElement.classList.toggle("presenting", on);
    $("pres-ui").setAttribute("aria-hidden", String(!on));
    if (on) {
      // start at the section currently on screen
      const y = window.scrollY + window.innerHeight / 3;
      let i = 0; ORDER.forEach((id, k) => { if (document.getElementById(id).offsetTop <= y) i = k; });
      show(i, STEPS[ORDER[i]]?.[0] ?? 0);
    } else {
      // leave everything revealed for normal scrolling
      EV_SHOWN = 4; EV_ASK = true; renderEvidence();
      document.querySelectorAll(".pstep").forEach((n) => { n.classList.add("on"); n.classList.remove("cur"); });
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    }
  }
  const typing = (e) => e.target.closest && e.target.closest("input, textarea, select, [contenteditable]");
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || typing(e)) return;
    const k = e.key;
    if (k === "p" || k === "P") { e.preventDefault(); setPresenting(!PRES); return; }
    if (!PRES) return;
    const rtl = LANG === "ar";
    if (k === " " || k === "PageDown" || k === "ArrowDown" || k === (rtl ? "ArrowLeft" : "ArrowRight")) { e.preventDefault(); next(); }
    else if (k === "PageUp" || k === "ArrowUp" || k === (rtl ? "ArrowRight" : "ArrowLeft")) { e.preventDefault(); prev(); }
    else if (/^[0-9]$/.test(k)) { e.preventDefault(); const i = k === "0" ? 9 : Number(k) - 1; show(i, STEPS[ORDER[i]]?.[0] ?? 0); }
    else if (k === "l" || k === "L") { e.preventDefault(); setLang(LANG === "en" ? "ar" : "en"); }
    else if (k === "h" || k === "H") { e.preventDefault(); HINTS = !HINTS; document.documentElement.classList.toggle("pres-hints", HINTS); }
    else if (k === "f" || k === "F") { e.preventDefault(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else document.documentElement.requestFullscreen?.().catch(() => {}); }
    else if (k === "Escape") { setPresenting(false); }
  });
  $("present-btn").addEventListener("click", () => setPresenting(!PRES));
  // manual scrolling (wheel, touch) while presenting keeps the counter in sync
  const presObs = new IntersectionObserver((es) => es.forEach((en) => {
    if (!PRES || !en.isIntersecting || Date.now() < QUIET_UNTIL) return;
    const i = ORDER.indexOf(en.target.id);
    if (i >= 0 && i !== IDX) show(i, STEPS[ORDER[i]]?.[0] ?? 0, false);
  }), { threshold: 0.6 });
  ORDER.forEach((id) => presObs.observe(document.getElementById(id)));

  // ================================================================ boot
  function renderAll() {
    renderEvidence(); renderTiles(); renderValue(); renderCounter(); renderThreats(); renderProtect(); renderGov(); exStage(EX_STAGE);
    renderIntel(); renderConnect(); renderMatrix(); renderSovereignty(); wfSelect(WF_SEL);
    if (LAB_MODE === "guided") labStep(LAB_STEP); else if (LAB_MODE === "try") renderLibrary(); else renderAudit();
    if (PRES) show(IDX, SUB, false);
  }
  onLangChange(() => { renderAll(); labStatus(); });
  (async function bootEmbassy() {
    renderEvidence(); renderTiles(); renderCounter(); renderLabNav(); renderThreats(); renderProtect(); renderGov(); renderExStages();
    renderIntel(); renderConnect(); renderMatrix(); renderSovereignty(); renderWfTabs();
    document.querySelectorAll(".pstep").forEach((n) => n.classList.add("on"));
    labStatus();
    await loadDocs();
    labStep(1); exStage(1); wfSelect(1);
    try { EVAL_E = await api("/api/v1/eval/latest"); } catch (_) { EVAL_E = null; }
    renderValue(); renderIntel();  // the injection measurements come from the evaluation report
  })();
})();
