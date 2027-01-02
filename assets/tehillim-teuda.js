// תעודת סיום תהילים: נקרא מסוף set(d) ב-tehillim.js. שיתוף והדפסה דרך HKResult. שום דבר לא נשלח לשרת.
(function (root) {
  'use strict';
  // המילים לפי <html lang>; בעברית (וכשאין מסמך) הכול כמו שהיה
  var LANG = ((root.document && root.document.documentElement && root.document.documentElement.lang) || 'he').slice(0, 2);
  var L = {
    he: { page: 'hakelim.com/kodesh/tehillim/', loc: 'he-IL', top: 'בס"ד', done: 'תעודת סיום', going: 'בדרך לסיום', name: 'סיום תהילים ',
      full: function (r, n, mo) { return 'ספר התהילים הושלם' + (r > 1 ? ' ' + r + ' פעמים' : '') + ': ' + n + ' ' + ({ perek: 'פרקים', yom: 'ימים', sefer: 'ספרים' }[mo] || 'חלקים') + ' נקראו.'; },
      part: function (d, n, mo) { return 'נקראו ' + d + ' מתוך ' + n + ' ' + ({ perek: 'פרקים', yom: 'ימים', sefer: 'ספרים' }[mo] || 'חלקים') + '. נשארו ' + (n - d) + '.'; },
      withDone: 'בהשתתפות: ', already: 'כבר קראו: ', deeds: 'מעשים טובים שנלקחו: ', among: ' (בין המקבלים: ', bless: 'תזכו למצוות!', made: 'הופקה בתאריך ' },
    en: { page: 'hakelim.com/kodesh/tehillim/en/', loc: 'en-GB', top: 'B"H', done: 'Certificate of completion', going: 'On the way to completion', name: 'Tehillim completion ',
      full: function (r, n, mo) { return 'The Book of Tehillim is complete' + (r > 1 ? ' ' + r + ' times' : '') + ': ' + n + ' ' + ({ perek: 'chapters', yom: 'daily portions', sefer: 'books' }[mo] || 'parts') + ' were read.'; },
      part: function (d, n, mo) { return d + ' of ' + n + ' ' + ({ perek: 'chapters', yom: 'daily portions', sefer: 'books' }[mo] || 'parts') + ' read. ' + (n - d) + ' left.'; },
      withDone: 'With the participation of: ', already: 'Already read by: ', deeds: 'Good deeds taken on: ', among: ' (including: ', bless: 'May you merit many mitzvot!', made: 'Created on ' },
    ru: { page: 'hakelim.com/kodesh/tehillim/ru/', loc: 'ru-RU', top: 'Б-д', done: 'Свидетельство о сиюме', going: 'На пути к сиюму', name: 'Сиюм Теилим: ',
      full: function (r, n, mo) { return 'Книга Теилим завершена' + (r > 1 ? ' ' + r + ' раз(а)' : '') + '. Прочитано ' + ({ perek: 'псалмов', yom: 'дневных частей', sefer: 'книг' }[mo] || 'частей') + ': ' + n + '.'; },
      part: function (d, n, mo) { return 'Прочитано ' + ({ perek: 'псалмов', yom: 'дневных частей', sefer: 'книг' }[mo] || 'частей') + ': ' + d + ' из ' + n + '. Осталось: ' + (n - d) + '.'; },
      withDone: 'Участвовали: ', already: 'Уже прочитали: ', deeds: 'Взято добрых дел: ', among: ' (среди взявших: ', bless: 'Да удостоитесь вы мицвот!', made: 'Составлено ' }
  };
  var T = L[LANG] || L.he;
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
      head: done ? T.done : T.going,
      title: T.name + title.full,
      prog: done ? T.full(S.r, S.total, S.m.mo) : T.part(S.done, S.total, S.m.mo),
      readers: readers,
      deeds: S.m.ch ? S.cn || 0 : 0,
      givers: S.m.ch ? uniq((S.cl || []).map(function (x) { return x[1]; })) : []
    };
  }

  function lines(c) {
    var l = [c.prog];
    if (c.readers.length) l.push((c.done ? T.withDone : T.already) + c.readers.join(', '));
    if (c.deeds) l.push(T.deeds + c.deeds + (c.givers.length ? T.among + c.givers.join(', ') + ')' : ''));
    if (c.done) l.push(T.bless);
    return l;
  }

  function text(c, url) {
    return ['📖 *' + c.head + '*', c.title, ''].concat(lines(c), ['', url || 'https://' + T.page]).join('\n');
  }

  function sheet(c, date) {
    return '<div style="text-align:center;border:3px double #999;padding:30px 24px">' +
      '<p>' + T.top + '</p><h1>' + esc(c.head) + '</h1><p style="font-size:17pt"><b>' + esc(c.title) + '</b></p>' +
      lines(c).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') +
      '<p style="font-size:10pt">' + (date ? T.made + esc(date) + ' · ' : '') + T.page + '</p></div>';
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
      sheet: function () { return sheet(cur, new Date().toLocaleDateString(T.loc)); }
    });
  }

  var api = { data: data, text: text, sheet: sheet, render: render };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.TehillimTeuda = api;
})(typeof window !== 'undefined' ? window : this);
