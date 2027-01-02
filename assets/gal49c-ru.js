/* גל 49, קבוצה c: מזוזה, טבילת כלים, ברקים ורעמים. */
(function (root) {
  'use strict';
  var OPEN = 'בָּרוּךְ אַתָּה יי אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם ';
  var B = {
    mezuza: OPEN + 'אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ לִקְבֹּעַ מְזוּזָה',
    kli: OPEN + 'אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל טְבִילַת כְּלִי',
    kelim: OPEN + 'אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל טְבִילַת כֵּלִים',
    barak: OPEN + 'עוֹשֶׂה מַעֲשֵׂה בְרֵאשִׁית',
    raam: OPEN + 'שֶׁכֹּחוֹ וּגְבוּרָתוֹ מָלֵא עוֹלָם'
  };
  /* [מפתח, שם, פסק, הסבר] */
  var ROOMS = [
    ['salon', 'гостиная, спальня, детская', 'Обязательна, с благословением', 'В жилой комнате, в том числе там, где спят, нужна мезуза (Шулхан арух, Йоре деа 286:2, в глоссе).'],
    ['machsan', 'Кладовая внутри дома', 'Обязательна', 'На сарае для соломы и на дровяном сарае тоже нужна мезуза (там же 286:2). При очень малом размере спросите рава.'],
    ['sherutim', 'Туалет или ванная', 'Освобождается', 'Они не предназначены для достойного жилья (там же 286:4).'],
    ['nodelet', 'Проём без двери', 'Обязательна, но есть мнение, что освобождается', 'Когда есть два косяка и притолока. Из-за спора спросите рава, произносить ли благословение (там же 286:15).'],
    ['nomashkof', 'Проём без притолоки или только с одной стороной', 'Освобождается', 'Без двух косяков и притолоки обязанности нет (там же 287:1). Случаи с арками и колоннами требуют проверки.'],
    ['schirut', 'Съёмная квартира в Стране Израиля', 'Обязательна сразу', 'Арендатор в Стране Израиля обязан сразу ради заселения Страны Израиля (там же 286:22).'],
    ['mirpeset', 'Балкон, двор, лестница, стоянка', 'Зависит от случая', 'Закрытый балкон или сад от 4 м² с притолокой: обязательна (по раву Шаулю Азриэлю). В остальных случаях спросите рава.']
  ];
  var KELIM = [
    ['metal', 'Металлическая посуда (нержавеющая сталь, алюминий, серебро)', 'bless', 'Металлическая столовая посуда требует окунания (Шулхан арух, Йоре деа 120:1).'],
    ['glass', 'Стеклянная посуда', 'bless', 'Стекло упоминается в «Шулхан арух» вместе с металлом (120:1).'],
    ['pirex', 'Жаропрочное стекло', 'bless', 'Закон как для стекла.'],
    ['glazed', 'Глазурованная глина, керамика или фарфор', 'nobless', 'Многие обычно окунают без благословения из-за покрытия. Есть облегчающие и есть устрожающие.'],
    ['lead', 'Посуда, покрытая внутри свинцом', 'nobless', 'В глоссе: окунают без благословения, и так принято (120:1).'],
    ['wood', 'Дерево', 'none', 'Деревянная посуда не требует окунания (Рамбам, Законы о запрещённой пище 17:6).'],
    ['stone', 'Камень или мрамор', 'none', 'Каменная посуда не требует окунания (там же).'],
    ['clay', 'Неглазурованная глина', 'none', 'Глиняная посуда не требует окунания (там же).'],
    ['plastic', 'Пластик, силикон, меламин', 'none', 'Они не входят в число упомянутых материалов, и принято освобождать. Некоторые окунают без благословения.'],
    ['disposable', 'Одноразовая алюминиевая форма', 'ask', 'Есть облегчающие при одноразовом использовании и есть требующие окунания. Спросите рава.'],
    ['electric', 'Электроприбор с металлической или стеклянной поверхностью', 'ask', 'Окунание может повредить прибор, и у законоучителей есть несколько путей. Спросите рава перед окунанием.'],
    ['tripod', 'Таганок или подставка под кастрюлю без контакта с пищей', 'none', 'Не требует окунания (120:4).'],
    ['knife', 'Нож для шхиты (ритуального убоя)', 'nobless', 'Есть спор, и лучше окунуть без благословения (120:5, в глоссе).'],
    ['borrow', 'Посуда, взятая взаймы или напрокат у нееврея', 'none', 'Не требует окунания (120:8). Если еврей купил её и дал взаймы, окунать нужно.'],
    ['jew', 'Посуда, которую еврей изготовил себе из материалов еврея', 'none', 'Обязанность относится к посуде, перешедшей из рук нееврея (120:10).']
  ];
  var VERDICT = { bless: 'Окунание с благословением', nobless: 'Окунание без благословения', none: 'Окунание не требуется', ask: 'Вопрос к раву' };

  function find(list, k) { return list.filter(function (x) { return x[0] === k; })[0] || list[0]; }
  function room(k) { var r = find(ROOMS, k); return { verdict: r[2], why: r[3] }; }
  /* גובה המשקוף ואורך בית המזוזה בסנטימטרים; טפח בערך 8 ס"מ */
  function height(door, len) {
    door = Number(door); len = Number(len);
    if (!(door >= 100 && door <= 600) || !(len > 0 && len <= 60)) return { ok: false, text: 'Введите высоту проёма от 100 до 600 см и длину футляра мезузы до 60 см.' };
    var low = Math.ceil(door * 2 / 3), high = Math.floor(door - 8), last = high - len;
    if (last < low) return { ok: false, low: low, high: high, text: 'Футляр мезузы слишком длинный для верхней трети такого проёма. Выберите футляр покороче или спросите рава.' };
    return { ok: true, low: low, high: high, text: 'Низ футляра мезузы: на высоте ' + low + ' см от пола или чуть выше. Верх: не выше ' + high + ' см.' };
  }
  function kli(k, count) {
    var r = find(KELIM, k), n = Number(count) || 1;
    var out = { code: r[2], verdict: VERDICT[r[2]], why: r[3], blessing: r[2] === 'bless' ? (n > 1 ? B.kelim : B.kli) : '' };
    return out;
  }
  /* what: barak | raam | both ; late: עבר יותר מכדי דיבור ; again: כבר ברכתם ; cleared: השמים התבהרו מאז */
  function storm(what, late, again, cleared) {
    if (late) return { blessing: '', text: 'Прошло больше времени, чем «תוך כדי דיבור»: сейчас не благословляют. Дождитесь следующей молнии или грома.' };
    if (again && !cleared) return { blessing: '', text: 'Вы уже благословили, и тучи не рассеялись: первое благословение освобождает, повторно не благословляют.' };
    if (what === 'raam') return { blessing: B.raam, text: 'На гром принято произносить «שכוחו וגבורתו מלא עולם».' };
    if (what === 'both') return { blessing: B.barak, text: 'Молния и гром вместе: одно благословение, «עושה מעשה בראשית», на оба явления.' };
    return { blessing: B.barak, text: 'На молнию принято произносить «עושה מעשה בראשית».' };
  }
  function distance(sec) {
    sec = Number(sec);
    if (!(sec >= 0 && sec <= 120)) return 'Введите число секунд от 0 до 120.';
    var km = sec * 343 / 1000;
    return 'Молния была примерно в ' + km.toFixed(1).replace('.', ',') + ' км.' + (sec <= 30 ? ' Это близко: зайдите в здание.' : '');
  }

  var api = { B: B, ROOMS: ROOMS, KELIM: KELIM, VERDICT: VERDICT, room: room, height: height, kli: kli, storm: storm, distance: distance };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (!root.document) return;

  function $(el, s) { return el.querySelector('[data-g49-' + s + ']'); }
  function copy(text, note) {
    function done() { note.textContent = 'Текст скопирован.'; }
    function fail() { note.textContent = 'Выделите текст и скопируйте вручную.'; }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, fail); else fail();
  }
  function share(text, note) {
    if (navigator.share) navigator.share({ text: text, url: location.href }).catch(function () {});
    else copy(text + '\n' + location.href, note);
  }
  function actions(el, get) {
    var note = $(el, 'msg');
    $(el, 'copy').addEventListener('click', function () { copy(get(), note); });
    $(el, 'share').addEventListener('click', function () { share(get(), note); });
  }
  function on(input, fn) { input.addEventListener('input', fn); input.addEventListener('change', fn); }

  function mezuza(el) {
    var sel = $(el, 'room'), door = $(el, 'door'), len = $(el, 'len');
    function draw() {
      var r = room(sel.value);
      $(el, 'verdict').textContent = r.verdict + '. ' + r.why;
      $(el, 'height').textContent = height(door.value, len.value).text;
    }
    [sel, door, len].forEach(function (x) { on(x, draw); });
    actions(el, function () { return B.mezuza; });
    draw();
  }
  function tvila(el) {
    var sel = $(el, 'kli'), count = $(el, 'count'), cur = '';
    function draw() {
      var r = kli(sel.value, count.value);
      cur = r.blessing;
      $(el, 'verdict').textContent = r.verdict + '. ' + r.why;
      $(el, 'bless').textContent = cur || (r.code === 'nobless' ? 'Окунают без благословения.' : r.code === 'none' ? 'Благословение не нужно.' : 'Сначала выясните, а потом благословите по указанию.');
    }
    [sel, count].forEach(function (x) { on(x, draw); });
    actions(el, function () { return cur || $(el, 'verdict').textContent; });
    draw();
  }
  function storms(el) {
    var what = 'barak', nusach = 'with', late = $(el, 'late'), again = $(el, 'again'), cleared = $(el, 'cleared'), cur = '';
    var btns = el.querySelectorAll('[data-g49-what]');
    function draw() {
      var r = storm(what, late.checked, again.checked, cleared.checked);
      cur = nusach === 'marokko' ? r.blessing.replace(OPEN, 'בָּרוּךְ ') : r.blessing;
      $(el, 'verdict').textContent = r.text;
      $(el, 'bless').textContent = cur || 'Сейчас благословение не произносится.';
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        what = b.getAttribute('data-g49-what');
        btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        draw();
      });
    });
    var nb = el.querySelectorAll('[data-g49-nusach]');
    nb.forEach(function (b) {
      b.addEventListener('click', function () {
        nusach = b.getAttribute('data-g49-nusach');
        nb.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        draw();
      });
    });
    [late, again, cleared].forEach(function (x) { on(x, draw); });
    var sec = $(el, 'sec');
    on(sec, function () { $(el, 'dist').textContent = distance(sec.value); });
    actions(el, function () { return cur || $(el, 'verdict').textContent; });
    draw();
  }
  root.document.querySelectorAll('[data-g49="mezuza"]').forEach(mezuza);
  root.document.querySelectorAll('[data-g49="tvila"]').forEach(tvila);
  root.document.querySelectorAll('[data-g49="reamim"]').forEach(storms);
})(typeof window !== 'undefined' ? window : {});
