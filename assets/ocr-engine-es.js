// מנוע הזיהוי המשותף (tesseract.js) לכלי ה-OCR, להקראה ולתיק הרפואי.
// למה לא createWorker לבד: כשקובץ המילון לא יורד (סינון אינטרנט, ניתוק) הספרייה בולעת את השגיאה והדף נתקע לנצח.
// לכן: את המילון מורידים כאן (עם אחוזים וזמן תקיעה), ואם קובץ ה-gz חסום – לוקחים עותק שלו בתוך קובץ js.
// כל שלב מוגבל בזמן בלי תזוזה, ונגמר ב-Error שההודעה שלו היא 'load' או 'stall'.
(function () {
  'use strict';
  if (window.kelimOcr) return;
  var V = location.origin + '/assets/vendor/tesseract/';
  var T = { net: 25000, script: 90000, start: 90000, work: 150000 };
  var libP = null, beat = null, data = {};

  // הבטחה עם שומר: נכשלת אם עברו ms בלי סימן חיים (kick)
  function guard(ms, run) {
    return new Promise(function (ok, bad) {
      var t = null, over = false;
      function end(f, v) { if (over) return; over = true; clearTimeout(t); f(v); }
      function kick() { if (over) return; clearTimeout(t); t = setTimeout(function () { end(bad, new Error('stall')); }, ms); }
      kick();
      run(function (v) { end(ok, v); }, function (e) { end(bad, e); }, kick);
    });
  }
  function script(src) {
    return guard(T.script, function (ok, bad) {
      var s = document.createElement('script'); s.src = src; s.onload = ok;
      s.onerror = function () { s.remove(); bad(new Error('load')); };
      document.head.appendChild(s);
    });
  }
  function download(url, onp) {
    var ac = window.AbortController ? new AbortController() : null;
    return guard(T.net, function (ok, bad, kick) {
      fetch(url, ac ? { signal: ac.signal } : {}).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        kick();
        var total = +r.headers.get('content-length') || 0;
        if (!r.body || !r.body.getReader) return r.arrayBuffer().then(function (b) { return new Uint8Array(b); });
        var rd = r.body.getReader(), chunks = [], got = 0;
        return rd.read().then(function step(x) {
          if (x.done) { var all = new Uint8Array(got), at = 0; chunks.forEach(function (c) { all.set(c, at); at += c.length; }); return all; }
          chunks.push(x.value); got += x.value.length; kick();
          if (total) onp(Math.min(1, got / total));
          return rd.read().then(step);
        });
      }).then(function (u) {
        if (u[0] !== 31 || u[1] !== 139) throw new Error('not-gzip'); // לא gzip – דף חסימה במקום הקובץ
        ok(u);
      }).catch(function (x) { var er = new Error('load'); er.why = x && x.message; bad(er); });
    }).catch(function (e) { if (ac) ac.abort(); throw e; });
  }
  function fromScript(code) {
    return script(V + 'lang/' + code + '.traineddata.js').then(function () {
      var b = (window.kelimOcrData || {})[code];
      if (!b) throw new Error('load');
      var s = atob(b), u = new Uint8Array(s.length);
      for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
      delete window.kelimOcrData[code];
      return u;
    });
  }
  function langData(code, onp) {
    if (data[code]) return Promise.resolve(data[code]);
    var gz = 'lang/' + code + '.traineddata.gz';
    return download(V + gz, onp).catch(function (e) {
      onp(0);
      return fromScript(code).catch(function () { var er = new Error('load'); er.where = gz + ' (' + (e.why || e.message) + '), lang/' + code + '.traineddata.js'; throw er; });
    })
      .then(function (u) { data[code] = u; return u; });
  }

  // lang: 'heb' / 'eng' / 'heb+eng'. onp(שלב, 0..1) – השלבים הם השמות של tesseract
  function worker(lang, onp) {
    onp = onp || function () {};
    if (!libP) { libP = window.Tesseract ? Promise.resolve() : script(V + 'tesseract.min.js'); libP.catch(function () { libP = null; }); }
    var codes = lang.split('+');
    var at = 'tesseract.min.js'; // הקובץ או השלב הנוכחי – מוצג בהודעת השגיאה, כדי לדעת מה הסינון חוסם
    return libP.then(function () {
      at = 'lang';
      return codes.reduce(function (p, code, i) {
        return p.then(function (list) {
          return langData(code, function (v) { onp('loading language traineddata', (i + v) / codes.length); })
            .then(function (u) { list.push({ code: code, data: u }); return list; });
        });
      }, Promise.resolve([]));
    }).then(function (list) {
      var over = false;
      at = 'worker.min.js';
      return guard(T.start, function (ok, bad, kick) {
        beat = function (m) {
          kick();
          if (m && m.status) at = m.status === 'loading tesseract core' ? 'core/*.wasm.js' : m.status;
          if (m && typeof m.progress === 'number') onp(m.status, m.progress);
        };
        window.Tesseract.createWorker(list, 1, {
          workerPath: V + 'worker.min.js?v=2', corePath: V + 'core/', gzip: true, cacheMethod: 'none',
          logger: function (m) { if (beat) beat(m); },
          errorHandler: function () { bad(new Error('load')); }
        }).then(function (w) { if (over) w.terminate(); else ok(w); }, function () { bad(new Error('load')); });
      }).catch(function (e) { over = true; data = {}; throw e; });
    }).catch(function (e) { // כל כשל לפני הזיהוי הוא כשל טעינה
      var er = new Error('load');
      er.where = (e && e.where) || at + (e && e.message === 'stall' ? ' (stall)' : '');
      throw er;
    });
  }

  // זיהוי עם שומר: אם אין שום התקדמות זמן רב – עוצרים את ה-worker ומחזירים 'stall'
  function recognize(w, img, onp) {
    return guard(T.work, function (ok, bad, kick) {
      beat = function (m) { kick(); if (onp && m && typeof m.progress === 'number') onp(m.status, m.progress); };
      w.recognize(img).then(ok, bad);
    }).catch(function (e) { if (e && e.message === 'stall') w.terminate(); throw e; });
  }

  window.kelimOcr = { worker: worker, recognize: recognize, guard: guard, limits: T };
})();
