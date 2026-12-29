/* גל 98: הכל נשאר בדפדפן, בלי שמירה */
(function () {
  var box = document.querySelector('[data-gal98]');
  if (!box) return;
  var q = function (n) { return box.querySelector('[data-gal98-' + n + ']'); };
  var val = function (n) { return q(n).value.trim(); };
  var out = q('out'), status = q('status');
  var say = function (t) { status.textContent = t; };
  var kind = box.getAttribute('data-gal98');
  var example = { since: 'около двух недель назад', what: 'Опишите своими словами, что вы заметили, когда это бывает и что на это влияет', meds: 'Название лекарства или добавки и когда принимаете', own: 'Нужны ли обследования?' };

  function visit() {
    var lines = ['Лист к визиту к специалисту – ' + box.getAttribute('data-topic'), ''];
    lines.push('С какого времени: ' + (val('since') || '—'));
    lines.push('Что я заметил: ' + (val('what') || '—'));
    lines.push('Лекарства и добавки: ' + (val('meds') || '—'));
    lines.push('', 'Вопросы, которые хочу задать:');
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
    if (bad || v.people < 1) return 'Введите число участников (не менее 1) и неотрицательные суммы.';
    var bed = v.people * v.nights * v.bed, food = v.people * v.days * v.food, total = bed + food + v.guide + v.extra;
    var f = function (x) { return Math.round(x).toLocaleString('ru-RU') + ' ₪'; };
    return ['Ночлег: ' + f(bed), 'Питание: ' + f(food), 'Ведущий: ' + f(v.guide), 'Дополнительные расходы: ' + f(v.extra), '',
      'Итого: ' + f(total), 'На участника (' + v.people + '): ' + f(total / v.people)].join('\n');
  }

  var make = kind === 'cost' ? cost : visit;
  q('make').addEventListener('click', function () { out.textContent = make(); say('Лист обновлён.'); });
  q('copy').addEventListener('click', function () {
    var t = out.textContent;
    if (!navigator.clipboard) { say('Можно выделить текст и скопировать вручную.'); return; }
    navigator.clipboard.writeText(t).then(function () { say('Скопировано.'); }, function () { say('Можно выделить текст и скопировать вручную.'); });
  });
  q('print').addEventListener('click', function () {
    document.body.classList.add('g98-print');
    window.print();
    document.body.classList.remove('g98-print');
  });
  q('clear').addEventListener('click', function () {
    box.querySelectorAll('input, textarea').forEach(function (e) { if (e.type === 'checkbox') e.checked = false; else e.value = ''; });
    out.textContent = '';
    say('Очищено.');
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
    say('Это пример. Замените своими данными.');
  });
  ex.click();
})();
