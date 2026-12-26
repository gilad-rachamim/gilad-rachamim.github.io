(function () {
  var root = document.querySelector('[data-gal90]');
  if (!root) return;
  var $ = function (n) { return root.querySelector('[data-gal90-' + n + ']'); };
  var on = function (n, ev, f) { var e = $(n); if (e) e.addEventListener(ev, f); };
  var status = function (t) { var e = $('status'); if (e) e.textContent = t; };
  var copy = function (text) {
    var fail = function () { status('Не удалось скопировать. Выделите текст и скопируйте вручную.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { status('Скопировано.'); }, fail);
  };
  on('print', 'click', function () { window.print(); });

  if (root.getAttribute('data-gal90') === 'pan') {
    var BASE = 30 * 11 * 7, lines = [];
    var ITEMS = [[3, 'egg'], [1, 'стакан', 'стак.', 'Сахар'], [2, 'стакан', 'стак.', 'Мука'], [0.5, 'стакан', 'стак.', 'Растительное масло'], [0.75, 'стакан', 'стак.', 'апельсинового сока'],
      [2, 'ч. л.', 'ч. л.', 'разрыхлителя'], [1, 'ч. л.', 'ч. л.', 'ванильного экстракта'], [0.25, 'ч. л.', 'ч. л.', 'Соль']];
    var FRAC = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
    var quarter = function (v) {
      var q = Math.max(1, Math.round(v * 4)) / 4, w = Math.floor(q);
      return (w ? String(w) : '') + (FRAC[q - w] || '');
    };
    var val = function (n, d) { var v = +$(n).value; return v > 0 ? Math.min(v, 100) : d; };
    var draw = function () {
      var l = val('len', 30), w = val('wid', 11), h = val('hei', 7), c = val('count', 1);
      var k = l * w * h / BASE * c;
      var list = $('items');
      list.textContent = '';
      lines = ITEMS.map(function (x) {
        var v = x[0] * k;
        if (x[1] === 'egg') { var e = Math.max(1, Math.round(v)); return e === 1 ? '1 яйцо' : e + ' шт. яиц'; }
        return quarter(v) + ' ' + (Math.round(v * 4) / 4 > 1 ? x[2] : x[1]) + ' ' + x[3];
      });
      lines.forEach(function (t) {
        var li = document.createElement('li'), lab = document.createElement('label'), b = document.createElement('input'), s = document.createElement('span');
        b.type = 'checkbox';
        s.textContent = ' ' + t;
        lab.appendChild(b); lab.appendChild(s); li.appendChild(lab); list.appendChild(li);
      });
      var vol = Math.round(l * w * h * 0.9 / 100) / 10;
      $('info').textContent = 'Расчётный объём формы: ' + vol + ' л. Ингредиенты умножены на ' + (Math.round(k * 100) / 100) + ' по сравнению с базовым рецептом.';
      status('');
    };
    on('preset', 'change', function () {
      var p = $('preset').value.split(',');
      if (p.length === 3) { $('len').value = p[0]; $('wid').value = p[1]; $('hei').value = p[2]; draw(); }
    });
    ['len', 'wid', 'hei'].forEach(function (n) { on(n, 'input', function () { $('preset').value = ''; draw(); }); });
    on('count', 'input', draw);
    on('copy', 'click', function () { copy(lines.join('\n')); });
    draw();
    return;
  }

  var alt = 0;
  var TEXTS = {
    parents: {
      warm: ['Поздравляем с рождением {bat}!\nКакая большая радость пришла в ваш дом. Пусть растёт здоровой и счастливой, для Торы, хупы и добрых дел, и пусть она доставит вам много нахат (радости).',
        'Мы так обрадовались, узнав о рождении {bat}. Пусть вам будет дано растить её с любовью и терпением, пусть дом наполнится её смехом, а мама легко восстановится.'],
      short: ['Мазаль тов с рождением {bat}! Здоровья, радости и много нахат.', 'Добро пожаловать в мир! Мазаль тов с рождением {bat}, и пусть растёт на радость и славу.'],
      verse: ['Мазаль тов с рождением {bat}!\n"אֲחֹתֵנוּ אַתְּ הֲיִי לְאַלְפֵי רְבָבָה" (בראשית כד, ס). Пусть она станет источником благословения для семьи и всего Израиля.',
        'Мазаль тов с рождением {bat}!\n"פִּיהָ פָּתְחָה בְחָכְמָה וְתוֹרַת חֶסֶד עַל לְשׁוֹנָהּ" (משלי לא, כו). Пусть растёт в мудрости и доброте.'],
      fun: ['Мазаль тов с рождением {bat}! В доме появилась новая начальница. Желаем вам спокойных ночей, горячего кофе, который вы действительно допьёте до конца, и много смеха.',
        'Добро пожаловать в клуб счастливых невыспавшихся! Мазаль тов с рождением {bat}. Пусть побольше спит и ещё больше улыбается.'],
      formal: ['Сердечно поздравляем с рождением {bat}. Желаем здоровья маме и малышке, радости и нахат всей семье.',
        'С радостью мы получили весть о рождении {bat}. Примите наши самые добрые пожелания здоровья, успехов и много нахат.']
    },
    grand: {
      warm: ['Мазаль тов с рождением внучки{name}!\nПусть вам доведётся видеть, как она растёт здоровой и счастливой, для Торы, хупы и добрых дел, и получать от неё и всей семьи много нахат.',
        'Какая радость, у вас новая внучка{name}! Долгих и здоровых вам лет, полных объятий, сказок и нахат.'],
      short: ['Мазаль тов, у вас новая внучка{name}! Здоровья и нахат.', 'Мазаль тов с рождением внучки{name}, и пусть она дарит вам много нахат.'],
      verse: ['Мазаль тов с рождением внучки{name}!\n"רַבּוֹת בָּנוֹת עָשׂוּ חָיִל וְאַתְּ עָלִית עַל כֻּלָּנָה" (משלי לא, כט). Пусть она дарит вам много нахат.',
        'Мазаль тов с рождением внучки{name}!\n"בְּנוֹתֵינוּ כְזָוִיֹּת מְחֻטָּבוֹת תַּבְנִית הֵיכָל" (תהלים קמד, יב). Пусть будет гордостью семьи.'],
      fun: ['Мазаль тов с повышением в звании! В семье новая внучка{name}, и отныне баловать можно без ограничений.',
        'Дедушка и бабушка, приготовьтесь: новая внучка{name} и бесконечные фотографии. Мазаль тов!'],
      formal: ['Сердечно поздравляем с рождением внучки{name}. Желаем здоровья, радости и нахат всей семье.',
        'Примите наши самые добрые пожелания по случаю рождения внучки{name}, и пусть вас ждут годы нахат.']
    }
  };
  var v = function (n) { return $(n).value.trim(); };
  var build = function () {
    var names = v('names'), baby = v('baby'), from = v('from'), to = $('to').value;
    var body = TEXTS[to][$('style').value][alt % 2]
      .split('{bat}').join(baby ? 'дочери ' + baby : 'вашей дочери')
      .split('{name}').join(baby ? ' ' + baby : '');
    var out = (names ? names + (to === 'grand' || / ו|,/.test(names) ? ', дорогие наши,' : ',') + '\n' : '') + body + (from ? '\nС любовью, ' + from : '');
    $('out').textContent = out;
    status('');
    return out;
  };
  ['names', 'baby', 'from'].forEach(function (n) { on(n, 'input', build); });
  ['to', 'style'].forEach(function (n) { on(n, 'change', build); });
  on('next', 'click', function () { alt++; build(); });
  on('copy', 'click', function () { copy($('out').textContent); });
  on('share', 'click', function () { window.open('https://wa.me/?text=' + encodeURIComponent($('out').textContent), '_blank', 'noopener'); });
})();
