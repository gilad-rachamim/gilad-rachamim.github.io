(function () {
  var box = document.querySelector('[data-g103d-tool]');
  if (!box) return;
  var $ = function (s) { return box.querySelector(s); };
  var val = function (n) { var e = $('[data-g103d="' + n + '"]'); return e ? e.value.trim() : ''; };
  var msg = function (t) { $('[data-g103d-msg]').textContent = t; };
  var copy = function (t) {
    var fail = function () { msg('Impossible de copier. Sélectionnez le texte et copiez-le manuellement.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(t).then(function () { msg('Copié.'); }, fail);
  };
  var copyBtn = $('[data-g103d-copy]');
  if (box.getAttribute('data-g103d-tool') === 'azkara-o-hazkara') {
    var out = $('[data-g103d-out]');
    var lines = function () {
      var w = [val('when'), val('where')].filter(Boolean).join(', ');
      return ['Cérémonie commémorative en mémoire de ' + (val('name') || '…'), w ? w + '.' : '', val('who')].filter(Boolean);
    };
    box.addEventListener('input', function () {
      out.textContent = '';
      lines().forEach(function (t, i) {
        var p = document.createElement('p');
        if (!i) p.className = 'g94-big';
        p.textContent = t;
        out.appendChild(p);
      });
      msg('');
    });
    copyBtn.addEventListener('click', function () { copy(lines().join('\n')); });
    return;
  }
  var KEY = 'g103d-machzor', list = $('[data-g103d-list]'), ex = $('[data-g103d-example]');
  var rows = [];
  try { rows = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { rows = []; }
  var text = function (r) { return r.d.split('-').reverse().join('/') + ' · intensité ' + r.l + (r.h ? ' · soulagement : ' + r.h : ''); };
  var draw = function () {
    list.textContent = '';
    rows.forEach(function (r) {
      var li = document.createElement('li');
      li.textContent = text(r);
      list.appendChild(li);
    });
    ex.hidden = rows.length > 0;
  };
  var save = function () {
    try { localStorage.setItem(KEY, JSON.stringify(rows)); return true; } catch (e) { return false; }
  };
  var today = new Date();
  $('[data-g103d="date"]').value = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  $('[data-g103d-add]').addEventListener('click', function () {
    var d = val('date'), l = Number(val('level'));
    if (!d || val('level') === '' || l < 0 || l > 10) return msg('Saisissez une date et une intensité entre 0 et 10.');
    rows.push({ d: d, l: l, h: val('help') });
    rows.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
    draw();
    msg(save() ? 'Ajouté au journal.' : 'Ajouté, mais votre navigateur ne permet pas l\'enregistrement. Copiez le résumé.');
  });
  copyBtn.addEventListener('click', function () {
    if (!rows.length) return msg('Le journal est encore vide.');
    copy('Journal des douleurs menstruelles\n' + rows.map(text).join('\n'));
  });
  $('[data-g103d-clear]').addEventListener('click', function () {
    if (!rows.length || !window.confirm('Supprimer tout le journal ?')) return;
    rows = [];
    save();
    draw();
    msg('Journal supprimé.');
  });
  draw();
})();
