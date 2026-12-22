/* חנוכה תשפ"ז: ספירה לאחור, "הלילה נר X" ובאנר עונתי שנעלם אחרי 13.12.2026 */
(function () {
  var NAMES = ['', 'première', 'deuxième', 'troisième', 'quatrième', 'cinquième', 'sixième', 'septième', 'huitième'];
  var TARGET = Date.UTC(2026, 11, 4, 13, 45); /* 15:45 שעון ישראל, לפני כניסת השבת */
  function ilParts(d) {
    try {
      var f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d).split('-');
      return { y: +f[0], m: +f[1], d: +f[2] };
    } catch (e) { return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() }; }
  }
  function state(now) {
    var p = ilParts(now);
    if (p.y > 2026 || (p.y === 2026 && p.m > 12) || (p.y === 2026 && p.m === 12 && p.d >= 14)) return { k: 'over' };
    if (p.y === 2026 && p.m === 12 && p.d >= 4 && p.d <= 11) return { k: 'night', n: p.d - 3 };
    if (p.y === 2026 && p.m === 12 && (p.d === 12 || p.d === 13)) return { k: 'ninth' };
    return { k: 'before', ms: TARGET - now.getTime() };
  }
  function link(n) { return '/kodesh/chanuka/nerot/#nerot-' + n; }
  function days(ms) { return Math.max(0, Math.ceil(ms / 86400000)); }
  var box = document.getElementById('cd-box'), ban = document.getElementById('cd-banner');
  function render() {
    var s = state(new Date());
    if (box) {
      if (s.k === 'before') {
        var t = Math.max(0, s.ms), d = Math.floor(t / 86400000), h = Math.floor(t % 86400000 / 3600000), m = Math.floor(t % 3600000 / 60000), sec = Math.floor(t % 60000 / 1000);
        box.innerHTML = '<b>Avant l’allumage de la première bougie</b><div class="cd-t" role="timer" aria-live="off"><span><em>' + d + '</em>jours</span><span><em>' + h + '</em>heures</span><span><em>' + m + '</em>minutes</span><span><em>' + sec + '</em>secondes</span></div>' +
          '<p class="cg-st">L’allumage a lieu le vendredi 4 décembre 2026, avant l’entrée de Chabbat. <a class="gold" href="/kodesh/chanuka/nerot/">L’heure exacte pour votre ville</a>.</p>';
      } else if (s.k === 'night') {
        box.innerHTML = '<b>Ce soir : la ' + NAMES[s.n] + ' bougie</b><p>' + (s.n === 1 ? 'Une bougie et le chamach' : s.n + ' bougies et le chamach') + '. <a class="gold" href="' + link(s.n) + '">L’ordre d’allumage et les bénédictions de ce soir</a>.</p>' +
          '<p class="cg-st"><a class="gold" href="/kodesh/chanuka/sipurim/?n=' + s.n + '">L’histoire du soir</a> · <a class="gold" href="/kodesh/chanuka/mischakim/hadlaka/">S’entraîner à l’allumage</a></p>';
      } else if (s.k === 'ninth') {
        box.innerHTML = '<b>Le neuvième jour</b><p>La fête est terminée. <a class="gold" href="/kodesh/chanuka/tshii/">La rubrique du neuvième jour</a>.</p>';
      } else { box.hidden = true; }
    }
    if (ban) {
      var txt = '';
      if (s.k === 'before') txt = '<b>Hanoucca 5787 dans ' + days(s.ms) + ' jours</b> · jeux, bricolages et chants pour la famille →';
      else if (s.k === 'night') txt = '<b>Ce soir, la ' + NAMES[s.n] + ' bougie</b> · l’ordre d’allumage →';
      else if (s.k === 'ninth') txt = '<b>Le neuvième jour</b> · la rubrique et la clôture →';
      if (txt) { ban.innerHTML = txt; ban.href = s.k === 'night' ? link(s.n) : (s.k === 'ninth' ? '/kodesh/chanuka/tshii/' : '/kodesh/chanuka/'); ban.hidden = false; }
      else { ban.hidden = true; }
    }
    if (s.k === 'before' && box) setTimeout(render, 1000);
  }
  if (box || ban) render();
})();
