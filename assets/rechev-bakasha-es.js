// שאלון מונע-נתונים: מפיק בקשה / דף סיכום מסודר. הכול נשמר רק בטלפון.
(function () {
  'use strict';
  var box = document.getElementById('rb');
  var data = document.getElementById('rb-data');
  if (!box || !data) return;
  var C = JSON.parse(data.textContent), KEY = C.key, st = {}, used = 0;
  var LG = (document.documentElement.lang || 'he').slice(0, 2);
  var TX = {
    es: { pick: 'Elija…', demo: '(Ejemplo: complete el formulario de arriba y el texto se actualiza)', guard: 'Complete primero al menos un campo, para no enviar el ejemplo.', copied: 'Copiado ✓', clear: '¿Borrar todo lo que escribió aquí?' },
    he: { pick: 'Choisissez…', demo: '(Exemple : remplissez ci-dessus et le texte se met à jour)', guard: 'Remplissez d’abord au moins un champ, pour ne pas envoyer l’exemple.', copied: 'Copié ✓', clear: 'Effacer tout ce que vous avez rempli ici ?' },
    en: { pick: 'Choose…', demo: '(Example – fill in the form above and the text updates)', guard: 'Fill in at least one field first, so the example is not sent.', copied: 'Copied ✓', clear: 'Clear everything you filled in here?' },
    fr: { pick: 'Choisissez…', demo: '(Exemple – remplissez le formulaire ci-dessus et le texte se met à jour)', guard: 'Remplissez d’abord au moins un champ, pour ne pas envoyer l’exemple.', copied: 'Copié ✓', clear: 'Effacer tout ce que vous avez saisi ici ?' },
    ru: { pick: 'Выберите…', demo: '(Пример – заполните форму выше, и текст обновится)', guard: 'Сначала заполните хотя бы одно поле, чтобы не отправить пример.', copied: 'Скопировано ✓', clear: 'Очистить всё, что вы здесь заполнили?' }
  };
  var T = TX[LG] || TX.he;
  try { st = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { st = {}; }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function field(f) {
    var id = f[0], label = f[1], type = f[2], opts = f[3] || [], v = st[id] || '';
    if (type === 'multi') {
      var on = st[id] || [];
      return '<div class="f"><span>' + esc(label) + '</span><div class="opts">' + opts.map(function (o) {
        return '<label><input type="checkbox" data-id="' + id + '" data-multi="1" value="' + esc(o) + '"' + (on.indexOf(o) > -1 ? ' checked' : '') + '>' + esc(o) + '</label>';
      }).join('') + '</div></div>';
    }
    var inner = type === 'select'
      ? '<select data-id="' + id + '"><option value="">' + T.pick + '</option>' + opts.map(function (o) { return '<option' + (v === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>'
      : type === 'area'
        ? '<textarea rows="3" data-id="' + id + '" placeholder="' + esc(opts[0] || '') + '">' + esc(v) + '</textarea>'
        : '<input type="text" data-id="' + id + '" value="' + esc(v) + '" placeholder="' + esc(opts[0] || '') + '">';
    return '<label class="f"><span>' + esc(label) + '</span>' + inner + '</label>';
  }
  box.innerHTML = C.sections.map(function (s) { return '<fieldset><legend>' + esc(s[0]) + '</legend>' + s[1].map(field).join('') + '</fieldset>'; }).join('');
  function filled() { return Object.keys(st).some(function (k) { return st[k] && st[k].length; }); }
  function text() {
    var demo = !filled(), v = demo ? C.example : st, out = [];
    if (demo) out.push(T.demo);
    out.push('*' + C.title + '*', C.intro);
    C.sections.forEach(function (s) {
      var rows = s[1].map(function (f) {
        var x = v[f[0]]; if (Array.isArray(x)) x = x.join(', ');
        return x ? '• ' + f[1] + ': ' + x : '';
      }).filter(Boolean);
      if (rows.length) out.push('\n*' + s[0] + '*\n' + rows.join('\n'));
    });
    if (C.asks) out.push('\n*' + C.asksTitle + '*\n' + C.asks.map(function (a, i) { return (i + 1) + '. ' + a; }).join('\n'));
    out.push('\n' + C.outro);
    return out.join('\n');
  }
  var $ = function (id) { return document.getElementById(id); };
  function draw() {
    var t = text();
    $('rb-out').textContent = t;
    $('rb-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(t);
    $('rb-mail').href = 'mailto:?subject=' + encodeURIComponent(C.title) + '&body=' + encodeURIComponent(t);
  }
  function use(how) { if (window.toolUsed) window.toolUsed(C.tool, { how: how }); }
  function change(e) {
    var el = e.target, id = el.getAttribute('data-id'); if (!id) return;
    if (el.getAttribute('data-multi')) {
      st[id] = Array.prototype.slice.call(box.querySelectorAll('input[data-id="' + id + '"]:checked')).map(function (i) { return i.value; });
    } else st[id] = el.value;
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (err) {}
    if (!used) { used = 1; use('add'); }
    draw();
  }
  box.addEventListener('input', change);
  box.addEventListener('change', change);
  function guard(e) {
    if (filled()) return true;
    e.preventDefault(); $('rb-msg').textContent = T.guard; return false;
  }
  $('rb-wa').addEventListener('click', function (e) { if (guard(e)) use('wa'); });
  $('rb-mail').addEventListener('click', function (e) { if (guard(e)) use('mail'); });
  $('rb-copy').addEventListener('click', function (e) {
    if (!guard(e)) return;
    navigator.clipboard.writeText(text()).then(function () { $('rb-msg').textContent = T.copied; use('copy'); });
  });
  $('rb-print').addEventListener('click', function (e) { if (guard(e)) { use('print'); window.print(); } });
  $('rb-clear').addEventListener('click', function () {
    if (!confirm(T.clear)) return;
    st = {}; try { localStorage.removeItem(KEY); } catch (err) {}
    location.reload();
  });
  draw();
})();
