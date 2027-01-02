/* גשר – נתיב ישיר ברשת המקומית: הקובץ עובר ישר בין הטלפון למחשב (שרת HTTP זמני בטלפון), בלי הממסר.
 * הכתובות, הטוקן והמפתח החד-פעמי מגיעים בתוך ההודעה המוצפנת; הקובץ עצמו מוצפן ברשומות של 1MB (AES-256-GCM).
 * נטען ב-service worker, בדף הגשר וב-offscreen. לא הצליח → gesher/files.js ממשיך בממסר, כמו קודם.
 */
(function () {
  'use strict';
  var REC = 1024 * 1024, TAG = 16, PROBE = 2500, IDLE = 30e3;
  var PRIVATE = /^(10\.\d{1,3}|192\.168|169\.254|172\.(1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}$/;

  function valid(o) {
    return !!o && Array.isArray(o.ips) && o.ips.length > 0 && o.ips.every(function (i) { return PRIVATE.test(i); })
      && o.port === (o.port | 0) && o.port > 0 && o.port < 65536 && /^[0-9a-f]{32}$/.test(o.tok) && typeof o.k === 'string' && o.rec === REC;
  }
  function iv(n) { var v = new Uint8Array(12); for (var i = 11; n > 0; i--) { v[i] = n % 256; n = Math.floor(n / 256); } return v; }
  function key(o, use) {
    var b = atob(o.k), u = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return crypto.subtle.importKey('raw', u, 'AES-GCM', false, [use]);
  }
  // בודקים את כל הכתובות במקביל; הראשונה שעונה מנצחת
  function find(o) {
    return Promise.any(o.ips.slice(0, 6).map(function (ip) {
      var base = 'http://' + ip + ':' + o.port, ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, PROBE);
      return fetch(base + '/p/' + o.tok, { signal: ac.signal, cache: 'no-store' }).then(function (r) {
        clearTimeout(t);
        if (r.status !== 204) throw new Error('probe');
        return base;
      });
    }));
  }

  // טלפון → מחשב: מוריד, מפענח רשומה-רשומה ומחזיר את החלקים (Uint8Array)
  function pull(o, size, ac, onProg) {
    if (!valid(o)) return Promise.reject(new Error('offer'));
    var parts = [], buf = new Uint8Array(REC + TAG), fill = 0, index = 0, got = 0, idle = null, k;
    function alive() { clearTimeout(idle); idle = setTimeout(function () { ac.abort(); }, IDLE); }
    function open() {
      var i = index++, data = buf.subarray(0, fill);
      return crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv(i) }, k, data).then(function (p) {
        parts.push(new Blob([p]));                                     // Blob ולא מערך – כרום מעביר לדיסק בקבצים גדולים
        got += p.byteLength; fill = 0;
        if (got > size) throw new Error('size');
        if (onProg) onProg(got);
      });
    }
    return key(o, 'decrypt').then(function (x) {
      k = x;
      return find(o);
    }).then(function (base) {
      alive();
      return fetch(base + '/f/' + o.tok, { signal: ac.signal, cache: 'no-store' });
    }).then(function (r) {
      if (!r.ok || !r.body) throw new Error('http');
      var rd = r.body.getReader();
      return (function next() {
        return rd.read().then(function (c) {
          if (c.done) return fill ? open() : null;
          alive();
          var u = c.value, at = 0;
          return (function eat() {
            var n = Math.min(u.length - at, buf.length - fill);
            buf.set(u.subarray(at, at + n), fill);
            fill += n; at += n;
            var p = fill === buf.length ? open() : Promise.resolve();
            return p.then(function () { return at < u.length ? eat() : next(); });
          })();
        });
      })();
    }).then(function () {
      clearTimeout(idle);
      if (got !== size) throw new Error('short');
      return parts;
    }, function (e) { clearTimeout(idle); ac.abort(); throw e; });
  }

  // מחשב → טלפון
  function encrypt(u8, o) {
    return key(o, 'encrypt').then(function (k) {
      var out = [], n = Math.ceil(u8.length / REC);
      return (function next(i) {
        if (i >= n) return new Blob(out);
        return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv(i) }, k, u8.subarray(i * REC, (i + 1) * REC)).then(function (c) { out.push(new Uint8Array(c)); return next(i + 1); });
      })(0);
    });
  }
  function post(url, body, onPct) {
    if (typeof XMLHttpRequest === 'undefined') {                       // service worker (תמונה מהלחיצה הימנית)
      var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, 120e3);
      return fetch(url, { method: 'POST', body: body, signal: ac.signal }).then(function (r) { return r.json(); }).finally(function () { clearTimeout(t); });
    }
    return new Promise(function (res, rej) {
      var x = new XMLHttpRequest(), idle = null;
      function alive() { clearTimeout(idle); idle = setTimeout(function () { x.abort(); }, IDLE); }
      x.open('POST', url);
      x.upload.onprogress = function (e) { alive(); if (onPct && e.lengthComputable) onPct(Math.min(99, Math.round(e.loaded * 100 / e.total))); };
      x.onload = function () { clearTimeout(idle); try { res(JSON.parse(x.responseText)); } catch (e) { rej(e); } };
      x.onerror = x.onabort = function () { clearTimeout(idle); rej(new Error('net')); };
      alive();
      x.send(body);
    });
  }
  /* api: offer(fid) → {ok, offer} ; prog(fid, pct) ; end(fid, ok) → {ok, why}. מחזיר 'ok' / 'chunks' (ממשיכים בממסר) / 'cancel' */
  function send(api, fid, u8, onPct) {
    var last = 0;
    return Promise.resolve(api.offer(fid)).then(function (r) {
      if (r && r.why === 'cancel') return 'cancel';
      if (!r || !r.ok) return 'chunks';
      if (!valid(r.offer)) throw new Error('offer');
      return find(r.offer).then(function (base) {
        return encrypt(u8, r.offer).then(function (body) {
          return post(base + '/f/' + r.offer.tok, body, function (pct) {
            if (onPct) onPct(pct);
            if (pct >= last + 5) { last = pct; api.prog(fid, pct); }
          });
        });
      }).then(function (a) { return !!(a && a.ok); }, function () { return false; }).then(function (ok) {
        return Promise.resolve(api.end(fid, ok)).then(function (e) { return e && e.why === 'cancel' ? 'cancel' : ok ? 'ok' : 'chunks'; });
      });
    }).catch(function () {                                   // אף כתובת לא ענתה
      return Promise.resolve(api.end(fid, false)).then(function (e) { return e && e.why === 'cancel' ? 'cancel' : 'chunks'; });
    });
  }

  self.GesherDirect = { pull: pull, send: send };
})();
