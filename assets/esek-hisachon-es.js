// מחשבון "כמה חוסכים בשנה": הנתונים נשארים בדפדפן.
(function () {
  'use strict';
  var L = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2);
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a[data-start]') && window.toolUsed) window.toolUsed('esek_misadot' + (L === 'he' ? '' : '_' + L), { how: 'start' });
  });
  var f = document.getElementById('hs-form'); if (!f) return;
  function n(v) { v = parseFloat(String(v || '').replace(',', '.').replace(/[^\d.]/g, '')); return isFinite(v) ? v : 0; }
  function m(x) { return Math.round(x).toLocaleString('es-ES') + ' ₪'; }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var tot = 0; [].forEach.call(f.querySelectorAll('input[data-m]'), function (i) { tot += n(i.value); });
    var once = n(document.getElementById('hs-once').value) || 290, yr = tot * 12, r = document.getElementById('hs-res');
    r.hidden = false;
    r.innerHTML = tot <= 0 ? '<p>Escriba al menos una suscripción que pague hoy.</p>' :
      '<p>Hoy paga <b>' + m(yr) + '</b> al año.</p><p>Con un pago único de ' + m(once) + ', el ahorro del primer año es de <b>' + m(yr - once) + '</b>, y en cada año siguiente de casi ' + m(yr) + ' (con una renovación opcional de 190 ₪).</p>';
    if (window.toolUsed) window.toolUsed('esek_hisachon' + (L === 'he' ? '' : '_' + L), { action: 'calc' });
  });
})();
