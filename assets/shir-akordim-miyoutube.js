// זיהוי אקורדים משיר / מיוטיוב (27.12.2026). חיפוש או הכנת שיר דרך /kf/web/*, ואז /kf/web/chords,
// והתוצאה נטענת לעורך של shir-akordim.js. המזהה (ulWeb) משותף עם האולפן, ושאר השדות שם נשמרים.
(function () {
  var form = document.getElementById('yt-form'), q = document.getElementById('yt-q'), out = document.getElementById('yt-status');
  var box = document.getElementById('yt-result'), edEl = document.getElementById('yt-ed');
  if (!form || !out || !box || !edEl) return;
  var HUB = 'https://gilad-hub.gilad4049.workers.dev', LS = 'ulWeb', PEND = 'akYt';
  var POLL = 5000, BUILD_LIMIT = 20 * 60000, CHORDS_LIMIT = 7 * 60000;
  var run = 0, timer = 0, events = [], seq = 0, srv = { building: false, waiting: false }, from = 0, since = 0, lastChange = 0, shownKey = '';

  var BUILDQUOTA = 'הגענו למכסה היומית להכנת שירים חדשים. מחר אפשר לבקש שוב. שיר שכבר נמצא במאגר אפשר לזהות גם היום.';
  var ERR = {
    auth: 'הזיהוי של הדפדפן התאפס ולא הצלחנו לחדש אותו. מרעננים את הדף ומנסים שוב.',
    token: 'השיר הזה כבר לא זמין בשרת. כותבים שוב את שם השיר או מדביקים קישור.',
    quota: 'הגעתם למכסה היומית: עד 3 זיהויים חדשים ביום מכל מכשיר (יש גם תקרה לרשת ולאתר). מחר ממשיכים. שיר שכבר זוהה נפתח גם היום.',
    shabbat: 'בשבת לא מזהים אקורדים. אפשר לנסות שוב במוצאי שבת.',
    nolyrics: 'לא נמצאו בשיר הזה מילים מסונכרנות, ולכן אי אפשר להצמיד אליהן אקורדים. נסו ביצוע אחר עם שירה ברורה.',
    fail: 'הזיהוי לא הצליח הפעם. אפשר לנסות שוב, או לבחור ביצוע אחר.',
    timeout: 'זה לוקח יותר מהרגיל ועוד לא קיבלנו תשובה. אפשר לבדוק שוב.'
  };
  var SONGERR = {
    short: 'כותבים שם של שיר, ועדיף גם את שם הזמר.', limit: 'היו היום יותר מדי בקשות מהרשת הזאת. מחר ממשיכים.',
    gone: 'הכפתור כבר לא בתוקף.', nowait: 'אין כרגע מילים שמחכות לתיקון.', unclear: 'לא הצלחנו להבין את התיקון. מתקנים שורה אחרת או מאשרים.',
    busy: 'שיר אחד כבר בהכנה. כשהוא יסתיים אפשר לבקש עוד.', lyrics: 'יש שיר שמחכה לבדיקת המילים. מאשרים או מבטלים אותו קודם.',
    auth: ERR.auth, shabbat: ERR.shabbat, quota: BUILDQUOTA
  };
  var NONET = 'אין תשובה מהשרת. בודקים אינטרנט ומנסים שוב.';

  function read(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function write(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var store = read(LS) || {};
  function saveStore() { var all = read(LS) || {}; for (var k in store) all[k] = store[k]; if (!store.id) { delete all.id; delete all.sig; } write(LS, all); }
  function track(ev) { try { if (window.gtag) window.gtag('event', ev, { tool: 'shir_akordim_yt' }); } catch (e) {} }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function button(text, fn, gold) { var b = el('button', 'btn btn-sm ' + (gold ? 'btn-gold' : 'btn-line'), text); b.type = 'button'; b.onclick = function () { fn(b); }; return b; }
  function row() { var r = el('div', 'ak-row'); [].forEach.call(arguments, function (c) { if (c) r.appendChild(c); }); return r; }
  function show(nodes, key) { shownKey = key || ''; out.textContent = ''; nodes.forEach(function (n) { if (n) out.appendChild(n); }); }
  function message(text, buttons) { show([el('p', '', text), buttons && buttons.length ? row.apply(null, buttons) : null]); }
  function stop() { run++; clearTimeout(timer); return run; }
  function later(fn) { clearTimeout(timer); timer = setTimeout(fn, document.hidden ? 20000 : POLL); }

  // ---------- שרת ----------
  // בקשה לשרת עם מגבלת זמן: בלי זה שרת חסום (סינון אינטרנט) משאיר את המסך תקוע לנצח
  function net(url, o, ms, read) {
    var ac = window.AbortController ? new AbortController() : null; if (ac) o.signal = ac.signal;
    return new Promise(function (ok, bad) {
      var t = setTimeout(function () { bad(new Error('timeout')); if (ac) ac.abort(); }, ms);
      window.fetch(url, o).then(read).then(function (v) { clearTimeout(t); ok(v); }, function (e) { clearTimeout(t); bad(e); });
    });
  }
  function api(path, body, retried) {
    var h = {}, o = { headers: h };
    if (store.id) h['X-Web'] = store.id + '.' + store.sig;
    if (body !== undefined) { o.method = 'POST'; h['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
    return net(HUB + path, o, 30000, function (r) {
      return r.json().then(function (j) { // תשובה שאינה JSON (דף חסימה) = אין שרת
        j.status = r.status;
        if (r.status === 403 && j.why === 'auth' && path !== '/kf/web/hello') {
          delete store.id; delete store.sig; store.base = 0; events = []; seq = 0; from = 0; saveStore();
          if (!retried) return ensureId().then(function () { return api(path, body, true); });
        }
        return j;
      });
    });
  }
  function ensureId() {
    var saved = read(LS);
    if (saved && saved.id) { store = saved; return Promise.resolve(true); }
    return api('/kf/web/hello', {}).then(function (j) {
      if (!j.ok) { var err = new Error('hello'); err.why = j.why || 'limit'; throw err; }
      store.id = j.id; store.sig = j.sig; store.base = 0; saveStore(); return true;
    });
  }
  function merge(j) {
    if (!j || !j.ok || j.seq === undefined) return;
    if (j.seq < seq) { events = []; seq = 0; from = 0; }
    (j.events || []).forEach(function (e) { if (e.n > seq) { events.push(e); lastChange = Date.now(); } });
    events.sort(function (a, b) { return a.n - b.n; });
    seq = j.seq; srv.building = !!j.building; srv.waiting = !!j.waiting; since = j.since || since;
  }

  // ---------- חיפוש ----------
  function search(text) {
    var name = text.trim().replace(/\s+/g, ' ').slice(0, 300), me = stop();
    if (name.length < 2) { message(SONGERR.short); return; }
    write(PEND, null); box.hidden = true; track('akordim_yt_start');
    if (/^(https?:\/\/|(www\.|m\.)?youtu)/i.test(name)) { make(name); return; }
    message('מחפשים את השיר…');
    net(HUB + '/kf/web/find?q=' + encodeURIComponent(name.slice(0, 80)), {}, 30000, function (r) {
      if (r.status === 429) return { limited: true };
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) {
      if (me !== run) return;
      if (d.found) {
        message('נמצא במאגר: ' + d.name, [button('🎸 לזהות את האקורדים', function () { chords(d.song, d.name); }, true),
          button('זה לא השיר, להכין חדש', function () { make(name); })]);
      } else {
        message(d.limited ? 'היו היום הרבה חיפושים. אפשר לבקש את השיר ישירות.' : 'השיר הזה עוד לא במאגר. אפשר להכין אותו עכשיו, זה לוקח בדרך כלל 3 עד 6 דקות.',
          [button('🎤 להכין את השיר', function () { make(name); }, true)]);
      }
    }).catch(function () { if (me === run) message(NONET, [button('לנסות שוב', function () { search(name); }, true)]); });
  }

  // ---------- הכנת שיר ----------
  function make(name) {
    var me = stop(), before = 0;
    message('שולחים את הבקשה…');
    ensureId().then(function () { return api('/kf/web/state?since=' + seq); }).then(function (s) {
      merge(s); before = seq; return api('/kf/web/song', { q: name });
    }).then(function (j) {
      if (me !== run) return;
      if (!j.ok) {
        track('akordim_yt_fail');
        if (j.why === 'busy' || j.why === 'lyrics') {
          message(SONGERR[j.why], [button('להציג את השיר שבהכנה', function () { follow(0); }, true)]);
        } else message(SONGERR[j.why] || ERR.fail);
        return;
      }
      merge(j); follow(before);
    }).catch(function (err) {
      if (me !== run) return;
      message(err && err.why ? SONGERR[err.why] || ERR.auth : NONET, [button('לנסות שוב', function () { make(name); }, true)]);
    });
  }
  function follow(start) {
    stop(); from = start; lastChange = Date.now(); shownKey = '';
    write(PEND, { from: from, t: Date.now() });
    render(); poll();
  }
  function poll() {
    var me = run;
    api('/kf/web/state?since=' + seq).then(function (j) { if (me !== run) return; merge(j); next(); }, function () { if (me === run) next(); });
    function next() {
      var v = view();
      if (v.type === 'ready') { chords(v.e.token, v.e.name); return; }
      if (v.type === 'progress' && Date.now() - lastChange > BUILD_LIMIT) {
        stop(); message(ERR.timeout, [button('לבדוק שוב', function () { follow(from); }, true)]); return;
      }
      render();
      if (v.type === 'progress' || v.type === 'lyrics' || v.type === 'pick' || v.type === 'busy') later(poll);
      else { write(PEND, null); track('akordim_yt_fail'); }
    }
  }
  function view() {
    var v = { type: 'progress', e: {} }, note = '', picked = null;
    events.forEach(function (e) {
      if (e.n <= from || String(e.kind).indexOf('clip') === 0) return;
      if (e.kind === 'building') { v = { type: 'progress', e: e }; picked = null; note = ''; }
      else if (e.kind === 'picked') { picked = e; v = { type: 'progress', e: e }; }
      else if (e.kind === 'slow') { v = { type: 'progress', e: e }; note = 'יש עכשיו תור. אפשר לסגור את הדף ולחזור.'; }
      else if (e.kind === 'lyrics') v = { type: 'lyrics', e: e };
      else if (e.kind === 'singer' || e.kind === 'choices') v = { type: 'pick', e: e };
      else if (e.kind === 'ready' || e.kind === 'fail' || e.kind === 'quota' || e.kind === 'held' || e.kind === 'busy') v = { type: e.kind, e: e };
      else if (e.text) note = e.text;
    });
    if (v.type === 'lyrics' && !srv.waiting) v = { type: 'progress', e: v.e };
    v.note = note; v.picked = picked; return v;
  }

  function act(body, onFail) {
    var me = run;
    return api('/kf/web/act', body).then(function (j) {
      if (me !== run) return false;
      if (!j.ok) { onFail(SONGERR[j.why] || ERR.fail); return false; }
      merge(j); lastChange = Date.now(); return true;
    }, function () { if (me === run) onFail(NONET); return false; });
  }
  function cancel(hint) {
    return button('✖ לבטל', function (b) {
      b.disabled = true;
      act({ a: 'cancel' }, function (t) { b.disabled = false; hint.textContent = t; }).then(function (ok) { if (ok) { stop(); write(PEND, null); message('בוטל.'); } });
    });
  }
  function render() {
    var v = view(), key = [v.type, v.e.n, v.picked && v.picked.n, v.note].join('|');
    if (key === shownKey) return;
    var hint = el('p', 'ak-note'), nodes = [];
    hint.setAttribute('aria-live', 'polite');
    function choose(e) {
      return (e.buttons || []).map(function (b) {
        return button(b.text, function (x) { x.disabled = true; act({ a: 'btn', d: b.d, n: e.n }, function (t) { x.disabled = false; hint.textContent = t; }); });
      });
    }
    if (v.type === 'progress') {
      nodes.push(el('h2', '', 'מכינים את השיר 🎤'), el('p', '', 'זה לוקח בדרך כלל 3 עד 6 דקות. אחר כך מגיע זיהוי האקורדים. אפשר לסגור את הדף ולחזור.'));
      if (v.picked && v.picked.title) {
        nodes.push(el('p', '', 'הסרטון שנבחר: ' + v.picked.title),
          row(button('זה לא השיר שרציתי', function (b) { b.disabled = true; act({ a: 'no' }, function (t) { b.disabled = false; hint.textContent = t; }); })));
      }
      if (v.note) nodes.push(el('p', 'ak-note', v.note));
      nodes.push(row(cancel(hint)), hint);
    } else if (v.type === 'lyrics') {
      var lines = v.e.lines || [], inputs = [];
      nodes.push(el('h2', '', 'בודקים את המילים 📝'), el('p', '', 'מתקנים שורה שלא נכונה, או מוחקים את כולה. אם הכול בסדר, לוחצים על הכפתור.'));
      lines.forEach(function (l, i) {
        var r = el('label', 'ak-yt-line'), inp = el('input'); inp.type = 'text'; inp.value = l; inp.dir = 'auto'; inp.setAttribute('aria-label', 'שורה ' + (i + 1));
        r.appendChild(el('span', '', String(i + 1))); r.appendChild(inp); nodes.push(r); inputs.push(inp);
      });
      nodes.push(row(button('✅ המילים נכונות, ממשיכים', function (b) {
        var fix = [];
        inputs.forEach(function (inp, i) { var t = inp.value.trim(); if (t !== String(lines[i]).trim()) fix.push((i + 1) + ' ' + (t || 'למחוק')); });
        b.disabled = true; hint.textContent = 'שולחים…';
        act(fix.length ? { a: 'fix', text: fix.join('\n') } : { a: 'btn', d: 'kf:ok', n: v.e.n }, function (t) { b.disabled = false; hint.textContent = t; })
          .then(function (ok) { if (ok) { b.disabled = false; hint.textContent = 'נשלח.'; } });
      }, true), cancel(hint)), hint);
    } else if (v.type === 'pick') {
      nodes.push(el('h2', '', v.e.kind === 'singer' ? 'איזה זמר?' : 'איזה סרטון?'), v.e.text ? el('p', '', v.e.text) : null);
      var r2 = row.apply(null, choose(v.e)); r2.appendChild(cancel(hint)); nodes.push(r2, hint);
    } else {
      nodes.push(el('p', '', v.type === 'quota' ? BUILDQUOTA : v.type === 'held' ? 'שמרנו את השיר, והוא יוכן במוצאי שבת. כשתחזרו לדף הוא יחכה כאן.'
        : v.type === 'busy' ? v.e.text || SONGERR.busy : v.e.text || ERR.fail));
    }
    show(nodes, key);
  }

  // ---------- אקורדים ----------
  function chords(token, name) {
    var me = stop(), t0 = Date.now(), misses = 0;
    write(PEND, { token: token, name: name, t: Date.now() });
    message('מזהים את האקורדים' + (name ? ' של ' + name : '') + '… זה לוקח בדרך כלל 2 עד 4 דקות.');
    function again() { return button('לנסות שוב', function () { chords(token, name); }, true); }
    function failed(why) { write(PEND, null); track('akordim_yt_fail'); message(ERR[why] || ERR.fail, /^(fail|auth)$/.test(why) || !ERR[why] ? [again()] : []); }
    function retry() {
      if (Date.now() - t0 > CHORDS_LIMIT) { stop(); message(ERR.timeout, [again()]); return; }
      later(ask);
    }
    function ask() {
      ensureId().then(function () { return api('/kf/web/chords', { token: token }); }).then(function (j) {
        if (me !== run) return;
        misses = 0;
        // j.status הוא קוד ה-HTTP (api), לכן "מוכן" מזוהה לפי הטקסט
        if (j.ok && j.text) { ready(j.text, j.title || name || ''); return; }
        if (j.ok) { retry(); return; }
        failed(j.why);
      }).catch(function (err) {
        if (me !== run) return;
        if (err && err.why) failed('auth');
        else if (++misses >= 3) { stop(); message(NONET, [again()]); } // שלוש פעמים בלי תשובה: אומרים, ולא ממתינים 7 דקות
        else retry();
      });
    }
    ask();
  }

  // לפני שמחליפים את השיר בעורך, הקודם נשמר ב"שירים שלי"
  function keepPrevious(text) {
    var cur = read('ak-cur');
    if (!cur || !cur.text || !cur.text.trim() || cur.text === text) return;
    var mine = read('ak-mine') || [];
    if (mine.some(function (s) { return s.text === cur.text; })) return;
    mine.unshift({ title: cur.title || 'שיר בלי שם', text: cur.text, t: Date.now() });
    write('ak-mine', mine.slice(0, 200));
  }
  function ready(text, title) {
    var ed = window.Akordim && window.Akordim.mount(edEl);
    if (!ed) { message(ERR.fail); return; }
    stop(); write(PEND, null); keepPrevious(text);
    ed.state.shift = 0; ed.state.capo = 0; ed.state.easy = false; ed.state.mirror = false;
    box.hidden = false; ed.setText(text, title);
    message('מוכן. הטיוטה למטה, מתקנים מה שלא נשמע נכון.'); track('akordim_yt_ready');
    try { box.scrollIntoView({ block: 'start' }); } catch (e) {}
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); search(q.value); });

  // חזרה לדף באמצע הכנה או זיהוי
  var p = read(PEND);
  if (p && Date.now() - p.t < 30 * 60000 && store.id) {
    if (p.token) chords(p.token, p.name); else follow(p.from || 0);
  }
})();
