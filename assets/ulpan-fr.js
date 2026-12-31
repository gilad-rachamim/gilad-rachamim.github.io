// "אולפן ההקלטות" (/kelim/shir/ulpan/): שומעים את המוזיקה, שרים מהטלפון, והאולפן מסנכרן, מנקה, מיישר לקצב,
// מתקן זיופים, מערבב ומחזיר שיר מוכן. הכול בטלפון: ההקלטה לא עולה לשום שרת. המנוע: ulpan-dsp.js (Worker).
(function () {
  'use strict';
  var S = window.Shir, M = S.M, TOOL = 'shir_ulpan', LS = 'ulpan:v1';
  var $ = function (id) { return document.getElementById(id); };
  var esc = S.esc;
  var st = { set: { phones: 1, noise: 2, tight: 0.5, tune: 0.7, style: 'ulpan', voice2: 'off', v2cho: 0, bal: 0, off: 0, mic: '' }, cal: {}, words: '', src: null, takes: [], trans: {} }; // trans: שיר מהאתר -> חצאי טונים ("הטון שלי")
  var music = null;      // {buf, name, dur, kind, songId, rms, peaks, key}
  var takes = [];        // {id, startS, n, pcm:Int16Array, mode, lag, lagMs, on, y:Float32Array, ph:[{a,b,ms}], notes, cents, moved, a, b}
  var actx = null, sr = 48000, W = null, wcb = {}, wid = 0, busy = false, rec = null, player = null, head = 0, comp = {}, lastUsed = {};
  var pcmOf = {};        // id -> Int16Array (ההקלטה המקורית)

  function used(how) { var now = Date.now(); if (lastUsed[how] && now - lastUsed[how] < 30000) return; lastUsed[how] = now; S.used(TOOL, how); }
  function msg(t, cls) { var m = $('ul-msg'); m.textContent = t || ''; m.className = 'shr-msg' + (cls ? ' ' + cls : ''); }
  function fmt(t) { t = Math.max(0, Math.round(t)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
  function ctx() { if (!actx) { actx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); sr = actx.sampleRate; } return actx; }
  function wake() { var c = ctx(); if (c.state === 'suspended') c.resume(); return c; }
  function save() {
    st.takes = takes.map(function (t) { return { id: t.id, startS: t.startS, n: t.n, sr: sr, mode: t.mode, lag: t.lag, lagMs: t.lagMs, on: t.on, add: t.add }; });
    try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) {}
  }
  function prog(p) { var b = $('ul-prog'); b.hidden = p == null; if (p != null) b.firstElementChild.style.width = Math.round(Math.max(0, Math.min(1, p)) * 100) + '%'; }

  // ---------- הגעה מבוט הקריוקי: השיר כבר בקישור (#song=…), ובתוך טלגרם (Mini App) ----------
  var HUB = 'https://gilad-hub.gilad4049.workers.dev';
  var HASH = window.__ulHash != null ? window.__ulHash : location.hash; // נשמר בראש הדף, לפני שהמעקב רואה את הכתובת
  function hparam(k) { var re = new RegExp('[?#&]' + k + '=([^&#]*)'), m = re.exec(HASH || '') || re.exec(location.search); /* בטלגרם השיר בשאילתה */ if (!m) return ''; try { return decodeURIComponent(m[1]); } catch (e) { return ''; } }
  var SONG = /^[\w-]{10,400}\.[0-9a-f]{24}$/.test(hparam('song')) ? hparam('song') : '';
  var TGDATA = hparam('tgWebAppData'), TG = !!TGDATA, kept = {};
  function tgSetup() {
    document.documentElement.classList.add('ul-tg');
    // הכתובת כבר נוקתה, אז נותנים לספרייה של טלגרם את הנתונים (בלי זה החלקה למטה סוגרת את האולפן באמצע הקלטה)
    try { var p = {}; HASH.replace(/^#/, '').split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) p[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); }); sessionStorage.setItem('__telegram__initParams', JSON.stringify(p)); } catch (e) {}
    var s = document.createElement('script'); s.src = 'https://telegram.org/js/telegram-web-app.js';
    s.onload = function () { var w = window.Telegram && window.Telegram.WebApp; if (!w) return; try { w.ready(); w.expand(); if (w.disableVerticalSwipes) w.disableVerticalSwipes(); } catch (e) {} };
    document.head.appendChild(s);
    // בטלגרם באנדרואיד כל פתיחה של המיקרופון שואלת שוב, אז משאירים אותו פתוח עד שיוצאים
    document.addEventListener('visibilitychange', function () { if (document.hidden && !rec) dropMic(); });
  }
  function dropMic() { Object.keys(kept).forEach(function (k) { kept[k].getTracks().forEach(function (t) { t.stop(); }); }); kept = {}; }
  // הורדה/שליחה עם שומר: נכשלת אחרי ms בלי שום התקדמות (שרת חסום לא משאיר את "טוען…" לנצח)
  function net(url, o, ms, read) {
    var ac = window.AbortController ? new AbortController() : null; if (ac) o.signal = ac.signal;
    return new Promise(function (ok, bad) {
      var t = null;
      function kick() { clearTimeout(t); t = setTimeout(function () { bad(new Error('timeout')); if (ac) ac.abort(); }, ms); }
      kick();
      fetch(url, o).then(function (r) { kick(); return read(r, kick); }).then(function (v) { clearTimeout(t); ok(v); }, function (e) { clearTimeout(t); bad(e); });
    });
  }
  function blobOf(r, kick) {
    if (!r.ok) throw new Error(r.status);
    if (!r.body || !r.body.getReader) return r.blob();
    var rd = r.body.getReader(), chunks = [];
    return rd.read().then(function step(x) { if (x.done) return new Blob(chunks); chunks.push(x.value); kick(); return rd.read().then(step); });
  }
  function loadBot() {
    var name = (hparam('n') || 'Chanson du bot karaoké').slice(0, 60);
    document.documentElement.classList.add('ul-frombot');
    $('ul-mname').textContent = 'Chargement de la chanson…'; msg('Chargement de la chanson depuis le bot karaoké…'); busy = true;
    return net(HUB + '/kf/wa/' + SONG, {}, 30000, blobOf).then(function (b) {
      busy = false; st.words = ''; st.wordsOf = null; $('ul-words').value = '';
      return loadFile(new File([b], name + '.mp4', { type: 'video/mp4' })).then(function () {
        if (!music) throw new Error('decode');
        st.bot = SONG; save(); used('music_bot'); lyrRow();
        msg('La chanson est prête. Mettez un casque et appuyez sur ⏺ pour enregistrer.');
        try { $('ul-s2').scrollIntoView({ block: 'start' }); } catch (e) {}
      });
    }).catch(function () {
      busy = false; document.documentElement.classList.remove('ul-frombot'); $('ul-mname').textContent = '';
      msg('Je n\'ai pas pu charger la chanson depuis le bot. Appuyez de nouveau sur le bouton dans Telegram, ou choisissez ici la vidéo depuis votre téléphone.');
    });
  }
  // בתוך טלגרם אי אפשר להוריד קובץ: השיר המוכן נשלח לצ'אט עם הבוט, ורק כשלוחצים
  function offerTg(blob) {
    var url = URL.createObjectURL(blob);
    msg('La chanson est prête ! Écoutez-la, puis envoyez-la dans le chat.');
    $('ul-file-out').innerHTML = '<audio controls src="' + url + '" style="width:100%;margin-top:.6rem"></audio><div class="share-row" style="justify-content:flex-start"><button class="btn btn-gold" type="button" id="ul-tgsend">📩 Envoyez-moi la chanson sur Telegram</button></div><div class="share-row" style="justify-content:flex-start"><button class="btn btn-gold" type="button" id="ul-tgsendclip">🎬 Envoi + clip gratuit, en un seul appui</button></div><p class="hint">La chanson terminée ne part sur votre Telegram que lorsque vous appuyez sur l\'un des boutons.</p>';
    function sendTg(b, clip) {
      b.disabled = true; b.textContent = 'Envoi en cours…'; used(clip ? 'tg_send_clip' : 'tg_send');
      var h = { 'Content-Type': 'audio/mpeg', 'X-Tg-Init': TGDATA, 'X-Song': encodeURIComponent(music && music.name || '') }; if (clip) h['X-Clip'] = '1';
      net(HUB + '/kf/studio-send', { method: 'POST', headers: h, body: blob }, 180000, function (r) { if (!r.ok) throw new Error(r.status); }) // בהעלאה אין אחוזים, לכן זמן ארוך
        .then(function () { b.textContent = '✓ Envoyé dans votre chat avec le bot'; msg('La chanson vous attend dans le chat.');
          // נסגרים לבד, כדי שרואים מיד את השיר בצ'אט בלי ללחוץ על X
          setTimeout(function () { var w = window.Telegram && window.Telegram.WebApp; if (w && w.close) w.close(); }, 900); })
        .catch(function () { b.disabled = false; b.textContent = '📩 Réessayer l\'envoi'; msg('L\'envoi a échoué. Vérifiez votre connexion Internet et réessayez.'); });
    }
    $('ul-tgsend').onclick = function () { sendTg(this, false); };
    $('ul-tgsendclip').onclick = function () { sendTg(this, true); };
  }

  // ---------- שמירה בטלפון (IndexedDB) ----------
  var dbp = null;
  function idb() { if (!dbp) dbp = new Promise(function (res, rej) { var r = indexedDB.open('ulpan', 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); return dbp; }
  function dbDo(mode, fn) { return idb().then(function (db) { return new Promise(function (res, rej) { var tx = db.transaction('kv', mode), q = fn(tx.objectStore('kv')); tx.oncomplete = function () { res(q && q.result); }; tx.onerror = tx.onabort = function () { rej(tx.error); }; }); }); }
  function dbGet(k) { return dbDo('readonly', function (s) { return s.get(k); }).catch(function () { return null; }); }
  function dbPut(k, v) { return dbDo('readwrite', function (s) { return s.put(v, k); }).catch(function () {}); }
  function dbDel(k) { return dbDo('readwrite', function (s) { return s.delete(k); }).catch(function () {}); }

  // ---------- המנוע (Worker) ----------
  function work(m, transfer, onP) {
    if (!W) {
      W = new Worker($('ul-root').getAttribute('data-dsp') || '/assets/ulpan-dsp.js');
      W.onmessage = function (e) { var d = e.data, cb = wcb[d.id]; if (!cb) return; if (d.progress != null) { if (cb.p) cb.p(d.progress); return; } delete wcb[d.id]; d.error ? cb.rej(new Error(d.error)) : cb.res(d); };
      W.onerror = function (e) { Object.keys(wcb).forEach(function (k) { wcb[k].rej(new Error(e.message || 'worker')); delete wcb[k]; }); };
    }
    return new Promise(function (res, rej) { m.id = ++wid; wcb[m.id] = { res: res, rej: rej, p: onP }; W.postMessage(m, transfer || []); });
  }

  // ---------- 1. המוזיקה ----------
  function monoOf(buf) { var n = buf.length, m = new Float32Array(n), nc = buf.numberOfChannels; for (var c = 0; c < nc; c++) { var d = buf.getChannelData(c); for (var i = 0; i < n; i++) m[i] += d[i] / nc; } return m; }
  function rmsOf(x) { var s = 0; for (var i = 0; i < x.length; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, x.length)); }
  // בלי מוזיקה (אקפלה): "מוזיקה" שקטה שהאורך שלה הוא אורך השירה. כל קטע = ההקלטה בלי השקט שמסביב, אחד אחרי השני.
  function solo() { return !!music && music.kind === 'none'; }
  // ההקלטה האחרונה שאינה "המשך", וכל ההמשכים שאחריה. הקודמות נשמרות, ומחיקה מחזירה אותן
  function soloList() { var l = takes.filter(function (t) { return t.on && t.a != null; }), i = l.length; while (i > 0 && l[i - 1].add) i--; return l.slice(Math.max(0, i - 1)); }
  function soloVoice(mode) {
    var segs = soloList(), F = Math.round(sr * 0.02), gap = Math.round(sr * 0.15), n = 0, pos = 0;
    var cut = segs.map(function (t) { var a = Math.max(0, Math.round(t.a * sr)), b = Math.min(t.n, Math.round(t.b * sr)); n += b - a + gap; return [a, b]; });
    var v = new Float32Array(Math.max(sr, n));
    segs.forEach(function (t, k) {
      var src = mode === 'raw' ? f32(pcmOf[t.id], 0, t.n) : t.y, a = cut[k][0], b = cut[k][1]; t.at = pos / sr;
      for (var i = a; i < b; i++) v[pos + i - a] = src[i] * Math.min(1, (i - a) / F, (b - i) / F);
      pos += b - a + gap;
    });
    return v;
  }
  function soloFit() {
    if (!solo()) return; comp = {};
    var n = composite('final').v.length; music.buf = ctx().createBuffer(1, n, sr); music.dur = n / sr; head = 0;
  }
  function takeAt(t) { return solo() ? t.at || 0 : t.startS / sr + (t.a || 0); }
  function loadSolo(keep) {
    if (!keep) { st.bot = ''; dropTakes(); if (st.wordsOf) { st.words = ''; st.wordsOf = null; $('ul-words').value = ''; } }
    vidSet(null);
    return setMusic(ctx().createBuffer(1, sr, sr), 'Mon chant', 'none').then(function () { msg(''); });
  }
  function setMusic(buf, name, kind, songId, pcs, mel, cho) {
    stopAll();
    var mono = monoOf(buf), P = 600, peaks = new Float32Array(P), step = mono.length / P;
    for (var p = 0; p < P; p++) { var a = Math.floor(p * step), b = Math.min(mono.length, Math.floor((p + 1) * step)), mx = 0; for (var i = a; i < b; i += 8) { var v = Math.abs(mono[i]); if (v > mx) mx = v; } peaks[p] = mx; }
    music = { buf: buf, name: name, dur: buf.duration, kind: kind, songId: songId || null, rms: rmsOf(mono) || 0.05, peaks: peaks, key: null };
    head = 0; comp = {};
    if (kind === 'none') music.rms = 0.11; // עוצמת הקול במיקס כשאין מוזיקה להשוות אליה
    $('ul-root').classList.toggle('ul-solo', kind === 'none');
    st.src = kind === 'song' ? { kind: 'song', id: songId } : { kind: kind, name: name };
    $('ul-mname').textContent = kind === 'none' ? '✓ Sans musique : seulement votre voix. Appuyez sur ⏺ ci-dessous et chantez.' : (kind === 'song' ? 'Chanson : ' : 'Fichier : ') + name + ' · ' + fmt(music.dur);
    [].forEach.call($('ul-src').children, function (b) { b.classList.toggle('on', b.getAttribute('data-v') === kind); });
    $('ul-songs').hidden = kind !== 'song';
    draw(); drawTakes(); save(); lyrRow();
    music.mel = !!(mel && mel.length); music.cho = cho && cho.length ? cho : null; chips(); // cho = איפה הפזמון בשיר (שניות): [התחלה, סוף, ...]
    return work({ cmd: 'ref', x: mono, sr: sr, pcs: pcs || null, mel: mel || null }, [mono.buffer]).then(function (r) { if (music) music.key = r.key; });
  }
  function dropTakes() { takes.forEach(function (t) { dbDel('take:' + t.id); work({ cmd: 'drop', take: t.id }).catch(function () {}); delete pcmOf[t.id]; }); takes = []; comp = {}; }
  function okToReplace() { return !takes.length || window.confirm('Changer la musique supprimera les enregistrements déjà chantés. Continuer ?'); }
  function loadSong(id, keep) {
    var song = id ? S.select(id) : S.cur(); if (!song) return Promise.resolve();
    var tl = M.timeline(song);
    if (!tl.total || tl.total < 2) { msg('Cette chanson n\'a pas encore de mélodie. Composez-en une d\'abord, ou choisissez un fichier sur votre téléphone.'); return Promise.resolve(); }
    msg('Préparation de la musique de la chanson…'); busy = true;
    // "הטון שלי": אותם תווים ואקורדים, מוזזים. המוזיקה נבנית מחדש, אז הקצב והצליל נשארים
    var tr = (st.trans || {})[song.id] || 0, lo = 999, hi = 0;
    tl.notes.forEach(function (nt) { if (nt.midi < lo) lo = nt.midi; if (nt.midi > hi) hi = nt.midi; nt.midi += tr; });
    if (tr) tl.chords.forEach(function (c) { c.midis = c.midis.map(function (x) { return x + tr; }); c.bass += tr; });
    // מרנדרים בחצי קצב דגימה (מהיר פי 2.5) ושומרים בטלפון, כדי שבפעם הבאה השיר ייפתח מיד
    var key = song.id + ':' + hash(JSON.stringify([song.parts, song.order, song.music])) + (tr ? ':' + tr : ''), LOW = 24000;
    return dbGet('songbuf').then(function (c) {
      if (c && c.key === key && c.ch && c.ch.length) return c;
      return M.renderOffline(tl, { lead: true, leadGain: 0.2, chords: true, drums: true, volume: 0.85 }, LOW).then(function (b) {
        var r = { key: key, sr: LOW, ch: [] }; for (var i = 0; i < b.numberOfChannels; i++) r.ch.push(toPcm(b.getChannelData(i))); dbPut('songbuf', r); return r;
      });
    }).then(function (c) { // חזרה לקצב של הטלפון (אינטרפולציה לינארית)
      var n = Math.round(c.ch[0].length * sr / c.sr), buf = ctx().createBuffer(c.ch.length, n, sr), k = c.sr / sr;
      for (var ch = 0; ch < c.ch.length; ch++) { var s = c.ch[ch], d = buf.getChannelData(ch), m = s.length - 1; for (var i = 0; i < n; i++) { var p = i * k, q = p | 0, f = p - q; d[i] = q < m ? (s[q] * (1 - f) + s[q + 1] * f) / 32768 : s[m] / 32768; } }
      return buf;
    }).then(function (buf) {
      if (!keep) { st.bot = ''; dropTakes(); }
      if (!st.words || st.wordsOf !== song.id) { st.words = S.sung(song).map(function (p) { return p.lines.join('\n'); }).join('\n\n'); st.wordsOf = song.id; $('ul-words').value = st.words; showWords(); }
      var mm = M.music(song), tn = M.tonic(mm), pcs = M.scale(mm).map(function (x) { return ((tn + x + tr) % 12 + 12) % 12; });
      // המנגינה הידועה: [התחלה, אורך, תו, שורה] לכל הברה. לפיה האולפן מיישר ומתקן, לא רק לפי הסולם
      var mel = new Float32Array(tl.notes.length * 4); tl.notes.forEach(function (nt, i) { mel[i * 4] = nt.t; mel[i * 4 + 1] = nt.dur; mel[i * 4 + 2] = nt.midi; mel[i * 4 + 3] = nt.line; });
      // איפה הפזמון: לפי החלקים של השיר. לשם אפשר לכוון את קולות הליווי ("רק בפזמון")
      var types = {}, cho = []; (song.parts || []).forEach(function (p) { types[p.id] = p.type; });
      tl.lines.forEach(function (ln) { if (types[ln.part] !== 'chorus') return; var a = ln.tb != null ? ln.tb : ln.t0; if (cho.length && a - cho[cho.length - 1] < 0.05) cho[cho.length - 1] = ln.t1; else cho.push(a, ln.t1); });
      vidSet(null); var done = setMusic(buf, song.title || song.topic || 'Chanson sans titre', 'song', song.id, pcs, mel, cho); music.range = [lo, hi]; music.trans = tr;
      music.lyr = tl.lines.map(function (ln) { return [ln.tb != null ? ln.tb : ln.t0, ln.text]; }).filter(function (x) { return x[1]; }); lyrRow();
      if (tr) $('ul-mname').textContent += ' · ma tonalité : ' + (tr > 0 ? '+' : '−') + Math.abs(tr);
      return done;
    }).then(function () { busy = false; msg(''); }, function (e) { busy = false; msg('Impossible de préparer la musique. (' + (e && e.message || '') + ')'); });
  }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + s.length; }
  function decode(ab) { var c = ctx(); return new Promise(function (res, rej) { var p = c.decodeAudioData(ab, res, rej); if (p && p.catch) p.catch(rej); }); }
  function loadFile(file, keep) {
    msg('Ouverture du fichier…'); busy = true;
    return file.arrayBuffer().then(decode).then(function (buf) {
      if (buf.duration > 600) throw new Error('long');
      if (buf.duration < 3) throw new Error('short');
      if (!keep) { st.bot = ''; dropTakes(); dbPut('music', { blob: file, name: file.name }); }
      return setMusic(buf, file.name.replace(/\.[a-z0-9]{2,5}$/i, ''), 'file').then(function (r) { vidSet(file); return r; });
    }).then(function () { busy = false; msg(''); used('music_file'); }, function (e) {
      busy = false; var m = e && e.message;
      msg(m === 'long' ? 'Le fichier dure plus de 10 minutes. Choisissez-en un plus court.' : m === 'short' ? 'Le fichier est trop court.' : 'Impossible d\'ouvrir le fichier. Les fichiers MP3, M4A et WAV fonctionnent le mieux.');
    });
  }
  function drawSongs() { $('ul-songs').innerHTML = S.list().map(function (s) { return '<option value="' + esc(s.id) + '"' + (st.src && st.src.id === s.id ? ' selected' : '') + '>' + esc(s.title || s.topic || 'Chanson sans titre') + '</option>'; }).join(''); }

  // ---------- ציור: גל הקול, ההקלטות והסמן ----------
  function draw() {
    var cv = $('ul-cv'), w = cv.clientWidth || 320, h = 72, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    var g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    if (!music) return;
    var P = music.peaks.length, mx = 0.01, i; for (i = 0; i < P; i++) if (music.peaks[i] > mx) mx = music.peaks[i];
    g.fillStyle = 'rgba(227,183,101,.55)';
    for (var x = 0; x < w; x += 2) { var v = music.peaks[Math.min(P - 1, Math.floor(x / w * P))] / mx, bh = Math.max(1, v * (h - 18)); g.fillRect(x, (h - 12 - bh) / 2, 1.4, bh); }
    takes.forEach(function (t) { if (t.a == null) return; var a = (t.startS / sr + t.a) / music.dur * w, b = (t.startS / sr + t.b) / music.dur * w; g.fillStyle = t.on ? '#7fd1b0' : 'rgba(127,209,176,.3)'; g.fillRect(w - b, h - 9, Math.max(2, b - a), 5); });
    var hx = w - head / music.dur * w; g.fillStyle = '#fff'; g.fillRect(hx - 1, 0, 2, h);
    $('ul-time').textContent = fmt(head) + ' / ' + fmt(music.dur);
    var rb = $('ul-rec'); if (rb && !rec) rb.textContent = solo() ? (takes.length ? '⏺ Réenregistrer' : '⏺ Enregistrer') : head > 0.5 ? '⏺ Enregistrer à partir de ' + fmt(head) : '⏺ Enregistrer';
    $('ul-add').hidden = !(solo() && takes.length && !rec);
  }
  function seekEv(e) { if (!music || rec) return; var r = $('ul-cv').getBoundingClientRect(), x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left; var was = player && player.mode; stopAll(); head = Math.max(0, Math.min(music.dur - 0.05, (1 - x / r.width) * music.dur)); draw(); if (was) play(was); }

  // ---------- ההקלטות: מהן נבנה ערוץ הקול ----------
  function f32(pcm, lag, n) { var y = new Float32Array(n), L = Math.round(lag || 0); for (var i = 0; i < n; i++) { var p = i + L; if (p >= 0 && p < pcm.length) y[i] = pcm[p] / 32768; } return y; }
  // ערוץ הקול לאורך כל השיר. הקלטה מאוחרת יותר מחליפה את מה שהיה מתחתיה (כך מתקנים קטע).
  function composite(mode) {
    if (comp[mode]) return comp[mode];
    var one = solo(), v = one ? soloVoice(mode) : new Float32Array(music.buf.length), n = v.length, F = Math.round(sr * 0.02), offS = Math.round(st.set.off / 1000 * sr), ss = 0, cnt = 0;
    if (!one) takes.forEach(function (t) {
      if (!t.on || !t.y || t.a == null) return;
      var src = mode === 'raw' ? f32(pcmOf[t.id], t.lag, t.n) : t.y, a = Math.max(0, Math.round(t.a * sr)), b = Math.min(t.n, Math.round(t.b * sr));
      for (var i = a; i < b; i++) { var q = t.startS + i - offS; if (q < 0 || q >= n) continue; var w = 1; if (i - a < F) w = (i - a) / F; if (b - i < F) w = Math.min(w, (b - i) / F); v[q] = v[q] * (1 - w) + src[i] * w; }
    });
    for (var i = 0; i < n; i++) { var x = v[i]; if (x > 0.004 || x < -0.004) { ss += x * x; cnt++; } }
    return (comp[mode] = { v: v, rms: cnt > sr / 4 ? Math.sqrt(ss / cnt) : 0 });
  }
  var irCache = {};
  function ir(c, secs) {
    var k = secs + ':' + c.sampleRate; if (irCache[k]) return irCache[k];
    var len = Math.floor(c.sampleRate * secs), b = c.createBuffer(2, len, c.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var d = b.getChannelData(ch), lp = 0; for (var i = 0; i < len; i++) { var t = i / len, x = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.6), a = 0.25 + 0.6 * (1 - t); lp += a * (x - lp); d[i] = lp; } }
    return (irCache[k] = b);
  }
  var STYLE = { tivi: { pres: 1.5, air: 1, wet: 0.07, secs: 1.0, ratio: 2.5 }, ulpan: { pres: 3, air: 3, wet: 0.15, secs: 1.7, ratio: 3.5 }, ulam: { pres: 2.5, air: 2, wet: 0.3, secs: 2.9, ratio: 3.5 } };
  // המיקס: בהקשר חי (לשמיעה) או offline (לקובץ). mode: 'final' | 'raw' | 'none'
  function graph(c, dest, t0, from, mode, musicGain) {
    var nodes = [], lim = c.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 3; lim.ratio.value = 14; lim.attack.value = 0.003; lim.release.value = 0.12; lim.connect(dest);
    var ms = c.createBufferSource(); ms.buffer = music.buf; var mg = c.createGain(); mg.gain.value = musicGain == null ? 0.9 : musicGain; ms.connect(mg); mg.connect(lim); ms.start(t0, from); nodes.push(ms);
    var cp = mode !== 'none' && takes.length ? composite(mode) : null;
    if (cp && cp.rms) {
      var vb = c.createBuffer(1, cp.v.length, sr); vb.getChannelData(0).set(cp.v);
      var vs = c.createBufferSource(); vs.buffer = vb; nodes.push(vs);
      var pre = c.createGain(); pre.gain.value = Math.min(40, 0.1 / cp.rms); vs.connect(pre);
      var post = c.createGain(); post.gain.value = music.rms / 0.1 * 0.9 * Math.pow(10, (st.set.bal + 2) / 20);
      if (mode === 'raw') { post.gain.value *= 0.78; pre.connect(post); post.connect(lim); }
      else {
        var sty = STYLE[st.set.style] || STYLE.ulpan;
        var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 85; hp.Q.value = 0.7;
        var mud = c.createBiquadFilter(); mud.type = 'peaking'; mud.frequency.value = 280; mud.Q.value = 1; mud.gain.value = -2.5;
        var pr = c.createBiquadFilter(); pr.type = 'peaking'; pr.frequency.value = 3800; pr.Q.value = 0.9; pr.gain.value = sty.pres;
        var air = c.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 9000; air.gain.value = sty.air;
        var cm = c.createDynamicsCompressor(); cm.threshold.value = -24; cm.knee.value = 8; cm.ratio.value = sty.ratio; cm.attack.value = 0.006; cm.release.value = 0.16;
        var mk = c.createGain(); mk.gain.value = Math.pow(10, (0.6 * (-24 + 24 / sty.ratio) + 5.5) / 20); // מבטל את ההגברה האוטומטית של המדחס, ומשאיר 3dB
        pre.connect(hp); hp.connect(mud); mud.connect(pr); pr.connect(air); air.connect(cm); cm.connect(mk); mk.connect(post); post.connect(lim);
        var sh = c.createBiquadFilter(); sh.type = 'highpass'; sh.frequency.value = 300;
        var cv = c.createConvolver(); cv.buffer = ir(c, sty.secs); var wet = c.createGain(); wet.gain.value = sty.wet * 1.6;
        post.connect(sh); sh.connect(cv); cv.connect(wet); wet.connect(lim);
        var bk = comp.back && comp.back.buf && comp.back.mode === backKey() ? comp.back.buf : null;
        if (bk) { // קולות הליווי (הכפלה / קול שני): מתחת לקול, בלי הנמוכים ובלי הגבוהים, ועם אותו הד
          var bs = c.createBufferSource(); bs.buffer = bk; nodes.push(bs);
          var bg = c.createGain(); bg.gain.value = pre.gain.value;
          var bh = c.createBiquadFilter(); bh.type = 'highpass'; bh.frequency.value = 170; bh.Q.value = 0.7;
          var bl = c.createBiquadFilter(); bl.type = 'lowpass'; bl.frequency.value = 6500; bl.Q.value = 0.6;
          var bc = c.createDynamicsCompressor(); bc.threshold.value = -24; bc.knee.value = 8; bc.ratio.value = sty.ratio; bc.attack.value = 0.006; bc.release.value = 0.16;
          var bm = c.createGain(); bm.gain.value = mk.gain.value * 0.5; // הליווי יושב כ-8dB מתחת לקול
          bs.connect(bg); bg.connect(bh); bh.connect(bl); bl.connect(bc); bc.connect(bm); bm.connect(post); bs.start(t0, from);
        }
      }
      vs.start(t0, from);
    }
    return { stop: function () { nodes.forEach(function (n) { try { n.stop(); } catch (e) {} }); try { lim.disconnect(); } catch (e) {} } };
  }
  // סרטון קריוקי (למשל מהבוט): המילים רצות מול העיניים, מסונכרן לשעון של המוזיקה
  var vidUrl = null;
  function vidSet(file) {
    var v = $('ul-vid'), w = $('ul-vidw'); if (!v) return;
    if (vidUrl) { try { URL.revokeObjectURL(vidUrl); } catch (e) {} vidUrl = null; }
    var isV = file && (/^video\//.test(file.type || '') || /\.(mp4|mov|webm|m4v)$/i.test(file.name || ''));
    if (isV) { vidUrl = URL.createObjectURL(file); v.src = vidUrl; v.muted = true; v.load(); } else { v.removeAttribute('src'); try { v.load(); } catch (e) {} }
    if (isV && st.wordsOf) { st.words = ''; st.wordsOf = null; $('ul-words').value = ''; save(); } // מילים של שיר מהאתר לא מתאימות לסרטון
    w.hidden = !isV; $('ul-vidhint').hidden = !isV; showWords();
    if (isV) [].forEach.call($('ul-src').children, function (b) { var k = b.getAttribute('data-v'); if (k === 'karaoke' || k === 'file') b.classList.toggle('on', k === 'karaoke'); });
  }
  function vidOn() { var v = $('ul-vid'); return !!(v && vidUrl && !$('ul-vidw').hidden); }
  function vidGo(from, t0) { if (!vidOn()) return; var v = $('ul-vid'), c = ctx(); v.pause(); try { v.currentTime = Math.max(0, from); } catch (e) {} setTimeout(function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); }, Math.max(0, (t0 - c.currentTime) * 1000)); }
  function vidFix(at) { if (!vidOn()) return; var v = $('ul-vid'); if (!v.paused && Math.abs(v.currentTime - at) > 0.3) { try { v.currentTime = at; } catch (e) {} } }
  function vidStop(at) { if (!vidOn()) return; var v = $('ul-vid'); v.pause(); if (at != null) { try { v.currentTime = at; } catch (e) {} } }
  function stopAll() { vidStop(); if (player) { player.stop(); player = null; } $('ul-play').textContent = '▶'; var l = $('ul-listen'); if (l) l.textContent = '▶ Écouter la chanson'; }
  // קולות הליווי נבנים פעם אחת לכל השיר, רק כשבאמת צריך אותם (לפני שמיעה או הכנת הקובץ)
  var BACK_MSG = { double: 'Doublage de la voix…', second: 'Ajout d\'une deuxième voix…', choir: 'Ajout d\'une chorale…' };
  function v2() { var m = st.set.voice2; return solo() && m && m !== 'off' ? 'double' : m; }
  function backKey() { return v2() + (st.set.v2cho && music && music.cho ? ':c' : ''); } // ':c' = הליווי רק בפזמון
  function backNeeded() { var m = v2(); return !!m && m !== 'off' && !!music && takes.length > 0 && !(comp.back && comp.back.mode === backKey()); }
  function prepBack() {
    if (!backNeeded()) return Promise.resolve();
    var m = v2(), key = backKey(), cp = composite('final'), c0 = comp;
    if (!cp.rms) { c0.back = { mode: key, buf: null }; return Promise.resolve(); }
    var v = new Float32Array(cp.v);
    return work({ cmd: 'back', v: v, mode: m, zones: key !== m ? music.cho : null }, [v.buffer]).then(function (r) {
      if (comp !== c0) return; // ההקלטות השתנו בינתיים
      var b = ctx().createBuffer(2, r.L.length, r.sr); b.getChannelData(0).set(r.L); b.getChannelData(1).set(r.R);
      c0.back = { mode: key, buf: b, notes: r.notes };
    }, function () { if (comp === c0) c0.back = { mode: key, buf: null }; });
  }
  function play(mode) {
    if (!music || rec) return;
    if (mode === 'final' && backNeeded()) {
      if (busy) return; stopAll(); busy = true; var bm0 = BACK_MSG[v2()] || 'Mise à jour…'; msg(bm0);
      prepBack().then(function () { busy = false; if ($('ul-msg').textContent === bm0) msg(''); if (!backNeeded()) play(mode); });
      return;
    }
    stopAll(); var c = wake();
    if (head >= music.dur - 0.3) head = 0;
    var t0 = c.currentTime + 0.08, from = head, h = graph(c, c.destination, t0, from, mode), done = false, raf, tm; vidGo(from, t0);
    function tick() { if (done) return; head = Math.min(music.dur, from + Math.max(0, c.currentTime - t0)); draw(); if (c.currentTime > t0 + 0.3) vidFix(head); if (head >= music.dur - 0.02) { stop(); head = 0; draw(); stopAll(); return; } raf = requestAnimationFrame(tick); clearTimeout(tm); tm = setTimeout(tick, 60); }
    function stop() { done = true; cancelAnimationFrame(raf); clearTimeout(tm); h.stop(); }
    player = { stop: stop, mode: mode }; $('ul-play').textContent = '❚❚'; if (mode !== 'none') $('ul-listen').textContent = '❚❚ Pause'; tick();
  }

  // ---------- 2. מקליטים ----------
  var WORKLET = 'class R extends AudioWorkletProcessor{constructor(){super();this.on=true;this.b=new Float32Array(2048);this.n=0;this.f=0;this.port.onmessage=()=>{this.on=false;if(this.n)this.port.postMessage({f:this.f,d:this.b.slice(0,this.n)});this.port.postMessage({end:1})}}process(i){if(!this.on)return false;var c=i[0]&&i[0][0];if(c){if(!this.n)this.f=currentFrame;this.b.set(c,this.n);this.n+=c.length;if(this.n>=2048){this.port.postMessage({f:this.f,d:this.b.slice(0)});this.n=0}}return true}}registerProcessor("ulpan-rec",R)';
  var wlReady = null;
  function capture(stream) { // אוסף את המיקרופון עם חותמת זמן מדויקת. stop() מחזיר {data, first}
    var c = ctx(), src = c.createMediaStreamSource(stream), chunks = [], first = null, peak = 0, node, mute = c.createGain(); mute.gain.value = 0; mute.connect(c.destination);
    function push(f, d) { if (first == null) first = f; chunks.push(d); for (var i = 0; i < d.length; i += 16) { var v = Math.abs(d[i]); if (v > peak) peak = v; } }
    function join() { var n = 0; chunks.forEach(function (d) { n += d.length; }); var y = new Float32Array(n), o = 0; chunks.forEach(function (d) { y.set(d, o); o += d.length; }); return { data: y, first: first || 0 }; }
    var ready;
    if (c.audioWorklet && window.AudioWorkletNode) {
      if (!wlReady) wlReady = c.audioWorklet.addModule(URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' })));
      ready = wlReady.then(function () { node = new AudioWorkletNode(c, 'ulpan-rec', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1 }); src.connect(node); node.connect(mute); }, function () { node = null; });
    } else ready = Promise.resolve();
    ready = ready.then(function () {
      if (node) return;
      var sp = c.createScriptProcessor(4096, 1, 1); sp.onaudioprocess = function (e) { push(Math.round(c.currentTime * sr) - 4096, new Float32Array(e.inputBuffer.getChannelData(0))); }; src.connect(sp); sp.connect(mute); node = sp; node._sp = 1;
    });
    return ready.then(function () {
      var done = null;
      if (!node._sp) node.port.onmessage = function (e) { if (e.data.end) { if (done) done(join()); } else push(e.data.f, e.data.d); };
      return {
        peak: function () { var p = peak; peak = 0; return p; },
        stop: function () {
          return new Promise(function (res) {
            function fin(r) { try { src.disconnect(); node.disconnect(); mute.disconnect(); } catch (e) {} if (!TG) stream.getTracks().forEach(function (t) { t.stop(); }); res(r); }
            if (node._sp) { node.onaudioprocess = null; fin(join()); } else { done = fin; node.port.postMessage('stop'); setTimeout(function () { if (done) { done = null; fin(join()); } }, 800); }
          });
        }
      };
    });
  }
  // ---------- אוזניות בלוטות': מזהים לבד, ומקליטים מהמיקרופון של הטלפון ----------
  // המיקרופון של אוזניות בלוטות' מקליט כמו שיחת טלפון (עד 4 או 8 kHz), והן גם משמיעות את המוזיקה באיחור גדול.
  // כשהן מחוברות ולא בחרו מיקרופון ביד, פותחים לבד את המיקרופון של הטלפון. בלי בלוטות' הכול נשאר כמו שהיה.
  var BT_RE = /bluetooth|hands[- ]?free|\bhfp\b|\bsco\b|air ?pods|buds|\bbeats\b|\bjbl\b|\bbose\b|jabra|soundcore|\btws\b|\bw[hf]-\w*\d|\bbt\b|\dbt\b|בלוטות|אלחוטי/i;
  function micKind(l) { l = l || ''; return BT_RE.test(l) ? 'bt' : /wired|usb|חוט/i.test(l) ? 'wired' : /earpiece|אפרכסת/i.test(l) ? 'ear' : /speakerphone|built[- ]?in|internal|iphone|ipad|\bphone\b|array|מובנה|טלפון/i.test(l) ? 'phone' : 'other'; }
  var bt = { on: false, auto: '', only: false, manual: false, avoid: [] }, micNow = null; // avoid = מיקרופונים שכבר הקליטו צר // micNow = המיקרופון שנפתח: {id, group, label, kind, rate, auto}
  function scanMics() { // מי מחובר: {ins, hasBt, target (המיקרופון של הטלפון), need (צריך לעבור אליו לבד)}
    var md = navigator.mediaDevices; if (!md || !md.enumerateDevices) return Promise.resolve(null);
    return md.enumerateDevices().then(function (ds) {
      var ins = [], hasBt = false, btIn = false, wired = false, defBt = null, rank = { phone: 0, other: 1, wired: 2, ear: 3 };
      ds.forEach(function (d) {
        if (!d.label) return; var k = micKind(d.label);
        if (k === 'bt') hasBt = true; // גם אוזניות שרק מנגנות: האיחור שלהן גדול
        if (d.kind !== 'audioinput') return;
        if (d.deviceId === 'default' || d.deviceId === 'communications') { if (d.deviceId === 'default' && /\s-\s/.test(d.label)) defBt = k === 'bt'; return; }
        if (k === 'bt') btIn = true; if (k === 'wired') wired = true;
        ins.push({ id: d.deviceId, group: d.groupId || '', label: d.label, kind: k });
      });
      var cands = ins.filter(function (d) { return d.kind !== 'bt' && !bt.avoid.some(function (av) { return d.id === av.id || (av.group && d.group === av.group) || (av.label && av.label.indexOf(d.label) >= 0); }); }).sort(function (a, b) { return rank[a.kind] - rank[b.kind]; });
      return { ins: ins, hasBt: hasBt, btIn: btIn, target: cands[0] || null, need: !!cands.length && (bt.avoid.length > 0 || (btIn && (defBt === true || (defBt == null && !wired)))) };
    });
  }
  function showMics(s) {
    if (!s) return s;
    var man = st.set.mic ? s.ins.filter(function (d) { return d.id === st.set.mic; })[0] : null;
    bt.on = s.hasBt || bt.avoid.length > 0; bt.manual = !!man && man.kind === 'bt'; bt.auto = !man && s.need ? s.target.label : ''; bt.only = s.btIn && !s.target;
    if (s.ins.length >= 2) { $('ul-micw').hidden = false; $('ul-mic').innerHTML = '<option value="">Laisser le studio choisir (recommandé)</option>' + s.ins.map(function (d) { return '<option value="' + esc(d.id) + '"' + (d.id === st.set.mic ? ' selected' : '') + '>' + esc(d.label) + '</option>'; }).join(''); }
    chips(); return s;
  }
  function refreshMics() { return scanMics().then(showMics, function () { return null; }); }
  function openMic(id) {
    var a = { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 }; if (id) a.deviceId = { exact: id };
    var k = id || '-', old = kept[k];
    if (old && old.getAudioTracks().some(function (t) { return t.readyState === 'live'; })) return Promise.resolve(old);
    return navigator.mediaDevices.getUserMedia({ audio: a }).then(function (s) { if (TG) kept[k] = s; return s; });
  }
  function getMic() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject(new Error('nomic'));
    var bad = '';
    function want(s) { var w = st.set.mic || (s && s.need ? s.target.id : ''); return w === bad ? '' : w; }
    function scan() { return scanMics().catch(function () { return null; }); }
    function done(stream, s, id) {
      var tr = stream.getAudioTracks()[0], g = tr && tr.getSettings ? tr.getSettings() : {};
      micNow = { id: id || g.deviceId || '', group: g.groupId || '', label: tr && tr.label || '', rate: g.sampleRate || 0, auto: !!id && !st.set.mic };
      micNow.kind = micKind(micNow.label); showMics(s); return stream;
    }
    return scan().then(function (s0) {
      var id = want(s0);
      return openMic(id).catch(function (e) { if (!id) throw e; bad = id; if (st.set.mic) st.set.mic = ''; id = ''; return openMic(''); }).then(function (stream) {
        return scan().then(function (s) { // אחרי אישור המיקרופון יש למכשירים שמות, גם בפעם הראשונה
          var id2 = want(s); if (!id2 || id2 === id) return done(stream, s, id);
          stream.getTracks().forEach(function (t) { t.stop(); });
          return openMic(id2).then(function (s2) { return done(s2, s, id2); }, function () { bad = id2; return openMic('').then(function (s3) { return done(s3, s, ''); }); });
        });
      });
    });
  }
  // האיחור של הנגינה נמדד בנפרד לכל דרך שמיעה: רמקול / אוזניות / אוזניות בלוטות'
  function calKey() { return !st.set.phones ? 'speaker' : bt.on ? 'bt' : 'phones'; }
  function calMs() { var k = calKey(); return k === 'bt' && st.cal.bt == null && st.cal.phones >= 110 ? st.cal.phones : st.cal[k]; } // מדידה ישנה של בלוטות' נשמרה בשם "אוזניות"
  function guessLat() {
    var c = ctx(), m = calMs(); if (m != null) return m / 1000;
    if (calKey() === 'bt') return Math.max(0.2, (c.outputLatency || 0) + 0.035); // בלוטות' שעוד לא נמדד: בערך 200 אלפיות שנייה
    if (st.cal.speaker != null) return st.cal.speaker / 1000; return (c.outputLatency || c.baseLatency || 0.02) + 0.035;
  }
  function isNarrow(t) { var b = t.stat && t.stat.band, mc = t.mic || {}; return t.a != null && (b === 4 || (b === 8 && (mc.kind === 'bt' || (mc.rate > 0 && mc.rate <= 16000)))); }
  function offerCal() { return !!st.set.phones && bt.on && calMs() == null && takes.some(function (t) { return t.mode === 'guess' && t.a != null && !isNarrow(t) && !(t.stat && t.stat.sync === 'mel'); }); }
  // אחרי הקלטה: מה להגיד על המיקרופון ועל האוזניות (משפט אחד), ואם צריך – לעבור לבד למיקרופון אחר בהקלטה הבאה
  function micNote(t) {
    var mc = t.mic || {};
    if (!isNarrow(t)) return Promise.resolve(mc.auto && st.set.phones && t.mode === 'bleed' && t.stat.bleedDb > -12 ? ' La musique était diffusée depuis le téléphone, et non depuis le casque, et le studio l\'a retirée de l\'enregistrement.' : '');
    if (st.set.mic) return Promise.resolve(' L\'enregistrement ressemble à un appel téléphonique, car vous avez choisi le micro du casque. Pour un son complet : dans « Synchro et micro », choisissez « Laisser le studio choisir », puis réenregistrez.');
    bt.avoid.push({ id: mc.id || '-', group: mc.group, label: mc.label });
    return refreshMics().then(function (s) {
      return s && s.need ? ' L\'enregistrement ressemble à un appel téléphonique : il a été capté par le micro du casque Bluetooth. Réenregistrez, et cette fois j\'enregistrerai depuis le micro du téléphone.'
        : ' L\'enregistrement ressemble à un appel téléphonique : il a probablement été capté par le micro d\'un casque Bluetooth. Pour un son complet, réenregistrez sans casque, ou avec un casque filaire.';
    });
  }
  function showWords() { var w = (st.words || '').trim(), on = vidOn(); $('ul-lyrv').textContent = w || (on ? '' : (solo() ? 'Chanter' : 'Chantez avec la musique') + '. Une fois terminé, appuyez sur « Terminer ».'); $('ul-lyrv').hidden = !w && on; $('ul-stage').classList.toggle('ul-mini', !w && on); }
  function record(add) {
    if (busy || rec) return; if (!music) { msg('Choisissez d\'abord une musique, ou appuyez sur « Sans musique ».'); return; }
    stopAll(); var c = wake(); busy = true; msg('Demande d\'accès au microphone…');
    getMic().then(capture).then(function (cap) {
      busy = false; msg(''); used('rec');
      var one = solo(), pos = !one && head > 0.5 ? head : 0, pre = pos ? Math.min(3, pos) : 0, startPos = pos - pre, lead = pos ? 0.35 : 2.4, t0 = c.currentTime + lead;
      var ms = c.createBufferSource(); ms.buffer = music.buf; var mg = c.createGain(); mg.gain.value = st.set.phones ? 0.9 : 0.7; ms.connect(mg); mg.connect(c.destination); ms.start(t0, startPos); vidGo(startPos, t0); if (vidOn()) { try { $('ul-vidw').scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {} }
      var lock = null; try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { lock = l; }, function () {}); } catch (e) {}
      rec = { cap: cap, t0: t0, startPos: startPos, ms: ms, done: false, mic: micNow }; $('ul-add').hidden = true;
      document.body.classList.add('ul-recording'); $('ul-rec').hidden = true; $('ul-stop').hidden = false; $('ul-stage').hidden = false; showWords();
      var cnt = $('ul-cnt'), raf, tm, clip = 0;
      function tick() {
        if (!rec || rec.done) return;
        var now = c.currentTime, t = now - t0, left = pos ? pre - t : -t;
        if (left > 0.05) { cnt.hidden = false; cnt.textContent = pos ? 'Commencez à chanter dans ' + Math.ceil(left) : String(Math.max(1, Math.ceil(left / 0.8))); } else cnt.hidden = true;
        head = Math.max(0, startPos + Math.max(0, t)); draw(); if (t > 0.3) vidFix(head);
        var p = cap.peak(); if (p > 0.97) clip++; $('ul-lvl').style.width = Math.min(100, Math.round(Math.sqrt(p) * 100)) + '%';
        if (one && left <= 0.05) $('ul-stop').textContent = '■ Terminer · ' + fmt(t);
        if (head >= (one ? 600 : music.dur - 0.02)) { finish(); return; }
        raf = requestAnimationFrame(tick); clearTimeout(tm); tm = setTimeout(tick, 60);
      }
      function finish() {
        if (!rec || rec.done) return; rec.done = true; cancelAnimationFrame(raf); clearTimeout(tm);
        try { ms.stop(); } catch (e) {} vidStop(); if (lock) { try { lock.release(); } catch (e) {} }
        var sungFor = c.currentTime - t0 - pre;
        setTimeout(function () { // עוד רגע של הקלטה, כדי לא לחתוך את סוף המילה (וגם את האיחור של המכשיר)
          cap.stop().then(function (r) {
            document.body.classList.remove('ul-recording'); $('ul-rec').hidden = false; $('ul-stop').hidden = true; $('ul-stop').textContent = '■ Terminer'; $('ul-stage').hidden = true; cnt.hidden = true; $('ul-lvl').style.width = '0';
            var i0 = Math.round(t0 * sr) - r.first, startPosNow = rec.startPos, mic = rec.mic; rec = null;
            if (sungFor < 1.5 || r.data.length - i0 < sr) { msg('L\'enregistrement est trop court. Réessayez.'); draw(); return; }
            var data = i0 >= 0 ? r.data.subarray(i0) : (function () { var y = new Float32Array(r.data.length - i0); y.set(r.data, -i0); return y; })();
            addTake(data, Math.round(startPosNow * sr), clip > 8, mic, one && add === true);
          });
        }, 450);
      }
      rec.finish = finish; tick();
    }, function (e) {
      busy = false; var m = e && (e.name || e.message);
      msg(m === 'nomic' ? 'Ce navigateur ne permet pas l\'enregistrement. Essayez Chrome.' : m === 'NotAllowedError' ? 'Pas d\'accès au microphone. Autorisez-le dans les paramètres de votre navigateur (le cadenas à côté de l\'adresse), puis réessayez.' : 'Impossible d\'ouvrir le microphone. (' + (m || '') + ')');
    });
  }
  function toPcm(x) { var p = new Int16Array(x.length); for (var i = 0; i < x.length; i++) { var s = x[i]; s = s > 1 ? 1 : s < -1 ? -1 : s; p[i] = s < 0 ? s * 0x8000 : s * 0x7fff; } return p; }
  function addTake(data, startS, clipped, mic, add) {
    var t = { id: S.uid(), startS: startS, n: data.length, on: true, mic: mic || null, add: !!add };
    if (solo()) { t.lag = 0; t.lagMs = 0; t.mode = 'solo'; } // אין מוזיקה להסתנכרן אליה
    pcmOf[t.id] = toPcm(data); takes.push(t);
    dbPut('take:' + t.id, { pcm: pcmOf[t.id] }); head = startS / sr; drawTakes();
    processTake(t, data).then(function () {
      used('rec_done');
      var m = t.a == null ? 'Je n\'ai entendu aucun chant dans l\'enregistrement. Vérifiez que le microphone est allumé, puis réessayez.' : t.mode === 'bleed' ? 'Prêt ! Votre voix a été automatiquement synchronisée sur la musique et nettoyée. Appuyez sur « Écouter la chanson ».' : t.stat && t.stat.sync === 'mel' ? 'Prêt ! Votre voix a été automatiquement synchronisée sur la mélodie de la chanson. Appuyez sur « Écouter la chanson ».' : offerCal() ? 'Prêt ! Appuyez sur « Écouter la chanson ». Les casques Bluetooth ont du retard sur la musique : pour aligner votre voix exactement, appuyez sur « Mesurer maintenant » (un test de 5 secondes).' : 'Prêt ! Appuyez sur « Écouter la chanson ». Si votre voix ne tombe pas exactement sur la musique, ajustez-la dans « Synchro » ci-dessous.';
      if (solo() && t.a != null) m = 'Prêt ! Votre voix a été nettoyée. Appuyez sur « Écouter la chanson », puis sur « Préparer la chanson » pour télécharger et partager.';
      if (clipped) m += st.set.phones || solo() ? ' L\'enregistrement est sorti trop fort. La prochaine fois, tenez le téléphone un peu plus loin de votre bouche.' : ' L\'enregistrement est sorti trop fort. Baissez le volume de votre téléphone et réenregistrez.';
      else if (t.mode === 'bleed' && t.stat && t.stat.bleedDb > -2.5 && t.a != null) m += ' La musique est entrée fortement dans le micro. Pour une voix plus propre, baissez un peu le volume, ou chantez avec un casque.';
      if (!st.set.phones && t.mode !== 'bleed' && !solo()) m += ' Je n\'ai pas entendu la musique dans l\'enregistrement. Si vous avez chanté avec un casque, cochez « Avec un casque ».';
      return micNote(t).then(function (x) { msg(isNarrow(t) ? x.trim() : m + x); chips(); drawTakes(); });
    });
  }
  // סנכרון + ניקוי (שלב א'), ואז קצב + זיופים (שלב ב')
  function processTake(t, data) {
    busy = true; msg(solo() ? 'Nettoyage de votre voix…' : 'Synchronisation de votre voix sur la musique et nettoyage…'); prog(0);
    var o = { noise: st.set.noise, bleed: 2, lagGuess: Math.round(guessLat() * sr), trust: calMs() != null };
    if (calKey() === 'bt' && calMs() == null) { o.melMin = 2; o.melLo = -22; o.melHi = 14; } // בלוטות' שלא נמדד: הניחוש (200) באמצע הטווח, אז בשיר מהאתר מחפשים לפי המנגינה לשני הצדדים
    if (t.lag != null) { o.lagFixed = t.lag; o.speaker = t.mode === 'bleed'; }
    data = data || f32(pcmOf[t.id], 0, t.n);
    return work({ cmd: 'clean', take: t.id, rec: data, start: t.startS, o: o }, [data.buffer], function (p) { prog(p * 0.8); }).then(function (r) {
      if (t.lag == null) { t.mode = r.mode; t.lag = r.lag; t.lagMs = r.lagMs; if (r.mode === 'bleed' && r.lagMs > 0 && r.lagMs < 900 && calKey() !== 'bt') { st.cal[calKey()] = r.lagMs; } }
      t.stat = r; return finishTake(t);
    }).then(function () { busy = false; prog(null); save(); }, function (e) { busy = false; prog(null); msg('Une erreur s\'est produite pendant le traitement. Réessayez. (' + (e && e.message || '') + ')'); });
  }
  function finishTake(t) {
    return work({ cmd: 'finish', take: t.id, o: { tight: solo() ? 0 : st.set.tight, tune: st.set.tune, shiftS: solo() ? 0 : Math.round(st.set.off / 1000 * sr), selfRef: solo() } }).then(function (r) {
      t.y = r.y; t.ph = r.phrases; t.notes = r.notes; t.cents = r.cents; t.moved = r.moved; t.mel = r.mel || 0; t.split = r.split || 0;
      if (r.phrases.length) { t.a = Math.max(0, r.phrases[0].a - 0.12); t.b = Math.min(t.n / sr, r.phrases[r.phrases.length - 1].b + 0.3); } else { t.a = t.b = null; }
      comp = {}; soloFit(); draw(); drawTakes();
    });
  }
  function refinish(label) { // אחרי שינוי בהגדרת קצב / זיופים / סנכרון
    if (!takes.length || busy) return Promise.resolve(); busy = true; msg(label || 'Mise à jour…'); var was = player && player.mode; stopAll();
    return takes.reduce(function (p, t) { return p.then(function () { return finishTake(t); }); }, Promise.resolve()).then(function () { busy = false; msg(''); save(); if (was) play(was); }, function () { busy = false; msg('Une erreur s\'est produite. Réessayez.'); });
  }
  function reclean() { // אחרי שינוי ברמת הניקוי
    if (!takes.length || busy) return; stopAll();
    takes.reduce(function (p, t) { return p.then(function () { return processTake(t); }); }, Promise.resolve()).then(function () { msg(''); });
  }
  function drawTakes() {
    var box = $('ul-takes'); $('ul-s3').hidden = $('ul-s4').hidden = !takes.length;
    if (!takes.length) { box.innerHTML = ''; return; }
    var one = solo(), live = one ? soloList() : null;
    box.innerHTML = takes.map(function (t, i) {
      var a = t.startS / sr + (t.a || 0), b = t.startS / sr + (t.b || t.n / sr), info = t.y ? (t.a == null ? 'Pas de chant' : (t.mode === 'bleed' ? '✓ Synchronisé automatiquement' : '✓ Prêt') + (t.notes && st.set.tune ? ' · ' + (t.notes === 1 ? '1 note accordée' : t.notes + ' notes accordées') + (t.mel ? (t.mel === 1 ? ', dont une restaurée sur la mélodie' : ', ' + t.mel + ' d\'entre elles restaurées sur la mélodie') : '') : '') + (t.moved ? ' · ' + (t.moved === 1 ? '1 phrase alignée sur le rythme' : t.moved + ' phrases alignées sur le rythme') : '') + (isNarrow(t) ? ' · ⚠ Ressemble à un appel téléphonique' : '')) : 'Traitement…';
      var old = one && t.a != null && live.indexOf(t) < 0; if (old) info = 'Remplacé par un nouvel enregistrement (supprimez le nouveau pour revenir à celui-ci)';
      return '<div class="pr' + (t.on && !old ? '' : ' off') + '" data-id="' + esc(t.id) + '"><div><b>Enregistrement ' + (i + 1) + '</b> <span class="ul-tt" dir="ltr">' + (one ? fmt(b - a) : fmt(a) + '–' + fmt(b)) + '</span><br><span class="ok">' + info + '</span></div><div class="ul-tb">' + (old ? '' : '<button class="shr-mini" type="button" data-act="play">▶ Écouter</button>') + '<button class="shr-mini" type="button" data-act="del" aria-label="Supprimer l\'enregistrement">🗑</button></div></div>';
    }).join('');
  }

  // ---------- בדיקת סנכרון לאוזניות ----------
  function calibrate() {
    if (busy || rec) return; stopAll(); var c = wake(); busy = true; msg('Approchez l\'écouteur du micro du téléphone… mesure en cours.');
    getMic().then(capture).then(function (cap) {
      var n = Math.round(sr * 2), nb = c.createBuffer(1, n, sr), d = nb.getChannelData(0), lp = 0;
      for (var i = 0; i < n; i++) { lp += 0.35 * ((Math.random() * 2 - 1) - lp); d[i] = lp * 1.2 * Math.min(1, i / 2000, (n - i) / 2000); }
      var s = c.createBufferSource(); s.buffer = nb; s.connect(c.destination); var t0 = c.currentTime + 0.3; s.start(t0);
      setTimeout(function () {
        cap.stop().then(function (r) {
          var i0 = Math.max(0, Math.round(t0 * sr) - r.first), data = r.data.slice(i0), ref = new Float32Array(data.length); ref.set(d.subarray(0, Math.min(n, ref.length)));
          return work({ cmd: 'lag', rec: data, ref: ref, sr: sr, lo: -0.02, hi: 0.7 }, [data.buffer, ref.buffer]);
        }).then(function (g) {
          busy = false; var ms = Math.round(g.lag / sr * 1000);
          if (g.z < 8 || ms < 0) { msg('Je n\'ai pas entendu le son. Placez l\'écouteur tout contre le micro (en bas du téléphone), augmentez le volume, et réessayez.'); return; }
          st.cal[st.set.phones ? calKey() : 'phones'] = ms; st.set.off = 0; $('ul-off').value = 0; chips(); save(); used('calibrate');
          var gs = takes.filter(function (t) { return t.mode !== 'bleed'; }); gs.forEach(function (t) { t.lag = Math.round(ms / 1000 * sr); t.lagMs = ms; });
          msg('Mesure : vos écouteurs ont un retard de ' + ms + ' millisecondes. Désormais, votre voix sera synchronisée en conséquence.');
          if (gs.length) gs.reduce(function (p, t) { return p.then(function () { return processTake(t); }); }, Promise.resolve());
        }, function () { busy = false; msg('La mesure a échoué. Réessayez.'); });
      }, 2900);
    }, function () { busy = false; msg('Pas d\'accès au microphone.'); });
  }

  // ---------- מילים בתוך ה-MP3 (Musicolet ודומיו) ----------
  // סדר העדיפות: LRC שהודבק בתיבה, זמני "השיר שלי", המילים המתוזמנות של שיר הקריוקי מהשרת, ואחרון טקסט בלי תזמון
  function lyrics() {
    var m = music, typed = window.Mp3Milim.parse(st.words), plain = (st.words || '').trim();
    var none = function () { return plain ? { text: plain } : null; };
    if (typed.length) return Promise.resolve({ lines: typed });
    if (m && m.lyr && m.lyr.length) return Promise.resolve({ lines: m.lyr });
    if (!m || m.kind !== 'file' || !st.bot) return Promise.resolve(none());
    // שם השיר נשלח כדי שגם שיר ותיק במאגר יאותר; הרשמה (X-Web) רק אם כבר יש
    var h = { 'Content-Type': 'application/json' };
    try { var w = JSON.parse(localStorage.getItem('ulWeb') || '{}'); if (w.id && w.sig) h['X-Web'] = w.id + '.' + w.sig; } catch (e) {}
    return fetch(HUB + '/kf/web/lrc', { method: 'POST', headers: h, body: JSON.stringify({ token: st.bot, name: m.name }) }
    ).then(function (r) { return r.json(); }).then(function (j) { if (!j.ok) return none(); m.lyr = j.lines; return { lines: j.lines }; }, none);
  }
  // המילים והשם נקבעים ברגע הלחיצה: אם המוזיקה מתחלפת בזמן ההכנה, לקובץ לא נדבקות מילים של שיר אחר
  function tagger() {
    var title = music && music.name || '', words = lyrics().catch(function () { return null; });
    return function (blob) {
      return words.then(function (l) {
        return l ? { blob: window.Mp3Milim.tag(blob, { title: title, lines: l.lines, text: l.text }), l: l, title: title } : { blob: blob, l: null };
      });
    };
  }
  function lyrNote(out, l, lrcName, title) {
    if (!l) return;
    var h = l.lines
      ? '<div class="share-row" style="justify-content:flex-start"><a class="btn btn-line btn-sm" id="ul-lrc" href="' + URL.createObjectURL(window.Mp3Milim.lrcBlob(l.lines, title)) + '" download="' + esc(lrcName) + '">⬇ Fichier des paroles (LRC)</a></div><p class="hint">Les paroles et leur synchronisation sont déjà intégrées dans le MP3, et un lecteur comme Musicolet les affiche pendant la lecture. Pour un lecteur qui ne lit pas les paroles du fichier : enregistrez le fichier LRC dans le même dossier, avec le même nom.</p>'
      : '<p class="hint">Les paroles ont été enregistrées dans le MP3, sans synchronisation.</p>';
    out.insertAdjacentHTML('beforeend', h);
  }
  function lyrRow() {
    var row = $('ul-lyr-row'); if (!row) return;
    $('ul-lyr-out').innerHTML = '';
    row.hidden = TG || !music || music.kind === 'none' || !((music.lyr && music.lyr.length) || (music.kind === 'file' && st.bot) || window.Mp3Milim.parse(st.words).length);
  }
  // MP3 של המוזיקה עם המילים, בלי להקליט
  function lyrMp3() {
    if (busy || !music) return; stopAll(); busy = true; msg('Préparation d\'un MP3 avec paroles…'); prog(0.05); used('mp3_milim');
    var tag = tagger(), lrcName = fileName('Avec paroles', 'lrc'), name = fileName('Avec paroles', 'mp3'), b = music.buf, ch = [], i; for (i = 0; i < b.numberOfChannels; i++) ch.push(new Float32Array(b.getChannelData(i)));
    work({ cmd: 'mp3', chans: ch, sr: b.sampleRate, kbps: 160 }, ch.map(function (c) { return c.buffer; }), function (p) { prog(0.05 + 0.95 * p); })
      .then(function (d) { return tag(d.blob); }).then(function (r) {
        busy = false; prog(null); msg('');
        var out = $('ul-lyr-out');
        out.innerHTML = '<div class="share-row" style="justify-content:flex-start"><a class="btn btn-gold btn-sm" id="ul-lyr-dl" href="' + URL.createObjectURL(r.blob) + '" download="' + esc(name) + '">⬇ Télécharger le MP3' + (r.l ? ' avec paroles' : '') + '</a></div>';
        if (r.l) lyrNote(out, r.l, lrcName, r.title); else out.insertAdjacentHTML('beforeend', '<p class="hint">Aucune parole n\'a été trouvée pour cette chanson, le fichier n\'en contient donc pas.</p>');
      }, function () { busy = false; prog(null); msg('Impossible de préparer le fichier. Réessayez.'); });
  }

  // ---------- 4. השיר המוכן ----------
  function render(mode) {
    return (mode === 'final' ? prepBack() : Promise.resolve()).then(function () {
      var len = Math.ceil((music.dur + 1.2) * sr), oc = new OfflineAudioContext(2, len, sr); graph(oc, oc.destination, 0, 0, mode);
      return oc.startRendering();
    }).then(function (ab) {
      var pk = 0, c, i, d; for (c = 0; c < 2; c++) { d = ab.getChannelData(c); for (i = 0; i < d.length; i += 2) { var v = Math.abs(d[i]); if (v > pk) pk = v; } }
      var g = pk > 0 ? Math.min(3, 0.95 / pk) : 1; for (c = 0; c < 2; c++) { d = ab.getChannelData(c); for (i = 0; i < d.length; i++) d[i] *= g; }
      return ab;
    });
  }
  function fileName(suf, ext) { return (music.name || 'Ma chanson').replace(/[\\/:*?"<>|]/g, '').slice(0, 60) + (suf ? ' - ' + suf : '') + '.' + ext; }
  function makeMp3() {
    if (busy || !music) return; if (!takes.some(function (t) { return t.on && t.a != null; })) { msg('Pas encore d\'enregistrement. Chantez d\'abord.'); return; }
    stopAll(); busy = true; var tag = tagger(), mp3Name = fileName('', 'mp3'), lrcName = fileName('', 'lrc'); msg(solo() ? 'Préparation du fichier…' : 'Mixage de votre voix avec la musique et préparation d\'un fichier…'); prog(0.05); used('mp3');
    render('final').then(function (ab) {
      var ch = [new Float32Array(ab.getChannelData(0)), new Float32Array(ab.getChannelData(1))];
      return work({ cmd: 'mp3', chans: ch, sr: ab.sampleRate, kbps: 160 }, [ch[0].buffer, ch[1].buffer], function (p) { prog(0.1 + 0.9 * p); }).then(function (d) { return { blob: d.blob, dur: ab.duration }; });
    }).then(function (r) { return tag(r.blob).then(function (t) { r.blob = t.blob; r.l = t.l; r.title = t.title; return r; }); }).then(function (r) {
      busy = false; prog(null); msg('La chanson est prête ! Vous pouvez la télécharger et la partager.'); offer(r.blob, mp3Name); if (!TG) lyrNote($('ul-file-out'), r.l, lrcName, r.title); invite();
      if (music.kind === 'song' && music.songId) saveForClip(music.songId, r.blob, r.dur);
    }, function (e) { busy = false; prog(null); msg('Une erreur s\'est produite pendant la préparation du fichier. Réessayez. (' + (e && e.message || '') + ')'); });
  }
  function saveForClip(id, blob, dur) { // אותו מקום שבו "מקליטים ושרים" שומר, כדי שהקליפ ימצא את השיר
    try { var r = indexedDB.open('shir', 1); r.onupgradeneeded = function () { r.result.createObjectStore('rec'); }; r.onsuccess = function () { try { r.result.transaction('rec', 'readwrite').objectStore('rec').put({ blob: blob, kind: 'voice', dur: dur, at: Date.now() }, 'mix:' + id); $('ul-clip').hidden = false; } catch (e) {} }; } catch (e) {}
  }
  function offer(blob, name) {
    if (TG) { offerTg(blob); return; }
    var url = URL.createObjectURL(blob), file = null; try { file = new File([blob], name, { type: 'audio/mpeg' }); } catch (e) {}
    var can = file && navigator.canShare && navigator.canShare({ files: [file] });
    $('ul-file-out').innerHTML = '<audio controls src="' + url + '" style="width:100%;margin-top:.6rem"></audio><div class="share-row" style="justify-content:flex-start"><a class="btn btn-gold btn-sm" href="' + url + '" download="' + esc(name) + '" id="ul-dl">⬇ Télécharger le MP3</a>' + (can ? '<button class="btn btn-line btn-sm" type="button" id="ul-share">Partager</button>' : '') + '</div><div class="share-row" style="justify-content:flex-start"><a class="btn btn-gold btn-sm" id="ul-tgclip" href="https://t.me/GiladKaraokeBot?start=clip" target="_blank" rel="noopener">🎬 Vous voulez un extrait vidéo ? Continuer sur Telegram</a></div><p class="hint">En un appui : la chanson part vers le bot Telegram et l\'extrait se lance, sans téléchargement ni envoi de fichier.</p>';
    // 15.12: בלחיצה בלבד מעלים את ה-MP3 לשרת (נמחק אחרי שעה או אחרי השימוש) והבוט מקבל אותו בלי שצריך להוריד ולהעלות ידנית
    $('ul-tgclip').onclick = function (e) {
      used('tg_clip'); var a = this, base = a.getAttribute('href');
      if (a.getAttribute('data-busy')) { e.preventDefault(); return; }
      e.preventDefault(); a.setAttribute('data-busy', '1'); var old = a.textContent; a.textContent = 'Préparation de la chanson pour Telegram…';
      fetch(HUB + '/kf/clip-drop', { method: 'POST', headers: { 'Content-Type': 'audio/mpeg', 'X-Song': encodeURIComponent(music && music.name || '') }, body: blob })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) { if (!j || !j.token) throw new Error('no token'); a.removeAttribute('data-busy'); a.textContent = old; location.href = base + '_' + j.token; })
        .catch(function () { a.removeAttribute('data-busy'); a.textContent = old; location.href = base; });   // נכשל: הדרך הישנה (שולחים את הקובץ בבוט)
    };
    $('ul-dl').onclick = function () { used('download'); };
    if (can) $('ul-share').onclick = function () { used('share'); navigator.share({ files: [file], title: music.name || 'Ma chanson' }).catch(function () {}); };
  }
  // הזמנה עדינה לשותפות כשהשיר מוכן: פעם אחת בביקור, לא חוסמת את ההורדה, ולא באפליקציה
  function invite() {
    var box = $('ul-shutaf'); if (!box || !box.hidden || document.documentElement.classList.contains('in-app')) return;
    try { if (sessionStorage.getItem('ul-shutaf')) return; sessionStorage.setItem('ul-shutaf', '1'); } catch (e) {}
    box.hidden = false; if (window.kelimEv) window.kelimEv('support_shown', { tool: 'ulpan' });
    $('ul-shutaf-a').onclick = function () { if (window.kelimEv) window.kelimEv('support_click', { tool: 'ulpan' }); };
  }
  function wav(x) { var n = x.length, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), i; function w(o, s) { for (var j = 0; j < s.length; j++) v.setUint8(o + j, s.charCodeAt(j)); } w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true); for (i = 0; i < n; i++) { var s = x[i]; s = s > 1 ? 1 : s < -1 ? -1 : s; v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true); } return new Blob([b], { type: 'audio/wav' }); }
  function dl(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 500); }

  // ---------- כפתורים ----------
  function chips() {
    var s = st.set;
    [['ul-phones', s.phones], ['ul-noise', s.noise], ['ul-tight', s.tight], ['ul-tune', s.tune], ['ul-style', s.style], ['ul-voice2', v2()], ['ul-v2where', s.v2cho ? 1 : 0]].forEach(function (p) { [].forEach.call($(p[0]).children, function (b) { b.classList.toggle('on', b.getAttribute('data-v') === String(p[1])); }); });
    $('ul-offv').textContent = (s.off > 0 ? 'Avancer la voix de ' + s.off : s.off < 0 ? 'Retarder la voix de ' + (-s.off) : '0') + ' millisecondes';
    $('ul-ph-hint').textContent = !s.phones ? 'Vous pouvez aussi vous en passer : le studio retire de l\'enregistrement toute musique captée par le micro. Jouez à volume moyen.'
      : bt.manual ? 'Vous avez choisi le micro du casque Bluetooth : votre voix sonnera comme un appel téléphonique. Pour un son complet, choisissez « Laisser le studio choisir » dans « Synchro et micro ».'
      : bt.auto ? '🎧 Casque Bluetooth détecté. Enregistrement depuis le micro du téléphone, car le micro du casque sonne comme un appel téléphonique.'
      : bt.only ? '🎧 Casque Bluetooth détecté, et aucun autre micro n\'est disponible : votre voix sonnera comme un appel téléphonique. Pour un son complet, chantez avec un casque filaire ou sans casque.'
      : bt.on ? '🎧 Casque Bluetooth détecté. Enregistrement depuis le micro du téléphone.'
      : 'Le plus simple. Les écouteurs filaires sont meilleurs que le Bluetooth.';
    var th = $('ul-tune-hint'); if (th) th.hidden = !(music && music.mel);
    $('ul-v2where').hidden = !(music && music.cho) || !s.voice2 || s.voice2 === 'off';
    var last = takes[takes.length - 1], btc = !!s.phones && bt.on;
    $('ul-calw').hidden = !s.phones; $('ul-calnote').hidden = !s.phones || calMs() != null || (btc && !!last && (last.mode === 'bleed' || !!(last.stat && last.stat.sync === 'mel'))); // כבר סונכרן לבד
    $('ul-calt').textContent = btc ? 'Écouteurs Bluetooth : test de synchronisation de 5 secondes' : 'Une fois, 5 secondes : test de synchronisation';
    $('ul-cald').textContent = (btc ? 'Les écouteurs Bluetooth diffusent la musique avec un décalage.' : 'Les écouteurs diffusent la musique avec un léger décalage.') + ' Placez l’une des oreillettes tout contre le micro en bas du téléphone et tapez. Vous entendrez un bref bruit, et à partir de là votre voix s’alignera exactement sur la musique.';
    $('ul-btcal').hidden = !offerCal();
    $('ul-mic-hint').textContent = bt.auto ? 'Des écouteurs Bluetooth sont connectés, le studio enregistre donc depuis : ' + bt.auto + '.' : 'Lorsque des écouteurs Bluetooth sont connectés, le studio bascule automatiquement sur le micro du téléphone.';
  }
  function chipGroup(id, key, num, after) { $(id).onclick = function (e) { var b = e.target.closest('[data-v]'); if (!b || busy) return; var v = b.getAttribute('data-v'); st.set[key] = num ? +v : v; chips(); save(); used(key); if (after) after(); }; }
  function init() {
    try { var o = JSON.parse(localStorage.getItem(LS) || 'null'); if (o && o.set) { for (var k in o.set) st.set[k] = o.set[k]; st.cal = o.cal || {}; st.words = o.words || ''; st.wordsOf = o.wordsOf; st.src = o.src || null; st.takes = o.takes || []; st.bot = o.bot || ''; st.trans = o.trans || {}; } } catch (e) {}
    ctx(); drawSongs(); $('ul-words').value = st.words; $('ul-off').value = st.set.off; $('ul-bal').value = st.set.bal; chips(); showWords();
    chipGroup('ul-phones', 'phones', 1);
    chipGroup('ul-noise', 'noise', 1, reclean);
    chipGroup('ul-tight', 'tight', 1, function () { refinish('Alignement sur le rythme…'); });
    chipGroup('ul-tune', 'tune', 1, function () { refinish('Réglage de votre voix…'); });
    chipGroup('ul-style', 'style', 0, function () { if (player && player.mode !== 'none') play(player.mode); });
    function hearBack() { // שומעים מיד את ההבדל
      if (!takes.length) return; var on = player && player.mode !== 'none';
      if (!on) { stopAll(); var t = takes[takes.length - 1]; head = Math.max(0, takeAt(t) - 0.5); }
      play('final');
    }
    chipGroup('ul-voice2', 'voice2', 0, hearBack);
    chipGroup('ul-v2where', 'v2cho', 1, hearBack);
    $('ul-src').onclick = function (e) {
      var b = e.target.closest('[data-v]'); if (!b || busy || rec) return;
      if (b.getAttribute('data-v') === 'none') { if (!solo() && okToReplace()) { used('music_none'); loadSolo(); } if (solo()) $('ul-s2').scrollIntoView({ behavior: 'smooth' }); }
      else if (b.getAttribute('data-v') === 'file' || b.getAttribute('data-v') === 'karaoke') { if (b.getAttribute('data-v') === 'karaoke') { used('music_karaoke'); $('ul-karhelp').hidden = false; } $('ul-file').click(); } else if (!music || music.kind !== 'song') { if (okToReplace()) { used('music_song'); loadSong(); } } else $('ul-songs').hidden = false;
    };
    $('ul-file').onchange = function () { var f = this.files && this.files[0]; this.value = ''; if (f && okToReplace()) loadFile(f); };
    $('ul-songs').onchange = function () { if (busy || rec) return; if (okToReplace()) { used('music_song'); loadSong(this.value); } else drawSongs(); };
    var cv = $('ul-cv'); cv.addEventListener('click', seekEv);
    $('ul-play').onclick = function () { if (player) stopAll(); else play('none'); };
    $('ul-rw').onclick = function () { var was = player && player.mode; stopAll(); head = 0; draw(); if (was) play(was); };
    $('ul-rec').onclick = function () { record(false); }; $('ul-add').onclick = function () { record(true); }; $('ul-stop').onclick = function () { if (rec && rec.finish) rec.finish(); };
    $('ul-words').oninput = function () { st.words = this.value; st.wordsOf = st.src && st.src.id; showWords(); save(); lyrRow(); };
    $('ul-takes').onclick = function (e) {
      var b = e.target.closest('[data-act]'), row = e.target.closest('[data-id]'); if (!b || !row || busy || rec) return;
      var id = row.getAttribute('data-id'), t = takes.filter(function (x) { return x.id === id; })[0]; if (!t) return;
      if (b.getAttribute('data-act') === 'play') { stopAll(); head = Math.max(0, takeAt(t) - 1); play('final'); }
      else if (window.confirm('Supprimer cet enregistrement ?')) { stopAll(); takes = takes.filter(function (x) { return x !== t; }); delete pcmOf[id]; dbDel('take:' + id); work({ cmd: 'drop', take: id }).catch(function () {}); comp = {}; soloFit(); draw(); drawTakes(); save(); used('take_del'); }
    };
    $('ul-listen').onclick = function () { if (player && player.mode !== 'none') { stopAll(); return; } if (busy) return; used('listen'); if (head > music.dur - 2) head = 0; play('final'); };
    $('ul-ab').onclick = function () {
      if (busy || !takes.length) return; var next = player && player.mode === 'final' ? 'raw' : 'final', t = takes[takes.length - 1]; stopAll(); used('ab');
      head = Math.max(0, takeAt(t) - 0.5); play(next); msg(next === 'raw' ? 'Lecture en cours : avant, l’enregistrement tel quel. Appuyez à nouveau pour écouter après.' : 'Lecture en cours : après, nettoyé, aligné et accordé. Appuyez à nouveau pour écouter avant.');
    };
    $('ul-bal').oninput = function () { st.set.bal = +this.value; save(); };
    $('ul-bal').onchange = function () { used('bal'); if (player && player.mode !== 'none') play(player.mode); };
    $('ul-off').oninput = function () { st.set.off = +this.value; chips(); };
    $('ul-off').onchange = function () { save(); used('off'); refinish('Transposition de la voix…').then(function () { if (!player && takes.length) { var t = takes[takes.length - 1]; head = Math.max(0, t.startS / sr + (t.a || 0) - 0.5); play('final'); } }); };
    $('ul-cal').onclick = calibrate; $('ul-cal2').onclick = calibrate; $('ul-cal3').onclick = calibrate;
    $('ul-mic').onchange = function () { st.set.mic = this.value; bt.avoid = []; save(); refreshMics(); };
    $('ul-mp3').onclick = makeMp3;
    $('ul-lyr-mp3').onclick = lyrMp3;
    $('ul-wav').onclick = function () { if (!takes.length || busy) return; used('wav'); dl(wav(composite('final').v), fileName('Voix seule', 'wav')); };
    $('ul-rawdl').onclick = function () { if (!takes.length || busy) return; used('raw'); dl(wav(composite('raw').v), fileName('Enregistrement original', 'wav')); };
    window.addEventListener('resize', draw);
    refreshMics(); // אם כבר אישרו מיקרופון בעבר, יודעים מיד אילו אוזניות מחוברות
    try { navigator.mediaDevices.addEventListener('devicechange', function () { if (!rec) refreshMics(); }); } catch (e) {}
    var more = $('ul-other'); if (more) more.onclick = function () { document.documentElement.classList.remove('ul-frombot'); draw(); };
    if (TG) tgSetup();
    else if (SONG) $('ul-rec').parentNode.insertAdjacentHTML('afterend', '<p class="hint">Ouvert dans Telegram ? Pour que le téléchargement fonctionne à la fin, ouvrez cette page dans Chrome ou Safari avant d’enregistrer (via le menu en haut).</p>');
    // קישור "בלי מוזיקה" (מהבוט, solo=1): נפתחים ישר במצב הזה; מי שכבר באמצע ממשיך עם ההקלטות
    if (hparam('solo') && !SONG && !(st.src && st.src.kind === 'none')) {
      var had = st.takes || [];
      if (!had.length || window.confirm('Commencer un enregistrement sans musique ? Les enregistrements précédents seront supprimés.')) { had.forEach(function (t) { dbDel('take:' + t.id); }); st.takes = []; loadSolo().then(function () { $('ul-s2').scrollIntoView(); }); return; }
    }
    // שיר שהגיע מהבוט קודם למה שנשמר בטלפון; אותו שיר שוב = ממשיכים עם ההקלטות
    if (SONG && st.bot !== SONG) {
      var old = st.takes || [];
      if (!old.length || window.confirm('Ouvrir la nouvelle chanson ? Les enregistrements de la chanson précédente seront supprimés.')) { old.forEach(function (t) { dbDel('take:' + t.id); }); st.takes = []; loadBot(); return; }
    } else if (SONG) document.documentElement.classList.add('ul-frombot');
    restore();
  }
  // פותחים מאיפה שהפסקנו: המוזיקה וההקלטות נשמרות בטלפון
  function restore() {
    var src = st.src, p, savedTakes = st.takes || [];
    if (src && src.kind === 'file') p = dbGet('music').then(function (m) { return m && m.blob ? loadFile(new File([m.blob], m.name || 'Musique', { type: m.blob.type || '' }), true) : loadSong(null, true); });
    else if (src && src.kind === 'none') p = loadSolo(true);
    else p = loadSong(src && src.id, true);
    p.then(function () {
      var saved = savedTakes.filter(function (t) { return t.sr === sr; }); if (!music || !saved.length) return;
      msg('Restauration de vos enregistrements…');
      return saved.reduce(function (q, s) {
        return q.then(function () { return dbGet('take:' + s.id); }).then(function (r) {
          if (!r || !r.pcm) return; var t = { id: s.id, startS: s.startS, n: r.pcm.length, mode: s.mode, lag: s.lag, lagMs: s.lagMs, on: s.on !== false, add: s.add }; pcmOf[t.id] = r.pcm; takes.push(t); drawTakes(); return processTake(t);
        });
      }, Promise.resolve()).then(function () { msg(''); });
    });
  }
  // הזזת הגובה של שיר מהאתר (ulpan-ton.js). null = לא עכשיו
  function transpose(n) {
    if (!music || music.kind !== 'song' || busy || rec || !okToReplace()) return null;
    st.trans[music.songId] = Math.max(-6, Math.min(6, n)); save();
    return loadSong(music.songId);
  }
  window.__ulpan = { stop: stopAll, transpose: transpose, ctx: ctx, st: st, takes: function () { return takes; }, music: function () { return music; }, addTake: addTake, render: render, graph: graph, composite: composite, prepBack: prepBack, back: function () { return comp.back || null; }, sr: function () { return sr; }, busy: function () { return busy; }, bt: function () { return bt; }, mic: function () { return micNow; }, scanMics: scanMics, micKind: micKind };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
