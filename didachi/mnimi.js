/* Διδαχή · Αφιέρωση στη μνήμη του Ιωάννη Τσούνη (1972–2026) · 31/12/2026
   Ανοίγει μία φορά σε κάθε επίσκεψη (συνεδρία) στην αρχή της σελίδας· ξανανοίγει με window.DidachiMnimi.open().
   Όταν κλείσει, στέλνει το γεγονός «didachi-mnimi-closed» (για να ακολουθήσει η εισαγωγή της Ευτέρπης). */
(function () {
  var BASE = new URL('.', document.currentScript.src).href;
  var KEY = 'didachi.mnimi.seen';
  var css = '#dmn{position:fixed;inset:0;z-index:2147483600;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(14,10,6,.78);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);opacity:0;transition:opacity .6s}' +
    '#dmn.on{display:flex}#dmn.vis{opacity:1}' +
    '#dmn .b{position:relative;width:min(440px,100%);max-height:calc(100vh - 32px);overflow:auto;background:linear-gradient(180deg,#fbf3df,#f1e2bf);border:2px solid #a8843a;border-radius:20px;box-shadow:0 0 0 6px rgba(168,132,58,.22),0 30px 70px rgba(0,0,0,.6);padding:26px 26px 22px;text-align:center;color:#3b2413;font-family:Caudex,Georgia,"GFS Didot",serif}' +
    '#dmn .k{font-size:13px;letter-spacing:.22em;text-transform:uppercase;color:#8a6a2a;margin:0 0 12px}' +
    '#dmn img{display:block;width:min(260px,70%);aspect-ratio:1;object-fit:cover;margin:0 auto 14px;border-radius:14px;border:3px solid #a8843a;box-shadow:0 10px 26px rgba(0,0,0,.35);filter:grayscale(1)}' +
    '#dmn h2{margin:0;font-weight:400;font-size:30px;line-height:1.15;color:#3b2413}' +
    '#dmn .y{margin:4px 0 14px;font-size:18px;letter-spacing:.12em;color:#6f5034}' +
    '#dmn p{margin:0 0 10px;font-size:17px;line-height:1.6}' +
    '#dmn .ai{font-style:italic;color:#7a1f1f;margin-top:6px}' +
    '#dmn .rl{height:6px;width:110px;margin:12px auto;background:linear-gradient(#b3261e 0 2px,transparent 2px 4px,#c98a1e 4px 6px)}' +
    '#dmn button{margin-top:10px;font:700 15px Comfortaa,system-ui,sans-serif;min-height:44px;padding:8px 26px;border-radius:999px;border:2px solid #3b2413;background:transparent;color:#3b2413;cursor:pointer}' +
    '#dmn button:focus-visible{outline:3px solid #7a1f1f;outline-offset:2px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  try { if (new URLSearchParams(location.search).get('lang') === 'en') EN = true; } catch (e) {}
  var T = EN ? { aria: 'In memory of Ioannis Tsounis', k: 'In memoriam', alt: 'Ioannis Tsounis', n: 'Ioannis Tsounis',
      p: 'The <b>DIDACHE</b> programme is dedicated to the memory of our dear colleague Ioannis Tsounis.', go: 'Enter' }
    : { aria: 'Στη μνήμη του Ιωάννη Τσούνη', k: 'Στη μνήμη', alt: 'Ο Ιωάννης Τσούνης', n: 'Ιωάννης Τσούνης',
      p: 'Το πρόγραμμα <b>ΔΙΔΑΧΗ</b> αφιερώνεται στη μνήμη του αγαπητού μας συναδέλφου Ιωάννη Τσούνη.', go: 'Είσοδος' };
  var d = document.createElement('div'); d.id = 'dmn'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', T.aria);
  d.innerHTML = '<div class="b"><p class="k">' + T.k + '</p>' +
    '<img src="' + BASE + 'scholi/assets/tsounis.webp" alt="' + T.alt + '">' +
    '<h2>' + T.n + '</h2><div class="y">1972 – 2026</div><div class="rl"></div>' +
    '<p>' + T.p + '</p>' +
    '<p class="ai"' + (EN ? ' lang="el" title="Memory eternal"' : '') + '>Αἰωνία αὐτοῦ ἡ μνήμη.</p>' +
    '<button type="button">' + T.go + '</button></div>';
  function close() {
    d.classList.remove('vis'); try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    setTimeout(function () { d.classList.remove('on'); document.documentElement.style.overflow = ''; document.dispatchEvent(new CustomEvent('didachi-mnimi-closed')); }, 500);
  }
  function open() {
    if (!d.parentNode) document.body.appendChild(d);
    d.classList.add('on'); document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { d.classList.add('vis'); });
    setTimeout(function () { var b = d.querySelector('button'); b && b.focus(); }, 80);
  }
  d.addEventListener('click', function (e) { if (e.target === d || e.target.tagName === 'BUTTON') close(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); close(); } });
  var seen = false; try { seen = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
  window.DidachiMnimi = { open: open, pending: !seen };
  function start() { if (!seen) open(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
