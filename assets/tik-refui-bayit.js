// התיק הרפואי: מסך בית רגוע (ארבעה כפתורים), "מה עכשיו", "איך אני היום", "הכול", הגדרות נגישות ומצב לילה.
// נטען אחרון, אחרי שאר קובצי tik-refui. לא משנה את מבנה המסד: מה שחדש נשמר רק תחת profile.
// מדידה: רק שמות פעולה קבועים, בלי תוכן. הכללים הטהורים נטענים גם ב-node לבדיקות.
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var M = node ? require('./tik-refui-megamot.js') : root.TR && root.TR.m;
  var DATA = ['doctors', 'visits', 'meds', 'changes', 'medlog', 'logs', 'events', 'tasks', 'docs', 'requests', 'questions'];
  var NIGHTS = ['auto', 'on', 'off'];

  // ---------- כללים טהורים ----------
  function hasData(s) {
    var p = s.profile || {};
    return DATA.some(function (k) { return (s[k] || []).length > 0; }) || !!(p.name || p.allergies || p.diagnoses || p.contactName);
  }
  // משלים הגדרות בזיכרון בלבד; הן נשמרות עם השמירה הרגילה הבאה, אף פעם לא בטעינה
  function ensure(s, mirror) {
    mirror = mirror || {};
    var p = s.profile = s.profile || {}, x = p.settings;
    if (!x || typeof x !== 'object') {
      // משתמש קיים עם נתונים נשאר במה שהוא מכיר (גם בלי לילה אוטומטי), ומקבל הצעה אחת
      var old = !s.demo && hasData(s);
      x = p.settings = {
        mode: old ? 'full' : mirror.mode === 'full' ? 'full' : 'simple',
        night: old ? 'off' : mirror.night || 'auto',
        font: mirror.font || 1,
        offered: !old
      };
    }
    if (x.mode !== 'full') x.mode = 'simple';
    if (NIGHTS.indexOf(x.night) < 0) x.night = 'auto';
    x.font = x.font === 2 || x.font === 3 ? x.font : 1;
    x.vib = x.vib === true;
    x.tts = x.tts === true;
    x.mic = x.mic !== false;
    x.offered = x.offered === true;
    if (typeof x.nightFrom !== 'number') x.nightFrom = 22;
    if (typeof x.nightTo !== 'number') x.nightTo = 6;
    p.sv = 2;
    return x;
  }
  function isNight(x, hour) { return x.night === 'on' || (x.night === 'auto' && (hour >= x.nightFrom || hour < x.nightTo)); }
  function isMorning(hour) { return hour >= 4 && hour < 12; }

  // "התוכנית שלי": מקור האמת הוא nefesh-plan; בתיק יש עותק כדי שייכנס לגיבוי
  // תוכנית שכל השדות בה ריקים נחשבת חסרה, כדי שלא תדרוס תוכנית ששוחזרה
  function filled(v) { return !!v && typeof v === 'object' && Object.keys(v).some(function (k) { return String(v[k] || '').trim() !== ''; }); }
  function syncPlan(s, store) {
    if (s.demo || !store) return;
    try {
      var raw = store.getItem('nefesh-plan');
      var v = raw ? JSON.parse(raw) : null;
      if (filled(v)) s.profile.plan = v;
      else if (filled(s.profile.plan)) store.setItem('nefesh-plan', JSON.stringify(s.profile.plan));
    } catch (e) {}
  }

  // חלונות השעות של תרופה לפי מה שהמשתמש כתב. אחרי חצות לא מציגים שוב, כדי שלא ייראה כמו מנה נוספת
  var SLOTS = [['am', /בוקר/, 5, 12, 'בוקר'], ['noon', /צה(ר|ו)יי?ם/, 11, 16, 'צהריים'], ['pm', /(^|[\s,ו+/])ה?ערב/, 17, 23, 'ערב'], ['bed', /שינה|לילה/, 20, 24, 'לפני השינה']];
  var NOT_DAILY = /צורך|שבוע|חודש|sos/i;

  function dayWord(n) { return n === 0 ? 'היום' : n === 1 ? 'מחר' : 'בעוד ' + n + ' ימים'; }

  // מנות להצגה עכשיו. כשיש תזכורות (M.dueToday): אותן שעות, ימים וסימון "לקחתי" כמו ב"התרופות של היום"
  function doses(s, meds, today, hour) {
    var out = [], p = s.profile || {}, did = p.did || {}, t = M.num(today);
    function add(m, key, time, extra) {
      out.push({ rank: 1, key: key, kind: 'med', id: m.id, take: extra, title: 'תרופה: ' + m.name + (m.dose ? ' · ' + m.dose : ''), sub: time + ' · אם כבר לקחת, לסמן' });
    }
    if (M.dueToday) {
      var taken = p.took && p.took.date === today && p.took.keys || [];
      M.dueToday(s, today).forEach(function (x) {
        var h = +x.time.slice(0, 2);
        if (x.med.kind !== 'treatment' && hour >= h - 1 && hour < Math.min(h + 4, 24) && taken.indexOf(x.key) < 0) add(x.med, 'm_' + x.key, x.time, x.key);
      });
      return out;
    }
    meds.forEach(function (m) {
      var when = String(m.when || '');
      if (NOT_DAILY.test(when) || (m.start && M.num(m.start) > t)) return;
      SLOTS.forEach(function (x) {
        var key = 'm_' + m.id + '_' + x[0];
        if (x[1].test(when) && hour >= x[2] && hour < x[3] && did[key] !== today) add(m, key, x[4]);
      });
    });
    return out;
  }

  // הדבר הבא היחיד. snoozed(key) = המשתמש ביקש "אחר כך"
  function nextThing(s, today, hour, snoozed) {
    var did = (s.profile && s.profile.did) || {}, t = M.num(today);
    var meds = (s.meds || []).filter(function (m) { return !m.stop && m.kind !== 'treatment'; });
    var out = doses(s, meds, today, hour);
    (s.doctors || []).forEach(function (d) {
      if (!d.next) return;
      var n = M.num(d.next) - t, key = 'v_' + d.id + '_' + d.next.slice(0, 10), time = d.next.slice(11, 16);
      if (n < 0 || n > 1 || did[key]) return;
      out.push({ rank: n === 0 ? 2 : 5, key: key, kind: 'visit', id: d.id, title: 'פגישה ' + dayWord(n) + ': ' + d.name, sub: time ? 'בשעה ' + time : '' });
    });
    meds.forEach(function (m) {
      var st = (M.renewal || M.stock)(m, today), rx = m.rx || 'ok';
      if (rx === 'asked' || !((st && st.low && rx !== 'got') || rx === 'need')) return;
      out.push({ rank: 3, key: 'rx_' + m.id, kind: 'rx', id: m.id, title: 'לבקש מרשם: ' + m.name, sub: st ? 'נשארו בערך ' + st.days + ' ימים' : 'סימנת שצריך לבקש' });
    });
    (s.tasks || []).forEach(function (k) {
      if (k.done) return;
      if (k.type === 'practice') {
        if ((k.dates || []).indexOf(today) < 0) out.push({ rank: 6, key: 'p_' + k.id, kind: 'practice', id: k.id, title: 'תרגול: ' + k.text, sub: 'רק אם מתאים עכשיו' });
        return;
      }
      var exp = k.expires && M.num(k.expires) - t <= 7, due = k.due && M.num(k.due) - t <= 2 && !k.waiting;
      if (!exp && !due) return;
      out.push({ rank: 4, key: 't_' + k.id, kind: 'task', id: k.id, title: k.text, sub: exp ? 'בתוקף עד ' + M.he(k.expires) : 'לתאריך ' + M.he(k.due) });
    });
    // תזכורות אישיות וועדה מהמרכז, ודחייה שנעשתה שם
    var Z = node ? require('./tik-refui-merkaz.js') : root.TR && root.TR.merkaz, put = (s.profile && s.profile.later) || {};
    if (Z) Z.items(s, today, {}).forEach(function (x) {
      if ((x.kind === 'own' || x.kind === 'vaada') && x.date === today) out.push({ rank: 4, key: x.key, kind: x.kind, id: x.id, occ: x.occ, title: x.title, sub: x.time ? 'בשעה ' + x.time : x.sub });
    });
    return out.filter(function (x) { return !(put[x.key] > today) && !(snoozed && snoozed(x.key)); }).sort(function (a, b) { return a.rank - b.rank; })[0] || null;
  }

  var NIGHT_Q = [
    ['hours', 'כמה שעות ישנת?', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return [n, n === 10 ? '10+' : String(n)]; })],
    ['nightmare', 'היה סיוט?', [[1, 'כן'], [0, 'לא']]],
    ['wakes', 'כמה פעמים התעוררת?', [0, 1, 2, 3, 4].map(function (n) { return [n, n === 4 ? '4+' : String(n)]; })]
  ];
  // השאלה הבאה ב"איך אני היום": ממשיכים מאיפה שעצרו, לפי מה שכבר נרשם היום
  function nextQuestion(s, today, hour, skip, started) {
    var night = {}, values = {};
    (s.logs || []).forEach(function (l) {
      if (l.date !== today) return;
      Object.keys(l.night || {}).forEach(function (k) { night[k] = true; });
      Object.keys(l.values || {}).forEach(function (k) { values[k] = true; });
    });
    if (isMorning(hour) || started) {
      for (var i = 0; i < NIGHT_Q.length; i++) {
        var q = NIGHT_Q[i];
        if (!night[q[0]] && !skip['n_' + q[0]]) return { type: 'n', key: q[0], title: q[1], options: q[2], night: true };
      }
    }
    var ids = M.shown(s);
    for (var j = 0; j < ids.length; j++) {
      var m = M.metric(s, ids[j]);
      if (m && m.id === 'sleep' && night.hours) continue;
      if (m && !values[m.id] && !skip['v_' + m.id]) return { type: 'v', key: m.id, good: m.good, title: m.name, options: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return [n, String(n)]; }) };
    }
    return null;
  }

  var api = { hasData: hasData, ensure: ensure, isNight: isNight, isMorning: isMorning, syncPlan: syncPlan, nextThing: nextThing, nextQuestion: nextQuestion };
  if (node) { module.exports = api; return; }

  // ========== ממשק ==========
  var TR = root.TR, C = TR && TR.core, DB = TR && TR.db;
  var app = root.document.getElementById('tr-app');
  if (!C || !app) return;
  TR.bayit = api;
  api.now = function () { return new Date(); };
  var views = TR.views, acts = TR.acts, esc = C.esc, btn = C.btn, doc = root.document;
  var oldHome = views.home;
  var day = { used: {} }, undo = null, memLater = {}, memSkip = {}, paused = false, entry = null;
  function S() { return TR.state; }
  function hour() { return api.now().getHours(); }
  function read(k) { try { return JSON.parse(root.localStorage.getItem(k) || 'null') || {}; } catch (e) { return {}; } }
  function write(k, v) { try { root.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function settings() { var x = ensure(S(), read('tr-ui')); syncPlan(S(), root.localStorage); return x; }
  function simple() { return settings().mode === 'simple'; }

  // ---------- מראה: פשוט/מלא, לילה, גודל כתב. לא שומר את התיק ----------
  function apply() {
    if (!S()) return;
    if (entry === null) entry = hour();
    var x = settings(), night = isNight(x, entry), html = doc.documentElement, site = read('hk-a11y');
    write('tr-ui', { mode: x.mode, night: x.night, font: x.font });
    app.classList.toggle('tr-simple', x.mode === 'simple');
    var tabs = app.querySelector('.tr-tabs'), tab = tabs && tabs.querySelector('[data-id=home]');
    if (tab) tab.textContent = x.mode === 'simple' ? 'בית' : 'המצב שלי';
    html.classList.toggle('tr-night', night);
    html.classList.toggle('tr-nomic', !x.mic);
    var dark = night || site.theme === 'dark' || (site.theme === 'auto' && !!root.matchMedia && root.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) html.setAttribute('data-theme', 'dark'); else html.removeAttribute('data-theme');
    var fs = x.font === 3 ? '150' : x.font === 2 ? '130' : site.fs;
    if (fs) html.setAttribute('data-fs', fs); else html.removeAttribute('data-fs');
  }
  // וו לליבה: אחרי כל ציור (מופעל כשמוסיפים ל-render את השורה שקוראת ל-TR.nav)
  var prevNav = TR.nav;
  TR.nav = function (tab) { if (prevNav) prevNav(tab); apply(); };

  function big(act, label, sub, id, cls) {
    return '<button type="button" class="tr-bb ' + (cls || '') + '" data-act="' + act + '"' + (id ? ' data-id="' + esc(id) + '"' : '') + '><span>' + label + '</span>' + (sub ? '<small>' + sub + '</small>' : '') + '</button>';
  }
  function speaker() { return settings().tts && root.speechSynthesis ? btn('read_aloud', '🔊 להקריא לי', '', 'tr-quiet') : ''; }
  function screen(title, body, cls) {
    apply();
    return '<div class="tr-bayit ' + (cls || '') + '"><h3 tabindex="-1">' + title + '</h3>' + body + speaker() + '</div>';
  }
  function back() { return btn('tab', '→ חזרה', 'home', 'tr-quiet'); }
  function focusHead() { var h = app.querySelector('.tr-bayit h3'); if (h && h.focus) h.focus({ preventScroll: true }); }
  function open(tab) { C.go(tab); focusHead(); }
  function commit() { if (S().demo) { C.render(); return; } C.save(); }

  // ---------- בית ----------
  var HARD = function () { return big('bayit_hard', 'קשה לי עכשיו', 'נשימה, קרקוע, קווי תמיכה', '', 'tr-hard'); };
  function meeting() {
    var d = C.nextDoctors()[0];
    if (!d) return '';
    var n = M.num(d.next) - M.num(C.today());
    return '<p class="tr-meet">פגישה קרובה: <b>' + esc(d.name) + '</b> ' + dayWord(n) + ' ' + btn('prep', 'להכין את הדף', d.id) + '</p>';
  }
  function support() {
    return M.lowMood(S().logs, C.today()) ? '<div class="tr-soft"><p>נראה שהימים האחרונים כבדים. לא חייבים לעבור את זה לבד.</p>' + btn('eran', 'להתקשר לער״ן 1201') + '</div>' : '';
  }
  function lines() {
    var all = root.Rega && root.Rega.LINES;
    return all ? '<nav class="tr-lines" aria-label="קווי תמיכה">' + all.map(function (l) { return '<a href="' + esc(l.href) + '"><b dir="ltr">' + esc(l.num) + '</b> <span>' + esc(l.name) + '</span></a>'; }).join('') + '</nav>' : '';
  }
  function bayit() {
    var t = C.today(), list = [
      HARD(),
      big('bayit_now', 'מה עכשיו', 'דבר אחד'),
      big('bayit_today', 'איך אני היום', 'חצי דקה, אפשר לעצור'),
      big('bayit_all', 'הכול', 'כל התיק')
    ];
    return screen('יום ' + C.weekday(t) + ' ' + M.he(t), list.join('') + meeting() + support() + lines(), 'tr-bayit-home');
  }
  function offer() {
    return '<div class="tr-card tr-bayit tr-offer"><h3>רוצים מסך פשוט יותר?</h3><p>ארבעה כפתורים גדולים, ובלילה המסך כהה. כל מה שרשמתם נשאר, ואפשר לחזור בכל רגע.</p><div class="tr-row">' + btn('offer_yes', 'לנסות', '', 'tr-main') + btn('offer_no', 'להישאר כמו עכשיו') + '</div></div>';
  }
  views.home = function () {
    var x = settings();
    if (x.mode === 'simple') return bayit();
    apply();
    return '<div class="tr-bayit">' + HARD() + '</div>' + oldHome() + (x.offered || S().demo ? '' : offer()) +
      '<div class="tr-row">' + btn('tab', 'הגדרות ונגישות', 'settings', 'tr-sm') + '</div>';
  };
  acts.offer_yes = function () { var x = settings(); x.mode = 'simple'; x.night = 'auto'; x.offered = true; C.used('offer_yes'); commit(); focusHead(); };
  acts.offer_no = function () { settings().offered = true; C.used('offer_no'); commit(); };

  // ---------- מה עכשיו ----------
  function snoozed(key) {
    var v = (S().demo ? memLater : read('tr-later'))[key];
    return !!v && v > api.now().getTime();
  }
  function current() { return nextThing(S(), C.today(), hour(), snoozed); }
  views.now = function () {
    if (paused) return screen('מה עכשיו', '<p class="tr-one" role="status">בסדר. זה יחכה.</p>' + back());
    var x = current(), h = '';
    if (undo) h += '<p class="tr-soft" role="status">סומן. ' + btn('now_undo', 'לבטל') + '</p>';
    if (!x) h += '<p class="tr-one">אין כלום דחוף. אפשר לנוח.</p>';
    else {
      h += '<p class="tr-one">' + esc(x.title) + '</p>' + (x.sub ? '<p class="tr-mute">' + esc(x.sub) + '</p>' : '') +
        big('now_done', { med: 'לקחתי', visit: 'ראיתי', rx: 'ביקשתי' }[x.kind] || 'עשיתי', '', x.key, 'tr-primary') + big('now_later', 'אחר כך', '', x.key) +
        (x.kind === 'visit' ? btn('prep', 'להכין את הדף לפגישה', x.id) : '') + (x.kind === 'rx' ? btn('rx', 'נוסח בקשה', x.id) : '');
    }
    return screen('מה עכשיו', h + back());
  };
  acts.bayit_now = function () { undo = null; paused = false; C.used('bayit_now'); open('now'); };
  acts.now_done = function (key) {
    var x = current(), s = S(), t = C.today();
    if (!x || x.key !== key) { C.render(); return; }
    if (x.kind === 'rx') {
      var m = M.byId(s.meds, x.id), rx = m.rx;
      m.rx = 'asked';
      undo = function () { m.rx = rx || 'ok'; };
    } else if (x.kind === 'task') {
      var k = M.byId(s.tasks, x.id), at = k.doneAt;
      k.done = true; k.doneAt = t;
      undo = function () { k.done = false; k.doneAt = at || ''; };
    } else if (x.kind === 'practice') {
      var p = M.byId(s.tasks, x.id);
      p.dates = p.dates || []; p.dates.push(t);
      undo = function () { p.dates = p.dates.filter(function (d) { return d !== t; }); };
    } else if (x.kind === 'own') {
      var r = s.profile.rem.own.filter(function (z) { return z.id === x.id; })[0], last = r.last;
      r.last = x.occ > t ? x.occ : t;
      undo = function () { r.last = last || ''; };
    } else if (x.take) {
      var was = s.profile.took, keys = was && was.date === t ? was.keys : [];
      s.profile.took = { date: t, keys: keys.concat(x.take) };
      undo = function () { s.profile.took = { date: t, keys: s.profile.took.keys.filter(function (k3) { return k3 !== x.take; }) }; };
    } else {
      var did = s.profile.did = s.profile.did || {};
      Object.keys(did).forEach(function (k2) { if (M.num(t) - M.num(did[k2]) > 60) delete did[k2]; });
      did[x.key] = t;
      undo = function () { delete s.profile.did[x.key]; };
    }
    if (settings().vib && root.navigator.vibrate) root.navigator.vibrate(30);
    C.used('now_done'); commit(); focusHead();
  };
  acts.now_undo = function () { if (!undo) return; undo(); undo = null; C.used('now_undo'); commit(); focusHead(); };
  // תרופה: שעה. פגישה: שלוש שעות. מרשם, משימה ותרגול: מחר בבוקר
  function later(key) {
    var d = api.now();
    if (key.indexOf('m_') === 0) return d.getTime() + 36e5;
    if (key.indexOf('v_') === 0) return d.getTime() + 3 * 36e5;
    var next = new Date(d.getTime());
    next.setDate(next.getDate() + 1); next.setHours(6, 0, 0, 0);
    return next.getTime();
  }
  acts.now_later = function (key) {
    var all = S().demo ? memLater : read('tr-later'), now = api.now().getTime();
    Object.keys(all).forEach(function (k) { if (all[k] < now) delete all[k]; });
    all[key] = later(key);
    if (!S().demo) write('tr-later', all);
    undo = null; paused = true; C.used('now_later'); C.render(); focusHead();
  };

  // ---------- איך אני היום ----------
  function who() { return S().profile.companion ? 'companion' : 'me'; }
  function todayLog() {
    var t = C.today(), by = who();
    return S().logs.filter(function (l) { return l.date === t && (l.by || 'me') === by; }).pop();
  }
  // דילוגים נזכרים ליום אחד: רק תאריך ומזהי שאלות
  function skipped() {
    var v = S().demo ? memSkip : read('tr-skip'), out = {};
    if (v.date === C.today()) (v.ids || []).forEach(function (id) { out[id] = true; });
    return out;
  }
  function question() { var l = todayLog(); return nextQuestion(S(), C.today(), hour(), skipped(), !!(l && l.night)); }
  views.today = function () {
    var q = question();
    if (!q) return screen('איך אני היום', '<p class="tr-one">זהו להיום. תודה.</p>' + back() + btn('tab', 'לרשום עוד', 'log', 'tr-quiet'));
    var h = (q.night ? '<p class="tr-mute">איך היה הלילה</p>' : '') + '<p class="tr-one">' + esc(q.title) + '</p>' +
      (q.type === 'v' ? '<p class="tr-mute">' + (q.good === 'up' ? '0 = הכי גרוע · 10 = הכי טוב' : '0 = אין בכלל · 10 = הכי חזק') + '</p>' : '') +
      '<div class="tr-nums">' + q.options.map(function (o) { return btn('day_answer', o[1], q.type + ':' + q.key + ':' + o[0]); }).join('') + '</div>' +
      big('day_skip', 'לדלג', '', q.type + '_' + q.key) + btn('tab', 'מספיק לעכשיו', 'home', 'tr-quiet');
    return screen('איך אני היום', h);
  };
  acts.bayit_today = function () { day = { used: {} }; C.used('bayit_today'); open('today'); };
  acts.day_skip = function (key) {
    var v = { date: C.today(), ids: Object.keys(skipped()).concat(key) };
    if (S().demo) memSkip = v; else write('tr-skip', v);
    C.render(); focusHead();
  };
  acts.day_answer = function (id) {
    var p = id.split(':'), s = S(), l = todayLog(), v = +p[2];
    if (!l) {
      l = { id: DB.uid(), date: C.today(), values: {}, by: who() };
      s.logs.push(l);
    }
    l.values = l.values || {};
    if (p[0] === 'n') { l.night = l.night || {}; l.night[p[1]] = p[1] === 'nightmare' ? !!v : v; }
    else l.values[p[1]] = v;
    var how = p[0] === 'n' ? 'night_log' : 'day_log';
    if (!day.used[how]) { day.used[how] = true; C.used(how); }
    C.save(); focusHead();
  };

  // ---------- קשה לי עכשיו ----------
  function logMoment() {
    C.form('מה קרה?', [{ k: 'text', l: 'במילים שלך', t: 'area', mic: true, req: true }], function (o) {
      S().events.push({ id: DB.uid(), date: C.today(), text: o.text, show: true, doctorIds: [], by: S().profile.companion ? 'companion' : 'me' });
      C.used('moment_log'); C.save(); // בדוגמה: שואלים לפני שמירה, שלא ייאבד מה שנכתב
    }, { intro: '<p class="tr-mute">יסומן "להציג לרופא". אפשר לשנות אחר כך ברישום.</p>' });
  }
  acts.bayit_hard = function () {
    C.used('bayit_hard');
    if (!root.Rega || !root.Rega.open) { acts.rega(); return; }
    var o = { used: function (a) { if (/^rega_[a-z_]{1,30}$/.test(a)) C.used(a); } };
    openCalm(o);
  };
  var calm = null; // המסך הפתוח, כשנפתח בתיק פתוח (יש בו דברים אישיים)
  function openCalm(o) {
    // בתיק נעול: בלי רישום לתיק ובלי התוכנית האישית
    var shut = locked();
    if (shut) o.hide = ['mine', 'plan']; else o.onLog = logMoment;
    var h = root.Rega.open(o);
    calm = !shut && h ? { h: h, used: o.used } : null;
  }
  function locked() { return !!(TR.locked && TR.locked()); }
  function lockHelp() {
    // התיק ננעל כשהמסך הרגוע פתוח: נשארים בו, בלי המילים, האנשים והתוכנית
    if (locked() && calm) {
      var c = calm;
      calm = null;
      if (c.h.el && c.h.el.isConnected) { c.h.close(); openCalm({ used: c.used }); }
    }
    var el = locked() && app.querySelector('.tr-lock');
    if (el && !el.querySelector('[data-act=bayit_hard]')) el.insertAdjacentHTML('beforeend', HARD());
  }
  var oldLock = acts.lock_now;
  if (oldLock) acts.lock_now = function () { oldLock.apply(this, arguments); lockHelp(); };

  // ---------- הכול ----------
  var GROUPS = [
    ['היום שלי', [['status', 'המצב שלי'], ['log', 'רישום'], ['reminders', 'תזכורות']]],
    ['הטיפול שלי', [['docs_r', 'הרופאים'], ['meds', 'תרופות ומעקב']]],
    ['לפגישה', [['visit', 'דף לפגישה'], ['doctor', 'דף למטפל'], ['rights', 'מה לבקש']]],
    ['התיק', [['files', 'מסמכים'], ['more', 'כרטיס חירום וגיבוי'], ['settings', 'הגדרות ונגישות'], ['import', 'להביא את מה שרשמתי'], ['links', 'עוד כלים באתר']]]
  ];
  views.all = function () {
    return screen('הכול', GROUPS.map(function (g) {
      return '<h4>' + g[0] + '</h4><div class="tr-grid">' + g[1].filter(function (i) { return views[i[0]]; }).map(function (i) { return btn('tab', i[1], i[0]); }).join('') + '</div>';
    }).join('') + back());
  };
  if (!views.reminders && TR.homeMeds) views.reminders = function () {
    return '<div class="tr-bayit"><h3 tabindex="-1">תזכורות</h3>' + back() + '</div>' + (TR.homeMeds() || '<p class="tr-mute">אין תרופות פעילות.</p>');
  };
  views.status = function () { apply(); return '<div class="tr-bayit"><h3 tabindex="-1">המצב שלי</h3>' + back() + '</div>' + oldHome(); };
  acts.bayit_all = function () { C.used('bayit_all'); open('all'); };

  // ---------- הגדרות ----------
  var SETS = [
    ['font', 'גודל כתב', [[1, 'רגיל'], [2, 'גדול'], [3, 'גדול מאוד']]],
    ['mode', 'איך נראה הבית', [['simple', 'פשוט'], ['full', 'מלא']]],
    ['night', 'מצב לילה', [['auto', 'לבד בלילה'], ['on', 'תמיד'], ['off', 'כבוי']]],
    ['tts', 'הקראה בקול', [[true, 'כן'], [false, 'לא']], 'מוסיף כפתור "להקריא לי". לא מקריא לבד.'],
    ['mic', 'הקלדה בדיבור', [[true, 'כן'], [false, 'לא']], 'את ההכתבה עושה הדפדפן, ובדרך כלל הקול נשלח לשירות הזיהוי שלו.'],
    ['vib', 'רטט', [[true, 'כן'], [false, 'לא']]]
  ];
  views.settings = function () {
    var x = settings();
    return screen('הגדרות ונגישות', SETS.map(function (g) {
      return '<div class="tr-set" role="group" aria-label="' + g[1] + '"><h4>' + g[1] + '</h4><div class="tr-grid">' + g[2].map(function (o) {
        var on = x[g[0]] === o[0];
        return '<button type="button" class="tr-b' + (on ? ' tr-on' : '') + '" data-act="set" data-id="' + g[0] + ':' + o[0] + '" aria-pressed="' + on + '">' + (on ? '✔ ' : '') + o[1] + '</button>';
      }).join('') + '</div>' + (g[3] ? '<p class="tr-mute">' + g[3] + '</p>' : '') + '</div>';
    }).join('') + '<div class="tr-set"><h4>נעילה בקוד</h4><div class="tr-grid">' + btn('tab', 'להגדרת הנעילה', 'more') + '</div></div>' + back(), 'tr-settings');
  };
  acts.set = function (id) {
    var p = id.split(':'), g = SETS.filter(function (z) { return z[0] === p[0]; })[0];
    if (!g) return;
    var o = g[2].filter(function (z) { return String(z[0]) === p[1]; })[0];
    if (!o) return;
    var x = settings();
    x[g[0]] = o[0];
    x.offered = true;
    if (g[0] === 'vib' && root.Rega && root.Rega.prefs) root.Rega.prefs.set({ vibrate: o[0] });
    C.used('set_' + g[0]);
    apply(); commit();
    var again = app.querySelector('[data-id="' + id + '"]');
    if (again && again.focus) again.focus({ preventScroll: true });
  };

  // ---------- הקראה (רק בלחיצה, ורק בקול שנמצא במכשיר) ----------
  acts.read_aloud = function () {
    var synth = root.speechSynthesis, el = app.querySelector('.tr-body');
    if (!synth || !el) return;
    if (synth.speaking) { synth.cancel(); return; }
    var all = synth.getVoices() || [], he = all.filter(function (v) { return /^(he|iw)/i.test(v.lang); });
    var local = he.filter(function (v) { return v.localService; })[0];
    if (all.length && !local) { C.toast('אין במכשיר קול עברי להקראה.'); return; }
    var u = new root.SpeechSynthesisUtterance(el.innerText.replace(/🔊 להקריא לי|→ /g, ''));
    u.lang = 'he-IL'; u.rate = 0.9;
    if (local) u.voice = local;
    C.used('read_aloud'); synth.speak(u);
  };

  // ---------- חיבורים ----------
  var oldBackup = acts.backup;
  if (oldBackup) acts.backup = function () { settings(); return oldBackup.apply(this, arguments); };
  var oldSet = TR.setState;
  TR.setState = function (s) { oldSet(s); apply(); };
  var boot = TR.afterBoot;
  TR.afterBoot = function () { if (boot) boot(); apply(); lockHelp(); };
  // הנעילה אחרי יציאה מהדף נוצרת בקובץ הנעילה, שנרשם לפנינו
  doc.addEventListener('visibilitychange', function () { if (!doc.hidden) { apply(); lockHelp(); } });
  // הליבה מציירת מחדש את הלשוניות בכל מסך, ולכן מחילים את המראה אחרי כל מסך
  Object.keys(views).forEach(function (k) {
    var draw = views[k];
    views[k] = function () { var h = draw.apply(this, arguments); apply(); return h; };
  });
  // לפני הציור הראשון: לילה לפי המראה השמורה, כדי שלא יהבהב מסך בהיר
  var m0 = read('tr-ui');
  if (m0.night && isNight({ night: m0.night, nightFrom: 22, nightTo: 6 }, hour())) doc.documentElement.setAttribute('data-theme', 'dark');
})(typeof window !== 'undefined' ? window : this);
