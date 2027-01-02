// מחולל פרומפטים: טופס ← פרומפט מוכן להעתקה; ספרייה עם חיפוש והעתקה; בודק פרומפטים. הכול בדפדפן, בלי שרת.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var cfgEl = $('pg-cfg');
  var cfg = null;
  try { cfg = cfgEl ? JSON.parse(cfgEl.textContent) : null; } catch (e) { cfg = null; }
  var TOOL = cfg ? cfg.tool : 'prompts_muchanim';
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }

  function copy(text, btn, label) {
    function ok() { if (btn) { var o = label || btn.textContent; btn.textContent = 'Скопировано ✓'; setTimeout(function () { btn.textContent = o; }, 1800); } }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok, function () { fallback(text); ok(); });
    } else { fallback(text); ok(); }
  }
  function fallback(text) {
    var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} document.body.removeChild(t);
  }

  // ---- מחולל ----
  var form = $('pg-form'), out = $('pg-out');
  if (form && out && cfg && cfg.tpl) {
    var touched = false;
    var render = function () {
      var v = {};
      cfg.fields.forEach(function (k) { var el = form.elements[k]; v[k] = el ? el.value.trim() : ''; });
      var lines = cfg.tpl.split('\n').filter(function (ln) {
        var m = ln.match(/\{\{(\w+)\}\}/g) || [];
        return !m.some(function (x) { return !v[x.slice(2, -2)]; });
      }).map(function (ln) { return ln.replace(/\{\{(\w+)\}\}/g, function (_, k) { return v[k]; }); });
      out.textContent = lines.join('\n');
      var q = encodeURIComponent(out.textContent);
      var g = $('pg-gpt'), c = $('pg-claude'), w = $('pg-wa');
      if (g) g.href = 'https://chatgpt.com/?q=' + q;
      if (c) c.href = 'https://claude.ai/new?q=' + q;
      if (w) w.href = 'https://wa.me/?text=' + q;
    };
    form.addEventListener('input', function () {
      if (!touched) { touched = true; var d = $('pg-demo'); if (d) d.hidden = true; used('edit'); }
      render();
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    render();
    var cb = $('pg-copy');
    if (cb) cb.addEventListener('click', function () { copy(out.textContent, cb, 'Скопировать промпт'); used('copy'); });
    ['pg-gpt', 'pg-claude', 'pg-wa'].forEach(function (id) { var a = $(id); if (a) a.addEventListener('click', function () { used(id.slice(3)); }); });
  }

  // ---- ספרייה ----
  var items = document.querySelectorAll('.pg-item');
  if (items.length) {
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-copy]'); if (!b) return;
      var pre = b.parentNode.querySelector('pre');
      copy(pre.textContent, b, 'Скопировать'); used('copy');
    });
    var q = $('pg-q');
    if (q) q.addEventListener('input', function () {
      var s = q.value.trim().toLowerCase(); var n = 0;
      items.forEach(function (it) { var hit = !s || it.getAttribute('data-s').toLowerCase().indexOf(s) > -1; it.hidden = !hit; if (hit) n++; });
      document.querySelectorAll('.pg-cat').forEach(function (c) { c.hidden = !c.querySelector('.pg-item:not([hidden])'); });
      if (s && n === 0 && window.toolUsed) window.toolUsed(TOOL, { how: 'search_empty' });
    });
  }

  // ---- בודק ----
  var go = $('pg-go'), inp = $('pg-in'), res = $('pg-res');
  if (go && inp && res && cfg && cfg.checks) {
    var run = function () {
      var t = inp.value; var hit = 0;
      cfg.checks.forEach(function (c) {
        var li = res.querySelector('[data-k="' + c[0] + '"]');
        var ok = new RegExp(c[2]).test(t);
        if (ok) hit++;
        li.className = ok ? 'ok' : 'miss';
        li.setAttribute('data-st', ok ? '✓ есть' : '✗ не хватает');
      });
      var s = $('pg-score'); if (!s) { s = document.createElement('p'); s.id = 'pg-score'; s.className = 'pg-score'; res.parentNode.insertBefore(s, res); }
      s.textContent = 'Найдено ' + hit + ' из ' + cfg.checks.length + ' элементов. Это грубая оценка по частым словам, а не окончательная оценка.';
      used('check');
    };
    go.addEventListener('click', run);
  }
})();
