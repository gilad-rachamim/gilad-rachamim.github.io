(function () {
  'use strict';
  var root = document.querySelector('[data-g101e-tool]');
  if (!root) return;
  var tool = root.getAttribute('data-g101e-tool');
  var out = root.querySelector('[data-g101e-out]');
  var msg = root.querySelector('[data-g101e-msg]');
  var head = '', items = [];
  var val = function (n) { return root.querySelector('[data-g101e="' + n + '"]').value; };
  var fmt = function (x) { return Math.round(x).toLocaleString('en-US'); };
  var calc = {
    'tofes-119': function () {
      var deg = val('deg'), len = +val('len'), end = +val('end');
      var name = { ba: 'Первая степень', ma: 'Вторая степень', phd: 'Прямая третья степень или медицина' }[deg];
      var line = function (y, pts) {
        return 'Год ' + y + ': ' + pts + ' налог. балл.' + (y === 2026 ? ', до ' + fmt(pts * 2904) + ' ₪' : '');
      };
      items = [];
      if (end >= 2023) {
        var years = Math.min(len, { ba: 3, ma: 2, phd: 5 }[deg]);
        for (var i = 0; i < years; i++) items.push(line(end + 1 + i, deg === 'ba' ? 1 : deg === 'ma' ? 0.5 : i < 3 ? 1 : 0.5));
        head = name + ', окончание в ' + end + ': льгота на ' + years + ' налог. г.';
      } else if (deg === 'phd') {
        head = name + ', окончание в ' + end + ': балл в первый год и половина во второй';
        items = ['Начинается в ' + (end + 1) + ' или в ' + (end + 2) + ', на ваш выбор.', 'Первый год: 1 балл, второй год: 0,5 балла.'];
      } else {
        head = name + ', окончание в ' + end + ': один налоговый год на выбор';
        items = ['Выбираете между ' + (end + 1) + ' и ' + (end + 2) + '.', (deg === 'ba' ? '1' : '0.5') + ' налог. балл. в этот год.'];
      }
    },
    'tofes-100': function () {
      var w = val('why');
      var what = { avt: 'заявление на пособие по безработице', lida: 'заявление на декретное пособие', pgia: 'прошение о доплате пособия по травме', tium: 'координация страховых взносов' }[w];
      head = 'Здравствуйте, мне нужно, чтобы вы передали в Битуах леуми форму 100 для: ' + what + '. Имя: ____ Номер удостоверения личности: ____. Прошу подтвердить и сообщить дату передачи. Спасибо.';
      items = [{
        avt: 'Заявление можно подать отдельно: форма поступает напрямую от работодателя.',
        lida: 'Передать можно и во время беременности, если вы прекратили работать, но не раньше чем за 9 недель до предполагаемых родов.',
        pgia: 'Прошение о доплате подают в течение 12 месяцев после выплаты разницы.',
        tium: 'Для координации принимаются формы 100, переданные электронно, кроме исключительных случаев.'
      }[w]];
    },
    'halvaa-lelo-ribit': function () {
      var n2 = function (k) { return parseFloat(val(k).replace(/,/g, '')); };
      var s = n2('sum'), n = Math.round(n2('n')), fee = n2('fee'), rate = n2('rate');
      if (!(s > 0 && n > 0 && fee >= 0 && fee < 100 && rate >= 0)) {
        head = 'Введите правильные сумму, платежи и проценты'; items = []; return;
      }
      var r = rate / 1200, m = r ? s * r / (1 - Math.pow(1 + r, -n)) : s / n;
      var f = s * fee / 100, interest = m * n - s, diff = interest - f;
      head = 'Без процентов: ' + fmt(s / n) + ' ₪ в месяц';
      items = ['Комиссия за оформление: ' + fmt(f) + ' ₪, фактически получаете ' + fmt(s - f) + ' ₪',
        'В банке: ' + fmt(m) + ' ₪ в месяц, всего процентов ' + fmt(interest) + ' ₪',
        diff >= 0 ? 'Разница в пользу варианта без процентов: ' + fmt(diff) + ' ₪' : 'При этих данных банк дешевле на ' + fmt(-diff) + ' ₪'];
    },
    'ikuv-yetzia': function () {
      var w = val('who');
      if (w === 'me') {
        head = 'Проверить себя можно двумя способами';
        items = ['Онлайн: государственный сервис после национальной идентификации.', 'По телефону: *3450, автоответчик круглосуточно.', 'Есть известное дело в исполнительном производстве? Уточните также по *35592.'];
      } else if (w === 'child') {
        head = 'О несовершеннолетнем ребёнке узнают по телефону';
        items = ['*3450, сервисный центр Управления населения, круглосуточно.', 'Сведения дают о детях младше 18 лет.'];
      } else {
        head = 'О другом взрослом такой проверки нет';
        items = ['Он проверяет себя сам, онлайн или по *3450.', 'Взыскатель по исполнительному делу, который просит такой приказ, подаёт форму 506 с письменными показаниями.'];
      }
    }
  }[tool];
  var draw = function () {
    calc();
    out.textContent = '';
    var p = document.createElement('p'); p.className = 'g94-big'; p.textContent = head;
    var ul = document.createElement('ul');
    items.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    out.appendChild(p); out.appendChild(ul);
    msg.textContent = '';
  };
  root.addEventListener('input', draw);
  root.addEventListener('change', draw);
  draw();
  root.querySelector('[data-g101e-copy]').addEventListener('click', function () {
    var fail = function () { msg.textContent = 'Не удалось скопировать. Выделите текст и скопируйте вручную.'; };
    if (!navigator.clipboard) return fail();
    var text = tool === 'tofes-100' ? head : head + '\n' + items.join('\n') + '\n' + location.href;
    navigator.clipboard.writeText(text).then(function () { msg.textContent = 'Скопировано.'; }, fail);
  });
})();
