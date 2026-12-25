/* תקציב קלוריות שבועי: יותר בשבת ובחג, פחות בחול, אותו סך שבועי, ובלי לרדת מהמינימום הבטוח.
   אותה נוסחה כמו ב-briut-cheshbon.js (מיפלין-סנט ג'ור). הכול בדפדפן. */
(function (root) {
  'use strict';
  function r10(x) { return Math.round(x / 10) * 10; }
  // o: {sex,age,h,w,act,goal:'keep'|'lose'|'gain',extra,chag}
  function plan(o) {
    if (!(o.age >= 18 && o.age < 100 && o.h > 120 && o.h < 230 && o.w > 35 && o.w < 300)) return null;
    var tdee = (10 * o.w + 6.25 * o.h - 5 * o.age + (o.sex === 'f' ? -161 : 5)) * o.act;
    var min = o.sex === 'f' ? 1200 : 1500;
    var day = r10(Math.max(min, o.goal === 'lose' ? tdee - 500 : o.goal === 'gain' ? tdee + 300 : tdee));
    var n = 1 + Math.max(0, Math.min(3, Math.round(o.chag || 0)));
    var want = Math.max(0, Math.min(1500, r10(o.extra || 0)));
    // התוספת המרבית שעוד משאירה את ימי החול מעל המינימום (מעוגל כלפי מטה לעשרות)
    var max = Math.floor((day - min) * (7 - n) / n / 10) * 10;
    var extra = Math.min(want, max);
    var special = day + extra;
    var chol = Math.max(min, r10((day * 7 - special * n) / (7 - n)));
    return { day: day, week: day * 7, min: min, n: n, special: special, chol: chol, extra: extra, cut: extra < want };
  }
  // חלוקת יום שבת או חג לסעודות (דוגמה בלבד)
  function meals(total) {
    var p = [['סעודת הלילה', 0.35], ['סעודת הבוקר/הצהריים', 0.35], ['סעודה שלישית', 0.2], ['קידוש ונשנושים', 0.1]];
    var used = 0;
    return p.map(function (x, i) { var v = i === p.length - 1 ? total - used : r10(total * x[1]); used += v; return [x[0], v]; });
  }

  if (typeof module === 'object' && module.exports) { module.exports = { plan: plan, meals: meals }; return; }

  var $ = function (id) { return document.getElementById(id); };
  var out = $('ks-res'), H = root.HKResult;
  if (!out || !$('kl-sex')) return;
  function num(id) { var v = parseFloat(String($(id).value).replace(',', '.')); return isFinite(v) ? v : NaN; }
  function f(x) { return x.toLocaleString('he-IL'); }
  var IDS = ['ks-goal', 'ks-extra', 'ks-chag'], KEY = 'briut-kaloriot-shavua';
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) IDS.forEach(function (i) { if (sv[i] != null) $(i).value = sv[i]; }); } catch (e) {}

  var last = null;
  function draw() {
    var p = plan({ sex: $('kl-sex').value, age: num('kl-age'), h: num('kl-h'), w: num('kl-w'), act: num('kl-act'),
      goal: $('ks-goal').value, extra: num('ks-extra') || 0, chag: num('ks-chag') });
    last = p;
    if (!p) { out.innerHTML = '<p class="note">כתבו למעלה גיל (מ-18), גובה ומשקל, והתקציב השבועי יופיע כאן.</p>'; $('ks-bar').textContent = ''; return; }
    var names = p.n > 1 ? 'שבת וכל יום חג' : 'שבת';
    out.innerHTML = '<div style="border:1px solid var(--line);background:var(--bg-2);border-radius:14px;padding:.9rem 1rem;margin-top:.8rem;color:var(--body)">' +
      '<p style="margin:0">ביום חול: <strong style="color:var(--parchment);font-size:1.3rem">' + f(p.chol) + '</strong> קלוריות (' + (7 - p.n) + ' ימים)</p>' +
      '<p style="margin:.3rem 0">ב' + names + ': <strong style="color:var(--parchment);font-size:1.3rem">' + f(p.special) + '</strong> קלוריות (' + (p.n > 1 ? p.n + ' ימים' : 'יום אחד') + ')</p>' +
      '<p style="margin:0">סך הכול בשבוע: בערך ' + f(p.week) + ' – כמו ' + f(p.day) + ' בכל יום.</p>' +
      (p.cut ? '<p style="margin:.5rem 0 0"><strong>' + (p.extra ? 'הקטנו את התוספת ל-' + f(p.extra) : 'אין כאן מקום לתוספת') + '</strong>, כדי שימי החול לא יירדו מתחת ל-' + f(p.min) + ' קלוריות.' + (p.extra ? '' : ' כדאי לדבר עם דיאטנית.') + '</p>' : '') +
      '<h3 style="margin:.8rem 0 .3rem;font-family:var(--serif);color:var(--parchment)">דוגמה לחלוקה של יום שבת או חג</h3><ul style="margin:0;padding-inline-start:1.2rem;line-height:1.8">' +
      meals(p.special).map(function (m) { return '<li>' + m[0] + ': בערך ' + f(m[1]) + '</li>'; }).join('') + '</ul></div>';
    if (H) H.bar($('ks-bar'), {
      id: 'kaloriot-shavua', tool: 'briut_kaloriot', title: 'תקציב הקלוריות השבועי שלי', text: text,
      sheet: function () { var d = document.createElement('div'); d.style.whiteSpace = 'pre-line'; d.textContent = text(); return d; }
    });
  }
  function text() {
    var p = last;
    return 'תקציב הקלוריות השבועי שלי\nיום חול: ' + f(p.chol) + ' (' + (7 - p.n) + ' ימים)\nשבת וחג: ' + f(p.special) + ' (' + p.n + ')\nבשבוע: בערך ' + f(p.week) +
      '\n' + meals(p.special).map(function (m) { return m[0] + ': ' + f(m[1]); }).join('\n') + '\nהערכה בלבד, לא ייעוץ רפואי.\nhttps://hakelim.com/kelim/briut/kaloriot/';
  }
  function change() {
    draw();
    try { var o = {}; IDS.forEach(function (i) { o[i] = $(i).value; }); localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  }
  IDS.forEach(function (i) { $(i).addEventListener('input', change); });
  ['kl-sex', 'kl-age', 'kl-h', 'kl-w', 'kl-act'].forEach(function (i) { $(i).addEventListener('input', draw); });
  draw();
})(typeof window !== 'undefined' ? window : this);
