"use strict";
// Safe AI use guide: language selector and print button (no inline handlers: strict CSP).
(function guide() {
  const pages = [...document.querySelectorAll(".page")];
  const buttons = [...document.querySelectorAll("[data-show]")];
  function show(lang) {
    pages.forEach((p) => { p.hidden = lang !== "all" && p.dataset.lang !== lang; });
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.show === lang)));
    const first = pages.find((p) => !p.hidden);
    document.documentElement.lang = lang === "all" ? "en" : lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = first.querySelector("h1").textContent;
  }
  buttons.forEach((b) => b.addEventListener("click", () => show(b.dataset.show)));
  document.getElementById("print").addEventListener("click", () => window.print());
  const q = new URLSearchParams(location.search).get("lang");
  show(["en", "ar", "fr", "all"].includes(q) ? q : (document.documentElement.lang || "en"));
})();
