// מחשבון פיצוי על טיסה (/kelim/mismach/pitzui-tisa/) – זכאות, סכום ומכתב דרישה, למנוע assets/mismach.js.
// חוק שירותי תעופה (פיצוי וסיוע בשל ביטול טיסה או שינוי בתנאיה), תשע"ב-2012; תקנה אירופית 261/2004.
// נבדק 26.12.2026 (נבו, ספר החוקים, EUR-Lex). הסכומים מתעדכנים – לעדכן כאן בלבד. לא ייעוץ משפטי.
(function () {
  'use strict';
  var AMOUNT = { 1: 1530, 2: 2450, 3: 3670 };   // ₪ לנוסע, 2026
  var EUR = { 1: 250, 2: 400, 3: 600 };
  // [שם, קוד, רוחב, אורך, באיחוד האירופי (כולל איסלנד, נורווגיה, שווייץ)]
  var AP = [
    ['Тель-Авив', 'TLV', 32.01, 34.87, 0], ['Эйлат (Рамон)', 'ETM', 29.73, 35.01, 0],
    ['Афины', 'ATH', 37.94, 23.94, 1], ['Амстердам', 'AMS', 52.31, 4.76, 1], ['Стамбул', 'IST', 41.26, 28.74, 0],
    ['Будапешт', 'BUD', 47.44, 19.26, 1], ['Бухарест', 'OTP', 44.57, 26.09, 1], ['Берлин', 'BER', 52.37, 13.50, 1],
    ['Барселона', 'BCN', 41.30, 2.08, 1], ['Батуми', 'BUS', 41.61, 41.60, 0], ['Бангкок', 'BKK', 13.69, 100.75, 0],
    ['Брюссель', 'BRU', 50.90, 4.48, 1], ['Дубай', 'DXB', 25.25, 55.36, 0], ['Вена', 'VIE', 48.11, 16.57, 1],
    ['Варна', 'VAR', 43.23, 27.83, 1], ['Варшава', 'WAW', 52.17, 20.97, 1], ['Венеция', 'VCE', 45.51, 12.35, 1],
    ['Занзибар', 'ZNZ', -6.22, 39.22, 0], ['Женева', 'GVA', 46.24, 6.11, 1], ['Токио', 'NRT', 35.77, 140.39, 0],
    ['Тбилиси', 'TBS', 41.67, 44.95, 0], ['Лиссабон', 'LIS', 38.77, -9.13, 1], ['Лондон', 'LHR', 51.47, -0.45, 0],
    ['Ларнака', 'LCA', 34.88, 33.62, 1], ['Мадрид', 'MAD', 40.47, -3.56, 1], ['Милан', 'MXP', 45.63, 8.72, 1],
    ['Мюнхен', 'MUC', 48.35, 11.79, 1], ['Москва', 'SVO', 55.97, 37.41, 0], ['Нью-Йорк', 'JFK', 40.64, -73.78, 0],
    ['Ньюарк', 'EWR', 40.69, -74.17, 0], ['Майами', 'MIA', 25.79, -80.29, 0], ['Лос-Анджелес', 'LAX', 33.94, -118.41, 0],
    ['Торонто', 'YYZ', 43.68, -79.63, 0], ['София', 'SOF', 42.70, 23.41, 1], ['Пафос', 'PFO', 34.72, 32.49, 1],
    ['Прага', 'PRG', 50.10, 14.26, 1], ['Париж', 'CDG', 49.01, 2.55, 1], ['Франкфурт', 'FRA', 50.03, 8.57, 1],
    ['Подгорица', 'TGD', 42.36, 19.25, 0], ['Краков', 'KRK', 50.08, 19.79, 1], ['Родос', 'RHO', 36.41, 28.09, 1],
    ['Рим', 'FCO', 41.80, 12.25, 1], ['Крит (Ираклион)', 'HER', 35.34, 25.18, 1], ['Салоники', 'SKG', 40.52, 22.97, 1],
    ['Цюрих', 'ZRH', 47.46, 8.55, 1], ['Кишинёв', 'RMO', 46.93, 28.93, 0], ['Самуи', 'USM', 9.55, 100.06, 0],
    ['Гонконг', 'HKG', 22.31, 113.91, 0], ['Дели', 'DEL', 28.56, 77.10, 0], ['Аддис-Абеба', 'ADD', 8.98, 38.80, 0],
    ['Неаполь', 'NAP', 40.88, 14.29, 1], ['Марсель', 'MRS', 43.44, 5.22, 1], ['Копенгаген', 'CPH', 55.62, 12.66, 1]
  ];
  var WAR = [['2023-10-07', '2023-11-30'], ['2024-04-12', '2024-04-18'], ['2024-08-03', '2024-08-08'], ['2024-10-01', '2024-10-05']];
  var WAR3 = ['2023-12-01', '2024-02-29'];   // אין פיצוי אם ההודעה ניתנה 3 ימים מראש או יותר
  var $ = function (id) { return document.getElementById(id); };
  var f = $('md-form');
  if (!f) return;
  var from = f.elements.from, to = f.elements.to;
  AP.forEach(function (a, i) {
    from.add(new Option(a[0] + ' (' + a[1] + ')', i)); to.add(new Option(a[0] + ' (' + a[1] + ')', i));
  });
  from.value = '0'; to.value = '23';

  function km(a, b) {
    var r = Math.PI / 180, x = Math.sin((b[2] - a[2]) * r / 2), y = Math.sin((b[3] - a[3]) * r / 2);
    var h = x * x + Math.cos(a[2] * r) * Math.cos(b[2] * r) * y * y;
    return Math.round(12742 * Math.asin(Math.sqrt(h)));
  }
  function num(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }
  function money(n) { return Math.round(n).toLocaleString('ru-RU'); }
  function pd(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function fmt(d) { return d ? d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() : ''; }

  // מחזיר את כל מה שנגזר מהשאלון
  function calc(v) {
    var A = AP[+v.from] || AP[0], B = AP[+v.to] || AP[23];
    var d = km(A, B), band = d <= 2000 ? 1 : d <= 4500 ? 2 : 3;
    var kind = v.kind || 'delay', h = num(v.hours), notice = num(v.notice), alt = v.alt === 'yes';
    var arr = num(v.arr), early = num(v.early);
    var pax = Math.max(1, Math.min(20, Math.round(num(v.pax) || 1)));
    var comp = false, half = false, rights = [], why = [], warn = [];
    var assist = 'Услуги помощи: еда и напитки, два звонка и письмо или факс, а также гостиница с трансфером, когда нужна ночёвка';
    if (kind === 'delay') {
      if (h >= 2) rights.push(assist);
      if (h >= 5) rights.push('Выбор между полным возвратом денег и альтернативным билетом');
      if (h >= 8) { comp = true; why.push('Задержка на 8 часов и больше по закону считается отменой рейса'); }
      else if (h >= 2) why.push('При задержке до 8 часов фиксированной денежной компенсации нет, но есть другие права');
      else why.push('Задержка меньше двух часов не даёт прав по закону');
    } else if (kind === 'cancel') {
      rights.push(assist, 'Выбор между полным возвратом денег и альтернативным билетом');
      comp = true;
      if (notice >= 14) { comp = false; why.push('Вас уведомили за 14 дней или раньше – денежной компенсации нет'); }
      else if (alt && notice >= 7 && early <= 2 && arr <= 4) { comp = false; why.push('Уведомление за 7–14 дней и альтернативный рейс, вылетающий не более чем на два часа раньше и прибывающий не более чем на 4 часа позже, – компенсации нет'); }
      else if (alt && notice < 7 && early <= 1 && arr <= 2) { comp = false; why.push('Уведомление менее чем за 7 дней и альтернативный рейс, вылетающий не более чем на час раньше и прибывающий не более чем на два часа позже, – компенсации нет'); }
      else why.push('Отмена с уведомлением менее чем за 14 дней');
      if (comp && alt && arr <= [0, 2, 3, 4][band]) { half = true; why.push('Альтернативный рейс прибыл с опозданием не более чем на ' + [0, 2, 3, 4][band] + ' ч – компенсацию можно уменьшить на 50%'); }
    } else if (kind === 'advance') {
      if (early >= 5) rights.push('Выбор между полным возвратом денег и альтернативным билетом');
      if (early > 8) { comp = true; why.push('Перенос вылета более чем на 8 часов раньше даёт право и на компенсацию'); }
      else why.push(early >= 5 ? 'Перенос на 5–8 часов раньше даёт право на возврат или альтернативный рейс, без компенсации' : 'Перенос меньше чем на 5 часов не даёт прав по закону');
    } else {
      rights.push(assist, 'Выбор между полным возвратом денег и альтернативным билетом');
      comp = true; why.push('Отказ в посадке (например, из-за овербукинга) даёт право на компенсацию');
    }
    var date = v.date || '', cancelLike = kind === 'cancel' || kind === 'advance';
    if (comp && cancelLike && date) {
      var hit = WAR.some(function (r) { return date >= r[0] && date <= r[1]; });
      if (hit) { comp = false; why.push('На эту дату закон отменил денежную компенсацию из-за войны (право на возврат денег или альтернативный рейс сохраняется)'); }
      else if (date >= WAR3[0] && date <= WAR3[1] && notice >= 3) { comp = false; why.push('С 1.12.2023 по 29.2.2024 компенсации нет, если уведомили за 3 дня или раньше'); }
    }
    var kelavi = date >= '2025-06-13' && date <= '2025-06-24';
    if (kelavi) warn.push('В даты операции «Ам ке-Лави» денежной компенсации может не быть: авиакомпании просили об освобождении задним числом, и вопрос дошёл до БАГАЦа. Проверьте актуальное положение, прежде чем подавать иск о компенсации.');
    if (v.security) warn.push('Отмена из-за боевых действий или закрытия воздушного пространства (например, «Ам ке-Лави» в июне 2025 или «Шаагат а-Ари» в 2026): компания, вероятно, будет ссылаться на особые обстоятельства, и суды рассматривают каждый случай отдельно. Возврат или альтернативный рейс положены в любом случае.');
    if (v.special) warn.push('Компания ссылается на особые обстоятельства: она должна доказать, что они от неё не зависели и что она не могла предотвратить отмену. Обычной технической неисправности, как правило, недостаточно – потребуйте объяснение письменно.');
    if (v.free) { comp = false; rights = []; why = ['Бесплатный билет или тариф, недоступный широкой публике, – закон не применяется (на билеты по программе лояльности закон распространяется)']; }
    var each = comp ? AMOUNT[band] * (half ? 0.5 : 1) : 0;
    // אירופה: יציאה מנמל באיחוד, או נחיתה באיחוד בחברה אירופית
    var euOn = !v.free && (A[4] === 1 || (B[4] === 1 && !!v.eucarrier));
    var eb = d <= 1500 ? 1 : (d <= 3500 || (A[4] && B[4])) ? 2 : 3, euEach = 0;
    if (euOn && !v.special && !v.security) {
      if (kind === 'denied') euEach = EUR[eb];
      else if (kind === 'cancel' && notice < 14 && !(alt && notice >= 7 && early <= 2 && arr < 4) && !(alt && notice < 7 && early <= 1 && arr < 2)) euEach = EUR[eb] * (alt && arr <= [0, 2, 3, 4][eb] ? 0.5 : 1);
      else if (kind === 'delay') { var lh = num(v.arrdelay) || h; if (lh >= 3) euEach = EUR[eb] * (eb === 3 && lh < 4 ? 0.5 : 1); }
    }
    var dd = pd(date), limit = dd ? new Date(dd.getFullYear() + 4, dd.getMonth(), dd.getDate()) : null;
    return { A: A, B: B, km: d, band: band, comp: comp, half: half, each: each, total: each * pax, pax: pax, rights: rights, why: why, warn: warn, euOn: euOn, euEach: euEach, limit: limit, kind: kind };
  }

  var WHAT = { delay: 'задержка рейса', cancel: 'отмена рейса', advance: 'перенос рейса на более раннее время', denied: 'отказ в посадке' };
  var WHAT_EN = { delay: 'delay', cancel: 'cancellation', advance: 'early rescheduling', denied: 'denied boarding' };

  function result(r) {
    var box = $('pt-res');
    if (!box) return;
    var h = '<p class="pt-big">' + (r.total ? '₪' + money(r.total) : r.rights.length ? 'Денежной компенсации нет, но есть права' : 'Похоже, права нет') + '</p>';
    if (r.total) h += '<p class="pt-sub">По всей видимости, по вашим данным: ₪' + money(r.each) + ' на пассажира × ' + r.pax + (r.half ? ' (после уменьшения на 50%)' : '') + '</p>';
    h += '<p class="pt-sub">Расстояние: ' + money(r.km) + ' км по прямой (' + r.A[0] + ' ← ' + r.B[0] + ')</p><ul>';
    r.why.concat(r.rights.map(function (x) { return '✔ ' + x; })).forEach(function (x) { h += '<li>' + x + '</li>'; });
    h += '</ul>';
    if (r.total) h += '<p class="pt-keep">Если отправите сами: всё остаётся вам, ₪' + money(r.total) + '. Через компанию по взысканию с комиссией 25% + НДС: около ₪' + money(r.total * (1 - 0.25 * 1.18)) + '. При 35%: около ₪' + money(r.total * 0.65) + '.</p>';
    if (r.euOn) h += '<p class="pt-eu">🇪🇺 <b>Может применяться и европейский закон (EU261).</b> ' + (r.euEach ? 'По нему, по всей видимости: ' + money(r.euEach) + ' евро на пассажира, ' + money(r.euEach * r.pax) + ' евро всего. ' : 'По этим данным денежной компенсации по нему нет. ') + 'Дважды за один рейс не получают: выберите более выгодный путь.</p>';
    if (r.limit) h += '<p class="pt-sub">Крайний срок иска по израильскому закону (4 года): ' + fmt(r.limit) + (r.limit < new Date() ? ' – истёк' : '') + '</p>';
    r.warn.forEach(function (x) { h += '<p class="pt-warn">⚠️ ' + x + '</p>'; });
    box.innerHTML = h;
  }

  window.MD_TPL = {
    tool: 'mismach_pitzui_tisa', file: 'Требование компенсации за рейс',
    build: function (v) {
      var r = calc(v); result(r);
      var B = [], W = [];
      var names = v.or('name'), air = v.or('airline'), flight = v.or('flight'), date = fmt(pd(v.date)) || '_______';
      if (v.en) {
        var eur = r.euEach ? 'EUR ' + r.euEach + ' per passenger under Regulation (EC) 261/2004' : 'ILS ' + money(r.each) + ' per passenger under the Israeli Aviation Services Law, 2012';
        B.push({ p: 'To: ' + air + ', Customer Relations' });
        B.push({ p: 'From: ' + names });
        B.push({ p: 'Re: Flight ' + flight + ', ' + date + ', ' + r.A[1] + ' to ' + r.B[1] + ' – ' + WHAT_EN[r.kind] + (v.ref ? ', booking ' + v.ref : '') });
        B.push({ p: 'I held a confirmed reservation on the flight above, which was affected by ' + WHAT_EN[r.kind] + '.' });
        if (r.each || r.euEach) B.push({ p: 'I request compensation of ' + eur + ', for ' + r.pax + ' passenger(s).' });
        B.push({ p: 'I also request reimbursement of any reasonable expenses caused by the disruption (receipts available), and a written explanation of the cause.' });
        B.push({ p: 'Please reply and pay within ' + (r.euEach ? '30' : '45') + ' days. If I receive no satisfactory answer I will consider further action before the competent authority or court.' });
        B.push({ p: 'Sincerely,' }); B.push({ p: names });
      } else {
        B.push({ p: 'Дата: ' + fmt(new Date()) });
        B.push({ p: 'Кому: ' + air + ', служба поддержки клиентов' });
        B.push({ p: 'От: ' + names + (v.pid ? ', теудат зеут (уд. личности) ' + v.pid : '') });
        B.push({ p: 'Тема: ' + (v.second ? 'Напоминание перед иском – ' : 'Требование компенсации и соблюдения прав – ') + WHAT[r.kind] + ', рейс ' + flight + ' от ' + date + (v.ref ? ', бронирование ' + v.ref : ''), c: false });
        B.push({ p: 'У меня было подтверждённое бронирование на рейс ' + flight + ', маршрут ' + r.A[0] + ' – ' + r.B[0] + ', дата ' + date + '. ' + { delay: 'Рейс вылетел с задержкой около ' + num(v.hours) + ' ч.', cancel: 'Рейс был отменён' + (num(v.notice) ? ', и мне сообщили об этом за ' + num(v.notice) + ' дн. до даты.' : ', без предварительного уведомления.'), advance: 'Рейс перенесли раньше примерно на ' + num(v.early) + ' ч.', denied: 'Мне не позволили сесть на рейс.' }[r.kind] });
        var log = readLog();
        if (v.withlog && log.length) { B.push({ h: 'Что произошло, по порядку' }); log.forEach(function (x) { B.push({ sub: x.t + ' – ' + x.n }); }); }
        B.push({ p: 'На основании Закона об услугах авиаперевозок (компенсация и помощь при отмене рейса или изменении его условий) 5772-2012 прошу:' });
        if (r.total) B.push({ n: 'денежную компенсацию в размере ₪' + money(r.each) + ' каждому пассажиру, ₪' + money(r.total) + ' на всех (пассажиров: ' + r.pax + ').' });
        r.rights.forEach(function (x) { B.push({ n: x + ' (или возмещение расходов, которые я понёс(ла) вместо этого, по квитанциям).' }); });
        B.push({ n: 'письменное объяснение причины изменения рейса.' });
        if (v.second) B.push({ p: 'Я уже обращался(ась) к вам и не получил(а) полного ответа. Если в течение 14 дней не получу оплату, рассмотрю подачу иска, в том числе требование штрафной компенсации по статье 11 закона.' });
        else B.push({ p: 'По закону компенсацию нужно выплатить в течение 45 дней с письменного обращения. Буду рад(а) получить подтверждение получения письма.' });
        B.push({ p: 'С уважением,' }); B.push({ p: names + (v.phone ? ', ' + v.phone : '') });
      }
      if (!r.total && !r.euEach) W.push('По вашим данным денежной компенсации, по всей видимости, нет. Письмо всё равно содержит требование о соблюдении остальных прав – проверьте, что оно вам подходит.');
      W.push('Письмо – ваш черновик, а не юридическая консультация. Сохраните посадочные талоны, сообщения и квитанции.');
      return { title: v.en ? 'Flight compensation claim' : (v.second ? 'Напоминание перед иском' : 'Требование компенсации за рейс'), blocks: B, warn: W };
    }
  };

  // ---------- מצב שדה תעופה: שעון איחור ויומן ראיות (נשמר במכשיר בלבד) ----------
  var KEY = 'hk-pitzui-tisa';
  function store() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function readLog() { return store().log || []; }
  function paintLog() {
    var ul = $('pt-log'); if (!ul) return;
    ul.textContent = '';
    readLog().forEach(function (x, i) {
      var li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('button');
      s.textContent = x.t + ' – ' + x.n; b.type = 'button'; b.textContent = 'Удаление'; b.className = 'pt-del';
      b.setAttribute('aria-label', 'Удалить строку ' + x.t);
      b.onclick = function () { var o = store(); o.log.splice(i, 1); save(o); paintLog(); if (window.mdRender) window.mdRender(); };
      li.appendChild(s); li.appendChild(b); ul.appendChild(li);
    });
  }
  function tick() {
    var el = $('pt-clock'), start = $('pt-sched'); if (!el || !start) return;
    var t = start.value ? new Date(start.value) : null;
    if (!t || isNaN(t)) { el.textContent = 'Напишите, когда рейс должен был вылететь, и часы начнут отсчёт.'; return; }
    var ms = Date.now() - t.getTime();
    if (ms < 0) { el.textContent = 'Рейс ещё не должен был вылететь.'; return; }
    var h = Math.floor(ms / 36e5), m = Math.floor(ms / 6e4) % 60;
    el.textContent = 'Задержка: ' + h + ' ч и ' + m + ' мин. ' + (h >= 8 ? 'Прошло 8 часов: это считается отменой, и, по всей видимости, положена и компенсация.' : h >= 5 ? 'Прошло 5 часов: можно попросить возврат денег или альтернативный рейс.' : h >= 2 ? 'Прошло два часа: попросите на стойке еду, напитки и связь.' : 'Ещё ' + (120 - Math.floor(ms / 6e4)) + ' мин до появления прав.');
  }
  var sc = $('pt-sched');
  if (sc) { sc.value = store().sched || ''; sc.addEventListener('input', function () { var o = store(); o.sched = sc.value; save(o); tick(); }); }
  var add = $('pt-add');
  if (add) add.addEventListener('click', function () {
    var i = $('pt-note'), n = i.value.trim(); if (!n) { i.focus(); return; }
    var o = store(), d = new Date();
    o.log = (o.log || []).concat({ t: fmt(d) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2), n: n });
    save(o); i.value = ''; paintLog(); if (window.mdRender) window.mdRender();
    if (window.toolUsed) window.toolUsed('pitzui_tisa', { how: 'add' });
  });
  var ics = $('pt-ics');
  if (ics) ics.addEventListener('click', function () {
    var d = new Date(Date.now() + 45 * 864e5), p = function (n) { return ('0' + n).slice(-2); };
    var day = '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate());
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//pitzui-tisa//HE', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@hakelim.com', 'DTSTAMP:' + day + 'T090000', 'DTSTART;VALUE=DATE:' + day, 'SUMMARY:Компенсация за рейс – прошло 45 дней, проверить оплату и отправить напоминание', 'DESCRIPTION:https://hakelim.com/kelim/mismach/pitzui-tisa/', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'tizkoret-tisa.ics';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 3000);
    if (window.toolUsed) window.toolUsed('pitzui_tisa', { how: 'ics' });
  });
  function toggles() {
    var k = f.elements.kind.value;
    [].forEach.call(f.querySelectorAll('[data-k]'), function (el) { el.hidden = el.getAttribute('data-k').split(' ').indexOf(k) < 0; });
  }
  f.addEventListener('change', toggles); toggles(); paintLog(); tick(); setInterval(tick, 30000);
})();
