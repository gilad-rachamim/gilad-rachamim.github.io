// תעודת סיום תהילים: נקרא מסוף set(d) ב-tehillim.js. שיתוף והדפסה דרך HKResult. שום דבר לא נשלח לשרת.
(function (root) {
  'use strict';
  var PAGE = 'hakelim.com/kodesh/tehillim/';
  var UNITS = { perek: 'פרקים', yom: 'ימים', sefer: 'ספרים' };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  // שמות בלי כפילויות, לפי סדר ההופעה
  function uniq(list) {
    var seen = Object.create(null), out = [];
    list.forEach(function (n) { n = String(n || '').trim(); if (n && !seen[n]) { seen[n] = 1; out.push(n); } });
    return out;
  }

  function data(S, title) {
    var w = S.w || {}, done = S.total > 0 && S.done >= S.total;
    // משתתפים: מי שלקח ואצלו כבר סומן "קראתי"
    var readers = uniq(Object.keys(w).filter(function (k) { return !S.s || S.s.charAt(Number(k)) === '2'; }).map(function (k) { return w[k]; }));
    return {
      done: done,
      head: done ? 'תעודת סיום' : 'בדרך לסיום',
      title: 'סיום תהילים ' + title.full,
      prog: done
        ? 'ספר התהילים הושלם' + (S.r > 1 ? ' ' + S.r + ' פעמים' : '') + ': ' + S.total + ' ' + (UNITS[S.m.mo] || 'חלקים') + ' נקראו.'
        : 'נקראו ' + S.done + ' מתוך ' + S.total + ' ' + (UNITS[S.m.mo] || 'חלקים') + '. נשארו ' + (S.total - S.done) + '.',
      readers: readers,
      deeds: S.m.ch ? S.cn || 0 : 0,
      givers: S.m.ch ? uniq((S.cl || []).map(function (x) { return x[1]; })) : []
    };
  }

  function lines(c) {
    var l = [c.prog];
    if (c.readers.length) l.push((c.done ? 'בהשתתפות: ' : 'כבר קראו: ') + c.readers.join(', '));
    if (c.deeds) l.push('מעשים טובים שנלקחו: ' + c.deeds + (c.givers.length ? ' (בין המקבלים: ' + c.givers.join(', ') + ')' : ''));
    if (c.done) l.push('תזכו למצוות!');
    return l;
  }

  function text(c, url) {
    return ['📖 *' + c.head + '*', c.title, ''].concat(lines(c), ['', url || 'https://' + PAGE]).join('\n');
  }

  function sheet(c, date) {
    return '<div style="text-align:center;border:3px double #999;padding:30px 24px">' +
      '<p>בס"ד</p><h1>' + esc(c.head) + '</h1><p style="font-size:17pt"><b>' + esc(c.title) + '</b></p>' +
      lines(c).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') +
      '<p style="font-size:10pt">' + (date ? 'הופקה בתאריך ' + esc(date) + ' · ' : '') + PAGE + '</p></div>';
  }

  var last = null, cur = null, url = '';
  function render(S, title, link) {
    var doc = root.document, host = doc && doc.getElementById('ts-teuda');
    if (!host || !S || !S.total) return;
    var c = data(S, title);
    url = link || '';
    var sig = JSON.stringify(c);
    if (sig === last) return; // הרענון כל כמה שניות לא בונה מחדש את הכפתורים
    var opened = c.done && (!cur || !cur.done);
    last = sig; cur = c;
    host.hidden = false;
    if (opened) host.open = true;
    doc.getElementById('ts-teuda-h').textContent = c.head;
    doc.getElementById('ts-teuda-body').innerHTML = '<p><b>' + esc(c.title) + '</b></p>' +
      lines(c).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('');
    if (root.HKResult) root.HKResult.bar(doc.getElementById('ts-teuda-tools'), {
      id: 'tehillim-teuda', tool: 'tehillim_siyum', title: c.head + ' · ' + c.title,
      text: function () { return text(cur, url); },
      sheet: function () { return sheet(cur, new Date().toLocaleDateString('he-IL')); }
    });
  }

  var api = { data: data, text: text, sheet: sheet, render: render };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.TehillimTeuda = api;
})(typeof window !== 'undefined' ? window : this);
