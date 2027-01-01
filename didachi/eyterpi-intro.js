/* Ευτέρπη · εισαγωγή (ψηφιακή βοηθός της Διδαχής) · 31/12/2026
   Ανοίγει αυτόματα την πρώτη φορά στη σελίδα της βοηθού (μετά την αφιέρωση, αν εμφανιστεί)· ξανανοίγει από το κουμπί «ⓘ». */
(function () {
  var BASE = new URL('.', document.currentScript.src).href;
  var KEY = 'didachi.eyterpi.intro.v1';
  var EN = false; try { EN = new URLSearchParams(location.search).get('lang') === 'en'; } catch (e) {}
  if (EN) return; // προς το παρόν μόνο ελληνικά
  var css = '#eyi{position:fixed;inset:0;z-index:2147483500;display:none;align-items:center;justify-content:center;padding:14px;background:rgba(20,14,8,.62);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px)}#eyi.on{display:flex}' +
    '#eyi .ib{position:relative;max-width:660px;width:100%;max-height:calc(100vh - 28px);overflow:auto;background:linear-gradient(180deg,#fbf3df,#f1e2bf);border:2px solid #a8843a;border-radius:22px;box-shadow:0 0 0 6px rgba(168,132,58,.22),0 30px 60px rgba(0,0,0,.5);padding:26px 30px 20px;color:#3b2413;font-family:Caudex,Georgia,"GFS Didot",serif}' +
    '#eyi h2{margin:6px 0 10px;font-weight:400;color:#b3261e;font-size:30px;text-align:center;line-height:1.15}' +
    '#eyi h4{margin:0;text-align:center;letter-spacing:.16em;color:#8a6a2a;font-weight:400;font-size:13px;text-transform:uppercase}' +
    '#eyi p,#eyi li{font-size:16.5px;line-height:1.6}#eyi ul{padding-left:20px;margin:8px 0}#eyi li{margin:6px 0}#eyi b{color:#5e140e}' +
    '#eyi .ic{display:block;margin:10px auto 6px;width:132px;height:132px;border-radius:50%}' +
    '#eyi .sl{display:none;animation:eyf .45s ease}#eyi .sl.on{display:block}@keyframes eyf{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}' +
    '#eyi .th{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0}#eyi .th div{border:1px solid rgba(140,80,30,.35);border-radius:14px;padding:10px 12px;background:#fff8e6}#eyi .th b{display:block;font-size:15px;margin-bottom:4px;color:#2f5b34}#eyi .th span{font-size:14.5px;line-height:1.45;display:block}' +
    '@media(max-width:560px){#eyi .th{grid-template-columns:1fr}#eyi .ib{padding:22px 18px 16px}#eyi h2{font-size:25px}}' +
    '#eyi .kd{margin:14px 0 4px;padding:10px 14px;border:1px solid rgba(140,80,30,.35);border-left:6px solid #b3261e;border-radius:12px;background:#fff8e6}#eyi .kd p{margin:0}' +
    '#eyi .ch{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:12px 0 4px}#eyi .ch button{border:1.5px solid #a8843a;border-radius:999px;padding:7px 13px;font:15px Caudex,Georgia,serif;background:#fffaf0;color:#5e140e;cursor:pointer}#eyi .ch button:hover{background:#fff3d6}' +
    '#eyi .nv{display:flex;justify-content:space-between;align-items:center;margin-top:16px;gap:10px}' +
    '#eyi .bt{font:700 14px Comfortaa,system-ui,sans-serif;border:2px solid #3b2413;border-radius:999px;padding:8px 18px;background:transparent;color:#3b2413;cursor:pointer;min-height:42px}' +
    '#eyi .bt.p{background:linear-gradient(180deg,#c83020,#9c1f17);color:#fff4dc;border-color:#9c1f17}#eyi .bt:focus-visible,#eyi .ch button:focus-visible{outline:3px solid #2f5b34;outline-offset:2px}' +
    '#eyi .dt{display:flex;gap:7px}#eyi .dt i{width:9px;height:9px;border-radius:50%;background:#dcc89a;display:block}#eyi .dt i.on{background:#b3261e}' +
    '#eyi .sk{position:absolute;top:12px;right:16px;border:0;background:none;color:#6f5034;font:14px Caudex,Georgia,serif;cursor:pointer;text-decoration:underline}' +
    '#eyi .en{display:block;margin:16px auto 0;font-size:16px;padding:10px 28px}#eyi .sm{font-size:14px;opacity:.85;text-align:center}' +
    '#eyi .vo{position:absolute;top:10px;left:14px;border:1.5px solid #a8843a;border-radius:999px;background:#fffaf0;color:#5e140e;font:15px Caudex,Georgia,serif;padding:5px 13px;cursor:pointer;min-height:34px}#eyi .vo[aria-pressed=true]{background:linear-gradient(180deg,#c83020,#9c1f17);color:#fff4dc;border-color:#9c1f17}#eyi .vo:focus-visible{outline:3px solid #2f5b34;outline-offset:2px}#eyi .sl.rd .rn{background:rgba(179,38,30,.08);border-radius:6px}' +
    '#eyib{position:fixed;right:16px;top:16px;z-index:2147483400;width:38px;height:38px;border-radius:50%;border:1px solid #e6dccb;background:#fbf7ef;color:#7a1f1f;font:700 19px Georgia,serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.08)}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var Q = ['Πότε είναι η επόμενη διάλεξη;', 'Τι είναι ο επόγδοος τόνος;', 'Πόσοι είναι οι ήχοι;', 'Πώς παίζεται το Κυρίλλειον;'];
  var d = document.createElement('div'); d.id = 'eyi';
  d.innerHTML = '<div class="ib" role="dialog" aria-modal="true" aria-label="Εισαγωγή στην Ευτέρπη"><button class="vo" type="button" aria-pressed="false" title="Ακούστε την εισαγωγή με τη φωνή της Ευτέρπης">🔊 Ακούστε</button><button class="sk" type="button">Παράλειψη</button><div class="ss">' +
    '<div class="sl on"><h4>Ψηφιακή βοηθός · σύστημα ΤΝ</h4><h2>Ευτέρπη</h2><img class="ic" src="' + BASE + 'scholi/assets/euterpe-bot.png" alt="">' +
    '<p>Η <b>Ευτέρπη</b> είναι η ψηφιακή βοηθός της <b>Διδαχής</b>, του Εργαστηρίου Ψαλτικής Τέχνης του πρωτοψάλτη Κωνσταντίνου Πολίτη. Πήρε το όνομα της μούσας της μουσικής και της <b>ΕΥΤΕΡΠΗΣ ΑΜΚΕ</b>, του φορέα του Εργαστηρίου.</p>' +
    '<p>Είναι σύστημα τεχνητής νοημοσύνης και το λέει ανοιχτά. Δεν είναι ο κ. Πολίτης και δεν μιλά εκ μέρους του. Απαντά σε ερωτήσεις για την ψαλτική τέχνη και για τα μαθήματα, μέρα και νύχτα, σε όποιον τη ρωτήσει.</p></div>' +
    '<div class="sl"><h4>Ο στόχος</h4><h2>Να μαθαίνουμε την ψαλτική από τις πηγές της</h2>' +
    '<p>Η Ευτέρπη υπάρχει για να κάνει τη γνώση της ψαλτικής <b>προσιτή, ακριβή και τεκμηριωμένη</b>. Κάθε απάντηση στηρίζεται σε πηγή και όχι σε εικασία.</p>' +
    '<div class="th"><div><b>Επιστήμη</b><span>Τα κείμενα των θεωρητικών, με παραπομπή στη σελίδα ή την παράγραφο.</span></div><div><b>Τεχνολογία</b><span>Εργαλεία που κάνουν τη θεωρία ακουστή και ορατή.</span></div><div><b>Προφορικότητα</b><span>Ο δάσκαλος ψάλλει· ο μαθητής μαθαίνει πρώτα με το αυτί.</span></div></div>' +
    '<div class="kd"><p><b>Ο άνθρωπος κρίνει, η νοημοσύνη υπηρετεί.</b> Η Ευτέρπη δεν αντικαθιστά τον δάσκαλο· τον υπηρετεί και προετοιμάζει τον μαθητή.</p></div></div>' +
    '<div class="sl"><h4>Τα μέσα</h4><h2>Τι γνωρίζει η Ευτέρπη</h2><ul>' +
    '<li><b>Θεωρητικόν μέγα</b> του Χρυσάνθου (Τεργέστη 1832): η θεωρία της Νέας Μεθόδου, παράγραφο προς παράγραφο.</li>' +
    '<li><b>Κρηπίς</b> του Θεοδώρου Φωκαέως (έκδοση 1872): 287 ερωταποκρίσεις της θεωρίας.</li>' +
    '<li><b>Κανόνες ορθογραφίας</b> της βυζαντινής μουσικής, σε σύντομη απόδοση.</li>' +
    '<li><b>Οι ρίζες της θεωρίας:</b> λόγοι, διαστήματα και γένη, από την αρχαία αρμονική ως την Επιτροπή του 1881.</li>' +
    '<li><b>Τη Διδαχή και τα μαθήματα:</b> το Εργαστήρι Ψαλτικής Τέχνης και τον κύκλο «Ψαλτική τέχνη – Μουσική παράδοση» του Λαϊκού Πανεπιστημίου, με ημερομηνίες, αίθουσες και εγγραφές.</li>' +
    '<li><b>Εργαλεία:</b> το <b>ψηφιακό μονόχορδο</b> στην Πύλη σπουδαστών, για να ακούτε τους λόγους των διαστημάτων, τις <b>ηχογραφήσεις</b>, για να συγκρίνετε τη φωνή σας με του δασκάλου, και το παιχνίδι <b>Κυρίλλειον</b>, για να εξασκείστε.</li></ul></div>' +
    '<div class="sl"><h4>Οι διαδικασίες</h4><h2>Πώς δουλεύει</h2><ul>' +
    '<li><b>Ρωτάτε</b> γράφοντας ή μιλώντας (🎤), στα ελληνικά ή στα αγγλικά.</li>' +
    '<li><b>Απαντά</b> σύντομα, με την πηγή της και με σύνδεσμο για το επόμενο βήμα. Μπορείτε να <b>ακούσετε</b> την απάντηση με τη φωνή της.</li>' +
    '<li><b>Όταν δεν ξέρει</b>, το λέει. Αν θέλετε, μεταφέρει το ερώτημά σας στο γραφείο του κ. Πολίτη, <b>μόνο με τη συγκατάθεσή σας</b>.</li>' +
    '<li><b>Δεν</b> εκφράζει πολιτικές θέσεις και <b>δεν</b> δίνει πνευματικές συμβουλές. Για αυτά σας παραπέμπει στους αρμόδιους.</li>' +
    '<li><b>Απόρρητο:</b> χωρίς cookies. Οι συνομιλίες κρατούνται χωρίς στοιχεία ταυτότητας και διαγράφονται μετά από 90 ημέρες.</li></ul></div>' +
    '<div class="sl"><h4>Ας ξεκινήσουμε</h4><h2>Ρωτήστε την Ευτέρπη</h2><p style="text-align:center">Πατήστε ένα παράδειγμα για να ξεκινήσετε:</p>' +
    '<div class="ch">' + Q.map(function (q) { return '<button type="button">' + q + '</button>'; }).join('') + '</div>' +
    '<button class="bt p en" type="button">Είσοδος</button><p class="sm">Την εισαγωγή μπορείτε να την ξαναδείτε από το κουμπί «ⓘ» πάνω δεξιά.</p></div>' +
    '</div><div class="nv"><button class="bt pv" type="button" style="visibility:hidden">‹ Προηγούμενο</button><div class="dt"></div><button class="bt p nx" type="button">Επόμενο ›</button></div></div>';

  /* 1/1/2027: φωνή στην εισαγωγή, όπως στο Κυρίλλειον (Azure AthinaNeural μέσω hera-voice)· αλλιώς η φωνή της συσκευής */
  var TTS = /(^|\.)(politisk\.gr|didachi\.com)$/.test(location.hostname) ? 'https://hera-voice.politisk.workers.dev/k/tts?t=' : null;
  var VK = 'didachi.eyterpi.voice', von = false; try { von = localStorage.getItem(VK) === '1'; } catch (e) {}
  var vgen = 0, vau = null, remoteOk = true, ss = window.speechSynthesis || null, gv = null;
  function pickV() { try { var vs = ss ? ss.getVoices() : []; gv = vs.filter(function (v) { return /^el/i.test(v.lang); })[0] || null; } catch (e) {} }
  if (ss) { pickV(); try { ss.addEventListener('voiceschanged', pickV); } catch (e) {} }
  function slideText(sl) {
    var out = [];
    [].forEach.call(sl.querySelectorAll('h2,p,li,.th div,.ch button'), function (el) {
      var t = el.matches('.th div') ? (el.querySelector('b').textContent + '. ' + el.querySelector('span').textContent) : el.textContent;
      t = t.replace(/\s+/g, ' ').trim(); if (!t) return;
      if (!/[.;:!?·»]$/.test(t)) t += '.'; out.push(t);
    });
    return out.join(' ');
  }
  function clean(t) {
    return t.replace(/ΕΥΤΕΡΠΗΣ ΑΜΚΕ/g, 'Ευτέρπης, της Αστικής Μη Κερδοσκοπικής Εταιρείας').replace(/ΕΥΤΕΡΠΗ/g, 'Ευτέρπη')
      .replace(/σύστημα ΤΝ/g, 'σύστημα τεχνητής νοημοσύνης').replace(/(^|\s)ο κ\.\s/g, '$1ο κύριος ').replace(/(^|\s)του κ\.\s/g, '$1του κυρίου ').replace(/κ\.\s(?=[Α-Ω])/g, 'κύριο ')
      .replace(/το κουμπί «ⓘ»/g, 'το κουμπί των πληροφοριών').replace(/\s*\((?:[^)]*[\u{1F300}-\u{1FAFF}][^)]*)\)/gu, '').replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\u24D8]/gu, '')
      .replace(/\s*\(([^)]*)\)/g, ', $1,').replace(/,\s*([.:;])/g, '$1').replace(/\s*·\s*/g, ', ').replace(/\s{2,}/g, ' ').trim();
  }
  function pieces(c) {
    var raw = (c.match(/[^.;!?:]+[.;!?:]+["»)]*\s*|[^.;!?:]+$/g) || [c]).map(function (x) { return x.trim(); }).filter(Boolean), out = [];
    raw.forEach(function (x) { while (x.length > 480) { var k = x.lastIndexOf(', ', 480); if (k < 100) k = 480; out.push(x.slice(0, k + 1).trim()); x = x.slice(k + 1).trim(); } if (x) out.push(x); });
    var mg = []; out.forEach(function (x) { var l = mg.length - 1; if (l >= 0 && (mg[l] + ' ' + x).length <= 260 && mg[l].length < 150) mg[l] += ' ' + x; else mg.push(x); });
    return mg;
  }
  function vstop() { vgen++; try { vau && vau.pause(); } catch (e) {} vau = null; try { ss && ss.cancel(); } catch (e) {} if (S) S.forEach(function (s) { s.classList.remove('rd'); }); }
  function vplay(list, g) {
    var pre = {};
    function mk(k) { if (k < list.length && !(k in pre)) { if (TTS && remoteOk) { var a = new Audio(); a.preload = 'auto'; a.src = TTS + encodeURIComponent(list[k].slice(0, 590)) + '&v=2'; pre[k] = a; } else pre[k] = null; } return pre[k]; }
    function loc(k) {
      if (!ss) return step(k + 1);
      var u = new SpeechSynthesisUtterance(list[k]); u.lang = 'el-GR'; if (gv) u.voice = gv; u.rate = .97;
      u.onend = function () { step(k + 1); }; u.onerror = function () { step(k + 1); }; ss.speak(u);
    }
    function step(k) {
      if (g !== vgen) return; if (k >= list.length) { if (S) S.forEach(function (s) { s.classList.remove('rd'); }); return; }
      var a = mk(k); mk(k + 1);
      if (!a) return loc(k);
      vau = a; var gone = false, nx = function () { if (gone) return; gone = true; step(k + 1); };
      a.onended = nx; a.onerror = function () { if (g !== vgen || gone) return; gone = true; remoteOk = false; loc(k); };
      a.play().catch(function (err) { if (err && err.name === 'NotAllowedError') { gone = true; return; } if (!gone) { gone = true; remoteOk = false; loc(k); } });
    }
    step(0);
  }
  function vslide() { vstop(); if (!von || !S || !S[i]) return; var g = vgen; S[i].classList.add('rd'); vplay(pieces(clean(slideText(S[i]))), g); }
  function vpaint() { var b = $('.vo'); if (!b) return; b.setAttribute('aria-pressed', von ? 'true' : 'false'); b.textContent = von ? '⏹ Σιωπή' : '🔊 Ακούστε'; }
  var S, i = 0;
  function $(s) { return d.querySelector(s); }
  function show(k) {
    i = Math.max(0, Math.min(S.length - 1, k));
    S.forEach(function (s, n) { s.classList.toggle('on', n === i); });
    $('.dt').innerHTML = S.map(function (_, n) { return '<i class="' + (n === i ? 'on' : '') + '"></i>'; }).join('');
    $('.pv').style.visibility = i ? 'visible' : 'hidden'; $('.nx').style.visibility = i < S.length - 1 ? 'visible' : 'hidden';
    $('.ib').scrollTop = 0;
    vpaint(); if (von) vslide();
  }
  function close() { vstop(); d.classList.remove('on'); try { localStorage.setItem(KEY, '1'); } catch (e) {} }
  function open() { if (!d.parentNode) document.body.appendChild(d); show(0); d.classList.add('on'); setTimeout(function () { $('.nx').focus(); }, 60); }
  function ask(q) {
    close();
    var c = document.querySelector('didachi-chat');
    try { if (c && c.toggle) { c.toggle(true); var t = c.$ ? c.$('textarea') : null; if (t) { t.value = q; t.dispatchEvent(new Event('input')); } if (c.send) setTimeout(function () { c.send(); }, 150); return; } } catch (e) {}
    location.search = '?q=' + encodeURIComponent(q);
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('vo')) { von = !von; try { localStorage.setItem(VK, von ? '1' : '0'); } catch (e) {} vpaint(); if (von) vslide(); else vstop(); return; }
    if (b.classList.contains('nx')) show(i + 1); else if (b.classList.contains('pv')) show(i - 1);
    else if (b.classList.contains('sk') || b.classList.contains('en')) close();
    else if (b.parentNode.classList.contains('ch')) ask(b.textContent);
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'Escape') close(); });
  function init() {
    S = [].slice.call(d.querySelectorAll('.sl'));
    var ib = document.createElement('button'); ib.id = 'eyib'; ib.type = 'button'; ib.textContent = 'ⓘ'; ib.title = 'Τι είναι η Ευτέρπη'; ib.setAttribute('aria-label', 'Εισαγωγή: τι είναι η Ευτέρπη'); ib.onclick = open; document.body.appendChild(ib);
    var seen = false; try { seen = localStorage.getItem(KEY) === '1'; } catch (e) {}
    var hasQ = false; try { hasQ = !!new URLSearchParams(location.search).get('q'); } catch (e) {}
    if (seen || hasQ) return;
    if (window.DidachiMnimi && window.DidachiMnimi.pending) document.addEventListener('didachi-mnimi-closed', function () { setTimeout(open, 250); }, { once: true });
    else setTimeout(open, 400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
