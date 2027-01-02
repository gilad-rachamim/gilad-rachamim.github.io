// "מפת השיר" בכלי כתיבת המילים: צבע לפי חרוז (2 האותיות האחרונות), וסימון שורה שאורכה חורג מהשאר.
(function () {
  'use strict';
  var EN = typeof document !== 'undefined' && (document.documentElement.lang || '').slice(0, 2) === 'en';
  var HARD = EN ? 'This line will be hard to sing' : 'Ce sera difficile à chanter';
  var TITLE = EN ? 'Song map' : 'Plan de la chanson';
  var SYL = EN ? ' syl.' : ' syll.';
  var RHYME = EN ? 'rhyme ' : 'חרוז ';
  var COLORS = ['232,170,40', '60,150,230', '70,180,90', '220,90,110', '150,110,220', '30,175,175'];
  var ABC = EN ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : 'ABCDEFGHIJKLMNOPQRSTUV';

  // לוגיקה בלבד: כל חלק פעם אחת, לפי סדר השירה
  function build(S, song) {
    var seen = {}, parts = [], all = [];
    (song.order || []).forEach(function (id) {
      var p = S.part(song, id); if (!p || seen[id]) return; seen[id] = 1;
      var lines = p.lines.filter(function (l) { return l.t && l.t.trim() && S.lineSyl(l) > 0; }).map(function (l) {
        var w = EN ? S.lastWord(l.t).toLowerCase().replace(/[^a-z]/g, '') : S.norm(S.lastWord(l.t));
        return { t: l.t.trim(), n: S.lineSyl(l), key: w.length < 2 ? '' : w.slice(-2) };
      });
      if (lines.length) { parts.push({ name: S.partName(song, p), lines: lines }); all = all.concat(lines); }
    });
    var ns = all.map(function (l) { return l.n; }).sort(function (a, b) { return a - b; });
    var m = ns.length ? (ns[(ns.length - 1) >> 1] + ns[ns.length >> 1]) / 2 : 0;
    var count = {}, group = {}, groups = 0;
    all.forEach(function (l) { if (l.key) count[l.key] = (count[l.key] || 0) + 1; });
    all.forEach(function (l) {
      l.group = -1;
      if (l.key && count[l.key] > 1) { if (!(l.key in group)) group[l.key] = groups++; l.group = group[l.key]; }
      l.hard = ns.length > 2 && Math.abs(l.n - m) >= 2;
    });
    return { parts: parts, median: m, groups: groups, hard: all.filter(function (l) { return l.hard; }).length, total: all.length };
  }
  function letter(g) { return ABC.charAt(g % ABC.length); }
  function text(map) {
    return map.parts.map(function (p) {
      return '[' + p.name + ']\n' + p.lines.map(function (l) {
        return l.t + '  (' + l.n + SYL + (l.group < 0 ? '' : ', ' + RHYME + letter(l.group)) + ')' + (l.hard ? ' – ' + HARD : '');
      }).join('\n');
    }).join('\n\n');
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { build: build, text: text, HARD: HARD };
  if (typeof document === 'undefined') return;
  var host = document.getElementById('sm-map'), editor = document.getElementById('sm-parts'), S = window.Shir;
  if (!host || !editor || !S) return;
  var body = document.getElementById('sm-map-body');

  function esc(s) { return S.esc(s); }
  function draw() {
    var map = build(S, S.cur());
    host.hidden = !map.total;
    body.innerHTML = '<p class="hint">' + (map.hard ? (EN ? 'Lines that will be hard to sing: ' : 'Lignes difficiles à chanter : ') + map.hard + '.' : (EN ? 'No lines of unusual length were found.' : 'Aucune ligne de longueur inhabituelle n\'a été trouvée.')) + (EN ? ' Lines with the same color and letter rhyme (roughly).</p>' : ' Les lignes de même couleur et même lettre riment (approximativement).</p>') +
      map.parts.map(function (p) {
        return '<h4 style="margin:.7rem 0 .3rem">' + esc(p.name) + '</h4>' + p.lines.map(function (l) {
          var c = l.group < 0 ? '' : COLORS[l.group % COLORS.length];
          return '<div style="padding:.35rem .6rem;margin:.2rem 0;border-radius:8px;border-inline-start:6px solid ' + (c ? 'rgb(' + c + ')' : 'transparent') + (c ? ';background:rgba(' + c + ',.18)' : '') + '">' +
            esc(l.t) + ' <small>(' + l.n + SYL + (c ? ' · ' + RHYME + letter(l.group) : '') + ')</small>' +
            (l.hard ? '<br><strong>⚠️ ' + HARD + '</strong>' : '') + '</div>';
        }).join('');
      }).join('');
  }

  if (window.HKResult) window.HKResult.bar(document.getElementById('sm-map-bar'), {
    id: 'shir-map', tool: 'shir_milim', title: TITLE,
    text: function () { return TITLE + '\n\n' + text(build(S, S.cur())); },
    sheet: function () { var d = document.createElement('div'); d.innerHTML = '<h1>' + TITLE + '</h1>' + body.innerHTML; return d; }
  });
  // העורך מתעדכן בכל הקלדה, שינוי הברות או החלפת שיר
  if (window.MutationObserver) new MutationObserver(draw).observe(editor, { childList: true, subtree: true });
  draw();
})();
