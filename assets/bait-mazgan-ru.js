/* שלט למזגן – בדיקת טלפון, מונה קודים, השלטים של הבית. הכול נשמר רק בטלפון (localStorage). */
(function () {
  var KEY = 'bait_mazgan_v1';
  var $ = function (id) { return document.getElementById(id); };
  var used = {};
  function use(act) { if (used[act]) return; used[act] = 1; if (window.toolUsed) window.toolUsed('mazgan', { how: act }); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return ('00' + n).slice(-3); }

  var st = load() || {
    n: 1, brand: 'Tadiran',
    list: [{ room: 'Гостиная', brand: 'Tadiran', code: '012', note: 'Только пример, код ненастоящий. Удалится, когда вы добавите пульт', ex: 1 }]
  };

  var CODES = {
    'Tadiran': '947 501 508 509 532 630 969 978 979 991', 'Electra': '131 952 982', 'Tornado': '441',
    'Mitsubishi': '551-599', 'LG': '600-609', 'Samsung': '610-629', 'Gree': '0 20-39', 'Haier': '1-19',
    'Midea': '40-58', "Fujitsu": '700-719', 'Daikin': '740-759', 'Sharp': '720-739', 'Toshiba': '630-639'
  };
  function codes(brand) {
    var out = [];
    (CODES[brand] || '').split(' ').filter(Boolean).forEach(function (p) {
      var r = p.split('-'), i = +r[0], to = +(r[1] || r[0]);
      for (; i <= to; i++) out.push(i);
    });
    return out;
  }
  function first() { var c = codes(st.brand); return c.length ? c[0] : 1; }
  function step(d) {
    var c = codes(st.brand);
    if (!c.length) return Math.min(999, Math.max(1, st.n + d));
    var i = c.indexOf(st.n);
    return c[i < 0 ? 0 : Math.min(c.length - 1, Math.max(0, i + d))];
  }

  var PH = {
    samsung: ['no', 'В Samsung нет инфракрасного передатчика', 'Samsung перестал ставить такой передатчик в телефоны после Galaxy S6 (2015). Ни один новый Galaxy, включая серии S и A, не может сам подавать сигнал кондиционеру. Выберите один из трёх способов ниже. Если кондиционер умный, проще всего SmartThings, который у вас уже установлен.'],
    iphone: ['no', 'В iPhone нет инфракрасного передатчика', 'Ни один iPhone не выпускался с таким передатчиком. Удобный путь: Wi-Fi-хаб или умный кондиционер с приложением производителя.'],
    xiaomi: ['ok', 'Скорее всего, да!', 'В большинстве телефонов Xiaomi, Redmi и Poco есть передатчик. Найдите в телефоне приложение «Пульт» или Mi Remote (обычно уже установлено), выберите «Кондиционер» и бренд. Как проверить? Посмотрите на верхний торец телефона: маленькая тёмная точка рядом с микрофоном — это и есть передатчик.'],
    huawei: ['ok', 'В некоторых моделях есть', 'Во многих моделях Huawei и Honor есть передатчик, и приложение «Пульт ДУ» (Smart Remote) установлено заранее. Если его нет в телефоне, передатчика, скорее всего, нет, тогда выберите способ ниже.'],
    pixel: ['no', 'В Pixel нет передатчика', 'Телефоны Google выпускаются без инфракрасного передатчика. Выберите один из трёх способов ниже.'],
    other: ['', 'Как проверить самому', 'Посмотрите на верхний торец телефона: маленькая тёмная точка, похожая на линзу, обычно и есть передатчик. Можно также установить приложение-пульт: если оно пишет, что передатчика нет, выберите способ ниже.']
  };

  function phone(k) {
    var p = PH[k]; if (!p) return;
    [].forEach.call(document.querySelectorAll('#mz-phones .chip'), function (b) { b.classList.toggle('on', b.getAttribute('data-ph') === k); });
    var r = $('mz-phone-res');
    r.className = 'box mz-res' + (p[0] ? ' mz-' + p[0] : '');
    r.innerHTML = '<b>' + esc(p[1]) + '</b><p style="margin:.3rem 0 0">' + esc(p[2]) + '</p>';
    st.ph = k; save(); use('phone');
  }

  function count() {
    var c = codes(st.brand);
    if (c.length && c.indexOf(st.n) < 0) st.n = c[0];
    var done = c.length ? c.indexOf(st.n) : st.n - 1;
    $('mz-num').textContent = pad(st.n);
    $('mz-tried').textContent = done > 0 ? 'Уже проверено кодов: ' + done + ' (' + st.brand + '). Продолжаем с ' + pad(st.n) + '.' : '';
    $('mz-brand-codes').textContent = c.length
      ? 'У ' + st.brand + ' кодов для проверки: ' + c.length + '. Счётчик ниже перебирает только их.'
      : 'У нас нет кодов для ' + st.brand + '. Лучше автопоиск.';
  }

  function list() {
    var ul = $('mz-list');
    if (!st.list.length) { ul.innerHTML = '<li class="muted">Пока нет сохранённых пультов.</li>'; }
    else ul.innerHTML = st.list.map(function (x, i) {
      return '<li><span><b>' + esc(x.room) + '</b> · ' + esc(x.brand) + (x.note ? '<br><span class="muted">' + esc(x.note) + '</span>' : '') + '</span>' +
        '<span><span class="k">' + esc(x.code) + '</span> <button type="button" class="btn btn-line btn-sm" data-del="' + i + '" aria-label="Удалить">✕</button></span></li>';
    }).join('');
    var t = '❄️ Коды кондиционеров дома:\n' + st.list.filter(function (x) { return !x.ex; }).map(function (x) {
      return '• ' + x.room + ' (' + x.brand + '): код ' + x.code + (x.note ? ' – ' + x.note : '');
    }).join('\n');
    $('mz-wa').href = 'https://wa.me/?text=' + encodeURIComponent(t);
  }

  function init() {
    if (!$('mz-num')) return;
    [].forEach.call(document.querySelectorAll('#mz-phones .chip'), function (b) {
      b.addEventListener('click', function () { phone(b.getAttribute('data-ph')); });
    });
    if (st.ph) phone(st.ph);
    var sel = $('mz-brand'); sel.value = st.brand;
    sel.addEventListener('change', function () {
      if (sel.value !== st.brand) { st.brand = sel.value; st.n = first(); save(); count(); }
      $('mz-fbrand').value = st.brand;
    });
    $('mz-fbrand').value = st.brand;
    $('mz-next').addEventListener('click', function () { st.n = step(1); save(); count(); use('next'); });
    $('mz-minus').addEventListener('click', function () { st.n = step(-1); save(); count(); });
    $('mz-reset').addEventListener('click', function () { st.n = first(); save(); count(); });
    $('mz-found').addEventListener('click', function () {
      $('mz-code').value = pad(st.n); $('mz-fbrand').value = st.brand;
      $('mz-form').scrollIntoView({ behavior: 'smooth', block: 'center' }); $('mz-room').focus();
    });
    $('mz-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var code = $('mz-code').value.trim(); if (!code) { $('mz-code').focus(); return; }
      st.list = st.list.filter(function (x) { return !x.ex; });
      st.list.push({ room: $('mz-room').value.trim() || 'Кондиционер', brand: $('mz-fbrand').value.trim() || st.brand, code: code, note: $('mz-note').value.trim() });
      st.n = first(); save(); list(); count(); use('add');
      $('mz-room').value = ''; $('mz-code').value = ''; $('mz-note').value = '';
    });
    $('mz-list').addEventListener('click', function (e) {
      var b = e.target.closest('[data-del]'); if (!b) return;
      st.list.splice(+b.getAttribute('data-del'), 1); save(); list();
    });
    $('mz-wa').addEventListener('click', function () { use('wa'); });
    count(); list();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
