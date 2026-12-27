// English transcription tool (hakelim.com/kelim/tamlul/en/ and its sub-pages). The Hebrew tool is assets/tamlul.js.
// The browser converts the file to 16 kHz mono WAV, cuts it into 150 s pieces and sends them one after another
// to the /tamlul-intl route of the gilad-hub Worker. Server contract and limits: the Worker enforces them.
// All interface text is in T, so another language only needs another T.
(function () {
  'use strict';
  var root = document.getElementById('tle');
  if (!root) return;

  var T = {
    preparing: 'Preparing the audio in your browser...',
    sending: 'Uploading...',
    queued: 'Waking up the server. The first file can take up to a minute...',
    working: 'Transcribing...',
    part: 'Part {i} of {n}. ',
    waiting: 'Waiting for a free server...',
    done: 'Done. Check the text before you use it.',
    noSpeech: 'No speech was found in this file.',
    partial: 'Part {i} of {n} failed. {why} The text below covers only the parts that finished.',
    example: 'Example transcript (your own text appears here)',
    result: 'Transcript',
    recording: 'Recording',
    recStart: '🎙 Record now',
    recStop: '⏹ Stop and transcribe ({t})',
    noRec: 'This browser cannot record. Record with your phone app and upload the file.',
    noMic: 'Allow microphone access to record.',
    copy: 'Copy text',
    copied: 'Copied ✓',
    copyFail: 'Could not copy. Select the text and copy it by hand.',
    longShare: 'The text is long, so it was copied. Paste it into your chat.',
    credit: 'Transcribed free at hakelim.com/kelim/tamlul/en/',
    open: 'Open',
    remove: 'Delete',
    incomplete: ' (incomplete)',
    errors: {
      file_too_long: 'Files up to 20 minutes.',
      too_large: 'This piece is too large. Try a shorter file.',
      ip_files: 'You reached today’s 15 files. Come back tomorrow.',
      ip_minutes: 'You reached today’s 90 minutes. Come back tomorrow.',
      day_full: 'The free service is full for today. Try again tomorrow.',
      month_budget: 'The free service is paused for now. Please try again later.',
      low_balance: 'The free service is paused for now. Please try again later.',
      off: 'The free service is paused for now. Please try again later.',
      unavailable: 'Temporarily unavailable. Try again in a few minutes.',
      not_configured: 'Temporarily unavailable. Try again in a few minutes.',
      ip_busy: 'The server is busy. Try again in a few minutes.',
      server_busy: 'The server is busy. Try again in a few minutes.',
      runpod: 'Something went wrong. Try again.',
      failed: 'Something went wrong. Try again.',
      bad_audio: 'We could not read this file.',
      bad_request: 'We could not read this file.',
      decode: 'We could not open this file in this browser. Try mp3, m4a, wav or ogg, or update your browser.',
      empty: 'This recording is empty or too short.',
      network: 'Connection problem. Check your internet and try again.',
      timeout: 'This is taking too long. Try again.'
    }
  };

  // French (hakelim.com/kelim/tamlul/fr/): same keys as T
  var TFR = {
    preparing: 'Préparation de l’audio dans votre navigateur...',
    sending: 'Envoi...',
    queued: 'Réveil du serveur. Le premier fichier peut prendre jusqu’à une minute...',
    working: 'Transcription en cours...',
    part: 'Partie {i} sur {n}. ',
    waiting: 'En attente d’un serveur libre...',
    done: 'Terminé. Relisez le texte avant de l’utiliser.',
    noSpeech: 'Aucune parole n’a été trouvée dans ce fichier.',
    partial: 'La partie {i} sur {n} a échoué. {why} Le texte ci-dessous ne couvre que les parties terminées.',
    example: 'Exemple de transcription (votre propre texte apparaîtra ici)',
    result: 'Transcription',
    recording: 'Enregistrement',
    recStart: '🎙 Enregistrer maintenant',
    recStop: '⏹ Arrêter et transcrire ({t})',
    noRec: 'Ce navigateur ne peut pas enregistrer. Enregistrez avec l’application de votre téléphone et envoyez le fichier.',
    noMic: 'Autorisez l’accès au microphone pour enregistrer.',
    copy: 'Copier le texte',
    copied: 'Copié ✓',
    copyFail: 'Copie impossible. Sélectionnez le texte et copiez-le à la main.',
    longShare: 'Le texte est long, il a donc été copié. Collez-le dans votre conversation.',
    credit: 'Transcrit gratuitement sur hakelim.com/kelim/tamlul/fr/',
    open: 'Ouvrir',
    remove: 'Supprimer',
    incomplete: ' (incomplet)',
    errors: {
      file_too_long: 'Fichiers de 20 minutes au maximum.',
      too_large: 'Ce morceau est trop volumineux. Essayez un fichier plus court.',
      ip_files: 'Vous avez atteint les 15 fichiers du jour. Revenez demain.',
      ip_minutes: 'Vous avez atteint les 90 minutes du jour. Revenez demain.',
      day_full: 'Le service gratuit est complet pour aujourd’hui. Réessayez demain.',
      month_budget: 'Le service gratuit est en pause pour le moment. Réessayez plus tard.',
      low_balance: 'Le service gratuit est en pause pour le moment. Réessayez plus tard.',
      off: 'Le service gratuit est en pause pour le moment. Réessayez plus tard.',
      unavailable: 'Temporairement indisponible. Réessayez dans quelques minutes.',
      not_configured: 'Temporairement indisponible. Réessayez dans quelques minutes.',
      ip_busy: 'Le serveur est occupé. Réessayez dans quelques minutes.',
      server_busy: 'Le serveur est occupé. Réessayez dans quelques minutes.',
      runpod: 'Un problème est survenu. Réessayez.',
      failed: 'Un problème est survenu. Réessayez.',
      bad_audio: 'Nous n’avons pas pu lire ce fichier.',
      bad_request: 'Nous n’avons pas pu lire ce fichier.',
      decode: 'Nous n’avons pas pu ouvrir ce fichier dans ce navigateur. Essayez mp3, m4a, wav ou ogg, ou mettez votre navigateur à jour.',
      empty: 'Cet enregistrement est vide ou trop court.',
      network: 'Problème de connexion. Vérifiez votre internet et réessayez.',
      timeout: 'Cela prend trop de temps. Réessayez.'
    }
  };
  // Spanish (hakelim.com/kelim/tamlul/es/): same keys as T
  var TES = {
    preparing: 'Preparando el audio en su navegador...',
    sending: 'Subiendo...',
    queued: 'Iniciando el servidor. El primer archivo puede tardar hasta un minuto...',
    working: 'Transcribiendo...',
    part: 'Parte {i} de {n}. ',
    waiting: 'Esperando un servidor libre...',
    done: 'Listo. Revise el texto antes de usarlo.',
    noSpeech: 'No se encontró voz en este archivo.',
    partial: 'La parte {i} de {n} falló. {why} El texto de abajo incluye solo las partes terminadas.',
    example: 'Transcripción de ejemplo (aquí aparecerá su propio texto)',
    result: 'Transcripción',
    recording: 'Grabación',
    recStart: '🎙 Grabar ahora',
    recStop: '⏹ Detener y transcribir ({t})',
    noRec: 'Este navegador no puede grabar. Grabe con la aplicación de su celular y suba el archivo.',
    noMic: 'Permita el acceso al micrófono para grabar.',
    copy: 'Copiar texto',
    copied: 'Copiado ✓',
    copyFail: 'No se pudo copiar. Seleccione el texto y cópielo a mano.',
    longShare: 'El texto es largo, por eso se copió. Péguelo en su chat.',
    credit: 'Transcrito gratis en hakelim.com/kelim/tamlul/es/',
    open: 'Abrir',
    remove: 'Eliminar',
    incomplete: ' (incompleto)',
    errors: {
      file_too_long: 'Archivos de hasta 20 minutos.',
      too_large: 'Este fragmento es demasiado grande. Pruebe con un archivo más corto.',
      ip_files: 'Llegó al límite de 15 archivos de hoy. Vuelva mañana.',
      ip_minutes: 'Llegó al límite de 90 minutos de hoy. Vuelva mañana.',
      day_full: 'El servicio gratuito está completo por hoy. Inténtelo de nuevo mañana.',
      month_budget: 'El servicio gratuito está en pausa por ahora. Inténtelo más tarde.',
      low_balance: 'El servicio gratuito está en pausa por ahora. Inténtelo más tarde.',
      off: 'El servicio gratuito está en pausa por ahora. Inténtelo más tarde.',
      unavailable: 'No disponible temporalmente. Inténtelo de nuevo en unos minutos.',
      not_configured: 'No disponible temporalmente. Inténtelo de nuevo en unos minutos.',
      ip_busy: 'El servidor está ocupado. Inténtelo de nuevo en unos minutos.',
      server_busy: 'El servidor está ocupado. Inténtelo de nuevo en unos minutos.',
      runpod: 'Algo salió mal. Inténtelo de nuevo.',
      failed: 'Algo salió mal. Inténtelo de nuevo.',
      bad_audio: 'No pudimos leer este archivo.',
      bad_request: 'No pudimos leer este archivo.',
      decode: 'No pudimos abrir este archivo en este navegador. Pruebe con mp3, m4a, wav u ogg, o actualice su navegador.',
      empty: 'Esta grabación está vacía o es demasiado corta.',
      network: 'Problema de conexión. Revise su internet e inténtelo de nuevo.',
      timeout: 'Está tardando demasiado. Inténtelo de nuevo.'
    }
  };
  var FR = document.documentElement.lang === 'fr';
  if (FR) T = TFR;
  var ES = document.documentElement.lang.slice(0, 2) === 'es';
  if (ES) T = TES;

  var API = 'https://gilad-hub.gilad4049.workers.dev/tamlul-intl';
  var PIECE = 150, MAX_SEC = 1200, RATE = 16000, HKEY = 'kelim-tamlul-en', HMAX = 10, HBYTES = 400000;
  var $ = function (id) { return document.getElementById(id); };
  var pick = $('te-pick'), fileIn = $('te-file'), recBtn = $('te-rec'), langSel = $('te-lang'), status = $('te-status'),
    outBox = $('te-out'), title = $('te-name'), textEl = $('te-text'), stampsBox = $('te-stamps'), creditBox = $('te-credit'),
    histBox = $('te-history'), histList = $('te-hlist');
  var segs = [], name = '', isExample = false, busy = false;

  function ev(n, p) { if (window.kelimEv) window.kelimEv(n, p || {}); }
  function fill(s, o) { return s.replace(/\{(\w)\}/g, function (m, k) { return o[k]; }); }
  function say(t, spin) {
    status.hidden = !t;
    status.textContent = '';
    if (spin) { var s = document.createElement('span'); s.className = 'te-spin'; s.setAttribute('aria-hidden', 'true'); status.appendChild(s); }
    status.appendChild(document.createTextNode((spin ? ' ' : '') + t));
  }
  function why(code) { return T.errors[code] || T.errors.failed; }
  function lock(on) { busy = on; fileIn.disabled = on; recBtn.disabled = on; pick.classList.toggle('off', on); }
  function fail(code, text) { ev('tamlul_en_fail', { why: code }); say('⚠️ ' + (text || why(code))); lock(false); }
  function mmss(s) {
    s = Math.floor(s); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0');
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  // ---------- audio ----------
  function duration(blob) {
    return new Promise(function (res) {
      var a = document.createElement(/^video/.test(blob.type) ? 'video' : 'audio'), u = URL.createObjectURL(blob), done = false;
      var end = function (v) { if (!done) { done = true; URL.revokeObjectURL(u); res(v); } };
      a.preload = 'metadata';
      a.onloadedmetadata = function () {
        if (a.duration === Infinity) { a.currentTime = 1e7; a.ontimeupdate = function () { a.ontimeupdate = null; end(a.duration); }; }
        else end(a.duration);
      };
      a.onerror = function () { end(NaN); };
      setTimeout(function () { end(NaN); }, 8000);
      a.src = u;
    });
  }
  function context() {
    var Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    try { return new Off(1, 1, RATE); } catch (e) {}
    var Ctx = window.AudioContext || window.webkitAudioContext;
    try { return new Ctx({ sampleRate: RATE }); } catch (e) { return new Ctx(); }
  }
  // decode to 16 kHz mono Int16
  function decode(blob) {
    return blob.arrayBuffer().then(function (buf) {
      var ctx = context();
      return new Promise(function (res, rej) {
        var p = ctx.decodeAudioData(buf, res, rej);
        if (p && p.catch) p.catch(function () {}); // the failure is already reported through rej
      }).then(function (ab) {
        var chans = [], c, i, step = ab.sampleRate / RATE, total = Math.floor(ab.length / step), pcm = new Int16Array(total);
        for (c = 0; c < ab.numberOfChannels; c++) chans.push(ab.getChannelData(c));
        for (i = 0; i < total; i++) {
          var k = Math.floor(i * step), v = 0;
          for (c = 0; c < chans.length; c++) v += chans[c][k];
          v /= chans.length;
          pcm[i] = v < -1 ? -32768 : v > 1 ? 32767 : v * 32767;
        }
        if (ctx.close) ctx.close();
        return pcm;
      });
    });
  }
  function wav(pcm) {
    var b = new ArrayBuffer(44 + pcm.length * 2), v = new DataView(b),
      w = function (o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + pcm.length * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true);
    v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, pcm.length * 2, true);
    new Int16Array(b, 44).set(pcm);
    return new Blob([b], { type: 'audio/wav' });
  }
  // החתך נופל ברגע השקט ביותר ב-15 השניות שלפני סוף החלק, כדי לא לחתוך מילה באמצע (22.12.2026).
  function cutAt(pcm, end) {
    var win = 6400, step = 1600, best = end, low = Infinity;   // 0.4 ו-0.1 שניות ב-16kHz
    for (var p = end - win; p >= end - 240000; p -= step) {
      var sum = 0;
      for (var i = p; i < p + win; i++) sum += Math.abs(pcm[i]);
      if (sum < low) { low = sum; best = p + win / 2; }
    }
    return best;
  }
  function pieces(pcm) {
    var per = PIECE * RATE, out = [];
    for (var s = 0, e; s < pcm.length; s = e) {
      e = pcm.length - s > per ? cutAt(pcm, s + per) : pcm.length;
      out.push({ off: s / RATE, pcm: pcm.subarray(s, e) });
    }
    return out;
  }
  function b64(blob) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () { res(String(r.result).split(',')[1] || ''); };
      r.onerror = function () { rej(new Error('bad_audio')); };
      r.readAsDataURL(blob);
    });
  }

  // ---------- server ----------
  var warmAt = 0;
  function warm() {
    if (Date.now() - warmAt < 20000) return;
    warmAt = Date.now();
    fetch(API + '/warm', { method: 'POST' }).catch(function () {});
  }
  // time guard (27.12.2026): a server or filter that never answers must not leave the page transcribing forever
  var moved = 0;
  function upload(body) {   // XHR, not fetch: upload progress keeps a big file on a slow network alive
    return new Promise(function (res, rej) {
      var x = new XMLHttpRequest(), t0 = Date.now();
      var iv = setInterval(function () { if (Date.now() - Math.max(t0, moved) > 60000) { clearInterval(iv); rej(new Error('network')); x.abort(); } }, 2000);
      x.open('POST', API + '/run'); x.setRequestHeader('Content-Type', 'application/json');
      x.upload.onprogress = x.onprogress = function () { moved = Date.now(); };
      x.onload = function () { clearInterval(iv); try { res(JSON.parse(x.responseText)); } catch (e) { res({ error: 'unavailable' }); } };
      x.onerror = function () { clearInterval(iv); rej(new Error('network')); };
      x.send(body);
    });
  }
  function askStatus(token) {
    var ac = window.AbortController ? new AbortController() : null, t = ac && setTimeout(function () { ac.abort(); }, 20000);
    return fetch(API + '/status/' + token, ac ? { signal: ac.signal } : {}).then(function (r) { return r.json(); })
      .then(function (j) { clearTimeout(t); return j; }, function (e) { clearTimeout(t); throw e; });
  }
  function run(body, label) {
    var t0 = Date.now();
    return (function attempt() {
      return upload(body)
        .then(function (j) {
          if (j.token) return j.token;
          if ((j.error === 'ip_busy' || j.error === 'server_busy') && Date.now() - t0 < 300000) {
            say(label + T.waiting, true);
            return wait((j.retryAfter || 5) * 1000).then(attempt);
          }
          throw new Error(j.error || 'runpod');
        });
    })();
  }
  function poll(token, label) {
    var t0 = Date.now(), heard = t0, misses = 0;
    return new Promise(function (res, rej) {
      (function tick() {
        askStatus(token).then(function (j) {
          heard = Date.now(); misses = 0;
          if (j.status === 'COMPLETED') return res(j.segments || []);
          if (j.status === 'FAILED' || j.status === 'CANCELLED' || j.status === 'TIMED_OUT' || j.error) return rej(new Error('failed'));
          say(label + (j.status === 'IN_QUEUE' ? T.queued : T.working), true);
          if (Date.now() - t0 > 20 * 60e3) return rej(new Error('timeout'));
          setTimeout(tick, Date.now() - t0 < 120e3 ? 1500 : 3000);
        }).catch(function () {   // a minute and a half without an answer: stop and show an error
          if (Date.now() - t0 > 20 * 60e3 || (++misses >= 3 && Date.now() - heard > 90e3)) rej(new Error('network')); else setTimeout(tick, 5000);
        });
      })();
    });
  }
  function newId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
  }

  function go(blob, label) {
    if (busy) return;
    lock(true);
    say(T.preparing, true);
    warm();
    var lang = langSel.value, fileId = newId(), found = [], list = [], done = 0, secs = 0;
    duration(blob).then(function (sec) {
      if (sec > MAX_SEC + 1) throw new Error('file_too_long');
      return decode(blob).catch(function () { throw new Error('decode'); });
    }).then(function (pcm) {
      secs = pcm.length / RATE;
      if (secs > MAX_SEC + 1) throw new Error('file_too_long');
      if (secs < 0.3) throw new Error('empty');
      list = pieces(pcm.subarray(0, MAX_SEC * RATE));
      ev('tamlul_en_start', { minutes: Math.ceil(secs / 60), lang: lang || 'auto' });
      return list.reduce(function (chain, p, i) {
        return chain.then(function () {
          var pre = list.length > 1 ? fill(T.part, { i: i + 1, n: list.length }) : '';
          say(pre + T.sending, true);
          return b64(wav(p.pcm)).then(function (data) {
            return run(JSON.stringify({ b64: data, file: fileId, lang: lang || undefined }), pre);
          }).then(function (token) { return poll(token, pre); }).then(function (got) {
            got.forEach(function (s) {
              var t = String(s.text || '').trim();
              if (t) found.push({ start: p.off + s.start, end: p.off + s.end, text: t });
            });
            done++;
            if (found.length) show(found, label, false);
          });
        });
      }, Promise.resolve());
    }).then(function () {
      if (!found.length) return fail('no_speech', T.noSpeech);
      remember(found, label, false);
      say(T.done);
      lock(false);
      if (window.toolUsed) window.toolUsed('tamlul_en', { action: 'transcribe', minutes: Math.ceil(secs / 60) });
    }).catch(function (e) {
      var code = T.errors[e && e.message] ? e.message : 'failed';
      if (found.length) {
        remember(found, label, true);
        return fail(code, fill(T.partial, { i: done + 1, n: list.length, why: why(code) }));
      }
      fail(code);
    });
  }

  // ---------- result ----------
  function paragraphs() {
    var paras = [], cur = [], prevEnd = 0;
    segs.forEach(function (s) {
      if (cur.length && (s.start - prevEnd > 2 || cur.length >= 6)) { paras.push(cur); cur = []; }
      cur.push(s); prevEnd = s.end;
    });
    if (cur.length) paras.push(cur);
    return paras.map(function (p) {
      return (stampsBox.checked ? '[' + mmss(p[0].start) + '] ' : '') + p.map(function (s) { return s.text; }).join(' ');
    });
  }
  function render() {
    textEl.textContent = '';
    paragraphs().forEach(function (t) {
      var el = document.createElement('p');
      el.dir = 'auto';
      el.textContent = t;
      textEl.appendChild(el);
    });
  }
  function show(list, label, example) {
    segs = list; name = label; isExample = example;
    title.textContent = example ? T.example : label || T.result;
    outBox.hidden = false;
    render();
  }
  function plain() { return paragraphs().join('\n\n') + (creditBox.checked ? '\n\n' + T.credit : ''); }
  function stamp(s) {
    var ms = Math.max(0, Math.round(s * 1000)), p = function (n, l) { return String(n).padStart(l || 2, '0'); };
    return p(Math.floor(ms / 3600000)) + ':' + p(Math.floor(ms % 3600000 / 60000)) + ':' + p(Math.floor(ms % 60000 / 1000)) + ',' + p(ms % 1000, 3);
  }
  function wrap(text) {
    var lines = [''];
    text.split(/\s+/).forEach(function (w) {
      var i = lines.length - 1;
      if (lines[i] && (lines[i] + ' ' + w).length > 42) lines.push(w);
      else lines[i] += (lines[i] ? ' ' : '') + w;
    });
    return lines.join('\r\n');
  }
  function srt() {
    return segs.map(function (s, i) {
      return (i + 1) + '\r\n' + stamp(s.start) + ' --> ' + stamp(s.end) + '\r\n' + wrap(s.text) + '\r\n';
    }).join('\r\n');
  }
  function download(content, ext) {
    var base = (isExample ? 'example' : name.replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[\\/:*?"<>|]+/g, ' ').trim()) || 'transcript';
    var a = document.createElement('a'), u = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
    a.href = u; a.download = base + '.' + ext;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
    ev('tamlul_en_export', { how: ext, example: isExample });
  }
  function copy(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t);
    return Promise.reject(new Error('clipboard'));
  }
  $('te-copy').addEventListener('click', function () {
    var b = this;
    copy(plain()).then(function () {
      b.textContent = T.copied;
      setTimeout(function () { b.textContent = T.copy; }, 1800);
      ev('tamlul_en_export', { how: 'copy', example: isExample });
    }, function () { say(T.copyFail); });
  });
  function whatsapp(t) {
    var url = 'https://wa.me/';
    if (t.length > 1800) { copy(t).then(function () { say(T.longShare); }, function () { say(T.copyFail); }); }
    else url += '?text=' + encodeURIComponent(t);
    window.open(url, '_blank', 'noopener');
  }
  $('te-share').addEventListener('click', function () {
    var t = plain();
    ev('tamlul_en_export', { how: 'share', example: isExample });
    if (navigator.share) navigator.share({ text: t }).catch(function (e) { if (!e || e.name !== 'AbortError') whatsapp(t); });
    else whatsapp(t);
  });
  $('te-txt').addEventListener('click', function () { download(plain(), 'txt'); });
  $('te-srt').addEventListener('click', function () { download(srt(), 'srt'); });
  stampsBox.addEventListener('change', render);

  // ---------- history (this browser only) ----------
  function history() {
    try { var a = JSON.parse(localStorage.getItem(HKEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function store(list) {
    list = list.slice(0, HMAX);
    while (list.length > 1 && JSON.stringify(list).length > HBYTES) list.pop();
    try { localStorage.setItem(HKEY, JSON.stringify(list)); } catch (e) {}
    drawHistory();
  }
  function remember(found, label, partial) {
    var list = history();
    list.unshift({ n: label, d: Date.now(), p: partial ? 1 : 0, s: found.map(function (x) { return [x.start, x.end, x.text]; }) });
    store(list);
  }
  function drawHistory() {
    var list = history();
    histBox.hidden = !list.length;
    histList.textContent = '';
    list.forEach(function (h, i) {
      var li = document.createElement('li'), label = document.createElement('span'), o = document.createElement('button'), x = document.createElement('button');
      label.textContent = h.n + ' · ' + new Date(h.d).toLocaleDateString(ES ? 'es-419' : FR ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short' }) + (h.p ? T.incomplete : '');
      o.type = x.type = 'button';
      o.className = x.className = 'btn btn-line btn-sm';
      o.textContent = T.open; x.textContent = T.remove;
      o.addEventListener('click', function () {
        if (busy) return;
        show((h.s || []).map(function (s) { return { start: s[0], end: s[1], text: s[2] }; }), h.n, false);
        say('');
        outBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      x.addEventListener('click', function () { var l = history(); l.splice(i, 1); store(l); });
      li.appendChild(label); li.appendChild(o); li.appendChild(x);
      histList.appendChild(li);
    });
  }
  $('te-hclear').addEventListener('click', function () {
    try { localStorage.removeItem(HKEY); } catch (e) {}
    drawHistory();
  });

  // ---------- input ----------
  fileIn.addEventListener('click', warm);
  fileIn.addEventListener('change', function () {
    var f = fileIn.files && fileIn.files[0];
    if (f) go(f, f.name);
    fileIn.value = '';
  });
  ['dragenter', 'dragover'].forEach(function (n) {
    pick.addEventListener(n, function (e) { e.preventDefault(); if (!busy) { pick.classList.add('over'); warm(); } });
  });
  pick.addEventListener('dragleave', function (e) { if (!pick.contains(e.relatedTarget)) pick.classList.remove('over'); });
  pick.addEventListener('drop', function (e) {
    e.preventDefault();
    pick.classList.remove('over');
    var f = e.dataTransfer && e.dataTransfer.files[0];
    if (f) go(f, f.name);
  });
  // a file dropped next to the box must not replace the page
  ['dragover', 'drop'].forEach(function (n) { window.addEventListener(n, function (e) { e.preventDefault(); }); });

  var rec = null;
  recBtn.addEventListener('click', function () {
    if (rec && rec.state === 'recording') { rec.stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) return say('⚠️ ' + T.noRec);
    warm();
    recBtn.disabled = true;
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var chunks = [], t0 = Date.now(), timer, r = new MediaRecorder(stream);
      rec = r;
      r.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
      r.onstop = function () {
        stream.getTracks().forEach(function (t) { t.stop(); });
        clearInterval(timer);
        recBtn.textContent = T.recStart;
        recBtn.classList.remove('on');
        fileIn.disabled = false;
        go(new Blob(chunks, { type: r.mimeType || 'audio/webm' }), T.recording);
      };
      r.start(1000);
      recBtn.disabled = false;
      fileIn.disabled = true;
      recBtn.classList.add('on');
      recBtn.textContent = fill(T.recStop, { t: '0:00' });
      timer = setInterval(function () {
        var s = (Date.now() - t0) / 1000;
        recBtn.textContent = fill(T.recStop, { t: mmss(s) });
        if (s < 180) warm();
        if (s >= MAX_SEC - 1) r.stop();
      }, 500);
    }).catch(function () { recBtn.disabled = false; say('⚠️ ' + T.noMic); });
  });

  // the example written in the page becomes a working result, so every button can be tried before uploading
  var sample = Array.prototype.map.call(textEl.querySelectorAll('[data-s]'), function (el) {
    return { start: +el.getAttribute('data-s'), end: +el.getAttribute('data-e'), text: el.textContent.trim() };
  });
  if (sample.length) show(sample, '', true);
  drawHistory();
})();
