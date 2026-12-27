// תמלול מהטלפון (T-1) – הכלים של גילעד רחמים.
// הקובץ נשלח ל-Worker (gilad-hub), שמעביר לענן (RunPod, מודל עברית של ivrit.ai) ומחזיר טקסט. המפתח לא בדפדפן.
// קובץ קטן נשלח כמו שהוא; קובץ גדול נחתך בטלפון לחלקים של 2.5 דקות (WAV 16kHz) שרצים במקביל.
// תקרה יומית לכל כתובת נאכפת ב-Worker (כתובה בדף, גילעד 14.12.2026). אחרי 60 דקות בחודש: קופסה עם "להמשיך לתמלל" בלחיצה אחת + ווטסאפ באהבה.
(function () {
  'use strict';
  var API = 'https://gilad-hub.gilad4049.workers.dev/tamlul';
  var LIMIT_MSG = 'Вы достигли дневного лимита страницы: 5 часов записи в день. Продолжить можно прямо сейчас <a class="gold" href="https://t.me/GiladTimlulBot" target="_blank" rel="noopener">в боте в Telegram</a>: 5 часов записи в день, а для партнёров без личного дневного лимита. Или попробуйте завтра.';
  var RAW_MAX = 6.8e6, PIECE = 150, FREE_SEC = 3600;
  var $ = function (id) { return document.getElementById(id); };
  var root = $('tamlul');
  if (!root) return;
  // באנדרואיד "רשמקול" בחלון הבחירה פותח הקלטה חדשה (התנהגות של המערכת), ולכן מסבירים איפה הקבצים.
  if (/Android/i.test(navigator.userAgent) && $('tl-andr')) $('tl-andr').hidden = false;
  var fileIn = $('tl-file'), recBtn = $('tl-rec'), status = $('tl-status'), outBox = $('tl-out'), textEl = $('tl-text'), quotaEl = $('tl-quota');

  // ---------- מכסה ----------
  function month() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1); }
  function q() { var o = {}; try { o = JSON.parse(localStorage.getItem('kelim-tamlul') || '{}'); } catch (e) {} if (o.m !== month()) o = { m: month(), used: 0, free: o.free }; return o; }
  function save(o) { try { localStorage.setItem('kelim-tamlul', JSON.stringify(o)); } catch (e) {} }
  function showQuota() {
    var o = q();
    quotaEl.innerHTML = o.free ? 'Продолжаем. Удачи 💛' : 'Бесплатная расшифровка, до 5 часов записи в день 💛';
  }
  root.addEventListener('click', function (e) {
    if (e.target.closest('[data-unlimited]')) {
      e.preventDefault();
      var o = q(); o.free = true; save(o); showQuota();
      $('tl-limit').hidden = true;
      if (window.kelimEv) window.kelimEv('tamlul_unlimited', {});
      if (pending) { var pb = pending; pending = null; if (pb.many) goMany(pb.many); else go(pb[0], pb[1]); }   // ממשיכים מיד את ההקלטה שנעצרה
    }
  });
  showQuota();

  function say(t, busy) { status.hidden = false; status.innerHTML = (busy ? '<span class="spin" aria-hidden="true"></span> ' : '') + t; }
  function fail(t) { if (window.kelimEv) window.kelimEv('tamlul_fail', { why: String(t).slice(0, 80) }); say('⚠️ ' + t); fileIn.disabled = false; recBtn.disabled = false; }

  // ---------- אורך ההקלטה ----------
  function duration(blob) {
    return new Promise(function (res) {
      var a = document.createElement(/video/.test(blob.type) ? 'video' : 'audio'), u = URL.createObjectURL(blob), done = false;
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
  function b64(blob) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () { res(String(r.result).split(',')[1] || ''); };
      r.onerror = rej;
      r.readAsDataURL(blob);
    });
  }
  // פענוח ל-16kHz מונו (Int16)
  function decode(blob) {
    return blob.arrayBuffer().then(function (buf) {
      var Ctx = window.AudioContext || window.webkitAudioContext, ctx;
      try { ctx = new Ctx({ sampleRate: 16000 }); } catch (e) { ctx = new Ctx(); }
      return new Promise(function (res, rej) { ctx.decodeAudioData(buf, res, rej); }).then(function (ab) {
        var rate = ab.sampleRate, n = ab.length, ch0 = ab.getChannelData(0), ch1 = ab.numberOfChannels > 1 ? ab.getChannelData(1) : null;
        var step = rate / 16000, total = Math.floor(n / step), pcm = new Int16Array(total);
        for (var i = 0; i < total; i++) {
          var k = Math.floor(i * step), v = ch1 ? (ch0[k] + ch1[k]) / 2 : ch0[k];
          pcm[i] = v < -1 ? -32768 : v > 1 ? 32767 : v * 32767;
        }
        if (ctx.close) ctx.close();
        return pcm;
      });
    });
  }
  // חיתוך לחלקי WAV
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
    var per = PIECE * 16000, outp = [];
    for (var s = 0, e; s < pcm.length; s = e) {
      e = pcm.length - s > per ? cutAt(pcm, s + per) : pcm.length;
      outp.push({ off: s / 16000, blob: wav(pcm.subarray(s, e)) });
    }
    return outp;
  }
  function wav(pcm) {
    var b = new ArrayBuffer(44 + pcm.length * 2), v = new DataView(b), w = function (o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + pcm.length * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, pcm.length * 2, true);
    new Int16Array(b, 44).set(pcm);
    return new Blob([b], { type: 'audio/wav' });
  }

  // ---------- חימום השרת בענן (13.11.2026, גילעד: "חייב שהתמלול יהיה מהיר יותר") ----------
  // נמדד: שרת כבוי = 20–30 שניות של התנעה לפני כל תמלול; שרת דולק = הקלטה של 10 שניות חוזרת ב-2 שניות.
  // לכן כשרואים כוונה (לחיצה על "להקליט" או על בחירת קובץ) מעירים את השרת מראש, והוא מוכן כשהקובץ מגיע.
  // /tamlul/warm לא נספר במכסה היומית. עד שהנתיב קיים ב-Worker: חימום אחד בהקלטה שקטה קצרה דרך /run.
  var warmAt = 0, warmRoute = true, warmFallback = false;
  function warm() {
    if (Date.now() - warmAt < 20000) return;
    warmAt = Date.now();
    if (warmRoute) {
      fetch(API + '/warm', { method: 'POST' }).then(function (r) {
        if (r.status === 404) { warmRoute = false; warmAt = 0; warm(); }
      }).catch(function () {});
      return;
    }
    if (warmFallback) return;   // בלי הנתיב: רק פעם אחת בביקור, כדי לא לאכול מהמכסה
    warmFallback = true;
    b64(wav(new Int16Array(8000))).then(function (data) {
      return fetch(API + '/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ b64: data, lang: 'he' }) });
    }).catch(function () {});
  }
  fileIn.addEventListener('click', warm);   // גם לחיצה על התווית "לבחור קובץ" מגיעה לכאן

  // ---------- שליחה לענן ----------
  // שומר זמן (27.12.2026): שרת או סינון שלא עונים לא ישאירו את הדף ב"מתמלל" לנצח
  var moved = 0;
  function upload(body) {   // XHR ולא fetch: רואים שההעלאה מתקדמת, וכך קובץ גדול ברשת איטית לא נקטע
    return new Promise(function (res, rej) {
      var x = new XMLHttpRequest(), t0 = Date.now();
      var iv = setInterval(function () { if (Date.now() - Math.max(t0, moved) > 60000) { clearInterval(iv); rej(new Error('net')); x.abort(); } }, 2000);
      x.open('POST', API + '/run'); x.setRequestHeader('Content-Type', 'application/json');
      x.upload.onprogress = x.onprogress = function () { moved = Date.now(); };
      x.onload = function () { clearInterval(iv); if (x.status === 429) return rej(new Error('limit')); try { res(JSON.parse(x.responseText)); } catch (e) { rej(new Error('net')); } };
      x.onerror = function () { clearInterval(iv); rej(new Error('net')); };
      x.send(body);
    });
  }
  function askStatus(token) {
    var ac = window.AbortController ? new AbortController() : null, t = ac && setTimeout(function () { ac.abort(); }, 20000);
    return fetch(API + '/status/' + token, ac ? { signal: ac.signal } : {}).then(function (r) { return r.json(); })
      .then(function (j) { clearTimeout(t); return j; }, function (e) { clearTimeout(t); throw e; });
  }
  function run(blob, lang, words, sec) {   // sec: אורך קובץ שנשלח כמו שהוא, לחשבון 5 השעות בשרת
    return b64(blob).then(function (data) {
      return upload(JSON.stringify({ b64: data, lang: lang, words: words || undefined, sec: sec > 0 && isFinite(sec) ? Math.round(sec) : undefined }));
    }).then(function (j) { if (!j.token) throw new Error(j.error || 'run'); return j.token; });
  }
  function poll(token, onState) {
    var t0 = Date.now(), heard = t0, misses = 0;
    return new Promise(function (res, rej) {
      (function tick() {
        askStatus(token).then(function (j) {
          heard = Date.now(); misses = 0;
          if (j.status === 'COMPLETED') return res(j.segments || []);
          if (j.status === 'FAILED' || j.status === 'CANCELLED' || j.error) return rej(new Error('failed'));
          onState(j.status);
          if (Date.now() - t0 > 20 * 60e3) return rej(new Error('timeout'));
          setTimeout(tick, Date.now() - t0 < 120e3 ? 1500 : 3000);   // בהתחלה בודקים כל שנייה וחצי: תמלול קצר חוזר תוך שניות
        }).catch(function () {   // דקה וחצי בלי תשובה: מפסיקים ומציגים שגיאה
          if (Date.now() - t0 > 20 * 60e3 || (++misses >= 3 && Date.now() - heard > 90e3)) rej(new Error('net')); else setTimeout(tick, 5000);
        });
      })();
    });
  }

  function mmss(s) { s = Math.round(s); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); }
  var last = [];
  function parasOf(segs, stamps) {
    var paras = [], cur = [], prevEnd = 0;
    segs.forEach(function (s) {
      if (cur.length && (s.start - prevEnd > 2 || cur.length >= 6 || s.spk !== cur[0].spk)) { paras.push(cur); cur = []; }
      cur.push(s); prevEnd = s.end;
    });
    if (cur.length) paras.push(cur);
    return paras.map(function (p) {
      return (stamps ? '[' + mmss(p[0].start) + '] ' : '') + (p[0].spk ? 'Говорящий ' + p[0].spk + ': ' : '') + p.map(function (s) { return s.text; }).join(' ');
    });
  }
  function render() {
    textEl.innerHTML = '';
    parasOf(last, $('tl-stamps').checked).forEach(function (t) {
      var p = document.createElement('p'); p.textContent = t; textEl.appendChild(p);
    });
  }
  function plain() { return Array.prototype.map.call(textEl.querySelectorAll('p'), function (p) { return p.textContent; }).join('\n\n'); }
  $('tl-stamps').addEventListener('change', render);

  // ---------- חלוקה לפי דוברים (28.11.2026): רצה בדפדפן, ב-/assets/tamlul-dovrim.js. רק בדפים שיש בהם התיבה #tl-spk ----------
  var spkBox = $('tl-spk'), spkN = $('tl-spk-n'), spkNote = $('tl-spk-status'), spkWorker = null;
  function spkOn() { return !!(spkBox && spkBox.checked && window.Worker); }
  function spkSay(t, busy) {
    if (!spkNote) return;
    spkNote.hidden = !t; spkNote.innerHTML = t ? (busy ? '<span class="spin" aria-hidden="true"></span> ' : '') + t : '';
  }
  function spkStop() { if (spkWorker) spkWorker.terminate(); spkWorker = null; spkSay(''); }
  function spkStart() {   // מתחילים להוריד את המודל כבר בזמן התמלול
    try {
      spkWorker = new Worker('/assets/tamlul-dovrim.js?v=2', { type: 'module' });
      spkWorker.onerror = function () { this.broken = true; };
      spkWorker.postMessage({ type: 'load' });
    } catch (e) { spkWorker = null; }
  }
  if (spkBox && spkN) {
    spkBox.addEventListener('change', function () { spkN.disabled = !spkBox.checked; });
    spkN.disabled = !spkBox.checked;
  }
  function speakers(pcmReady, segs) {
    var w = spkWorker, k = Number(spkN && spkN.value) || 2, quiet = null;
    var alive = function () { clearTimeout(quiet); quiet = setTimeout(function () { failed('stall'); }, 150000); };
    var failed = function (why) {
      clearTimeout(quiet);
      if (w !== spkWorker) return;
      spkStop();
      spkSay('⚠️ Не удалось разделить по говорящим на этом устройстве, поэтому показана обычная расшифровка. Попробуйте ещё раз с компьютера или с файлом покороче.');
      if (window.kelimEv) window.kelimEv('tamlul_speakers_fail', { why: String(why && why.message || why).slice(0, 80) });
    };
    if (!w || w.broken) return failed('worker');
    spkSay('Готовлю разделение по говорящим (в первый раз скачивается около 40 МБ)…', true);
    w.onerror = function () { failed('load'); };
    alive();
    w.onmessage = function (ev) {
      var m = ev.data || {};
      if (w !== spkWorker) return clearTimeout(quiet);
      alive();
      if (m.type === 'progress') {
        spkSay('Разделяю по говорящим на вашем устройстве: ' + Math.round(m.p * 100) + '%. Для длинной записи это может занять много минут. Расшифровка уже готова ниже, не закрывайте страницу.', true);
      } else if (m.type === 'done') {
        clearTimeout(quiet); w.terminate(); spkWorker = null;
        if (!m.turns || !m.turns.length) return spkSay('⚠️ Не удалось разделить по говорящим, поэтому показана обычная расшифровка.');
        if (m.voices < 2) spkSay('В записи распознан только один голос, поэтому разделения по говорящим нет.');
        else {
          last = m.turns; render();
          spkSay('✓ Разделение по говорящим готово (' + m.voices + ' говорящих). Оно автоматическое, и в нём возможны ошибки.');
        }
        if (window.kelimEv) window.kelimEv('tamlul_speakers', { voices: m.voices, asked: k });
      } else if (m.type === 'error') failed(m.error);
    };
    pcmReady.then(function (pcm) {
      if (w !== spkWorker) return;
      w.postMessage({ type: 'run', pcm: pcm, segs: segs, speakers: k }, [pcm.buffer]);
    }).catch(failed);
  }

  var pending = null;
  function go(blob, name) {
    try { if (window.tlOnFile) window.tlOnFile(blob, name); } catch (e) {}
    if (window.kelimEv) window.kelimEv('tamlul_file', { kb: Math.round(blob.size / 1024), type: blob.type || '' });
    var lang = $('tl-lang').value;
    fileIn.disabled = true; recBtn.disabled = true; outBox.hidden = true;
    var spk = spkOn(), dead = false;   // dead: אחרי שגיאה, חלקים אחרים שעוד רצים לא ידרסו את ההודעה
    spkStop();
    say('Проверяю запись…', true);
    duration(blob).then(function (sec) {
      var o = q();
      var need = isFinite(sec) ? sec : blob.size / 16000;
      if (!o.free && o.used + need > FREE_SEC) {
        pending = [blob, name];
        $('tl-limit').hidden = false; $('tl-limit').scrollIntoView({ behavior: 'smooth', block: 'center' });
        return fail('В этом месяце уже больше 60 минут. Нажмите «Продолжить расшифровку», и она продолжится.');
      }
      var small = blob.size <= RAW_MAX && (!isFinite(sec) || sec <= 40 * 60);
      if (spk) spkStart();
      var kept = null;   // הפענוח של קובץ גדול משמש גם לחלוקה לפי דוברים
      var prep = small ? Promise.resolve([{ off: 0, blob: blob, sec: sec }]) : (say('Готовлю запись (большой файл делится на части)…', true), decode(blob).then(function (pcm) {
        if (spk) kept = pcm;
        return pieces(pcm);
      }));
      return prep.then(function (list) {
        var done = 0, all = [];
        say(list.length > 1 ? 'Отправляю в облако: ' + list.length + ' частей…' : 'Отправляю в облако…', true);
        return Promise.all(list.map(function (p) {
          return run(p.blob, lang, spk, p.sec).then(function (tok) {
            return poll(tok, function (st) {
              if (!dead) say((st === 'IN_QUEUE' ? 'В очереди в облаке. В первый раз запуск может занять одну-две минуты…' : 'Расшифровываю…') + (list.length > 1 ? ' (' + done + ' из ' + list.length + ' частей готово)' : ''), true);
            });
          }).then(function (segs) {
            done++;
            segs.forEach(function (s) {
              var o = { start: s.start + p.off, end: s.end + p.off, text: s.text };
              if (spk) { o.words = s.words; o.off = p.off; }
              all.push(o);
            });
          });
        })).then(function () {
          all.sort(function (a, b) { return a.start - b.start; });
          last = all.filter(function (s) { return s.text; });
          if (!last.length) { spkStop(); return fail('В записи не слышно речи. Попробуйте другой файл.'); }
          var o2 = q(); o2.used += need; save(o2); showQuota();
          render();
          outBox.hidden = false; status.hidden = true;
          fileIn.disabled = false; recBtn.disabled = false;
          $('tl-name').textContent = name || 'Расшифровка';
          outBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
          if (window.toolUsed) window.toolUsed('tamlul', { minutes: Math.round(need / 60), lang: lang || 'auto', pieces: list.length });
          if (spk) speakers(kept ? Promise.resolve(kept) : decode(blob), last);
        });
      });
    }).catch(function (e) {
      var m = String(e && e.message || e);
      spkStop(); dead = true;
      fail(m === 'limit' ? LIMIT_MSG
        : m === 'net' ? 'Не удалось связаться с сервером расшифровки, или он не ответил вовремя. Попробуйте ещё раз чуть позже. Если это повторяется, вероятно, ваш интернет-фильтр блокирует расшифровку.'
        : /decode|EncodingError|Unable/i.test(m) ? 'Не получилось открыть файл на телефоне. Попробуйте другой аудиофайл (mp3, m4a, ogg).'
        : 'Что-то пошло не так по дороге в облако. Попробуйте ещё раз через минуту. Если повторится, напишите мне в WhatsApp.');
    });
  }

  // ---------- כמה קבצים יחד (14.12.2026): עד 3 מתומללים במקביל, השאר מחכים; לכל קובץ שורה, העתקה ווורד משלו ----------
  var MANY = 3, multiBox = $('tl-multi'), rows = [], decodeChain = Promise.resolve();
  function decodeOne(blob) {   // פענוח קובץ גדול אחד בכל פעם, כדי לא לפוצץ את הזיכרון בטלפון
    var p = decodeChain.then(function () { return decode(blob); });
    decodeChain = p.catch(function () {});
    return p;
  }
  function textOf(r) { return parasOf(r.segs, $('tl-stamps-m').checked).join('\n\n'); }
  function footLine() { return 'Расшифровано инструментом «Инструменты Гилада Рахамима» · hakelim.com/kelim/tamlul/'; }
  function saveDoc(title, paras, how) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(docx(title, paras, footLine()));
    a.download = title.replace(/[\/:*?"<>|]/g, '') + ' - расшифровка.docx';
    document.body.appendChild(a); a.click(); a.remove();
    if (how !== false && window.kelimEv) window.kelimEv('tamlul_export', { how: how || 'word' });
  }
  function rowSay(r, t, busy) { r.state.innerHTML = (busy ? '<span class="spin" aria-hidden="true"></span> ' : '') + t; }
  function fileJob(r, lang) {
    var blob = r.file;
    r.acts.hidden = true; r.more.hidden = true; r.retry.hidden = true;
    rowSay(r, 'Готовлю…', true);
    if (window.kelimEv) window.kelimEv('tamlul_file', { kb: Math.round(blob.size / 1024), type: blob.type || '', multi: 1 });
    return duration(blob).then(function (sec) {
      var need = isFinite(sec) ? sec : blob.size / 16000;
      var small = blob.size <= RAW_MAX && (!isFinite(sec) || sec <= 40 * 60);
      var prep = small ? Promise.resolve([{ off: 0, blob: blob, sec: sec }]) : decodeOne(blob).then(pieces);
      return prep.then(function (list) {
        var done = 0, all = [], dead = false;
        rowSay(r, 'Отправляю в облако…', true);
        return Promise.all(list.map(function (p) {
          return run(p.blob, lang, false, p.sec).then(function (tok) {
            return poll(tok, function (st) {
              if (!dead) rowSay(r, (st === 'IN_QUEUE' ? 'В очереди в облаке…' : 'Расшифровываю…') + (list.length > 1 ? ' (' + done + ' из ' + list.length + ' частей готово)' : ''), true);
            });
          }).then(function (segs) {
            done++;
            segs.forEach(function (s) { all.push({ start: s.start + p.off, end: s.end + p.off, text: s.text }); });
          }).catch(function (e) { dead = true; throw e; });
        })).then(function () {
          all.sort(function (a, b) { return a.start - b.start; });
          r.segs = all.filter(function (s) { return s.text; });
          if (!r.segs.length) { r.retry.hidden = false; return rowSay(r, '⚠️ В записи не слышно речи.'); }
          var o = q(); o.used += need; save(o); showQuota();
          rowSay(r, '✓ Готово');
          r.text.textContent = textOf(r);
          r.acts.hidden = false; r.more.hidden = false;
          if (window.toolUsed) window.toolUsed('tamlul', { minutes: Math.round(need / 60), lang: lang || 'auto', pieces: list.length });
        });
      });
    }).catch(function (e) {
      var m = String(e && e.message || e);
      if (window.kelimEv) window.kelimEv('tamlul_fail', { why: m.slice(0, 80) });
      r.retry.hidden = false;
      rowSay(r, m === 'limit' ? '⚠️ ' + LIMIT_MSG
        : m === 'net' ? '⚠️ Не удалось связаться с сервером расшифровки, или он не ответил вовремя. Попробуйте ещё раз чуть позже. Если это повторяется, вероятно, ваш интернет-фильтр блокирует расшифровку.'
        : /decode|EncodingError|Unable/i.test(m) ? '⚠️ Не получилось открыть файл. Попробуйте другой аудиофайл (mp3, m4a, ogg).'
        : '⚠️ Что-то пошло не так по дороге в облако. Попробуйте ещё раз.');
    });
  }
  var waiting = [], active = 0;
  function pump() {
    while (active < MANY && waiting.length) {
      var r = waiting.shift(); active++;
      fileJob(r, $('tl-lang').value).then(function () { active--; pump(); });
    }
    var busy = active > 0 || waiting.length > 0;
    fileIn.disabled = busy; recBtn.disabled = busy;
    $('tl-all').hidden = $('tl-each').hidden = busy || rows.filter(function (r) { return r.segs && r.segs.length; }).length < 2;
    if ($('tl-each').hidden) $('tl-each-note').hidden = true;
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function makeRow(file) {
    var r = { file: file, name: file.name.replace(/\.[^.]+$/, ''), segs: null };
    var box = el('div', 'tl-row');
    var copy = el('button', 'btn btn-gold btn-sm', 'Копировать'), word = el('button', 'btn btn-line btn-sm', 'Сохранить в Word');
    copy.type = word.type = 'button';
    r.state = el('p', 'tl-state'); r.acts = el('div', 'tl-acts'); r.more = el('details'); r.text = el('div', 'tl-rowtext');
    r.retry = el('button', 'btn btn-line btn-sm', 'Попробовать снова'); r.retry.type = 'button';
    r.acts.hidden = r.more.hidden = r.retry.hidden = true;
    r.more.appendChild(el('summary', '', 'Показать текст')); r.more.appendChild(r.text);
    r.acts.appendChild(copy); r.acts.appendChild(word);
    [el('h4', '', r.name), r.state, r.acts, r.more, r.retry].forEach(function (x) { box.appendChild(x); });
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText(textOf(r)).then(function () { copy.textContent = 'Скопировано ✓'; setTimeout(function () { copy.textContent = 'Копировать'; }, 2000); });
    });
    word.addEventListener('click', function () { saveDoc(r.name, textOf(r).split('\n\n')); });
    r.retry.addEventListener('click', function () { rowSay(r, 'Ждёт в очереди…'); r.retry.hidden = true; waiting.push(r); pump(); });
    $('tl-rows').appendChild(box);
    rowSay(r, 'Ждёт в очереди…');
    return r;
  }
  function goMany(files) {
    spkStop(); outBox.hidden = true; status.hidden = true;
    fileIn.disabled = true; recBtn.disabled = true;
    Promise.all(files.map(duration)).then(function (secs) {
      var total = secs.reduce(function (sum, s, i) { return sum + (isFinite(s) ? s : files[i].size / 16000); }, 0), o = q();
      if (!o.free && o.used + total > FREE_SEC) {
        pending = { many: files };
        $('tl-limit').hidden = false; $('tl-limit').scrollIntoView({ behavior: 'smooth', block: 'center' });
        return fail('Вместе это больше 60 минут за месяц. Нажмите «Продолжить расшифровку», и она продолжится.');
      }
      $('tl-rows').textContent = ''; multiBox.hidden = false;
      $('tl-spk-many').hidden = !spkOn();
      rows = files.map(makeRow);
      waiting = rows.slice();
      pump();
      multiBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
  if (multiBox) {
    $('tl-stamps-m').addEventListener('change', function () { rows.forEach(function (r) { if (r.segs) r.text.textContent = textOf(r); }); });
    $('tl-all').addEventListener('click', function () {
      var paras = [];
      rows.forEach(function (r) { if (r.segs && r.segs.length) paras = paras.concat(['— ' + r.name + ' —'], textOf(r).split('\n\n')); });
      saveDoc('Все расшифровки', paras);
    });
    $('tl-each').addEventListener('click', function () {   // קובץ וורד נפרד לכל הקלטה, ברווחים קטנים כדי שהדפדפן לא יבלע הורדות
      var b = this, done = rows.filter(function (r) { return r.segs && r.segs.length; }), used = {};
      b.disabled = true; $('tl-each-note').hidden = false;
      done.forEach(function (r, i) {
        var n = (used[r.name] = (used[r.name] || 0) + 1), name = n > 1 ? r.name + ' (' + n + ')' : r.name;
        setTimeout(function () {
          saveDoc(name, textOf(r).split('\n\n'), false);
          if (i === done.length - 1) b.disabled = false;
        }, i * 700);
      });
      if (window.kelimEv) window.kelimEv('tamlul_export', { how: 'word_each', n: done.length });
    });
  }

  fileIn.addEventListener('change', function () {
    var files = Array.prototype.slice.call(fileIn.files);
    if (!files.length) return;
    if (files.length > 1 && multiBox) goMany(files);
    else { if (multiBox) multiBox.hidden = true; go(files[0], files[0].name.replace(/\.[^.]+$/, '')); }
    fileIn.value = '';
  });

  // ---------- קובץ ששותף מאפליקציה אחרת, למשל הודעה קולית מווטסאפ (share_target – ה-service worker שומר אותו רגע ב-Cache) ----------
  if (/[?&]share=1/.test(location.search) && window.caches) {
    caches.open('tamlul-share').then(function (c) {
      return c.keys().then(function (keys) {
        if (!keys.length) return null;
        return c.match(keys[0]).then(function (r) { return r.blob().then(function (b) { return { blob: b, name: decodeURIComponent(r.headers.get('x-name') || '') }; }); });
      });
    }).then(function (x) {
      caches.delete('tamlul-share');
      history.replaceState(null, '', location.pathname);
      if (!x || !x.blob.size) return;
      if (window.kelimEv) window.kelimEv('tamlul_share_in', { type: x.blob.type || '' });
      go(new File([x.blob], x.name || 'Запись', { type: x.blob.type }), x.name.replace(/\.[^.]+$/, ''));
    }).catch(function () {});
  }

  // ---------- הקלטה בדף ----------
  var rec = null, chunks = [], t0 = 0, timer = null;
  recBtn.addEventListener('click', function () {
    if (rec && rec.state === 'recording') { rec.stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) return fail('Этот браузер не поддерживает запись. Запишите в приложении телефона и загрузите файл.');
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      chunks = [];
      rec = new MediaRecorder(stream);
      rec.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
      rec.onstop = function () {
        stream.getTracks().forEach(function (t) { t.stop(); });
        clearInterval(timer);
        recBtn.textContent = '🎙 Записать сейчас';
        recBtn.classList.remove('on');
        go(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }), 'Запись ' + new Date().toLocaleDateString('ru-RU'));
      };
      rec.start(1000);
      t0 = Date.now();
      warm();   // השרת מתעורר בזמן שמדברים
      var keep = setInterval(function () {   // ושומרים אותו ער עד 3 דקות של הקלטה (אחר כך ההתנעה קטנה ביחס לאורך)
        if (!rec || rec.state !== 'recording' || Date.now() - t0 > 180e3) return clearInterval(keep);
        if (warmRoute) warm();
      }, 20000);
      recBtn.classList.add('on');
      timer = setInterval(function () { recBtn.textContent = '⏹ Остановить и расшифровать (' + mmss((Date.now() - t0) / 1000) + ')'; }, 500);
      recBtn.textContent = '⏹ Остановить и расшифровать (0:00)';
    }).catch(function () { fail('Чтобы записывать, нужно разрешить доступ к микрофону.'); });
  });

  // ---------- מה עושים עם הטקסט ----------
  $('tl-copy').addEventListener('click', function () {
    var b = this;
    navigator.clipboard.writeText(plain()).then(function () { b.textContent = 'Скопировано ✓'; setTimeout(function () { b.textContent = 'Копировать'; }, 2000); });
  });
  // קובץ docx אמיתי (ZIP בלי דחיסה). קובץ HTML עם סיומת doc לא נפתח באפליקציות וורד בטלפון.
  var DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  function crc32(u) {
    var c = -1, i, k;
    for (i = 0; i < u.length; i++) { c ^= u[i]; for (k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); }
    return (c ^ -1) >>> 0;
  }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], dir = [], off = 0, dirLen = 0;
    function head(len) { var v = new DataView(new ArrayBuffer(len)); return { v: v, u: new Uint8Array(v.buffer) }; }
    files.forEach(function (f) {
      var name = enc.encode(f[0]), data = enc.encode(f[1]), crc = crc32(data);
      var l = head(30), c = head(46);
      l.v.setUint32(0, 0x04034b50, true); l.v.setUint16(4, 20, true); l.v.setUint16(12, 33, true);
      l.v.setUint32(14, crc, true); l.v.setUint32(18, data.length, true); l.v.setUint32(22, data.length, true); l.v.setUint16(26, name.length, true);
      c.v.setUint32(0, 0x02014b50, true); c.v.setUint16(4, 20, true); c.v.setUint16(6, 20, true); c.v.setUint16(14, 33, true);
      c.v.setUint32(16, crc, true); c.v.setUint32(20, data.length, true); c.v.setUint32(24, data.length, true); c.v.setUint16(28, name.length, true); c.v.setUint32(42, off, true);
      parts.push(l.u, name, data); dir.push(c.u, name);
      off += 30 + name.length + data.length; dirLen += 46 + name.length;
    });
    var e = head(22);
    e.v.setUint32(0, 0x06054b50, true); e.v.setUint16(8, files.length, true); e.v.setUint16(10, files.length, true); e.v.setUint32(12, dirLen, true); e.v.setUint32(16, off, true);
    return new Blob(parts.concat(dir, [e.u]), { type: DOCX });
  }
  function xml(t) {
    return String(t).replace(/[^\u0009\u000A\u000D -퟿-�\uD800-\uDFFF]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function para(t, size, bold, color) {
    var rtl = /[֐-ࣿ]/.test(t);
    var r = '<w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>' + (bold ? '<w:b/><w:bCs/>' : '') + (color ? '<w:color w:val="' + color + '"/>' : '') +
      '<w:sz w:val="' + size + '"/><w:szCs w:val="' + size + '"/>' + (rtl ? '<w:rtl/>' : '') + '</w:rPr>';
    return '<w:p><w:pPr>' + (rtl ? '<w:bidi/>' : '') + '<w:spacing w:after="160" w:line="300" w:lineRule="auto"/></w:pPr>' +
      String(t).split('\n').map(function (line, i) { return '<w:r>' + r + (i ? '<w:br/>' : '') + '<w:t xml:space="preserve">' + xml(line) + '</w:t></w:r>'; }).join('') + '</w:p>';
  }
  function docx(title, paras, foot) {
    var body = para(title, 36, true) + paras.map(function (t) { return para(t, 28); }).join('') + para(foot, 18, false, '888888');
    return zip([
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="' + DOCX + '.main+xml"/></Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
      ['word/document.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + body +
        '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/><w:bidi/></w:sectPr></w:body></w:document>']
    ]);
  }
  $('tl-word').addEventListener('click', function () {
    var title = $('tl-name').textContent;
    var paras = Array.prototype.map.call(textEl.querySelectorAll('p'), function (p) { return p.textContent; });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(docx(title, paras, 'Расшифровано инструментом «Инструменты Гилада Рахамима» · hakelim.com/kelim/tamlul/'));
    a.download = title.replace(/[\/:*?"<>|]/g, '') + ' - расшифровка.docx';
    document.body.appendChild(a); a.click(); a.remove();
    if (window.kelimEv) window.kelimEv('tamlul_export', { how: 'word' });
  });
  $('tl-pdf').addEventListener('click', function () { if (window.kelimEv) window.kelimEv('tamlul_export', { how: 'pdf' }); window.print(); });
  $('tl-wa').addEventListener('click', function () {
    var t = plain();
    if (t.length > 3500) t = t.slice(0, 3500) + '…\n(Полный текст слишком длинный для одного сообщения. Скопируйте его или сохраните файлом.)';
    this.href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(t);
    if (window.kelimEv) window.kelimEv('tamlul_export', { how: 'whatsapp' });
  });
  // המשך בכלי קודש: "שיעור לעלון" או "שבוע של תוכן". הטקסט עובר דרך localStorage (אותו אתר), לא דרך הקישור.
  ['tl-alon', 'tl-shavua'].forEach(function (id) {
    var b = $(id); if (!b) return;
    b.addEventListener('click', function () {
      var to = b.dataset.to, t = plain();
      try { localStorage.setItem('kodesh-' + to + '-in', JSON.stringify({ title: '', body: t, from: 'tamlul' })); } catch (e) {}
      if (window.kelimEv) window.kelimEv('tamlul_export', { how: to });
      location.href = '/kodesh/' + to + '/';
    });
  });
})();
