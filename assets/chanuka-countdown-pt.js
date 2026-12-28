/* חנוכה תשפ"ז: ספירה לאחור, "הלילה נר X" ובאנר עונתי שנעלם אחרי 13.12.2026 */
(function () {
  var NAMES = ['', 'primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta', 'séptima', 'octava'];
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
        box.innerHTML = '<b>Antes de acender a primeira vela</b><div class="cd-t" role="timer" aria-live="off"><span><em>' + d + '</em>dias</span><span><em>' + h + '</em>horas</span><span><em>' + m + '</em>minutos</span><span><em>' + sec + '</em>segundos</span></div>' +
          '<p class="cg-st">O acendimento é na sexta-feira, 4 de dezembro de 2026, antes da entrada do Shabat. <a class="gold" href="/kodesh/chanuka/nerot/">O horário exato para a sua cidade</a>.</p>';
      } else if (s.k === 'night') {
        box.innerHTML = '<b>Esta noite: a ' + NAMES[s.n] + ' vela</b><p>' + (s.n === 1 ? 'Uma vela e o shamash' : s.n + ' velas e o shamash') + '. <a class="gold" href="' + link(s.n) + '">A ordem do acendimento e as brachot desta noite</a>.</p>' +
          '<p class="cg-st"><a class="gold" href="/kodesh/chanuka/sipurim/?n=' + s.n + '">A história da noite</a> · <a class="gold" href="/kodesh/chanuka/mischakim/hadlaka/">Praticar o acendimento</a></p>';
      } else if (s.k === 'ninth') {
        box.innerHTML = '<b>O nono dia</b><p>A festa terminou. <a class="gold" href="/kodesh/chanuka/tshii/">A seção do nono dia</a>.</p>';
      } else { box.hidden = true; }
    }
    if (ban) {
      var txt = '';
      if (s.k === 'before') txt = '<b>Chanucá 5787 em ' + days(s.ms) + ' dias</b> · jogos, artesanato e canções para a família →';
      else if (s.k === 'night') txt = '<b>Esta noite, a ' + NAMES[s.n] + ' vela</b> · a ordem do acendimento →';
      else if (s.k === 'ninth') txt = '<b>O nono dia</b> · a seção e o encerramento →';
      if (txt) { ban.innerHTML = txt; ban.href = s.k === 'night' ? link(s.n) : (s.k === 'ninth' ? '/kodesh/chanuka/tshii/' : '/kodesh/chanuka/'); ban.hidden = false; }
      else { ban.hidden = true; }
    }
    if (s.k === 'before' && box) setTimeout(render, 1000);
  }
  if (box || ban) render();
})();
