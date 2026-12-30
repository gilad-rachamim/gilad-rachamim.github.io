/* "הפרטים שלי" (בדף עריכת PDF): שם, ת"ז, כתובת וטלפון נשמרים רק במכשיר ונכנסים לקו בלחיצה.
   לא נוגע בקוד העורך: כותב לתיבת הטקסט שנבחרה (אירוע input) – כמו הקלדה ביד. */
(function (root) {
  'use strict';
  var KEY = 'hk-pratim';
  var LANG = typeof document !== 'undefined' ? (document.documentElement.lang || 'he').slice(0, 2) : 'he';
  var L = {
    en: {
      f: ['Name', 'ID number', 'Address', 'Phone'], demoName: 'Israel Israeli', demoAddr: '1 Example Street, Jerusalem',
      placed: function (f) { return f + ' was added to the page ✓'; }, tap: function (f) { return 'Now tap the line where you want it: ' + f + '.'; },
      needOne: 'Type at least one detail.', saved: 'Saved on this device ✓ The buttons are waiting at the bottom of the form.',
      noSave: 'The browser does not allow saving. The buttons will work until you close the page.', deleted: 'The details were deleted from this device.',
      demo: 'Sample details, not saved: tap "Name" at the bottom of the form and then an empty line.',
      have: 'Your details are saved. Tap a button at the bottom of the form and then an empty line.'
    },
    fr: {
      f: ['Nom', 'N° d’identité', 'Adresse', 'Téléphone'], demoName: 'Israel Israeli', demoAddr: '1 rue de l’Exemple, Jérusalem',
      placed: function (f) { return 'Ajouté à la page ✓ (' + f + ')'; }, tap: function (f) { return 'Touchez maintenant la ligne où mettre : ' + f + '.'; },
      needOne: 'Écrivez au moins une information.', saved: 'Enregistré sur cet appareil ✓ Les boutons vous attendent en bas du formulaire.',
      noSave: 'Le navigateur ne permet pas d’enregistrer. Les boutons fonctionneront jusqu’à la fermeture de la page.', deleted: 'Les informations ont été effacées de l’appareil.',
      demo: 'Informations d’exemple, non enregistrées : touchez « Nom » en bas du formulaire, puis une ligne vide.',
      have: 'Vos informations sont enregistrées. Touchez un bouton en bas du formulaire, puis une ligne vide.'
    },
    ru: {
      f: ['Имя', 'Удостоверение', 'Адрес', 'Телефон'], demoName: 'Исраэль Исраэли', demoAddr: 'ул. Примерная, 1, Иерусалим',
      placed: function (f) { return 'Добавлено на страницу ✓ (' + f + ')'; }, tap: function (f) { return 'Теперь нажмите на линию, куда вставить: ' + f + '.'; },
      needOne: 'Заполните хотя бы одно поле.', saved: 'Сохранено на этом устройстве ✓ Кнопки ждут внизу формы.',
      noSave: 'Браузер не разрешает сохранять. Кнопки будут работать, пока вы не закроете страницу.', deleted: 'Данные удалены с устройства.',
      demo: 'Данные для примера, не сохраняются: нажмите «Имя» внизу формы, а затем на пустую линию.',
      have: 'Ваши данные сохранены. Нажмите кнопку внизу формы, а затем на пустую линию.'
    }
  };
  var t = L[LANG] || {
    f: ['שם', 'ת"ז', 'כתובת', 'טלפון'], demoName: 'ישראל ישראלי', demoAddr: 'רחוב הדוגמה 1, ירושלים',
    placed: function (f) { return f + ' נכנס לדף ✓'; }, tap: function (f) { return 'עכשיו לחצו על הקו שבו רוצים ' + f + '.'; },
    needOne: 'כתבו לפחות פרט אחד.', saved: 'נשמר במכשיר הזה ✓ הכפתורים מחכים בתחתית הטופס.',
    noSave: 'הדפדפן לא מאפשר לשמור. הכפתורים יעבדו עד שתסגרו את הדף.', deleted: 'הפרטים נמחקו מהמכשיר.',
    demo: 'פרטים לדוגמה, לא נשמרים: לחצו על "שם" בתחתית הטופס ואז על קו ריק.',
    have: 'הפרטים שלכם שמורים. לחצו על כפתור בתחתית הטופס ואז על קו ריק.'
  };
  var TOOL = 'machshev_chatima' + (L[LANG] ? '_' + LANG : '');
  var F = [['name', t.f[0]], ['id', t.f[1]], ['addr', t.f[2]], ['phone', t.f[3]]];
  var DEMO = { name: t.demoName, id: '000000018', addr: t.demoAddr, phone: '050-0000000' };
  function clean(o) { var d = {}; F.forEach(function (f) { var v = String(o && o[f[0]] || '').trim(); if (v) d[f[0]] = v; }); return d; }
  if (typeof module === 'object' && module.exports) { module.exports = { clean: clean }; return; }

  var $ = function (id) { return document.getElementById(id); };
  var sec = $('pr'), bar = $('pr-bar'), pages = $('ch-pages');
  if (!sec || !bar || !pages) return;
  function load() { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return {}; } }
  function store(d) { try { if (d) localStorage.setItem(KEY, JSON.stringify(d)); else localStorage.removeItem(KEY); return true; } catch (e) { return false; } }
  var data = load(), armed = null, demo = false;
  function say(t) { $('pr-msg').textContent = t; }
  function barSay(t) { $('pr-bar-msg').textContent = t; }
  function selected() { return pages.querySelector('.ch-it.ch-text.sel input'); }
  function put(input, value) {
    input.value = value; input.dispatchEvent(new Event('input', { bubbles: true }));
    if (root.toolUsed && !demo) root.toolUsed(TOOL, { how: 'pratim' });
  }
  function arm(key) {
    armed = key;
    [].forEach.call($('pr-chips').children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === key)); });
  }
  function chip(f) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-line btn-sm'; b.dataset.k = f[0]; b.textContent = f[1];
    b.setAttribute('aria-pressed', 'false');
    // לא לגנוב את המיקוד מתיבת הטקסט (אחרת המקלדת בטלפון קופצת)
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); });
    b.addEventListener('click', function () {
      var inp = selected(), value = data[f[0]];
      if (inp && !inp.value.trim()) { put(inp, value); arm(null); barSay(t.placed(f[1])); return; }
      if (armed === f[0]) { arm(null); barSay(''); return; }
      if (inp) { inp.blur(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); }   // מבטלים בחירה כדי שהלחיצה הבאה תוסיף
      var mode = document.querySelector('#ch-modes [data-m="text"]');
      if (mode && mode.getAttribute('aria-pressed') !== 'true') mode.click();
      arm(f[0]); barSay(t.tap(f[1]));
    });
    return b;
  }
  function draw() {
    var box = $('pr-chips'); box.textContent = ''; armed = null; barSay('');
    var has = F.filter(function (f) { return data[f[0]]; });
    has.forEach(function (f) { box.appendChild(chip(f)); });
    bar.hidden = !has.length;
    $('pr-del').hidden = demo || !has.length;
  }
  function fill(d) { F.forEach(function (f) { $('pr-' + f[0]).value = d[f[0]] || ''; }); }
  // בשלב ה-capture: העורך עוצר את הלחיצה על קו ריק, ולכן מאזינים לפניו וממלאים מיד אחריו
  pages.addEventListener('click', function () {
    if (!armed) return;
    setTimeout(function () {
      var inp = selected();
      if (!armed || !inp || inp.value.trim()) return;
      var f = F.filter(function (x) { return x[0] === armed; })[0];
      put(inp, data[armed]); arm(null); barSay(t.placed(f[1]));
    }, 0);
  }, true);
  $('pr-save').addEventListener('click', function () {
    var d = {}; F.forEach(function (f) { d[f[0]] = $('pr-' + f[0]).value; }); d = clean(d);
    if (!Object.keys(d).length) { say(t.needOne); return; }
    data = d; demo = false;
    say(store(d) ? t.saved : t.noSave);
    $('pr-form').open = false; draw();
  });
  $('pr-del').addEventListener('click', function () { store(null); data = {}; demo = false; fill({}); draw(); say(t.deleted); });
  $('pr-demo').addEventListener('click', function () {
    data = clean(DEMO); demo = true; draw();
    say(t.demo);
    bar.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  fill(data); draw();
  if (Object.keys(data).length) say(t.have);
})(typeof window !== 'undefined' ? window : this);
