// symmetoxi · παραλήπτης φορμών της Γραμματείας Κωνσταντίνου Πολίτη
// Δέχεται τη «Δήλωση ενδιαφέροντος» και τις «Εγγραφές» του Λαϊκού Πανεπιστημίου,
// τις στέλνει με email στο info@politisk.gr (Cloudflare Email Routing) και κρατά αντίγραφο στο KV για 2 έτη.
// Bindings: SEB (send_email, προορισμός info@politisk.gr), DB (KV).
import { EmailMessage } from "cloudflare:email";

const TO = "info@politisk.gr";
const FROM = "forma@didachi.com";
const ORIGINS = new Set([
  "https://programma.politisk.gr", "https://didachi.com", "https://www.didachi.com",
  "https://kyrilleion.com", "https://www.kyrilleion.com", "https://politisk.gr", "https://www.politisk.gr"
]);
const KEEP = 63072000;          // 2 έτη, όπως η πολιτική απορρήτου
const MAX_BYTES = 20000, MAX_FIELDS = 60, MAX_VAL = 4000, PER_HOUR = 8, PER_HOUR_INTERNAL = 40;
const SKIP = new Set(["_template", "_captcha", "_autoresponse", "_honey", "_next", "_form", "_replyto", "_cc", "_url", "_blacklist", "_webhook"]);

function cors(origin) {
  const h = { "Vary": "Origin", "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
  if (ORIGINS.has(origin)) {
    h["Access-Control-Allow-Origin"] = origin;
    h["Access-Control-Allow-Methods"] = "POST, OPTIONS";
    h["Access-Control-Allow-Headers"] = "Content-Type, Accept";
    h["Access-Control-Max-Age"] = "86400";
  }
  return h;
}
const json = (o, status, origin) => new Response(JSON.stringify(o), { status, headers: cors(origin) });

const enc = new TextEncoder();
function b64(s) { const u = enc.encode(s); let bin = ""; for (let i = 0; i < u.length; i++) bin += String.fromCharCode(u[i]); return btoa(bin); }
const wrap = s => s.replace(/.{1,76}/g, "$&\r\n");
function hdr(s) {
  if (/^[\x20-\x7e]*$/.test(s)) return s;
  const out = []; let cur = "";
  for (const ch of s) { if (enc.encode(cur + ch).length > 42) { out.push(cur); cur = ""; } cur += ch; }
  if (cur) out.push(cur);
  return out.map(c => "=?UTF-8?B?" + b64(c) + "?=").join("\r\n ");
}
const clean = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").slice(0, n);
const oneLine = s => s.replace(/[\r\n]+/g, " ").trim();
const escH = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
async function sha(s) { const d = await crypto.subtle.digest("SHA-256", enc.encode(s)); return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join(""); }

function ref() {
  const d = new Date(Date.now() + 2 * 3600e3), p = n => String(n).padStart(2, "0"); // ώρα Ελλάδας (χειμερινή)
  const abc = "ΑΒΓΔΕΖΗΘΚΛΜΝΞΠΡΣΤΥΦΧΨΩ", r = () => abc[Math.floor(Math.random() * abc.length)];
  return "ΔΕ-" + String(d.getUTCFullYear()).slice(2) + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + "-" + p(d.getUTCHours()) + p(d.getUTCMinutes()) + "-" + r() + r();
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), origin = req.headers.get("Origin") || "";
    if (req.method === "OPTIONS") return new Response(null, { status: ORIGINS.has(origin) ? 204 : 403, headers: cors(origin) });
    if (req.method === "GET" && url.pathname === "/health") return json({ ok: true, service: "symmetoxi" }, 200, origin);
    if (req.method !== "POST") return json({ success: false, message: "Μόνο POST" }, 405, origin);
    // εσωτερική κλήση (service binding από τον worker της Ευτέρπης): χωρίς CF-Connecting-IP, που το βάζει πάντα το Cloudflare στις δημόσιες
    const ip = req.headers.get("CF-Connecting-IP");
    const internal = !ip;
    if (!internal && !ORIGINS.has(origin)) return json({ success: false, message: "Μη επιτρεπτή προέλευση" }, 403, origin);

    const raw = await req.text();
    if (raw.length > MAX_BYTES) return json({ success: false, message: "Πολύ μεγάλη αποστολή" }, 413, origin);
    if (internal && !raw) ctx.waitUntil(env.DB.put("dbg:" + new Date().toISOString(), JSON.stringify({ empty: true, ct: req.headers.get("Content-Type") || "" }), { expirationTtl: 604800 }));
    let data;
    try { data = JSON.parse(raw); }
    catch (e) { try { data = Object.fromEntries(new URLSearchParams(raw)); } catch (e2) { data = null; } }
    if (!data || typeof data !== "object" || Array.isArray(data)) return json({ success: false, message: "Άκυρα δεδομένα" }, 400, origin);

    if (internal) ctx.waitUntil(env.DB.put("dbg:" + new Date().toISOString(), JSON.stringify({ keys: Object.keys(data).slice(0, 40), ct: req.headers.get("Content-Type") || "" }), { expirationTtl: 604800 }));
    const form = clean(data._form, 30) || (internal ? "eyterpi" : "forma");
    if (data._honey) return json({ success: "true", code: ref() }, 200, origin);   // παγίδα για bots: σιωπηλή αποδοχή

    const email = oneLine(clean(data.email || data._replyto, 200));
    const okEmail = /^[^@\s<>"]+@[^@\s<>"]+\.[^@\s<>"]+$/.test(email);
    const hasPhone = Object.entries(data).some(([k, v]) => /τηλ|phone|κινητ/i.test(k) && /\d{6,}/.test(String(v).replace(/\D/g, "")));
    if (!okEmail && !(internal && hasPhone)) return json({ success: false, message: "Άκυρο email" }, 400, origin);

    // όριο ρυθμού ανά διεύθυνση (αποθηκεύεται μόνο κατακερματισμένη)
    const hour = Math.floor(Date.now() / 3600e3);
    const rk = "r:" + (await sha("symmetoxi:" + (ip || "internal"))).slice(0, 24) + ":" + hour;
    const n = parseInt((await env.DB.get(rk)) || "0", 10);
    if (n >= (internal ? PER_HOUR_INTERNAL : PER_HOUR)) return json({ success: false, message: "Πολλές αποστολές· δοκιμάστε αργότερα" }, 429, origin);
    ctx.waitUntil(env.DB.put(rk, String(n + 1), { expirationTtl: 3900 }));

    const code = clean(data["Κωδικός"], 40) || ref();
    const rows = [];
    for (const [k, v] of Object.entries(data)) {
      if (SKIP.has(k) || k === "_subject") continue;
      if (rows.length >= MAX_FIELDS) break;
      rows.push([oneLine(clean(k, 80)), clean(typeof v === "string" ? v : JSON.stringify(v), MAX_VAL)]);
    }
    if (!rows.some(r => r[0] === "Κωδικός")) rows.unshift(["Κωδικός", code]);
    const subject = oneLine(clean(data._subject, 180)) || (form === "eyterpi" ? "Αίτημα επικοινωνίας · Ευτέρπη" : "Νέα αποστολή φόρμας · " + form);
    const when = new Date().toLocaleString("el-GR", { timeZone: "Europe/Athens" });
    const country = (req.cf && req.cf.country) || "";

    // αντίγραφο στο KV (2 έτη)
    const rec = { code, form, when, at: new Date().toISOString(), origin: origin || (internal ? "Ευτέρπη (εσωτερικά)" : ""), country, subject, rows };
    const key = "d:" + rec.at + ":" + code;
    await env.DB.put(key, JSON.stringify(rec), { expirationTtl: KEEP, metadata: { code, form, subject: subject.slice(0, 120) } });

    // email προς τη Γραμματεία
    const text = rows.map(([k, v]) => k + ": " + v).join("\n") + "\n\n— " + when + " · " + rec.origin + (country ? " · " + country : "") + "\nΑντίγραφο στο KV: " + key + "\n";
    const html = '<!doctype html><html><body style="font-family:Arial,sans-serif;font-size:14px;color:#17233a">'
      + '<h2 style="font-size:18px;margin:0 0 12px">' + escH(subject) + '</h2><table cellpadding="6" style="border-collapse:collapse;border:1px solid #d6dae3">'
      + rows.map(([k, v]) => '<tr><th align="left" style="background:#f2f3f6;border:1px solid #d6dae3;vertical-align:top">' + escH(k) + '</th><td style="border:1px solid #d6dae3;white-space:pre-wrap">' + escH(v) + '</td></tr>').join("")
      + '</table><p style="color:#55607a;font-size:12px">' + escH(when + " · " + rec.origin + (country ? " · " + country : "")) + '<br>Αντίγραφο: ' + escH(key) + '</p></body></html>';
    const B = "b" + (await sha(key)).slice(0, 20);
    const mime = [
      "From: " + hdr("Φόρμες politisk.gr") + " <" + FROM + ">",
      "To: " + TO,
      ...(okEmail ? ["Reply-To: " + email] : []),
      "Subject: " + hdr(subject),
      "Date: " + new Date().toUTCString().replace("GMT", "+0000"),
      "Message-ID: <" + (await sha(key)).slice(0, 32) + "@didachi.com>",
      "MIME-Version: 1.0",
      'Content-Type: multipart/alternative; boundary="' + B + '"',
      "",
      "--" + B,
      "Content-Type: text/plain; charset=UTF-8",
      "Content-Transfer-Encoding: base64",
      "",
      wrap(b64(text)),
      "--" + B,
      "Content-Type: text/html; charset=UTF-8",
      "Content-Transfer-Encoding: base64",
      "",
      wrap(b64(html)),
      "--" + B + "--",
      ""
    ].join("\r\n");
    try {
      await env.SEB.send(new EmailMessage(FROM, TO, mime));
    } catch (e) {
      // το αντίγραφο υπάρχει ήδη στο KV· σημειώνουμε την αποτυχία
      ctx.waitUntil(env.DB.put("err:" + rec.at + ":" + code, String(e && e.message || e), { expirationTtl: KEEP }));
      return json({ success: "true", code, mail: false }, 200, origin);
    }
    return json({ success: "true", message: "The form was submitted successfully.", code }, 200, origin);
  }
};
