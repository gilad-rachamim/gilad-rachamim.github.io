// מלווה הקשר (/kelim/shiduchim/livui/): סולם שלבים, יומן פגישות, נוסחים מוכנים ודיווח אנונימי.
// כל היומן נשמר רק בטלפון: 'sh-livui' = { stage, log:[{d,h,n}] }. לשרת נשלח רק סוג אירוע (meet_first / meet_continue / engaged).
(function () {
  'use strict';
  var KEY = 'sh-livui', GAP_DAYS = 5;
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_livui', { how: how }); }

  var STAGES = [
    { k: 'hatzaa', n: 'הצעה', do: 'לפני שאומרים כן: מבררים אצל שניים־שלושה אנשים שמכירים באמת, ושואלים על האופי ולא רק על הנתונים.',
      qs: ['מה חשוב לי שיהיה בסיס משותף בינינו?', 'מה אני כבר יודע/ת, ומה עוד חסר לי כדי להסכים להיפגש?', 'מי האדם שאפשר לשאול אותו בכנות?'],
      bad: 'מחליטים לפי תמונה וקו"ח בלבד, או לפי מספר השורות שנכתבו על האדם.', cheer: 'אני פה במעלה הדרך. בירור טוב עכשיו חוסך הרבה עוגמת נפש אחר כך.' },
    { k: 'sicha', n: 'שיחה ראשונה', do: 'שיחת טלפון או הודעות קצרה: להציג את עצמכם, לתאם פגישה, ולא לנסות להכריע שום דבר.',
      qs: ['איך אני רוצה להישמע: חם, ישר ובלי לחץ?', 'מה שתי השאלות הקלות שאשאל?', 'מתי ואיפה נוח לשנינו להיפגש?'],
      bad: 'שיחות ארוכות מאוד לפני שנפגשים, שיוצרות ציפיות ודמיון במקום היכרות.', cheer: 'שיחה קצרה וחמה זה כל מה שצריך. הפגישה היא המקום האמיתי.' },
    { k: 'pgisha1', n: 'פגישה 1', do: 'מקום נעים ושקט, שעה עד שעתיים, שיחה קלילה עם שאלות פתוחות. מקשיבים יותר משמדברים.',
      qs: ['האם היה לי נעים לשבת איתו/ה?', 'האם הרגשתי שאני יכול/ה להיות אני?', 'האם יש בי רצון להכיר עוד?'],
      bad: 'לחקור, או להחליט בחמש הדקות הראשונות. לפעמים ההתרגשות מטשטשת את הרושם.', cheer: 'פגישה ראשונה היא התחלה בלבד. מספיק שהיה נעים.' },
    { k: 'pgisha23', n: 'פגישה 2–3', do: 'עוברים לשאלות עמוקות יותר: איך נראה בית טוב, מה חשוב בחיי היום־יום, איך מתמודדים עם קושי.',
      qs: ['איך נראית אצלנו שבת טובה?', 'על מה לא אוותר, ובמה אני גמיש/ה?', 'איך הוא/היא מתנהג/ת כשמשהו משתבש?'],
      bad: 'להעלים נושא חשוב מחשש שזה יפסול. עדיף לבדוק מוקדם בעדינות.', cheer: 'כנות עדינה עכשיו בונה אמון לשנים.' },
    { k: 'ramaim', n: 'ממשיכים ברצינות', do: 'אומרים בקול מה מרגישים. מתייעצים עם אדם קרוב, ובודקים שהכיוון באמת משותף.',
      qs: ['האם אני רגוע/ה לצידו/ה?', 'האם יש נושא אחד גדול שעוד לא דיברנו עליו?', 'מה היועץ הקרוב שלי רואה מהצד?'],
      bad: 'להמשיך מתוך הרגל או מחשש לפגוע, בלי לשאול את עצמכם אם זה באמת זה.', cheer: 'להגיע לכאן זה לא מובן מאליו. תמשיכו בקצב שלכם.' },
    { k: 'mishpachot', n: 'היכרות משפחות', do: 'מתאמים פגישת הכרות רגועה, מכינים מי מספר מה, ושומרים שגם אתם עדיין מדברים ביניכם.',
      qs: ['מה חשוב לי שהמשפחה שלי תבין עליו/עליה?', 'איך נשמור על הקשר שלנו תוך כדי?', 'מי מהמשפחה יכול להרגיע אותנו?'],
      bad: 'להפוך את המפגש לבחינה למשפחות במקום לחגיגה של השניים.', cheer: 'זה שלב מרגש. נשימה עמוקה, וחיוך.' },
    { k: 'erusin', n: 'אירוסין', do: 'מתחילים לתכנן את האירוע, מחלקים משימות, ומקפידים על זמן איכות מחוץ לתכנונים.',
      qs: ['מה חשוב לשנינו באירוע?', 'איך מחלקים את ההוצאות והמשימות?', 'איך נשמור על שקט כשהלחץ עולה?'],
      bad: 'לתת לתכנון לבלוע את הקשר עצמו.', cheer: 'מזל טוב! שמחים שהיינו חלק קטן מהדרך.' },
    { k: 'chatuna', n: 'חתונה', do: 'מסיימים את ההכנות, מזמינים ומקבלים אישורי הגעה, וזוכרים ליהנות מהיום.',
      qs: ['מה הדבר האחד שחשוב לנו שיקרה ביום הזה?', 'מי יעזור לנו ביום עצמו?', 'איך נקדיש לעצמנו רגע של שקט?'],
      bad: 'להתעסק בפרטים הקטנים עד שמפספסים את השמחה.', cheer: 'עד החופה, ואחריה. אני פה במעלה הדרך.' }
  ];

  var TPL = [
    { t: 'להמשיך – אחרי פגישה שהיתה טובה', x: 'היי [שם], תודה על הפגישה, היה לי נעים מאוד. אשמח להמשיך ולהכיר עוד. מתי נוח לך להיפגש שוב?' },
    { t: 'לסיים בכבוד', x: 'היי [שם], תודה רבה על הזמן ועל הפגישה הנעימה. אחרי מחשבה, אני לא מרגיש/ה שיש בינינו התאמה, ורציתי לומר לך את זה בכנות. מאחל/ת לך הצלחה גדולה ושתמצא/י את מי שמתאים לך.' },
    { t: 'לבקש המלצה מחבר או מעסיק', x: 'היי [שם], אני נפגש/ת בימים אלה עם [כינוי] במסגרת שידוך, ואתה/את מכיר/ה אותו/ה. אשמח אם תוכל/י לספר לי בכנות על האופי שלו/ה, איך הוא/היא מתנהג/ת עם אנשים, ומה הרושם שלך. הכול יישאר בינינו, ואני מודה לך מראש.' },
    { t: 'לבקש מידע משדכן', x: 'שלום [שם השדכן/ית], תודה על ההצעה. לפני שאני מחליט/ה, אשמח לשמוע קצת יותר: על אורח החיים, על האופי ועל מה הוא/היא מחפש/ת. אפשר לדבר בזמן שנוח לך?' },
    { t: 'פרגון לשדכן או לחבר שהציעו', x: 'היי [שם], רציתי להודות לך מכל הלב על ההצעה והמחשבה. זה שינה לנו הרבה. תודה שחשבת עלינו, ושתזכה לשמוח בשמחות שלך.' }
  ];

  function load() { try { var j = JSON.parse(get(KEY) || 'null'); if (j && j.log) return j; } catch (e) {} return { stage: 'hatzaa', log: [] }; }
  var st = load();
  function save() { set(KEY, JSON.stringify(st)); }
  function copy(text, btn) {
    var old = btn.textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () {
      btn.textContent = 'הועתק ✓'; setTimeout(function () { btn.textContent = old; }, 2500);
    }).catch(function () { window.prompt('להעתקה:', text); });
  }

  // ---------- סולם שלבים ----------
  function stageBtns() {
    var box = $('lv-stages'); box.textContent = '';
    STAGES.forEach(function (s) {
      var b = el('button', '', s.n); b.type = 'button'; b.setAttribute('aria-pressed', s.k === st.stage ? 'true' : 'false');
      b.onclick = function () { st.stage = s.k; save(); stageBtns(); card(); used('stage'); };
      box.appendChild(b);
    });
  }
  function card() {
    var s = STAGES.filter(function (x) { return x.k === st.stage; })[0], c = $('lv-card'); c.textContent = '';
    c.appendChild(el('h3', '', s.n));
    c.appendChild(el('p', '', 'מה לעשות עכשיו: ' + s.do));
    c.appendChild(el('p', '', '3 שאלות לחשוב עליהן:'));
    var ul = el('ul', 'sh-q'); s.qs.forEach(function (q) { ul.appendChild(el('li', '', q)); }); c.appendChild(ul);
    c.appendChild(el('p', '', 'טעות נפוצה: ' + s.bad));
    c.appendChild(el('p', '', s.cheer));
  }

  // ---------- יומן ----------
  function dayDiff(iso) { var a = new Date(iso + 'T00:00:00'), b = new Date(); b.setHours(0, 0, 0, 0); return Math.round((b - a) / 86400000); }
  function nudge() {
    var n = $('lv-nudge'); n.textContent = ''; n.hidden = true;
    if (!st.log.length) return;
    var last = st.log[0];
    if (last.h === 'לא מתאים' || !last.d) return;
    var gap = dayDiff(last.d);
    if (gap >= GAP_DAYS) {
      n.hidden = false;
      n.appendChild(el('b', '', 'עברו ' + gap + ' ימים מהפגישה האחרונה. להמשיך או לסגור בכבוד?'));
      var row = el('div', 'sh-row'); row.style.marginTop = '.6rem';
      [[0, 'להעתיק נוסח להמשך'], [1, 'להעתיק נוסח לסיום בכבוד']].forEach(function (p) {
        var b = el('button', 'btn btn-line btn-sm', p[1]); b.type = 'button'; b.onclick = function () { copy(TPL[p[0]].x, b); used('nudge_copy'); }; row.appendChild(b);
      });
      n.appendChild(row);
    }
  }
  function list() {
    var ol = $('lv-list'); ol.textContent = '';
    st.log.forEach(function (e, i) {
      var li = el('li'); li.appendChild(el('b', '', (e.d || '') + (e.h ? ' · ' + e.h : '')));
      li.appendChild(document.createTextNode(e.n || ''));
      var del = el('button', 'sh-link', 'למחוק'); del.type = 'button'; del.onclick = function () { st.log.splice(i, 1); save(); list(); nudge(); };
      li.appendChild(del); ol.appendChild(li);
    });
  }
  var form = $('lv-form');
  form.elements.date.value = new Date().toISOString().slice(0, 10);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = form.elements.date.value, h = form.elements.how.value, n = form.elements.note.value.trim();
    if (!d || (!h && !n)) { $('lv-msg').textContent = 'בחרו תאריך, ולפחות איך היה או כמה מילים.'; $('lv-msg').className = 'sh-msg err'; return; }
    st.log.unshift({ d: d, h: h, n: n }); st.log.sort(function (a, b) { return a.d < b.d ? 1 : -1; }); save(); list(); nudge();
    form.elements.note.value = ''; form.elements.how.value = '';
    $('lv-msg').textContent = 'נשמר בטלפון שלכם.'; $('lv-msg').className = 'sh-msg'; used('log');
  });

  // ---------- נוסחים ----------
  var tpl = $('lv-tpl');
  TPL.forEach(function (t) {
    var c = el('div', 'sh-msgcard'); c.style.marginBottom = '.7rem';
    c.appendChild(el('h3', '', t.t)); c.appendChild(el('p', '', t.x));
    var b = el('button', 'btn btn-line btn-sm', 'להעתיק'); b.type = 'button'; b.onclick = function () { copy(t.x, b); used('tpl'); };
    c.appendChild(b); tpl.appendChild(c);
  });

  // ---------- דיווח אנונימי ----------
  var reps = document.querySelectorAll('[data-rep]');
  Array.prototype.forEach.call(reps, function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-rep');
      if (window.shEv) window.shEv(t, true);
      $('lv-rep-msg').textContent = 'תודה! נספר בלי שם ובלי פרטים.';
      if (t === 'engaged') { $('lv-mazal').hidden = false; set('sh-engaged', '1'); $('lv-mazal').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      used('report_' + t);
    });
  });
  if (get('sh-engaged')) $('lv-mazal').hidden = false;

  // ---------- פנייה במייל: משתמשים בקישור המייל שכבר קיים בתחתית האתר ----------
  var m = document.querySelector('footer a[href^="mailto:"]') || document.querySelector('a[href^="mailto:"]');
  if (m) $('lv-mail').href = m.getAttribute('href').split('?')[0] + '?subject=' + encodeURIComponent('מלווה הקשר – קשר לחיים');

  stageBtns(); card(); list(); nudge();
})();
