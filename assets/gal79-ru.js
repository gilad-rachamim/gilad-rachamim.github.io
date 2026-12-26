(function () {
  var root = document.querySelector('[data-g73^="g79"]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var status = function (t) { $('[data-status]').textContent = t; };
  var doc = $('[data-doc]');
  var copy = function () {
    var fail = function () { status('Не удалось скопировать. Выделите текст и скопируйте вручную.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(doc.textContent).then(function () { status('Скопировано.'); }, fail);
  };

  if (root.getAttribute('data-g73') === 'g79-tofes') {
    var boxes = $$('[data-g73-c]');
    var draw = function () {
      var picked = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.parentNode.textContent.trim(); });
      if (!picked.length) { doc.textContent = ''; status('Отметьте то, что вам подходит.'); return; }
      doc.textContent = ['Проверка возврата налога – что подготовить',
        '- Тофес 106 от каждого работодателя за тот же год',
        '- Копия удостоверения личности с приложением (сефах)',
        '- Реквизиты банковского счёта',
        '- Подтверждения по отмеченным вами пунктам:'].concat(picked.map(function (x) { return '  * ' + x; })).join('\n');
      status('Отмечено пунктов: ' + picked.length + '. Стоит проверить возврат налога.');
    };
    boxes.forEach(function (b) { b.addEventListener('change', draw); });
    $('[data-g79-copy]').addEventListener('click', function () {
      if (!doc.textContent) return status('Сначала отметьте хотя бы один пункт.');
      copy();
    });
    draw();
    return;
  }

  var val = function (k) { return $('[data-g73-' + k + ']').value.trim() || '______________'; };
  var make = function () {
    var heirs = $('[data-g73-heirs]').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!heirs.length) { doc.textContent = ''; status('Укажите хотя бы одного наследника.'); return false; }
    var sub = $('[data-g73-sub]').value.trim(), wish = $('[data-g73-wish]').value.trim();
    var lines = ['Завещание', '',
      'Я, ' + val('name') + ', теудат зеут ' + val('tz') + ', проживающий(ая) по адресу ' + val('addr') + ', в здравом уме и по своей свободной воле, без давления и влияния других лиц, завещаю следующее:', '',
      '1. Настоящим я отменяю все ранее составленные мной завещания.',
      '2. Своё наследство я завещаю так:'];
    heirs.forEach(function (h) { lines.push('   - ' + h); });
    var n = 3;
    if (sub) lines.push(n++ + '. Если кого-либо из наследников не будет в живых на момент моей смерти, его (её) доля перейдёт к ' + sub + '.');
    if (wish) lines.push(n++ + '. Дополнительные пожелания: ' + wish);
    lines.push('', 'Дата: ______________          Подпись завещателя: ______________', '',
      'Подтверждение свидетелей (только для завещания при свидетелях)',
      'Мы, нижеподписавшиеся, подтверждаем, что в день ______________ ' + val('name') + ' заявил(а) перед нами, что это его (её) завещание, и подписал(а) его при нас. Ни мы, ни наши супруги ничего по этому завещанию не получаем.', '',
      'Свидетель 1: имя ______________ т.з. ______________ подпись ______________',
      'Свидетель 2: имя ______________ т.з. ______________ подпись ______________');
    doc.textContent = lines.join('\n');
    status('Черновик готов. Чтобы он имел силу: перепишите его целиком от руки или подпишите при двух свидетелях.');
    return true;
  };
  var home = doc.parentNode;
  $('[data-g79-will]').addEventListener('click', make);
  $('[data-g79-copy]').addEventListener('click', function () { if (doc.textContent || make()) copy(); });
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
