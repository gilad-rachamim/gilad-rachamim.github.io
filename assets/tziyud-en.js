// רשימת ציוד דת לשטח: סימונים ופריטים אישיים נשמרים בטלפון (localStorage), שיתוף בווטסאפ.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var box = $('tz-list');
  if (!box) return;
  var LG = (document.documentElement.lang || 'he').slice(0, 2);
  var TX = {
    he: { mine: 'My own items', of: ' of ', del: 'Delete', miss: 'Still missing (', reset: 'Clear all the ticks? The items you added will stay.' },
    en: { mine: 'My own items', of: ' of ', del: 'Delete', miss: 'Still missing (', reset: 'Clear all the ticks? The items you added will stay.' },
    fr: { mine: 'Mes points', of: ' sur ', del: 'Supprimer', miss: 'Ce qui me reste (', reset: 'Effacer toutes les coches ? Les points que vous avez ajoutés resteront.' },
    ru: { mine: 'Мои пункты', of: ' из ', del: 'Удалить', miss: 'Что ещё осталось (', reset: 'Снять все отметки? Добавленные вами пункты останутся.' }
  };
  var T = TX[LG] || TX.he;
  // דף אחר יכול לתת רשימה משלו: <script type="application/json" id="tz-data">, ו-data-key / data-title / data-tool על #tz-list
  var KEY = box.getAttribute('data-key') || 'kodesh-tziyud', TITLE = box.getAttribute('data-title') || 'Field religious gear list', TOOL = box.getAttribute('data-tool') || 'tziyud';
  var UNIT = box.getAttribute('data-unit') || 'packed', DONE = box.getAttribute('data-done') || 'All packed ✓ Go in peace';
  var GROUPS = [
    ['Prayer', [
      ['tfilin', 'Tefillin', 'In a waterproof bag'], ['tzitzit', 'Tzitzit (tallit katan) + a spare pair'], ['talit', 'Tallit'],
      ['kipa', 'Kippah + a spare kippah', 'Also a cap that covers your head'], ['sidur', 'Pocket siddur'], ['tehilim', 'Pocket Tehillim (Psalms)'],
      ['tfiladerech', 'Traveler\'s Prayer sheet', 'You can print it with the "Soldier\'s sheet" tool']]],
    ['Shabbat in the field', [
      ['nerot', 'Shabbat candles + matches', 'Wind-resistant candles in glass cups'], ['yayin', 'Grape juice or wine for Kiddush'], ['kos', 'Kiddush cup'],
      ['lechem', 'Two challot or rolls (lechem mishneh)'], ['havdala', 'Havdalah candle and spices'], ['shaon', 'Regular wristwatch', 'So you don\'t need a phone to know the time on Shabbat'],
      ['ochel', 'Ready food for Shabbat', 'No cooking needed on Shabbat'], ['panas', 'A flashlight left on from before Shabbat, or a glow stick']]],
    ['Kashrut', [
      ['manot', 'Combat rations / food with a recognized kosher certification'], ['kelim', 'Disposable tableware', 'Plates, cups and cutlery'], ['netila', 'Cup for washing hands'],
      ['bracha', 'Pocket bentcher / Birkat Hamazon']]],
    ['Study and inspiration', [
      ['sefer', 'A small book to study', 'Mishnah, Chumash or a halacha book'], ['alon', 'Shabbat leaflets to hand out'], ['tzedaka', 'Coins for tzedakah']]]
  ];
  var custom = document.getElementById('tz-data');
  if (custom) try { GROUPS = JSON.parse(custom.textContent); } catch (e) {}
  var st = { on: {}, mine: [] };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) { st.on = sv.on || {}; st.mine = sv.mine || []; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function all() {
    var g = GROUPS.map(function (x) { return [x[0], x[1].map(function (i) { return { id: i[0], name: i[1], note: i[2] || '' }; })]; });
    if (st.mine.length) g.push([T.mine, st.mine.map(function (m) { return { id: m.id, name: m.name, note: '', mine: 1 }; })]);
    return g;
  }
  function li(i) {
    return '<li><label><input type="checkbox" data-id="' + i.id + '"' + (st.on[i.id] ? ' checked' : '') + '><span>' + esc(i.name) + (i.note ? '<small>' + esc(i.note) + '</small>' : '') + '</span>' +
      (i.mine ? '<button class="x" type="button" data-del="' + i.id + '" aria-label="' + T.del + '">×</button>' : '<i></i>') + '</label></li>';
  }
  function draw() {
    box.innerHTML = all().map(function (g) {
      var n = g[1].filter(function (i) { return st.on[i.id]; }).length;
      return '<div class="tz-g"><h2>' + g[0] + ' <small>' + n + '/' + g[1].length + '</small></h2><ul class="tz">' + g[1].map(li).join('') + '</ul></div>';
    }).join('');
    meter();
  }
  function items() { return all().reduce(function (a, g) { return a.concat(g[1]); }, []); }
  function meter() {
    var it = items(), n = it.filter(function (i) { return st.on[i.id]; }).length;
    $('tz-bar').style.width = (it.length ? n / it.length * 100 : 0) + '%';
    $('tz-txt').textContent = n === it.length && n ? DONE : n + T.of + it.length + ' ' + UNIT;
    var link = '\n\n' + location.origin + location.pathname;
    var miss = all().map(function (g) { var m = g[1].filter(function (i) { return !st.on[i.id]; }); return m.length ? '*' + g[0] + '*\n' + m.map(function (i) { return '▫️ ' + i.name; }).join('\n') : ''; }).filter(Boolean).join('\n\n');
    var full = all().map(function (g) { return '*' + g[0] + '*\n' + g[1].map(function (i) { return '▫️ ' + i.name; }).join('\n'); }).join('\n\n');
    $('tz-wa-miss').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent((miss ? T.miss + TITLE + '):\n\n' + miss : DONE) + link);
    $('tz-wa-all').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(TITLE + ':\n\n' + full + '\n\n' + (box.getAttribute('data-mark') || 'Tick on your phone what is packed:') + link);
  }
  box.addEventListener('change', function (e) {
    var id = e.target.getAttribute('data-id'); if (!id) return;
    if (e.target.checked) st.on[id] = 1; else delete st.on[id];
    save(); draw();
    if (window.toolUsed && !used) { used = 1; window.toolUsed(TOOL, { how: 'check' }); }
  });
  var used = 0;
  box.addEventListener('click', function (e) {
    var d = e.target.closest('[data-del]'); if (!d) return;
    e.preventDefault();
    var id = d.getAttribute('data-del');
    st.mine = st.mine.filter(function (m) { return m.id !== id; }); delete st.on[id]; save(); draw();
  });
  $('tz-add').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('tz-new').value.trim(); if (!v) return;
    st.mine.push({ id: 'm' + Date.now(), name: v }); $('tz-new').value = ''; save(); draw();
  });
  $('tz-reset').addEventListener('click', function () { if (confirm(T.reset)) { st.on = {}; save(); draw(); } });
  ['tz-wa-miss', 'tz-wa-all'].forEach(function (id) { $(id).addEventListener('click', function () { if (window.toolUsed) window.toolUsed(TOOL, { how: id }); }); });
  draw();
})();
