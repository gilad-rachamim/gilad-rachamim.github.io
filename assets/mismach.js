// מנוע משותף למחוללי המסמכים (/kelim/mismach/...): טופס -> מסמך חי -> הדפסה/PDF, וורד (assets/docx.js), העתקה.
// כל דף טוען קודם קובץ תבנית שמגדיר window.MD_TPL = {tool, file, build(v) -> {title, blocks, warn}}.
// בלוק: {h} כותרת סעיף | {p} פסקה | {n} סעיף ממוספר | {sub} תת-סעיף | {sig: [[תפקיד, שם], ...]} חתימות.
// הכול בדפדפן: שום פרט לא נשלח לשרת ולא נשמר.
(function () {
  'use strict';
  var T = window.MD_TPL, f = document.getElementById('md-form'), out = document.getElementById('md-doc'),
    wv = document.getElementById('md-warn'), msg = document.getElementById('md-msg');
  if (!T || !f || !out) return;
  var BL = '_______________';
  function vals() {
    var v = {};
    [].forEach.call(f.elements, function (el) {
      if (!el.name) return;
      if (el.type === 'checkbox') v[el.name] = el.checked;
      else if (el.type === 'radio') { if (el.checked) v[el.name] = el.value; }
      else v[el.name] = (el.value || '').trim();
    });
    v.or = function (k, d) { return v[k] || (d == null ? BL : d); };
    return v;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var cur = null;
  function render() {
    var d; try { d = T.build(vals()); } catch (e) { out.textContent = 'שגיאה ביצירת המסמך: ' + e.message; return; }
    cur = d; var n = 0, h = '<h3 class="md-title">' + esc(d.title) + '</h3>';
    d.blocks.forEach(function (b) {
      if (b.h) h += '<h4>' + esc(b.h) + '</h4>';
      else if (b.n) { n++; b._n = n; h += '<p class="md-n"><b>' + n + '.</b> ' + esc(b.n) + '</p>'; }
      else if (b.sub) h += '<p class="md-sub">' + esc(b.sub) + '</p>';
      else if (b.sig) h += '<div class="md-sig">' + b.sig.map(function (s) { return '<div><span class="md-line"></span><b>' + esc(s[0]) + '</b><span>' + esc(s[1] || '') + '</span></div>'; }).join('') + '</div>';
      else if (b.rows) h += '<div class="md-tw"><table class="md-t"><thead><tr>' + b.rows[0].map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + b.rows.slice(1).map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
      else if (b.p) h += '<p' + (b.c ? ' class="md-c"' : '') + '>' + esc(b.p) + '</p>';
    });
    out.innerHTML = h;
    if (wv) {
      var w = d.warn || [];
      wv.hidden = !w.length;
      wv.innerHTML = w.length ? '<b>⚠️ שימו לב לפני שחותמים:</b><ul>' + w.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '';
    }
  }
  function text() {
    var n = 0, L = [cur.title, ''];
    cur.blocks.forEach(function (b) {
      if (b.h) L.push('', b.h);
      else if (b.n) { n++; L.push(n + '. ' + b.n); }
      else if (b.sub) L.push('   ' + b.sub);
      else if (b.sig) L.push('', b.sig.map(function (s) { return s[0] + ': ' + BL + (s[1] ? ' (' + s[1] + ')' : ''); }).join('\n'));
      else if (b.rows) b.rows.forEach(function (r) { L.push(r.join(' | ')); });
      else if (b.p) L.push(b.p);
    });
    return L.join('\n');
  }
  function track(a) { try { if (window.gtag) window.gtag('event', 'tool_action', { tool: T.tool, action: a }); } catch (e) {} }
  function say(t) { if (msg) { msg.textContent = t; setTimeout(function () { if (msg.textContent === t) msg.textContent = ''; }, 4000); } }
  function fname() { return (T.file || 'מסמך') + '.docx'; }
  function word() {
    var go = function () {
      var n = 0, B = [{ t: cur.title, size: 32, bold: true, align: 'center', after: 240 }];
      cur.blocks.forEach(function (b) {
        if (b.h) B.push({ t: b.h, bold: true, size: 26, after: 80 });
        else if (b.n) { n++; B.push({ t: n + '. ' + b.n }); }
        else if (b.sub) B.push({ t: '    ' + b.sub });
        else if (b.sig) { B.push({ t: ' ', after: 240 }); B.push({ rows: [b.sig.map(function (s) { return s[0]; }), b.sig.map(function () { return '\n\n' + BL; }), b.sig.map(function (s) { return s[1] || ''; })] }); }
        else if (b.rows) B.push({ rows: b.rows });
        else if (b.p) B.push({ t: b.p, align: b.c ? 'center' : null });
      });
      var blob = window.kelimDocx(B, { rtl: true }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = fname(); document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      say('✅ קובץ הוורד ירד: ' + fname()); track('word');
    };
    if (window.kelimDocx) return go();
    var s = document.createElement('script'); s.src = '/assets/docx.js'; s.onload = go; s.onerror = function () { say('לא הצלחנו לטעון את יצירת קובץ הוורד. נסו שוב.'); }; document.head.appendChild(s);
  }
  f.addEventListener('input', render); f.addEventListener('change', render);
  f.addEventListener('submit', function (e) { e.preventDefault(); });
  var q = function (id, fn) { var b = document.getElementById(id); if (b) b.addEventListener('click', fn); };
  q('md-print', function () { track('print'); window.print(); });
  q('md-word', word);
  q('md-copy', function () {
    var t = text(), ok = function () { say('✅ הטקסט הועתק – אפשר להדביק בוואטסאפ, במייל או בוורד'); track('copy'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { say('ההעתקה נחסמה בדפדפן. סמנו את הטקסט במסמך והעתיקו ידנית.'); });
    else say('ההעתקה לא נתמכת בדפדפן הזה. סמנו את הטקסט במסמך והעתיקו ידנית.');
  });
  q('md-clear', function () {
    [].forEach.call(f.elements, function (el) {
      if (el.type === 'text' || el.type === 'number' || el.type === 'date' || el.tagName === 'TEXTAREA') el.value = '';
    });
    render(); say('הדוגמה נוקתה – ממלאים את הפרטים שלכם'); track('clear');
    var first = f.querySelector('input[type=text]'); if (first) first.focus();
  });
  render();
  window.mdRender = render;
})();
