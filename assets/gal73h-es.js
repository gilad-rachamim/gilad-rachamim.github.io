(function () {
  var root = document.querySelector('[data-g73]');
  if (!root) return;
  var kind = root.getAttribute('data-g73');
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var status = function (t) { var e = $('[data-status]'); if (e) e.textContent = t; };
  var on = function (s, ev, f) { var e = $(s); if (e) e.addEventListener(ev, f); };
  var copy = function (text) {
    var fail = function () { status('No pudimos copiar. Seleccione el texto y cópielo manualmente.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { status('Copiado.'); }, fail);
  };
  on('[data-g73-print]', 'click', function () { window.print(); });

  if (kind === 'recipe') {
    var R = JSON.parse($('script[data-json]').textContent), n = $('[data-g73-n]'), list = $('[data-items]'), lines = [];
    var FRAC = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
    var amount = function (v, unit) {
      if (unit === 'g') return String(v < 30 ? Math.max(1, Math.round(v)) : Math.round(v / 5) * 5);
      var q = Math.max(1, Math.round(v * 4)) / 4, w = Math.floor(q);
      return (w ? String(w) : '') + (FRAC[q - w] || '');
    };
    var FORMS = [['taza', 'tazas'], ['cucharada', 'cucharadas'], ['cucharadita', 'cucharaditas']];
    var unitFor = function (v, unit) {
      var f = FORMS.filter(function (x) { return x.indexOf(unit) > -1; })[0];
      return f ? f[Math.round(v * 4) / 4 > 1 ? 1 : 0] : unit;
    };
    var draw = function () {
      var k = Math.min(200, Math.max(1, +n.value || R.base)) / R.base;
      list.textContent = '';
      lines = [];
      R.items.forEach(function (x) {
        var text = [amount(x[0] * k, x[1]), unitFor(x[0] * k, x[1]), x[2]].filter(Boolean).join(' ');
        lines.push(text);
        var li = document.createElement('li'), lab = document.createElement('label'), c = document.createElement('input'), s = document.createElement('span');
        c.type = 'checkbox';
        s.textContent = text;
        lab.appendChild(c);
        lab.appendChild(s);
        li.appendChild(lab);
        list.appendChild(li);
      });
      status('');
    };
    n.addEventListener('input', draw);
    on('[data-g73-copy]', 'click', function () { copy(lines.join('\n')); });
    draw();
  }

  if (kind === 'check' || kind === 'conds') {
    var boxes = $$('[data-g73-c]'), KEY = 'g73-' + location.pathname, save = kind === 'check';
    var count = function () {
      var c = boxes.filter(function (b) { return b.checked; }).length;
      if (save) status('Completados ' + c + ' de ' + boxes.length + ' pasos.');
      else status(c === boxes.length ? 'Marcó las siete condiciones. Aun así, en un caso práctico se consulta a un rabino antes de contar.' : 'Marcadas ' + c + ' de ' + boxes.length + '. Mientras falte una sola condición, no se cuenta.');
      if (save) try { localStorage.setItem(KEY, JSON.stringify(boxes.map(function (b) { return b.checked ? 1 : 0; }))); } catch (e) {}
    };
    if (save) try { JSON.parse(localStorage.getItem(KEY) || '[]').forEach(function (v, i) { if (boxes[i]) boxes[i].checked = !!v; }); } catch (e) {}
    boxes.forEach(function (b) { b.addEventListener('change', count); });
    on('[data-g73-reset]', 'click', function () { boxes.forEach(function (b) { b.checked = false; }); count(); });
    count();
  }

  if (kind === 'tazhir') {
    var doc = $('[data-doc]');
    var val = function (k, blank) { return $('[data-g73-' + k + ']').value.trim() || blank || '______________'; };
    var make = function () {
      var facts = $('[data-g73-facts]').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      if (!facts.length) { status('Escriba al menos un hecho.'); doc.textContent = ''; return; }
      doc.textContent = [
        'Declaración jurada', '',
        'Yo, el/la abajo firmante, ' + val('name') + ', documento de identidad n.º ' + val('tz') + ', con domicilio en la calle ' + val('addr') + ', habiendo sido advertido/a de que debo declarar la verdad y de que seré pasible de las penas establecidas por la ley si no lo hago, declaro por la presente por escrito lo siguiente:', '',
        '1. Esta declaración jurada mía se presenta en el asunto de ' + val('subject') + '.',
        facts.map(function (f, i) { return (i + 2) + '. ' + f; }).join('\n'),
        (facts.length + 2) + '. Este es mi nombre, esta es mi firma y el contenido de mi declaración jurada es verdad.', '',
        'Fecha: ______________          Firma del/de la declarante: ______________', '',
        'Certificación',
        'Yo, el/la abajo firmante ______________, abogado/a (matrícula n.º ______________), certifico que el día ______________ compareció ante mí ' + val('name') + ', a quien identifiqué mediante el documento de identidad n.º ' + val('tz') + ', y después de haberle advertido que debe declarar la verdad y que será pasible de las penas establecidas por la ley si no lo hace, confirmó la veracidad de su declaración jurada y la firmó ante mí.', '',
        'Firma y sello: ______________'
      ].join('\n');
      status('El borrador está listo. No firme antes de presentarse ante quien esté autorizado para hacer la advertencia legal.');
    };
    on('[data-g73-make]', 'click', make);
    on('[data-g73-copy]', 'click', function () { if (!doc.textContent) make(); if (doc.textContent) copy(doc.textContent); });
  }
})();
