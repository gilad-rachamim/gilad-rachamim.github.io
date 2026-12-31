// אולפן: צעד "בוחרים שיר" (16.12.2026). חיפוש במאגר, בקשת שיר חדש בלי טלגרם, התקדמות, בדיקת מילים, וקליפ בחינם.
// ה-API: /kf/web/* בשרת. שיר נטען לאולפן דרך #song= הקיים ב-ulpan.js. באפליקציית Play לא רץ כלל.
(function () {
  var root = document.documentElement; if (root.classList.contains('in-app')) return;
  var form = document.getElementById('ul-find'), panel = document.getElementById('ul-web'); if (!form || !panel) return;
  var HUB = 'https://gilad-hub.gilad4049.workers.dev', LS = 'ulWeb';
  var q = document.getElementById('ul-findq'), out = document.getElementById('ul-findmsg'), btn = form.querySelector('button');
  var TIPS = ['Put on headphones: that way the music doesn’t get into the microphone.', 'You can close the page. The song will be waiting here.', 'Sing close to the phone, in a quiet room.',
    'You don’t have to do it all at once: you can record just the chorus.', 'At the end, the studio removes noise and fixes off-key notes.', 'After recording, you can make a video clip for free.'];
  var SONGCAP = 'We’ve built lots of songs today and the server needs a rest 🙂 You can request a new song again tomorrow. Meanwhile, all the songs in the library are open with no limit.';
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
      else if (e.kind === 'slow') { v = { type: 'progress', e: e }; note = 'There\'s a queue right now. You can close the page and come back.'; }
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
      if (!srv.building && !srv.waiting && Date.now() - (v.e.t || v.start) > 15 * 60000) v = { type: 'fail', e: { text: 'The preparation didn’t finish. You can try again.' } };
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
  function again() { return button('🔎 Try another name', function () { dismiss(); q.value = ''; q.focus(); }, true); }
  function dismiss() { store.base = seq; save(); shownKey = ''; render(); }
  function cancel() { return button('✖ Cancel', function (b) { b.disabled = true; act({ a: 'cancel' }).then(function (ok) { if (ok) { dismiss(); say('Undone.'); } else b.disabled = false; }); }); }
  function evButtons(e, only) {
    return (e.buttons || []).filter(function (b) { return !only || only.test(b.d); }).map(function (b) {
      return button(b.text, function (x) { x.disabled = true; act({ a: 'btn', d: b.d, n: e.n }).then(function () { x.disabled = false; }); });
    });
  }
  function progressCard(v) {
    var c = card(''), h = el('h3', '', 'Preparing the song especially for you 🎤'), ul = el('ol', 'ulw-steps');
    ['Found the song', 'Separating out the singer’s voice', 'Lining up the lyrics with the music', 'Ready!'].forEach(function (t) { ul.appendChild(el('li', '', t)); });
    c.appendChild(h); c.appendChild(ul);
    if (v.picked && v.picked.title) {
      c.appendChild(el('p', '', 'Selected video: ' + v.picked.title));
      c.appendChild(row(button('This isn\'t the song I wanted', function (b) { b.disabled = true; act({ a: 'no' }); })));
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
    c.querySelector('.ulw-time').textContent = 'Time elapsed: ' + Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2) + ' · usually 3 to 6 minutes';
    var tip = TIPS[Math.floor(s / 9) % TIPS.length], tel = c.querySelector('.ulw-tip'); if (tel.textContent !== '💡 ' + tip) tel.textContent = '💡 ' + tip;
  }
  setInterval(tick, 1000);
  function lyricsCard(v) {
    var c = card('📝 Check the lyrics'), lines = v.e.lines || [], inputs = [];
    c.appendChild(el('p', '', 'The song is almost ready. Fix any line that’s wrong, or delete it. If everything’s fine, tap the button.'));
    lines.forEach(function (l, i) {
      var r = el('label', 'ulw-ln'), inp = el('input'); inp.type = 'text'; inp.value = l; inp.setAttribute('aria-label', 'Row ' + (i + 1));
      r.appendChild(el('span', '', String(i + 1))); r.appendChild(inp); c.appendChild(r); inputs.push(inp);
    });
    var msg = el('p', 'hint');
    c.appendChild(row(button('✅ The lyrics are correct, continue', function (b) {
      var fix = [];
      inputs.forEach(function (inp, i) { var t = inp.value.trim(); if (t !== lines[i].trim()) fix.push(t ? (i + 1) + ' ' + t : (i + 1) + ' Delete'); });
      b.disabled = true; msg.textContent = 'Sending…';
      var body = fix.length ? { a: 'fix', text: fix.join('\n') } : { a: 'btn', d: 'kf:ok', n: v.e.n };
      act(body).then(function (ok) { b.disabled = false; msg.textContent = ok ? (fix.length ? 'Your corrections were sent.' : '') : out.textContent; if (ok) { track('ulpan_web_lyrics'); render(); } });
    }, true), cancel()));
    c.appendChild(msg); return c;
  }
  function pickCard(v) {
    var c = card(v.e.kind === 'singer' ? '🎙 Which singer?' : '🎬 Which video?');
    if (v.e.text) c.appendChild(el('p', '', v.e.text));
    var r = row.apply(null, evButtons(v.e)); r.appendChild(cancel()); c.appendChild(r); return c;
  }
  function readyCard(v) {
    var e = v.e, loaded = e.token === bot(), c = card(loaded ? '🎉 Your song is ready and loaded into the studio' : '🎉 Your song is ready!');
    c.appendChild(el('p', '', e.name + (loaded ? ' – put on headphones and tap ⏺' : '')));
    var r = row(loaded ? button('⏺ Sing', function () { document.getElementById('ul-s2').scrollIntoView({ block: 'start' }); }, true)
      : button('🎤 Load into the studio', function () { open(e.token, e.name); }, true));
    evButtons(e, /^kf:(lyr|gv)$/).forEach(function (b) { r.appendChild(b); });
    var a = el('a', 'btn btn-sm btn-line', '⬇ Download the karaoke video'); a.href = e.url + '?dl=1'; a.rel = 'noopener'; r.appendChild(a);
    c.appendChild(r); return c;
  }
  function msgCard(v) {
    var t = v.type, c = card(t === 'held' ? '🕯️ The song is saved' : t === 'quota' ? 'Continue tomorrow' : t === 'busy' ? 'A song is already being prepared' : 'That didn’t work');
    var text = t === 'quota' ? SONGCAP
      : t === 'held' ? 'We saved the song, and it will be made after Shabbat ends. When you come back to the page, it\'ll be waiting here.' : (v.e.text || 'You can try again.');
    c.appendChild(el('p', '', text)); c.appendChild(row(again())); return c;
  }
  function clipCard(c0) {
    var c = card('🎬 Your video clip'); c.className += ' ulw-clip';
    if (c0.kind === 'clip') {
      c.appendChild(el('p', '', 'The clip is ready!'));
      var a = el('a', 'btn btn-gold', '⬇ Download the clip'); a.href = c0.url + '?dl=1'; a.rel = 'noopener'; a.onclick = function () { track('ulpan_web_clip_download'); }; c.appendChild(row(a));
    } else c.appendChild(el('p', '', c0.kind === 'clip_fail' ? 'We couldn’t put the clip together. You can try again with the clip button.' : '🎬 Making the clip, this takes a minute or two…'));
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
    o.appendChild(el('p', 'ulw-offer-t', 'Want your recording to have a face too? We’d be happy to make you a polished photo clip (up to 10 photos and a dedication), for a token ₪150 that covers only the production.'));
    o.appendChild(el('p', 'ulw-offer-f', 'The recording and the simple clip are free.'));
    var a = el('a', 'btn btn-gold', '📸 Send photos on WhatsApp'); a.target = '_blank'; a.rel = 'noopener';
    a.href = 'https://wa.me/972584049049?text=' + encodeURIComponent('Hi Gilad Rachamim, I’d like a polished photo clip (₪150). Song: ' + name + '. I’m sending the photos and the dedication now.');
    a.onclick = function () {
      track('ulpan_web_offer150');
      ensureId().then(function () { window.fetch(HUB + '/kf/web/ev', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', 'X-Web': store.id + '.' + store.sig }, body: '{"k":"offer150"}' }).catch(function () {}); }).catch(function () {});
    };
    o.appendChild(a); o.appendChild(el('p', 'hint', 'More photos or something special? Let’s talk privately.'));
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
    var c = card('💛 Enjoyed it?'); c.id = 'ul-partner'; c.className += ' ulw-pt no-app';
    c.appendChild(el('p', '', 'Every new song costs us real money. Want to be a partner in the project? ₪18 or more via Bit or PayBox to 058-4049049. A nonprofit chesed (kindness) project.'));
    var msg = el('p', 'hint'); msg.setAttribute('aria-live', 'polite');
    c.appendChild(row(button('📋 Copy the number', function () {
      track('ulpan_partner_click');
      var fail = function () { msg.textContent = 'Number: 058-4049049'; };
      try { navigator.clipboard.writeText('0584049049').then(function () { msg.textContent = 'Number copied ✓'; }, fail); } catch (e) { fail(); }
    }, true), button('✖ Close', function () { sset('ulWebPt', 'x'); c.remove(); })));
    c.appendChild(msg);
    // מתחת לנגן, מחוץ ל-#ul-web כדי שציור מחדש לא ימחק
    var tr = document.querySelector('.ul-tr.ul-mus'), at = tr && tr.nextElementSibling;
    if (at) at.parentNode.insertBefore(c, at.nextSibling); else panel.parentNode.appendChild(c);
  }
  function songsBox() {
    var list = (srv.songs || []).filter(function (s) { return s.token !== bot(); }); if (!list.length) return null;
    var d = el('details', 'ul-det'); d.appendChild(el('summary', '', '🎵 My songs (' + list.length + ')'));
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
    if (document.hidden) document.title = '✅ The song is ready!';
    if (ready0 === e.token) return; ready0 = e.token;
    say('🎉 Your song is ready!');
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
    return { busy: 'One song is already being made. When it\'s done, you can request more.', lyrics: 'A song is waiting for you to check its lyrics. Approve or cancel it first.',
      limit: 'Too many requests today. Continue tomorrow.', short: 'Type a song name, preferably with the singer\'s name too.', gone: 'The button is no longer valid.',
      nowait: 'There are no lyrics waiting for correction right now.', unclear: 'We couldn’t understand the correction. Try fixing a different line, or approve.', auth: 'Something reset. Tap again.' }[j.why] || 'That didn’t work. Check your internet connection and try again.';
  }
  function act(body) {
    return api('/kf/web/act', body).then(function (j) {
      if (!j.ok) { say(why(j)); poll(); return false; }
      merge(j); shownKey = ''; render(); schedule(); return true;
    }, function () { say(why({})); return false; });
  }
  function make(name, b) {
    b.disabled = true; say('Sending the request…'); track('ulpan_web_make');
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
      b.disabled = false; say(err && err.message === 'limit' ? 'Too many new devices from this network today. Continue tomorrow.' : why({}));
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
    say(lead || 'We don’t have this song yet. We’ll prepare it now especially for you, in a few minutes 🎤');
    out.appendChild(document.createElement('br'));
    out.appendChild(button('🎤 Make the song', function (b) { make(name, b); }, true));
  }
  function search(name) {
    name = name.trim().replace(/\s+/g, ' ').slice(0, 300);
    if (name.length < 2) { say('Type a song name, preferably with the singer\'s name too.'); return; }
    if (/^https?:\/\//i.test(name)) { missing(name, 'We got a link. Make karaoke from it?'); return; }
    btn.disabled = true; say('Searching…'); track('ulpan_find');
    net(HUB + '/kf/web/find?q=' + encodeURIComponent(name.slice(0, 80)), {}, 30000, function (r) {
      if (r.status === 429) throw new Error('limit');
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) {
      btn.disabled = false;
      if (!d.found) { track('ulpan_find_miss'); missing(name); return; }
      track('ulpan_find_hit');
      if (d.song === bot()) { say('This song is already loaded in the studio. Put on headphones and tap ⏺.'); return; }
      say('Found: ' + d.name + '. Loading into the studio…'); open(d.song, d.name);
    }).catch(function (err) {
      btn.disabled = false;
      if (err.message === 'limit') missing(name, 'There have been a lot of searches today. You can request the song directly.');
      else say('The search failed. Check your internet connection and try again.');
    });
  }
  [].forEach.call(document.querySelectorAll('a[href="#ul-find"]'), function (l) { l.addEventListener('click', function (e) { e.preventDefault(); form.scrollIntoView({ block: 'center' }); q.focus({ preventScroll: true }); }); });
  form.addEventListener('submit', function (e) { e.preventDefault(); search(q.value); });

  // ---------- שיר שנטען מהאתר ----------
  var mine = sget('ulWebOpen');
  if (mine) {
    // הרמז "פתוח בתוך טלגרם?" לא שייך למי שהגיע מהאתר
    [].forEach.call(document.querySelectorAll('#ul-root p.hint'), function (p) { if (p.textContent.indexOf('Opened inside Telegram') === 0) p.remove(); });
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
  var CLIPERR = { token: 'A clip needs a karaoke song from the site. Reload the song and try again.', shabbat: 'The clip will be available after Shabbat.', big: 'The file is too large for a clip.',
    limit: 'We’ve made a lot of clips lately and the server needs a rest 🙂 You can try again later.', upload: 'The upload failed. Try again.', file: 'The upload failed. Try again.' };
  function sendClip(dl, token, b, msg) {
    b.disabled = true; msg.textContent = 'Uploading the song to make the clip…'; track('ulpan_web_clip');
    var blob;
    window.fetch(dl.href).then(function (r) { return r.blob(); }).then(function (x) { blob = x; return ensureId(); })
      .then(function () { return api('/kf/web/state?since=' + seq); })
      .then(function (s) { merge(s); var from = seq; return api('/kf/web/clip', blob, { 'X-Song-Token': token, 'Content-Type': 'audio/mpeg' }).then(function (j) { j.from = from; return j; }); })
      .then(function (j) {
        if (!j.ok) { b.disabled = false; msg.textContent = CLIPERR[j.why] || why(j); return; }
        store.clipFrom = j.from; save(); merge(j); started = Date.now(); msg.textContent = ''; shownKey = ''; render(); schedule();
      }).catch(function () { b.disabled = false; msg.textContent = 'That didn’t work. Check your internet connection and try again.'; });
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
    var big = button('🎬 Make a free clip', function (b) { sendClip(dl, token, b, msg); }, true);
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
