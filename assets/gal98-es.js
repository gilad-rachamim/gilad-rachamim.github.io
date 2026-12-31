/* גל 98: הכל נשאר בדפדפן, בלי שמירה */
(function () {
  var box = document.querySelector('[data-gal98]');
  if (!box) return;
  var q = function (n) { return box.querySelector('[data-gal98-' + n + ']'); };
  var val = function (n) { return q(n).value.trim(); };
  var out = q('out'), status = q('status');
  var say = function (t) { status.textContent = t; };
  var kind = box.getAttribute('data-gal98');
  var example = { since: 'Hace unas dos semanas', what: 'Aquí, escriba con sus propias palabras lo que ha notado, cuándo ocurre y qué lo afecta', meds: 'Nombre del medicamento o suplemento y cuándo lo toma', own: '¿Se necesita algún estudio?' };

  function visit() {
    var lines = ['Hoja para una consulta con un profesional – ' + box.getAttribute('data-topic'), ''];
    lines.push('Desde cuándo: ' + (val('since') || '—'));
    lines.push('Lo que he notado: ' + (val('what') || '—'));
    lines.push('Medicamentos y suplementos: ' + (val('meds') || '—'));
    lines.push('', 'Preguntas que quiero hacer:');
    var n = 0;
    box.querySelectorAll('[data-gal98-q]').forEach(function (c) { if (c.checked) lines.push(++n + '. ' + c.value); });
    if (val('own')) lines.push(++n + '. ' + val('own'));
    if (!n) lines.push('—');
    return lines.join('\n');
  }

  function cost() {
    var v = {}, bad = false;
    ['people', 'nights', 'bed', 'days', 'food', 'guide', 'extra'].forEach(function (k) {
      v[k] = Number(q(k).value || 0);
      if (!isFinite(v[k]) || v[k] < 0) bad = true;
    });
    if (bad || v.people < 1) return 'Ingrese un número de participantes (al menos 1) y montos que no sean negativos.';
    var bed = v.people * v.nights * v.bed, food = v.people * v.days * v.food, total = bed + food + v.guide + v.extra;
    var f = function (x) { return Math.round(x).toLocaleString('es-ES') + ' ₪'; };
    return ['Alojamiento: ' + f(bed), 'Comida: ' + f(food), 'Facilitación: ' + f(v.guide), 'Gastos adicionales: ' + f(v.extra), '',
      'Total: ' + f(total), 'Por participante (' + v.people + '): ' + f(total / v.people)].join('\n');
  }

  var make = kind === 'cost' ? cost : visit;
  q('make').addEventListener('click', function () { out.textContent = make(); say('La página está actualizada.'); });
  q('copy').addEventListener('click', function () {
    var t = out.textContent;
    if (!navigator.clipboard) { say('Puede seleccionar el texto y copiarlo manualmente.'); return; }
    navigator.clipboard.writeText(t).then(function () { say('Copiado.'); }, function () { say('Puede seleccionar el texto y copiarlo manualmente.'); });
  });
  q('print').addEventListener('click', function () {
    document.body.classList.add('g98-print');
    window.print();
    document.body.classList.remove('g98-print');
  });
  q('clear').addEventListener('click', function () {
    box.querySelectorAll('input, textarea').forEach(function (e) { if (e.type === 'checkbox') e.checked = false; else e.value = ''; });
    out.textContent = '';
    say('Borrado.');
  });
  var ex = q('example');
  ex.addEventListener('click', function () {
    if (kind === 'cost') {
      var d = { people: 20, nights: 2, bed: 250, days: 3, food: 120, guide: 4000, extra: 1000 };
      Object.keys(d).forEach(function (k) { q(k).value = d[k]; });
    } else {
      Object.keys(example).forEach(function (k) { q(k).value = example[k]; });
      box.querySelectorAll('[data-gal98-q]').forEach(function (c, i) { c.checked = i < 3; });
    }
    out.textContent = make();
    say('Este es un ejemplo. Reemplácelo con sus propios datos.');
  });
  ex.click();
})();
