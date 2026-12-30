/* גל 98: הכל נשאר בדפדפן, בלי שמירה */
(function () {
  var box = document.querySelector('[data-gal98]');
  if (!box) return;
  var q = function (n) { return box.querySelector('[data-gal98-' + n + ']'); };
  var val = function (n) { return q(n).value.trim(); };
  var out = q('out'), status = q('status');
  var say = function (t) { status.textContent = t; };
  var kind = box.getAttribute('data-gal98');
  var example = { since: 'Cerca de duas semanas atrás', what: 'Escreva aqui, com suas palavras, o que você percebeu, quando acontece e o que influencia', meds: 'Nome do medicamento ou suplemento e quando você o toma', own: 'Preciso fazer algum exame?' };

  function visit() {
    var lines = ['Roteiro para uma consulta com um profissional – ' + box.getAttribute('data-topic'), ''];
    lines.push('Desde quando: ' + (val('since') || '—'));
    lines.push('O que eu percebi: ' + (val('what') || '—'));
    lines.push('Medicamentos e suplementos: ' + (val('meds') || '—'));
    lines.push('', 'Perguntas que quero fazer:');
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
    if (bad || v.people < 1) return 'Informe o número de participantes (pelo menos 1) e valores que não sejam negativos.';
    var bed = v.people * v.nights * v.bed, food = v.people * v.days * v.food, total = bed + food + v.guide + v.extra;
    var f = function (x) { return Math.round(x).toLocaleString('pt-BR') + ' ₪'; };
    return ['Hospedagem: ' + f(bed), 'Alimentação: ' + f(food), 'Facilitação: ' + f(v.guide), 'Outras despesas: ' + f(v.extra), '',
      'Total: ' + f(total), 'Por participante (' + v.people + '): ' + f(total / v.people)].join('\n');
  }

  var make = kind === 'cost' ? cost : visit;
  q('make').addEventListener('click', function () { out.textContent = make(); say('A planilha foi atualizada.'); });
  q('copy').addEventListener('click', function () {
    var t = out.textContent;
    if (!navigator.clipboard) { say('Você pode selecionar o texto e copiá-lo manualmente.'); return; }
    navigator.clipboard.writeText(t).then(function () { say('Copiado.'); }, function () { say('Você pode selecionar o texto e copiá-lo manualmente.'); });
  });
  q('print').addEventListener('click', function () {
    document.body.classList.add('g98-print');
    window.print();
    document.body.classList.remove('g98-print');
  });
  q('clear').addEventListener('click', function () {
    box.querySelectorAll('input, textarea').forEach(function (e) { if (e.type === 'checkbox') e.checked = false; else e.value = ''; });
    out.textContent = '';
    say('Limpo.');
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
    say('Este é um exemplo. Substitua pelos seus próprios dados.');
  });
  ex.click();
})();
