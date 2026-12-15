// לוח 40 יום – מעקב הרגל אחד. הכול נשמר רק במכשיר (localStorage), בלי שרת.
// הימים ממוספרים לפי תאריך ההתחלה. יום שלא סומן נשאר ריק, והלוח לא נמחק.
(function () {
  'use strict';
  var KEY = 'luach40-v1', TOOL = 'kelim_maakav_hergelim', PAGE = 'https://hakelim.com/kelim/maakav-hergelim/';
  var root = document.getElementById('lh-app');
  if (!root) return;
  var mem = null;
  var SEFER = /[?&]utm_source=sefer(&|$)/.test(location.search);
  var AREAS = ['בריאות הגוף', 'בריאות הנפש', 'זוגיות ומשפחה', 'פרנסה', 'לימוד ורוח', 'שליחות ושירות'];
  var EXAMPLES = ['10 דקות הליכה', 'לכבות טלפון ב-23:00', '10 דקות לימוד', 'רבע שעה בלי טלפון עם מי שקרוב אליי', 'כוס מים כשקמים'];
  var Q = [['good', 'מה הצליח השבוע?'], ['stop', 'מה עצר אותי?'], ['fix', 'מה בידיים שלי לתקן?'], ['help', 'את מי אבקש שיעזור?']];

  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && valid(s)) return s; } catch (e) {} return mem; }
  function save(s) { mem = s; try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
  function valid(s) { return !!(s && typeof s.task === 'string' && /^\d{4}-\d\d-\d\d$/.test(s.start || '') && s.days && typeof s.days === 'object'); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(x) { var p = x.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function dayDate(s, n) { var d = parse(s.start); d.setDate(d.getDate() + n - 1); return d; }
  function short(d) { return d.getDate() + '.' + (d.getMonth() + 1); }
  function today(s) { return Math.round((parse(iso(new Date())) - parse(s.start)) / 864e5) + 1; }
  function count(s) { var full = 0, small = 0; for (var n = 1; n <= 40; n++) { if (s.days[n] === 1) full++; else if (s.days[n] === 2) small++; } return { full: full, small: small, all: full + small }; }
  function stage(n) { return n <= 7 ? 'a' : n <= 19 ? 'b' : n === 20 ? 'm' : n < 40 ? 'c' : 'z'; }

  // ---------- גיבוי בקישור: כל הלוח אחרי ה-# (לא נשלח לשרת) ----------
  function pack(s) { return btoa(unescape(encodeURIComponent(JSON.stringify(s)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unpack(t) { try { var s = JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, '+').replace(/_/g, '/'))))); return valid(s) ? s : null; } catch (e) { return null; } }
  function backupLink(s) { var c = JSON.parse(JSON.stringify(s)); delete c.past; return PAGE + '#b=' + pack(c); }

  // ---------- ציור ----------
  function grid(s, t, demo) {
    var h = '<ol class="lh-grid" aria-label="לוח ארבעים היום">';
    for (var n = 1; n <= 40; n++) {
      var v = s.days[n] || 0, cls = 'lh-c s-' + stage(n) + (v === 1 ? ' on' : v === 2 ? ' small' : '') + (n === t ? ' now' : '') + (n > t ? ' later' : '');
      var label = 'יום ' + n + ', ' + short(dayDate(s, n)) + (v === 1 ? ', עשיתי' : v === 2 ? ', עשיתי את הגרסה הקטנה' : ', לא מסומן');
      h += '<li><button type="button" class="' + cls + '"' + (demo ? ' tabindex="-1"' : ' data-day="' + n + '"') + ' aria-label="' + label + '"><b>' + n + '</b><span>' + (v === 1 ? '✓' : v === 2 ? '½✓' : short(dayDate(s, n))) + '</span></button></li>';
    }
    return h + '</ol><p class="lh-key"><span class="k-a">1–7 מתחילים קטן</span><span class="k-b">8–19 כיבוש</span><span class="k-m">20 עוצרים להתבונן</span><span class="k-c">21–39 ההרגל נושא אותך</span><span class="k-z">40 סיכום ותודה</span></p>';
  }

  function demo() {
    var d = new Date(); d.setDate(d.getDate() - 12);
    var s = { task: '10 דקות הליכה אחרי ארוחת ערב', start: iso(d), days: {} };
    [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12].forEach(function (n) { s.days[n] = n === 9 ? 2 : 1; });
    root.innerHTML = '<div class="lh-box"><p class="lh-tag">דוגמה</p><p class="lh-task">' + esc(s.task) + '</p>' +
      '<p class="lh-sub">יום 13 מתוך 40 · עשיתי 11. יום 6 נשאר ריק, וממשיכים.</p>' + grid(s, 13, true) +
      '<button type="button" class="btn btn-gold lh-big" data-act="new">מתחילים את ה-40 שלי</button></div>';
  }

  function form(s, note) {
    var x = s || { area: '', task: '', time: '', place: '', why: '', small: '' };
    var tm = new Date(); tm.setDate(tm.getDate() + 1);
    var opts = '<option value="">לבחור (לא חובה)</option>' + AREAS.map(function (a) { return '<option' + (x.area === a ? ' selected' : '') + '>' + a + '</option>'; }).join('');
    root.innerHTML = '<form class="lh-box lh-form" novalidate><h2>כרטיס המשימה</h2>' + (note ? '<p class="lh-sub">' + note + '</p>' : '') +
      '<label>התחום<select name="area">' + opts + '</select></label>' +
      '<label>המשימה שלי, במשפט אחד<input name="task" maxlength="90" required value="' + esc(x.task) + '" placeholder="משהו שבסוף היום עונים עליו: עשיתי או לא"></label>' +
      '<div class="lh-chips">' + EXAMPLES.map(function (e) { return '<button type="button" data-ex="' + esc(e) + '">' + esc(e) + '</button>'; }).join('') + '</div>' +
      '<label>הגרסה הקטנה ליום קשה<input name="small" maxlength="90" value="' + esc(x.small) + '" placeholder="למשל: 2 דקות במקום 10"></label>' +
      '<div class="lh-two"><label>באיזו שעה<input type="time" name="time" value="' + esc(x.time) + '"></label><label>איפה<input name="place" maxlength="40" value="' + esc(x.place) + '"></label></div>' +
      '<label>הלמה שלי<textarea name="why" rows="3" maxlength="400" placeholder="למה זה חשוב לי? מי ירוויח כשאצליח?">' + esc(x.why) + '</textarea></label>' +
      (x.start ? '' : '<label>מתי מתחילים<select name="from"><option value="0">היום</option><option value="1">מחר (' + short(tm) + ')</option></select></label>') +
      '<p class="lh-err" role="alert"></p><button type="submit" class="btn btn-gold lh-big">' + (x.start ? 'לשמור' : 'ליצור את הלוח שלי') + '</button>' +
      '<p class="lh-sub">נשמר רק בטלפון שלך. בלי הרשמה.</p></form>';
    var f = root.querySelector('form');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var task = f.task.value.trim();
      if (!task) { f.querySelector('.lh-err').textContent = 'כתבו משימה אחת במשפט קצר.'; f.task.focus(); return; }
      var n = x.start ? JSON.parse(JSON.stringify(x)) : { days: {}, refl: {}, past: (load() || {}).past || [] };
      ['area', 'task', 'small', 'time', 'place', 'why'].forEach(function (k) { n[k] = f[k].value.trim(); });
      if (!x.start) { var d = new Date(); d.setDate(d.getDate() + +f.from.value); n.start = iso(d); }
      var ok = save(n);
      used('add');
      board(x.start ? 'נשמר.' : 'הלוח שלך מוכן. כדאי לשלוח לעצמכם קישור גיבוי (למטה).' + (ok ? '' : ' שימו לב: הדפדפן הזה לא שומר נתונים.'));
      root.scrollIntoView({ block: 'start' });
    });
  }

  function message(s, t) {
    if (t < 1) return 'מתחילים ב-' + short(parse(s.start)) + '. אפשר כבר לתלות את הלמה מול העיניים.';
    if (t > 40) return 'ארבעים היום עברו. זה הזמן לסכם.';
    if (t > 1 && !s.days[t - 1] && !s.days[t]) return (t > 2 && !s.days[t - 2]) ? 'טוב שחזרת. הלוח לא נמחק. ממשיכים מהיום, גם בגרסה הקטנה.' : 'אתמול נשאר ריק, וזה בסדר. היום הוא היום שאחרי: ממשיכים.';
    if (s.days[t]) return 'סימנת את היום. כל הכבוד.';
    return t <= 7 ? 'מתחילים קטן.' : t <= 19 ? 'ימי הכיבוש. ביום קשה: הגרסה הקטנה.' : t === 20 ? 'חצי דרך. עוצרים להתבונן.' : t < 40 ? 'ההרגל מתחיל לשאת אותך.' : 'היום הארבעים!';
  }

  function refl(s, key, title, open) {
    var v = (s.refl || {})[key] || {};
    return '<details class="lh-box lh-refl"' + (open ? ' open' : '') + '><summary>' + title + '</summary>' + Q.map(function (q) {
      return '<label>' + q[1] + '<textarea rows="2" maxlength="300" data-refl="' + key + '" data-q="' + q[0] + '">' + esc(v[q[0]]) + '</textarea></label>';
    }).join('') + '<p class="lh-sub">נשמר תוך כדי כתיבה.</p></details>';
  }

  function board(note) {
    var s = load();
    if (!s) return SEFER ? form(null, 'הגעתם מהספר? ממלאים את כרטיס המשימה, והלוח נפתח.') : demo();
    var t = today(s), c = count(s), live = t >= 1 && t <= 40, over = t > 40;
    var h = '<div class="lh-box">' + (note ? '<p class="lh-note" role="status">' + esc(note) + '</p>' : '') +
      '<p class="lh-task">' + esc(s.task) + '</p><p class="lh-sub">' + (live ? 'יום ' + t + ' מתוך 40 · ' : '') + 'עשיתי ' + c.all + (c.small ? ' (מהם ' + c.small + ' בגרסה הקטנה)' : '') + ' · יום 40: ' + short(dayDate(s, 40)) + '</p>' +
      '<p class="lh-msg">' + message(s, t) + '</p>';
    if (live) h += '<div class="lh-today"><button type="button" class="btn btn-gold lh-big" data-mark="1" aria-pressed="' + (s.days[t] === 1) + '">' + (s.days[t] === 1 ? '✓ עשיתי היום' : 'עשיתי היום') + '</button>' +
      '<button type="button" class="btn btn-line" data-mark="2" aria-pressed="' + (s.days[t] === 2) + '">' + (s.days[t] === 2 ? '✓ ' : '') + 'עשיתי את הגרסה הקטנה' + (s.small ? ': ' + esc(s.small) : '') + '</button></div>';
    h += grid(s, t) + '<p class="lh-sub">שכחתם לסמן? לוחצים על המשבצת של אותו יום.</p>';
    if (s.why) h += '<p class="lh-why"><b>הלמה שלי:</b> ' + esc(s.why) + '</p>';
    h += '</div>';
    if (over || t === 40 && s.days[40]) h += '<div class="lh-box lh-end"><h2>יום 40: מסכמים ואומרים תודה</h2><p>עשיתם ' + c.all + ' מתוך 40. כל אחד מהימים האלה שלכם. ומה עכשיו?</p>' +
      '<div class="lh-row"><button type="button" class="btn btn-gold" data-act="again">ממשיכים: עוד 40</button><button type="button" class="btn btn-line" data-act="grow">מגדילים את המשימה</button><button type="button" class="btn btn-line" data-act="other">משימה נוספת</button></div></div>';
    if (t >= 20) h += refl(s, 'd20', 'יום 20: מה עובד ומה לתקן?', t < 27 && !(s.refl || {}).d20);
    var w = Math.min(5, Math.max(1, Math.floor((Math.max(t, 1) - 1) / 7)));
    h += refl(s, 'w' + w, 'התבוננות שבועית – שבוע ' + w, false);
    h += '<div class="lh-box lh-tools"><h2>לשמור ולא לאבד</h2><p class="lh-sub">הלוח שמור רק בדפדפן הזה. שלחו לעצמכם קישור גיבוי: פתיחה שלו מחזירה את הלוח בכל מכשיר. הקישור כולל את מה שכתבתם, לכן שולחים אותו רק לעצמכם.</p>' +
      '<div class="lh-row"><a class="btn btn-gold" data-act="bwa" href="https://wa.me/?text=' + encodeURIComponent('קישור הגיבוי ללוח 40 היום שלי (לשמור אצלי):\n' + backupLink(s)) + '" target="_blank" rel="noopener">גיבוי לוואטסאפ</a>' +
      '<button type="button" class="btn btn-line" data-act="copy">להעתיק קישור גיבוי</button>' +
      '<button type="button" class="btn btn-line" data-act="ics">תזכורת יומית ביומן</button>' +
      '<button type="button" class="btn btn-line" data-act="print">להדפסה ולתלייה</button>' +
      '<a class="btn btn-line" data-act="swa" href="https://wa.me/?text=' + encodeURIComponent('אני ביום ' + Math.min(40, Math.max(1, t)) + ' מתוך 40 על הרגל אחד. רוצה להצטרף אליי? ' + PAGE) + '" target="_blank" rel="noopener">לשתף חבר ולבקש חיזוק</a></div>' +
      '<div class="lh-row lh-quiet"><button type="button" data-act="edit">לערוך את הכרטיס</button><button type="button" data-act="other">להתחיל לוח חדש</button></div><p class="lh-copied" role="status"></p></div>';
    root.innerHTML = h;
  }

  function archive(s) { var p = (s.past || []).slice(-9), c = JSON.parse(JSON.stringify(s)); delete c.past; p.push(c); return p; }

  function newRound(s, mode) {
    var keep = { area: '', task: '', time: '', place: '', why: '', small: '' };
    if (mode !== 'other') ['area', 'task', 'time', 'place', 'why', 'small'].forEach(function (k) { keep[k] = s[k] || ''; });
    var past = archive(s);
    if (mode === 'again') {
      var n = keep; n.start = iso(new Date()); n.days = {}; n.refl = {}; n.past = past; save(n); used('add'); return board('מתחילים סבב חדש מהיום.');
    }
    form(keep, 'הלוח הקודם נשמר בצד ולא נמחק, ויוחלף רק כשתיצרו את החדש.');
  }

  function ics(s) {
    var tm = (s.time || '20:00').split(':'), d = dayDate(s, 1);
    var stamp = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(+tm[0]) + pad(+tm[1]) + '00';
    var txt = function (v) { return String(v).replace(/\\/g, '\\\\').replace(/[,;]/g, '\\$&').replace(/\r?\n/g, '\\n'); };
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim//luach40//HE', 'BEGIN:VEVENT', 'UID:luach40-' + s.start + '@hakelim.com',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART:' + stamp, 'DURATION:PT10M', 'RRULE:FREQ=DAILY;COUNT=40',
      'SUMMARY:' + txt(s.task), 'DESCRIPTION:' + txt('לסמן בלוח: ' + PAGE), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + txt(s.task), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar;charset=utf-8' }));
    a.download = 'luach-40.ics'; document.body.appendChild(a); a.click(); a.remove();
  }

  function printSheet() {
    var s = load(), box = document.getElementById('lh-print'), rows = '';
    for (var r = 0; r < 5; r++) {
      rows += '<tr>';
      for (var i = 1; i <= 8; i++) { var n = r * 8 + i; rows += '<td><b>' + n + '</b><small>' + short(dayDate(s, n)) + '</small><i>' + (s.days[n] ? '✓' : '') + '</i></td>'; }
      rows += '</tr>';
    }
    box.innerHTML = '<h2>לוח 40 היום שלי</h2><p><b>המשימה:</b> ' + esc(s.task) + '</p><p><b>הגרסה הקטנה:</b> ' + esc(s.small) + '</p><p><b>מתי ואיפה:</b> ' + esc([s.time, s.place].join(' ')) + '</p><p><b>הלמה שלי:</b> ' + esc(s.why) + '</p>' +
      '<p>התחלה: ' + short(dayDate(s, 1)) + ' · יום 40: ' + short(dayDate(s, 40)) + '</p><table>' + rows + '</table><p>נפלתם? הלוח לא נמחק. ממשיכים מהמשבצת הבאה.</p><p>hakelim.com/kelim/maakav-hergelim</p>';
    window.print();
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-day],[data-mark],[data-act],[data-ex]');
    if (!b) return;
    var s = load();
    if (b.hasAttribute('data-ex')) { var f = root.querySelector('form'); f.task.value = b.getAttribute('data-ex'); f.task.focus(); return; }
    if (b.hasAttribute('data-mark') || b.hasAttribute('data-day')) {
      var t = today(s), n = b.hasAttribute('data-day') ? +b.getAttribute('data-day') : t;
      if (n > t) { var m = root.querySelector('.lh-msg'); if (m) m.textContent = 'היום הזה עוד לא הגיע.'; return; }
      var cur = s.days[n] || 0, to = b.hasAttribute('data-mark') ? (cur === +b.getAttribute('data-mark') ? 0 : +b.getAttribute('data-mark')) : (cur + 1) % 3;
      if (to) s.days[n] = to; else delete s.days[n];
      var sel = b.hasAttribute('data-day') ? '[data-day="' + n + '"]' : '[data-mark="' + b.getAttribute('data-mark') + '"]';
      save(s); if (to) used('mark'); board();
      var again = root.querySelector(sel); if (again) again.focus({ preventScroll: true });
      return;
    }
    var act = b.getAttribute('data-act');
    if (act === 'new') { form(); root.scrollIntoView({ block: 'start' }); }
    else if (act === 'edit') { form(s); root.scrollIntoView({ block: 'start' }); }
    else if (act === 'again' || act === 'grow' || act === 'other') { newRound(s, act === 'grow' ? 'grow' : act); root.scrollIntoView({ block: 'start' }); }
    else if (act === 'bwa' || act === 'swa') used('wa');
    else if (act === 'ics') { ics(s); used('ics'); }
    else if (act === 'print') { used('print'); printSheet(); }
    else if (act === 'copy') {
      var out = root.querySelector('.lh-copied'), link = backupLink(s);
      var fail = function () { out.innerHTML = 'להעתיק מכאן:<textarea rows="3" readonly></textarea>'; out.querySelector('textarea').value = link; out.querySelector('textarea').select(); };
      if (navigator.clipboard) navigator.clipboard.writeText(link).then(function () { out.textContent = 'הקישור הועתק. שמרו אותו אצלכם.'; }, fail); else fail();
      used('copy');
    }
    else if (act === 'take' || act === 'keep') {
      if (act === 'take') { var inc = incoming; if (s) inc.past = archive(s); save(inc); used('restore'); }
      incoming = null; board(act === 'take' ? 'הלוח מהקישור נטען.' : 'נשארים עם הלוח שבמכשיר.');
    }
  });
  root.addEventListener('input', function (e) {
    var a = e.target.closest('[data-refl]'); if (!a) return;
    var s = load(); s.refl = s.refl || {}; var k = a.getAttribute('data-refl');
    s.refl[k] = s.refl[k] || {}; s.refl[k][a.getAttribute('data-q')] = a.value; save(s);
  });

  // דפדפן פנימי (וואטסאפ, פייסבוק, אינסטגרם): השמירה שם לא אמינה
  if (/FBAN|FBAV|Instagram|WhatsApp|; wv\)/.test(navigator.userAgent) && !window.HakelimApp) document.getElementById('lh-inapp').hidden = false;

  var incoming = window.lhBackup ? unpack(window.lhBackup) : null;
  function start() {
    var s = load();
    if (incoming) {
      if (!s) { save(incoming); incoming = null; used('restore'); return board('הלוח שוחזר מהקישור.'); }
      var a = count(s), b = count(incoming);
      root.innerHTML = '<div class="lh-box"><h2>יש כבר לוח במכשיר הזה</h2><p>במכשיר: ' + esc(s.task) + ' (' + a.all + ' ימים)</p><p>בקישור: ' + esc(incoming.task) + ' (' + b.all + ' ימים)</p>' +
        '<div class="lh-row"><button type="button" class="btn btn-gold" data-act="take">לטעון את זה שבקישור</button><button type="button" class="btn btn-line" data-act="keep">להשאיר את זה שבמכשיר</button></div></div>';
      return;
    }
    board();
  }
  window.addEventListener('hashchange', function () { if (location.hash.indexOf('#b=') === 0) { incoming = unpack(location.hash.slice(3)); history.replaceState(null, '', location.pathname + location.search); start(); } });
  if (navigator.storage && navigator.storage.persist && load()) navigator.storage.persist().catch(function () {});
  start();
})();
