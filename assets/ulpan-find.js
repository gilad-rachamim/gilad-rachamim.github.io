// אולפן: צעד "בוחרים שיר" (16.12.2026). חיפוש שיר קריוקי מוכן במאגר הבוט וטעינה ישרה לאולפן (דרך #song= הקיים ב-ulpan.js).
(function () {
  var form = document.getElementById('ul-find'); if (!form) return;
  var HUB = 'https://gilad-hub.gilad4049.workers.dev', BOT = 'https://t.me/GiladKaraokeBot';
  var q = document.getElementById('ul-findq'), out = document.getElementById('ul-findmsg'), btn = form.querySelector('button');
  function track(ev) { try { if (window.gtag) window.gtag('event', ev, { tool: 'shir_ulpan' }); } catch (e) {} }
  function say(t) { out.textContent = t; }
  function open(song, name) {
    var p = 'song=' + song + '&n=' + encodeURIComponent(name);
    // בתוך טלגרם הנתונים של טלגרם שמורים, אז השיר עובר בשאילתה (כמו בכפתור של הבוט)
    if (document.documentElement.classList.contains('ul-tg')) { location.replace(location.pathname + '?' + p); return; }
    history.replaceState(null, '', location.pathname + location.search + '#' + p);
    location.reload();
  }
  function missing(name) {
    say('השיר הזה עוד לא במאגר. מבקשים אותו פעם אחת בבוט הקריוקי (בחינם), ואז חוזרים לכאן.');
    var a = document.createElement('a');
    a.className = 'btn btn-gold btn-sm'; a.target = '_blank'; a.rel = 'noopener'; a.href = BOT + '?start=site_find';
    a.textContent = '🎤 להעתיק את שם השיר ולפתוח את הבוט';
    a.onclick = function () { try { navigator.clipboard.writeText(name); } catch (e) {} track('ulpan_find_bot'); };
    out.appendChild(document.createElement('br')); out.appendChild(a);
    var h = document.createElement('small'); h.textContent = ' בבוט לוחצים Start, מדביקים את השם ושולחים.'; out.appendChild(h);
  }
  [].forEach.call(document.querySelectorAll('a[href="#ul-find"]'), function (l) { l.addEventListener('click', function (e) { e.preventDefault(); form.scrollIntoView({ block: 'center' }); q.focus({ preventScroll: true }); }); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = q.value.trim().replace(/\s+/g, ' ');
    if (name.length < 2) { say('כותבים שם של שיר, ועדיף גם את שם הזמר.'); return; }
    btn.disabled = true; say('מחפש…'); track('ulpan_find');
    fetch(HUB + '/kf/web/find?q=' + encodeURIComponent(name)).then(function (r) {
      if (r.status === 429) throw new Error('limit');
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) {
      btn.disabled = false;
      if (!d.found) { track('ulpan_find_miss'); missing(name); return; }
      track('ulpan_find_hit'); say('נמצא: ' + d.name + '. טוען לאולפן…'); open(d.song, d.name);
    }).catch(function (err) {
      btn.disabled = false;
      say(err.message === 'limit' ? 'יותר מדי חיפושים היום. אפשר לבקש את השיר בבוט הקריוקי.' : 'החיפוש לא הצליח. בודקים אינטרנט ומנסים שוב.');
    });
  });
})();
