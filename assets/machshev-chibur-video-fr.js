// חיבור סרטונים (/kelim/machshev/chibur-sirtonim/) – שני סרטונים, אחד אחרי השני, קובץ אחד.
// הכול בדפדפן עם mediabunny (קוד פתוח, MPL-2.0) מתוך assets/vendor/mediabunny, שנטען רק בפעולה של המשתמש. שום קובץ לא עולה לשרת.
// וידאו ושמע מטופלים בנפרד: כשהתצורה זהה לגמרי (קודק, רזולוציה, סיבוב, נתוני מפענח כולל SPS/PPS, קצב דגימה, ערוצים) –
// מעתיקים את החבילות כמו שהן; אחרת מקודדים מחדש לפי הסרטון הראשון (התאמת גודל עם פסים שחורים).
// בלי סחיפה: כל סרטון מתחיל בדיוק בסוף הווידאו של הקודם, גם בשמע (שמע קצר מושלם בשקט, שמע ארוך נחתך).
// מדידה: window.toolUsed – file / sample / join / download / share, פעם אחת לכל פעולה בביקור. בלי שמות קבצים.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('cb-file')) return;
  var MB = '/assets/vendor/mediabunny/mediabunny.min.mjs';
  var SAMPLE = { url: '/assets/demo/rega.mp4', name: 'Exemple de vidéo.mp4' };
  var clips = [null, null], busy = false, stop = false, done = {}, mbP = null, sampleP = null;
  var outUrl = null, outBlob = null, outName = '';

  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'machshev_chibur_video', { action: x }); }
  function mb(x) { return x >= 1048576 ? (x / 1048576).toFixed(1) + ' Mo' : Math.max(1, Math.round(x / 1024)) + ' Ko'; }
  function fmt(t) { t = Math.max(0, Math.round(t)); var h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  function msg(t, cls) { var m = $('cb-msg'); m.textContent = t; m.className = cls || ''; $('cb-box').hidden = !t && !outBlob; }
  function fail(code) { var e = new Error(code); e.code = code; return e; }

  function lib() {
    if (!mbP) { mbP = import(MB); mbP.catch(function () { mbP = null; }); }
    return mbP.catch(function () { throw fail('load'); });
  }
  function sample() {
    if (!sampleP) {
      sampleP = fetch(SAMPLE.url).then(function (x) { if (!x.ok) throw fail('load'); return x.blob(); });
      sampleP.catch(function () { sampleP = null; });
    }
    return sampleP.catch(function () { throw fail('load'); });
  }

  // ---------- בדיקת קובץ ----------
  function hex(d) {
    if (!d) return '';
    var u = ArrayBuffer.isView(d) ? new Uint8Array(d.buffer, d.byteOffset, d.byteLength) : new Uint8Array(d);
    var s = ''; for (var i = 0; i < u.length; i++) s += (u[i] < 16 ? '0' : '') + u[i].toString(16);
    return s;
  }
  async function probe(M, blob) {
    var input = new M.Input({ source: new M.BlobSource(blob), formats: M.ALL_FORMATS });
    var v = await input.getPrimaryVideoTrack();
    if (!v) throw fail('novideo');
    var a = await input.getPrimaryAudioTrack();
    var vc = await v.getCodec();
    if (!vc) throw fail('codec');
    var cfg = await v.getDecoderConfig();
    var p = {
      v: v, vc: vc, cfg: cfg,
      w: await v.getCodedWidth(), h: await v.getCodedHeight(),
      dw: await v.getDisplayWidth(), dh: await v.getDisplayHeight(),
      rot: await v.getRotation(), flip: JSON.stringify(await v.getFlip()),
      desc: cfg ? hex(cfg.description) : '', cs: cfg ? cfg.codec : '',
      start: await v.getFirstTimestamp(), end: await v.computeDuration(),
      a: null, odd: false
    };
    p.dur = p.end - p.start;
    if (!(p.dur > 0)) throw fail('codec');
    if (a) {
      var ac = await a.getCodec();
      if (!ac) p.odd = true; // שמע בקידוד לא מוכר – מתייחסים כסרטון בלי שמע ומודיעים
      else {
        var acfg = await a.getDecoderConfig();
        p.a = { t: a, c: ac, cfg: acfg, sr: await a.getSampleRate(), ch: await a.getNumberOfChannels(), cs: acfg ? acfg.codec : '', desc: acfg ? hex(acfg.description) : '', end: await a.computeDuration() };
      }
    }
    return p;
  }

  // ---------- תוכנית: מה מעתיקים ומה מקודדים ----------
  function decide(A, B) {
    var why = [];
    if (A.vc !== B.vc) why.push('un autre type d\'encodage');
    else if (A.w !== B.w || A.h !== B.h || A.dw !== B.dw || A.dh !== B.dh) why.push('une autre résolution');
    else if (A.rot !== B.rot || A.flip !== B.flip) why.push('une autre orientation de tournage');
    else if (!A.cfg || !B.cfg || A.cs !== B.cs || A.desc !== B.desc || (A.vc === 'avc' && !A.desc) || (A.vc === 'hevc' && !A.desc)) why.push('d\'autres paramètres d\'encodage');
    var vcopy = !why.length;
    var audio = 'none';
    if (A.a || B.a) {
      var same = A.a && B.a && A.a.c === B.a.c && A.a.sr === B.a.sr && A.a.ch === B.a.ch && A.a.cs === B.a.cs && A.a.desc === B.a.desc &&
        Math.abs(A.a.end - A.end) < 0.25; // פער גדול בין שמע לתמונה בסרטון הראשון – משלימים בשקט בקידוד
      audio = same ? 'copy' : 'encode';
    }
    return { vcopy: vcopy, audio: audio, why: why };
  }

  // ---------- וידאו ----------
  async function copyVideo(M, src, list, offs, tick) {
    var first = true;
    for (var i = 0; i < list.length; i++) {
      var c = list[i], shift = offs[i] - c.start;
      var sink = new M.EncodedPacketSink(c.v);
      for await (var pkt of sink.packets()) {
        if (stop) throw fail('stop');
        var ts = Math.max(0, pkt.timestamp + shift);
        await src.add(pkt.clone({ timestamp: ts }), first ? { decoderConfig: c.cfg } : undefined);
        first = false;
        tick(ts);
      }
    }
    src.close();
  }
  async function encodeVideo(M, src, canvas, list, offs, tick) {
    var ctx = canvas.getContext('2d', { alpha: false }), W = canvas.width, H = canvas.height, last = -1;
    for (var i = 0; i < list.length; i++) {
      var c = list[i], sink = new M.VideoSampleSink(c.v), firstOfClip = true;
      var k = Math.min(W / c.dw, H / c.dh), w = Math.round(c.dw * k), h = Math.round(c.dh * k);
      for await (var s of sink.samples()) {
        if (stop) { s.close(); throw fail('stop'); }
        var ts = offs[i] + (s.timestamp - c.start), d = s.duration || 1 / 30;
        if (firstOfClip) { ts = offs[i]; firstOfClip = false; }
        if (ts < offs[i] || ts <= last || ts >= offs[i] + c.dur) { s.close(); continue; }
        d = Math.min(d, offs[i] + c.dur - ts);
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
        s.draw(ctx, Math.round((W - w) / 2), Math.round((H - h) / 2), w, h);
        s.close();
        last = ts;
        await src.add(ts, d);
        tick(ts);
      }
    }
    src.close();
  }

  // ---------- שמע ----------
  async function copyAudio(M, src, list, offs, tick) {
    var first = true, last = -1;
    for (var i = 0; i < list.length; i++) {
      var c = list[i], shift = offs[i] - c.start, limit = offs[i] + c.dur;
      var sink = new M.EncodedPacketSink(c.a.t);
      for await (var pkt of sink.packets()) {
        if (stop) throw fail('stop');
        var ts = pkt.timestamp + shift;
        if (ts < offs[i] - 0.001 || ts <= last) continue;
        if (ts + pkt.duration / 2 > limit) break;
        last = ts;
        await src.add(pkt.clone({ timestamp: Math.max(0, ts) }), first ? { decoderConfig: c.a.cfg } : undefined);
        first = false;
        tick(ts);
      }
    }
    src.close();
  }
  // שמע מקודד מחדש: מונים דגימות במקום להסתמך על חותמות, ולכן אורך השמע של כל סרטון זהה בדיוק לאורך התמונה שלו.
  async function encodeAudio(M, src, list, offs, sr, ch, tick) {
    var pos = 0; // הדגימה הבאה בפלט
    async function push(planes, n) {
      if (n <= 0) return;
      var data = new Float32Array(n * ch);
      for (var k = 0; k < ch; k++) data.set(planes[k].subarray(0, n), k * n);
      var as = new M.AudioSample({ data: data, format: 'f32-planar', numberOfChannels: ch, sampleRate: sr, timestamp: pos / sr });
      await src.add(as); as.close();
      pos += n; tick(pos / sr);
    }
    async function silence(to) {
      while (pos < to) {
        if (stop) throw fail('stop');
        var n = Math.min(sr, to - pos), z = [];
        for (var k = 0; k < ch; k++) z.push(new Float32Array(n));
        await push(z, n);
      }
    }
    for (var i = 0; i < list.length; i++) {
      var c = list[i], begin = Math.round(offs[i] * sr), end = Math.round((offs[i] + c.dur) * sr);
      await silence(begin);
      if (c.a) {
        var sink = new M.AudioSampleSink(c.a.t);
        for await (var s of sink.samples()) {
          if (stop) { s.close(); throw fail('stop'); }
          var n0 = s.numberOfFrames, r0 = s.sampleRate, c0 = s.numberOfChannels, t0 = offs[i] + (s.timestamp - c.start);
          var from = Math.round(t0 * sr), to = Math.min(end, Math.round((t0 + n0 / r0) * sr));
          if (to <= pos) { s.close(); if (from >= end) break; continue; }
          var inP = [];
          for (var k = 0; k < c0; k++) { var b = new Float32Array(n0); s.copyTo(b, { planeIndex: k, format: 'f32-planar' }); inP.push(b); }
          s.close();
          if (from > pos + sr * 0.005) await silence(Math.min(from, end)); // חור אמיתי במקור
          var n = to - pos;
          if (n <= 0) continue;
          var out = [];
          for (var q = 0; q < ch; q++) {
            var inp = ch === 1 && c0 > 1 ? mix(inP) : inP[Math.min(q, c0 - 1)];
            var o = new Float32Array(n);
            for (var j = 0; j < n; j++) {
              var x = ((pos + j) / sr - t0) * r0;
              if (x < 0) x = 0;
              var x0 = Math.min(n0 - 1, Math.floor(x)), x1 = Math.min(n0 - 1, x0 + 1);
              o[j] = inp[x0] + (inp[x1] - inp[x0]) * Math.min(1, x - x0);
            }
            out.push(o);
          }
          await push(out, n);
        }
      }
      await silence(end);
    }
    src.close();
  }
  function mix(p) {
    var o = new Float32Array(p[0].length);
    for (var i = 0; i < o.length; i++) o[i] = (p[0][i] + p[1][i]) / 2;
    return o;
  }

  // ---------- חיבור ----------
  async function join(M, A, B, onp, note) {
    var list = [A, B], offs = [0, A.dur], total = A.dur + B.dur, plan = decide(A, B);
    var webm = false, format, output, vsrc, asrc, canvas, vbit;
    var encodes = !plan.vcopy || plan.audio === 'encode';
    if (encodes) {
      if (!plan.vcopy && typeof window.VideoEncoder === 'undefined') throw fail('nowebcodecs');
      if (plan.audio === 'encode' && typeof window.AudioEncoder === 'undefined') throw fail('nowebcodecs');
      for (var i = 0; i < 2; i++) {
        if (!plan.vcopy && !(await list[i].v.canDecode())) throw fail('nodecode');
        if (plan.audio === 'encode' && list[i].a && !(await list[i].a.t.canDecode())) throw fail('nodecode');
      }
    }
    var W, H, vcodec;
    if (!plan.vcopy) {
      W = A.dw; H = A.dh;
      var lim = Math.min(1, 3840 / Math.max(W, H));
      W = Math.max(2, Math.round(W * lim / 2) * 2); H = Math.max(2, Math.round(H * lim / 2) * 2);
      var st = await A.v.computePacketStats(150);
      vbit = Math.round(Math.min(25e6, Math.max(1.5e6, (st && st.averageBitrate || 0) * 1.1, W * H * 3)));
      vcodec = 'avc';
      if (!(await M.canEncodeVideo('avc', { width: W, height: H, bitrate: vbit }))) {
        if (await M.canEncodeVideo('vp9', { width: W, height: H, bitrate: vbit })) { vcodec = 'vp9'; webm = true; }
        else throw fail('noencode');
      }
    } else {
      webm = (A.vc === 'vp8' || A.vc === 'vp9' || A.vc === 'av1') && /webm/i.test(A.type) && /webm/i.test(B.type) &&
        (plan.audio !== 'copy' || A.a.c === 'opus' || A.a.c === 'vorbis');
    }
    var sr = 48000, ch = 2, acodec;
    if (plan.audio === 'encode') {
      var ref = A.a || B.a;
      sr = ref.sr; ch = Math.min(2, ref.ch || 2);
      if (webm || !(await M.canEncodeAudio('aac', { numberOfChannels: ch, sampleRate: sr, bitrate: 128000 }))) {
        if (!webm && sr !== 48000 && await M.canEncodeAudio('aac', { numberOfChannels: ch, sampleRate: 48000, bitrate: 128000 })) { sr = 48000; acodec = 'aac'; }
        else {
          sr = 48000; acodec = 'opus';
          if (!(await M.canEncodeAudio('opus', { numberOfChannels: ch, sampleRate: sr, bitrate: 128000 }))) throw fail('noencode');
        }
      } else acodec = 'aac';
    }
    format = webm ? new M.WebMOutputFormat() : new M.Mp4OutputFormat({ fastStart: 'in-memory' });
    output = new M.Output({ format: format, target: new M.BufferTarget() });
    var tv = 0, ta = 0;
    function prog() { onp(Math.min(tv, plan.audio === 'none' ? tv : ta) / total); }
    if (plan.vcopy) {
      vsrc = new M.EncodedVideoPacketSource(A.vc);
      output.addVideoTrack(vsrc, { rotation: A.rot });
    } else {
      canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
      vsrc = new M.CanvasSource(canvas, { codec: vcodec, bitrate: vbit, keyFrameInterval: 2 });
      output.addVideoTrack(vsrc);
    }
    if (plan.audio === 'copy') asrc = new M.EncodedAudioPacketSource(A.a.c);
    else if (plan.audio === 'encode') asrc = new M.AudioSampleSource({ codec: acodec, bitrate: 128000 });
    if (asrc) output.addAudioTrack(asrc);
    note(plan);
    try {
      await output.start();
      var tickV = function (t) { tv = t; prog(); }, tickA = function (t) { ta = t; prog(); };
      var jobs = [plan.vcopy ? copyVideo(M, vsrc, list, offs, tickV) : encodeVideo(M, vsrc, canvas, list, offs, tickV)];
      if (plan.audio === 'copy') jobs.push(copyAudio(M, asrc, list, offs, tickA));
      else if (plan.audio === 'encode') jobs.push(encodeAudio(M, asrc, list, offs, sr, ch, tickA));
      await Promise.all(jobs);
      await output.finalize();
    } catch (e) {
      stop = true;
      try { await output.cancel(); } catch (x) {}
      throw e;
    }
    return { buf: output.target.buffer, webm: webm, plan: plan, total: total };
  }

  // ---------- ממשק ----------
  function clearOut() {
    if (outUrl) { URL.revokeObjectURL(outUrl); outUrl = null; } outBlob = null;
    var o = $('cb-out'); o.hidden = true; o.removeAttribute('src');
    $('cb-dl').hidden = true; $('cb-share').hidden = true; $('cb-size').textContent = '';
  }
  function render() {
    var isSample = !clips[0] && !clips[1];
    [0, 1].forEach(function (i) {
      var c = clips[i], li = $('cb-slot' + i), v = li.querySelector('video'), t = li.querySelector('.cb-meta');
      var want = c ? c.url : (isSample ? SAMPLE.url : '');
      if (want) { if (v.getAttribute('src') !== want) v.setAttribute('src', want); v.hidden = false; }
      else { v.removeAttribute('src'); v.hidden = true; }
      if (c) t.textContent = c.file.name + ' · ' + mb(c.file.size) + (c.dur ? ' · ' + fmt(c.dur) : '') + (c.size ? ' · ' + c.size : '');
      else t.textContent = isSample ? 'Vidéo exemple (15 secondes)' : 'Vous verrez ici la ' + (i ? 'deuxième' : 'première') + ' vidéo – choisissez-la ci-dessus';
      li.querySelector('.cb-del').hidden = !c;
      li.querySelector('.cb-del').disabled = busy;
    });
    $('cb-swap').disabled = busy || (!clips[0] && !clips[1]);
    $('cb-go').disabled = busy || (!isSample && !(clips[0] && clips[1]));
    $('cb-stop').hidden = !busy;
  }
  var planRun = 0;
  function showPlan() {
    var p = $('cb-plan'), me = ++planRun;
    p.className = 'kd-plan';
    if (!clips[0] && !clips[1]) { p.textContent = 'Deux copies de la vidéo exemple seront réunies en une seule – une fusion rapide, sans perte de qualité.'; return; }
    if (!clips[0] || !clips[1]) { p.textContent = 'Choisissez une vidéo de plus à joindre.'; return; }
    p.textContent = 'Vérification des deux vidéos…';
    var a = clips[0], b = clips[1];
    lib().then(async function (M) {
      var A = await probe(M, a.file), B = await probe(M, b.file);
      a.dur = A.dur; b.dur = B.dur; a.size = A.dw + '×' + A.dh; b.size = B.dw + '×' + B.dh;
      if (me !== planRun) return;
      render();
      var d = decide(A, B), extra = (A.odd || B.odd) ? ' Remarque : une vidéo a un audio dans un encodage non reconnu, il ne sera pas inclus.' : '';
      if (A.a ? !B.a : B.a) extra += ' L\'une des vidéos n\'a pas de son – cette partie sera muette.';
      if (d.vcopy && d.audio !== 'encode') p.textContent = 'Durée du résultat ' + fmt(A.dur + B.dur) + '. Les vidéos correspondent : assemblage rapide, sans perte de qualité.' + extra;
      else if (d.vcopy) p.textContent = 'Durée du résultat ' + fmt(A.dur + B.dur) + '. L\'image est copiée dans sa qualité d\'origine et seul le son est retraité – relativement rapide.' + extra;
      else {
        p.className = 'kd-plan warn';
        p.textContent = 'Durée du résultat ' + fmt(A.dur + B.dur) + '. ' + d.why.join(', ') + ', elle doit donc être réencodée pour correspondre à la première vidéo (' + A.dw + '×' + A.dh + '). Cela peut prendre quelques minutes, surtout sur téléphone et avec une longue vidéo.' + extra;
      }
    }).catch(function (e) { if (me !== planRun) return; p.className = 'kd-plan warn'; p.textContent = errText(e); });
  }
  function errText(e) {
    var s = e ? String(e.name) + ' ' + String(e.message) : '', c = e && e.code;
    if (c === 'load') return 'Nous n\'avons pas pu charger le composant d\'assemblage. Vérifiez votre connexion internet et réessayez.';
    if (c === 'novideo') return 'L\'un des fichiers n\'a pas d\'image vidéo. Choisissez un fichier vidéo.';
    if (c === 'nowebcodecs') return 'Les vidéos diffèrent entre elles, elles doivent donc être réencodées, et ce navigateur ne le permet pas. Ouvrez la page dans une version à jour de Chrome ou Edge (sur ordinateur ou Android), ou dans Safari à jour sur iPhone.';
    if (c === 'nodecode') return 'Ce navigateur ne peut pas décoder l\'une des vidéos (par exemple HEVC d\'un iPhone). Essayez l\'appareil qui l\'a enregistrée, ou Chrome/Edge à jour.';
    if (c === 'noencode') return 'Ce navigateur ne peut pas encoder une vidéo à cette taille. Essayez Chrome ou Edge à jour sur ordinateur.';
    if (c === 'stop') return 'Assemblage interrompu.';
    if (/memory|allocation|RangeError|QuotaExceeded/i.test(s)) return 'Les vidéos sont trop volumineuses pour la mémoire de cet appareil. Essayez sur ordinateur, ou utilisez des vidéos plus courtes.';
    return 'Nous n\'avons pas pu lire ou assembler l\'un des fichiers. Il est peut-être endommagé ou dans un format rare. Essayez un MP4 ou MOV standard.';
  }
  function changed() { clearOut(); msg('', ''); render(); showPlan(); }
  function add(files) {
    if (busy) return;
    var bad = false, list = [].filter.call(files || [], function (f) {
      var ok = f && f.size && (/^video\//.test(f.type) || /\.(mp4|m4v|mov|webm|mkv|3gp)$/i.test(f.name));
      if (!ok) bad = true;
      return ok;
    });
    if (!list.length) { if (bad) msg('Choisissez des fichiers vidéo – MP4, MOV, WEBM et similaires.', 'warn'); return; }
    if (list.length >= 2) { drop0(0); drop0(1); }
    var extra = list.length > 2;
    list.slice(0, 2).forEach(function (f) {
      var i = !clips[0] ? 0 : 1;
      drop0(i);
      clips[i] = { file: f, url: URL.createObjectURL(f) };
    });
    used('file'); changed();
    if (extra) msg('Choisissez deux vidéos à la fois. Nous avons pris les deux premières ; après l\'assemblage, vous pourrez joindre le résultat à une autre vidéo.', 'warn');
  }
  function drop0(i) { if (clips[i]) { URL.revokeObjectURL(clips[i].url); clips[i] = null; } }
  $('cb-file').addEventListener('change', function () { add(this.files); this.value = ''; });
  var drop = $('cb-drop');
  ['dragover', 'dragenter'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function () { drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function (ev) { ev.preventDefault(); if (ev.dataTransfer) add(ev.dataTransfer.files); });
  [0, 1].forEach(function (i) {
    $('cb-slot' + i).querySelector('.cb-del').addEventListener('click', function () { drop0(i); changed(); });
  });
  $('cb-swap').addEventListener('click', function () { clips.reverse(); changed(); });
  $('cb-stop').addEventListener('click', function () { stop = true; });

  $('cb-go').addEventListener('click', function () {
    var isSample = !clips[0] && !clips[1];
    if (busy || (!isSample && !(clips[0] && clips[1]))) return;
    busy = true; stop = false; clearOut(); render();
    var p = $('cb-prog'); p.hidden = false; p.removeAttribute('value');
    msg(isSample ? 'Chargement des vidéos d\'exemple et assemblage…' : 'Assemblage… gardez la page ouverte.', '');
    var files = isSample ? sample().then(function (b) { return [b, b]; }) : Promise.resolve([clips[0].file, clips[1].file]);
    var name = isSample ? SAMPLE.name : clips[0].file.name;
    Promise.all([lib(), files]).then(async function (z) {
      var M = z[0];
      var A = await probe(M, z[1][0]), B = await probe(M, z[1][1]);
      A.type = isSample ? 'video/mp4' : clips[0].file.type; B.type = isSample ? 'video/mp4' : clips[1].file.type;
      return join(M, A, B, function (v) { p.value = Math.max(0, Math.min(1, v || 0)); }, function (plan) {
        if (!plan.vcopy) msg('Réencodage – cela peut prendre quelques minutes. Gardez la page ouverte et l\'écran allumé.', 'warn');
      });
    }).then(function (r) {
      outBlob = new Blob([r.buf], { type: r.webm ? 'video/webm' : 'video/mp4' });
      outName = name.replace(/\.[^.]+$/, '') + ' – assemblée' + (r.webm ? '.webm' : '.mp4');
      outUrl = URL.createObjectURL(outBlob);
      var o = $('cb-out'); o.src = outUrl; o.hidden = false;
      $('cb-size').textContent = mb(outBlob.size) + ' · ' + fmt(r.total);
      var dl = $('cb-dl'); dl.href = outUrl; dl.download = outName; dl.hidden = false;
      var sf = new File([outBlob], outName, { type: outBlob.type });
      $('cb-share').hidden = !(navigator.canShare && navigator.canShare({ files: [sf] }));
      msg(isSample ? 'Terminé ! C\'était un exemple – choisissez maintenant deux de vos propres vidéos ci-dessus.' : 'Terminé ! Les vidéos ont été assemblées sur votre appareil ; rien n\'a été envoyé sur internet.', 'ok');
      used(isSample ? 'sample' : 'join');
    }).catch(function (e) {
      clearOut(); msg(errText(e), 'warn');
    }).then(function () { busy = false; p.hidden = true; render(); });
  });
  $('cb-dl').addEventListener('click', function () { used('download'); });
  $('cb-share').addEventListener('click', function () {
    if (!outBlob) return;
    navigator.share({ files: [new File([outBlob], outName, { type: outBlob.type })], title: outName }).then(function () { used('share'); }).catch(function () {});
  });
  render(); showPlan();
})();
