// התיק הרפואי: "מה לבקש מהרופא" (מסמכים שרק המטפל נותן – בלי סכומים ובלי קביעת זכאות)
// ולשונית "עוד": פרטים, כרטיס חירום, סיכום חודשי, דפוסים, מלווה, נעילה, גיבוי.
(function () {
  'use strict';
  var TR = window.TR, M = TR.m, DB = TR.db, C = TR.core;
  if (!C) return;
  var views = TR.views, acts = TR.acts, ui = TR.ui, esc = C.esc, btn = C.btn;
  function S() { return TR.state; }

  var LETTER = 'מכתב רפואי עדכני עם אבחנה ופירוט תפקודי';
  var T_SUM = 'סיכום טיפול מהמטפל/ת (פסיכולוג, עו״ס, פיזיותרפיסט)';
  var T_FUNC = 'מכתב תפקודי מהמטפל/ת';
  var TRACKS = [
    { id: 'btl', name: 'ביטוח לאומי – נכות כללית', items: [LETTER, 'סיכום מעקב (תדירות הטיפול ומה נוסה)', 'סיכום מידע רפואי ורשימת תרופות', T_SUM, T_FUNC] },
    { id: 'btl_s', name: 'ביטוח לאומי – שירותים מיוחדים', items: [LETTER, 'פירוט במה נדרשת עזרה ביום-יום (רחצה, לבוש, אכילה, ניידות בבית, השגחה)', 'המלצה למלווה, אם הרופא סבור שנדרש'] },
    { id: 'btl_n', name: 'ביטוח לאומי – ניידות', items: ['מכתב ממומחה על מצב הניידות', 'פירוט מרחק הליכה ושימוש באביזרי עזר', 'צילומים ובדיקות עדכניים לפי הנחיית הרופא'] },
    { id: 'shikum', name: 'אגף השיקום', items: [LETTER, 'המלצה לטיפול או לשיקום', 'מכתב על החמרה, אם יש', 'טופס או הפניה לפי דרישת האגף', T_SUM, T_FUNC] },
    { id: 'tax', name: 'מס הכנסה', items: [LETTER, 'הטופס הרפואי הייעודי לוועדה הרפואית', 'סיכום מידע רפואי'] },
    { id: 'kupa', name: 'קופת חולים', items: ['בקשה לאישור תרופה חריגה עם נימוק', 'הפניה והתחייבות לבדיקה או לטיפול', 'המלצה לטיפול ממומחה'] },
    { id: 'tav', name: 'תו חניה לנכה', items: ['מכתב רפואי על מוגבלות בהליכה', 'סיכום מידע רפואי'] },
    { id: 'work', name: 'עבודה או לימודים – התאמות', items: ['מכתב המלצה להתאמות (מה בדיוק, ולכמה זמן)', 'אישור מחלה לתקופה הנדרשת', T_SUM, T_FUNC] },
    { id: 'siud', name: 'סיעוד', items: ['מכתב רפואי עדכני עם פירוט תפקודי וקוגניטיבי', 'רשימת תרופות ואבחנות'] },
    { id: 'vaada', name: 'ועדה רפואית קרובה', items: [LETTER, 'סיכום מעקב מכל מטפל', 'רשימה של כל הטיפולים שנוסו (נמצאת כאן: "כל הקווים שניסיתי")', 'תוצאות בדיקות עדכניות', T_SUM, T_FUNC] }
  ];
  var WORDS = [[/PTSD|פוסט.?טראומ|דחק בתר/i, ['shikum', 'btl'], 'פוסט טראומה'], [/פיברומיאלגי|fibromyalgia/i, ['btl', 'kupa'], 'פיברומיאלגיה'], [/ניידות|כיסא גלגלים|קביים|הליכון|מרחק הליכה/, ['btl_n', 'tav'], 'ניידות'], [/דמנציה|אלצהיימר|השגחה/, ['siud'], 'צורך בהשגחה'], [/נכה צה|אגף השיקום|משרד הביטחון/, ['shikum'], 'אגף השיקום'], [/סרטן|אונקולוג|טרשת|Crohn|קרוהן|קוליטיס/i, ['btl', 'tax'], 'מחלה ממושכת'], [/ADHD|הפרעת קשב|לקות למידה/i, ['work'], 'התאמות']];

  function suggestions() {
    var text = S().docs.filter(function (d) { return !d.draft; }).map(function (d) { return d.text; }).join('\n') + '\n' + (S().profile.diagnoses || ''), have = S().profile.tracks || [], out = [];
    WORDS.forEach(function (w) { if (w[0].test(text)) w[1].forEach(function (t) { if (have.indexOf(t) < 0 && !out.some(function (o) { return o.id === t; })) out.push({ id: t, why: w[2] }); }); });
    return out.slice(0, 4);
  }
  function request(track, item) {
    if (item === T_SUM) return 'שלום, לצורך ' + track.name + ' אשמח לסיכום טיפול. אם אפשר, שייכתב בו: מאז מתי הטיפול, באיזו תדירות, על מה עובדים בקווים כלליים (רק מה שמתאים לשתף) ואיך הייתה ההתקדמות. תודה.';
    if (item === T_FUNC) return 'שלום, לצורך ' + track.name + ' אשמח למכתב תפקודי. אם אפשר, שייכתב בו: איך הקושי משפיע על היום-יום, על עבודה או לימודים ועל קשרים, בדוגמאות ממה שראיתם בטיפול. תודה.';
    return 'שלום, לצורך ' + track.name + ' אני צריך מסמך שרק רופא מטפל יכול לתת: ' + item + '. חשוב שייכתב בו: האבחנה, מאז מתי, איך זה משפיע על התפקוד היומיומי, ואילו טיפולים כבר נוסו. תודה.';
  }
  views.rights = function () {
    var have = S().profile.tracks || [];
    var h = '<p class="tr-soft">כאן אין קביעה למי מגיע מה. זו רשימה של מסמכים ששווה לבקש מהרופא, והכול לפי האישורים. שואלים את הרופא ואת הגורם שמטפל בבקשה.</p>';
    var sug = suggestions();
    if (sug.length) h += '<div class="tr-card"><h3>אולי רלוונטי לכם (לפי המסמכים)</h3><ul class="tr-list">' + sug.map(function (s) { return '<li><span>' + esc(M.byId(TRACKS, s.id).name) + ' <small>כי מופיע: ' + esc(s.why) + '</small></span>' + btn('track', 'לסמן', s.id, 'tr-sm') + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="tr-card"><h3>אילו מסלולים רלוונטיים?</h3><div class="tr-chips">' + TRACKS.map(function (t) { return '<label class="tr-chip"><input type="checkbox" data-chg="track" data-id="' + t.id + '"' + (have.indexOf(t.id) >= 0 ? ' checked' : '') + '><span>' + t.name + '</span></label>'; }).join('') + '</div></div>';
    h += TRACKS.filter(function (t) { return have.indexOf(t.id) >= 0; }).map(function (t) {
      return '<div class="tr-card"><h3>' + t.name + '</h3><ul class="tr-list">' + t.items.map(function (item, i) {
        var r = S().requests.filter(function (z) { return z.track === t.id && z.item === item; })[0];
        return '<li><span>' + item + (r ? ' <small>' + (r.got ? '✔ התקבל' : 'בדף לפגישה של ' + esc(C.docName(r.doctorId))) + '</small>' : '') + '</span><span class="tr-row">' +
          btn('req_text', 'נוסח', t.id + ':' + i, 'tr-sm') + (r ? (r.got ? '' : btn('req_got', 'התקבל', r.id, 'tr-sm')) + btn('req_off', 'להסיר', r.id, 'tr-sm') : btn('req_add', 'לבקש', t.id + ':' + i, 'tr-sm')) + '</span></li>';
      }).join('') + '</ul></div>';
    }).join('');
    h += '<div class="tr-card"><h3>מה חשוב שייכתב במכתב</h3><ul><li>אבחנה ומאז מתי</li><li>איך זה משפיע על התפקוד ביום-יום, בדוגמאות</li><li>כמה זמן זה נמשך ומה הצפי</li><li>אילו טיפולים ותרופות נוסו ומה קרה איתם</li></ul><div class="tr-row">' + btn('lines', 'להדפיס את כל הקווים שניסיתי', '', 'tr-sm') + '</div></div>';
    h += '<p class="tr-mute">עוד כלים: <a href="/kelim/shikum/tik/">תיק לאגף השיקום</a> · <a href="/kelim/shikum/vaada/">הכנה לוועדה רפואית</a> · <a href="/kelim/shikum/yoman/">יומן כאב ותפקוד</a></p>';
    return h;
  };
  acts.track = function (id, el) {
    var t = S().profile.tracks = S().profile.tracks || [], i = t.indexOf(id), on = el.type === 'checkbox' ? el.checked : true;
    if (on && i < 0) t.push(id); if (!on && i >= 0) t.splice(i, 1);
    C.used('track'); C.save();
  };
  function parse(id) { var p = id.split(':'), t = M.byId(TRACKS, p[0]); return { t: t, item: t.items[+p[1]] }; }
  acts.req_text = function (id) {
    var p = parse(id); TR.reqText = request(p.t, p.item);
    C.sheet('נוסח בקשה לרופא', '<p class="tr-q">' + esc(TR.reqText) + '</p><div class="tr-row">' + btn('req_copy', 'להעתיק', '', 'tr-main') + btn('req_wa', 'ווטסאפ') + '</div>');
  };
  acts.req_copy = function () { C.used('req_copy'); C.copy(TR.reqText); };
  acts.req_wa = function () { C.used('req_wa'); C.wa(TR.reqText); };
  acts.req_add = function (id) {
    var p = parse(id);
    if (!S().doctors.length) { C.toast('קודם מוסיפים רופא בלשונית "הרופאים".'); return; }
    var talk = S().doctors.filter(function (d) { return d.kind === 'talk'; })[0];
    C.form('ממי לבקש?', [{ k: 'doctorId', l: 'רופא או מטפל', t: 'select', o: C.docOptions(false), v: talk && (p.item === T_SUM || p.item === T_FUNC) ? talk.id : '' }], function (o) {
      S().requests.push({ id: DB.uid(), doctorId: o.doctorId, track: p.t.id, item: p.item, got: false });
      C.used('req_add'); C.save('נוסף לדף לפגישה ✓');
    }, { ok: 'להוסיף' });
  };
  acts.req_got = function (id) { M.byId(S().requests, id).got = true; C.save('סומן: התקבל'); };
  acts.req_off = function (id) { S().requests = S().requests.filter(function (r) { return r.id !== id; }); C.save(); };

  // ========== 9. עוד ==========
  function flag(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function put(k, v) { try { if (v === '') localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  // שורה רגועה במסך הבית: 10 רישומים ויותר בלי שום גיבוי חדש
  TR.homeBackup = function () {
    var last = flag('tr-backup');
    if (S().demo || S().logs.filter(function (l) { return !last || l.date > last; }).length < 10) return '';
    return '<p class="tr-soft">כדאי לשמור עותק של התיק – דקה. ' + btn('backup', 'לשמור עותק', '', 'tr-sm') + '</p>';
  };
  // האם הדפדפן הבטיח לא למחוק, ומה עושים באייפון
  function storageLine() {
    if (S().demo) return '';
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    var home = navigator.standalone || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    return (TR.persisted === undefined ? '' : '<p class="tr-mute">' + (TR.persisted ? '✔ האחסון מוגן: הדפדפן לא ימחק את התיק מעצמו.' : 'האחסון לא מוגן: הדפדפן עלול למחוק את התיק כשחסר מקום או כשלא נכנסים זמן רב.') + '</p>') +
      (ios && !home ? '<p class="tr-mute">באייפון כדאי "להוסיף למסך הבית" (מכפתור השיתוף). קודם שומרים גיבוי, כי שם התיק עשוי להיפתח ריק ואז משחזרים.</p>' : '');
  }
  views.more = function () {
    var p = S().profile, ms = M.monthSummary(S(), C.today()), pats = M.patterns(S(), C.today());
    var last = flag('tr-backup'), stale = !S().demo && (!last || M.num(C.today()) - M.num(last) > 30);
    var tasks = S().tasks.filter(function (k) { return !k.done && (k.type === 'test' || k.type === 'referral'); });
    return '<div class="tr-card"><h3>החודש שלך בשורה</h3><p><b>' + ms.tally + '</b></p><ul>' + ms.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul><div class="tr-row">' + btn('month_wa', 'לשתף עם מלווה', '', 'tr-sm') + '</div></div>' +
      '<div class="tr-card"><h3>דפוסים שחוזרים</h3>' + (pats.length ? '<ul>' + pats.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '<p class="tr-mute">עוד אין דפוס ברור. ככל שרושמים יותר, קל יותר לראות.</p>') + '</div>' +
      '<div class="tr-card"><h3>בדיקות והפניות</h3><p>' + (tasks.length ? tasks.length + ' פתוחות: ' + esc(tasks.map(function (k) { return k.text + (k.expires && M.num(k.expires) < M.num(C.today()) ? ' (פג תוקף)' : k.waiting ? ' (ממתינים לתשובה)' : ''); }).join(', ')) : 'אין בדיקות או הפניות פתוחות.') + '</p></div>' +
      '<div class="tr-card"><h3>הפרטים שלי וכרטיס חירום</h3><p class="tr-mute">תרופות, אלרגיות, אבחנות ואיש קשר – להדפסה לארנק או כתמונה למסך הנעילה.</p><div class="tr-row">' + btn('profile', 'הפרטים שלי', '', 'tr-sm') + btn('card_print', 'להדפיס כרטיס', '', 'tr-sm') + btn('card_img', 'לשמור כתמונה', '', 'tr-sm') + '</div></div>' +
      '<div class="tr-card"><h3>מצב מלווה</h3><label class="tr-check"><input type="checkbox" data-chg="companion"' + (p.companion ? ' checked' : '') + '> <span>בן/בת זוג או הורה רושמים עכשיו "מהצד" (יסומן כתצפית של מלווה)</span></label></div>' +
      '<div class="tr-card"><h3>נעילה בקוד</h3><p class="tr-mute">לטלפון משותף או מושאל. הנעילה מסתירה את המסך, לא מצפינה את המידע.</p><div class="tr-row">' + (flag('tr-pin') ? btn('pin_off', 'לבטל נעילה', '', 'tr-sm') + btn('lock_now', 'לנעול עכשיו', '', 'tr-sm') : btn('pin_on', 'להגדיר קוד', '', 'tr-sm')) + '</div></div>' +
      '<div class="tr-card"><h3>גיבוי והעברה לטלפון אחר</h3><p class="' + (stale ? 'tr-warn' : 'tr-mute') + '"><b>ניקוי נתוני הדפדפן או החלפת טלפון מוחקים את התיק.</b> ' + (last ? 'גיבוי אחרון: ' + M.he(last) + '.' : 'עוד לא נעשה גיבוי.') + ' כדאי לגבות פעם בחודש.</p>' + storageLine() + '<div class="tr-row">' + btn('backup', 'לשמור קובץ גיבוי', '', 'tr-main') + '<label class="tr-b tr-file">לשחזר מגיבוי<input type="file" accept=".tik,application/octet-stream,text/plain" data-chg="restore"></label>' + (TR.undoAt ? btn('undo_restore', 'לבטל את השחזור האחרון', '', 'tr-sm') : '') + btn('import_old', 'לייבא מכלים אחרים באתר', '', 'tr-sm') + btn('wipe', 'למחוק את כל התיק', '', 'tr-sm') + '</div></div>';
  };
  acts.month_wa = function () { var ms = M.monthSummary(S(), C.today()); C.used('month'); C.wa('החודש שלי: ' + ms.tally + '\n' + ms.lines.join('\n')); };
  acts.profile = function () {
    var p = S().profile;
    C.form('הפרטים שלי', [{ k: 'name', l: 'שם', v: p.name }, { k: 'age', l: 'גיל (לא חובה)', v: p.age }, { k: 'allergies', l: 'אלרגיות', v: p.allergies }, { k: 'diagnoses', l: 'אבחנות', t: 'area', v: p.diagnoses }, { k: 'contactName', l: 'איש קשר לחירום', v: p.contactName }, { k: 'contactPhone', l: 'הטלפון שלו', t: 'tel', v: p.contactPhone }],
      function (o) { Object.assign(p, o); C.save('נשמר'); });
  };
  function cardLines() {
    var p = S().profile;
    return [['שם', [p.name, p.age && 'גיל ' + p.age].filter(Boolean).join(', ')], ['אלרגיות', p.allergies || 'לא צוין'], ['אבחנות', p.diagnoses], ['תרופות', S().meds.filter(function (m) { return !m.stop && m.kind !== 'treatment'; }).map(function (m) { return m.name + (m.dose ? ' ' + m.dose : ''); }).join(', ')], ['איש קשר', [p.contactName, p.contactPhone].filter(Boolean).join(' ')]].filter(function (l) { return l[1]; });
  }
  acts.card_print = function () {
    TR.printable = '<div class="tr-wallet"><h2>🆘 כרטיס חירום רפואי</h2>' + cardLines().map(function (l) { return '<p><b>' + l[0] + ':</b> ' + esc(l[1]) + '</p>'; }).join('') + '</div>';
    acts.print();
  };
  acts.card_img = function () {
    var cv = document.createElement('canvas'), W = 1080, H = 2160; cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#b91c1c'; g.fillRect(0, 620, W, 150);
    g.direction = 'rtl'; g.textAlign = 'right';
    g.fillStyle = '#ffffff'; g.font = 'bold 66px sans-serif'; g.fillText('כרטיס חירום רפואי', W - 60, 720);
    var y = 860;
    cardLines().forEach(function (l) {
      g.fillStyle = '#b45309'; g.font = 'bold 44px sans-serif'; g.fillText(l[0], W - 60, y); y += 60;
      g.fillStyle = '#111111'; g.font = '42px sans-serif';
      var line = '';
      String(l[1]).split(/\s+/).forEach(function (w) {
        if (g.measureText(line + ' ' + w).width > W - 120 && line) { g.fillText(line, W - 60, y); y += 54; line = w; }
        else line = line ? line + ' ' + w : w;
      });
      g.fillText(line, W - 60, y); y += 90;
    });
    cv.toBlob(function (b) { C.used('card_img'); C.download('kartis-cherum.png', b); });
  };
  acts.companion = function (_, el) { S().profile.companion = el.checked; C.used('companion'); C.save(); };

  // ---------- נעילה ----------
  function hash(pin) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode('tik-refui:' + pin)).then(function (b) { return [].map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }
  acts.pin_on = function () {
    C.form('קוד נעילה', [{ k: 'pin', l: 'קוד של 4 ספרות לפחות', t: 'password', req: true }, { k: 'again', l: 'שוב', t: 'password', req: true }], function (o) {
      if (!/^\d{4,10}$/.test(o.pin)) return 'ספרות בלבד, 4 לפחות.';
      if (o.pin !== o.again) return 'שני הקודים לא זהים.';
      hash(o.pin).then(function (h) { put('tr-pin', h); C.used('pin'); C.render(); C.toast('נעילה הופעלה'); });
    }, { intro: '<p class="tr-mute">הנעילה מסתירה את המסך, לא מצפינה את המידע. שוכחים את הקוד? משחזרים מקובץ גיבוי, או מוחקים את התיק אחרי המתנה של 24 שעות.</p>' });
  };
  acts.pin_off = function () { put('tr-pin', ''); C.render(); C.toast('הנעילה בוטלה'); };
  acts.lock_now = lock;
  // פעולות שמחכות עד שהתיק ייפתח (למשל סיכום שחזר מהמטפל)
  var waiting = [];
  TR.locked = function () { var a = document.getElementById('tr-app'); return a.classList.contains('locked'); };
  TR.whenUnlocked = function (fn) { if (TR.locked()) waiting.push(fn); else fn(); };
  function lock() {
    if (!flag('tr-pin') || document.querySelector('.tr-lock')) return;
    C.closeSheet();
    var app = document.getElementById('tr-app');
    app.classList.add('locked');
    var el = document.createElement('div');
    el.className = 'tr-lock tr-card';
    el.innerHTML = '<h3>🔒 התיק נעול</h3><form data-unlock><label class="tr-f">קוד <input type="password" data-pin inputmode="numeric" autocomplete="off"></label><p class="tr-err" data-pin-err aria-live="polite"></p><div class="tr-row"><button type="submit" class="tr-b tr-main">לפתוח</button><button type="button" class="tr-b tr-sm" data-forgot>שכחתי את הקוד</button></div></form>' +
      '<div data-lost hidden><h4>לשחזר מקובץ גיבוי</h4><p class="tr-mute">התיק יוחלף במה שבקובץ, ונעילת הקוד תתבטל.</p><label class="tr-f">קובץ הגיבוי <input type="file" data-bk accept=".tik,application/octet-stream,text/plain"></label><label class="tr-f">הסיסמה של הקובץ <input type="password" data-bk-pass autocomplete="off"></label><p class="tr-err" data-bk-err aria-live="polite"></p><div class="tr-row"><button type="button" class="tr-b tr-main" data-bk-go>לשחזר</button></div>' +
      '<h4>אין גיבוי? למחוק את התיק</h4><p class="tr-mute" data-wipe-info aria-live="polite"></p><label class="tr-f">כדי לאשר מקלידים "למחוק" <input type="text" data-wipe-word autocomplete="off"></label><p class="tr-err" data-wipe-err aria-live="polite"></p><div class="tr-row"><button type="button" class="tr-b tr-sm" data-wipe-go></button></div></div>';
    app.insertBefore(el, app.firstChild);
    var q = function (sel) { return el.querySelector(sel); };
    q('[data-unlock]').addEventListener('submit', function (e) {
      e.preventDefault();
      hash(q('[data-pin]').value).then(function (h) {
        if (h !== flag('tr-pin')) { q('[data-pin-err]').textContent = 'קוד שגוי.'; return; }
        put('tr-wipe-at', ''); el.remove(); app.classList.remove('locked'); waiting.splice(0).forEach(function (fn) { fn(); });
      });
    });
    q('[data-forgot]').addEventListener('click', function () { q('[data-lost]').hidden = false; wipeText(); });

    // שחזור: הקוד מתבטל רק אחרי שהקובץ נפתח בסיסמה ונשמר
    q('[data-bk-go]').addEventListener('click', function () {
      var f = q('[data-bk]').files && q('[data-bk]').files[0], pass = q('[data-bk-pass]').value.trim(), err = q('[data-bk-err]');
      if (!f || !pass) { err.textContent = 'בוחרים קובץ ומקלידים את הסיסמה שלו.'; return; }
      err.textContent = 'פותח…';
      f.text().then(function (str) { return DB.importBackup(str, pass); }).then(function (s) {
        return DB.dropPrev().then(function () { return DB.save(s); }).then(function () { put('tr-pin', ''); put('tr-wipe-at', ''); C.used('restore'); location.reload(); }, function () { err.textContent = 'הקובץ נפתח, אבל לא הצלחתי לשמור. לרענן את הדף ולנסות שוב.'; });
      }, function (e) { err.textContent = restoreError(e); });
    });

    // מחיקה: קודם בקשה, ורק 24 שעות אחריה אפשר למחוק. פתיחה עם הקוד מבטלת
    function wipeText() {
      var at = Number(flag('tr-wipe-at')) || 0, left = at - Date.now();
      q('[data-wipe-info]').textContent = !at ? 'המחיקה אפשרית רק 24 שעות אחרי הבקשה, ואי אפשר לבטל אותה אחר כך. פתיחה עם הקוד מבטלת את הבקשה.'
        : left > 0 ? 'ביקשתם למחוק. אפשר יהיה בעוד ' + Math.ceil(left / 3600000) + ' שעות. פתיחה עם הקוד מבטלת.'
          : 'עברו 24 שעות. אפשר למחוק עכשיו, ואי אפשר יהיה לשחזר בלי קובץ גיבוי.';
      q('[data-wipe-go]').textContent = at && left <= 0 ? 'למחוק עכשיו' : 'לבקש מחיקה';
      q('[data-wipe-go]').disabled = left > 0;
    }
    q('[data-wipe-go]').addEventListener('click', function () {
      var at = Number(flag('tr-wipe-at')) || 0, err = q('[data-wipe-err]');
      if (at > Date.now()) return;
      if (q('[data-wipe-word]').value.trim() !== 'למחוק') { err.textContent = 'מקלידים את המילה "למחוק".'; return; }
      err.textContent = '';
      if (!at) { put('tr-wipe-at', String(Date.now() + 86400000)); q('[data-wipe-word]').value = ''; wipeText(); return; }
      DB.wipe().then(function () { put('tr-backup', ''); put('tr-pin', ''); put('tr-wipe-at', ''); location.reload(); }, function () { err.textContent = 'לא הצלחתי למחוק. לרענן את הדף ולנסות שוב.'; });
    });
  }

  // ---------- גיבוי ושחזור ----------
  var TOO_BIG = 'הקבצים בתיק גדולים מדי לגיבוי מוצפן בדפדפן. הגיבוי לא נשמר. בלשונית המסמכים אפשר "להוריד את כל התיק" כקובץ לא מוצפן.';
  acts.backup = function () {
    if (S().demo) { C.toast('זו דוגמה – אין מה לגבות.'); return; }
    DB.filesSize(S()).then(ask, function () { ask(0); });
  };
  function ask(size) {
    var mb = Math.round(size / 1048576);
    if (size > DB.BACKUP_MAX) { C.sheet('גיבוי מוצפן', '<p class="tr-warn">' + C.esc(TOO_BIG) + '</p><p class="tr-mute">הקבצים: ' + mb + 'MB.</p>'); return; }
    C.form('גיבוי מוצפן', [{ k: 'pass', l: 'סיסמה לקובץ (6 תווים לפחות)', t: 'password', req: true }], function (o) {
      if (o.pass.length < 6) return 'לפחות 6 תווים.';
      C.toast('מכין את הקובץ…');
      DB.exportBackup(S(), o.pass).then(function (str) {
        C.download('tik-refui-' + C.today() + '.tik', new Blob([str], { type: 'application/octet-stream' }));
        put('tr-backup', C.today()); C.used('backup'); C.render();
      }).catch(function (e) {
        C.sheet('הגיבוי לא נשמר', '<p class="tr-warn">' + C.esc(e && e.message === 'too-big' ? TOO_BIG : 'לא הצלחתי להכין את קובץ הגיבוי, כנראה כי הקבצים גדולים מדי לטלפון הזה. אפשר לנסות ממחשב, או "להוריד את כל התיק" בלשונית המסמכים (לא מוצפן).') + '</p>');
      });
    }, { ok: 'לשמור קובץ', intro: '<p class="tr-mute">בלי הסיסמה אי אפשר לפתוח את הקובץ. שומרים אותו במקום בטוח.</p>' + (size > DB.BACKUP_BIG ? '<p class="tr-warn">הקבצים בתיק שוקלים ' + mb + 'MB. בטלפון הגיבוי עלול להיכשל. אם הדף נסגר או שלא ירד קובץ – אין גיבוי: לנסות ממחשב, או "להוריד את כל התיק" בלשונית המסמכים (לא מוצפן).</p>' : '') });
  }
  function restoreError(e) { return e && e.message === 'newer' ? 'הגיבוי נשמר בגרסה חדשה יותר – לרענן את הדף ולנסות שוב.' : 'הסיסמה לא מתאימה, או שזה לא קובץ גיבוי של התיק.'; }
  acts.restore = function (_, el) {
    var f = el.files && el.files[0];
    if (!f) return;
    f.text().then(function (str) {
      C.form('שחזור מגיבוי', [{ k: 'pass', l: 'הסיסמה של הקובץ', t: 'password', req: true }], function (o) {
        var err = document.querySelector('.tr-sheet .tr-err');
        err.textContent = 'פותח…';
        DB.importBackup(str, o.pass).then(function (s) {
          DB.keepPrev().catch(function () { return 0; }).then(function (at) {
            TR.undoAt = at; C.closeSheet(); TR.setState(s); C.save('התיק שוחזר ✓'); C.used('restore');
          });
        }, function (e) { err.textContent = restoreError(e); });
        return false;
      }, { ok: 'לשחזר', intro: '<p class="tr-warn">השחזור מחליף את מה שיש עכשיו בתיק. מסמכים שמחכים לאישור נשארים. שבוע אחרי השחזור אפשר לבטל אותו.</p>' });
    });
  };
  acts.undo_restore = function () {
    if (!window.confirm('להחזיר את התיק כמו שהיה לפני השחזור? מה שנרשם מאז השחזור יימחק.')) return;
    DB.undoRestore().then(function (s) { TR.undoAt = 0; TR.setState(s); C.toast('חזרנו לתיק שלפני השחזור ✓'); C.used('undo_restore'); },
      function () { C.toast('לא הצלחתי לבטל. לרענן את הדף ולנסות שוב.'); });
  };
  acts.wipe = function () {
    if (S().demo) { C.toast('זו דוגמה – אין מה למחוק.'); return; }
    if (window.confirm('למחוק את כל התיק הרפואי מהטלפון הזה? אי אפשר לבטל.') && window.confirm('בטוח? מומלץ לגבות קודם.')) DB.wipe().then(function () { put('tr-backup', ''); put('tr-pin', ''); put('tr-wipe-at', ''); location.reload(); });
  };

  var boot = TR.afterBoot;
  TR.afterBoot = function () { lock(); if (boot) boot(); };
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { TR.hiddenAt = Date.now(); } else if (TR.hiddenAt && Date.now() - TR.hiddenAt > 120000) lock();
  });
})();
