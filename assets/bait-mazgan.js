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
    n: 1, brand: 'תדיראן',
    list: [{ room: 'סלון', brand: 'תדיראן', code: '012', note: 'דוגמה בלבד, הקוד לא אמיתי. נמחקת כשמוסיפים שלט', ex: 1 }]
  };

  var CODES = {
    'תדיראן': '947 501 508 509 532 630 969 978 979 991', 'אלקטרה': '131 952 982', 'טורנדו': '441',
    'מיצובישי': '551-599', 'LG': '600-609', 'סמסונג': '610-629', 'גרי (Gree)': '0 20-39', 'האייר (Haier)': '1-19',
    'מידאה (Midea)': '40-58', "פוג'יטסו": '700-719', 'דייקין': '740-759', 'שארפ': '720-739', 'טושיבה': '630-639'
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
    samsung: ['no', 'בסמסונג אין משדר אינפרא-אדום', 'סמסונג הפסיקה לשים משדר כזה בטלפונים אחרי גלקסי S6 (2015). כל גלקסי חדש, כולל סדרות S ו-A, לא יכול לשדר למזגן לבד. בוחרים אחת משלוש הדרכים למטה. אם המזגן חכם, הכי פשוט: SmartThings, שכבר מותקנת אצלכם.'],
    iphone: ['no', 'באייפון אין משדר אינפרא-אדום', 'אף אייפון לא נבנה עם משדר כזה. הדרך הנוחה: רכזת בוויפיי, או מזגן חכם עם האפליקציה של היצרן.'],
    xiaomi: ['ok', 'כנראה שכן!', 'ברוב הטלפונים של שיאומי, רדמי ופוקו יש משדר. מחפשים בטלפון אפליקציה בשם "שלט" או Mi Remote (בדרך כלל כבר מותקנת), בוחרים "מזגן" ואת המותג. איך בודקים? מסתכלים על הקצה העליון של הטלפון: נקודה כהה קטנה ליד המיקרופון היא המשדר.'],
    huawei: ['ok', 'בחלק מהדגמים כן', 'בהרבה דגמים של וואווי ואונור יש משדר, ואפליקציית "שלט רחוק" (Smart Remote) מותקנת מראש. אם אין אותה בטלפון, כנראה שאין משדר, ובוחרים דרך מלמטה.'],
    pixel: ['no', 'בפיקסל אין משדר', 'הטלפונים של גוגל לא נבנים עם משדר אינפרא-אדום. בוחרים אחת משלוש הדרכים למטה.'],
    other: ['', 'איך בודקים בעצמכם', 'מסתכלים על הקצה העליון של הטלפון: נקודה כהה קטנה, כמו עדשה, היא בדרך כלל המשדר. אפשר גם להתקין אפליקציית שלט: אם היא אומרת שאין משדר, בוחרים דרך מלמטה.']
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
    $('mz-tried').textContent = done > 0 ? 'כבר ניסיתם ' + done + ' קודים ב' + st.brand + '. ממשיכים מ-' + pad(st.n) + '.' : '';
    $('mz-brand-codes').textContent = c.length
      ? 'ב' + st.brand + ' יש ' + c.length + ' קודים לנסות. המונה למטה עובר רק עליהם.'
      : 'אין לנו קודים ל' + st.brand + '. עדיף חיפוש אוטומטי.';
  }

  function list() {
    var ul = $('mz-list');
    if (!st.list.length) { ul.innerHTML = '<li class="muted">עוד אין שלטים שמורים.</li>'; }
    else ul.innerHTML = st.list.map(function (x, i) {
      return '<li><span><b>' + esc(x.room) + '</b> · ' + esc(x.brand) + (x.note ? '<br><span class="muted">' + esc(x.note) + '</span>' : '') + '</span>' +
        '<span><span class="k">' + esc(x.code) + '</span> <button type="button" class="btn btn-line btn-sm" data-del="' + i + '" aria-label="למחוק">✕</button></span></li>';
    }).join('');
    var t = '❄️ הקודים של המזגנים בבית:\n' + st.list.filter(function (x) { return !x.ex; }).map(function (x) {
      return '• ' + x.room + ' (' + x.brand + '): קוד ' + x.code + (x.note ? ' – ' + x.note : '');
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
      st.list.push({ room: $('mz-room').value.trim() || 'מזגן', brand: $('mz-fbrand').value.trim() || st.brand, code: code, note: $('mz-note').value.trim() });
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
