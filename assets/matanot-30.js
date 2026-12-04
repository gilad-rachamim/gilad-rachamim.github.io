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
  var ks = $('m30-kesher');
  if (ks) ks.addEventListener('click', function () { ga('kesher_click', { page: 'matanot_30', campaign: q.get('utm_campaign') || '' }); });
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
