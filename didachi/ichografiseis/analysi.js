/* Διδαχή · Ηχογραφήσεις · κοινή βιβλιοθήκη ανάλυσης (31/12/2026)
   Τονικό ύψος (YIN), μόρια (72 ανά διαπασών), συνθετικές αναφορές, ευθυγράμμιση DTW, σχέδιο.
   Η μηχανή μετρά· ο δάσκαλος κρίνει. */
(function (G) {
  'use strict';
  const API = 'https://didachi-rec.politisk.workers.dev';
  const SR = 16000, WIN = 1024, HOP = 320, FMIN = 70, FMAX = 900;

  // Διατονική κλίμακα από τον Πα (Επιτροπή 1881: 12-10-8 · από Πα: 10, 8, 12, 12, 10, 8, 12)
  const NOTES = [['Πα', 0], ['Βου', 10], ['Γα', 18], ['Δι', 30], ['Κε', 42], ['Ζω', 52], ['Νη΄', 60], ['Πα΄', 72], ['Βου΄', 82]];
  const LOW = [['Νη', -12], ['Ζω͵', -20], ['Κε͵', -30]]; // κάτω οκτάβα: με το σημάδι ͵
  const M = Object.fromEntries([...NOTES, ...LOW]);

  // Μαθήματα (το «eleftheri» δέχεται μόνο αναφορά δασκάλου)
  const D = 0.9;
  const seq = (names, d = D) => names.map(n => [M[n], d]);
  const LESSONS = [
    { id: 'klimaka-a', title: 'Κλίμακα του α΄ ήχου · Πα έως Πα΄ και πίσω', hint: 'Ψάλτε τους φθόγγους με τα ονόματά τους, σταθερά, ένας χρόνος ο καθένας.',
      notes: seq(['Πα', 'Βου', 'Γα', 'Δι', 'Κε', 'Ζω', 'Νη΄', 'Πα΄', 'Νη΄', 'Ζω', 'Κε', 'Δι', 'Γα', 'Βου', 'Πα']) },
    { id: 'tetrachordo', title: 'Το τετράχορδο Πα–Δι', hint: 'Πα Βου Γα Δι, Δι Γα Βου Πα. Προσέξτε το μικρό διάστημα Βου–Γα.',
      notes: seq(['Πα', 'Βου', 'Γα', 'Δι', 'Δι', 'Γα', 'Βου', 'Πα'], 1.0) },
    { id: 'diastimata', title: 'Διαστήματα από τον Πα', hint: 'Πα–Βου–Πα, Πα–Γα–Πα, Πα–Δι–Πα, Πα–Κε–Πα.',
      notes: seq(['Πα', 'Βου', 'Πα', 'Γα', 'Πα', 'Δι', 'Πα', 'Κε', 'Πα'], 0.85) },
    { id: 'eleftheri', title: 'Ελεύθερη ηχογράφηση (τροπάριο ή μάθημα της εβδομάδας)', hint: 'Ψάλτε ό,τι σας ανέθεσε ο δάσκαλος. Η σύγκριση γίνεται μόνο αν υπάρχει ηχογράφηση του δασκάλου.', notes: null }
  ];

  const moria = (f, base) => 72 * Math.log2(f / base);
  const median = a => { const b = a.filter(Number.isFinite).sort((x, y) => x - y); return b.length ? b[b.length >> 1] : NaN; };

  // ---------- YIN ----------
  function yin(buf, sr, thr = 0.15) {
    const n = buf.length, half = n >> 1, tauMin = Math.floor(sr / FMAX), tauMax = Math.min(half - 1, Math.ceil(sr / FMIN));
    let rms = 0; for (let i = 0; i < n; i++) rms += buf[i] * buf[i]; rms = Math.sqrt(rms / n);
    if (rms < 0.008) return { f: 0, c: 0, rms };
    const d = new Float32Array(tauMax + 1);
    for (let tau = 1; tau <= tauMax; tau++) { let s = 0; for (let i = 0; i < half; i++) { const x = buf[i] - buf[i + tau]; s += x * x; } d[tau] = s; }
    let run = 0; d[0] = 1;
    for (let tau = 1; tau <= tauMax; tau++) { run += d[tau]; d[tau] = run ? d[tau] * tau / run : 1; }
    let tau = -1;
    for (let t = tauMin; t <= tauMax; t++) { if (d[t] < thr) { while (t + 1 <= tauMax && d[t + 1] < d[t]) t++; tau = t; break; } }
    if (tau < 0) return { f: 0, c: 0, rms };
    const a = d[tau - 1] || d[tau], b = d[tau], c = d[tau + 1] || d[tau];
    const den = a + c - 2 * b, sh = den ? (a - c) / (2 * den) : 0;
    return { f: sr / (tau + sh), c: 1 - b, rms };
  }

  async function toMono16k(arrayBuf) {
    const AC = G.AudioContext || G.webkitAudioContext;
    const ctx = new AC();
    const ab = await ctx.decodeAudioData(arrayBuf.slice(0));
    ctx.close && ctx.close();
    const len = Math.ceil(ab.duration * SR);
    const off = new OfflineAudioContext(1, Math.max(1, len), SR);
    const src = off.createBufferSource(); src.buffer = ab; src.connect(off.destination); src.start();
    const out = await off.startRendering();
    return out.getChannelData(0);
  }

  // Καμπύλη: [{t, f}] ανά 20 ms (f=0 όταν δεν ψάλλει)
  function contour(x) {
    const out = [];
    for (let i = 0; i + WIN <= x.length; i += HOP) {
      const r = yin(x.subarray(i, i + WIN), SR);
      out.push({ t: i / SR, f: r.f > 0 && r.c > 0.6 ? r.f : 0 });
    }
    // λείανση: διάμεσος 5 σημείων στα έμφωνα, αφαίρεση μεμονωμένων άλτων οκτάβας
    for (let i = 2; i < out.length - 2; i++) {
      const w = [out[i - 2].f, out[i - 1].f, out[i].f, out[i + 1].f, out[i + 2].f].filter(v => v > 0);
      if (out[i].f > 0 && w.length >= 3) { const m = median(w); if (Math.abs(1200 * Math.log2(out[i].f / m)) > 400) out[i].f = m; }
    }
    return out;
  }
  async function analyseAudio(arrayBuf) { const x = await toMono16k(arrayBuf); return { c: contour(x), dur: x.length / SR }; }

  // Συνθετική αναφορά: καμπύλη σε μόρια από τον Πα + τμήματα φθόγγων
  function synthRef(lesson) {
    const c = [], segs = []; let t = 0;
    for (const [m, d] of lesson.notes) {
      const a = t; for (let s = 0; s < d; s += HOP / SR) { c.push({ t: t + s, m }); }
      segs.push({ a, b: a + d, m, name: (NOTES.concat(LOW).find(n => n[1] === m) || ['?'])[0] }); t += d;
    }
    return { c, segs, dur: t, synthetic: true };
  }
  // Αναφορά από ηχογράφηση: μόρια ως προς τον πρώτο σταθερό φθόγγο (= Πα του μαθήματος)
  function refFromContour(cf) {
    const v = cf.filter(p => p.f > 0); if (!v.length) return null;
    const first = median(v.slice(0, 15).map(p => p.f));
    return { c: cf.map(p => ({ t: p.t, m: p.f > 0 ? moria(p.f, first) : NaN })), base: first, segs: null, dur: cf.length ? cf[cf.length - 1].t : 0, synthetic: false };
  }

  // ---------- Σύγκριση ----------
  function compare(ref, studentCf) {
    const sv = studentCf.filter(p => p.f > 0);
    if (sv.length < 10) return { error: 'Δεν ακούστηκε αρκετή φωνή για ανάλυση.' };
    const rv = ref.c.filter(p => Number.isFinite(p.m));
    // μεταφορά: ο μαθητής μπορεί να ψάλλει σε άλλη βάση· ταιριάζουμε τους διαμέσους
    const sm0 = sv.map(p => 72 * Math.log2(p.f / 100));
    let shift = median(rv.map(p => p.m)) - median(sm0);
    const S = sv.map((p, i) => ({ t: p.t, m: sm0[i] + shift }));
    // υποδειγματοληψία για DTW
    const step = (a, n) => { const k = Math.max(1, Math.ceil(a.length / n)); return a.filter((_, i) => i % k === 0); };
    const A = step(rv, 380), B = step(S, 380), n = A.length, m = B.length;
    const INF = 1e9, cost = new Float32Array((n + 1) * (m + 1)).fill(INF); cost[0] = 0;
    const idx = (i, j) => i * (m + 1) + j, band = Math.max(40, Math.abs(n - m) + Math.round(0.25 * Math.max(n, m)));
    for (let i = 1; i <= n; i++) {
      const jc = Math.round(i * m / n), j0 = Math.max(1, jc - band), j1 = Math.min(m, jc + band);
      for (let j = j0; j <= j1; j++) {
        const dd = Math.min(24, Math.abs(A[i - 1].m - B[j - 1].m));
        cost[idx(i, j)] = dd + Math.min(cost[idx(i - 1, j)] + 0.3, cost[idx(i, j - 1)] + 0.3, cost[idx(i - 1, j - 1)]);
      }
    }
    // διαδρομή
    const path = []; let i = n, j = m;
    while (i > 0 && j > 0) {
      path.push([i - 1, j - 1]);
      const a = cost[idx(i - 1, j - 1)], b = cost[idx(i - 1, j)], c = cost[idx(i, j - 1)];
      if (a <= b && a <= c) { i--; j--; } else if (b <= c) i--; else j--;
    }
    path.reverse();
    // διόρθωση μεταφοράς με τη διαδρομή (διάμεσος διαφοράς), ώστε το λάθος να μετριέται καθαρά
    const corr = median(path.map(([a, b]) => A[a].m - B[b].m));
    if (Number.isFinite(corr)) { shift += corr; B.forEach(p => p.m += corr); S.forEach(p => p.m += corr); }
    const devs = path.map(([a, b]) => B[b].m - A[a].m);
    const abs = devs.map(Math.abs);
    const mae = abs.reduce((s, v) => s + v, 0) / abs.length;
    const within3 = abs.filter(v => v <= 3).length / abs.length;
    // ρυθμός: τοπική κλίση της διαδρομής (χρόνος μαθητή / χρόνος αναφοράς)
    const ratio = (B[m - 1].t - B[0].t) / Math.max(0.1, A[n - 1].t - A[0].t);
    const slopes = [];
    for (let k = 0; k + 12 < path.length; k += 6) {
      const [a0, b0] = path[k], [a1, b1] = path[k + 12];
      const dr = A[a1].t - A[a0].t, ds = B[b1].t - B[b0].t; if (dr > 0.05) slopes.push(ds / dr / ratio);
    }
    const mean = slopes.reduce((s, v) => s + v, 0) / (slopes.length || 1);
    const sd = Math.sqrt(slopes.reduce((s, v) => s + (v - mean) * (v - mean), 0) / (slopes.length || 1));
    // ανά φθόγγο (μόνο στις συνθετικές αναφορές)
    let perNote = null;
    if (ref.segs) {
      perNote = ref.segs.map(sg => {
        const ds = path.filter(([a]) => A[a].t >= sg.a + 0.12 && A[a].t < sg.b - 0.05).map(([a, b]) => B[b].m - A[a].m);
        return { name: sg.name, dev: ds.length ? median(ds) : NaN };
      });
    }
    return { mae, within3, ratio, steadiness: sd, perNote, shift, A, B, path, S };
  }

  function summary(r) {
    if (!r || r.error) return null;
    return { mae: +r.mae.toFixed(1), within3: Math.round(r.within3 * 100), tempo: +r.ratio.toFixed(2), steady: +r.steadiness.toFixed(2),
      perNote: r.perNote ? r.perNote.map(p => [p.name, Number.isFinite(p.dev) ? +p.dev.toFixed(1) : null]) : null };
  }

  // ---------- Σχέδιο ----------
  function draw(cv, opts) {
    const { ref, cmp, live, title } = opts;
    const dpr = G.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr);
    g.clearRect(0, 0, W, H);
    const lo = -16, hi = 80, pad = 46;
    const y = m => H - 16 - (m - lo) / (hi - lo) * (H - 32);
    // πλέγμα φθόγγων
    g.font = '12px Caudex, Georgia, serif'; g.textBaseline = 'middle';
    for (const [nm, m] of [...LOW.slice(0, 1), ...NOTES]) {
      if (m < lo || m > hi) continue;
      g.strokeStyle = nm.startsWith('Πα') ? 'rgba(179,38,30,.35)' : 'rgba(110,80,52,.18)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(pad, y(m)); g.lineTo(W - 6, y(m)); g.stroke();
      g.fillStyle = '#6f5034'; g.fillText(nm, 6, y(m));
    }
    let T = 1;
    if (cmp && cmp.A) T = Math.max(cmp.A[cmp.A.length - 1].t, 1);
    else if (ref) T = Math.max(ref.dur || 1, 1);
    if (live) T = Math.max(T, live.T || 1);
    const x = t => pad + t / T * (W - pad - 8);
    // αναφορά
    const rc = cmp && cmp.A ? cmp.A : (ref ? ref.c.filter(p => Number.isFinite(p.m)) : null);
    if (rc) {
      g.strokeStyle = 'rgba(59,36,19,.45)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); let pen = false, pt = -1;
      for (const p of rc) { if (pen && p.t - pt > 0.12) pen = false; pen ? g.lineTo(x(p.t), y(p.m)) : g.moveTo(x(p.t), y(p.m)); pen = true; pt = p.t; }
      g.stroke();
    }
    // μαθητής ευθυγραμμισμένος στον χρόνο της αναφοράς
    if (cmp && cmp.path) {
      for (const [a, b] of cmp.path) {
        const d = Math.abs(cmp.B[b].m - cmp.A[a].m);
        g.fillStyle = d <= 3 ? '#2f5b34' : d <= 6 ? '#c98a1e' : '#b3261e';
        g.beginPath(); g.arc(x(cmp.A[a].t), y(cmp.B[b].m), 2.2, 0, 7); g.fill();
      }
    }
    // ζωντανή καμπύλη
    if (live && live.pts.length) {
      g.strokeStyle = '#b3261e'; g.lineWidth = 2.4; g.beginPath(); let pen = false, pt = -1;
      for (const p of live.pts) { if (!Number.isFinite(p.m)) { pen = false; continue; } if (pen && p.t - pt > 0.12) pen = false; pen ? g.lineTo(x(p.t), y(p.m)) : g.moveTo(x(p.t), y(p.m)); pen = true; pt = p.t; }
      g.stroke();
    }
    if (title) { g.fillStyle = '#3b2413'; g.font = '13px Caudex, Georgia, serif'; g.textAlign = 'right'; g.fillText(title, W - 10, 12); g.textAlign = 'left'; }
  }

  // ---------- Αναπαραγωγή συνθετικής αναφοράς ----------
  function playRef(lesson, basePa, ctx) {
    const c = ctx || new (G.AudioContext || G.webkitAudioContext)(); let t = c.currentTime + 0.15;
    const out = c.createGain(); out.gain.value = 0.9; out.connect(c.destination);
    for (const [m, d] of lesson.notes) {
      const f = basePa * Math.pow(2, m / 72);
      const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
      o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f * 2;
      const g2 = c.createGain(); g2.gain.value = 0.18; o2.connect(g2); g2.connect(lp);
      lp.type = 'lowpass'; lp.frequency.value = Math.min(3000, f * 6); o.connect(lp); lp.connect(g); g.connect(out);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.32, t + 0.05); g.gain.setValueAtTime(0.32, t + d - 0.08); g.gain.linearRampToValueAtTime(0, t + d - 0.01);
      o.start(t); o2.start(t); o.stop(t + d); o2.stop(t + d); t += d;
    }
    return { ctx: c, end: t };
  }

  G.Rec = { API, SR, NOTES, LOW, LESSONS, moria, median, yin, analyseAudio, contour, synthRef, refFromContour, compare, summary, draw, playRef };
})(window);
