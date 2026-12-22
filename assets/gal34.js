// גל 34: מזלות (מזל לפי תאריך + מסר יומי לשעשוע) ומחשבון מחזור. הכול במכשיר, בלי שרת.
(function () {
  'use strict';
  var box = document.querySelector('[data-g34]');
  if (!box) return;
  var kind = box.getAttribute('data-g34');
  var $ = function (s) { return box.querySelector(s); };
  var done = {};
  function used(a) { if (done[a]) return; done[a] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool'), { action: a }); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function D(y, m, d) { return new Date(y, m, d, 12); }
  function add(d, n) { return D(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function parse(v) { var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return p ? D(+p[1], p[2] - 1, +p[3]) : null; }
  function iso(d) { function p(n) { return (n < 10 ? '0' : '') + n; } return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function g(d) { return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  var WD = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  var today = (function () { var t = new Date(); return D(t.getFullYear(), t.getMonth(), t.getDate()); })();

  /* ---------- מזלות ---------- */
  var S = [
    ['tale', 'טלה', 321], ['shor', 'שור', 420], ['teomim', 'תאומים', 521], ['sartan', 'סרטן', 621],
    ['aryeh', 'אריה', 723], ['betula', 'בתולה', 823], ['moznayim', 'מאזניים', 923], ['akrav', 'עקרב', 1023],
    ['keshet', 'קשת', 1122], ['gdi', 'גדי', 1222], ['dli', 'דלי', 120], ['dagim', 'דגים', 219]];
  function western(d) {
    var v = (d.getMonth() + 1) * 100 + d.getDate(), best = 9;
    var order = [10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    order.forEach(function (i) { if (v >= S[i][2]) best = i; });
    return best;
  }
  var HM = { nisan: [0, 'ניסן'], iyar: [1, 'אייר'], sivan: [2, 'סיוון'], tamuz: [3, 'תמוז'], av: [4, 'אב'], elul: [5, 'אלול'], tishri: [6, 'תשרי'], tishrei: [6, 'תשרי'], heshvan: [7, 'חשוון'], cheshvan: [7, 'חשוון'], kislev: [8, 'כסלו'], tevet: [9, 'טבת'], shevat: [10, 'שבט'], adar: [11, 'אדר'], 'adar i': [11, 'אדר א׳'], 'adar ii': [11, 'אדר ב׳'] };
  function hebrew(d) {
    try {
      var o = {};
      new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long' }).formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
      var m = HM[(o.month || '').toLowerCase()];
      return m ? { i: m[0], month: m[1], day: +o.day } : null;
    } catch (e) { return null; }
  }
  var MSG = {
    'להיום': ['בחרו דבר קטן שנדחה זמן רב, וסגרו אותו בשמחה.', 'התחילו בצעד אחד, לא צריך תוכנית מושלמת.', 'הקשיבו היום קצת יותר ממה שאתם מדברים.', 'עצרו לרגע והודו על דבר טוב אחד.', 'סדרו פינה אחת קטנה, וזה יעשה סדר גם בראש.', 'בחרו את הדבר החשוב, ועל השאר תהיו רגועים.', 'עזרו למישהו בדבר קטן, זה מאיר גם את היום שלכם.', 'כשמשהו נראה מסובך, פרקו אותו לצעדים קטנים.', 'צאו לאוויר, נשמו עמוק והתבוננו בבריאה.', 'דברו עם עצמכם בעין טובה, כמו עם חבר אהוב.', 'שאלה אחת ישרה יכולה להסיר הרבה בלבול.', 'תנו לגוף מנוחה הלילה, זו גם מצווה של שמירת הנפש.'],
    'ביחסים': ['שאלו מישהו קרוב מה שלומו, והמתינו לתשובה.', 'מחווה פשוטה ומהלב שווה מאוד.', 'הקדישו זמן בלי טלפון למי שאתם אוהבים.', 'אמרו תודה על דבר שנראה מובן מאליו.', 'אם משהו מציק, אמרו אותו ברוך ובכבוד.', 'פתחו את הבוקר בחיוך, הוא עובר הלאה.', 'התקשרו לחבר שלא דיברתם איתו מזמן.', 'דונו לכף זכות לפני שמסיקים.', 'שבו יחד לארוחה, ולו קצרה.', 'שבחו מישהו בפני אחרים.', 'פייסו מוקדם, ויתור קטן שומר על הקשר.'],
    'בעבודה ובפרנסה': ['התחילו במשימה הקשה, ואחריה הלב קל.', 'לפני קנייה גדולה, ישנו עליה לילה.', 'עדכנו בקצרה את מי שמחכה לכם.', 'בדקו עוד פעם אחת לפני ששולחים.', 'בקשו עזרה ממי שמבין, זו לא חולשה.', 'כתבו שלושה דברים להיום, וזה מספיק.', 'עשו את ההשתדלות ביושר, והפקידו את התוצאה בידי ה׳.', 'למדו היום דבר אחד חדש.', 'הפרישו משהו קטן לצדקה.', 'תאמו ציפיות לפני שמתחילים יחד.', 'חצי שעה מרוכזת מקדמת הרבה.']
  };
  var CHIZUK = ['״איזהו עשיר? השמח בחלקו״ (אבות ד, א)', '״והוי דן את כל האדם לכף זכות״ (אבות א, ו)', '״והוי מקבל את כל האדם בסבר פנים יפות״ (אבות א, טו)', '״אמור מעט ועשה הרבה״ (אבות א, טו)', '״לא עליך המלאכה לגמור, ולא אתה בן חורין ליבטל ממנה״ (אבות ב, טז)', '״ואם לא עכשיו, אימתי?״ (אבות א, יד)', '״איזהו חכם? הלומד מכל אדם״ (אבות ד, א)', '״מצוה גוררת מצוה״ (אבות ד, ב)', '״ואהבת לרעך כמוך״ (ויקרא יט, יח)', '״עבדו את ה׳ בשמחה״ (תהילים ק, ב)', '״טוב ה׳ לכל ורחמיו על כל מעשיו״ (תהילים קמה, ט)', '״קוה אל ה׳, חזק ויאמץ לבך״ (תהילים כז, יד)'];
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function daily(i, out, offset) {
    var day = add(today, offset || 0), k = iso(day) + '|' + S[i][0];
    out.textContent = '';
    out.appendChild(el('h3', null, 'חיזוק יומי למזל ' + S[i][1] + ' · יום ' + WD[day.getDay()] + ' ' + g(day)));
    Object.keys(MSG).forEach(function (cat) {
      var p = el('p'); p.appendChild(el('b', null, cat + ': ')); p.appendChild(document.createTextNode(MSG[cat][hash(k + cat) % MSG[cat].length])); out.appendChild(p);
    });
    var q = el('p'); q.appendChild(el('b', null, 'מילה לחיזוק: ')); q.appendChild(document.createTextNode(CHIZUK[hash(k + 'chizuk') % CHIZUK.length])); out.appendChild(q);
    out.appendChild(el('p', 'g34-fun', 'לא תחזית אלא חיזוק. הבחירה הטובה בידיים שלכם, ו״אין מזל לישראל״.'));
  }
  if (kind === 'sign') {
    var si = +box.getAttribute('data-sign'), off = 0, dout = $('[data-daily]');
    daily(si, dout, 0);
    $('[data-next]').addEventListener('click', function () { used('tomorrow'); off = off ? 0 : 1; daily(si, dout, off); this.textContent = off ? 'חזרה לחיזוק של היום' : 'החיזוק של מחר'; });
  }
  if (kind === 'hub') {
    var res = $('[data-res]'), dbox = $('[data-daily]'), sel = $('[data-pick]');
    var show = function (click) {
      var d = parse($('[data-date]').value);
      res.textContent = '';
      if (!d || d.getFullYear() < 1900 || d > add(today, 1)) { res.appendChild(el('p', null, 'בחרו תאריך לידה בין 1900 להיום.')); return; }
      var w = western(d), h = hebrew($('[data-night]').checked ? add(d, 1) : d);
      res.appendChild(el('div', 'g34-big', 'המזל לפי התאריך הלועזי: ' + S[w][1]));
      var a = el('a', 'gold', 'כל התכונות של מזל ' + S[w][1]); a.href = '/kelim/chashiva/mazalot/' + S[w][0] + '/'; res.appendChild(a);
      if (h) {
        res.appendChild(el('div', 'g34-big', 'המזל לפי התאריך העברי: ' + S[h.i][1]));
        res.appendChild(el('p', null, 'נולדתם בחודש ' + h.month + '. ' + (h.i === w ? 'שני החשבונות מסכימים.' : 'כאן שני החשבונות שונים, וזה קורה הרבה.')));
        if (h.i !== w) { var b = el('a', 'gold', 'כל התכונות של מזל ' + S[h.i][1]); b.href = '/kelim/chashiva/mazalot/' + S[h.i][0] + '/'; res.appendChild(b); }
      }
      var v = (d.getMonth() + 1) * 100 + d.getDate();
      if (S.some(function (s) { return Math.abs(v - s[2]) <= 1; })) res.appendChild(el('p', 'g34-fun', 'נולדתם בדיוק בגבול בין שני מזלות. השעה והשנה יכולות להזיז את הגבול ביום.'));
      sel.value = String(w); daily(w, dbox, 0);
      if (click) { used('sign'); res.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    };
    $('[data-go]').addEventListener('click', function () { show(true); });
    sel.addEventListener('change', function () { used('pick'); daily(+sel.value, dbox, 0); });
    show(false);
  }

  /* ---------- מחשבון מחזור ---------- */
  if (kind === 'machzor') {
    var KEY = 'mz1', out = $('[data-res]');
    var calc = function (st) {
      var L = parse(st.d), c = +st.c, len = +st.len;
      if (!L || L > today) return { err: 'בחרי את היום הראשון של הווסת האחרונה (לא תאריך עתידי).' };
      if (!(c >= 21 && c <= 45)) return { err: 'אורך מחזור בין 21 ל-45 ימים.' };
      if (!(len >= 2 && len <= 10)) return { err: 'אורך הדימום בין 2 ל-10 ימים.' };
      var rows = [], n = Math.max(1, Math.ceil((today - L) / 864e5 / c));
      for (var k = n; k < n + 6; k++) { var s = add(L, k * c); rows.push({ s: s, e: add(s, len - 1), ov: add(s, c - 14) }); }
      var expected = add(L, c), late = Math.round((today - expected) / 864e5);
      return { L: L, c: c, len: len, rows: rows, late: late };
    };
    var render = function (st, example) {
      var r = calc(st); out.textContent = '';
      if (r.err) { out.appendChild(el('p', null, r.err)); return; }
      if (example) out.appendChild(el('p', 'g34-fun', 'דוגמה: וסת לפני שבועיים, מחזור של 28 ימים. הכניסי את התאריך שלך.'));
      var next = r.rows[0].s, left = Math.round((next - today) / 864e5);
      out.appendChild(el('div', 'g34-big', 'הווסת הבאה: ' + g(next) + ' (יום ' + WD[next.getDay()] + ')'));
      out.appendChild(el('p', null, left === 0 ? 'זה היום.' : left === 1 ? 'מחר.' : 'בעוד ' + left + ' ימים.'));
      if (r.late > 0 && r.late < r.c) out.appendChild(el('p', null, 'שימי לב: לפי התאריך שהזנת הייתה צפויה וסת ב-' + g(add(r.L, r.c)) + ', לפני ' + r.late + (r.late === 1 ? ' יום' : ' ימים') + '. אם היא הגיעה, עדכני את התאריך. אם לא הגיעה ויש אפשרות להריון, כדאי לעשות בדיקה. התאריכים למטה נכונים רק אם היא הגיעה בזמן.'));
      var cur = add(next, -r.c), ov = add(cur, r.c - 14);
      out.appendChild(el('p', null, 'ביוץ משוער במחזור הנוכחי: ' + g(ov) + '. ימי פוריות בערך מ-' + g(add(ov, -5)) + ' עד ' + g(add(ov, 1)) + '.'));
      var t = el('table'), h = el('tr');
      ['מתחילה', 'מסתיימת', 'ביוץ משוער'].forEach(function (x) { h.appendChild(el('th', null, x)); }); t.appendChild(h);
      r.rows.forEach(function (row) { var tr = el('tr'); [row.s, row.e, row.ov].forEach(function (d) { tr.appendChild(el('td', null, g(d))); }); t.appendChild(tr); });
      out.appendChild(t);
      out.appendChild(el('p', 'g34-fun', 'הערכה בלבד, לא אמצעי מניעה ולא תחליף לרופאה.'));
    };
    var fld = function (n) { return $('[data-' + n + ']'); };
    $('[data-go]').addEventListener('click', function () {
      var st = { d: fld('date').value, c: fld('cycle').value, len: fld('len').value };
      if (!calc(st).err) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
      render(st); used('calc'); out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    var sv; try { sv = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (sv && sv.d) { fld('date').value = sv.d; fld('cycle').value = sv.c; fld('len').value = sv.len; render(sv); }
    else render({ d: iso(add(today, -14)), c: 28, len: 5 }, true);
  }
})();
