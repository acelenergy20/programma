// Διδαχή · Ηχογραφήσεις (worker didachi-rec) · 31/12/2026
// Υποδοχή, αρχείο και αξιολόγηση ηχογραφήσεων μαθητών. Αποθήκευση σε Workers KV (binding REC).
// Ο δάσκαλος μπαίνει με το μυστικό TEACHER_KEY (το ορίζει ο κάτοχος στο Cloudflare· δεν γράφεται εδώ).

const ORIGINS = ['https://didachi.com', 'https://programma.politisk.gr', 'https://www.didachi.com'];
const MAX_AUDIO = 8 * 1024 * 1024;   // 8 MB ανά ηχογράφηση
const LESSON_RE = /^[a-z0-9-]{1,40}$/;

function cors(req) {
  const o = req.headers.get('Origin') || '';
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(o) ? o : ORIGINS[0],
    'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization,Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}
const J = (req, obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors(req) } });
const rid = (n = 10) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join(''); };
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n);

async function teacher(req, env) {
  if (!env.TEACHER_KEY) return 'unset';
  const h = req.headers.get('Authorization') || '';
  const k = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (k.length < 8 || k.length !== env.TEACHER_KEY.length) return false;
  let d = 0; for (let i = 0; i < k.length; i++) d |= k.charCodeAt(i) ^ env.TEACHER_KEY.charCodeAt(i);
  return d === 0;
}

async function rateOk(env, req) {
  const ip = req.headers.get('CF-Connecting-IP') || 'x';
  const day = new Date().toISOString().slice(0, 10);
  const key = `rl:${day}:${ip}`;
  const n = +(await env.REC.get(key) || 0);
  if (n >= 30) return false;
  await env.REC.put(key, String(n + 1), { expirationTtl: 90000 });
  return true;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname.replace(/\/+$/, '') || '/';
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
    try {
      if (p === '/health') return J(req, { ok: true, teacher: !!env.TEACHER_KEY, kv: !!env.REC });

      // ---------- μαθητής: υποβολή ----------
      if (p === '/submit' && req.method === 'POST') {
        if (!(await rateOk(env, req))) return J(req, { error: 'Πολλές αποστολές σήμερα. Δοκιμάστε αύριο.' }, 429);
        const fd = await req.formData();
        const audio = fd.get('audio');
        const meta = JSON.parse(fd.get('meta') || '{}');
        if (!audio || typeof audio === 'string') return J(req, { error: 'Λείπει η ηχογράφηση.' }, 400);
        if (audio.size > MAX_AUDIO) return J(req, { error: 'Η ηχογράφηση είναι πολύ μεγάλη (όριο 8 MB).' }, 413);
        if (meta.consent !== true) return J(req, { error: 'Χρειάζεται η συγκατάθεσή σας.' }, 400);
        const name = clean(meta.name, 80); if (name.length < 2) return J(req, { error: 'Γράψτε το όνομά σας.' }, 400);
        const lesson = LESSON_RE.test(meta.lesson || '') ? meta.lesson : 'eleftheri';
        const id = Date.now().toString(36) + '-' + rid(6);
        const token = rid(20);
        const rec = {
          id, ts: new Date().toISOString(), name, lesson,
          lessonTitle: clean(meta.lessonTitle, 120), note: clean(meta.note, 600),
          minor: meta.minor === true, guardian: clean(meta.guardian, 80),
          dur: Math.round(+meta.dur || 0), ct: clean(audio.type || 'audio/webm', 60),
          auto: meta.auto && typeof meta.auto === 'object' ? JSON.parse(JSON.stringify(meta.auto).slice(0, 4000)) : null,
          token, status: 'new', review: null
        };
        await env.REC.put('audio:' + id, await audio.arrayBuffer(), { metadata: { ct: rec.ct } });
        await env.REC.put('meta:' + id, JSON.stringify(rec), { metadata: { ts: rec.ts, name, lesson, st: 'new' } });
        return J(req, { ok: true, id, token });
      }

      // ---------- μαθητής: οι δικές μου (με id:token) ----------
      if (p === '/mine' && req.method === 'POST') {
        const { items = [] } = await req.json();
        const out = [];
        for (const it of items.slice(0, 50)) {
          const m = await env.REC.get('meta:' + clean(it.id, 40), 'json');
          if (!m || m.token !== it.token) continue;
          out.push({ id: m.id, ts: m.ts, lesson: m.lesson, lessonTitle: m.lessonTitle, status: m.status,
            review: m.review ? { scores: m.review.scores, comment: m.review.comment, voice: !!m.review.voice, ts: m.review.ts } : null });
        }
        return J(req, { items: out });
      }
      // μαθητής: ακρόαση φωνητικού σχολίου του δασκάλου
      if (p.startsWith('/mine/voice/') && req.method === 'GET') {
        const id = clean(p.split('/')[3], 40), tok = url.searchParams.get('t') || '';
        const m = await env.REC.get('meta:' + id, 'json');
        if (!m || m.token !== tok || !m.review || !m.review.voice) return J(req, { error: 'Δεν βρέθηκε.' }, 404);
        const { value, metadata } = await env.REC.getWithMetadata('revvoice:' + id, 'arrayBuffer');
        if (!value) return J(req, { error: 'Δεν βρέθηκε.' }, 404);
        return new Response(value, { headers: { 'Content-Type': (metadata && metadata.ct) || 'audio/webm', ...cors(req) } });
      }

      // ---------- αναφορές (ηχογραφήσεις του δασκάλου για κάθε μάθημα): δημόσια ακρόαση ----------
      if (p.startsWith('/ref/') && req.method === 'GET') {
        const lesson = p.split('/')[2];
        if (!LESSON_RE.test(lesson)) return J(req, { error: 'Άκυρο μάθημα.' }, 400);
        const { value, metadata } = await env.REC.getWithMetadata('ref:' + lesson, 'arrayBuffer');
        if (!value) return J(req, { error: 'Δεν υπάρχει ηχογράφηση δασκάλου.' }, 404);
        return new Response(value, { headers: { 'Content-Type': (metadata && metadata.ct) || 'audio/webm', 'Cache-Control': 'no-cache', ...cors(req) } });
      }
      if (p === '/refs' && req.method === 'GET') {
        const l = await env.REC.list({ prefix: 'ref:' });
        return J(req, { refs: l.keys.map(k => ({ lesson: k.name.slice(4), ts: k.metadata && k.metadata.ts })) });
      }

      // ---------- δάσκαλος ----------
      const t = await teacher(req, env);
      if (t === 'unset') return J(req, { error: 'Δεν έχει οριστεί ακόμη το κλειδί του δασκάλου (TEACHER_KEY).' }, 503);
      if (!t) return J(req, { error: 'Λάθος κλειδί.' }, 401);

      if (p === '/t/list' && req.method === 'GET') {
        const keys = []; let cursor;
        do { const l = await env.REC.list({ prefix: 'meta:', cursor }); keys.push(...l.keys); cursor = l.list_complete ? null : l.cursor; } while (cursor && keys.length < 2000);
        return J(req, { items: keys.map(k => ({ id: k.name.slice(5), ...(k.metadata || {}) })).sort((a, b) => (b.ts || '').localeCompare(a.ts || '')) });
      }
      if (p.startsWith('/t/meta/') && req.method === 'GET') {
        const m = await env.REC.get('meta:' + clean(p.split('/')[3], 40), 'json');
        if (!m) return J(req, { error: 'Δεν βρέθηκε.' }, 404);
        delete m.token; return J(req, m);
      }
      if (p.startsWith('/t/audio/') && req.method === 'GET') {
        const id = clean(p.split('/')[3], 40);
        const { value, metadata } = await env.REC.getWithMetadata('audio:' + id, 'arrayBuffer');
        if (!value) return J(req, { error: 'Δεν βρέθηκε.' }, 404);
        return new Response(value, { headers: { 'Content-Type': (metadata && metadata.ct) || 'audio/webm', ...cors(req) } });
      }
      if (p.startsWith('/t/voice/') && req.method === 'GET') {
        const id = clean(p.split('/')[3], 40);
        const { value, metadata } = await env.REC.getWithMetadata('revvoice:' + id, 'arrayBuffer');
        if (!value) return J(req, { error: 'Δεν βρέθηκε.' }, 404);
        return new Response(value, { headers: { 'Content-Type': (metadata && metadata.ct) || 'audio/webm', ...cors(req) } });
      }
      if (p.startsWith('/t/review/') && req.method === 'POST') {
        const id = clean(p.split('/')[3], 40);
        const m = await env.REC.get('meta:' + id, 'json');
        if (!m) return J(req, { error: 'Δεν βρέθηκε.' }, 404);
        const fd = await req.formData();
        const r = JSON.parse(fd.get('review') || '{}');
        const scores = {};
        for (const k of ['fthongoi', 'rythmos', 'yfos', 'keimeno']) { const v = +((r.scores || {})[k]); if (v >= 1 && v <= 5) scores[k] = Math.round(v); }
        const voice = fd.get('voice');
        let hasVoice = !!(m.review && m.review.voice);
        if (voice && typeof voice !== 'string' && voice.size > 0 && voice.size <= MAX_AUDIO) {
          await env.REC.put('revvoice:' + id, await voice.arrayBuffer(), { metadata: { ct: voice.type || 'audio/webm' } }); hasVoice = true;
        }
        const st = ['new', 'reviewed', 'archived'].includes(r.status) ? r.status : 'reviewed';
        m.review = { scores, comment: clean(r.comment, 2000), voice: hasVoice, ts: new Date().toISOString() };
        m.status = st;
        await env.REC.put('meta:' + id, JSON.stringify(m), { metadata: { ts: m.ts, name: m.name, lesson: m.lesson, st } });
        return J(req, { ok: true });
      }
      if (p.startsWith('/t/status/') && req.method === 'POST') {
        const id = clean(p.split('/')[3], 40);
        const m = await env.REC.get('meta:' + id, 'json');
        if (!m) return J(req, { error: 'Δεν βρέθηκε.' }, 404);
        const { status } = await req.json();
        if (!['new', 'reviewed', 'archived'].includes(status)) return J(req, { error: 'Άκυρη κατάσταση.' }, 400);
        m.status = status;
        await env.REC.put('meta:' + id, JSON.stringify(m), { metadata: { ts: m.ts, name: m.name, lesson: m.lesson, st: status } });
        return J(req, { ok: true });
      }
      if (p.startsWith('/t/ref/') && req.method === 'POST') {
        const lesson = p.split('/')[3];
        if (!LESSON_RE.test(lesson)) return J(req, { error: 'Άκυρο μάθημα.' }, 400);
        const fd = await req.formData(); const a = fd.get('audio');
        if (!a || typeof a === 'string' || a.size > MAX_AUDIO) return J(req, { error: 'Λείπει ή είναι μεγάλη η ηχογράφηση.' }, 400);
        await env.REC.put('ref:' + lesson, await a.arrayBuffer(), { metadata: { ct: a.type || 'audio/webm', ts: new Date().toISOString() } });
        return J(req, { ok: true });
      }
      return J(req, { error: 'Άγνωστη διαδρομή.' }, 404);
    } catch (e) {
      return J(req, { error: 'Σφάλμα διακομιστή.', detail: String(e && e.message || e).slice(0, 200) }, 500);
    }
  }
};
