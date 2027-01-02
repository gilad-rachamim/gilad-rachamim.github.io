// אולפן: צעד "בוחרים שיר" (16.12.2026). חיפוש במאגר, בקשת שיר חדש בלי טלגרם, התקדמות, בדיקת מילים, וקליפ בחינם.
// ה-API: /kf/web/* בשרת. שיר נטען לאולפן דרך #song= הקיים ב-ulpan.js. באפליקציית Play לא רץ כלל.
(function () {
  var root = document.documentElement; if (root.classList.contains('in-app')) return;
  var form = document.getElementById('ul-find'), panel = document.getElementById('ul-web'); if (!form || !panel) return;
  var HUB = 'https://gilad-hub.gilad4049.workers.dev', LS = 'ulWeb';
  var q = document.getElementById('ul-findq'), out = document.getElementById('ul-findmsg'), btn = form.querySelector('button');
  var TIPS = ['שמים אוזניות: ככה המוזיקה לא נכנסת למיקרופון.', 'אפשר לסגור את הדף. השיר יחכה כאן.', 'שרים קרוב לטלפון, בחדר שקט.',
    'לא חייבים הכול בבת אחת: אפשר להקליט רק את הפזמון.', 'בסוף האולפן מנקה רעשים ומתקן זיופים.', 'אחרי ההקלטה אפשר לעשות קליפ בחינם.'];
  var SONGCAP = 'בנינו היום המון שירים והשרת צריך לנוח 🙂 אפשר לבקש שיר חדש שוב מחר. בינתיים כל השירים שבמאגר פתוחים בלי הגבלה.';
  var store = {}; try { store = JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch (e) {}
  var events = [], seq = 0, srv = { building: false, waiting: false, songs: [], since: 0 };
  var timer = 0, shownKey = '', ready0 = null, title0 = document.title, started = Date.now();

  function save() { try { localStorage.setItem(LS, JSON.stringify(store)); } catch (e) {} }
  function sget(k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function sset(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function track(ev) { try { if (window.gtag) window.gtag('event', ev, { tool: 'shir_ulpan' }); } catch (e) {} }
  function say(t) { out.textContent = t; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function button(text, fn, gold) { var b = el('button', 'btn btn-sm ' + (gold ? 'btn-gold' : 'btn-line'), text); b.type = 'button'; b.onclick = function () { fn(b); }; return b; }
  function row() { var r = el('div', 'ulw-row'); [].forEach.call(arguments, function (c) { if (c) r.appendChild(c); }); return r; }
  function bot() { var u = window.__ulpan; return (u && u.st && u.st.bot) || ''; }
  function busyRecording() { var u = window.__ulpan; return !u || document.body.classList.contains('ul-recording') || (u.st.takes || []).length > 0 || u.takes().length > 0; }

  // ---------- שרת ----------
  // בקשה לשרת עם מגבלת זמן: בלי זה שרת חסום (סינון אינטרנט) משאיר את המסך תקוע לנצח
  function net(url, o, ms, read) {
    var ac = window.AbortController ? new AbortController() : null; if (ac) o.signal = ac.signal;
    return new Promise(function (ok, bad) {
      var t = setTimeout(function () { bad(new Error('timeout')); if (ac) ac.abort(); }, ms);
      window.fetch(url, o).then(read).then(function (v) { clearTimeout(t); ok(v); }, function (e) { clearTimeout(t); bad(e); });
    });
  }
  function api(path, body, headers) {
    var h = headers || {}; if (store.id) h['X-Web'] = store.id + '.' + store.sig;
    var o = { headers: h };
    if (body !== undefined) { o.method = 'POST'; if (body instanceof Blob) o.body = body; else { h['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); } }
    return net(HUB + path, o, body instanceof Blob ? 180000 : 30000, function (r) { // העלאת השיר לקליפ: זמן ארוך
      return r.json().then(function (j) { // תשובה שאינה JSON (דף חסימה) = אין שרת
        if (r.status === 403 && j.why === 'auth') { delete store.id; delete store.sig; store.base = 0; events = []; seq = 0; save(); }
        j.status = r.status; return j;
      });
    });
  }
  function ensureId() {
    if (store.id) return Promise.resolve(true);
    return api('/kf/web/hello', {}).then(function (j) { if (!j.ok) throw new Error(j.why || 'hello'); store.id = j.id; store.sig = j.sig; store.base = 0; save(); return true; });
  }
  function ping(k) { if (store.id) api('/kf/web/ev', { k: k }).catch(function () {}); }
  function merge(j) {
    if (!j || !j.ok || j.seq === undefined) return;
    if (j.seq < seq) { events = []; seq = 0; }
    if (j.seq < (store.openedSeq || 0)) { store.openedSeq = 0; save(); }
    if (j.seq < (store.base || 0)) { store.base = 0; store.clipFrom = 0; save(); }
    (j.events || []).forEach(function (e) { if (e.n > seq) events.push(e); });
    events.sort(function (a, b) { return a.n - b.n; });
    seq = j.seq;
    srv.building = !!j.building; srv.waiting = !!j.waiting; srv.since = j.since || 0; srv.songs = j.songs || srv.songs;
  }

  // ---------- מהאירועים לתצוגה ----------
  function view() {
    var v = { type: null }, note = '', picked = null, start = 0;
    events.forEach(function (e) {
      if (e.n <= (store.base || 0) || e.kind.indexOf('clip') === 0) return;
      if (e.kind === 'building') { v = { type: 'progress', e: e }; start = e.t; picked = null; note = ''; }
      else if (e.kind === 'picked') { picked = e; v = { type: 'progress', e: e }; }
      else if (e.kind === 'slow') { v = { type: 'progress', e: e }; note = 'יש עכשיו תור. אפשר לסגור את הדף ולחזור.'; }
      else if (e.kind === 'lyrics') v = { type: 'lyrics', e: e };
      else if (e.kind === 'singer' || e.kind === 'choices') v = { type: 'pick', e: e };
      else if (e.kind === 'ready') v = { type: 'ready', e: e };
      else if (e.kind === 'fail' || e.kind === 'quota' || e.kind === 'held' || e.kind === 'busy') v = { type: e.kind, e: e };
      else if (e.text) note = e.text;
    });
    if (v.type === 'lyrics' && !srv.waiting) v = { type: 'progress', e: v.e };
    if (!v.type && srv.building) v = { type: 'progress', e: {} };
    if (v.type === 'progress') {
      v.start = start || srv.since || v.e.t || Date.now(); v.picked = picked;
      if (!srv.building && !srv.waiting && Date.now() - (v.e.t || v.start) > 15 * 60000) v = { type: 'fail', e: { text: 'ההכנה לא הסתיימה. אפשר לנסות שוב.' } };
    }
    v.note = note; return v;
  }
  function clipView() {
    var c = null;
    events.forEach(function (e) { if (store.clipFrom !== undefined && e.n > store.clipFrom && e.kind.indexOf('clip') === 0) c = e; });
    return c;
  }
  function active() {
    var t = view().type, c = clipView();
    return t === 'progress' || t === 'lyrics' || t === 'pick' || t === 'busy' || (c && c.kind === 'clip_making' && Date.now() - c.t < 20 * 60000);
  }

  // ---------- ציור ----------
  function card(h) { var c = el('div', 'ulw-card'); if (h) c.appendChild(el('h3', '', h)); return c; }
  function again() { return button('🔎 לנסות שם אחר', function () { dismiss(); q.value = ''; q.focus(); }, true); }
  function dismiss() { store.base = seq; save(); shownKey = ''; render(); }
  function cancel() { return button('✖ לבטל', function (b) { b.disabled = true; act({ a: 'cancel' }).then(function (ok) { if (ok) { dismiss(); say('בוטל.'); } else b.disabled = false; }); }); }
  function evButtons(e, only) {
    return (e.buttons || []).filter(function (b) { return !only || only.test(b.d); }).map(function (b) {
      return button(b.text, function (x) { x.disabled = true; act({ a: 'btn', d: b.d, n: e.n }).then(function () { x.disabled = false; }); });
    });
  }
  function progressCard(v) {
    var c = card(''), h = el('h3', '', 'מכינים את השיר במיוחד בשבילכם 🎤'), ul = el('ol', 'ulw-steps');
    ['מצאנו את השיר', 'מפרידים את הקול של הזמר', 'מסדרים את המילים על המוזיקה', 'מוכן!'].forEach(function (t) { ul.appendChild(el('li', '', t)); });
    c.appendChild(h); c.appendChild(ul);
    if (v.picked && v.picked.title) {
      c.appendChild(el('p', '', 'הסרטון שנבחר: ' + v.picked.title));
      c.appendChild(row(button('זה לא השיר שרציתי', function (b) { b.disabled = true; act({ a: 'no' }); })));
    }
    if (v.note) c.appendChild(el('p', 'hint', v.note));
    var tm = el('p', 'hint ulw-time'), tip = el('p', 'ulw-tip');
    c.appendChild(tm); c.appendChild(tip); c.appendChild(row(cancel()));
    c.setAttribute('data-start', v.start); c.setAttribute('data-picked', v.picked ? '1' : '');
    return c;
  }
  function tick() {
    var c = panel.querySelector('[data-start]'); if (!c) return;
    var s = Math.max(0, Math.round((Date.now() - +c.getAttribute('data-start')) / 1000));
    var stage = s > 110 ? 2 : (s > 35 || c.getAttribute('data-picked')) ? 1 : 0;
    [].forEach.call(c.querySelectorAll('.ulw-steps li'), function (li, i) { li.className = i < stage ? 'done' : i === stage ? 'on' : ''; });
    c.querySelector('.ulw-time').textContent = 'עברו ' + Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2) + ' · בדרך כלל 3 עד 6 דקות';
    var tip = TIPS[Math.floor(s / 9) % TIPS.length], tel = c.querySelector('.ulw-tip'); if (tel.textContent !== '💡 ' + tip) tel.textContent = '💡 ' + tip;
  }
  setInterval(tick, 1000);
  function lyricsCard(v) {
    var c = card('📝 בודקים את המילים'), lines = v.e.lines || [], inputs = [];
    c.appendChild(el('p', '', 'השיר כמעט מוכן. מתקנים שורה שלא נכונה, או מוחקים אותה. אם הכול בסדר, לוחצים על הכפתור.'));
    lines.forEach(function (l, i) {
      var r = el('label', 'ulw-ln'), inp = el('input'); inp.type = 'text'; inp.value = l; inp.setAttribute('aria-label', 'שורה ' + (i + 1));
      r.appendChild(el('span', '', String(i + 1))); r.appendChild(inp); c.appendChild(r); inputs.push(inp);
    });
    var msg = el('p', 'hint');
    c.appendChild(row(button('✅ המילים נכונות, ממשיכים', function (b) {
      var fix = [];
      inputs.forEach(function (inp, i) { var t = inp.value.trim(); if (t !== lines[i].trim()) fix.push(t ? (i + 1) + ' ' + t : (i + 1) + ' למחוק'); });
      b.disabled = true; msg.textContent = 'שולח…';
      var body = fix.length ? { a: 'fix', text: fix.join('\n') } : { a: 'btn', d: 'kf:ok', n: v.e.n };
      act(body).then(function (ok) { b.disabled = false; msg.textContent = ok ? (fix.length ? 'התיקונים נשלחו.' : '') : out.textContent; if (ok) { track('ulpan_web_lyrics'); render(); } });
    }, true), cancel()));
    c.appendChild(msg); return c;
  }
  function pickCard(v) {
    var c = card(v.e.kind === 'singer' ? '🎙 איזה זמר?' : '🎬 איזה סרטון?');
    if (v.e.text) c.appendChild(el('p', '', v.e.text));
    var r = row.apply(null, evButtons(v.e)); r.appendChild(cancel()); c.appendChild(r); return c;
  }
  function readyCard(v) {
    var e = v.e, loaded = e.token === bot(), c = card(loaded ? '🎉 השיר שלך מוכן ונטען לאולפן' : '🎉 השיר שלך מוכן!');
    c.appendChild(el('p', '', e.name + (loaded ? ' – שמים אוזניות ולוחצים ⏺' : '')));
    var r = row(loaded ? button('⏺ לשיר', function () { document.getElementById('ul-s2').scrollIntoView({ block: 'start' }); }, true)
      : button('🎤 לטעון לאולפן', function () { open(e.token, e.name); }, true));
    evButtons(e, /^kf:(lyr|gv)$/).forEach(function (b) { r.appendChild(b); });
    var a = el('a', 'btn btn-sm btn-line', '⬇ להוריד את סרטון הקריוקי'); a.href = e.url + '?dl=1'; a.rel = 'noopener'; r.appendChild(a);
    c.appendChild(r); return c;
  }
  function msgCard(v) {
    var t = v.type, c = card(t === 'held' ? '🕯️ השיר נשמר' : t === 'quota' ? 'מחר ממשיכים' : t === 'busy' ? 'שיר אחד כבר בהכנה' : 'זה לא הצליח');
    var text = t === 'quota' ? SONGCAP
      : t === 'held' ? 'שמרנו את השיר, והוא יוכן במוצאי שבת. כשתחזרו לדף הוא יחכה כאן.' : (v.e.text || 'אפשר לנסות שוב.');
    c.appendChild(el('p', '', text)); c.appendChild(row(again())); return c;
  }
  function clipCard(c0) {
    var c = card('🎬 הקליפ שלכם'); c.className += ' ulw-clip';
    if (c0.kind === 'clip') {
      c.appendChild(el('p', '', 'הקליפ מוכן!'));
      var a = el('a', 'btn btn-gold', '⬇ להוריד את הקליפ'); a.href = c0.url + '?dl=1'; a.rel = 'noopener'; a.onclick = function () { track('ulpan_web_clip_download'); }; c.appendChild(row(a));
    } else c.appendChild(el('p', '', c0.kind === 'clip_fail' ? 'לא הצלחנו להרכיב את הקליפ. אפשר לנסות שוב מכפתור הקליפ.' : '🎬 מכינים את הקליפ, זה לוקח דקה או שתיים…'));
    return c;
  }
  // ---------- קליפ תמונות 150 ₪ (מוצר בתשלום סמלי) וכרטיס שותפים. באפליקציה הקובץ כולו לא רץ ----------
  function songName(c0) {
    if (c0 && c0.name) return c0.name;
    var t = bot(), m = (srv.songs || []).filter(function (s) { return s.token === t; })[0];
    if (m) return m.name;
    var u = window.__ulpan, src = u && u.st && u.st.bot && u.st.src;
    if (src && src.name) return src.name.replace(/\.(mp4|mp3|m4a)$/i, '');
    try { return new URLSearchParams(location.hash.slice(1)).get('n') || new URLSearchParams(location.search).get('n') || ''; } catch (e) { return ''; }
  }
  function offer150(c0) {
    var o = el('div', 'ulw-offer no-app'), name = songName(c0);
    o.appendChild(el('p', 'ulw-offer-t', 'רוצים שההקלטה תקבל גם פנים? נשמח להכין לכם קליפ תמונות מושקע (עד 10 תמונות והקדשה), ב־150 ₪ סמליים שמכסים את ההכנה בלבד.'));
    o.appendChild(el('p', 'ulw-offer-f', 'ההקלטה והקליפ הפשוט בחינם.'));
    var a = el('a', 'btn btn-gold', '📸 לשלוח תמונות בוואטסאפ'); a.target = '_blank'; a.rel = 'noopener';
    a.href = 'https://wa.me/972584049049?text=' + encodeURIComponent('היי גילעד רחמים, אשמח לקליפ תמונות מושקע (150 ₪). השיר: ' + name + '. שולח/ת עכשיו את התמונות וההקדשה.');
    a.onclick = function () {
      track('ulpan_web_offer150');
      ensureId().then(function () { window.fetch(HUB + '/kf/web/ev', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', 'X-Web': store.id + '.' + store.sig }, body: '{"k":"offer150"}' }).catch(function () {}); }).catch(function () {});
    };
    o.appendChild(a); o.appendChild(el('p', 'hint', 'יותר תמונות או משהו מיוחד? נדבר בפרטי.'));
    return o;
  }
  function placeOffer(c0) {
    var box = document.getElementById('ul-webclip');
    [].forEach.call(document.querySelectorAll('.ulw-offer'), function (x) { x.remove(); });
    var done = c0 && c0.kind === 'clip' && document.querySelector('.ulw-clip');
    if (done) done.appendChild(offer150(c0));
    else if (box) box.insertBefore(offer150(c0), document.getElementById('ul-webclip-out'));
  }
  function partner(v, c0) {
    var clipDone = c0 && c0.kind === 'clip';
    if (clipDone) { store.clips = store.clips || []; if (store.clips.indexOf(c0.n) < 0) { store.clips = store.clips.concat(c0.n).slice(-5); save(); } }
    if (v.type === 'ready' && v.e.waitMs) { store.made = store.made || []; if (store.made.indexOf(v.e.token) < 0) { store.made = store.made.concat(v.e.token).slice(-5); save(); } }
    if (v.type !== 'ready' && !clipDone) return;
    if ((store.made || []).length < 3 && (store.clips || []).length < 2) return;
    if (document.getElementById('ul-partner')) return;
    var fresh = !store.ptAt || Date.now() - store.ptAt > 7 * 86400000;
    if (!fresh && sget('ulWebPt') !== String(store.ptAt)) return;
    if (fresh) { store.ptAt = Date.now(); save(); sset('ulWebPt', String(store.ptAt)); track('ulpan_partner_shown'); }
    var c = card('💛 נהניתם?'); c.id = 'ul-partner'; c.className += ' ulw-pt no-app';
    c.appendChild(el('p', '', 'כל שיר חדש עולה לנו כסף אמיתי. רוצים להיות מהשותפים במיזם? 18 ₪ ומעלה בביט או בפייבוקס 058-4049049. מיזם חסד, בלי כוונת רווח.'));
    var msg = el('p', 'hint'); msg.setAttribute('aria-live', 'polite');
    c.appendChild(row(button('📋 להעתיק את המספר', function () {
      track('ulpan_partner_click');
      var fail = function () { msg.textContent = 'המספר: 058-4049049'; };
      try { navigator.clipboard.writeText('0584049049').then(function () { msg.textContent = 'המספר הועתק ✓'; }, fail); } catch (e) { fail(); }
    }, true), button('✖ לסגור', function () { sset('ulWebPt', 'x'); c.remove(); })));
    c.appendChild(msg);
    // מתחת לנגן, מחוץ ל-#ul-web כדי שציור מחדש לא ימחק
    var tr = document.querySelector('.ul-tr.ul-mus'), at = tr && tr.nextElementSibling;
    if (at) at.parentNode.insertBefore(c, at.nextSibling); else panel.parentNode.appendChild(c);
  }
  function songsBox() {
    var list = (srv.songs || []).filter(function (s) { return s.token !== bot(); }); if (!list.length) return null;
    var d = el('details', 'ul-det'); d.appendChild(el('summary', '', '🎵 השירים שלי (' + list.length + ')'));
    var r = row(); list.forEach(function (s) { r.appendChild(button(s.name, function () { open(s.token, s.name); })); }); d.appendChild(r); return d;
  }
  function render() {
    var v = view(), c = clipView();
    var key = [v.type, v.e && v.e.n, v.picked && v.picked.n, v.note, c && c.n, (srv.songs || []).length, bot()].join('|');
    if (key !== shownKey) {
      shownKey = key; panel.textContent = '';
      var main = v.type === 'progress' ? progressCard(v) : v.type === 'lyrics' ? lyricsCard(v) : v.type === 'pick' ? pickCard(v) : v.type === 'ready' ? readyCard(v) : v.type ? msgCard(v) : null;
      if (main) panel.appendChild(main);
      var near = document.getElementById('ul-webclip-out');
      if (near) near.textContent = '';
      if (c) (near || panel).appendChild(clipCard(c));
      var songs = songsBox(); if (songs) panel.appendChild(songs);
      tick();
      placeOffer(c);
      partner(v, c);
      if (v.type === 'ready') onReady(v.e);
      if (v.type === 'fail' && sget('ulWebFail') !== String(v.e.n)) { sset('ulWebFail', String(v.e.n)); track('ulpan_web_fail'); }
    }
    if (c && c.kind === 'clip' && sget('ulWebClip') !== String(c.n)) { sset('ulWebClip', String(c.n)); track('ulpan_web_clip_ready'); }
  }
  function onReady(e) {
    if (document.hidden) document.title = '✅ השיר מוכן!';
    if (ready0 === e.token) return; ready0 = e.token;
    say('🎉 השיר שלך מוכן!');
    // טעינה אוטומטית רק לשיר שנהיה מוכן אחרי הטעינה האחרונה, כדי שלא ידרוס שיר שנבחר אחריו
    if (e.token !== bot() && e.token !== store.done && e.n > (store.openedSeq || 0)) { track('ulpan_web_ready'); if (!busyRecording()) open(e.token, e.name); }
  }

  // ---------- סקר ----------
  function poll() {
    clearTimeout(timer); if (!store.id) return Promise.resolve();
    return api('/kf/web/state?since=' + seq).then(function (j) { merge(j); render(); schedule(); }, function () { schedule(); });
  }
  function schedule() { clearTimeout(timer); if (store.id && active() && Date.now() - started < 3 * 3600000) timer = setTimeout(poll, document.hidden ? 20000 : 5000); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { document.title = title0; if (active()) poll(); } else schedule(); });

  // ---------- פעולות ----------
  function why(j) {
    if (j.why === 'quota') { track('ulpan_web_quota'); return SONGCAP; }
    return { busy: 'שיר אחד כבר בהכנה. כשהוא יסתיים אפשר לבקש עוד.', lyrics: 'יש שיר שמחכה לבדיקת המילים. מאשרים או מבטלים אותו קודם.',
      limit: 'יותר מדי בקשות היום. מחר ממשיכים.', short: 'כותבים שם של שיר, ועדיף גם את שם הזמר.', gone: 'הכפתור כבר לא בתוקף.',
      nowait: 'אין כרגע מילים שמחכות לתיקון.', unclear: 'לא הצלחנו להבין את התיקון. מנסים לתקן שורה אחרת או מאשרים.', auth: 'משהו התאפס. לוחצים שוב.' }[j.why] || 'זה לא הצליח. בודקים אינטרנט ומנסים שוב.';
  }
  function act(body) {
    return api('/kf/web/act', body).then(function (j) {
      if (!j.ok) { say(why(j)); poll(); return false; }
      merge(j); shownKey = ''; render(); schedule(); return true;
    }, function () { say(why({})); return false; });
  }
  function make(name, b) {
    b.disabled = true; say('שולח את הבקשה…'); track('ulpan_web_make');
    var before;
    ensureId().then(function () { return api('/kf/web/state?since=' + seq); }).then(function (s) {
      merge(s); before = seq; return api('/kf/web/song', { q: name });
    }).then(function (j) {
      if (!j.ok) {
        b.disabled = false; say(why(j));
        if (j.why === 'lyrics') { store.base = 0; save(); shownKey = ''; poll(); }
        return;
      }
      b.remove(); store.base = before; ready0 = null; save(); merge(j); started = Date.now(); shownKey = ''; say(''); render(); schedule();
      try { panel.scrollIntoView({ block: 'start' }); } catch (e) {}
    }).catch(function (err) {
      b.disabled = false; say(err && err.message === 'limit' ? 'יותר מדי מכשירים חדשים מהרשת הזאת היום. מחר ממשיכים.' : why({}));
    });
  }

  // ---------- חיפוש וטעינה ----------
  function open(song, name) {
    var p = 'song=' + song + '&n=' + encodeURIComponent(name);
    store.done = song; store.openedSeq = seq; save(); sset('ulWebOpen', song);
    // בתוך טלגרם הנתונים של טלגרם שמורים, אז השיר עובר בשאילתה (כמו בכפתור של הבוט)
    if (root.classList.contains('ul-tg')) { location.replace(location.pathname + '?' + p); return; }
    history.replaceState(null, '', location.pathname + '#' + p);
    location.reload();
  }
  function missing(name, lead) {
    say(lead || 'השיר הזה עוד לא אצלנו. נכין אותו עכשיו במיוחד בשבילכם, כמה דקות 🎤');
    out.appendChild(document.createElement('br'));
    out.appendChild(button('🎤 להכין את השיר', function (b) { make(name, b); }, true));
  }
  function search(name) {
    name = name.trim().replace(/\s+/g, ' ').slice(0, 300);
    if (name.length < 2) { say('כותבים שם של שיר, ועדיף גם את שם הזמר.'); return; }
    if (/^https?:\/\//i.test(name)) { missing(name, 'קיבלנו קישור. מכינים ממנו קריוקי?'); return; }
    btn.disabled = true; say('מחפש…'); track('ulpan_find');
    net(HUB + '/kf/web/find?q=' + encodeURIComponent(name.slice(0, 80)), {}, 30000, function (r) {
      if (r.status === 429) throw new Error('limit');
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) {
      btn.disabled = false;
      if (!d.found) { track('ulpan_find_miss'); missing(name); return; }
      track('ulpan_find_hit');
      if (d.song === bot()) { say('השיר הזה כבר טעון באולפן. שמים אוזניות ולוחצים ⏺.'); return; }
      say('נמצא: ' + d.name + '. טוען לאולפן…'); open(d.song, d.name);
    }).catch(function (err) {
      btn.disabled = false;
      if (err.message === 'limit') missing(name, 'היו היום הרבה חיפושים. אפשר לבקש את השיר ישירות.');
      else say('החיפוש לא הצליח. בודקים אינטרנט ומנסים שוב.');
    });
  }
  [].forEach.call(document.querySelectorAll('a[href="#ul-find"]'), function (l) { l.addEventListener('click', function (e) { e.preventDefault(); form.scrollIntoView({ block: 'center' }); q.focus({ preventScroll: true }); }); });
  form.addEventListener('submit', function (e) { e.preventDefault(); search(q.value); });

  // ---------- שיר שנטען מהאתר ----------
  var mine = sget('ulWebOpen');
  if (mine) {
    // הרמז "פתוח בתוך טלגרם?" לא שייך למי שהגיע מהאתר
    [].forEach.call(document.querySelectorAll('#ul-root p.hint'), function (p) { if (p.textContent.indexOf('פתוח בתוך טלגרם') === 0) p.remove(); });
    var tries = 0, wait = setInterval(function () {
      if (bot() === mine) {
        clearInterval(wait); shownKey = ''; render();
        if (sget('ulWebLoaded') !== mine) { sset('ulWebLoaded', mine); ping('loaded'); track('ulpan_web_loaded'); }
      } else if (++tries > 180) clearInterval(wait);
    }, 1000);
  }
  ['ul-rec', 'ul-add'].forEach(function (id) {
    var b = document.getElementById(id);
    if (b) b.addEventListener('click', function () { var t = bot(); if (t && sget('ulWebRec') !== t) { sset('ulWebRec', t); ping('rec'); } });
  });

  // ---------- קליפ בחינם ----------
  var CLIPERR = { token: 'לקליפ צריך שיר קריוקי מהאתר. טוענים את השיר מחדש ומנסים שוב.', shabbat: 'הקליפ יהיה זמין אחרי השבת.', big: 'הקובץ גדול מדי לקליפ.',
    limit: 'עשינו לאחרונה הרבה קליפים והשרת צריך לנוח 🙂 אפשר לנסות שוב בהמשך.', upload: 'ההעלאה לא הצליחה. מנסים שוב.', file: 'ההעלאה לא הצליחה. מנסים שוב.' };
  function sendClip(dl, token, b, msg) {
    b.disabled = true; msg.textContent = 'מעלה את השיר להכנת הקליפ…'; track('ulpan_web_clip');
    var blob;
    window.fetch(dl.href).then(function (r) { return r.blob(); }).then(function (x) { blob = x; return ensureId(); })
      .then(function () { return api('/kf/web/state?since=' + seq); })
      .then(function (s) { merge(s); var from = seq; return api('/kf/web/clip', blob, { 'X-Song-Token': token, 'Content-Type': 'audio/mpeg' }).then(function (j) { j.from = from; return j; }); })
      .then(function (j) {
        if (!j.ok) { b.disabled = false; msg.textContent = CLIPERR[j.why] || why(j); return; }
        store.clipFrom = j.from; save(); merge(j); started = Date.now(); msg.textContent = ''; shownKey = ''; render(); schedule();
      }).catch(function () { b.disabled = false; msg.textContent = 'זה לא הצליח. בודקים אינטרנט ומנסים שוב.'; });
  }
  var fileOut = document.getElementById('ul-file-out');
  function offerClip() {
    var dl = document.getElementById('ul-dl'), token = bot();
    if (!dl || root.classList.contains('ul-tg') || document.getElementById('ul-webclip')) return;
    if (sget('ulWebMp3') !== dl.href) { sset('ulWebMp3', dl.href); if (token) ping('mp3'); }
    if (!token) return;
    var tg = document.getElementById('ul-tgclip');
    if (tg) { var tr = tg.parentNode, hint = tr.nextElementSibling; tr.hidden = true; tr.style.display = 'none'; if (hint && hint.classList.contains('hint')) hint.hidden = true; }
    var box = el('div', 'no-app'); box.id = 'ul-webclip';
    var msg = el('p', 'hint'); msg.setAttribute('aria-live', 'polite');
    var big = button('🎬 לעשות קליפ בחינם', function (b) { sendClip(dl, token, b, msg); }, true);
    box.appendChild(row(big)); box.appendChild(msg);
    var o = el('div'); o.id = 'ul-webclip-out'; box.appendChild(o);
    fileOut.appendChild(box); shownKey = ''; render();
  }
  if (fileOut && window.MutationObserver) new MutationObserver(offerClip).observe(fileOut, { childList: true });

  // ---------- חזרה לדף ו-?q= ----------
  var wanted = ''; try { wanted = new URLSearchParams(location.search).get('q') || ''; } catch (e) {}
  if (wanted) {
    try { var sp = new URLSearchParams(location.search); sp.delete('q'); var s = sp.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash); } catch (e) {}
    q.value = wanted; try { form.scrollIntoView({ block: 'center' }); } catch (e) {}
    search(wanted);
  }
  if (store.id) poll().then(function () {
    var t = view().type;
    if (t && (t !== 'ready' || view().e.token !== bot()) && !sget('ulWebBack')) { sset('ulWebBack', '1'); ping('back'); }
  });
})();
