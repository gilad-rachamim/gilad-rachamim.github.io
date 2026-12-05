/* horut-nose – דפי נושא (התקפי זעם, הרטבת לילה): כל הלוחות בנויים בדף; כאן רק מחליפים גיל ומסכמים סימנים. בלי שרת. */
(function () {
  var root = document.getElementById('hn-tool'); if (!root) return;
  var TOOL = root.getAttribute('data-tool') || 'horut_nose', res = document.getElementById('hn-res'), base = res ? res.innerHTML : '';
  function track(o) { try { if (window.toolUsed) window.toolUsed(TOOL, o); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  root.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-b]'); if (!b) return;
    var n = b.getAttribute('data-b');
    [].forEach.call(root.querySelectorAll('[data-b]'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    [].forEach.call(root.querySelectorAll('[data-p]'), function (p) { p.hidden = p.getAttribute('data-p') !== n; });
    track({ how: 'age', age: b.textContent });
  });
  root.addEventListener('change', function (ev) {
    if (!ev.target.matches('input[data-lvl]') || !res) return;
    var on = [].filter.call(root.querySelectorAll('input[data-lvl]'), function (x) { return x.checked; });
    if (!on.length) { res.innerHTML = base; res.className = 'hn-res'; return; }
    var urgent = on.some(function (x) { return x.getAttribute('data-lvl') === '2'; });
    var h = urgent ? '<p class="hn-v"><b>🔴 פונים לרופא בהקדם.</b> סימנתם סימן שהמקורות מגדירים כדחוף.</p>'
      : '<p class="hn-v"><b>🟡 כדאי לקבוע התייעצות</b> עם רופא הילדים (או אחות טיפת חלב / פסיכולוג ילדים). זה לא אומר שמשהו לא בסדר – רק שכדאי שמישהו יבדוק.</p>';
    h += '<ul>' + on.map(function (x) {
      return '<li>' + esc(x.getAttribute('data-why')) + ' <a class="hg-src" href="' + esc(x.getAttribute('data-src')) + '" target="_blank" rel="noopener">מקור</a></li>';
    }).join('') + '</ul>';
    res.innerHTML = h; res.className = 'hn-res ' + (urgent ? 'hn-red' : 'hn-yel');
    track({ how: 'flags', n: on.length, urgent: urgent ? 1 : 0 });
  });
  document.addEventListener('click', function (ev) { if (ev.target.closest('[data-hn-book]')) track({ how: 'book' }); });
})();
