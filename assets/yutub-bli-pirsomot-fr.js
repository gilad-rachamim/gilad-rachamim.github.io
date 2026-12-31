/* יוטיוב בלי פרסומות בחינם (24.11.2026): בחירת מכשיר, כפתור פתיחה ב-Brave ושליחת ההוראות למייל.
   שום דבר לא נשלח בלי שהמשתמש מילא את הטופס. מדידה: kelimEv מ-kelim.js. */
(function () {
  'use strict';
  var LG = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2);
  function t(o) { return LG === 'fr' ? o.fr : LG === 'es' ? o.es : o.he; }
  var $ = function (id) { return document.getElementById(id); };
  function ev(name, extra) { try { if (window.kelimEv) window.kelimEv(name, extra || {}); } catch (e) { /* בלי מדידה */ } }
  var sent = {};
  function used(how) { if (sent[how] || !window.toolUsed) return; sent[how] = 1; window.toolUsed('', { how: how }); }

  // ---------- בחירת מכשיר ----------
  var chips = Array.prototype.slice.call(document.querySelectorAll('#yt-dev .chip'));
  var panes = { android: $('yt-android'), iphone: $('yt-iphone'), pc: $('yt-pc') };
  function pick(dev, manual) {
    chips.forEach(function (c) { var on = c.getAttribute('data-dev') === dev; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    Object.keys(panes).forEach(function (k) { if (panes[k]) panes[k].hidden = k !== dev; });
    if (manual) { ev('yt_device', { device: dev }); used('device'); }
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { pick(c.getAttribute('data-dev'), true); }); });
  var ua = navigator.userAgent || '';
  pick(/android/i.test(ua) ? 'android' : /iphone|ipad|ipod/i.test(ua) ? 'iphone' : 'pc', false);

  var open = $('yt-open-android');
  if (open) open.addEventListener('click', function () { ev('yt_open_brave', { device: 'android' }); });
  // הורדת Brave או פתיחת יוטיוב מתוך ההוראות = הכלי עשה את שלו
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.yt-dev a[href]')) used('open');
  });

  // ---------- שליחה למייל ----------
  var f = $('yt-form'), res = $('yt-res');
  if (!f) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    if (f.querySelector('[name=_honey]').value) return;
    var name = f.querySelector('[name=fname]').value.trim();
    var mail = f.querySelector('[name=mail]').value.trim();
    var btn = f.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = t({ he: 'Envoi en cours…', fr: 'Envoi…', es: 'Enviando…' });
    var fd = new FormData();
    /* שמות שדות ללוח הלידים – חייבים להישאר זהים בעברית, בצרפתית ובספרדית */
    var K = t({ he: ['Prénom', 'Origine', 'Ville', 'Consentement pour la famille d\'outils', 'Oui'], fr: ['Prénom', 'Origine', 'Ville', 'Consentement pour la famille d\'outils', 'Oui'], es: ['Prénom', 'Origine', 'Ville', 'Consentement pour la famille d\'outils', 'Oui'] });
    fd.append(K[0], name); fd.append('email', mail);
    fd.append(K[1], t({ he: 'Outils : YouTube sans publicité', fr: 'Outils : YouTube sans publicité (fr)', es: 'Outils : YouTube sans publicité (es)' }));
    fd.append(K[2], t({ he: 'YouTube sans publicités', fr: 'YouTube sans publicités', es: 'YouTube sans publicités' }));
    fd.append(K[3], K[4]);
    fd.append('_page', location.pathname);
    fetch(f.getAttribute('action'), { method: 'POST', body: fd, mode: 'no-cors', keepalive: true })
      .catch(function () { /* no-cors: אין תשובה לקרוא */ })
      .then(function () {
        ev('yt_mail_sent', {}); used('mail');
        var safe = name.replace(/[&<>"']/g, '');
        f.outerHTML = '<div class="done" role="status">' + t({ he: 'Merci, ' + safe + '. Les instructions sont en route vers votre e-mail. Si elles n\'arrivent pas dans quelques minutes, vérifiez vos spams.', fr: 'Merci, ' + safe + '. Les instructions arrivent par e-mail. Si vous ne les voyez pas d’ici quelques minutes, regardez dans les spams.', es: 'Gracias, ' + safe + '. Las instrucciones van en camino a su correo. Si no las ve en unos minutos, revise la carpeta de spam.' }) + '</div>';
        try { sessionStorage.setItem('yt_lead', '1'); } catch (e) {}
        setTimeout(function () { location.href = '/kelim/yutub-bli-pirsomot/toda/'; }, 900);
      });
  });
})();
