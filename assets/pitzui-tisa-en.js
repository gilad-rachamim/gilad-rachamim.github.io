// מחשבון פיצוי על טיסה (/kelim/mismach/pitzui-tisa/) – זכאות, סכום ומכתב דרישה, למנוע assets/mismach.js.
// חוק שירותי תעופה (פיצוי וסיוע בשל ביטול טיסה או שינוי בתנאיה), תשע"ב-2012; תקנה אירופית 261/2004.
// נבדק 26.12.2026 (נבו, ספר החוקים, EUR-Lex). הסכומים מתעדכנים – לעדכן כאן בלבד. לא ייעוץ משפטי.
(function () {
  'use strict';
  var AMOUNT = { 1: 1530, 2: 2450, 3: 3670 };   // ₪ לנוסע, 2026
  var EUR = { 1: 250, 2: 400, 3: 600 };
  // [שם, קוד, רוחב, אורך, באיחוד האירופי (כולל איסלנד, נורווגיה, שווייץ)]
  var AP = [
    ['Tel Aviv', 'TLV', 32.01, 34.87, 0], ['Eilat (Ramon)', 'ETM', 29.73, 35.01, 0],
    ['Athens', 'ATH', 37.94, 23.94, 1], ['Amsterdam', 'AMS', 52.31, 4.76, 1], ['Istanbul', 'IST', 41.26, 28.74, 0],
    ['Budapest', 'BUD', 47.44, 19.26, 1], ['Bucharest', 'OTP', 44.57, 26.09, 1], ['Berlin', 'BER', 52.37, 13.50, 1],
    ['Barcelona', 'BCN', 41.30, 2.08, 1], ['Batumi', 'BUS', 41.61, 41.60, 0], ['Bangkok', 'BKK', 13.69, 100.75, 0],
    ['Brussels', 'BRU', 50.90, 4.48, 1], ['Dubai', 'DXB', 25.25, 55.36, 0], ['Vienna', 'VIE', 48.11, 16.57, 1],
    ['Varna', 'VAR', 43.23, 27.83, 1], ['Warsaw', 'WAW', 52.17, 20.97, 1], ['Venice', 'VCE', 45.51, 12.35, 1],
    ['Zanzibar', 'ZNZ', -6.22, 39.22, 0], ['Geneva', 'GVA', 46.24, 6.11, 1], ['Tokyo', 'NRT', 35.77, 140.39, 0],
    ['Tbilisi', 'TBS', 41.67, 44.95, 0], ['Lisbon', 'LIS', 38.77, -9.13, 1], ['London', 'LHR', 51.47, -0.45, 0],
    ['Larnaca', 'LCA', 34.88, 33.62, 1], ['Madrid', 'MAD', 40.47, -3.56, 1], ['Milan', 'MXP', 45.63, 8.72, 1],
    ['Munich', 'MUC', 48.35, 11.79, 1], ['Moscow', 'SVO', 55.97, 37.41, 0], ['New York', 'JFK', 40.64, -73.78, 0],
    ['Newark', 'EWR', 40.69, -74.17, 0], ['Miami', 'MIA', 25.79, -80.29, 0], ['Los Angeles', 'LAX', 33.94, -118.41, 0],
    ['Toronto', 'YYZ', 43.68, -79.63, 0], ['Sofia', 'SOF', 42.70, 23.41, 1], ['Paphos', 'PFO', 34.72, 32.49, 1],
    ['Prague', 'PRG', 50.10, 14.26, 1], ['Paris', 'CDG', 49.01, 2.55, 1], ['Frankfurt', 'FRA', 50.03, 8.57, 1],
    ['Podgorica', 'TGD', 42.36, 19.25, 0], ['Krakow', 'KRK', 50.08, 19.79, 1], ['Rhodes', 'RHO', 36.41, 28.09, 1],
    ['Rome', 'FCO', 41.80, 12.25, 1], ['Crete (Heraklion)', 'HER', 35.34, 25.18, 1], ['Thessaloniki', 'SKG', 40.52, 22.97, 1],
    ['Zurich', 'ZRH', 47.46, 8.55, 1], ['Chisinau', 'RMO', 46.93, 28.93, 0], ['Koh Samui', 'USM', 9.55, 100.06, 0],
    ['Hong Kong', 'HKG', 22.31, 113.91, 0], ['Delhi', 'DEL', 28.56, 77.10, 0], ['Addis Ababa', 'ADD', 8.98, 38.80, 0],
    ['Naples', 'NAP', 40.88, 14.29, 1], ['Marseille', 'MRS', 43.44, 5.22, 1], ['Copenhagen', 'CPH', 55.62, 12.66, 1]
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
  function money(n) { return Math.round(n).toLocaleString('en-US'); }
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
    var assist = 'Assistance services: food and drink, two phone calls and an email or fax, and a hotel with transportation when an overnight stay is required';
    if (kind === 'delay') {
      if (h >= 2) rights.push(assist);
      if (h >= 5) rights.push('A choice between a full refund and an alternative flight ticket');
      if (h >= 8) { comp = true; why.push('A delay of 8 hours or more is legally considered a flight cancellation'); }
      else if (h >= 2) why.push('Up to 8 hours of delay there\'s no fixed monetary compensation, but you have other rights');
      else why.push('A delay of less than two hours grants no rights under the law');
    } else if (kind === 'cancel') {
      rights.push(assist, 'A choice between a full refund and an alternative flight ticket');
      comp = true;
      if (notice >= 14) { comp = false; why.push('You were notified 14 days or more in advance – no monetary compensation'); }
      else if (alt && notice >= 7 && early <= 2 && arr <= 4) { comp = false; why.push('Notice of 7 to 14 days, with an alternative flight that departs up to two hours earlier and lands up to 4 hours later – no compensation'); }
      else if (alt && notice < 7 && early <= 1 && arr <= 2) { comp = false; why.push('Notice of less than 7 days, with an alternative flight that departs up to one hour earlier and lands up to two hours later – no compensation'); }
      else why.push('Cancellation with less than 14 days\' notice');
      if (comp && alt && arr <= [0, 2, 3, 4][band]) { half = true; why.push('The alternative flight landed no more than ' + [0, 2, 3, 4][band] + ' hours late – the compensation may be reduced by 50%'); }
    } else if (kind === 'advance') {
      if (early >= 5) rights.push('A choice between a full refund and an alternative flight ticket');
      if (early > 8) { comp = true; why.push('Moving a flight earlier by more than 8 hours also entitles you to compensation'); }
      else why.push(early >= 5 ? 'Moving a flight earlier by 5 to 8 hours entitles you to a refund or an alternative flight, without compensation' : 'Moving a flight earlier by less than 5 hours grants no rights under the law');
    } else {
      rights.push(assist, 'A choice between a full refund and an alternative flight ticket');
      comp = true; why.push('Denied boarding (for example, due to overbooking) entitles you to compensation');
    }
    var date = v.date || '', cancelLike = kind === 'cancel' || kind === 'advance';
    if (comp && cancelLike && date) {
      var hit = WAR.some(function (r) { return date >= r[0] && date <= r[1]; });
      if (hit) { comp = false; why.push('On this date the law canceled monetary compensation because of the war (the refund or alternative flight still applies)'); }
      else if (date >= WAR3[0] && date <= WAR3[1] && notice >= 3) { comp = false; why.push('Between December 1, 2023 and February 29, 2024 there\'s no compensation if notice was given 3 days or more in advance'); }
    }
    var kelavi = date >= '2025-06-13' && date <= '2025-06-24';
    if (kelavi) warn.push('On the dates of Operation Am Kelavi (Rising Lion) there may be no monetary compensation: airlines requested a retroactive exemption, and the issue reached the High Court of Justice. Check the current status before claiming compensation.');
    if (v.security) warn.push('Cancellation due to fighting or airspace closure (for example, Operation Am Kelavi (Rising Lion) in June 2025 or Operation Roaring Lion in 2026): the airline is likely to claim special circumstances, and courts decide each case on its merits. You\'re entitled to a refund or an alternative flight in any case.');
    if (v.special) warn.push('The airline claims special circumstances: it has to prove they were beyond its control and that it couldn\'t have prevented the cancellation. An ordinary technical fault usually isn\'t enough – ask for details in writing.');
    if (v.free) { comp = false; rights = []; why = ['A free ticket or a fare not offered to the public – the law doesn\'t apply (frequent flyer tickets are covered)']; }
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

  var WHAT = { delay: 'Flight delay', cancel: 'Flight cancellation', advance: 'Flight moved earlier', denied: 'Denied boarding' };
  var WHAT_EN = { delay: 'delay', cancel: 'cancellation', advance: 'early rescheduling', denied: 'denied boarding' };

  function result(r) {
    var box = $('pt-res');
    if (!box) return;
    var h = '<p class="pt-big">' + (r.total ? '₪' + money(r.total) : r.rights.length ? 'No monetary compensation, but you have rights' : 'Apparently not eligible') + '</p>';
    if (r.total) h += '<p class="pt-sub">Apparently, based on what you entered: ₪' + money(r.each) + ' per passenger × ' + r.pax + (r.half ? ' (after a 50% reduction)' : '') + '</p>';
    h += '<p class="pt-sub">Distance: ' + money(r.km) + ' km in a straight line (' + r.A[0] + ' ← ' + r.B[0] + ')</p><ul>';
    r.why.concat(r.rights.map(function (x) { return '✔ ' + x; })).forEach(function (x) { h += '<li>' + x + '</li>'; });
    h += '</ul>';
    if (r.total) h += '<p class="pt-keep">Send it yourself: you keep it all, ₪' + money(r.total) + '. Through a claims company with a 25% fee + VAT: about ₪' + money(r.total * (1 - 0.25 * 1.18)) + '. With 35%: about ₪' + money(r.total * 0.65) + '.</p>';
    if (r.euOn) h += '<p class="pt-eu">🇪🇺 <b>European law (EU261) may also apply.</b> ' + (r.euEach ? 'Under it, apparently: ' + money(r.euEach) + ' euros per passenger, ' + money(r.euEach * r.pax) + ' euros in total. ' : 'Based on the details, there\'s no monetary compensation under it. ') + 'You can\'t be paid twice for the same flight: choose the more worthwhile route.</p>';
    if (r.limit) h += '<p class="pt-sub">Last date to file a claim under Israeli law (4 years): ' + fmt(r.limit) + (r.limit < new Date() ? ' – passed' : '') + '</p>';
    r.warn.forEach(function (x) { h += '<p class="pt-warn">⚠️ ' + x + '</p>'; });
    box.innerHTML = h;
  }

  window.MD_TPL = {
    tool: 'mismach_pitzui_tisa', file: 'Demand for flight compensation',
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
        B.push({ p: 'Date: ' + fmt(new Date()) });
        B.push({ p: 'To: ' + air + ', Customer Service' });
        B.push({ p: 'From: ' + names + (v.pid ? ', ID no. ' + v.pid : '') });
        B.push({ p: 'Subject: ' + (v.second ? 'Reminder before filing a claim – ' : 'Demand for compensation and passenger rights – ') + WHAT[r.kind] + ', flight ' + flight + ' on ' + date + (v.ref ? ', booking ' + v.ref : ''), c: false });
        B.push({ p: 'I had a confirmed booking on flight ' + flight + ' from ' + r.A[0] + ' to ' + r.B[0] + ' on ' + date + '. ' + { delay: 'The flight took off with a delay of about ' + num(v.hours) + ' hours.', cancel: 'The flight was canceled' + (num(v.notice) ? ', and I was notified ' + num(v.notice) + ' days before the scheduled date.' : ', without advance notice.'), advance: 'The flight was moved earlier by about ' + num(v.early) + ' hours.', denied: 'I was not allowed to board the flight.' }[r.kind] });
        var log = readLog();
        if (v.withlog && log.length) { B.push({ h: 'What happened, in order' }); log.forEach(function (x) { B.push({ sub: x.t + ' – ' + x.n }); }); }
        B.push({ p: 'Under the Israeli Aviation Services Law (Compensation and Assistance for Flight Cancellation or Change of Conditions), 5772-2012, I request:' });
        if (r.total) B.push({ n: 'Monetary compensation of ₪' + money(r.each) + ' per passenger, ₪' + money(r.total) + ' for ' + r.pax + ' passengers.' });
        r.rights.forEach(function (x) { B.push({ n: x + ' (or reimbursement of the expenses I paid in their place, according to receipts).' }); });
        B.push({ n: 'A written explanation of the reason for the change to the flight.' });
        if (v.second) B.push({ p: 'I have already contacted you and have not received a full response. If I do not receive payment within 14 days, I will consider filing a claim, including a request for exemplary damages under section 11 of the law.' });
        else B.push({ p: 'Under the law, the compensation must be paid within 45 days of the written request. Please confirm receipt of this letter.' });
        B.push({ p: 'Sincerely,' }); B.push({ p: names + (v.phone ? ', ' + v.phone : '') });
      }
      if (!r.total && !r.euEach) W.push('Based on what you entered, there appears to be no monetary compensation. The letter still demands your other rights – check that it suits you.');
      W.push('This letter is your own draft and is not legal advice. Keep your boarding passes, messages and receipts.');
      return { title: v.en ? 'Flight compensation claim' : (v.second ? 'Reminder before a claim' : 'Demand for flight compensation'), blocks: B, warn: W };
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
      s.textContent = x.t + ' – ' + x.n; b.type = 'button'; b.textContent = 'Delete'; b.className = 'pt-del';
      b.setAttribute('aria-label', 'Delete row ' + x.t);
      b.onclick = function () { var o = store(); o.log.splice(i, 1); save(o); paintLog(); if (window.mdRender) window.mdRender(); };
      li.appendChild(s); li.appendChild(b); ul.appendChild(li);
    });
  }
  function tick() {
    var el = $('pt-clock'), start = $('pt-sched'); if (!el || !start) return;
    var t = start.value ? new Date(start.value) : null;
    if (!t || isNaN(t)) { el.textContent = 'Enter when the flight was supposed to take off, and the clock will start counting.'; return; }
    var ms = Date.now() - t.getTime();
    if (ms < 0) { el.textContent = 'The flight wasn\'t due to take off yet.'; return; }
    var h = Math.floor(ms / 36e5), m = Math.floor(ms / 6e4) % 60;
    el.textContent = 'Delay: ' + h + ' hours and ' + m + ' minutes. ' + (h >= 8 ? '8 hours have passed: this counts as a cancellation, and compensation appears to be due as well.' : h >= 5 ? '5 hours have passed: you can ask for a refund or an alternative flight.' : h >= 2 ? '2 hours have passed: ask at the counter for food, drinks and communication services.' : 'Another ' + (120 - Math.floor(ms / 6e4)) + ' minutes until your rights begin.');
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
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//pitzui-tisa//HE', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@hakelim.com', 'DTSTAMP:' + day + 'T090000', 'DTSTART;VALUE=DATE:' + day, 'SUMMARY:Flight compensation – 45 days have passed, check for payment and send a reminder', 'DESCRIPTION:https://hakelim.com/kelim/mismach/pitzui-tisa/', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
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
