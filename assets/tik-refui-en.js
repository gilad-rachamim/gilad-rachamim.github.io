// התיק הרפואי: הליבה של הממשק (לשוניות, טפסים) + "המצב שלי", רישום, רופאים ותרופות.
// כל המידע נשאר בטלפון. כפתורים ולא קישורים לכל דבר שמכיל מידע אישי, כדי שמדידת הכניסות לא תראה אותו.
(function () {
  'use strict';
  var TR = window.TR, M = TR.m, DB = TR.db;
  var app = document.getElementById('tr-app');
  if (!app) return;

  var TABS = [['home', 'My condition'], ['log', 'Log'], ['docs_r', 'Doctors'], ['meds', 'Medications'], ['files', 'Documents'], ['visit', 'For the session'], ['doctor', 'For the therapist'], ['rights', 'What to ask for'], ['more', 'More']];
  var views = TR.views = {}, acts = TR.acts = {};
  var ui = TR.ui = { tab: 'home', doctorId: '', filter: '', medId: '' };
  var state = null;

  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function used(how) { if (window.toolUsed) window.toolUsed('tik_refui', { how: how }); }
  function toast(t) {
    var el = document.getElementById('tr-toast');
    el.textContent = t; el.classList.add('on');
    clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('on'); }, 3500);
  }
  var NEWER = 'A new version is available – refresh the page. What was just done was not saved.';
  var DEMO = 'This is an example – nothing is saved. For a real file, tap "Start my file".';
  var demoBefore = null, demoFile = null; // הדוגמה לפני הכתיבה האחרונה, והקובץ שצורף בזמן הדוגמה
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function save(msg) {
    if (state.demo) return saveFromDemo(msg);
    if (DB.newer(state)) { toast(NEWER); return DB.load().then(function (s) { if (s) TR.setState(s); }); }
    render();
    return write(msg);
  }
  function write(msg) {
    return DB.save(state).then(function () { ensurePersist(); if (msg) toast(msg); }, function (e) {
      if (e && e.message === 'stale') return; // ההודעה והטעינה מחדש ב-reloadState
      toast(e && e.message === 'newer' ? NEWER : 'Couldn\'t save on the phone (maybe private browsing or no space).');
    });
  }
  // שתי לשוניות (או אפליקציה ודפדפן): טוענים את מה שנשמר בצד השני, ולא באמצע טופס פתוח
  var behind = false;
  function reloadState(msg) {
    return DB.load().then(function (s) { TR.setState(s || DB.empty()); if (msg) setTimeout(function () { toast(msg); }, 0); }, function () {});
  }
  function catchUp() {
    if (!behind || state.demo || document.querySelector('.tr-sheet')) return;
    behind = false; reloadState();
  }
  DB.listen(function () { behind = false; closeSheet(); reloadState('The file was updated in another tab and I loaded it. The last action needs to be done again.'); },
    function () { behind = true; catchUp(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) catchUp(); });
  document.addEventListener('focusin', catchUp);
  // כתיבה בדוגמה לא נבלעת: שואלים, ויוצרים תיק אמיתי עם מה שנכתב (קודם טוענים, כדי לא לדרוס תיק קיים)
  function saveFromDemo(msg) {
    var now = state, before = demoBefore, file = demoFile;
    demoBefore = clone(now); demoFile = null;
    render();
    if (!DB.adopt(before, now, null).count || !window.confirm('Save this to my file?')) { toast(DEMO); return Promise.resolve(); }
    return DB.load().then(function (mine) {
      var r = DB.adopt(before, now, mine);
      TR.state = state = r.state;
      var rec = file && state.docs.filter(function (d) { return !before.docs.some(function (x) { return x.id === d.id; }) && !d.fileId; }).pop();
      var kept = rec ? DB.putFile(rec.id, file).then(function () { rec.fileId = rec.id; rec.fileName = file.name; }, function () {}) : Promise.resolve();
      return kept.then(function () { render(); used('start'); return write(msg || 'Saved to my file ✓'); });
    }, function () { toast('The browser doesn\'t allow saving (maybe private browsing).'); });
  }
  // בקשה מהדפדפן לא למחוק את התיק כשחסר מקום או כשלא נכנסים כמה ימים
  var asked = false;
  function ensurePersist() {
    var st = navigator.storage;
    if (asked || !st || !st.persist || !st.persisted) return;
    asked = true;
    st.persisted().then(function (on) { return on || st.persist(); }).then(function (on) { TR.persisted = on; if (ui.tab === 'more') render(); }).catch(function () {});
  }
  function btn(act, label, id, cls) { return '<button type="button" class="tr-b ' + (cls || '') + '" data-act="' + act + '"' + (id ? ' data-id="' + esc(id) + '"' : '') + '>' + label + '</button>'; }
  function today() { return M.iso(); }
  function doc(id) { return M.byId(state.doctors, id); }
  function med(id) { return M.byId(state.meds, id); }
  function docName(id) { var d = doc(id); return d ? d.name : ''; }
  function docOptions(withNone) { return (withNone === false ? [] : [['', 'Unassigned']]).concat(state.doctors.map(function (d) { return [d.id, d.name]; })); }
  function isTalk(id) { var d = doc(id); return !!d && d.kind === 'talk'; }
  // מי רשם תרופה: מטפלים בשיחה לא מופיעים
  function rxOptions() { return docOptions().filter(function (o) { return !isTalk(o[0]); }); }
  function practiceBtn(k) { var on = (k.dates || []).indexOf(today()) >= 0; return btn('practice_done', on ? '✔ I did it today' : 'I did it today', k.id, 'tr-sm' + (on ? ' tr-on' : '')); }
  function practiceWeek(k) { return (k.dates || []).filter(function (d) { var n = M.num(today()) - M.num(d); return n >= 0 && n < 7; }).length; }
  function goalsHtml(d) {
    return '<ul class="tr-list">' + (d.goals || []).map(function (g) {
      var last = (g.marks || [])[(g.marks || []).length - 1], now = last && last[0] === today() ? last[1] : '';
      return '<li><span>' + esc(g.text) + ' <small>' + (last ? 'Last report: ' + (M.GOAL[last[1]] || '') + ' · ' + M.he(last[0]) : 'Not marked yet') + '</small></span><span class="tr-row">' +
        ['up', 'same', 'down'].map(function (k) { return btn('goal_mark', M.GOAL[k], d.id + ':' + g.id + ':' + k, 'tr-sm' + (now === k ? ' tr-on' : '')); }).join('') + '</span></li>';
    }).join('') + '</ul>';
  }
  function metricOptions() { return M.metrics(state).map(function (m) { return [m.id, m.name]; }); }
  function inDays(date) { var n = M.num(date) - M.num(today()); return n === 0 ? 'Today' : n === 1 ? 'tomorrow' : n > 1 ? 'in ' + n + ' days' : 'earlier by ' + (-n) + ' days'; }
  var WEEK = ['First', 'Monday', 'Third', 'Wednesday', 'Thursday', 'Sixth', 'Shabbat'];
  function weekday(date) { return WEEK[new Date(date + 'T12:00').getDay()]; }
  function nextDoctors() {
    return state.doctors.filter(function (d) { return d.next && d.next.slice(0, 10) >= today(); }).sort(function (a, b) { return a.next < b.next ? -1 : 1; });
  }
  function copy(text, ok) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(ok || 'Copied'); }, function () { window.prompt('Copy from here:', text); });
    else window.prompt('Copy from here:', text);
  }
  function wa(text) { window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener'); }
  function download(name, blob) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }

  // ---------- חלון טופס כללי ----------
  // fields: [{k,l,t:'text|area|date|datetime-local|number|select|checks|check|password',o:[[v,label]],v,ph,req}]
  var dlg = null;
  function closeSheet() { if (dlg) { dlg.remove(); dlg = null; document.body.style.overflow = ''; if (dlg === null && TR.lastFocus && TR.lastFocus.isConnected) TR.lastFocus.focus(); } }
  function sheet(title, body, cls) {
    closeSheet();
    TR.lastFocus = document.activeElement;
    dlg = document.createElement('div');
    dlg.className = 'tr-sheet ' + (cls || '');
    dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-label', title);
    dlg.setAttribute('data-noread', '');
    dlg.innerHTML = '<div class="tr-box"><div class="tr-head"><h3>' + esc(title) + '</h3><button type="button" class="tr-x" data-act="close" aria-label="Close">×</button></div>' + body + '</div>';
    document.body.appendChild(dlg);
    document.body.style.overflow = 'hidden';
    dlg.addEventListener('click', onClick);
    dlg.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
    var f = dlg.querySelector('input:not([type=checkbox]):not([type=range]),textarea') || dlg.querySelector('.tr-x');
    if (f && !/date/.test(f.type)) f.focus();
    return dlg;
  }
  // שדות נוספים שהמשתמש מגדיר (שם + ערך) לרופא, תרופה, ביקור ומסמך. נשמרים על הרשומה, לא נכנסים לדף למטפל
  function extraRow(p) { p = p || {}; return '<div class="tr-exrow"><input name="ex_n" aria-label="Field name" placeholder="Name (e.g., device)" value="' + esc(p.n || '') + '"><input name="ex_v" aria-label="Value" placeholder="Value" value="' + esc(p.v || '') + '"></div>'; }
  function extraText(list) { return (Array.isArray(list) ? list : []).map(function (p) { return p && (p.n || p.v) ? [p.n, p.v].filter(Boolean).join(': ') : ''; }).filter(Boolean).join(' · '); }
  acts.ex_more = function (_, b) { b.insertAdjacentHTML('beforebegin', extraRow()); b.previousElementSibling.querySelector('input').focus(); };
  function fieldHtml(f, i) {
    if (f.t === 'extra') return '<fieldset class="tr-f"><legend>' + esc(f.l) + '</legend>' + (f.v && f.v.length ? f.v : [{}]).map(extraRow).join('') + '<button type="button" class="tr-b tr-sm" data-act="ex_more">+ Another field</button></fieldset>';
    var id = 'tr-f-' + i, v = f.v === undefined || f.v === null ? '' : f.v;
    var lab = '<label for="' + id + '">' + esc(f.l) + '</label>';
    if (f.t === 'select') return '<div class="tr-f">' + lab + '<select id="' + id + '" name="' + f.k + '">' + f.o.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></div>';
    if (f.t === 'checks') return '<fieldset class="tr-f"><legend>' + esc(f.l) + '</legend><div class="tr-chips">' + f.o.map(function (o) { return '<label class="tr-chip"><input type="checkbox" name="' + f.k + '" value="' + esc(o[0]) + '"' + ((v || []).indexOf(o[0]) >= 0 ? ' checked' : '') + '><span>' + esc(o[1]) + '</span></label>'; }).join('') + '</div></fieldset>';
    if (f.t === 'check') return '<label class="tr-check"><input type="checkbox" name="' + f.k + '"' + (v ? ' checked' : '') + '> <span>' + esc(f.l) + '</span></label>';
    if (f.t === 'area') return '<div class="tr-f">' + lab + '<textarea id="' + id + '" name="' + f.k + '" rows="' + (f.rows || 3) + '" placeholder="' + esc(f.ph || '') + '">' + esc(v) + '</textarea>' + (f.mic && micOk() ? '<button type="button" class="tr-b tr-sm" data-act="mic" data-id="' + id + '">🎤 Dictate</button>' : '') + '</div>';
    return '<div class="tr-f">' + lab + '<input id="' + id + '" name="' + f.k + '" type="' + (f.t || 'text') + '" value="' + esc(v) + '" placeholder="' + esc(f.ph || '') + '"' + (f.t === 'number' ? ' min="0" step="any" inputmode="decimal"' : '') + '></div>';
  }
  function form(title, fields, onSave, opts) {
    opts = opts || {};
    var box = sheet(title, (opts.intro || '') + '<form novalidate>' + fields.map(fieldHtml).join('') + '<p class="tr-err" aria-live="polite"></p><div class="tr-row"><button type="submit" class="tr-b tr-main">' + (opts.ok || 'to save') + '</button>' + (opts.del ? '<button type="button" class="tr-b tr-del">Delete</button>' : '') + '</div></form>');
    var f = box.querySelector('form');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var out = {};
      fields.forEach(function (x) {
        if (x.t === 'checks') out[x.k] = [].map.call(f.querySelectorAll('[name="' + x.k + '"]:checked'), function (c) { return c.value; });
        else if (x.t === 'check') out[x.k] = f.querySelector('[name="' + x.k + '"]').checked;
        else if (x.t === 'extra') out[x.k] = [].map.call(f.querySelectorAll('.tr-exrow'), function (r) { return { n: r.querySelector('[name="ex_n"]').value.trim(), v: r.querySelector('[name="ex_v"]').value.trim() }; }).filter(function (p) { return p.n || p.v; });
        else out[x.k] = f.querySelector('[name="' + x.k + '"]').value.trim();
      });
      var miss = fields.filter(function (x) { return x.req && !out[x.k]; })[0];
      var err = miss ? 'Missing: ' + miss.l : onSave(out, closeSheet);
      if (typeof err === 'string') { f.querySelector('.tr-err').textContent = err; return; }
      if (err !== false) closeSheet();
    });
    if (opts.del) box.querySelector('.tr-del').addEventListener('click', function () { if (window.confirm('Delete? This can\'t be undone.')) { opts.del(); closeSheet(); } });
  }

  // ---------- הכתבה בקול (רק אם הדפדפן תומך, ורק אחרי הסבר) ----------
  function micOk() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
  acts.mic = function (id) {
    var ok = false;
    try { ok = localStorage.getItem('tr-mic') === '1'; } catch (e) {}
    if (!ok) {
      if (!window.confirm('Please note: dictation is done by your browser, and your voice is usually sent to its recognition service (Google\'s, for example). Everything else in your file stays on your phone only.\n\nContinue to dictation?')) return;
      try { localStorage.setItem('tr-mic', '1'); } catch (e) {}
    }
    var R = window.SpeechRecognition || window.webkitSpeechRecognition, r = new R(), el = document.getElementById(id);
    r.lang = 'en-US'; r.interimResults = false;
    r.onresult = function (e) { el.value = (el.value ? el.value + ' ' : '') + e.results[0][0].transcript; };
    r.onerror = function () { toast('Dictation didn\'t work. You can type instead.'); };
    r.start(); toast('Listening…');
  };

  // ---------- גרף קטן ----------
  function spark(points, span, marks) {
    if (!points.length) return '';
    var W = 220, H = 44, x = function (d) { return (W - 4 - (span ? d / span : 1) * (W - 8)).toFixed(1); }, y = function (v) { return (H - 4 - v / 10 * (H - 8)).toFixed(1); };
    return '<svg class="tr-spark" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true" direction="ltr">' +
      (marks || []).map(function (m) { return '<line x1="' + x(m[0]) + '" x2="' + x(m[0]) + '" y1="2" y2="' + (H - 2) + '" class="mk"/>'; }).join('') +
      '<polyline points="' + points.map(function (p) { return x(p[0]) + ',' + y(p[1]); }).join(' ') + '"/>' +
      points.map(function (p) { return '<circle cx="' + x(p[0]) + '" cy="' + y(p[1]) + '" r="1.8"/>'; }).join('') + '</svg>';
  }
  function arrow(dir) { return '<span class="tr-dir d-' + dir + '">' + M.ARROW[dir] + '</span>'; }

  // ========== 1. המצב שלי ==========
  views.home = function () {
    var t = today(), h = '';
    var ms = M.shown(state).map(function (i) { return M.metric(state, i); }).filter(Boolean);
    var trends = ms.map(function (m) { var r = M.trend(state.logs, m, t); r.m = m; return r; });
    h += '<button type="button" class="tr-big" data-act="quick">✍️ 30-second check-in</button>';
    if (TR.homeBackup) h += TR.homeBackup();
    if (M.lowMood(state.logs, t)) h += '<div class="tr-soft"><p>The past few days seem heavy. You don\'t have to get through this alone.</p><div class="tr-row">' + btn('rega', 'A moment to breathe') + btn('eran', 'Call ERAN at 1201') + '</div></div>';
    if (TR.homeMeds) h += TR.homeMeds();
    var next = nextDoctors()[0];
    h += '<div class="tr-card"><h3>Next appointment</h3>' + (next ?
      '<p><b>' + esc(next.name) + '</b> · ' + inDays(next.next.slice(0, 10)) + ' (' + M.he(next.next) + (next.next.slice(11, 16) ? ' at ' + next.next.slice(11, 16) : '') + ')</p><div class="tr-row">' + btn('prep', 'Prepare the appointment sheet', next.id, 'tr-main') + '</div>'
      : '<p class="tr-mute">No appointment recorded. Add one under the doctor in the "Doctors" tab.</p>') + '</div>';
    h += '<div class="tr-card"><h3>Where I stand</h3><p class="tr-mute">The last two weeks compared with the two weeks before</p><ul class="tr-list">' + trends.map(function (r) {
      return '<li><span>' + esc(r.m.name) + ' <small>' + [M.moveText(r), M.countText(r)].filter(Boolean).join(' ') + '</small></span>' + arrow(r.dir) + '</li>';
    }).join('') + '</ul></div>';
    var low = state.meds.map(function (m) { return { m: m, s: M.renewal(m, t) }; }).filter(function (x) { return x.s || x.m.rx === 'need'; }).sort(function (a, b) { return (a.s ? a.s.askBy : '') < (b.s ? b.s.askBy : '') ? -1 : 1; });
    if (low.length) h += '<div class="tr-card"><h3>Prescriptions</h3><ul class="tr-list">' + low.map(function (x) {
      return '<li><span><b>' + esc(x.m.name) + '</b> <small>' + (x.s ? (x.s.low ? '⚠️ ' : '') + 'Days left: ' + x.s.days + ' · request a prescription by ' + weekday(x.s.askBy) + ' ' + M.he(x.s.askBy) : 'Marked: need to request') + '</small></span>' + btn('rx', 'Request wording', x.m.id, 'tr-sm') + '</li>';
    }).join('') + '</ul></div>';
    var open = state.tasks.filter(function (k) { return !k.done; }).sort(function (a, b) { return (a.due || '9') < (b.due || '9') ? -1 : 1; });
    h += '<div class="tr-card"><h3>Open tasks</h3>' + (open.length ? '<ul class="tr-list">' + open.map(taskLi).join('') + '</ul>' : '<p class="tr-mute">No open tasks.</p>') + '<div class="tr-row">' + btn('task', '+ Task / test / referral', '', 'tr-sm') + '</div></div>';
    return h;
  };
  // כפתורים ולא קישורים, כדי שמדידת הלחיצות לא תגלה מצב רוח נמוך
  acts.rega = function () { window.location.href = '/nefesh/rega/'; };
  acts.eran = function () { window.location.href = 'tel:1201'; };
  acts.practice_done = function (id) {
    var k = M.byId(state.tasks, id); k.dates = k.dates || [];
    var i = k.dates.indexOf(today());
    if (i < 0) k.dates.push(today()); else k.dates.splice(i, 1);
    used('practice'); save();
  };
  function taskLi(k) {
    if (k.type === 'practice' && !k.done) return '<li><span>' + esc(k.text) + ' <small>' + esc(['Practice', docName(k.doctorId), 'In the past week: ' + practiceWeek(k) + ' days'].filter(Boolean).join(' · ')) + '</small></span><span class="tr-row">' + practiceBtn(k) + btn('task', 'Edit', k.id, 'tr-sm') + '</span></li>';
    var flags = [];
    if (k.due) flags.push((M.num(k.due) < M.num(today()) ? '⚠️ Past due: ' : 'By ') + M.he(k.due));
    if (k.expires) flags.push(M.num(k.expires) < M.num(today()) ? '⚠️ The referral has expired' : 'Valid until ' + M.he(k.expires));
    if (k.waiting) flags.push('Waiting for an answer');
    if (k.doctorId) flags.push(docName(k.doctorId));
    return '<li><label class="tr-check"><input type="checkbox" data-chg="taskdone" data-id="' + k.id + '"' + (k.done ? ' checked' : '') + '> <span>' + esc(k.text) + ' <small>' + esc(flags.join(' · ')) + '</small></span></label>' + btn('task', 'Edit', k.id, 'tr-sm') + '</li>';
  }
  acts.taskdone = function (id, el) { var k = M.byId(state.tasks, id); k.done = el.checked; k.doneAt = el.checked ? today() : ''; save(); };
  acts.task = function (id, preset) {
    var k = id ? M.byId(state.tasks, id) : (preset && !preset.nodeType ? preset : {});
    form(id ? 'Edit task' : 'New task', [
      { k: 'text', l: 'What needs to be done', v: k.text, req: true, ph: 'Blood test / referral / form' },
      { k: 'type', l: 'Type', t: 'select', o: [['test', 'Examination'], ['referral', 'Referral'], ['form', 'Form / approval'], ['practice', 'Practice between sessions'], ['other', 'Other']], v: k.type || 'test' },
      { k: 'doctorId', l: 'doctor', t: 'select', o: docOptions(), v: k.doctorId },
      { k: 'due', l: 'By when', t: 'date', v: k.due },
      { k: 'expires', l: 'Referral / approval valid until', t: 'date', v: k.expires },
      { k: 'waiting', l: 'Done, waiting for an answer', t: 'check', v: k.waiting }
    ], function (o) {
      if (o.type === 'referral' && isTalk(o.doctorId)) return 'A talk therapy track has no referrals. Choose another type or another doctor.';
      if (!id) { o.id = DB.uid(); o.done = false; state.tasks.push(o); } else Object.assign(k, o);
      used('task'); save('Saved');
    }, id ? { del: function () { state.tasks = state.tasks.filter(function (x) { return x.id !== id; }); save(); } } : {});
  };
  acts.prep = function (id) { ui.doctorId = id; go('visit'); };

  // ========== 2. רישום שוטף ==========
  acts.quick = function () { go('log'); };
  views.log = function () {
    var ms = M.shown(state).map(function (i) { return M.metric(state, i); }).filter(Boolean);
    var h = '<div class="tr-card"><h3>How is today?</h3><p class="tr-mute">0 = not at all / weakest, 10 = the most. Touch only what you want.</p>' +
      (state.profile.companion ? '<p class="tr-soft">Companion mode is on: the entry will be marked as a companion\'s observation.</p>' : '') +
      ms.map(function (m) {
        return '<fieldset class="tr-scale"><legend>' + esc(m.name) + '</legend><div>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return '<label><input type="radio" name="s-' + m.id + '" value="' + n + '" data-metric="' + m.id + '"><span>' + n + '</span></label>'; }).join('') + '</div></fieldset>';
      }).join('') + '<div class="tr-row">' + btn('savelog', 'Save entry', '', 'tr-main') + btn('metrics', 'Which measures to show', '', 'tr-sm') + '</div></div>';
    h += '<div class="tr-card"><h3>Did something happen?</h3><p class="tr-mute">"I had an attack on Monday", "I threw up after the pill". So you don\'t forget to tell the doctor.</p><div class="tr-row">' + btn('event', '+ Add an event', '', 'tr-main') + '</div></div>';
    var ev = state.events.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 40);
    if (ev.length) h += '<div class="tr-card"><h3>What I\'ve been through</h3><ul class="tr-list">' + ev.map(function (e) {
      return '<li><span>' + M.he(e.date) + ' · ' + esc(e.text) + ' <small>' + [e.show ? (e.told ? 'Already told the doctor' : '📌 Show the doctor') : '', (e.doctorIds || []).map(docName).filter(Boolean).join(', '), e.by === 'companion' ? 'Companion\'s observation' : ''].filter(Boolean).join(' · ') + '</small></span>' + btn('event', 'Edit', e.id, 'tr-sm') + '</li>';
    }).join('') + '</ul></div>';
    return h;
  };
  acts.savelog = function () {
    var values = {};
    [].forEach.call(app.querySelectorAll('input[data-metric]:checked'), function (c) { values[c.getAttribute('data-metric')] = +c.value; });
    if (!Object.keys(values).length) { toast('Choose at least one measure.'); return; }
    state.logs.push({ id: DB.uid(), date: today(), values: values, by: state.profile.companion ? 'companion' : 'me' });
    used('log'); save('Entry saved ✓'); go('home');
  };
  acts.metrics = function () {
    form('Which measures to show', [
      { k: 'metrics', l: 'Measures', t: 'checks', o: metricOptions(), v: M.shown(state) },
      { k: 'name', l: 'New personal measure (optional)', ph: 'For example: dizziness' },
      { k: 'good', l: 'For the new measure, which is better?', t: 'select', o: [['down', 'A low number (like pain)'], ['up', 'A high number (like energy)'], ['none', 'No direction – just "up" / "down"']], v: 'down' }
    ], function (o) {
      if (o.name) { var id = 'c' + DB.uid(); state.profile.custom.push({ id: id, name: o.name.slice(0, 24), good: o.good }); o.metrics.push(id); }
      state.profile.metrics = o.metrics; save('Saved');
    });
  };
  acts.event = function (id) {
    var e = id ? M.byId(state.events, id) : {};
    var fields = [
      { k: 'text', l: 'What happened', t: 'area', v: e.text, req: true, mic: true },
      { k: 'date', l: 'When', t: 'date', v: e.date || today() },
      { k: 'show', l: 'Show the doctor', t: 'check', v: id ? e.show : true }
    ];
    if (state.doctors.length) fields.push({ k: 'doctorIds', l: 'Which doctor this relates to (none checked = all)', t: 'checks', o: docOptions(false), v: e.doctorIds });
    form(id ? 'Edit event' : 'What happened?', fields, function (o) {
      o.doctorIds = o.doctorIds || [];
      if (!id) { o.id = DB.uid(); o.by = state.profile.companion ? 'companion' : 'me'; state.events.push(o); } else Object.assign(e, o);
      used('event'); save('Saved');
    }, id ? { del: function () { state.events = state.events.filter(function (x) { return x.id !== id; }); save(); } } : {});
  };

  // ========== 3. הרופאים ==========
  var FIELDS = [['Body', 'Body'], ['Mind', 'Mind'], ['Rehabilitation', 'Rehabilitation'], ['pain', 'pain'], ['Other', 'Other']];
  views.docs_r = function () {
    var h = '<div class="tr-row">' + btn('doctor_edit', '+ Add a doctor', '', 'tr-main') + '</div>';
    h += state.doctors.map(function (d) {
      var vs = M.visitsOf(state, d.id), ms = state.meds.filter(function (m) { return m.doctorId === d.id && !m.stop; });
      if (d.kind === 'talk') return talkCard(d, vs);
      return '<div class="tr-card"><h3>' + esc(d.name) + '</h3><p class="tr-mute">' + esc([d.field, d.other, d.place, d.freq, extraText(d.extra)].filter(Boolean).join(' · ')) + '</p>' +
        '<p>' + (d.next ? 'Next appointment: <b>' + M.he(d.next) + ' ' + esc(d.next.slice(11, 16)) + '</b>' : 'No appointment recorded') + ' · ' + vs.length + ' visits' + (ms.length ? ' · Medications: ' + esc(ms.map(function (m) { return m.name; }).join(', ')) : '') + '</p>' +
        '<div class="tr-row">' + btn('visit_new', 'What was agreed at the visit', d.id, 'tr-main') + btn('prep', 'Appointment sheet', d.id, 'tr-sm') + btn('doctor_edit', 'Edit', d.id, 'tr-sm') + (d.next ? btn('remind', 'Calendar reminder', d.id, 'tr-sm') : '') + '</div></div>';
    }).join('') || '';
    if (!state.doctors.length) h += '<p class="tr-mute">Each doctor has their own "care track": visits, medications, measures and an appointment sheet.</p>';
    var fields = state.doctors.map(function (d) { return d.field; }).filter(function (x, i, a) { return x && a.indexOf(x) === i; });
    var vs = M.visitsOf(state).filter(function (v) { var d = doc(v.doctorId); return !ui.filter || v.doctorId === ui.filter || (d && d.field === ui.filter); });
    h += '<div class="tr-card"><h3>All visits to date</h3><label class="tr-f">Filter <select data-chg="filter"><option value="">All</option>' +
      state.doctors.map(function (d) { return '<option value="' + d.id + '"' + (ui.filter === d.id ? ' selected' : '') + '>' + esc(d.name) + '</option>'; }).join('') +
      fields.map(function (f) { return '<option value="' + esc(f) + '"' + (ui.filter === f ? ' selected' : '') + '>Field: ' + esc(f) + '</option>'; }).join('') + '</select></label>' +
      (vs.length ? '<ol class="tr-line">' + vs.map(function (v) {
        var dc = state.docs.filter(function (x) { return x.visitId === v.id; });
        return '<li><b>' + M.he(v.date) + ' · ' + esc(docName(v.doctorId) || 'doctor') + '</b>' + (v.fromDoctor ? ' <small>Summary returned by the therapist</small>' : '') + '<p>' + esc(visitText(v)) + '</p>' +
          dc.map(function (x) { return btn('file_open', '📄 ' + esc(x.title), x.id, 'tr-sm'); }).join('') + btn('visit_edit', 'Edit', v.id, 'tr-sm') + '</li>';
      }).join('') + '</ol>' : '<p class="tr-mute">No visits recorded yet.</p>') + '</div>';
    return h;
  };
  acts.filter = function (_, el) { ui.filter = el.value; render(); };
  function talkCard(d, vs) {
    var pr = state.tasks.filter(function (k) { return k.doctorId === d.id && k.type === 'practice' && !k.done; });
    return '<div class="tr-card"><h3>' + esc(d.name) + '</h3><p class="tr-mute">' + esc(['Talk / movement therapy', d.other, d.place, d.freq, extraText(d.extra)].filter(Boolean).join(' · ')) + '</p>' +
      '<p>' + (d.next ? 'Next appointment: <b>' + M.he(d.next) + ' ' + esc(d.next.slice(11, 16)) + '</b>' : 'No appointment recorded') + ' · ' + vs.length + ' sessions</p>' +
      '<h4>My goals</h4>' + ((d.goals || []).length ? goalsHtml(d) : '<p class="tr-mute">It\'s worth writing 2–4 goals and marking your progress now and then.</p>') +
      (pr.length ? '<h4>Practice between sessions</h4><ul class="tr-list">' + pr.map(taskLi).join('') + '</ul>' : '') +
      '<div class="tr-row">' + btn('session', 'After the session (one minute)', d.id, 'tr-main') + btn('goals', 'Edit goals', d.id, 'tr-sm') + btn('practice_new', '+ Practice', d.id, 'tr-sm') + btn('topic', '+ Topic to discuss', d.id, 'tr-sm') + btn('prep', 'Appointment sheet', d.id, 'tr-sm') + btn('doctor_edit', 'Edit', d.id, 'tr-sm') + (d.next ? btn('remind', 'Calendar reminder', d.id, 'tr-sm') : '') + '</div></div>';
  }
  acts.practice_new = function (doctorId) { acts.task('', { type: 'practice', doctorId: doctorId }); };
  acts.topic = function (doctorId) {
    form('What to discuss at the next session', [{ k: 'text', l: 'Topic', t: 'area', req: true, mic: true }], function (o) { state.questions.push({ id: DB.uid(), doctorId: doctorId, text: o.text, done: false }); used('question'); save('Added'); });
  };
  acts.goals = function (doctorId) {
    var d = doc(doctorId), old = d.goals || [];
    form('My goals with ' + d.name, [0, 1, 2, 3].map(function (i) { return { k: 'g' + i, l: 'Goal ' + (i + 1), v: old[i] && old[i].text, ph: i ? '' : 'For example: leave the house once a day' }; }), function (o) {
      d.goals = [0, 1, 2, 3].map(function (i) { return o['g' + i] ? { id: old[i] ? old[i].id : DB.uid(), text: o['g' + i], marks: old[i] ? old[i].marks || [] : [] } : null; }).filter(Boolean);
      used('goals'); save('Saved');
    }, { intro: '<p class="tr-mute">2–4 goals, in your own words. To delete a goal, leave its line empty.</p>' });
  };
  acts.goal_mark = function (key) {
    var p = key.split(':'), g = M.byId(doc(p[0]).goals, p[1]);
    g.marks = (g.marks || []).filter(function (k) { return k[0] !== today(); });
    g.marks.push([today(), p[2]]);
    used('goal_mark'); save('Marked ✓');
  };
  // אחרי פגישת טיפול: רישום של דקה
  acts.session = function (doctorId) {
    var d = doc(doctorId), qs = state.questions.filter(function (q) { return q.doctorId === doctorId && !q.done; });
    var fields = [
      { k: 'date', l: 'Session date', t: 'date', v: today(), req: true },
      { k: 'came', l: 'What came up in the session', t: 'area', mic: true },
      { k: 'took', l: 'What I took away', t: 'area', mic: true },
      { k: 'practice', l: 'Practice until the next session (one line per exercise)', t: 'area', rows: 2 },
      { k: 'next', l: 'The next session', t: 'datetime-local' }
    ];
    if (qs.length) fields.push({ k: 'asked', l: 'What have you already talked about? (Anything unchecked stays for next time)', t: 'checks', o: qs.map(function (q) { return [q.id, q.text]; }) });
    fields.push({ k: 'forgot', l: 'What to discuss at the next session (one line per topic)', t: 'area', rows: 2 });
    var lines = function (s) { return (s || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); };
    form('After the session with ' + d.name, fields, function (o) {
      state.visits.push({ id: DB.uid(), doctorId: doctorId, date: o.date, decided: '', came: o.came, took: o.took });
      lines(o.practice).forEach(function (x) { state.tasks.push({ id: DB.uid(), doctorId: doctorId, text: x, type: 'practice', dates: [], done: false }); });
      (o.asked || []).forEach(function (q) { var x = M.byId(state.questions, q); if (x) x.done = true; });
      lines(o.forgot).forEach(function (x) { state.questions.push({ id: DB.uid(), doctorId: doctorId, text: x, done: false }); });
      state.events.forEach(function (e) { if (e.show && e.date <= o.date && (e.doctorIds || []).indexOf(doctorId) >= 0) e.told = true; });
      d.next = o.next || ''; d.top = [];
      used('session'); save('Session saved ✓');
    });
  };
  function visitText(v) { return [v.came && 'What came up: ' + v.came, v.took && 'What I took away: ' + v.took, v.decided, extraText(v.extra)].filter(Boolean).join(' · ') || 'Not recorded'; }
  acts.doctor_edit = function (id) {
    var d = id ? doc(id) : {};
    form(id ? 'Edit doctor' : 'New doctor', [
      { k: 'name', l: 'Doctor\'s / therapist\'s name', v: d.name, req: true, ph: 'Dr. ...' },
      { k: 'kind', l: 'Track type', t: 'select', o: [['', 'doctor'], ['talk', 'Talk or movement therapy (psychologist, social worker, physiotherapy)']], v: d.kind || '' },
      { k: 'field', l: 'Field', t: 'select', o: FIELDS, v: d.field || 'Body' },
      { k: 'other', l: 'Details (optional)', v: d.other, ph: 'Orthopedist, psychiatrist, family doctor' },
      { k: 'place', l: 'Location', v: d.place },
      { k: 'freq', l: 'How often you meet', v: d.freq, ph: 'Once a month' },
      { k: 'next', l: 'The next session', t: 'datetime-local', v: d.next },
      { k: 'metrics', l: 'Measures that belong to this doctor', t: 'checks', o: metricOptions(), v: d.metrics || [] },
      { k: 'extra', l: 'Additional fields (optional)', t: 'extra', v: d.extra }
    ], function (o) {
      if (!id) { o.id = DB.uid(); o.top = []; state.doctors.push(o); } else Object.assign(d, o);
      if (o.kind === 'talk') state.meds.forEach(function (m) { if (m.doctorId === (id || o.id)) m.doctorId = ''; });
      used('doctor'); save('Saved');
    }, id ? { del: function () { state.doctors = state.doctors.filter(function (x) { return x.id !== id; }); save(); } } : {});
  };
  acts.visit_new = function (doctorId) {
    var d = doc(doctorId);
    if (d.kind === 'talk') { acts.session(doctorId); return; }
    var qs = state.questions.filter(function (q) { return q.doctorId === doctorId && !q.done; });
    var myMeds = state.meds.filter(function (m) { return !m.stop && m.kind !== 'treatment'; });
    var fields = [
      { k: 'date', l: 'Visit date', t: 'date', v: today(), req: true },
      { k: 'decided', l: 'What was decided', t: 'area', mic: true, ph: 'In a sentence or two' },
      { k: 'tasks', l: 'Tasks (one line per task)', t: 'area', ph: 'Blood test\nReferral to an orthopedist' },
      { k: 'due', l: 'Tasks due by', t: 'date' },
      { k: 'next', l: 'The next session', t: 'datetime-local' }
    ];
    if (qs.length) fields.push({ k: 'asked', l: 'Which questions were already asked? (Anything unchecked moves to the next appointment)', t: 'checks', o: qs.map(function (q) { return [q.id, q.text]; }) });
    fields.push({ k: 'forgot', l: 'What I forgot to ask (one line per question)', t: 'area' });
    if (myMeds.length) fields.push({ k: 'medchange', l: 'Was there a change in medication? The change form will open after saving', t: 'select', o: [['', 'not'], ['new', 'New medication']].concat(myMeds.map(function (m) { return [m.id, 'Change in ' + m.name]; })) });
    fields.push({ k: 'extra', l: 'Additional fields (optional)', t: 'extra' });
    form('What was agreed with ' + d.name, fields, function (o, close) {
      var vid = DB.uid();
      state.visits.push({ id: vid, doctorId: doctorId, date: o.date, decided: o.decided, extra: o.extra });
      (o.tasks || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (x) { state.tasks.push({ id: DB.uid(), doctorId: doctorId, text: x, type: 'other', due: o.due, done: false }); });
      (o.asked || []).forEach(function (q) { var x = M.byId(state.questions, q); if (x) x.done = true; });
      (o.forgot || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (x) { state.questions.push({ id: DB.uid(), doctorId: doctorId, text: x, done: false }); });
      state.events.forEach(function (e) { if (e.show && e.date <= o.date && (!e.doctorIds.length || e.doctorIds.indexOf(doctorId) >= 0)) e.told = true; });
      d.next = o.next || ''; d.top = [];
      used('visit'); save('The visit was saved, and the tasks moved to the home screen ✓');
      close();
      if (o.medchange === 'new') acts.med_edit('', doctorId); else if (o.medchange) acts.med_change(o.medchange);
      return false;
    });
  };
  acts.visit_edit = function (id) {
    var v = M.byId(state.visits, id);
    var fields = [{ k: 'date', l: 'Date', t: 'date', v: v.date, req: true }, { k: 'doctorId', l: 'Doctor / therapist', t: 'select', o: docOptions(), v: v.doctorId }];
    if (isTalk(v.doctorId)) fields.push({ k: 'came', l: 'What came up in the session', t: 'area', v: v.came, mic: true }, { k: 'took', l: 'What I took away', t: 'area', v: v.took, mic: true });
    if (!isTalk(v.doctorId) || v.decided) fields.push({ k: 'decided', l: 'What was decided', t: 'area', v: v.decided, mic: true });
    fields.push({ k: 'extra', l: 'Additional fields (optional)', t: 'extra', v: v.extra });
    form('Edit visit', fields,
      function (o) { Object.assign(v, o); save('Saved'); }, { del: function () { state.visits = state.visits.filter(function (x) { return x.id !== id; }); save(); } });
  };

  // ========== 4. תרופות ==========
  var RX = [['ok', 'I have it'], ['need', 'Need to request'], ['asked', 'Requested'], ['got', 'Received']];
  var SIDE = ['Drowsiness', 'Insomnia', 'Nausea', 'Headache', 'Dizziness', 'Dry mouth', 'Weight gain', 'Loss of appetite', 'Constipation', 'Diarrhea', 'Fatigue', 'Restlessness', 'Lower sex drive', 'Sweating', 'Tremor', 'Blurriness'];
  views.meds = function () {
    var t = today();
    var h = '<div class="tr-row">' + btn('med_edit', '+ Medication or treatment', '', 'tr-main') + btn('lines', 'All the tracks I\'ve tried', '', 'tr-sm') + btn('allmeds', 'All medications from all doctors', '', 'tr-sm') + '</div>';
    var now = state.meds.filter(function (m) { return !m.stop; });
    if (TR.calCard) h += TR.calCard();
    h += now.map(function (m) {
      var st = M.stock(m, t), rn = M.renewal(m, t), times = M.remindTimes(m), ba = M.beforeAfter(state, m, t), help = M.lastHelp(state, m.id);
      var due = !state.medlog.some(function (l) { return l.medId === m.id && M.num(t) - M.num(l.date) < 7; });
      return '<div class="tr-card"><h3>' + esc(m.name) + (m.dose ? ' <small>' + esc(m.dose) + '</small>' : '') + '</h3><p class="tr-mute">' + esc([m.when, m.reason && 'For ' + m.reason, docName(m.doctorId) && 'Prescribed by: ' + docName(m.doctorId), m.start && 'From ' + M.he(m.start), extraText(m.extra)].filter(Boolean).join(' · ')) + '</p>' +
        (st ? '<p class="' + (st.low ? 'tr-warn' : '') + '">Remaining, approximately: ' + st.days + ' days' + (rn ? ' · renew prescription by ' + weekday(rn.askBy) + ' ' + M.he(rn.askBy) : '') + '</p>' : '') +
        '<p>⏰ ' + (times.length ? 'Reminders: <b dir="ltr">' + times.join(' · ') + '</b>' : 'No reminders') + '</p>' +
        (m.kind === 'treatment' ? '' : '<label class="tr-f">Prescription <select data-chg="rxstate" data-id="' + m.id + '">' + RX.map(function (r) { return '<option value="' + r[0] + '"' + ((m.rx || 'ok') === r[0] ? ' selected' : '') + '>' + r[1] + '</option>'; }).join('') + '</select></label>') +
        '<p>' + (help ? 'Last report: <b>' + M.HELP[help] + '</b>' : 'You haven\'t reported yet whether it helps') + (due ? ' · <span class="tr-warn">Time to report this week</span>' : '') + '</p>' +
        (ba ? '<details class="tr-ba"><summary>Before and after – since ' + M.CHANGE[ba.type] + ' on ' + M.he(ba.date) + '</summary><ul class="tr-list">' + ba.rows.map(function (r) { return '<li><span>' + esc(r.name) + ' <small>' + [M.moveText(r), M.countText(r, true)].filter(Boolean).join(' ') + '</small></span>' + arrow(r.dir) + '</li>'; }).join('') + '</ul>' + (ba.also.length ? '<p>Also changed during that period: ' + esc(ba.also.join(', ')) + '</p>' : '') + '<p class="tr-mute">' + M.BA_NOTE + '</p><p class="tr-q">' + esc(ba.question) + '</p><div class="tr-row">' + btn('addq', 'Add the question to the appointment', m.id, 'tr-sm') + btn('ask_up', 'Ask about increasing', m.id, 'tr-sm') + btn('ask_down', 'About decreasing', m.id, 'tr-sm') + btn('ask_stay', 'About staying', m.id, 'tr-sm') + '</div></details>' : '') +
        '<div class="tr-row">' + btn('helps', 'Is it helping me?', m.id, 'tr-main') + btn('rem', '⏰ Reminders and calendar', m.id, 'tr-sm') + btn('med_change', 'Dose change / stop', m.id, 'tr-sm') + (m.kind === 'treatment' ? '' : btn('rx', 'Prescription request wording', m.id, 'tr-sm')) + btn('med_edit', 'Edit', m.id, 'tr-sm') + '</div></div>';
    }).join('');
    if (!now.length) h += '<p class="tr-mute">No active medications.</p>';
    var old = state.meds.filter(function (m) { return m.stop; });
    if (old.length) h += '<div class="tr-card"><h3>Stopped</h3><ul class="tr-list">' + old.map(function (m) { return '<li><span>' + esc(m.name) + ' <small>' + M.he(m.stop) + (m.stopReason ? ' · ' + esc(m.stopReason) : '') + '</small></span>' + btn('med_edit', 'Edit', m.id, 'tr-sm') + '</li>'; }).join('') + '</ul></div>';
    return h;
  };
  acts.rxstate = function (id, el) {
    var m = med(id), before = TR.remSig(m); m.rx = el.value;
    if (el.value === 'got' && m.pack) { var st = M.stock(m, today()); m.pillsLeft = (st ? st.days * (+m.perDay || 0) : 0) + (+m.pack); m.leftDate = today(); }
    used('rx_state'); save();
    TR.offerRem(m, before);
  };
  acts.med_edit = function (id, doctorId) {
    var m = id ? med(id) : {};
    form(id ? 'Edit medication' : 'Medication or treatment', [
      { k: 'name', l: 'Name', v: m.name, req: true },
      { k: 'kind', l: 'Type', t: 'select', o: [['', 'medicine'], ['treatment', 'Treatment (physiotherapy, talk therapy, injections…)']], v: m.kind },
      { k: 'dose', l: 'Dose', v: m.dose, ph: '30 mg' },
      { k: 'when', l: 'When it\'s taken', v: m.when, ph: 'Morning and evening' },
      { k: 'doctorId', l: 'Prescribed by', t: 'select', o: rxOptions(), v: isTalk(m.doctorId || doctorId) ? '' : m.doctorId || doctorId },
      { k: 'reason', l: 'What is it for', v: m.reason },
      { k: 'start', l: 'When I started', t: 'date', v: id ? m.start : today() },
      { k: 'stop', l: 'When I stopped (if I did)', t: 'date', v: m.stop },
      { k: 'stopReason', l: 'Why it was stopped', v: m.stopReason },
      { k: 'perDay', l: 'Pills per day', t: 'number', v: m.perDay },
      { k: 'pillsLeft', l: 'Pills I have today', t: 'number', v: id && M.stock(m, today()) ? M.stock(m, today()).days * m.perDay : m.pillsLeft },
      { k: 'pack', l: 'Pills per package', t: 'number', v: m.pack },
      { k: 'metrics', l: 'Which measures it\'s supposed to affect', t: 'checks', o: metricOptions(), v: m.metrics || [] },
      { k: 'extra', l: 'Additional fields (optional)', t: 'extra', v: m.extra }
    ], function (o, close) {
      var before = id ? TR.remSig(m) : '', saved = m;
      // מספרים נשמרים כמספרים, כדי ששחזור מגיבוי יחזיר תיק זהה
      ['perDay', 'pillsLeft', 'pack'].forEach(function (k) { if (o[k] !== '') o[k] = +o[k] || 0; });
      o.leftDate = o.pillsLeft !== '' ? today() : '';
      if (!id) {
        o.id = DB.uid(); o.rx = 'ok'; state.meds.push(o); saved = o;
        if (o.start) state.changes.push({ id: DB.uid(), medId: o.id, date: o.start, type: 'start', dose: o.dose });
        if (o.stop) state.changes.push({ id: DB.uid(), medId: o.id, date: o.stop, type: 'stop', reason: o.stopReason });
      } else {
        if (o.stop && !m.stop) state.changes.push({ id: DB.uid(), medId: id, date: o.stop, type: 'stop', reason: o.stopReason });
        Object.assign(m, o);
      }
      used('med'); save('Saved');
      close(); TR.offerRem(saved, before);
      return false;
    }, id ? { del: function () { TR.offerCancel(m); state.meds = state.meds.filter(function (x) { return x.id !== id; }); state.changes = state.changes.filter(function (x) { return x.medId !== id; }); state.medlog = state.medlog.filter(function (x) { return x.medId !== id; }); save(); } } : {});
  };
  acts.med_change = function (id) {
    var m = med(id);
    form('Change in ' + m.name, [
      { k: 'type', l: 'What changed', t: 'select', o: [['up', 'Dose increase'], ['down', 'Dose decrease'], ['stop', 'Stopped'], ['start', 'Restart']] },
      { k: 'date', l: 'When', t: 'date', v: today(), req: true },
      { k: 'dose', l: 'The new dose', v: m.dose },
      { k: 'reason', l: 'Why', t: 'area', rows: 2 }
    ], function (o, close) {
      var before = TR.remSig(m);
      state.changes.push({ id: DB.uid(), medId: id, date: o.date, type: o.type, dose: o.type === 'stop' ? '' : o.dose, reason: o.reason });
      if (o.type === 'stop') { m.stop = o.date; m.stopReason = o.reason; }
      else { m.dose = o.dose; if (o.type === 'start') { m.stop = ''; m.start = m.start || o.date; } }
      used('med_change'); save('Change recorded ✓');
      close(); TR.offerRem(m, before);
      return false;
    });
  };
  acts.helps = function (id) {
    var m = med(id);
    form(m.name + ' – is it helping me?', [
      { k: 'help', l: 'In the past week', t: 'select', o: [['yes', 'Helps'], ['some', 'Helps a little'], ['no', 'Doesn\'t help'], ['harm', 'Harmful']] },
      { k: 'side', l: 'Side effects', t: 'checks', o: SIDE.map(function (s) { return [s, s]; }) },
      { k: 'free', l: 'Something else', ph: 'A side effect not on the list' }
    ], function (o) {
      if (o.free) o.side.push(o.free);
      state.medlog.push({ id: DB.uid(), medId: id, date: today(), help: o.help, side: o.side });
      used('med_help'); save('Recorded ✓');
    }, { intro: '<p class="tr-mute">A strong or frightening side effect – don\'t wait for the appointment, contact a doctor or the medical hotline.</p>' });
  };
  function addQuestion(m, text) {
    var first = state.doctors.filter(function (d) { return d.kind !== 'talk'; })[0];
    var did = m.doctorId || (first && first.id);
    if (!did) { toast('First add a doctor in the "Doctors" tab.'); return; }
    if (!state.questions.some(function (q) { return !q.done && q.text === text; })) state.questions.push({ id: DB.uid(), doctorId: did, text: text, done: false });
    used('question'); save('Added to the appointment sheet for ' + docName(did) + ' ✓');
  }
  acts.addq = function (id) { var m = med(id); addQuestion(m, M.beforeAfter(state, m, today()).question); };
  acts.ask_up = function (id) { var m = med(id); addQuestion(m, 'Regarding ' + m.name + ': is there room to increase the dose?'); };
  acts.ask_down = function (id) { var m = med(id); addQuestion(m, 'Regarding ' + m.name + ': can the dose be lowered?'); };
  acts.ask_stay = function (id) { var m = med(id); addQuestion(m, 'Regarding ' + m.name + ': stay as is now, and when do we check again?'); };
  acts.rx = function (id) {
    var m = med(id);
    var text = 'Hello' + (m.doctorId ? ' ' + docName(m.doctorId) : '') + ', I\'d appreciate a prescription renewal for ' + m.name + (m.dose ? ' ' + m.dose : '') + (m.when ? ' (' + m.when + ')' : '') + '. Thank you' + (state.profile.name ? ', ' + state.profile.name : '') + '.';
    sheet('Prescription request wording', '<p class="tr-q">' + esc(text) + '</p><p class="tr-mute">Copy it into your health fund\'s app or send it on WhatsApp.</p><div class="tr-row">' + btn('rx_copy', 'Copy', id, 'tr-main') + btn('rx_wa', 'WhatsApp', id) + btn('rx_asked', 'Mark: requested', id) + '</div>');
    TR.rxText = text;
  };
  acts.rx_copy = function () { used('rx_copy'); copy(TR.rxText); };
  acts.rx_wa = function () { used('rx_wa'); wa(TR.rxText); };
  acts.rx_asked = function (id) { med(id).rx = 'asked'; closeSheet(); save('Marked: requested'); };
  function medRows(list) {
    return list.map(function (m) {
      var ch = M.changesOf(state, m.id), helps = state.medlog.filter(function (l) { return l.medId === m.id; });
      var best = M.lastHelp(state, m.id), doses = ch.map(function (c) { return c.dose; }).concat(m.dose).filter(Boolean);
      var max = doses.sort(function (a, b) { return (parseFloat(b) || 0) - (parseFloat(a) || 0); })[0] || '';
      var start = m.start || (ch[0] && ch[0].date) || '', end = m.stop || today();
      var dur = start ? Math.max(1, M.num(end) - M.num(start)) : 0;
      return [m.name + (m.kind === 'treatment' ? ' (treatment)' : ''), start ? M.he(start) + ' – ' + (m.stop ? M.he(m.stop) : 'Today') + ' (' + (dur >= 60 ? Math.round(dur / 30) + ' months' : dur + ' days') + ')' : 'Unknown', max, best ? M.HELP[best] : '', M.sideEffects(state, m.id).join(', '), m.stop ? (m.stopReason || 'Not specified') : 'Active', helps.length];
    });
  }
  TR.linesText = function () { return medRows(state.meds).map(function (r) { return r[0] + ' · ' + r[1] + (r[2] ? ' · maximum dose ' + r[2] : '') + (r[3] ? ' · ' + r[3] : '') + ' · ' + r[5]; }).join('\n'); };
  function table(head, rows) { return '<table class="tr-t"><thead><tr>' + head.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + head.map(function (_, i) { return '<td data-l="' + head[i] + '">' + esc(r[i]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; }
  acts.lines = function () {
    var sorted = state.meds.slice().sort(function (a, b) { return (a.start || '') < (b.start || '') ? -1 : 1; });
    TR.printable = '<h2>All the tracks I\'ve tried' + (state.profile.name ? ' – ' + esc(state.profile.name) : '') + '</h2><p>Updated ' + M.he(today()) + (state.profile.allergies ? ' · Allergies: ' + esc(state.profile.allergies) : '') + '</p>' + table(['Medication / treatment', 'When and for how long', 'Maximum dose', 'Helped?', 'Side effects', 'Why it was stopped'], medRows(sorted));
    sheet('All the tracks I\'ve tried', TR.printable + '<div class="tr-row">' + btn('print', 'Print / PDF', '', 'tr-main') + '</div>', 'tr-wide');
  };
  acts.allmeds = function () {
    var rows = state.meds.filter(function (m) { return !m.stop; }).map(function (m) { return [m.name, m.dose, m.when, docName(m.doctorId), m.reason]; });
    TR.printable = '<h2>All medications from all doctors' + (state.profile.name ? ' – ' + esc(state.profile.name) : '') + '</h2><p>Updated ' + M.he(today()) + (state.profile.allergies ? ' · Allergies: ' + esc(state.profile.allergies) : '') + '</p>' + table(['medicine', 'Dose', 'When', 'Prescribed by', 'What is it for'], rows);
    sheet('All medications', TR.printable + '<div class="tr-row">' + btn('print', 'Print / PDF', '', 'tr-main') + '</div>', 'tr-wide');
  };
  window.addEventListener('afterprint', function () { document.body.classList.remove('tr-printing'); });
  acts.print = function () {
    var el = document.getElementById('tr-print');
    if (!el) { el = document.createElement('div'); el.id = 'tr-print'; el.setAttribute('data-noread', ''); document.body.appendChild(el); }
    el.innerHTML = TR.printable || '';
    document.body.classList.add('tr-printing');
    used('print'); window.print();
  };

  // ---------- ניווט ולוח ----------
  function hasOld() { return TR.melave ? TR.melave.found(state, function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, today()).length > 0 : DB.oldData().any; }
  function render() {
    var nav = app.querySelector('.tr-tabs'), body = app.querySelector('.tr-body');
    nav.innerHTML = TABS.map(function (t) { return '<button type="button" role="tab" data-act="tab" data-id="' + t[0] + '" aria-selected="' + (ui.tab === t[0]) + '">' + t[1] + '</button>'; }).join('');
    var bar = '';
    if (DB.newer(state)) {
      bar = '<div class="tr-demo"><p><b>A new version is available – please refresh.</b> Until then the file is read-only, and your data has not been deleted.</p>' + btn('reload', 'Refresh', '', 'tr-main') + '</div>';
    } else if (state.demo) {
      bar = '<div class="tr-demo"><p><b>This is a made-up example</b> ("Danny") to show how it works. If you write anything, we\'ll ask whether to save it in your own file.</p>' + btn('start', 'Start my own file', '', 'tr-main') + '</div>';
    } else if (!state.doctors.length && !state.logs.length && !state.meds.length) {
      bar = '<div class="tr-demo"><p><b>Your file is ready.</b> Start by adding a doctor and medications.</p>' + (hasOld() ? ' I found data you already recorded in other tools on this site.' : '') + '</p>' + (hasOld() ? btn('import_old', 'Bring in what I\'ve already recorded', '', 'tr-main') : '') + btn('doctor_edit', '+ Doctor', '', 'tr-sm') + btn('med_edit', '+ Medication', '', 'tr-sm') + '</div>';
    }
    body.innerHTML = bar + (views[ui.tab] || views.home)();
    var cur = nav.querySelector('[aria-selected=true]');
    if (cur && nav.scrollWidth > nav.clientWidth) nav.scrollLeft += cur.getBoundingClientRect().left + cur.offsetWidth / 2 - nav.getBoundingClientRect().left - nav.clientWidth / 2;
    if (TR.nav) TR.nav(ui.tab);
  }
  function go(tab) { ui.tab = tab; render(); var r = app.getBoundingClientRect(); if (r.top < 0) app.scrollIntoView(); }
  acts.tab = function (id) { go(id); used('tab_' + id); };
  acts.close = closeSheet;
  acts.start = function () {
    DB.load().then(function (s) {
      TR.state = state = s || DB.empty();
      ui.tab = 'home'; ui.doctorId = ''; save(); ensurePersist(); used('start');
      app.scrollIntoView();
    }, function () { toast('The browser doesn\'t allow saving (maybe private browsing).'); });
  };
  acts.reload = function () { window.location.reload(); };
  acts.import_old = function () {
    var run = function () {
      var n = DB.importOld(state, DB.oldData(), today());
      used('import'); save('Imported – medications: ' + n.meds + ', entries: ' + n.events + '. The original tools stay as they were.');
    };
    if (!state.demo) { run(); return; }
    // מדוגמה מייבאים ישר לתיק האמיתי, לא לתוך הנתונים הבדויים
    if (!window.confirm('Save this to my file?')) return;
    DB.load().then(function (mine) { TR.state = state = mine || DB.empty(); run(); }, function () { toast('The browser doesn\'t allow saving (maybe private browsing).'); });
  };
  function onClick(e) {
    var b = e.target.closest('[data-act]');
    if (!b || !acts[b.getAttribute('data-act')]) return;
    e.preventDefault();
    if (b.getAttribute('data-act') === 'paste') demoFile = null;
    acts[b.getAttribute('data-act')](b.getAttribute('data-id') || '', b);
  }
  app.addEventListener('click', onClick);
  app.addEventListener('change', function (e) {
    var el = e.target.closest('[data-chg]');
    if (el && el.getAttribute('data-chg') === 'file_add') demoFile = state.demo && el.files && el.files[0] || null;
    if (el &&acts[el.getAttribute('data-chg')]) acts[el.getAttribute('data-chg')](el.getAttribute('data-id') || '', el);
  });

  TR.core = { extraText: extraText, esc: esc, used: used, toast: toast, save: save, btn: btn, form: form, sheet: sheet, closeSheet: closeSheet, render: render, go: go, copy: copy, wa: wa, download: download, spark: spark, arrow: arrow, doc: doc, med: med, docName: docName, docOptions: docOptions, today: today, weekday: weekday, nextDoctors: nextDoctors, isTalk: isTalk, goalsHtml: goalsHtml, practiceBtn: practiceBtn };
  TR.setState = function (s) { TR.state = state = s; if (s.demo) demoBefore = clone(s); render(); };

  // הדפים האחרים (מסמכים, לפגישה, למטפל, זכויות, עוד) נטענים אחרי הקובץ הזה; מתחילים כשכולם כאן
  document.addEventListener('DOMContentLoaded', boot);
  var booted = false;
  function boot() {
    if (booted) return; booted = true;
    DB.load().then(function (s) {
      TR.state = state = s || DB.demo();
      if (state.demo) demoBefore = clone(state);
      else if (navigator.storage && navigator.storage.persisted) navigator.storage.persisted().then(function (on) { TR.persisted = on; if (ui.tab === 'more') render(); }).catch(function () {});
      render();
      app.classList.add('ready');
      if (TR.afterBoot) TR.afterBoot();
      if (!state.demo) DB.prevAt().then(function (at) { TR.undoAt = at; if (at && ui.tab === 'more') render(); }).catch(function () {});
    }, function () {
      // שגיאת טעינה אינה "אין תיק": לא מציגים דוגמה למי שאולי יש לו תיק
      app.querySelector('.tr-tabs').innerHTML = '';
      app.querySelector('.tr-body').innerHTML = '<div class="tr-card"><h3>I couldn\'t open the file</h3><p>Your data has not been deleted. Close the tool\'s other tabs and refresh. In private browsing the file isn\'t saved.</p>' + btn('reload', 'Refresh', '', 'tr-main') + '</div>';
      app.classList.add('ready');
    });
  }
  if (document.readyState === 'complete') setTimeout(boot, 0);
  window.addEventListener('load', boot);
})();
