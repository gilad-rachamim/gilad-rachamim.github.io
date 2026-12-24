// מחשבון "כמה חוסכים בשנה": הנתונים נשארים בדפדפן.
(function () {
  'use strict';
  var L = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2);
  function t(d) { return d[L] || d.he; }
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a[data-start]') && window.toolUsed) window.toolUsed('esek_misadot' + (L === 'he' ? '' : '_' + L), { how: 'start' });
  });
  var f = document.getElementById('hs-form'); if (!f) return;
  function n(v) { v = parseFloat(String(v || '').replace(',', '.').replace(/[^\d.]/g, '')); return isFinite(v) ? v : 0; }
  function m(x) { return Math.round(x).toLocaleString(L === 'fr' ? 'fr-FR' : 'ru-RU') + ' ₪'; }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var tot = 0; [].forEach.call(f.querySelectorAll('input[data-m]'), function (i) { tot += n(i.value); });
    var once = n(document.getElementById('hs-once').value) || 290, yr = tot * 12, r = document.getElementById('hs-res');
    r.hidden = false;
    r.innerHTML = tot <= 0 ? t({ he: '<p>Укажите хотя бы одну подписку, за которую вы сейчас платите.</p>', fr: '<p>Indiquez au moins un abonnement que vous payez aujourd’hui.</p>' }) :
      t({ he: '<p>Сейчас вы платите <b>' + m(yr) + '</b> в год.</p><p>При разовом платеже ' + m(once) + ' экономия за первый год составит <b>' + m(yr - once) + '</b>, а в каждый следующий год почти ' + m(yr) + ' (с необязательным продлением за 190 ₪).</p>', fr: '<p>Aujourd’hui, vous payez <b>' + m(yr) + '</b> par an.</p><p>Avec un paiement unique de ' + m(once) + ', l’économie la première année est de <b>' + m(yr - once) + '</b>, et chaque année suivante de près de ' + m(yr) + ' (avec un renouvellement facultatif de 190 ₪).</p>' });
    if (window.toolUsed) window.toolUsed('esek_hisachon' + (L === 'he' ? '' : '_' + L), { action: 'calc' });
  });
})();
