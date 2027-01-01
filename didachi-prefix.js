import { env as __symEnv } from "cloudflare:workers";
// Γραμματεία 1/1/2027: η FormSubmit έκλεισε (30/12/2026). Τα αιτήματα επικοινωνίας της Ευτέρπης
// πηγαίνουν στον worker «symmetoxi» (service binding SYM) → email στο info@politisk.gr + αντίγραφο 2 ετών.
const __symOrigFetch = globalThis.fetch;
globalThis.fetch = function (input, init) {
  try {
    const u = typeof input === "string" ? input : (input && input.url) || String(input || "");
    if (/^https:\/\/(www\.)?formsubmit\.co\//i.test(u) && __symEnv && __symEnv.SYM) {
      const h = new Headers((init && init.headers) || (input && input.headers) || {});
      h.delete("CF-Connecting-IP");
      h.set("Accept", "application/json");
      if (!h.has("Content-Type")) h.set("Content-Type", "application/json");
      const body = init && init.body != null ? init.body : (input && input.body) || null;
      return __symEnv.SYM.fetch("https://symmetoxi/eyterpi", { method: "POST", headers: h, body });
    }
  } catch (e) {}
  return __symOrigFetch.apply(globalThis, arguments);
};
