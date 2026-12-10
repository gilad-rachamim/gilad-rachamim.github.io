/* דף המתנה /kelim/matanot/30-sheelot/: טופס (שם + טלפון או מייל + הסכמה), המתנה על המסך, הדפסה, שמירה כתמונה, ווטסאפ בלחיצה בלבד.
   הלידים נשמרים בצינור הלידים הקיים (tools/leads-apps-script.gs), מקור "מתנה: sheelot": מייל מיידי + 4 מיילים (4.12.2026). */
(function () {
  'use strict';
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbxgWe4xxaclqfzmOD_E0hOg2XDr2genZZyvAcf0hpHw_AHkgvQAqDop-XjdURdARYNx-Q/exec';
  var CONSENT_VER = 'הסכמה v1 02.12.2026';
  var Q = ['מה עשה לך טוב השבוע?', 'איך נראה אצלך יום רגיל?', 'מה את/ה אוהב/ת בעבודה או בלימודים?', 'איפה גדלת, ומה לקחת משם?', 'מי האדם שהכי השפיע עליך?', 'מה מצחיק אותך באמת?', 'איך את/ה נטען/ת אחרי יום קשה?', 'איזה טיול נשאר איתך?', 'מה למדת לאחרונה על עצמך?', 'איזו מסורת מהבית חשוב לך לשמור?', 'איך נראית אצלך שבת או סוף שבוע טובים?', 'מה המקום של אמונה בחיים שלך?', 'מה חשוב לך בבית שתקימו?', 'איפה היית רוצה לגור, ולמה?', 'איך את/ה מתמודד/ת עם ויכוח?', 'מה עוזר לך כשאת/ה כועס/ת?', 'איך היחסים שלך עם המשפחה?', 'מה את/ה חושב/ת על ילדים וחינוך?', 'איך את/ה מתנהל/ת עם כסף?', 'איזה איזון בין עבודה לבית מתאים לך?', 'מה החלום שלך לחמש השנים הבאות?', 'במה את/ה רוצה שבן/בת הזוג יתמכו?', 'איך את/ה מראה אהבה?', 'ומה גורם לך להרגיש אהוב/ה?', 'על מה לא תוותר/י, ובמה יש גמישות?', 'איזו מידה טובה את/ה מחפש/ת קודם כול?', 'מה את/ה עובד/ת עליו בעצמך?', 'מתי ביקשת סליחה ולמדת מזה?', 'מה הופך בית לשמח בעיניך?', 'מה היית רוצה שאדע עליך ולא שאלתי?'];
  var q = new URLSearchParams(location.search);
  function $(id) { return document.getElementById(id); }
  function ga(n, d) { try { if (window.gtag) window.gtag('event', n, d || {}); } catch (e) {} }
  function fb(t, d) { try { if (window.fbq) window.fbq('track', t, d || {}); } catch (e) {} }
  function code() {
    var cl = function (v) { return (v || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24); };
    return [cl(q.get('utm_campaign')), cl(q.get('utm_content'))].filter(Boolean).join('-');
  }
  function showGift(focus) {
    var ol = $('gift-list');
    if (!ol.children.length) Q.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ol.appendChild(li); });
    $('gift').hidden = false;
    $('form-sec').hidden = true;
    if (focus) { $('gift').scrollIntoView(); $('gift').focus({ preventScroll: true }); }
  }
  function tagWa(a) {
    var c = code();
    if (c && a) { try { var u = new URL(a.href); u.searchParams.set('text', u.searchParams.get('text') + '\n(קוד: ' + c + ')'); a.href = u.toString(); } catch (e) {} }
  }
  tagWa($('m30-wa')); tagWa($('m30-wa2'));
  // 6.12.2026: נוסח שלישי – מי שכבר נרשם ל"קשר לחיים" (sh-me בדפדפן) שולח "נרשמתי", כך גילעד יודע מהמילה הראשונה
  function regWa(a) {
    if (!a) return;
    try {
      var u = new URL(a.href), c = code();
      u.searchParams.set('text', 'שלום גילעד, נרשמתי לקשר לחיים ואשמח למתנה שלי' + (c ? '\n(קוד: ' + c + ')' : ''));
      a.href = u.toString();
    } catch (e) {}
  }
  function regWaAll() { regWa($('m30-wa')); regWa($('m30-wa2')); }
  try { if (localStorage.getItem('m30_done') === '1') showGift(false); } catch (e) {}
  if (location.hash === '#matana') showGift(false);   // קישור מהמייל: ישר ל-30 השאלות, בלי הטופס

  var f = $('form');
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if ($('m30-honey').value) return;
    var name = $('m30-name').value.trim(), cv = $('m30-contact').value.trim(), er = $('m30-err');
    var isMail = cv.indexOf('@') > -1, mail = isMail ? cv : '', tel = isMail ? '' : cv;
    var digits = tel.replace(/\D/g, '');
    if (name.length < 2) { er.textContent = 'נא למלא שם פרטי'; $('m30-name').focus(); return; }
    if (!cv) { er.textContent = 'נא למלא טלפון או מייל'; $('m30-contact').focus(); return; }
    if (tel && (digits.length < 9 || digits.length > 13)) { er.textContent = 'מספר הטלפון לא נראה תקין'; $('m30-contact').focus(); return; }
    if (mail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { er.textContent = 'המייל לא נראה תקין'; $('m30-contact').focus(); return; }
    if (!$('m30-agree').checked) { er.textContent = 'כדי לקבל את המתנה צריך לסמן את תיבת ההסכמה'; $('m30-agree').focus(); return; }
    er.textContent = '';
    var b = $('m30-go'); b.disabled = true; b.textContent = 'שולח…';
    var fd = new FormData();
    fd.append('שם', name); fd.append('טלפון', tel); fd.append('email', mail);
    fd.append('מקור', 'מתנה: sheelot');
    fd.append('עיר', '30 שאלות · ' + CONSENT_VER);
    fd.append('הסכמה למשפחת הכלים', 'כן');
    fd.append('מאשר/ת קבלת עדכונים', 'כן');
    fd.append('_page', location.pathname);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) { fd.append(k, q.get(k) || ''); });
    var done = function () {
      ga('lead', { page: 'matanot_30', campaign: q.get('utm_campaign') || '', content: q.get('utm_content') || '' });
      fb('Lead', { content_name: 'matanot_30_sheelot' });
      try { localStorage.setItem('m30_done', '1'); } catch (x) {}
      // מילוי מראש של המייל בטופס רשימת הפתיחה של קשר לחיים (נשאר במכשיר בלבד, לא בכתובת)
      try { if (mail) localStorage.setItem('sh-prefill', mail); } catch (x) {}
      lsSet('m30-name', name); if (mail) { $('m30-mail').value = mail; $('m30-mailv').textContent = mail; mailField(false); }
      showGift(true);
    };
    fetch(ENDPOINT, { method: 'POST', body: fd, mode: 'no-cors', keepalive: true }).then(done, function () {
      b.disabled = false; b.textContent = 'לקבל את 30 השאלות עכשיו';
      er.textContent = 'השליחה לא הצליחה. בדקו את החיבור ונסו שוב.';
    });
  });

  $('m30-print').addEventListener('click', function () { ga('print_click', { page: 'matanot_30' }); window.print(); });
  // 4.12.2026: לחיצת ווטסאפ מעל הקפל נספרת כליד במטא, כמו בדפי /matana/ (matana.js). אחרי הטופס – Contact, כדי לא לספור פעמיים.
  [['m30-wa', 'after_form'], ['m30-wa2', 'above_fold']].forEach(function (p) {
    $(p[0]).addEventListener('click', function () {
      ga('wa_click', { page: 'matanot_30', where: p[1], campaign: q.get('utm_campaign') || '' });
      fb(p[1] === 'above_fold' ? 'Lead' : 'Contact', { content_name: 'matanot_30_sheelot_wa' });
    });
  });
  // ---------- 5.12.2026: הצטרפות ל"קשר לחיים" בתוך הדף, והמתנה השנייה (מה כותבים אחרי הפגישה) ----------
  // שרת: tools/shiduchim-worker (כמו assets/shiduchim.js). המייל עם המתנה: צינור הלידים, מקור "קשר לחיים: הצטרפות".
  var API = 'https://shiduchim.gilad4049.workers.dev';
  var KESHER_SRC = 'קשר לחיים: הצטרפות';
  var KIT_MSGS = [["נהניתי, אשמח להמשיך", "היי, רציתי להגיד תודה על הערב. היה לי ממש נעים לדבר איתך, ואשמח להיפגש שוב. מה דעתך?"], ["נהניתי, אשמח להמשיך", "נהניתי מאוד מהשיחה שלנו, במיוחד כשסיפרת על ___. אשמח להמשיך מאיפה שעצרנו. מתי נוח לך השבוע?"], ["נהניתי, אשמח להמשיך", "ערב טוב 🙂 אני עדיין [[חושב/חושבת]] על הצחוק שלנו על ___. אשמח לפגישה נוספת, אם גם [[את רוצה/אתה רוצה]]."], ["נהניתי, אשמח להמשיך", "תודה על הפגישה. הרגשתי שאפשר לדבר איתך בפשטות, וזה לא מובן מאליו. אשמח להכיר אותך יותר."], ["[[צריך/צריכה]] עוד פגישה כדי לדעת", "היה לי נעים איתך. אני עוד לא [[יודע/יודעת]] להגיד בדיוק מה אני [[מרגיש/מרגישה]], ואשמח לעוד פגישה כדי להכיר באמת. מתאים לך?"], ["[[צריך/צריכה]] עוד פגישה כדי לדעת", "בשבילי פגישה אחת זה מוקדם מדי לדעת. היה טוב, ואשמח לנסות עוד פעם, אולי במקום רגוע יותר. מה דעתך?"], ["לא מתאים, בכבוד ובחום", "תודה רבה על הערב ועל הפתיחות. חשבתי על זה בכנות, ואני [[מרגיש/מרגישה]] שזה לא הכיוון בשבילי. [[מאחל/מאחלת]] לך מכל הלב למצוא את [[מי שמתאימה/מי שמתאים]] לך."], ["לא מתאים, בכבוד ובחום", "היה נעים להכיר אותך. אני לא [[מרגיש/מרגישה]] שיש בינינו את החיבור שאני [[מחפש/מחפשת]], ורציתי להגיד לך את זה ישר ובכבוד. בהצלחה גדולה."], ["לא מתאים, בכבוד ובחום", "תודה על הזמן ועל השיחה הטובה. אחרי מחשבה, אני לא [[חושב/חושבת]] שנמשיך. [[את אישה מיוחדת/אתה אדם מיוחד]], ואני [[בטוח/בטוחה]] שהזיווג שלך בדרך."], ["כשקיבלת \"לא\"", "תודה שכתבת לי ישר, אני [[מעריך/מעריכה]] את זה. היה לי נעים להכיר אותך, ואני [[מאחל/מאחלת]] לך כל טוב ובשורות טובות."]];
  var Q2 = ['מה היית רוצה שיהיה שונה בחיים שלך היום, ומה אפשר לעשות בקטן כבר מחר?', 'איזו החלטה גדולה קיבלת, ומה למדת ממנה?', 'מה את/ה עושה כשיש לך שעה פנויה לגמרי, בלי חובות?', 'איך נראה אצלך הערב האידיאלי בבית?', 'איזו שאלה היית שמח/ה שמישהו ישאל אותך, ואף אחד עוד לא שאל?', 'מה מבחינתך סימן שמישהו באמת מקשיב לך?', 'איך את/ה אוהב/ת שמפרגנים לך כשהולך טוב, וכשהולך קשה?', 'איזה הרגל קטן של אדם אחר מרגש אותך?', 'איך נראים אצלך החגים, ומה את/ה הכי מחכה להם?', 'איזו תקופה בחיים הייתה הכי משמעותית בשבילך, ולמה?', 'מה הייתה הפעם האחרונה שהופתעת לטובה מעצמך?', 'איך את/ה רוצה שיתנהלו אצלכם בבית הבקרים בימי חול?', 'מה את/ה חושב/ת על אירוח, ועל אנשים בבית?', 'איך את/ה מקבל/ת החלטות גדולות: לבד, בהתייעצות או בשילוב?', 'מה היית רוצה ללמוד או להתחיל, אם היה לך זמן?', 'איך את/ה מתמודד/ת עם שינוי בתוכניות ברגע האחרון?', 'איזה ערך מהבית שלך תרצה/י להעביר הלאה?', 'מה את/ה צריך/ה כדי להרגיש בטוח/ה בקשר?', 'איך נראה בעיניך קשר שמתפתח בקצב נכון?', 'מה הדבר שהכי היית רוצה שנעשה ביחד בחצי השנה הקרובה?'];
  var KIT_IDEAS = ["הליכה בטיילת או בפארק, עם קפה ביד", "ארוחת בוקר במקום שקט", "סיור בשכונה ישנה או בשוק", "מוזיאון קטן, ואחר כך שיחה על מה שכל אחד אהב", "פיקניק קטן עם משהו שהכנתם בעצמכם", "תצפית על השקיעה", "סדנה קצרה יחד: קרמיקה, בישול או אפייה", "חנות ספרים, וכל אחד בוחר ספר בשביל השני", "מסלול טבע קל עם מים", "גלידה וטיול ערב", "משחק קופסה בבית קפה", "סיור אוכל: שלוש עצירות קטנות", "קטיף עצמי בחווה, בעונה המתאימה", "גן בוטני או גן חיות", "התנדבות קצרה יחד, למשל חלוקת מזון", "הרצאה או שיעור פתוח בנושא שמעניין את שניכם", "נסיעה ברכבת לעיר אחרת, לשעתיים", "סירת פדלים או קיאק", "ערב של שאלות עומק: בוחרים שלוש שלא הספקתם בפעם הקודמת", "מקום שחשוב לאחד מכם, והסיפור שמאחוריו"];
  var KERR = { gender: 'בחרו: גבר או אישה.', age: 'ההצטרפות מגיל 18.', area: 'בחרו אזור.', email: 'כתובת המייל לא נראית תקינה.',
    agree: 'צריך לסמן את תיבת האישור כדי להצטרף.', limit: 'נרשמו הרבה מאותה רשת היום. נסו שוב מחר.' };
  function lsGet(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function lsSet(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function kitG(t, g) { return t.replace(/\[\[([^\/\]]*)\/([^\]]*)\]\]/g, function (_, m, w) { return g === 'f' ? w : m; }); }
  function copyText(t, b) {
    var ok = function () { b.textContent = 'הועתק ✓'; setTimeout(function () { b.textContent = 'להעתיק'; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { oldCopy(t); ok(); });
    else { oldCopy(t); ok(); }
    ga('kit_copy', { page: 'matanot_30' });
  }
  function oldCopy(t) { var x = el('textarea'); x.value = t; document.body.appendChild(x); x.select(); try { document.execCommand('copy'); } catch (e) {} x.remove(); }
  function showKit(g, token, note, focus) {
    var box = $('m30-msgs'), grp = '';
    box.textContent = '';
    KIT_MSGS.forEach(function (m) {
      var h = kitG(m[0], g), t = kitG(m[1], g), card = el('div', 'm30-msg'), b = el('button', 'mt-btn mt-ghost', 'להעתיק');
      if (h !== grp) { grp = h; box.appendChild(el('h4', '', h)); }
      b.type = 'button'; b.setAttribute('aria-label', 'להעתיק את ההודעה');
      b.addEventListener('click', function () { copyText(t, b); });
      card.appendChild(el('p', '', t)); card.appendChild(b); box.appendChild(card);
    });
    var ql = $('m30-q2');
    if (ql && !ql.children.length) Q2.forEach(function (t) { ql.appendChild(el('li', '', kitG(t, g))); });
    var ol = $('m30-ideas');
    if (!ol.children.length) KIT_IDEAS.forEach(function (t) { ol.appendChild(el('li', '', t)); });
    $('m30-kit-ok').textContent = note || '';
    if (token) { $('m30-me').href = '/kelim/shiduchim/#me=' + token; $('m30-melink').hidden = false; }
    $('m30-kesher-box').hidden = true;
    $('m30-kit').hidden = false;
    shareBox(token);
    regWaAll();
    if (focus) { $('m30-kit').scrollIntoView(); $('m30-kit').focus({ preventScroll: true }); }
  }
  // 7.12.2026: "העבירו לחבר/ה" עם הקוד האישי, ושותפים במיזם – במסך התודה
  function shareHref(code) {
    var u = 'https://hakelim.com/kelim/shiduchim/?h=' + code + '&utm_source=whatsapp&utm_medium=nirshamim';
    return 'https://wa.me/?text=' + encodeURIComponent('נרשמתי ל"קשר לחיים", שידוכים בחינם למי שבאמת רוצה להתחתן. אולי גם לך מתאים? ' + u);
  }
  function shareBox(token) {
    var box = $('m30-share'), a = $('m30-share-a'); if (!box || !a) return;
    function show(c) { a.href = shareHref(c); box.hidden = false; }
    var c = lsGet('sh-code');
    if (c) return show(c);
    if (token) fetch(API + '/me', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: token }) })
      .then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) { lsSet('sh-code', j.code); show(j.code); } }).catch(function () {});
  }
  function count(t) {
    try { fetch(API + '/ev', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: t, src: 'matana30' }) }).catch(function () {}); } catch (e) {}
  }
  [['m30-share-a', 'sh_share', 'share_click'], ['m30-shutaf-a', 'sh_shutaf_click', 'shutaf_click'], ['m30-shutaf-wa', 'sh_shutaf_click', 'shutaf_click'], ['m30-hak-a', 'sh_hakdasha_click', 'hakdasha_click']].forEach(function (x) {
    var n = $(x[0]); if (n) n.addEventListener('click', function () { ga(x[1], { page: 'matanot_30' }); count(x[2]); });
  });
  if (q.get('utm_source') === 'mail') { ga('sh_mail_back', { page: 'matanot_30', campaign: q.get('utm_campaign') || '' }); count('mail_back'); }
  var kf = $('m30-kform');
  function kPressed(gr) { var b = kf.querySelector('[data-g="' + gr + '"] [aria-pressed="true"]'); return b ? b.value : ''; }
  kf.addEventListener('click', function (e) {
    var b = e.target.closest('[data-g] button'); if (!b) return;
    Array.prototype.forEach.call(b.parentNode.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
  });
  function mailField(show) { $('m30-mailf').hidden = !show; $('m30-mailto').hidden = show; }
  (function () { var pm = lsGet('sh-prefill'); if (pm) { $('m30-mail').value = pm; $('m30-mailv').textContent = pm; mailField(false); } })();
  $('m30-mailch').addEventListener('click', function () { mailField(true); $('m30-mail').focus(); });
  // המייל עם המתנה (והקישור האישי) – דרך צינור הלידים. לא עוצר את המסך אם נכשל
  function kitMail(email, g, token, code) {
    var fd = new FormData();
    fd.append('email', email); fd.append('מקור', KESHER_SRC); fd.append('מגדר', g); fd.append('קוד', token || ''); fd.append('הזמנה', code || '');
    fd.append('_page', location.pathname);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) { fd.append(k, q.get(k) || ''); });
    try { fetch(ENDPOINT, { method: 'POST', body: fd, mode: 'no-cors', keepalive: true }).catch(function () {}); } catch (e) {}
  }
  kf.addEventListener('submit', function (e) {
    e.preventDefault();
    var er = $('m30-kerr'), btn = $('m30-kgo');
    var d = { email: $('m30-mail').value.trim().toLowerCase(), gender: kPressed('gender'), age: parseInt($('m30-age').value, 10), area: $('m30-area').value,
      shabbat: kPressed('shabbat'), status: 'free', agree: $('m30-kagree').checked, ref: lsGet('sh-ref'), src: (q.get('utm_campaign') === 'hirshama' ? 'wa|hirshama' : 'matana30|sheelot_inline') };
    var bad = !d.gender ? 'gender' : !(d.age >= 18 && d.age <= 99) ? 'age' : !d.area ? 'area' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email) ? 'email' : !d.agree ? 'agree' : '';
    if (bad) {
      er.textContent = KERR[bad];
      if (bad === 'email') { mailField(true); $('m30-mail').focus(); }
      else if (bad === 'age') $('m30-age').focus(); else if (bad === 'area') $('m30-area').focus(); else if (bad === 'agree') $('m30-kagree').focus();
      else kf.querySelector('[data-g="gender"] button').focus();
      return;
    }
    er.textContent = ''; btn.disabled = true; btn.textContent = 'שומר…';
    fetch(API + '/join', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        btn.disabled = false; btn.textContent = 'להצטרף ולקבל את המתנות';
        if (!j || j.error) { er.textContent = KERR[j && j.error] || 'לא הצלחנו לשמור כרגע. נסו שוב בעוד כמה דקות.'; return; }
        lsSet('m30-kg', d.gender); lsSet('sh-prefill', '');
        if (j.token) {
          lsSet('sh-me', j.token);
          ga('sh_join', { src: d.src });
          fb('CompleteRegistration', { content_name: 'kesher_lachaim_join' });
        } else ga('sh_join_exists', { src: d.src });
        if (j.code) lsSet('sh-code', j.code);
        if (j.token && d.ref) ga('sh_ref_join', { src: d.src });
        kitMail(d.email, d.gender, j.token, j.code);
        prefillCard(d);
        showKit(d.gender, j.token, j.token ? 'נרשמת לרשימת הפתיחה של "קשר לחיים" 💛 המתנה כאן, ועותק שלה בדרך למייל שלך.'
          : 'המייל הזה כבר ברשימת הפתיחה 💛 הנה המתנה, ועותק שלה בדרך למייל שלך.', true);
      }, function () { btn.disabled = false; btn.textContent = 'להצטרף ולקבל את המתנות'; er.textContent = 'אין חיבור לשרת כרגע. נסו שוב בעוד כמה דקות.'; });
  });
  // 10.12.2026: פרטי ההרשמה עוברים לכרטיס, וקישור הכרטיס פותח ישר את ההעלאה. כרטיס קיים בטלפון לא נדרס
  function localCard() { try { return JSON.parse(lsGet('sh-kartis') || 'null') || {}; } catch (e) { return {}; } }
  function prefillCard(d) {
    if (Object.keys(localCard()).some(function (x) { return x !== 'theme' && localCard()[x]; })) return;
    var k = localCard(); k.gender = d.gender; k.age = String(d.age); k.area = d.area;
    lsSet('sh-kartis', JSON.stringify(k));
    $('m30-cname').value = lsGet('m30-name');
    composer(d.gender);
    $('m30-cardf').hidden = false;
  }
  // עוזר הנוסח: לחיצות על תכונות -> "קצת עליי" ו"את מי מחפש/ת". מי שהקליד בעצמו – לא דורסים
  var TRAITS = [['שמח', 'שמחה'], ['רגוע', 'רגועה'], ['חם', 'חמה'], ['משפחתי', 'משפחתית'], ['מצחיק', 'מצחיקה'], ['רציני', 'רצינית'], ['אנרגטי', 'אנרגטית'], ['שאפתן', 'שאפתנית']];
  var LIKES = ['טיולים', 'מוזיקה', 'לימוד', 'אנשים', 'ספרים', 'ספורט', 'בישול', 'טבע'];
  var WANTS = ['לב טוב', 'שמחת חיים', 'כנות', 'יציבות', 'חוש הומור', 'יראת שמיים', 'תקשורת פתוחה'];
  function joinHe(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ו' + a[a.length - 1]; }
  function composer(g) {
    var about = $('m30-cabout'), want = $('m30-cwant');
    function picked(id) { return Array.prototype.map.call($(id).querySelectorAll('[aria-pressed="true"]'), function (b) { return b.value; }); }
    function write() {
      var t = picked('m30-traits'), l = picked('m30-likes'), w = picked('m30-wants');
      if (!about.dataset.own) about.value = [t.length ? 'אני ' + joinHe(t) + '.' : '', l.length ? (g === 'f' ? 'אוהבת ' : 'אוהב ') + joinHe(l) + '.' : ''].filter(String).join(' ');
      if (!want.dataset.own) want.value = w.length ? (g === 'f' ? 'מחפשת בן זוג עם ' : 'מחפש בת זוג עם ') + joinHe(w) + (g === 'f' ? ', שרוצה לבנות בית.' : ', שרוצה לבנות בית.') : '';
    }
    [['m30-traits', TRAITS.map(function (x) { return x[g === 'f' ? 1 : 0]; })], ['m30-likes', LIKES], ['m30-wants', WANTS]].forEach(function (p) {
      var box = $(p[0]); box.textContent = '';
      p[1].forEach(function (t) {
        var b = el('button', '', t); b.type = 'button'; b.value = t; b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); write(); });
        box.appendChild(b);
      });
    });
    [about, want].forEach(function (x) { x.addEventListener('input', function () { x.dataset.own = x.value ? '1' : ''; }); });
  }
  $('m30-help').addEventListener('click', function () {
    ga('sh_card_help', { page: 'matanot_30' });
    this.href = 'https://wa.me/972584049049?text=' + encodeURIComponent('שלום גילעד, אשמח לעזרה בכרטיס השידוכים 💍\nשם: ' + ($('m30-cname').value.trim() || lsGet('m30-name')) +
      '\nגיל: \nאזור: \nעיסוק: \n3 מילים עליי: \nאת מי אני מחפש/ת: \n(את הנוסח הסופי אאשר לפני שעולה)');
  });
  $('m30-card-a').addEventListener('click', function () {
    ga('sh_card_from_gift', { page: 'matanot_30' });
    if (!$('m30-cardf').hidden) {
      var k = localCard(), n = $('m30-cname').value.trim(), ab = $('m30-cabout').value.trim(), wt = $('m30-cwant').value.trim(), wk = $('m30-cwork').value.trim();
      if (n) k.name = n;
      if (ab) k.about = ab;
      if (wt) k.want = wt;
      if (wk) k.work = wk;
      lsSet('sh-kartis', JSON.stringify(k));
    }
    if (lsGet('sh-kartis')) this.hash = 'maagar';
  });
  // מי שכבר ברשימה (בטלפון הזה): המתנה מוכנה בלי טופס. מגדר מהמכשיר, ואם אין – מהשרת
  (function () {
    var t = lsGet('sh-me');
    if (t) {
      var g = lsGet('m30-kg');
      if (g) showKit(g, t, 'כבר ברשימת הפתיחה 💛 הנה המתנה השנייה שלך.', false);
      else fetch(API + '/me', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: t }) })
        .then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) { lsSet('m30-kg', j.gender); showKit(j.gender, t, 'כבר ברשימת הפתיחה 💛 הנה המתנה השנייה שלך.', false); } }).catch(function () {});
      if (location.hash === '#kit') { showGift(false); $('m30-kit').scrollIntoView(); }
    } else if (location.hash === '#kit') { showGift(false); $('m30-kesher-box').scrollIntoView(); }
  })();
  // כותרת לפי המודעה: מודעות dati_* מדברות על פגישה בשידוך
  if (/^dati/.test(q.get('utm_content') || '')) {
    $('m30-h1').textContent = '30 שאלות לפגישה בשידוך – שלא ייגמר על מה לדבר';
    $('m30-sub').textContent = 'מהיום־יום ועד שבת, משפחה והבית שתקימו. ממלאים שורה אחת, והרשימה נפתחת מיד על המסך.';
  }
  $('m30-img').addEventListener('click', function () {
    ga('save_image', { page: 'matanot_30' });
    var W = 1080, pad = 70, lh = 58, c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = W; c.height = pad * 2 + 260 + Q.length * lh * 1.0 + 60;
    x.fillStyle = '#0f1d1c'; x.fillRect(0, 0, c.width, c.height);
    x.direction = 'rtl'; x.textAlign = 'right';
    x.fillStyle = '#e8b94a'; x.font = '800 54px system-ui, Arial, sans-serif';
    x.fillText('30 שאלות לפגישה ראשונה', W - pad, pad + 60);
    x.fillStyle = '#b9c9c5'; x.font = '600 30px system-ui, Arial, sans-serif';
    x.fillText('מתנה מ"מיזם הכלים של גילעד רחמים" · hakelim.com', W - pad, pad + 115);
    x.fillStyle = '#f6f2e7'; x.font = '600 36px system-ui, Arial, sans-serif';
    Q.forEach(function (t, i) { x.fillText((i + 1) + '. ' + t, W - pad, pad + 200 + i * lh); });
    var a = document.createElement('a');
    a.download = '30-sheelot-lifgisha-rishona.png';
    c.toBlob(function (bl) { a.href = URL.createObjectURL(bl); document.body.appendChild(a); a.click(); a.remove(); }, 'image/png');
  });
})();
