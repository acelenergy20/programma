/* Διδαχή · μέγεθος γραμμάτων (Γραμματεία, 1/1/2027)
   Κουμπί «Αα»: Α− / 100% / Α+. Μεγαλώνει μόνο τα γράμματα (όχι τη διάταξη),
   και μέσα στη συνομιλία της Ευτέρπης. Η επιλογή κρατιέται μόνο σε αυτή
   τη συσκευή (localStorage), χωρίς cookies και χωρίς αποστολή στοιχείων.
   Θέση: data-pos="tr" (πάνω δεξιά) στο <script>, αλλιώς κάτω αριστερά. */
(function () {
  'use strict';
  if (window.__didachiGrammata) return;
  window.__didachiGrammata = 1;

  var KEY = 'didachi.grammata', LV = [1, 1.15, 1.3, 1.5], f = 1;
  var me = document.currentScript, POS = (me && me.getAttribute('data-pos')) || 'bl';
  try { var s0 = parseFloat(localStorage.getItem(KEY)); if (LV.indexOf(s0) > -1) f = s0; } catch (e) {}

  var ORIG = new WeakMap(), MINE = new WeakMap(), ROOTS = [], HOST = [], mo = null;
  var REL = /\d(r?em|%|ex|ch|r?lh)\b/i;

  function scaleDecl(d) {
    if (!d || !d.getPropertyValue) return;
    var cur = d.getPropertyValue('font-size'), o = ORIG.get(d);
    if (o && cur !== MINE.get(d) && cur !== o.v) o = null;          // η σελίδα το άλλαξε η ίδια
    if (!o) {
      if (!cur || !/\d/.test(cur) || REL.test(cur)) return;           // σχετικές μονάδες μεγαλώνουν μόνες τους
      o = { v: cur, p: d.getPropertyPriority('font-size') }; ORIG.set(d, o);
    }
    var nv = f === 1 ? o.v : 'calc(' + o.v + ' * ' + f + ')';
    if (cur !== nv) { d.setProperty('font-size', nv, o.p); MINE.set(d, d.getPropertyValue('font-size')); }
  }
  function walk(list) {
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (r.style) scaleDecl(r.style);
      if (r.cssRules && r.cssRules.length) walk(r.cssRules);
    }
  }
  function sheets(root) {
    var ss = root.styleSheets || [], i;
    for (i = 0; i < ss.length; i++) {
      var n = ss[i].ownerNode;
      if (n && n.hasAttribute && n.hasAttribute('data-gr')) continue;
      try { walk(ss[i].cssRules); } catch (e) {}
    }
    var ad = root.adoptedStyleSheets || [];
    for (i = 0; i < ad.length; i++) { try { walk(ad[i].cssRules); } catch (e) {} }
  }
  function inline(n) {
    if (!n || n.nodeType !== 1 && n.nodeType !== 11 && n.nodeType !== 9) return;
    if (n.nodeType === 1 && n.id !== 'didachi-gr' && /font/i.test(n.getAttribute('style') || '')) scaleDecl(n.style);
    var els = n.querySelectorAll ? n.querySelectorAll('[style*="font"]') : [];
    for (var i = 0; i < els.length; i++) if (els[i] !== document.documentElement) scaleDecl(els[i].style);
  }
  function hostStyle(sr) {
    var base = 16;
    try { base = parseFloat(getComputedStyle(sr.host).fontSize) || 16; } catch (e) {}
    var st = document.createElement('style');
    st.setAttribute('data-gr', ''); st._base = base;
    sr.appendChild(st); HOST.push(st); setHost(st);
  }
  function setHost(st) {
    var t = f === 1 ? '' : ':host{font-size:' + Math.round(st._base * f * 100) / 100 + 'px !important}';
    /* σελίδα «Ρωτήστε»: χώρος στην κεφαλίδα για τα κουμπιά Αα και ⓘ, ώστε να μην κρύβουν το ↺ */
    if (POS === 'tr') t += '@media (max-width:759px){:host([page]) header{padding-right:104px !important}}' +
      '@media (min-width:760px){:host([page]) header{padding-right:max(14px,calc(104px - (100vw - 720px) / 2)) !important}}';
    st.textContent = t;
  }
  function shadows(n) {
    if (!n || n.nodeType !== 1) return;
    if (n.shadowRoot) addRoot(n.shadowRoot);
    var all = n.getElementsByTagName('*');
    for (var i = 0; i < all.length; i++) if (all[i].shadowRoot) addRoot(all[i].shadowRoot);
  }
  function addRoot(r) {
    if (ROOTS.indexOf(r) > -1) return;
    ROOTS.push(r);
    if (r !== document) hostStyle(r);
    sheets(r); inline(r);
    if (mo) mo.observe(r, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
  }
  function onMut(recs) {
    var need = false;
    for (var i = 0; i < recs.length; i++) {
      var rc = recs[i];
      if (rc.type === 'attributes') { if (rc.target !== document.documentElement && rc.target.id !== 'didachi-gr') scaleDecl(rc.target.style); continue; }
      if (rc.target.nodeName === 'STYLE') need = true;
      for (var j = 0; j < rc.addedNodes.length; j++) {
        var n = rc.addedNodes[j];
        if (n.nodeType !== 1) continue;
        if (n.nodeName === 'STYLE' || n.nodeName === 'LINK' || (n.querySelector && n.querySelector('style,link'))) {
          need = true;
          if (n.nodeName === 'LINK') n.addEventListener('load', all, { once: true });
        }
        inline(n); shadows(n);
      }
    }
    if (need) for (var k = 0; k < ROOTS.length; k++) sheets(ROOTS[k]);
  }
  function start() {
    if (mo) return;
    mo = new MutationObserver(onMut);
    mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
    addRoot(document);
    if (document.body) shadows(document.body);
  }
  function all() {
    document.documentElement.style.fontSize = f === 1 ? '' : (f * 100) + '%';
    for (var i = 0; i < ROOTS.length; i++) { sheets(ROOTS[i]); inline(ROOTS[i]); }
    for (i = 0; i < HOST.length; i++) setHost(HOST[i]);
  }
  function set(v) {
    f = v; start(); all();
    try { if (f === 1) localStorage.removeItem(KEY); else localStorage.setItem(KEY, String(f)); } catch (e) {}
    paint();
  }

  /* ---- κουμπί ---- */
  var box, btn, pct, bm, bp, T;
  var CSS = '#didachi-gr{position:fixed;z-index:2147483600;font:600 15px/1 Georgia,"Times New Roman",serif;color:#7a1f1f}' +
    '#didachi-gr.bl{left:max(14px,env(safe-area-inset-left));bottom:max(14px,env(safe-area-inset-bottom))}' +
    '#didachi-gr.tr{top:16px;right:62px}' +
    '#didachi-gr button{box-sizing:border-box;margin:0;border:0;background:none;cursor:pointer;color:inherit;font:inherit;-webkit-tap-highlight-color:transparent}' +
    '#didachi-gr .gt{width:38px;height:38px;border-radius:50%;border:1px solid #e6dccb;background:#fbf7ef;box-shadow:0 2px 8px rgba(0,0,0,.12);display:flex;align-items:center;justify-content:center;gap:0;padding:0}' +
    '#didachi-gr .gt b{font-size:12px;font-weight:700}#didachi-gr .gt b+b{font-size:18px}' +
    '#didachi-gr.on .gt{background:#ecd083;color:#5e1616;border-color:#c9a14a}' +
    '#didachi-gr .gb{position:absolute;display:flex;align-items:center;gap:2px;padding:4px;background:#fbf7ef;border:1px solid #d9c9a8;border-radius:999px;box-shadow:0 6px 18px rgba(43,29,20,.2);white-space:nowrap}' +
    '#didachi-gr.bl .gb{left:0;bottom:46px}#didachi-gr.tr .gb{right:0;top:46px}' +
    '#didachi-gr .gb[hidden]{display:none}' +
    '#didachi-gr .gb button{min-width:40px;height:36px;padding:0 10px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center}' +
    '#didachi-gr .gb button:hover{background:#f1e6d2}#didachi-gr button:focus-visible{outline:2px solid #c9a14a;outline-offset:1px}' +
    '#didachi-gr .gb button[disabled]{opacity:.35;cursor:default;background:none}' +
    '#didachi-gr .gm{font-size:14px}#didachi-gr .gp{font-size:20px}' +
    '#didachi-gr .gr{font:600 13px/1 system-ui,-apple-system,"Segoe UI",sans-serif;color:#4a3b2e;min-width:54px}' +
    '@media print{#didachi-gr{display:none}}';

  function paint() {
    if (!box) return;
    var i = LV.indexOf(f);
    pct.textContent = Math.round(f * 100) + '%';
    bm.disabled = i <= 0; bp.disabled = i >= LV.length - 1;
    box.classList.toggle('on', f !== 1);
    btn.title = T.g + ': ' + Math.round(f * 100) + '%';
  }
  function ui() {
    if (box) return;
    var en = /^en/i.test(document.documentElement.lang || '');
    T = en ? { g: 'Text size', m: 'Smaller text', p: 'Larger text', r: 'Reset text size (100%)', a: 'A' }
           : { g: 'Μέγεθος γραμμάτων', m: 'Μικρότερα γράμματα', p: 'Μεγαλύτερα γράμματα', r: 'Επαναφορά στο κανονικό (100%)', a: 'Α' };
    var st = document.createElement('style'); st.setAttribute('data-gr', ''); st.textContent = CSS;
    document.head.appendChild(st);
    box = document.createElement('div'); box.id = 'didachi-gr'; box.className = POS === 'tr' ? 'tr' : 'bl';
    box.innerHTML = '<button class="gt" type="button" aria-expanded="false" aria-controls="didachi-gr-p"><b>' + T.a + '</b><b>' + (en ? 'a' : 'α') + '</b></button>' +
      '<div class="gb" id="didachi-gr-p" role="group" hidden>' +
      '<button class="gm" type="button">' + T.a + '−</button>' +
      '<button class="gr" type="button"></button>' +
      '<button class="gp" type="button">' + T.a + '+</button></div>';
    btn = box.querySelector('.gt'); pct = box.querySelector('.gr'); bm = box.querySelector('.gm'); bp = box.querySelector('.gp');
    btn.setAttribute('aria-label', T.g);
    box.querySelector('.gb').setAttribute('aria-label', T.g);
    bm.setAttribute('aria-label', T.m); bp.setAttribute('aria-label', T.p); pct.setAttribute('aria-label', T.r); pct.title = T.r;
    var pan = box.querySelector('.gb');
    function show(v) { pan.hidden = !v; btn.setAttribute('aria-expanded', v ? 'true' : 'false'); }
    btn.onclick = function () { show(pan.hidden); };
    bm.onclick = function () { var i = LV.indexOf(f); if (i > 0) set(LV[i - 1]); };
    bp.onclick = function () { var i = LV.indexOf(f); if (i < LV.length - 1) set(LV[i + 1]); };
    pct.onclick = function () { set(1); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pan.hidden) { show(false); btn.focus(); } });
    document.addEventListener('click', function (e) { if (!pan.hidden && !box.contains(e.target)) show(false); }, true);
    document.body.appendChild(box);
    paint();
  }

  if (f !== 1) { start(); all(); }
  function ready() {
    ui();
    if (f !== 1 || POS === 'tr') { start(); all(); if (document.body) shadows(document.body); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
  window.addEventListener('load', function () { if (mo) all(); });
})();
