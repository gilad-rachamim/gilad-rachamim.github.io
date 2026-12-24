// זיהוי מספר טלפון (/kelim/machshev/mi-mitkasher/).
// הכול רץ בדפדפן: המספר לא נשלח לשום מקום. רק בלחיצה על כפתור חיפוש הוא נפתח בווטסאפ / טלגרם / גוגל.
// המנוע (MI.check) כתוב כך שאפשר לטעון אותו גם ב-node (module.exports בסוף) – לבוט.
(function (root) {
  'use strict';

  var MOBILE = { '50': 'Pelephone', '51': 'We4G (Xfone)', '52': 'Cellcom', '53': 'Hot Mobile', '54': 'Partner', '55': 'Мелкий оператор (Rami Levy, Hot и др.)', '58': 'Golan Telecom' };
  var PAL = { '56': 'Ooredoo (палестинская сеть)', '59': 'Jawwal (палестинская сеть)' };
  var AREA = { '2': 'Иерусалим и окрестности', '3': 'Тель-Авив и Гуш-Дан', '4': 'Хайфа и север', '8': 'Юг и Шфела', '9': 'Шарон' };
  var SHORT = { '100': 'Полиция', '101': 'Маген Давид Адом (скорая)', '102': 'Пожарно-спасательная служба', '103': 'Электрическая компания', '104': 'Командование тыла', '105': 'Горячая линия защиты детей в сети', '106': 'Городская справочная (мокед)' };
  var CC = {
    '1': 'США / Канада', '7': 'Россия / Казахстан', '20': 'Египет', '27': 'ЮАР', '30': 'Греция', '31': 'Нидерланды', '32': 'Бельгия', '33': 'Франция', '34': 'Испания', '36': 'Венгрия', '39': 'Италия',
    '40': 'Румыния', '41': 'Швейцария', '43': 'Австрия', '44': 'Великобритания', '45': 'Дания', '46': 'Швеция', '47': 'Норвегия', '48': 'Польша', '49': 'Германия',
    '51': 'Перу', '52': 'Мексика', '54': 'Аргентина', '55': 'Бразилия', '56': 'Чили', '57': 'Колумбия', '58': 'Венесуэла', '60': 'Малайзия', '61': 'Австралия', '62': 'Индонезия', '63': 'Филиппины', '64': 'Новая Зеландия', '65': 'Сингапур', '66': 'Таиланд',
    '81': 'Япония', '82': 'Южная Корея', '84': 'Вьетнам', '86': 'Китай', '90': 'Турция', '91': 'Индия', '92': 'Пакистан', '93': 'Афганистан', '94': 'Шри-Ланка', '95': 'Мьянма', '98': 'Иран',
    '212': 'Марокко', '213': 'Алжир', '216': 'Тунис', '218': 'Ливия', '220': 'Гамбия', '221': 'Сенегал', '222': 'Мавритания', '223': 'Мали', '224': 'Гвинея', '225': 'Кот-д\'Ивуар', '226': 'Буркина-Фасо', '227': 'Нигер', '228': 'Того', '229': 'Бенин',
    '231': 'Либерия', '232': 'Сьерра-Леоне', '233': 'Гана', '234': 'Нигерия', '235': 'Чад', '237': 'Камерун', '241': 'Габон', '242': 'Конго', '243': 'Демократическая Республика Конго', '247': 'Остров Вознесения', '249': 'Судан', '251': 'Эфиопия', '252': 'Сомали', '254': 'Кения', '255': 'Танзания', '256': 'Уганда', '260': 'Замбия', '263': 'Зимбабве', '269': 'Коморы',
    '351': 'Португалия', '352': 'Люксембург', '353': 'Ирландия', '355': 'Албания', '356': 'Мальта', '357': 'Кипр', '358': 'Финляндия', '359': 'Болгария', '370': 'Литва', '371': 'Латвия', '372': 'Эстония', '373': 'Молдова', '374': 'Армения', '375': 'Беларусь', '380': 'Украина', '381': 'Сербия', '385': 'Хорватия', '386': 'Словения',
    '420': 'Чехия', '421': 'Словакия', '852': 'Гонконг', '855': 'Камбоджа', '880': 'Бангладеш', '881': 'Спутниковый телефон', '882': 'Специальная международная сеть', '883': 'Специальная международная сеть',
    '960': 'Мальдивы', '961': 'Ливан', '962': 'Иордания', '963': 'Сирия', '964': 'Ирак', '965': 'Кувейт', '966': 'Саудовская Аравия', '967': 'Йемен', '968': 'Оман', '970': 'Палестинская администрация', '971': 'ОАЭ', '973': 'Бахрейн', '974': 'Катар', '976': 'Монголия', '977': 'Непал', '992': 'Таджикистан', '993': 'Туркменистан', '994': 'Азербайджан', '995': 'Грузия', '996': 'Киргизия', '998': 'Узбекистан'
  };
  // מדינות ורשתות שמוכרות בעוקץ "צלצול אחד" (מחזירים שיחה ומשלמים הרבה)
  var WANGIRI = ['216', '222', '224', '225', '231', '232', '234', '247', '252', '269', '881', '882', '883', '243', '237', '373', '355'];
  // קידומות אזור בצפון אמריקה שנראות כמו ארה"ב אבל הן איים בקריביים (שיחה בתשלום גבוה)
  var CARIB = { '268': 'Антигуа', '284': 'Британские Виргинские острова', '345': 'Каймановы острова', '441': 'Бермуды', '473': 'Гренада', '649': 'Теркс и Кайкос', '664': 'Монтсеррат', '758': 'Сент-Люсия', '767': 'Доминика', '784': 'Сент-Винсент', '809': 'Доминиканская Республика', '829': 'Доминиканская Республика', '849': 'Доминиканская Республика', '868': 'Тринидад и Тобаго', '869': 'Сент-Китс', '876': 'Ямайка' };

  function fmtIL(d) { // d = מספר מקומי עם 0
    if (/^05\d{8}$/.test(d) || /^07\d{8}$/.test(d)) return d.slice(0, 3) + '-' + d.slice(3);
    if (/^0[2-489]\d{7}$/.test(d)) return d.slice(0, 2) + '-' + d.slice(2);
    if (/^1\d{9}$/.test(d)) return d.slice(0, 1) + '-' + d.slice(1, 4) + '-' + d.slice(4, 7) + '-' + d.slice(7);
    return d;
  }

  // מקבל כל צורה של מספר, מחזיר אובייקט עם סוג, הסבר, רמת אזהרה וקישורי חיפוש
  function check(raw) {
    var s = String(raw || '').trim();
    if (!s) return null;
    var star = /^\*\s*\d{3,5}$/.test(s.replace(/[\s-]/g, ''));
    var plus = /^\s*(\+|00)/.test(s);
    var digits = s.replace(/\D/g, '');
    if (/^\s*00/.test(s)) digits = digits.slice(2);
    if (!digits) return null;
    var r = { input: s, facts: [], level: 'ok', levelText: 'Предупреждающих признаков не найдено', intl: '', local: '', display: '', kind: '', country: 'Израиль', israeli: true };
    function warn(t) { warnOn(r, t); }
    function bad(t) { badOn(r, t); }

    if (star) {
      var n = s.replace(/\D/g, '');
      r.kind = 'Номер фирмы со звёздочкой';
      r.display = '*' + n; r.local = '*' + n;
      r.facts.push('Номера со звёздочкой принадлежат фирмам и сервисным центрам в Израиле. Поиск в Google покажет, чей это.');
      return finish(r);
    }
    if (!plus && SHORT[digits]) {
      r.kind = SHORT[digits]; r.display = digits; r.local = digits;
      r.facts.push('Официальный экстренный и служебный номер.');
      return finish(r);
    }
    // ישראלי בצורה בינלאומית
    if ((plus || digits.length >= 11) && digits.indexOf('972') === 0) { digits = '0' + digits.slice(3).replace(/^0/, ''); plus = false; }
    if (plus) return intl(r, digits);
    if (digits.length >= 8 && digits[0] !== '0' && digits[0] !== '1') digits = '0' + digits; // שכחו את ה-0

    r.local = digits; r.display = fmtIL(digits); r.intl = digits[0] === '0' ? '972' + digits.slice(1) : '';
    var p2 = digits.slice(1, 3);
    if (/^05\d{8}$/.test(digits)) {
      if (PAL[p2]) { r.kind = 'Мобильный телефон – ' + PAL[p2]; r.facts.push('Сотовая сеть Палестинской администрации.'); }
      else if (MOBILE[p2]) {
        r.kind = 'Мобильный телефон';
        r.facts.push('Изначально открыт у оператора ' + MOBILE[p2] + '. Люди переносят номер между компаниями, поэтому сегодня он может быть у другой.');
        if (p2 === '55') r.facts.push('Префикс 055 используют и дешёвые операторы, и часть колл-центров продаж выбирает его.');
      } else { r.kind = 'Номер, начинающийся с 05'; warn('Префикс 0' + p2 + ' не распознаётся как обычный мобильный. Возможно, номер поддельный.'); }
      r.mobile = true;
    } else if (/^0[2-489]\d{7}$/.test(digits)) {
      r.kind = 'Городской телефон – ' + AREA[digits[1]];
      r.facts.push('Линия дома или на работе, район: ' + AREA[digits[1]] + '. Звонок с незнакомого городского номера – чаще всего фирма, учреждение или колл-центр.');
    } else if (/^07[2-9]\d{7}$/.test(digits)) {
      r.kind = 'Интернет-номер (префикс ' + digits.slice(0, 3) + ')';
      r.facts.push('Номер, работающий через интернет и не привязанный к району. Им пользуются фирмы, частные лица, а также многие колл-центры продаж и спамеры.');
      warn('Большинство спам-звонков и звонков с предложениями в стране идут с таких номеров. Это не обязательно спам, но прежде чем перезванивать, стоит проверить.');
    } else if (/^1(800|80\d)\d{6}$/.test(digits)) {
      r.kind = 'Бесплатный номер (1-800)'; r.local = digits; r.display = fmtIL(digits);
      r.facts.push('Сервисный номер фирмы. Звонок на него бесплатный.');
    } else if (/^1700\d{6}$/.test(digits)) {
      r.kind = 'Сервисный номер (1-700)'; r.display = fmtIL(digits);
      r.facts.push('Номер фирмы или учреждения. Звонок на него стоит как обычный.');
    } else if (/^1599\d{6}$/.test(digits)) {
      r.kind = 'Коммерческий номер (1-599)'; r.display = fmtIL(digits);
      r.facts.push('Номер фирмы. Звонок на него платный.');
    } else if (/^19(00|01|19)\d{6}$/.test(digits)) {
      r.kind = 'Номер с особой тарификацией (' + digits.slice(0, 4) + ')'; r.display = fmtIL(digits);
      bad('Звонок на такой номер стоит намного дороже обычного. Не перезванивайте на незнакомый номер такого типа.');
    } else {
      r.kind = 'Номер нестандартного формата'; r.display = s;
      warn('В этом номере ' + digits.length + ' цифр, не как в обычном израильском (мобильный: 10 цифр, городской: 9). Возможно, пропущена цифра, или номер скрыт или подделан.');
      r.intl = '';
    }
    return finish(r);
  }

  function warnOn(r, t) { r.facts.push('⚠️ ' + t); if (r.level === 'ok') r.level = 'warn'; }
  function badOn(r, t) { r.facts.push('🚫 ' + t); r.level = 'bad'; }

  function intl(r, d) {
    function warn(t) { warnOn(r, t); }
    function bad(t) { badOn(r, t); }
    var code = '';
    for (var len = 3; len >= 1; len--) { if (CC[d.slice(0, len)]) { code = d.slice(0, len); break; } }
    r.israeli = false; r.intl = d; r.display = '+' + d; r.local = '+' + d;
    if (!code) { r.kind = 'Заграничный номер'; r.country = 'Не определена'; warn('Код страны не распознан. Возможно, номер поддельный.'); return finish(r); }
    r.country = CC[code]; r.cc = code;
    r.display = '+' + code + ' ' + d.slice(code.length);
    r.kind = 'Заграничный номер – ' + CC[code];
    if (code === '1' && CARIB[d.slice(1, 4)]) {
      r.country = CARIB[d.slice(1, 4)];
      r.kind = 'Заграничный номер – ' + r.country;
      bad('Похоже на американский номер, но код ' + d.slice(1, 4) + ' принадлежит: ' + r.country + '. Это известный мошеннический приём: вы перезваниваете и платите много.');
    } else if (WANGIRI.indexOf(code) > -1) {
      bad(CC[code] + ' часто встречается в мошеннических звонках «на один гудок»: звонят и сбрасывают, чтобы вы перезвонили по дорогому тарифу. Если у вас там никого нет – не перезванивайте.');
    } else {
      warn('Звонок из-за границы с незнакомого номера: если сбросили после одного гудка, не перезванивайте. Если у вас есть там знакомые (' + CC[code] + '), вероятно, это они.');
    }
    return finish(r);
  }

  function finish(r) {
    r.levelText = r.level === 'bad' ? 'Высокая вероятность мошенничества или спама' : r.level === 'warn' ? 'Стоит быть осторожнее' : 'Предупреждающих признаков не найдено';
    r.links = links(r);
    return r;
  }

  function links(r) {
    var L = [], q;
    if (r.intl && r.intl.length >= 9) {
      L.push({ id: 'wa', t: 'Открыть в WhatsApp', d: 'Вы увидите фото и имя, выбранное владельцем, а у фирмы – её название. Сообщение не отправляется.', u: 'https://wa.me/' + r.intl });
      L.push({ id: 'tg', t: 'Открыть в Telegram', d: 'Если владелец номера разрешает находить себя по номеру, появятся имя и фото.', u: 'https://t.me/+' + r.intl });
    }
    // לא מצאתם בווטסאפ? אפליקציות זיהוי מתקשר. כל אחד מתחבר עם החשבון שלו ומשתמש בחיפושים החינמיים היומיים שלו.
    if (r.israeli && /^0\d{8,9}$/.test(r.local)) {
      L.push({ id: 'tc', t: 'Искать в Truecaller', d: 'Показывает имя, под которым номер сохранили другие. Нужно войти через Google, есть несколько бесплатных поисков в день.', u: 'https://www.truecaller.com/search/il/' + r.local });
    }
    if (r.intl && r.intl.length >= 9) {
      L.push({ id: 'sm', t: 'Искать в Sync.ME', d: 'Ещё одна база имён и отметок о спаме. Здесь тоже небольшой дневной лимит.', u: 'https://sync.me/search/?number=' + r.intl });
    }
    if (r.israeli && /^05\d{8}$/.test(r.local)) {
      L.push({ id: 'me', t: 'Проверить в приложении Me', d: 'Израильское приложение-определитель номера. Установите один раз и вставляйте в него номер.', u: 'https://meapp.co.il/' });
    }
    var forms = [];
    if (r.israeli && /^0\d+$/.test(r.local)) forms = ['"' + r.local + '"', '"' + fmtIL(r.local) + '"', '"+' + r.intl + '"'];
    else if (r.israeli && /^1\d{9}$/.test(r.local)) forms = ['"' + r.local + '"', '"' + fmtIL(r.local) + '"'];
    else if (r.local) forms = ['"' + r.local + '"'];
    if (r.intl && !r.israeli) forms.push('"' + r.intl + '"');
    if (forms.length) {
      q = forms.join(' OR ');
      L.push({ id: 'g', t: 'Искать в Google, чей это номер', d: 'Если это фирма или кто-то уже писал об этом номере, это появится.', u: 'https://www.google.com/search?q=' + encodeURIComponent(q) });
      L.push({ id: 'gs', t: 'Искать жалобы на спам', d: 'Писали ли другие, что этот номер донимает или пытается обмануть.', u: 'https://www.google.com/search?q=' + encodeURIComponent('(' + q + ') спам OR мошенники OR развод OR spam OR scam') });
    }
    if (r.israeli && /^0[2-489]\d{7}$|^07\d{8}$|^1\d{9}$/.test(r.local)) {
      L.push({ id: 'b144', t: 'Искать в справочнике 144 и «Жёлтых страницах»', d: 'Городские и служебные номера указаны там с именем и адресом.', u: 'https://www.google.com/search?q=' + encodeURIComponent('(site:b144.co.il OR site:d.co.il) ("' + r.local + '" OR "' + fmtIL(r.local) + '")') });
    }
    return L;
  }

  var MI = { check: check, fmtIL: fmtIL, T: { MOBILE: MOBILE, PAL: PAL, AREA: AREA, SHORT: SHORT, CC: CC, WANGIRI: WANGIRI, CARIB: CARIB } };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MI; return; }
  root.MI = MI;

  // ---------- הדף ----------
  var $ = function (id) { return document.getElementById(id); };
  var go = $('mi-go');
  if (go) go.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = ($('mi-go-n').value || '').trim();
    if (window.toolUsed) window.toolUsed('mi', { how: 'go' });
    location.href = '/kelim/machshev/mi-mitkasher/' + (v ? '#' + encodeURIComponent(v) : '');
  });
  var inp = $('mi-n');
  if (!inp) return;
  var KEY = 'kelim-machshev-mi';
  var DEMO = '+225 07 00 00 00 00';
  var cur = null, used = 0;
  var store = { marks: {}, last: '' };
  try { var j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.marks) store = j; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function keyOf(r) { return r ? (r.intl || r.local || '') : ''; }
  function track(how) { var now = Date.now(); if (how === 'check' && now - used < 30000) return; if (how === 'check') used = now; if (window.toolUsed) window.toolUsed('mi', { how: how }); }

  function render() {
    var v = inp.value;
    cur = check(v);
    var box = $('mi-res');
    if (!cur) { box.innerHTML = ''; $('mi-lookbox').hidden = true; return; }
    var m = store.marks[keyOf(cur)];
    var demo = v.trim() === DEMO;
    box.innerHTML =
      (demo ? '<p class="note">Это пример. Вставьте вместо него номер, с которого вам звонили.</p>' : '') +
      '<div class="mi-num">' + esc(cur.display) + '</div>' +
      '<div class="mi-what">' + esc(cur.kind) + '</div>' +
      '<span class="mi-lvl ' + cur.level + '">' + esc(cur.levelText) + '</span>' +
      '<ul class="mi-facts">' + cur.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
      '<div class="mi-mine">' + (m ? (m.t === 's' ? '🚫 Вы отметили этот номер как спам' : '✓ Вы отметили этот номер как знакомый') + (m.n ? ': ' + esc(m.n) : '') : '') + '</div>';
    $('mi-look').innerHTML = cur.links.map(function (l) {
      return '<a href="' + esc(l.u) + '" target="_blank" rel="noopener noreferrer" data-l="' + l.id + '"><b>' + esc(l.t) + ' ←</b><span>' + esc(l.d) + '</span></a>';
    }).join('');
    $('mi-lookbox').hidden = !cur.links.length && !keyOf(cur);
    $('mi-note').value = m && m.n ? m.n : '';
    warnLink();
    if (!demo) { store.last = v; save(); track('check'); }
  }

  function warnLink() {
    if (!cur) return;
    var m = store.marks[keyOf(cur)];
    var txt = 'Внимание: мне звонили с номера ' + cur.display + (m && m.n ? ' (' + m.n + ')' : '') + (m && m.t === 'k' ? '.' : ' – похоже на спам. Не отвечайте и не перезванивайте.') +
      '\nПроверено в инструменте «Кто звонил», бесплатно: ' + location.origin + '/kelim/machshev/mi-mitkasher/';
    $('mi-warn').href = 'https://wa.me/?text=' + encodeURIComponent(txt);
  }

  function mark(t) {
    if (!cur || !keyOf(cur)) return;
    store.marks[keyOf(cur)] = { t: t, n: $('mi-note').value.trim().slice(0, 60), d: cur.display, at: Date.now() };
    save(); render(); list(); track(t === 's' ? 'spam' : 'known');
  }

  function list() {
    var ks = Object.keys(store.marks).sort(function (a, b) { return store.marks[b].at - store.marks[a].at; });
    $('mi-mybox').hidden = !ks.length;
    $('mi-list').innerHTML = ks.map(function (k) {
      var m = store.marks[k];
      return '<li><span class="mi-tag ' + m.t + '">' + (m.t === 's' ? 'Спам' : 'Знакомый') + '</span><b>' + esc(m.d) + '</b><span>' + esc(m.n || '') + '</span>' +
        '<button type="button" data-open="' + esc(m.d) + '" aria-label="Проверить снова">↺</button><button type="button" data-del="' + esc(k) + '" aria-label="Удалить отметку">✕</button></li>';
    }).join('');
  }

  inp.addEventListener('input', render);
  $('mi-paste').addEventListener('click', function () {
    if (navigator.clipboard && navigator.clipboard.readText) {
      navigator.clipboard.readText().then(function (t) { inp.value = t.trim(); render(); }, function () { inp.focus(); });
    } else inp.focus();
  });
  $('mi-spam').addEventListener('click', function () { mark('s'); });
  $('mi-known').addEventListener('click', function () { mark('k'); });
  $('mi-look').addEventListener('click', function (e) { var a = e.target.closest('a[data-l]'); if (a) track(a.getAttribute('data-l')); });
  $('mi-warn').addEventListener('click', function () { track('wa'); });
  $('mi-list').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-del')) { delete store.marks[b.getAttribute('data-del')]; save(); list(); render(); }
    else { inp.value = b.getAttribute('data-open'); render(); window.scrollTo({ top: inp.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' }); }
  });

  // מספר בכתובת (#050...) – לקיצור דרך מהבוט או מסימנייה; אחרת המספר האחרון, ואחרת דוגמה
  // the inline head script moves the number out of the address bar first, so analytics never sees it
  var h = (typeof window !== 'undefined' && window.__miNum) || decodeURIComponent((location.hash || '').slice(1));
  inp.value = /^[+\d*][\d\s()+*-]{2,}$/.test(h) ? h : (store.last || DEMO);
  render(); list();
})(typeof window !== 'undefined' ? window : this);
