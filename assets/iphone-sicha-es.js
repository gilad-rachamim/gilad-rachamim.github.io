/* Call recording page: method picker + on-device summary and calendar reminders from a transcript.
   The transcript itself comes from the shared tamlul engine (/assets/tamlul.js). Summary and dates
   are computed here, in the browser; nothing from this file is sent to any server. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var IOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  var done = {};
  function used(a) { if (done[a]) return; done[a] = 1; try { if (window.toolUsed) window.toolUsed('iphone_hakltat_sichot', { how: a }); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- 1. method picker ---------- */
  var M = {
    ios18: '<h3>📱 iPhone con iOS 18.1 o posterior: grabación integrada</h3><ol class="ip-steps">' +
      '<li>Durante la llamada, toque <b>Más</b> y luego <b>Grabar llamada</b>.</li>' +
      '<li>Las dos personas escuchan un aviso de voz que indica que la llamada se está grabando. Apple lo diseñó así y el aviso no se puede desactivar.</li>' +
      '<li>Para detener: <b>Detener</b>, o simplemente termine la llamada. La grabación se guarda en <b>Notas</b>, en la carpeta <b>Grabaciones de llamadas</b>.</li>' +
      '<li>Para transcribir en hebreo: abra la nota, toque la grabación y, en su menú, guarde el audio en <b>Archivos</b>. Después, aquí abajo: <b>elegir un archivo</b>.</li></ol>' +
      '<p class="ip-why">La transcripción y el resumen de Apple solo funcionan en algunos idiomas, y el hebreo no es uno de ellos. Por eso, suba el archivo aquí. Los nombres de los menús pueden variar un poco según la versión.</p>',
    iosold: '<h3>📱 iPhone con iOS anterior a 18.1: no tiene botón para grabar</h3><ol class="ip-steps">' +
      '<li>Si puede, actualice: <b>Configuración</b> ← <b>General</b> ← <b>Actualización de software</b>. La grabación viene integrada a partir de iOS 18.1.</li>' +
      '<li>¿No puede actualizar? Grabe con un segundo aparato, con el método «No tengo grabadora» (botón de arriba).</li>' +
      '<li>Las aplicaciones «grabadora de llamadas» de la tienda suelen usar una llamada en conferencia con su servidor, y la mayoría son de pago. Aquí es gratis.</li></ol>',
    samsung: '<h3>🤖 Samsung Galaxy: grabación en la aplicación Teléfono</h3><ol class="ip-steps">' +
      '<li>Durante la llamada, toque <b>⋮</b> (tres puntos) y elija <b>Grabar llamada</b>.</li>' +
      '<li>Para grabar automáticamente cada llamada: aplicación <b>Teléfono</b> ← <b>⋮</b> ← <b>Ajustes</b> ← <b>Grabación de llamadas</b>.</li>' +
      '<li>Las grabaciones están en la aplicación <b>Mis archivos</b>, en la carpeta de grabaciones. Elija el archivo aquí abajo.</li></ol>' +
      '<p class="ip-why">Los nombres pueden variar un poco según el modelo y la versión.</p>',
    android: '<h3>🤖 Otro Android (Xiaomi, Pixel, Huawei, etc.)</h3><ol class="ip-steps">' +
      '<li>Durante una llamada, busque un botón <b>Grabar</b> o, en los ajustes de la aplicación Teléfono, <b>Grabación de llamadas</b>.</li>' +
      '<li>En la aplicación Teléfono de Google, la grabación solo existe en algunos países, y la otra persona escucha un aviso.</li>' +
      '<li>¿No hay botón? Grabe con un segundo aparato, con el método «No tengo grabadora».</li></ol>',
    none: '<h3>🎙 No tengo grabadora de llamadas: grabe aquí, con un segundo aparato</h3><ol class="ip-steps">' +
      '<li>Abra esta página en <b>otro</b> aparato: computadora, tableta o el celular de un familiar.</li>' +
      '<li>En el teléfono con el que habla, active el <b>altavoz</b> y colóquelo cerca del segundo aparato.</li>' +
      '<li>En el segundo aparato, toque abajo <b>Grabar ahora</b>. Al terminar la llamada, detenga la grabación: la transcripción comienza sola.</li></ol>' +
      '<p class="ip-why">¿Por qué un segundo aparato? Durante una llamada, ni el iPhone ni Android permiten que un sitio web u otra aplicación use el micrófono. Es una protección del sistema. Y, por supuesto: avise a la otra persona que está grabando.</p>'
  };
  var pick = $('ip-pick'), out = $('ip-how');
  if (pick && out) {
    pick.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]'); if (!b) return;
      pick.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      out.innerHTML = M[b.getAttribute('data-k')]; out.hidden = false; used('pick_' + b.getAttribute('data-k'));
    });
    var guess = IOS ? (/OS (1[89]|[2-9]\d)_/.test(navigator.userAgent) ? 'ios18' : 'iosold') : /SM-|Samsung/i.test(navigator.userAgent) ? 'samsung' : /android/i.test(navigator.userAgent) ? 'android' : '';
    if (guess) { var g = pick.querySelector('[data-k="' + guess + '"]'); if (g) { g.setAttribute('aria-pressed', 'true'); out.innerHTML = M[guess]; out.hidden = false; } }
  }

  /* ---------- 2–4. summary, dates, calendar: shared in /assets/sicha-core.js ---------- */
  var C = window.SichaCore;
  if (!C) return;
  var summarize = C.summarize, findDates = C.findDates, gcal = C.gcal;
  var CAL = { prodid: 'iphone-sicha', desc: 'Fragmento de una llamada grabada. hakelim.com/kelim/iphone/hakltat-sichot/' };
  function ics(items) { return C.ics(items, CAL); }
  function download(items) { C.download(items, CAL); }
  var ymd = C.ymd;

  /* ---------- 5. wiring ---------- */
  var box = $('ip-sum'), src = $('ip-paste'), reminders = [];
  if (!box) return;
  function rowHtml(it, i) {
    return '<li data-i="' + i + '"><div style="flex:1"><div class="ip-field"><label for="ipr-t' + i + '">Para no olvidar</label><input id="ipr-t' + i + '" data-f="title" value="' + esc(it.title) + '"></div>' +
      '<div style="display:flex;gap:.5rem;flex-wrap:wrap"><div class="ip-field"><label for="ipr-d' + i + '">Fecha</label><input type="date" id="ipr-d' + i + '" data-f="date" value="' + it.date + '"></div>' +
      '<div class="ip-field"><label for="ipr-h' + i + '">Hora</label><input type="time" id="ipr-h' + i + '" data-f="time" value="' + it.time + '"></div></div>' +
      '<div class="actions" style="margin-top:.3rem"><button class="btn btn-line btn-sm" type="button" data-one>📅 Calendario del celular</button><a class="btn btn-line btn-sm" data-g href="#" target="_blank" rel="noopener">Google Calendar</a><button class="btn btn-line btn-sm" type="button" data-del aria-label="Eliminar el recordatorio">🗑</button></div></div></li>';
  }
  function drawRem() {
    var ul = $('ip-rem'); ul.innerHTML = reminders.map(rowHtml).join('');
    $('ip-rem-none').hidden = reminders.length > 0; $('ip-rem-all').hidden = reminders.length < 2;
  }
  function analyze(t) {
    t = (t || '').trim(); if (t.length < 40) return;
    var sum = summarize(t);
    $('ip-sum-list').innerHTML = sum.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') || '<li>La grabación es demasiado corta para resumirla.</li>';
    reminders = findDates(t); drawRem(); box.hidden = false; used('summary');
  }
  var tx = $('tl-text');
  if (tx && window.MutationObserver) {
    var tm; new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(function () { analyze(tx.innerText); }, 400); }).observe(tx, { childList: true, subtree: true, characterData: true });
  }
  $('ip-paste-go').addEventListener('click', function () { analyze(src.value); if (!box.hidden) box.scrollIntoView({ behavior: 'smooth', block: 'start' }); used('paste'); });
  $('ip-rem').addEventListener('input', function (e) {
    var li = e.target.closest('li[data-i]'), f = e.target.getAttribute('data-f'); if (li && f) reminders[+li.getAttribute('data-i')][f] = e.target.value;
  });
  $('ip-rem').addEventListener('click', function (e) {
    var li = e.target.closest('li[data-i]'); if (!li) return; var i = +li.getAttribute('data-i');
    if (e.target.closest('[data-one]')) { download([reminders[i]]); used('ics'); }
    else if (e.target.closest('[data-g]')) { e.target.closest('[data-g]').href = gcal(reminders[i]); used('gcal'); }
    else if (e.target.closest('[data-del]')) { reminders.splice(i, 1); drawRem(); }
  });
  $('ip-rem-add').addEventListener('click', function () {
    var d = new Date(); d.setDate(d.getDate() + 1); reminders.push({ title: '', date: ymd(d), time: '09:00' }); drawRem();
    var last = $('ipr-t' + (reminders.length - 1)); if (last) last.focus();
  });
  $('ip-rem-all').addEventListener('click', function () { download(reminders); used('ics_all'); });
  function sumText() { return 'Resumen de la conversación:\n' + Array.prototype.map.call($('ip-sum-list').querySelectorAll('li'), function (li) { return '• ' + li.textContent; }).join('\n'); }
  $('ip-sum-copy').addEventListener('click', function () {
    var b = this; (navigator.clipboard ? navigator.clipboard.writeText(sumText()) : Promise.reject()).then(function () { b.textContent = '✓ Copiado'; setTimeout(function () { b.textContent = 'Copiar el resumen'; }, 1800); }).catch(function () {});
    used('copy');
  });
  $('ip-sum-wa').addEventListener('click', function () { this.href = 'https://wa.me/?text=' + encodeURIComponent(sumText()); used('wa'); });
  window.__ipSicha = { summarize: summarize, findDates: findDates, ics: ics };
})();
