// התיק הרפואי: מעקבים אישיים. המשתמש מגדיר מה לעקוב, והרישום נכנס ליומן, למגמות ולדף למטפל.
// הכול נשאר בטלפון: הגדרות ב-profile.custom, רישומים ב-logs. כאן רק מבנה וספירה, בלי פרשנות.
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var M = node ? require('./tik-refui-megamot.js') : root.TR && root.TR.m;
  if (!M) return;

  var TYPES = [['scale', '0–10 scale'], ['yesno', 'Yes / No'], ['number', 'Number with a unit'], ['count', 'Event count'], ['text', 'Short text']];
  var GOOD = [['down', 'Lower is better'], ['up', 'Higher is better'], ['none', 'No direction – just "up" / "down"']];
  var FREQ = [['day', 'Every day'], ['week', 'Once a week'], ['any', 'Only when it happens']];
  function one(name, type, good, freq, extra) { return Object.assign({ name: name, type: type, good: good, freq: freq }, extra || {}); }
  var TEMPLATES = [
    { k: 'mine', l: 'My symptoms, in my own words', t: [one('My symptoms', 'text', 'none', 'any')] },
    { k: 'sleep', l: 'Sleep and nightmares', t: [one('Hours of sleep', 'number', 'none', 'day', { unit: 'hours' }), one('Nightmares', 'count', 'down', 'any')] },
    { k: 'trigger', l: 'Flashbacks and triggers', t: [one('Flashbacks and triggers', 'count', 'down', 'any')] },
    { k: 'panic', l: 'Panic attacks', t: [one('Panic attacks', 'count', 'down', 'any')] },
    { k: 'anger', l: 'Anger outbursts', t: [one('Anger outbursts', 'count', 'down', 'any')] },
    { k: 'dissoc', l: 'Dissociation episodes', t: [one('Dissociation episodes', 'count', 'down', 'any')] },
    { k: 'pain', l: 'Pain by area', ask: true, t: [one('Pain in ', 'scale', 'down', 'day')] },
    { k: 'migraine', l: 'Migraine', t: [one('Migraine', 'count', 'down', 'any')] },
    { k: 'sugar', l: 'Sugar', t: [one('Sugar', 'number', 'none', 'day', { unit: 'mg/dL' })] },
    { k: 'bp', l: 'Blood pressure', t: [one('Blood pressure – systolic', 'number', 'none', 'day'), one('Blood pressure – diastolic', 'number', 'none', 'day')] },
    { k: 'weight', l: 'Weight', t: [one('Weight', 'number', 'none', 'week', { unit: 'kg' })] },
    { k: 'drink', l: 'Fluid intake', t: [one('Fluid intake', 'number', 'none', 'day', { unit: 'cups' })] },
    { k: 'practice', l: 'Practice from therapy', t: [one('Practice from therapy', 'yesno', 'up', 'day')] },
    { k: 'cannabis', l: 'Medical cannabis (log only)', t: [one('Medical cannabis', 'count', 'none', 'any', { share: false })] }
  ];

  function remId(id) { return 'trk_' + id; }
  function reminderOf(s, id) { return ((s.profile.rem && s.profile.rem.own) || []).filter(function (r) { return r.id === remId(id); })[0]; }
  // התזכורת היא תזכורת אישית רגילה במרכז התזכורות (מקור אחד), עם מזהה שקשור למעקב
  function setReminder(s, t, time, today) {
    var rem = s.profile.rem && typeof s.profile.rem === 'object' ? s.profile.rem : (s.profile.rem = {});
    var old = reminderOf(s, t.id), freq = t.freq === 'week' ? 'week' : 'day';
    rem.own = (rem.own || []).filter(function (r) { return r.id !== remId(t.id); });
    time = String(time || '').slice(0, 5);
    if (!time) return;
    var same = old && old.time === time && old.freq === freq;
    rem.own.push({ id: remId(t.id), kind: 'free', text: 'Log: ' + t.name, date: same ? old.date : today, time: time, freq: freq, every: 1, days: same ? old.days || [] : [], last: same ? old.last || '' : '' });
  }
  function put(s, def, id) {
    var p = s.profile, t = Object.assign({ id: id }, def);
    p.custom = p.custom || [];
    var shown = M.shown(s).slice();
    p.custom.push(t);
    if (M.isScale(t)) p.metrics = shown.concat(id);
    return t;
  }
  function remove(s, id) {
    var p = s.profile, not = function (x) { return x !== id; };
    p.custom = (p.custom || []).filter(function (t) { return t.id !== id; });
    p.metrics = (p.metrics || []).filter(not);
    (s.doctors || []).concat(s.meds || []).forEach(function (o) { if (o.metrics) o.metrics = o.metrics.filter(not); });
    setReminder(s, { id: id }, '', '');
    s.logs = (s.logs || []).filter(function (l) {
      if (!l.values || l.values[id] === undefined) return true;
      delete l.values[id];
      return Object.keys(l.values).length > 0;
    });
  }

  var api = { TEMPLATES: TEMPLATES, put: put, remove: remove, setReminder: setReminder, reminderOf: reminderOf };
  if (node) { module.exports = api; return; }

  // ========== המסך ==========
  var TR = root.TR, C = TR.core, acts = TR.acts, views = TR.views;
  if (!C) return;
  TR.maakavim = api;
  var esc = C.esc, btn = C.btn;
  function S() { return TR.state; }
  function def(id) { return M.byId(M.custom(S()), id); }
  function now() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function entry(t, value, extra) {
    var l = Object.assign({ id: TR.db.uid(), date: C.today(), time: now(), values: {}, by: S().profile.companion ? 'companion' : 'me' }, extra || {});
    l.values[t.id] = value;
    S().logs.push(l);
    C.used('mk_log');
    C.save('Entry saved ✓');
  }
  function recent(t) { var n = M.num(C.today()); return M.trackFact(S(), t, n - 13, n); }
  function todays(t) { var n = M.num(C.today()); return M.entries(S(), t.id, n, n); }

  function row(t) {
    var h = '<div class="tr-mk"><h4>' + esc(t.name) + '</h4>';
    var fact = M.isScale(t) ? '' : recent(t);
    if (fact) h += '<p class="tr-mute">Last 14 days: ' + esc(fact) + '</p>';
    h += '<div class="tr-row">';
    var last = todays(t)[0], v = last && last.values[t.id];
    if (t.type === 'count') h += btn('mk_hit', '+ Happened just now', t.id, 'tr-main') + btn('mk_detail', 'With details', t.id);
    else if (t.type === 'yesno') h += btn('mk_yes', v === 1 ? '✔ Yes' : 'yes', t.id, v === 1 ? 'tr-main' : '') + btn('mk_no', v === 0 ? '✔ No' : 'not', t.id, v === 0 ? 'tr-main' : '');
    else if (t.type === 'number' || t.type === 'text') h += btn('mk_val', 'Log it', t.id, 'tr-main');
    else h += '<span class="tr-mute">Logged above, on the 0–10 scale</span>';
    if (!M.isScale(t)) h += btn('mk_hist', 'entries', t.id, 'tr-sm');
    return h + btn('mk_edit', 'Edit', t.id, 'tr-sm') + '</div></div>';
  }
  function card() {
    var all = M.custom(S());
    return '<div class="tr-card tr-mks"><h3>My trackers</h3>' +
      (all.length ? all.map(row).join('') : '<p class="tr-mute">Is there something specific you need to keep track of? Pick a template or build your own.</p>') +
      '<div class="tr-row">' + btn('mk_new', '+ New tracker') + btn('mk_tpl', 'Ready-made templates') + '</div></div>';
  }
  var baseLog = views.log;
  views.log = function () {
    var h = baseLog(), mark = '<div class="tr-card"><h3>Did something happen?';
    return h.indexOf(mark) < 0 ? h + card() : h.replace(mark, function () { return card() + mark; });
  };
  var baseHome = views.home;
  views.home = function () {
    var lines = M.custom(S()).filter(function (t) { return !M.isScale(t); }).map(function (t) { return [t.name, recent(t)]; }).filter(function (x) { return x[1]; });
    return baseHome() + (lines.length ? '<div class="tr-card"><h3>My trackers – 14 days</h3><ul class="tr-list">' + lines.map(function (x) { return '<li><span><b>' + esc(x[0]) + '</b>: ' + esc(x[1]) + '</span></li>'; }).join('') + '</ul></div>' : '');
  };

  function edit(t, preset) {
    var isNew = !t, v = t || preset || {}, r = t && api.reminderOf(S(), t.id);
    var fields = [{ k: 'name', l: 'Tracker name', v: v.name, req: true, ph: 'For example: dizziness' }];
    if (isNew) fields.push({ k: 'type', l: 'Type', t: 'select', o: TYPES, v: v.type || 'scale' });
    fields.push(
      { k: 'good', l: 'Which is better?', t: 'select', o: [['', 'Choose']].concat(GOOD), v: v.good || '', req: true },
      { k: 'unit', l: 'Unit (number trackers only)', v: v.unit },
      { k: 'freq', l: 'How often', t: 'select', o: FREQ, v: v.freq || 'day' },
      { k: 'doctorId', l: 'Which therapist it belongs to', t: 'select', o: [['', 'All therapists']].concat(S().doctors.map(function (d) { return [d.id, d.name]; })), v: v.doctorId },
      { k: 'share', l: 'Show on the appointment page and the therapist page', t: 'check', v: v.share !== false },
      { k: 'time', l: 'Reminder time (optional)', t: 'time', v: r ? r.time : '' }
    );
    C.form(isNew ? 'New tracker' : 'Edit tracker', fields, function (o) {
      var time = o.time;
      delete o.time;
      o.name = o.name.slice(0, 40);
      var x = t ? Object.assign(t, o) : put(S(), o, 'c' + TR.db.uid());
      setReminder(S(), x, time, C.today());
      C.used('mk_save');
      C.save(time ? 'Saved ✓ The reminder is on the reminders screen' : 'Saved ✓');
    }, isNew ? {} : { del: function () { remove(S(), t.id); C.save('Deleted'); } });
  }
  acts.mk_new = function () { edit(null); };
  acts.mk_edit = function (id) { var t = def(id); if (t) edit(t); };
  acts.mk_tpl = function () {
    C.sheet('Ready-made templates', '<p class="tr-mute">One tap adds the tracker. You can change everything later.</p><div class="tr-row">' + TEMPLATES.map(function (x) { return btn('mk_use', x.l, x.k); }).join('') + '</div>' +
      '<p class="tr-mute"><a href="https://www.ptsd.va.gov/professional/assessment/adult-sr/ptsd-checklist.asp" target="_blank" rel="noopener">The official PCL-5 questionnaire page</a> – in English, intended for professionals.</p>');
  };
  acts.mk_use = function (k) {
    var x = TEMPLATES.filter(function (z) { return z.k === k; })[0];
    if (!x) return;
    C.closeSheet();
    if (x.ask) { edit(null, x.t[0]); return; }
    var have = M.custom(S()).map(function (t) { return t.name; });
    var add = x.t.filter(function (d) { return have.indexOf(d.name) < 0; });
    if (!add.length) { C.toast('This tracker is already on the list.'); return; }
    add.forEach(function (d) { put(S(), d, 'c' + TR.db.uid()); });
    C.used('mk_tpl');
    C.save('Tracker added ✓');
  };
  acts.mk_hit = function (id) { var t = def(id); if (t) entry(t, 1); };
  function answer(id, v) {
    var t = def(id);
    if (!t) return;
    var today = C.today();
    S().logs = S().logs.filter(function (l) { return !(l.date === today && l.values && l.values[id] !== undefined && Object.keys(l.values).length === 1); });
    entry(t, v);
  }
  acts.mk_yes = function (id) { answer(id, 1); };
  acts.mk_no = function (id) { answer(id, 0); };
  acts.mk_val = function (id) {
    var t = def(id);
    if (!t) return;
    var isNum = t.type === 'number';
    C.form(t.name, [
      { k: 'v', l: isNum ? 'Number' + (t.unit ? ' (' + t.unit + ')' : '') : 'What to log', t: isNum ? 'number' : 'text', req: true },
      { k: 'date', l: 'Date', t: 'date', v: C.today(), req: true },
      { k: 'time', l: 'Time', t: 'time', v: now() }
    ], function (o) {
      var v = isNum ? Number(o.v) : o.v.slice(0, 300);
      if (isNum && !isFinite(v)) return 'A number is required.';
      entry(t, v, { date: o.date, time: o.time });
    });
  };
  acts.mk_detail = function (id) {
    var t = def(id);
    if (!t) return;
    C.form(t.name, [
      { k: 'what', l: 'What happened', ph: 'One line', mic: true },
      { k: 'where', l: 'Where' },
      { k: 'helped', l: 'What helped' },
      { k: 'level', l: 'Intensity (optional)', t: 'select', o: [['', 'without']].concat([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return [String(n), String(n)]; })) },
      { k: 'date', l: 'Date', t: 'date', v: C.today(), req: true },
      { k: 'time', l: 'Time', t: 'time', v: now() }
    ], function (o) {
      var x = { date: o.date, time: o.time, what: o.what, where: o.where, helped: o.helped };
      if (o.level !== '') x.level = Number(o.level);
      entry(t, 1, x);
    });
  };
  function history(t) {
    var list = M.entries(S(), t.id, 0, M.num(C.today()) + 1).slice(0, 60);
    return list.length ? '<ul class="tr-list">' + list.map(function (l) {
      var v = l.values[t.id];
      var what = t.type === 'count' ? [l.what, l.where && 'Where: ' + l.where, l.helped && 'Helped: ' + l.helped, typeof l.level === 'number' && 'Intensity ' + l.level].filter(Boolean).join(' · ') || 'Happened'
        : t.type === 'yesno' ? (v === 1 ? 'yes' : 'not') : v + (t.unit ? ' ' + t.unit : '');
      return '<li><span>' + M.he(l.date) + (l.time ? ' ' + esc(l.time) : '') + ' · ' + esc(what) + '</span>' + btn('mk_del', 'Delete', l.id + '|' + t.id, 'tr-sm') + '</li>';
    }).join('') + '</ul>' : '<p class="tr-mute">No entries yet.</p>';
  }
  acts.mk_hist = function (id) { var t = def(id); if (t) C.sheet(t.name, history(t)); };
  acts.mk_del = function (key) {
    var p = key.split('|'), t = def(p[1]);
    if (!t || !root.confirm('Delete this entry?')) return;
    S().logs = S().logs.filter(function (l) { return l.id !== p[0]; });
    C.closeSheet();
    C.save('Deleted');
    acts.mk_hist(t.id);
  };
})(typeof window !== 'undefined' ? window : this);
