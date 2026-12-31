// חיתוך סרטון (/kelim/machshev/chituch-video/) – בוחרים סרטון, מסמנים מ- ועד, ומורידים רק את הקטע.
// הכול בדפדפן עם mediabunny (קוד פתוח, MPL-2.0) מתוך assets/vendor/mediabunny, שנטען רק בלחיצה. שום קובץ לא עולה לשרת.
// מצב מהיר: מעתיק את הווידאו בלי קידוד מחדש (מתחיל בתמונת המפתח הקרובה לפני נקודת ההתחלה) – שניות ספורות, איכות מקורית.
// מצב מדויק: מקודד מחדש עם WebCodecs. כשהדפדפן לא יודע לפענח את הקידוד (למשל HEVC מאייפון בחלק מהדפדפנים) – חוזרים למצב מהיר עם הודעה.
// מדידה: window.toolUsed – file / sample / cut / download / share, פעם אחת לכל פעולה בביקור. בלי שמות קבצים.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('cv-file')) return;
  var MB = '/assets/vendor/mediabunny/mediabunny.min.mjs';
  var SAMPLE = { url: '/assets/demo/rega.mp4', name: 'Vídeo de exemplo.mp4' };
  var KEY = 'kelim-machshev-chituch-video';
  var file = null, srcUrl = null, outUrl = null, outBlob = null, outName = '', busy = false, done = {}, mbP = null, dur = 0;
  var vid = $('cv-video');
  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'machshev_chituch_video', { action: x }); }
  function msg(t, cls) { var m = $('cv-msg'); m.textContent = t; m.className = cls || ''; $('cv-box').hidden = !t && !outBlob; }
  function mb(x) { return x >= 1048576 ? (x / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(x / 1024)) + ' KB'; }
  function mode() { var r = document.querySelector('input[name=cv-mode]:checked'); return r ? r.value : 'fast'; }
  // "1:05", "65", "1:05.5", "1:02:03" -> שניות
  function parse(s) {
    s = String(s || '').trim().replace(/[٫,]/g, '.').replace(/[：]/g, ':');
    if (!s) return NaN;
    if (!/^\d+(\.\d+)?(:\d+(\.\d+)?){0,2}$/.test(s)) return NaN;
    return s.split(':').reduce(function (a, p) { return a * 60 + parseFloat(p); }, 0);
  }
  function fmt(t) {
    t = Math.max(0, Math.round(t * 10) / 10);
    var h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = Math.round((t % 60) * 10) / 10;
    var ss = s % 1 ? s.toFixed(1) : String(s); if (s < 10) ss = '0' + ss;
    return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + ss;
  }
  function human(t) { t = Math.round(t * 10) / 10; return t < 60 ? (t % 1 ? t.toFixed(1) : t) + ' segundos' : fmt(t) + ' minutos'; }
  function range() { return { a: parse($('cv-from').value), b: parse($('cv-to').value) }; }
  function bad() {
    var r = range();
    if (isNaN(r.a) || isNaN(r.b)) return 'Digite o tempo em minutos:segundos, por exemplo 1:20.';
    if (r.b <= r.a) return 'O tempo final deve ser depois do tempo inicial.';
    if (dur && r.a >= dur) return 'O vídeo termina em ' + fmt(dur) + ' – o início precisa ser antes disso.';
    return '';
  }
  function plan() {
    var e = bad(), r = range(), p = $('cv-plan');
    if (e) { p.textContent = e; p.className = 'kd-plan warn'; }
    else {
      var b = dur ? Math.min(r.b, dur) : r.b;
      p.className = 'kd-plan';
      p.textContent = 'Este trecho será salvo: ' + fmt(r.a) + '–' + fmt(b) + ' (' + human(b - r.a) + ')' + (mode() === 'fast' ? ', na qualidade original' : ', corte preciso') + ($('cv-mute').checked ? ', sem som.' : '.');
    }
    $('cv-go').disabled = busy || !!e;
  }
  function clearOut() {
    if (outUrl) { URL.revokeObjectURL(outUrl); outUrl = null; } outBlob = null;
    var o = $('cv-out'); o.hidden = true; o.removeAttribute('src');
    $('cv-dl').hidden = true; $('cv-share').hidden = true; $('cv-size').textContent = '';
  }
  function useFile(f) {
    if (!f || !f.size) return;
    if (!/^video\//.test(f.type) && !/\.(mp4|m4v|mov|webm|mkv|3gp)$/i.test(f.name)) { msg('Escolha um arquivo de vídeo – MP4, MOV, WEBM e similares.', 'warn'); return; }
    file = f; clearOut(); msg('', ''); used('file');
    if (srcUrl) URL.revokeObjectURL(srcUrl);
    srcUrl = URL.createObjectURL(f); dur = 0;
    vid.removeAttribute('poster'); vid.src = srcUrl;
    $('cv-info').textContent = f.name + ' · ' + mb(f.size);
    $('cv-from').value = '0:00'; $('cv-to').value = ''; plan();
  }
  vid.addEventListener('loadedmetadata', function () {
    if (!isFinite(vid.duration)) return;
    dur = vid.duration;
    if (file) {
      $('cv-info').textContent = file.name + ' · ' + mb(file.size) + ' · ' + fmt(dur);
      if (!$('cv-to').value) $('cv-to').value = fmt(dur);
    }
    plan();
  });
  vid.addEventListener('error', function () {
    if (file) msg('O navegador não consegue exibir este vídeo (possivelmente codificação HEVC). Você ainda pode cortá-lo no modo rápido – basta digitar os tempos.', 'warn');
  });
  $('cv-file').addEventListener('change', function () { useFile(this.files[0]); this.value = ''; });
  var drop = $('cv-drop');
  ['dragover', 'dragenter'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function () { drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function (ev) { ev.preventDefault(); if (ev.dataTransfer) useFile(ev.dataTransfer.files[0]); });
  $('cv-set-a').addEventListener('click', function () { $('cv-from').value = fmt(vid.currentTime || 0); clearOut(); msg('', ''); plan(); });
  $('cv-set-b').addEventListener('click', function () { $('cv-to').value = fmt(vid.currentTime || 0); clearOut(); msg('', ''); plan(); });
  ['cv-from', 'cv-to'].forEach(function (id) { $(id).addEventListener('input', function () { clearOut(); msg('', ''); plan(); }); });
  [].forEach.call(document.querySelectorAll('input[name=cv-mode]'), function (r) { r.addEventListener('change', function () { clearOut(); msg('', ''); plan(); }); });
  $('cv-mute').addEventListener('change', function () { clearOut(); msg('', ''); plan(); });

  function lib() {
    if (!mbP) { mbP = import(MB); mbP.catch(function () { mbP = null; }); }
    return mbP.catch(function () { throw new Error('load'); });
  }
  function isVideo(t) { return t && (t.type === 'video' || (typeof t.isVideoTrack === 'function' && t.isVideoTrack())); }
  function run(M, blob, webm, a, b, exact, mute, onp) {
    var input = new M.Input({ source: new M.BlobSource(blob), formats: M.ALL_FORMATS });
    var output = new M.Output({ format: webm ? new M.WebMOutputFormat() : new M.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new M.BufferTarget() });
    var o = { input: input, output: output, trim: { start: a, end: b }, showWarnings: false };
    o.copy = exact ? false : { mode: 'preferred', boundaryPolicy: 'expand', shiftTolerance: Infinity };
    if (mute) o.audio = { discard: true };
    return M.Conversion.init(o).then(function (conv) {
      var lostVideo = (conv.discardedTracks || []).some(function (d) { return isVideo(d.track) && !(mute && d.reason === 'discarded_by_user'); });
      if (!conv.isValid || lostVideo) { var er = new Error(exact ? 'nodecode' : 'bad'); er.reasons = (conv.discardedTracks || []).map(function (d) { return d.reason; }); throw er; }
      conv.onProgress = onp;
      return conv.execute().then(function () { return output.target.buffer; });
    });
  }

  $('cv-go').addEventListener('click', function () {
    if (busy || bad()) return;
    busy = true; clearOut(); plan();
    var isSample = !file, r = range(), exact = mode() === 'exact', mute = $('cv-mute').checked, p = $('cv-prog'), note = '';
    var b = dur ? Math.min(r.b, dur) : r.b;
    var name = file ? file.name : SAMPLE.name, webm = /\.webm$/i.test(name) || /webm/i.test(file ? file.type : '');
    if (exact && typeof window.VideoEncoder === 'undefined') { exact = false; note = 'Este navegador não oferece suporte a corte preciso, então cortamos no modo rápido. '; }
    p.hidden = false; p.removeAttribute('value');
    msg(isSample ? 'Carregando o vídeo de exemplo e cortando-o…' : (exact ? 'Cortando no modo preciso – isso leva alguns segundos para cada segundo de vídeo…' : 'Cortando…'), '');
    var get = file ? Promise.resolve(file) : fetch(SAMPLE.url).then(function (x) { if (!x.ok) throw new Error('load'); return x.blob(); });
    var onp = function (v) { p.value = Math.max(0, Math.min(1, v || 0)); };
    Promise.all([lib(), get]).then(function (z) {
      var M = z[0], blob = z[1];
      return run(M, blob, webm, r.a, b, exact, mute, onp).catch(function (e) {
        if (exact && e && (e.message === 'nodecode' || /decod|codec|support/i.test(String(e.message)))) {
          note = 'Este navegador não consegue recodificar o tipo de vídeo deste arquivo (por exemplo, HEVC de iPhone), então cortamos no modo rápido – na qualidade original, e o início pode recuar um pouco. ';
          p.removeAttribute('value');
          return run(M, blob, webm, r.a, b, false, mute, onp);
        }
        throw e;
      });
    }).then(function (buf) {
      outBlob = new Blob([buf], { type: webm ? 'video/webm' : 'video/mp4' });
      outName = name.replace(/\.[^.]+$/, '') + ' – ' + fmt(r.a).replace(/:/g, '.') + '-' + fmt(b).replace(/:/g, '.') + (webm ? '.webm' : '.mp4');
      outUrl = URL.createObjectURL(outBlob);
      var o = $('cv-out'); o.src = outUrl; o.hidden = false;
      o.onloadedmetadata = function () { if (isFinite(o.duration) && o.duration > 0) $('cv-size').textContent = mb(outBlob.size) + ' · ' + human(o.duration); };
      $('cv-size').textContent = mb(outBlob.size);
      var dl = $('cv-dl'); dl.href = outUrl; dl.download = outName; dl.hidden = false;
      var sf = new File([outBlob], outName, { type: outBlob.type });
      $('cv-share').hidden = !(navigator.canShare && navigator.canShare({ files: [sf] }));
      msg(note + (isSample ? 'Pronto! Esse foi um exemplo – agora escolha um vídeo seu acima.' : 'Pronto! O vídeo foi cortado no seu aparelho; nada foi enviado para a internet.') + (!exact ? ' No modo rápido, o trecho começa no quadro-chave mais próximo, então pode começar um ou dois segundos antes do tempo que você escolheu.' : ''), note ? 'warn' : 'ok');
      try { localStorage.setItem(KEY, JSON.stringify({ m: mode(), s: mute ? 1 : 0 })); } catch (e) {}
      used(isSample ? 'sample' : 'cut');
    }).catch(function (e) {
      clearOut();
      var s = e ? String(e.name) + ' ' + String(e.message) : '';
      msg(e && e.message === 'load' ? 'Não foi possível carregar o componente de corte. Verifique sua conexão com a internet e tente novamente.' :
        /memory|allocation|RangeError|QuotaExceeded/i.test(s) ? 'O vídeo é grande demais para a memória deste aparelho. Tente um trecho menor ou use um computador.' :
        'Não foi possível cortar este arquivo. Ele pode estar danificado ou em um formato raro. Tente um MP4 ou MOV padrão, ou o outro modo de corte.', 'warn');
    }).then(function () { busy = false; p.hidden = true; plan(); });
  });
  $('cv-dl').addEventListener('click', function () { used('download'); });
  $('cv-share').addEventListener('click', function () {
    if (!outBlob) return;
    navigator.share({ files: [new File([outBlob], outName, { type: outBlob.type })], title: outName }).then(function () { used('share'); }).catch(function () {});
  });
  try {
    var sv = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (sv) { var a = document.querySelector('input[name=cv-mode][value="' + sv.m + '"]'); if (a) a.checked = true; $('cv-mute').checked = !!sv.s; }
  } catch (e) {}
  vid.addEventListener('loadedmetadata', function once() { if (!file) { dur = vid.duration || 0; plan(); } vid.removeEventListener('loadedmetadata', once); });
  plan();
})();
