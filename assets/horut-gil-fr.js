/* horut-gil – מה מצפים בגיל הזה. הדף מגיע בנוי לגיל 4; כאן מחליפים גיל. בלי שרת. */
(function () {
  var root = document.getElementById('hg-tool'); if (!root) return;
  var out = document.getElementById('hg-out'), LS = 'horut_gil_age', data = null, busy = null;
  var AGES = [].map.call(root.querySelectorAll('[data-a]'), function (b) { return b.textContent; });
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get() { if (data) return Promise.resolve(data); if (!busy) busy = fetch('/assets/horut-gil-fr.json').then(function (r) { return r.json(); }).then(function (d) { data = d; return d; }); return busy; }
  function card(it, cur) {
    var h = '<article class="hg-card" id="ex-' + it.id + '"><h3>' + esc(it.h) + '</h3>' +
      '<p class="hg-b"><b>Ce qui agace :</b> ' + esc(it.b) + '</p><p><b>Ce qui est naturel à cet âge :</b> ' + esc(it.n) + '</p>' +
      '<p class="hg-s"><b>Quoi dire à la place :</b> ' + esc(it.s) + '</p><p><b>Que faire :</b> ' + esc(it.d) + '</p>';
    h += it.r <= cur ? '<details class="hg-ready"><summary>✅ Il est prêt – comment l’apprendre en partant de zéro</summary><p>' + esc(it.t) + '</p></details>'
      : '<p class="hg-w"><b>⏳ Vers quand :</b> ' + esc(it.w) + '</p>';
    if (it.src) h += '<a class="hg-src" href="' + esc(it.src) + '" target="_blank" rel="noopener">Source</a>';
    return h + '</article>';
  }
  function view(d, cur) {
    var now = d.items.filter(function (i) { return i.L === cur; }), nw = d.items.filter(function (i) { return i.L < cur && i.r === cur; });
    var h = '<h2 class="hg-title" id="hg-title">' + esc(AGES[cur]) + ' – ce qui est naturel à cet âge (' + now.length + ')</h2>' + now.map(function (i) { return card(i, cur); }).join('');
    if (nw.length) h += '<h2 class="hg-title">Et ce qu’il est prêt à apprendre maintenant (' + nw.length + ')</h2>' + nw.map(function (i) { return card(i, cur); }).join('');
    return h;
  }
  function pick(cur, how) {
    [].forEach.call(root.querySelectorAll('[data-a]'), function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-a') === cur)); });
    get().then(function (d) { out.innerHTML = view(d, cur); }).catch(function () {});
    try { localStorage.setItem(LS, String(cur)); } catch (e) {}
    if (how) try { if (window.toolUsed) window.toolUsed('horut_gil', { how: how, age: AGES[cur] }); } catch (e) {}
  }
  document.addEventListener('click', function (e) { if (e.target.closest('[data-hg-book]')) try { if (window.toolUsed) window.toolUsed('horut_gil', { how: 'book' }); } catch (x) {} });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return;
    pick(+b.getAttribute('data-a'), 'age');
    var t = document.getElementById('hg-lab'); if (t && t.getBoundingClientRect().top < 0) t.scrollIntoView({ behavior: 'smooth' });
  });
  var m = /^#ben-(\d+)$/.exec(location.hash), saved = null;
  try { saved = localStorage.getItem(LS); } catch (e) {}
  var DEF = +(root.getAttribute('data-def') || 4), start = m ? +m[1] : DEF;
  if (start >= 0 && start < AGES.length && start !== DEF) pick(start, '');
})();
