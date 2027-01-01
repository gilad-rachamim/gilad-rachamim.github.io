// התיק הרפואי: מלווה ומשפחה, וחיבור הכול למקום אחד (ייבוא מכלים באתר, דף עובדות לוועדה, קישורים).
// הכול במכשיר. מכלים אחרים רק קוראים ומעתיקים, אחרי אישור. למלווה יוצא רק מה שסומן במפורש.
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var M = node ? require('./tik-refui-megamot.js') : root.TR && root.TR.m;
  var Z = node ? require('./tik-refui-merkaz.js') : root.TR && root.TR.merkaz;
  var D = node ? require('./tik-refui-db.js') : root.TR && root.TR.db;
  if (!M || !Z || !D) return;

  var KOACH = 'imp-koach';
  var DATE = /^\d{4}-\d{2}-\d{2}$/, TIME = /^\d{2}:\d{2}$/;
  function r1(v) { return Math.round(v * 10) / 10; }
  function mean(a) { return r1(a.reduce(function (x, y) { return x + y; }, 0) / a.length); }

  // ---------- ייבוא ----------
  // get(key) מחזיר את הערך המפוענח מהאחסון המקומי, או null
  function reminders(raw, today) {
    var items = raw && Array.isArray(raw.items) ? raw.items : [], out = [];
    var freq = { d: 'day', n: 'day', w: 'week', m: 'month', y: 'year', o: 'once' };
    items.forEach(function (it) {
      if (!it || it.ex || !it.n || !freq[it.r] || !DATE.test(it.s || '')) return;
      if ((it.e && it.e < today) || (it.r === 'o' && it.s < today)) return;
      var times = (Array.isArray(it.times) ? it.times : []).filter(function (t) { return TIME.test(t); });
      (times.length ? times : ['']).forEach(function (time) {
        var x = {
          id: 'tz-' + it.id + (time ? '-' + time.replace(':', '') : ''), kind: 'free', date: it.s, time: time,
          text: it.n + (it.w ? ' – ' + it.w : '') + (it.o ? ' · ' + it.o : ''),
          freq: freq[it.r], every: it.r === 'n' ? Math.max(1, +it.every || 1) : 1, days: it.r === 'w' ? (it.days || []).map(Number) : []
        };
        if (it.e) x.till = it.e;
        out.push(x);
      });
    });
    return out;
  }
  function koachDays(raw) {
    return Object.keys(raw && typeof raw === 'object' ? raw : {}).filter(function (d) { return DATE.test(d) && raw[d] && raw[d].v >= 1 && raw[d].v <= 5; })
      .sort().map(function (d) { return [d, +raw[d].v]; });
  }
  function oldFrom(get) {
    var t = get('kelim-trufot'), m = get('kelim-madadim'), r = get('kelim-rofe');
    return {
      meds: t && Array.isArray(t.meds) ? t.meds.filter(Boolean) : [], allerg: (t && t.allerg) || '',
      madadim: m && Array.isArray(m.list) ? m.list.filter(Boolean) : [],
      rofe: r && Object.keys(r).some(function (k) { return typeof r[k] === 'string' && r[k].trim(); }) ? r : null
    };
  }
  var SOURCES = [
    { id: 'trufot', name: 'My medications', url: '/kelim/briut/trufot/', unit: 'Medications' },
    { id: 'madadim', name: 'health measurements log', url: '/kelim/briut/madadim/', unit: 'Measurements' },
    { id: 'rofe', name: 'Preparing for the doctor', url: '/kelim/briut/rofe/', unit: 'Page' },
    { id: 'tizkorot', name: 'reminders', url: '/kelim/briut/tizkorot/', unit: 'reminders' },
    { id: 'koach', name: 'How much energy I have today', url: '/nefesh/koach/', unit: 'days' }
  ];
  // מעתיק מקור אחד אל התיק. מוסיף רק מה שחסר, ולא דורס. מחזיר כמה נוספו
  function bring(s, id, get, today) {
    var old = oldFrom(get), n;
    var none = { meds: [], allerg: '', madadim: [], rofe: null };
    if (id === 'trufot') { n = D.importOld(s, Object.assign(none, { meds: old.meds, allerg: old.allerg }), today); return n.meds; }
    if (id === 'madadim') return D.importOld(s, Object.assign(none, { madadim: old.madadim }), today).events;
    if (id === 'rofe') return D.importOld(s, Object.assign(none, { rofe: old.rofe }), today).events;
    var p = s.profile = s.profile || {};
    n = 0;
    if (id === 'tizkorot') {
      var add = reminders(get('kelim-tizkorot'), today);
      if (!add.length) return 0;
      var rem = p.rem && typeof p.rem === 'object' ? p.rem : (p.rem = {});
      rem.own = rem.own || [];
      add.forEach(function (x) { if (!M.byId(rem.own, x.id)) { rem.own.push(x); n++; } });
    }
    if (id === 'koach') {
      var days = koachDays(get('nefesh-koach'));
      if (!days.length) return 0;
      if (!M.byId(M.custom(s), KOACH)) (p.custom = p.custom || []).push({ id: KOACH, name: 'Energy', type: 'number', unit: 'out of 5', good: 'up', freq: 'day' });
      days.forEach(function (d) {
        var lid = 'koach-' + d[0];
        if (M.byId(s.logs, lid)) return;
        var values = {}; values[KOACH] = d[1];
        s.logs.push({ id: lid, date: d[0], values: values, by: 'me' }); n++;
      });
    }
    return n;
  }
  // אילו מקורות מחזיקים משהו שעוד לא בתיק. עובד על עותק, לא נוגע בתיק
  function found(s, get, today) {
    return SOURCES.map(function (src) {
      var copy = D.normalize(JSON.parse(JSON.stringify(s)));
      return Object.assign({ n: bring(copy, src.id, get, today) }, src);
    }).filter(function (x) { return x.n > 0; });
  }

  // ---------- מה מחכה ----------
  function week(s, today) {
    var t = M.num(today), end = M.fromNum(t + 6), out = [];
    (s.doctors || []).forEach(function (d) {
      var day = String(d.next || '').slice(0, 10);
      if (day >= today && day <= end) out.push({ date: day, time: String(d.next).slice(11, 16), text: 'Appointment: ' + d.name });
    });
    ((s.profile && s.profile.rem && s.profile.rem.own) || []).forEach(function (r) {
      if (!r || !DATE.test(r.date || '') || !r.text) return;
      var day = Z.nextOn(r, today);
      if (day && day <= end) out.push({ date: day, time: r.time || '', text: (r.kind === 'vaada' ? 'Committee: ' : '') + r.text });
    });
    return out.sort(function (a, b) { return (a.date + a.time) < (b.date + b.time) ? -1 : 1; });
  }
  function weekLine(x) { return M.he(x.date) + (x.time ? ' ' + x.time : '') + ' · ' + x.text; }

  // ---------- עובדות מהיומן ----------
  // a,b: מספרי ימים (M.num). שורה לכל מדד שיש בו רישום
  function facts(s, a, b) {
    var out = [];
    var ids = M.shown(s);
    M.METRICS.concat(M.custom(s).filter(M.isScale)).forEach(function (m) {
      if (ids.indexOf(m.id) < 0) return;
      var vals = M.series(s.logs, m.id).filter(function (p) { return p[0] >= a && p[0] <= b; }).map(function (p) { return p[1]; });
      if (vals.length) out.push([m.name, 'Average ' + mean(vals) + ' out of 10 · ' + (vals.length === 1 ? 'One day' : vals.length + ' days') + ' with an entry']);
    });
    M.custom(s).filter(function (c) { return !M.isScale(c); }).forEach(function (c) {
      var f = M.trackFact(s, c, a, b);
      if (f) out.push([c.name, f]);
    });
    return out;
  }
  function weekEvents(s, today) {
    var t = M.num(today);
    return (s.events || []).filter(function (e) { return M.num(e.date) >= t - 6 && M.num(e.date) <= t; })
      .sort(function (a, b) { return M.num(b.date) - M.num(a.date); }).slice(0, 15);
  }
  // הסיכום למלווה: רק מה שסומן. בלי סימון – כלום
  function digest(s, today, pick) {
    var t = M.num(today), parts = [];
    var put = function (title, lines) { if (lines.length) parts.push([title, lines]); };
    if (pick.week) put('What\'s coming this week', week(s, today).map(weekLine));
    if (pick.logs) put('How the past week was', facts(s, t - 6, t).map(function (f) { return f[0] + ': ' + f[1]; }));
    var ids = pick.events || [];
    put('Things that happened', weekEvents(s, today).filter(function (e) { return ids.indexOf(e.id) >= 0; }).map(function (e) { return M.he(e.date) + ' · ' + e.text; }));
    if (pick.meds) put('Medications', (s.meds || []).filter(function (m) { return !m.stop && m.kind !== 'treatment'; }).map(function (m) { return m.name + (m.dose ? ' ' + m.dose : '') + (m.when ? ' · ' + m.when : ''); }));
    var note = String(pick.note || '').trim();
    return { k: 'm', at: today, name: pick.name ? (s.profile && s.profile.name) || '' : '', note: note, parts: parts };
  }

  var api = { SOURCES: SOURCES, reminders: reminders, bring: bring, found: found, week: week, facts: facts, digest: digest, weekEvents: weekEvents };
  if (node) { module.exports = api; return; }

  // ========== המסך ==========
  var TR = root.TR, C = TR.core, acts = TR.acts, views = TR.views;
  if (!C) return;
  TR.melave = api;
  var esc = C.esc, btn = C.btn, doc = root.document;
  var PAGE = 'https://hakelim.com/kelim/briut/tik-refui/';
  function S() { return TR.state; }
  function get(k) { try { return JSON.parse(root.localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function back() { return btn('tab', '← Back', 'home', 'tr-quiet'); }
  function screen(title, body) { return '<div class="tr-bayit"><h3 tabindex="-1">' + title + '</h3>' + body + '</div>'; }
  function ul(a) { return '<ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  function check(id, label, on, attr) { return '<label class="tr-check"><input type="checkbox" ' + (attr || 'data-pick') + '="' + esc(id) + '"' + (on ? ' checked' : '') + '> <span>' + label + '</span></label>'; }
  function picked(attr) { return [].map.call(doc.querySelectorAll('#tr-app [' + attr + ']:checked, .tr-sheet [' + attr + ']:checked'), function (el) { return el.getAttribute(attr); }); }
  function link(href, text, note) { return '<li><a href="' + href + '">' + text + '</a>' + (note ? ' <small>' + note + '</small>' : '') + '</li>'; }

  // ---------- בית המלווה ----------
  function lines() {
    var all = root.Rega && root.Rega.LINES;
    return all ? '<nav class="tr-lines" aria-label="Support lines">' + all.map(function (l) { return '<a href="' + esc(l.href) + '"><b dir="ltr">' + esc(l.num) + '</b> <span>' + esc(l.name) + '</span></a>'; }).join('') + '</nav>' : '';
  }
  function companionHome() {
    var w = week(S(), C.today()).map(weekLine);
    var seen = (S().events || []).filter(function (e) { return e.by === 'companion'; }).slice(-3).reverse();
    return screen('I\'m a companion',
      '<div class="tr-card"><div class="tr-f"><label for="tr-seen">What I see from the side</label><textarea id="tr-seen" rows="3" maxlength="500" placeholder="Briefly, what I saw"></textarea></div>' +
      check('show', 'Include in the doctor\'s page too', false, 'data-seen') + '<div class="tr-row">' + btn('seen_save', 'to save', '', 'tr-main') + '</div>' +
      '<p class="tr-mute">Will be marked "Companion\'s observation".</p>' + (seen.length ? ul(seen.map(function (e) { return M.he(e.date) + ' · ' + e.text; })) : '') + '</div>' +
      '<div class="tr-card"><h3>What\'s coming this week</h3>' + (w.length ? ul(w) : '<p class="tr-mute">No appointments or reminders recorded for the coming week.</p>') + '</div>' +
      '<div class="tr-card"><h3>For you too</h3><ul>' + link('/nefesh/mishpacha/', 'Explanation for the family') + link('/kelim/shikum/shaot/', 'Companion hours log') + link('/nefesh/rega/', 'A hard moment: breathing and grounding') + '</ul></div>' +
      lines() + '<div class="tr-row">' + btn('who_me', 'Back to "Me"', '', 'tr-sm') + btn('tab', 'The whole file', 'all', 'tr-sm') + '</div>');
  }
  var oldHome = views.home;
  views.home = function () { return S().profile.companion ? companionHome() : oldHome(); };
  acts.seen_save = function () {
    var el = doc.getElementById('tr-seen'), text = el && el.value.trim();
    if (!text) { C.toast('First write what you saw.'); return; }
    S().events.push({ id: D.uid(), date: C.today(), text: text, show: picked('data-seen').length > 0, doctorIds: [], by: 'companion' });
    C.used('seen'); C.save('Saved ✓');
  };
  function who(on) { S().profile.companion = on; C.used(on ? 'who_companion' : 'who_me'); C.save(); C.go('home'); }
  acts.who_me = function () { who(false); };
  acts.who_companion = function () { who(true); };

  var oldSettings = views.settings;
  if (oldSettings) views.settings = function () {
    var on = !!S().profile.companion;
    var b = function (act, label, sel) { return '<button type="button" class="tr-b' + (sel ? ' tr-on' : '') + '" data-act="' + act + '" aria-pressed="' + sel + '">' + (sel ? '✔ ' : '') + label + '</button>'; };
    return oldSettings() + '<div class="tr-bayit tr-settings"><div class="tr-set" role="group" aria-label="Who is using it now"><h4>Who is using it now</h4><div class="tr-grid">' + b('who_me', 'I', !on) + b('who_companion', 'Companion', on) + '</div><p class="tr-mute">The companion has a separate home screen, and their entries are marked.</p></div></div>';
  };

  // ---------- הסיכום השבועי למלווה ----------
  acts.digest = function () {
    var ev = weekEvents(S(), C.today());
    C.sheet('Weekly summary for a companion', '<p>Check what to include. Anything unchecked doesn\'t leave the phone.</p>' +
      check('week', 'What\'s coming this week (appointments and reminders)') + check('logs', 'How the week was (averages from entries)') + check('meds', 'My medications') + check('name', 'my name') +
      (ev.length ? '<h4>Things that happened – each one separately</h4>' + ev.map(function (e) { return check(e.id, esc(M.he(e.date) + ' · ' + e.text), false, 'data-ev'); }).join('') : '') +
      '<div class="tr-f"><label for="tr-help">How you can help me (optional)</label><textarea id="tr-help" rows="3" maxlength="500"></textarea></div>' +
      '<div class="tr-row">' + btn('digest_make', '🔒 Create an encrypted link', '', 'tr-main') + '</div>');
  };
  acts.digest_make = function () {
    var pick = { events: picked('data-ev'), note: (doc.getElementById('tr-help') || {}).value };
    picked('data-pick').forEach(function (k) { pick[k] = true; });
    var x = digest(S(), C.today(), pick), code = D.linkCode();
    if (!x.parts.length && !x.note) { C.toast('Check or write at least one thing.'); return; }
    D.seal(x, code).then(function (blob) {
      TR.link = PAGE + '#m=' + blob; TR.code = D.showCode(code);
      C.used('digest');
      C.sheet('The link for your companion is ready', digestHtml(x) + '<p>Code to open: <b class="tr-code" dir="ltr">' + TR.code + '</b></p><p class="tr-mute">Give the code separately from the link.</p><div class="tr-row">' +
        btn('digest_wa', 'Send on WhatsApp', '', 'tr-main') + btn('link_copy', 'Copy the link') + btn('code_copy', 'Copy the code') + '</div>');
    }, function () { C.toast('This browser doesn\'t support encryption.'); });
  };
  acts.digest_wa = function () { C.wa('My weekly summary (opens with a code I\'ll give separately):\n' + TR.link); };
  function digestHtml(x) {
    var parts = Array.isArray(x.parts) ? x.parts : [];
    return '<div class="tr-card"><p class="tr-mute">' + (x.name ? esc(x.name) + ' · ' : '') + 'As of ' + M.he(x.at || '') + '</p>' + (x.note ? '<h4>How you can help</h4><p>' + esc(x.note) + '</p>' : '') +
      parts.filter(Array.isArray).map(function (p) { return '<h4>' + esc(p[0]) + '</h4>' + ul(Array.isArray(p[1]) ? p[1] : []); }).join('') + '</div>';
  }
  // הצד של מי שקיבל את הקישור: רק קריאה, שום דבר לא נשמר
  TR.showDigest = function (x) {
    C.used('open_digest');
    C.sheet('A weekly summary shared with you', digestHtml(x) + '<p><a href="/nefesh/mishpacha/">Explanation for the family</a></p>' + lines(), 'tr-full');
  };
  var oldMore = views.more;
  if (oldMore) views.more = function () {
    return '<div class="tr-card"><h3>Weekly summary for a companion</h3><p class="tr-mute">Encrypted link. You choose what goes in.</p><div class="tr-row">' + btn('digest', 'Choose and create', '', 'tr-sm') + btn('tab', 'Bring in what I\'ve already recorded', 'import', 'tr-sm') + btn('tab', 'More tools on the site', 'links', 'tr-sm') + '</div></div>' + oldMore();
  };

  // ---------- להביא את מה שכבר רשמתי ----------
  var real = null;
  views.import = function () {
    if (S().demo) return screen('Bring in what I\'ve already recorded', '<p>This is the example. First open your own file, then import into it.</p><div class="tr-row">' + btn('import_open', 'Open my file', '', 'tr-main') + '</div>' + back());
    var list = found(S(), get, C.today());
    return screen('Bring in what I\'ve already recorded', (list.length ?
      '<p>Found on this phone, in other tools on the site. It gets copied into the file; the original tool stays as it is.</p>' + list.map(function (x) { return check(x.id, '<b>' + x.name + '</b> – ' + (x.id === 'rofe' ? 'What I wrote' : x.n + ' ' + x.unit), true, 'data-src'); }).join('') +
      '<div class="tr-row">' + btn('bring', 'Import selected', '', 'tr-main') + '</div>' :
      '<p>There\'s nothing new to import right now from the other tools on this phone.</p>') +
      '<p class="tr-mute">Nothing is imported from the recording journal: <a href="/nefesh/yoman/">there the recording is sent for transcription</a>.</p>' + back());
  };
  acts.import_open = function () {
    D.load().then(function (mine) { TR.setState(mine || D.empty()); C.go('import'); }, function () { C.toast('The browser doesn\'t allow saving (maybe private browsing).'); });
  };
  acts.bring = function () {
    var ids = picked('data-src'), n = 0;
    if (!ids.length) { C.toast('Nothing selected.'); return; }
    ids.forEach(function (id) { n += bring(S(), id, get, C.today()); });
    C.used('import'); C.save('Imported ' + n + '. The original tools stay as they were.');
  };
  acts.import_old = function () {
    if (S().demo) { acts.import_open(); return; }
    C.go('import');
  };

  // ---------- עוד כלים ----------
  views.links = function () {
    var g = function (title, items) { return '<h4>' + title + '</h4><ul>' + items.join('') + '</ul>'; };
    return screen('More tools on the site',
      g('Mind', [link('/nefesh/hayom/', 'My day'), link('/nefesh/michtav/', 'Letter for the next moment'), link('/nefesh/tmicha/', 'Support'), link('/nefesh/koach/', 'How much energy I have'), link('/nefesh/yoman/', 'Voice journal', '(the recording is sent for transcription)'), link('/kelim/tipul-post-trauma/', 'Therapists recommended by combat veterans with PTSD', '(separate page, contacts the server)')]) +
      g('Committee and rehabilitation', [link('/kelim/shikum/vaada/', 'Preparing for a medical committee'), link('/kelim/shikum/tik/', 'File for the Rehabilitation Department'), link('/kelim/shikum/yoman/', 'Pain and functioning journal'), link('/kelim/shikum/shaot/', 'Companion hours')]) +
      g('Reminders and family', [link('/kelim/briut/tizkorot/', 'Medication reminders'), link('/kelim/machshev/tizkoret/', 'Reminders for anything'), link('/nefesh/mishpacha/', 'Explanation for the family')]) + back());
  };

  // ---------- דף עובדות לוועדה ----------
  var oldRights = views.rights;
  if (oldRights) views.rights = function () {
    return oldRights() + '<div class="tr-card"><h3>Fact sheet for the committee, from the journal</h3><p class="tr-mute">What happened, what was recorded and what was tried. Facts only. Review it before handing it in.</p><div class="tr-row">' +
      [3, 6, 12].map(function (n) { return btn('facts', n + ' months', String(n), 'tr-sm'); }).join('') + '</div></div>';
  };
  acts.facts = function (months) {
    var s = S(), t = M.num(C.today()), a = t - Math.round((+months || 3) * 30.4);
    var inside = function (d) { return M.num(d) >= a && M.num(d) <= t; };
    var ev = (s.events || []).filter(function (e) { return inside(e.date); }).sort(function (x, y) { return M.num(x.date) - M.num(y.date); });
    var f = facts(s, a, t), recent = facts(s, t - 29, t), treat = TR.linesText ? TR.linesText().split('\n').filter(Boolean) : [];
    var visits = (s.visits || []).filter(function (v) { return inside(v.date); }).length;
    var part = function (title, rows) { return rows.length ? '<h3>' + title + '</h3>' + ul(rows) : ''; };
    var row = function (x) { return x[0] + ': ' + x[1]; };
    TR.printable = '<h2>Facts from the journal' + (s.profile.name ? ' – ' + esc(s.profile.name) : '') + '</h2><p>' + M.he(M.fromNum(a)) + ' to ' + M.he(C.today()) + (visits ? ' · Recorded visits: ' + visits : '') + '</p>' +
      part('What happened', ev.map(function (e) { return M.he(e.date) + ' · ' + e.text + (e.by === 'companion' ? ' (a caregiver\'s observation)' : ''); })) +
      part('Entries over the whole period', f.map(row)) + part('Entries in the last 30 days', recent.map(row)) + part('Treatments and medications tried', treat) +
      '<p class="tr-mute">Self-report. Not a medical record and not a determination of eligibility.</p>';
    C.used('facts');
    C.sheet('Fact sheet for the committee', TR.printable + '<div class="tr-row">' + btn('print', 'Print / PDF', '', 'tr-main') + '</div><p><a href="/kelim/shikum/vaada/">Preparing for a medical committee</a></p>', 'tr-wide');
  };
})(typeof window !== 'undefined' ? window : this);
