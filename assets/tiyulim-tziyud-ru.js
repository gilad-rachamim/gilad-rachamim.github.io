// רשימת ציוד לטיול: בוחרים סוג טיול (אפשר כמה), מסמנים מה ארוז, מוסיפים פריטים, ושולחים בווטסאפ.
// הכול נשמר בטלפון (localStorage).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var box = $('ty-list');
  if (!box) return;
  var KEY = 'kelim-tiyulim-tziyud', TOOL = 'tiyulim_tziyud';
  var TYPES = [['yom', 'Поездка на день'], ['laila', 'Ночёвка на природе'], ['tzimer', 'Циммер или отель'], ['chul', 'За границу'], ['yeladim', 'С детьми']];
  // לכל סוג: קבוצות של [שם קבוצה, [[מזהה, פריט, הערה]]]. "base" תמיד מופיע.
  var LISTS = {
    base: [['Всегда', [
      ['mayim', 'Вода, минимум 3 литра на человека', 'летом больше'], ['kova', 'Головной убор и солнцезащитный крем'], ['naalayim', 'Удобная закрытая обувь'],
      ['telefon', 'Заряженный телефон и пауэрбанк'], ['mapa', 'Карта или маршрут, сохранённый в телефоне', 'связь есть не везде'], ['ezra', 'Небольшая аптечка'],
      ['trufot', 'Постоянные лекарства', 'даже на один день'], ['ochel', 'Еда и перекус'], ['sakit', 'Пакет для мусора', 'оставляем место чистым'],
      ['tfila', 'Молитва в дорогу', 'в кармане или в телефоне']]]],
    yom: [['Поездка на день', [
      ['tik', 'Небольшой рюкзак'], ['magvonim', 'Влажные и бумажные салфетки'], ['bgadim', 'Сменная футболка'], ['mishkafei', 'Солнечные очки'],
      ['dmei', 'Мелочь на парковку или вход'], ['mayim2', 'Купальник и полотенце', 'если на маршруте есть вода']]]],
    laila: [['Ночёвка на природе', [
      ['ohel', 'Палатка и колышки'], ['sakshina', 'Спальник и коврик'], ['panas', 'Налобный фонарь и батарейки'], ['chamim', 'Тёплые вещи на вечер', 'даже летом ночью холодно'],
      ['gaz', 'Горелка, газ и зажигалка'], ['sir', 'Кастрюля, посуда и приборы'], ['kafe', 'Кофе, чай и сахар'], ['tzidanit', 'Сумка-холодильник и лёд'],
      ['kisot', 'Складные стулья'], ['chevel', 'Верёвка и прищепки'], ['niyar', 'Туалетная бумага и маленькая лопатка']]]],
    tzimer: [['Циммер или отель', [
      ['ishur', 'Подтверждение брони и телефон места'], ['mitanim', 'Зарядки для всех устройств'], ['bgadim2', 'Одежда на каждый день и запасной комплект'],
      ['pijama', 'Пижама и купальник для джакузи'], ['hygiena', 'Зубная щётка и несессер'], ['ochel2', 'Продукты на утро', 'если нет завтрака'],
      ['shabat', 'На шаббат: свечи, вино, халы и плата', 'проверить, что есть на месте']]]],
    chul: [['За границу', [
      ['darkon', 'Действующий загранпаспорт', 'проверьте срок за несколько месяцев'], ['kartis', 'Билеты и подтверждения отелей в телефоне и на бумаге'], ['bituach', 'Туристическая страховка'],
      ['matbea', 'Местная валюта и кредитная карта'], ['mataem', 'Переходник для розетки'], ['sim', 'Интернет-пакет или местная SIM-карта'],
      ['trufot2', 'Лекарства на все дни и рецепт на английском'], ['kasher', 'Кошерная еда на первые дни', 'и заранее узнайте, где её купить'],
      ['tzilum', 'Фото паспорта в телефоне и на почте']]]],
    yeladim: [['С детьми', [
      ['bgadimy', 'Сменная одежда для каждого ребёнка'], ['chatifimy', 'Перекус и питьё для каждого ребёнка'], ['mischakim', 'Игра или книжка в дорогу'],
      ['agala', 'Коляска или переноска'], ['chitulim', 'Подгузники и салфетки'], ['shem', 'Записка с телефоном родителей в кармане ребёнка'],
      ['kova2', 'Панама каждому ребёнку'], ['tikenot', 'Пластыри и мазь от укусов']]]]
  };
  var st = null;
  try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  // בכניסה הראשונה: דוגמה מלאה עם שמות בדויים.
  if (!st || !st.types) st = { demo: 1, title: 'Кемпинг на Голанах с семьёй Леви', types: ['laila', 'yeladim'], on: { mayim: 1, kova: 1, telefon: 1, ohel: 1, sakshina: 1, panas: 1, bgadimy: 1 }, mine: [{ id: 'm1', name: 'Мангал и уголь' }, { id: 'm2', name: 'Гитара' }] };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }
  function undemo() { if (st.demo) { st.demo = 0; $('ty-demo').hidden = true; } }
  function groups() {
    var g = [];
    ['base'].concat(TYPES.map(function (t) { return t[0]; }).filter(function (k) { return st.types.indexOf(k) > -1; })).forEach(function (k) {
      LISTS[k].forEach(function (x) { g.push([x[0], x[1].map(function (i) { return { id: i[0], name: i[1], note: i[2] || '' }; })]); });
    });
    if (st.mine.length) g.push(['Мои вещи', st.mine.map(function (m) { return { id: m.id, name: m.name, note: '', mine: 1 }; })]);
    return g;
  }
  function li(i) {
    return '<li><label><input type="checkbox" data-id="' + i.id + '"' + (st.on[i.id] ? ' checked' : '') + '><span>' + esc(i.name) + (i.note ? '<small>' + esc(i.note) + '</small>' : '') + '</span>' +
      (i.mine ? '<button class="x" type="button" data-del="' + i.id + '" aria-label="Удалить">×</button>' : '<i></i>') + '</label></li>';
  }
  function draw() {
    $('ty-demo').hidden = !st.demo;
    [].forEach.call($('ty-types').children, function (b) { b.classList.toggle('on', st.types.indexOf(b.getAttribute('data-k')) > -1); });
    var gs = groups();
    box.innerHTML = gs.map(function (g) {
      var n = g[1].filter(function (i) { return st.on[i.id]; }).length;
      return '<div class="ty-grp"><h2>' + esc(g[0]) + ' <small>' + n + '/' + g[1].length + '</small></h2><ul class="ty-ck">' + g[1].map(li).join('') + '</ul></div>';
    }).join('');
    var it = gs.reduce(function (a, g) { return a.concat(g[1]); }, []), n = it.filter(function (i) { return st.on[i.id]; }).length;
    $('ty-bar').style.width = (it.length ? n / it.length * 100 : 0) + '%';
    $('ty-txt').textContent = n === it.length && n ? 'Всё собрано ✓ Счастливого пути!' : n + ' из ' + it.length + ' собрано';
    var title = st.title || 'Список вещей в поездку', link = '\n\n' + location.origin + location.pathname;
    var miss = gs.map(function (g) { var m = g[1].filter(function (i) { return !st.on[i.id]; }); return m.length ? '*' + g[0] + '*\n' + m.map(function (i) { return '▫️ ' + i.name; }).join('\n') : ''; }).filter(Boolean).join('\n\n');
    var full = gs.map(function (g) { return '*' + g[0] + '*\n' + g[1].map(function (i) { return (st.on[i.id] ? '✅ ' : '▫️ ') + i.name; }).join('\n'); }).join('\n\n');
    $('ty-wa-miss').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(miss ? 'Чего не хватает (' + title + '):\n\n' + miss + link : title + ': всё собрано ✓ Счастливого пути!' + link);
    $('ty-wa-all').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent('*' + title + '*\n\n' + full + '\n\nОтмечайте в телефоне, что собрано:' + link);
  }
  $('ty-types').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var k = b.getAttribute('data-k'), i = st.types.indexOf(k);
    if (i > -1) st.types.splice(i, 1); else st.types.push(k);
    undemo(); save(); draw(); used('type');
  });
  $('ty-title').addEventListener('input', function () { st.title = this.value.trim(); undemo(); save(); draw(); });
  box.addEventListener('change', function (e) {
    var id = e.target.getAttribute('data-id'); if (!id) return;
    if (e.target.checked) st.on[id] = 1; else delete st.on[id];
    undemo(); save(); draw();
    if (!checked) { checked = 1; used('check'); }
  });
  var checked = 0;
  box.addEventListener('click', function (e) {
    var d = e.target.closest('[data-del]'); if (!d) return;
    e.preventDefault();
    var id = d.getAttribute('data-del');
    st.mine = st.mine.filter(function (m) { return m.id !== id; }); delete st.on[id]; save(); draw();
  });
  $('ty-add').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('ty-new').value.trim(); if (!v) return;
    st.mine.push({ id: 'm' + Date.now(), name: v }); $('ty-new').value = ''; undemo(); save(); draw(); used('add');
  });
  $('ty-reset').addEventListener('click', function () { if (confirm('Снять все отметки для следующей поездки? Добавленные вами вещи останутся.')) { st.on = {}; save(); draw(); } });
  $('ty-demo-x').addEventListener('click', function () { st = { demo: 0, title: '', types: ['yom'], on: {}, mine: [] }; save(); $('ty-title').value = ''; draw(); });
  ['ty-wa-miss', 'ty-wa-all'].forEach(function (id) { $(id).addEventListener('click', function () { used('wa'); }); });
  $('ty-title').value = st.title || '';
  draw();
})();
