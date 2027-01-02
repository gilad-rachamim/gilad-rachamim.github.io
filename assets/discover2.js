/* הצעד הבא + "חדש באתר": פס קטן אחרי שימוש ראשון בכלי, ובועה אחת למבקר חוזר. בלי שרת, הכול בדפדפן. */
(function () {
  var J = [{"id":"newborn","s":[["/kodesh/tofes-brit/","טופס פרטי הברית"],["/kodesh/kibudim-brit/","כיבודים בברית מילה"],["/kodesh/simcha/","הזמנות לכל שמחה"],["/kodesh/brachon/","ברכונים להדפסה עם הקדשה"]]},{"id":"vaada","s":[["/kelim/shikum/vaada/","הכנה לוועדה רפואית"],["/kelim/shikum/tik/","תיק מסמכים לפני פנייה או ועדה"],["/kelim/machshev/ichud-pdf/","איחוד קבצי PDF"],["/kelim/machshev/pdf/","כיווץ PDF"],["/kelim/machshev/chatima/","עריכת PDF חינם"],["/kelim/machshev/fax/","שליחת פקס בלי פקס"]]},{"id":"shabat","s":[["/bait/shabat/","תפריט לשבת ומתכנן אורחים"],["/kodesh/shabat/","כניסת שבת וצאת שבת השבוע"],["/bait/kniyot/","רשימת קניות שבועית"]]},{"id":"miluim","s":[["/kelim/miluim/tziyud/","רשימת ציוד לצבא ולמילואים"],["/kelim/miluim/bait/","דף לבית לפני מילואים"],["/kelim/miluim/yamim/","מחשבון ימי מילואים"]]},{"id":"avoda","s":[["/kelim/avoda/korot/","קורות חיים"],["/kelim/avoda/misrot/","מעקב משרות"],["/kelim/avoda/reayon/","הכנה לראיון עבודה"]]},{"id":"kita","s":[["/limudim/kita/","כיתה וירטואלית למתמטיקה"],["/limudim/matematika/","תרגילים במתמטיקה"],["/limudim/kartisiot/","כרטיסיות זיכרון אונליין לחזרה חכמה"]]},{"id":"esek","s":[["/esek/ptiha/","פתיחת עוסק פטור ועסק קטן"],["/esek/qr/","קוד QR מעוצב"],["/esek/tafrit/","תפריט דיגיטלי ו-QR"],["/esek/tfutsa/","רשימת תפוצה בוואטסאפ ובמייל"],["/esek/mivtza/","מודעת מבצע"]]},{"id":"simcha","s":[["/kodesh/simcha/","הזמנות לכל שמחה"],["/bait/mevi/","מי מביא מה"],["/bait/matana/","מתנה קבוצתית"]]},{"id":"chanuka","s":[["/kodesh/chanuka/nerot/","הדלקת נרות חנוכה"],["/kodesh/chanuka/bracha/","ברכות לחנוכה"],["/kodesh/chanuka/kniyot/","מחשבון קניות לחנוכה"],["/kodesh/chanuka/matkonim/","מתכון סופגניות ולביבות"],["/kodesh/chanuka/shirim/","שירי חנוכה לילדים"],["/kodesh/chanuka/sevivon/","סביבון דיגיטלי"]]},{"id":"briut","s":[["/kelim/briut/rofe/","הכנה לביקור אצל רופא"],["/kelim/briut/trufot/","רשימת תרופות וסימון יומי"],["/kelim/briut/tizkorot/","תזכורת לתרופות"],["/kelim/briut/madadim/","יומן מדדים"]]}], NEW = [["/kelim/shir/metronom/","מטרונום"],["/kelim/shir/kivun-gitara/","כיוון גיטרה"],["/kelim/kesharim/sidur/","סידור אנשי קשר"],["/kelim/apps/yeladim-app/","אפליקציה לניהול דמי כיס וחיסכון לילדים"],["/kelim/apps/yaniv-app/","משחק יניב להורדה"],["/kelim/apps/tefillin-app/","אפליקציית תזכורת תפילין"],["/kelim/apps/tahara-app/","אפליקציה טהרת המשפחה"],["/kelim/apps/sipur-app/","אפליקציית סיפורים לילדים שהורים קוראים ב"],["/kelim/apps/shaot-app/","אפליקציה לחישוב שעות עבודה ומשמרות"],["/kelim/apps/shabat-app/","אפליקציה כניסת שבת"],["/kelim/apps/parasha-app/","אפליקציה פרשת השבוע"],["/kelim/apps/miluim-app/","אפליקציה למילואימניקים"]], SF = ["/kelim/apps/azkara-app/","/kelim/apps/en/azkara-app/","/kelim/apps/es/azkara-app/","/kelim/apps/fr/azkara-app/","/kelim/apps/pt/azkara-app/","/kelim/apps/ru/azkara-app/","/kelim/hadpasa/dapei-tzvia/tu-bishvat/shivat-haminim/","/kelim/hadpasa/dapei-tzvia/tu-bishvat/shivat-haminim/en/","/kelim/hadpasa/dapei-tzvia/tu-bishvat/shivat-haminim/es/","/kelim/hadpasa/dapei-tzvia/tu-bishvat/shivat-haminim/fr/","/kelim/hadpasa/dapei-tzvia/tu-bishvat/shivat-haminim/pt/","/kelim/hadpasa/dapei-tzvia/tu-bishvat/shivat-haminim/ru/","/kelim/kesharim/nichum-avelim/","/kelim/kesharim/nichum-avelim/en/","/kelim/kesharim/nichum-avelim/es/","/kelim/kesharim/nichum-avelim/fr/","/kelim/kesharim/nichum-avelim/pt/","/kelim/kesharim/nichum-avelim/ru/","/kodesh/azkara-halacha/","/kodesh/azkara-halacha/en/","/kodesh/azkara-halacha/es/","/kodesh/azkara-halacha/fr/","/kodesh/azkara-halacha/pt/","/kodesh/azkara-halacha/ru/","/kodesh/azkara-o-hazkara/","/kodesh/azkara-o-hazkara/ru/","/kodesh/azkara/","/kodesh/azkara/en/","/kodesh/azkara/es/","/kodesh/azkara/fr/","/kodesh/azkara/pt/","/kodesh/azkara/ru/","/kodesh/levaya-kevura/","/kodesh/levaya-kevura/en/","/kodesh/levaya-kevura/es/","/kodesh/levaya-kevura/fr/","/kodesh/levaya-kevura/pt/","/kodesh/levaya-kevura/ru/","/kodesh/minhagei-avelut/","/kodesh/minhagei-avelut/en/","/kodesh/minhagei-avelut/es/","/kodesh/minhagei-avelut/fr/","/kodesh/minhagei-avelut/pt/","/kodesh/minhagei-avelut/ru/","/kodesh/shiva/","/kodesh/shiva/en/","/kodesh/shiva/es/","/kodesh/shiva/fr/","/kodesh/shiva/pt/","/kodesh/shiva/ru/","/kodesh/tahara/shiva-nekiyim/","/kodesh/tahara/shiva-nekiyim/en/","/kodesh/tahara/shiva-nekiyim/es/","/kodesh/tahara/shiva-nekiyim/fr/","/kodesh/tahara/shiva-nekiyim/pt/","/kodesh/tahara/shiva-nekiyim/ru/","/kodesh/tzom/shiva-asar-betamuz/","/kodesh/tzom/shiva-asar-betamuz/en/","/kodesh/tzom/shiva-asar-betamuz/es/","/kodesh/tzom/shiva-asar-betamuz/fr/","/kodesh/tzom/shiva-asar-betamuz/pt/","/kodesh/tzom/shiva-asar-betamuz/ru/","/limudim/galut-bavel/","/limudim/galut-bavel/en/","/limudim/galut-bavel/es/","/limudim/galut-bavel/fr/","/limudim/galut-bavel/pt/","/limudim/galut-bavel/ru/","/nefesh/","/nefesh/dopamine/","/nefesh/dopamine/en/","/nefesh/dopamine/es/","/nefesh/dopamine/fr/","/nefesh/dopamine/pt/","/nefesh/dopamine/ru/","/nefesh/en/","/nefesh/es/","/nefesh/fomo/","/nefesh/fomo/en/","/nefesh/fomo/es/","/nefesh/fomo/fr/","/nefesh/fomo/pt/","/nefesh/fomo/ru/","/nefesh/fr/","/nefesh/gaslighting/","/nefesh/gaslighting/en/","/nefesh/gaslighting/es/","/nefesh/gaslighting/fr/","/nefesh/gaslighting/pt/","/nefesh/gaslighting/ru/","/nefesh/hayom/","/nefesh/hayom/en/","/nefesh/hayom/es/","/nefesh/hayom/fr/","/nefesh/hayom/pt/","/nefesh/hayom/ru/","/nefesh/hetkef-charada/","/nefesh/hetkef-charada/en/","/nefesh/hetkef-charada/es/","/nefesh/hetkef-charada/fr/","/nefesh/hetkef-charada/pt/","/nefesh/hetkef-charada/ru/","/nefesh/koach/","/nefesh/koach/en/","/nefesh/koach/es/","/nefesh/koach/fr/","/nefesh/koach/pt/","/nefesh/koach/ru/","/nefesh/meditatzia-leshena/","/nefesh/meditatzia-leshena/en/","/nefesh/meditatzia-leshena/es/","/nefesh/meditatzia-leshena/fr/","/nefesh/meditatzia-leshena/pt/","/nefesh/meditatzia-leshena/ru/","/nefesh/michtav/","/nefesh/michtav/en/","/nefesh/michtav/es/","/nefesh/michtav/fr/","/nefesh/michtav/pt/","/nefesh/michtav/ru/","/nefesh/mishpacha/","/nefesh/mishpacha/en/","/nefesh/mishpacha/es/","/nefesh/mishpacha/fr/","/nefesh/mishpacha/pt/","/nefesh/mishpacha/ru/","/nefesh/narkisist/","/nefesh/narkisist/en/","/nefesh/narkisist/es/","/nefesh/narkisist/fr/","/nefesh/narkisist/pt/","/nefesh/narkisist/ru/","/nefesh/neshima/","/nefesh/neshima/en/","/nefesh/neshima/es/","/nefesh/neshima/fr/","/nefesh/neshima/pt/","/nefesh/neshima/ru/","/nefesh/pt/","/nefesh/raash-lavan/","/nefesh/raash-lavan/en/","/nefesh/raash-lavan/es/","/nefesh/raash-lavan/fr/","/nefesh/raash-lavan/pt/","/nefesh/raash-lavan/ru/","/nefesh/rega/","/nefesh/rega/en/","/nefesh/rega/es/","/nefesh/rega/fr/","/nefesh/rega/pt/","/nefesh/rega/ru/","/nefesh/ritrit/","/nefesh/ritrit/en/","/nefesh/ritrit/es/","/nefesh/ritrit/fr/","/nefesh/ritrit/pt/","/nefesh/ritrit/ru/","/nefesh/ru/","/nefesh/schizophrenia/","/nefesh/schizophrenia/en/","/nefesh/schizophrenia/es/","/nefesh/schizophrenia/fr/","/nefesh/schizophrenia/pt/","/nefesh/schizophrenia/ru/","/nefesh/shena/","/nefesh/shena/en/","/nefesh/shena/es/","/nefesh/shena/fr/","/nefesh/shena/pt/","/nefesh/shena/ru/","/nefesh/tmicha/","/nefesh/tmicha/en/","/nefesh/tmicha/es/","/nefesh/tmicha/fr/","/nefesh/tmicha/pt/","/nefesh/tmicha/ru/","/nefesh/yoman/","/nefesh/yoman/en/","/nefesh/yoman/es/","/nefesh/yoman/fr/","/nefesh/yoman/pt/","/nefesh/yoman/ru/"];
  var p = location.pathname, d = document, root = d.documentElement;
  if (!d.body || root.classList.contains('in-app') || p === '/kelim/' || p.split('/').length < 4 || SF.indexOf(p) > -1 ||
    /^\/(nefesh|go|k|s|horim|mohel)\/|azkara|avel|shiva|levaya|kadish|rega|tmicha|nefesh/.test(p)) return;
  function gt(n, o) { try { if (window.gtag) window.gtag('event', n, o); } catch (e) {} }
  function lg(k) { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } }
  function ls(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var done = false, typing = function () { var a = d.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); };
  function css() {
    if (d.getElementById('hk-nx-css')) return;
    var s = d.createElement('style'); s.id = 'hk-nx-css';
    s.textContent = '.hk-nx{position:fixed;inset-inline:.6rem;bottom:.6rem;z-index:40;max-width:34rem;margin-inline:auto;display:flex;align-items:center;gap:.5rem;padding:.4rem .5rem .4rem .8rem;border-radius:.8rem;background:#fff;color:#0f172a;border:2px solid #1d4ed8;box-shadow:0 6px 20px rgba(15,23,42,.25);font-size:.95rem;line-height:1.4;animation:hknx .25s ease-out}.hk-nx a{color:#1d4ed8;font-weight:700}.hk-nx button{flex:none;min-width:44px;min-height:44px;margin-inline-start:auto;border:0;background:transparent;color:#0f172a;font-size:1.3rem;cursor:pointer}.hk-nx button:focus-visible,.hk-nx a:focus-visible{outline:3px solid #c2410c;outline-offset:2px}@keyframes hknx{from{transform:translateY(12px);opacity:0}}@media(max-width:768px){.hk-nx{bottom:calc(64px + env(safe-area-inset-bottom))}}@media (prefers-reduced-motion:reduce){.hk-nx{animation:none}}@media print{.hk-nx{display:none}}';
    d.head.appendChild(s);
  }
  function show(html, src, to) {
    if (window.__hkSlot) return false; window.__hkSlot = 1;
    css();
    var b = d.createElement('div'); b.className = 'hk-nx'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'הצעה לכלי הבא');
    b.innerHTML = '<span>' + html + '</span><button type="button" aria-label="סגירה">×</button>';
    var bar = d.getElementById('install-bar');
    if (bar && !bar.hidden && bar.offsetHeight) b.style.bottom = (bar.offsetHeight + 10 + (innerWidth <= 768 ? 60 : 0)) + 'px';
    b.querySelector('button').onclick = function () { b.remove(); };
    b.querySelector('a').addEventListener('click', function () { gt('discover_click', { src: src, to: to }); });
    d.body.appendChild(b); return true;
  }
  function nm(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function nextOf() {
    for (var i = 0; i < J.length; i++) { var k = J[i].s.map(function (x) { return x[0]; }).indexOf(p); if (k > -1 && J[i].s[k + 1]) return J[i].s[k + 1]; }
    var a = d.querySelector('.rel-v2 .rc a'); if (a && a.getAttribute('href') !== p) return [a.getAttribute('href'), a.textContent.trim()];
    return null;
  }
  // ד-4: המשכתם לאחרונה – רק דפים שבהם השתמשו בכלי (עד 8), נשמר בדפדפן בלבד
  function remember() { var r = lg('hk-recent').filter(function (x) { return x && x.u !== p; }); r.unshift({ u: p }); ls('hk-recent', r.slice(0, 8)); }
  function onUse() {
    if (done) return; done = true; remember();
    setTimeout(function () {
      if (typing() || d.querySelector('.gm-opt')) return; // באמצע חידון לא מכסים את התשובות
      var n = nextOf(); if (n) show('סיימתם? הצעד הבא: <a href="' + n[0] + '">' + nm(n[1]) + '</a>', 'next', n[0]);
    }, 1800);
  }
  var tu = window.toolUsed;
  window.toolUsed = function () { try { onUse(); } catch (e) {} return tu && tu.apply(this, arguments); };
  // ה-4: "חדש באתר" – מבקר חוזר, פעם אחת בביקור, אחרי 25 שניות או 60% גלילה
  var seen = lg('hk-seen-new'), vis = lg('hk-visit'), today = new Date().toISOString().slice(0, 10), returning = vis.length > 0 && vis.indexOf(today) < 0;
  if (vis.indexOf(today) < 0) { vis.push(today); ls('hk-visit', vis.slice(-30)); }
  var asked = false; try { asked = sessionStorage.getItem('hk-bub') === '1'; } catch (e) {}
  if (returning && !asked && NEW.length) {
    var pre = p.split('/').slice(0, 3).join('/'), cand = NEW.filter(function (x) { return seen.indexOf(x[0]) < 0 && x[0] !== p; });
    cand.sort(function (a, b) { return (b[0].indexOf(pre) === 0) - (a[0].indexOf(pre) === 0); });
    var c = cand[0];
    if (c) {
      var fired = false, go = function () {
        if (fired || window.__hkSlot || typing()) return; fired = true;
        if (show('✨ חדש באתר: <a href="' + c[0] + '">' + nm(c[1]) + '</a>', 'newbub', c[0])) {
          seen.push(c[0]); ls('hk-seen-new', seen.slice(-40)); try { sessionStorage.setItem('hk-bub', '1'); } catch (e) {}
        }
      };
      setTimeout(go, 25000);
      addEventListener('scroll', function () { var h = d.documentElement; if ((scrollY + innerHeight) / h.scrollHeight > 0.6) go(); }, { passive: true });
    }
  }
})();
