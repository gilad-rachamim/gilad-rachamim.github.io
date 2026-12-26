// מחשבון פיצוי על טיסה (/kelim/mismach/pitzui-tisa/) – זכאות, סכום ומכתב דרישה, למנוע assets/mismach.js.
// חוק שירותי תעופה (פיצוי וסיוע בשל ביטול טיסה או שינוי בתנאיה), תשע"ב-2012; תקנה אירופית 261/2004.
// נבדק 26.12.2026 (נבו, ספר החוקים, EUR-Lex). הסכומים מתעדכנים – לעדכן כאן בלבד. לא ייעוץ משפטי.
(function () {
  'use strict';
  var AMOUNT = { 1: 1530, 2: 2450, 3: 3670 };   // ₪ לנוסע, 2026
  var EUR = { 1: 250, 2: 400, 3: 600 };
  // [שם, קוד, רוחב, אורך, באיחוד האירופי (כולל איסלנד, נורווגיה, שווייץ)]
  var AP = [
    ['תל אביב', 'TLV', 32.01, 34.87, 0], ['אילת (רמון)', 'ETM', 29.73, 35.01, 0],
    ['אתונה', 'ATH', 37.94, 23.94, 1], ['אמסטרדם', 'AMS', 52.31, 4.76, 1], ['איסטנבול', 'IST', 41.26, 28.74, 0],
    ['בודפשט', 'BUD', 47.44, 19.26, 1], ['בוקרשט', 'OTP', 44.57, 26.09, 1], ['ברלין', 'BER', 52.37, 13.50, 1],
    ['ברצלונה', 'BCN', 41.30, 2.08, 1], ['בטומי', 'BUS', 41.61, 41.60, 0], ['בנגקוק', 'BKK', 13.69, 100.75, 0],
    ['בריסל', 'BRU', 50.90, 4.48, 1], ['דובאי', 'DXB', 25.25, 55.36, 0], ['וינה', 'VIE', 48.11, 16.57, 1],
    ['ורנה', 'VAR', 43.23, 27.83, 1], ['ורשה', 'WAW', 52.17, 20.97, 1], ['ונציה', 'VCE', 45.51, 12.35, 1],
    ['זנזיבר', 'ZNZ', -6.22, 39.22, 0], ['ז\'נבה', 'GVA', 46.24, 6.11, 1], ['טוקיו', 'NRT', 35.77, 140.39, 0],
    ['טביליסי', 'TBS', 41.67, 44.95, 0], ['ליסבון', 'LIS', 38.77, -9.13, 1], ['לונדון', 'LHR', 51.47, -0.45, 0],
    ['לרנקה', 'LCA', 34.88, 33.62, 1], ['מדריד', 'MAD', 40.47, -3.56, 1], ['מילאנו', 'MXP', 45.63, 8.72, 1],
    ['מינכן', 'MUC', 48.35, 11.79, 1], ['מוסקבה', 'SVO', 55.97, 37.41, 0], ['ניו יורק', 'JFK', 40.64, -73.78, 0],
    ['ניוארק', 'EWR', 40.69, -74.17, 0], ['מיאמי', 'MIA', 25.79, -80.29, 0], ['לוס אנג\'לס', 'LAX', 33.94, -118.41, 0],
    ['טורונטו', 'YYZ', 43.68, -79.63, 0], ['סופיה', 'SOF', 42.70, 23.41, 1], ['פאפוס', 'PFO', 34.72, 32.49, 1],
    ['פראג', 'PRG', 50.10, 14.26, 1], ['פריז', 'CDG', 49.01, 2.55, 1], ['פרנקפורט', 'FRA', 50.03, 8.57, 1],
    ['פודגוריצה', 'TGD', 42.36, 19.25, 0], ['קרקוב', 'KRK', 50.08, 19.79, 1], ['רודוס', 'RHO', 36.41, 28.09, 1],
    ['רומא', 'FCO', 41.80, 12.25, 1], ['כרתים (הרקליון)', 'HER', 35.34, 25.18, 1], ['סלוניקי', 'SKG', 40.52, 22.97, 1],
    ['ציריך', 'ZRH', 47.46, 8.55, 1], ['קישינב', 'RMO', 46.93, 28.93, 0], ['קוסמוי', 'USM', 9.55, 100.06, 0],
    ['הונג קונג', 'HKG', 22.31, 113.91, 0], ['דלהי', 'DEL', 28.56, 77.10, 0], ['אדיס אבבה', 'ADD', 8.98, 38.80, 0],
    ['נאפולי', 'NAP', 40.88, 14.29, 1], ['מרסיי', 'MRS', 43.44, 5.22, 1], ['קופנהגן', 'CPH', 55.62, 12.66, 1]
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
  function money(n) { return Math.round(n).toLocaleString('he-IL'); }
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
    var assist = 'שירותי סיוע: אוכל ושתייה, שתי שיחות ומייל או פקס, ומלון עם הסעה כשנדרשת לינה';
    if (kind === 'delay') {
      if (h >= 2) rights.push(assist);
      if (h >= 5) rights.push('בחירה בין החזר כספי מלא לבין כרטיס טיסה חלופי');
      if (h >= 8) { comp = true; why.push('איחור של 8 שעות ומעלה נחשב בחוק כביטול טיסה'); }
      else if (h >= 2) why.push('עד 8 שעות איחור אין פיצוי כספי קבוע, אבל יש זכויות אחרות');
      else why.push('איחור של פחות משעתיים לא מקנה זכויות לפי החוק');
    } else if (kind === 'cancel') {
      rights.push(assist, 'בחירה בין החזר כספי מלא לבין כרטיס טיסה חלופי');
      comp = true;
      if (notice >= 14) { comp = false; why.push('קיבלתם הודעה 14 יום מראש או יותר – אין פיצוי כספי'); }
      else if (alt && notice >= 7 && early <= 2 && arr <= 4) { comp = false; why.push('הודעה של 7 עד 14 יום, עם טיסה חלופית שיוצאת עד שעתיים קודם ונוחתת עד 4 שעות אחרי – אין פיצוי'); }
      else if (alt && notice < 7 && early <= 1 && arr <= 2) { comp = false; why.push('הודעה של פחות מ-7 ימים, עם טיסה חלופית שיוצאת עד שעה קודם ונוחתת עד שעתיים אחרי – אין פיצוי'); }
      else why.push('ביטול בהודעה של פחות מ-14 יום');
      if (comp && alt && arr <= [0, 2, 3, 4][band]) { half = true; why.push('הטיסה החלופית נחתה באיחור של עד ' + [0, 2, 3, 4][band] + ' שעות – אפשר להפחית את הפיצוי ב-50%'); }
    } else if (kind === 'advance') {
      if (early >= 5) rights.push('בחירה בין החזר כספי מלא לבין כרטיס טיסה חלופי');
      if (early > 8) { comp = true; why.push('הקדמה של יותר מ-8 שעות מזכה גם בפיצוי'); }
      else why.push(early >= 5 ? 'הקדמה של 5 עד 8 שעות מזכה בהחזר או בטיסה חלופית, בלי פיצוי' : 'הקדמה של פחות מ-5 שעות לא מקנה זכויות לפי החוק');
    } else {
      rights.push(assist, 'בחירה בין החזר כספי מלא לבין כרטיס טיסה חלופי');
      comp = true; why.push('סירוב להעלות נוסע לטיסה (למשל מכירת יתר) מזכה בפיצוי');
    }
    var date = v.date || '', cancelLike = kind === 'cancel' || kind === 'advance';
    if (comp && cancelLike && date) {
      var hit = WAR.some(function (r) { return date >= r[0] && date <= r[1]; });
      if (hit) { comp = false; why.push('בתאריך הזה החוק ביטל את הפיצוי הכספי בגלל המלחמה (ההחזר או הטיסה החלופית נשארים)'); }
      else if (date >= WAR3[0] && date <= WAR3[1] && notice >= 3) { comp = false; why.push('בין 1.12.2023 ל-29.2.2024 אין פיצוי אם ההודעה ניתנה 3 ימים מראש או יותר'); }
    }
    var kelavi = date >= '2025-06-13' && date <= '2025-06-24';
    if (kelavi) warn.push('בתאריכי "עם כלביא" ייתכן שלא יהיה פיצוי כספי: חברות תעופה ביקשו פטור בדיעבד, והנושא הגיע לבג"ץ. בדקו את המצב העדכני לפני שתובעים פיצוי.');
    if (v.security) warn.push('ביטול בגלל לחימה או סגירת המרחב האווירי (למשל "עם כלביא" ביוני 2025 או "שאגת הארי" ב-2026): החברה צפויה לטעון לנסיבות מיוחדות, ובתי המשפט דנים בכל מקרה לגופו. ההחזר או הטיסה החלופית מגיעים בכל מקרה.');
    if (v.special) warn.push('החברה טוענת לנסיבות מיוחדות: היא צריכה להוכיח שהן לא בשליטתה ושלא יכלה למנוע את הביטול. תקלה טכנית רגילה בדרך כלל לא מספיקה – בקשו פירוט בכתב.');
    if (v.free) { comp = false; rights = []; why = ['כרטיס חינם או בתעריף שלא מוצע לציבור – החוק לא חל (כרטיס של נוסע מתמיד כן נכלל)']; }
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

  var WHAT = { delay: 'איחור בטיסה', cancel: 'ביטול טיסה', advance: 'הקדמת טיסה', denied: 'סירוב להעלות אותי לטיסה' };
  var WHAT_EN = { delay: 'delay', cancel: 'cancellation', advance: 'early rescheduling', denied: 'denied boarding' };

  function result(r) {
    var box = $('pt-res');
    if (!box) return;
    var h = '<p class="pt-big">' + (r.total ? '₪' + money(r.total) : r.rights.length ? 'אין פיצוי כספי, אבל יש זכויות' : 'לכאורה אין זכאות') + '</p>';
    if (r.total) h += '<p class="pt-sub">לכאורה, לפי מה שמילאתם: ₪' + money(r.each) + ' לנוסע × ' + r.pax + (r.half ? ' (אחרי הפחתה של 50%)' : '') + '</p>';
    h += '<p class="pt-sub">מרחק: ' + money(r.km) + ' ק"מ בקו אווירי (' + r.A[0] + ' ← ' + r.B[0] + ')</p><ul>';
    r.why.concat(r.rights.map(function (x) { return '✔ ' + x; })).forEach(function (x) { h += '<li>' + x + '</li>'; });
    h += '</ul>';
    if (r.total) h += '<p class="pt-keep">שולחים לבד: הכול נשאר אצלכם, ₪' + money(r.total) + '. דרך חברת תביעה עם עמלה של 25% + מע"מ: בערך ₪' + money(r.total * (1 - 0.25 * 1.18)) + '. עם 35%: בערך ₪' + money(r.total * 0.65) + '.</p>';
    if (r.euOn) h += '<p class="pt-eu">🇪🇺 <b>גם החוק האירופי (EU261) יכול לחול.</b> ' + (r.euEach ? 'לפיו, לכאורה: ' + money(r.euEach) + ' אירו לנוסע, ' + money(r.euEach * r.pax) + ' אירו יחד. ' : 'לפי הנתונים אין לפיו פיצוי כספי. ') + 'לא מקבלים פעמיים על אותה טיסה: בוחרים את המסלול המשתלם.</p>';
    if (r.limit) h += '<p class="pt-sub">מועד אחרון לתביעה לפי החוק הישראלי (4 שנים): ' + fmt(r.limit) + (r.limit < new Date() ? ' – עבר' : '') + '</p>';
    r.warn.forEach(function (x) { h += '<p class="pt-warn">⚠️ ' + x + '</p>'; });
    box.innerHTML = h;
  }

  window.MD_TPL = {
    tool: 'mismach_pitzui_tisa', file: 'דרישה לפיצוי על טיסה',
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
        B.push({ p: 'תאריך: ' + fmt(new Date()) });
        B.push({ p: 'לכבוד: ' + air + ', שירות לקוחות' });
        B.push({ p: 'מאת: ' + names + (v.pid ? ', ת"ז ' + v.pid : '') });
        B.push({ p: 'הנדון: ' + (v.second ? 'תזכורת לפני תביעה – ' : 'דרישה לפיצוי ולזכויות – ') + WHAT[r.kind] + ', טיסה ' + flight + ' מיום ' + date + (v.ref ? ', הזמנה ' + v.ref : ''), c: false });
        B.push({ p: 'הייתה לי הזמנה מאושרת לטיסה ' + flight + ' מ' + r.A[0] + ' אל ' + r.B[0] + ' ביום ' + date + '. ' + { delay: 'הטיסה המריאה באיחור של כ-' + num(v.hours) + ' שעות.', cancel: 'הטיסה בוטלה' + (num(v.notice) ? ', וההודעה על כך נמסרה לי ' + num(v.notice) + ' ימים לפני המועד.' : ', בלי הודעה מוקדמת.'), advance: 'הטיסה הוקדמה בכ-' + num(v.early) + ' שעות.', denied: 'לא אפשרו לי לעלות לטיסה.' }[r.kind] });
        var log = readLog();
        if (v.withlog && log.length) { B.push({ h: 'מה קרה, לפי הסדר' }); log.forEach(function (x) { B.push({ sub: x.t + ' – ' + x.n }); }); }
        B.push({ p: 'לפי חוק שירותי תעופה (פיצוי וסיוע בשל ביטול טיסה או שינוי בתנאיה), תשע"ב-2012, אני מבקש/ת:' });
        if (r.total) B.push({ n: 'פיצוי כספי בסך ₪' + money(r.each) + ' לכל נוסע, ₪' + money(r.total) + ' עבור ' + r.pax + ' נוסעים.' });
        r.rights.forEach(function (x) { B.push({ n: x + ' (או החזר ההוצאות שהוצאתי במקומם, לפי קבלות).' }); });
        B.push({ n: 'הסבר בכתב על הסיבה לשינוי בטיסה.' });
        if (v.second) B.push({ p: 'פניתי אליכם כבר ולא קיבלתי מענה מלא. אם לא אקבל תשלום תוך 14 יום, אשקול להגיש תביעה, לרבות בקשה לפיצוי לדוגמה לפי סעיף 11 לחוק.' });
        else B.push({ p: 'לפי החוק, את הפיצוי יש לשלם תוך 45 יום ממועד הפנייה בכתב. אשמח לקבל אישור על קבלת המכתב.' });
        B.push({ p: 'בברכה,' }); B.push({ p: names + (v.phone ? ', ' + v.phone : '') });
      }
      if (!r.total && !r.euEach) W.push('לפי מה שמילאתם אין לכאורה פיצוי כספי. המכתב עדיין דורש את הזכויות האחרות – בדקו שהוא מתאים לכם.');
      W.push('המכתב הוא טיוטה שלכם ולא ייעוץ משפטי. שמרו כרטיסי עלייה למטוס, הודעות וקבלות.');
      return { title: v.en ? 'Flight compensation claim' : (v.second ? 'תזכורת לפני תביעה' : 'דרישה לפיצוי על טיסה'), blocks: B, warn: W };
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
      s.textContent = x.t + ' – ' + x.n; b.type = 'button'; b.textContent = 'מחיקה'; b.className = 'pt-del';
      b.setAttribute('aria-label', 'מחיקת השורה ' + x.t);
      b.onclick = function () { var o = store(); o.log.splice(i, 1); save(o); paintLog(); if (window.mdRender) window.mdRender(); };
      li.appendChild(s); li.appendChild(b); ul.appendChild(li);
    });
  }
  function tick() {
    var el = $('pt-clock'), start = $('pt-sched'); if (!el || !start) return;
    var t = start.value ? new Date(start.value) : null;
    if (!t || isNaN(t)) { el.textContent = 'כתבו מתי הטיסה הייתה אמורה להמריא, והשעון יתחיל לספור.'; return; }
    var ms = Date.now() - t.getTime();
    if (ms < 0) { el.textContent = 'הטיסה עוד לא אמורה הייתה להמריא.'; return; }
    var h = Math.floor(ms / 36e5), m = Math.floor(ms / 6e4) % 60;
    el.textContent = 'איחור: ' + h + ' שעות ו-' + m + ' דקות. ' + (h >= 8 ? 'עברו 8 שעות: זה נחשב ביטול, ומגיע לכאורה גם פיצוי.' : h >= 5 ? 'עברו 5 שעות: אפשר לבקש החזר כספי או טיסה חלופית.' : h >= 2 ? 'עברו שעתיים: בקשו בדלפק אוכל, שתייה ותקשורת.' : 'עוד ' + (120 - Math.floor(ms / 6e4)) + ' דקות מתחילות הזכויות.');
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
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//pitzui-tisa//HE', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@hakelim.com', 'DTSTAMP:' + day + 'T090000', 'DTSTART;VALUE=DATE:' + day, 'SUMMARY:פיצוי טיסה – עברו 45 יום, לבדוק תשלום ולשלוח תזכורת', 'DESCRIPTION:https://hakelim.com/kelim/mismach/pitzui-tisa/', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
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
