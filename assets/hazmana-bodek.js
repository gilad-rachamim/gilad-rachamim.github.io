/* "בודק הזמנה" (בדף קבוצות הווטסאפ): מסמן סימנים מחשידים בהודעה או בקישור. הבדיקה בדפדפן בלבד, ההודעה לא נשלחת ולא נשמרת.
   לעולם לא אומרים "בטוח": גם כשלא נמצא כלום. */
(function (root) {
  'use strict';
  var SHORT = /^(bit\.ly|tinyurl\.com|t\.co|cutt\.ly|rb\.gy|is\.gd|goo\.gl|ow\.ly|shorturl\.at|tiny\.cc|rebrand\.ly|did\.li|lnk\.to|s\.id)$/;
  var OFFICIAL = /(^|\.)(whatsapp\.com|whatsapp\.net|wa\.me)$/;
  var TEXT = [
    ['bad', /(שלח[וי]?|תשלח[וי]?|העביר[וי]?|תעביר[וי]?|הקרא[וי]?|תגיד[וי]?)[^.\n]{0,30}(קוד|ספרות)|קוד (האימות|אימות|שקיבלת|בן 6|6 ספרות)|הקוד ש(קיבלת|נשלח)/, 'מבקשים ממך קוד. קוד שמגיע ב-SMS לא מעבירים לאף אחד: כך משתלטים על חשבון הווטסאפ.'],
    ['bad', /רווח (מובטח|בטוח|יומי|קבוע)|תשואה (מובטחת|יומית|של \d)|להכפיל את הכסף|הכנסה מובטחת|בלי (שום )?סיכון|ללא סיכון/, 'מבטיחים רווח. אין רווח מובטח בהשקעה.'],
    ['bad', /(העבר(ה|ת)|להעביר|תעביר[וי]?|שלח[וי]?)[^.\n]{0,25}(כסף|ביט|פייבוקס|תשלום|מקדמה|דמי)|דמי (הצטרפות|רישום|טיפול|משלוח)|שלמו? \d/, 'מבקשים כסף. לא משלמים לפני שיודעים בוודאות מי בצד השני.'],
    ['bad', /(תעודת זהות|ת\.?ז\.?|כרטיס אשראי|פרטי אשראי|פרטי בנק|מספר חשבון|סיסמ)/, 'מבקשים פרטים אישיים, פרטי בנק או סיסמה.'],
    ['warn', /קריפטו|ביטקוין|bitcoin|crypto|USDT|פורקס|מט"ח|מסחר במניות|איתותים/i, 'מדובר בהשקעות או בקריפטו. הרבה קבוצות כאלה הן הונאה.'],
    ['warn', /עבודה מהבית|הרוויחו? \d|\d+ ?₪ (ביום|לשעה)|על כל לייק|דירוג (מלונות|מוצרים|סרטונים)|משרה חלקית מהטלפון/, 'מציעים כסף קל או עבודה מהטלפון. זו הונאה נפוצה.'],
    ['warn', /מהרו|רק היום|תוך (\d+ )?(שעה|שעות|דקות)|נשארו (רק )?\d|לפני שייסגר|דחוף/, 'מלחיצים בזמן. מי שמלחיץ רוצה שלא תבדקו.'],
    ['warn', /זכית|זכייה|פרס|מתנה בחינם|מענק שמחכה|החזר כספי שמגיע/, 'מבטיחים זכייה, פרס או כסף שמחכה לכם.'],
    ['warn', /apk|התקינ|להתקין|הורידו את האפליקציה/i, 'מבקשים להתקין משהו. לא מתקינים קובץ או אפליקציה מקישור בהודעה.']
  ];

  function urls(s) {
    var m = String(s).match(/(https?:\/\/|www\.)[^\s<>"']+|\b[a-z0-9-]+(\.[a-z0-9-]+)*\.(com|net|org|io|me|ly|gl|co|cc|xyz|top|info|link|site|online|club|shop|app|il|ru|cn)\b(\/[^\s<>"']*)?/gi);
    return (m || []).map(function (u) { return u.replace(/[.,;:!?)\]]+$/, ''); });
  }
  function host(u) { try { return new URL(/^https?:\/\//i.test(u) ? u : 'https://' + u).hostname.toLowerCase().replace(/^www\./, ''); } catch (e) { return ''; } }
  function linkSign(u) {
    var h = host(u), path = u.replace(/^(https?:\/\/)?[^\/]*/i, '');
    if (!h) return null;
    if (h === 'chat.whatsapp.com') return { lv: 'info', t: 'הקישור ' + h + ' בנוי כמו קישור אמיתי לקבוצת ווטסאפ. זה לא אומר שהקבוצה או מי שפתח אותה אמינים.' };
    if (OFFICIAL.test(h)) return { lv: 'info', t: h + (/^\/channel\//.test(path) ? ': קישור לערוץ ווטסאפ, לא לקבוצה.' : h === 'wa.me' ? ': פותח צ\'אט פרטי עם אדם, לא קבוצה.' : ': כתובת של ווטסאפ.') };
    if (/wh?ats?-?app|watsap|wahts|vvhatsapp|whatssap/.test(h) || /^xn--/.test(h) || h.indexOf('.xn--') >= 0) return { lv: 'bad', t: h + ' מתחזה לכתובת של ווטסאפ. לא לוחצים.' };
    if (SHORT.test(h)) return { lv: 'warn', t: h + ' הוא קישור מקוצר: לא רואים לאן הוא מוביל באמת.' };
    if (h === 't.me' || h === 'telegram.me') return { lv: 'warn', t: 'קישור לטלגרם (' + h + '). מעבר לאפליקציה אחרת הוא צעד נפוץ בהונאות.' };
    if (/\.apk(\?|$)/i.test(path)) return { lv: 'bad', t: 'הקישור מוריד קובץ התקנה (APK). לא מורידים.' };
    return { lv: 'warn', t: h + ' אינו קישור לקבוצת ווטסאפ. הזמנה אמיתית לקבוצה מתחילה ב-chat.whatsapp.com.' };
  }
  function check(msg) {
    var s = String(msg || '').trim(), out = [], seen = {};
    if (!s) return null;
    var list = urls(s), noUrls = s;
    list.forEach(function (u) {
      noUrls = noUrls.split(u).join(' ');
      var g = linkSign(u); if (g && !seen[g.t]) { seen[g.t] = 1; out.push(g); }
    });
    TEXT.forEach(function (r) { if (r[1].test(noUrls)) out.push({ lv: r[0], t: r[2] }); });
    var order = { bad: 0, warn: 1, info: 2 };
    out.sort(function (a, b) { return order[a.lv] - order[b.lv]; });
    var bad = out.filter(function (x) { return x.lv === 'bad'; }).length, warn = out.filter(function (x) { return x.lv === 'warn'; }).length;
    var level = bad ? 'bad' : warn ? 'warn' : 'none';
    var head = level === 'bad' ? '🚫 יש סימנים מחשידים חזקים' : level === 'warn' ? '⚠️ יש סימנים מחשידים' : 'לא מצאנו סימנים מוכרים. זה לא אומר שההזמנה בטוחה';
    return { level: level, head: head, signs: out, links: list.length };
  }

  var API = { check: check };
  if (typeof module === 'object' && module.exports) { module.exports = API; return; }
  root.HazmanaBodek = API;

  var inp = document.getElementById('hb-in');
  if (!inp) return;
  var res = document.getElementById('hb-res'), tools = document.getElementById('hb-tools');
  var PAGE = 'https://hakelim.com/kelim/kehila/kvutzot-whatsapp/#bodek';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function summary(r) { return r.head + '\n' + r.signs.map(function (x) { return '• ' + x.t; }).join('\n') + '\nבדקו גם אתם, בחינם: ' + PAGE; }
  function run() {
    var r = check(inp.value);
    if (!r) { res.innerHTML = '<p class="kv-hint">מדביקים כאן את ההודעה או את הקישור, ולוחצים "לבדוק".</p>'; tools.textContent = ''; return; }
    res.innerHTML = '<div class="hb-box hb-' + r.level + '"><p class="hb-head">' + esc(r.head) + '</p><ul>' +
      r.signs.map(function (x) { return '<li class="hb-' + x.lv + '">' + esc(x.t) + '</li>'; }).join('') + '</ul>' +
      '<p class="kv-hint">הבדיקה מזהה סימנים בלבד. לפני שמצטרפים: שואלים את מי ששלח אם הוא באמת שלח, ולא מעבירים קוד או כסף.</p></div>';
    if (window.HKResult) window.HKResult.bar(tools, {
      id: 'hazmana', tool: 'kehila_kvutzot', title: 'בודק הזמנה', text: function () { return summary(r); },
      sheet: function () { return '<h1>בדיקת הזמנה לקבוצה</h1>' + res.innerHTML + '<p>' + esc(PAGE) + '</p>'; }
    });
    if (window.toolUsed) window.toolUsed('kehila_kvutzot', { how: 'bodek', level: r.level });
  }
  document.getElementById('hb-go').addEventListener('click', run);
  document.getElementById('hb-demo').addEventListener('click', function () {
    inp.value = 'זכית! קבוצת השקעות סגורה, רווח מובטח של 800 ₪ ביום. מהרו, נשארו רק 3 מקומות: https://whatsapp-vip-group.top/join';
    run();
  });
})(typeof window !== 'undefined' ? window : this);
