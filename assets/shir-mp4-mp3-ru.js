// ממיר MP4 ל-MP3 (/kelim/shir/mp4-mp3/) – מוציאים את פס הקול מסרטון ושומרים אותו כקובץ MP3.
// הכול בדפדפן: decodeAudioData מפענח את הקול מתוך הסרטון (MP4, MOV, WEBM ועוד), והקידוד ל-MP3 רץ ב-Worker
// (assets/shir-chituch-enc.js עם lamejs מקומי – אותו מקודד של חיתוך שיר). הסרטון לא עולה לשום שרת.
// בכניסה מחכה סרטון דוגמה קצר מהאתר (15 שניות) – הוא נטען רק כשלוחצים.
// מדידה: window.toolUsed – file / sample / convert / download / share, פעם אחת לכל פעולה בביקור. בלי שמות קבצים.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  // "1:05.5" / "65.5" / "1:05:00" -> שניות; NaN אם לא תקין
  function parseT(s) {
    s = String(s || '').trim().replace(/,/g, '.');
    var m = /^(?:(\d+):)?(\d+):(\d{1,2}(?:\.\d*)?)$/.exec(s);
    if (m) return (m[1] ? +m[1] * 3600 : 0) + +m[2] * 60 + +m[3];
    return /^\d+(?:\.\d*)?$/.test(s) ? +s : NaN;
  }
  function fmtT(t) {
    t = Math.max(0, Math.round(t)); var h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
    return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  window.kelimMp4Mp3Time = { parse: parseT, fmt: fmtT };
  if (!$('mm-file')) return;

  var SAMPLE = { url: '/assets/demo/rega.mp4', name: 'Пример видео.mp4' };
  var KEY = 'kelim-shir-mp4-mp3';
  var file = null, isSample = true, audio = null, audioFor = null, busy = false, done = {}, worker = null, url = null, blob = null, outName = '';
  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'shir_mp4_mp3', { action: x }); }
  function msg(t, cls) { var m = $('mm-msg'); m.textContent = t; m.className = cls || ''; $('mm-box').hidden = !t; }
  function mb(x) { return x >= 1048576 ? (x / 1048576).toFixed(1) + ' МБ' : Math.max(1, Math.round(x / 1024)) + ' КБ'; }
  function base() { return (isSample ? 'Пример видео' : file.name.replace(/\.[^.]+$/, '')).replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'видео'; }
  function reset() {
    if (url) { URL.revokeObjectURL(url); url = null; } blob = null;
    $('mm-dl').hidden = true; $('mm-share').hidden = true; $('mm-size').textContent = '';
    var au = $('mm-audio'); au.hidden = true; au.removeAttribute('src'); try { au.load(); } catch (e) {}
  }
  function info() {
    $('mm-info').textContent = (isSample ? 'Пример видео (15 секунд) – можно сразу конвертировать его или выбрать своё видео' : file.name + ' · ' + mb(file.size)) +
      (audio && audioFor === (isSample ? 'sample' : file) ? ' · длительность звука ' + fmtT(audio.duration) : '');
  }

  // ---- טווח (לא חובה): רק קטע מהסרטון
  function range(d) {
    if (!$('mm-part').checked) return { a: 0, b: d };
    var a = parseT($('mm-from').value), b = parseT($('mm-to').value);
    if (isNaN(a)) return { error: 'Время начала непонятно. Напишите, например, 0:30 или 1:05:00.' };
    if (isNaN(b)) return { error: 'Время окончания непонятно. Напишите, например, 2:15.' };
    if (b <= a) return { error: 'Конец должен быть позже начала.' };
    if (d && a >= d) return { error: 'Видео заканчивается на ' + fmtT(d) + ', а начало позже этого.' };
    return { a: a, b: d ? Math.min(b, d) : b };
  }
  function check() {
    $('mm-pf').hidden = !$('mm-part').checked;
    var r = range(audio ? audio.duration : 0), el = $('mm-plan');
    if (r.error) { el.textContent = r.error; el.className = 'kd-plan warn'; }
    else if ($('mm-part').checked) { el.textContent = 'Сохранится только фрагмент ' + fmtT(r.a) + '–' + fmtT(r.b) + '.'; el.className = 'kd-plan'; }
    else { el.textContent = 'Сохранится вся звуковая дорожка видео в MP3 с качеством ' + $('mm-q').value + '.'; el.className = 'kd-plan'; }
    $('mm-go').disabled = busy || !!r.error;
  }

  function useFile(f) {
    if (!f) return;
    if (!/^(video|audio)\//.test(f.type) && !/\.(mp4|m4v|mov|webm|mkv|3gp|avi|m4a|aac|wav|ogg|opus|flac|mp3)$/i.test(f.name)) {
      msg('Это не похоже на видео. Выберите видеофайл, например MP4 с телефона.', 'warn'); return;
    }
    file = f; isSample = false; audio = null; audioFor = null; reset(); msg('', ''); info(); check(); used('file');
    var v = $('mm-video'); if (v.src && v.src.indexOf('blob:') === 0) URL.revokeObjectURL(v.src);
    v.removeAttribute('poster'); v.src = URL.createObjectURL(f);
  }
  $('mm-file').addEventListener('change', function () { useFile(this.files[0]); this.value = ''; });
  var drop = $('mm-drop');
  ['dragover', 'dragenter'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function () { drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function (ev) { ev.preventDefault(); if (ev.dataTransfer && ev.dataTransfer.files) useFile(ev.dataTransfer.files[0]); });
  ['mm-part', 'mm-from', 'mm-to', 'mm-q'].forEach(function (id) { $(id).addEventListener(id === 'mm-from' || id === 'mm-to' ? 'input' : 'change', function () { reset(); check(); }); });

  // ---- פענוח הקול: OfflineAudioContext ב-44.1 קילוהרץ (קצב ש-MP3 תומך בו בכל מקרה)
  function decode() {
    var key = isSample ? 'sample' : file;
    if (audio && audioFor === key) return Promise.resolve(audio);
    var get = isSample ? fetch(SAMPLE.url).then(function (r) { if (!r.ok) throw new Error('load'); return r.arrayBuffer(); }) : file.arrayBuffer();
    return get.then(function (ab) {
      var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (!OAC) throw new Error('old');
      var o = new OAC(2, 1, 44100);
      return new Promise(function (ok, bad) {
        var p = o.decodeAudioData(ab, ok, function (e) { bad(e || new Error('decode')); });
        if (p && p.then) p.then(ok, function (e) { bad(e || new Error('decode')); });
      });
    }).then(function (b) { audio = b; audioFor = key; return b; });
  }
  function slice(b, r) {
    var sr = b.sampleRate, s0 = Math.floor(r.a * sr), s1 = Math.min(b.length, Math.ceil(r.b * sr)), n = Math.max(1, s1 - s0);
    var mono = $('mm-ch').value === '1' || b.numberOfChannels < 2, l = new Float32Array(n), rr = null, i;
    var c0 = b.getChannelData(0).subarray(s0, s1);
    if (mono) {
      if (b.numberOfChannels > 1) { var c1 = b.getChannelData(1).subarray(s0, s1); for (i = 0; i < c0.length; i++) l[i] = (c0[i] + c1[i]) / 2; }
      else l.set(c0);
    } else { l.set(c0); rr = new Float32Array(n); rr.set(b.getChannelData(1).subarray(s0, s1)); }
    return { l: l, r: rr, sr: sr, sec: n / sr };
  }

  $('mm-go').addEventListener('click', function () {
    if (busy) return;
    busy = true; reset(); check(); msg(isSample ? 'Загружаем пример видео и извлекаем из него звук…' : 'Извлекаем звук из видео…', '');
    var p = $('mm-prog'), kbps = +$('mm-q').value || 192, sec = 0;
    decode().then(function (b) {
      info();
      var r = range(b.duration);
      if (r.error) throw { he: r.error };
      var s = slice(b, r); sec = s.sec;
      msg('Кодируем в MP3…', ''); p.hidden = false; p.value = 0;
      if (!worker) worker = new Worker('/assets/shir-chituch-enc.js');
      return new Promise(function (ok, bad) {
        // 60 שניות בלי שום הודעה מהמקודד = הקובץ שלו חסום או תקוע
        var t = null;
        function lost() { clearTimeout(t); if (worker) worker.terminate(); worker = null; bad({ he: 'Не удалось загрузить кодировщик. Проверьте интернет и попробуйте снова.' }); }
        function kick() { clearTimeout(t); t = setTimeout(lost, 60000); }
        kick();
        worker.onmessage = function (e) {
          var d = e.data;
          kick();
          if (d.p != null) p.value = d.p;
          if (d.error) { clearTimeout(t); bad({ he: 'Не удалось подготовить файл. Попробуйте фрагмент покороче или обновите страницу.' }); }
          else if (d.blob) { clearTimeout(t); ok(d.blob); }
        };
        worker.onerror = lost;
        var tr = [s.l.buffer]; if (s.r) tr.push(s.r.buffer);
        worker.postMessage({ l: s.l.buffer, r: s.r ? s.r.buffer : null, sr: s.sr, kbps: kbps }, tr);
      });
    }).then(function (bl) {
      blob = bl; url = URL.createObjectURL(bl); outName = base() + '.mp3';
      var dl = $('mm-dl'); dl.href = url; dl.download = outName; dl.hidden = false;
      var au = $('mm-audio'); au.src = url; au.hidden = false;
      $('mm-share').hidden = !(navigator.canShare && navigator.canShare({ files: [new File([bl], outName, { type: 'audio/mpeg' })] }));
      $('mm-size').textContent = mb(bl.size) + ' · ' + fmtT(sec) + ' · ' + kbps + ' kbps';
      msg(isSample ? 'Готово! Это был пример – теперь выберите своё видео выше.' : 'Готово! Звук извлечён из видео прямо на вашем устройстве, в интернет ничего не загружалось.', 'ok');
      try { localStorage.setItem(KEY, JSON.stringify({ q: kbps, ch: $('mm-ch').value })); } catch (e) {}
      used(isSample ? 'sample' : 'convert');
    }).catch(function (e) {
      var t = e && e.he ? e.he : e && e.message === 'load' ? 'Не удалось загрузить пример видео. Проверьте интернет и попробуйте снова.' :
        e && e.message === 'old' ? 'Этот браузер слишком старый. Откройте страницу в свежей версии Chrome, Edge, Safari или Firefox.' :
        e && /memory|allocation|RangeError/i.test(String(e.name) + String(e.message)) ? 'Видео слишком длинное для памяти устройства. Попробуйте «Только фрагмент видео» или компьютер вместо телефона.' :
        'В этом файле не нашлось звуковой дорожки, которую можно прочитать. Возможно, видео без звука или в формате, который браузер не знает (например, старый AVI). Попробуйте видео MP4 или MOV.';
      msg(t, 'warn');
    }).then(function () { busy = false; $('mm-prog').hidden = true; check(); });
  });
  $('mm-dl').addEventListener('click', function () { used('download'); });
  $('mm-share').addEventListener('click', function () {
    if (!blob) return;
    var f = new File([blob], outName, { type: 'audio/mpeg' });
    navigator.share({ files: [f], title: f.name }).then(function () { used('share'); }).catch(function () {});
  });
  try {
    var sv = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (sv) { if (sv.q) $('mm-q').value = sv.q; if (sv.ch) $('mm-ch').value = sv.ch; }
  } catch (e) {}
  info(); check();
})();
