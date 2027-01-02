/**
 * צינור הלידים של האתר – Google Apps Script (מחובר לגיליון "לידים – מוהל").
 *
 * מה הוא עושה:
 *  doPost   – מקבל טופס מהאתר (assets/lead.js), כותב שורה בגיליון "לידים",
 *             שולח להורה מייל עם המדריך, ולגילעד מייל + push ב-ntfy.
 *  doGet    – קישור "הסרה מהדיוור" (?u=<טוקן>) ובדיקת חיים (?ping=1).
 *  dailyNurture – טריגר יומי (08:00, והשלמה ב-20:00): שולח את מיילי ההמשך לפי הגיליון
 *             "סדרת מיילים" – רק למי שסימן הסכמה, לא בשבת וחג, עד שהסטטוס
 *             נסגר (נקבע / לא רלוונטי / דיברנו) או עד שההורה הסיר את עצמו.
 *  warmSend_ / warmReplies_ – חימום Sender: מייל שמבקש שם ומתנה שנייה למי שעונה (מתג WARMUP_ON).
 *  גשר Gmail (מתג נפרד BRIDGE_ON): E1 מבקש תשובה לכתובת hakelim.com, וההערה "גשר <תאריך>" נקראת ב-warmReplies_.
 *  dailyWhatsappList – טריגר יומי (09:00): מייל לגילעד עם קישורי wa.me מוכנים
 *             לפניות ווטסאפ שהגיע זמנן (הוא לוחץ ושולח – בלי שליחה אוטומטית).
 *
 * פריסה: Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
 * את ה-URL של ה-Web app שמים ב-assets/lead.js (LEAD_ENDPOINT).
 * מכסת MailApp בחשבון Gmail רגיל: 100 מיילים ביום.
 */

var CFG = {
  SHEET_LEADS: 'לידים',
  SHEET_SEQ: 'סדרת מיילים',
  SHEET_LOG: 'יומן',
  OWNER_EMAIL: 'gilad4049@gmail.com',
  OWNER_NAME: 'גילעד רחמים אביעד – מוהל מוסמך',
  OWNER_PHONE: '058-404-9049',
  WA_INTL: '972584049049',
  PDF_URL: 'https://hakelim.com/mohel/madrich/hamadrich-lekrat-huledet-haben.pdf',
  SITE: 'https://hakelim.com',
  NTFY_TOPIC: PropertiesService.getScriptProperties().getProperty('NTFY_TOPIC') || '',
  TZ: 'Asia/Jerusalem'
};

// עמודות גיליון "לידים" (הסדר קובע!)
var COLS = ['תאריך', 'שם', 'טלפון', 'מייל', 'מועד לידה', 'עיר', 'מקור', 'הסכמה לדיוור',
            'סטטוס', 'שלב בסדרה', 'מייל הבא', 'ווטסאפ אחרון', 'טוקן', 'הערות', 'עמוד', 'utm', 'נשלח לאחרונה', 'שלב',
            'המשך', 'המשך קונים'];   // 28.12: השבועי שאחרי הסדרה, ומיילי ההמשך לקונים
var C = {}; COLS.forEach(function (n, i) { C[n] = i; });

// ---------- לוח התפוצה (/my-leads/, 29.12): מספרים בלבד, בלי כתובות. המפתח לא כאן, רק הגיבוב שלו ----------
var STATS_HASH = '1fc1de5ebe0c916b5a3898d984ae835f3be2d7439976dccf8a948172bbe3ee8f';
function statsAllowed_(key) {
  var d = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(key || ''), Utilities.Charset.UTF_8);
  return d.map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join('') === STATS_HASH;
}
function listKey_(src) {
  if (src === KESHER_SRC) return 'kesher';
  if (isGift_(src)) return giftSlug_(src);
  return /^כלים:/.test(String(src)) ? 'family' : 'madrich';
}
// אותו סינון כמו בשליחה: הוסר / חסום (לכתובת כולה) בחוץ, ורק שורות עם הסכמה
function listsStats_(data) {
  var blocked = removedEmails_(data), all = {}, gone = {}, by = {}, bought = {};
  data.slice(1).forEach(function (r) {
    var em = emailOf_(r);
    if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[a-z]{2,}$/.test(em) || em === CFG.OWNER_EMAIL) return;
    all[em] = 1;
    if (blocked[em]) { gone[em] = 1; return; }
    if (r[C['סטטוס']] === 'קנה') bought[em] = 1;
    var yes = String(r[C['הסכמה לדיוור']]);
    if (r[C['סטטוס']] === 'לא רלוונטי' || !(/^כן/.test(yes) || yes === 'מיילים על המאגר והכרטיס')) return;
    (by[em] = by[em] || {})[listKey_(String(r[C['מקור']]))] = 1;
  });
  var lists = {}, mults = {};
  Object.keys(by).forEach(function (em) {
    var keys = Object.keys(by[em]);
    mults[keys.length] = (mults[keys.length] || 0) + 1;
    keys.forEach(function (k) {
      var l = lists[k] = lists[k] || { k: k, n: 0, only: 0, shared: {} };
      l.n++;
      if (keys.length === 1) l.only++;
      keys.forEach(function (o) { if (o !== k) l.shared[o] = (l.shared[o] || 0) + 1; });
    });
  });
  var size = function (o) { return Object.keys(o).length; };
  return {
    at: Utilities.formatDate(new Date(), CFG.TZ, 'd.M.yyyy HH:mm'),
    total: size(by), removed: size(gone), noConsent: size(all) - size(gone) - size(by),
    buyers: size(bought), mults: mults,
    lists: Object.keys(lists).map(function (k) { return lists[k]; }).sort(function (a, b) { return b.n - a.n; })
  };
}
function statsJson_(key) {
  var out = { error: 'key' };
  if (statsAllowed_(key)) out = listsStats_(sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS).getDataRange().getValues());
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- קליטת טופס ----------
function doPost(e) {
  var p = (e && e.parameter) || {};
  try {
    // הסרה בלחיצה אחת (RFC 8058): תוכנת המייל שולחת POST לקישור ההסרה
    if (p.u && p['List-Unsubscribe'] === 'One-Click') { unsubscribe_(p.u); return txt('ok'); }
    if (p._stats) return statsJson_(p._stats);            // לוח התפוצה
    if (p._honey) return txt('ok');                       // בוט
    if (p._buy) return txt(buyMark_(p._buy));             // קנייה ב-Payhip: מאמתים מול שרת הקבלות ומסמנים "קנה"
    if (isBlocked_(p)) return txt('ok');                // כתובת או טלפון בלשונית "חסומים": בלי שורה, בלי מייל, בלי התראה
    if (p._bk) return txt(bakashaMail(p));                // בקשות כלים: מייל אישור / "הכלי מוכן"
    if (p._sh) return txt(shaalaMail(p));                // שאלה/תגובה ממאמר: "יש פנייה חדשה" לגילעד בלבד
    if (clean(p['מקור']) === KESHER_MAIL_SRC) return txt(kesherMail_(p));   // "קשר לחיים": מתנה על 3 ומייל חד-פעמי, לפי nonce מהשרת
    if (clean(p['מקור']) === KESHER_SRC) return txt(kesherJoin_(p));   // הצטרפות ל"קשר לחיים" מדף המתנה: המתנה השנייה במייל
    var name = clean(p['שם']), phone = normPhone(p['טלפון']), email = clean(p['email']).toLowerCase();
    // הצעה לשיפור כלי ("כלים: שיפור ·"): מותר גם בלי שם ובלי פרטי קשר
    var shipur = /^כלים: שיפור/.test(clean(p['מקור']));
    if (shipur && !name) name = 'אנונימי';
    if (!name && isGift_(clean(p['מקור']))) name = 'ללא שם';   // דפי מתנה: רק המייל חובה
    if (!name || !(phone || email || shipur)) return txt('missing');
    if (shipur && !(phone || email)) { if (tooMany('anon-shipur', 20)) return txt('ok'); }  // עד 20 הצעות אנונימיות ב-6 שעות
    else if (tooMany(email || phone)) return txt('ok');   // אותו אדם שולח שוב ושוב – לא כותבים ולא שולחים
    var ss = SpreadsheetApp.getActive();
    var sh = sheet(ss, CFG.SHEET_LEADS, COLS);
    var consent = p['מאשר/ת קבלת עדכונים'] ? 'כן' : 'לא';
    // משפחת הכלים (נפש ויום-יום ועוד): הסכמה לדיוור של המיזם, לא לסדרת ההריון – לכן ערך אחר מ'כן' (dailyNurture שולח רק ל'כן')
    if (/^כלים:/.test(clean(p['מקור'])) && p['הסכמה למשפחת הכלים']) consent = 'כן – משפחת הכלים';
    var dup = findLead(sh, phone, email);
    var token = Utilities.getUuid().replace(/-/g, '').slice(0, 20);
    var utm = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'ref'].map(function (k) { return p[k] ? k + '=' + p[k] : ''; }).filter(String).join('&');
    var row = [];
    row[C['תאריך']] = new Date();
    row[C['שם']] = name; row[C['טלפון']] = phone; row[C['מייל']] = email;
    row[C['מועד לידה']] = clean(p['מועד הלידה']); row[C['עיר']] = clean(p['עיר']);
    row[C['מקור']] = shipur ? String(p['מקור']).trim().slice(0, 600) : (clean(p['מקור']) || 'האתר'); row[C['הסכמה לדיוור']] = consent;
    var kelim = /^כלים:/.test(clean(p['מקור']));               // טופסי "הכלים של גילעד רחמים": בלי מדריך, בלי סדרה ובלי ווטסאפ של ברית
    var gift = isGift_(clean(p['מקור']));                       // דפי מתנה /matana/: מתנה מיד + סדרה משלהם
    row[C['סטטוס']] = kelim ? 'כלים' : gift ? 'מתנה' : dup ? 'חוזר' : 'חדש';
    row[C['ווטסאפ אחרון']] = ''; row[C['שלב בסדרה']] = ''; row[C['נשלח לאחרונה']] = '';
    row[C['טוקן']] = token; row[C['הערות']] = dup ? 'כבר נרשם/ה בעבר (שורה ' + dup + ')' : '';
    row[C['עמוד']] = clean(p['_page']); row[C['utm']] = utm;
    if (gift) { row[C['שלב']] = 'ליד'; ensureStageCol_(sh); }   // עמודת השלב: ליד / קנה קטן / קנה גדול
    sh.appendRow(row.map(sheetSafe));
    sh.getRange(sh.getLastRow(), C['טלפון'] + 1).setNumberFormat('@').setValue(phone); // לשמור את ה-0 המוביל

    if (isParasha_(clean(p['מקור'])) || isSipur_(clean(p['מקור']))) {}                       // ערכת הפרשה: בלי סדרת ימים, יוצאת בימי חמישי (parashaWeekly_)
    else if (consent === 'כן' && gift) { sh.getRange(sh.getLastRow(), C['מייל הבא'] + 1).setValue(addDays(new Date(), 2)); }
    else if (consent === 'כן') { var nx = dueStep(row, new Date()).next; sh.getRange(sh.getLastRow(), C['מייל הבא'] + 1).setValue(nx ? nx[1] : ''); }
    // מייל לנרשם: יוצא מיד. כשמכסת MailApp כמעט נגמרה – דרך Gmail API (30.11.2026).
    // "ממתין למייל" (והריצה היומית משלימה) רק מעל התקרה היומית או כששתי הדרכים נכשלו
    var src = clean(p['מקור']);
    if (email && needsMail_(src)) {
      // הרשמה חוזרת לאותו דף: המייל לא יוצא שוב
      var asked = clean(p['ערכה']);
      var late = mailedRecently_(sh.getDataRange().getValues(), email, String(row[C['מקור']]), token) ? DUP_MAIL
        : underDailyCap() ? sendNow_(name, email, token, consent, src, asked) : PENDING;
      if (late === PENDING && isParasha_(src) && /^\d{4}-\d\d-\d\d$/.test(asked)) late += ' · ערכה בדף: ' + asked;
      if (late) sh.getRange(sh.getLastRow(), C['הערות'] + 1).setValue(addNote_(row[C['הערות']], late));
      else if (isParasha_(src)) parashaMark_(sh, sh.getLastRow(), asked);
    }
    // כל נרשם → מיד לאנשי הקשר של גילעד, שם מלא + תיאור (30.11.2026), ולפני ההתראה – כדי שהשם כבר שמור כשהוא לוחץ על הקישור
    // לווטסאפ (19.12.2026). לא מפיל את הטופס; מה שנכשל מושלם בריצה היומית
    var saved = '';
    try { saved = saveLeadContact_({ name: name, phone: phone, email: email, due: row[C['מועד לידה']], city: row[C['עיר']], date: row[C['תאריך']], source: row[C['מקור']] }, contactKeys_()); }
    catch (eC) { log('שמירת איש קשר נכשלה: ' + eC + ' | ' + name); }
    try { notifyOwner(row, dup, saved); } catch (eO) { log('התראה לגילעד רחמים נכשלה: ' + eO); }
    return txt('ok');
  } catch (err) {
    log('doPost error: ' + err + ' | ' + JSON.stringify(p));
    try { if (!tooMany('err-mail', 3)) ownerMail_({ subject: 'שגיאה בצינור הלידים', body: String(err) + '\n\n' + JSON.stringify(p) }); } catch (e2) {}
    return txt('error');
  }
}

// ---------- בקשות כלים (/kelim/bakasha/) ----------
// ה-Worker kelim-bakasha מבקש מייל (no, kind, to). לפני השליחה חוזרים אליו ל-/mailcheck: הוא מאשר רק אם זו הכתובת
// שנשמרה לבקשה הזאת והמייל עוד לא נשלח. כך אי אפשר לשלוח דרכנו מייל לכתובת אחרת, ואין צורך בסוד משותף.
// הנוסחים אושרו ע"י גילעד 11.11.2026 (חבילת אישור א, כרטיסים 6-7).
var BK_API = 'https://kelim-bakasha.gilad4049.workers.dev';
function bakashaMail(p) {
  var to = clean(p.to).toLowerCase(), no = String(parseInt(p.no, 10) || ''), kind = p.kind === 'done' ? 'done' : 'new';
  if (!to || !no) return 'missing';
  if (!underDailyCap()) return 'cap';
  var h = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, to, Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
  var r = UrlFetchApp.fetch(BK_API + '/mailcheck?no=' + no + '&kind=' + kind + '&h=' + h, { muteHttpExceptions: true });
  var j; try { j = JSON.parse(r.getContentText()); } catch (e) { return 'no'; }
  if (!j || !j.ok) return 'no';
  var what = '<i>"' + esc(j.what) + '"</i>', board = 'hakelim.com/kelim/bakasha', subject, inner;
  if (kind === 'new') {
    subject = 'הבקשה שלכם נרשמה (מספר ' + no + ')';
    inner = 'שלום,<br><br>קיבלתי את הבקשה שלכם לכלי:<br>' + what + '<br><br><b>מספר הבקשה: ' + no + '</b><br><br>' +
      'אפשר לראות בכל רגע מה קורה איתה, בלוח הבקשות:<br><a href="https://' + board + '/#luach" style="color:#1a5fb4;font-weight:bold">' + board + '</a><br><br>' +
      'כשהכלי יהיה מוכן תקבלו ממני עוד מייל אחד, וזה הכול. לא אשלח דיוור.<br><br>תודה שכתבתם. כל בקשה כזאת עוזרת לי לדעת מה באמת חסר.';
  } else {
    var url = /^https:\/\/hakelim\.com\//.test(String(j.url)) ? String(j.url) : 'https://' + board + '/';
    subject = 'הכלי שביקשתם מוכן 🎉';
    inner = 'שלום,<br><br>ביקשתם כלי (בקשה ' + no + '):<br>' + what + '<br><br>הוא מוכן, בחינם:<br><a href="' + esc(url) + '" style="color:#1a5fb4;font-weight:bold">' + esc(url.replace(/^https:\/\//, '').replace(/\/$/, '')) + '</a><br><br>' +
      'משהו חסר בו? בתחתית הכלי יש "יש לך רעיון איך לשפר?", ואני קורא כל הצעה.<br>ואם הוא עזר לכם, שלחו אותו למי שעוד צריך.<br><br>' +
      'רוצים לפרגן? מילה חמה משמחת אותי מאוד: פשוט ענו למייל הזה. ומי שרוצה להשתתף במיזם, כל אחד לפי מה שמתאים לו:<br>' +
      '<a href="https://hakelim.com/kelim/#litmoch" style="color:#1a5fb4;font-weight:bold">hakelim.com/kelim/#litmoch</a>';
  }
  var html = '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:16px;line-height:1.65;color:#222;max-width:560px">' + inner +
    '<div style="margin-top:16px;padding-top:10px;border-top:1px solid #eee;font-size:13px;color:#666">' + LOGO_MAIL + '<span style="display:inline-block;vertical-align:middle">גילעד רחמים<br>מיזם הכלים · <a href="https://hakelim.com/kelim/" style="color:#666">hakelim.com/kelim</a></span></div></div>';
  var msg = { to: to, subject: subject, htmlBody: html, body: toText(html), name: 'גילעד רחמים – מיזם הכלים', replyTo: SENDER_FROM };
  var code = dress_(msg);
  MailApp.sendEmail(msg);
  countSent_(code);
  log('בקשת כלי ' + no + ' (' + kind + '): נשלח מייל');
  return 'sent';
}

// ---------- שאלה או תגובה מהמאמרים האישיים ----------
// ה-Worker kelim-shaalot מבקש התראה (no + nonce חד-פעמי). מאמתים מולו ב-/mailcheck ושולחים רק לגילעד, בלי תוכן הפנייה.
var SH_API = 'https://kelim-shaalot.gilad4049.workers.dev';
function shaalaMail(p) {
  var no = String(parseInt(p.no, 10) || ''), n = clean(p.n);
  if (!no || !n) return 'missing';
  var r = UrlFetchApp.fetch(SH_API + '/mailcheck?no=' + no + '&n=' + encodeURIComponent(n), { muteHttpExceptions: true });
  var j; try { j = JSON.parse(r.getContentText()); } catch (e) { return 'no'; }
  if (!j || !j.ok || String(j.board).indexOf(SH_API + '/luach#') !== 0) return 'no';
  var html = '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:16px;line-height:1.65;color:#222">יש פנייה חדשה (מספר ' + no + ') מתחת למאמרים.<br><br>' +
    '<a href="' + esc(j.board) + '" style="color:#1a5fb4;font-weight:bold">לפתוח את הלוח</a><br><br>התוכן לא נשלח במייל, הוא נמצא רק בלוח.</div>';
  ownerMail_({ subject: 'שאלה או תגובה חדשה מהאתר (' + no + ')', htmlBody: html, body: 'יש פנייה חדשה (מספר ' + no + '). הלוח: ' + j.board });
  return 'sent';
}

// ---------- הסרה / בדיקה ----------
function unsubscribe_(token) {
  var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS);
  var data = sh.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][C['טוקן']]) === token) {
      sh.getRange(i + 1, C['הסכמה לדיוור'] + 1).setValue('הוסר');
      try { var pu = PropertiesService.getScriptProperties(), ku = 'unsub:' + today_(); pu.setProperty(ku, String(Number(pu.getProperty(ku) || 0) + 1)); } catch (eU) {}
      // בדיקה מיד עם ההסרה, כדי שההתראה לא תחכה לריצה הבאה. מתחת ל-100 נשלחים האחוז עוד לא אומר כלום
      try { if (dailyOn_() && dailyCount_('daily-sent', 0) + dailyCount_('daily-sent', 1) >= 100) dailyGuard_(); } catch (eG) {}
      sh.getRange(i + 1, C['מייל הבא'] + 1).setValue('');
      return true;
    }
  }
  return false;
}
function parashaCount_() {
  var data = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS).getDataRange().getValues(), blocked = removedEmails_(data), seen = {};
  data.forEach(function (r) {
    var em = String(r[C['מייל']] || '').trim().toLowerCase();
    if (em && isParasha_(r[C['מקור']]) && r[C['הסכמה לדיוור']] === 'כן' && r[C['סטטוס']] !== 'לא רלוונטי' && !blocked[em]) seen[em] = 1;
  });
  return Object.keys(seen).length;
}
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.ping) return txt('alive ' + new Date() + ' · api-pace · reply-all · reply-gift · kelim-join · shipur-anon · bakasha · shaalot · gmail-api · backlog-order · contacts-all · now-api · pniya-v2 · owner-fallback · one-click · dedupe-email · ad-label · warmup · daily-series · origin-block · follow');
  if (p.run === 'nurture') return txt(runNurtureNow_(p.key));
  if (p.seats) return ContentService.createTextOutput(JSON.stringify({ left: kursLeft_() })).setMimeType(ContentService.MimeType.JSON);
  if (p.parashacount) return txt(String(parashaCount_()));   // מספר הנרשמים לערכת שבת, בלי שמות או מיילים
  if (p.mailstats) return txt(JSON.stringify(mailStats_()));   // מספרי שליחה לפי קוד מייל, בלי נמענים
  if (p.u) {
    if (unsubscribe_(p.u)) return page('הוסרתם מרשימת הדיוור', 'לא אשלח עוד מיילים. אם תרצו לשאול משהו – אני כאן בווטסאפ ובטלפון ' + CFG.OWNER_PHONE + '.');
    return page('הקישור לא נמצא', 'אפשר פשוט להשיב למייל ולכתוב "הסרה".');
  }
  return page('גילעד רחמים המוהל', 'המדריך להורים: ' + CFG.SITE + '/mohel/madrich/');
}

// ---------- נוסחים (אושרו ע"י גילעד 2.11.2026) ----------
// כל מייל: HTML קצר, בלי תמונות. {שם} מוחלף בשם הפרטי. קישורים עם utm_source=email.
function link(path, label, code) {
  var h = path.split('#'); // התגיות לפני ה-# (אחרת הן נבלעות בעוגן)
  var url = /^https?:/.test(path) ? path : CFG.SITE + h[0] + (h[0].indexOf('?') > -1 ? '&' : '?') + 'utm_source=email&utm_medium=nurture&utm_campaign=' + code + (h[1] ? '#' + h[1] : '');
  return '<a href="' + url + '" style="color:#1a5fb4;font-weight:bold">' + label + '</a>';
}
function gl(path, label) { return link(CFG.SITE + path + '?utm_source=madrich&utm_medium=email&utm_campaign=madrich-links', label); }
var SIG = 'גילעד רחמים אביעד · מוהל מוסמך · ירושלים, מגיע לכל הארץ<br><a href="https://wa.me/972584049049">058-404-9049 (ווטסאפ)</a> · gilad4049@gmail.com · hakelim.com/mohel';

function mailBody(code, variant) {
  var PDF = CFG.PDF_URL, CALC = '/mohel/moed/', LIST = '/mohel/checklist/', VIDEO = '/mohel/#shira';
  var B = {
    'E1': 'שלום {שם},<br><br>רק בודק שהמדריך נפתח אצלכם. אם לא – הנה שוב: ' + link(PDF, 'המדריך (PDF)') + '.<br><br>' +
      'וטיפ אחד שרוב ההורים לא יודעים: <b>שעת הלידה המדויקת קובעת את יום הברית.</b> תינוק שנולד אחרי השקיעה נחשב, לפי ההלכה, כאילו נולד למחרת – והברית מתאחרת ביום. אז כשהרגע יגיע, מישהו בחדר כותב את השעה. זה הכול.<br><br>' +
      '(ואם אתם סקרנים כבר עכשיו – ' + link(CALC, 'מחשבון מועד הברית', code) + ' מראה לכם באיזה יום תצא הברית לפי תאריך משוער.)<br><br>כל שאלה, גם "קטנה" – אני כאן.<br><br>גילעד רחמים',
    'E-6w': (variant ? 'לא יודע מתי הלידה אצלכם, אז אני מתחיל מהדבר שתמיד שווה לעשות מוקדם – קניות.' : 'אנחנו בערך שישה שבועות לפני. זה בדיוק הזמן לקניות – הדברים לא מתקלקלים, ואחרי הלידה תמיד עמוסים, ובתוך שמונה ימים מרימים אירוע.') + '<br><br>' +
      '<b>מה כדאי לקנות כבר עכשיו</b> (מתוך המדריך, עמ\' 4–5):<br>• סלקל – חובה כדי לצאת מבית החולים, עדיף כזה שמתחבר לשלדת העגלה.<br>• טיטולים ניו-בורן, מגבונים, חיתולי בד (גם ל"עטיפת מוהלים" שמרגיעה אחרי הברית).<br>• בית מרקחת: עזרקאין 5%, נובימול, שמן טבעי (שקדים/פרפין), אלכוהול 70% לטבור.<br>• בגד לברית בשני חלקים – חולצה ומכנס נפרדים.<br><br>' +
      '<b>מה אפשר לחכות איתו:</b> עגלה (אם אולי יקנו לכם), צעצועים, ביגוד מעבר לימים הראשונים – בברית תראו מה קיבלתם ותשלימו.<br><br>' +
      'באתר יש ' + link(LIST, 'רשימת הכנה שנשמרת בטלפון', code) + ' – מסמנים, והיא זוכרת.<br><br>' +
      (variant ? 'אם תענו לי באיזה חודש הלידה, אשלח את הטיפים בזמן הנכון.<br><br>' : '') + 'אני כאן לכל שאלה.<br>גילעד רחמים',
    'E-3w': 'בשלב הזה הרבה הורים מתחילים לשאול "איך בוחרים מוהל?". ארבע הנקודות שאני כותב במדריך, כשאלות שאפשר לשאול כל מוהל:<br><br>' +
      '1. <b>בריאות התינוק</b> – איפה למדת מילה, ואיזה הנחיות אתה נותן לטיפול אחרי הברית?<br>2. <b>זמינות</b> – אפשר לשאול אותך בווטסאפ לפני ואחרי? אתה מגיע הביתה למחרת להוריד את התחבושת?<br>3. <b>האווירה</b> – איך נראית ברית אצלך? שירים? פיוטים לפי המנהג שלנו?<br>4. <b>הנחת שלנו</b> – מה קורה אם יש צהבת? אם הלידה בקיסרי? מי מלווה אותנו עד ההחלמה?<br><br>' +
      'מוהל טוב ישמח לענות על ארבעתן. וכדאי לדבר עם מוהל כבר עכשיו, בהריון – ככה ביום הלידה רק שולחים הודעה "נולד!".<br><br>' +
      'רוצים לשמוע איך זה נשמע אצלי? ' + link(VIDEO, 'שתיים וחצי דקות של שירים ופיוטים מברית', code) + '.<br><br>אני כאן לכל שאלה.<br>גילעד רחמים',
    'E-1w': (variant ? 'אולי מוקדם, אולי בדיוק בזמן – ציר שמונה הימים, שיהיה שמור:' : 'מתקרבים. הנה הדבר היחיד שצריך לדעת כרגע – <b>שמונה הימים, יום אחרי יום:</b>') + '<br><br>' +
      'יום הלידה – מזל טוב, לנשום, לרשום את השעה. ימים 2–3 – בדיקת צהבת ושחרור; לשלוח למוהל צילום של מכתב השחרור. ימים 4–5 – כיבודים (סנדק, קוואטר, מי מברך), אולם ואוכל. ימים 5–7 – בדיקה אחרונה של המוהל, קניות אחרונות. ליל הברית – "ברית יצחק". היום השמיני – ברית, לפני השקיעה.<br><br>' +
      'במדריך יש <b>כרטיס פרטים למוהל</b> וכפתור ווטסאפ שפותח הודעה עם כל השדות מוכנים – שם, תאריך ושעת לידה, משקל, סוג לידה, צהבת. ממלאים ושולחים. ככה לא שוכחים כלום כשהכול סוער.<br><br>' +
      link(CALC, 'מחשבון מועד הברית', code) + ' – מכניסים תאריך ושעה, מקבלים את יום הברית.<br><br>שתהיה לידה קלה. אני כאן.<br>גילעד רחמים',
    'E-birth': 'אם הבן כבר נולד – <b>מזל טוב!</b> ואם עוד לא – הוא יגיע בזמן שלו, ואין מה למהר.<br><br>שלושה דברים לשבוע הראשון:<br>' +
      '<b>צהבת.</b> בבית החולים או בטיפת חלב עושים בדיקת בילירובין. שומרים את התוצאה, היום והשעה – לכך יש השפעה על מועד הברית. צהבת גבולית לא אומרת שהברית נדחית; המוהל עוקב איתכם.<br>' +
      '<b>שעת הלידה.</b> לפני השקיעה – יום הלידה הוא היום הראשון. אחרי – מתחילים לספור ממחר.<br>' +
      '<b>המועד.</b> ' + link(CALC, 'מחשבון מועד הברית', code) + ' נותן לכם את התאריך בלועזי ובעברי, ומסמן אם זה יוצא בשבת או בחג (ברית בזמנה נעשית גם בשבת; ברית שנדחתה – לא).<br>' +
      '<b>ההודעה למשפחה.</b> ' + link('/mohel/hazmana/', 'הזמנה מעוצבת לברית', code) + ' – תוך דקה, בחינם, עם קישור לאורחים לניווט, להוספה ליומן ולאישורי הגעה (מי מגיע וכמה, בלי להתרוצץ).<br>' +
      '<b>השירים.</b> ' + link('/mohel/shirim/', 'פלייליסטים לברית לפי המנהג', code) + ', לשמוע בבית ובאוטו, כדי שהמשפחה תכיר אותם עד הברית.<br><br>' +
      'נולד ויש שאלה? שלחו לי "נולד" ב' + link('https://wa.me/' + CFG.WA_INTL + '?text=' + encodeURIComponent('שלום גילעד רחמים, נולד! '), 'ווטסאפ') + ' ואחזור אליכם.<br><br>גילעד רחמים',
    'E-post': 'תודה שזכיתי להיות המוהל של הבן שלכם. היה מרגש.<br><br>' +
      '<b>לימים הקרובים</b> (במדריך): אמבטיה פעמיים ביום חמישה ימים; משחה סביב מקום הברית פעמיים ביום שלושה ימים; מעט כתמי דם והפרשה לבנה-צהבהבה – טבעי. דימום שלא נעצר, חום, או שתן שלא מגיע שעות ארוכות – מתקשרים אליי מיד, בכל שעה.<br><br>' +
      'ושתי בקשות, רק אם נוח לכם:<br>1. <b>משפט ב-Google</b> – זה מה שעוזר להורים אחרים למצוא מוהל שמלווה: ' + link(REVIEW_URL() || CFG.SITE + '/mohel/', 'לכתיבת ביקורת') + ' (חצי דקה).<br>' +
      '2. <b>מכירים מישהי בהריון?</b> המדריך חינם: hakelim.com/mohel/madrich<br><br>' +
      'ולדרך הארוכה: מה זה "חנוך לנער על פי דרכו", ואיך מדברים עם ילד כך שירצה להקשיב – שיעור קצר, בחינם, באהבה מהמיזם: ' + link('/kelim/horut/chanoch-lanaar/', 'חנוך לנער על פי דרכו', code) + '<br><br>' +
      'תגדלו אותו לתורה, לחופה ולמעשים טובים.<br>גילעד רחמים'
  };
  var b = B[code];
  return /^שלום/.test(b) ? b : 'שלום {שם},<br><br>' + b;
}
var SUBJECTS = {
  'E1': 'הצלחתם לפתוח את המדריך?',
  'E-6w': 'מה לקנות עכשיו, ומה יכול לחכות',
  'E-3w': 'ארבע שאלות ששווה לשאול כל מוהל',
  'E-1w': 'מהלידה ועד הברית: מה עושים בכל יום',
  'E-birth': 'מזל טוב? (ואם עוד לא – הכול בסדר)',
  'E-post': 'ימי ההחלמה שאחרי הברית, ותודה'
};
function REVIEW_URL() { return PropertiesService.getScriptProperties().getProperty('REVIEW_URL') || ''; }

// הצעת ערכת הפרשה בכל מייל מתנה (26.12.2026, גילעד). לא מוצגת בערכה עצמה.
function parashaInvite_(code) {
  return '<div style="margin-top:18px;padding:14px;background:#001a5c;border:3px solid #ffc21a;border-radius:12px;color:#fff;text-align:center">' +
    '<div style="font-size:19px;font-weight:bold">🕯️ קבלו ערכה לשולחן השבת, בכל יום חמישי</div>' +
    '<div style="margin:6px 0 10px">10 דברי תורה של דקה, חידון לילדים ושאלה שפותחת שיחה. בחינם.</div>' +
    '<a href="' + CFG.SITE + '/matana/parasha/?utm_source=email&utm_medium=nurture&utm_campaign=erka-invite&utm_content=' + code + '" style="display:inline-block;background:#ffc21a;color:#14202b;text-decoration:none;font-weight:bold;border-radius:10px;padding:12px 22px">שלחו לי את הערכה</a></div>';
}
function wrapHtml(inner, unsubUrl) {
  return '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:16px;line-height:1.65;color:#222;max-width:560px">' + shorten(inner) + parashaInvite_('tips') +
    '<div style="margin-top:18px;padding:12px 14px;background:#f3faf6;border:1px solid #cfe9da;border-radius:10px"><div style="font-size:14px;margin-bottom:8px">כדי שהמיילים ממני יגיעו לתיבה הראשית ולא לספאם: ⭐ סמנו את המייל הזה בכוכב, או שמרו אותי באנשי קשר בלחיצה אחת.</div><a href="https://hakelim.com/mohel/kartis/gilad-rachamim-mohel.vcf" style="display:inline-block;background:#128c4b;color:#fff;text-decoration:none;font-weight:bold;border-radius:10px;padding:10px 18px">📇 לשמור את המספר והמייל שלי</a></div>' +
    '<div style="margin-top:16px;padding-top:10px;border-top:1px solid #eee;font-size:13px;color:#666">' + SIG + '</div>' +
    (unsubUrl ? '<div style="margin-top:10px;font-size:12px;color:#999">קיבלתם את המייל כי ביקשתם את המדריך באתר וסימנתם שתרצו טיפים. לא רוצים יותר? <a href="' + unsubUrl + '" style="color:#999">להסרה בלחיצה אחת</a>, או השיבו למייל במילה "הסר" – ואני עדיין כאן לכל שאלה.</div>' : '') +
    '</div>';
}
// קישורים קצרים: כל קישור מוכר (באתר או ב-Payhip) -> hakelim.com/go/e/<שם>/?c=<קוד>. הטבלה נכתבת ע"י tools/go_short.py
var GOE = {"/mohel/":"mohel","/mohel/#shira":"shira","/mohel/madrich/":"madrich","/mohel/madrich/hamadrich-lekrat-huledet-haben.pdf":"pdf","/mohel/kartis/gilad-rachamim-mohel.vcf":"kartis","/mohel/moed/":"moed","/mohel/checklist/":"checklist","/mohel/hazmana/":"hazmana","/mohel/hazmana/?k=zeved":"zeved","/mohel/hazmana/?k=pidyon":"hazmana-pidyon","/mohel/shirim/":"shirim","/mohel/hachana/yom/":"yom","/mohel/hachana/achrei/":"achrei","/mohel/hachana/pidyon/":"pidyon","/kelim/":"kelim","/kelim/eruim/ishurim/":"ishurim","/kelim/shemot/banim/":"shemot","/kelim/yutub-bli-pirsomot/":"yutub","/kelim/chalufot-chinam/":"chalufot","/kelim/tamlul/":"tamlul","/claude-kvutza/":"kvutza","/kelim/claude/kurs/":"kurs-claude","/kelim/claude/shutafim/":"shutafim","/matana/kelim/asara/":"asara","/kelim/mismachim-leroe-cheshbon/":"mismachim","/assets/mismachim-leroe-cheshbon.pdf":"mismachim-pdf","/kelim/mah-magia-leoved-sheputar/":"sheputar","/assets/mah-magia-leoved-sheputar.pdf":"sheputar-pdf","/assets/mohel-mapat-derech.pdf":"mapa","/kesef/hechzer/":"hechzer","/kelim/cheshbon/mikdamot/":"mikdamot","/kesef/bruto-neto/":"neto","/kesef/zchuyot-pitorin/":"zchuyot","/kesef/pitzuyim-pitorin/":"pitzuyim","/kesef/pitzuyim-shaati/":"shaati","/kesef/hodaa-mukdemet/":"hodaa","/kesef/pidyon-chufsha/":"chufsha","/kesef/dmey-havraa/":"havraa","/kesef/shaot-nosafot/":"shaot","/kesef/tlush/":"tlush","/esek/tafrit/":"tafrit","/esek/qr/":"qr","/esek/tmchur-mana/":"tmchur","/esek/mivtza/":"mivtza","/esek/hazmana-vatsap/":"vatsap","/kelim/tochen/":"tochen","/kelim/tochen/tirgum/":"tirgum","/kelim/tochen/hakraa/":"hakraa","/kelim/tochen/chaye/":"chaye","/kelim/tochen/mail/":"nisuach","/kelim/machshev/chatima/":"chatima","/kelim/machshev/fax/":"fax","/kelim/machshev/sader/":"sader","/kelim/briut/tizkorot/":"tizkorot","/kodesh/mohalim/":"mohalim","/kodesh/kartis-mohel/":"kartis-mohel","/matana/roe/shidrug/":"shidrug-roe","/matana/orchei-din/shidrug/":"shidrug-din","/matana/esek/shidrug/":"shidrug-esek","/matana/kelim/shidrug/":"shidrug-kelim","/matana/claude/shidrug/":"shidrug-claude","/matana/mohel-kurs/shidrug/":"shidrug-mohel","https://payhip.com/b/M5xC6":"p-m5xc6","https://payhip.com/b/8utXB":"p-8utxb","https://payhip.com/b/bPiCF":"p-bpicf","https://payhip.com/b/kNyeO":"p-knyeo","https://payhip.com/b/jaDfg":"p-jadfg","https://payhip.com/b/2sQ9Y":"p-2sq9y","https://payhip.com/b/uYQyE":"p-uyqye","https://payhip.com/b/08VGv":"p-08vgv","https://payhip.com/b/DI9mU":"p-di9mu"};
function shortUrl(url) {
  var u = url.replace(/&amp;/g, '&'), hash = '', i = u.indexOf('#');
  if (i > -1) { hash = u.slice(i); u = u.slice(0, i); }
  var q = u.split('?'), keep = [], utm = {};
  (q[1] ? q[1].split('&') : []).forEach(function (p) { var m = p.match(/^utm_(\w+)=(.*)$/); if (m) utm[m[1]] = m[2]; else keep.push(p); });
  var key = q[0].replace(CFG.SITE, '') + (keep.length ? '?' + keep.join('&') : '') + hash;
  if (!GOE.hasOwnProperty(key)) return url; // יעד שלא בטבלה נשאר כמו שהוא
  var c = utm.source === 'madrich' ? 'm' : utm.source === 'youtube-guide' ? 'y' : utm.campaign ? utm.campaign + (utm.content ? '.' + utm.content : '') : '';
  return CFG.SITE + '/go/e/' + GOE[key] + '/' + (c ? '?c=' + c : '');
}
function shorten(html) { return html.replace(/href="(https:\/\/(?:hakelim|payhip)\.com[^"]*)"/g, function (m, u) { return 'href="' + shortUrl(u) + '"'; }); }
function toText(html) {
  // בטקסט הפשוט הקישור גלוי: ווטסאפ בלי ההודעה המוכנה הארוכה (בכפתור היא נשארת)
  html = html.replace(/(href="https:\/\/wa\.me\/\d+)\?text=[^"]*"/g, '$1"');
  return html.replace(/<br\s*\/?>/g, '\n').replace(/<a [^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g, '$2: $1').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
}

// ---------- E0: מייל המדריך להורה (לכולם – מענה לבקשה) ----------
function sendGuideEmail(name, email, token, consent) {
  var inner = gHello(name) + ', מזל טוב מראש!<br><br>אני גילעד רחמים. הנה המדריך המושלם להכנה לקראת הולדת הבן – 17 עמודים שעושים סדר:<br>' + link(CFG.PDF_URL, 'להורדת המדריך (PDF)') + '<br><br>' +
    'מה יש בפנים: רשימת קניות לפי סדר זמנים, מתי תהיה הברית ומה חשוב בבדיקת הצהבת, תכנון האירוע והכיבודים, מה להביא לברית, איך מכינים את התינוק, הטיפול אחרי, פדיון הבן – ואיך בוחרים מוהל.<br><br>' +
    'כדאי לשמור את הקובץ בטלפון. יש בו גם כפתור "שליחת פרטי הלידה למוהל" – כשהבן ייוולד, זה חוסך לכם לזכור מה לכתוב.<br><br>' +
    'ויש עוד שלושה כלים חינם באתר: ' + link('/mohel/moed/', 'מחשבון מועד הברית', 'E0') + ' (מתי בדיוק הברית, בלועזי ובעברי), ' + link('/mohel/checklist/', 'רשימת ההכנה', 'E0') + ' שנשמרת בטלפון, ו' + link('/mohel/hazmana/', 'הזמנה מעוצבת לברית', 'E0') + ' – ממלאים מתי ואיפה, ושולחים לכל המשפחה בווטסאפ, עם כפתור ניווט ואישורי הגעה.<br><br>' +
    '<b>עוד מתנות בחינם, כשמתקרב הרגע:</b> הכל חלק ממיזם חסד – בלי הרשמה, בלי פרסומות ובלי כוונת רווח.<br>' +
    '• ' + gl('/kelim/eruim/ishurim/', 'מעקב אישורי הגעה') + ' – תדעו מי מגיע, בלי לרדוף אחרי אנשים<br>' +
    '• ' + gl('/kelim/shemot/banim/', 'שמות לבנים') + ' – משמעות, מקור והתאמה<br>' +
    '• ' + gl('/mohel/hazmana/', 'הזמנה מעוצבת לברית') + ' ו' + gl('/mohel/moed/', 'מחשבון מועד הברית') + '<br><br>' +
    'ושמרו אותי באנשי הקשר – כשהבן ייוולד, רק שולחים "נולד!" ' + gl('/mohel/kartis/gilad-rachamim-mohel.vcf', 'שמירת איש קשר') + ' · ' + link('https://www.facebook.com/profile.php?id=61596103988267', 'פייסבוק') + '<br><br>' +
    'שאלה? כל שאלה – כתבו לי ב' + link('https://wa.me/' + CFG.WA_INTL + '?text=' + encodeURIComponent('שלום גילעד רחמים, קיבלתי את המדריך. יש לי שאלה: '), 'ווטסאפ') + ' או פשוט ענו למייל הזה. אני כאן.<br><br>' +
    (consent === 'כן' ? 'סימנתם שתרצו טיפים – אשלח לכם כמה מיילים קצרים לאורך ההריון, כל אחד בזמן שהוא רלוונטי. אפשר להפסיק בכל רגע.<br><br>' : '') +
    'בברכת מזל טוב,<br>גילעד רחמים';
  var unsub = consent === 'כן' ? unsubLink(token) : '';
  var html = wrapHtml(inner, unsub);
  deliver_({ to: email, subject: 'המדריך להולדת הבן מחכה לכם כאן', htmlBody: html, body: toText(html), name: CFG.OWNER_NAME, replyTo: SENDER_FROM });
}
// מי שנרשם במחולל ההזמנות לברית: הבן כבר נולד, אז במקום מייל ההריון – מה שעוזר עד הברית ואחריה
function sendHazmanaEmail(name, email) {
  var inner = gHello(name) + ', מזל טוב!<br><br>שמח שההזמנה לברית מוכנה. היא שמורה בטלפון שלכם, ואם תרצו לשנות משהו: ' + link('/mohel/hazmana/', 'חזרה להודעה', 'H0') + '.<br><br>' +
    '<b>אישורי הגעה, במתנה.</b> שלחו לאורחים את הקישור הקצר שיצאה ממנו ההודעה, והם מסמנים "מגיעים? כמה?". בלוח המעקב (הכפתור "ללוח המעקב שלי" במחולל) תראו מי אישר, כמה מגיעים ומי עוד לא ענה, ותשלחו תזכורת בלחיצה.<br><br>' +
    'כמה דברים שיעזרו לכם בימים עד הברית:<br>' +
    '• <b>רשימת ההכנה</b> – מה לקנות ומה להביא לברית, נשמרת בטלפון: ' + link('/mohel/checklist/', 'רשימת ההכנה', 'H0') + '<br>' +
    '• <b>יום הברית</b> – מה קורה ביום עצמו ואיך מכינים את התינוק: ' + link('/mohel/hachana/yom/', 'יום הברית', 'H0') + '<br>' +
    '• <b>שירים לברית</b> – חמישה פלייליסטים לפי המנהג: ' + link('/mohel/shirim/', 'לבחירת הפלייליסט', 'H0') + '<br>' +
    '• <b>אחרי הברית</b> – הטיפול בימים הראשונים, צעד אחר צעד: ' + link('/mohel/hachana/achrei/', 'הטיפול אחרי הברית', 'H0') + '<br>' +
    '• <b>המדריך המלא להורים</b> – 17 עמודים, כולל כיבודים ופדיון הבן: ' + link(CFG.PDF_URL, 'להורדה (PDF)') + '<br><br>' +
    'ואם עוד לא סגרתם מוהל, או שיש לכם שאלה – אני כאן ב' + link('https://wa.me/' + CFG.WA_INTL + '?text=' + encodeURIComponent('שלום גילעד רחמים, הכנתי באתר הזמנה לברית. '), 'ווטסאפ') + ', או פשוט ענו למייל הזה.<br><br>' +
    'שתזכו לגדל אותו לתורה, לחופה ולמעשים טובים,<br>גילעד רחמים';
  var html = wrapHtml(inner, '');
  deliver_({ to: email, subject: 'מזל טוב! ההזמנה לברית מוכנה', htmlBody: html, body: toText(html), name: CFG.OWNER_NAME, replyTo: SENDER_FROM });
}
// מי שנרשם במחולל לזבד הבת: נולדה בת, אין ברית ואין מדריך – ברכה קצרה, חזרה להודעה, ואיפה מוצאים אותי
function sendZevedEmail(name, email) {
  var inner = gHello(name) + ', מזל טוב על הבת!<br><br>שמח שההודעה לזבד הבת מוכנה. היא שמורה בטלפון שלכם, ואם תרצו לשנות משהו: ' + link('/mohel/hazmana/?k=zeved', 'חזרה להודעה', 'Z0') + '.<br><br>' +
    '<b>אישורי הגעה, במתנה.</b> שלחו לאורחים את הקישור הקצר שיצא עם ההודעה, והם מסמנים "מגיעים? כמה?". בלוח המעקב (הכפתור "ללוח המעקב שלי" במחולל) תראו מי אישר, כמה מגיעים ומי עוד לא ענה, ותשלחו תזכורת בלחיצה.<br><br>' +
    'אני גילעד רחמים, מוהל בירושלים. אם מישהי מהמשפחה או מהחברות בהריון, או כשבעזרת ה׳ ייוולד בן, המדריך להורים לקראת הולדת הבן חינם באתר: ' + link('/mohel/madrich/', 'המדריך להורים', 'Z0') + '.<br><br>' +
    'שאלה? פשוט ענו למייל הזה, או ב' + link('https://wa.me/' + CFG.WA_INTL + '?text=' + encodeURIComponent('שלום גילעד רחמים, הכנתי באתר הודעה לזבד הבת. '), 'ווטסאפ') + '.<br><br>' +
    'שתזכו לגדל אותה לתורה, לחופה ולמעשים טובים,<br>גילעד רחמים';
  var html = wrapHtml(inner, '');
  deliver_({ to: email, subject: 'מזל טוב על הבת! ההודעה לזבד הבת מוכנה', htmlBody: html, body: toText(html), name: CFG.OWNER_NAME, replyTo: SENDER_FROM });
}
// מי שנרשם במחולל לפדיון הבן: הברית כבר מאחוריהם – ברכה, חזרה להודעה, הפרק על פדיון הבן
function sendPidyonEmail(name, email) {
  var inner = gHello(name) + ', מזל טוב!<br><br>שמח שההודעה לפדיון הבן מוכנה. היא שמורה בטלפון שלכם, ואם תרצו לשנות משהו: ' + link('/mohel/hazmana/?k=pidyon', 'חזרה להודעה', 'P0') + '.<br><br>' +
    '<b>אישורי הגעה, במתנה.</b> שלחו לאורחים את הקישור הקצר שיצא עם ההודעה, והם מסמנים "מגיעים? כמה?". בלוח המעקב (הכפתור "ללוח המעקב שלי" במחולל) תראו מי אישר, כמה מגיעים ומי עוד לא ענה, ותשלחו תזכורת בלחיצה.<br><br>' +
    'ולפני הפדיון, בקצרה: מי חייב, מה קורה כשהיום ה-31 חל בשבת, ומה צריך להביא (כהן, חמישה מטבעות כסף, מניין וסעודה): ' + link('/mohel/hachana/pidyon/', 'פדיון הבן – מה צריך לדעת', 'P0') + '.<br>' +
    'המדריך המלא להורים, עם הפרק על הפדיון: ' + link(CFG.PDF_URL, 'להורדה (PDF)') + '.<br><br>' +
    'שאלה? פשוט ענו למייל הזה, או ב' + link('https://wa.me/' + CFG.WA_INTL + '?text=' + encodeURIComponent('שלום גילעד רחמים, הכנתי באתר הודעה לפדיון הבן. '), 'ווטסאפ') + '.<br><br>' +
    'שתזכו לגדל אותו לתורה, לחופה ולמעשים טובים,<br>גילעד רחמים';
  var html = wrapHtml(inner, '');
  deliver_({ to: email, subject: 'מזל טוב! ההודעה לפדיון הבן מוכנה', htmlBody: html, body: toText(html), name: CFG.OWNER_NAME, replyTo: SENDER_FROM });
}
// כתובת קבועה: בהרצה מהעורך getUrl() מחזיר /dev, שעובד רק לבעל הסקריפט
var WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbxgWe4xxaclqfzmOD_E0hOg2XDr2genZZyvAcf0hpHw_AHkgvQAqDop-XjdURdARYNx-Q/exec';
function unsubLink(token) { return WEBAPP_URL + '?u=' + token; }

// ---------- חודש הלידה ותוכנית השליחה ----------
var HE_MONTHS = ['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
function dueLabel(v) {
  v = String(v || '');
  var m = v.match(/^(\d{4})-(\d{2})$/);
  if (m) return HE_MONTHS[Number(m[2]) - 1] + ' ' + m[1];
  if (v === 'born') return 'הבן כבר נולד';
  if (v === 'unknown') return 'עוד לא יודעים';
  return v;
}
function addDays(d, n) { return new Date(d.getTime() + n * 864e5); }
// מחזיר [[קוד, תאריך, וריאנט]] לפי חודש הלידה (עוגן = 15 בחודש)
function planFor(r) {
  var signup = r[C['תאריך']] instanceof Date ? r[C['תאריך']] : new Date();
  var due = String(r[C['מועד לידה']] || ''), status = r[C['סטטוס']];
  var m = due.match(/^(\d{4})-(\d{2})$/), plan;
  if (m) {
    var A = new Date(Number(m[1]), Number(m[2]) - 1, 15, 7);   // 07:00 – כדי שהמייל ייצא בריצת הבוקר (08:00)
    plan = [['E1', addDays(signup, 2)], ['E-6w', addDays(A, -42)], ['E-3w', addDays(A, -21)], ['E-1w', addDays(A, -7)], ['E-birth', addDays(A, 2)]];
    if (status === 'נקבע' || status === 'נערכה') plan = plan.filter(function (p) { return p[0] !== 'E-3w'; });
    if (status === 'נערכה') plan.push(['E-post', addDays(A, 24)]);
  } else if (due === 'born') {
    plan = [['E-birth', addDays(signup, 1)]];
    if (status === 'נערכה') plan.push(['E-post', addDays(signup, 20)]);
  } else {
    plan = [['E1', addDays(signup, 2)], ['E-6w', addDays(signup, 7), 1], ['E-1w', addDays(signup, 21), 1], ['E-3w', addDays(signup, 45)]];
  }
  return plan;
}
// השלב הבא שמגיע עכשיו: אחרי השלב האחרון שנשלח, שחלונו כבר הגיע; חלונות שעברו – מדלגים לאחרון שהגיע
function dueStep(r, today) {
  var plan = planFor(r), last = String(r[C['שלב בסדרה']] || ''), lastIdx = -1;
  plan.forEach(function (p, i) { if (p[0] === last) lastIdx = i; });
  var signup = r[C['תאריך']] instanceof Date ? r[C['תאריך']] : today;
  var floor = addDays(signup, 2); // שום מייל המשך לפני יומיים מההרשמה (E0 כבר יצא)
  var rest = plan.slice(lastIdx + 1), ready = rest.filter(function (p) { return p[1] <= today && today >= floor; });
  var nextFuture = rest.filter(function (p) { return p[1] > today; })[0];
  return { step: ready.length ? ready[ready.length - 1] : null, next: nextFuture || null };
}

// ---------- מניעת כפילות לפי כתובת (1.12.2026) ----------
function lastSentByEmail_(data) {                          // המייל האחרון לכל כתובת, בכל השורות שלה
  var out = {};
  data.forEach(function (x) {
    var k = String(x[C['מייל']]).toLowerCase(), t = x[C['נשלח לאחרונה']];
    if (t instanceof Date && (!out[k] || t > out[k])) out[k] = t;
  });
  return out;
}
// עותק של השורה עם המצב של הכתובת: השלב המתקדם ביותר וסטטוס נקבע/נערכה משורות אחרות שלה.
// כך הרשמה חוזרת לא מתחילה את הסדרה מחדש. שורות שרחוקות יותר מ-270 יום (לידה אחרת) לא נספרות
function nurtureState_(rows, r) {
  var m = r.slice(), near = rows.filter(function (x) { return !(Math.abs(x[C['תאריך']] - r[C['תאריך']]) > 270 * 864e5); });
  near.forEach(function (x) {
    var st = x[C['סטטוס']];
    if (st === 'נערכה' || (st === 'נקבע' && m[C['סטטוס']] !== 'נערכה')) m[C['סטטוס']] = st;
  });
  var codes = planFor(m).map(function (p) { return p[0]; }), top = codes.indexOf(String(m[C['שלב בסדרה']]));
  near.forEach(function (x) {
    var k = codes.indexOf(String(x[C['שלב בסדרה']]));
    if (k > top) { top = k; m[C['שלב בסדרה']] = codes[k]; }
  });
  if (near.some(function (x) { return x[C['שלב בסדרה']] === 'done'; })) m[C['שלב בסדרה']] = 'done';
  return m;
}
// האם לכתובת הזו כבר יצא (או ממתין לצאת) המייל של אותו דף ב-RESEND_DAYS הימים האחרונים, משורה קודמת
var RESEND_DAYS = 7;
var DUP_MAIL = 'כפול, המייל כבר נשלח';
function mailedRecently_(data, email, src, token) {
  if (email === CFG.OWNER_EMAIL) return false;             // בדיקות מהעורך
  var since = Date.now() - RESEND_DAYS * 864e5;
  for (var i = 1; i < data.length; i++) {
    var r = data[i];
    if (r[C['טוקן']] === token) break;                     // רק שורות שלפני ההרשמה הנוכחית
    if (String(r[C['מייל']]).toLowerCase() !== email || String(r[C['מקור']]) !== src) continue;
    var note = String(r[C['הערות']] || '');
    if (note.indexOf('מייל נכשל') > -1 || note.indexOf('כפול,') > -1) continue;   // לשורה הזו לא יצא
    if (note.indexOf(PENDING) > -1) return true;           // בתור, יצא בריצה היומית
    var at = note.indexOf('מייל נשלח באיחור') > -1 ? r[C['נשלח לאחרונה']] : r[C['תאריך']];
    if (at instanceof Date && at.getTime() > since) return true;
  }
  return false;
}

// ---------- סדרת מיילים (טריגר יומי 08:00 + השלמה ב-20:00) ----------
var SERIES_HOLD_DAY = '2026-12-13';
function dailyNurture(dryRun) {
  dryRun = dryRun === true;                               // טריגר זמן מעביר אובייקט אירוע
  if (!dryRun && isShabbatOrHoliday(new Date())) return;
  if (dryRun) return dailyNurtureRun_(true);
  // 13.12.2026 בלבד: ביום פתיחת המאגר ריצת הסדרות לא יוצאת, כדי שלא תאכל את מכסת השליחה של מייל הפתיחה. ממחר פועלת כרגיל
  if (today_() === SERIES_HOLD_DAY) { log('dailyNurture: מושהה היום (' + SERIES_HOLD_DAY + ')'); return; }
  return nurtureSteps_(true);
}
// הפעלה ידנית של פעימת מיילים מכל מקום (גילעד: "לפעמים אני רוצה להפעיל ריצה סתם ככה"):
// ?run=nurture&key=... – המפתח שמור רק במחשב שלו (~/.claude/state/nurture_run.key), כאן רק הגיבוב שלו.
// לא שולחת כאן: קובעת ריצת dailyNurture בעוד דקה, עם כל השמירות (שבת, תקציב יומי, נעילה).
var RUN_KEY_SHA256 = '92b624a2c85dc440e6fbd7a4260a4d85eeda74b9ac57c22a20eef65d3ae9b5f0';
function runNurtureNow_(key) {
  var dg = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(key || ''), Utilities.Charset.UTF_8);
  var hex = dg.map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
  if (hex !== RUN_KEY_SHA256) return 'forbidden';
  if (isShabbatOrHoliday(new Date())) return 'shabbat - not scheduled';
  clearContinueTriggers_();
  ScriptApp.newTrigger('nurtureContinue').timeBased().after(60 * 1000).create();
  try { log('הפעלה ידנית: dailyNurture בעוד דקה'); } catch (e) {}
  return 'scheduled ' + Utilities.formatDate(new Date(Date.now() + 60000), CFG.TZ, 'HH:mm');
}
// ?run=nurture מפעיל ריצה מלאה דרך nurtureContinue
function nurtureContinue() { return dailyNurture(); }
function clearContinueTriggers_() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'nurtureContinue') ScriptApp.deleteTrigger(t); });
}
// ---------- מפעיל המנות (16.12.2026) ----------
// הריצה מחולקת לשלבים, והמצב נשמר. לפני כל עבודה נקבע טריגר nurtureWorker כל 10 דקות: גם אם גוגל הורגת ריצה ב-360 שניות,
// הבאה ממשיכה מאותה נקודה. כשהכול נגמר הטריגר נמחק. התקרות היומיות (Gmail ו-SES) לא השתנו
var JOB_KEY = 'nurture-job';
var PHASES = ['send', 'digest', 'replies', 'warm', 'contacts'];
var PHASE_START_MS = 100000;   // שלב נוסף באותה ריצה מתחיל רק אם עברו פחות מזה
var PHASE_TRIES = 3, MAX_RUNS = 30;
function nurtureWorker() { return nurtureSteps_(false); }
function readJob_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty(JOB_KEY) || 'null'); } catch (e) { return null; } }
function saveJob_(job) { PropertiesService.getScriptProperties().setProperty(JOB_KEY, job ? JSON.stringify(job) : ''); }
function workerTrigger_(on) {
  try {
    var have = ScriptApp.getProjectTriggers().filter(function (t) { return t.getHandlerFunction() === 'nurtureWorker'; });
    if (on && !have.length) ScriptApp.newTrigger('nurtureWorker').timeBased().everyMinutes(10).create();
    if (!on) have.forEach(function (t) { ScriptApp.deleteTrigger(t); });
  } catch (e) { log('טריגר nurtureWorker: ' + e); }
}
function nurtureSteps_(fresh) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) { log('dailyNurture: ריצה אחרת פעילה, יוצא'); return []; }
  var sent = [], t0 = Date.now();
  try {
    var job = fresh ? { day: today_(), i: 0, tries: 0, runs: 0, sent: 0 } : readJob_();
    var late = !fresh && (Utilities.formatDate(new Date(), CFG.TZ, 'HH:mm') >= '23:59' || isShabbatOrHoliday(new Date()));
    if (!job || job.day !== today_() || late) { saveJob_(null); workerTrigger_(false); return sent; }
    if (fresh) { try { clearContinueTriggers_(); } catch (eT) { log('clearContinueTriggers: ' + eT); } }
    job.runs++;
    saveJob_(job);
    workerTrigger_(true);
    while (job.i < PHASES.length) {
      var name = PHASES[job.i];
      if (job.tries >= PHASE_TRIES) { log('dailyNurture: מדלגים על ' + name + ' אחרי ' + PHASE_TRIES + ' כשלים'); job.i++; job.tries = 0; continue; }
      job.tries++;
      saveJob_(job);                                        // לפני העבודה: ריצה שנהרגה נספרת ככשל
      var got;
      try { got = nurturePhase_(name); } catch (e) { log('dailyNurture ' + name + ': ' + e); break; }
      sent = sent.concat(got);
      job.sent += got.length;
      job.tries = 0;
      if (name === 'send' && STOP_BY_TIME && SERIES_LEFT > 0 && job.runs < MAX_RUNS) { saveJob_(job); break; }
      job.i++;
      saveJob_(job);
      if (Date.now() - t0 > PHASE_START_MS) break;
    }
    var done = job.i >= PHASES.length;
    if (done) { saveJob_(null); workerTrigger_(false); }
    log('dailyNurture ' + (done ? 'סיום' : 'מנה') + ': ' + Math.round((Date.now() - t0) / 1000) + " שנ', נשלחו " + sent.length + ' (בסבב ' + job.sent + '), נשאר בתקציב ' + SERIES_LEFT +
      (done ? ', הושלם' : ", ממשיכים בעוד 10 דק' (" + PHASES[job.i] + ')'));
  } finally { lock.releaseLock(); }
  return sent;
}
function nurturePhase_(name) {
  STOP_BY_TIME = false;
  if (name === 'send') return dailyNurtureRun_(false);
  SERIES_RUN = true; SERIES_START = Date.now(); startBudget_();
  if (name === 'digest') { ownerDigest_(); return []; }
  if (name === 'replies') return warmReplies_(false);
  if (name === 'warm') return warmSend_(false);
  backfillLeadContacts(2, Date.now() + 150000);
  return [];
}
// כמה מיילים של סדרת הברית בריצה: בלי SES כמו תמיד (40); עם SES – היתרה היומית מתחלקת בין הריצות שנותרו (8:00 ו-20:00), בין 20 ל-150 (עצירת הזמן)
function nurtureCap_(dryRun) {
  if (dryRun || !sesOn_()) return 40;
  var runsLeft = Number(Utilities.formatDate(new Date(), CFG.TZ, 'H')) < 14 ? 2 : 1;
  return Math.max(20, Math.min(150, Math.floor(SERIES_LEFT / runsLeft)));
}
function dailyNurtureRun_(dryRun) {
  var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS);
  var closed = { 'מוהל אחר': 1, 'לא רלוונטי': 1 }, sent = [], first_ = [];
  if (!dryRun) {
    SERIES_RUN = true;
    SERIES_START = Date.now();
    startBudget_();
    try { sesSync_(); } catch (eS) { log('sesSync: ' + eS); }
    try { ensureBounceTrigger_(); } catch (eT) { log('bounceTrigger: ' + eT); }
    try { queueMissed_(); } catch (eQ) { log('queueMissed: ' + eQ); }
    kabalotRetry_();
  }
  // ערכת הפרשה (ימי חמישי) ראשונה, כדי ששום סדרה לא תגמור לפניה את המכסה
  try { first_ = parashaWeekly_(dryRun); } catch (eP) { log('parashaWeekly: ' + eP); }
  try { first_ = first_.concat(contWeekly_(dryRun)); } catch (eCW1) { log('contWeekly: ' + eCW1); }
  try { first_ = first_.concat(parashaFeedback_(dryRun)); } catch (eF) { log('parashaFeedback: ' + eF); }
  try { first_ = first_.concat(sipurDaily_(dryRun)); } catch (eS2) { log('sipurDaily: ' + eS2); }
  if (!dryRun) {
    try { first_ = first_.concat(catchUp_()); } catch (eU) { log('catchUp: ' + eU); }
    try { first_ = first_.concat(kursOnce_(false)); } catch (eK) { log('kursOnce: ' + eK); }
    try { first_ = first_.concat(kursBonim_(false)); } catch (eK2) { log('kursBonim: ' + eK2); }
  }
  try { first_ = first_.concat(buyerNurture(dryRun)); } catch (eB) { log('buyerNurture: ' + eB); }
  var data = sh.getDataRange().getValues(), today = new Date(), blocked = removedEmails_(data);
  var seen = {}, lastTo = lastSentByEmail_(data), byEmail = {};
  data.slice(1).forEach(function (x) {                       // כל שורות סדרת הברית של כל כתובת
    var k = String(x[C['מייל']]).toLowerCase();
    if (!isGift_(x[C['מקור']])) (byEmail[k] = byEmail[k] || []).push(x);
  });
  var perRun = nurtureCap_(dryRun);
  for (var i = data.length - 1; i >= 1 && sent.length < perRun; i--) {   // מהליד החדש לישן
    var r = data[i], em = String(r[C['מייל']]).toLowerCase();
    if (blocked[em]) continue;
    if (isGift_(r[C['מקור']])) continue;                  // לדפי המתנה יש סדרה משלהם (giftNurture)
    if (String(r[C['הערות']] || '').indexOf(PENDING) > -1) continue;
    if (r[C['הסכמה לדיוור']] !== 'כן' || !r[C['מייל']] || closed[r[C['סטטוס']]] || r[C['שלב בסדרה']] === 'done') continue;
    if (seen[em]) continue;                                // אותה כתובת בכמה שורות – רק השורה החדשה
    seen[em] = 1;
    if (byEmail[em].some(function (x) { return closed[x[C['סטטוס']]]; })) continue;   // נסגר בשורה אחת = נסגרה הכתובת
    var state = nurtureState_(byEmail[em], r);
    if (state[C['שלב בסדרה']] === 'done') continue;
    var lastSent = lastTo[em];
    var ds = dueStep(state, today);
    if (!ds.step) { var nvx = ds.next ? ds.next[1] : ''; if (!dryRun && !sameNext_(r[C['מייל הבא']], nvx)) sh.getRange(i + 1, C['מייל הבא'] + 1).setValue(nvx); continue; }
    // מרווח מהמייל האחרון לכתובת, בכל השורות שלה: 5 ימים (פחות 3 שעות, כדי שמייל של בוקר יישאר בבוקר), ול-E1 לפחות 20 שעות
    if (lastSent && today - lastSent < (ds.step[0] === 'E1' ? 20 * 3600e3 : 5 * 864e5 - 3 * 3600e3)) continue;
    if (ds.step[0] === 'E-post' && !REVIEW_URL()) continue; // מחכה לקישור הביקורת של Google Business
    var bridge = bridgeFor_(ds.step[0], byEmail[em]);          // גשר: רק במייל E1, פעם אחת לכתובת, כשהמתג דלוק
    var inner = fillName_(mailBody(ds.step[0], ds.step[2]), r[C['שם']]) + (bridge ? (ds.step[0] === 'E1' ? BRIDGE_LINE : BRIDGE_LINE_NEXT) : '');
    var html = wrapHtml(inner, unsubLink(r[C['טוקן']]));
    if (dryRun) { sent.push((i + 1) + ':' + ds.step[0] + (bridge ? ':bridge' : '')); continue; }
    if (!takeSeries_()) break;
    try {
      deliver_({ to: r[C['מייל']], subject: SUBJECTS[ds.step[0]], htmlBody: html, body: toText(html), name: CFG.OWNER_NAME, replyTo: SENDER_FROM });
      if (bridge && !/גשר/.test(String(r[C['הערות']] || ''))) sh.getRange(i + 1, C['הערות'] + 1).setValue(addNote_(String(r[C['הערות']] || ''), 'גשר ' + today_()));
      sent.push((i + 1) + ':' + ds.step[0]);
      sh.getRange(i + 1, C['שלב בסדרה'] + 1, 1, 2).setValues([[ds.step[0], ds.next ? ds.next[1] : '']]);
      sh.getRange(i + 1, C['נשלח לאחרונה'] + 1).setValue(today);
    } catch (err) { log('nurture row ' + (i + 1) + ': ' + err); }
  }
  if (sent.length) log((dryRun ? 'dry ' : '') + 'dailyNurture: ' + sent.join(', '));
  try { sent = sent.concat(giftNurture(dryRun)); } catch (eN) { log('giftNurture: ' + eN); }
  try { sent = sent.concat(buyerFollow_(dryRun)); } catch (eBF) { log('buyerFollow: ' + eBF); }
  try { sent = sent.concat(contWeekly_(dryRun)); } catch (eCW) { log('contWeekly: ' + eCW); }
  // שלבי הזנב (סיכום, תשובות, חימום, אנשי קשר) רצים בנפרד ב-nurtureSteps_; כאן רק בבדיקה יבשה
  if (dryRun) sent = sent.concat(warmReplies_(true), warmSend_(true));
  return first_.concat(sent);
}

// ---------- רשימת ווטסאפ יומית לגילעד (09:00) ----------
// WA-1 ליד חדש · WA-2 עשרה ימים לפני (דיברנו/נקבע) · WA-3 שלושה ימים אחרי העוגן (דיברנו/נקבע) · WA-4 אחרי הברית (נערכה)
function waMessage(code, r) {
  var first = firstPlain_(r[C['שם']]), hi = first ? 'שלום ' + first : 'שלום', due = String(r[C['מועד לידה']] || '');
  if (code === 'WA-1') {
    var src = String(r[C['מקור']] || '');
    var ask = /זבד הבת/.test(src) ? 'מזל טוב! מתי זבד הבת?' : /פדיון הבן/.test(src) ? 'מזל טוב! מתי פדיון הבן?' :
      due === 'born' ? 'מזל טוב! 🎉 מתי מועד הברית?' : 'מזל טוב מראש! יש כבר מועד משוער לברית?';
    return 'שלום' + waFirst_(r[C['שם']]) + 'כאן גילעד רחמים, מוהל מוסמך 🙂 ' + ask + ' אני כאן לכל שאלה, ולכל מה שצריך.';
  }
  if (code === 'WA-2') return hi + ', מתקרבים 🙂 רק מזכיר: כשהבן ייוולד, כתבו לי "נולד!" עם תאריך ושעת הלידה (לפני/אחרי השקיעה), ואחר כך צילום של מכתב השחרור. מכאן אני איתכם. שתהיה לידה קלה!';
  if (code === 'WA-3') return hi + ', מה שלומכם? אם הבן נולד – מזל טוב ענק! 🎉 שלחו לי תאריך, שעה וצילום מכתב השחרור ואגיד לכם מתי הברית. ואם עוד לא – שיהיה בשעה טובה, ואני כאן.';
  if (code === 'WA-4') return hi + ', איך הנסיך? אם הכול רגוע – נהדר, ככה זה אמור להיות. אם משהו מטריד – צלמו ושלחו, אני בודק.' +
    (REVIEW_URL() ? ' ואם בא לכם לכתוב משפט ב-Google, זה עוזר להורים אחרים למצוא מוהל שמלווה: ' + REVIEW_URL() + '.' : '') + ' תודה שזכיתי 🙏';
}
// " דנה, " לפי השם הפרטי; בלי שם (דפי מתנה) – פסיק בלבד: "שלום, כאן..."
function waFirst_(name) {
  var f = firstPlain_(name);
  return f ? ' ' + f + ', ' : ', ';
}
// פנייה ראשונה לליד ממתנה (30.11.2026): בלי קישור, רק שואלים אם המייל הגיע
var GIFT_WA = { 'roe': 'המתנות לרואי חשבון', 'orchei-din': 'המתנות לעורכי דין', 'esek': 'המתנות לבעלי עסקים',
  'mohel-kurs': 'מפת הדרך "איך נהיים מוהל"', 'claude': '12 ההנחיות (פרומפטים) ל-Claude', 'kelim': '10 הכלים החינמיים', 'parasha': 'ערכת שולחן השבת', 'sheelot': '30 השאלות לפגישה ראשונה', 'sipur': 'חוברת הסיפורים לילדים' };
// בלי מייל (5.12.2026) – לא נשלח מייל, אז שולחים ישר את הקישור למתנה במקום לשאול אם המייל הגיע
function waGiftFirst_(name, slug, email) {
  var hi = 'שלום' + waFirst_(name) + 'כאן גילעד רחמים מהכלים של גילעד רחמים 🙂\n';
  if (!/@/.test(String(email || ''))) return hi +
    'השארת פרטים לקבלת ' + (GIFT_WA[slug] || 'המתנה') + ', הנה הקישור הישיר:\n' + giftUrl_(slug, 'pniya1') +
    '\nאם תרצה לראות טיפים בסטטוס, שמור את המספר שלי';
  return hi +
    'השארת פרטים לקבלת ' + (GIFT_WA[slug] || 'המתנה') + '. המייל הגיע אליך? לפעמים זה נופל לספאם.\n' +
    'אם לא, אפשר להשיב כאן ואשלח קישור ישיר.';
}
// ההודעה המוכנה במייל ההתראה (נוסח של גילעד, 19.12.2026) – כמו ב-lead_new.py בסקיל matana-gift
var GIFT_WA_LINK = { 'sipur': ['את חוברת הסיפורים לילדים', '/assets/sipur/shemot-5787.pdf'], 'claude': ['את המדריך הקצר ל-Claude', '/go/d/claude/?v=2'], 'kelim': ['את 10 הכלים הכי שימושיים', '/matana/kelim/asara/'] };
function waGiftReady_(name, slug, when) {
  var first = String(name || '').trim();
  first = heName_(firstPlain_(first));
  if (/[A-Za-z]/.test(first)) first = '';
  var motzash = Utilities.formatDate(when || new Date(), CFG.TZ, 'u') === '6';
  var g = slug === 'sipur' ? [GIFT_WA_LINK.sipur[0], sipurWeek_().pdf.replace(CFG.SITE, '')] : GIFT_WA_LINK[slug];
  return (motzash ? 'שבוע טוב ומבורך! היי' : 'שלום') + (first ? ' ' + first : '') + ', כאן גילעד רחמים ממיזם הכלים 🙂\n' +
    // פרשה (21.12.2026): הערכה כבר יצאה למייל, וקישור לדף ההרשמה מבלבל – בלי קישור
    (slug === 'parasha' ? 'ערכת שולחן השבת שביקשת נשלחה אליך למייל. לא מוצאים? בדקו בספאם, או כתבו לי "ערכה" ואשלח לכאן.\n' :
    'ביקשת באתר ' + (g ? g[0] : 'את ' + (GIFT_WA[slug] || 'המתנה')) + ', והנה:\n' +
    (g ? CFG.SITE + g[1] : giftUrl_(slug, 'pniya1')) + '\n') +
    'רוצים עוד מתנה, ומדי פעם כלים שימושיים? כתבו "כן".\n' +
    'בלי תשובה לא אכתוב שוב.';
}
// הקישור למתנה; ל-30 השאלות בפנייה הראשונה – הקישור הקצר שמוביל גם להצטרפות ל"קשר לחיים"
function giftUrl_(slug, medium) {
  if (slug === 'sheelot' && medium === 'pniya1') return CFG.SITE + '/go/kesher';
  var path = slug === 'parasha' ? '/matana/parasha/' : slug === 'sipur' ? '/matana/sipur/' : slug === 'sheelot' ? '/kelim/matanot/30-sheelot/' : slug === 'kelim' ? '/kelim/' : slug === 'claude' ? '/claude-kvutza/' : slug === 'esek' ? '/esek/' :
    MATANA[slug] && MATANA[slug].gifts[0] ? MATANA[slug].gifts[0][1] : '/kelim/';
  return CFG.SITE + path + '?utm_source=whatsapp&utm_medium=' + medium;
}
// ההודעה השנייה, אחרי שענו: קישור ישיר ומשפט על הסטטוס (מופיע במייל לגילעד להעתקה)
function waGiftNext_(slug) {
  return giftUrl_(slug, 'pniya') + '\n' +
    'אם תרצה לראות טיפים בסטטוס, שמור את המספר שלי';
}
function waDue(r, today) {
  if (/^(כלים:|מתנה:)/.test(String(r[C['מקור']] || ''))) return '';
  var st = r[C['סטטוס']], done = String(r[C['ווטסאפ אחרון']] || ''), m = String(r[C['מועד לידה']] || '').match(/^(\d{4})-(\d{2})$/);
  if ((st === 'חדש' || st === 'חוזר') && done === '') return 'WA-1';
  if (!m) return st === 'נערכה' && done !== 'WA-4' ? 'WA-4' : '';
  var A = new Date(Number(m[1]), Number(m[2]) - 1, 15, 10);
  if (st === 'נערכה') return done !== 'WA-4' && today >= addDays(A, 5) ? 'WA-4' : '';
  if (st !== 'דיברנו' && st !== 'נקבע') return '';
  if (today >= addDays(A, 3) && today <= addDays(A, 10) && done !== 'WA-3') return 'WA-3';
  if (today >= addDays(A, -10) && today < addDays(A, 3) && done !== 'WA-2' && done !== 'WA-3') return 'WA-2';
  return '';
}
function dailyWhatsappList(dryRun) {
  dryRun = dryRun === true;                               // טריגר זמן מעביר אובייקט אירוע
  if (!dryRun && isShabbatOrHoliday(new Date())) return;
  var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS);
  var data = sh.getDataRange().getValues(), today = new Date(), lines = [];
  for (var i = 1; i < data.length; i++) {
    var r = data[i], code = r[C['טלפון']] ? waDue(r, today) : '';
    if (!code) continue;
    lines.push('<li style="margin-bottom:14px"><b>' + r[C['שם']] + '</b>' + (r[C['עיר']] ? ' · ' + r[C['עיר']] : '') + ' · ' + dueLabel(r[C['מועד לידה']]) + ' · ' + r[C['סטטוס']] + ' (' + code + ')<br>' +
      '<a href="' + waLink(String(r[C['טלפון']]), waMessage(code, r)) + '" style="font-size:17px;font-weight:bold;color:#128c7e">פתיחת ווטסאפ עם ההודעה ←</a></li>');
    if (!dryRun) sh.getRange(i + 1, C['ווטסאפ אחרון'] + 1).setValue(code);
  }
  if (!lines.length || dryRun) return lines.length;
  var html = '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:16px">לחיצה על קישור פותחת את הצ\'אט עם ההודעה מוכנה – רק לשלוח (ולתקן מילה אם רוצים).<ul>' + lines.join('') + '</ul><a href="' + SpreadsheetApp.getActive().getUrl() + '">הגיליון</a> – אחרי שיחה, לעדכן סטטוס (דיברנו / נקבע / נערכה / מוהל אחר / לא רלוונטי).</div>';
  ownerMail_({ subject: 'ווטסאפ להיום: ' + lines.length + ' הורים', htmlBody: html, body: toText(html) });
  push('ווטסאפ להיום: ' + lines.length + ' הורים', 'הקישורים במייל');
  return lines.length;
}

// ---------- טריגרים ----------
function setupTriggers() {
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  // שעות השליחה (2.12.2026): 08:00 – שיא הפתיחות בבוקר (וגם שיא ההרשמות בגיליון); 20:00 – שיא הלחיצות בערב
  ScriptApp.newTrigger('dailyNurture').timeBased().atHour(8).nearMinute(0).everyDays(1).inTimezone(CFG.TZ).create();
  // ריצה שנייה: משלימה מה שלא נכנס ב-270 שניות; התקרה היומית משותפת
  ScriptApp.newTrigger('dailyNurture').timeBased().atHour(20).nearMinute(0).everyDays(1).inTimezone(CFG.TZ).create();
  ScriptApp.newTrigger('dailyWhatsappList').timeBased().atHour(9).everyDays(1).inTimezone(CFG.TZ).create();
  ensureBounceTrigger_();
}
// בדיקה יבשה מהעורך: מה היה נשלח היום (בלי לשלוח) – נרשם ביומן
function testDryRun() { return JSON.stringify({ mails: dailyNurture(true), whatsapp: dailyWhatsappList(true) }); }
// שולח לגילעד את כל 7 המיילים כדוגמה (לבדיקת מראה בתיבה)
function testSendAllToOwner() {
  ['E1', 'E-6w', 'E-3w', 'E-1w', 'E-birth', 'E-post'].forEach(function (c) {
    var h = wrapHtml(mailBody(c).replace(/\{שם\}/g, 'גילעד רחמים'), unsubLink('test'));
    MailApp.sendEmail({ to: CFG.OWNER_EMAIL, subject: '[דוגמה] ' + SUBJECTS[c], htmlBody: h, body: toText(h), name: CFG.OWNER_NAME });
  });
  sendGuideEmail('גילעד רחמים', CFG.OWNER_EMAIL, 'test', 'כן');
}

// ---------- לידים של המדריך → אנשי הקשר (18.11.2026, החלטת גילעד: "<שם> ליד מדריך") ----------
// דורש את השירות המתקדם People API בפרויקט (Services → People API, מזהה People).
// מועד הלידה, העיר ותאריך ההרשמה נכתבים בהערות של איש הקשר. מספר או מייל שכבר שמורים אצלו – לא נשמרים שוב.
var LEAD_TAG = ' ליד מדריך';
function isGuideLead_(src) { return !/^(כלים:|מתנה:|מחולל הודעה)/.test(String(src || '')); }
function contactKeys_() {
  var keys = {}, pt;
  do {
    var r = People.People.Connections.list('people/me', { personFields: 'phoneNumbers,emailAddresses', pageSize: 1000, pageToken: pt });
    (r.connections || []).forEach(function (c) {
      (c.phoneNumbers || []).forEach(function (x) { var d = String(x.value || '').replace(/\D/g, '').slice(-9); if (d.length === 9) keys['p' + d] = 1; });
      (c.emailAddresses || []).forEach(function (x) { keys['e' + String(x.value || '').toLowerCase()] = 1; });
    });
    pt = r.nextPageToken;
  } while (pt);
  return keys;
}
// התיאור שאחרי השם באנשי הקשר: מי הליד ומאיפה הגיע
var CONTACT_TAGS = { 'roe': 'רו"ח', 'orchei-din': 'עו"ד', 'esek': 'עסקים', 'mohel-kurs': 'קורס מוהלים', 'claude': 'קלוד', 'kelim': 'כלים', 'parasha': 'פרשת שבוע', 'sheelot': 'שאלות לפגישה', 'sipur': 'סיפור לילדים' };
function leadTag_(src) {
  var s = String(src || '').trim();
  if (isGift_(s)) return ' ליד מתנה ' + (CONTACT_TAGS[giftSlug_(s)] || giftSlug_(s));
  if (/^כלים:/.test(s)) return ' ליד כלים ' + s.replace(/^כלים:\s*/, '').split('·')[0].trim().slice(0, 40);
  if (/^מחולל הודעה/.test(s)) return ' ליד ' + s.replace('מחולל הודעה', 'מחולל').slice(0, 40);
  return LEAD_TAG;
}
// שם באנגלית -> עברית לאנשי הקשר ולהודעה (19.12.2026). קודם המפה (כמו LATIN_HE ב-lead_round.py), ואחריה תרגום של Google
var LATIN_HE = {};
('haim:חיים chaim:חיים shir:שיר talis:טלי tali:טלי david:דוד moshe:משה yosef:יוסף yossi:יוסי avi:אבי dan:דן daniel:דניאל ron:רון ' +
 'roni:רוני tal:טל gal:גל noa:נועה noam:נועם michal:מיכל sara:שרה sarah:שרה rachel:רחל lea:לאה leah:לאה yael:יעל adi:עדי shira:שירה ' +
 'tamar:תמר ayelet:איילת hila:הילה maya:מאיה itay:איתי ido:עידו omer:עומר amit:עמית yair:יאיר eli:אלי elad:אלעד eyal:אייל oren:אורן ' +
 'ori:אורי uri:אורי shay:שי shai:שי ofir:אופיר lior:ליאור liat:ליאת orly:אורלי orna:אורנה dana:דנה nir:ניר guy:גיא tomer:תומר yaniv:יניב ' +
 'shimon:שמעון aharon:אהרן itzik:איציק yitzhak:יצחק isaac:יצחק avraham:אברהם abraham:אברהם yaakov:יעקב jacob:יעקב shlomo:שלמה meir:מאיר ' +
 'eitan:איתן ethan:איתן yonatan:יונתן jonathan:יונתן nati:נתי natan:נתן benny:בני ben:בן kobi:קובי roi:רועי roy:רועי')
  .split(' ').forEach(function (x) { var a = x.split(':'); LATIN_HE[a[0]] = a[1]; });
function heName_(name) {
  return String(name || '').replace(/[A-Za-z][A-Za-z'\-]*/g, function (w) {
    var k = w.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(LATIN_HE, k)) return LATIN_HE[k];
    try {
      var t = LanguageApp.translate(k.charAt(0).toUpperCase() + k.slice(1), 'en', 'iw');
      if (/^[א-ת'"\- ]+$/.test(t)) return t;
    } catch (e) { log('תרגום שם נכשל: ' + e); }
    return w;
  });
}
function saveLeadContact_(lead, keys) {
  var name = String(lead.name || '').trim(), phone = String(lead.phone || ''), em = String(lead.email || '').toLowerCase();
  var d = phone.replace(/\D/g, '').slice(-9);
  if (name === 'ללא שם' || name === 'אנונימי') { if (d.length !== 9) return 'דילוג'; name = phone; }
  if (!name || /^בדיקה/.test(name) || (d.length !== 9 && !em)) return 'דילוג';
  if ((d.length === 9 && keys['p' + d]) || (em && keys['e' + em])) return 'קיים';
  var when = lead.date instanceof Date ? lead.date : new Date();
  var tag = leadTag_(lead.source);
  var bio = [tag === LEAD_TAG ? 'מדריך לקראת הולדת הבן' : 'מקור: ' + String(lead.source).trim().slice(0, 200), 'נרשם ' + Utilities.formatDate(when, CFG.TZ, 'dd.MM.yyyy')];
  if (lead.due) bio.push('מועד לידה: ' + (lead.due instanceof Date ? Utilities.formatDate(lead.due, CFG.TZ, 'dd.MM.yyyy') : lead.due));
  if (lead.city) bio.push('עיר: ' + lead.city);
  var he = heName_(name);
  if (he !== name) bio.push('שם בטופס: ' + name);
  var body = { names: [{ givenName: he + tag }], biographies: [{ value: bio.join(' · '), contentType: 'TEXT_PLAIN' }] };
  if (d.length === 9) body.phoneNumbers = [{ value: phone, type: 'mobile' }];
  if (em) body.emailAddresses = [{ value: em }];
  People.People.createContact(body);
  if (d.length === 9) keys['p' + d] = 1;
  if (em) keys['e' + em] = 1;
  return 'נשמר';
}
// מהעורך: כל הלידים שבגיליון → אנשי הקשר (בלי כפילויות). אפשר להריץ שוב בבטחה.
// בריצה היומית נקרא עם days (רק נרשמים מהימים האחרונים) ו-deadline, כדי להשלים שמירה שנכשלה בזמן ההרשמה.
function backfillLeadContacts(days, deadline) {
  var since = typeof days === 'number' ? Date.now() - days * 864e5 : 0;
  var data = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS).getDataRange().getValues();
  var keys = contactKeys_(), n = { 'נשמר': 0, 'קיים': 0, 'דילוג': 0, 'שגיאה': 0 };
  for (var i = data.length - 1; i >= 1; i--) {             // מהחדש לישן
    var r = data[i];
    if (since && !(r[C['תאריך']] instanceof Date && r[C['תאריך']].getTime() > since)) continue;
    if (deadline && Date.now() > deadline) break;
    var res;
    try {
      res = saveLeadContact_({ name: r[C['שם']], phone: normPhone(r[C['טלפון']]), email: clean(r[C['מייל']]), due: r[C['מועד לידה']], city: clean(r[C['עיר']]), date: r[C['תאריך']], source: r[C['מקור']] }, keys);
    } catch (e) { res = 'שגיאה'; log('השלמת אנשי קשר, שורה ' + (i + 1) + ': ' + e); if (/quota|rate/i.test(String(e))) break; }
    n[res]++;
    if (res === 'נשמר') Utilities.sleep(800);
  }
  var msg = 'השלמת אנשי קשר: נשמרו ' + n['נשמר'] + ', כבר היו ' + n['קיים'] + ', דולגו ' + n['דילוג'] + ', שגיאות ' + n['שגיאה'];
  if (n['נשמר'] || n['שגיאה'] || !since) log(msg);
  return msg;
}

// ---------- דפי מתנה קצרים /matana/ (24.11.2026) ----------
// מקור הטופס: "מתנה: <שם הדף>". המתנה יוצאת מיד גם בלי הסכמה; סדרת חמשת המיילים (ימים 2,4,7,10,14) רק למי שסימן הסכמה.
// הנתונים (רשימת המתנות לכל דף) נוצרים מ-tools/data/matana-pages.json על ידי tools/matana_gs_patch.py.
var MATANA = {"roe": {"gifts": [["מדריך: אילו מסמכים להביא לרואה חשבון", "/kelim/mismachim-leroe-cheshbon/", "גם כקובץ PDF להדפסה: /assets/mismachim-leroe-cheshbon.pdf"], ["מחשבון החזר מס", "/kesef/hechzer/", "בדיקה בשניות כמה אפשר לקבל בחזרה"], ["מחשבון מקדמות מס הכנסה", "/kelim/cheshbon/mikdamot/", "כמה לשלם בכל חודש"], ["מחשבון ברוטו-נטו", "/kesef/bruto-neto/", "מהמשכורת ברוטו לנטו"]]}, "orchei-din": {"gifts": [["מדריך: מה מגיע לעובד שפוטר", "/kelim/mah-magia-leoved-sheputar/", "גם כקובץ PDF להדפסה: /assets/mah-magia-leoved-sheputar.pdf"], ["זכויות בפיטורין ובהתפטרות", "/kesef/zchuyot-pitorin/", "מה מגיע ומתי"], ["פיצויי פיטורין", "/kesef/pitzuyim-pitorin/", "חישוב לפי ותק ושכר"], ["פיצויים לעובד שעתי", "/kesef/pitzuyim-shaati/", "כשהשכר לפי שעה"], ["הודעה מוקדמת", "/kesef/hodaa-mukdemet/", "כמה ימים מגיעים"], ["פדיון חופשה", "/kesef/pidyon-chufsha/", "כמה שווים ימי החופשה שנשארו"], ["דמי הבראה", "/kesef/dmey-havraa/", "הסכום לפי ותק"], ["שעות נוספות", "/kesef/shaot-nosafot/", "125% ו-150% בחישוב אחד"]]}, "esek": {"gifts": [["תפריט דיגיטלי עם QR", "/esek/tafrit/", "מקלידים מנות, בוחרים צבע ומדפיסים שלט"], ["יוצר קוד QR", "/esek/qr/", "קוד QR לכל קישור, להורדה"], ["תמחור מנה", "/esek/tmchur-mana/", "עלות, מחיר מומלץ ורווח חודשי"], ["מודעת מבצע לסטטוס", "/esek/mivtza/", "מודעה מוכנה לשיתוף"], ["הזמנות בווטסאפ עם QR", "/esek/hazmana-vatsap/", "לקוחות מזמינים אליכם ישר"]]}, "kelim": {"gifts": [["תמלול הקלטות", "/kelim/tamlul/", "הקלטה לטקסט בעברית"], ["תרגום", "/kelim/tochen/tirgum/", "תרגום טקסט ומסמכים"], ["הקראת טקסט בקול אנושי", "/kelim/tochen/hakraa/", "טקסט לקובץ שמע"], ["הנפשת תמונות", "/kelim/tochen/chaye/", "תמונה ישנה שמתחילה לזוז"], ["ניסוח מיילים", "/kelim/tochen/mail/", "נוסחים מוכנים לכל מצב"], ["חתימה על מסמכי PDF", "/kelim/machshev/chatima/", "בלי להדפיס ולסרוק"], ["פקס בחינם", "/kelim/machshev/fax/", "חלופה לפקס"], ["סידור תיקיות", "/kelim/machshev/sader/", "סדר בקבצים במחשב"], ["הבנת תלוש שכר", "/kesef/tlush/", "מה כתוב בכל שורה"], ["תזכורות", "/kelim/briut/tizkorot/", "תזכורות לתרופות ולמשימות"]]}, "claude": {"gifts": []}, "mohel-kurs": {"gifts": [["איך נהיים מוהל: מפת הדרך", "/assets/mohel-mapat-derech.pdf", "6 שלבים בקובץ אחד, להורדה"]]}};
var GIFT_STEPS = [['G1', 1], ['G2', 4], ['G3', 7], ['G4', 10], ['G5', 14]];
var LOGO_MAIL = '<a href="https://hakelim.com/kelim/"><img src="https://hakelim.com/assets/icon-kelim-192.png" width="44" height="44" alt="מיזם הכלים" style="border-radius:10px;vertical-align:middle;margin-left:10px"></a>';
var CHESED = 'מיזם חסד, בחינם, בלי פרסומות ובלי כוונת רווח';
var PAY = { branded: 'https://payhip.com/b/M5xC6', kit: 'https://payhip.com/b/8utXB', digital: 'https://payhip.com/b/bPiCF', group: 'https://payhip.com/b/kNyeO' };
// מוצר זול לכל דף (39 ₪) – מתמלא בשלב ב' כשהמוצר חי ב-Payhip: { name: '', price: '39 ₪', url: '', what: ['..'] }
var CHEAP = {
  'roe': { name: 'ערכת דפי לקוח לרואה חשבון', price: '39 ₪', url: 'https://payhip.com/b/jaDfg', what: ['דפי לקוח מוכנים להדפסה ולשליחה', 'רשימת מסמכים, תזכורות והסברים', 'קבצי PDF ו-Word שאפשר לערוך'] },
  'orchei-din': { name: 'ערכת דפי לקוח לדיני עבודה', price: '39 ₪', url: 'https://payhip.com/b/2sQ9Y', what: ['דפי לקוח מוכנים למשרד', 'זכויות בפיטורין, טפסי איסוף מסמכים והסברים ללקוח', 'קבצי PDF ו-Word'] },
  'esek': { name: 'ערכת השקה לעסק', price: '39 ₪', url: 'https://payhip.com/b/uYQyE', what: ['30 פוסטים מוכנים בחמש קבוצות', 'מבצעים, הזמנות והכרות', 'לעריכה ולהדפסה'] },
  'kelim': { name: 'ערכת השקה לעסק', price: '39 ₪', url: 'https://payhip.com/b/uYQyE', what: ['30 פוסטים מוכנים בחמש קבוצות', 'מבצעים, הזמנות והכרות', 'לעריכה ולהדפסה'] },
  'mohel-kurs': { name: 'תיק המוהל', price: '97 ₪', url: 'https://payhip.com/b/08VGv', what: ['ערכה מסודרת למוהל בתחילת הדרך'] }
};
// ערך כל מוצר (₪) לפי מזהה Payhip – קובע אם הקונה "קנה קטן" או "קנה גדול"
var PRODUCT_VALUE = { 'jaDfg': 39, '2sQ9Y': 39, 'uYQyE': 39, 'kNyeO': 18, '08VGv': 97, 'M5xC6': 290, '8utXB': 590, 'bPiCF': 990, 'mXida': 147, 'DI9mU': 597 };
function ensureStageCol_(sh) {
  if (sh.getRange(1, C['שלב'] + 1).getValue() !== 'שלב') sh.getRange(1, C['שלב'] + 1).setValue('שלב');
}
// מסמנים קונה: סטטוס "קנה" (מפסיק את סדרת הלידים), שלב "קנה קטן" או "קנה גדול". product = מזהה Payhip או מחיר
function buyerRank_(stage) { return stage === 'קנה גדול' ? 2 : /^קנה/.test(String(stage)) ? 1 : 0; }
function markBuyer(email, product) {
  var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS);
  ensureStageCol_(sh);
  var val = PRODUCT_VALUE[product] || Number(product) || 0, stage = val >= 147 ? 'קנה גדול' : product === 'kNyeO' ? 'קנה קבוצה' : 'קנה קטן';
  var data = sh.getDataRange().getValues(), n = 0, rows = [];
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][C['מייל']]).toLowerCase() !== String(email).trim().toLowerCase()) continue;
    if (isParasha_(data[i][C['מקור']])) continue;      // שורת הפרשה שומרת את הסימון השבועי שלה
    rows.push(i);
  }
  // כבר מסומן באותה דרגה או גבוהה יותר (אותה קנייה שוב): לא נוגעים, כדי שהסדרה לא תתחיל מחדש
  if (rows.some(function (i) { return data[i][C['סטטוס']] === 'קנה' && buyerRank_(data[i][C['שלב']]) >= buyerRank_(stage); })) return rows.length;
  // סדרת הקונים יוצאת משורה אחת בלבד (עם הסכמה ודף מתנה מוכר); בשאר השורות היא מסומנת כגמורה
  var lead = rows.filter(function (i) { return data[i][C['הסכמה לדיוור']] === 'כן' && (stage === 'קנה קבוצה' || BUYER_INFO[giftSlug_(data[i][C['מקור']])]); })[0];
  var steps = BUYER_STEPS[stage], done = steps[steps.length - 1][0];
  rows.forEach(function (i) {
    sh.getRange(i + 1, C['סטטוס'] + 1).setValue('קנה');
    sh.getRange(i + 1, C['שלב'] + 1).setValue(stage);
    sh.getRange(i + 1, C['מייל הבא'] + 1).setValue(i === lead ? new Date() : '');
    sh.getRange(i + 1, C['שלב בסדרה'] + 1).setValue(i === lead ? '' : done);
    if (data[i][C['המשך קונים']]) sh.getRange(i + 1, C['המשך קונים'] + 1).setValue('');   // שדרוג: מיילי ההמשך מתחילים מחדש
    n++;
  });
  log('markBuyer ' + email + ' ' + product + ' -> ' + stage + ' (' + n + ' שורות)');
  return n;
}
// שרת הקבלות (tools/kabalot-auto-worker) שולח nonce חד-פעמי; את המייל והמוצר מקבלים ממנו, כך שאי אפשר לסמן מבחוץ
var KABALOT_API = 'https://kelim-kabalot-auto.gilad4049.workers.dev';
function buyMark_(n) {
  if (!/^[0-9a-f]{32}$/.test(String(n))) return 'no';
  var r = UrlFetchApp.fetch(KABALOT_API + '/buycheck?n=' + n, { muteHttpExceptions: true });
  var j; try { j = JSON.parse(r.getContentText()); } catch (e) { return 'no'; }
  if (!j || !j.ok || !j.email) return 'no';
  var key = '';   // כמה מוצרים בעסקה: לפי היקר שבהם
  (j.keys || []).forEach(function (k) { if (PRODUCT_VALUE.hasOwnProperty(k) && (!key || PRODUCT_VALUE[k] > PRODUCT_VALUE[key])) key = k; });
  if (!key && !(Number(j.price) > 0)) return 'skip';   // מוצר חינמי: לא עוצר את סדרת הלידים
  if ((j.keys || []).indexOf('mXida') > -1) kursSoldAdd_(j.email);
  return 'marked:' + markBuyer(j.email, key || j.price);
}
// פעם ביום: קנייה שלא סומנה (וקבלה שנכשלה) מקבלת ניסיון נוסף
function kabalotRetry_() {
  try { UrlFetchApp.fetch(KABALOT_API + '/retry', { method: 'post', muteHttpExceptions: true }); }
  catch (e) { log('kabalotRetry: ' + e); }
}
// דוח לרב צדוק: כמה לידים הגיעו לדף קורס המוהלים לפי מקור (utm), ושולח לגילעד. לא נשלח לאף אחד אחר
function tzadokReport() {
  var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS), data = sh.getDataRange().getValues(), by = {}, tot = 0;
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][C['מקור']]) !== 'מתנה: mohel-kurs') continue;
    var u = String(data[i][C['utm']] || '').match(/utm_campaign=([^&]*)/); var k = u ? u[1] : 'ישיר';
    by[k] = (by[k] || 0) + 1; tot++;
  }
  var lines = Object.keys(by).map(function (k) { return k + ': ' + by[k]; });
  ownerMail_({ subject: 'דוח קורס המוהלים: ' + tot + ' לידים', body: lines.join(String.fromCharCode(10)) || 'עדיין אין לידים' });
  return tot;
}
// ---------- הוראות "יוטיוב בלי פרסומות" (דף כלים, 24.11.2026): מייל אחד, בלי סדרה ובלי מדריך ברית ----------
function ytLink_(path, label) {
  var url = /^https?:/.test(path) ? path : CFG.SITE + path + '?utm_source=youtube-guide&utm_medium=email&utm_campaign=youtube-bli-pirsomot';
  return '<a href="' + url + '" style="color:#1a5fb4;font-weight:bold">' + label + '</a>';
}
function sendYoutubeEmail(name, email) {
  var inner = gHello(name) + ',<br><br>הנה ההוראות לשמוע שירים ביוטיוב בלי פרסומות, גם ברקע ועם מסך כבוי, בדפדפן Brave (חינמי וחוקי):<br><br>' +
    '<b>באנדרואיד (נבדק אצלנו):</b><br>1. מורידים את Brave מגוגל פליי.<br>2. הגדרות ← מדיה ← מוודאים ש"ניגון ברקע" דלוק.<br>3. פותחים את ' + ytLink_('https://www.youtube.com/', 'יוטיוב') + ' ב-Brave, מנגנים שיר, ויוצאים למסך הבית או נועלים את המסך.<br>4. לחלון קטן צף: לוחצים על כפתור החלון הקטן שבסרגל הכתובת של Brave.<br>5. רוצים סמל כמו אפליקציה? שלוש הנקודות ← התקנה ויצירת קיצור דרך ← יצירת קיצור דרך.<br><br>' +
    '<b>באייפון:</b> מורידים את Brave מהאפ סטור ופותחים בו את youtube.com. את האייפון עוד לא בדקנו בעצמנו, אז ייתכן שחלק מהשלבים שונים.<br><br>' +
    '<b>במחשב:</b> מורידים את Brave מ-brave.com, והחוסם כבר מובנה.<br><br>' +
    'כל ההוראות, עם כפתור פתיחה ישר ב-Brave: ' + ytLink_('/kelim/yutub-bli-pirsomot/', 'לדף ההוראות') + '<br><br>' +
    'בשביל ההגינות: זה לא "פרימיום בחינם". אין הורדת שירים לשמיעה בלי אינטרנט, ומנוי הפרימיום של יוטיוב תומך ישירות ביוצרים. הדף שלנו לא קשור ליוטיוב, לגוגל או ל-Brave.<br><br>' +
    'עוד בחינם: ' + ytLink_('/kelim/chalufot-chinam/', 'חלופות חינמיות למנויים בתשלום') + ' · ' + ytLink_('/kelim/tamlul/', 'תמלול בעברית') + ' · ' + ytLink_('/kelim/', 'כל הכלים') + '<br><br>' +
    '<b>נ.ב.</b> את הדף הזה ואת כל האתר בניתי עם Claude, בלי להיות מתכנת במקצועי. מי שרוצה ללמוד איך: ' + ytLink_('/claude-kvutza/', 'קבוצת ליווי ב-18 ₪') + ' או ' + ytLink_('/kelim/claude/kurs/', 'הקורס המלא') + '. ומי שרוצה להפיץ ולקבל חצי מכל מכירה: ' + ytLink_('/kelim/claude/shutafim/', 'תוכנית השותפים') + '.<br><br>' +
    'שיהיה לכם בהצלחה,<br>גילעד רחמים';
  var html = '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:16px;line-height:1.65;color:#222;max-width:560px">' + shorten(inner) +
    '<div style="margin-top:18px"><a href="https://hakelim.com/shmor/" style="display:inline-block;background:#128c4b;color:#fff;text-decoration:none;font-weight:bold;border-radius:10px;padding:10px 18px">📇 לשמור את המספר שלי</a></div>' +
    '<div style="margin-top:16px;padding-top:10px;border-top:1px solid #eee;font-size:13px;color:#666">גילעד רחמים אביעד · הכלים של גילעד רחמים · ' + CHESED + '<br>hakelim.com/kelim</div></div>';
  deliver_({ to: email, subject: 'יוטיוב בלי פרסומות: ההוראות בפנים', htmlBody: html, body: toText(html), name: CFG.OWNER_NAME, replyTo: SENDER_FROM });
}
// מנהלים שעברו למעקב: סטטוס "קנה" = סדרת הקונים (בלי הצעות)
function isGift_(src) { return /^מתנה:/.test(String(src || '')); }
function giftSlug_(src) { return String(src || '').replace(/^מתנה:\s*/, '').trim(); }
function pUrl(url, slug, code) { return url + (url.indexOf('?') > -1 ? '&' : '?') + 'utm_source=email&utm_medium=nurture&utm_campaign=matana-' + slug + '-' + code; }
function gBtn(url, label, green) {
  return '<a href="' + url + '" style="display:inline-block;background:' + (green ? '#1faa59' : '#e8b94a') + ';color:' + (green ? '#fff' : '#2a1f05') + ';font-weight:bold;text-decoration:none;padding:12px 20px;border-radius:10px;margin:6px 0">' + label + '</a>';
}
function gWa(slug, text, label) { return gBtn('https://wa.me/' + CFG.WA_INTL + '?text=' + encodeURIComponent(text), label || 'שאלה? כתבו לי בווטסאפ', true); }
function wrapGift(inner, unsub, slug, pre, why) {
  return (pre ? '<div style="display:none;max-height:0;overflow:hidden;opacity:0">' + pre + '</div>' : '') + '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:16px;line-height:1.65;color:#222;max-width:560px">' + shorten(inner) + (slug === PARASHA_SLUG ? '' : parashaInvite_(slug)) + moreBlock_() +
    '<div style="margin-top:18px"><a href="https://hakelim.com/shmor/" style="display:inline-block;background:#128c4b;color:#fff;text-decoration:none;font-weight:bold;border-radius:10px;padding:10px 18px">📇 לשמור את המספר שלי</a></div>' +
    '<div style="margin-top:16px;padding-top:10px;border-top:1px solid #eee;font-size:13px;color:#666">' + LOGO_MAIL + '<span style="display:inline-block;vertical-align:middle">גילעד רחמים אביעד · מיזם הכלים של גילעד רחמים · ' + CHESED + '<br><a href="https://wa.me/' + CFG.WA_INTL + '">058-404-9049 (ווטסאפ)</a> · hakelim.com<br>עקבו: <a href="https://www.instagram.com/hakelim.gilad/">אינסטגרם</a> · <a href="https://www.facebook.com/1394494510419888">פייסבוק</a></span></div>' +
    (unsub ? '<div style="margin-top:10px;font-size:12px;color:#999">' + (why ? why : slug === PARASHA_SLUG ? 'קיבלתם את המייל כי נרשמתם באתר לערכה השבועית לפרשה.' : 'קיבלתם את המייל כי ביקשתם מתנה באתר וסימנתם שתרצו טיפים וכלים.') + ' לא רוצים יותר? <a href="' + unsub + '" style="color:#999">להסרה בלחיצה אחת</a>, או השיבו למייל במילה "הסר".</div>' : '') +
    '</div>';
}
function giftSend(email, subject, html, slug, replyTo) {
  // משפך קלוד נשלח מתיבת הכלים, בשם "גילעד רחמים – לומדים קלוד"
  var nm = slug === 'claude' ? 'גילעד רחמים – לומדים קלוד' : CFG.OWNER_NAME;
  deliver_({ to: email, subject: subject, htmlBody: html, body: toText(html), name: nm, replyTo: replyTo || SENDER_FROM });
}

// 12 הפרומפטים (מתנת Claude) – מועתקים מדף קבוצת Claude באתר
var CLAUDE_PROMPTS = [
  ['להתחיל נכון', ['אני רוצה לבנות [מה]. לפני שאתה כותב קוד, שאל אותי עד 5 שאלות שיעזרו לך להבין מה אני צריך.', 'תכתוב תוכנית בנקודות לבניית [כלי], בלי קוד. מה הצעדים לפי הסדר ומה הכי מסוכן שיישבר?', 'תציע לי את הגרסה הכי קטנה של [כלי] שאפשר לבנות בשעה: קלט אחד, פלט אחד.', 'תבנה לי דף HTML אחד בעברית מימין לשמאל שעושה [פעולה]. קובץ יחיד, בלי התקנות.']],
  ['כשמשהו נשבר', ['קיבלתי את השגיאה הזו: [הדבק כמו שהיא]. הסבר מה קרה בשפה פשוטה, ותתקן.', 'זה עבד אתמול ועכשיו לא. מה שינינו מאז? תציע 3 סיבות אפשריות לפי סדר סבירות.', 'הדף נראה רע בטלפון. תתאים אותו למסך צר בלי לשבור את המחשב.']],
  ['לשפר ולבדוק', ['מה יקרה אם המשתמש יכניס טקסט ריק, מספר שלילי או תו מוזר? תטפל בזה.', 'תבדוק אם יש כאן מידע פרטי (סיסמה, מפתח, טלפון) שלא כדאי שיעלה לאינטרנט.']],
  ['לעבוד חכם', ['לפני שתשנה משהו, תסביר מה אתה מתכוון לשנות ולמה, ותחכה לאישור שלי.', 'תסכם לי בחמש שורות מה עשינו עד עכשיו ומה נשאר, כדי שאמשיך מחר.', 'תבדוק את עצמך: איפה אתה לא בטוח בתשובה שנתת, ומה כדאי לי לאמת בנפרד?']]
];

// ---------- מייל המתנה (יוצא מיד) ----------
var GIFT_HEAD = {
  'roe': ['המתנות לרואי חשבון, כמו שביקשתם', 'המתנות לרואי חשבון, מוכנות. הכל בחינם ואפשר להעביר ללקוחות כמו שהוא:'],
  'orchei-din': ['המתנות לעורכי דין, כמו שביקשתם', 'המתנות לעורכי דין, מוכנות. מידע כללי ולא ייעוץ משפטי, והכלים בחינם:'],
  'esek': ['המתנות לבעלי עסקים, כמו שביקשתם', 'המתנות לעסק שלכם, מוכנות. הכל בחינם, בלי הרשמה:'],
  'mohel-kurs': ['מפת הדרך למוהל, כמו שביקשתם', 'מפת הדרך "איך נהיים מוהל", מוכנה. אפשר להוריד ולשמור:'],
  'claude': ['12 ההנחיות (פרומפטים) ל-Claude, כמו שביקשתם', 'הנה 12 ההנחיות (פרומפטים). מעתיקים, מחליפים את מה שבסוגריים מרובעים, ומדביקים:'],
  'kelim': ['10 הכלים החינמיים, כמו שביקשתם', 'הנה עשרת הכלים הכי שימושיים באתר, מסודרים לפי תחום. הכל בחינם ובלי הרשמה:']
};
function sendGiftEmail(name, email, token, consent, slug, asked) {
  if (slug === PARASHA_SLUG) { sendParashaGift_(name, email, token, consent, asked); return; }
  if (slug === SIPUR_SLUG) { sendSipurGift_(name, email, token, consent); return; }
  if (slug === SHEELOT_SLUG) { sendSheelotGift_(name, email, token, consent); return; }
  var m = MATANA[slug], h = GIFT_HEAD[slug];
  if (!m || !h) { log('מתנה: דף לא מוכר ' + slug); return; }
  var inner = gHello(name) + ',<br><br>תודה שביקשתם. ' + h[1] + '<br><br>';
  if (slug === 'claude') {
    CLAUDE_PROMPTS.forEach(function (g) {
      inner += '<b>' + g[0] + '</b><br>' + g[1].map(function (t) { return '<div style="background:#f6f2e7;border-radius:8px;padding:8px 12px;margin:6px 0;font-size:15px">' + esc(t) + '</div>'; }).join('') + '<br>';
    });
    inner += 'ועוד: ' + link('/claude-kvutza/', 'הדף עם כל ההנחיות', 'G0') + '<br><br>';
  } else {
    inner += m.gifts.map(function (g) { return '• ' + link(g[1], g[0], 'G0') + (g[2] ? ' – ' + g[2].replace(/גם כקובץ PDF להדפסה: (\/\S+)/, function (x, u) { return 'וגם ' + link(u, 'כקובץ PDF להדפסה', 'G0'); }) : ''); }).join('<br>') + '<br><br>';
    if (slug === 'kelim') inner += link('/matana/kelim/asara/', 'כל עשרת הכלים בדף אחד, לשמירה', 'G0') + '<br><br>';
  }
  inner += 'שאלה, או משהו שחסר לכם? פשוט ענו למייל הזה, או ' + link('https://wa.me/' + CFG.WA_INTL + '?text=' + encodeURIComponent('שלום גילעד רחמים, קיבלתי את המתנה. '), 'כתבו לי בווטסאפ') + '.<br><br>' +
    (consent === 'כן' ? '<b>מחר:</b> הדרכה קצרה על ' + (slug === 'claude' ? 'הנחיה (פרומפט) אחת, איך משתמשים בה נכון' : slug === 'mohel-kurs' ? 'שלב אחד בדרך' : 'כלי אחד, איך מפעילים אותו בשלושה צעדים') + ', עם קישורים לעוד שתיים. אחר כך, מדי כמה ימים, טיפ או הצעה. אפשר להפסיק בכל רגע.<br><br>' : '') +
    'בברכה,<br>גילעד רחמים' + (bridgeOn_() ? REPLY_ASK : '');
  giftSend(email, h[0], wrapGift(inner, consent === 'כן' ? unsubLink(token) : '', slug), slug, bridgeOn_() ? SENDER_FROM : '');
}

// ---------- סדרת המיילים לדפי המתנה ----------
// טיפ + כלי חינמי: שלבים G1 (יום 2) ו-G4 (יום 10) לכל דף
var GIFT_VALUE = {
  'roe': {
    G1: ['סוף חודש: רשימת מסמכים אחת ללקוחות', 'רוב האיחורים אצל רואי חשבון הם לא חוסר רצון של הלקוח, אלא שהוא לא יודע בדיוק מה לשלוח. רשימה קצרה וקבועה, ששולחים בתחילת כל חודש (חשבוניות הכנסה והוצאה, דפי בנק, אישורי ניכוי במקור), חוסכת את רוב ההתכתבות.', '/kelim/mismachim-leroe-cheshbon/', 'המסמכים שכל לקוח צריך להביא (להדפסה ולשליחה)'],
    G4: ['הכלי שהלקוחות שלכם ישמחו לקבל: מקדמות', 'לקוח שרואה בעצמו כמה מקדמות הוא משלם ולמה, שואל פחות בטלפון. אפשר לשלוח לו את הקישור לפני השיחה, והוא מגיע עם המספרים.', '/kelim/cheshbon/mikdamot/', 'מחשבון המקדמות']
  },
  'orchei-din': {
    G1: ['מה כדאי לעובד לדעת לפני שהוא שואל', 'מידע כללי, לא ייעוץ משפטי. כמעט כל שאלה על זכויות בסיום עבודה מתחילה בשלוש עובדות: תאריך תחילת העבודה, תאריך הסיום, והשכר האחרון. כשהלקוח מביא אותן כבר בפנייה הראשונה, שיחת הייעוץ הראשונה נעשית מדויקת הרבה יותר.', '/kelim/mah-magia-leoved-sheputar/', 'מה מגיע לעובד שהתפטר או פוטר (דף להדפסה)'],
    G4: ['שני חישובים שלקוחות שואלים כל הזמן', 'מידע כללי, לא ייעוץ משפטי. הודעה מוקדמת ושעות נוספות הן שתי השאלות הנפוצות ביותר. כלי חישוב שהלקוח יכול להפעיל בעצמו לפני הפגישה חוסך זמן לשניכם.', '/kesef/hodaa-mukdemet/', 'מחשבון הודעה מוקדמת']
  },
  'esek': {
    G1: ['שלט QR על הדלפק, והלקוח בווטסאפ', 'הלקוח כבר מחזיק טלפון ביד. QR על הדלפק, על הכרטיס ועל החשבונית שפותח צ׳אט ישר אליכם הופך מבט מזדמן לפנייה, בלי להקליד מספר.', '/esek/qr/', 'יוצר קוד QR לעסק'],
    G4: ['מבצע בדף אחד שמשתפים בווטסאפ', 'מבצע שנשלח כדף יפה עם כפתור, ולא כהודעת טקסט ארוכה, נקרא ומשותף הרבה יותר. אפשר להכין אחד תוך כמה דקות.', '/esek/mivtza/', 'יוצר דף מבצע']
  },
  'mohel-kurs': {
    G1: ['הצעד הראשון: לשוחח עם מוהל ותיק', 'לפני כל לימוד, שווה לשוחח עם מוהל אחד שעבר את הדרך ולשאול אותו איך נראה יום עבודה אמיתי. כל הכלים שבניתי למוהלים פתוחים לכם בחינם, ואפשר להתחיל להכיר אותם מהיום.', '/kodesh/mohalim/', 'הכלים בחינם למוהלים'],
    G4: ['הורים בוחרים מוהל שהם סומכים עליו', 'הורים לא מתחרים על מחיר אלא על אמון. שיחה חמה לפני הברית וטלפון אחריה בונים אותו. הכרטיס הדיגיטלי למוהלים חוסך את כל החיפוש.', '/kodesh/kartis-mohel/', 'הכרטיס הדיגיטלי למוהלים']
  },
  'claude': {
    G1: ['ההנחיה (פרומפט) האחת שמשנה את התוצאה: "שאל אותי קודם"', 'ההבדל הכי גדול בין תוצאה בינונית לתוצאה טובה היא לא ההנחיה המושלמת, אלא שהוא שואל אתכם קודם. תנסו: "אני רוצה לבנות [מה]. לפני שאתה כותב קוד, שאל אותי עד 5 שאלות שיעזרו לך להבין מה אני צריך." שלוש דקות של שאלות חוסכות שעה של תיקונים.', '/claude-kvutza/', 'כל ההנחיות והקבוצה'],
    G4: ['תבקשו ממנו לבדוק את עצמו', 'Claude יכול לטעות בביטחון מלא. אחרי כל תשובה חשובה כתבו: "תבדוק את עצמך: איפה אתה לא בטוח בתשובה שנתת, ומה כדאי לי לאמת בנפרד?" זה לוקח עשר שניות והופך אותו לשותף זהיר יותר.', '/claude-kvutza/', 'עוד הנחיות לעבודה חכמה']
  },
  'kelim': {
    G1: ['הכלי שחוסך הכי הרבה זמן: תמלול', 'הקלטה של שיחה, שיעור או הודעה קולית הופכת לטקסט בכמה דקות. אחר כך אפשר לחפש בה מילה, להעתיק ציטוט או לשלוח סיכום. בחינם ובלי הרשמה.', '/kelim/tamlul/', 'תמלול הקלטה לטקסט'],
    G4: ['מייל שנשמע כמו שרציתם לכתוב', 'לפעמים הכי קשה זה הנוסח. הכלי הזה מקבל כמה מילים ומחזיר מייל מסודר, בטון שתבחרו.', '/kelim/tochen/mail/', 'ניסוח מייל']
  }
};
var TUT = {"claude": {"G1": {"subj": ["יום 1: הנה ההנחיה שחוסכת שעה של תיקונים", "לפני שClaude כותב – שיִשאל אתכם", "הדרכה קצרה: \"שאל אותי קודם\""], "pre": "שלושה צעדים, חמש דקות, ותוצאה הרבה יותר מדויקת", "intro": "היום, ההנחיה (פרומפט) הראשונה מהרשימה, וגם החשובה ביותר: לבקש מ-Claude לשאול אתכם לפני שהוא מתחיל. רוב התוצאות הבינוניות נולדות מזה שהוא ניחש מה רציתם.", "steps": ["פותחים שיחה חדשה ב-Claude.", "מדביקים: \"אני רוצה לבנות [מה]. לפני שאתה כותב קוד, שאל אותי עד 5 שאלות שיעזרו לך להבין מה אני צריך.\" ומחליפים את [מה] במה שאתם רוצים.", "עונים על השאלות שלו בקצרה, ורק אז כותבים: \"עכשיו תבנה\"."], "ex": "\"אני רוצה לבנות רשימת קניות שמתחלקת בין בני הבית\". Claude ישאל כמה אנשים, האם מהטלפון, והאם צריך לסמן מה נקנה, ויבנה בדיוק את זה.", "url": "/claude-kvutza/", "cta": "לפתוח את כל ההנחיות"}, "T2": {"subj": ["משהו נשבר? ככה מתקנים עם Claude", "שגיאה? זו ההנחיה", "\"זה עבד אתמול\" – ואיך מתקנים"], "pre": "להדביק את השגיאה כמו שהיא, ולקבל הסבר בשפה פשוטה", "intro": "היום, הרגע שכולם נתקעים בו: משהו הפסיק לעבוד. לא צריך להבין את השגיאה, רק להעביר אותה ל-Claude נכון.", "steps": ["מעתיקים את הודעת השגיאה בדיוק כמו שהיא, בלי לקצר.", "כותבים: \"קיבלתי את השגיאה הזו: [הדבק כמו שהיא]. הסבר מה קרה בשפה פשוטה, ותתקן.\"", "אם עבד ופתאום לא: \"זה עבד אתמול ועכשיו לא. מה שינינו מאז? תציע 3 סיבות אפשריות לפי סדר סבירות.\""], "ex": "דף שנראה טוב במחשב ושבור בטלפון: \"הדף נראה רע בטלפון. תתאים אותו למסך צר בלי לשבור את המחשב.\"", "url": "/claude-kvutza/", "cta": "לפתוח את הנחיות התיקון"}, "T3": {"subj": ["שני הרגלים שחוסכים סבבי תיקונים", "שתי שורות שחוסכות חצי מהעבודה", "איך ממשיכים מחר בדיוק מאיפה שעצרתם"], "pre": "לבקש הסבר לפני שינוי, וסיכום בסוף כל יום", "intro": "היום, שני הרגלים קטנים שמבדילים בין מי שנתקע לבין מי שמתקדם: לאשר לפני שינוי, ולסכם לפני שהולכים.", "steps": ["לפני כל שינוי גדול: \"לפני שתשנה משהו, תסביר מה אתה מתכוון לשנות ולמה, ותחכה לאישור שלי.\"", "בסוף העבודה: \"תסכם לי בחמש שורות מה עשינו עד עכשיו ומה נשאר, כדי שאמשיך מחר.\"", "שומרים את הסיכום, ומחר מדביקים אותו בשיחה חדשה כהודעה הראשונה."], "ex": "ביקשתם \"לשפר את העיצוב\"? עם השורה הראשונה Claude יגיד קודם מה הוא מתכנן, ותוכלו לעצור אותו לפני שהוא משנה את מה שכבר אהבתם.", "url": "/claude-kvutza/", "cta": "לפתוח את הנחיות העבודה החכמה"}}, "mohel-kurs": {"G1": {"subj": ["יום 1: איך קוראים את מפת הדרך", "מאיפה מתחילים? מהשלב הראשון במפה", "שלוש שאלות לפני שמתחילים ללמוד"], "pre": "לשמור את הקובץ, לקרוא את שלב 1, ולסמן איפה אתם", "intro": "תודה שהורדתם את מפת הדרך. היום רק צעד אחד, בנחת: להבין איפה אתם עומדים בדרך, לפני שמחליטים על כל לימוד.", "steps": ["שומרים את הקובץ בטלפון, כדי שיהיה תמיד בהישג יד.", "קוראים את \"שלב 1: להבין מה המקצוע באמת\", ועונים לעצמכם בכנות על השאלות שבו.", "מסמנים באיזה מששת השלבים אתם נמצאים היום. זו נקודת ההתחלה שלכם."], "ex": "מי שעדיין לא ראה ברית מקרוב, מתחיל משלב 1 ומשיחה עם מוהל ותיק. מי שכבר לומד, קופץ ישר לשלב 3.", "url": "/assets/mohel-mapat-derech.pdf", "cta": "לפתוח את מפת הדרך"}, "T2": {"subj": ["כלי העבודה שמחכים לכם כבר עכשיו", "שלב 5 במפה: הכלים מוכנים", "יומן בריתות, טופס פרטים והודעות להורים – בחינם"], "pre": "כל הכלים למוהלים בדף אחד, בלי הרשמה", "intro": "בשלב 5 של מפת הדרך כתבתי שכלי העבודה כבר מוכנים. היום שווה להכיר אותם, עוד לפני הברית הראשונה, כדי שביום האמיתי הכל יהיה מוכר.", "steps": ["פותחים את דף הכלים למוהלים.", "פותחים את \"יומן הבריתות שלי\" ורושמים ברית לדוגמה. הכל נשמר רק אצלכם.", "בכלי \"טופס פרטי הברית\" לוחצים \"להכין קישור אישי\", ורואים איך ההורים ישלחו לכם את כל הפרטים בווטסאפ."], "ex": "בדף יש גם \"הודעות החלמה להורים\" ו\"לוח בריתות מיוחדות\" לכל השנה, שימושיים מהיום הראשון.", "url": "/kodesh/mohalim/", "cta": "לפתוח את הכלים למוהלים"}, "T3": {"subj": ["כרטיס ביקור דיגיטלי, בשלוש דקות", "איך הורים ישמרו אתכם באנשי הקשר", "הכרטיס הדיגיטלי למוהל – מכינים פעם אחת"], "pre": "ממלאים פעם אחת ומקבלים קישור ותמונה עם QR", "intro": "הורים בוחרים מוהל שהם סומכים עליו, ומחפשים את הטלפון שלו ברגע שהתינוק נולד. כרטיס דיגיטלי אחד עושה את זה פשוט.", "steps": ["פותחים את \"כרטיס ביקור דיגיטלי למוהל\".", "ממלאים שם, הסמכה, טלפון ועיר. נוסחים ושורה אישית לא חובה.", "לוחצים \"ליצור את הכרטיס שלי\", ושומרים גם את התמונה עם ה-QR."], "ex": "שמים את הקישור בפרופיל הווטסאפ ובחתימה, וכל מי שמקבל אותו שומר אתכם באנשי הקשר בלחיצה.", "url": "/kodesh/kartis-mohel/", "cta": "לבנות את הכרטיס שלי"}}, "roe": {"G1": {"subj": ["יום 1: רשימת המסמכים שחוסכת לכם טלפונים", "איך לקוח מביא את כל המסמכים בפעם הראשונה", "הדרכה קצרה: מדריך המסמכים לרואה חשבון"], "pre": "מדריך מוכן לשליחה ללקוחות, עם רשימת בדיקה להדפסה", "intro": "היום, הכלי הראשון מהמתנות: מדריך \"אילו מסמכים להביא לרואה חשבון\". הוא כתוב בשביל הלקוח, כדי שיגיע מוכן ולא ישאל אתכם שוב ושוב.", "steps": ["פותחים את המדריך ועוברים על \"רשימת המסמכים לדוח השנתי של עצמאי\".", "מורידים את ה-PDF (\"להורדת המדריך כ-PDF\") או מדפיסים את רשימת הבדיקה.", "שולחים ללקוחות חדשים לפני הפגישה הראשונה, ולכולם בתחילת עונת הדוחות."], "ex": "לקוח חדש מקבל את הקישור יום לפני הפגישה, ומגיע עם דפי בנק, חשבוניות ואישורי ניכוי במקור, במקום \"אשלח לך אחר כך\".", "url": "/kelim/mismachim-leroe-cheshbon/", "cta": "לפתוח את מדריך המסמכים"}, "T2": {"subj": ["בדיקת החזר מס, בשתי דקות", "השאלה שכל לקוח שכיר שואל", "הדרכה קצרה: בדיקת החזר מס ללקוחות"], "pre": "12 שאלות קצרות, והלקוח יודע אם שווה לבדוק", "intro": "היום, כלי שאפשר לשלוח ללקוחות שכירים: \"בדיקת החזר מס\". הוא לא מחשב סכום, אלא מראה אם שווה לבדוק, ואילו מסמכים להכין.", "steps": ["פותחים את הכלי ועונים על השאלות: \"כן\", \"לא\" או \"לא בטוח\".", "רואים את התוצאה: \"שווה לבדוק\" עם הסיבות, ורשימת \"מסמכים להכין\".", "שולחים את הקישור ללקוח, והוא חוזר אליכם עם הסיבות והמסמכים מוכנים."], "ex": "לקוח שעבד אצל שני מעסיקים באותה שנה בלי תיאום מס יראה מיד \"שווה לבדוק\". התשובות נשמרות רק בטלפון שלו.", "url": "/kesef/hechzer/", "cta": "לפתוח את בדיקת ההחזר"}, "T3": {"subj": ["מקדמות ומע\"מ, בסיכום אחד ללקוח", "סיכום מע\"מ ומקדמות שנשלח בווטסאפ", "הדרכה קצרה: מחשבון מקדמות ודוח מע\"מ"], "pre": "כמה לשלם, עד מתי, וסיכום מוכן לשליחה", "intro": "היום, הכלי שחוסך הכי הרבה שיחות טלפון: מחשבון מקדמות מס הכנסה ודוח מע\"מ. הוא מראה כמה לשלם, כמה מקדמה, ועד איזה תאריך.", "steps": ["בוחרים \"לקוח אחד\", את תקופת הדיווח, ו\"חודשי\" או \"דו-חודשי\".", "ממלאים עסקאות חייבות, מע\"מ תשומות ואחוז המקדמה של הלקוח.", "לוחצים \"להעתיק סיכום ללקוח\" או \"לשלוח בווטסאפ\"."], "ex": "במשרד עם הרבה לקוחות: \"כל הלקוחות מאקסל (למשרד)\", מדביקים טבלה ולוחצים \"לחשב לכל הלקוחות\".", "url": "/kelim/cheshbon/mikdamot/", "cta": "לפתוח את מחשבון המקדמות"}}, "orchei-din": {"G1": {"subj": ["יום 1: מדריך ללקוח שפוטר, לפני הפגישה", "איך לקוח מגיע לפגישה הראשונה עם כל המסמכים", "הדרכה קצרה: מה מגיע לעובד שפוטר"], "pre": "מדריך זכויות ורשימת מסמכים, מוכן לשליחה", "intro": "מידע כללי, לא ייעוץ משפטי. היום, הכלי הראשון מהמתנות: מדריך \"מה מגיע לעובד שפוטר\", עם רשימת מסמכים לפגישה עם עורך דין.", "steps": ["פותחים את המדריך ועוברים על \"רשימת מסמכים להביא לפגישה עם עורך דין\".", "מורידים את ה-PDF (\"להורדת המדריך כ-PDF\").", "שולחים ללקוח כשהוא קובע פגישה, כדי שיגיע עם תלושים, מכתב פיטורים וחוזה."], "ex": "בדף יש גם \"לפני שחותמים: 4 כללים פשוטים\", שכדאי שהלקוח יקרא עוד לפני שהוא חותם על משהו.", "url": "/kelim/mah-magia-leoved-sheputar/", "cta": "לפתוח את המדריך"}, "T2": {"subj": ["מחשבון זכויות בפיטורין, בעמוד אחד", "פיצויים, הודעה מוקדמת, חופשה והבראה – יחד", "הדרכה קצרה: מחשבון זכויות בפיטורין"], "pre": "תאריכים ושכר, והתוצאה מתעדכנת תוך כדי מילוי", "intro": "מידע כללי, לא ייעוץ משפטי. היום, מחשבון שמראה בעמוד אחד פיצויי פיטורין, הודעה מוקדמת, פדיון חופשה ודמי הבראה.", "steps": ["בוחרים \"איך הסתיימה העבודה?\": פוטרתי, התפטרתי בדין מפוטר, או התפטרות רגילה.", "ממלאים תאריך תחילה, יום עבודה אחרון ושכר חודשי ברוטו אחרון.", "מוסיפים אם יש סעיף 14 וימי חופשה שנוצלו, והסכום הכולל מופיע מיד."], "ex": "לקוח ממלא לפני הפגישה ומגיע עם הערכה כללית, כך שהשיחה מתחילה מהשאלות החשובות. החישוב נעשה בדפדפן שלו.", "url": "/kesef/zchuyot-pitorin/", "cta": "לפתוח את מחשבון הזכויות"}, "T3": {"subj": ["פיצויי פיטורין, גם לשכר שעתי ומשתנה", "החישוב שמראה איך הגיע לכל מספר", "הדרכה קצרה: מחשבון פיצויי פיטורין"], "pre": "לעובד חודשי, שעתי או בשכר משתנה, עם הסבר לכל שלב", "intro": "מידע כללי, לא ייעוץ משפטי. היום, מחשבון פיצויי פיטורין מפורט: הוא מראה איך חושב כל שלב, ומתאים גם לשכר שעתי ולשכר משתנה.", "steps": ["ממלאים \"איך הסתיימה העבודה?\" ואת התאריכים.", "בוחרים \"איך משולם השכר?\": חודשי קבוע, לפי שעות, או משתנה (ממוצע 12 חודשים).", "מסמנים אם היקף המשרה השתנה ומתי התחילו הפרשות סעיף 14, וקוראים את פירוט החישוב."], "ex": "עובד שעתי שעבר מחצי משרה למשרה מלאה: מסמנים \"היקף המשרה השתנה\", והחישוב מתחשב בזה. שום מספר לא נשלח לשרת.", "url": "/kesef/pitzuyim-pitorin/", "cta": "לפתוח את מחשבון הפיצויים"}}, "esek": {"G1": {"subj": ["יום 1: תפריט דיגיטלי עם QR, בעשר דקות", "התפריט שלכם בקישור אחד ובקוד על השולחן", "הדרכה קצרה: תפריט דיגיטלי ו-QR"], "pre": "מקלידים מנות ומחירים, ומקבלים קישור וקוד להדפסה", "intro": "היום, הכלי הראשון מהמתנות: תפריט דיגיטלי. מקלידים מנות ומחירים, ומקבלים תפריט בקישור, לשליחה בווטסאפ ו-QR לשולחן.", "steps": ["ממלאים \"שם העסק\", ובשדה \"המנות והמחירים\" כותבים כל מנה כך: שם - מחיר.", "מוסיפים טלפון להזמנות, כתובת ושעות פתיחה (לא חובה).", "לוחצים \"ליצור קישור ו-QR\", ואחר כך \"QR לשולחן\" להדפסה."], "ex": "רוצים לראות איך זה נראה לפני שממלאים? לוחצים \"למלא דוגמה של פיצריה\". התפריט לא נשמר אצלי: הוא יושב בתוך הקישור.", "url": "/esek/tafrit/", "cta": "לבנות את התפריט"}, "T2": {"subj": ["קוד QR מעוצב, עם הלוגו של העסק", "QR לווטסאפ, לוויפיי או לקישור – עם כותרת", "הדרכה קצרה: יצירת קוד QR מעוצב"], "pre": "בוחרים סוג, מוסיפים לוגו וכותרת, ומדפיסים", "intro": "היום, קוד QR מעוצב: לקוח סורק ומגיע ישר לווטסאפ שלכם, לוויפיי של העסק, או לכל קישור. הקוד לא פג, ואין הגבלה על מספר הסריקות.", "steps": ["בוחרים סוג: קישור, ווטסאפ, טלפון, וויפיי או טקסט, וממלאים את הפרטים.", "מוסיפים לוגו באמצע (לא חובה), כותרת מעל הקוד, ובוחרים עיצוב וגודל.", "לוחצים \"להדפיס\" או \"לשמור את התמונה\"."], "ex": "שלט ווטסאפ לדלפק עם הודעה מוכנה \"שלום, אשמח לפרטים\". טיפ: לסרוק פעם אחת מטלפון אחר לפני שמדפיסים הרבה.", "url": "/esek/qr/", "cta": "ליצור קוד QR"}, "T3": {"subj": ["כמה באמת עולה לכם כל מנה?", "המחיר שנשאר בכיס, לא רק המחיר בתפריט", "הדרכה קצרה: מחשבון תמחור מנה"], "pre": "רכיבים, אריזה ופחת, והמחיר הנכון למכירה", "intro": "היום, מחשבון תמחור מנה: הוא מראה כמה המנה עולה לכם, באיזה מחיר למכור אותה, וכמה נשאר בכיס.", "steps": ["כותבים \"שם המנה\", ובכל רכיב: מחיר, כמה באריזה וכמה במנה (\"+ עוד רכיב\" להוספה).", "ממלאים אריזה, פחת ואחוז עלות חומרי גלם רצוי.", "לוחצים \"לחשב את המנה\", ואפשר \"להעתיק את הסיכום\"."], "ex": "לוחצים \"למלא דוגמה של המבורגר\" ורואים את כל החישוב מוכן. הנתונים נשארים בטלפון שלכם.", "url": "/esek/tmchur-mana/", "cta": "לפתוח את מחשבון התמחור"}}, "kelim": {"G1": {"subj": ["יום 1: הנה הכלי: הקלטה שהופכת לטקסט", "תמלול הודעה קולית בפחות מדקה", "הדרכה קצרה: תמלול הקלטות בעברית"], "pre": "מעלים או מקליטים, ומקבלים טקסט לשמירה ולשליחה", "intro": "היום, הכלי שחוסך הכי הרבה זמן מתוך העשרה: תמלול הקלטות בעברית. הודעה קולית, שיחה, שיעור או סרטון הופכים לטקסט.", "steps": ["לוחצים \"לבחור קובץ מהטלפון\", או \"להקליט עכשיו\".", "בוחרים את שפת ההקלטה (עברית כברירת מחדל).", "כשהטקסט מוכן: \"להעתיק\", \"לשמור כוורד\" או \"לשלוח בווטסאפ\"."], "ex": "הודעה קולית ארוכה בווטסאפ הופכת לטקסט בפחות מדקה, ושיעור של שעה בכמה דקות. הקובץ לא נשמר בשרת.", "url": "/kelim/tamlul/", "cta": "לפתוח את התמלול"}, "T2": {"subj": ["מתרגם עם קול, גם מתמונה וממסמך", "לתרגם פסקה שלמה, לא רק מילה", "הדרכה קצרה: תרגום מאנגלית לעברית ולהפך"], "pre": "לכתוב, לדבר, לצלם או להעלות מסמך, ולשמוע את התרגום", "intro": "היום, המתרגם: מאנגלית לעברית ולהפך, ומעוד 20 שפות. אפשר לכתוב, לדבר, לצלם או להעלות מסמך.", "steps": ["בוחרים \"מתרגמים מ\" ו\"מתרגמים ל\".", "כותבים טקסט, או לוחצים \"לדבר\", \"תמונה\" או \"מסמך\".", "לוחצים \"לתרגם\", ואז \"להקריא\" או \"להעתיק\"."], "ex": "מכתב באנגלית מהבנק: מצלמים אותו עם \"תמונה\" ומקבלים עברית. ב\"מצב שיחה\" אפשר לדבר עם מי שלא מדבר עברית.", "url": "/kelim/tochen/tirgum/", "cta": "לפתוח את המתרגם"}, "T3": {"subj": ["מסמך שמקריאים לכם בקול אנושי", "להקשיב ל-PDF במקום לקרוא אותו", "הדרכה קצרה: הקראת טקסט בעברית"], "pre": "מעלים PDF או Word, ומקבלים הקראה וקובץ MP3", "intro": "היום, הקראת טקסט בעברית בקול אנושי: מעלים מסמך ומקשיבים לו בדרך, בהליכה או בעיניים עייפות.", "steps": ["לוחצים \"להעלות קובץ PDF או Word\", או מדביקים טקסט.", "בוחרים קול של גבר או של אישה, והקראה מלאה או סקירה קצרה.", "לוחצים \"המר לקובץ קול\", ואפשר \"להוריד כקובץ MP3\"."], "ex": "חוזר ארוך מבית הספר הופך לקובץ קול של כמה דקות. רק PDF עם טקסט עובד (לא סרוק), ולא כדאי להעלות מסמך סודי.", "url": "/kelim/tochen/hakraa/", "cta": "לפתוח את ההקראה"}}};
var DAILY = {"teaser_days": ["D1", "D3", "D6", "D9", "D11", "D13"], "plan": {"claude": [["tut", "G1"], ["tut", "T2"], ["tut", "T3"], ["offer", "G2"], ["value", "G4"], ["new", "D6"], ["story", ""], ["offer", "G3"], ["new", "D9"], ["ask", ""], ["new", "D11"], ["new", "D12"], ["new", "D13"], ["offer", "G5"]], "kelim": [["tut", "G1"], ["tut", "T2"], ["tut", "T3"], ["offer", "G2"], ["value", "G4"], ["new", "D6"], ["story", ""], ["offer", "G3"], ["new", "D9"], ["ask", ""], ["new", "D11"], ["new", "D12"], ["new", "D13"], ["offer", "G5"]], "esek": [["tut", "G1"], ["tut", "T2"], ["tut", "T3"], ["offer", "G2"], ["value", "G1"], ["new", "D6"], ["story", ""], ["offer", "G3"], ["value", "G4"], ["ask", ""], ["new", "D11"], ["group", ""], ["new", "D13"], ["offer", "G5"]], "roe": [["tut", "G1"], ["tut", "T2"], ["tut", "T3"], ["offer", "G2"], ["value", "G1"], ["new", "D6"], ["story", ""], ["offer", "G3"], ["new", "D9"], ["ask", ""], ["new", "D11"], ["group", ""], ["new", "D13"], ["offer", "G5"]], "orchei-din": [["tut", "G1"], ["tut", "T2"], ["tut", "T3"], ["offer", "G2"], ["value", "G1"], ["value", "G4"], ["story", ""], ["offer", "G3"], ["new", "D9"], ["ask", ""], ["new", "D11"], ["group", ""], ["new", "D13"], ["offer", "G5"]], "mohel-kurs": [["tut", "G1"], ["tut", "T2"], ["tut", "T3"], ["value", "G1"], ["offer", "G2"], ["value", "G4"], ["story", ""], ["new", "D8"], ["offer", "G3"], ["ask", ""], ["new", "D11"], ["new", "D12"], ["new", "D13"], ["offer", "G5"]]}, "ask": {"claude": ["מה אתם רוצים לבנות?", "ענו במשפט אחד: מה הייתם רוצים לבנות עם Claude? כלי לעבודה, משהו לבית, רעיון שמחכה כבר הרבה זמן. אני קורא כל תשובה בעצמי, ושולח בחזרה הנחיית פתיחה (פרומפט) שמתאימה בדיוק לזה.", "שלום גילעד רחמים, הייתי רוצה לבנות: "], "kelim": ["איזה כלי חסר לכם?", "אני בונה כלים חינמיים לפי מה שאנשים צריכים בפועל. איזה כלי היה חוסך לכם הכי הרבה זמן ביום-יום? ענו למייל הזה בשורה אחת, ואם אפשר, אבנה אותו.", "שלום גילעד רחמים, הכלי שחסר לי הוא: "], "esek": ["איזה כלי חסר לעסק?", "אני בונה כלים חינמיים לפי מה שעסקים צריכים בפועל. איזה כלי היה חוסך לכם הכי הרבה זמן בעסק? ענו למייל הזה בשורה אחת, ואם אפשר, אבנה אותו.", "שלום גילעד רחמים, הכלי שחסר לעסק שלי הוא: "], "roe": ["איזה כלי חסר למשרד?", "אני בונה כלים חינמיים לפי מה שמשרדים צריכים בפועל. איזה כלי היה חוסך לכם הכי הרבה שיחות טלפון עם לקוחות? ענו למייל הזה בשורה אחת, ואם אפשר, אבנה אותו.", "שלום גילעד רחמים, הכלי שחסר למשרד שלי הוא: "], "orchei-din": ["איזה כלי חסר למשרד?", "אני בונה כלים חינמיים לפי מה שמשרדים צריכים בפועל. איזה חישוב או מסמך לקוחות שואלים עליו שוב ושוב? ענו למייל הזה בשורה אחת, ואם אפשר, אבנה כלי בשבילו.", "שלום גילעד רחמים, הכלי שחסר למשרד שלי הוא: "], "mohel-kurs": ["מה הכי מעכב אתכם בדרך?", "שאלה אחת, ואני באמת רוצה לדעת: מה הכי מעכב אתכם בדרך להיות מוהלים? זמן, לימוד, ליווי מעשי, או משהו אחר? ענו למייל הזה במשפט אחד. אני קורא כל תשובה בעצמי.", "שלום גילעד רחמים, מה שהכי מעכב אותי בדרך הוא: "]}, "story": {"default": ["למה אני שולח לכם את כל זה בחינם", "היום בלי טיפ, רק כמה מילים עליי.<br><br>אני הלום קרב. נפצעתי במלחמה, ומאז אני מתמודד עם זה כל יום: הריכוז, הזיכרון, דברים פשוטים שפתאום נהיים קשים. אני לא מתבייש בזה. ככה גם גיליתי כמה כלי אחד פשוט יכול להחזיר לבן אדם את היום שלו: תמלול במקום לזכור הכול, תזכורת, טופס שממלא את עצמו.<br><br>מזה נולד מיזם הכלים של גילעד רחמים: מאות כלים בעברית, בחינם, בלי הגבלה, בלי הרשמה, בלי פרסומות. מה שעזר לי, אני רוצה שיהיה נגיש לכולם. כל כלי נולד מבעיה אמיתית של מישהו.", "/kelim/", "לכל הכלים באתר"], "claude": ["למה אני שולח לכם את כל זה בחינם", "היום בלי טיפ, רק כמה מילים עליי.<br><br>אני הלום קרב. נפצעתי במלחמה, ומאז אני מתמודד עם זה כל יום: הריכוז, הזיכרון, דברים פשוטים שפתאום נהיים קשים. אני לא מתבייש בזה. ככה גם גיליתי כמה כלי אחד פשוט יכול להחזיר לבן אדם את היום שלו: תמלול במקום לזכור הכול, תזכורת, טופס שממלא את עצמו.<br><br>מזה נולד מיזם הכלים של גילעד רחמים: מאות כלים בעברית, בחינם, בלי הגבלה, בלי הרשמה, בלי פרסומות. מה שעזר לי, אני רוצה שיהיה נגיש לכולם. את הכלים האלה בניתי בעזרת Claude, עם אותן הנחיות (פרומפטים) ששלחתי לכם השבוע.", "/kelim/", "לראות מה אפשר לבנות"], "mohel-kurs": ["למה אני שולח לכם את כל זה", "היום בלי טיפ, רק כמה מילים עליי.<br><br>אני מוהל מוסמך, ואני גם הלום קרב. נפצעתי במלחמה, ומאז אני מתמודד עם זה כל יום: הריכוז, הזיכרון, דברים פשוטים שפתאום נהיים קשים. אני לא מתבייש בזה.<br><br>מזה נולד גם מיזם הכלים: כרטיס המוהל, טופס הברית, דפי התפילה, ועוד מאות כלים בחינם. מה שעזר לי, אני רוצה שיהיה נגיש לכולם. כל מה ששלחתי לכם השבוע נבנה כדי שמוהל בתחילת הדרך לא יצטרך להמציא הכול לבד.", "/kodesh/mohalim/", "לכל כלי המוהל"]}, "new": {"claude": {"D6": {"subj": "תנו לו דוגמה, לא הסבר", "pre": "דוגמה אחת שווה עשר שורות הסבר", "intro": "היום, הטריק שחוסך הכי הרבה סבבי תיקון: במקום להסביר ל-Claude מה אתם רוצים, תראו לו.", "steps": ["מוצאים דוגמה של מה שאתם רוצים: הודעה שאהבתם, טבלה, דף.", "מדביקים וכותבים: \"זו דוגמה למה שאני רוצה. תכין לי משהו באותו סגנון, על [הנושא שלכם].\"", "אם משהו לא מדויק, מצביעים על החלק: \"את זה כמו בדוגמה, ואת זה תשנה ל...\""], "ex": "מדביקים הזמנה לאירוע שאהבתם וכותבים \"אותו סגנון, להזמנה לבר המצווה של יוסף\". ההבדל מורגש כבר בניסיון הראשון.", "url": "/claude-kvutza/", "cta": "לכל ההנחיות", "ps": "group"}, "D9": {"subj": "לכתוב פעם אחת מי אתם, ולא לחזור על זה", "pre": "הוראות קבועות: Claude זוכר איך לענות לכם", "intro": "היום, הרגל שחוסך הקלדה בכל שיחה: הוראות קבועות. כותבים פעם אחת מי אתם ואיך אתם אוהבים לקבל תשובות, וכל שיחה מתחילה משם.", "steps": ["ב-claude.ai פותחים פרויקט (Project) חדש לנושא אחד, למשל \"העסק\" או \"הלימודים\".", "בהוראות של הפרויקט כותבים: \"אני [מי אתם]. תענה בעברית פשוטה וקצרה, ושאל אותי לפני שאתה מניח משהו.\"", "מעכשיו פותחים שיחות בתוך הפרויקט, והן כבר יודעות את זה."], "ex": "מורה כותבת פעם אחת \"אני מורה לכיתה ד', הדפים צריכים להתאים להדפסה בשחור-לבן\", ומאז כל דף עבודה יוצא מוכן להדפסה.", "url": "/claude-kvutza/", "cta": "לכל ההנחיות"}, "D11": {"subj": "הכלי הראשון שלכם, בחצי שעה", "pre": "הנחיה (פרומפט) מלאה להעתקה: רשימת קניות לכל הבית", "intro": "היום בונים משהו אמיתי מההתחלה ועד הסוף: רשימת קניות שכל בני הבית מוסיפים אליה מהטלפון.", "how": "להעתיק כמו שזה:", "steps": ["\"אני רוצה לבנות רשימת קניות לבית, בעברית, שנפתחת בטלפון. לפני שאתה מתחיל, שאל אותי עד 5 שאלות. אחר כך תבנה דף אחד, עם כפתור להוספת מוצר, סימון 'נקנה' וניקוי הרשימה.\"", "עונים על השאלות שלו בקצרה, וכותבים \"עכשיו תבנה\".", "משהו לא עובד? חוזרים להנחיה של יום 2: מדביקים את השגיאה כמו שהיא."], "url": "/claude-kvutza/", "cta": "לכל ההנחיות", "ps": "group"}, "D12": {"subj": "בניתם משהו? ככה משתפים אותו", "pre": "מקישור אחד בווטסאפ ועד משוב אמיתי", "intro": "כלי שאף אחד לא רואה לא עוזר לאף אחד. היום, איך הופכים את מה שבניתם למשהו שאחרים משתמשים בו.", "steps": ["מבקשים מ-Claude: \"תתאים את זה לדף אחד שעובד טוב בטלפון, עם כותרת והסבר קצר למעלה.\"", "משתמשים באפשרות השיתוף של התוצר ב-claude.ai, ומקבלים קישור.", "שולחים בווטסאפ לשלושה אנשים ושואלים: \"מה הייתם משנים?\". התשובות שלהם הן הסבב הבא."], "ex": "רשימת הקניות מאתמול, בקבוצת המשפחה: תוך יום כבר תדעו מה חסר בה.", "url": "/claude-kvutza/", "cta": "לכל ההנחיות"}, "D13": {"subj": "חמש טעויות שעולות שעות", "pre": "ואיך לעקוף כל אחת מהן במשפט אחד", "intro": "היום, חמש הטעויות שאני רואה הכי הרבה אצל מי שמתחיל, ואיך לעקוף כל אחת.", "how": "חמש טעויות:", "steps": ["<b>שיחה אחת ארוכה מדי.</b> אחרי הרבה סבבים הוא מתבלבל. מבקשים סיכום (יום 3) ופותחים שיחה חדשה.", "<b>בקשה מעורפלת.</b> \"תשפר את זה\" במקום \"תגדיל את הכפתור ותשנה את הצבע לכחול\".", "<b>תיקון בלי השגיאה.</b> תמיד מדביקים את השגיאה כמו שהיא (יום 2).", "<b>שינוי גדול בלי אישור.</b> \"תסביר מה אתה מתכוון לשנות, ותחכה לאישור שלי\".", "<b>לא לבדוק.</b> \"תבדוק את עצמך: איפה אתה לא בטוח?\" (יום 5)."], "url": "/claude-kvutza/", "cta": "לכל ההנחיות", "ps": "group"}}, "kelim": {"D6": {"subj": "תמונה ישנה שמתחילה לזוז", "pre": "מתנה מרגשת לסבא ולסבתא, בדקה אחת", "intro": "יש לכם תמונה ישנה של סבא וסבתא? הכלי של היום הופך אותה לסרטון קצר: מחייכים, מנופפים לשלום, נכנסים פנימה לתמונה.", "steps": ["לוחצים \"לבחור תמונה\" ומעלים תמונה ברורה (אפשר לצלם תמונה מודפסת, ישר ובאור טוב).", "בוחרים תנועה ואווירה, ואם רוצים, גם כיתוב בסוף.", "לוחצים \"ליצור את הסרטון\", ואחר כך \"לשתף בווטסאפ\" או \"לשמור את הסרטון\"."], "ex": "תמונת חתונה ישנה בשחור-לבן שהופכת לרגע חי. בדרך כלל זו ההודעה עם הכי הרבה תגובות בקבוצת המשפחה.", "url": "/kelim/tochen/chaye/", "cta": "להנפיש תמונה"}, "D9": {"subj": "לחתום על טופס, ישר מהטלפון", "pre": "בלי להדפיס, בלי לסרוק, בלי לחפש מדפסת", "intro": "בית הספר, הבנק, בעל הדירה: כולם שולחים PDF ומבקשים \"למלא ולחתום\". היום עושים את זה מהטלפון, בלי מדפסת.", "steps": ["לוחצים \"לבחור קובץ PDF\" ובוחרים את הטופס.", "מוסיפים טקסט, תאריך, וי, ובסוף \"חתימה\": מציירים באצבע או כותבים את השם.", "לוחצים \"לשמור PDF חתום\" או \"לשלוח\" ישר לווטסאפ או למייל."], "ex": "טופס אישור לטיול השנתי שהגיע בקבוצת ההורים: פותחים, חותמים, שולחים בחזרה. דקה וחצי.", "url": "/kelim/machshev/chatima/", "cta": "לחתום על PDF", "ps": "cheap"}, "D11": {"subj": "שלוש שורות בתלוש שכדאי לבדוק כל חודש", "pre": "ברוטו, נטו ופנסיה: האם הכול מסתדר", "intro": "רוב האנשים מסתכלים בתלוש רק על השורה התחתונה. היום, בדיקת תלוש שעוברת על החשבון ומראה אם משהו לא מסתדר.", "steps": ["בוחרים משרה מלאה, חלקית או לפי שעה.", "מעתיקים מהתלוש את הברוטו (\"סך הכל תשלומים\"), את הנטו ואת ההפרשות לפנסיה. יש PDF? אפשר לנסות למלא ממנו.", "קוראים את הבדיקה, ושומרים את החודש כדי להשוות לחודש הבא."], "ex": "מי שהתחיל עבודה חדשה: כדאי לבדוק כבר בתלוש הראשון שההפרשה לפנסיה באמת התחילה. מידע כללי, לא ייעוץ.", "url": "/kesef/tlush/", "cta": "לבדוק את התלוש"}, "D12": {"subj": "ביקשו מכם \"לשלוח בפקס\"?", "pre": "בלי מכשיר פקס: מוצאים לאן לשלוח, ומכינים קובץ", "intro": "עדיין יש משרדים שמבקשים \"לשלוח בפקס\". הכלי של היום מקבל את מספר הפקס או את שם המשרד, מוצא לאן אפשר לשלוח בחינם, ומכין את הקובץ.", "steps": ["כותבים את מספר הפקס או את שם המשרד.", "מצלמים את המסמך עמוד אחרי עמוד, או בוחרים קובץ.", "לוחצים \"להכין קובץ לשליחה\" ושולחים בדרך שהכלי מציע."], "ex": "טופס לקופת חולים או לביטוח לאומי שביקשו בפקס: יוצא מסודר, בלי לחפש מכשיר.", "url": "/kelim/machshev/fax/", "cta": "לשלוח בלי פקס"}, "D13": {"subj": "תזכורת לתרופות, בלי להוריד אפליקציה", "pre": "גם להורים, גם עם כתב גדול והקראה בקול", "intro": "היום כלי קטן שעושה הרבה טוב: תזכורת לתרופות בטלפון, בלי להוריד אפליקציה. מתאים במיוחד להורים ולסבים.", "steps": ["כותבים מה להזכיר ובאיזו שעה, ואפשר להוסיף \"שעה אחרת\".", "לוחצים \"לשמור את התזכורת\".", "מכניסים את כל התזכורות ליומן בבת אחת, או מדפיסים לוח שבועי למקרר."], "ex": "לאמא: תזכורת בוקר וערב, כתב גדול והקראה בקול, ולוח מודפס על המקרר.", "url": "/kelim/briut/tizkorot/", "cta": "ליצור תזכורת", "ps": "cheap"}}, "esek": {"D6": {"subj": "קישור שפותח צ׳אט ווטסאפ אליכם", "pre": "קישור ו-QR שפותחים צ׳אט ישר אליכם", "intro": "כמה פניות הלכו לאיבוד כי הטלפון היה תפוס? היום, קישור לווטסאפ עם הודעה מוכנה: הלקוח סורק או לוחץ, והצ׳אט נפתח אצלו עם ההודעה שכתבתם.", "steps": ["בוחרים סוג: הזמנה, קביעת תור, הצעת מחיר או \"מהמודעה\".", "ממלאים את מספר הווטסאפ של העסק ואת ההודעה שתופיע אצל הלקוח.", "לוחצים \"ליצור קישור ו-QR\", ואחר כך \"להדפיס שלט עם QR\" לדלפק."], "ex": "מאפייה עם QR על השקית והודעה \"שלום, אשמח להזמין לשישי\". לקוחות קבועים מזמינים כבר ביום רביעי.", "url": "/esek/hazmana-vatsap/", "cta": "ליצור קישור ו-QR", "ps": "branded"}, "D11": {"subj": "איך גוגל רואה את האתר שלכם?", "pre": "בדיקת SEO בעברית, עם מה לתקן קודם", "intro": "יש לעסק אתר? היום בודקים איך גוגל רואה אותו: ציון, מה לא תקין, ומה לתקן קודם.", "steps": ["מדביקים את הכתובת של האתר או של דף מסוים.", "בוחרים \"בטלפון\" (זה מה שגוגל מדרג), ולוחצים \"לבדוק את האתר\".", "מתחילים משלושת התיקונים הראשונים ברשימה. בדרך כלל הם גם הכי פשוטים."], "ex": "דף בלי כותרת ברורה ובלי תיאור: שני תיקונים של חמש דקות, שמשנים איך העסק מופיע בחיפוש.", "url": "/esek/seo/", "cta": "לבדוק את האתר"}, "D13": {"subj": "הודעה אישית לכל לקוח, מרשימה אחת", "pre": "מאקסל לווטסאפ, עם השם של כל לקוח", "intro": "יש לכם רשימת לקוחות באקסל או בטלפון? היום שולחים לכולם הודעה, וכל אחד מקבל אותה עם השם שלו.", "steps": ["מדביקים את הרשימה מאקסל או מגוגל שיטס (שם וטלפון).", "כותבים הודעה, ושמים {שם פרטי} במקום השם.", "עוברים לקוח אחרי לקוח: ההודעה נפתחת מוכנה בווטסאפ, ורק לוחצים שליחה."], "ex": "הודעה על שעות הפתיחה בחג, עם השם של כל לקוח. הודעה פרסומית? הכלי מוסיף \"פרסומת\" ושורת הסרה, כמו שהחוק דורש.", "url": "/esek/tfutsa/", "cta": "לפתוח את רשימת התפוצה", "ps": "cheap"}}, "roe": {"D6": {"subj": "\"כמה אקבל ביד?\" – התשובה בקישור אחד", "pre": "מחשבון ברוטו-נטו לשלוח ללקוח שכיר", "intro": "מידע כללי, לא ייעוץ מקצועי. השאלה שחוזרת אצל לקוחות שכירים: \"כמה יישאר לי נטו?\". במקום לחשב בטלפון, שולחים קישור.", "steps": ["ממלאים שכר ברוטו לחודש ונקודות זיכוי.", "מוסיפים את אחוז ההפרשה לפנסיה ולקרן השתלמות.", "הלקוח רואה מס הכנסה, ביטוח לאומי ובריאות, ומה נשאר לו ביד."], "ex": "לקוח ששוקל הצעת עבודה של 15,000 ברוטו: לוחץ על הסכום המוכן ורואה מיד כמה זה בנטו.", "url": "/kesef/bruto-neto/", "cta": "למחשבון ברוטו-נטו", "ps": "cheap"}, "D9": {"subj": "דוח מע\"מ מהחשבוניות, בלי טבלה ידנית", "pre": "מצלמים חשבונית, והסיכום מוכן לאקסל", "intro": "מידע כללי, לא ייעוץ מקצועי. היום, כלי ללקוחות שמביאים חשבוניות בשקית: הם מצלמים, והכלי מסדר הכנסות, הוצאות וציוד לסיכום אחד.", "steps": ["בוחרים תקופת דיווח: חודשי או דו-חודשי.", "מוסיפים חשבוניות: מצלמים לקריאה אוטומטית, או מקלידים סכום, תאריך וספק.", "לוחצים \"לאקסל, לרואה החשבון\" או \"להעתיק סיכום\"."], "ex": "שלחו את הקישור ללקוח עצמאי לפני סוף התקופה, וקבלו ממנו קובץ אקסל מסודר במקום ערימת צילומים.", "url": "/kelim/cheshbon/doch-maam/", "cta": "לפתוח את דוח המע\"מ"}, "D11": {"subj": "לעצמאי החדש: כמה מהכסף באמת שלו", "pre": "מס הכנסה, ביטוח לאומי ונטו, לפי 2026", "intro": "מידע כללי, לא ייעוץ מקצועי. עצמאי חדש שואל תמיד אותה שאלה: \"כמה מזה באמת שלי?\". מחשבון מס עצמאי 2026 עונה בשורה אחת.", "steps": ["ממלאים רווח מהעסק לשנה (או לחודש) ונקודות זיכוי.", "מוסיפים פנסיה וקרן השתלמות, אם יש.", "לוחצים \"להעתיק את התוצאה\" ושולחים ללקוח."], "ex": "לקוח שעבר משכיר לעצמאי באמצע השנה: אפשר למלא גם משכורת כשכיר, והחישוב מתחשב בה.", "url": "/kesef/mas-atzmai/", "cta": "למחשבון מס עצמאי"}, "D13": {"subj": "נקודות זיכוי שלקוחות שוכחים לבקש", "pre": "ילדים, שחרור, תואר ומילואים, בבדיקה אחת", "intro": "מידע כללי, לא ייעוץ מקצועי. לפני הדוח השנתי, שווה שהלקוח יבדוק כמה נקודות זיכוי מגיעות לו. כאן הוא עושה את זה בעצמו.", "steps": ["בוחרים גבר או אישה, ומוסיפים את שנות הלידה של הילדים.", "ממלאים מה שרלוונטי: שחרור משירות, תואר, עלייה, ימי מילואים כלוחם.", "לוחצים \"להעתיק את התוצאה\", והלקוח שולח לכם."], "ex": "לקוח ששירת מילואים כלוחם ב-2025 וסיים תואר: שתי שורות שמשנות את החישוב.", "url": "/kesef/nekudot-zikui/", "cta": "למחשבון נקודות זיכוי", "ps": "branded"}}, "orchei-din": {"D9": {"subj": "כמה שווים ימי החופשה שנשארו", "pre": "פדיון חופשה בסיום עבודה, בחישוב אחד", "intro": "מידע כללי, לא ייעוץ משפטי. בסיום עבודה, ימי החופשה שלא נוצלו שווים כסף, והרבה עובדים לא יודעים כמה.", "steps": ["ממלאים כמה ימים בשבוע עובדים, ותאריכי תחילה וסיום.", "מוסיפים כמה ימי חופשה כבר נוצלו ואת השכר החודשי ברוטו.", "הסכום מופיע מיד."], "ex": "הלקוח ממלא לפני הפגישה ומגיע עם מספר ושאלות, במקום ניחוש.", "url": "/kesef/pidyon-chufsha/", "cta": "למחשבון פדיון חופשה", "ps": "cheap"}, "D11": {"subj": "דמי הבראה: השורה שנשכחת בגמר חשבון", "pre": "הסכום לפי ותק והיקף משרה", "intro": "מידע כללי, לא ייעוץ משפטי. בגמר חשבון, דמי ההבראה הם אחת השורות שהכי קל לשכוח. המחשבון מראה את הסכום לפי ותק והיקף משרה.", "steps": ["ממלאים תאריך תחילת עבודה ותאריך סיום (או היום).", "מוסיפים שעות עבודה בשבוע (42 = משרה מלאה), וכמה שנים כבר שולמה הבראה.", "קוראים את הסכום ואת ההסבר."], "ex": "עובד במשרה חלקית שלא קיבל הבראה בשנה האחרונה: הבדיקה לוקחת דקה.", "url": "/kesef/dmey-havraa/", "cta": "למחשבון דמי הבראה"}, "D13": {"subj": "השאלה הבאה של לקוח שפוטר: אבטלה", "pre": "כמה מקבלים וכמה ימים, לפי 2026", "intro": "מידע כללי, לא ייעוץ משפטי. מיד אחרי הפיצויים, הלקוח שואל \"וכמה אקבל מהאבטלה?\". הכלי מראה הערכה של הסכום ומספר הימים.", "steps": ["ממלאים שכר ברוטו ממוצע ב-6 החודשים האחרונים.", "מוסיפים גיל, מספר תלויים וחודשי עבודה ב-18 החודשים האחרונים.", "לוחצים \"להעתיק את התוצאה\"."], "ex": "אפשר לשלוח ללקוח חדש שלושה קישורים בהודעה אחת: זכויות בפיטורין, פיצויים ואבטלה. ככה הפגישה מתחילה מהמקום הנכון.", "url": "/kesef/dmey-avtala/", "cta": "למחשבון דמי אבטלה", "ps": "branded"}}, "mohel-kurs": {"D8": {"subj": "ההורים ממלאים, הכול מגיע אליכם בווטסאפ", "pre": "טופס פרטי הברית, בלי לרדוף אחרי פרטים", "intro": "אחד הדברים שהכי מעייפים לפני ברית: לאסוף מההורים שעת לידה, צהבת, מקום, שעה, נוסח וסנדק. היום, טופס שההורים ממלאים בעצמם.", "steps": ["פותחים את הטופס ולוחצים \"להעתיק את הקישור\".", "שולחים את הקישור להורים. הם ממלאים מהטלפון.", "ההורים לוחצים \"לשלוח למוהל בווטסאפ\", והכול מגיע אליכם מסודר."], "ex": "שעת הלידה, תוצאת הצהבת ומתי נבדקה, בהודעה אחת. בלי עשר שיחות טלפון.", "url": "/kodesh/tofes-brit/", "cta": "לפתוח את טופס הברית", "ps": "tik"}, "D11": {"subj": "כרטיס כיבודים מוכן, להורים", "pre": "כל הכיבודים והסדר, בדף אחד", "intro": "הורים מתרגשים לפני הברית, ושאלת הכיבודים מבלבלת אותם. היום, כלי שבו מתכננים את כל הכיבודים בדף אחד, ושולחים להורים כרטיס מוכן.", "steps": ["בוחרים \"אני מוהל\", ממלאים שם, טלפון ומנהג.", "ממלאים את שמות המכובדים.", "לוחצים \"לשלוח להורים קישור לכרטיס\", או מורידים PDF להדפסה."], "ex": "הורים שקיבלו כרטיס כיבודים מסודר כבר יומיים לפני, מגיעים לברית רגועים.", "url": "/kodesh/kibudim-brit/", "cta": "לפתוח את כרטיס הכיבודים"}, "D12": {"subj": "מה הורים זוכרים מהברית", "pre": "שלושה דברים קטנים שבונים חום ואמון", "intro": "הורים לא זוכרים את כל הפרטים, אבל הם זוכרים איך הרגישו. היום, שלושה דברים קטנים שיוצרים חום ואווירה טובה בברית.", "how": "שלושה דברים:", "steps": ["<b>שיחה חמה לפני.</b> להתקשר, להכיר, לשאול איך האמא מרגישה ולענות על כל שאלה בסבלנות.", "<b>רגע אישי בברית.</b> מילה טובה להורים ולסבים, בשמחה ובלי לחץ.", "<b>ביקור אחרי.</b> לבוא אחרי הברית, לראות שהכול בסדר, ולהשאיר טלפון לכל שאלה."], "url": "/kodesh/mohalim/", "cta": "לכל כלי המוהל", "ps": "tik"}, "D13": {"subj": "הביקור שאחרי הברית", "pre": "למה הוא חשוב, ומה עושים בו", "intro": "מבחינתי, הביקור אחרי הברית הוא חלק מהברית. זה הרגע שבו ההורים מרגישים שהם לא לבד.", "steps": ["מתאמים מראש עם ההורים מתי לבוא, כבר ביום הברית.", "בביקור: לבדוק שהכול מתקדם כמו שצריך, להסביר בנחת, ולענות על שאלות.", "להשאיר להורים טלפון ווטסאפ, ולהגיד להם שאפשר לכתוב בכל שעה."], "ex": "הורים שקיבלו ביקור חם אחרי הברית הם אלה שממליצים עליכם לחברים.", "url": "/kodesh/kartis-mohel/", "cta": "לכרטיס הביקור הדיגיטלי"}}}, "wa_gifts": {"claude": ["הנחיית פתיחה (פרומפט) אישית לפרויקט שלכם", "בדיקה ותיקון של הנחיה ששלחתם", "רעיון לכלי ראשון, לפי מה שאתם עושים", "קובץ הוראות קבועות, מותאם לכם"], "kelim": ["תמונה ישנה שאנפיש בשבילכם", "דף אישי עם 5 הכלים שהכי מתאימים לכם", "כלי קטן שאבנה לפי בקשה שלכם"], "esek": ["תפריט עם QR בשם העסק שלכם", "שלט ווטסאפ לדלפק, עם שם העסק", "מודעת מבצע מוכנה לסטטוס", "בדיקת SEO לאתר שלכם, עם 3 תיקונים"], "roe": ["רשימת מסמכים ללקוח, עם שם המשרד", "דף לקוח להדפסה, עם שם המשרד", "מחשבון בצבעי המשרד, לניסיון"], "orchei-din": ["מדריך \"מה מגיע לעובד שפוטר\" עם שם המשרד", "טופס איסוף מסמכים, עם שם המשרד", "מחשבון זכויות עם שם המשרד, לניסיון"], "mohel-kurs": ["כרטיס מוהל דיגיטלי מוכן, בשמכם", "טופס ברית אישי, בשמכם", "תשובה אישית בכתב לשאלה על הדרך"]}};
var GROUP_WHAT = '<ul><li>קבוצת ווטסאפ פרטית, עם גילעד רחמים כמנטור</li><li>ערכה של 30 הנחיות (פרומפטים) ב-PDF</li><li>טיפ יומי ו"כלי היום"</li></ul>18 ₪ במחיר השקה (אחרי ההשקה: 29 ₪), תשלום חד-פעמי, בלי חיוב אוטומטי, ו-14 יום להחזר כספי.';
function tUrl(u, slug, step) {
  var dm = /^D(\d+)$/.exec(step), day = dm ? Number(dm[1]) : { G1: 1, T2: 2, T3: 3, G2: 4, G3: 7, G4: 10, G5: 14 }[step] || 0;
  var url = /^https?:/.test(u) ? u : CFG.SITE + u;
  return url + (url.indexOf('?') > -1 ? '&' : '?') + 'utm_source=email&utm_medium=nurture&utm_campaign=matana-' + slug + '&utm_content=' + step + '-d' + day;
}
var ASK_LINE = 'יש שאלה על הפעלת הכלי? אני כאן – אפשר להשיב למייל הזה או לכתוב לי בווטסאפ.';
// מייל הדרכה: [נושא, גוף, שורת תצוגה מקדימה]
function tutMail(slug, step, noMore) {
  var t = TUT[slug] && TUT[slug][step]; if (!t) return null;
  var BR = '<br><br>', u = tUrl(t.url, slug, step);
  // G1 כולל גם קישורים לשתי ההדרכות הנוספות (הנרשמים הובטחו שלוש)
  var more = step !== 'G1' || noMore ? '' : 'ועוד שתי הדרכות קצרות:<br>' + ['T2', 'T3'].map(function (k) { var x = TUT[slug][k]; return '• <a href="' + tUrl(x.url, slug, k) + '">' + x.cta + '</a>'; }).join('<br>') + BR;
  var body = 'שלום {שם},' + BR + t.intro + BR + '<b>' + (t.how || 'שלושה צעדים:') + '</b><ol style="padding-right:20px;margin:6px 0">' + t.steps.map(function (s) { return '<li style="margin:4px 0">' + s + '</li>'; }).join('') + '</ol>' +
    (t.ex ? '<b>דוגמה:</b> ' + t.ex + BR : '<br>') +
    '<div style="text-align:center">' + gBtn(u, t.cta).replace('display:inline-block', 'display:block;text-align:center') + '</div>' +
    '<div style="font-size:13px;color:#666;margin-top:4px">או בקישור: <a href="' + u + '">' + t.cta + '</a></div>' + BR + more +
    (slug === 'claude' ? ASK_LINE.replace('הפעלת הכלי', 'ההנחיות') : slug === 'mohel-kurs' ? ASK_LINE.replace('יש שאלה על הפעלת הכלי?', 'יש שאלה על הדרך?') : ASK_LINE) +
    '<br>' + gWa(slug, 'שלום גילעד רחמים, שאלה על ' + t.cta.replace(/^לפתוח את |^לפתוח /, '') + ': ', 'לכתוב לי בווטסאפ') + BR + 'גילעד רחמים';
  return [step === 'G1' ? t.subj[0].replace(/^יום 1: /, '') : t.subj[0], body, t.pre];
}
// יום 10 במשפכי העסקים: מסלול "לעשות לבד", הצעה אחת לקבוצת ה-18 ₪ (פעם אחת בלבד)
function groupOfferMail(slug, step) {
  var BR = '<br><br>', u = pUrl(PAY.group, slug, step);
  return ['אוהבים לעשות לבד? יש מסלול כזה', 'שלום {שם},' + BR + 'אולי אתם מהאנשים שאוהבים לעשות לבד. את כל הכלים ששלחתי לכם בניתי בעזרת Claude, ויש לי קבוצת ווטסאפ קטנה שבה אני מלמד בדיוק את זה, צעד אחר צעד:' + GROUP_WHAT + BR +
    gBtn(u, 'להצטרף לקבוצה, 18 ₪') + BR + 'זו הפעם היחידה שאציע את זה, ולא אחזור על כך. ואם זה לא בשבילכם, הכלים החינמיים נשארים שלכם כרגיל.' + BR + 'אני כאן לכל שאלה בווטסאפ או במייל.<br>גילעד רחמים', 'קבוצת ליווי קטנה, 18 ₪ במחיר השקה, 14 יום להחזר'];
}
var HARD_LINE = 'זה מיזם חסד, והמטרה שלי שהכלים יגיעו לכמה שיותר אנשים. אם התשלום קשה לכם כרגע, ענו למייל או כתבו לי בווטסאפ ואשלח לכם קופון הנחה אישי.';
function giftWho_(slug) { return slug === 'roe' || slug === 'orchei-din' ? 'המשרד' : 'העסק'; }
// מחזיר [נושא, גוף] לשלב מסוים של הסדרה
function giftMail(slug, step) {
  var v = GIFT_VALUE[slug], cheap = CHEAP[slug], who = giftWho_(slug), wa = function (t, l) { return gWa(slug, t, l); };
  var BR = '<br><br>', L = function (u, t) { return link(u, t, step); };
  var tm = tutMail(slug, step); if (tm) return tm;
  if (step === 'G4' && /^(roe|orchei-din|esek|kelim)$/.test(slug)) return groupOfferMail(slug, step);
  if (step === 'G4' && slug === 'mohel-kurs') step = 'G1';   // ההדרכות כבר כיסו את הכרטיס; ביום 10 – הטיפ על שיחה עם מוהל ותיק
  if (step === 'G1' || step === 'G4') {
    return [v[step][0], 'שלום {שם},' + BR + v[step][1] + BR + L(v[step][2], v[step][3]) + BR + 'אני כאן לכל שאלה בווטסאפ או במייל.<br>גילעד רחמים'];
  }
  if (slug === 'mohel-kurs') {
    var kb = function (u, l) { return gBtn(pUrl(u, slug, step), l); };
    if (step === 'G2') return ['תיק המוהל – 97 ₪', 'שלום {שם},' + BR + 'אם אתם בתחילת הדרך, הכנתי ערכה מסודרת: <b>תיק המוהל</b>. 97 ₪, תשלום חד-פעמי.' + BR + kb('https://payhip.com/b/08VGv', 'לפרטים על תיק המוהל'), ];
    if (step === 'G3') return ['הקורס המלא למוהלים, עם ליווי מעשי', 'שלום {שם},' + BR + 'מי שרוצה ללכת את כל הדרך, יש קורס מלא, כולל ליווי מעשי: תרגול על בובה, עד שהידיים בטוחות. 597 ₪, תשלום חד-פעמי.' + BR + kb('https://payhip.com/b/DI9mU', 'לפרטים על הקורס') + BR + wa('שלום גילעד רחמים, אני רוצה לשמוע על הקורס', 'שאלה? ווטסאפ'), ];
    return ['מייל אחרון בסדרה, ומה הלאה', 'שלום {שם},' + BR + 'זה המייל האחרון בסדרה. אם אתם שוקלים ללמוד להיות מוהל, אשמח לשיחת היכרות קצרה, בלי התחייבות.' + BR + wa('שלום גילעד רחמים, אני שוקל להיות מוהל', 'לכתוב לגילעד רחמים בווטסאפ') + BR + 'בברכה,<br>גילעד רחמים'];
  }
  if (slug === 'claude') {
    var grp = gBtn(pUrl(PAY.group, slug, step), 'אני רוצה להצטרף לקבוצה');
    var what = '<ul><li>קבוצת ווטסאפ פרטית, עם גילעד רחמים כמנטור</li><li>ערכה של 30 הנחיות (פרומפטים) ב-PDF</li><li>טיפ יומי ו"כלי היום"</li></ul>18 ₪ במחיר השקה (אחרי ההשקה: 29 ₪), תשלום חד-פעמי, בלי חיוב אוטומטי, ו-14 יום להחזר כספי.';
    if (step === 'G2') return ['נתקעתם עם Claude? יש את מי לשאול', 'שלום {שם},' + BR + 'אחרי שניסיתם את ההנחיות (פרומפטים), בדרך כלל עולות שאלות: למה זה לא עבד, איך מתקדמים, מה עוד אפשר לבנות. בשביל זה יש קבוצה:' + what + BR + grp + BR + 'בברכה,<br>גילעד רחמים'];
    if (step === 'G3') return ['מה קורה בקבוצת Claude, בפועל', 'שלום {שם},' + BR + 'בקבוצה אני מעלה כל יום טיפ קצר וכלי אחד שאפשר להפעיל באותו יום, ואפשר לשאול אותי ישירות כשנתקעים. אין הרצאות ארוכות: רק דברים שעובדים.' + BR + what + BR + grp + BR + 'בברכה,<br>גילעד רחמים'];
    return ['מייל אחרון בסדרה: קבוצת Claude', 'שלום {שם},' + BR + 'זה המייל האחרון בסדרה. אם עדיין רוצים ללמוד לעבוד עם Claude יחד איתי, הקבוצה פתוחה:' + what + BR + grp + BR + 'ובכל מקרה, ההנחיות (פרומפטים) שקיבלתם נשארות שלכם. בהצלחה!<br>גילעד רחמים'];
  }
  var b290 = gBtn(pUrl(PAY.branded, slug, step), 'לפרטים על כלי ממותג, 290 ₪');
  var hard = '<div style="font-size:14px;color:#555;border:1px dashed #ccc;border-radius:8px;padding:8px 10px">' + HARD_LINE + '</div>';
  if (step === 'G2') {
    if (cheap && cheap.url) return [cheap.name + ' – ' + cheap.price, 'שלום {שם},' + BR + 'הכנתי משהו שחוסך זמן ל' + who + ': <b>' + cheap.name + '</b>.<ul>' + cheap.what.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' + cheap.price + ' במחיר השקה' + (cheap.price === '39 ₪' ? ' (אחרי ההשקה: 59 ₪)' : '') + ', תשלום חד-פעמי, 14 יום להחזר כספי.' + BR + gBtn(pUrl(cheap.url, slug, step), 'לפרטים והורדה, ' + cheap.price) + BR + 'בברכה,<br>גילעד רחמים'];
    return ['איזה כלי חסר לכם?', 'שלום {שם},' + BR + 'אני בונה כלים חינמיים לפי מה שאנשים צריכים בפועל. איזה כלי היה חוסך לכם הכי הרבה זמן ב' + who + '? ענו למייל הזה בשורה אחת, ואם אפשר, אבנה אותו.' + BR + wa('שלום גילעד רחמים, הכלי שחסר לי הוא: ', 'לכתוב לי בווטסאפ') + BR + 'בברכה,<br>גילעד רחמים'];
  }
  if (step === 'G3') return ['הכלי שלכם, בלוגו ובצבעים של ' + who, 'שלום {שם},' + BR + 'אם אתם משתמשים בכלי חינמי ורוצים שיהיה בלוגו ובצבעים של ' + who + ':<ul><li>כלי אחד, בלוגו, בצבעים ובקישור משלכם, עם קוד QR</li><li>כפתור "שלחו לי את התוצאה בוואטסאפ" שמביא פניות ישר אליכם</li><li>מוכן תוך 48 שעות, עם סבב תיקונים אחד</li></ul>290 ₪ במחיר השקה (אחרי ההשקה: 450 ₪), תשלום חד-פעמי, בלי מנוי, כולל קבלה.' + BR + b290 + BR + hard + BR + 'בברכה,<br>גילעד רחמים'];
  return ['מייל אחרון: חבילות מוכנות לעסק', 'שלום {שם},' + BR + 'זה המייל האחרון בסדרה. אם רוצים יותר מכלי אחד:<ul><li><b>590 ₪</b> – עד שלושה מחשבונים בלוגו שלכם, קוד הטמעה, דף מרכז, דוח חודשי ושני סבבי תיקונים. ' + link(pUrl(PAY.kit, slug, step), 'לפרטים', step) + '</li><li><b>990 ₪</b> – החבילה המלאה ועוד כרטיס ביקור דיגיטלי ודף עסק קטן. ' + link(pUrl(PAY.digital, slug, step), 'לפרטים', step) + '</li></ul>אלה מחירי השקה, תשלום חד-פעמי, בלי מנוי. שאלות? ענו למייל הזה.' + BR + hard + BR + 'בהצלחה,<br>גילעד רחמים'];
}
// ---------- סדרה יומית ללידי המתנה (3.12.2026, גילעד: "תמשיך עד הסוף") ----------
// 14 מיילים, אחד בכל בוקר שליחה (שבת וחג מדלגים לבד). התוכן ב-tools/data/matana-daily.json -> var DAILY (tools/matana_daily_patch.py).
// בכל מייל כפתור ווטסאפ עם מתנה אישית (גילעד 3.12). הכפתור רק פותח שיחה אצל הליד; גילעד עונה ביד (ווטסאפ נעול מ-26.11).
// מתגים (Script properties): DAILY_GIFT=0 עוצר את סדרת המתנה · WA_TEASER = all (ברירת מחדל) / some (רק בימי הטיזר) / 0 (בלי כפתור מתנה)
var DAILY_STEPS = ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13', 'D14'];
var STEP_ALIAS = { G1: 'D1', G2: 'D4', G3: 'D8', G4: 'D12', G5: 'D14' };   // לידים מהסדרה הישנה ממשיכים מאיפה שעצרו
var DAILY_GAP_H = 20;        // לפחות 20 שעות בין שני מיילים לאותה כתובת
var DAILY_WARM_DAYS = 3;     // בשלושת הימים הראשונים רק לידים מ-14 הימים האחרונים ביומי; הוותיקים כל 44 שעות
var DAILY_STOP_RATE = 0.05;  // הסרות מעל 5% מהנשלחים (היום + אתמול, ולפחות 3) -> גילעד מקבל התראה, הסדרה לא נעצרת
function dailyOn_() { return PropertiesService.getScriptProperties().getProperty('DAILY_GIFT') !== '0'; }
function dailyIdx_(step) { return DAILY_STEPS.indexOf(STEP_ALIAS[String(step)] || String(step)); }
function dayKey_(offsetDays) { return Utilities.formatDate(new Date(Date.now() - (offsetDays || 0) * 864e5), CFG.TZ, 'yyyy-MM-dd'); }
function dailyCount_(prefix, offsetDays) { return Number(PropertiesService.getScriptProperties().getProperty(prefix + ':' + dayKey_(offsetDays)) || 0); }
function dailyBump_() { var p = PropertiesService.getScriptProperties(), k = 'daily-sent:' + today_(); p.setProperty(k, String(Number(p.getProperty(k) || 0) + 1)); }
function dailyDigestLine_() {
  try {
    var s0 = dailyCount_('daily-sent', 0), s1 = dailyCount_('daily-sent', 1), u0 = dailyCount_('unsub', 0), u1 = dailyCount_('unsub', 1);
    return '\n\nסדרה יומית למתנות: אתמול ' + s1 + ' נשלחו ו-' + u1 + ' הסרות, היום עד עכשיו ' + s0 + ' ו-' + u0 + (dailyOn_() ? '' : '\n⛔ הסדרה עצורה (DAILY_GIFT=0)');
  } catch (e) { return ''; }
}
// עצירה אוטומטית אם יותר מדי מסירים את עצמם
function dailyGuard_() {
  var sent = dailyCount_('daily-sent', 0) + dailyCount_('daily-sent', 1), un = dailyCount_('unsub', 0) + dailyCount_('unsub', 1);
  if (un >= 3 && sent > 0 && un / sent > DAILY_STOP_RATE) {
    // 19.12.2026 (גילעד: "רק התראה"): לא עוצרים את הסדרה, רק מודיעים, פעם אחת ביום
    var p = PropertiesService.getScriptProperties(), k = 'daily-alert:' + today_();
    if (p.getProperty(k)) return true;
    p.setProperty(k, '1');
    try { ownerMail_({ subject: '⚠️ הסדרה היומית: ' + un + ' הסרות מתוך ' + sent, body: 'ב-48 השעות האחרונות ' + un + ' אנשים הסירו את עצמם מתוך ' + sent + ' מיילים בסדרה היומית (מעל 5%). זו התראה בלבד, הסדרה ממשיכה.\nלעצירה: Script property DAILY_GIFT = 0.' }); } catch (e) {}
    try { push('התראת הסרות בסדרה היומית', un + ' הסרות מתוך ' + sent + ' (מעל 5%), הסדרה ממשיכה'); } catch (eP) {}
    log('dailyGuard: התראה, ' + un + '/' + sent);
  }
  return true;
}
function psLine_(slug, kind, step) {
  if (!kind) return '';
  var L = function (u) { return link(pUrl(u, slug, step), 'לפרטים', step); }, c = CHEAP[slug], t;
  if (kind === 'cheap' && c && c.url) t = c.name + ', ' + c.price + ': ' + c.what[0] + '. ' + L(c.url);
  else if (kind === 'branded') t = 'רוצים כלי כזה בלוגו ובצבעים של ' + giftWho_(slug) + '? כלי ממותג, 290 ₪, תשלום חד-פעמי. ' + L(PAY.branded);
  else if (kind === 'group') t = 'רוצים מקום לשאול כשנתקעים? בקבוצת Claude אני עונה אישית. 18 ₪, תשלום חד-פעמי. ' + L(PAY.group);
  else if (kind === 'tik') t = 'כל מה שמוהל בתחילת הדרך צריך, בערכה אחת: תיק המוהל, 97 ₪. ' + L('https://payhip.com/b/08VGv');
  return t ? '<div style="font-size:14px;color:#555">נ.ב. ' + t + ' · מיזם חסד, בלי כוונת רווח.</div><br>' : '';
}
function dailyBtn_(u, label) { return '<div style="text-align:center">' + gBtn(u, label).replace('display:inline-block', 'display:block;text-align:center') + '</div>'; }
// מייל חדש מ-DAILY.new: אותו מבנה כמו ההדרכות (פתיחה, צעדים, דוגמה, כפתור)
function newMail_(slug, step) {
  var t = DAILY.new[slug] && DAILY.new[slug][step]; if (!t) return null;
  var BR = '<br><br>', u = tUrl(t.url, slug, step);
  var body = 'שלום {שם},' + BR + t.intro + BR + '<b>' + (t.how || 'שלושה צעדים:') + '</b><ol style="padding-right:20px;margin:6px 0">' + t.steps.map(function (s) { return '<li style="margin:4px 0">' + s + '</li>'; }).join('') + '</ol>' +
    (t.ex ? '<b>דוגמה:</b> ' + t.ex + BR : '<br>') + dailyBtn_(u, t.cta) + BR + psLine_(slug, t.ps, step) + 'גילעד רחמים';
  return [t.subj, body, t.pre];
}
// טיפ קיים מ-GIFT_VALUE, עם כפתור
function valueMail_(slug, key, step) {
  var v = GIFT_VALUE[slug] && GIFT_VALUE[slug][key]; if (!v) return null;
  var BR = '<br><br>';
  return [v[0], 'שלום {שם},' + BR + v[1] + BR + dailyBtn_(tUrl(v[2], slug, step), v[3]) + BR + 'גילעד רחמים', ''];
}
function storyMail_(slug, step) {
  var s = DAILY.story[slug] || DAILY.story['default'], BR = '<br><br>';
  var q = slug === 'claude' ? 'מה אתם בונים, או מה הייתם רוצים לבנות?' : slug === 'mohel-kurs' ? 'מה הביא אתכם לחשוב על הדרך הזאת?' : 'איזה כלי הכי עזר לכם עד עכשיו?';
  return [s[0], 'שלום {שם},' + BR + s[1] + BR + dailyBtn_(tUrl(s[2], slug, step), s[3]) + BR +
    'ובקשה קטנה: ענו למייל הזה במשפט אחד. ' + q + ' אני קורא כל תשובה בעצמי.' + BR +
    'ואם בא לכם להיות שותפים במיזם: זה לא חייב להיות כסף. רעיון לכלי, תוכן, או לשתף חבר. ' + link(tUrl('/kelim/shutafim/', slug, step), 'שותפים במיזם', step) + ' · מיזם חסד, בלי כוונת רווח.' + BR + 'גילעד רחמים',
    'כמה מילים אישיות, ובקשה קטנה בסוף'];
}
function askMail_(slug, step) {
  var a = DAILY.ask[slug]; if (!a) return null;
  var BR = '<br><br>';
  return [a[0], 'שלום {שם},' + BR + a[1] + BR + gWa(slug, a[2], 'לענות בווטסאפ') + '<br>או פשוט להשיב למייל הזה.' + BR + 'גילעד רחמים', 'שורה אחת, ואני קורא כל תשובה בעצמי'];
}
// כפתור המתנה האישית. הקוד (#slug-Dn) בסוף ההודעה מגלה ל-lead_reply.py מאיזה דף ויום הגיעה הפנייה
function waBlock_(slug, step, name) {
  var mode = String(PropertiesService.getScriptProperties().getProperty('WA_TEASER') || 'all');
  if (mode === '0') return '';
  var ti = DAILY.teaser_days.indexOf(step), gifts = DAILY.wa_gifts[slug] || [];
  if (ti < 0 && mode === 'some') return '';
  var first = firstPlain_(name), me = first ? 'כאן ' + first + '. ' : '', g, line, text;
  if (ti > -1 && gifts.length) {
    g = gifts[ti % gifts.length];
    line = '🎁 <b>מתנה אישית בשבילכם:</b> ' + g + '. כתבו לי בווטסאפ, ואכין לכם אותה.';
    text = 'שלום גילעד רחמים, ' + me + 'אשמח למתנה האישית מהמייל של היום: ' + g + ' (#' + slug + '-' + step + ')';
  } else {
    line = '🎁 <b>יש לי עוד מתנה קטנה בשבילכם.</b> כתבו לי "מתנה" בווטסאפ, ואשלח לכם.';
    text = 'שלום גילעד רחמים, ' + me + 'אשמח למתנה הנוספת (#' + slug + '-' + step + ')';
  }
  return '<div style="margin-top:14px;padding:10px 12px;border:2px dashed #1faa59;border-radius:10px;background:#f3fbf6">' + line + '<br>' + gWa(slug, text, '🎁 לקבל את המתנה בווטסאפ') + '</div>';
}
// [נושא, גוף, תצוגה מקדימה] לשלב D בסדרה היומית
function dailyMail_(slug, step, name, joined, ask, invite, since) {
  if (slug === SHEELOT_SLUG) {   // 4 מיילים משלו (בלי בלוקי ווטסאפ ומקור), ומ-D5 הסדרה של kelim
    var n = DAILY_STEPS.indexOf(step) + 1;
    if (n > SHEELOT_MAILS.length) return dailyMail_('kelim', step, name, joined, ask);
    var s = sheelotMail_(n, joined, invite);
    if (s && ask) s[1] += REPLY_ASK;
    return s;
  }
  var sale = funnelSeries_(slug, step, name, since);
  if (sale) return [sale[0], sale[1] + (ask ? REPLY_ASK : ''), sale[2]];
  var plan = DAILY.plan[slug], it = plan && plan[DAILY_STEPS.indexOf(step)], m;
  if (!it) return null;
  if (it[0] === 'tut') m = tutMail(slug, it[1], true);
  else if (it[0] === 'value') m = valueMail_(slug, it[1], step);
  else if (it[0] === 'offer') m = giftMail(slug, it[1]);
  else if (it[0] === 'group') m = groupOfferMail(slug, it[1] || 'G4');
  else if (it[0] === 'story') m = storyMail_(slug, step);
  else if (it[0] === 'ask') m = askMail_(slug, step);
  else m = newMail_(slug, step);
  if (!m) return null;
  return [m[0], m[1] + courseBlock_(slug, step) + (ask ? REPLY_ASK : '') + (it[0] === 'ask' ? '' : waBlock_(slug, step, name)) + kesherLine_(slug) + originBlock_(slug, it[0] === 'story'), m[2] || ''];
}
// 8.12.2026 (אישור גילעד): שורה אחת על "קשר לחיים" בתחתית המיילים היומיים. לא בפרשה ולא במיילים מיידיים או חד-פעמיים
function kesherLine_(slug, now) {
  if (!/^(claude|kelim|esek|roe|orchei-din|mohel-kurs)$/.test(slug)) return '';
  // נ.ב. חד-פעמי ללידי Claude במייל היומי של 11.12.2026 (אישור גילעד), במקום השורה הרגילה
  if (slug === 'claude' && Utilities.formatDate(now || new Date(), CFG.TZ, 'yyyy-MM-dd') === '2026-12-11') {
    return '<div style="margin-top:16px;font-size:15px">נ.ב. לא קשור ל-Claude: מכירים רווק או רווקה? ב"קשר לחיים" שידוכים בחינם: <a href="' + CFG.SITE +
      '/kelim/shiduchim/?utm_source=mail&utm_medium=ps&utm_campaign=kesher_claude" style="color:#1a5fb4;font-weight:bold">hakelim.com/kelim/shiduchim</a></div>';
  }
  return '<div style="margin-top:16px;font-size:15px">💍 מכירים רווק או רווקה? <a href="' + CFG.SITE + '/kelim/shiduchim/?utm_source=mail&utm_medium=series&utm_campaign=kesher_' + slug +
    '" style="color:#1a5fb4;font-weight:bold">קשר לחיים – שידוכים בחינם</a></div>';
}
// 7.12.2026: הצעת הקורס במייל 2 ו-3 ללידי Claude והכלים (שעות ותדירות לא משתנות)
function courseBlock_(slug, step) {
  if (!/^(claude|kelim)$/.test(slug) || (step !== 'D2' && step !== 'D3')) return '';
  var url = CFG.SITE + '/matana/claude/shidrug/?utm_source=mail&utm_medium=series&utm_campaign=kurs_' + step;
  return '<div style="margin-top:18px;padding:14px;border-radius:12px;background:#ede9fe;font-size:16px;line-height:1.6">' +
    '<b>רוצים שאלמד אתכם צעד-צעד?</b><br>קורס Claude המלא: 29 שיעורים, כולם מוכנים, 147 ₪ בתשלום חד-פעמי. בלי לדעת לתכנת, בקצב שלכם, בעברית פשוטה. המתנות כלולות, ויש החזר מלא תוך 14 יום.<br>' +
    gBtn(url, 'לפרטים על הקורס, 147 ₪') + '</div>';
}
// 7.12.2026: מייל מכירה חד-פעמי של קורס Claude לכל נרשמי המתנות. גילעד אישר את הנוסח והשליחה ב-7.12.
var KURS_ONCE_ON = true;
var KURS_ONCE_UNTIL = '2026-12-14';
function kursOnceMail_(name) {
  var url = CFG.SITE + '/matana/claude/shidrug/?utm_source=mail&utm_medium=once&utm_campaign=kurs_once';
  var first = firstPlain_(name), BR = '<br><br>';
  // דמי חנוכה (אושר 7.12): רק עד מוצ"ש 12.12, אחר כך נעלם לבד
  var chanuka = Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd') <= '2026-12-12';
  return [chanuka ? '🕎 חנוכה: קורס Claude ב-147 ₪, והשני במתנה' : 'לבנות כלי משלכם עם Claude, בלי קוד',
    'שלום' + (first ? ' ' + first : '') + ',' + BR +
    'קיבלתם ממני מתנה, ועכשיו הצעד הבא: <b>לבנות בעצמכם עם Claude, בלי לדעת לתכנת.</b>' + BR +
    'קורס Claude המלא: 29 שיעורים, כולם מוכנים, בעברית פשוטה ובקצב שלכם.<br>🎁 המתנות כלולות: 12 הבקשות, 10 הכלים, ערכת 30 הבקשות וקורס שיווק.' + BR +
    '<b>147 ₪ בלבד</b>, מחיר מייסדים ל-30 הנרשמים הראשונים. אחר כך 247 ₪.' + BR +
    (chanuka ? '🕎 <b>דמי חנוכה:</b> מי שמצטרף עד מוצ"ש 12.12 מקבל קורס נוסף במתנה, לבן משפחה או לחבר. אחרי הרכישה משיבים למייל הזה עם הכתובת שלו.' + BR : '') +
    gBtn(url, 'אני רוצה את הקורס ב-147 ₪') + BR +
    'החזר מלא תוך 14 יום, בלי שאלות. אם זה לא בשבילכם, לא הפסדתם כלום.<br>התשלום קשה לכם כרגע? השיבו למייל ואשלח קופון אישי.' + BR + 'גילעד רחמים' + BR +
    'נ.ב. משלמים פעם אחת, והקורס מגיע למייל מיד.'];
}
function kursOnce_(dryRun) {
  if (!KURS_ONCE_ON && !dryRun) return [];
  var now = new Date();
  if (!dryRun && (isShabbatOrHoliday(now) || Utilities.formatDate(now, CFG.TZ, 'yyyy-MM-dd') > KURS_ONCE_UNTIL)) return [];
  var props = PropertiesService.getScriptProperties();
  var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS), data = sh.getDataRange().getValues();
  var blocked = removedEmails_(data), seen = {}, skip = {}, sent = [];
  data.forEach(function (x) { if (/^קנה/.test(String(x[C['סטטוס']])) || x[C['סטטוס']] === 'לא רלוונטי') skip[String(x[C['מייל']]).toLowerCase()] = 1; });
  for (var i = data.length - 1; i >= 1; i--) {
    var r = data[i], raw = String(r[C['מייל']] || '').trim(), em = raw.toLowerCase();
    if (!isGift_(r[C['מקור']]) || r[C['הסכמה לדיוור']] !== 'כן' || !em || seen[em] || blocked[em] || skip[em]) continue;
    if (String(r[C['הערות']] || '').indexOf(PENDING) > -1) continue;
    seen[em] = 1;
    if (props.getProperty('kurs-once:' + em)) continue;
    if (dryRun) { sent.push(i + 1); continue; }
    if (!takeSeries_()) break;
    try {
      var m = kursOnceMail_(r[C['שם']]);
      var html = wrapGift(m[1], unsubLink(r[C['טוקן']]), 'claude');
      giftSend(raw, m[0], html, 'claude');
      props.setProperty('kurs-once:' + em, '1');
      sent.push(i + 1);
    } catch (err) { log('kursOnce, שורה ' + (i + 1) + ': ' + err); }
  }
  log((dryRun ? 'dry ' : '') + 'kursOnce: ' + sent.length);
  return sent;
}
function kursOnceDry() { return kursOnce_(true); }
// 28.12.2026: מייל חד-פעמי עם קופון BONIM30. גילעד אישר את הנוסח והשליחה ("כן, תשלח מחר"). רק ב-29.12.
var KURS_BONIM_DAY = '2026-12-29';
var KURS_BONIM_SINCE = '2026-12-14';
function kursBonimMail_(name) {
  var url = CFG.SITE + '/kelim/claude/kurs/?utm_source=mail&utm_medium=once&utm_campaign=kurs_bonim30';
  var first = firstPlain_(name), BR = '<br><br>';
  return ['פרסומת: ממשיכים לבנות עם Claude? 30% הנחה עד חמישי',
    'שלום' + (first ? ' ' + first : '') + ',' + BR +
    'קיבלתם ממני לאחרונה מתנה על Claude ועל בניית כלים. רוצים לבנות כלים משלכם?<br>' +
    'הקורס הוא חלק ממיזם חסד, ולכן המחיר נמוך. בפנים: 29 שיעורים בעברית פשוטה, בלי לדעת לתכנת, 30 בקשות מוכנות וקבוצת ווטסאפ.' + BR +
    '<b>ובמתנה לרוכשים:</b> קורס שיווק אורגני וממומן בפייסבוק, בגוגל וביוטיוב.' + BR +
    'עד חמישי 31.12 ב-23:59: 102.90 ₪ במקום 147 ₪, בתשלום חד-פעמי.<br>' +
    'קוד קופון: <b>BONIM30</b>' + BR +
    gBtn(url, 'להצטרפות לקורס') + BR +
    'יש 14 יום להחזר מלא. שאלות? השיבו למייל.<br>גילעד רחמים' + BR +
    'להסרה מהרשימה השיבו "הסר".'];
}
// נמענים: מתנת claude/kelim מ-14.12, וקוני הקבוצה. מי שקנה את הקורס (או מוצר גדול) לא מקבל.
function kursBonim_(dryRun) {
  var now = new Date();
  if (!dryRun && (today_() !== KURS_BONIM_DAY || isShabbatOrHoliday(now))) return [];
  var props = PropertiesService.getScriptProperties();
  var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS), data = sh.getDataRange().getValues();
  var blocked = removedEmails_(data), seen = {}, skip = {}, sent = [], group = 0;
  // קונים שלא נרשמו בגיליון (ה-webhook של Payhip כבוי): הכתובות במאפייני הסקריפט בלבד, לא בקוד
  var groupList = ',' + String(props.getProperty('kurs-bonim-group') || '').toLowerCase() + ',';
  data.forEach(function (x) {
    var st = String(x[C['סטטוס']]), stage = x[C['שלב']];
    if (st === 'לא רלוונטי' || (/^קנה/.test(st) && stage !== 'קנה קטן' && stage !== 'קנה קבוצה')) skip[String(x[C['מייל']]).toLowerCase()] = 1;
  });
  for (var i = data.length - 1; i >= 1; i--) {
    var r = data[i], raw = String(r[C['מייל']] || '').trim(), em = raw.toLowerCase();
    if (!em || seen[em] || blocked[em] || skip[em] || r[C['הסכמה לדיוור']] !== 'כן') continue;
    if (String(r[C['הערות']] || '').indexOf(PENDING) > -1) continue;
    var isGroup = groupList.indexOf(',' + em + ',') > -1 || (r[C['סטטוס']] === 'קנה' && r[C['שלב']] === 'קנה קבוצה');
    var when = r[C['תאריך']];
    var isNew = isGift_(r[C['מקור']]) && /^(claude|kelim)$/.test(giftSlug_(r[C['מקור']])) &&
      when instanceof Date && Utilities.formatDate(when, CFG.TZ, 'yyyy-MM-dd') >= KURS_BONIM_SINCE;
    if (!isGroup && !isNew) continue;
    seen[em] = 1;
    if (props.getProperty('kurs-bonim:' + em)) continue;
    if (dryRun) { sent.push(i + 1); if (isGroup) group++; continue; }
    if (!takeSeries_()) break;
    try {
      var m = kursBonimMail_(r[C['שם']]);
      giftSend(raw, m[0], wrapGift(m[1], unsubLink(r[C['טוקן']]), 'claude'), 'claude');
      props.setProperty('kurs-bonim:' + em, '1');
      sent.push(i + 1);
    } catch (err) { log('kursBonim, שורה ' + (i + 1) + ': ' + err); }
  }
  log((dryRun ? 'dry ' : '') + 'kursBonim: ' + sent.length + (dryRun ? ' · קבוצה ' + group : ''));
  return sent;
}
function kursBonimDry() { return kursBonim_(true); }
// 31.12.2026: מייל מבצע חד-פעמי (BONIM30, שנה אזרחית) לכל מאושרי הדיוור. גילעד אישר. רק עד 1.1, לא בשבת, SES בלבד.
var KURS_NY_UNTIL = '2027-01-01';
var KURS_NY_CAP = 3000;   // תקרה יומית משותפת ל-SES
function kursNewYearMail_(name) {
  var url = CFG.SITE + '/kelim/claude/kurs/?utm_source=mail&utm_medium=once&utm_campaign=kurs_newyear';
  var first = firstPlain_(name), BR = '<br><br>';
  var until = today_() >= KURS_NY_UNTIL ? 'היום' : 'מחר';
  return ['פרסומת: 30% הנחה על קורס Claude, עד ' + until + ' (שישי 1.1)',
    'שלום' + (first ? ' ' + first : '') + ',' + BR +
    'רוצים לבנות כלים משלכם עם Claude, בלי לדעת לתכנת?<br>' +
    'בקורס: 29 שיעורים בעברית פשוטה, 30 בקשות מוכנות, קבוצת ווטסאפ, ובמתנה קורס שיווק.' + BR +
    'לכבוד השנה האזרחית החדשה: <b>102.90 ₪ במקום 147 ₪</b>, בתשלום חד-פעמי, עד יום שישי 1.1 כולל.<br>' +
    'קוד קופון: <b>BONIM30</b>' + BR +
    gBtn(url, 'להצטרפות לקורס') + BR +
    '14 יום להחזר מלא. שאלות? השיבו למייל.<br>גילעד רחמים' + BR +
    'להסרה השיבו "הסר".'];
}
function kursNewYearSend_(email, name, token) {
  var m = kursNewYearMail_(name), html = wrapGift(m[1], unsubLink(token), 'claude', '', CONT_WHY);
  var msg = { to: noHidden_(email).trim(), subject: m[0], htmlBody: html, body: toText(html), name: 'גילעד רחמים – מיזם הכלים', replyTo: SENDER_FROM };
  salesFooter_(msg);
  var code = dress_(msg);
  sesSend_(msg);
  sesCount_();
  countSent_(code);
}
// שולח לכולם פעם אחת; נעצר לפני מגבלת 6 הדקות וממשיך לבד בטריגר
function kursNewYear() { return kursNewYear_(false); }
function kursNewYearDry() { return kursNewYear_(true); }
function kursNewYearTest() { kursNewYearSend_(CFG.OWNER_EMAIL, '', 'test'); log('kursNewYearTest: נשלח אליך'); }
function kursNewYear_(dryRun) {
  var now = new Date(), start = now.getTime();
  if (!dryRun) ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'kursNewYear') ScriptApp.deleteTrigger(t); });
  if (!dryRun && (today_() > KURS_NY_UNTIL || isShabbatOrHoliday(now) || !sesOn_())) { log('kursNewYear: לא עכשיו'); return 0; }
  var lock = LockService.getScriptLock();
  if (!dryRun && !lock.tryLock(1000)) { ScriptApp.newTrigger('kursNewYear').timeBased().after(2 * 60 * 1000).create(); log('kursNewYear: ריצה אחרת פעילה'); return 0; }
  var props = PropertiesService.getScriptProperties();
  var data = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS).getDataRange().getValues();
  var blocked = removedEmails_(data), seen = {}, skip = {}, n = 0, fail = 0, more = false;
  // קוני הקורס שלא נרשמו בגיליון: במאפייני הסקריפט בלבד, לא בקוד
  String(props.getProperty('kurs-buyers') || '').toLowerCase().split(',').forEach(function (e) { if (e) skip[e.trim()] = 1; });
  data.forEach(function (x) {
    var st = String(x[C['סטטוס']]), stage = x[C['שלב']];
    if (st === 'לא רלוונטי' || (/^קנה/.test(st) && stage !== 'קנה קטן' && stage !== 'קנה קבוצה')) skip[String(x[C['מייל']]).trim().toLowerCase()] = 1;
  });
  for (var i = data.length - 1; i >= 1; i--) {
    var r = data[i], raw = String(r[C['מייל']] || '').trim(), em = raw.toLowerCase();
    if (!em || em.indexOf('@') < 0 || seen[em] || blocked[em] || skip[em] || r[C['הסכמה לדיוור']] !== 'כן') continue;
    seen[em] = 1;
    if (props.getProperty('kurs-ny:' + em)) continue;
    if (dryRun) { n++; continue; }
    if (sesSentToday_() >= KURS_NY_CAP) { log('kursNewYear: הגענו לתקרה היומית'); break; }
    if (Date.now() - start > 270000) { more = true; break; }
    try {
      kursNewYearSend_(raw, r[C['שם']], r[C['טוקן']]);
      props.setProperty('kurs-ny:' + em, '1');
      n++; fail = 0;
    } catch (err) {
      log('kursNewYear, שורה ' + (i + 1) + ': ' + err);
      // מכסה או קצב של אמזון: עוצרים, בלי ליפול ל-Gmail. מכסה יומית – ממשיכים מחר
      if (/quota|per day|daily/i.test(String(err))) { ScriptApp.newTrigger('kursNewYear').timeBased().after(12 * 3600 * 1000).create(); break; }
      if (err.sesCode === 429 || /throttl|rate|TooMany|LimitExceeded/i.test(String(err))) { more = true; break; }
      // תשובה לא ודאית (לא 400): לא שולחים שוב לאותה כתובת, כדי שלא יגיע כפול
      if (err.sesCode !== 400) props.setProperty('kurs-ny:' + em, '1');
      if (++fail >= 8) { log('kursNewYear: נעצר אחרי 8 כשלים'); break; }
    }
  }
  if (more) ScriptApp.newTrigger('kursNewYear').timeBased().after(60 * 1000).create();
  log((dryRun ? 'dry ' : '') + 'kursNewYear: ' + n + (more ? ' (ממשיך)' : ' (סיום)'));
  if (!dryRun) lock.releaseLock();
  return n;
}
// ---------- משפך המכירה (31.12.2026, גילעד: "כן, נעלה ותבנה") ----------
// השקה ב-3 מיילים, 5 מיילי מכירה בסדרת החדשים, ומייל ביום שלישי למי שלא קנה. הנוסחים אושרו.
var FUNNEL_FROM = '2027-01-01';        // מי שנרשם מהיום הזה מקבל את הסדרה החדשה
var TUE_FROM = '2027-01-12';           // לפני כן יום שלישי תפוס בהשקה
var KURS_SEATS = 30;
var KURS_SOLD_BASE = 8;                // נמכרו בתשלום עד 31.12 (לפי מיילי Payhip). אפשר לדרוס במאפיין kurs-sold-base
var LAUNCH_AT = { '2027-01-02': ['1', '19:30'], '2027-01-05': ['2', '08:00'], '2027-01-07': ['3', '20:00'] };
var PROMPT_TRY = '<div style="background:#f4f4f5;border-radius:10px;padding:12px">אני רוצה לבנות כלי קטן שיחסוך לי זמן. לפני שאתה בונה, שאל אותי 3 שאלות: מה אני עושה שוב ושוב, למי זה מיועד, ואיך אדע שזה עובד.</div>';

function kursSoldList_() { return String(PropertiesService.getScriptProperties().getProperty('kurs-sold-emails') || '').split(',').filter(String); }
function kursSoldAdd_(email) {
  var em = String(email || '').trim().toLowerCase(), list = kursSoldList_();
  if (!em || list.indexOf(em) > -1) return;
  list.push(em);
  PropertiesService.getScriptProperties().setProperty('kurs-sold-emails', list.join(','));
}
function kursLeft_() {
  var base = Number(PropertiesService.getScriptProperties().getProperty('kurs-sold-base') || KURS_SOLD_BASE);
  return Math.max(0, KURS_SEATS - base - kursSoldList_().length);
}
function kursUrl_(campaign) { return CFG.SITE + '/matana/claude/shidrug/?utm_source=mail&utm_medium=funnel&utm_campaign=' + campaign; }
function funnelHello_(name) { var f = firstPlain_(name); return 'שלום' + (f ? ' ' + f : '') + ',<br><br>'; }
function funnelBtn_(url, label) { return '<div style="text-align:center">' + gBtn(url, label) + '</div>'; }

// [נושא, גוף] לשלושת מיילי ההשקה
function launchMail_(n, name) {
  var BR = '<br><br>', H = funnelHello_(name), left = kursLeft_(), price = left ? '147' : '247';
  var seats = left ? '<b>147 ₪ במחיר מייסדים. נותרו ' + left + ' מקומות מתוך ' + KURS_SEATS + ', ואחר כך 247 ₪.</b>' : '<b>247 ₪, בתשלום חד-פעמי.</b>';
  var btn = function (label) { return funnelBtn_(kursUrl_('launch' + n), label + ' – ' + price + ' ₪'); };
  if (n === '1') return ['הכלי שבונה את כל הכלים', H +
    'קיבלתם ממני מתנה, ואחריה מיילים בפערים. מהיום מסודר.' + BR +
    'ויש דבר אחד שאני לא רוצה שתפספסו. כל הכלים שקיבלתם ממני נבנו בכלי אחד: <b>Claude.</b> אני לא מתכנת. אני הלום קרב שעובד מהבית, ופשוט כותב לו בעברית מה צריך.' + BR +
    'בקורס אני מראה בדיוק איך: 29 שיעורים קצרים, כולם מוכנים, ובמתנה שני קורסי שיווק, ערכת 30 ההנחיות (פרומפטים) וקבוצת ווטסאפ.' + BR +
    seats + ' 14 יום להחזר מלא. צריך מנוי Claude בתשלום.' + BR + btn('אני רוצה את הקורס') + BR + 'באהבה,<br>גילעד רחמים'];
  if (n === '2') return ['תטעמו לפני שאתם מחליטים', H +
    'העתיקו ל-Claude עכשיו את ההנחיה (פרומפט) הזאת:' + BR + PROMPT_TRY + BR +
    'ראיתם? כשנותנים לו לשאול, התשובה משתנה. בקורס לוקחים את זה מהדף הראשון ועד אתר באוויר.' + BR +
    '<b>"אני לא טכני"</b> – לא צריך להיות. <b>"אין לי זמן"</b> – כל השיעורים כ-77 דקות. <b>"ואם לא מתאים?"</b> – 14 יום, הכסף חוזר.' + BR +
    btn('לקורס') + BR + 'גילעד רחמים'];
  if (!left) return null;                       // אין מקומות: אין מייל "נשארו"
  return ['נשארו ' + left + ' מקומות ב-147', H +
    'קצר. נשארו ' + left + ' מקומות במחיר המייסדים. כשהם נגמרים, הקורס עולה 247 ₪.' + BR + btn('לתפוס מקום') + BR +
    'קשה לשלם כרגע? ענו למייל ואשלח קופון אישי. לא בשבילכם? הכול בסדר, ושבת שלום.' + BR + 'גילעד רחמים'];
}
// מסלול א': מחליף את ימים 2, 3, 5, 7, 9, 12 למי שנרשם מ-FUNNEL_FROM. null = המייל הרגיל של אותו יום
function funnelSeries_(slug, step, name, since) {
  if (!/^(claude|kelim|esek|roe|orchei-din)$/.test(slug) || !(since instanceof Date)) return null;
  if (Utilities.formatDate(since, CFG.TZ, 'yyyy-MM-dd') < FUNNEL_FROM) return null;
  var pro = /^(roe|orchei-din)$/.test(slug), esek = slug === 'esek';
  if (!/^D(2|3|5|7|9|12)$/.test(step) || (pro && (step === 'D3' || step === 'D12'))) return null;
  var BR = '<br><br>', H = funnelHello_(name), SIGN = BR + 'גילעד רחמים', left = kursLeft_(), price = left ? '147' : '247';
  var camp = 'series_' + step;
  var course = function (label) { return funnelBtn_(kursUrl_(camp), label + ' – ' + price + ' ₪'); };
  var cheap = CHEAP[slug];
  var btn = function (label) {                  // לעסקים, רו"ח ועו"ד: בימים 2 ו-5 הערכה הקטנה
    if ((pro || esek) && (step === 'D2' || step === 'D5') && cheap && cheap.url)
      return funnelBtn_(pUrl(cheap.url, slug, step), cheap.name + ' – ' + cheap.price);
    return course(label);
  };
  var open = esek ? 'כבעלי עסק, אתם מכירים את זה. ' : '';
  if (pro && step === 'D9') return ['כלי בלוגו של המשרד', H + 'רוצים כלי כזה בלוגו ובצבעים של המשרד? כלי ממותג, 290 ₪, תשלום חד-פעמי.' + BR + funnelBtn_(pUrl(PAY.branded, slug, step), 'לפרטים על כלי ממותג') + SIGN, ''];
  if (step === 'D2') return ['למה בניתי את הקורס הזה', H + open +
    'אני לא הגעתי לכאן כמתכנת. אני הלום קרב, ויש ימים שקשה לי להחזיק גם משימה קטנה.' + BR +
    'ואז גיליתי שכשמסבירים ל-Claude במילים פשוטות מה צריך, הוא בונה. כלי אחד, ועוד אחד. היום יש במיזם יותר מאלף כלים בחינם.' + BR +
    'את כל מה שלמדתי בדרך, כולל הטעויות, סידרתי בקורס: <b>29 שיעורים קצרים בעברית, בלי לדעת לתכנת.</b> בכל שיעור בונים משהו שעובד.' + BR +
    price + ' ₪ בתשלום אחד. 14 יום להחזר מלא. צריך מנוי Claude בתשלום.' + BR + btn('אני רוצה ללמוד לבנות') + BR +
    'קשה לשלם כרגע? ענו למייל ואשלח קופון אישי.' + BR + 'באהבה,<br>גילעד רחמים', ''];
  if (step === 'D3') return ['העתיקו את זה ל-Claude עכשיו', H + open +
    'במקום להסביר, תנסו. העתיקו את ההנחיה (פרומפט) הזאת:' + BR + PROMPT_TRY + BR +
    'עניתם על השאלות? כרגע עשיתם את מה שרוב האנשים לא עושים: נתתם לו לשאול לפני שהוא בונה. זה ההבדל בין תשובה סתמית לכלי שעובד.' + BR +
    'בקורס לוקחים את זה הלאה: מהדף הראשון ועד אתר באוויר, צעד אחרי צעד, עם הנחיות (פרומפטים) מוכנות להעתקה.' + BR + course('לקורס המלא') + SIGN, ''];
  if (step === 'D5') return ['"אני לא טכני" – גם אני לא הייתי', H + open + 'שלושה דברים שאומרים לי לפני הקורס:' + BR +
    '<b>"אני לא מבין בקוד."</b> לא צריך. כותבים בעברית מה רוצים.<br><b>"אין לי זמן."</b> כל השיעורים יחד כ-77 דקות, ואפשר שיעור אחד ביום.<br><b>"ואם זה לא בשבילי?"</b> 14 יום, ומחזיר את הכסף בלי שאלות.' + BR +
    btn('מתחילים בשיעור הראשון') + BR + 'יש משהו אחר שעוצר אתכם? ענו לי במשפט. אני קורא.' + SIGN, ''];
  if (step === 'D7') return ['מה תוכלו לבנות', H + 'כמה דוגמאות למה שבונים אחרי הקורס:<br>• מחשבון לעסק שלכם.<br>• דף שאוסף פרטים מלקוחות.<br>• אתר קטן שעולה לאוויר בחינם, ורואים כמה נכנסו אליו.<br>• משימה שחוזרת כל שבוע והופכת לפקודה אחת.' + BR +
    'לא צריך את כולם. אחד שעובד כבר שווה את זה.' + BR + course('אני בפנים') + SIGN, ''];
  if (step === 'D9') return left ? ['מחיר המייסדים נגמר ב-30', H + 'נשארו ' + left + ' מקומות מתוך ' + KURS_SEATS + ' במחיר 147 ₪. אחר כך 247 ₪.' + BR + course('לתפוס מקום') + SIGN, ''] : null;
  return ['147 זה הרבה כרגע? יש דרך קטנה', H + 'אם הקורס לא מתאים עכשיו, יש קבוצת ווטסאפ שלי: טיפ יומי, "כלי היום", ושואלים אותי ישר. 18 ₪, פעם אחת.' + BR +
    funnelBtn_(pUrl(PAY.group, slug, step), 'לקבוצה – 18 ₪') + BR + 'ואם גם זה לא – הכול בסדר. המתנות נשארות אצלכם.' + SIGN, ''];
}
// מסלול ג': מייל לשבוע. parasha מקבלים רק את 1, 2, 7, 5
function tueMail_(k, name, slug) {
  var BR = '<br><br>', H = funnelHello_(name), SIGN = BR + 'גילעד רחמים', camp = 'tue' + k, left = kursLeft_(), price = left ? '147' : '247';
  var book = function (sku) { return funnelBtn_('https://bookpod.co.il/?sku=' + sku, 'לספר'); };
  if (k === 1) return ['איך לחיות כמו מיליארדרים (בלי להיות אחד)', H + 'טיפ להיום: עברו על חיובי האשראי של החודש וסמנו אחד שאתם לא משתמשים בו. בטלו אותו עכשיו.' + BR +
    'עוד דברים כאלה כתבתי בספר <b>"איך לחיות כמו מיליארדרים מגיל צעיר – לא חוסכים על החיים"</b>. דיגיטלי 18 ₪, מודפס 39 ₪.' + BR + book('41566') + SIGN];
  if (k === 2) return ['מילה אחת ממכם, מתנה ממני', H + 'מה המשימה שהכי נמאס לכם לעשות? ענו למייל בשורה אחת. אכתוב לכם הנחיה (פרומפט) מוכנה ל-Claude, אישית, בדיוק לזה. בלי תשלום.' + SIGN];
  if (k === 3) return ['המשימה שחוזרת כל שבוע', H + 'טיפ: הנחיה (פרומפט) שחזרה פעמיים – שמרו אותה בקובץ. בפעם הבאה מדביקים, וחוסכים את ההסבר.' + BR +
    'בקורס לומדים להפוך משימה כזאת לפקודה אחת. 29 שיעורים, ' + price + ' ₪, 14 יום להחזר.' + BR + funnelBtn_(kursUrl_(camp), 'לקורס') + SIGN];
  if (k === 4) return ['לפני שכועסים', H + 'הפעם בלי מכירה. הספר שלי <b>"לפני שכועסים"</b> בחינם בגרסה הדיגיטלית. מודפס 49 ₪ למי שרוצה.' + BR + book('41573') + SIGN];
  if (k === 5) return ['מה שיש בך ועוד לא ראית', H + 'שאלה לשבוע: מתי לאחרונה עשיתם משהו שלא האמנתם שתצליחו? כתבו אותו. זה חומר הגלם של הכוח שלכם.' + BR +
    'על זה כתבתי את <b>"הסופר-על שבך"</b>. דיגיטלי 18 ₪, מודפס 39 ₪.' + BR + book('41567') + SIGN];
  if (k === 6) {
    var own = (MATANA[slug] && MATANA[slug].gifts) || [], g = own.length >= 2 ? own : MATANA.kelim.gifts;
    var tool = function (x) { return '<b>' + x[0] + '</b><br>' + funnelBtn_(pUrl(CFG.SITE + x[1], slug, camp), 'לפתיחה, בחינם') + '<br>'; };
    return ['שני כלים שחוסכים זמן', H + tool(g[0]) + tool(g[1]) + 'בחינם, בלי הרשמה ובלי פרסומות.<br>מכירים מישהו שזה יעזור לו? העבירו לו את המייל.' + SIGN];
  }
  return ['נתקעתם? יש את מי לשאול', H + 'בקבוצה אני מעלה כל יום טיפ קצר וכלי אחד, ואפשר לשאול אותי ישר. 18 ₪, פעם אחת.' + BR + funnelBtn_(pUrl(PAY.group, slug, camp), 'לקבוצה') + SIGN];
}
// שליחה אחת של מייל משפך
function funnelSend_(email, m, token, slug) {
  var html = wrapGift(m[1], unsubLink(token), slug, '', CONT_WHY);
  var msg = { to: noHidden_(email).trim(), subject: m[0], htmlBody: html, body: toText(html), name: 'גילעד רחמים – מיזם הכלים', replyTo: SENDER_FROM };
  if (!/^פרסומת/.test(msg.subject)) msg.subject = 'פרסומת: ' + msg.subject;
  salesFooter_(msg);
  var code = dress_(msg);
  sesSend_(msg);
  sesCount_();
  countSent_(code);
}
// מי שקנה את הקורס, לפי כתובת
function kursBuyers_(data) {
  var skip = {}, props = PropertiesService.getScriptProperties();
  String(props.getProperty('kurs-buyers') || '').toLowerCase().split(',').concat(kursSoldList_()).forEach(function (e) { if (e) skip[e.trim()] = 1; });
  data.forEach(function (x) {
    var st = String(x[C['סטטוס']]), stage = x[C['שלב']];
    if (st === 'לא רלוונטי' || (/^קנה/.test(st) && stage !== 'קנה קטן' && stage !== 'קנה קבוצה')) skip[String(x[C['מייל']]).trim().toLowerCase()] = 1;
  });
  return skip;
}
// לולאת שליחה משותפת. list = [{row, email}], נעצרת לפני 6 הדקות וממשיכה בטריגר
function funnelRun_(tag, list, mail, more) {
  var start = Date.now(), props = PropertiesService.getScriptProperties(), n = 0, fail = 0, again = false;
  var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS);
  for (var i = 0; i < list.length; i++) {
    var r = list[i].row, em = list[i].email.toLowerCase(), key = tag + ':' + em;
    if (props.getProperty(key)) continue;
    var m = mail(r);
    if (!m) continue;
    if (sesSentToday_() >= KURS_NY_CAP) { log(tag + ': הגענו לתקרה היומית'); break; }
    if (Date.now() - start > 270000) { again = true; break; }
    try {
      funnelSend_(list[i].email, m, r[C['טוקן']], PARASHA_SLUG);
      props.setProperty(key, '1');
      sh.getRange(list[i].n, C['נשלח לאחרונה'] + 1).setValue(new Date());
      n++; fail = 0;
    } catch (err) {
      log(tag + ', שורה ' + list[i].n + ': ' + err);
      if (/quota|per day|daily/i.test(String(err))) break;
      if (err.sesCode === 429 || /throttl|rate|TooMany|LimitExceeded/i.test(String(err))) { again = true; break; }
      if (err.sesCode !== 400) props.setProperty(key, '1');   // תשובה לא ודאית: לא שולחים כפול
      if (++fail >= 8) { log(tag + ': נעצר אחרי 8 כשלים'); break; }
    }
  }
  if (again) ScriptApp.newTrigger(more).timeBased().after(60 * 1000).create();
  log(tag + ': ' + n + (again ? ' (ממשיך)' : ' (סיום)'));
  return n;
}
function dropTriggers_(fn) { ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === fn) ScriptApp.deleteTrigger(t); }); }
function launchList_(data) {
  var blocked = removedEmails_(data), skip = kursBuyers_(data), seen = {}, out = [];
  for (var i = data.length - 1; i >= 1; i--) {
    var r = data[i], raw = String(r[C['מייל']] || '').trim(), em = raw.toLowerCase();
    if (!em || em.indexOf('@') < 0 || seen[em] || blocked[em] || skip[em] || r[C['הסכמה לדיוור']] !== 'כן') continue;
    seen[em] = 1;
    out.push({ row: r, email: raw, n: i + 1 });
  }
  return out;
}
function launchData_() { return sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS).getDataRange().getValues(); }
function kursLaunch() {
  var day = today_(), at = LAUNCH_AT[day], now = new Date();
  if (!at || isShabbatOrHoliday(now) || !sesOn_()) { log('kursLaunch: לא עכשיו (' + day + ')'); return 0; }
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) { ScriptApp.newTrigger('kursLaunchMore').timeBased().after(2 * 60 * 1000).create(); return 0; }
  try { return funnelRun_('ln' + at[0], launchList_(launchData_()), function (r) { return launchMail_(at[0], r[C['שם']]); }, 'kursLaunchMore'); }
  finally { lock.releaseLock(); }
}
function kursLaunchMore() { dropTriggers_('kursLaunchMore'); return kursLaunch(); }
// מפעילים פעם אחת, אחרי אישור מייל הניסיון
function kursLaunchSetup() {
  dropTriggers_('kursLaunch');
  Object.keys(LAUNCH_AT).forEach(function (d) { ScriptApp.newTrigger('kursLaunch').timeBased().at(new Date(d + 'T' + LAUNCH_AT[d][1] + ':00+02:00')).create(); });
  log('kursLaunchSetup: 3 טריגרים');
}
// יום שלישי: מי שלא קנה וסיים את הסדרה
function tueList_(data) {
  var tr = tracks_(data, new Date()), skip = kursBuyers_(data), out = [];
  Object.keys(tr).forEach(function (em) {
    var t = tr[em];
    if (!/^(cont|parasha|sipur)$/.test(t.name) || t.bought.length || skip[em] || t.row[C['הסכמה לדיוור']] !== 'כן') return;
    out.push({ row: t.row, email: String(t.row[C['מייל']]).trim(), n: data.indexOf(t.row) + 1, track: t.name });
  });
  return out;
}
function contTuesday() {
  dropTriggers_('contTuesdayMore');
  var now = new Date(), day = today_();
  if (!contOn_() || day < TUE_FROM || Utilities.formatDate(now, CFG.TZ, 'u') !== '2' || isShabbatOrHoliday(now) || !sesOn_()) return 0;
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return 0;
  try {
    var week = Math.floor((Date.parse(day) - Date.parse(TUE_FROM)) / (7 * 864e5)), list = tueList_(launchData_()), byEmail = {};
    list.forEach(function (x) { byEmail[x.email.toLowerCase()] = x.track; });
    return funnelRun_('tu' + (week % 8), list, function (r) {
      var parasha = byEmail[String(r[C['מייל']]).trim().toLowerCase()] === 'parasha';
      var cycle = parasha ? [1, 2, 7, 5] : [1, 2, 3, 4, 5, 6, 7];
      return tueMail_(cycle[week % cycle.length], r[C['שם']], isGift_(r[C['מקור']]) ? giftSlug_(r[C['מקור']]) : 'kelim');
    }, 'contTuesdayMore');
  } finally { lock.releaseLock(); }
}
function contTuesdayMore() { return contTuesday(); }
function contTuesdaySetup() {
  dropTriggers_('contTuesday');
  ScriptApp.newTrigger('contTuesday').timeBased().onWeekDay(ScriptApp.WeekDay.TUESDAY).atHour(8).inTimezone(CFG.TZ).create();
}
// הרצה יבשה: מספרים בלבד, לא שולח כלום
function funnelDry() {
  var data = launchData_(), tue = tueList_(data), by = {};
  tue.forEach(function (x) { by[x.track] = (by[x.track] || 0) + 1; });
  var out = JSON.stringify({ launch: launchList_(data).length, tuesday: tue.length, tracks: by, seatsLeft: kursLeft_() });
  log('funnelDry: ' + out);
  return out;
}
// מייל ניסיון לגילעד: 3 מיילי ההשקה, מייל מהסדרה ומייל של יום שלישי
function funnelTest() {
  var ms = [launchMail_('1', CFG.OWNER_NAME), launchMail_('2', CFG.OWNER_NAME), launchMail_('3', CFG.OWNER_NAME),
    funnelSeries_('claude', 'D2', CFG.OWNER_NAME, new Date('2027-01-02T12:00:00+02:00')), tueMail_(1, CFG.OWNER_NAME, 'kelim')];
  ms.forEach(function (m) { if (m) funnelSend_(CFG.OWNER_EMAIL, m, 'test', PARASHA_SLUG); });
  log('funnelTest: נשלח אליך');
}
// בתחתית כל מייל
function moreBlock_() {
  var a = function (u, t) { return '<a href="' + u + '" style="color:#1a5fb4;font-weight:bold">' + t + '</a>'; };
  return '<div style="margin-top:18px;border-top:2px solid #eee;padding-top:10px;font-size:14px">עוד מהמיזם: ' + a(CFG.SITE + '/kelim/', 'כל הכלים בחינם') + ' · ' +
    a(CFG.SITE + '/kelim/chanut/', 'הספרים שלי') + ' · ' + a(CFG.SITE + '/claude-kvutza/', 'קבוצת הבונים') + '</div>';
}
// 12.12.2026: פעימה אחרונה של דמי חנוכה ללידי הקורס. גילעד אישר את הנוסח והשליחה. חד-פעמי, רק ב-12.12.
var KURS_LAST_DAY = '2026-12-12';
var KURS_LAST_CAP = 470;
function kursLastMail_(name) {
  var url = CFG.SITE + '/matana/claude/shidrug/?utm_source=mail&utm_medium=once&utm_campaign=kurs_last';
  var first = firstPlain_(name), BR = '<br><br>';
  // דמי החנוכה: רק עד 12.12
  var chanuka = Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd') <= KURS_LAST_DAY;
  return [chanuka ? '🕎 הערב האחרון של דמי חנוכה: קורס שני במתנה לחבר' : 'קורס Claude: מחיר מייסדים, 147 ₪',
    'שלום' + (first ? ' ' + first : '') + ',' + BR +
    'אני גילעד רחמים, מפעיל מיזם חסד, ולכן אני מאפשר מחיר סמלי בלבד, וגם קופון למי שקשה לו.' + BR +
    (chanuka ? '<b>הערב נגמרים דמי החנוכה:</b> מי שמצטרפים לקורס Claude עד הלילה מקבלים קורס שני במתנה לחבר. פשוט משיבים למייל עם הכתובת שלו.' + BR : '') +
    '147 ₪ זה באמת כלום לעומת מה שתקבלו: 29 שיעורים בעברית פשוטה, בלי לדעת לתכנת.' + BR +
    'ולמה לא בחינם? כי מה שמקבלים בחינם נוטה להישאר בצד. את הסכום הסמלי אני מבקש כדי שזה באמת ישפיע עליכם ולא יעבור לידכם, וחבל.' + BR +
    'את כל מה שבניתי במיזם בניתי ככה: ישבתי, השקעתי ולמדתי. מי שמשקיע הוא זה שמרוויח, ורק כך אפשר לבנות דבר כזה.' + BR +
    gBtn(url, 'להצטרף לקורס ב-147 ₪') + BR +
    '147 ₪ בתשלום חד-פעמי ל-30 הנרשמים הראשונים, אחר כך 247 ₪. לא התאים? החזר מלא תוך 14 יום.<br>קשה לכם כרגע? השיבו למייל ואשלח קופון אישי.' + BR +
    'גילעד רחמים<br>מיזם חסד ללא כוונות רווח'];
}
// שולח לכולם; נעצר לפני מגבלת 6 הדקות וממשיך לבד בטריגר
function kursLast() { return kursLast_(false); }
function kursLastDry() { return kursLast_(true); }
function kursLast_(dryRun) {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'kursLast') ScriptApp.deleteTrigger(t); });
  var now = new Date(), start = now.getTime();
  if (!dryRun && (isShabbatOrHoliday(now) && Number(Utilities.formatDate(now, CFG.TZ, 'H')) < 17 || today_() !== KURS_LAST_DAY)) { log('kursLast: לא עכשיו'); return 0; }
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) { log('kursLast: ריצה אחרת פעילה'); ScriptApp.newTrigger('kursLast').timeBased().after(2 * 60 * 1000).create(); return 0; }
  var props = PropertiesService.getScriptProperties();
  var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS), data = sh.getDataRange().getValues();
  var blocked = removedEmails_(data), seen = {}, skip = {}, n = 0, fail = 0, more = false;
  data.forEach(function (x) { if (/^קנה/.test(String(x[C['סטטוס']])) || x[C['סטטוס']] === 'לא רלוונטי') skip[String(x[C['מייל']]).toLowerCase()] = 1; });
  var dayKey = 'series-sent:' + today_();
  // לידי Claude קודם, כי Gmail מוגבל לכ-500 ביום והרשימה ארוכה מזה (מהחדש לישן)
  var claude = [], rest = [];
  for (var k = data.length - 1; k >= 1; k--) (giftSlug_(data[k][C['מקור']]) === 'claude' ? claude : rest).push(k);
  var order = claude.concat(rest), nClaude = 0;
  for (var q = 0; q < order.length; q++) {
    var i = order[q], r = data[i], raw = String(r[C['מייל']] || '').trim(), em = raw.toLowerCase();
    if (!isGift_(r[C['מקור']]) || r[C['הסכמה לדיוור']] !== 'כן' || !em || seen[em] || blocked[em] || skip[em]) continue;
    if (String(r[C['הערות']] || '').indexOf(PENDING) > -1) continue;
    seen[em] = 1;
    if (props.getProperty('kurs-last:' + em)) continue;
    if (dryRun) { n++; if (giftSlug_(r[C['מקור']]) === 'claude') nClaude++; continue; }
    if (Number(props.getProperty(dayKey) || 0) >= KURS_LAST_CAP) { log('kursLast: הגענו לתקרה היומית'); break; }
    if (Date.now() - start > 270000) { more = true; break; }
    try {
      var m = kursLastMail_(r[C['שם']]);
      var html = wrapGift(m[1], unsubLink(r[C['טוקן']]), 'claude');
      var msg = { to: raw, subject: m[0], htmlBody: html, body: toText(html), name: 'גילעד רחמים – מיזם חסד', replyTo: SENDER_FROM };
      adLabel_(msg); salesFooter_(msg);
      var code = dress_(msg);
      var wait = API_LAST + API_GAP_MS - Date.now(); if (wait > 0) Utilities.sleep(wait);
      API_LAST = Date.now();
      gmailApiSend_(msg);
      countSent_(code);
      props.setProperty('kurs-last:' + em, '1');
      props.setProperty('kurs-once:' + em, '1');
      props.setProperty(dayKey, String(Number(props.getProperty(dayKey) || 0) + 1));
      n++; fail = 0;
    } catch (err) {
      log('kursLast, שורה ' + (i + 1) + ': ' + err);
      if (/per minute|rate.?limit/i.test(String(err))) { more = true; break; }
      if (++fail >= 8 || /quota|per day|daily/i.test(String(err))) { log('kursLast: נעצר, ' + err); break; }
    }
  }
  if (more) ScriptApp.newTrigger('kursLast').timeBased().after(60 * 1000).create();
  log((dryRun ? 'dry ' : '') + 'kursLast: ' + n + (dryRun ? ' · claude ' + nClaude : '') + (more ? ' (ממשיך)' : ' (סיום)'));
  lock.releaseLock();
  return n;
}
// בלוק קבוע בתחתית כל מייל בסדרה (3.12.2026, בקשת גילעד): איך נולד המיזם + כפתור למילה טובה בווטסאפ
function originBlock_(slug, short) {
  var praise = 'גילעד רחמים, קיבלתי את המיילים שלך ורציתי להגיד תודה. מה שאתה עושה בשביל כולם, מתוך מה שעברת, מחזק ומרגש. אתה גיבור, ממשיכים איתך 💚';
  return '<div style="margin-top:18px;padding:12px 14px;border-radius:10px;background:#f6f3ea;font-size:15px;line-height:1.6">' +
    (short ? '' : '<b>איך נולד המיזם</b><br>' +
    'אני הלום קרב קשה. אחרי הפציעה במלחמה גם היום-יום הפשוט נהיה קשה. בעזרת Claude בניתי לעצמי כלים שהחזירו לי את היום-יום, והחלטתי לפתוח את זה לכולם: מיזם חסד, בלי כוונת רווח.<br>') +
    'למילה טובה, שלחו לי ווטסאפ. זה מחזק אותי יותר ממה שנדמה לכם.<br>' +
    gBtn('https://wa.me/' + CFG.WA_INTL + '?text=' + encodeURIComponent(praise), '💚 לשלוח לגילעד רחמים מילה טובה', true) +
    '</div>';
}
// ---------- דף "30 שאלות לפגישה ראשונה" (sheelot): מייל מיידי + 4 מיילים, ומ-D5 עד D14 כלים מסדרת kelim ----------
// מקור הטופס "מתנה: sheelot" (assets/matanot-30.js). seriesLen_ ו-hasSeries_ למטה.
var SHEELOT_SLUG = 'sheelot';
var SHEELOT_MAILS = [
  { subj: 'מתנה נוספת: כרטיס שידוכים מעוצב', text: 'כרטיס שידוכים טוב אומר מי אתם בכמה שורות, בלי להתאמץ. הכנו כלי שבונה אותו איתכם: שאלה אחת בכל מסך, נוסחים מוכנים, ועיצוב להורדה.', label: 'לבנות כרטיס שידוכים', path: '/kelim/shiduchim/kartis/' },
  { subj: 'מה כותבים בהודעה הראשונה? 3 נוסחים', text: 'ההודעה הראשונה היא הרגע שהכי קל להיתקע בו. כותבים מה ראיתם בכרטיס, ומקבלים שלושה נוסחים מכבדים לבחירה.', label: 'לקבל 3 נוסחים', path: '/kelim/shiduchim/hodaa-rishona/' },
  { subj: 'תמונה טובה לכרטיס, ישר מהטלפון', text: 'לא צריך צלם. מעלים תמונה מהטלפון, והכלי חותך סביב הפנים, מבהיר ומנקה את הרקע. התמונה נשארת אצלכם במכשיר.', label: 'לסדר תמונה לכרטיס', path: '/kelim/shiduchim/tmuna/' },
  { subj: 'מהפגישה הראשונה ועד החופה: ליווי בחינם', text: 'שאלות לכל שלב, יומן פגישות פרטי ונוסחים מוכנים למה שבא אחר כך. מכאן יגיעו אליכם כלים שימושיים מהמיזם, ואפשר להסיר את עצמכם בכל רגע. בהצלחה גדולה, ושנשמע בשורות טובות.', label: 'לפתוח את הליווי', path: '/kelim/shiduchim/livui/' }
];
function seriesLen_(slug) { return DAILY_STEPS.length; }
function hasSeries_(slug) { return slug === SHEELOT_SLUG || !!(MATANA[slug] && DAILY.plan[slug]); }
// כתובת עם utm לפני העוגן: sheelot_m0 = המייל המיידי, sheelot_m1..4 = הסדרה
function sheelotUrl_(path, n, hash) {
  return CFG.SITE + path + '?utm_source=mail&utm_medium=series&utm_campaign=sheelot_m' + n + (hash || '');
}
// joined: המייל כבר ברשימת הפתיחה (שורת "קשר לחיים: הצטרפות" בגיליון) – שורת תודה במקום ההזמנה
function sheelotJoin_(n, joined) {
  if (joined) return '<div style="margin-top:20px;padding:12px 16px;border-radius:12px;background:#fff9e8">תודה שהצטרפת ל"קשר לחיים" 💛 <b>המאגר פתוח!</b><br>' +
    'עוד לא העלית כרטיס? מעלים, ואחרי אישור נכנסים ורואים כרטיסים:<br>' + gBtn(sheelotUrl_('/kelim/shiduchim/kartis/', n), 'להעלות את הכרטיס שלי') + '</div>';
  return '<div style="margin-top:20px;padding:14px 16px;border:2px solid #e8b94a;border-radius:12px;background:#fff9e8">' +
    '<b style="font-size:17px">🎁 מתנה שנייה מחכה לך: מה כותבים אחרי הפגישה?</b><br>' +
    '<b>"קשר לחיים" נפתח!</b> מצטרפים, מעלים כרטיס, ואחרי אישור רואים כרטיסים. ומקבלים מיד ערכת הפגישה השנייה: 10 הודעות מוכנות לאחרי הפגישה + 20 רעיונות לפגישה שנייה. ' +
    '"קשר לחיים" הוא אתר השידוכים של "מיזם הכלים של גילעד רחמים", למי שמחפש/ת קשר רציני שמוביל לחתונה. חצי דקה: גבר או אישה, גיל ואזור. בחינם: בלי מנוי ובלי תשלום על הודעה.<br>' +
    gBtn(sheelotUrl_('/kelim/matanot/30-sheelot/', n, '#kit'), 'להצטרף ולהעלות כרטיס') + '<br>' +
    '<span style="font-size:13px;color:#666">כבר הצטרפתם? תודה רבה, אין צורך לעשות דבר.</span></div>';
}
// קוד ההזמנה האישי (?h=) שנשמר בהערות בעת ההצטרפות, לפי מייל
function inviteCodes_(data) {
  var o = {};
  data.forEach(function (x) {
    var m = String(x[C['הערות']] || '').match(/קוד הזמנה: ([A-Za-z0-9]{5,12})/);
    if (m) o[String(x[C['מייל']]).toLowerCase()] = m[1];
  });
  return o;
}
// כפתור "להעביר לחבר/ה" (עם h= כשהקוד ידוע) ובלוק שותפים במיזם. n: 0-4, או 'kit' למייל המתנה השנייה
function sheelotShare_(n, invite) {
  var url = CFG.SITE + '/kelim/shiduchim/?utm_source=whatsapp&utm_medium=nirshamim&utm_campaign=mail_m' + n + (invite ? '&h=' + invite : '');
  var text = 'מצאתי את "קשר לחיים", אתר שידוכים של מיזם הכלים של גילעד רחמים: בחינם, בלי מנוי. אולי זה בשבילך 💛\n' + url;
  return '<div style="margin-top:18px">מכירים חבר/ה שמחפש/ת קשר רציני?<br>' +
    gBtn('https://wa.me/?text=' + encodeURIComponent(text), 'להעביר לחבר/ה בווטסאפ', true) + '</div>';
}
function sheelotShutaf_(n) {
  var done = 'שותף 💚 הצטרפתי כשותף במיזם הכלים (#shutaf-kesher)';
  return '<div style="margin-top:14px;padding:12px 14px;border-radius:12px;background:#f6f3ea;font-size:15px;line-height:1.6">' +
    '<b>שותפים במיזם</b><br>כל שותף במיזם, בכל סכום, מקבל ממני מתנה שווה.<br>' +
    gBtn(sheelotUrl_('/kelim/shutafim/', n), 'להצטרף לשותפים במיזם') + '<br>' +
    'הצטרפתם? ' + gBtn('https://wa.me/' + CFG.WA_INTL + '?text=' + encodeURIComponent(done), 'לכתוב לי "שותף" בווטסאפ', true) + '<br>מיזם חסד, בלי כוונת רווח.</div>';
}
// [נושא, גוף, תצוגה מקדימה] למייל n (1-4) בסדרה; null מעבר לסוף
function sheelotMail_(n, joined, invite) {
  var t = SHEELOT_MAILS[n - 1]; if (!t) return null;
  var hakdasha = n === 3 ? '<br><br>אפשר להקדיש יום לזיווג של חבר/ה, בן או בת: ' +
    '<a href="' + sheelotUrl_('/kelim/shiduchim/hakdasha/', n) + '" style="color:#1a5fb4;font-weight:bold">להקדשת יום</a>' : '';
  return [t.subj, 'שלום {שם},<br><br>' + t.text + '<br><br>' + gBtn(sheelotUrl_(t.path, n), t.label) + hakdasha +
    sheelotJoin_(n, joined) + sheelotShare_(n, invite) + sheelotShutaf_(n), ''];
}
function sendSheelotGift_(name, email, token, consent) {
  var invite = '';
  try { invite = inviteCodes_(sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS).getDataRange().getValues())[String(email).toLowerCase()] || ''; } catch (e) {}
  var inner = gHello(name) + ',<br><br>הנה 30 השאלות, שמורות לך גם כאן במייל. לא שואלים את כולן: בוחרים שתיים או שלוש, שואלים, ומקשיבים באמת.<br><br>' +
    gBtn(sheelotUrl_('/kelim/matanot/30-sheelot/', 0, '#matana'), 'לפתוח את 30 השאלות') + sheelotJoin_(0) + sheelotShare_(0, invite) + sheelotShutaf_(0) + (bridgeOn_() ? REPLY_ASK : '');
  giftSend(email, '30 השאלות שלך לפגישה ראשונה 🎁', wrapGift(inner, consent === 'כן' ? unsubLink(token) : '', SHEELOT_SLUG), SHEELOT_SLUG, bridgeOn_() ? SENDER_FROM : '');
}
// ---------- "קשר לחיים: הצטרפות" (5.12.2026): מי שהצטרף לרשימת הפתיחה מדף המתנה מקבל מיד את המתנה השנייה במייל ----------
// הרישום עצמו ב-D1 (tools/shiduchim-worker). כאן: מייל עם 10 ההודעות + 20 הרעיונות + הקישור האישי (לא נשמר בגיליון),
// שורה בגיליון (מקור KESHER_SRC, בלי סדרה), וסימון בשורת המתנה של אותו מייל. התוכן זהה ל-assets/matanot-30.js (נבדק בטסט).
var KESHER_SRC = 'קשר לחיים: הצטרפות';
var KESHER_MARK = 'הצטרף/ה לקשר לחיים';
var KIT_MSGS = [["נהניתי, אשמח להמשיך", "היי, רציתי להגיד תודה על הערב. היה לי ממש נעים לדבר איתך, ואשמח להיפגש שוב. מה דעתך?"], ["נהניתי, אשמח להמשיך", "נהניתי מאוד מהשיחה שלנו, במיוחד כשסיפרת על ___. אשמח להמשיך מאיפה שעצרנו. מתי נוח לך השבוע?"], ["נהניתי, אשמח להמשיך", "ערב טוב 🙂 אני עדיין [[חושב/חושבת]] על הצחוק שלנו על ___. אשמח לפגישה נוספת, אם גם [[את רוצה/אתה רוצה]]."], ["נהניתי, אשמח להמשיך", "תודה על הפגישה. הרגשתי שאפשר לדבר איתך בפשטות, וזה לא מובן מאליו. אשמח להכיר אותך יותר."], ["[[צריך/צריכה]] עוד פגישה כדי לדעת", "היה לי נעים איתך. אני עוד לא [[יודע/יודעת]] להגיד בדיוק מה אני [[מרגיש/מרגישה]], ואשמח לעוד פגישה כדי להכיר באמת. מתאים לך?"], ["[[צריך/צריכה]] עוד פגישה כדי לדעת", "בשבילי פגישה אחת זה מוקדם מדי לדעת. היה טוב, ואשמח לנסות עוד פעם, אולי במקום רגוע יותר. מה דעתך?"], ["לא מתאים, בכבוד ובחום", "תודה רבה על הערב ועל הפתיחות. חשבתי על זה בכנות, ואני [[מרגיש/מרגישה]] שזה לא הכיוון בשבילי. [[מאחל/מאחלת]] לך מכל הלב למצוא את [[מי שמתאימה/מי שמתאים]] לך."], ["לא מתאים, בכבוד ובחום", "היה נעים להכיר אותך. אני לא [[מרגיש/מרגישה]] שיש בינינו את החיבור שאני [[מחפש/מחפשת]], ורציתי להגיד לך את זה ישר ובכבוד. בהצלחה גדולה."], ["לא מתאים, בכבוד ובחום", "תודה על הזמן ועל השיחה הטובה. אחרי מחשבה, אני לא [[חושב/חושבת]] שנמשיך. [[את אישה מיוחדת/אתה אדם מיוחד]], ואני [[בטוח/בטוחה]] שהזיווג שלך בדרך."], ["כשקיבלת \"לא\"", "תודה שכתבת לי ישר, אני [[מעריך/מעריכה]] את זה. היה לי נעים להכיר אותך, ואני [[מאחל/מאחלת]] לך כל טוב ובשורות טובות."]];
var KIT_IDEAS = ["הליכה בטיילת או בפארק, עם קפה ביד", "ארוחת בוקר במקום שקט", "סיור בשכונה ישנה או בשוק", "מוזיאון קטן, ואחר כך שיחה על מה שכל אחד אהב", "פיקניק קטן עם משהו שהכנתם בעצמכם", "תצפית על השקיעה", "סדנה קצרה יחד: קרמיקה, בישול או אפייה", "חנות ספרים, וכל אחד בוחר ספר בשביל השני", "מסלול טבע קל עם מים", "גלידה וטיול ערב", "משחק קופסה בבית קפה", "סיור אוכל: שלוש עצירות קטנות", "קטיף עצמי בחווה, בעונה המתאימה", "גן בוטני או גן חיות", "התנדבות קצרה יחד, למשל חלוקת מזון", "הרצאה או שיעור פתוח בנושא שמעניין את שניכם", "נסיעה ברכבת לעיר אחרת, לשעתיים", "סירת פדלים או קיאק", "ערב של שאלות עומק: בוחרים שלוש שלא הספקתם בפעם הקודמת", "מקום שחשוב לאחד מכם, והסיפור שמאחוריו"];
function kitG_(t, g) { return String(t).replace(/\[\[([^\/\]]*)\/([^\]]*)\]\]/g, function (_, m, w) { return g === 'f' ? w : m; }); }
function kitHtml_(g) {
  var out = '<b style="font-size:17px">10 הודעות מוכנות לאחרי הפגישה הראשונה</b>', grp = '';
  KIT_MSGS.forEach(function (m) {
    var h = kitG_(m[0], g);
    if (h !== grp) { grp = h; out += '<div style="margin:12px 0 4px;font-weight:bold;color:#8a6a12">' + esc(h) + '</div>'; }
    out += '<div style="margin:0 0 8px;padding:8px 12px;border-right:4px solid #e8b94a;background:#fbf8ef;border-radius:6px">' + esc(kitG_(m[1], g)) + '</div>';
  });
  return out + '<br><b style="font-size:17px">בונוס: 20 רעיונות לפגישה שנייה ושלישית</b><ol style="margin:6px 0 0;padding-right:22px">' +
    KIT_IDEAS.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>';
}
function kesherJoin_(p) {
  var email = clean(p['email']).toLowerCase(), g = p['מגדר'] === 'f' ? 'f' : 'm';
  var tok = String(p['קוד'] || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 24);
  var invite = /^[A-Za-z0-9]{5,12}$/.test(String(p['הזמנה'] || '')) ? String(p['הזמנה']) : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return 'missing';
  if (tooMany('kesher:' + email, 2)) return 'ok';
  var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS), data = sh.getDataRange().getValues(), name = '';
  for (var i = data.length - 1; i >= 1; i--) {
    if (String(data[i][C['מייל']]).toLowerCase() !== email) continue;
    if (!name && data[i][C['שם']] && data[i][C['שם']] !== 'ללא שם') name = String(data[i][C['שם']]);
    if (isGift_(data[i][C['מקור']]) && String(data[i][C['הערות']]).indexOf(KESHER_MARK) < 0)
      sh.getRange(i + 1, C['הערות'] + 1).setValue(addNote_(data[i][C['הערות']], KESHER_MARK));
  }
  var utm = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(function (k) { return p[k] ? k + '=' + clean(p[k]) : ''; }).filter(String).join('&');
  var row = [];
  row[C['תאריך']] = new Date(); row[C['שם']] = name; row[C['טלפון']] = ''; row[C['מייל']] = email;
  row[C['מקור']] = KESHER_SRC; row[C['הסכמה לדיוור']] = 'מיילים על המאגר והכרטיס'; row[C['סטטוס']] = 'קשר לחיים';
  row[C['הערות']] = tok ? 'נרשם/ה חדש/ה' : 'כבר היה/תה ברשימה';
  if (invite) row[C['הערות']] = addNote_(row[C['הערות']], 'קוד הזמנה: ' + invite);
  else invite = inviteCodes_(data)[email] || '';
  row[C['עמוד']] = clean(p['_page']); row[C['utm']] = utm;
  sh.appendRow(COLS.map(function (_, k) { return sheetSafe(row[k] === undefined ? '' : row[k]); }));
  var note = '';
  if (!underDailyCap()) note = 'מייל המתנה השנייה לא נשלח: תקרה יומית';
  else {
    var inner = gHello(name) + ',<br><br>תודה שהצטרפת ל"קשר לחיים" 💛 המאגר פתוח! הנה המתנה השנייה, כמו שהבטחתי: ' +
      '10 הודעות מוכנות לאחרי הפגישה הראשונה, ו-20 רעיונות לפגישה שנייה ושלישית. מחליפים את ___ במשהו שהיה בפגישה, ושולחים.<br><br>' + kitHtml_(g) +
      '<br><b style="font-size:17px">עוד צעד אחד: הכרטיס שלך 💍</b><br>מספיק שם, גיל ואזור. הכרטיס לא מופיע בגוגל, ועובר אישור לפני פרסום. אחרי האישור נכנסים ורואים כרטיסים.<br>' +
      gBtn(CFG.SITE + '/kelim/shiduchim/kartis/?utm_source=mail&utm_medium=series&utm_campaign=sheelot_kit' + (tok ? '#me=' + tok : ''), 'להעלות את הכרטיס שלי') +
      (tok ? '<br><b>האזור האישי שלך ב"קשר לחיים"</b><br>שם מסמנים פנוי/תפוס, מזמינים חברים, ואפשר להסיר את עצמך בכל רגע. הקישור אישי, כדאי לשמור אותו:<br>' +
        gBtn(CFG.SITE + '/kelim/shiduchim/#me=' + tok, 'לאזור האישי שלי') : '') +
      '<br><br>בהצלחה, בעזרת ה\'. מיזם חסד, בלי כוונת רווח.' + sheelotShare_('kit', invite) + sheelotShutaf_('kit');
    try { giftSend(email, 'מה כותבים אחרי הפגישה? המתנה השנייה', wrapGift(inner, '', SHEELOT_SLUG, '10 הודעות מוכנות + 20 רעיונות לפגישה שנייה'), SHEELOT_SLUG); }
    catch (eM) { note = 'מייל המתנה השנייה נכשל'; log(note + ': ' + eM + ' | ' + email); }
  }
  if (note) sh.getRange(sh.getLastRow(), C['הערות'] + 1).setValue(addNote_(row[C['הערות']], note));
  try { push('💛 הצטרפות לקשר לחיים מדף המתנה', (name || 'ללא שם') + (tok ? '' : ' (כבר היה/תה ברשימה)')); } catch (eP) {}
  return 'ok';
}
// ---------- "קשר לחיים: דואר" (8.12.2026): מתנה על כל 3 מצטרפים, ומייל חד-פעמי לרשימה (אישור גילעד 7.12) ----------
// מגיע רק nonce. הכתובת נמשכת מהשרת (/claim, פעם אחת), כך שאי אפשר לשלוח מכאן לכתובת שרירותית. הטוקן לא נשמר ולא נרשם ביומן.
var KESHER_MAIL_SRC = 'קשר לחיים: דואר';
var KESHER_API = 'https://shiduchim.gilad4049.workers.dev';
var KESHER_OPEN_AT = 20;   // סף פתיחת המאגר
function kesherMailBody_(j) {
  var home = CFG.SITE + '/kelim/shiduchim/', BR = '<br><br>';
  var invite = home + '?h=' + j.code + '&utm_source=whatsapp&utm_medium=nirshamim';
  var sheli = home + 'sheli/?c=' + j.code + '&utm_source=mail&utm_medium=' + (j.kind === 'once' ? 'once' : 'gift') + '&utm_campaign=kesher_' + j.kind;
  var a = function (url) { return '<a href="' + url + '" style="color:#1a5fb4;font-weight:bold;word-break:break-all">' + url + '</a>'; };
  var out = '<div style="margin-top:22px;font-size:13px;color:#888">לא רוצים מיילים? להסרה מהרשימה: <a href="' + home + '#me=' + j.token + '" style="color:#888">' + home + '#me=' + j.token + '</a></div>';
  // שלב ב של המאגר (8.12): אישור כרטיס, תיקון, ומייל "העלאת הכרטיסים נפתחה". שלושתם עם קישור כניסה אישי
  var mine = home + '#me=' + j.token;
  var mg = CFG.SITE + '/kelim/shiduchim/maagar/?utm_source=mail&utm_campaign=kesher_' + j.kind + '#me=' + j.token;
  if (j.kind === 'open') {
    return ['המאגר של "קשר לחיים" נפתח 💍', 'שלום,' + BR + 'כמו שהבטחתי – הערב נפתח המאגר.' + BR +
      'אנחנו בתחילת הדרך: כל כרטיס נבדק אישית, ועוד כרטיסים מצטרפים. שווה להיכנס גם בהמשך השבוע.' + BR + gBtn(mg, 'להיכנס למאגר') + BR +
      'עוד אין לכם כרטיס? מעלים בשתי דקות, ורואים כרטיסים אחרי שהוא מאושר.<br>דרך הקשר נפתחת רק כששני הצדדים אומרים כן.' + BR +
      '☕ לזוג שנפגש דרך המאגר – 50 ₪ לקפה בפגישה הראשונה עליי, ומתנה אישית לכל אחד. פשוט משיבים למייל הזה.' + BR +
      'ובקשה אחת, מהלב: קשה לי לבד. מכירים רווק או רווקה טובים? שלחו להם את הקישור האישי שלכם. ככה כל אחד כאן שותף בבניית בית בישראל:' + BR +
      gBtn(home + '?h=' + j.code + '&utm_source=mail&utm_medium=share', 'הקישור האישי שלי לשיתוף') + BR + 'בחינם, בלי פרסומות. מיזם חסד, בלי כוונת רווח.<br>גילעד רחמים' + out]; }
  if (j.kind === 'approved') return ['הכרטיס שלך במאגר ✓', 'שלום,' + BR + 'הכרטיס שלך אושר ונשמר במאגר.' + BR + gBtn(mg, 'להיכנס למאגר') + BR +
    'הקישור אישי, לא להעביר אותו.' + BR + 'בהצלחה, בעזרת ה\',<br>גילעד רחמים' + out];
  if (j.kind === 'fix') return ['נשאר תיקון קטן בכרטיס', 'שלום,' + BR + 'נשאר תיקון קטן בכרטיס שלך. מה לתקן כתוב באזור האישי:<br>' +
    gBtn(mine, 'להיכנס ולתקן') + BR + 'הקישור אישי, לא להעביר אותו.' + BR + 'גילעד רחמים' + out];
  // הצעה לשיחה ותשובה חיובית: שום פרט על הצד השני, רק קישור לאזור האישי
  if (j.kind === 'offer') return ['מחכה לך בקשה לשיחה 💚', 'שלום,' + BR + 'מחכה לך בקשה לשיחה ב"קשר לחיים". הפרטים רק באזור האישי:<br>' +
    gBtn(mg, 'לראות ולענות') + BR + 'הקישור אישי, לא להעביר אותו.' + BR + 'בהצלחה, בעזרת ה\',<br>גילעד רחמים' + out];
  if (j.kind === 'match') return ['יש תשובה חיובית! 💚', 'שלום,' + BR + 'יש תשובה חיובית לבקשה ששלחת ב"קשר לחיים". הפרטים רק באזור האישי:<br>' +
    gBtn(mg, 'להיכנס ולראות') + BR + 'הקישור אישי, לא להעביר אותו.' + BR + 'בהצלחה, בעזרת ה\',<br>גילעד רחמים' + out];
  if (j.kind === 'cards') {
    var up = home + 'kartis/?utm_source=mail&utm_medium=cards&utm_campaign=kesher_cards#maagar';
    return ['אפשר להעלות את הכרטיס שלך 💚', 'שלום,' + BR + 'היום נפתחה העלאת הכרטיסים ל"קשר לחיים".' + BR +
      'ועדכון כן: כתבתי שהמיזם ייפתח כבר היום. הדפדוף בכרטיסים עוד לא נפתח. הוא ייפתח ברגע שיהיו 3 כרטיסים מכל צד, וכרגע הוא מחכה לכרטיסים הראשונים.' + BR +
      '<b>כבר בניתם כרטיס?</b> הוא שמור רק בטלפון שלכם. כדי שיופיע במאגר נכנסים מאותו טלפון ולוחצים "להעלות את הכרטיס שלי". לוקח דקה.<br>' +
      gBtn(up, 'להעלות את הכרטיס שלי') + BR +
      'לאזור האישי שלך:<br>' + gBtn(mine, 'להיכנס') + BR + 'גילעד רחמים' + out];
  }
  // תזכורת אחת בלבד להעלאת כרטיס (10.12.2026, אישור גילעד). נשלחת פעם אחת לכל נרשם בלי כרטיס
  if (j.kind === 'tizkoret') {
    var card = home + 'kartis/?utm_source=mail&utm_medium=reminder&utm_campaign=kesher_tizkoret#me=' + j.token;
    return ['חסר כרטיס אחד מכל צד, והמאגר נפתח', 'שלום, חנוכה שמח!' + BR +
      'כדי לפתוח את המאגר ב"קשר לחיים" חסרים רק שני כרטיסים: אחד של אישה ואחד של גבר. אולי שלך?' + BR +
      gBtn(card, 'להעלות את הכרטיס שלי') + BR +
      'מספיק שם, גיל ואזור. הכרטיס לא מופיע בגוגל, ועובר אישור לפני פרסום.' + BR + 'גילעד רחמים' + out];
  }
  if (j.kind === 'login') {
    var inUrl = home + '#me=' + j.token;
    var otp = /^\d{6}$/.test(String(j.otp || '')) ? '<b>באמצע העלאת כרטיס? לא לוחצים על הקישור.</b> חוזרים לדף של הכרטיס ומקלידים שם את הקוד:' + BR +
      '<div style="font-size:34px;font-weight:bold;letter-spacing:6px;direction:ltr">' + j.otp + '</div>' + BR + 'הקוד תקף חצי שעה. ' : '';
    return ['קישור הכניסה שלך ל"קשר לחיים"', 'שלום,' + BR + otp + 'לכניסה לאזור האישי לוחצים כאן:<br>' + gBtn(inUrl, 'להיכנס לאזור האישי') + BR +
      'הקישור אישי, לא להעביר אותו. הקישור הקודם הוחלף ולא יעבוד יותר.' + BR + 'לא ביקשת? הפרטים שלך לא השתנו. מעכשיו נכנסים עם הקישור הזה.' + BR + 'גילעד רחמים'];
  }
  if (j.kind === 'gift') return ['מגיעה לך מתנה שווה 🎁', 'שלום,' + BR + 'איזה כיף: ' + Number(j.n) + ' כבר הצטרפו ל"קשר לחיים" בזכותך. מגיעה לך מתנה שווה, והיא מחכה בדף האישי שלך:<br>' +
    gBtn(sheli, 'לפתוח את המתנה') + BR + 'ועוד דבר: המאגר פתוח! עוד אין כרטיס? מעלים באזור האישי, ואחרי אישור רואים כרטיסים.' + BR + 'תודה מכל הלב,<br>גילעד רחמים' + out];
  var total = Number(j.total), left = Math.max(0, KESHER_OPEN_AT - total);
  var need = left === 1 ? 'חסר רק עוד אחד' : 'חסרים רק עוד ' + left;
  var kartis = home + 'kartis/?utm_source=mail&utm_medium=once&utm_campaign=kesher_once';
  return ['אנחנו כבר ' + total + (left ? ', ' + need + ' לפתיחה! 💚' : ', ופותחים! 💚'), 'שלום,' + BR +
    '"קשר לחיים" כבר ' + total + ' נרשמים' + (left ? ', ו' + need + ' כדי לפתוח את המאגר!' : ', והגענו למספר שחיכינו לו!') + BR +
    "<b>בעזרת ה', בזכותכם נוכל לפתוח את המיזם להתחלה כבר היום בצהריים!!</b>" + BR +
    '<b>שלחו עכשיו לחברים ולחברות, בכל הכוח! 🎁 על כל 3 שמצטרפים דרככם מקבלים מתנה שווה נוספת.</b><br>' +
    'כל מי שתצרפו מקרב את הפתיחה ואולי גם חתונה.<br>' +
    gBtn('https://wa.me/?text=' + encodeURIComponent('קשר לחיים – שידוכים בחינם. מצטרפים כאן: ' + invite), 'לשלוח לחברים בווטסאפ') + BR +
    '<b>☕ ולכל זוג שמחליט לצאת לפגישה ראשונה: הקפה הראשון עלינו, מתנה של 50 ₪, ועוד מתנה אישית לכל אחד בפרטי, ממני באהבה 💚</b>' + BR +
    'ותכינו כבר עכשיו כרטיס שידוכים עם תמונה, בהקדם:<br>' + a(kartis) + BR +
    'זה הקישור האישי שלך:<br>' + a(invite) + BR +
    'בדף האישי שלך רואים כמה הצטרפו בזכותך:<br>' + a(sheli) + BR +
    '- על כל 3 שהצטרפו דרכך מחכה לך מתנה שווה (גם ב-6 וב-9).<br>- מי שצירף 3 נכנס ראשון כשהמאגר נפתח.<br>- אם מישהו שהצטרף דרכך יתארס, נעדכן אותך. זו שותפות בזכות של בית בישראל.' + BR +
    'רוצים לשתף בסטטוס? יש כאן תמונה וסרטון מוכנים:<br>' + a(sheli + '#status') + BR +
    'אשמח שתענו לי במילה אחת: "בפנים".' + BR + 'גילעד רחמים' + out];
}
var KESHER_KINDS = ['once', 'gift', 'login', 'approved', 'fix', 'admin', 'cards', 'offer', 'match', 'report', 'tizkoret', 'open'];
function kesherMail_(p) {
  var nonce = String(p.nonce || '');
  if (!/^[A-Za-z0-9]{16,40}$/.test(nonce)) return 'missing';
  // מכסת MailApp נגמרה או שמורה: שולחים דרך Gmail API, כמו המייל המיידי לנרשם (14.12.2026: קישורי כניסה נתקעו בתור)
  var api = typeof Gmail !== 'undefined' && PropertiesService.getScriptProperties().getProperty('GMAIL_API_ON') !== '0';
  var quota = MailApp.getRemainingDailyQuota();
  if (quota < 1 && !api) return 'cap';   // אין שום דרך לשלוח: בלי claim ובלי לספור בתקרה היומית
  if (!underDailyCap()) return 'cap';                       // לפני claim: ה-nonce נשאר לשליחה מאוחרת
  var j;
  try {
    var r = UrlFetchApp.fetch(KESHER_API + '/claim', { method: 'post', contentType: 'application/json', payload: JSON.stringify({ nonce: nonce }), muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) return 'gone';
    j = JSON.parse(r.getContentText());
  } catch (eC) { log('קשר לחיים: claim נכשל: ' + eC); return 'error'; }
  if (KESHER_KINDS.indexOf(j.kind) < 0) return 'kind';   // סוג לא מוכר לא יקבל את מייל הרשימה בטעות
  if (j.kind === 'admin' || j.kind === 'report') {   // התראה לגילעד בלבד, בלי שום פרט של נרשם
    var t = j.kind === 'report' ? 'דיווח חדש במאגר (' + Number(j.n) + ' פתוחים)' : 'כרטיס חדש מחכה לאישור (' + Number(j.n) + ' בתור)';
    var how = j.kind === 'report' ? '. לפתוח את "קשר לחיים – אישור כרטיסים" משולחן העבודה וללחוץ "דיווחים".' : '. לפתוח את "קשר לחיים – אישור כרטיסים" משולחן העבודה.';
    try { MailApp.sendEmail({ to: CFG.OWNER_EMAIL, subject: 'קשר לחיים: ' + t, body: t + how }); }
    catch (eA) { log('קשר לחיים: התראת מנהל נכשלה: ' + eA); return 'fail'; }
    return 'sent';
  }
  var m = kesherMailBody_(j);
  try {
    NOW_API = api && quota <= MAIL_RESERVE;
    giftSend(j.email, m[0], wrapGift(m[1], '', SHEELOT_SLUG), SHEELOT_SLUG, bridgeOn_() ? SENDER_FROM : '');
  }
  catch (eM) {
    log('קשר לחיים: מייל ' + j.kind + ' נכשל: ' + eM);
    // מייל הפתיחה חוזר לתור (כתובת פסולה לא, כדי שלא תנוסה שוב ושוב)
    if (j.kind === 'open' && !/invalid (to|recipient|email)/i.test(String(eM))) {
      try { UrlFetchApp.fetch(KESHER_API + '/unclaim', { method: 'post', contentType: 'application/json', payload: JSON.stringify({ nonce: nonce }), muteHttpExceptions: true }); }
      catch (eU) { log('קשר לחיים: unclaim נכשל: ' + eU); }
    }
    return 'fail';
  } finally { NOW_API = false; }
  return 'sent';
}
// הסדרה היומית: אוספים מי שמגיע לו מייל, ממיינים (D1 לחדשים קודם, אחר כך מי שחיכה הכי הרבה), ושולחים עד התקרה
function giftSeries_(dryRun) {
  dryRun = dryRun === true;                               // טריגר זמן מעביר אובייקט אירוע
  var now = new Date();
  if (!dryRun && isShabbatOrHoliday(now)) return [];
  if (!dailyOn_()) return [];
  if (!dryRun && !dailyGuard_()) return [];
  var props = PropertiesService.getScriptProperties();
  if (!dryRun && !props.getProperty('daily-start')) props.setProperty('daily-start', String(now.getTime()));
  var warm = now.getTime() - Number(props.getProperty('daily-start') || now.getTime()) < DAILY_WARM_DAYS * 864e5;
  var evening = Number(Utilities.formatDate(now, CFG.TZ, 'H')) >= 15;   // בערב רק D1 לחדשים; הסדרה עצמה בבוקר
  var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS);
  var data = sh.getDataRange().getValues(), sent = [], seen = {}, blocked = removedEmails_(data), lastTo = lastSentByEmail_(data);
  var gKey = function (x) { return String(x[C['מייל']]).toLowerCase() + '|' + giftSlug_(x[C['מקור']]); };
  var reached = {}, stopped = {}, joined = {};             // השלב המתקדם ביותר לכל כתובת ודף, מי שסומן "לא רלוונטי", ומי שהצטרף ל"קשר לחיים"
  data.forEach(function (x) {
    if (x[C['מקור']] === KESHER_SRC) joined[String(x[C['מייל']]).toLowerCase()] = 1;
    if (!isGift_(x[C['מקור']])) return;
    if (x[C['סטטוס']] === 'לא רלוונטי') stopped[gKey(x)] = 1;
    var n = dailyIdx_(x[C['שלב בסדרה']]);
    if (n > -1 && !(reached[gKey(x)] > n)) reached[gKey(x)] = n;
  });
  var cand = [];
  for (var i = data.length - 1; i >= 1; i--) {             // מהליד החדש לישן, כדי ש-seen ישאיר את השורה החדשה
    var r = data[i];
    if (!isGift_(r[C['מקור']]) || isParasha_(r[C['מקור']]) || r[C['הסכמה לדיוור']] !== 'כן' || !r[C['מייל']] || r[C['סטטוס']] !== 'מתנה') continue;
    var em = String(r[C['מייל']]).toLowerCase();
    if (seen[em] || blocked[em]) continue;
    seen[em] = 1;
    var slug = giftSlug_(r[C['מקור']]);
    if (!hasSeries_(slug) || stopped[gKey(r)]) continue;
    var idx = reached.hasOwnProperty(gKey(r)) ? reached[gKey(r)] : -1;
    if (idx >= seriesLen_(slug) - 1) continue;             // השלב האחרון נשלח – הסדרה הסתיימה
    if (String(r[C['הערות']] || '').indexOf(PENDING) > -1) continue;   // קודם מייל המתנה
    var signup = r[C['תאריך']] instanceof Date ? r[C['תאריך']] : now, lastSent = lastTo[em];
    if (idx === -1) {                                      // D1: יום אחרי ההרשמה, כמו G1
      var due = addDays(signup, 1);
      if (due > now) { if (!dryRun && !sameNext_(r[C['מייל הבא']], due)) sh.getRange(i + 1, C['מייל הבא'] + 1).setValue(due); continue; }
    } else if (evening) continue;
    var gap = warm && now - signup > 14 * 864e5 ? 44 : DAILY_GAP_H;
    if (lastSent && now - lastSent < gap * 3600e3) continue;
    cand.push({ i: i, r: r, slug: slug, idx: idx, last: lastSent ? lastSent.getTime() : 0 });
  }
  cand.sort(function (a, b) { return (a.idx === -1 ? 0 : 1) - (b.idx === -1 ? 0 : 1) || a.last - b.last; });
  var cap = seriesCap_(), answered = bridgeOn_() ? replyDone_(data) : null, invites = inviteCodes_(data);
  for (var k = 0; k < cand.length && sent.length < cap; k++) {
    var c = cand[k], step = DAILY_STEPS[c.idx + 1];
    // בקשת תשובה בכל מייל (6.12.2026; גם sheelot מ-7.12): עד שענו
    var ask = !!answered && !answered[String(c.r[C['מייל']]).trim().toLowerCase()];
    var m = dailyMail_(c.slug, step, c.r[C['שם']], !!joined[String(c.r[C['מייל']]).toLowerCase()], ask, invites[String(c.r[C['מייל']]).toLowerCase()], c.r[C['תאריך']]);
    if (!m) { log('dailyMail חסר: ' + c.slug + ' ' + step); continue; }
    if (dryRun) { sent.push((c.i + 1) + ':' + c.slug + ':' + step); continue; }
    if (!takeSeries_()) break;
    var html = wrapGift(fillName_(m[1], c.r[C['שם']]), unsubLink(c.r[C['טוקן']]), c.slug, m[2]);
    try {
      giftSend(c.r[C['מייל']], m[0], html, c.slug, ask ? SENDER_FROM : '');
      sent.push((c.i + 1) + ':' + c.slug + ':' + step);
      dailyBump_();
      sh.getRange(c.i + 1, C['שלב בסדרה'] + 1, 1, 2).setValues([[step, c.idx + 2 < seriesLen_(c.slug) ? addDays(now, 1) : '']]);
      sh.getRange(c.i + 1, C['נשלח לאחרונה'] + 1).setValue(now);
    } catch (err) { log('מתנות, שורה ' + (c.i + 1) + ': ' + err); }
  }
  if (sent.length || cand.length) log((dryRun ? 'dry ' : '') + 'giftDaily: ' + sent.length + '/' + cand.length + (sent.length ? ' · ' + sent.join(', ') : ''));
  return sent;
}
function giftNurture(dryRun) { return giftSeries_(dryRun); }
// בדיקה מהעורך: שולח לגילעד את 14 המיילים של דף אחד (ברירת מחדל: claude)
function testSendDaily(slug) {
  slug = typeof slug === 'string' ? slug : 'claude';
  DAILY_STEPS.forEach(function (s) {
    var m = dailyMail_(slug, s, 'גילעד רחמים'); if (!m) return;
    giftSend(CFG.OWNER_EMAIL, '[יומי ' + slug + ' ' + s + '] ' + m[0], wrapGift(m[1].replace(/\{שם\}/g, 'גילעד רחמים'), unsubLink('test'), slug, m[2]), slug);
  });
}
// בדיקה מהעורך: שולח לגילעד את מייל המתנה וכל מיילי הסדרה של כל דף (כ-30 מיילים, פעם אחת)
function testSendGifts() {
  Object.keys(MATANA).forEach(function (slug) {
    sendGiftEmail('גילעד רחמים', CFG.OWNER_EMAIL, 'test', 'כן', slug);
    GIFT_STEPS.forEach(function (s) {
      var m = giftMail(slug, s[0]);
      giftSend(CFG.OWNER_EMAIL, '[דוגמה ' + slug + ' ' + s[0] + '] ' + m[0], wrapGift(m[1].replace(/\{שם\}/g, 'גילעד רחמים'), unsubLink('test'), slug, m[2]), slug);
    });
  });
}
// בדיקה מהעורך: מדמה שליחת טופס מדף מתנה
function testPostGift() {
  return doPost({ parameter: { 'שם': 'בדיקה – Claude', 'email': CFG.OWNER_EMAIL, 'מקור': 'מתנה: roe', 'utm_source': 'test', 'utm_content': 'x', 'מאשר/ת קבלת עדכונים': 'כן' } }).getContent();
}

// ---------- סדרות הקונים (גילעד אישר הפעלה 24.11.2026: "בטח שמאשר הפעלה!") ----------
var BUYER_SERIES_ON = true;
var BUYER_STEPS = { 'קנה קטן': [['B1', 0], ['B2', 2], ['B3', 5], ['B4', 8]], 'קנה קבוצה': [['B1', 0], ['B2', 2], ['B3', 5], ['B4', 8]], 'קנה גדול': [['K1', 0], ['K2', 2], ['K3', 7], ['K4', 14]] };
var BUYER_REFUND = '14 יום לנסות בשקט. לא מתאים? מחזיר לך את הכסף, בלי שאלות. לא הספקת לבדוק? כתוב לי בווטסאפ ואאריך לך את תקופת הניסיון, באהבה.';
var BUYER_WHY = 'זה מיזם חסד. אז למה בכלל תשלום? כי למדתי שמה שמקבלים בחינם נשאר בצד. תשלום סמלי גורם לך לפתוח, לנסות ולהשתמש באמת, וזו כל המטרה שלי.';
var BUYER_INCOME = 'ההכנסות מחזיקות את המיזם ומאפשרות לי להמשיך לבנות כלים בחינם לכולם';
// לכל משפך: הצעד הראשון, כלי להדרכה, מה הלקוח מקבל כשהוא משדרג, ודוגמת חישוב (דוגמה בלבד, לא הבטחה)
var BUYER_INFO = {
  'roe': { act: 'מדפיסים את דף רשימת המסמכים ושולחים אותו ללקוח הבא', tool: ['/kelim/mismachim-leroe-cheshbon/', 'מדריך המסמכים ללקוח'], up: ['כלי חישוב ממותג אחד של המשרד, עם כפתור ווטסאפ וקוד QR', '/matana/roe/shidrug/'], save: 'משרד ששולח ל-40 לקוחות בחודש רשימת מסמכים ידנית של 10 דקות לכל אחד, יכול לחסוך כשש שעות בחודש' },
  'orchei-din': { act: 'פותחים את טופס איסוף המסמכים ושולחים אותו ללקוח החדש', tool: ['/kesef/pitzuyim-pitorin/', 'מחשבון פיצויי פיטורין'], up: ['מחשבון זכויות ממותג של המשרד, עם כפתור ווטסאפ וקוד QR', '/matana/orchei-din/shidrug/'], save: 'משרד שעונה ל-30 פניות בחודש על שאלות חישוב של 5 דקות כל אחת, יכול לחסוך כשעתיים וחצי בחודש' },
  'esek': { act: 'בוחרים פוסט אחד מהערכה ומפרסמים אותו היום', tool: ['/esek/mivtza/', 'מודעת מבצע לסטטוס'], up: ['כלי אחד בלוגו ובצבעי העסק שלכם, עם כפתור ווטסאפ וקוד QR', '/matana/esek/shidrug/'], save: 'עסק שמקבל 20 שאלות מחיר בחודש וחוסך 5 דקות בכל אחת, יכול לחסוך כשעה וחצי בחודש' },
  'kelim': { act: 'בוחרים פוסט אחד מהערכה ומפרסמים אותו היום', tool: ['/kelim/tochen/mail/', 'ניסוח מיילים'], up: ['כלי אחד בלוגו ובצבעי העסק שלכם, עם כפתור ווטסאפ וקוד QR', '/matana/kelim/shidrug/'], save: 'עסק שכותב 20 מיילים בחודש וחוסך 5 דקות בכל אחד, יכול לחסוך כשעה וחצי בחודש' },
  'claude': { act: 'פותחים את קבוצת הווטסאפ ושואלים בה את השאלה הראשונה שלכם', tool: ['/kelim/tochen/', 'כלי הכתיבה והתרגום'], up: ['הקורס המלא: לעבוד עם Claude, מחיר מייסדים 147 ₪ ל-30 הראשונים', '/matana/claude/shidrug/'], save: '' },
  'mohel-kurs': { act: 'קוראים את המפה ובוחרים את השלב הראשון שלכם', tool: ['/kodesh/mohalim/', 'הכלים למוהלים'], up: ['הקורס המלא למוהלים, עם ליווי מעשי', '/matana/mohel-kurs/shidrug/'], save: '' }
};
function buyerMail(slug, step) {
  var I = BUYER_INFO[slug], BR = '<br><br>', SIGN = BR + 'אני כאן לכל שאלה בווטסאפ או במייל.<br>גילעד רחמים', mk = slug === 'mohel-kurs';
  var tl = function (u, t) { return gBtn(pUrl('https://hakelim.com' + u, slug, step), t); };
  var wa = function (t) { return gWa(slug, t, 'שאלה? כתבו לי בווטסאפ'); };
  var why = '<div style="margin:14px 0;padding:10px 14px;border:1px dashed #e8b94a;border-radius:10px;font-size:14px">' + BUYER_WHY + (mk ? '' : ' ' + BUYER_INCOME + '. ככה כולם מרוויחים: אתה מקבל כלי שחוסך לך זמן וכסף, והמיזם ממשיך לתת כלים בחינם לעוד אנשים.') + '</div>';
  var refund = mk ? '' : '<div style="margin:10px 0;font-size:14px"><b>אחריות 14 יום.</b> ' + BUYER_REFUND + '</div>';
  var ps = function (u) { return mk ? '' : BR + 'נ.ב. ' + BUYER_REFUND + ' <a href="' + pUrl('https://hakelim.com' + u, slug, step) + '">לפרטים ולרכישה</a>'; };
  if (step === 'B1') return ['תודה על הרכישה, וככה מתחילים', 'שלום {שם},' + BR + 'תודה על הרכישה. הקבצים והקבלה נמצאים בדף ההורדה של Payhip ובמייל שקיבלתם ממנו. הצעד הראשון: ' + I.act + '.' + SIGN];
  if (step === 'B2') return ['דקה אחת וזה נראה כמו שלכם', 'שלום {שם},' + BR + 'הקבצים ניתנים לעריכה. מחליפים את שם המקום ואת הלוגו בשלכם, שומרים, ומשתמשים. אם משהו לא עובד, ענו למייל הזה ואתקן.' + SIGN];
  if (step === 'B3') return ['כלי חינמי אחד שמשלים את מה שקניתם', 'שלום {שם},' + BR + 'הכלי הבא הוא בחינם ומשלים את מה שקניתם:' + BR + tl(I.tool[0], I.tool[1]) + BR + 'ואם חסר לכם כלי אחר, כתבו לי איזה, ואשתדל לבנות.' + SIGN];
  if (step === 'B4') {
    var sv = I.save ? BR + 'דוגמה לחישוב, לא הבטחה: ' + I.save + '.' : '';
    return ['השלב הבא, אם זה מתאים לכם', 'שלום {שם},' + BR + 'אם מה שקניתם עבד לכם והייתם רוצים לקחת אותו צעד קדימה: ' + I.up[0] + '.' + sv + BR + tl(I.up[1], 'לפרטים') + why + refund + ps(I.up[1]) + SIGN];
  }
  if (step === 'K1') return ['ההזמנה התקבלה, מה אני צריך ממכם', 'שלום {שם},' + BR + 'תודה! כדי להתחיל אני צריך: לוגו (קובץ תמונה), צבעים אם יש, והכתובת שתרצו לקישור. אפשר לשלוח בווטסאפ או להשיב למייל הזה. את הקישור לקבוצת הליווי אשלח בהודעה אישית.' + BR + wa('שלום גילעד רחמים, רכשתי ואני רוצה להתחיל') + SIGN];
  if (step === 'K2') return ['הגיע אליי הלוגו?', 'שלום {שם},' + BR + 'בדיקה קצרה: הצלחתם לשלוח את הלוגו והצבעים? אם משהו תקוע, כתבו לי ונסגור את זה היום.' + BR + wa('שלום גילעד רחמים, בקשר להזמנה שלי') + SIGN];
  if (step === 'K3') return ['הכלי שלכם מוכן', 'שלום {שם},' + BR + 'הכלי מוכן. הקישור, קוד ה-QR והסבר קצר איך משתפים אותו נמצאים בהודעה האישית שלי. כדאי לשלוח אותו השבוע ללקוח אחד ולראות מה קורה.' + SIGN];
  return ['שאלה קטנה אחרונה', 'שלום {שם},' + BR + 'אם אתם מרוצים, אשמח להמלצה של משפט או שניים שאפשר לפרסם בשמכם. ואם לא הכול עבד כמו שרציתם, ספרו לי, זה עוזר לי יותר.' + BR + wa('שלום גילעד רחמים, בקשר למה שקניתי') + SIGN];
}
// הזמנה להיות שותף: לא נשלחת אוטומטית, והאחוז ריק בכוונה (גילעד קובע ומפעיל)
var PARTNER_PCT = '';
function partnerInviteMail(slug) {
  if (!PARTNER_PCT) return null;
  var BR = '<br><br>';
  return ['רוצים להרוויח מלהמליץ?', 'שלום {שם},' + BR + 'אם זה עזר לכם, אתם מוזמנים להיות שותפים: מקבלים קישור אישי, ועל כל רכישה דרכו ' + PARTNER_PCT + ' מהסכום. ענו למייל הזה ואשלח את הפרטים והקישור.' + BR + 'אני כאן לכל שאלה בווטסאפ או במייל.<br>גילעד רחמים'];
}
function buyerNurture(dryRun) {
  dryRun = dryRun === true;                               // טריגר זמן מעביר אובייקט אירוע
  if (!BUYER_SERIES_ON && !dryRun) return [];
  if (!dryRun && isShabbatOrHoliday(new Date())) return [];
  var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS), data = sh.getDataRange().getValues(), today = new Date(), sent = [], seen = {}, blocked = removedEmails_(data);
  for (var i = 1; i < data.length && sent.length < 25; i++) {
    var r = data[i], stage = r[C['שלב']], steps = BUYER_STEPS[stage];
    if (r[C['סטטוס']] !== 'קנה' || !steps || r[C['הסכמה לדיוור']] !== 'כן' || !r[C['מייל']]) continue;
    var em = String(r[C['מייל']]).toLowerCase(); if (seen[em] || blocked[em]) continue;
    var slug = stage === 'קנה קבוצה' ? 'claude' : giftSlug_(r[C['מקור']]); if (!BUYER_INFO[slug]) continue;
    var due = r[C['מייל הבא']]; if (!(due instanceof Date) || due > today) continue;
    var last = String(r[C['שלב בסדרה']] || ''), idx = -1;
    steps.forEach(function (s, k) { if (s[0] === last) idx = k; });
    var nxt = steps[idx + 1]; if (!nxt) continue;
    if (!dryRun && !takeSeries_()) break;
    seen[em] = 1;
    var m = buyerMail(slug, nxt[0]), html = wrapGift(fillName_(m[1], r[C['שם']]), unsubLink(r[C['טוקן']]), slug);
    if (dryRun) { sent.push((i + 1) + ':' + slug + ':' + nxt[0]); continue; }
    try {
      giftSend(r[C['מייל']], m[0], html, slug);
      sent.push((i + 1) + ':' + slug + ':' + nxt[0]);
      var after = steps[idx + 2];
      sh.getRange(i + 1, C['שלב בסדרה'] + 1, 1, 2).setValues([[nxt[0], after ? addDays(today, after[1] - nxt[1]) : '']]);
      sh.getRange(i + 1, C['נשלח לאחרונה'] + 1).setValue(today);
    } catch (err) { log('קונים, שורה ' + (i + 1) + ': ' + err); }
  }
  if (sent.length) log((dryRun ? 'dry ' : '') + 'buyerNurture: ' + sent.join(', '));
  return sent;
}
// בדיקה מהעורך: שולח לגילעד את כל מיילי הקונים של כל המשפכים
function testSendBuyers() {
  Object.keys(BUYER_INFO).forEach(function (slug) {
    ['B1', 'B2', 'B3', 'B4', 'K1', 'K2', 'K3', 'K4'].forEach(function (s) {
      var m = buyerMail(slug, s);
      giftSend(CFG.OWNER_EMAIL, '[דוגמה קונה ' + slug + ' ' + s + '] ' + m[0], wrapGift(m[1].replace(/\{שם\}/g, 'גילעד רחמים'), '', slug), slug);
    });
  });
}

// ---------- ערכת שולחן שבת לפרשה (/matana/parasha/, 1.12.2026) ----------
// מייל מתנה מיד עם ערכת השבוע, ואחר כך ערכה אחת בכל יום חמישי (נקרא מ-dailyNurture, בלי טריגר נוסף).
// לא נכנס לסדרות העסקים. בעמודה 'שלב בסדרה' נשמר "K<תאריך השבת>" = הערכה האחרונה שנשלחה.
// שבוע חדש: מוסיפים שורה ל-PARASHA_KITS ופורסים. אין שורה לשבוע = לא שולחים, וגילעד מקבל התראה אחת.
// הקדשה שהתקבלה: ממלאים dedication בשורת השבוע (למשל 'לעילוי נשמת ... בן ...') ופורסים; היא תופיע בראש המיילים של אותו שבוע.
var PARASHA_SLUG = 'parasha';
var PARASHA_FROM = 'גילעד רחמים – מיזם הכלים';
var PARASHA_KITS = [
  { date: '2026-12-05', name: 'וישב', pdf: 'https://hakelim.com/assets/erka/vayeshev-5787.pdf', dedication: '',
    mekarev: 'ספר לי מה עובר עליך, אני רוצה לשמוע.',
    mekarevWhy: 'בפרשה יוסף מספר את חלומותיו, והאחים שומעים ומתרחקים. השבת אפשר לשאול כל ילד בשולחן שאלה אחת – ולהקשיב לתשובה עד הסוף.',
    mekarevLink: '/kelim/horut/hadrachat-horim/' },
  { date: '2026-12-12', name: 'מקץ', pdf: 'https://hakelim.com/assets/erka/miketz-5787.pdf', dedication: '',
    mekarev: 'ספר לי עוד, אני מקשיב.',
    mekarevWhy: 'בפרשה פרעה מספר ליוסף את חלומותיו, ויוסף שומע הכול לפני שהוא עונה. נסו השבת להקשיב לילד אחד בשולחן בלי לתקן ובלי למהר לענות.',
    mekarevLink: '/kelim/horut/hadrachat-horim/' },
  { date: '2026-12-19', name: 'ויגש', pdf: 'https://hakelim.com/assets/erka/vayigash-5787.pdf', dedication: '',
    mekarev: 'אני רואה שזה חשוב לך.',
    mekarevWhy: 'בפרשה יהודה ניגש ליוסף ומדבר מהלב על אביו ועל בנימין. ילד שמרגיש שרואים מה חשוב לו – פותח את הלב.',
    mekarevLink: '/kelim/horut/' },
  { date: '2026-12-26', name: 'ויחי', pdf: 'https://hakelim.com/assets/erka/vayechi-5787.pdf', dedication: '',
    mekarev: 'מה שאני הכי אוהב אצלך זה...',
    mekarevWhy: 'יעקב מברך כל אחד מבניו בברכה משלו: „איש אשר כברכתו ברך אתם” (בראשית מ״ט, כ״ח). השבת – תגידו לכל ילד בשולחן דבר אחד טוב שהוא רק שלו.',
    mekarevLink: '/kelim/horut/chanoch-lanaar/' },
  { date: '2027-01-02', name: 'שמות', pdf: 'https://hakelim.com/assets/erka/shemot-5787.pdf', dedication: '',
    mekarev: 'ראיתי כמה השקעת.',
    mekarevWhy: 'משה יוצא אל אחיו „וירא בסבלתם” (שמות ב׳, י״א) – הוא רואה אותם. ילדים צריכים שיראו את המאמץ שלהם, לא רק את התוצאה.',
    mekarevLink: '/kelim/horut/hadrachat-horim/' },
  { date: '2027-01-09', name: 'וארא', pdf: 'https://hakelim.com/assets/erka/vaera-5787.pdf', dedication: '',
    mekarev: 'נראה שהיה לך יום ארוך. אני פה כשתרצה לדבר.',
    mekarevWhy: 'בפרשה העם לא שומע את משה „מקצר רוח ומעבדה קשה” (שמות ו׳, ט׳). גם ילד שלא מקשיב אולי פשוט עייף – אפשר לחכות לו.',
    mekarevLink: '/kelim/horut/hadrachat-horim/' },
  { date: '2027-01-16', name: 'בא', pdf: 'https://hakelim.com/assets/erka/bo-5787.pdf', dedication: '',
    mekarev: 'יש לך שאלה? אני אשמח לענות.',
    mekarevWhy: 'בפרשה כתוב „והגדת לבנך” (שמות י״ג, ח׳). השבת תנו לילד לשאול שאלה, וענו עליה בסבלנות עד הסוף.',
    mekarevLink: '/kelim/horut/omanut-hasheela/' },
  { date: '2027-01-23', name: 'בשלח', pdf: 'https://hakelim.com/assets/erka/beshalach-5787.pdf', dedication: '',
    mekarev: 'צריך יד? אני איתך.',
    mekarevWhy: 'בפרשה „ואהרן וחור תמכו בידיו” (שמות י״ז, י״ב). השבת הציעו לילד עזרה קטנה עוד לפני שהוא מבקש.',
    mekarevLink: '/kelim/horut/hadrachat-horim/' },
  { date: '2027-01-30', name: 'יתרו', pdf: 'https://hakelim.com/assets/erka/yitro-5787.pdf', dedication: '',
    mekarev: 'מה שלומך? אני רוצה לשמוע.',
    mekarevWhy: 'בפרשה משה ויתרו „וישאלו איש לרעהו לשלום” (שמות י״ח, ז׳). השבת שאלו כל ילד בשולחן מה שלומו, וחכו לתשובה.',
    mekarevLink: '/kelim/horut/hadrachat-horim/' }
];
function isParasha_(src) { return isGift_(src) && giftSlug_(src) === PARASHA_SLUG; }
// תאריך השבת של השבוע (ראשון עד שבת). בשבת מ-18:00 – כבר השבת הבאה
function parashaWeek_(d) {
  var u = Number(Utilities.formatDate(d, CFG.TZ, 'u')), h = Number(Utilities.formatDate(d, CFG.TZ, 'H'));
  var n = u === 6 && h >= 18 ? 7 : (6 - u + 7) % 7;
  var noon = new Date(Utilities.formatDate(d, CFG.TZ, 'yyyy-MM-dd') + 'T12:00:00Z');
  return Utilities.formatDate(addDays(noon, n), CFG.TZ, 'yyyy-MM-dd');
}
function parashaKit_(d) {
  var week = parashaWeek_(d);
  return PARASHA_KITS.filter(function (k) { return k.date === week; })[0] || null;
}
// למייל שנשלח מיד עם ההרשמה: ערכת השבוע, ואם אין – הערכה של השבת שאחריה (1.12.2026: נרשמים לפני השבוע הראשון)
// asked = תאריך השבת של הערכה שהדף הציג (שדה "ערכה" בטופס). הדף עובר לשבת הבאה כבר ביום שישי, ולכן הוא הקובע;
// מתקבל רק מהשבוע הנוכחי ועד שבועיים קדימה, כך שדף ישן במטמון או ערך מזויף חוזרים לחישוב לפי התאריך
function parashaNextKit_(d, asked) {
  var week = parashaWeek_(d);
  var limit = Utilities.formatDate(addDays(new Date(week + 'T12:00:00Z'), 14), CFG.TZ, 'yyyy-MM-dd');
  var shown = PARASHA_KITS.filter(function (k) { return k.date === asked && k.date >= week && k.date <= limit; })[0];
  if (shown) return shown;
  var kit = PARASHA_KITS.filter(function (k) { return k.date === week; })[0] || null;
  if (kit) return kit;
  var next = Utilities.formatDate(addDays(new Date(week + 'T12:00:00Z'), 7), CFG.TZ, 'yyyy-MM-dd');
  return PARASHA_KITS.filter(function (k) { return k.date === next; })[0] || null;
}
// הערכה שהדף הציג לשורה שהמייל שלה ממתין
function parashaAsked_(note) { var m = String(note || '').match(/ערכה בדף: (\d{4}-\d\d-\d\d)/); return m ? m[1] : ''; }
// 'שלב בסדרה' של נרשם לפרשה: K<תאריך השבת של הערכה שקיבל>, ו-+F אחרי מייל "איך היה?"
function parashaMarkDate_(v) { var m = String(v || '').match(/^K(\d{4}-\d{2}-\d{2})/); return m ? m[1] : ''; }
function parashaMark_(sh, row, asked) {
  var kit = parashaNextKit_(new Date(), asked);
  if (!kit) return;
  var cell = sh.getRange(row, C['שלב בסדרה'] + 1), fed = /\+F/.test(String(cell.getValue()));
  cell.setValue('K' + kit.date + (fed ? '+F' : ''));
}
// התראה אחת לגילעד לכל שבת שאין לה ערכה
function parashaAlert_(week) {
  var props = PropertiesService.getScriptProperties(), key = 'parasha-nokit-' + week;
  if (props.getProperty(key)) return;
  var day = week.split('-').reverse().join('.');
  try {
    ownerMail_({ subject: 'חסרה ערכת פרשה לשבת ' + day,
      body: 'יש נרשמים לערכת שולחן השבת, ואין ערכה לשבת ' + day + '. לכן לא נשלחה ערכה.\n\nכדי לשלוח: להעלות את ה-PDF לאתר, להוסיף שורה ל-PARASHA_KITS בסקריפט ולפרוס. המשלוח יוצא ביום חמישי ב-08:00 וב-20:00.' });
    props.setProperty(key, '1');
  } catch (e) { log('התראת ערכה חסרה נכשלה: ' + e); }
}
function parashaButton_(kit) { return gBtn(kit.pdf, 'להורדת הערכה לפרשת ' + kit.name + ' (PDF)') + '<br>'; }
function parashaDedicate_(code, label) {
  return gBtn(pUrl(CFG.SITE + '/matana/parasha/toda/', PARASHA_SLUG, code) + '#hk-h', label || 'הקדישו את השבת הקרובה');
}
function parashaDedication_(kit) {
  return kit && kit.dedication ? '<div style="background:#fff3a6;border-radius:8px;padding:10px 12px;font-weight:bold">🕯️ הערכה השבוע מוקדשת ' + esc(String(kit.dedication).replace(/\s*;\s*/g, ' · ')) + '</div><br>' : '';
}
function parashaLink_(path, code, label) { return '<a href="' + pUrl(CFG.SITE + path, PARASHA_SLUG, code) + '">' + label + '</a>'; }
// נ.ב. מתחלף לפי שבוע הערכה (מקץ = הראשון)
function parashaPs_(kit) {
  var w = Math.round((Date.parse(kit.date + 'T12:00:00Z') - Date.parse('2026-12-12T12:00:00Z')) / (7 * 864e5));
  return [
    'מכירים משפחה שתשמח? שלחו לה את הקישור: ' + parashaLink_('/matana/parasha/', 'PS1', 'לדף הערכה'),
    'רוצים להיות שותפים במיזם? התמיכה מחזיקה את השרתים ומפיצה את הערכה, כדי שתישאר בחינם לכולם. מיזם חסד, בלי כוונת רווח. ' + parashaLink_('/matana/parasha/toda/', 'PS2', 'להצטרף בכל סכום'),
    'עוד כלי שימושי לשישי, בחינם: ' + parashaLink_('/kodesh/shabat/', 'PS3', 'כניסת ויציאת שבת לפי העיר שלכם'),
    'שמרו אותי באנשי הקשר, כדי לראות את הסטטוסים עם כלים חדשים בחינם: ' + parashaLink_('/shmor/', 'PS4', 'לשמירת המספר')
  ][((w % 4) + 4) % 4];
}
// קופסת ווטסאפ למתנה נוספת (3.12.2026, גילעד): זמני שבת + דף לילדים. התשובות נשלחות ביד – אין כאן אוטומציה
function parashaWa_(kit) {
  var text = 'שלום גילעד רחמים, אשמח למתנה לשבת' + (kit ? ' – פרשת ' + kit.name : '');
  return '<div style="background:#e9f9ee;border:1px solid #25D366;border-radius:8px;padding:10px 12px">🎁 <b>עוד מתנה לשבת, בחינם:</b> זמני השבת לעיר שלכם ודף פעילות לילדים. כתבו לי בווטסאפ ואשלח לכם:<br>' +
    gWa(PARASHA_SLUG, text, 'לקבלת המתנה בווטסאפ') + '<br>וכל דבר אחר שתרצו – בקשו באהבה.</div><br>';
}
// פינה שבועית "משפט מקרב לשולחן השבת" (5.12.2026, גילעד): משפט אחד להורים מתוך הפרשה + גישה חינם להדרכת ההורים ולקורס.
// לכל שורה ב-PARASHA_KITS: mekarev (המשפט), mekarevWhy (הקשר לפרשה; ציטוט רק מאומת בספריא), mekarevLink (דף בקורס). בלי mekarev – אין פינה.
function parashaMekarev_(kit) {
  if (!kit || !kit.mekarev) return '';
  return '<div style="background:#f3efff;border:1px solid #8b6fd6;border-radius:8px;padding:10px 12px">💬 <b>משפט מקרב לשולחן השבת:</b><br>' +
    '<span style="font-size:18px;font-weight:bold">"' + esc(kit.mekarev) + '"</span><br>' + esc(kit.mekarevWhy || '') + '<br>' +
    'רוצים עוד משפטים כאלה? הדרכת הורים וקורס "תקשורת מקרבת" – בחינם, בלי הרשמה, באהבה מהמיזם:<br>' +
    gBtn(pUrl(CFG.SITE + (kit.mekarevLink || '/kelim/horut/'), PARASHA_SLUG, 'MK'), 'קורס חינם: מה אומרים כשהילד לא מקשיב') + '</div><br>';
}
// שורת שיתוף קבועה במייל השבועי (5.12.2026): הקישור לדף הנחיתה עם utm share/email
function parashaShare_() {
  return 'אהבתם? העבירו את הערכה לחבר: <a href="' + CFG.SITE + '/matana/parasha/?utm_source=share&utm_medium=email&utm_campaign=parasha">לדף הערכה</a>';
}
// ask: קופסת "ענו עם השם" (7.12.2026) והתשובה חוזרת ל-gilad@hakelim.com
function parashaSend_(email, subject, inner, unsub, ask, ses) {
  var html = wrapGift(inner + (ask ? REPLY_ASK : ''), unsub, PARASHA_SLUG);
  deliver_({ to: email, subject: subject, htmlBody: html, body: toText(html), name: PARASHA_FROM, replyTo: SENDER_FROM, ses: ses });
}
// סיפור פרשה בהמשכים לילדים (14.12.2026): רק בערכה של שבת 19.12 (ויגש) – הסיפור על פרשת ויחי נפתח במוצ"ש שאחריה
function sipurShavua_(kit) {
  if (!kit) return '';   // בכל ערכה (28.12.2026): הדף עובר לבד משבוע לשבוע, וסדרה חדשה עולה בכל מוצאי שבת
  return '🎧 <b>לילדים: סיפור פרשה בהמשכים</b><br>בכל יום פרק קצר להאזנה, ושבוע חדש בכל מוצאי שבת. בחינם, בלי הרשמה.<br>' +
    gBtn(CFG.SITE + '/kodesh/sipurim/shavua/?utm_source=email&utm_medium=nurture&utm_campaign=shavua', 'לסיפור של השבוע') + '<br><br>';
}
// המייל המיידי לנרשם
function sendParashaGift_(name, email, token, consent, asked) {
  var BR = '<br><br>', kit = parashaNextKit_(new Date(), asked), yes = consent === 'כן';
  var inner = parashaDedication_(kit) + gHello(name) + ',' + BR + 'תודה שנרשמתם, איזה כיף שאתם כאן.' + BR;
  if (kit) {
    inner += 'ערכת שולחן השבת לפרשת ' + kit.name + ' (שבת ' + parashaDay_(kit) + ') מוכנה: 10 דברי תורה של דקה, חידון לילדים ושאלה שפותחת שיחה.<br>' + parashaButton_(kit) +
      '<b>טיפ:</b> הדפיסו עוד הערב והניחו ליד הנרות, כדי שלא תשכחו.' + BR + (kit.date === '2026-12-12' ? SIPURIM_MIKETZ + '<br>' + sipurimMiketzButton_() + BR : '') + sipurShavua_(kit) + parashaMekarev_(kit) + (yes ? 'בשבועות הבאים אשלח לכם ביום חמישי את הערכה לפרשת אותו שבוע. אפשר להפסיק בכל רגע.' + BR : '');
  } else {
    inner += 'הערכה לשבת הקרובה עוד לא מוכנה, ולכן היא לא מצורפת כאן.' + (yes ? ' הערכה הבאה תגיע אליכם ביום חמישי, כשתהיה מוכנה.' : '') + BR;
  }
  inner += '<b>ליל שבת, המשפחה סביב השולחן.</b><br>פותחים את הערכה, ובראשה השם שיקר לכם: לעילוי נשמת, לרפואה או להצלחה. והלימוד, בכל בית שקיבל אותה, מוקדש לשם הזה.<br>רוצים להקדיש גם אתם? הצטרפו כשותפים במיזם, בכל סכום שמתאים לכם.<br>מיזם חסד, בלי כוונת רווח.<br>' + parashaDedicate_('G0') + BR +
    parashaWa_(kit) +
    'מכירים משפחה שתשמח? ' + parashaShare_() + BR +
    'שאלה או רעיון? פשוט ענו למייל הזה.' + BR + 'שבת שלום,<br>גילעד רחמים';
  parashaSend_(email, kit ? 'הערכה שלכם בפנים 🕯️ שולחן השבת לפרשת ' + kit.name : 'נרשמתם לערכת שולחן השבת', inner, yes ? unsubLink(token) : '', bridgeOn_(), true);
  if (!kit) parashaAlert_(parashaWeek_(new Date()));
}
function parashaDay_(kit) { var p = kit.date.split('-'); return Number(p[2]) + '.' + Number(p[1]); }
// המייל השבועי: [נושא, גוף]. ההקדשה בראש; כשאין – הזמנה להקדיש את השבוע הבא; ובסוף נ.ב. מתחלף
// מסגרת ההקדשה של השבוע הבא (23.12.2026): עולה למעלה, מתחת לכפתור ההורדה; מוצגת תמיד – אין הגבלה על מספר ההקדשות (30.12.2026)
function parashaNextBox_(kit) {
  return '<div style="border:1px dashed #ccc;border-radius:8px;padding:10px 12px"><b>ליל שבת, המשפחה סביב השולחן.</b><br>פותחים את הערכה, ובראשה השם שיקר לכם: לעילוי נשמת, לרפואה או להצלחה. והלימוד, בכל בית שקיבל אותה, מוקדש לשם הזה.<br>רוצים להקדיש גם אתם? הצטרפו כשותפים במיזם, בכל סכום שמתאים לכם.<br>מיזם חסד, בלי כוונת רווח.<br>' +
    parashaDedicate_('W', 'הקדישו את השבת הבאה') + '</div><br>';
}
function parashaMail_(name, kit) {
  var BR = '<br><br>';
  var inner = parashaDedication_(kit) + gHello(name) + ',' + BR + 'הערכה לשולחן השבת לפרשת ' + kit.name + ' מוכנה, בחינם:<br>' + parashaButton_(kit) + 'כדאי להדפיס לפני שבת.' + BR +
    parashaNextBox_(kit) +
    sipurShavua_(kit) +
    parashaMekarev_(kit) +
    parashaWa_(kit) +
    parashaShare_() + BR +
    'אשמח לשמוע איך היה בשולחן, פשוט ענו למייל הזה.' + BR + 'שבת שלום,<br>גילעד רחמים' + BR;
  inner += '<b>נ.ב.</b> ' + parashaPs_(kit);
  return ['פרשת ' + kit.name + ': שולחן השבת מוכן 🕯️', inner];
}
// משלוח חד-פעמי (3.12.2026): ערכת dateStr לכל נרשמי הפרשה עם הסכמה, גם למי שכבר מסומן לשבוע מאוחר יותר.
// לא משנה 'שלב בסדרה' (כדי שהמשלוח השבועי ימשיך כרגיל). נעילה לכל כתובת+תאריך ב-ScriptProperties נגד כפילות.
// מריצים מהעורך: parashaOnceVayeshevDry (ספירה בלבד) ואז parashaOnceVayeshev.
function parashaSendOnce_(dateStr, dryRun, build, tag) {
  dryRun = dryRun !== false;
  var kit = PARASHA_KITS.filter(function (k) { return k.date === dateStr; })[0];
  if (!kit) { log('parashaSendOnce: אין ערכה ל-' + dateStr); return []; }
  var props = PropertiesService.getScriptProperties();
  var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS), data = sh.getDataRange().getValues();
  var blocked = removedEmails_(data), seen = {}, sent = [], locked = 0, answered = bridgeOn_() ? replyDone_(data) : null;
  if (!dryRun) { SERIES_START = Date.now(); startBudget_(); }
  for (var i = 1; i < data.length; i++) {
    var r = data[i], raw = String(r[C['מייל']] || '').trim(), em = raw.toLowerCase();
    if (!isParasha_(r[C['מקור']]) || r[C['הסכמה לדיוור']] !== 'כן' || !em || r[C['סטטוס']] === 'לא רלוונטי') continue;
    if (blocked[em] || seen[em] || String(r[C['הערות']] || '').indexOf(PENDING) > -1) continue;
    seen[em] = 1;
    var lock = 'parasha-once:' + (tag || dateStr) + ':' + em;
    if (props.getProperty(lock)) { locked++; continue; }
    if (dryRun) { sent.push(i + 1); continue; }
    if (!takeSeries_()) { log('parashaSendOnce: נעצר (מכסה או זמן), נשלחו ' + sent.length); break; }
    try {
      var m = (build || parashaMail_)(r[C['שם']], kit);
      parashaSend_(raw, m[0], m[1], unsubLink(r[C['טוקן']]), !build && !!answered && !answered[em]);
      props.setProperty(lock, new Date().toISOString());
      sent.push(i + 1);
    } catch (err) { log('parashaSendOnce, שורה ' + (i + 1) + ': ' + err); }
  }
  log((dryRun ? 'dry ' : '') + 'parashaSendOnce ' + dateStr + ': ' + sent.length + ' (כבר קיבלו: ' + locked + ') שורות ' + sent.join(', '));
  return sent;
}
function parashaOnceVayeshevDry() { return parashaSendOnce_('2026-12-05', true); }
function parashaOnceVayeshev() {
  if (Date.now() > Date.parse('2026-12-04T13:00:00+02:00')) { log('parashaOnceVayeshev: עבר שישי 13:00 – לא שולחים'); return []; }
  return parashaSendOnce_('2026-12-05', false);
}
// משלוח חד-פעמי (10.12.2026): 7 סיפורים לפרשת מקץ לכל נרשמי הפרשה עם הסכמה. עד שישי 11.12 ב-16:00.
// מריצים מהעורך: sipurimMiketzTest (רק לגילעד), sipurimMiketzCount (ספירה), ואז sipurimMiketzSend.
var SIPURIM_MIKETZ = 'הכנתי לילדים 7 סיפורים קצרים על פרשת מקץ, לליל שישי, לשולחן השבת ולהמשך חנוכה. יש גם סרטון מצויר שאפשר לשלוח לחברים. בחינם, בלי הרשמה ובלי פרסומות.';
function sipurimMiketzButton_() {
  return gBtn(CFG.SITE + '/kodesh/sipurim/parasha/miketz/?utm_source=email&utm_medium=nurture&utm_campaign=miketz', 'לסיפורים של פרשת מקץ');
}
function sipurimMiketzMail_(name) {
  var BR = '<br><br>';
  return ['7 סיפורים לילדים לשבת מקץ 🕯️', gHello(name) + ',' + BR + 'שבת חנוכה בפתח. ' + SIPURIM_MIKETZ + '<br>' + sipurimMiketzButton_() + BR + 'שבת שלום וחנוכה שמח,<br>גילעד רחמים'];
}
function sipurimMiketzTest() {
  var m = sipurimMiketzMail_('גילעד רחמים');
  parashaSend_(CFG.OWNER_EMAIL, m[0], m[1], unsubLink('test'), false);
  log('sipurimMiketzTest: נשלח לגילעד רחמים בלבד');
}
function sipurimMiketzCount() {
  SERIES_RUN = true;   // אותו מסלול ותקציב כמו הסדרה היומית (Gmail API), ולא מכסת MailApp
  var n = parashaSendOnce_('2026-12-12', true, sipurimMiketzMail_, 'sipurim-miketz').length;
  startBudget_();
  log('sipurimMiketzCount: ממתינים ' + n + ', מכסה פנויה (SERIES_LEFT) ' + SERIES_LEFT);
  return n;
}
function sipurimMiketzSend() {
  if (Date.now() > Date.parse('2026-12-11T16:00:00+02:00')) { log('sipurimMiketzSend: עבר שישי 16:00 – לא שולחים'); return []; }
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) { log('sipurimMiketzSend: ריצה אחרת פעילה, יוצא'); return []; }
  try { SERIES_RUN = true; return parashaSendOnce_('2026-12-12', false, sipurimMiketzMail_, 'sipurim-miketz'); }
  finally { lock.releaseLock(); }
}
// משלוח חד-פעמי (21.12.2026): שלוש שנים לפציעה – לכל מי שהסכים לדיוור, פעם אחת לכתובת (סימון בעמודת הערות).
// מי שקיבל ב-21.12 מייל אחר – מקבל מ-23.12. מריצים מהעורך: yomShanaTest, yomShanaCount, yomShanaSend. ממשיך לבד בטריגר.
var YS3_TAG = 'יום-שנה3';
var YS3_DAY = '2026-12-21', YS3_LATE = '2026-12-23', YS3_END = '2026-12-27';
var YS3_FIRST_DAY_SES = 1000;   // ביום הראשון: רק SES, מעבר לסולם החימום ועד המספר הזה
function yomShanaMail_(to, unsub) {
  var today = today_(), BR = '<br><br>';
  var link = '<a href="' + CFG.SITE + '/kelim/?utm_source=email&utm_medium=nurture&utm_campaign=yom-shana">hakelim.com/kelim</a>';
  var pre = '<div style="display:none;max-height:0;overflow:hidden;opacity:0">נפצעתי בחאן יונס, ומזה נולדו הכלים שקיבלתם בחינם' + new Array(61).join('&zwnj;&nbsp;') + '</div>';
  var inner = 'שלום,' + BR + (today === YS3_DAY ? 'היום לפני שלוש שנים, ב-21.12.2023,' : 'השבוע מלאו שלוש שנים. ב-21.12.2023') + ' נפצעתי קשה בחאן יונס.<br>' +
    'מאז אני חי עם הלם קרב קשה, ונושא את זה בשביל כל עם ישראל.<br>' +
    'מתוך זה נולד מיזם הכלים: בחינם, בלי הרשמה ובלי פרסומות. מיזם חסד, בלי כוונת רווח.' + BR +
    'ביום הזה יש לי בקשה אחת:<br>בחרו כלי אחד, ושלחו אותו לאדם אחד שהוא יכול לעזור לו.<br>' + link + BR +
    'אם שלחתם, אשמח לשמוע למי.<br>תודה שאתם איתי,<br>גילעד רחמים';
  var html = '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:16px;line-height:1.65">' + shorten(inner) +
    (unsub ? BR + '<div style="font-size:12px;color:#888"><a href="' + unsub + '" style="color:#888">להסרה מרשימת הדיוור</a>, או השיבו למייל במילה "הסר"</div>' : '') + '</div>';
  return { to: to, subject: 'שלוש שנים עם הלם קרב קשה. ובקשה אחת', htmlBody: pre + html, body: toText(html), name: 'גילעד רחמים – מיזם הכלים' };
}
function yomShanaTest() {
  sesSend_(yomShanaMail_(CFG.OWNER_EMAIL, unsubLink('test')));   // דרך אמזון, לבדיקת הגעה לתיבה
  log('yomShanaTest: נשלח לגילעד רחמים בלבד');
}
function yomShanaRun_(dryRun) {
  dryRun = dryRun !== false;
  var now = new Date(), day = today_(), sent = [];
  if (day < YS3_DAY || day > YS3_END) { log('yomShana: מחוץ לחלון השליחה (' + day + ')'); return sent; }
  if (!dryRun && isShabbatOrHoliday(now)) return sent;
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) { log('yomShana: ריצה אחרת פעילה, יוצא'); if (!dryRun) yomShanaNext_(10); return sent; }
  try {
    SERIES_RUN = true; SERIES_START = Date.now(); STOP_BY_TIME = false; startBudget_();
    var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS), data = sh.getDataRange().getValues();
    var blocked = removedEmails_(data), skip = {}, later = {}, todo = [];
    var key = function (r) { return String(r[C['מייל']] || '').trim().toLowerCase(); };
    data.slice(1).forEach(function (r) {   // לפי כתובת, בכל השורות שלה
      var em = key(r), note = String(r[C['הערות']] || ''), last = r[C['נשלח לאחרונה']];
      if (note.indexOf(YS3_TAG) > -1 || note.indexOf('מייל נכשל') > -1 || r[C['סטטוס']] === 'לא רלוונטי') skip[em] = 1;
      if (note.indexOf(PENDING) > -1) later[em] = 1;
      if (last instanceof Date) {
        var d = Utilities.formatDate(last, CFG.TZ, 'yyyy-MM-dd');
        if (d === day || (d === YS3_DAY && day < YS3_LATE)) later[em] = 1;
      }
    });
    if (day === YS3_DAY && sesOn_()) {
      var out = data.filter(function (r) { return String(r[C['הערות']] || '').indexOf(YS3_TAG + ' ' + YS3_DAY) > -1; }).length;
      SES_LEFT = SERIES_LEFT = Math.max(0, YS3_FIRST_DAY_SES - out);
    }
    var seen = {}, waiting = 0;
    for (var i = data.length - 1; i >= 1; i--) {
      var r = data[i], em = key(r);
      if (r[C['הסכמה לדיוור']] !== 'כן' || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[a-z]{2,}$/.test(em) || em === CFG.OWNER_EMAIL) continue;
      if (seen[em] || skip[em] || blocked[em] || isBlocked_({ email: em })) continue;
      seen[em] = 1;
      if (later[em]) waiting++; else todo.push(i);
    }
    log('yomShana: מוכנים ' + todo.length + ', למועד מאוחר ' + waiting + ', תקציב ' + SERIES_LEFT + ' (מתוכו אמזון ' + SES_LEFT + ')');
    if (dryRun) return todo;
    for (var j = 0; j < todo.length; j++) {
      var n = todo[j], row = data[n];
      if (!takeSeries_()) break;
      var cell = sh.getRange(n + 1, C['הערות'] + 1), old = String(cell.getValue() || '');
      cell.setValue(addNote_(old, YS3_TAG + ' ' + day));   // מסמנים לפני השליחה, כדי שלא יישלח פעמיים
      try {
        sendOut_(yomShanaMail_(key(row), unsubLink(row[C['טוקן']])));
        sh.getRange(n + 1, C['נשלח לאחרונה'] + 1).setValue(new Date());
        sent.push(n + 1);
      } catch (err) {
        if (err.sesCode === 400 || /invalid (to|recipient|email)/i.test(String(err))) cell.setValue(addNote_(old, YS3_TAG + ' נכשל'));
        log('yomShana, שורה ' + (n + 1) + ': ' + err);
      }
    }
    var left = todo.length - j;
    log('yomShana: נשלחו ' + sent.length + ', נשארו ' + left + ', למועד מאוחר ' + waiting);
    if (left > 0 && STOP_BY_TIME) yomShanaNext_(10);                       // מגבלת 6 הדקות: ממשיכים עוד מעט
    else if (left > 0 || waiting > 0) yomShanaNext_(0);                    // נגמרה המכסה או מחכים למועד: מחר ב-07:00
    else yomShanaClear_();
    return sent;
  } finally { lock.releaseLock(); }
}
function yomShanaClear_() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'yomShanaSend') ScriptApp.deleteTrigger(t); });
}
function yomShanaNext_(minutes) {   // 0 = מחר ב-07:00, לפני הסדרה היומית
  yomShanaClear_();
  var at = minutes ? new Date(Date.now() + minutes * 60000) : new Date(Utilities.formatDate(addDays(new Date(), 1), CFG.TZ, "yyyy-MM-dd'T'07:00:00") + '+02:00');
  ScriptApp.newTrigger('yomShanaSend').timeBased().at(at).create();
}
function yomShanaCount() { return yomShanaRun_(true).length; }
function yomShanaSend() { return yomShanaRun_(false).length; }

// "איך היה?": פעם אחת לכל כתובת, ביום ראשון שאחרי שבת שבה כבר הייתה לה ערכה, ולפחות יומיים מההרשמה
function parashaFeedback_(dryRun) {
  dryRun = dryRun === true;
  var today = new Date();
  if (Utilities.formatDate(today, CFG.TZ, 'u') !== '7') return [];
  if (!dryRun && isShabbatOrHoliday(today)) return [];
  var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS), data = sh.getDataRange().getValues();
  var day = Utilities.formatDate(today, CFG.TZ, 'yyyy-MM-dd');
  var oldest = Utilities.formatDate(addDays(today, -2), CFG.TZ, 'yyyy-MM-dd');
  var blocked = removedEmails_(data), done = {}, todo = [], sent = [];
  var key = function (r) { return String(r[C['מייל']] || '').trim().toLowerCase(); };
  data.forEach(function (r) { if (isParasha_(r[C['מקור']]) && /\+F/.test(String(r[C['שלב בסדרה']]))) done[key(r)] = 1; });
  for (var i = data.length - 1; i >= 1; i--) {
    var r = data[i], em = key(r), had = parashaMarkDate_(r[C['שלב בסדרה']]), joined = r[C['תאריך']];
    if (!isParasha_(r[C['מקור']]) || r[C['הסכמה לדיוור']] !== 'כן' || !em || r[C['סטטוס']] === 'לא רלוונטי') continue;
    if (done[em] || blocked[em] || !had || had >= day) continue;
    if (!joined || !joined.getTime || Utilities.formatDate(joined, CFG.TZ, 'yyyy-MM-dd') > oldest) continue;
    done[em] = 1;
    todo.push(i);
  }
  var BR = '<br><br>', answered = bridgeOn_() ? replyDone_(data) : null;
  for (var j = 0; j < todo.length; j++) {
    var n = todo[j], row = data[n];
    if (dryRun) { sent.push((n + 1) + ':parasha:F'); continue; }
    if (!takeSeries_()) { log('parashaFeedback: נעצר (מכסה או זמן), נשארו ' + (todo.length - j)); break; }
    try {
      var inner = gHello(row[C['שם']]) + ',' + BR + '<b>איזה דבר תורה תפס?</b> פשוט השיבו למייל, אני קורא הכול.' + BR +
        'אני גילעד רחמים, ואת הערכות והכלים אני בונה כמיזם חסד.<br>הכול בחינם ובלי פרסומות.<br>מי שרוצה, יכול להיות שותף במיזם.' + BR +
        '<b>ליל שבת, המשפחה סביב השולחן.</b><br>פותחים את הערכה, ובראשה השם שיקר לכם: לעילוי נשמת, לרפואה או להצלחה. והלימוד, בכל בית שקיבל אותה, מוקדש לשם הזה.<br>רוצים להקדיש גם אתם? הצטרפו כשותפים במיזם, בכל סכום שמתאים לכם.<br>מיזם חסד, בלי כוונת רווח.<br>' +
        parashaDedicate_('F') + BR + 'גילעד רחמים<br>מיזם חסד, בלי כוונת רווח';
      parashaSend_(String(row[C['מייל']]).trim(), 'איך היה בשולחן השבת?', inner, unsubLink(row[C['טוקן']]), !!answered && !answered[key(row)]);
      sent.push((n + 1) + ':parasha:F');
      sh.getRange(n + 1, C['שלב בסדרה'] + 1).setValue(row[C['שלב בסדרה']] + '+F');
      sh.getRange(n + 1, C['נשלח לאחרונה'] + 1).setValue(today);
    } catch (err) { log('איך היה, שורה ' + (n + 1) + ': ' + err); }
  }
  if (sent.length) log((dryRun ? 'dry ' : '') + 'parashaFeedback: ' + sent.join(', '));
  return sent;
}
// המשלוח השבועי: רק ביום חמישי, פעם אחת לכל כתובת. מה שלא נכנס ב-08:00 יוצא בריצה של 20:00
function parashaWeekly_(dryRun) {
  dryRun = dryRun === true;
  var today = new Date();
  if (Utilities.formatDate(today, CFG.TZ, 'u') !== '4') return [];
  if (!dryRun && isShabbatOrHoliday(today)) return [];
  var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS), data = sh.getDataRange().getValues();
  var week = parashaWeek_(today), blocked = removedEmails_(data), done = {}, todo = [], sent = [];
  var key = function (r) { return String(r[C['מייל']] || '').trim().toLowerCase(); };
  data.forEach(function (r) {   // כבר קיבל את השבוע (באחת מהשורות שלו), או שמייל המתנה שלו עוד ממתין
    if (isParasha_(r[C['מקור']]) && (parashaMarkDate_(r[C['שלב בסדרה']]) >= week || String(r[C['הערות']] || '').indexOf(PENDING) > -1)) done[key(r)] = 1;
  });
  for (var i = data.length - 1; i >= 1; i--) {
    var r = data[i], em = key(r);
    if (!isParasha_(r[C['מקור']]) || r[C['הסכמה לדיוור']] !== 'כן' || !em || r[C['סטטוס']] === 'לא רלוונטי') continue;
    if (done[em] || blocked[em]) continue;
    done[em] = 1;
    todo.push(i);
  }
  if (!todo.length) return [];
  var kit = parashaKit_(today);
  if (!kit) {
    if (!dryRun) parashaAlert_(week);
    log((dryRun ? 'dry ' : '') + 'parashaWeekly: אין ערכה לשבת ' + week + ', ' + todo.length + ' ממתינים');
    return [];
  }
  var answered = bridgeOn_() ? replyDone_(data) : null;
  for (var j = 0; j < todo.length; j++) {
    var n = todo[j], row = data[n];
    if (dryRun) { sent.push((n + 1) + ':parasha:K' + week); continue; }
    if (!takeSeries_()) { log('parashaWeekly: נעצר (מכסה או זמן), נשארו ' + (todo.length - j)); break; }
    try {
      var m = parashaMail_(row[C['שם']], kit);
      parashaSend_(String(row[C['מייל']]).trim(), m[0], m[1], unsubLink(row[C['טוקן']]), !!answered && !answered[key(row)]);
      sent.push((n + 1) + ':parasha:K' + week);
      sh.getRange(n + 1, C['שלב בסדרה'] + 1).setValue('K' + week + (/\+F/.test(String(row[C['שלב בסדרה']])) ? '+F' : ''));
      sh.getRange(n + 1, C['נשלח לאחרונה'] + 1).setValue(today);
    } catch (err) { log('פרשה, שורה ' + (n + 1) + ': ' + err); }
  }
  if (sent.length) log((dryRun ? 'dry ' : '') + 'parashaWeekly: ' + sent.join(', '));
  return sent;
}

// ---------- אף ליד בלי מסלול (28.12.2026, אישור גילעד) ----------
// מי שסיים את הסדרה שלו מקבל כל חמישי את ערכת שולחן השבת, עם הסרה בלחיצה. קונים: עוד 6 מיילים ואז גם הם.
// כל שלושה שבועות יש בסוף המייל הצעה אחת לפי מי שהוא (ואז הנושא מקבל "פרסומת:"). כיבוי: Script property CONT_ON = 0
var CONT_WHY = 'קיבלתם את המייל כי ביקשתם מאיתנו מתנה או עדכון באתר. אפשר להסיר בכל רגע.';
var FOLLOW_STEPS = 6, FOLLOW_FIRST_DAYS = 8, FOLLOW_GAP_DAYS = 4;
function contOn_() { return PropertiesService.getScriptProperties().getProperty('CONT_ON') !== '0'; }
function emailOf_(r) { return String(r[C['מייל']] || '').trim().toLowerCase(); }
function followMark_(v) { var m = String(v || '').match(/^F(\d)\|(\d{4}-\d\d-\d\d)$/); return m ? { n: Number(m[1]), day: m[2] } : null; }
function followSlug_(r) { return r[C['שלב']] === 'קנה קבוצה' ? 'claude' : giftSlug_(r[C['מקור']]); }
function birthActive_(rows, r, today) {
  var st = nurtureState_(rows, r), last = String(st[C['שלב בסדרה']] || '');
  if (last === 'done') return false;
  var plan = planFor(st), idx = -1;
  plan.forEach(function (p, i) { if (p[0] === last) idx = i; });
  return plan.slice(idx + 1).some(function (p) {
    if (p[0] === 'E-post' && !REVIEW_URL()) return false;
    return p[1] > addDays(today, -30);                       // שלב שעבר מזמן ולא יצא לא משאיר את הכתובת תקועה
  });
}
// מסלול אחד לכל כתובת שמותר לשלוח אליה: buyer / series / birth / parasha / sipur / cont
function tracks_(data, today) {
  var blocked = removedEmails_(data), by = {}, out = {};
  data.slice(1).forEach(function (r) { var em = emailOf_(r); if (em) (by[em] = by[em] || []).push(r); });
  var day = Utilities.formatDate(today, CFG.TZ, 'yyyy-MM-dd');
  var sipurOn = SIPUR_WEEKS.some(function (w) { var d = Math.round((Date.parse(day) - Date.parse(w.start)) / 864e5); return d >= 0 && d <= 5; });
  Object.keys(by).forEach(function (em) {
    var rows = by[em];
    if (blocked[em] || em === CFG.OWNER_EMAIL) return;
    if (rows.some(function (r) { return r[C['סטטוס']] === 'לא רלוונטי' || r[C['סטטוס']] === 'מוהל אחר'; })) return;
    var yes = rows.filter(function (r) { return /^כן/.test(String(r[C['הסכמה לדיוור']])); });
    if (!yes.length) return;
    var full = yes.filter(function (r) { return r[C['הסכמה לדיוור']] === 'כן'; });
    var bought = rows.filter(function (r) { return r[C['סטטוס']] === 'קנה'; });
    var t = { rows: rows, row: yes[yes.length - 1], bought: bought, name: 'cont' };
    var pending = bought.some(function (r) {
      var steps = BUYER_STEPS[r[C['שלב']]];
      return steps && r[C['מייל הבא']] instanceof Date && r[C['שלב בסדרה']] !== steps[steps.length - 1][0];
    });
    var lead = full.filter(function (r) { return r[C['סטטוס']] === 'קנה' && BUYER_STEPS[r[C['שלב']]] && BUYER_INFO[followSlug_(r)]; }).pop();
    var followed = 0;
    rows.forEach(function (r) { var f = followMark_(r[C['המשך קונים']]); if (f && f.n > followed) followed = f.n; });
    var gift = full.filter(function (r) { return isGift_(r[C['מקור']]) && !isParasha_(r[C['מקור']]) && r[C['סטטוס']] === 'מתנה'; }).pop();   // sipur בלי סדרה יומית: ממשיך לשבועי
    var parasha = full.some(function (r) { return isParasha_(r[C['מקור']]); });
    if (pending || (lead && followed < FOLLOW_STEPS)) { t.name = 'buyer'; t.row = lead || t.row; }
    else if (!bought.length && gift && hasSeries_(giftSlug_(gift[C['מקור']])) && !rows.some(function (r) {
      return isGift_(r[C['מקור']]) && giftSlug_(r[C['מקור']]) === giftSlug_(gift[C['מקור']]) && dailyIdx_(r[C['שלב בסדרה']]) >= seriesLen_(giftSlug_(gift[C['מקור']])) - 1;
    })) t.name = 'series';
    else if (parasha) t.name = 'parasha';
    else if (!bought.length && full.some(function (r) { return !isGift_(r[C['מקור']]); }) &&   // אותו תנאי כמו ב-dailyNurtureRun_, כדי שלא יקבלו שני מסלולים
      birthActive_(rows.filter(function (r) { return !isGift_(r[C['מקור']]); }), full.filter(function (r) { return !isGift_(r[C['מקור']]); }).pop(), today)) t.name = 'birth';
    else if (sipurOn && full.some(function (r) { return isSipur_(r[C['מקור']]); })) t.name = 'sipur';
    out[em] = t;
  });
  return out;
}
// ההצעה לפי מי שהוא. מי שקנה מוצר גדול לא מקבל הצעה, ואף אחד לא מקבל הצעה של מה שכבר קנה
function nextOffer_(rows, code) {
  var stages = rows.map(function (r) { return r[C['שלב']]; });
  if (stages.indexOf('קנה גדול') > -1) return null;
  var slugs = rows.map(function (r) { return isGift_(r[C['מקור']]) ? giftSlug_(r[C['מקור']]) : ''; });
  var has = function (x) { return slugs.indexOf(x) > -1; };
  var u = function (url, slug) { return pUrl(url, slug, code); };
  var course = { slug: 'claude', text: 'רוצים לבנות כלים משלכם, בלי לדעת לתכנת? קורס Claude המלא: 29 שיעורים בעברית פשוטה, 147 ₪ בתשלום חד-פעמי, עם 14 יום להחזר מלא.', url: u(CFG.SITE + '/matana/claude/shidrug/', 'claude'), btn: 'לפרטים על הקורס' };
  var bought = rows.some(function (r) { return r[C['סטטוס']] === 'קנה'; });
  if (has('claude') || has('kelim') || stages.indexOf('קנה קבוצה') > -1) return course;
  var pro = ['roe', 'orchei-din', 'esek'].filter(has)[0];
  if (pro) return bought
    ? { slug: pro, text: 'רוצים כלי כזה בלוגו ובצבעים של ' + giftWho_(pro) + '? כלי ממותג, 290 ₪, תשלום חד-פעמי.', url: u(PAY.branded, pro), btn: 'לפרטים על כלי ממותג' }
    : { slug: pro, text: CHEAP[pro].name + ', ' + CHEAP[pro].price + ': ' + CHEAP[pro].what[0] + '.', url: u(CHEAP[pro].url, pro), btn: 'לפרטים' };
  if (has('mohel-kurs')) return bought ? null : { slug: 'mohel-kurs', text: CHEAP['mohel-kurs'].name + ', ' + CHEAP['mohel-kurs'].price + ': ' + CHEAP['mohel-kurs'].what[0] + '.', url: u(CHEAP['mohel-kurs'].url, 'mohel-kurs'), btn: 'לפרטים' };
  return { slug: 'claude', text: 'יש לכם רעיון לכלי? בקבוצת Claude שלי אני מלווה אישית ועונה על שאלות. 18 ₪, תשלום חד-פעמי.', url: u(PAY.group, 'claude'), btn: 'לפרטים על הקבוצה' };
}
function offerBox_(o) {
  return o ? '<br><div style="border:1px solid #e8b94a;border-radius:10px;background:#fffaf0;padding:10px 12px"><b>ולמי שרוצה להמשיך הלאה:</b><br>' + o.text + '<br>' + gBtn(o.url, o.btn) +
    '<br><span style="font-size:13px">התשלום קשה לכם כרגע? ענו למייל ואשלח קופון אישי.</span></div>' : '';
}
// [נושא, גוף] לשבועי שאחרי הסדרה. first = הפעם הראשונה (עם הסבר, בלי הצעה)
function contMail_(name, kit, rows, first, unsub) {
  var m = parashaMail_(name, kit), BR = '<br><br>', inner = m[1];
  if (first) {
    inner = gHello(name) + ',' + BR + 'קיבלתם ממני מתנה, ואני שמח שאתם כאן. מעכשיו, פעם בשבוע ביום חמישי, אשלח לכם באהבה ובחינם <b>ערכה לשולחן השבת</b>: דברי תורה קצרים, חידון לילדים ושאלה שפותחת שיחה.<br>' +
      'לא מתאים לכם? <a href="' + unsub + '">להסרה בלחיצה אחת</a>, והכול טוב.' + BR + inner.replace(gHello(name) + ',' + BR, '');
  }
  var week = Math.round((Date.parse(kit.date + 'T12:00:00Z') - Date.parse('2027-01-02T12:00:00Z')) / (7 * 864e5));
  if (!first && kit.date >= '2027-01-09') inner += thursdayPs_(week);
  else if (!first && ((week % 3) + 3) % 3 === 2) inner += offerBox_(nextOffer_(rows, 'W'));
  return [m[0], inner];
}
function thursdayPs_(week) {
  var ps = ['רוצים לבנות כלים לבד? <a href="' + kursUrl_('ps') + '">הקורס שלי</a>.', '"איך לחיות כמו מיליארדרים", <a href="https://bookpod.co.il/?sku=41566">דיגיטלי ב-18 ₪</a>.', 'ענו למייל ב"שבת שלום" ואשלח לכם מתנה קטנה.'];
  return '<br><br><div style="font-size:15px">נ.ב. ' + ps[((week % 3) + 3) % 3] + '</div>';
}
function contSend_(email, subject, inner, unsub) {
  var html = wrapGift(inner, unsub, PARASHA_SLUG, '', CONT_WHY);
  deliver_({ to: email, subject: subject, htmlBody: html, body: toText(html), name: PARASHA_FROM, replyTo: SENDER_FROM });
}
// חמישי, ושישי בבוקר להשלמה. פעם אחת לשבוע לכל כתובת
// ערכת הפרשה בחמישי לכל הלידים בתפוצה (גילעד, 1.1.2027: "לכל הלידים כולל כולם כל שבוע"). נרשמי הפרשה מקבלים ב-parashaWeekly_
function weeklyAll_(data) {
  var blocked = removedEmails_(data), all = {};
  for (var i = data.length - 1; i >= 1; i--) {
    var r = data[i], em = String(r[C['מייל']] || '').trim().toLowerCase();
    if (!em || em.indexOf('@') < 0 || blocked[em]) continue;
    var a = all[em] || (all[em] = { rows: [], row: null, skip: false });
    a.rows.push(r);
    var yes = String(r[C['הסכמה לדיוור']]).indexOf('כן') === 0;
    if (r[C['סטטוס']] === 'לא רלוונטי' || (isParasha_(r[C['מקור']]) && r[C['הסכמה לדיוור']] === 'כן')) a.skip = true;
    if (yes && !a.row) a.row = r;
  }
  var out = {};
  Object.keys(all).forEach(function (em) { if (all[em].row && !all[em].skip) out[em] = all[em]; });
  return out;
}
function contWeekly_(dryRun) {
  dryRun = dryRun === true;
  if (!contOn_() && !dryRun) return [];
  var today = new Date(), u = Utilities.formatDate(today, CFG.TZ, 'u'), h = Number(Utilities.formatDate(today, CFG.TZ, 'H'));
  if (!(u === '4' || (u === '5' && h < 12))) return [];
  if (!dryRun && isShabbatOrHoliday(today)) return [];
  var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS), data = sh.getDataRange().getValues();
  var week = parashaWeek_(today), tr = weeklyAll_(data), sent = [], lastTo = lastSentByEmail_(data);
  var todo = Object.keys(tr).filter(function (em) {
    var t = tr[em];
    if (t.rows.some(function (r) { return parashaMarkDate_(r[C['המשך']]) >= week || String(r[C['הערות']] || '').indexOf(PENDING) > -1; })) return false;
    return !(lastTo[em] && today - lastTo[em] < DAILY_GAP_H * 3600e3);   // לא באותו יום עם מייל אחר
  });
  if (!todo.length) return [];
  // מי שמעולם לא קיבל, ואחריו מי שקיבל הכי מזמן: כשהמכסה נגמרת, לא תמיד אותם אנשים נשארים בחוץ
  var lastWeek = function (em) { return tr[em].rows.map(function (r) { return parashaMarkDate_(r[C['המשך']]); }).sort().pop() || ''; };
  todo.sort(function (a, b) { var x = lastWeek(a), y = lastWeek(b); return x < y ? -1 : x > y ? 1 : 0; });
  var kit = parashaKit_(today);
  if (!kit) { if (!dryRun) parashaAlert_(week); log('contWeekly: אין ערכה לשבת ' + week + ', ' + todo.length + ' ממתינים'); return []; }
  if (!dryRun) ensureContCols_(sh);
  for (var j = 0; j < todo.length; j++) {
    var t = tr[todo[j]], n = data.indexOf(t.row), first = !t.rows.some(function (r) { return r[C['המשך']]; });
    if (dryRun) { sent.push((n + 1) + ':cont:K' + week + (first ? ':first' : '')); continue; }
    if (!takeSeries_()) { log('contWeekly: נעצר (מכסה או זמן), נשארו ' + (todo.length - j)); break; }
    try {
      if (!t.row[C['טוקן']]) { t.row[C['טוקן']] = Utilities.getUuid().replace(/-/g, '').slice(0, 20); sh.getRange(n + 1, C['טוקן'] + 1).setValue(t.row[C['טוקן']]); }
      var unsub = unsubLink(t.row[C['טוקן']]), m = contMail_(t.row[C['שם']], kit, t.rows, first, unsub);
      contSend_(String(t.row[C['מייל']]).trim(), m[0], m[1], unsub);
      sh.getRange(n + 1, C['המשך'] + 1).setValue('K' + week);
      sh.getRange(n + 1, C['נשלח לאחרונה'] + 1).setValue(today);
      sent.push((n + 1) + ':cont:K' + week);
    } catch (err) { log('contWeekly, שורה ' + (n + 1) + ': ' + err); }
  }
  if (sent.length) log((dryRun ? 'dry ' : '') + 'contWeekly: ' + sent.length + '/' + todo.length);
  return sent;
}
function ensureContCols_(sh) {
  ['המשך', 'המשך קונים'].forEach(function (n) { if (sh.getRange(1, C[n] + 1).getValue() !== n) sh.getRange(1, C[n] + 1).setValue(n); });
}
// 6 מיילי ההמשך לקונים, אחרי B4/K4: ימים 16, 20, 24, 28, 32, 36 מהקנייה. ההצעה רק ב-3 וב-6
function followMail_(slug, n, rows) {
  var I = BUYER_INFO[slug], BR = '<br><br>', SIGN = BR + 'אני כאן לכל שאלה, פשוט ענו למייל.<br>באהבה,<br>גילעד רחמים', code = 'F' + n;
  var own = (MATANA[slug] && MATANA[slug].gifts) || [], gifts = own.length >= 4 ? own : MATANA.kelim.gifts;   // ל-claude ולקורס המוהלים אין 4 כלים משלהם
  var tool = function (g) { return g ? '<b>' + g[0] + '</b>: ' + g[2] + '.<br>' + gBtn(pUrl(CFG.SITE + g[1], slug, code), 'לפתיחה, בחינם') + BR : ''; };
  var share = 'מכירים מישהו שזה יעזור לו? שלחו לו את הקישור:<br>' + gBtn(pUrl(CFG.SITE + '/matana/' + slug + '/', slug, code), 'לדף המתנה');
  var offer = nextOffer_(rows, code);
  if (n === 1) return ['מה עבד ומה עוד לא?', 'שלום {שם},' + BR + 'עבר קצת זמן מאז שקניתם, ואני רוצה לדעת איך הולך. ענו לי במשפט אחד: מה כבר השתמשתם, ומה נתקע? אני קורא כל תשובה בעצמי ועוזר.' + BR +
    'ועצה קטנה: בחרו דבר אחד והשתמשו בו השבוע. אחד שעובד שווה יותר מעשרה ששמורים במחשב.' + SIGN];
  if (n === 2) return ['שני כלים בחינם שכדאי להכיר', 'שלום {שם},' + BR + 'שני כלים שיכולים לחסוך לכם זמן:' + BR + tool(gifts[0]) + tool(gifts[1]) + 'שיהיה בהצלחה.' + SIGN];
  if (n === 3) return offer
    ? ['השלב הבא, אם זה הזמן שלכם', 'שלום {שם},' + BR + 'אם מה שקניתם עזר לכם, הנה הדרך להמשיך:' + offerBox_(offer) + SIGN]
    : ['רעיון לכלי שחסר לכם?', 'שלום {שם},' + BR + 'איזה כלי היה חוסך לכם זמן השבוע? ענו למייל בשורה אחת. אני בונה כלים לפי מה שמבקשים ממני.' + SIGN];
  if (n === 4) return ['להעביר את זה הלאה', 'שלום {שם},' + BR + 'המיזם גדל מפה לאוזן, והמתנות בחינם לכולם.' + BR + share + SIGN];
  if (n === 5) return ['עוד שני כלים, בחינם', 'שלום {שם},' + BR + (gifts.length > 2 ? tool(gifts[2]) + tool(gifts[3]) : 'כל הכלים במקום אחד:<br>' + gBtn(pUrl(CFG.SITE + '/kelim/', slug, code), 'לכל הכלים') + BR) + 'ואם משהו חסר, כתבו לי.' + SIGN];
  return ['מכאן ממשיכים יחד', 'שלום {שם},' + BR + 'תודה שאתם איתי. מעכשיו אשלח לכם פעם בשבוע, ביום חמישי, ערכה לשולחן השבת, באהבה ובחינם. לא מתאים? יש למטה הסרה בלחיצה אחת.' + BR +
    (offer ? 'ואם תרצו להמשיך:' + offerBox_(offer) : share) + SIGN];
}
function buyerFollow_(dryRun) {
  dryRun = dryRun === true;
  if (!contOn_() && !dryRun) return [];
  var today = new Date();
  if (!dryRun && isShabbatOrHoliday(today)) return [];
  var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS), data = sh.getDataRange().getValues();
  var tr = tracks_(data, today), sent = [], day = Utilities.formatDate(today, CFG.TZ, 'yyyy-MM-dd'), lastTo = lastSentByEmail_(data);
  if (!dryRun) ensureContCols_(sh);
  Object.keys(tr).forEach(function (em) {
    var t = tr[em], r = t.row, steps = BUYER_STEPS[r[C['שלב']]];
    if (t.name !== 'buyer' || r[C['סטטוס']] !== 'קנה' || !steps) return;
    if (t.bought.some(function (x) { var s = BUYER_STEPS[x[C['שלב']]]; return s && x[C['מייל הבא']] instanceof Date && x[C['שלב בסדרה']] !== s[s.length - 1][0]; })) return;   // B/K עדיין רצים
    var n = data.indexOf(r), mark = followMark_(r[C['המשך קונים']]);
    if (!mark) { if (!dryRun) sh.getRange(n + 1, C['המשך קונים'] + 1).setValue('F0|' + day); return; }
    if (Math.round((Date.parse(day) - Date.parse(mark.day)) / 864e5) < (mark.n ? FOLLOW_GAP_DAYS : FOLLOW_FIRST_DAYS)) return;
    if (lastTo[em] && today - lastTo[em] < DAILY_GAP_H * 3600e3) return;
    var k = mark.n + 1, slug = followSlug_(r), m = followMail_(slug, k, t.rows);
    if (dryRun) { sent.push((n + 1) + ':' + slug + ':F' + k); return; }
    if (!takeSeries_()) return;
    try {
      giftSend(r[C['מייל']], m[0], wrapGift(fillName_(m[1], r[C['שם']]), unsubLink(r[C['טוקן']]), slug), slug, SENDER_FROM);
      sh.getRange(n + 1, C['המשך קונים'] + 1).setValue('F' + k + '|' + day);
      sh.getRange(n + 1, C['נשלח לאחרונה'] + 1).setValue(today);
      sent.push((n + 1) + ':' + slug + ':F' + k);
    } catch (err) { log('buyerFollow, שורה ' + (n + 1) + ': ' + err); }
  });
  if (sent.length) log((dryRun ? 'dry ' : '') + 'buyerFollow: ' + sent.join(', '));
  return sent;
}
// הבדיקה היומית: כמה בכל מסלול, ומי שזכאי ולא קיבל כלום 10 ימים (חוץ מהורים לפני ברית, שהמרווח אצלם ארוך)
function trackAudit_(data, today) {
  var tr = tracks_(data, today), lastTo = lastSentByEmail_(data), count = {}, stuck = [];
  Object.keys(tr).forEach(function (em) {
    var t = tr[em];
    count[t.name] = (count[t.name] || 0) + 1;
    if (t.name === 'birth') return;
    var last = lastTo[em] || t.row[C['תאריך']];
    if (last instanceof Date && today - last > 10 * 864e5) stuck.push(em);
  });
  return { count: count, stuck: stuck };
}
function trackDigest_(data) {
  var a = trackAudit_(data, new Date()), he = { series: 'בסדרה', cont: 'שבועי אחרי הסדרה', parasha: 'פרשה', birth: 'הורים לפני ברית', buyer: 'קונים בהמשך', sipur: 'סיפור לילדים' };
  return '\n\nמסלולים: ' + Object.keys(a.count).map(function (k) { return he[k] + ' ' + a.count[k]; }).join(' · ') +
    (a.stuck.length ? '\n⚠️ ' + a.stuck.length + ' זכאים לא קיבלו כלום 10 ימים: ' + a.stuck.slice(0, 10).join(', ') : '\n✅ אין זכאי שנשאר בלי מייל');
}
function contDry() { var d = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS).getDataRange().getValues(), a = trackAudit_(d, new Date()); return JSON.stringify({ count: a.count, stuck: a.stuck.length, weekly: contWeekly_(true).length, follow: buyerFollow_(true) }); }

// ---------- הודעה לגילעד ----------
// כל מייל לגילעד: MailApp, וכשהמכסה היומית נגמרה או שהשליחה נכשלה – Gmail API (30.11.2026)
function ownerMail_(m) {
  m.to = CFG.OWNER_EMAIL; m.name = m.name || 'האתר – לידים';
  try { MailApp.sendEmail(m); return; }
  catch (e) {
    if (typeof Gmail === 'undefined' || PropertiesService.getScriptProperties().getProperty('GMAIL_API_ON') === '0') throw e;
    // ב-Gmail API נשלח גם גוף HTML, ובו הקישורים נשארים לחיצים
    if (!m.htmlBody) m.htmlBody = '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:16px;white-space:pre-wrap">' +
      esc(m.body).replace(/https:\/\/\S+/g, function (u) { return '<a href="' + u + '">' + u + '</a>'; }) + '</div>';
    gmailApiSend_(m);
  }
}

function notifyOwner(row, dup, saved) {
  var name = row[C['שם']], phone = row[C['טלפון']], email = row[C['מייל']], due = row[C['מועד לידה']], city = row[C['עיר']], source = row[C['מקור']];
  var line = (/^מתנה:/.test(String(source)) ? '🎁 ליד ממתנה: ' : /^כלים: שיפור/.test(String(source)) ? '💡 הצעה לשיפור כלי: ' : /^כלים: משפחת הכלים/.test(String(source)) ? 'הצטרפות למשפחת הכלים: ' : dup ? 'ליד חוזר: ' : 'ליד חדש: ') + name + (city ? ' · ' + city : '') + (due ? ' · ' + dueLabel(due) : '');
  var wa = phone ? waLink(phone, isGift_(source) ? waGiftReady_(name, giftSlug_(source)) : /^כלים:/.test(String(source)) ? 'שלום' + waFirst_(name) + 'כאן גילעד רחמים מהכלים של גילעד רחמים. תודה שכתבת לי! ' : waMessage('WA-1', row)) : '';
  var body = line + '\nטלפון: ' + phone + '\nמייל: ' + email + '\nמקור: ' + source +
    (saved === 'נשמר' ? '\nנשמר באנשי הקשר ✔' : saved === 'קיים' ? '\nכבר שמור באנשי הקשר' : '') +
    (wa ? '\n\nווטסאפ – ההודעה מוכנה, רק ללחוץ ולשלוח:\n' + wa : '') +
    '\n\nהגיליון: ' + SpreadsheetApp.getActive().getUrl();
  // 29.11.2026: מייל מיידי גם על ליד ממתנה שהשאיר טלפון; כשל במייל לא מבטל את ה-push
  if (phone && !/^כלים:/.test(String(source))) {
    var html = '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:16px">' +
      (wa ? '<p><a href="' + wa + '" style="display:inline-block;background:#1faa59;color:#fff;font-weight:bold;font-size:20px;text-decoration:none;padding:14px 24px;border-radius:10px">💬 לפתוח בווטסאפ – ההודעה מוכנה</a></p>' : '') +
      '<div style="white-space:pre-wrap">' + esc(body).replace(/https:\/\/[^\s<]+/g, function (u) { return '<a href="' + u + '">' + (u.indexOf('https://wa.me/') === 0 ? 'קישור לווטסאפ' : u) + '</a>'; }) + '</div></div>';
    try { ownerMail_({ subject: line, body: body, htmlBody: html }); }
    catch (eM) { log('מייל לגילעד רחמים על ליד נכשל: ' + eM); }
  }
  push(line, 'טלפון ' + phone + (email ? ' · ' + email : ''));
}

// ---------- כל לידי המתנה עם טלפון, במייל אחד לגילעד (מריצים מהעורך) ----------
// כפתור ווטסאפ עם פנייה ראשונה לכל ליד, וקובץ אנשי קשר (vcf) לייבוא בלחיצה. לא כותב לגיליון.
function resendGiftLeads() {
  var data = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS).getDataRange().getValues();
  var tags = { 'roe': 'רואי חשבון', 'orchei-din': 'עורכי דין', 'esek': 'עסקים', 'mohel-kurs': 'קורס מוהלים', 'claude': 'קלוד', 'kelim': 'כלים', 'parasha': 'פרשת שבוע', 'sheelot': 'שאלות לפגישה', 'sipur': 'סיפור לילדים' };
  var seen = {}, cards = [], vcf = [], NL = String.fromCharCode(13, 10);
  for (var i = data.length - 1; i > 0; i--) {
    var r = data[i], source = String(r[C['מקור']]), digits = String(r[C['טלפון']]).replace(/[^0-9]/g, '');
    if (!isGift_(source) || digits.length < 9) continue;
    var key = digits.slice(-9);
    if (seen[key]) continue;
    seen[key] = 1;
    var slug = giftSlug_(source), local = '0' + key, raw = String(r[C['שם']]).replace(/0[0-9]{8,9}/g, '').trim();
    var name = !raw || raw === 'ללא שם' || /^[0-9]+$/.test(raw) ? '' : raw;
    var shown = (name || local) + ' ליד ' + (tags[slug] || slug);
    var when = r[C['תאריך']] instanceof Date ? Utilities.formatDate(r[C['תאריך']], CFG.TZ, 'dd/MM HH:mm') : String(r[C['תאריך']]);
    cards.push('<div style="border:1px solid #ddd;border-radius:10px;padding:10px 12px;margin:10px 0"><b>' + (cards.length + 1) + '. ' + esc(shown) + '</b><br>' +
      '<span style="color:#666;font-size:14px">' + local + ' · ' + esc(when) + '</span><br>' +
      '<a href="' + waLink(local, waGiftFirst_(name, slug, r[C['מייל']])) + '" style="display:inline-block;margin-top:8px;background:#128c7e;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold">פתיחת ווטסאפ עם ההודעה</a>' +
      '<div style="margin-top:8px;font-size:13px;color:#666">אחרי שענו – להעתקה:<br>' + esc(waGiftNext_(slug)).replace(/\n/g, '<br>') + '</div></div>');
    var v = shown.replace(/[;,]/g, ' '), mail = String(r[C['מייל']]).trim();
    vcf.push(['BEGIN:VCARD', 'VERSION:3.0', 'N:;' + v + ';;;', 'FN:' + v, 'TEL;TYPE=CELL:+972' + key]
      .concat(mail.indexOf('@') > 0 ? ['EMAIL:' + mail] : [], ['END:VCARD']).join(NL));
  }
  if (!cards.length) return 0;
  var html = '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:16px"><p><b>' + cards.length + ' לידים שביקשו מתנה והשאירו טלפון</b> (מהחדש לישן, בלי כפילויות).</p>' +
    '<p><b>שמירה באנשי קשר:</b> פותחים את הקובץ המצורף lidim.vcf ומייבאים את כולם לחשבון Google. מי שכבר שמור יכול להופיע פעמיים, ואפשר למזג כפילויות.</p>' +
    '<p><b>ווטסאפ:</b> הכפתור פותח את הצ׳אט עם הודעה מוכנה. עורכים אם רוצים ושולחים ביד. לחלקם כבר כתבת, אז כדאי להציץ בצ׳אט לפני השליחה, ולשלוח בהדרגה.</p>' + cards.join('') + '</div>';
  MailApp.sendEmail({ to: CFG.OWNER_EMAIL, subject: '🎁 לידי מתנה עם טלפון: ' + cards.length, htmlBody: html, body: toText(html), name: 'האתר – לידים',
    attachments: [Utilities.newBlob('', 'text/vcard', 'lidim.vcf').setDataFromString(vcf.join(NL) + NL, 'UTF-8')] });
  Logger.log('resendGiftLeads: ' + cards.length);
  return cards.length;
}

// ---------- שבת וחג ----------
// חגים תשפ"ז–תשפ"ח (יום טוב בלבד; ערב החג מ-13:00 ומוצאי החג עד 21:00 נספרים כחג)
var HOLIDAYS = ['2027-04-22', '2027-04-28', '2027-06-11', '2027-10-02', '2027-10-03', '2027-10-11', '2027-10-16', '2027-10-23'];
function isShabbatOrHoliday(d) {
  var day = Number(Utilities.formatDate(d, CFG.TZ, 'u')); // 1=שני ... 5=שישי, 6=שבת, 7=ראשון
  var hour = Number(Utilities.formatDate(d, CFG.TZ, 'H'));
  if (day === 5 && hour >= 13) return true;
  var endHour = shabbatEndHour_(d);
  if (day === 6 && hour < endHour) return true;
  var ymd = Utilities.formatDate(d, CFG.TZ, 'yyyy-MM-dd');
  var eve = Utilities.formatDate(new Date(d.getTime() + 864e5), CFG.TZ, 'yyyy-MM-dd');
  if (HOLIDAYS.indexOf(ymd) >= 0 && hour < endHour) return true;
  if (HOLIDAYS.indexOf(eve) >= 0 && hour >= 13) return true;
  return false;
}
// השעה הראשונה אחרי צאת שבת/חג (20 דק' אחרי השקיעה, עם מרווח): חורף 19, מעבר 20, קיץ 21
function shabbatEndHour_(d) {
  var m = Number(Utilities.formatDate(d, CFG.TZ, 'M'));
  if (m >= 11 || m <= 2) return 19;   // צאת שבת עד ~17:50
  if (m === 3 || m === 10) return 20; // עד ~19:20
  return 21;                          // אפריל-ספטמבר, עד ~20:30
}
function nextSendDate(from, days) {
  var d = new Date(from.getTime() + days * 864e5);
  d.setHours(10, 0, 0, 0);
  while (isShabbatOrHoliday(d)) d = new Date(d.getTime() + 864e5);
  return d;
}

// ---------- עזר ----------
function sheet(ss, name, header) {
  var sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(header); sh.setFrozenRows(1); sh.setRightToLeft(true); }
  return sh;
}
function findLead(sh, phone, email) {
  var data = sh.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if ((phone && String(data[i][C['טלפון']]) === phone) || (email && String(data[i][C['מייל']]).toLowerCase() === email)) return i + 1;
  }
  return 0;
}
// תווים נסתרים (כיוון כתיבה, רוחב אפס) שנדבקים בהעתקה: אמזון דוחה כתובת כזו (22.12.2026)
function noHidden_(s) { return String(s).replace(/[\u200B-\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF]/g, ''); }
function clean(v) { return v ? noHidden_(v).trim().slice(0, 200) : ''; }
// טקסט שמתחיל ב-= + - @ הגיליון מפרש כנוסחה (למשל IMAGE ששולחת נתונים החוצה) – גרש בהתחלה שומר אותו כטקסט
function sheetSafe(v) { return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v; }
// שם שנכנס ל-HTML של מייל: בלי תגיות וקישורים שמישהו הקליד בטופס
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
// השם הפרטי לפנייה, או '' כשבשדה השם יש רק מספר, מייל או ממלא מקום – אז פונים בלי שם (24.12.2026)
function firstPlain_(name) {
  var parts = String(name || '').split(/[\s,;|\/]+/);
  for (var i = 0; i < parts.length; i++) {
    if (/[0-9@]/.test(parts[i])) continue;
    var t = parts[i].replace(/^[^A-Za-zא-ת]+|[^A-Za-zא-ת'׳]+$/g, '');
    if (t.length < 2) continue;
    return /^(ללא|חסר|אנונימי|מתעניין|ליד|test|בדיקה|טלפון|בקשה)$/i.test(t) ? '' : t;
  }
  return '';
}
function firstName(name) { return esc(firstPlain_(name)); }
// ממלא את {שם} אחרי "שלום"; בלי שם נשאר "שלום" בלבד, בלי רווח מיותר
function fillName_(body, name) { var f = firstName(name); return body.replace(/ ?\{שם\}/g, f ? ' ' + f : ''); }
// ברכה: בלי שם (דפי מתנה) – "שלום" בלבד
function gHello(name) { var f = firstName(name); return f ? 'שלום ' + f : 'שלום'; }
// הגבלת קצב: עד 2 שליחות לאותו מייל/טלפון ב-6 שעות (המקסימום של CacheService)
function tooMany(who, max) {
  var key = 'rl:' + String(who).toLowerCase().slice(0, 100), cache = CacheService.getScriptCache();
  var n = parseInt(cache.get(key) || '0', 10);
  cache.put(key, String(n + 1), 21600);
  return n >= (max || 2);
}
// תקרה יומית למיילים להורים, כדי שהצפה של הטופס לא תגמור את מכסת ה-100 של Gmail
var DAILY_CAP = 150;      // מיילים מיידיים לנרשמים ביום, בשתי הדרכים יחד (הגנה מהצפת הטופס)
var MAIL_RESERVE = 15;    // מכאן ומטה מכסת MailApp נשמרת להתראות לגילעד, והנרשם מקבל דרך Gmail API
var OPEN_RESERVE = 60;    // עד OPEN_RESERVE_UNTIL נשמרת מכסת MailApp למייל "המאגר נפתח"
var OPEN_RESERVE_UNTIL = Date.parse('2026-12-13T18:30:00Z');   // 13.12.2026 20:30 בירושלים; אחר כך חוזרים לבד לרגיל
var NOW_API = false;      // true רק בזמן שליחת מייל מיידי דרך Gmail API
var SERIES_BUDGET = 50;   // השלמות + סדרות בריצה היומית (Gmail)
var SENDER_BUDGET = 150;  // אותה ריצה כשהשליחה דרך Sender
var SERIES_LEFT = 0;
var SERIES_START = 0;
var SERIES_DAY = '';      // series-sent:<תאריך> – כמה יצאו היום ב-Gmail API, בכל הריצות יחד
var SERIES_SENT = 0;
function startBudget_() {
  SERIES_DAY = ''; SERIES_SENT = 0;
  SES_LEFT = sesOn_() ? Math.max(0, sesCap_() - sesSentToday_()) : 0;
  if (!useGmailApi_()) { SERIES_LEFT = seriesCap_() + SES_LEFT; return; }
  var p = PropertiesService.getScriptProperties();
  SERIES_DAY = 'series-sent:' + today_();
  SERIES_SENT = Number(p.getProperty(SERIES_DAY) || 0);
  SERIES_LEFT = Math.max(0, apiCap_() - (SERIES_SENT - sesSentToday_())) + SES_LEFT;   // שליחות SES לא אוכלות את מכסת Gmail
}
// כתיבת "מייל הבא" רק כשהערך באמת השתנה (תאריכים לפי getTime, ריק מול ריק)
function sameNext_(cur, nv) {
  var a = cur instanceof Date ? cur.getTime() : (cur === '' || cur == null ? '' : String(cur));
  var b = nv instanceof Date ? nv.getTime() : (nv === '' || nv == null ? '' : String(nv));
  return a === b;
}
// 28.12.2026: מי שבלשונית "חסומים" (מייל או טלפון) לא מקבל שום מסלול, גם אם יש לו שורה בגיליון
function removedEmails_(data) {
  var out = {}, list = {};
  try {
    var bl = SpreadsheetApp.getActive().getSheetByName('חסומים');
    if (bl) bl.getDataRange().getValues().forEach(function (r) { var k = blockKey_(r[0]); if (k) list[k] = 1; });
  } catch (e) { log('חסומים: ' + e); }
  data.forEach(function (r) {
    var em = String(r[C['מייל']] || '').trim().toLowerCase();
    if (!em) return;
    var ph = blockKey_(r[C['טלפון']]);
    if (r[C['הסכמה לדיוור']] === 'הוסר' || list[blockKey_(em)] || (ph && list[ph])) out[em] = 1;
  });
  return out;
}
// עוצרים לפני מגבלת 6 הדקות של Apps Script; השאר יוצאים בריצה הבאה
function seriesCap_() { return useGmailApi_() ? apiCap_() : useSender_() ? SENDER_BUDGET : SERIES_BUDGET; }
var PENDING = 'ממתין למייל';
// תקציב זמן אחד לכל הריצה: שליחה עד SEND_STOP_MS בכל מנה, והמגבלה של Apps Script היא 360 שניות
var SEND_STOP_MS = 180000;
var STOP_BY_TIME = false;   // takeSeries_ הדליק: השליחה נעצרה בגלל זמן (לא בגלל מכסה)
function elapsed_() { return SERIES_START ? Date.now() - SERIES_START : 0; }
function takeSeries_() {
  if (SERIES_START && elapsed_() > SEND_STOP_MS) { STOP_BY_TIME = true; return false; }
  if (SERIES_LEFT <= 0 || (!useGmailApi_() && !useSender_() && !useSes_() && MailApp.getRemainingDailyQuota() <= 5)) return false;
  SERIES_LEFT--;
  if (SERIES_DAY && useGmailApi_()) PropertiesService.getScriptProperties().setProperty(SERIES_DAY, String(++SERIES_SENT));
  return true;
}
// ---------- שליחת הסדרות וההשלמות דרך Sender (כבוי עד SENDER_ON=1) ----------
// Script properties: SENDER_TOKEN (מפתח API, נשמר רק שם) · SENDER_ON = 1 להדלקה
// המייל המיידי לנרשם והמיילים לגילעד נשארים ב-Gmail. תקלה ב-Sender -> חוזרים ל-Gmail באותה ריצה.
var SENDER_FROM = 'gilad@hakelim.com';   // תשובות מגיעות לגילעד דרך ניתוב המייל של הדומיין
var SERIES_RUN = false;                  // true רק בזמן הריצה היומית
var SENDER_FAILED = false;
function useSender_() {
  if (!SERIES_RUN || SENDER_FAILED || useGmailApi_()) return false;
  var p = PropertiesService.getScriptProperties();
  return p.getProperty('SENDER_ON') === '1' && !!p.getProperty('SENDER_TOKEN');
}
function senderSend_(m) {
  var msg = { from: { email: SENDER_FROM, name: m.name || CFG.OWNER_NAME }, to: { email: String(m.to) }, subject: m.subject, html: m.htmlBody, text: m.body };
  var unsub = String(m.htmlBody).match(/href="([^"]+\?u=[^"]+)"/);
  if (unsub) msg.headers = { 'List-Unsubscribe': '<' + unsub[1] + '>', 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' };
  var r = UrlFetchApp.fetch('https://api.sender.net/v2/message/send', {
    method: 'post', contentType: 'application/json', payload: JSON.stringify(msg), muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + PropertiesService.getScriptProperties().getProperty('SENDER_TOKEN'), Accept: 'application/json' }
  });
  var code = r.getResponseCode(), body = r.getContentText(), j = null;
  try { j = JSON.parse(body); } catch (e) {}
  if (code < 200 || code > 299 || (j && j.success === false)) throw new Error('Sender ' + code + ' ' + body.slice(0, 200));
  return body;
}
// ---------- שליחת הסדרות דרך Amazon SES (כבוי עד SES_ON=1) ----------
// Script properties (רק שם, לא בקוד): SES_KEY_ID · SES_SECRET · SES_ON = 1 להדלקה.
// הרשאות המפתח: ses:SendEmail, ses:SendRawEmail, ses:ListSuppressedDestinations בלבד.
// ה-SES לוקח את המכה הראשונה של כל יום לפי לוח החימום; מה שמעבר לזה ממשיך ב-Gmail כרגיל.
// חזרות ותלונות: SES שומר אותן ברשימת החסימה של החשבון, וכל ריצה יומית מושכת אותן ל'חסומים' ולגיליון (sesSync_).
var SES_HOST = 'email.eu-central-1.amazonaws.com';
var SES_REGION = 'eu-central-1';
var SES_FROM = 'gilad@mail.hakelim.com';
var SES_RAMP = [50, 50, 50, 100, 125, 150, 300, 300, 300, 600, 600, 600, 1000, 1500, 3000];   // לפי יום שליחה, לא לפי תאריך
var SES_FAILED = false;
var SES_LEFT = 0;
var SES_PAUSE_BOUNCE = 0.02, SES_PAUSE_COMPLAINT = 0.001;
function sesKeys_() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty('SES_KEY_ID'), secret = p.getProperty('SES_SECRET');
  return id && secret ? { id: id, secret: secret } : null;
}
function sesOn_() {
  var p = PropertiesService.getScriptProperties();
  return p.getProperty('SES_ON') === '1' && !p.getProperty('SES_PAUSED') && !!sesKeys_();
}
function sesCap_() {
  var p = PropertiesService.getScriptProperties(), days = Number(p.getProperty('ses-days') || 0);
  if (p.getProperty('ses-last') === today_()) days--;
  return SES_RAMP[Math.max(0, Math.min(days, SES_RAMP.length - 1))];
}
function sesSentToday_() { return Number(PropertiesService.getScriptProperties().getProperty('ses-sent:' + today_()) || 0); }
function sesCount_() {
  var p = PropertiesService.getScriptProperties(), d = today_();
  if (p.getProperty('ses-last') !== d) {
    p.setProperty('ses-days', String(Number(p.getProperty('ses-days') || 0) + 1));
    p.setProperty('ses-last', d);
  }
  p.setProperty('ses-sent:' + d, String(sesSentToday_() + 1));
}
function useSes_() { return SERIES_RUN && !SES_FAILED && SES_LEFT > 0 && sesOn_(); }
// ---------- חתימת AWS (SigV4) ----------
function sesBytes_(s) { return Utilities.newBlob(s).getBytes(); }
function sesHex_(bytes) { return bytes.map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join(''); }
function sesSha_(s) { return sesHex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)); }
function sesUri_(s) { return encodeURIComponent(s).replace(/[!'()*]/g, function (c) { return '%' + c.charCodeAt(0).toString(16).toUpperCase(); }); }
// r: {method, path, query (כבר ממוין ומקודד), headers (שמות באותיות קטנות), payload, region, service, amzDate}
function sigV4_(r, keys) {
  var names = Object.keys(r.headers).sort(), day = r.amzDate.slice(0, 8), scope = day + '/' + r.region + '/' + r.service + '/aws4_request';
  var canonical = [r.method, r.path, r.query, names.map(function (n) { return n + ':' + String(r.headers[n]).trim() + '\n'; }).join(''), names.join(';'), sesSha_(r.payload)].join('\n');
  var toSign = ['AWS4-HMAC-SHA256', r.amzDate, scope, sesSha_(canonical)].join('\n');
  var key = sesBytes_('AWS4' + keys.secret);
  [day, r.region, r.service, 'aws4_request'].forEach(function (x) { key = Utilities.computeHmacSha256Signature(sesBytes_(x), key); });
  return 'AWS4-HMAC-SHA256 Credential=' + keys.id + '/' + scope + ', SignedHeaders=' + names.join(';') +
    ', Signature=' + sesHex_(Utilities.computeHmacSha256Signature(sesBytes_(toSign), key));
}
function sesFetch_(method, path, query, payload) {
  var keys = sesKeys_(), amzDate = Utilities.formatDate(new Date(), 'UTC', "yyyyMMdd'T'HHmmss'Z'");
  var auth = sigV4_({ method: method, path: path, query: query, headers: { host: SES_HOST, 'x-amz-date': amzDate }, payload: payload, region: SES_REGION, service: 'ses', amzDate: amzDate }, keys);
  var o = { method: method.toLowerCase(), muteHttpExceptions: true, headers: { 'X-Amz-Date': amzDate, Authorization: auth } };
  if (payload) { o.payload = payload; o.contentType = 'application/json'; }
  return UrlFetchApp.fetch('https://' + SES_HOST + path + (query ? '?' + query : ''), o);
}
// שגיאה מ-SES עם קוד (המייל בוודאות לא יצא). תקלת רשת / timeout נזרקת בלי קוד: ייתכן שיצא, ולכן לא שולחים שוב דרך Gmail
function sesSend_(m) {
  var mime = buildMime_(m, SES_FROM);
  var r = sesFetch_('POST', '/v2/email/outbound-emails', '', JSON.stringify({
    // 30.12.2026: הפרמטר הזה דורס את כותרת From, ולכן השם חייב להיות גם בו (אחרת מוצג רק "gilad")
    FromEmailAddress: mimeWord_(m.name || CFG.OWNER_NAME).replace(/\r\n /g, ' ') + ' <' + SES_FROM + '>', Destination: { ToAddresses: [oneLine_(m.to)] },
    Content: { Raw: { Data: Utilities.base64Encode(mime, Utilities.Charset.UTF_8) } } }));
  var code = r.getResponseCode();
  if (code < 200 || code > 299) { var e = new Error('SES ' + code + ' ' + String(r.getContentText()).slice(0, 200)); e.sesCode = code; throw e; }
}
// ---------- חזרות ותלונות: מרשימת החסימה של SES אל 'חסומים' ----------
function sesSuppressed_(sinceMs) {
  var out = [], token = '';
  for (var page = 0; page < 20; page++) {
    var q = (token ? 'NextToken=' + sesUri_(token) + '&' : '') + 'PageSize=100&StartDate=' + sesUri_(new Date(sinceMs).toISOString());
    var r = sesFetch_('GET', '/v2/email/suppression/addresses', q, '');
    if (r.getResponseCode() !== 200) throw new Error('SES suppression ' + r.getResponseCode() + ' ' + String(r.getContentText()).slice(0, 200));
    var j = JSON.parse(r.getContentText());
    (j.SuppressedDestinationSummaries || []).forEach(function (x) { out.push({ email: String(x.EmailAddress).toLowerCase(), reason: x.Reason, at: Number(x.LastUpdateTime) * 1000 }); });
    token = j.NextToken || '';
    if (!token) break;
  }
  return out;
}
function sesSync_() {
  if (!sesKeys_()) return 0;
  var now = Date.now(), list = sesSuppressed_(now - 30 * 864e5);
  if (!list.length) return 0;
  var ss = SpreadsheetApp.getActive(), bl = sheet(ss, 'חסומים', ['כתובת או טלפון', 'סיבה', 'תאריך']);
  var have = {}, hit = {};
  bl.getDataRange().getValues().forEach(function (r) { have[String(r[0]).trim().toLowerCase()] = 1; });
  list.forEach(function (x) {
    hit[x.email] = 1;
    if (!have[x.email]) { have[x.email] = 1; bl.appendRow([x.email, x.reason === 'COMPLAINT' ? 'תלונת ספאם (SES)' : 'כתובת שחזרה (SES)', new Date()]); }
  });
  var sh = sheet(ss, CFG.SHEET_LEADS, COLS), data = sh.getDataRange().getValues(), n = 0;
  for (var i = 1; i < data.length; i++) {
    if (!hit[String(data[i][C['מייל']]).toLowerCase()] || data[i][C['הסכמה לדיוור']] === 'הוסר') continue;
    sh.getRange(i + 1, C['הסכמה לדיוור'] + 1).setValue('הוסר');
    sh.getRange(i + 1, C['מייל הבא'] + 1).setValue('');
    n++;
  }
  try { CacheService.getScriptCache().remove('blocked'); } catch (e) {}
  sesGuard_(list, now);
  if (n) log('sesSync: ' + n + ' שורות סומנו הוסר');
  return n;
}
// עצירה אוטומטית: מעל 2% חזרות או 0.1% תלונות בשלושת הימים האחרונים. ממשיכים רק אחרי מחיקת SES_PAUSED ביד
function sesGuard_(list, now) {
  var p = PropertiesService.getScriptProperties();
  if (p.getProperty('SES_PAUSED')) return;
  var sent = 0;
  for (var d = 0; d < 3; d++) sent += Number(p.getProperty('ses-sent:' + Utilities.formatDate(new Date(now - d * 864e5), CFG.TZ, 'yyyy-MM-dd')) || 0);
  if (sent < 50) return;
  var recent = list.filter(function (x) { return x.at >= now - 3 * 864e5; });
  var bounces = recent.filter(function (x) { return x.reason !== 'COMPLAINT'; }).length, complaints = recent.length - bounces;
  if (bounces / sent <= SES_PAUSE_BOUNCE && complaints / sent <= SES_PAUSE_COMPLAINT) return;
  var t = 'חזרות ' + bounces + ', תלונות ' + complaints + ' מתוך ' + sent + ' (3 ימים)';
  p.setProperty('SES_PAUSED', today_() + ' ' + t);
  log('SES נעצר: ' + t);
  try { ownerMail_({ subject: 'השליחה מאמזון נעצרה', body: t + '\n\nהמיילים ממשיכים דרך Gmail. לחידוש: למחוק את SES_PAUSED ב-Script properties.' }); } catch (e) {}
}
// בדיקה מהעורך: מייל אחד מ-SES לבעל האתר בלבד. לא נוגע בגיליון ולא נספר בחימום
function testSes() {
  var html = wrapHtml(mailBody('E1').replace(/\{שם\}/g, 'גילעד רחמים'), unsubLink('test'));
  sesSend_({ to: CFG.OWNER_EMAIL, subject: '[בדיקת SES] ' + SUBJECTS['E1'], htmlBody: html, body: toText(html), name: CFG.OWNER_NAME });
  return 'testSes: נשלח';
}
// ---------- שליחת הסדרות וההשלמות דרך Gmail API (30.11.2026) ----------
// לא נספר במכסת MailApp (100 ביום). דורש את השירות Gmail API בפרויקט. כיבוי: Script property GMAIL_API_ON = 0
// חימום: ביום השליחה הראשון 50, ועולה בהדרגה. תקלה -> חוזרים לדרך הרגילה באותה ריצה
var GMAIL_RAMP = [50, 80, 120, 160, 200, 250, 300, 350];   // 3.12: עד 350 בשביל הסדרה היומית (ג'ימייל רגיל: כ-500 ביום בסך הכול)
var GMAIL_FAILED = false;
function useGmailApi_() {
  if (!SERIES_RUN || GMAIL_FAILED || typeof Gmail === 'undefined') return false;
  return PropertiesService.getScriptProperties().getProperty('GMAIL_API_ON') !== '0';
}
function today_() { return Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd'); }
function apiCap_() {
  var p = PropertiesService.getScriptProperties(), days = Number(p.getProperty('gmail-api-days') || 0);
  if (p.getProperty('gmail-api-last') === today_()) days--;       // היום כבר נספר
  return GMAIL_RAMP[Math.max(0, Math.min(days, GMAIL_RAMP.length - 1))];
}
function countApiDay_() {
  var p = PropertiesService.getScriptProperties(), d = today_();
  if (p.getProperty('gmail-api-last') === d) return;
  p.setProperty('gmail-api-days', String(Number(p.getProperty('gmail-api-days') || 0) + 1));
  p.setProperty('gmail-api-last', d);
}
function oneLine_(v) { return String(v || '').replace(/[\r\n]+/g, ' ').trim(); }
// כותרת בעברית: מילים מקודדות קצרות, בלי לחתוך אימוג'י באמצע
function mimeWord_(v) {
  var chars = oneLine_(v).match(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\s\S]/g) || [], out = [];
  for (var i = 0; i < chars.length; i += 10) out.push('=?UTF-8?B?' + Utilities.base64Encode(chars.slice(i, i + 10).join(''), Utilities.Charset.UTF_8) + '?=');
  return out.join('\r\n ');
}
function mimePart_(type, content) {
  return ['Content-Type: ' + type + '; charset=UTF-8', 'Content-Transfer-Encoding: base64', '',
    Utilities.base64Encode(String(content || ''), Utilities.Charset.UTF_8).replace(/.{76}/g, '$&\r\n')].join('\r\n');
}
function buildMime_(m, from) {
  var b = 'kelim-' + Utilities.getUuid(), unsub = String(m.htmlBody).match(/href="(https:[^"]+\?u=[^"]+)"/);
  var head = ['From: ' + mimeWord_(m.name || CFG.OWNER_NAME) + '\r\n <' + (from || CFG.OWNER_EMAIL) + '>', 'To: ' + oneLine_(m.to),
    'Reply-To: ' + oneLine_(m.replyTo || SENDER_FROM), 'Subject: ' + mimeWord_(m.subject), 'MIME-Version: 1.0'];
  if (unsub) head.push('List-Unsubscribe:\r\n <' + unsub[1] + '>', 'List-Unsubscribe-Post: List-Unsubscribe=One-Click');
  if (m.inReplyTo) head.push('In-Reply-To: ' + m.inReplyTo, 'References: ' + (m.references || m.inReplyTo));
  head.push('Content-Type: multipart/alternative;\r\n boundary="' + b + '"');
  return head.join('\r\n') + '\r\n\r\n--' + b + '\r\n' + mimePart_('text/plain', m.body) +
    '\r\n--' + b + '\r\n' + mimePart_('text/html', m.htmlBody) + '\r\n--' + b + '--\r\n';
}
function gmailApiSend_(m) {
  var req = { raw: Utilities.base64EncodeWebSafe(buildMime_(m), Utilities.Charset.UTF_8) };
  if (m.threadId) req.threadId = m.threadId;                // תשובה בתוך שרשור קיים
  return Gmail.Users.Messages.send(req, 'me');
}
// בדיקה מהעורך (גם מבקשת את ההרשאה): המייל הראשון בסדרה, לגילעד בלבד. לא נוגע בגיליון
function testGmailApi() {
  var before = MailApp.getRemainingDailyQuota();
  var html = wrapHtml(mailBody('E1').replace(/\{שם\}/g, 'גילעד רחמים'), unsubLink('test'));
  var res = gmailApiSend_({ to: CFG.OWNER_EMAIL, subject: SUBJECTS['E1'], htmlBody: html, body: toText(html), name: CFG.OWNER_NAME });
  var line = 'testGmailApi id=' + res.id + ' before=' + before + ' after=' + MailApp.getRemainingDailyQuota();
  Logger.log(line);
  return line;
}
// "פרסומת" רק במייל עם קישור ישיר לדף מכירה: Payhip, דפי השדרוג ודף הקורס, גם דרך /go/e/ (1.12.2026)
// כניסה למשפך (כולל דף הפרומפטים), תמיכה במיזם, כלים חינמיים וווטסאפ – בלי
var SALES_LINK = /href=\"[^\"]*(payhip\.com\/b\/|\/shidrug\/|\/kelim\/claude\/kurs\/|\/go\/e\/(p-|shidrug-|kurs-claude\/))/;
function adLabel_(m) {
  if (SALES_LINK.test(String(m.htmlBody)) && String(m.subject).indexOf('פרסומת') < 0) m.subject = 'פרסומת: ' + m.subject;
  return m;
}
// Gmail API מגביל גם לדקה (כ-60 מיילים). שולחים בהפרשים, ובחסימת קצב ממתינים ומנסים שוב במקום לוותר (8.12.2026)
var API_GAP_MS = 1300;     // כ-46 בדקה, עם מרווח לקריאות אחרות
var API_RETRY_MS = 30000;
var API_LAST = 0;
function gmailApiPaced_(m) {
  for (var t = 0; ; t++) {
    var wait = API_LAST + API_GAP_MS - Date.now();
    if (wait > 0) Utilities.sleep(wait);
    API_LAST = Date.now();
    try { return gmailApiSend_(m); }
    catch (e) {
      if (t >= 2 || elapsed_() > SEND_STOP_MS - API_RETRY_MS || !/per minute|rate.?limit/i.test(String(e))) throw e;
      log('Gmail API: חסימת קצב, ממתינים ' + (API_RETRY_MS / 1000) + " שנ'");
      Utilities.sleep(API_RETRY_MS);
    }
  }
}
// במייל מכירה אין שורת "מיזם חסד... בלי פרסומות" בחתימה: היא סותרת את הכותרת "פרסומת"
function salesFooter_(m) {
  if (!SALES_LINK.test(String(m.htmlBody))) return m;
  m.htmlBody = String(m.htmlBody).split(' · ' + CHESED).join('');
  if (m.body) m.body = String(m.body).split(' · ' + CHESED).join('');
  return m;
}
function deliver_(m) {
  adLabel_(m);
  salesFooter_(m);
  var code = dress_(m);
  sendOut_(m);
  countSent_(code);
}
function sendOut_(m) {
  m.to = noHidden_(m.to).trim();                           // גם לשורות ישנות בגיליון
  // 26.12.2026: מייל הפרשה המיידי יוצא מאותו שולח כמו השבועי (SES), כדי שהמסירות תהיה אחידה. נפילה ל-Gmail רק כשבוודאות לא יצא
  if (m.ses && sesOn_()) {
    try { sesSend_(m); sesCount_(); return; }
    catch (eN) {
      if (!eN.sesCode || eN.sesCode === 400) throw eN;
      log('SES נכשל במייל מיידי, ממשיכים דרך Gmail: ' + eN);
    }
  }
  if (NOW_API) { gmailApiSend_(m); return; }               // מייל מיידי: לא נספר בימי החימום של הסדרות
  if (useSes_() && !m.threadId) {                          // תשובה בתוך שרשור נשארת ב-Gmail
    try { sesSend_(m); SES_LEFT--; sesCount_(); return; }
    catch (eS) {
      if (!eS.sesCode || eS.sesCode === 400) { SES_LEFT--; throw eS; }   // אולי יצא, או כתובת פסולה: רק השורה הזו
      SES_FAILED = true;
      log('SES נכשל, ממשיכים דרך Gmail: ' + eS);
    }
  }
  if (useGmailApi_()) {
    try { gmailApiPaced_(m); countApiDay_(); return; }
    catch (eG) {
      if (/invalid (to|recipient)/i.test(String(eG))) throw eG;   // כתובת פסולה: רק השורה הזו נכשלת
      GMAIL_FAILED = true;
      SERIES_LEFT = Math.min(SERIES_LEFT, SERIES_BUDGET);
      log('Gmail API נכשל, ממשיכים בדרך הרגילה: ' + eG);
      if (!useSender_() && MailApp.getRemainingDailyQuota() <= 5) throw eG;
    }
  }
  if (useSender_()) {
    try { senderSend_(m); return; }
    catch (e) {
      SENDER_FAILED = true;
      SERIES_LEFT = Math.min(SERIES_LEFT, SERIES_BUDGET);   // חזרה ל-Gmail: לא יותר מהתקציב שלו
      log('Sender נכשל, ממשיכים ב-Gmail: ' + e);
      if (MailApp.getRemainingDailyQuota() <= 5) throw e;
    }
  }
  MailApp.sendEmail(m);
}
// בדיקה מהעורך: מייל אחד לגילעד דרך Sender (עובד גם כשהמתג כבוי)
function testSender() {
  var html = wrapHtml('שלום גילעד רחמים,<br><br>זה מייל ניסיון שיצא דרך Sender.', unsubLink('test'));
  var out = senderSend_({ to: CFG.OWNER_EMAIL, subject: '[ניסיון Sender] מייל בדיקה', htmlBody: html, body: toText(html), name: CFG.OWNER_NAME });
  Logger.log(out);
  return out;
}
// בדיקה מהעורך: המייל הראשון האמיתי בסדרה (E1), לגילעד בלבד, דרך Sender. לא נוגע בגיליון
function testSenderReal() {
  var html = wrapHtml(mailBody('E1').replace(/\{שם\}/g, 'גילעד רחמים'), unsubLink('test'));
  var out = senderSend_({ to: CFG.OWNER_EMAIL, subject: SUBJECTS['E1'], htmlBody: html, body: toText(html), name: CFG.OWNER_NAME });
  Logger.log(out);
  return out;
}
// ---------- גשר Gmail: בקשת תשובה לכתובת hakelim.com (נכתב 1.12.2026, כבוי עד BRIDGE_ON=1) ----------
// מתג נפרד מ-WARMUP_ON: Script property BRIDGE_ON = 1. המייל הראשון בסדרה (E1) יוצא מ-Gmail עם שורה שמבקשת תשובה,
// Reply-To הוא gilad@hakelim.com, ובעמודת "הערות" נרשם "גשר <תאריך>". warmReplies_ קורא את התשובות
// וה"מתנה השנייה" יוצאת כתשובה בתוך השרשור של הליד, מחשבון ה-Gmail של גילעד (11.12.2026: מיילים עם קישור דרך Sender נחתו בספאם).
var BRIDGE_LINE = '<br><br>ועוד דבר קטן: מעכשיו אכתוב לכם גם מהכתובת gilad@hakelim.com. ענו למייל הזה במילה אחת: מתנה, ותקבלו ממני הפתעה נוספת שלא סיפרתי עליה, באהבה.';
function bridgeOn_() { return PropertiesService.getScriptProperties().getProperty('BRIDGE_ON') === '1'; }
var BRIDGE_LINE_NEXT = '<br><br>🎁 ועוד דבר קטן: ענו למייל הזה במילה אחת: מתנה, ותקבלו ממני הפתעה נוספת שלא סיפרתי עליה, באהבה.';
// בקשת התשובה בסדרת המתנות (6.12.2026, גילעד: "כבר בהתחלה ובכל מייל... רק ישלחו את השם שלהם ואשלח להם מתנה נוספת")
var REPLY_ASK = '<div style="margin-top:14px;padding:10px 12px;border:2px dashed #e8b94a;border-radius:10px;background:#fffaf0">🎁 <b>יש לי עוד הפתעה בשבילכם.</b> ענו למייל הזה במילה אחת: מתנה. ומחכה לכם הפתעה שעוד לא סיפרתי עליה.</div>';
// כתובות שכבר ענו (קיבלו את המתנה השנייה, או שהתשובה שלהן מחכה לגילעד): להן לא מבקשים שוב
function replyDone_(data) {
  var done = {};
  (data || []).forEach(function (x) { if (/חימום2|תשובה לגילעד/.test(String(x[C['הערות']] || ''))) done[String(x[C['מייל']]).trim().toLowerCase()] = 1; });
  return done;
}
// האם להוסיף גשר למייל הזה: בכל מייל בסדרה (מ-6.12.2026; קודם רק E1), לא דרך Sender, ועד שהכתובת ענתה
function bridgeFor_(step, rows) {
  if (!bridgeOn_() || (useSender_() && !useGmailApi_())) return false;
  return !(rows || []).some(function (x) { return /חימום[12]|תשובה לגילעד/.test(String(x[C['הערות']] || '')); });
}
// ---------- חימום Sender: מתנה שמבקשת שם, ומתנה שנייה למי שעונה (1.12.2026) ----------
// מתג: Script property WARMUP_ON = 1. בלעדיו לא יוצא כלום ולא נקראות תשובות.
// המצב נשמר בעמודת "הערות": "חימום1 <תאריך>" אחרי המייל הראשון, "חימום2" אחרי השני.
var WARM_RAMP = [10, 15, 20, 30, 40, 50];     // כמה כתובות ביום, לפי ימי שליחה
var WARM_SUBJECT = 'מתנה קטנה בשבילכם 🎁';
var WARM_TEST_TO = [CFG.OWNER_EMAIL];         // testWarm שולח רק לכאן
function warmOn_() { return PropertiesService.getScriptProperties().getProperty('WARMUP_ON') === '1'; }
function warmLink_(path) { return '<a href="' + CFG.SITE + path + '?utm_source=email&utm_medium=nurture&utm_campaign=warmup">hakelim.com' + path + '</a>'; }
function warmMail_(to, subject, inner, unsub) {
  // עטיפה פשוטה, כמו מייל אישי (בלי כפתורים ותחתית) – כדי לנחות בדואר הנכנס
  var html = '<div dir="rtl">' + shorten(inner) +
    (unsub ? '<br><br><div style="font-size:12px;color:#888"><a href="' + unsub + '" style="color:#888">להסרה</a>, או השיבו למייל במילה "הסר"</div>' : '') + '</div>';
  return { to: to, subject: subject, htmlBody: html, body: toText(html), name: CFG.OWNER_NAME };
}
function warmMail1_(to, unsub) {
  return warmMail_(to, WARM_SUBJECT, 'שלום,<br><br>כאן גילעד רחמים, ממיזם הכלים. יש לי מתנה בשבילכם: כלי שהופך הקלטה לטקסט בעברית, בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.<br><br>' +
    warmLink_('/kelim/tamlul/') + '<br><br>ובקשה קטנה: ענו למייל הזה במילה אחת: מתנה. מי שעונה מקבל ממני הפתעה נוספת, וגם אדע שהמייל הגיע אליכם.<br><br>גילעד רחמים', unsub);
}
// המתנה השנייה: תשובה אישית פשוטה. טקסט הקישור הוא מילים, ולא כתובת שונה מהיעד
function warmMail2_(to, name) {
  var link2 = '<a href="' + CFG.SITE + '/kelim/tochen/mail/?utm_source=email&utm_medium=nurture&utm_campaign=warmup">לכלי כתיבת המיילים</a>';
  return warmMail_(to, name ? oneLine_(name) + ', הנה המתנה השנייה' : 'הנה המתנה השנייה שלכם', (name ? esc(name) + ', כיף להכיר!' : 'תודה שעניתם, כיף להכיר!') + '<br><br>המתנה השנייה: כלי לניסוח מיילים. כותבים כמה מילים ומקבלים מייל מסודר, בחינם.<br><br>' +
    link2 + '<br><br>בברכה,<br>גילעד רחמים', '');
}
// הנמען הוא רק כתובת הליד מהשורה בגיליון: לא גילעד עצמו ולא כתובת החזרה או מענה אוטומטי
function warmMayReply_(addr, r) {
  return addr === String(r[C['מייל']]).trim().toLowerCase() && /^[^\s@,;<>]+@[^\s@,;<>]+\.[a-z]{2,}$/.test(addr) &&
    addr !== String(CFG.OWNER_EMAIL).toLowerCase() && addr !== SENDER_FROM && !/mailer-daemon|postmaster|no-?reply|bounce/i.test(addr.split('@')[0]);
}
// הופך מייל לתשובה על ההודעה של הליד: אותו שרשור, אותו נושא, In-Reply-To ו-References
function warmThread_(m, msg) {
  var ids = function (name) { return warmHeader_(msg, name).match(/<[^<>\s]+>/g) || []; };
  var id = ids('Message-ID')[0];
  m.threadId = msg.threadId;
  m.subject = 'Re: ' + oneLine_(warmHeader_(msg, 'Subject')).replace(/^(re:\s*)+/i, '');
  if (id) { m.inReplyTo = id; m.references = ids('References').slice(-10).concat(id).join('\r\n '); }
  return m;
}
function warmCap_() {
  var p = PropertiesService.getScriptProperties(), days = Number(p.getProperty('warm-days') || 0);
  if (p.getProperty('warm-last') === today_()) days--;       // היום כבר נספר
  return WARM_RAMP[Math.max(0, Math.min(days, WARM_RAMP.length - 1))];
}
// פעם אחת לכתובת, רק בהסכמה 'כן', מהליד החדש לישן, ולא ביום שבו יצא לה מייל אחר
function warmSend_(dryRun) {
  var now = new Date();
  if (!warmOn_() || (!dryRun && (isShabbatOrHoliday(now) || Number(Utilities.formatDate(now, CFG.TZ, 'H')) < 15))) return [];
  var lock = LockService.getUserLock();
  if (!lock.tryLock(1000)) return [];
  try {
    var p = PropertiesService.getScriptProperties(), day = today_(), key = 'warm-sent:' + day;
    var count = Number(p.getProperty(key) || 0), cap = warmCap_(), sent = [];
    var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS), data = sh.getDataRange().getValues();
    var blocked = removedEmails_(data), lastTo = {}, skip = {};
    var closed = { 'מוהל אחר': 1, 'לא רלוונטי': 1 };
    data.slice(1).forEach(function (r) {
      var em = String(r[C['מייל']]).trim().toLowerCase(), note = String(r[C['הערות']] || ''), t = r[C['תאריך']], last = r[C['נשלח לאחרונה']];
      if (last instanceof Date && (!lastTo[em] || last > lastTo[em])) lastTo[em] = last;
      // כבר קיבל · ממתין למייל · כתובת שנכשלה · סטטוס סגור · נרשם ביומיים האחרונים
      if (/חימום[12]|גשר/.test(note) || note.indexOf(PENDING) > -1 || note.indexOf('מייל נכשל') > -1 || closed[r[C['סטטוס']]] || (t instanceof Date && now - t < 2 * 864e5)) skip[em] = 1;
    });
    for (var i = data.length - 1; i >= 1 && count < cap; i--) {
      var r = data[i], em = String(r[C['מייל']]).trim().toLowerCase();
      if (r[C['הסכמה לדיוור']] !== 'כן' || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[a-z]{2,}$/.test(em)) continue;
      if (em === CFG.OWNER_EMAIL || blocked[em] || skip[em]) continue;
      if (lastTo[em] && Utilities.formatDate(lastTo[em], CFG.TZ, 'yyyy-MM-dd') === day) continue;
      skip[em] = 1;
      if (dryRun) { sent.push((i + 1) + ':warm'); count++; continue; }
      if (SERIES_START && elapsed_() > SEND_STOP_MS) break;
      var cell = sh.getRange(i + 1, C['הערות'] + 1), note = String(cell.getValue() || '');
      cell.setValue(addNote_(note, 'חימום1 ' + day));          // מסמנים לפני השליחה, כדי שלא יישלח פעמיים
      try { senderSend_(warmMail1_(em, unsubLink(r[C['טוקן']]))); }
      catch (e) {
        var bad = /Sender 422|invalid (to|recipient|email)/i.test(String(e));
        cell.setValue(bad ? addNote_(note, 'חימום1 נכשל') : note);
        log('חימום, שורה ' + (i + 1) + ': ' + e);
        if (bad) continue;
        break;                                                 // תקלה ב-Sender: עוצרים להיום
      }
      p.setProperty(key, String(++count));
      if (p.getProperty('warm-last') !== day) { p.setProperty('warm-days', String(Number(p.getProperty('warm-days') || 0) + 1)); p.setProperty('warm-last', day); }
      sent.push((i + 1) + ':warm');
    }
    if (sent.length) log((dryRun ? 'dry ' : '') + 'warmSend: ' + sent.join(', '));
    return sent;
  } finally { lock.releaseLock(); }
}
// מה כתוב בתשובה: {name} = עד 3 מילים שנראות כמו שם · {unsub} = ביקשו להסיר · {} = נשאר לגילעד בתיבה
var WARM_NOT_NAME = /^(כן|לא|תודה|תודות|רבה|מה|למה|איך|מי|זה|בסדר|אוקיי|אוקי|היי|הי|שלום|בוקר|ערב|טוב|מעולה|יפה|מצוין|מגניב|קיבלתי|אשמח|בבקשה|סבבה|חחח|יופי|וואו|אמן|מתנה|ok|okay|yes|no|thanks|thank|you|hi|hello|out|of|office|test|re)$/i;
function warmNewText_(text) {
  var out = [], lines = String(text || '').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\r/g, '').split('\n');
  for (var i = 0; i < lines.length; i++) {
    var l = lines[i].trim();
    // תחילת ציטוט או חתימה אוטומטית של טלפון
    if (/^(>|--|__)|^On .*\d|^(בתאריך|ביום) |^ב-.*\d|(wrote|כתב|כתבה|נכתב):$|^-{2,} ?(Original|Forwarded)|^(From|מאת):|^(Sent from|Sent via|Get Outlook)|^(נשלח מ|קבל את Outlook)/i.test(l)) break;
    if (l) out.push(l);
  }
  return out.join(' ').trim();
}
function warmParseReply_(from, text) {
  if (/mailer-daemon|postmaster|no-?reply/i.test(String(from))) return {};
  var t = warmNewText_(text);
  if (!t) return {};
  if (t.split(/\s+/).length <= 6 && /(^|\s)(הסר|הסרה|הסירו|להסיר|תסירו|תסיר|הסירי|stop|remove|unsubscribe)([\s.,!?]|$)/i.test(t)) return { unsub: true };
  if (/[?0-9@:\/<>=+]/.test(t)) return {};
  if (/^(מה|למה|איך|מי|מתי|איפה|האם|who|what|why|how)(\s|$)|out of office|automatic|auto.?reply|מחוץ למשרד|מענה אוטומטי/i.test(t)) return {};   // שאלה או מענה אוטומטי: נשאר לגילעד
  t = t.replace(/^(שמי|קוראים לי|השם שלי( הוא)?|אני|my name is|i am|i'm)\s+/i, '')
    .replace(/[^A-Za-z\u05D0-\u05EA\u0591-\u05C7'"\u05F3\u05F4\- ]/g, ' ')
    .replace(/(^|\s)-+|-+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
  var words = t ? t.split(' ') : [];
  if (!words.length || t.replace(/[^A-Za-z\u05D0-\u05EA]/g, '').length < 2) return {};
  // תשובה קצרה שאינה שם ("תודה", "מתנה", "אשמח"): גם היא מקבלת את המתנה, בלי לעדכן שם (6.12.2026)
  if (words.length > 3 || t.length > 30 || words.some(function (w) { return WARM_NOT_NAME.test(w); })) return words.length <= 6 ? { short: true } : {};
  return { name: t };
}
// הטקסט הפשוט של הודעה מ-Gmail API (format: full)
function warmText_(part) {
  if (!part) return '';
  if (part.parts) {
    var plain = part.parts.filter(function (x) { return x.mimeType === 'text/plain'; })[0];
    if (plain) return warmText_(plain);
    for (var i = 0; i < part.parts.length; i++) { var s = warmText_(part.parts[i]); if (s) return s; }
    return '';
  }
  var d = part.body && part.body.data;
  if (!d) return '';
  // שירות Gmail ב-Apps Script מחזיר את הגוף כמערך בתים, וה-API הגולמי כמחרוזת base64
  var str = Utilities.newBlob(typeof d === 'string' ? Utilities.base64DecodeWebSafe(d) : d).getDataAsString('UTF-8');
  return part.mimeType === 'text/html' ? str.replace(/<blockquote[\s\S]*/i, '').replace(/<br\s*\/?>|<\/(div|p)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ') : str;
}
function warmHeader_(msg, name) {
  var h = ((msg.payload || {}).headers || []).filter(function (x) { return x.name.toLowerCase() === name.toLowerCase(); })[0];
  return h ? String(h.value) : '';
}
// מי שמייל המתנה המיידי ביקש ממנו תשובה (REPLY_ASK, מ-6.12.2026), גם בלי הסכמה לדיוור: ביקש, אז מקבל פעם אחת, בלי להיכנס לסדרה
function askedAtSignup_(r, now) {
  var src = r[C['מקור']], slug = giftSlug_(src), t = r[C['תאריך']];
  var own = slug === PARASHA_SLUG || slug === SHEELOT_SLUG;   // ביקשו תשובה רק מ-7.12.2026
  return isGift_(src) && (own || !!(MATANA[slug] && GIFT_HEAD[slug])) &&
    t instanceof Date && now - t < 30 * 864e5 && Utilities.formatDate(t, CFG.TZ, 'yyyy-MM-dd') >= (own ? '2026-12-07' : '2026-12-06');
}
// תשובה ראשונה מכל כתובת שהתבקשה לענות ב-30 הימים האחרונים ועוד לא טופלה
// ---------- מייל שנה אזרחית למקבלי המתנות (1.1.2027, גילעד: "תשלח ככה", "לכולם, עכשיו") ----------
var NY27_SUBJECT = 'מתנה לשנה החדשה?';
var NY27_TAG = 'ny27';
var NY27_GIFTS = {
  'claude': ['12 בקשות מוכנות ל-Claude', '/claude-kvutza/'], 'kelim': ['10 הכלים השימושיים', '/matana/kelim/asara/'],
  'parasha': ['ערכת שולחן השבת', '/matana/parasha/'], 'sheelot': ['30 שאלות לפגישה ראשונה', '/kelim/matanot/30-sheelot/'],
  'madrich': ['מדריך ההכנה לברית', '/mohel/madrich/'], 'mohel-kurs': ['מפת הדרך למוהל', '/assets/mohel-mapat-derech.pdf'],
  'orchei-din': ['המתנות לעורכי דין', '/kelim/mah-magia-leoved-sheputar/'], 'roe': ['המתנות לרואי חשבון', '/kelim/mismachim-leroe-cheshbon/'],
  'esek': ['המתנות לבעלי עסקים', '/esek/'], 'sipur': ['חוברת סיפור הפרשה והצביעה', '']
};
function ny27Slug_(src) {
  src = String(src || '');
  if (src === 'עמוד המדריך') return 'madrich';
  if (src.indexOf('30 שאלות') > -1) return 'sheelot';
  var s = isGift_(src) ? giftSlug_(src) : '';
  return NY27_GIFTS.hasOwnProperty(s) ? s : '';
}
function ny27Mail_(name, slug) {
  var g = NY27_GIFTS[slug], path = slug === 'sipur' ? sipurWeek_().pdf.replace(CFG.SITE, '') : g[1], url = CFG.SITE + path;
  var first = heName_(firstPlain_(name));
  var text = 'היי' + (first ? ' ' + first : '') + ',\nקיבלתם ממני מתנה: ' + g[0] + '. הנה היא שוב:\n' + url + '\n\n' +
    'רוצים עוד מתנה לכבוד השנה האזרחית החדשה? השיבו למייל במילה "מתנה".\n' +
    'בתשובה אתם מאשרים לקבל ממני במייל עוד כלים והפתעות חינמיים והצעות מדי פעם.\n\nגילעד רחמים\nלא רוצים? השיבו "הסר".';
  var html = '<div dir="rtl" style="text-align:right">' + esc(text).replace(url, '<a href="' + url + '">' + url + '</a>').replace(/\n/g, '<br>') + '</div>';
  return { subject: (first ? first + ', ' : '') + NY27_SUBJECT, body: text, htmlBody: html, name: 'גילעד רחמים – מיזם הכלים', replyTo: SENDER_FROM };
}
// כתובת אחת לכל אדם; המתנה האחרונה שלו
function ny27List_(data) {
  var blocked = removedEmails_(data), by = {}, order = [];
  for (var i = 1; i < data.length; i++) {
    var r = data[i], raw = noHidden_(String(r[C['מייל']] || '')).trim(), em = raw.toLowerCase(), note = String(r[C['הערות']] || '');
    if (!em) continue;
    var o = by[em] || (by[em] = { em: em, to: raw, slug: '', name: '', row: 0, skip: false });
    if (blocked[em] || r[C['הסכמה לדיוור']] === 'הוסר' || r[C['סטטוס']] === 'לא רלוונטי' || /כתובת לא קיימת|מייל חזר/.test(note) || note.indexOf(NY27_TAG) > -1) o.skip = true;
    if (String(r[C['הסכמה לדיוור']]).indexOf('כן') === 0) o.skip = true;   // רק מי שלא אישר דיוור (גילעד, 1.1.2027)
    var s = ny27Slug_(r[C['מקור']]);
    if (!s) continue;
    if (!o.row) order.push(o);
    o.slug = s; o.row = i + 1;
    if (firstPlain_(r[C['שם']])) o.name = r[C['שם']];
  }
  return order.filter(function (o) {
    return !o.skip && /^[^@\s,;<>]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(o.em) && !/@(gamil|gmial|gmai|walls)\.|\.con$/.test(o.em) && !/hakelim|^gilad/.test(o.em) && o.em !== String(CFG.OWNER_EMAIL).toLowerCase();
  });
}
function ny27Data_() { return sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS).getDataRange().getValues(); }
function ny27Dry() {
  var list = ny27List_(ny27Data_()), by = {};
  list.forEach(function (o) { by[o.slug] = (by[o.slug] || 0) + 1; });
  log('dry ny27: ' + list.length + ' ' + JSON.stringify(by));
  return list.length;
}
function ny27Test() {
  var m = ny27Mail_('גילעד', 'claude'); m.to = CFG.OWNER_EMAIL;
  sesSend_(m); sesCount_(); log('ny27Test: נשלח אליך');
}
function ny27Send() {
  var start = Date.now(), n = 0, fail = 0, more = false;
  dropTriggers_('ny27Send');
  if (isShabbatOrHoliday(new Date()) || !sesOn_()) { log('ny27: לא עכשיו'); return 0; }
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) { ScriptApp.newTrigger('ny27Send').timeBased().after(2 * 60 * 1000).create(); log('ny27: ריצה אחרת פעילה'); return 0; }
  var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS), list = ny27List_(sh.getDataRange().getValues());
  // טריגר המשך נקבע מראש: אם הריצה נקטעת, השליחה ממשיכה (מי שסומן לא מקבל שוב)
  ScriptApp.newTrigger('ny27Send').timeBased().after(8 * 60 * 1000).create();
  for (var i = 0; i < list.length; i++) {
    if (Date.now() - start > 270000) { more = true; break; }
    var o = list[i], cell = sh.getRange(o.row, C['הערות'] + 1), old = String(cell.getValue() || '');
    try {
      var m = ny27Mail_(o.name, o.slug); m.to = o.to;
      cell.setValue(addNote_(old, NY27_TAG));   // מסמנים לפני השליחה: עדיף לפספס אחד מאשר לשלוח פעמיים
      SpreadsheetApp.flush();
      sesSend_(m);
      sesCount_();
      n++; fail = 0;
    } catch (err) {
      log('ny27, שורה ' + o.row + ': ' + err);
      var limit = err.sesCode === 429 || /quota|per day|daily|throttl|rate exceed|TooMany|LimitExceeded/i.test(String(err));
      if (limit) { cell.setValue(old); more = true; break; }
      if (++fail >= 8) { log('ny27: נעצר אחרי 8 כשלים'); dropTriggers_('ny27Send'); return n; }
    }
  }
  dropTriggers_('ny27Send');
  if (more) ScriptApp.newTrigger('ny27Send').timeBased().after(60 * 1000).create();
  log('ny27: ' + n + ' מתוך ' + list.length + (more ? ' (ממשיך)' : ' (סיום)'));
  return n;
}
// תשובה למייל הזה: "הסר" מסיר; "מתנה" / "כן" רושם הסכמה לדיוור. את המתנה השנייה שולח warmReplies_
function ny27Reply_(addr, msg, data, sh, blocked) {
  if (warmHeader_(msg, 'Subject').indexOf(NY27_SUBJECT) < 0) return;
  var t = warmNewText_(warmText_(msg.payload));
  var stop = t.split(/\s+/).length <= 8 && /(^|\s)(הסר|הסרה|להסיר|תסירו|תסיר|stop|unsubscribe)([\s.,!?"]|$)/i.test(t);
  var yes = !stop && !/(^|\s)(לא|אין צורך)(\s|[.,!]|$)/.test(t) && /מתנה|(^|\s)(כן|אשמח|רוצה|רוצים|מעוניין|מעוניינת)(\s|[.,!]|$)/.test(t);
  if (!stop && (!yes || blocked[addr])) return;
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][C['מייל']]).trim().toLowerCase() !== addr) continue;
    var cur = String(data[i][C['הסכמה לדיוור']]);
    if (stop) { if (cur !== 'הוסר') unsubscribe_(String(data[i][C['טוקן']])); data[i][C['הסכמה לדיוור']] = 'הוסר'; }
    else if (cur.indexOf('כן') !== 0 && cur !== 'הוסר') {
      sh.getRange(i + 1, C['הסכמה לדיוור'] + 1).setValue('כן');
      data[i][C['הסכמה לדיוור']] = 'כן';
      var c = sh.getRange(i + 1, C['הערות'] + 1);
      c.setValue(addNote_(String(c.getValue() || ''), 'אישר דיוור בתשובה ' + today_()));
    }
  }
}
function warmReplies_(dryRun) {
  var now = new Date();
  if (!(warmOn_() || bridgeOn_()) || typeof Gmail === 'undefined' || (!dryRun && isShabbatOrHoliday(now))) return [];
  var lock = LockService.getUserLock();
  if (!lock.tryLock(1000)) return [];
  try {
    var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS), data = sh.getDataRange().getValues(), blocked = removedEmails_(data), open = {}, done = {}, out = [];
    var since = Utilities.formatDate(addDays(now, -30), CFG.TZ, 'yyyy-MM-dd');
    for (var i = 1; i < data.length; i++) {
      var note = String(data[i][C['הערות']] || ''), m = note.match(/(?:חימום1|גשר) (\d{4}-\d{2}-\d{2})/), em = String(data[i][C['מייל']]).trim().toLowerCase();
      if (/חימום2|תשובה לגילעד/.test(note)) done[em] = 1;
      else if (m && m[1] >= since && !blocked[em]) open[em] = i + 1;
      // גשר בכל מייל (6.12.2026): כל מי שהסכים לדיוור וקיבל מייל ב-30 הימים האחרונים יכול לענות, גם בלי הערה
      else if (bridgeOn_() && !blocked[em] && !open[em] && data[i][C['הסכמה לדיוור']] === 'כן' && data[i][C['נשלח לאחרונה']] instanceof Date && now - data[i][C['נשלח לאחרונה']] < 30 * 864e5) open[em] = i + 1;
      else if (bridgeOn_() && !blocked[em] && !open[em] && askedAtSignup_(data[i], now)) open[em] = i + 1;
      else if (bridgeOn_() && !blocked[em] && !open[em] && note.indexOf(NY27_TAG) > -1) open[em] = i + 1;
    }
    if (!Object.keys(open).some(function (a) { return !done[a]; })) return [];
    var list = Gmail.Users.Messages.list('me', { q: 'to:' + SENDER_FROM + ' -from:' + SENDER_FROM + ' newer_than:30d', maxResults: 200 });
    var msgs = (list && list.messages) || [];
    for (var k = msgs.length - 1; k >= 0; k--) {                // מהישנה לחדשה
      if (SERIES_START && elapsed_() > SEND_STOP_MS) break;
      var msg = Gmail.Users.Messages.get('me', msgs[k].id, { format: 'full' });
      var from = warmHeader_(msg, 'From'), addr = ((from.match(/<([^>]+)>/) || [])[1] || from).trim().toLowerCase();
      if (!dryRun) ny27Reply_(addr, msg, data, sh, blocked);
      if (!open.hasOwnProperty(addr) || done[addr]) continue;
      var auto = warmHeader_(msg, 'Auto-Submitted');
      if ((auto && auto.toLowerCase() !== 'no') || warmHeader_(msg, 'X-Autoreply') || warmHeader_(msg, 'X-Autorespond')) continue;
      var row = open[addr], r = data[row - 1], res = warmParseReply_(from, warmText_(msg.payload));
      var cell = sh.getRange(row, C['הערות'] + 1), old = String(cell.getValue() || '');
      done[addr] = 1;                                           // התשובה הראשונה של כל כתובת קובעת
      if (dryRun) { out.push(row + ':reply:' + (res.name ? 'name' : res.unsub ? 'unsub' : res.short ? 'short' : 'owner')); continue; }
      if (res.unsub) {
        data.forEach(function (x) { if (String(x[C['מייל']]).trim().toLowerCase() === addr) unsubscribe_(String(x[C['טוקן']])); });
        out.push(row + ':reply:unsub');
      } else if ((!res.name && !res.short) || !warmMayReply_(addr, r)) {
        cell.setValue(addNote_(old, 'תשובה לגילעד'));          // ארוך, שאלה או כתובת שלא עונים לה: נשאר בתיבה
        out.push(row + ':reply:owner');
      } else {
        cell.setValue(addNote_(old, res.name ? 'חימום2 · שם מהמייל: ' + res.name : 'חימום2 · תשובה קצרה'));
        try { gmailApiPaced_(warmThread_(warmMail2_(addr, res.name || ''), msg)); }   // תשובה בשרשור מ-Gmail, לא דרך Sender
        catch (e) { cell.setValue(old); done[addr] = 0; log('חימום 2, שורה ' + row + ': ' + e); continue; }
        var was = String(r[C['שם']] || '').trim();
        if (res.name && (!was || was === 'ללא שם')) sh.getRange(row, C['שם'] + 1).setValue(sheetSafe(res.name));
        out.push(row + ':warm2');
      }
    }
    if (out.length) log((dryRun ? 'dry ' : '') + 'warmReplies: ' + out.join(', '));
    return out;
  } finally { lock.releaseLock(); }
}
// בדיקה מהעורך: שני מיילי החימום, לכתובות של גילעד בלבד. לא נוגע בגיליון ועובד גם כשהמתג כבוי
function testWarm() {
  var out = [];
  WARM_TEST_TO.forEach(function (to) {
    out.push(senderSend_(warmMail1_(to, unsubLink('test'))));
    out.push(gmailApiSend_(warmMail2_(to, 'גילעד רחמים')).id);
  });
  Logger.log(out.join('\n'));
  return out.join('\n');
}
// בדיקה מהעורך: האם יש הרשאה לקרוא תשובות (קריאה בלבד, בלי לשלוח ובלי לכתוב)
function testWarmRead() {
  var list = Gmail.Users.Messages.list('me', { q: 'to:' + SENDER_FROM + ' newer_than:30d', maxResults: 5 });
  var lines = ((list && list.messages) || []).map(function (x) {
    var msg = Gmail.Users.Messages.get('me', x.id, { format: 'full' }), res = warmParseReply_(warmHeader_(msg, 'From'), warmText_(msg.payload));
    return res.name ? 'שם' : res.unsub ? 'הסרה' : 'לגילעד רחמים';
  });
  var line = 'testWarmRead: ' + lines.length + ' ' + lines.join(', ');
  Logger.log(line);
  return line;
}
function addNote_(old, note) { return old ? old + ' · ' + note : note; }
function needsMail_(src) { return !/^כלים:/.test(src) || /^כלים: יוטיוב בלי פרסומות/.test(src); }
function sendLeadMail_(name, email, token, consent, src, asked) {
  if (isGift_(src) && !isParasha_(src) && consent !== 'כן') { log('בלי אישור דיוור – לא נשלחה מתנה: ' + src); return; }
  if (isGift_(src)) sendGiftEmail(name, email, token, consent, giftSlug_(src), asked);
  else if (/^כלים: יוטיוב בלי פרסומות/.test(src)) sendYoutubeEmail(name, email);
  else if (src === 'מחולל הודעה לברית') sendHazmanaEmail(name, email);
  else if (src === 'מחולל הודעה לזבד הבת') sendZevedEmail(name, email);
  else if (src === 'מחולל הודעה לפדיון הבן') sendPidyonEmail(name, email);
  else sendGuideEmail(name, email, token, consent);
}
// המייל המיידי לנרשם. מחזיר '' כשיצא, אחרת ההערה לשורה
function sendNow_(name, email, token, consent, src, asked) {
  var api = typeof Gmail !== 'undefined' && PropertiesService.getScriptProperties().getProperty('GMAIL_API_ON') !== '0';
  var err = null;
  var keep = api ? MAIL_RESERVE : 2;
  if (Date.now() < OPEN_RESERVE_UNTIL) keep = Math.max(keep, OPEN_RESERVE);
  if (MailApp.getRemainingDailyQuota() > keep) {
    try { sendLeadMail_(name, email, token, consent, src, asked); return ''; }
    catch (eM) { err = eM; log('מייל לנרשם נכשל: ' + eM + ' | ' + email); }
    if (MailApp.getRemainingDailyQuota() >= 1) return 'מייל נכשל';   // לא עניין של מכסה
  }
  if (!api) return PENDING;
  try { NOW_API = true; sendLeadMail_(name, email, token, consent, src, asked); return ''; }
  catch (eA) {
    log('מייל לנרשם דרך Gmail API נכשל: ' + eA + ' | ' + email);
    return /invalid (to|recipient)/i.test(String(eA)) ? 'מייל נכשל' : PENDING;
  } finally { NOW_API = false; }
}
// חד-פעמי (27.11.2026): מסמן "ממתין למייל" את מי שלפי היומן לא קיבל מייל
function queueMissed_() {
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty('backfill-2711')) return 0;
  var ss = SpreadsheetApp.getActive(), missed = {}, n = 0;
  sheet(ss, CFG.SHEET_LOG, ['תאריך', 'הודעה']).getDataRange().getValues().forEach(function (l) {
    var msg = String(l[1] || ''), m = msg.match(/לא נשלח מייל להורה: (\S+)/) || msg.match(/^מייל (?:מתנה|יוטיוב) נכשל: .*email\. \| (\S+)/);
    if (m) missed[m[1].toLowerCase()] = 1;                // שגיאת doPost לבדה = ההתראה נכשלה, המייל לנרשם יצא (נבדק בדואר היוצא)
  });
  var sh = sheet(ss, CFG.SHEET_LEADS, COLS), data = sh.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    var r = data[i], em = String(r[C['מייל']] || '').toLowerCase();
    if (!missed[em] || r[C['הסכמה לדיוור']] === 'הוסר' || !needsMail_(String(r[C['מקור']]))) continue;
    delete missed[em];                                     // שורה אחת לכל כתובת
    sh.getRange(i + 1, C['הערות'] + 1).setValue(addNote_(r[C['הערות']], PENDING));
    n++;
  }
  props.setProperty('backfill-2711', String(n));
  log('queueMissed: ' + n + ' ממתינים למייל');
  return n;
}
function catchUp_() {
  var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS), data = sh.getDataRange().getValues(), today = new Date(), sent = [], blocked = removedEmails_(data), got = {};
  data.forEach(function (x) {                              // מי שכבר קיבל באיחור בריצה קודמת
    var t = x[C['נשלח לאחרונה']];
    if (String(x[C['הערות']] || '').indexOf('מייל נשלח באיחור') > -1 && t instanceof Date && today - t < RESEND_DAYS * 864e5)
      got[String(x[C['מייל']] || '').toLowerCase() + '|' + x[C['מקור']]] = 1;
  });
  for (var i = data.length - 1; i >= 1; i--) {             // הלידים החדשים ראשונים
    var r = data[i], note = String(r[C['הערות']] || ''), em = String(r[C['מייל']] || '').toLowerCase();
    if (note.indexOf(PENDING) < 0 || !em || blocked[em]) continue;
    var key = em + '|' + r[C['מקור']];
    if (got[key]) {                                        // אותו אדם ואותו דף כבר קיבל
      sh.getRange(i + 1, C['הערות'] + 1).setValue(note.replace(PENDING, DUP_MAIL));
      continue;
    }
    if (!takeSeries_()) break;
    var done = 'מייל נשלח באיחור ' + Utilities.formatDate(today, CFG.TZ, 'd.M');
    try {
      var asked = parashaAsked_(note);
      sendLeadMail_(r[C['שם']], r[C['מייל']], r[C['טוקן']], r[C['הסכמה לדיוור']], String(r[C['מקור']]), asked);
      sh.getRange(i + 1, C['נשלח לאחרונה'] + 1).setValue(today);
      if (isParasha_(r[C['מקור']])) parashaMark_(sh, i + 1, asked);
      sent.push((i + 1) + ':late');
      got[key] = 1;
    } catch (err) {
      log('השלמה, שורה ' + (i + 1) + ': ' + err);
      if (!useGmailApi_() && !useSender_() && MailApp.getRemainingDailyQuota() < 1) break;
      done = 'מייל נכשל';
    }
    sh.getRange(i + 1, C['הערות'] + 1).setValue(note.replace(PENDING, done));
  }
  if (sent.length) log('catchUp: ' + sent.join(', '));
  return sent;
}
// ---------- שומר חזרות (19.12.2026): כל 15 דקות קורא את החזרות ב-Gmail ומטפל מיד ----------
// טעות דומיין ברורה -> תיקון בגיליון ושליחה מחדש · כתובת לא קיימת (או מתוקנת שחזרה שוב) -> 'חסומים' והוסר
// תיבה מלאה / סירוב אחר -> לא חוסמים, רק מדווחים. בשבת ובחג לא רץ (החיפוש מכסה 4 ימים אחורה). כיבוי: BOUNCE_ON = 0
var TYPO_DOMAINS = {};
'ail.com gmial.com gmal.com gmai.com gamil.com gmaill.com gnail.com gimal.com jmail.com gmail.co gmail.con gmail.cm gmail.om gmail.comm gmail.co.il'.split(' ').forEach(function (d) { TYPO_DOMAINS[d] = 'gmail.com'; });
'walla.vo.il walla.co.ill walla.co.li walla.cil walla.col wala.co.il walla.co.i'.split(' ').forEach(function (d) { TYPO_DOMAINS[d] = 'walla.co.il'; });
TYPO_DOMAINS['walla.con'] = 'walla.com';
function typoFix_(email) { var p = String(email).split('@'); return p.length === 2 && TYPO_DOMAINS.hasOwnProperty(p[1]) ? p[0] + '@' + TYPO_DOMAINS[p[1]] : ''; }
function bounceKind_(text) {
  var t = String(text || '');
  if (/(mailbox|inbox)( is)? full|over ?quota|out of storage|[45]\.2\.2|התיבה מלאה|תיבת הדואר מלאה/i.test(t)) return 'full';
  if (/\b5\.7\.\d/.test(t)) return 'other';                 // סירוב מדיניות/ספאם: הכתובת חיה
  if (/domain name not found|domain .{0,80}(couldn['’]t be|not) found|NXDOMAIN|Host or domain name|5\.4\.4|DNS Error|הדומיין (\S+ )?לא נמצא/i.test(t)) return 'domain';
  if (/5\.1\.[123]\b|NoSuchUser|user unknown|address not found|does not exist|couldn['’]t be found|הכתובת לא נמצאה/i.test(t)) return 'dead';
  return 'other';
}
function bounceWatch(dryRun) {
  dryRun = dryRun === true;                                 // מטריגר מגיע אובייקט אירוע
  var p = PropertiesService.getScriptProperties(), now = new Date();
  if (typeof Gmail === 'undefined' || p.getProperty('BOUNCE_ON') === '0' || (!dryRun && isShabbatOrHoliday(now))) return [];
  try { unsubReplies_(dryRun); } catch (eU) { log('unsubReplies: ' + eU); }
  var lock = LockService.getDocumentLock();
  if (!lock.tryLock(1000)) return [];
  try {
    var done = JSON.parse(p.getProperty('bounce-done') || '[]'), seen = {}, out = [];
    done.forEach(function (id) { seen[id] = 1; });
    var list = Gmail.Users.Messages.list('me', { q: 'from:mailer-daemon newer_than:4d', maxResults: 200 });
    var msgs = ((list && list.messages) || []).filter(function (m) { return !seen[m.id]; });
    if (!msgs.length) return [];
    var ss = SpreadsheetApp.getActive(), sh = sheet(ss, CFG.SHEET_LEADS, COLS), bl = sheet(ss, 'חסומים', ['כתובת או טלפון', 'סיבה', 'תאריך']);
    var blocked = {}, started = Date.now(), day = Utilities.formatDate(now, CFG.TZ, 'd.M');
    bl.getDataRange().getValues().forEach(function (r) { blocked[String(r[0]).trim().toLowerCase()] = 1; });
    for (var k = msgs.length - 1; k >= 0; k--) {            // מהישנה לחדשה
      if (Date.now() - started > 240000) break;             // השאר בריצה הבאה
      try {
        var msg = Gmail.Users.Messages.get('me', msgs[k].id, { format: 'full' });
        var text = String(msg.snippet || '') + '\n' + warmText_(msg.payload), subject = warmHeader_(msg, 'Subject');
        if (!/delay|עיכוב/i.test(subject)) {
          String(warmHeader_(msg, 'X-Failed-Recipients')).toLowerCase().split(',').forEach(function (a) {
            var line = bounceOne_(a.trim(), bounceKind_(text), sh, bl, blocked, day, dryRun);
            if (line) out.push(line);
          });
        }
        if (!dryRun) { done.push(msgs[k].id); p.setProperty('bounce-done', JSON.stringify(done.slice(-300))); }   // מגבלת 9KB לערך
      } catch (e) { log('bounceWatch: ' + e); }
    }
    if (dryRun) return out;
    if (out.length) {
      try { CacheService.getScriptCache().remove('blocked'); } catch (e) {}
      log('bounceWatch: ' + out.join(' | '));
      ownerMail_({ subject: 'מיילים שחזרו: ' + out.length + ' טופלו', body: out.join('\n') });
    }
    return out;
  } finally { lock.releaseLock(); }
}
// מי שהשיב "הסר" למייל (21.12.2026): אצל חלק מהנמענים קישור ההסרה חסום בסינון. נבדקת רק השורה הראשונה של התשובה, ורק כתובת שבגיליון
function unsubReplies_(dryRun) {
  var p = PropertiesService.getScriptProperties(), done = JSON.parse(p.getProperty('unsub-reply-done') || '[]'), out = [];
  var list = Gmail.Users.Messages.list('me', { q: '{הסר הסרה הסירו להסיר תסיר תסירו הסירי unsubscribe} newer_than:4d -from:me', maxResults: 100 });
  var msgs = ((list && list.messages) || []).filter(function (m) { return done.indexOf(m.id) < 0; });
  if (!msgs.length) return out;
  var data = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS).getDataRange().getValues();
  msgs.forEach(function (m) {
    var msg = Gmail.Users.Messages.get('me', m.id, { format: 'full' });
    var from = warmHeader_(msg, 'From'), addr = ((from.match(/<([^>]+)>/) || [])[1] || from).trim().toLowerCase();
    var first = String(warmText_(msg.payload) || '').trim().split(/\n/)[0];
    if (first.indexOf('?') < 0 && warmParseReply_(from, first).unsub) {
      var rows = data.filter(function (x) { return String(x[C['מייל']]).trim().toLowerCase() === addr && x[C['הסכמה לדיוור']] !== 'הוסר'; });
      if (rows.length) {
        if (!dryRun) rows.forEach(function (x) { unsubscribe_(String(x[C['טוקן']])); });
        out.push(addr);
      }
    }
    done.push(m.id);
  });
  if (dryRun) return out;
  p.setProperty('unsub-reply-done', JSON.stringify(done.slice(-300)));
  if (out.length) {
    try { CacheService.getScriptCache().remove('blocked'); } catch (e) {}
    log('unsubReplies: הוסרו ' + out.length);
    ownerMail_({ subject: 'הוסרו לפי תשובה "הסר": ' + out.length, body: out.join('\n') });
  }
  return out;
}
// כתובת אחת שחזרה. מחזיר שורה לדוח, או '' כשאין מה לעשות
function bounceOne_(addr, kind, sh, bl, blocked, day, dryRun) {
  if (!addr || addr.indexOf('@') < 0) return '';
  var data = sh.getDataRange().getValues(), rows = [], again = false, fix = typoFix_(addr), fixedThere = false;
  for (var i = 1; i < data.length; i++) {
    var em = String(data[i][C['מייל']]).trim().toLowerCase();
    if (fix && em === fix) fixedThere = true;
    if (em !== addr) continue;
    rows.push(i);
    if (String(data[i][C['הערות']] || '').indexOf('תוקן מייל') > -1) again = true;
  }
  if (!rows.length) return blocked[addr] || fixedThere ? '' : addr + ' – לא בגיליון הלידים, לבדוק ידנית';
  if (kind === 'full') return addr + ' – תיבה מלאה, לא נחסם' + bounceWa_(data[rows[0]], addr);
  if (fix && !again) {
    var sentSrc = {}, result = [];
    rows.forEach(function (i) {
      var r = data[i], src = String(r[C['מקור']]), note = addNote_(r[C['הערות']], 'תוקן מייל ' + day);
      if (dryRun) return;
      sh.getRange(i + 1, C['מייל'] + 1).setValue(fix);
      sh.getRange(i + 1, C['הערות'] + 1).setValue(note);
      SpreadsheetApp.flush();                              // הכתובת מתוקנת לפני השליחה: ריצה חוזרת לא תשלח פעמיים
      if (blocked[addr] || blocked[fix] || r[C['הסכמה לדיוור']] === 'הוסר' || !needsMail_(src) || sentSrc[src]) return;
      sentSrc[src] = 1;
      var res = sendNow_(r[C['שם']], fix, r[C['טוקן']], r[C['הסכמה לדיוור']], src, parashaAsked_(r[C['הערות']]));
      if (res) sh.getRange(i + 1, C['הערות'] + 1).setValue(addNote_(note, res));
      else sh.getRange(i + 1, C['נשלח לאחרונה'] + 1).setValue(new Date());
      result.push(res || 'נשלח שוב');
    });
    return addr + ' -> ' + fix + ' – תוקן' + (result.length ? ' (' + result.join(', ') + ')' : '');
  }
  if (kind === 'other' && !again) return addr + ' – חזר מסיבה אחרת, לא נחסם' + bounceWa_(data[rows[0]], addr);
  if (!dryRun) {
    if (!blocked[addr]) { bl.appendRow([addr, 'כתובת שחזרה (לא קיימת)', new Date()]); blocked[addr] = 1; }
    rows.forEach(function (i) {
      if (data[i][C['הסכמה לדיוור']] === 'הוסר') return;
      sh.getRange(i + 1, C['הסכמה לדיוור'] + 1).setValue('הוסר');
      sh.getRange(i + 1, C['מייל הבא'] + 1).setValue('');
      sh.getRange(i + 1, C['הערות'] + 1).setValue(addNote_(data[i][C['הערות']], 'כתובת לא קיימת ' + day));
    });
  }
  return addr + ' – כתובת לא קיימת, נחסמה' + bounceWa_(data[rows[0]], addr);
}
// המייל לא הגיע לליד: שורה לדוח עם ווטסאפ מוכן אליו (נשלח רק כשגילעד לוחץ)
function bounceWa_(r, addr) {
  var d = String(r[C['טלפון']] || '').replace(/\D/g, '').replace(/^972/, '').replace(/^0/, '');
  if (d.length < 8 || d.length > 9) return '\n   אין טלפון בגיליון';
  var name = firstPlain_(r[C['שם']]);
  var text = 'שלום' + (name ? ' ' + name : '') + ', זה גילעד רחמים. שלחתי לכם מייל לכתובת ' + addr + ' והוא חזר. מה הכתובת הנכונה? אשלח שוב.';
  return '\n   לשלוח לו ווטסאפ: https://wa.me/972' + d + '?text=' + encodeURIComponent(text);
}
function bounceDry() { var r = bounceWatch(true); log('bounceDry: ' + (r.join(' | ') || 'אין')); return r; }
function ensureBounceTrigger_() {
  if (ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'bounceWatch'; })) return;
  ScriptApp.newTrigger('bounceWatch').timeBased().everyMinutes(15).create();
}
// סיכום יומי לגילעד: כל הלידים לפי מקור (כולל אלה בלי טלפון, שאין עליהם מייל מיידי)
function ownerDigest_() {
  var props = PropertiesService.getScriptProperties(), now = new Date();
  if (props.getProperty('digest-day') === today_()) return;   // פעם אחת ביום, גם כשיש שתי ריצות
  var since = Number(props.getProperty('digest-last')) || now.getTime() - 3 * 864e5;   // ריצה ראשונה: כולל שבת
  var data = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS).getDataRange().getValues(), by = {}, total = 0, wait = 0;
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][C['הערות']] || '').indexOf(PENDING) > -1) wait++;
    var d = data[i][C['תאריך']];
    if (!(d instanceof Date) || d.getTime() <= since) continue;
    var k = String(data[i][C['מקור']]).slice(0, 40); by[k] = (by[k] || 0) + 1; total++;
  }
  var tracks = '';
  try { tracks = trackDigest_(data); } catch (eT) { log('trackDigest: ' + eT); }
  if (!total && !wait && !tracks) return;
  var body = 'לידים חדשים מאז הסיכום הקודם: ' + total + '\n' + Object.keys(by).map(function (k) { return '• ' + k + ': ' + by[k]; }).join('\n') +
    '\n\nעדיין ממתינים למייל: ' + wait + dailyDigestLine_() + tracks + '\n\nהגיליון: ' + SpreadsheetApp.getActive().getUrl();
  ownerMail_({ subject: 'סיכום לידים: ' + total + ' חדשים, ' + wait + ' ממתינים', body: body });
  props.setProperty('digest-last', String(now.getTime()));
  props.setProperty('digest-day', today_());
}
function underDailyCap() {
  var lock = LockService.getScriptLock(), props = PropertiesService.getScriptProperties();
  try { lock.waitLock(5000); } catch (e) { return true; }
  try {
    var key = 'day:' + Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd'), n = parseInt(props.getProperty(key) || '0', 10);
    props.setProperty(key, String(n + 1));
    return n < DAILY_CAP;
  } finally { lock.releaseLock(); }
}
function normPhone(v) {
  var p = clean(v).replace(/[^\d+]/g, '');
  if (p.indexOf('+972') === 0) p = '0' + p.slice(4);
  if (p.indexOf('972') === 0 && p.length === 12) p = '0' + p.slice(3);
  return p;
}
function waLink(phone, text) {
  var intl = phone.indexOf('0') === 0 ? '972' + phone.slice(1) : phone;
  return 'https://wa.me/' + intl + '?text=' + encodeURIComponent(text);
}
function push(title, message) {
  if (!CFG.NTFY_TOPIC || isShabbatOrHoliday(new Date())) return;
  try {
    UrlFetchApp.fetch('https://ntfy.sh/' + CFG.NTFY_TOPIC, {
      method: 'post', payload: message, contentType: 'text/plain; charset=utf-8',
      headers: { 'Title': encodeRfc2047(title), 'Tags': 'baby', 'Click': SpreadsheetApp.getActive().getUrl() }, muteHttpExceptions: true
    });
  } catch (e) { log('push: ' + e); }
}
function encodeRfc2047(s) { return '=?UTF-8?B?' + Utilities.base64Encode(s, Utilities.Charset.UTF_8) + '?='; }
function log(msg) {
  try { sheet(SpreadsheetApp.getActive(), CFG.SHEET_LOG, ['תאריך', 'הודעה']).appendRow([new Date(), msg]); } catch (e) {}
}
// חסימה מהרשמה (13.12.2026): לשונית "חסומים" בגיליון, עמודה A – מייל או טלפון בשורה. שום פרט אישי לא בקוד
function blockKey_(v) {
  var s = String(v || '').replace(/[‎‏‪-‮⁦-⁩]/g, '').trim().toLowerCase();
  if (/^[^\s@]+@[^\s@]+$/.test(s)) {
    var at = s.lastIndexOf('@'), user = s.slice(0, at).split('+')[0], host = s.slice(at + 1);
    if (host === 'gmail.com' || host === 'googlemail.com') { user = user.replace(/\./g, ''); host = 'gmail.com'; }
    return user + '@' + host;
  }
  var digits = s.replace(/\D/g, '');
  return /^[\d\s+().-]+$/.test(s) && digits.length >= 9 ? digits.slice(-9) : '';
}
function isBlocked_(p) {
  try {
    var cache = CacheService.getScriptCache(), raw = cache.get('blocked');
    if (raw === null) {
      var sh = SpreadsheetApp.getActive().getSheetByName('חסומים');
      raw = JSON.stringify(sh ? sh.getDataRange().getValues().map(function (r) { return blockKey_(r[0]); }).filter(String) : []);
      cache.put('blocked', raw, 300);
    }
    var list = JSON.parse(raw);
    return list.length > 0 && Object.keys(p).some(function (k) { var key = blockKey_(p[k]); return key !== '' && list.indexOf(key) > -1; });
  } catch (e) { return false; }   // תקלה ברשימה לא מפילה הרשמות
}

function txt(s) { return ContentService.createTextOutput(s); }
function page(h, p) {
  return HtmlService.createHtmlOutput('<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:Arial,sans-serif;background:#16130f;color:#f5ecda;padding:3rem 1.5rem;text-align:center"><h1 style="color:#c9a55c">' + h + '</h1><p style="font-size:1.1rem">' + p + '</p></body></html>');
}

// בדיקה ידנית מהעורך: מדמה שליחת טופס
function testPost() {
  return doPost({ parameter: { 'שם': 'בדיקה – Claude', 'טלפון': '058-4049049', 'email': CFG.OWNER_EMAIL, 'מועד הלידה': 'בעוד חודש-חודשיים', 'עיר': 'ירושלים', 'מקור': 'בדיקה', 'מאשר/ת קבלת עדכונים': 'כן' } }).getContent();
}

// ---------- שורת תצוגה מקדימה ומדידת פתיחות (12.12.2026) ----------
// לכל נושא: [קוד, שורת תצוגה]. נושא חדש בלי שורה כאן יוצא בלי תצוגה ובלי מדידה.
// הפתיחות נספרות ב-Worker (tools/open-worker), והשליחות כאן (?mailstats=1). ספירת הפתיחות מנופחת: Gmail ו-Apple טוענים תמונות לבד.
var OPEN_BASE = 'https://o.hakelim.com';
var MAILS = {
  "30% הנחה על קורס Claude, עד מחר (שישי 1.1)": ["kurs-newyear", "102.90 ₪ במקום 147 ₪ עם הקוד BONIM30, עד שישי 1.1"],
  "30% הנחה על קורס Claude, עד היום (שישי 1.1)": ["kurs-newyear", "102.90 ₪ במקום 147 ₪ עם הקוד BONIM30, עד שישי 1.1"],
  "המאגר של \"קשר לחיים\" נפתח 💍": ["kesher-open", "מאגר שידוכים חינמי נפתח הערב: כל כרטיס נבדק אישית, וקפה עלינו לזוג שנפגש."],
  "הצלחתם לפתוח את המדריך?": ["mohel-e1", "בדיקה קצרה שנפתח, וטיפ על שעת הלידה שקובעת את יום הברית"],
  "מה לקנות עכשיו, ומה יכול לחכות": ["mohel-e-6w", "רשימה קצרה לשבועות שלפני הלידה, כדי לא לקנות פעמיים"],
  "ארבע שאלות ששווה לשאול כל מוהל": ["mohel-e-3w", "לפני שסוגרים: בריאות, זמינות, אווירה ומה קורה אם יש צהבת"],
  "מהלידה ועד הברית: מה עושים בכל יום": ["mohel-e-1w", "שמונה ימים בסדר אחד, כדי שלא תצטרכו לזכור הכול בראש"],
  "מזל טוב? (ואם עוד לא – הכול בסדר)": ["mohel-e-birth", "אם כבר נולד, יש כמה דברים לימים הקרובים. ואם לא, המייל יחכה"],
  "ימי ההחלמה שאחרי הברית, ותודה": ["mohel-e-post", "מה כדאי לדעת על הימים הראשונים, וכמה מילים מהלב"],
  "המדריך להולדת הבן מחכה לכם כאן": ["now-madrich", "קישור אחד לפתיחה ולשמירה בטלפון. בשעה טובה 🙂"],
  "מזל טוב! ההזמנה לברית מוכנה": ["now-hazmana", "הקישור להזמנה בפנים, ועוד כמה דברים לימים הקרובים"],
  "מזל טוב על הבת! ההודעה לזבד הבת מוכנה": ["now-zeved", "ההודעה מחכה בקישור, מוכנה לשליחה למשפחה ולחברים"],
  "מזל טוב! ההודעה לפדיון הבן מוכנה": ["now-pidyon", "נשאר רק לפתוח את הקישור ולשלוח למשפחה ולחברים"],
  "יוטיוב בלי פרסומות: ההוראות בפנים": ["now-youtube", "עובד גם ברקע ועם מסך כבוי. צעדים קצרים, לפי הסדר"],
  "30 השאלות שלך לפגישה ראשונה 🎁": ["now-sheelot", "לפתוח, לבחור כמה שמתאימות, ולהגיע עם על מה לדבר"],
  "מה כותבים אחרי הפגישה? המתנה השנייה": ["now-kesher", "כדי שההודעה שאחרי הפגישה לא תישאר תקועה בטיוטות"],
  "מייל אחרון בסדרה: קבוצת Claude": ["claude-g5", "למי שרוצה מקום לשאול ולהמשיך לבנות. כל הפרטים בפנים"],
  "הנה ההנחיה שחוסכת שעה של תיקונים": ["claude-g1", "להעתיק ולהדביק: שלושה צעדים, חמש דקות, ותוצאה מדויקת יותר"],
  "נתקעתם עם Claude? יש את מי לשאול": ["claude-g2", "קבוצת Claude עם מנטור: שואלים, ומקבלים תשובה עניינית"],
  "מה קורה בקבוצת Claude, בפועל": ["claude-g3", "טיפ קצר וכלי אחד בכל יום, ושואלים אותי ישירות כשנתקעים"],
  "תבקשו ממנו לבדוק את עצמו": ["claude-g4", "משפט אחד בסוף הבקשה, ו-Claude עובר שוב על מה שכתב"],
  "משהו נשבר? ככה מתקנים עם Claude": ["claude-d2", "להדביק את השגיאה כמו שהיא, ולקבל הסבר בשפה פשוטה"],
  "שני הרגלים שחוסכים סבבי תיקונים": ["claude-d3", "לבקש הסבר לפני שינוי, וסיכום בסוף כל יום"],
  "תנו לו דוגמה, לא הסבר": ["claude-d6", "דוגמה אחת שווה עשר שורות הסבר"],
  "למה אני שולח לכם את כל זה בחינם": ["claude-d7", "כמה מילים אישיות, ובקשה קטנה בסוף"],
  "לכתוב פעם אחת מי אתם, ולא לחזור על זה": ["claude-d9", "הוראות קבועות: Claude זוכר איך לענות לכם"],
  "מה אתם רוצים לבנות?": ["claude-d10", "שורה אחת, ואני קורא כל תשובה בעצמי"],
  "הכלי הראשון שלכם, בחצי שעה": ["claude-d11", "הנחיה (פרומפט) מלאה להעתקה: רשימת קניות לכל הבית"],
  "בניתם משהו? ככה משתפים אותו": ["claude-d12", "מקישור אחד בווטסאפ ועד משוב אמיתי"],
  "חמש טעויות שעולות שעות": ["claude-d13", "ואיך לעקוף כל אחת מהן במשפט אחד"],
  "תודה על הרכישה, וככה מתחילים": ["buy-claude-b1", "איפה נמצא מה שקניתם, ומה הצעד הראשון שכדאי לעשות"],
  "דקה אחת וזה נראה כמו שלכם": ["buy-claude-b2", "שינוי קטן אחד, והתוצאה מרגישה אישית ולא תבנית"],
  "כלי חינמי אחד שמשלים את מה שקניתם": ["buy-claude-b3", "בלי הרשמה ובלי תשלום. נפתח בקישור ועובד מיד"],
  "השלב הבא, אם זה מתאים לכם": ["buy-claude-b4", "למי שרוצה להמשיך מכאן. ומי שלא, הכול טוב"],
  "שאלה קטנה אחרונה": ["buy-claude-b5", "תשובה של שורה אחת תעזור לי מאוד. אני קורא כל אחת בעצמי"],
  "מייל אחרון: חבילות מוכנות לעסק": ["kelim-g5", "למי שיש עסק ורוצה את הכלים בצורה מסודרת. הפרטים בפנים"],
  "הנה הכלי: הקלטה שהופכת לטקסט": ["kelim-g1", "מעלים או מקליטים מהטלפון, ומקבלים טקסט לשמירה ולשליחה"],
  "ערכת השקה לעסק – 39 ₪": ["kelim-g2", "30 פוסטים מוכנים לעריכה ולהדפסה, 39 ₪ במחיר השקה"],
  "הכלי שלכם, בלוגו ובצבעים של העסק": ["kelim-g3", "אותו כלי שאתם מכירים, רק שנראה כמו חלק מהעסק שלכם"],
  "אוהבים לעשות לבד? יש מסלול כזה": ["kelim-g4", "קבוצת ליווי קטנה, 18 ₪ במחיר השקה, 14 יום להחזר"],
  "מתרגם עם קול, גם מתמונה וממסמך": ["kelim-d2", "לכתוב, לדבר, לצלם או להעלות מסמך, ולשמוע את התרגום"],
  "מסמך שמקריאים לכם בקול אנושי": ["kelim-d3", "מעלים PDF או Word, ומקבלים הקראה וקובץ MP3"],
  "מייל שנשמע כמו שרציתם לכתוב": ["kelim-d5", "כותבים בכמה מילים מה רוצים להגיד, ומקבלים נוסח מסודר"],
  "תמונה ישנה שמתחילה לזוז": ["kelim-d6", "מתנה מרגשת לסבא ולסבתא, בדקה אחת"],
  "לחתום על טופס, ישר מהטלפון": ["kelim-d9", "בלי להדפיס, בלי לסרוק, בלי לחפש מדפסת"],
  "איזה כלי חסר לכם?": ["kelim-d10", "שורה אחת, ואני קורא כל תשובה בעצמי"],
  "שלוש שורות בתלוש שכדאי לבדוק כל חודש": ["kelim-d11", "ברוטו, נטו ופנסיה: האם הכול מסתדר"],
  "ביקשו מכם \"לשלוח בפקס\"?": ["kelim-d12", "בלי מכשיר פקס: מוצאים לאן לשלוח, ומכינים קובץ"],
  "תזכורת לתרופות, בלי להוריד אפליקציה": ["kelim-d13", "גם להורים, גם עם כתב גדול והקראה בקול"],
  "תפריט דיגיטלי עם QR, בעשר דקות": ["esek-g1", "מקלידים מנות ומחירים, ומקבלים קישור וקוד להדפסה"],
  "קוד QR מעוצב, עם הלוגו של העסק": ["esek-d2", "בוחרים סוג, מוסיפים לוגו וכותרת, ומדפיסים"],
  "כמה באמת עולה לכם כל מנה?": ["esek-d3", "רכיבים, אריזה ופחת, והמחיר הנכון למכירה"],
  "שלט QR על הדלפק, והלקוח בווטסאפ": ["esek-d5", "הלקוח סורק, ונפתח צ׳אט ישר אליכם. שלט אחד מספיק"],
  "קישור שפותח צ׳אט ווטסאפ אליכם": ["esek-d6", "עם הודעה מוכנה מראש, כך שללקוח נשאר רק ללחוץ שלח"],
  "מבצע בדף אחד שמשתפים בווטסאפ": ["esek-d9", "כותבים את פרטי המבצע, ומקבלים דף עם קישור לשיתוף"],
  "איזה כלי חסר לעסק?": ["esek-d10", "שורה אחת, ואני קורא כל תשובה בעצמי"],
  "איך גוגל רואה את האתר שלכם?": ["esek-d11", "בדיקת SEO בעברית, עם מה לתקן קודם"],
  "הודעה אישית לכל לקוח, מרשימה אחת": ["esek-d13", "מאקסל לווטסאפ, עם השם של כל לקוח"],
  "רשימת המסמכים שחוסכת לכם טלפונים": ["roe-g1", "מדריך מוכן לשליחה ללקוחות, עם רשימת בדיקה להדפסה"],
  "ערכת דפי לקוח לרואה חשבון – 39 ₪": ["roe-g2", "דפים מוכנים לשליחה ללקוחות. מה יש בערכה, בקצרה"],
  "הכלי שלכם, בלוגו ובצבעים של המשרד": ["roe-g3", "אותו כלי, רק שהלקוח רואה עליו את המשרד שלכם"],
  "בדיקת החזר מס, בשתי דקות": ["roe-d2", "12 שאלות קצרות, והלקוח יודע אם שווה לבדוק"],
  "מקדמות ומע\"מ, בסיכום אחד ללקוח": ["roe-d3", "כמה לשלם, עד מתי, וסיכום מוכן לשליחה"],
  "סוף חודש: רשימת מסמכים אחת ללקוחות": ["roe-d5", "שולחים פעם אחת, ופחות רודפים אחרי ניירת חסרה"],
  "\"כמה אקבל ביד?\" – התשובה בקישור אחד": ["roe-d6", "מחשבון ברוטו-נטו לשלוח ללקוח שכיר"],
  "דוח מע\"מ מהחשבוניות, בלי טבלה ידנית": ["roe-d9", "מצלמים חשבונית, והסיכום מוכן לאקסל"],
  "איזה כלי חסר למשרד?": ["roe-d10", "שורה אחת, ואני קורא כל תשובה בעצמי"],
  "לעצמאי החדש: כמה מהכסף באמת שלו": ["roe-d11", "מס הכנסה, ביטוח לאומי ונטו, לפי 2026"],
  "נקודות זיכוי שלקוחות שוכחים לבקש": ["roe-d13", "ילדים, שחרור, תואר ומילואים, בבדיקה אחת"],
  "מדריך ללקוח שפוטר, לפני הפגישה": ["orchei-din-g1", "מדריך זכויות ורשימת מסמכים, מוכן לשליחה"],
  "ערכת דפי לקוח לדיני עבודה – 39 ₪": ["orchei-din-g2", "דפים מוכנים לשליחה ללקוחות. מה יש בערכה, בקצרה"],
  "מחשבון זכויות בפיטורין, בעמוד אחד": ["orchei-din-d2", "תאריכים ושכר, והתוצאה מתעדכנת תוך כדי מילוי"],
  "פיצויי פיטורין, גם לשכר שעתי ומשתנה": ["orchei-din-d3", "לעובד חודשי, שעתי או בשכר משתנה, עם הסבר לכל שלב"],
  "מה כדאי לעובד לדעת לפני שהוא שואל": ["orchei-din-d5", "מידע כללי בלבד, בשפה פשוטה, שעושה סדר לפני הפגישה"],
  "שני חישובים שלקוחות שואלים כל הזמן": ["orchei-din-d6", "הודעה מוקדמת ושעות נוספות: הלקוח מחשב בעצמו לפני הפגישה"],
  "כמה שווים ימי החופשה שנשארו": ["orchei-din-d9", "פדיון חופשה בסיום עבודה, בחישוב אחד"],
  "דמי הבראה: השורה שנשכחת בגמר חשבון": ["orchei-din-d11", "הסכום לפי ותק והיקף משרה"],
  "השאלה הבאה של לקוח שפוטר: אבטלה": ["orchei-din-d13", "הערכה של הסכום ומספר הימים, עוד לפני הפגישה"],
  "מייל אחרון בסדרה, ומה הלאה": ["mohel-kurs-g5", "למי ששוקל ללמוד להיות מוהל: איך ממשיכים מכאן"],
  "איך קוראים את מפת הדרך": ["mohel-kurs-g1", "לשמור את הקובץ, לקרוא את שלב 1, ולסמן איפה אתם"],
  "תיק המוהל – 97 ₪": ["mohel-kurs-g2", "ערכה מסודרת למי שבתחילת הדרך, בתשלום חד-פעמי"],
  "הקורס המלא למוהלים, עם ליווי מעשי": ["mohel-kurs-g3", "למי שרוצה ללמוד בצורה מסודרת ולא לבד. הפרטים בפנים"],
  "הצעד הראשון: לשוחח עם מוהל ותיק": ["mohel-kurs-g4", "לפני שמחליטים משהו, כדאי לדעת איך זה נראה מבפנים"],
  "כלי העבודה שמחכים לכם כבר עכשיו": ["mohel-kurs-d2", "כל הכלים למוהלים בדף אחד, בלי הרשמה"],
  "כרטיס ביקור דיגיטלי, בשלוש דקות": ["mohel-kurs-d3", "ממלאים פעם אחת ומקבלים קישור ותמונה עם QR"],
  "הורים בוחרים מוהל שהם סומכים עליו": ["mohel-kurs-d6", "מה בונה את האמון הזה, עוד לפני הטלפון הראשון"],
  "למה אני שולח לכם את כל זה": ["mohel-kurs-d7", "כמה מילים אישיות עליי, ובקשה קטנה בסוף"],
  "ההורים ממלאים, הכול מגיע אליכם בווטסאפ": ["mohel-kurs-d8", "טופס פרטי הברית, בלי לרדוף אחרי פרטים"],
  "מה הכי מעכב אתכם בדרך?": ["mohel-kurs-d10", "שורה אחת, ואני קורא כל תשובה בעצמי"],
  "כרטיס כיבודים מוכן, להורים": ["mohel-kurs-d11", "כל הכיבודים והסדר, בדף אחד"],
  "מה הורים זוכרים מהברית": ["mohel-kurs-d12", "שלושה דברים קטנים שבונים חום ואמון"],
  "הביקור שאחרי הברית": ["mohel-kurs-d13", "למה הוא חשוב, ומה עושים בו"],
  "מתנה נוספת: כרטיס שידוכים מעוצב": ["sheelot-d1", "ממלאים את הפרטים, ומקבלים כרטיס מוכן לשליחה"],
  "מה כותבים בהודעה הראשונה? 3 נוסחים": ["sheelot-d2", "כותבים מה ראיתם בכרטיס, ומקבלים שלושה נוסחים לבחירה"],
  "תמונה טובה לכרטיס, ישר מהטלפון": ["sheelot-d3", "בלי צלם: הכלי חותך, מבהיר ומנקה את הרקע"],
  "מהפגישה הראשונה ועד החופה: ליווי בחינם": ["sheelot-d4", "שאלות לכל שלב, יומן פגישות פרטי ונוסחים מוכנים"],
  "לבנות כלי משלכם עם Claude, בלי קוד": ["kurs-once", "קורס מעשי במחיר מייסדים: 147 ₪ ל-30 הראשונים, 14 יום להחזר"],
  "קורס Claude: מחיר מייסדים, 147 ₪": ["kurs-last", "ל-30 הראשונים. בונים כלי אמיתי בלי לכתוב קוד, ו-14 יום להחזר"],
  "המתנות לרואי חשבון, כמו שביקשתם": ["roe-g0", "ארבעה כלים בחינם, שאפשר להעביר ללקוחות כמו שהם"],
  "המתנות לעורכי דין, כמו שביקשתם": ["orchei-din-g0", "מדריך ומחשבוני זכויות בחינם. מידע כללי, לא ייעוץ משפטי"],
  "המתנות לבעלי עסקים, כמו שביקשתם": ["esek-g0", "תפריט עם QR, תמחור מנה ומודעות מבצע, בלי הרשמה"],
  "מפת הדרך למוהל, כמו שביקשתם": ["mohel-kurs-g0", "ששת השלבים בקובץ אחד, להורדה ולשמירה"],
  "12 ההנחיות (פרומפטים) ל-Claude, כמו שביקשתם": ["claude-g0", "להעתיק, להחליף את מה שבסוגריים, ולהדביק"],
  "10 הכלים החינמיים, כמו שביקשתם": ["kelim-g0", "תמלול, תרגום, הקראה וחתימה על PDF, בלי הרשמה"],
  "ההזמנה התקבלה, מה אני צריך ממכם": ["buy-roe-k1", "לוגו, צבעים והכתובת שתרצו לקישור, ומתחילים"],
  "הגיע אליי הלוגו?": ["buy-roe-k2", "אם משהו תקוע, כתבו לי ונסגור את זה היום"],
  "הכלי שלכם מוכן": ["buy-roe-k3", "הקישור וקוד ה-QR מחכים בהודעה האישית שלי"],
  "7 סיפורים לילדים לשבת מקץ 🕯️": ["sipurim", "לליל שישי ולשולחן השבת, ויש גם סרטון מצויר לשיתוף"],
  "מגיעה לך מתנה שווה 🎁": ["kesher-gift", "כי צירפתם חברים. היא מחכה בדף האישי שלכם"],
  "קישור הכניסה שלך ל\"קשר לחיים\"": ["kesher-login", "לחיצה אחת ונכנסים. הקישור אישי, לא להעביר"],
  "הכרטיס שלך במאגר ✓": ["kesher-approved", "נשמר. הכניסה לאזור האישי בפנים"],
  "נשאר תיקון קטן בכרטיס": ["kesher-fix", "מה לתקן כתוב באזור האישי, ואפשר להיכנס מכאן"],
  "אפשר להעלות את הכרטיס שלך 💚": ["kesher-cards", "אם כבר בניתם כרטיס, נשאר להעלות אותו. לוקח דקה"],
  "מחכה לך בקשה לשיחה 💚": ["kesher-offer", "הפרטים מחכים רק באזור האישי"],
  "יש תשובה חיובית! 💚": ["kesher-match", "יש תשובה לבקשה ששלחתם. הפרטים באזור האישי"],
  "חסר כרטיס אחד מכל צד, והמאגר נפתח": ["kesher-tizkoret", "מספיק שם, גיל ואזור, ועובר אישור לפני פרסום"]
};
var MAILS_DYN = [
  [/^פרשת .+: שולחן השבת מוכן 🕯️$/, "parasha-week", "10 דברי תורה וחידון, בקובץ אחד להדפסה לפני שבת"],
  [/^הערכה שלכם בפנים 🕯️ שולחן השבת לפרשת /, "parasha-now", "10 דברי תורה של דקה, חידון לילדים ושאלה שפותחת שיחה"],
  [/– סיפור לפני השינה$/, "sipur-night", "הסיפור של הערב מחכה, לקריאה או להאזנה"],
  [/^החוברת שלכם בפנים 🌙 /, "sipur-gift", "6 סיפורים קצרים, שאלה ודף צביעה לכל ערב"],
  [/^אנחנו כבר \d+, /, "kesher-once", "שלחו לחברים: על כל 3 שמצטרפים דרככם מגיעה מתנה"],
  [/^הבקשה שלכם נרשמה \(מספר \d+\)$/, 'bakasha-new', 'קיבלנו! הנה מספר הבקשה והקישור ללוח. אכתוב שוב רק כשהכלי מוכן.'],
  [/^הכלי שביקשתם מוכן /, 'bakasha-done', 'הכלי שלכם באוויר, בחינם. לחיצה אחת ואתם בפנים, ואפשר להציע שיפור.']
];
function mailInfo_(subject) {
  var s = String(subject || '').replace(/^(פרסומת: |\[[^\]]*\] )/, '');
  if (MAILS.hasOwnProperty(s)) return MAILS[s];
  for (var i = 0; i < MAILS_DYN.length; i++) if (MAILS_DYN[i][0].test(s)) return [MAILS_DYN[i][1], MAILS_DYN[i][2]];
  return null;
}
// מוסיף שורת תצוגה מוסתרת ופיקסל. מחזיר את הקוד לספירה (ריק לבעלים ולמייל שאינו בטבלה)
function dress_(m) {
  var x = mailInfo_(m.subject);
  if (!x || !m.htmlBody) return '';
  var owner = String(m.to).toLowerCase() === String(CFG.OWNER_EMAIL).toLowerCase();
  // 31.12.2026: פרשה וסיפורים נספרים לפי יום השליחה (parasha-week-0107), כדי להשוות בין שבועות וערבים
  var code = /^(parasha|sipur)-/.test(x[0]) ? x[0] + '-' + today_().slice(5).replace('-', '') : x[0];
  var html = String(m.htmlBody).replace(/^<div style="display:none;max-height:0[^"]*">[\s\S]*?<\/div>/, '');
  m.htmlBody = '<div style="display:none;max-height:0;overflow:hidden;opacity:0">' + x[1] + new Array(61).join('&zwnj;&nbsp;') + '</div>' + html +
    (owner ? '' : '<img src="' + OPEN_BASE + '/p/' + code + '.gif?n=' + Math.random().toString(36).slice(2, 12) + '" width="1" height="1" alt="" style="display:block;border:0">');
  return owner ? '' : code;
}
function countSent_(code) {
  if (!code) return;
  try {
    var p = PropertiesService.getScriptProperties();
    p.setProperty('ms:' + code, String(Number(p.getProperty('ms:' + code) || 0) + 1));
  } catch (e) { log('ספירת שליחה ' + code + ': ' + e); }
}
function mailStats_() {
  var all = PropertiesService.getScriptProperties().getProperties(), out = {};
  Object.keys(all).forEach(function (k) { if (k.indexOf('ms:') === 0) out[k.slice(3)] = Number(all[k]); });
  return out;
}

// ---------- סיפור פרשה לילדים לפני השינה: /matana/sipur/ (23.12.2026, ניסוי של שבוע) ----------
// חוברת מתנה מיד עם ההרשמה, ומייל אחד לכל ערב: ראשון–חמישי בריצת 20:00, שישי בריצת 08:00. בשבת לא שולחים.
// שבוע חדש: מוסיפים שורה ל-SIPUR_WEEKS (start = יום ראשון) ופורסים. dedication ממולא כשמתקבלת הקדשה.
var SIPUR_SLUG = 'sipur';
var SIPUR_WEEKS = [
  { start: '2026-12-27', name: 'שמות', pdf: 'https://hakelim.com/assets/sipur/shemot-5787.pdf', dedication: '',
    titles: ['החידה של פועה', 'התיבה הקטנה', 'אחות בין הקנים', 'הביתה, ובחזרה', 'הגדי והסנה', 'שמחה בלב'] },
  { start: '2027-01-03', name: 'וארא', pdf: 'https://hakelim.com/assets/sipur/vaera-5787.pdf', dedication: '',
    titles: ['ארבע הבטחות', 'המים והמטה', 'צפרדע אחת', 'הקטנטנים והגבול', 'מי מקשיב', 'אש וברד עושים שלום'] },
  { start: '2027-01-10', name: 'בא', pdf: 'https://hakelim.com/assets/sipur/bo-5787.pdf', dedication: '',
    titles: ['כולנו הולכים', 'אור בבית', 'הלבנה החדשה', 'הדלת והמשקוף', 'הבצק על הכתף', 'השאלה של שירה'] },
  { start: '2027-01-17', name: 'בשלח', pdf: 'https://hakelim.com/assets/sipur/beshalach-5787.pdf', dedication: '',
    titles: ['מה משה לקח איתו', 'אור בלילה', 'הראשון במים', 'התופים של מרים', 'המים המתוקים', 'מתנה כפולה'] },
  { start: '2027-01-24', name: 'יתרו', pdf: 'https://hakelim.com/assets/sipur/yitro-5787.pdf', dedication: '',
    titles: ['אורח בדרך', 'התור הארוך', 'על כנפי נשרים', 'נעשה!', 'ההר הקטן', 'כל העולם מקשיב'] }
];
// השבוע להרשמה חדשה: זה שעוד לא נגמר (ראשון–שישי), ואם עברו כולם – האחרון
function sipurWeek_() {
  var today = today_();
  return SIPUR_WEEKS.filter(function (k) { return (Date.parse(today) - Date.parse(k.start)) / 864e5 <= 5; })[0] || SIPUR_WEEKS[SIPUR_WEEKS.length - 1];
}
function isSipur_(src) { return isGift_(src) && giftSlug_(src) === SIPUR_SLUG; }
function sipurLink_(path, code, label) { return gBtn(pUrl(CFG.SITE + path, SIPUR_SLUG, code), label); }
function sipurDedication_(w) {
  return w && w.dedication ? '<div style="background:#fff3a6;border-radius:8px;padding:10px 12px;font-weight:bold">🕯️ הסיפורים השבוע מוקדשים ' + esc(w.dedication) + '</div><br>' : '';
}
function sipurAsk_(code) {
  return '<div style="border:1px solid #c9a227;background:#fffaf0;border-radius:8px;padding:10px 12px">🕯️ <b>להקדיש את הסיפורים של השבוע</b> לעילוי נשמת, לרפואה או להצלחה? השם יופיע במייל של כל המשפחות, בסיפור ובעלון השבת. בכל סכום, ורק אם מתאים לכם. מיזם חסד, בלי כוונת רווח.<br>' +
    gBtn(pUrl(CFG.SITE + '/matana/parasha/toda/', SIPUR_SLUG, code) + '#hk-h', 'להקדשת השבוע') + '</div>';
}
function sipurSend_(email, subject, inner, unsub) {
  var html = wrapGift(inner, unsub, SIPUR_SLUG);
  deliver_({ to: email, subject: subject, htmlBody: html, body: toText(html), name: PARASHA_FROM, replyTo: SENDER_FROM });
}
function sendSipurGift_(name, email, token, consent) {
  var BR = '<br><br>', w = sipurWeek_(), yes = consent === 'כן';
  var inner = gHello(name) + ',' + BR + 'החוברת שלכם מוכנה: 6 סיפורים קצרים לפרשת ' + w.name + ', שאלה לפני השינה ודף צביעה לכל ערב.' + BR +
    gBtn(w.pdf, 'להורדת החוברת (PDF)') + BR +
    '<b>טיפ:</b> הדפיסו את כולה עכשיו, והשאירו ליד המיטה.' + BR +
    (yes ? 'מעכשיו אשלח לכם בכל ערב את הסיפור של אותו ערב, גם להאזנה.' + BR : '') +
    sipurAsk_('G0') + BR + 'שאלה או רעיון? פשוט ענו למייל הזה.' + BR + 'לילה טוב,<br>גילעד רחמים';
  sipurSend_(email, 'החוברת שלכם בפנים 🌙 סיפור לכל ערב, פרשת ' + w.name, inner, yes ? unsubLink(token) : '');
}
function sipurDaily_(dryRun) {
  dryRun = dryRun === true;
  var now = new Date(), u = Number(Utilities.formatDate(now, CFG.TZ, 'u')), h = Number(Utilities.formatDate(now, CFG.TZ, 'H'));
  if (u === 6 || (u === 5 ? h >= 15 : h < 15)) return [];       // שבת: לא; שישי: רק בבוקר; שאר הימים: רק בערב
  if (!dryRun && isShabbatOrHoliday(now)) return [];
  var n = u === 7 ? 1 : u + 1, today = today_();
  var w = SIPUR_WEEKS.filter(function (k) { var d = Math.round((Date.parse(today) - Date.parse(k.start)) / 864e5); return d >= 0 && d <= 5; })[0];
  if (!w) return [];
  var sh = sheet(SpreadsheetApp.getActive(), CFG.SHEET_LEADS, COLS), data = sh.getDataRange().getValues();
  var props = PropertiesService.getScriptProperties(), blocked = removedEmails_(data), seen = {}, sent = [];
  for (var i = 1; i < data.length; i++) {
    var r = data[i], raw = String(r[C['מייל']] || '').trim(), em = raw.toLowerCase();
    if (!isSipur_(r[C['מקור']]) || r[C['הסכמה לדיוור']] !== 'כן' || !em || r[C['סטטוס']] === 'לא רלוונטי') continue;
    if (blocked[em] || seen[em] || String(r[C['הערות']] || '').indexOf(PENDING) > -1) continue;
    seen[em] = 1;
    var lock = 'sipur:' + today + ':' + em;
    if (props.getProperty(lock)) continue;
    if (dryRun) { sent.push((i + 1) + ':sipur:' + n); continue; }
    if (!takeSeries_()) { log('sipurDaily: נעצר (מכסה או זמן), נשלחו ' + sent.length); break; }
    try {
      var title = w.titles[n - 1], BR = '<br><br>';
      var inner = sipurDedication_(w) + gHello(r[C['שם']]) + ',' + BR + 'הסיפור של הערב מחכה: <b>' + title + '</b> (פרשת ' + w.name + ', ערב ' + n + ' מתוך 6).' + BR +
        sipurLink_('/kodesh/sipurim/shavua/', 'D' + n, '🌙 לסיפור של הערב – לקרוא או להאזין') + BR +
        'בחוברת: השאלה ודף הצביעה של הערב. ' + '<a href="' + w.pdf + '">להורדה שוב</a>.' + BR + sipurAsk_('D' + n) + BR + 'לילה טוב,<br>גילעד רחמים';
      sipurSend_(raw, '🌙 ' + title + ' – סיפור לפני השינה', inner, unsubLink(r[C['טוקן']]));
      props.setProperty(lock, '1');
      sent.push((i + 1) + ':sipur:' + n);
    } catch (err) { log('sipurDaily, שורה ' + (i + 1) + ': ' + err); }
  }
  if (sent.length) log((dryRun ? 'dry ' : '') + 'sipurDaily: ' + sent.join(', '));
  return sent;
}
function sipurDailyDry() { return sipurDaily_(true); }
