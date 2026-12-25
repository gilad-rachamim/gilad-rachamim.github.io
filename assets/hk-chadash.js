/* "חדש – לראות דוגמה" בראש דפים ששודרגו: מפעיל את הדוגמה של הכלי עצמו וגולל אליה, או פותח דוגמה כתובה. */
(function () {
  'use strict';
  var d = document, b = d.querySelector('.hk-new button');
  if (!b) return;
  b.addEventListener('click', function () {
    var o = b.dataset, tool = d.body.getAttribute('data-tool');
    try { if (window.kelimEv) window.kelimEv('ux_action', { tool: tool, how: 'new_demo' }); } catch (e) {}
    var ex = d.getElementById('hk-new-ex');
    if (ex) { ex.hidden = !ex.hidden; b.setAttribute('aria-expanded', String(!ex.hidden)); return; }
    var fill = o.fill && d.querySelector(o.fill);
    // לא דורסים טקסט שהמשתמש כבר כתב
    if (fill && !fill.value.trim()) { fill.value = o.text; fill.dispatchEvent(new Event('input', { bubbles: true })); }
    var demo = o.demo && d.querySelector(o.demo), to = d.querySelector(o.to);
    if (demo && !demo.hidden) demo.click();
    setTimeout(function () {
      var t = to && to.getClientRects().length ? to : demo;
      if (!t) return;
      for (var p = t; p; p = p.parentElement) if (p.tagName === 'DETAILS') p.open = true;
      t.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }, 80);
  });
})();
