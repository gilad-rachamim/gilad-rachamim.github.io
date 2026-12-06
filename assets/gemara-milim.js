/* מסע הגמרא – משחק המילים בארמית */
(function () {
  var app = document.getElementById('gm-app'); if (!app || !window.GM) return; var S = GM.S;
  var hud = GM.el('div'); var main = GM.el('div'); app.appendChild(hud); app.appendChild(main); GM.hud(hud);
  var W = [], ch = null, chUsed = false;
  function lvWords(l) { return W.filter(function (w) { return w.level === l; }); }
  function done(l) { var n = 0; for (var u = 0; u < 4; u++) if (S.units['m' + l + 'u' + u]) n++; return n; }
  function unlocked(l) { return l === 1 || done(l - 1) >= 4; }
  function home() {
    var h = '<div class="gm-card"><h2>🗺️ מפת המילים</h2><p>10 שלבים, 4 יחידות בכל שלב. כל יחידה: 6 מילים בארמית מהגמרא, עם משפט אמיתי ומקור. סיימתם שלב – נפתח הבא.</p><div class="gm-map">';
    for (var l = 1; l <= 10; l++) { var d = done(l), un = unlocked(l); h += '<button type="button" class="gm-lv ' + (d >= 4 ? 'done' : un ? 'cur' : 'lock') + '" data-l="' + l + '"' + (un ? '' : ' disabled aria-disabled="true"') + '><b>' + (un ? l : '🔒') + '</b>שלב ' + l + '<small>' + (d >= 4 ? '⭐⭐⭐ הושלם' : un ? d + ' מתוך 4' : 'נעול') + '</small></button>'; }
    h += '</div></div><div class="gm-row"><button class="gm-btn g" id="gm-rev" type="button">🔁 חזרה על מה שטעיתי</button><button class="gm-btn l" id="gm-dic" type="button">📖 המילון שלי</button></div><div class="gm-note" style="text-align:center">' + GM.learned() + ' מילים נלמדו מתוך ' + W.length + '</div>';
    main.innerHTML = h;
    Array.prototype.forEach.call(main.querySelectorAll('.gm-lv'), function (b) { b.onclick = function () { levelView(+b.getAttribute('data-l')); }; });
    GM.$('#gm-rev', main).onclick = review; GM.$('#gm-dic', main).onclick = dict;
  }
  function levelView(l) {
    var h = '<div class="gm-card"><h2>שלב ' + l + '</h2><div class="gm-row">';
    for (var u = 0; u < 4; u++) h += '<button type="button" class="gm-btn' + (S.units['m' + l + 'u' + u] ? ' g' : '') + '" data-u="' + u + '">' + (S.units['m' + l + 'u' + u] ? '✅ ' : '') + 'יחידה ' + (u + 1) + '</button>';
    h += '</div><div class="gm-row"><button class="gm-btn l" id="gm-bk" type="button">← למפה</button></div></div>'; main.innerHTML = h;
    Array.prototype.forEach.call(main.querySelectorAll('[data-u]'), function (b) { b.onclick = function () { unit(l, +b.getAttribute('data-u')); }; });
    GM.$('#gm-bk', main).onclick = home;
  }
  function unit(l, u) {
    var list = lvWords(l).slice(u * 6, u * 6 + 6), pool = W.filter(function (w) { return w.level >= Math.max(1, l - 1) && w.level <= l + 1; }), qs = GM.G.words(list, pool.length > 12 ? pool : W, 6);
    var due = GM.due('w:').filter(function (k) { return list.every(function (w) { return w.w !== k; }); }).slice(0, 2).map(function (k) { return W.filter(function (w) { return w.w === k; })[0]; }).filter(Boolean);
    due.forEach(function (w) { qs.push(GM.G.word(w, pool, 'a2h')); });
    GM.ev('gemara_milim_unit', { level: l, unit: u }); run(qs, { l: l, u: u, mark: true, title: 'יחידת מילים' });
  }
  function run(qs, o) {
    main.innerHTML = ''; var qb = GM.el('div'); main.appendChild(qb);
    GM.quiz(qb, qs, { tool: 'milim', onDone: function (r, end) {
      if (!r.failed && o.mark) { S.units['m' + o.l + 'u' + o.u] = 1; GM.save(); GM.addXp(5, 'milim'); }
      if (o.mark && !r.failed) { var nx = GM.el('button', 'gm-btn g', 'עוד יחידה אחת! ←'); nx.type = 'button'; nx.onclick = function () { var nu = o.u + 1, nl = o.l; if (nu > 3) { nu = 0; nl++; } if (nl > 10 || !unlocked(nl)) return home(); unit(nl, nu); }; end.appendChild(nx); }
      if (!r.failed && o.mark) GM.chEnd(end, 'milim', '/limudim/gemara/milim/', { l: o.l, u: o.u }, r.pc, 'משחק המילים בארמית');
      if (ch && !chUsed) { chUsed = true; GM.chScore(ch, r.pc, end); }
      var again = GM.el('button', 'gm-btn l', r.failed ? 'ניסיון נוסף' : 'לתרגל שוב'); again.type = 'button'; again.onclick = function () { o.mark ? unit(o.l, o.u) : review(); }; end.appendChild(again);
      var bk = GM.el('button', 'gm-btn l', 'למפה'); bk.type = 'button'; bk.onclick = home; end.appendChild(bk);
    } });
  }
  function review() {
    var keys = GM.due('w:'), ws = keys.map(function (k) { return W.filter(function (w) { return w.w === k; })[0]; }).filter(Boolean).slice(0, 8);
    if (!ws.length) { main.insertAdjacentHTML('afterbegin', '<div class="gm-ban">אין כרגע מילים לחזרה. כל מילה שתטעו בה תחזור כאן 👍</div>'); return; }
    run(GM.G.words(ws, W, ws.length), { mark: false });
  }
  function dict() {
    var learned = W.filter(function (w) { return S.srs['w:' + w.w] && S.srs['w:' + w.w].ok > 0; });
    main.innerHTML = '<div class="gm-card gm-dict"><h2>📖 המילון שלי</h2><p>' + learned.length + ' מילים שענית עליהן נכון.</p><input id="gm-fq" placeholder="חיפוש מילה או פירוש" aria-label="חיפוש במילון"><ul id="gm-dl"></ul><div class="gm-row"><button class="gm-btn l" id="gm-bk" type="button">← למפה</button></div></div>';
    function draw() { var q = GM.$('#gm-fq', main).value.trim(); GM.$('#gm-dl', main).innerHTML = learned.filter(function (w) { return !q || w.w.indexOf(q) >= 0 || w.he.indexOf(q) >= 0; }).map(function (w) { return '<li><b lang="arc">' + GM.esc(w.w) + '</b> – ' + GM.esc(w.he) + ' <small>(<a href="' + GM.sefaria(w.src) + '" target="_blank" rel="noopener">' + GM.esc(w.sh) + '</a>)</small></li>'; }).join('') || '<li>עוד אין מילים. התחילו יחידה ראשונה!</li>'; }
    GM.$('#gm-fq', main).oninput = draw; draw(); GM.$('#gm-bk', main).onclick = home;
  }
  GM.load('milim').then(function (d) { W = d; ch = GM.chBanner(app, 'milim'); if (ch && ch.l && ch.u != null) { return unit(ch.l, ch.u); } home(); });
})();
