// סורק מזון לפי ברקוד (/kelim/briut/sorek-mazon/). הנתונים מ-Open Food Facts (ODbL), ישר מהדפדפן, בלי שרת שלנו.
// קריאה אחת לכל סריקה; תוצאות נשמרות ב-localStorage כדי לא לחזור על קריאה. אין ציון משלנו: רק מה שכתוב במאגר וספי הסימון האדום.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('sm-form')) return;
  var API = 'https://world.openfoodfacts.org/api/v2/product/';
  var FIELDS = 'code,product_name,product_name_he,brands,quantity,nutriments,nutriscore_grade,nova_group,categories_tags,ingredients_text_he,ingredients_text,additives_tags,allergens_tags,traces_tags,ingredients_analysis_tags,image_front_small_url';
  var KEY = 'kelim-briut-sorek-mazon';
  var V = '/assets/vendor/zxing/';
  // ספי הסימון האדום ל-100 גרם / 100 מ"ל (נתרן במ"ג)
  var LIM = { solid: { sugars: 10, sat: 4, sodium: 400 }, drink: { sugars: 5, sat: 3, sodium: 300 } };
  var ALL = { 'en:gluten': 'Глютен', 'en:milk': 'Молоко', 'en:eggs': 'Яйца', 'en:peanuts': 'Арахис', 'en:nuts': 'Орехи', 'en:soybeans': 'Соя', 'en:sesame-seeds': 'Кунжут', 'en:fish': 'Рыба', 'en:celery': 'Сельдерей', 'en:mustard': 'Горчица', 'en:crustaceans': 'Ракообразные', 'en:molluscs': 'Моллюски', 'en:lupin': 'Люпин', 'en:sulphur-dioxide-and-sulphites': 'Сульфиты' };
  // EXAMPLE: צילום מצב של הנתונים במאגר, כדי שהדף יראה דוגמה מלאה בלי קריאה לרשת
  var EXAMPLE = { code: '7290000066318', name: 'Бамба', brand: 'Осем', q: '', drink: false, kcal: 535, sugars: 3.5, sat: 3.9, sodium: 390, protein: 17, fat: null, carbs: null, fiber: null, salt: null, grade: 'd', nova: null, ingr: '', add: null, allergens: ['en:peanuts'], traces: [], analysis: [], img: '', example: true };
  var done = {}, zxP = null, stream = null, loopT = 0, scanning = false, native = null, canvas = null, busy = false, current = null;

  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed('briut_sorek_mazon', { action: x }); }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || '{}'); return { hist: s.hist || [], prefs: s.prefs || [] }; } catch (e) { return { hist: [], prefs: [] }; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  function info(t, cls) { var m = $('sm-info'); m.textContent = t; m.className = 'sm-info' + (cls ? ' ' + cls : ''); }
  function num(v) { v = parseFloat(v); return isFinite(v) ? v : null; }
  function fmt(v, unit) { return v == null ? 'нет данных' : (Math.round(v * 10) / 10) + ' ' + unit; }

  function parse(p, code) {
    var n = p.nutriments || {}, cats = p.categories_tags || [];
    var sodium = num(n.sodium_100g); if (sodium != null) sodium = sodium * 1000;
    if (sodium == null && num(n.salt_100g) != null) sodium = num(n.salt_100g) * 400;
    var drink = cats.indexOf('en:beverages') >= 0 || cats.indexOf('en:milks') >= 0 || cats.indexOf('en:plant-based-beverages') >= 0;
    var img = String(p.image_front_small_url || '');
    return {
      code: code, name: p.product_name_he || p.product_name || 'Товар без названия в базе', brand: p.brands || '', q: p.quantity || '', drink: drink,
      kcal: num(n['energy-kcal_100g']), sugars: num(n.sugars_100g), sat: num(n['saturated-fat_100g']), sodium: sodium,
      protein: num(n.proteins_100g), fat: num(n.fat_100g), carbs: num(n.carbohydrates_100g), fiber: num(n.fiber_100g), salt: num(n.salt_100g),
      grade: /^[a-e]$/.test(p.nutriscore_grade || '') ? p.nutriscore_grade : '', nova: num(p.nova_group),
      ingr: p.ingredients_text_he || p.ingredients_text || '', add: p.additives_tags || null,
      allergens: p.allergens_tags || [], traces: p.traces_tags || [], analysis: p.ingredients_analysis_tags || [],
      img: img.indexOf('https://images.openfoodfacts.org/') === 0 ? img : ''
    };
  }

  function flags(p) {
    var l = p.drink ? LIM.drink : LIM.solid, out = [], unknown = [];
    [['sugars', 'Сахар', 'г'], ['sat', 'Насыщенный жир', 'г'], ['sodium', 'Натрий', 'мг']].forEach(function (x) {
      var v = p[x[0]];
      if (v == null) unknown.push(x[1]);
      else if (v > l[x[0]]) out.push({ label: x[1] + ' в большом количестве', why: fmt(v, x[2]) + ' на 100 ' + (p.drink ? 'мл' : 'г') + ', выше порога ' + l[x[0]] });
    });
    return { high: out, unknown: unknown };
  }

  function myAlerts(p, prefs) {
    var out = [];
    prefs.forEach(function (k) {
      if (k === 'vegan') { if (p.analysis.indexOf('en:non-vegan') >= 0) out.push('По данным базы: не веганский'); else if (p.analysis.indexOf('en:vegan') < 0) out.push('Недостаточно данных, чтобы определить, веганский ли'); return; }
      if (k === 'palm') { if (p.analysis.indexOf('en:palm-oil') >= 0) out.push('По данным базы: содержит пальмовое масло'); else if (p.analysis.indexOf('en:palm-oil-free') < 0) out.push('Недостаточно данных о пальмовом масле'); return; }
      if (p.allergens.indexOf(k) >= 0) out.push('Содержит: ' + ALL[k]);
      else if (p.traces.indexOf(k) >= 0) out.push('Может содержать: ' + ALL[k]);
      else if (!p.allergens.length) out.push('В базе нет данных об аллергенах – проверьте: ' + ALL[k] + ' (по упаковке)');
      else out.push(ALL[k] + ' – в базе не указано, но это не подтверждает отсутствие. Проверьте упаковку');
    });
    return out;
  }

  function offLink(code, text) {
    var a = el('a', text); a.href = 'https://il.openfoodfacts.org/product/' + encodeURIComponent(code); a.target = '_blank'; a.rel = 'noopener'; return a;
  }

  function card(p) {
    var box = $('sm-res'), prefs = load().prefs; box.textContent = ''; box.hidden = false; current = p;
    if (p.example) box.appendChild(el('p', 'Пример – отсканируйте свой товар, чтобы заменить его', 'sm-tag'));
    var head = el('div', null, 'sm-head');
    if (p.img) { var im = el('img'); im.src = p.img; im.alt = 'Упаковка: ' + p.name; im.width = 90; im.height = 90; head.appendChild(im); }
    var t = el('div'); var h = el('h2', p.name); h.dir = 'auto'; t.appendChild(h);
    t.appendChild(el('p', [p.brand, p.q, 'Штрихкод ' + p.code].filter(Boolean).join(' · '), 'sm-sub')); head.appendChild(t); box.appendChild(head);

    var al = myAlerts(p, prefs);
    if (al.length) { var u = el('ul', null, 'sm-my'); al.forEach(function (x) { u.appendChild(el('li', x)); }); box.appendChild(el('h3', 'По вашим настройкам')); box.appendChild(u); }

    var f = flags(p);
    box.appendChild(el('h3', 'Сахар, насыщенный жир и натрий' + (p.drink ? ' (по порогам для напитков)' : '')));
    if (f.high.length) { var ul = el('ul', null, 'sm-red'); f.high.forEach(function (x) { var li = el('li'); li.appendChild(el('b', x.label)); li.appendChild(el('span', x.why)); ul.appendChild(li); }); box.appendChild(ul); }
    else if (!f.unknown.length) box.appendChild(el('p', 'По данным базы ни один из трёх не превышает порог красной маркировки. Это не значит, что продукт полезен.', 'sm-ok'));
    if (f.unknown.length) box.appendChild(el('p', 'Нет данных по показателям: ' + f.unknown.join(', ') + ', поэтому нельзя узнать, ' + (f.unknown.length > 1 ? 'высоки ли они' : 'высок ли он') + '.', 'sm-miss'));

    var grades = el('p', null, 'sm-grades');
    if (p.grade) { grades.appendChild(el('span', 'Nutri-Score ' + p.grade.toUpperCase(), 'sm-ns sm-ns-' + p.grade)); }
    else grades.appendChild(el('span', 'Для этого товара нет Nutri-Score', 'sm-miss'));
    if (p.nova) grades.appendChild(el('span', 'Обработка NOVA ' + p.nova + ' из 4' + (p.nova === 4 ? ' (ультраобработанный)' : ''), 'sm-nova'));
    box.appendChild(grades);

    var tb = el('table', null, 'sm-t'); tb.appendChild(el('caption', 'Значения на 100 ' + (p.drink ? 'мл' : 'г')));
    [['Энергия', p.kcal, 'ккал'], ['Белок', p.protein, 'г'], ['Углеводы', p.carbs, 'г'], ['из них сахара', p.sugars, 'г'], ['Жиры', p.fat, 'г'], ['из них насыщенные', p.sat, 'г'], ['Клетчатка', p.fiber, 'г'], ['Натрий', p.sodium, 'мг']].forEach(function (r) {
      var tr = el('tr'), th = el('th', r[0]); th.scope = 'row'; tr.appendChild(th); tr.appendChild(el('td', fmt(r[1], r[2]))); tb.appendChild(tr);
    });
    box.appendChild(tb);

    var al2 = p.allergens.concat(p.traces).map(function (k) { return ALL[k]; }).filter(Boolean);
    box.appendChild(el('p', 'Аллергены, указанные в базе: ' + (al2.length ? al2.filter(function (x, i) { return al2.indexOf(x) === i; }).join(', ') : 'нет данных') + '.'));
    if (p.add && p.add.length) box.appendChild(el('p', 'Найденные пищевые добавки (' + p.add.length + '): ' + p.add.map(function (x) { return x.replace('en:', '').toUpperCase(); }).join(', ')));
    var ing = el('details'); ing.appendChild(el('summary', 'Состав')); var ip = el('p', p.ingr || 'В базе нет состава для этого товара.'); ip.dir = 'auto'; ing.appendChild(ip); box.appendChild(ing);

    var more = el('p', 'Чего-то не хватает или есть ошибка? ', 'sm-fix'); more.appendChild(offLink(p.code, 'Дополните данные в Open Food Facts')); box.appendChild(more);
    box.appendChild(el('p', 'Источник: Open Food Facts (ODbL), данные добавляют пользователи, они могут быть ошибочными или устаревшими. Фото: CC BY-SA. Только общая информация, не медицинская консультация.', 'sm-src'));

    var row = el('div', null, 'sm-btns');
    var wa = el('a', 'Отправить в WhatsApp', 'btn btn-gold btn-sm');
    var lines = [p.name + (p.brand ? ' (' + p.brand + ')' : '')].concat(f.high.map(function (x) { return '🔴 ' + x.label; }), p.grade ? ['Nutri-Score ' + p.grade.toUpperCase()] : [], ['Проверено на: https://hakelim.com/kelim/briut/sorek-mazon/']);
    wa.href = 'https://wa.me/?text=' + encodeURIComponent(lines.join('\n')); wa.target = '_blank'; wa.rel = 'noopener'; wa.addEventListener('click', function () { used('wa'); });
    var cmp = el('button', 'Сравнить с другим товаром', 'btn btn-line btn-sm'); cmp.type = 'button'; cmp.addEventListener('click', function () { addCompare(p); });
    var pr = el('button', 'Распечатать', 'btn btn-line btn-sm'); pr.type = 'button'; pr.addEventListener('click', function () { used('print'); window.print(); });
    row.appendChild(wa); row.appendChild(cmp); row.appendChild(pr); box.appendChild(row);
  }

  var compare = [];
  function addCompare(p) {
    compare = compare.filter(function (x) { return x.code !== p.code; }); compare.push(p); if (compare.length > 2) compare.shift();
    var box = $('sm-cmp'); box.textContent = ''; box.hidden = false; used('compare');
    box.appendChild(el('h2', 'Сравнение'));
    if (compare.length < 2) { box.appendChild(el('p', p.name + ' выбран. Теперь отсканируйте второй товар и тоже нажмите «Сравнить».')); return; }
    var tb = el('table', null, 'sm-t'), tr = el('tr'); tr.appendChild(el('td', ''));
    compare.forEach(function (x) { var th = el('th', x.name); th.scope = 'col'; th.dir = 'auto'; tr.appendChild(th); }); tb.appendChild(tr);
    [['ккал', 'kcal'], ['Сахара (г)', 'sugars'], ['Насыщенный жир (г)', 'sat'], ['Натрий (мг)', 'sodium'], ['Белок (г)', 'protein'], ['Nutri-Score', 'grade']].forEach(function (r) {
      var row = el('tr'), th = el('th', r[0]); th.scope = 'row'; row.appendChild(th);
      compare.forEach(function (x) { var v = x[r[1]]; row.appendChild(el('td', v == null || v === '' ? 'нет данных' : (r[1] === 'grade' ? v.toUpperCase() : String(Math.round(v * 10) / 10)))); });
      tb.appendChild(row);
    });
    box.appendChild(tb);
    box.appendChild(el('p', 'Значения на 100 г или 100 мл, а не на упаковку.', 'sm-sub'));
    box.scrollIntoView({ block: 'nearest' });
  }

  function remember(p) {
    var s = load(); s.hist = s.hist.filter(function (x) { return x.code !== p.code; }); s.hist.unshift(p); s.hist = s.hist.slice(0, 30); save(s); renderHist();
  }
  function renderHist() {
    var h = load().hist, ul = $('sm-hist'); ul.textContent = ''; $('sm-hist-box').hidden = !h.length;
    h.forEach(function (p) {
      var li = el('li'), b = el('button'); b.type = 'button';
      var n = flags(p).high.length;
      b.textContent = p.name + (n ? ' · 🔴 ' + n : '') + (p.grade ? ' · ' + p.grade.toUpperCase() : '');
      b.addEventListener('click', function () { card(p); info('Из истории на устройстве (работает и без интернета).'); $('sm-res').scrollIntoView({ block: 'start' }); });
      li.appendChild(b); ul.appendChild(li);
    });
  }

  function notFound(code) {
    var box = $('sm-res'); box.textContent = ''; box.hidden = false; current = null;
    box.appendChild(el('h2', 'Товара нет в базе'));
    box.appendChild(el('p', 'Штрихкод ' + code + ' пока нет в Open Food Facts или он введён неверно. Проверьте цифры под штрихами.'));
    var p = el('p'); p.appendChild(offLink(code, 'Добавить товар в базу (одна минута, и это поможет всем)')); box.appendChild(p);
  }

  function lookup(raw) {
    var code = String(raw || '').replace(/[^0-9]/g, '');
    if (code.length < 8 || code.length > 14) { info('Штрихкод состоит из 8–14 цифр. Проверьте, что ввели все.', 'warn'); return; }
    $('sm-code').value = code;
    var hit = load().hist.filter(function (x) { return x.code === code; })[0];
    if (hit) { card(hit); info('Найдено в истории на устройстве.', 'ok'); used('found'); return; }
    if (busy) return; busy = true; info('Ищем в базе...');
    var tries = 0;
    (function go() {
      var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
      fetch(API + code + '.json?fields=' + FIELDS, ctl ? { signal: ctl.signal } : {}).then(function (r) {
        clearTimeout(to);
        if (r.status === 404) return { status: 0 };
        if (!r.ok) throw new Error(r.status);
        return r.json();
      }).then(function (d) {
        busy = false;
        if (!d || !d.status || !d.product) { notFound(code); info('Не найдено.', 'warn'); used('notfound'); return; }
        var p = parse(d.product, code); card(p); remember(p); info('Найдено.', 'ok'); used('found');
        $('sm-res').scrollIntoView({ block: 'nearest' });
      }).catch(function () {
        clearTimeout(to);
        if (++tries < 2) { setTimeout(go, 2500); return; }
        busy = false;
        info(navigator.onLine === false ? 'Нет интернета. Уже отсканированные товары находятся в истории ниже.' : 'База сейчас перегружена (или за одну минуту отсканировано слишком много товаров). Подождите минуту и попробуйте снова.', 'warn');
      });
    })();
  }

  // ---------- מצלמה ותמונה ----------
  function zx() {
    if (!zxP) zxP = new Promise(function (ok, bad) {
      var s = document.createElement('script'); s.src = V + 'zxing-reader-3.1.8.js'; s.onload = ok; s.onerror = function () { zxP = null; bad(); }; document.head.appendChild(s);
    }).then(function () {
      var Z = window.ZXingWASM; Z.prepareZXingModule({ overrides: { locateFile: function (p) { return V + p; } }, fireImmediately: true }); return Z;
    });
    return zxP;
  }
  var FMTS = ['EAN13', 'EAN8', 'UPCA', 'UPCE'];
  function read(src) { return zx().then(function (Z) { return Z.readBarcodes(src, { tryHarder: true, maxNumberOfSymbols: 1, formats: FMTS }); }).then(function (rs) { return (rs || []).filter(function (r) { return r.isValid !== false && r.text; }).map(function (r) { return r.text; }); }); }
  function stopCam() { scanning = false; clearTimeout(loopT); if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; } $('sm-view').hidden = true; $('sm-cam').hidden = false; }
  function tick() {
    if (!scanning) return;
    var v = $('sm-video'), p;
    if (v.readyState < 2) { loopT = setTimeout(tick, 120); return; }
    if (native) p = native.detect(v).then(function (rs) { return rs.map(function (r) { return r.rawValue; }); });
    else {
      var w = v.videoWidth, h = v.videoHeight, k = Math.min(1, 1280 / Math.max(w, h));
      canvas = canvas || document.createElement('canvas'); canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
      var cx = canvas.getContext('2d', { willReadFrequently: true }); cx.drawImage(v, 0, 0, canvas.width, canvas.height);
      p = read(cx.getImageData(0, 0, canvas.width, canvas.height));
    }
    p.then(function (rs) {
      if (!scanning) return;
      if (rs && rs.length) { if (navigator.vibrate) navigator.vibrate(80); stopCam(); lookup(rs[0]); return; }
      loopT = setTimeout(tick, native ? 150 : 80);
    }).catch(function () { loopT = setTimeout(tick, 300); });
  }
  function startCam() {
    used('camera');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { info('Браузер не даёт доступ к камере. Можно сфотографировать штрихкод и выбрать фото или ввести номер.', 'warn'); return; }
    info('Запрашиваем доступ к камере...');
    var ready = 'BarcodeDetector' in window ? window.BarcodeDetector.getSupportedFormats().then(function (f) { native = f.indexOf('ean_13') >= 0 ? new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'].filter(function (x) { return f.indexOf(x) >= 0; }) }) : null; }).catch(function () { native = null; }) : Promise.resolve();
    ready.then(function () {
      if (!native) zx().catch(function () {});
      return navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    }).then(function (s) {
      stream = s; var v = $('sm-video'); v.srcObject = s; v.play().catch(function () {});
      $('sm-view').hidden = false; $('sm-cam').hidden = true; info('Наведите камеру на штрихи – сканирование автоматическое.'); scanning = true; tick();
    }).catch(function (e) {
      info(e && e.name === 'NotAllowedError' ? 'Разрешение на камеру не дано. Можно разрешить в настройках сайта, выбрать фото или ввести номер.' : 'Свободная камера не найдена. Можно выбрать фото или ввести номер.', 'warn');
    });
  }

  // ---------- חיפוש לפי שם: אינדקס סטטי שנטען רק כשמתחילים להקליד ----------
  var idxP = null, qT = 0;
  function norm(s) { return String(s).toLowerCase().replace(/[\u0591-\u05C7'"\u05F3\u05F4]/g, ''); }
  function index() {
    if (!idxP) idxP = fetch('/assets/sorek-mazon-idx.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { return d.items.map(function (x) { return [x[0], x[1], x[2], norm(x[1] + ' ' + x[2])]; }); })
      .catch(function (e) { idxP = null; throw e; });
    return idxP;
  }
  function search() {
    var q = norm($('sm-q').value).split(/\s+/).filter(Boolean), ul = $('sm-q-list'), msg = $('sm-q-info');
    if (q.join('').length < 2) { ul.textContent = ''; msg.textContent = ''; return; }
    index().then(function (items) {
      if (norm($('sm-q').value).split(/\s+/).filter(Boolean).join(' ') !== q.join(' ')) return;
      var hits = items.filter(function (x) { return q.every(function (w) { return x[3].indexOf(w) >= 0; }); });
      ul.textContent = '';
      msg.textContent = hits.length ? (hits.length > 20 ? 'Найдено: ' + hits.length + ', показаны 20 самых частых. Добавьте слово, чтобы сузить поиск.' : 'Найдено: ' + hits.length) : 'Не найдено. Попробуйте другое слово или по-английски, или введите штрихкод.';
      hits.slice(0, 20).forEach(function (x) {
        var li = el('li'), b = el('button', x[1] + (x[2] ? ' · ' + x[2] : '')); b.type = 'button'; b.dir = 'auto';
        b.addEventListener('click', function () { used('name'); ul.textContent = ''; msg.textContent = ''; lookup(x[0]); });
        li.appendChild(b); ul.appendChild(li);
      });
    }).catch(function () { msg.textContent = 'Список названий не загрузился. Проверьте соединение и попробуйте снова или введите штрихкод.'; });
  }
  $('sm-q').addEventListener('input', function () { clearTimeout(qT); qT = setTimeout(search, 250); });
  $('sm-q').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); search(); } });

  $('sm-form').addEventListener('submit', function (e) { e.preventDefault(); used('type'); lookup($('sm-code').value); });
  $('sm-cam').addEventListener('click', startCam);
  $('sm-stop').addEventListener('click', function () { stopCam(); info('Сканирование остановлено.'); });
  $('sm-file').addEventListener('change', function () {
    var f = this.files && this.files[0]; this.value = ''; if (!f) return; used('file'); stopCam(); info('Читаем изображение...');
    read(f).then(function (rs) { if (rs.length) lookup(rs[0]); else info('На фото не найден штрихкод. Снимите ближе и ровно или введите номер.', 'warn'); }).catch(function () { info('Сканер не загрузился – проверьте соединение и попробуйте снова.', 'warn'); });
  });
  [].forEach.call(document.querySelectorAll('[data-sm-ex]'), function (b) { b.addEventListener('click', function () { used('sample'); lookup(b.getAttribute('data-sm-ex')); }); });
  var boxes = document.querySelectorAll('input[name="sm-pref"]');
  [].forEach.call(boxes, function (c) {
    c.checked = load().prefs.indexOf(c.value) >= 0;
    c.addEventListener('change', function () {
      var s = load(); s.prefs = [].filter.call(boxes, function (x) { return x.checked; }).map(function (x) { return x.value; }); save(s); used('prefs'); if (current) card(current);
    });
  });
  $('sm-clear').addEventListener('click', function () { if (!window.confirm('Удалить историю с устройства?')) return; var s = load(); s.hist = []; save(s); renderHist(); info('История удалена.'); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && scanning) stopCam(); });

  renderHist();
  card(load().hist[0] || EXAMPLE);
})();
