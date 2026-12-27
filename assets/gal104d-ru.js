/* גל 104ד: וירוס בטלפון, מענק חימום, ביוגרפיה, ברכה לחברה מהעבודה, פרידה. הכול בדפדפן. */
(function () {
  var box = document.querySelector('[data-g104]');
  if (!box) return;
  var kind = box.getAttribute('data-g104');
  function $(s) { return box.querySelector(s); }
  function all(s) { return Array.prototype.slice.call(box.querySelectorAll(s)); }
  function val(k) { var e = $('[data-f="' + k + '"]'); return e ? e.value.trim() : ''; }
  function status(t) { var s = $('[data-status]'); if (s) s.textContent = t; }
  function out(t) { var d = $('[data-doc]'); if (d) d.textContent = t; }
  function on(sel, fn) { all(sel).forEach(function (b) { b.addEventListener('click', fn); }); }
  function copy(t) {
    if (!t) { status('Сначала создайте текст.'); return; }
    navigator.clipboard.writeText(t).then(function () { status('Скопировано.'); }, function () { status('Копирование заблокировано. Выделите текст и скопируйте вручную.'); });
  }
  on('[data-copy]', function () { var d = $('[data-doc]'); copy(d ? d.textContent : ''); });
  on('[data-print]', function () { window.print(); });
  on('[data-wa]', function () {
    var t = $('[data-doc]').textContent;
    if (!t) { status('Сначала создайте текст.'); return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });

  if (kind === 'virus') {
    var boxes = all('input[type=checkbox]');
    var upd = function () {
      var n = boxes.filter(function (c) { return c.checked; }).length;
      status(n === boxes.length ? 'Вы прошли все шаги. Если признаки сохраняются, обратитесь к производителю или на горячую линию 119.' : 'Выполнено: ' + n + ' из ' + boxes.length + ' (шагов).');
    };
    boxes.forEach(function (c) { c.addEventListener('change', upd); });
    upd();
  }

  if (kind === 'chimum') {
    on('[data-check]', function () {
      var age = val('age'), benefit = val('benefit'), supp = val('supp');
      if (!age || !benefit || !supp) { out(''); status('Ответьте на все три вопроса.'); return; }
      var r;
      if (age === 'no') r = 'Судя по ответам: вероятно, нет. Грант предназначен для тех, кто достиг пенсионного возраста.';
      else if (benefit === 'none') r = 'Судя по ответам: точно сказать нельзя. Есть и другие группы (например, получатели пособия по обеспечению прожиточного минимума с пенсионного возраста). Уточните по телефону *9696 или *6050.';
      else if (benefit === 'disab' || supp === 'yes') r = 'Судя по ответам: похоже, вы входите в число имеющих право. Грант выплачивается автоматически вместе с пособием за октябрь. Если он не пришёл, обратитесь по номеру *6050.';
      else if (supp === 'unsure') r = 'Стоит проверить в расчётном листе или в личном кабинете, получали ли вы социальную надбавку в октябре, ноябре или декабре.';
      else r = 'Судя по ответам: без социальной надбавки и без надбавки по инвалидности вы, вероятно, не имеете права. Если доход низкий, проверьте, не положена ли вам социальная надбавка.';
      out(r + '\n\nЭто лишь общая проверка. Решение принимает Битуах леуми.');
      status('');
    });
  }

  if (kind === 'bio') {
    on('[data-make]', function () {
      var name = val('name');
      if (!name) { status('Напишите имя.'); return; }
      var st = val('style'), first = st === 'personal' || st === 'school';
      var born = val('born'), place = val('place'), family = val('family'), study = val('study'), work = val('work'), hobby = val('hobby'), dream = val('dream');
      var p = [];
      var intro = first ? 'Меня зовут ' + name + '.' : name + '.';
      if (born || place) intro += ' ' + (first ? 'Я родился(-ась)' : 'Данные о рождении:') + (born ? ' в ' + born : '') + (place ? ', место: ' + place : '') + '.';
      p.push(intro);
      if (family && st !== 'work') p.push((first ? 'Моя семья: ' : 'Семья: ') + family + '.');
      if (study) p.push((first ? 'Я изучал(а) ' : 'Учёба: ') + study + '.');
      if (work) p.push((first ? (st === 'school' ? 'В свободное время и на учёбе я занимаюсь: ' : 'Сейчас я занимаюсь: ') : 'Род занятий: ') + work + '.');
      if (hobby && st !== 'work') p.push((first ? 'Я люблю ' : 'Увлечения: ') + hobby + '.');
      if (dream) p.push((first ? 'Моя мечта: ' : 'Цели на будущее: ') + dream + '.');
      out(p.join(st === 'work' ? ' ' : '\n\n'));
      status('Прочитайте, исправьте и добавьте одну маленькую историю.');
    });
  }

  if (kind === 'bday') {
    var W = {
      warm: ['С днём рождения, {n}! Между совещаниями и письмами именно ты делаешь день приятнее. Пусть год будет добрым, здоровым и спокойным.',
        '{n}, поздравляю! Приятно работать рядом с тобой. Пусть в этом году у тебя будет много поводов улыбаться, и не только в офисе.',
        'Дорогая {n}, поздравляю с днём рождения. Спасибо за помощь, терпение и душевность. Пусть всё, что ты отдаёшь, возвращается к тебе.'],
      short: ['Поздравляю, {n}! Года здоровья, радости и успехов.', 'С днём рождения, {n}! Здорово, что ты в команде.', '{n}, до 120, и пусть кофе всегда будет горячим.'],
      funny: ['Поздравляем, {n}! Мы решили, что сегодня тебе можно не отвечать на письма. Решение не утверждено, но мы постараемся.',
        '{n}, с днём рождения! Желаем года, в котором каждое совещание заканчивается раньше времени.',
        'Поздравляем, {n}! Пусть принтер всегда работает, парковка ждёт тебя, а торт на кухне не заканчивается до твоего прихода.'],
      formal: ['{n}, тёплые поздравления с днём рождения. Желаем года здоровья, удовлетворения и успехов во всех делах.',
        '{n}, поздравляем с днём рождения. Мы очень ценим ваш вклад и надеемся продолжать работать вместе.',
        '{n}, поздравляем с днём рождения. Пусть это будет год плодотворной работы и хорошего времени с семьёй.'],
      team: ['{n}, от всей команды: поздравляем! Ты важная часть нас, и мы рады, что ты здесь. Отличного года!',
        'Все вместе: с днём рождения, {n}! Пусть год будет полон успехов, и давай отмечать их вместе.',
        'Поздравляем {n} от всех коллег. Спасибо, что всегда готова помочь. До 120!']
    };
    var i = 0;
    var make = function () {
      var list = W[val('tone') || 'warm'];
      var t = list[i % list.length].split('{n}').join(val('name') || 'коллега');
      if (val('extra')) t += '\n' + val('extra');
      if (val('from')) t += '\n\nС уважением, ' + val('from');
      out(t); status('');
    };
    on('[data-make]', function () { i = 0; make(); });
    on('[data-next]', function () { i++; make(); });
  }

  if (kind === 'preda') {
    on('[data-check]', function () {
      var n = all('input[data-s]:checked').length, urgent = all('input[data-u]:checked').length;
      var r;
      if (urgent) r = 'Вы отметили то, с чем нельзя ждать. Боль в груди, одышка или обморок: немедленно звоните в «Маген Давид Адом» 101. Мысли причинить себе вред: позвоните в ЭРАН 1201 или 101, либо идите в приёмное отделение, и не оставайтесь в одиночестве.';
      else if (n >= 5) r = 'Отмечено симптомов: ' + n + '. Это тяжело нести в одиночку. Стоит обратиться к семейному врачу или психотерапевту, особенно если это длится долго или мешает жить.';
      else if (n) r = 'Отмечено симптомов: ' + n + '. Такие реакции часто бывают после расставания. Если со временем они не ослабевают или мешают повседневной жизни, обратитесь к специалисту.';
      else r = 'Вы не отметили симптомов. И тогда тоже нормально грустить.';
      out(r + '\n\nЭто не диагноз.');
      status('');
    });
  }
})();
