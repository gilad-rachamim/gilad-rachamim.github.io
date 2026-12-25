(function () {
  var root = document.querySelector('[data-g73="briut"]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var status = function (t) { $('[data-status]').textContent = t; };
  var doc = $('[data-doc]'), home = doc.parentNode;
  var val = function (k, blank) { return $('[data-g73-' + k + ']').value.trim() || blank || '______________'; };
  var make = function () {
    var born = $('[data-g73-birth]').value;
    doc.textContent = [
      'Декларация о здоровье', '',
      'Имя: ' + val('name'),
      'Номер удостоверения личности: ' + val('tz'),
      'Дата рождения: ' + (born ? new Date(born + 'T12:00:00').toLocaleDateString('ru-RU') : '______________'),
      'Родитель / опекун (для несовершеннолетнего): ' + val('parent'),
      'Телефон для экстренной связи: ' + val('phone'),
      'Мероприятие: ' + val('act'), '',
      'Аллергии: ' + val('allergy', 'нет'),
      'Постоянные лекарства: ' + val('meds', 'нет'),
      'Ограничение или заболевание: ' + val('cond', 'нет'), '',
      'Подтверждаю, что указанные мной сведения верны и что мне не известно о других проблемах со здоровьем, препятствующих участию в мероприятии. Обо всех изменениях сообщу организаторам.', '',
      'Дата: ______________          Подпись: ______________'
    ].join('\n');
    status('Декларация готова. Прочитайте, распечатайте и подпишите.');
  };
  $('[data-g76-make]').addEventListener('click', make);
  $('[data-g76-copy]').addEventListener('click', function () {
    if (!doc.textContent) make();
    var fail = function () { status('Не удалось скопировать. Выделите текст и скопируйте вручную.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(doc.textContent).then(function () { status('Скопировано.'); }, fail);
  });
  // בהדפסה יוצאת רק ההצהרה
  window.addEventListener('beforeprint', function () {
    if (!doc.textContent) return;
    document.body.appendChild(doc);
    document.body.classList.add('g74-printing');
  });
  window.addEventListener('afterprint', function () {
    home.appendChild(doc);
    document.body.classList.remove('g74-printing');
  });
})();
