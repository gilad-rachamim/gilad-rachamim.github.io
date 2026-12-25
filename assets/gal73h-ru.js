(function () {
  var root = document.querySelector('[data-g73]');
  if (!root) return;
  var kind = root.getAttribute('data-g73');
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var status = function (t) { var e = $('[data-status]'); if (e) e.textContent = t; };
  var on = function (s, ev, f) { var e = $(s); if (e) e.addEventListener(ev, f); };
  var copy = function (text) {
    var fail = function () { status('Не удалось скопировать. Выделите текст и скопируйте вручную.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { status('Скопировано.'); }, fail);
  };
  on('[data-g73-print]', 'click', function () { window.print(); });

  if (kind === 'recipe') {
    var R = JSON.parse($('script[data-json]').textContent), n = $('[data-g73-n]'), list = $('[data-items]'), lines = [];
    var FRAC = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
    var amount = function (v, unit) {
      if (unit === 'г') return String(v < 30 ? Math.max(1, Math.round(v)) : Math.round(v / 5) * 5);
      var q = Math.max(1, Math.round(v * 4)) / 4, w = Math.floor(q);
      return (w ? String(w) : '') + (FRAC[q - w] || '');
    };
    var FORMS = [['стакан', 'стак.'], ['ст. л.', 'ст. л.'], ['ч. л.', 'ч. л.']];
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
      if (save) status('Выполнено шагов: ' + c + ' из ' + boxes.length + '.');
      else status(c === boxes.length ? 'Вы отметили все семь условий. Но и тогда в реальной ситуации спрашивают раввина, прежде чем рассказывать.' : 'Отмечено ' + c + ' из ' + boxes.length + '. Пока не выполнено хотя бы одно условие, не рассказывают.');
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
      if (!facts.length) { status('Напишите хотя бы один факт.'); doc.textContent = ''; return; }
      doc.textContent = [
        'Заявление под присягой (тасхир)', '',
        'Я, нижеподписавшийся(-аяся), ' + val('name') + ', уд. личности № ' + val('tz') + ', проживающий(-ая) на ул. ' + val('addr') + ', будучи предупреждён(а) о том, что обязан(а) говорить правду и что в противном случае понесу предусмотренное законом наказание, настоящим письменно заявляю следующее:', '',
        '1. Настоящее заявление даётся по делу: ' + val('subject') + '.',
        facts.map(function (f, i) { return (i + 2) + '. ' + f; }).join('\n'),
        (facts.length + 2) + '. Это моё имя, это моя подпись, и содержание моего заявления — правда.', '',
        'Дата: ______________          Подпись заявителя: ______________', '',
        'Удостоверение',
        'Я, нижеподписавшийся(-аяся) ______________, адвокат (лицензия № ______________), подтверждаю, что ______________ (дата) ко мне явился(-ась) ' + val('name') + ', личность которого(-ой) я установил(а) по удостоверению личности № ' + val('tz') + ', и после того как я предупредил(а) его (её) о необходимости говорить правду и о предусмотренном законом наказании в противном случае, он(а) подтвердил(а) верность своего заявления и подписал(а) его в моём присутствии.', '',
        'Подпись и печать: ______________'
      ].join('\n');
      status('Черновик готов. Не подписывайте, пока не придёте к тому, кто уполномочен вас предупредить.');
    };
    on('[data-g73-make]', 'click', make);
    on('[data-g73-copy]', 'click', function () { if (!doc.textContent) make(); if (doc.textContent) copy(doc.textContent); });
  }
})();
