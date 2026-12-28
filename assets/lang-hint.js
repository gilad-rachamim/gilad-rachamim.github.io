/* הצעת שפה עדינה (13.12.2026): בלי הפניה אוטומטית. אם שפת הדפדפן אנגלית/צרפתית/רוסית/ספרדית/פורטוגזית ויש לדף גרסה כזו,
   פס קטן שאפשר לסגור. הבחירה נשמרת ב-localStorage במפתח hk-lang. */
(function () {
  var nav = document.querySelector('nav.hk-lang');
  if (!nav) return;
  var KEY = 'hk-lang', saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  nav.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    save(a.getAttribute('lang'));
    if (window.gtag) gtag('event', 'lang_switch', { to: a.getAttribute('lang') });
  });
  if (saved) return;
  var want = String((navigator.languages && navigator.languages[0]) || navigator.language || '').slice(0, 2).toLowerCase();
  var cur = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2);
  var T = {
    en: ['This page is also available in English', 'Open', 'Close'],
    fr: ['Cette page existe aussi en français', 'Ouvrir', 'Fermer'],
    ru: ['Эта страница есть на русском языке', 'Открыть', 'Закрыть'],
    es: ['Esta página también está en español', 'Abrir', 'Cerrar'],
    pt: ['Esta página também está disponível em português', 'Abrir', 'Fechar']
  };
  if (!T[want] || want === cur) return;
  var link = nav.querySelector('a[data-real][lang="' + want + '"]');
  if (!link) return;
  var box = document.createElement('div');
  box.className = 'lang-hint no-print';
  box.setAttribute('lang', want);
  box.setAttribute('dir', 'ltr');
  box.setAttribute('role', 'region');
  box.setAttribute('aria-label', T[want][0]);
  var s = document.createElement('span'); s.textContent = T[want][0];
  var a = document.createElement('a'); a.href = link.getAttribute('href'); a.textContent = T[want][1] + ' →';
  var x = document.createElement('button'); x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', T[want][2]);
  a.addEventListener('click', function () { save(want); });
  x.addEventListener('click', function () { save(cur); box.remove(); });
  box.append(s, a, x);
  document.body.appendChild(box);
})();
