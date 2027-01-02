/* עוזר צף "עזרה במציאת כלי": כפתור קטן, בועה אחת בביקור, ושיחה קצרה מול /ask. הטקסט נשלח רק בלחיצה על "מצאו לי". */
(function () {
  var NEW = [["/kelim/shir/metronom/","מטרונום"],["/kelim/shir/kivun-gitara/","כיוון גיטרה"],["/kelim/kesharim/sidur/","סידור אנשי קשר"],["/kelim/apps/yeladim-app/","אפליקציה לניהול דמי כיס וחיסכון לילדים"],["/kelim/apps/yaniv-app/","משחק יניב להורדה"],["/kelim/apps/tefillin-app/","אפליקציית תזכורת תפילין"],["/kelim/apps/tahara-app/","אפליקציה טהרת המשפחה"],["/kelim/apps/sipur-app/","אפליקציית סיפורים לילדים שהורים קוראים ב"],["/kelim/apps/shaot-app/","אפליקציה לחישוב שעות עבודה ומשמרות"],["/kelim/apps/shabat-app/","אפליקציה כניסת שבת"],["/kelim/apps/parasha-app/","אפליקציה פרשת השבוע"],["/kelim/apps/miluim-app/","אפליקציה למילואימניקים"]], SF = ["/kelim/apps/azkara-app/","/kelim/apps/en/azkara-app/","/kelim/apps/es/azkara-app/","/kelim/apps/fr/azkara-app/","/kelim/apps/pt/azkara-app/","/kelim/apps/ru/azkara-app/","/kelim/hadpasa/dapei-tzvia/tu-bishvat/shivat-haminim/","/kelim/hadpasa/dapei-tzvia/tu-bishvat/shivat-haminim/en/","/kelim/hadpasa/dapei-tzvia/tu-bishvat/shivat-haminim/es/","/kelim/hadpasa/dapei-tzvia/tu-bishvat/shivat-haminim/fr/","/kelim/hadpasa/dapei-tzvia/tu-bishvat/shivat-haminim/pt/","/kelim/hadpasa/dapei-tzvia/tu-bishvat/shivat-haminim/ru/","/kelim/kesharim/nichum-avelim/","/kelim/kesharim/nichum-avelim/en/","/kelim/kesharim/nichum-avelim/es/","/kelim/kesharim/nichum-avelim/fr/","/kelim/kesharim/nichum-avelim/pt/","/kelim/kesharim/nichum-avelim/ru/","/kodesh/azkara-halacha/","/kodesh/azkara-halacha/en/","/kodesh/azkara-halacha/es/","/kodesh/azkara-halacha/fr/","/kodesh/azkara-halacha/pt/","/kodesh/azkara-halacha/ru/","/kodesh/azkara-o-hazkara/","/kodesh/azkara-o-hazkara/ru/","/kodesh/azkara/","/kodesh/azkara/en/","/kodesh/azkara/es/","/kodesh/azkara/fr/","/kodesh/azkara/pt/","/kodesh/azkara/ru/","/kodesh/levaya-kevura/","/kodesh/levaya-kevura/en/","/kodesh/levaya-kevura/es/","/kodesh/levaya-kevura/fr/","/kodesh/levaya-kevura/pt/","/kodesh/levaya-kevura/ru/","/kodesh/minhagei-avelut/","/kodesh/minhagei-avelut/en/","/kodesh/minhagei-avelut/es/","/kodesh/minhagei-avelut/fr/","/kodesh/minhagei-avelut/pt/","/kodesh/minhagei-avelut/ru/","/kodesh/shiva/","/kodesh/shiva/en/","/kodesh/shiva/es/","/kodesh/shiva/fr/","/kodesh/shiva/pt/","/kodesh/shiva/ru/","/kodesh/tahara/shiva-nekiyim/","/kodesh/tahara/shiva-nekiyim/en/","/kodesh/tahara/shiva-nekiyim/es/","/kodesh/tahara/shiva-nekiyim/fr/","/kodesh/tahara/shiva-nekiyim/pt/","/kodesh/tahara/shiva-nekiyim/ru/","/kodesh/tzom/shiva-asar-betamuz/","/kodesh/tzom/shiva-asar-betamuz/en/","/kodesh/tzom/shiva-asar-betamuz/es/","/kodesh/tzom/shiva-asar-betamuz/fr/","/kodesh/tzom/shiva-asar-betamuz/pt/","/kodesh/tzom/shiva-asar-betamuz/ru/","/limudim/galut-bavel/","/limudim/galut-bavel/en/","/limudim/galut-bavel/es/","/limudim/galut-bavel/fr/","/limudim/galut-bavel/pt/","/limudim/galut-bavel/ru/","/nefesh/","/nefesh/dopamine/","/nefesh/dopamine/en/","/nefesh/dopamine/es/","/nefesh/dopamine/fr/","/nefesh/dopamine/pt/","/nefesh/dopamine/ru/","/nefesh/en/","/nefesh/es/","/nefesh/fomo/","/nefesh/fomo/en/","/nefesh/fomo/es/","/nefesh/fomo/fr/","/nefesh/fomo/pt/","/nefesh/fomo/ru/","/nefesh/fr/","/nefesh/gaslighting/","/nefesh/gaslighting/en/","/nefesh/gaslighting/es/","/nefesh/gaslighting/fr/","/nefesh/gaslighting/pt/","/nefesh/gaslighting/ru/","/nefesh/hayom/","/nefesh/hayom/en/","/nefesh/hayom/es/","/nefesh/hayom/fr/","/nefesh/hayom/pt/","/nefesh/hayom/ru/","/nefesh/hetkef-charada/","/nefesh/hetkef-charada/en/","/nefesh/hetkef-charada/es/","/nefesh/hetkef-charada/fr/","/nefesh/hetkef-charada/pt/","/nefesh/hetkef-charada/ru/","/nefesh/koach/","/nefesh/koach/en/","/nefesh/koach/es/","/nefesh/koach/fr/","/nefesh/koach/pt/","/nefesh/koach/ru/","/nefesh/meditatzia-leshena/","/nefesh/meditatzia-leshena/en/","/nefesh/meditatzia-leshena/es/","/nefesh/meditatzia-leshena/fr/","/nefesh/meditatzia-leshena/pt/","/nefesh/meditatzia-leshena/ru/","/nefesh/michtav/","/nefesh/michtav/en/","/nefesh/michtav/es/","/nefesh/michtav/fr/","/nefesh/michtav/pt/","/nefesh/michtav/ru/","/nefesh/mishpacha/","/nefesh/mishpacha/en/","/nefesh/mishpacha/es/","/nefesh/mishpacha/fr/","/nefesh/mishpacha/pt/","/nefesh/mishpacha/ru/","/nefesh/narkisist/","/nefesh/narkisist/en/","/nefesh/narkisist/es/","/nefesh/narkisist/fr/","/nefesh/narkisist/pt/","/nefesh/narkisist/ru/","/nefesh/neshima/","/nefesh/neshima/en/","/nefesh/neshima/es/","/nefesh/neshima/fr/","/nefesh/neshima/pt/","/nefesh/neshima/ru/","/nefesh/pt/","/nefesh/raash-lavan/","/nefesh/raash-lavan/en/","/nefesh/raash-lavan/es/","/nefesh/raash-lavan/fr/","/nefesh/raash-lavan/pt/","/nefesh/raash-lavan/ru/","/nefesh/rega/","/nefesh/rega/en/","/nefesh/rega/es/","/nefesh/rega/fr/","/nefesh/rega/pt/","/nefesh/rega/ru/","/nefesh/ritrit/","/nefesh/ritrit/en/","/nefesh/ritrit/es/","/nefesh/ritrit/fr/","/nefesh/ritrit/pt/","/nefesh/ritrit/ru/","/nefesh/ru/","/nefesh/schizophrenia/","/nefesh/schizophrenia/en/","/nefesh/schizophrenia/es/","/nefesh/schizophrenia/fr/","/nefesh/schizophrenia/pt/","/nefesh/schizophrenia/ru/","/nefesh/shena/","/nefesh/shena/en/","/nefesh/shena/es/","/nefesh/shena/fr/","/nefesh/shena/pt/","/nefesh/shena/ru/","/nefesh/tmicha/","/nefesh/tmicha/en/","/nefesh/tmicha/es/","/nefesh/tmicha/fr/","/nefesh/tmicha/pt/","/nefesh/tmicha/ru/","/nefesh/yoman/","/nefesh/yoman/en/","/nefesh/yoman/es/","/nefesh/yoman/fr/","/nefesh/yoman/pt/","/nefesh/yoman/ru/"];
  var ASK = 'https://kelim-ask.gilad4049.workers.dev/ask', p = location.pathname, d = document;
  if (!d.body || d.documentElement.classList.contains('in-app') || SF.indexOf(p) > -1 || /^\/(nefesh|go|k|s|horim|mohel)\/|azkara|avel|shiva|levaya|kadish|rega|tmicha|nefesh/.test(p)) return;
  var OFF = 'hk-hbub-ts', now = Date.now();
  function gt(n, o) { try { if (window.gtag) window.gtag('event', n, o); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var s = d.createElement('style');
  s.textContent = '.hk-hb{position:fixed;inset-inline-start:.8rem;bottom:5.4rem;z-index:41;width:52px;height:52px;border-radius:50%;border:2px solid #1b1b1b;background:#f97316;color:#1b1b1b;font-size:1.5rem;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35)}.hk-hb:focus-visible,.hk-hp button:focus-visible,.hk-hp a:focus-visible,.hk-hp textarea:focus-visible{outline:3px solid #9a3412;outline-offset:2px}' +
    '.hk-hq{position:fixed;inset-inline-start:.8rem;bottom:9.4rem;z-index:41;max-width:15rem;padding:.5rem .7rem;border-radius:.7rem;background:#fff;color:#0f172a;border:2px solid #1d4ed8;font-size:.9rem;line-height:1.4}' +
    '.hk-hp{position:fixed;inset-inline:.6rem;bottom:.6rem;z-index:60;max-width:26rem;margin-inline-start:.6rem;margin-inline-end:auto;max-height:80vh;overflow:auto;padding:.8rem;border-radius:.9rem;background:#fff;color:#1b1b1b;border:2px solid #f97316;box-shadow:0 10px 30px rgba(0,0,0,.4);font-size:.95rem;line-height:1.45}' +
    '.hk-hp h2{margin:0 0 .4rem;font-size:1.05rem}.hk-hp textarea{width:100%;box-sizing:border-box;font:inherit;padding:.5rem;border:1px solid #888;border-radius:.5rem;color:#1b1b1b;background:#fff}.hk-hp button{font:inherit;min-height:44px;padding:.4rem .9rem;border-radius:.5rem;border:0;background:#f97316;color:#1b1b1b;font-weight:700;cursor:pointer}.hk-hp .hk-x{float:inline-end;background:transparent;font-size:1.3rem;min-width:44px;padding:0}' +
    '.hk-hp ul{list-style:none;margin:.5rem 0 0;padding:0}.hk-hp li a{display:block;min-height:44px;box-sizing:border-box;padding:.45rem .5rem;border-radius:.4rem;color:#1b1b1b;text-decoration:none;border:1px solid #fed7aa;margin-bottom:.3rem}.hk-hp li a:hover{background:#ffedd5}.hk-hp li span{display:block;font-size:.85rem;color:#555}.hk-hp small{display:block;color:#555;margin:.4rem 0}.hk-hp .hk-c{display:flex;flex-wrap:wrap;gap:.4rem;margin:.4rem 0}.hk-hp .hk-c button{background:#fff7ed;border:1px solid #f97316}.hk-hp .hk-m a{color:#9a3412}@media(max-width:768px){.hk-hp{bottom:calc(64px + env(safe-area-inset-bottom))}.hk-hq{bottom:calc(68px + env(safe-area-inset-bottom))!important}}.hk-hp .hk-f{display:grid;gap:.5rem;margin-top:.5rem}.hk-hp .hk-f label{font-weight:700;display:grid;gap:.2rem}.hk-hp .hk-f input{font:inherit;min-height:44px;padding:.4rem .5rem;border:1px solid #888;border-radius:.5rem;box-sizing:border-box;width:100%;color:#1b1b1b;background:#fff}.hk-hp a.hk-wa{display:flex;align-items:center;justify-content:center;min-height:48px;padding:.4rem .9rem;border-radius:999px;background:#f97316;color:#1a0d00;font-weight:800;text-decoration:none;border:0}.hk-hp .hk-nf{background:#fff7ed;border:1px solid #f97316}@media print,(prefers-reduced-motion:reduce){.hk-hb,.hk-hq{animation:none}}@media print{.hk-hb,.hk-hq,.hk-hp{display:none}}';
  d.head.appendChild(s);
  var btn = d.createElement('button'); btn.type = 'button'; btn.className = 'hk-hb'; btn.setAttribute('aria-label', 'עזרה במציאת כלי'); btn.textContent = '💡';
  d.body.appendChild(btn);
  function lift() { var bar = d.getElementById('install-bar'); var h = bar && !bar.hidden && bar.offsetHeight ? bar.offsetHeight : 0; btn.style.bottom = (86 + h) + 'px'; }
  lift(); setTimeout(lift, 1500);
  var bub = null, panel = null, bubShown = false;
  function closeBub() { if (bub) { bub.remove(); bub = null; } }
  function showBub() {
    if (bubShown || panel || window.__hkSlot) return; bubShown = true;
    try { if (sessionStorage.getItem('hk-hbub') || now - (+localStorage.getItem(OFF) || 0) < 30 * 864e5) return; sessionStorage.setItem('hk-hbub', '1'); localStorage.setItem(OFF, String(now)); } catch (e) {}
    bub = d.createElement('button'); bub.type = 'button'; bub.className = 'hk-hq'; bub.style.font = 'inherit'; bub.style.cursor = 'pointer'; bub.onclick = function () { open(); };
    bub.textContent = 'מחפשים משהו? תארו במילים שלכם ואמצא כלי';
    var h = btn.style.bottom; bub.style.bottom = (parseInt(h, 10) + 62) + 'px'; d.body.appendChild(bub);
    setTimeout(closeBub, 12000);
  }
  var idle = setTimeout(showBub, 20000);
  ['pointerdown', 'keydown', 'scroll'].forEach(function (e) { addEventListener(e, function () { clearTimeout(idle); idle = setTimeout(showBub, 20000); }, { passive: true }); });
  d.addEventListener('hk-noresult', showBub);
  function open() {
    if (panel) return; closeBub(); clearTimeout(idle); gt('discover_click', { src: 'helper', to: 'open' }); gt('helper_open', { page: p });
    panel = d.createElement('div'); panel.className = 'hk-hp'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'עזרה במציאת כלי');
    panel.innerHTML = '<button type="button" class="hk-x" aria-label="סגירה">×</button><h2>במה לעזור?</h2>' +
      '<textarea rows="2" maxlength="200" aria-label="תארו במילים שלכם מה אתם צריכים" placeholder="למשל: להכין קורות חיים, או לחשב ימי מילואים"></textarea>' +
      '<div class="hk-c"><button type="button" class="hk-go">מצאו לי</button><button type="button" data-q="now">מה מתאים עכשיו?</button><button type="button" data-q="new">מה חדש?</button><button type="button" class="hk-nf hk-nf0">לא מצאתי כלי</button></div>' +
      '<small>השאלה נשלחת לשרת כדי למצוא כלי, בלי פרטים מזהים. אל תכתבו שם או טלפון.</small><div class="hk-r" role="status"></div>' +
      '<p class="hk-m"><a href="/kelim/bakasha/">לא זה? הציעו כלי חדש</a> · <a href="https://t.me/HakelimBot?start=helper" target="_blank" rel="noopener">להמשיך בטלגרם</a></p>';
    d.body.appendChild(panel);
    var ta = panel.querySelector('textarea'), r = panel.querySelector('.hk-r');
    function list(a, src) {
      gt('helper_answer', { n: Math.min(a.length, 3), src: src }); if (!a.length) { r.textContent = 'לא מצאתי התאמה טובה. אפשר לבקש כלי חדש בהודעה קצרה:'; form(); return; }
      r.innerHTML = '<ul>' + a.slice(0, 3).map(function (x) { return '<li><a href="' + esc(x.u) + '"><b>' + esc(x.n) + '</b>' + (x.why ? '<span>' + esc(x.why) + '</span>' : '') + '</a></li>'; }).join('') + '</ul>';
      r.querySelectorAll('a').forEach(function (l) { l.addEventListener('click', function () { gt('discover_click', { src: src, to: l.getAttribute('href') }); }); }); var nf = d.createElement('p'); nf.innerHTML = '<button type="button" class="hk-nf">לא מצאתי כלי מתאים</button>'; r.appendChild(nf); nf.firstChild.onclick = function () { form(); };
    }
    function names(urls) {
      return fetch('/assets/catalog.json').then(function (x) { return x.json(); }).then(function (c) {
        var by = {}; c.items.forEach(function (i) { by[i.u] = i; });
        return urls.filter(function (u) { return by[u] && !by[u].sf; }).map(function (u) { return { u: u, n: by[u].n.split(':')[0].split(',')[0].split(' – ')[0].trim(), why: (by[u].d || '').slice(0, 90) }; });
      });
    }
    function form() {
      if (r.querySelector('.hk-f')) return;
      var w = d.createElement('div'); w.className = 'hk-f';
      w.innerHTML = '<label>מה צריך לעשות?<input type="text" maxlength="200" data-k="what" placeholder="למשל: לחשב ימי מילואים"></label>' +
        '<label>למי זה מיועד?<input type="text" maxlength="120" data-k="who" placeholder="למשל: לי, לעובדים שלי, להורים"></label>' +
        '<label>דוגמה קצרה (לא חובה)<input type="text" maxlength="200" data-k="ex" placeholder="מה נכנס ומה אמור לצאת"></label>' +
        '<a class="hk-wa" href="#" target="_blank" rel="noopener">לשלוח לגילעד רחמים בווטסאפ</a>' +
        '<small>נפתח ווטסאפ עם הודעה מוכנה. אתם שולחים בעצמכם, ורק אם תרצו. אין שליחה אוטומטית. אין ווטסאפ? <a href="/kelim/bakasha/">אפשר גם בטופס באתר</a>.</small>';
      r.appendChild(w);
      var ins = w.querySelectorAll('input'), a = w.querySelector('.hk-wa');
      ins[0].value = ta.value.trim().slice(0, 200);
      function msg() {
        var t = 'שלום גילעד רחמים, אני מבקש כלי חדש באתר הכלים.\nמה צריך לעשות: ' + ins[0].value.trim() + '\nלמי זה מיועד: ' + ins[1].value.trim() + (ins[2].value.trim() ? '\nדוגמה: ' + ins[2].value.trim() : '') + '\n(נשלח מהעוזר באתר, דף: ' + p + ')';
        a.href = 'https://wa.me/972584049049?text=' + encodeURIComponent(t);
      }
      ins.forEach(function (i) { i.addEventListener('input', msg); }); msg();
      a.addEventListener('click', function (e) { if (ins[0].value.trim().length < 3) { e.preventDefault(); ins[0].focus(); return; } msg(); gt('helper_wa', { page: p }); });
      ins[ins[0].value ? 1 : 0].focus();
    }
    panel.querySelector('.hk-x').onclick = close;
    panel.querySelector('.hk-nf0').onclick = function () { gt('helper_answer', { n: 0, src: 'nf_button' }); form(); };
    panel.querySelector('.hk-go').onclick = function () {
      var q = ta.value.trim(); if (q.length < 3) { r.textContent = 'כתבו בכמה מילים מה אתם צריכים.'; return; }
      r.textContent = 'מחפשים…'; var done = false, t = setTimeout(function () { if (!done) { done = true; r.textContent = 'לא הצלחתי כרגע. אפשר לבקש כלי בהודעה קצרה:'; form(); } }, 9000);
      fetch(ASK, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: q.slice(0, 200) }) }).then(function (x) { return x.json(); }).then(function (j) {
        if (done) return; done = true; clearTimeout(t); gt('hakelim_search', { how: 'helper' });
        list((j.items || []).filter(function (x) { return x && /^\/[^\/]/.test(x.u); }), 'helper');
      }).catch(function () { if (!done) { done = true; clearTimeout(t); r.textContent = 'לא הצלחתי כרגע. אפשר לבקש כלי בהודעה קצרה:'; form(); } });
    };
    panel.querySelectorAll('[data-q]').forEach(function (b) {
      b.onclick = function () {
        var urls = b.getAttribute('data-q') === 'now' ? ((window.hkNow && window.hkNow()) || []) : NEW.map(function (x) { return x[0]; });
        if (!urls.length) { r.textContent = 'עכשיו אין הצעה מיוחדת. תארו במילים שלכם מה צריך.'; return; }
        names(urls).then(function (a) { list(a, 'helper'); }).catch(function () { r.textContent = ''; });
      };
    });
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    ta.focus();
  }
  function close() { if (!panel) return; panel.remove(); panel = null; btn.focus(); }
  btn.onclick = function () { open(); };
  window.hkHelperOpen = open;
  var bn = d.querySelector('[data-bn-helper]'); if (bn) { bn.hidden = false; bn.onclick = function () { open(); }; }
})();
