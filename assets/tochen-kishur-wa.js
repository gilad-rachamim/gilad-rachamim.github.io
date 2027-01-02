/* מחולל קישור לוואטסאפ: הכול נעשה בדפדפן, שום מספר לא נשלח לשום מקום */
(function () {
  var tel = document.getElementById('kw-tel'), msg = document.getElementById('kw-msg'), cc = document.getElementById('kw-cc');
  if (!tel) return;
  var L = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2), t = function (d) { return d[L] || d.he; };
  var out = document.getElementById('kw-out'), link = document.getElementById('kw-link'), err = document.getElementById('kw-err');
  var bCopy = document.getElementById('kw-copy'), bOpen = document.getElementById('kw-open'), bHtml = document.getElementById('kw-html');
  function norm() {
    var d = tel.value.replace(/[^\d+]/g, ''), c = cc.value.replace(/\D/g, '') || '972';
    if (d.charAt(0) === '+') d = d.slice(1);
    else if (d.slice(0, 2) === '00') d = d.slice(2);
    else if (d.charAt(0) === '0') d = c + d.slice(1);
    else if (d.length && d.length <= 9) d = c + d;
    return d.replace(/\D/g, '');
  }
  function build() {
    var n = norm(), m = msg.value.trim();
    if (!tel.value.trim()) { out.hidden = true; err.textContent = ''; return ''; }
    if (n.length < 9 || n.length > 15) { out.hidden = true; err.textContent = t({ he: 'המספר נראה קצר או ארוך מדי. בודקים שכתבתם את כל הספרות.', fr: 'Le numéro semble trop court ou trop long. Vérifiez que vous avez saisi tous les chiffres.', es: 'El número parece demasiado corto o demasiado largo. Revise que haya escrito todas las cifras.' }); return ''; }
    err.textContent = '';
    var u = 'https://wa.me/' + n + (m ? '?text=' + encodeURIComponent(m) : '');
    link.textContent = u; link.href = u; out.hidden = false; bOpen.href = u;
    return u;
  }
  function flash(b, txt) { var o = b.textContent; b.textContent = txt; setTimeout(function () { b.textContent = o; }, 1500); }
  [tel, msg, cc].forEach(function (e) { e.addEventListener('input', build); });
  bCopy.addEventListener('click', function () { var u = build(); if (u && navigator.clipboard) navigator.clipboard.writeText(u).then(function () { flash(bCopy, t({ he: '✓ הקישור הועתק', fr: '✓ Lien copié', es: '✓ Enlace copiado' })); }); });
  bHtml.addEventListener('click', function () {
    var u = build(); if (!u || !navigator.clipboard) return;
    navigator.clipboard.writeText('<a href="' + u.replace(/&/g, '&amp;') + '" target="_blank" rel="noopener">' + t({ he: 'שלחו לנו הודעה בוואטסאפ', fr: 'Écrivez-nous sur WhatsApp', es: 'Escríbanos por WhatsApp' }) + '</a>').then(function () { flash(bHtml, t({ he: '✓ הקוד הועתק', fr: '✓ Code copié', es: '✓ Código copiado' })); });
  });
  [].forEach.call(document.querySelectorAll('#kw-quick button'), function (q) {
    q.addEventListener('click', function () { msg.value = q.dataset.t; build(); msg.focus(); });
  });
})();
