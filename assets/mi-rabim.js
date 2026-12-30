/* בדיקת כמה מספרים בבת אחת (בדף "מי התקשר"). משתמש ב-MI.check; החשודים למעלה. שום דבר לא נשמר ולא נשלח. */
(function (root) {
  'use strict';
  var LANG = (typeof document !== 'undefined' && document.documentElement.lang || 'he').slice(0, 2);
  var PAGE = 'https://hakelim.com/kelim/machshev/mi-mitkasher/';
  var STR = {
    he: { spam: '🚫 סימנתם כספאם', bad: '🚫 חשד גבוה', warn: '⚠️ להיזהר', ok: 'בלי סימני אזהרה', thNum: 'מספר', thCheck: 'בדיקה',
      times: function (n) { return n + ' פעמים'; }, known: '✓ מוכר',
      none: 'לא מצאנו מספרים. מדביקים מספרים מלאים (9 עד 15 ספרות), אחד בכל שורה או מתוך יומן השיחות.',
      head: function (all, sus) { return 'נבדקו ' + (all === 1 ? 'מספר אחד' : all + ' מספרים') + ', ' + (sus ? 'מהם לשים לב ל-' + sus : 'בלי סימני אזהרה'); },
      also: 'גם מספר בלי סימני אזהרה יכול להיות עוקץ.', title: 'בדיקת מספרים', marked: 'סומן כספאם', tryIt: 'בדקו גם אתם, בחינם: ' },
    en: { spam: '🚫 You marked it as spam', bad: '🚫 Strong suspicion', warn: '⚠️ Be careful', ok: 'No warning signs', thNum: 'Number', thCheck: 'Check',
      times: function (n) { return n + ' times'; }, known: '✓ Known',
      none: 'We found no numbers. Paste full numbers (9 to 15 digits), one per line or straight from the call log.',
      head: function (all, sus) { return 'Checked ' + (all === 1 ? 'one number' : all + ' numbers') + ', ' + (sus ? sus + ' to watch out for' : 'no warning signs'); },
      also: 'Even a number with no warning signs can be a scam.', title: 'Number check', marked: 'marked as spam', tryIt: 'Check yours too, free: ' },
    fr: { spam: '🚫 Marqué par vous comme spam', bad: '🚫 Très suspect', warn: '⚠️ Méfiance', ok: 'Aucun signe d’alerte', thNum: 'Numéro', thCheck: 'Vérification',
      times: function (n) { return n + ' fois'; }, known: '✓ Connu',
      none: 'Aucun numéro trouvé. Collez des numéros complets (9 à 15 chiffres), un par ligne ou tels qu’ils sont dans le journal d’appels.',
      head: function (all, sus) { return (all === 1 ? 'Un numéro vérifié' : all + ' numéros vérifiés') + ', ' + (sus ? 'dont ' + sus + ' à surveiller' : 'aucun signe d’alerte'); },
      also: 'Même un numéro sans signe d’alerte peut être une arnaque.', title: 'Vérification de numéros', marked: 'marqué comme spam', tryIt: 'Vérifiez vous aussi, gratuitement : ' },
    ru: { spam: '🚫 Вы отметили как спам', bad: '🚫 Сильное подозрение', warn: '⚠️ Осторожно', ok: 'Тревожных признаков нет', thNum: 'Номер', thCheck: 'Проверка',
      times: function (n) { return 'раз: ' + n; }, known: '✓ Знакомый',
      none: 'Номера не найдены. Вставьте полные номера (от 9 до 15 цифр), по одному в строке или прямо из журнала звонков.',
      head: function (all, sus) { return 'Проверено номеров: ' + all + ', ' + (sus ? 'обратите внимание на: ' + sus : 'тревожных признаков нет'); },
      also: 'Даже номер без тревожных признаков может принадлежать мошенникам.', title: 'Проверка номеров', marked: 'отмечен как спам', tryIt: 'Проверьте и вы, бесплатно: ' }
  };
  var S = STR[LANG] || STR.he;
  if (S !== STR.he && typeof location !== 'undefined') PAGE = 'https://hakelim.com' + location.pathname;
  var MONTHS = '(?:ינואר|פברואר|מרץ|מרס|אפריל|מאי|יוני|יולי|אוגוסט|ספטמבר|אוקטובר|נובמבר|דצמבר|ינו׳|פבר׳|אפר׳|אוג׳|ספט׳|אוק׳|נוב׳|דצמ׳|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z׳\']*\\.?';

  function clean(s) {
    return String(s || '')
      .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
      .replace(/[\u2010-\u2015\u2212]/g, '-')
      .replace(/\d{1,2}:\d{2}(?::\d{2})?/g, ' | ')
      .replace(/(^|[^\d.\/\-])(?:(?:19|20)\d\d([.\/\-])\d{1,2}\2\d{1,2}|\d{1,2}([.\/\-])\d{1,2}\3(?:(?:19|20)\d\d|\d\d))(?![.\/\-]?\d)/g, '$1 | ')
      .replace(/(^|[^\d.\/\-])\d{1,2}\/\d{1,2}(?![\/\-]?\d)/g, '$1 | ')
      .replace(new RegExp('(^|\\D)\\d{1,2}\\s*ב?-?\\s*' + MONTHS + ',?(?:\\s*(?:19|20)\\d\\d(?!\\d))?', 'gi'), '$1 | ')
      .replace(new RegExp(MONTHS + '\\s+\\d{1,2},?\\s*(?:19|20)\\d\\d(?!\\d)', 'gi'), ' | ');
  }
  function digits(s) { return s.replace(/\D/g, ''); }
  // מספר ישראלי שכבר שלם: מה שבא אחריו הוא מספר אחר (או מונה שיחות)
  function complete(d) {
    if (/^0[57]\d{8}$/.test(d) || /^0[23489]\d{7}$/.test(d)) return true;
    d = d.replace(/^00/, '');
    return /^972[57]\d{8}$/.test(d) || /^972[23489]\d{7}$/.test(d);
  }
  function extract(text) {
    var out = [];
    (clean(text).match(/[+*]?\(?\+?\d[\d ()\-.\u00a0\/]*/g) || []).forEach(function (run) {
      var buf = '';
      function flush() { var n = digits(buf).length; if (n >= 9 && n <= 15) out.push(buf.replace(/[^\d)]+$/, '').trim()); buf = ''; }
      run.split(/[ \u00a0]+|\//).forEach(function (t) {
        var n = digits(t).length;
        if (!n) return;
        var have = digits(buf).length;
        if (have && (have + n > 15 || (have >= 9 && (t.charAt(0) === '+' || (buf.charAt(0) !== '+' && (t.charAt(0) === '0' || n >= 7)))) || (n >= 9 && buf.charAt(0) !== '+'))) flush();
        buf = buf ? buf + ' ' + t : t;
        if (complete(digits(buf))) flush();
      });
      flush();
    });
    return out;
  }
  var ORDER = { spam: 0, bad: 1, warn: 2, ok: 3 };
  function analyze(text, check, marks) {
    var rows = [], seen = {};
    extract(text).forEach(function (n) {
      var r = check(n); if (!r) return;
      var k = r.intl || r.local; if (!k) return;
      if (seen[k]) { seen[k].count++; return; }
      var m = marks && marks[k];
      var row = { key: k, display: r.display, kind: r.kind, level: m && m.t === 's' ? 'spam' : r.level, mark: m ? m.t : '', note: m && m.n || '', count: 1, i: rows.length };
      seen[k] = row; rows.push(row);
    });
    return rows.sort(function (a, b) { return ORDER[a.level] - ORDER[b.level] || a.i - b.i; });
  }

  if (typeof module === 'object' && module.exports) { module.exports = { extract: extract, analyze: analyze }; return; }

  var $ = function (id) { return document.getElementById(id); };
  var inp = $('mr-in'), go = $('mr-go'), res = $('mr-res'), tools = $('mr-tools');
  if (!inp || !go || !root.MI) return;
  var LABEL = { spam: S.spam, bad: S.bad, warn: S.warn, ok: S.ok };
  var CLS = { spam: 'bad', bad: 'bad', warn: 'warn', ok: 'ok' };
  var css = document.createElement('style');
  css.textContent = '.mr-t{width:100%;border-collapse:collapse;margin-top:.8rem;font-size:.95rem}.mr-t th,.mr-t td{border-bottom:1px solid var(--line);padding:.45rem .3rem;text-align:start;vertical-align:top;color:var(--parchment)}.mr-t th{color:var(--cream)}.mr-t bdi{display:block;font-family:ui-monospace,Consolas,monospace;color:var(--cream);white-space:nowrap}.mr-t small{display:block;color:var(--muted)}.mr-t .mi-lvl{margin:0;padding:.15rem .55rem;font-size:.85rem}';
  document.head.appendChild(css);
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function marks() { try { return (JSON.parse(localStorage.getItem('kelim-machshev-mi')) || {}).marks || {}; } catch (e) { return {}; } }
  function table(rows) {
    return '<table class="mr-t"><thead><tr><th>' + S.thNum + '</th><th>' + S.thCheck + '</th></tr></thead><tbody>' + rows.map(function (r) {
      return '<tr><td><bdi dir="ltr">' + esc(r.display) + '</bdi><small>' + esc(r.kind) + (r.count > 1 ? ' · ' + S.times(r.count) : '') + '</small></td><td><span class="mi-lvl ' + CLS[r.level] + '">' + LABEL[r.level] + '</span>' +
        (r.mark === 'k' || r.note ? '<small>' + (r.mark === 'k' ? S.known : '') + (r.note ? (r.mark === 'k' ? ': ' : '') + esc(r.note) : '') + '</small>' : '') + '</td></tr>';
    }).join('') + '</tbody></table>';
  }
  go.addEventListener('click', function () {
    var rows = analyze(inp.value, root.MI.check, marks());
    tools.textContent = '';
    if (!rows.length) { res.innerHTML = '<p class="note">' + S.none + '</p>'; return; }
    var sus = rows.filter(function (r) { return r.level !== 'ok'; }).length;
    var head = S.head(rows.length, sus);
    res.innerHTML = '<p class="note"><b>' + head + '</b>. ' + S.also + '</p>' + table(rows);
    // שיתוף: רק המספרים החשודים, בלי ההערות האישיות
    if (root.HKResult) root.HKResult.bar(tools, {
      id: 'mi-rabim', tool: 'mi', title: S.title, sensitive: true,
      text: function () { return head + '\n' + rows.filter(function (r) { return r.level !== 'ok'; }).map(function (r) { return r.display + ' – ' + (r.level === 'spam' ? S.marked : LABEL[r.level].replace(/^\S+ /, '')); }).join('\n') + '\n' + S.tryIt + PAGE; },
      sheet: function () { return '<h1>' + S.title + '</h1><p>' + head + '</p>' + table(rows) + '<p>' + PAGE + '</p>'; }
    });
    if (window.toolUsed) window.toolUsed('mi', { how: 'rabim' });
  });
})(typeof window !== 'undefined' ? window : this);
