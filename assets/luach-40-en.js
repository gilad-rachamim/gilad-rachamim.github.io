// לוח 40 יום – מעקב הרגל אחד. הכול נשמר רק במכשיר (localStorage), בלי שרת.
// הימים ממוספרים לפי תאריך ההתחלה. יום שלא סומן נשאר ריק, והלוח לא נמחק.
(function () {
  'use strict';
  var KEY = 'luach40-v1-en', TOOL = 'kelim_maakav_hergelim', PAGE = 'https://hakelim.com/kelim/maakav-hergelim/en/';
  var root = document.getElementById('lh-app');
  if (!root) return;
  var mem = null;
  var SEFER = /[?&]utm_source=sefer(&|$)/.test(location.search);
  var AREAS = ['Physical health', 'Mental health', 'Relationship and family', 'Livelihood', 'Learning and spirit', 'Purpose and service'];
  var EXAMPLES = ['10-minute walk', 'Phone off at 23:00', '10 minutes of study', '15 phone-free minutes with someone close', 'A glass of water on waking'];
  var Q = [['good', 'What went well this week?'], ['stop', 'What got in my way?'], ['fix', 'What is in my hands to fix?'], ['help', 'Who will I ask for help?']];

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
    var h = '<ol class="lh-grid" aria-label="Forty day board">';
    for (var n = 1; n <= 40; n++) {
      var v = s.days[n] || 0, cls = 'lh-c s-' + stage(n) + (v === 1 ? ' on' : v === 2 ? ' small' : '') + (n === t ? ' now' : '') + (n > t ? ' later' : '');
      var label = 'Day ' + n + ', ' + short(dayDate(s, n)) + (v === 1 ? ', done' : v === 2 ? ', did the small version' : ', not marked');
      h += '<li><button type="button" class="' + cls + '"' + (demo ? ' tabindex="-1"' : ' data-day="' + n + '"') + ' aria-label="' + label + '"><b>' + n + '</b><span>' + (v === 1 ? '✓' : v === 2 ? '½✓' : short(dayDate(s, n))) + '</span></button></li>';
    }
    return h + '</ol><p class="lh-key"><span class="k-a">1–7 Start small</span><span class="k-b">8–19 Conquest</span><span class="k-m">20 Pause and reflect</span><span class="k-c">21–39 The habit carries you</span><span class="k-z">40 Sum up and give thanks</span></p>';
  }

  function demo() {
    var d = new Date(); d.setDate(d.getDate() - 12);
    var s = { task: '10-minute walk after dinner', start: iso(d), days: {} };
    [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12].forEach(function (n) { s.days[n] = n === 9 ? 2 : 1; });
    root.innerHTML = '<div class="lh-box"><p class="lh-tag">Example</p><p class="lh-task">' + esc(s.task) + '</p>' +
      '<p class="lh-sub">Day 13 of 40 · done 11. Day 6 stayed empty, and we carry on.</p>' + grid(s, 13, true) +
      '<button type="button" class="btn btn-gold lh-big" data-act="new">Start my 40</button></div>';
  }

  function form(s, note) {
    var x = s || { area: '', task: '', time: '', place: '', why: '', small: '' };
    var tm = new Date(); tm.setDate(tm.getDate() + 1);
    var opts = '<option value="">Choose (optional)</option>' + AREAS.map(function (a) { return '<option' + (x.area === a ? ' selected' : '') + '>' + a + '</option>'; }).join('');
    root.innerHTML = '<form class="lh-box lh-form" novalidate><h2>Task card</h2>' + (note ? '<p class="lh-sub">' + note + '</p>' : '') +
      '<label>Area<select name="area">' + opts + '</select></label>' +
      '<label>My task, in one sentence<input name="task" maxlength="90" required value="' + esc(x.task) + '" placeholder="Something you can answer at the end of the day: done or not"></label>' +
      '<div class="lh-chips">' + EXAMPLES.map(function (e) { return '<button type="button" data-ex="' + esc(e) + '">' + esc(e) + '</button>'; }).join('') + '</div>' +
      '<label>Small version for a hard day<input name="small" maxlength="90" value="' + esc(x.small) + '" placeholder="For example: 2 minutes instead of 10"></label>' +
      '<div class="lh-two"><label>What time<input type="time" name="time" value="' + esc(x.time) + '"></label><label>Where<input name="place" maxlength="40" value="' + esc(x.place) + '"></label></div>' +
      '<label>My why<textarea name="why" rows="3" maxlength="400" placeholder="Why does this matter to me? Who gains when I succeed?">' + esc(x.why) + '</textarea></label>' +
      (x.start ? '' : '<label>When to start<select name="from"><option value="0">Today</option><option value="1">Tomorrow (' + short(tm) + ')</option></select></label>') +
      '<p class="lh-err" role="alert"></p><button type="submit" class="btn btn-gold lh-big">' + (x.start ? 'Save' : 'Create my board') + '</button>' +
      '<p class="lh-sub">Saved only on your phone. No sign-up.</p></form>';
    var f = root.querySelector('form');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var task = f.task.value.trim();
      if (!task) { f.querySelector('.lh-err').textContent = 'Write one task in a short sentence.'; f.task.focus(); return; }
      var n = x.start ? JSON.parse(JSON.stringify(x)) : { days: {}, refl: {}, past: (load() || {}).past || [] };
      ['area', 'task', 'small', 'time', 'place', 'why'].forEach(function (k) { n[k] = f[k].value.trim(); });
      if (!x.start) { var d = new Date(); d.setDate(d.getDate() + +f.from.value); n.start = iso(d); }
      var ok = save(n);
      used('add');
      board(x.start ? 'Saved.' : 'Your board is ready. Send yourself a backup link (below).' + (ok ? '' : ' Note: this browser does not save data.'));
      root.scrollIntoView({ block: 'start' });
    });
  }

  function message(s, t) {
    if (t < 1) return 'Starting on ' + short(parse(s.start)) + '. You can already hang your why where you will see it.';
    if (t > 40) return 'The forty days are over. Time to sum up.';
    if (t > 1 && !s.days[t - 1] && !s.days[t]) return (t > 2 && !s.days[t - 2]) ? 'Good to have you back. The board is not erased. Carry on from today, even with the small version.' : 'Yesterday stayed empty, and that is fine. Today is the day after: carry on.';
    if (s.days[t]) return 'You marked today. Well done.';
    return t <= 7 ? 'Start small.' : t <= 19 ? 'The conquest days. On a hard day: the small version.' : t === 20 ? 'Halfway. Pause and reflect.' : t < 40 ? 'The habit is starting to carry you.' : 'The fortieth day!';
  }

  function refl(s, key, title, open) {
    var v = (s.refl || {})[key] || {};
    return '<details class="lh-box lh-refl"' + (open ? ' open' : '') + '><summary>' + title + '</summary>' + Q.map(function (q) {
      return '<label>' + q[1] + '<textarea rows="2" maxlength="300" data-refl="' + key + '" data-q="' + q[0] + '">' + esc(v[q[0]]) + '</textarea></label>';
    }).join('') + '<p class="lh-sub">Saved as you type.</p></details>';
  }

  function board(note) {
    var s = load();
    if (!s) return SEFER ? form(null, 'Coming from the book? Fill in the task card and the board opens.') : demo();
    var t = today(s), c = count(s), live = t >= 1 && t <= 40, over = t > 40;
    var h = '<div class="lh-box">' + (note ? '<p class="lh-note" role="status">' + esc(note) + '</p>' : '') +
      '<p class="lh-task">' + esc(s.task) + '</p><p class="lh-sub">' + (live ? 'Day ' + t + ' of 40 · ' : '') + 'Done ' + c.all + (c.small ? ' (' + c.small + ' as the small version)' : '') + ' · Day 40: ' + short(dayDate(s, 40)) + '</p>' +
      '<p class="lh-msg">' + message(s, t) + '</p>';
    if (live) h += '<div class="lh-today"><button type="button" class="btn btn-gold lh-big" data-mark="1" aria-pressed="' + (s.days[t] === 1) + '">' + (s.days[t] === 1 ? '✓ Done today' : 'I did it today') + '</button>' +
      '<button type="button" class="btn btn-line" data-mark="2" aria-pressed="' + (s.days[t] === 2) + '">' + (s.days[t] === 2 ? '✓ ' : '') + 'I did the small version' + (s.small ? ': ' + esc(s.small) : '') + '</button></div>';
    h += grid(s, t) + '<p class="lh-sub">Forgot to mark? Tap the square of that day.</p>';
    if (s.why) h += '<p class="lh-why"><b>My why:</b> ' + esc(s.why) + '</p>';
    h += '</div>';
    if (over || t === 40 && s.days[40]) h += '<div class="lh-box lh-end"><h2>Day 40: sum up and say thank you</h2><p>You did ' + c.all + ' out of 40. Every one of these days is yours. What now?</p>' +
      '<div class="lh-row"><button type="button" class="btn btn-gold" data-act="again">Carry on: 40 more</button><button type="button" class="btn btn-line" data-act="grow">Make the task bigger</button><button type="button" class="btn btn-line" data-act="other">Another task</button></div></div>';
    if (t >= 20) h += refl(s, 'd20', 'Day 20: what works and what to fix?', t < 27 && !(s.refl || {}).d20);
    var w = Math.min(5, Math.max(1, Math.floor((Math.max(t, 1) - 1) / 7)));
    h += refl(s, 'w' + w, 'Weekly reflection – week ' + w, false);
    h += '<div class="lh-box lh-tools"><h2>Keep it safe</h2><p class="lh-sub">The board is saved only in this browser. Send yourself a backup link: opening it restores the board on any device. The link includes what you wrote, so send it only to yourself.</p>' +
      '<div class="lh-row"><a class="btn btn-gold" data-act="bwa" href="https://wa.me/?text=' + encodeURIComponent('Backup link for my 40 day board (keep it):\n' + backupLink(s)) + '" target="_blank" rel="noopener">Back up to WhatsApp</a>' +
      '<button type="button" class="btn btn-line" data-act="copy">Copy backup link</button>' +
      '<button type="button" class="btn btn-line" data-act="ics">Daily calendar reminder</button>' +
      '<button type="button" class="btn btn-line" data-act="print">Print and hang</button>' +
      '<a class="btn btn-line" data-act="swa" href="https://wa.me/?text=' + encodeURIComponent('I am on day ' + Math.min(40, Math.max(1, t)) + ' of 40 on one habit. Want to join me? ' + PAGE) + '" target="_blank" rel="noopener">Share with a friend and ask for support</a></div>' +
      '<div class="lh-row lh-quiet"><button type="button" data-act="edit">Edit the card</button><button type="button" data-act="other">Start a new board</button></div><p class="lh-copied" role="status"></p></div>';
    root.innerHTML = h;
  }

  function archive(s) { var p = (s.past || []).slice(-9), c = JSON.parse(JSON.stringify(s)); delete c.past; p.push(c); return p; }

  function newRound(s, mode) {
    var keep = { area: '', task: '', time: '', place: '', why: '', small: '' };
    if (mode !== 'other') ['area', 'task', 'time', 'place', 'why', 'small'].forEach(function (k) { keep[k] = s[k] || ''; });
    var past = archive(s);
    if (mode === 'again') {
      var n = keep; n.start = iso(new Date()); n.days = {}; n.refl = {}; n.past = past; save(n); used('add'); return board('A new round starts today.');
    }
    form(keep, 'The previous board is kept aside and not erased; it is replaced only when you create the new one.');
  }

  function ics(s) {
    var tm = (s.time || '20:00').split(':'), d = dayDate(s, 1);
    var stamp = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(+tm[0]) + pad(+tm[1]) + '00';
    var txt = function (v) { return String(v).replace(/\\/g, '\\\\').replace(/[,;]/g, '\\$&').replace(/\r?\n/g, '\\n'); };
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim//luach40//HE', 'BEGIN:VEVENT', 'UID:luach40-' + s.start + '@hakelim.com',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART:' + stamp, 'DURATION:PT10M', 'RRULE:FREQ=DAILY;COUNT=40',
      'SUMMARY:' + txt(s.task), 'DESCRIPTION:' + txt('Mark it on the board: ' + PAGE), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + txt(s.task), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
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
    box.innerHTML = '<h2>My 40 day board</h2><p><b>Task:</b> ' + esc(s.task) + '</p><p><b>Small version:</b> ' + esc(s.small) + '</p><p><b>When and where:</b> ' + esc([s.time, s.place].join(' ')) + '</p><p><b>My why:</b> ' + esc(s.why) + '</p>' +
      '<p>Start: ' + short(dayDate(s, 1)) + ' · Day 40: ' + short(dayDate(s, 40)) + '</p><table>' + rows + '</table><p>Slipped? The board is not erased. Continue from the next square.</p><p>hakelim.com/kelim/maakav-hergelim</p>';
    window.print();
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-day],[data-mark],[data-act],[data-ex]');
    if (!b) return;
    var s = load();
    if (b.hasAttribute('data-ex')) { var f = root.querySelector('form'); f.task.value = b.getAttribute('data-ex'); f.task.focus(); return; }
    if (b.hasAttribute('data-mark') || b.hasAttribute('data-day')) {
      var t = today(s), n = b.hasAttribute('data-day') ? +b.getAttribute('data-day') : t;
      if (n > t) { var m = root.querySelector('.lh-msg'); if (m) m.textContent = 'That day has not arrived yet.'; return; }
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
      var fail = function () { out.innerHTML = 'Copy from here:<textarea rows="3" readonly></textarea>'; out.querySelector('textarea').value = link; out.querySelector('textarea').select(); };
      if (navigator.clipboard) navigator.clipboard.writeText(link).then(function () { out.textContent = 'Link copied. Keep it somewhere safe.'; }, fail); else fail();
      used('copy');
    }
    else if (act === 'take' || act === 'keep') {
      if (act === 'take') { var inc = incoming; if (s) inc.past = archive(s); save(inc); used('restore'); }
      incoming = null; board(act === 'take' ? 'Board loaded from the link.' : 'Keeping the board on this device.');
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
      if (!s) { save(incoming); incoming = null; used('restore'); return board('Board restored from the link.'); }
      var a = count(s), b = count(incoming);
      root.innerHTML = '<div class="lh-box"><h2>This device already has a board</h2><p>On device: ' + esc(s.task) + ' (' + a.all + ' days)</p><p>In the link: ' + esc(incoming.task) + ' (' + b.all + ' days)</p>' +
        '<div class="lh-row"><button type="button" class="btn btn-gold" data-act="take">Load the one in the link</button><button type="button" class="btn btn-line" data-act="keep">Keep the one on the device</button></div></div>';
      return;
    }
    board();
  }
  window.addEventListener('hashchange', function () { if (location.hash.indexOf('#b=') === 0) { incoming = unpack(location.hash.slice(3)); history.replaceState(null, '', location.pathname + location.search); start(); } });
  if (navigator.storage && navigator.storage.persist && load()) navigator.storage.persist().catch(function () {});
  start();
})();
