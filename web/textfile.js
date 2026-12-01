"use strict";
// Add a local text file as attached content (live demo and embassy lab).
// The file is read in the browser with FileReader: nothing is uploaded; the text then goes to the local
// engine exactly as if it had been pasted. Text formats only (no PDF/Word extraction).
const TEXT_FILE_ACCEPT = ".txt,.csv,.tsv,.md,.json,.eml,.html,.htm,.xml,.log";
const TEXT_FILE_MAX = 100000; // same limit as the API's attached content

function readTextFile(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => {
      const s = String(r.result || "");
      if (s.includes("\u0000")) return reject(new Error("bin"));
      if (s.length > TEXT_FILE_MAX) return reject(new Error("big"));
      resolve(s);
    };
    r.onerror = () => reject(new Error("bin"));
    r.readAsText(file, "utf-8");
  });
}

// input: <input type=file>, target: <textarea>, status: element for the result message
function wireFile(input, target, status) {
  input.accept = TEXT_FILE_ACCEPT;
  input.addEventListener("change", async () => {
    const f = input.files && input.files[0];
    if (!f) return;
    try {
      target.value = await readTextFile(f);
      target.dispatchEvent(new Event("input", { bubbles: true }));
      status.className = "file-status";
      status.textContent = t("app.in.file.ok", { f: f.name });
    } catch (e) {
      status.className = "file-status err";
      status.textContent = t(e.message === "big" ? "app.in.file.big" : "app.in.file.bin");
    }
    input.value = ""; // the same file can be chosen again
  });
}

// builds the "Add file" control (used by the embassy lab, which renders its editor in JS)
function fileControl(target) {
  const input = document.createElement("input");
  input.type = "file"; input.className = "sr";
  const label = document.createElement("label");
  label.className = "file-btn"; label.title = t("app.in.file.t");
  const span = document.createElement("span"); span.textContent = t("app.in.file");
  label.append(input, span);
  const status = document.createElement("span");
  status.className = "file-status"; status.setAttribute("aria-live", "polite");
  wireFile(input, target, status);
  const row = document.createElement("div");
  row.className = "file-row"; row.append(label, status);
  return row;
}
