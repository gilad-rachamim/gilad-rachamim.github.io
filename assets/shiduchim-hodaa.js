// הודעה ראשונה (/kelim/shiduchim/hodaa-rishona/): 3 נוסחים לפי 3 דברים מהכרטיס ו-2 על עצמי, ו"איך אומרים לא בכבוד".
// תבניות בלבד, בדפדפן. שום טקסט לא נשלח לשרת.
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_hodaa', { how: how }); }
  var st = { to: 'f', me: 'm', variant: 0, no: 'f' };
  function v(id) { return $(id).value.trim().replace(/[.!?,]+$/, ''); }
  function g(who, m, f) { return who === 'f' ? f : m; }
  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ו' + (/^[א-ת]/.test(a[a.length - 1]) ? '' : '־') + a[a.length - 1]; }

  function build() {
    var name = v('sm-name'), things = [v('sm-a'), v('sm-b'), v('sm-c')].filter(Boolean), mine = [v('sm-d'), v('sm-e')].filter(Boolean), myName = v('sm-my');
    if (!things.length) return null;
    var T = st.to, M = st.me, first = things[0], all = list(things), me = list(mine), n = st.variant % 3;
    var hi = name ? 'היי ' + name : 'היי', sign = myName ? '\n' + myName : '';
    var q = g(T, ['מה הכי מושך אותך בזה?', 'איך זה התחיל אצלך?', 'יש לך סיפור טוב משם?'], ['מה הכי מושך אותך בזה?', 'איך זה התחיל אצלך?', 'יש לך סיפור טוב משם?'])[n];
    var warm = [
      hi + ', נעים מאוד.\nקראתי את הכרטיס שלך, ומה שכתוב על ' + first + ' נגע בי.' + (me ? '\nקצת עליי: ' + me + '.' : '') + '\nאשמח להכיר אם גם לך מתאים. ' + q + sign,
      hi + ' :)\nמשהו בכרטיס שלך גרם לי לחייך, בעיקר ' + first + '.' + (me ? '\nומהצד שלי: ' + me + '.' : '') + '\nמתאים לך להכיר? ' + q + sign,
      hi + ', שבוע טוב.\nהתחברתי למה שקראתי עליך, ובמיוחד ל' + '"' + first + '".' + (me ? '\nעליי בקצרה: ' + me + '.' : '') + '\nאם גם לך זה מרגיש נכון, ' + g(T, 'אשמח לשמוע ממך', 'אשמח לשמוע ממך') + '. ' + q + sign
    ][n];
    var light = [
      hi + '! ראיתי ' + first + ', וידעתי שאני חייב' + g(M, '', 'ת') + ' לשאול: ' + q + (me ? '\n(בתמורה אספר על ' + me + ')' : '') + sign,
      hi + ', שאלה חשובה לפתיחה: ' + first + ' – אהבה ישנה או תגלית חדשה?' + (me ? '\nאצלי זה ' + me + '.' : '') + sign,
      hi + '! יש לנו על מה לדבר: ' + all + '.' + (me ? '\nואני ' + g(M, 'מוסיף', 'מוסיפה') + ' לרשימה: ' + me + '.' : '') + '\nבמה מתחילים?' + sign
    ][n];
    var direct = [
      hi + ', ' + (myName ? 'שמי ' + myName + '. ' : '') + 'קראתי את הכרטיס שלך ואני ' + g(M, 'מעוניין', 'מעוניינת') + ' להכיר לקראת קשר רציני.\nמה שמשך אותי: ' + all + '.' + (me ? '\nעליי: ' + me + '.' : '') + '\nמתאים לך שנדבר?',
      hi + '. פונה אליך כי ראיתי כיוון משותף: ' + all + '.' + (me ? '\nבקצרה עליי: ' + me + '.' : '') + '\nאם מתאים, אפשר להתחיל בשיחה קצרה השבוע.' + sign,
      hi + ', אשמח להכיר. בלטו לי ' + all + '.' + (me ? '\nאצלי: ' + me + '.' : '') + '\n' + g(T, 'תגיד', 'תגידי') + ' אם זה מתאים, ואם לא – הכול בסדר ובהצלחה.' + sign
    ][n];
    return [['חם', warm], ['קליל', light], ['ענייני', direct]];
  }

  function card(title, text, how) {
    var d = document.createElement('div'); d.className = 'sh-msgcard';
    var h = document.createElement('h3'); h.textContent = title; var p = document.createElement('p'); p.textContent = text;
    var row = document.createElement('div'); row.className = 'sh-row';
    var c = document.createElement('button'); c.type = 'button'; c.className = 'btn btn-line btn-sm'; c.textContent = 'להעתיק';
    c.onclick = function () {
      (navigator.clipboard ? navigator.clipboard.writeText(p.textContent) : Promise.reject()).then(function () { c.textContent = 'הועתק ✓'; setTimeout(function () { c.textContent = 'להעתיק'; }, 2000); }).catch(function () { window.prompt('להעתקה:', p.textContent); });
      used(how);
    };
    row.appendChild(c); d.appendChild(h); d.appendChild(p); d.appendChild(row); return d;
  }
  function show() {
    var box = $('sm-out'), r = build(); box.textContent = '';
    if (!r) { var p = document.createElement('p'); p.className = 'sh-msg'; p.textContent = 'כתבו לפחות דבר אחד שמופיע בכרטיס.'; box.appendChild(p); return; }
    r.forEach(function (x) { box.appendChild(card('נוסח ' + x[0], x[1], 'copy')); });
  }

  var NOS = [
    ['אחרי שיחה או הודעות', function (t, m) { return 'היי, תודה על ' + 'השיחה ועל הכנות. חשבתי על זה, ואני מרגיש' + g(m, '', 'ה') + ' שזה לא הכיוון בשבילי. ' + g(t, 'אתה אדם טוב', 'את אדם טוב') + ', ומאחל' + g(m, '', 'ת') + ' לך למצוא בקרוב את הזיווג שלך.'; }],
    ['אחרי פגישה', function (t, m) { return 'היי, תודה על הפגישה ועל הזמן. נעים היה להכיר, ועם זאת לא הרגשתי את החיבור שאני מחפש' + g(m, '', 'ת') + ', ולכן לא אמשיך. בהצלחה רבה ובשורות טובות.'; }],
    ['כשלא מעוניינים מלכתחילה', function (t, m) { return 'היי, תודה שפנית, זה לא מובן מאליו. אני לא מרגיש' + g(m, '', 'ה') + ' שזה מתאים, ו' + g(m, 'מעדיף', 'מעדיפה') + ' לומר בכנות ולא להשאיר אותך ' + g(t, 'ממתין', 'ממתינה') + '. בהצלחה!'; }],
    ['לסיים קשר שנמשך תקופה', function (t, m) { return 'היי, חשוב לי להיות ' + g(m, 'ישר', 'ישרה') + ' איתך. למרות הדברים הטובים שהיו, הגעתי להחלטה לסיים. לא קל לי לכתוב את זה. תודה על כל מה שנתת, ו' + g(t, 'מגיע לך', 'מגיע לך') + ' קשר שלם. אם תרצה' + g(t, '', '') + ' לדבר פעם אחת – ' + 'אני כאן לשיחה.'; }]
  ];
  function showNo() {
    var box = $('sm-no-out'); box.textContent = '';
    NOS.forEach(function (x) {
      var text = x[1](st.no, st.no === 'f' ? 'm' : 'f');
      if (st.no === 'f') text = text.replace('אם תרצה לדבר', 'אם תרצי לדבר');
      box.appendChild(card(x[0], text, 'copy_no'));
    });
  }

  function chips(id, key, then) {
    $(id).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      Array.prototype.forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      st[key] = b.value;
      if (key === 'to') st.me = b.value === 'f' ? 'm' : 'f';
      then();
    });
  }
  chips('sm-to', 'to', show); chips('sm-no', 'no', showNo);
  $('sm-form').addEventListener('submit', function (e) { e.preventDefault(); show(); used('build'); $('sm-out').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  $('sm-more').addEventListener('click', function () { st.variant++; show(); used('variant'); });
  // הדוגמה מוחלפת בלחיצה הראשונה על שדה
  var cleared = false;
  $('sm-form').addEventListener('focusin', function (e) {
    if (cleared || e.target.tagName !== 'INPUT') return; cleared = true;
    Array.prototype.forEach.call(this.querySelectorAll('input'), function (i) { i.placeholder = i.value; i.value = ''; });
  });
  show(); showNo();
})();
