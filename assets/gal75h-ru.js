(function () {
  var root = document.querySelector('[data-g75]');
  if (!root) return;
  var kind = root.getAttribute('data-g75');
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var on = function (s, ev, f) { var e = $(s); if (e) e.addEventListener(ev, f); };
  var status = function (t) { var e = $('[data-g75-status]'); if (e) e.textContent = t; };
  var out = $('[data-g75-out]');
  var show = function (lines) {
    out.textContent = '';
    lines.forEach(function (l) {
      var p = document.createElement('p');
      p.textContent = l;
      out.appendChild(p);
    });
  };
  on('[data-g73-print]', 'click', function () { window.print(); });
  var copy = function (text) {
    var fail = function () { status('Не удалось скопировать. Выделите текст и скопируйте вручную.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { status('Скопировано.'); }, fail);
  };
  var money = function (v) { return Math.round(v).toLocaleString('ru-RU') + ' ₪'; };
  var num = function (k) { return Math.max(0, parseFloat($('[data-g75-' + k + ']').value) || 0); };
  var has = function (k) { return $('[data-g75-' + k + ']').checked; };

  if (kind === 'tofes') {
    var boxes = $$('[data-sec]');
    var draw = function () {
      var lines = [], files = [];
      boxes.forEach(function (b) {
        if (!b.checked) return;
        lines.push(b.parentNode.textContent.trim() + ' – ' + b.getAttribute('data-sec') + '.');
        var f = b.getAttribute('data-file');
        if (f && files.indexOf(f) < 0) files.push(f);
      });
      if (!lines.length) return show(['Отметьте хотя бы одну строку, чтобы получить список.']);
      lines.push('Приложить: ' + (files.length ? files.join(', ') : 'По отмеченным вами ситуациям особое подтверждение не требуется') + '.');
      lines.push('В начале работы или если изменились данные: также копия удостоверения личности с приложением (сефах).');
      show(lines);
    };
    boxes.forEach(function (b) { b.addEventListener('change', function () { status(''); draw(); }); });
    on('[data-g75-copy]', 'click', function () { copy(out.innerText); });
    draw();
  }

  if (kind === 'maanak') {
    var calc = function () {
      var age = num('age'), kids = Math.floor(num('kids')), inc = num('inc');
      var single = has('single') && kids > 0, woman = has('woman'), toddler = has('toddler') && kids > 0;
      if (!age || !inc) return show(['Впишите возраст и средний доход в месяц.']);
      var lines = [], range = null;
      if (has('estate') || has('relative')) {
        lines.push(has('estate') ? 'Тот, у кого было больше 50% прав на недвижимость, не являющуюся его единственной квартирой, права не имеет.' : 'Зарплата от работодателя — близкого родственника не даёт права на грант. Если была работа и у другого работодателя, проверьте эти месяцы.');
        return show(lines);
      }
      if (age < 21) return show(['Грант выплачивают с 21 года.']);
      if (woman) range = [920, 8930];
      else if (single) range = [1510, kids >= 3 ? 13660 : 11190];
      else if (kids >= 3) range = [2450, 8020];
      else if (kids >= 1 || age >= 55) range = [2450, 7289];
      if (!range) lines.push('Общий грант: без детей его дают с 55 лет или людям с инвалидностью на отдельных условиях.');
      else {
        var ok = inc > range[0] && inc < range[1];
        lines.push('Общий грант: доход ' + (ok ? 'в пределах диапазона' : 'вне диапазона') + ' (больше ' + money(range[0]) + ' и меньше ' + money(range[1]) + ' в месяц).');
        if (ok) lines.push('Доходы супруга или супруги и дополнительные доходы могут уменьшить сумму.');
      }
      if (toddler) {
        var t = single ? [1500, kids >= 3 ? 13474 : 11063] : [2460, kids >= 3 ? 9462 : 8781];
        lines.push('Грант на малыша: доход ' + (inc > t[0] && inc < t[1] ? 'в пределах диапазона, до 500 ₪ на каждого малыша' : 'вне диапазона') + ' (больше ' + money(t[0]) + ' и меньше ' + money(t[1]) + ').');
      }
      lines.push('Это предварительная проверка. Право и сумму определяет Налоговое управление.');
      show(lines);
    };
    $$('input').forEach(function (i) { i.addEventListener('input', calc); i.addEventListener('change', calc); });
    calc();
  }

  if (kind === 'shevach') {
    var CEIL = 5008000;
    var run = function () {
      var sale = num('sale'), buy = num('buy'), exp = num('exp'), year = Math.floor(num('year')), now = Math.floor(num('now'));
      if (!sale || !buy) return show(['Впишите цену продажи и цену покупки.']);
      var gain = Math.max(0, sale - buy - exp), exempt = has('only') && has('months');
      var lines = ['Прибыль до индексации: ' + money(gain) + '.'];
      if (exempt && sale <= CEIL) {
        lines.push('Судя по двум ответам и цене продажи, вы отвечаете основным условиям освобождения для единственной квартиры. Всё равно обязательно задекларировать сделку и подать просьбу об освобождении.');
        return show(lines);
      }
      var part = 1;
      if (year && now > year && year < 2014) {
        part = Math.max(0, now - 2014) / (now - year);
        lines.push('Линейный расчёт: учитывается только около ' + Math.round(part * 100) + '% прибыли — часть, приходящаяся на годы с 2014-го.');
      }
      if (exempt) {
        var over = (sale - CEIL) / sale;
        part *= over;
        lines.push('Цена выше потолка освобождения (' + money(CEIL) + '): налогом облагается примерно ' + Math.round(over * 100) + '% прироста стоимости.');
      }
      lines.push('Грубая оценка налога, 25%: ' + money(gain * part * 0.25) + '.');
      lines.push('Без учёта индексации (которая уменьшает налог), дополнительного налога (мас есеф), амортизации и личных льгот.');
      show(lines);
    };
    $$('input').forEach(function (i) { i.addEventListener('input', run); i.addEventListener('change', run); });
    run();
  }

  if (kind === 'chametz') {
    var days = Math.ceil((new Date(2027, 3, 21) - new Date()) / 86400000);
    $('[data-g75-days]').textContent = days > 0 ? 'Осталось дн.: ' + days + ' — до кануна Песаха 5787 года, среда 21.4.2027.' : 'Канун Песаха 5787 года был 21.4.2027.';
    var signs = function () {
      var n = Math.min(24, Math.max(1, Math.floor(num('n')) || 6)), box = $('[data-g75-sheet]');
      box.textContent = '';
      for (var i = 0; i < n; i++) {
        var d = document.createElement('div');
        d.className = 'g75-sign';
        d.textContent = 'Проданный хамец · не трогать';
        box.appendChild(d);
      }
    };
    on('[data-g75-n]', 'input', signs);
    on('[data-g75-print]', 'click', function () {
      document.body.classList.add('g75-printing');
      window.print();
      document.body.classList.remove('g75-printing');
    });
    on('[data-g75-ics]', 'click', function () {
      var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//chametz//HE', 'BEGIN:VEVENT', 'UID:chametz-5787@hakelim.com',
        'DTSTAMP:20260101T000000Z', 'DTSTART;VALUE=DATE:20270419', 'SUMMARY:Продажа хамеца: убедиться, что доверенность заполнена',
        'DESCRIPTION:https://hakelim.com/kodesh/mechirat-chametz/', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      a.download = 'mechirat-chametz.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      status('Напоминание скачано. Откройте файл, чтобы добавить его в календарь.');
    });
    signs();
  }
})();
