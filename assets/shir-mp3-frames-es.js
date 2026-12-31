// חיתוך MP3 ברמת הפריימים, בלי קידוד מחדש ובלי לטעון את כל הקובץ לזיכרון.
// scan: קורא את הקובץ בחתיכות (Blob.slice) ושומר לכל פריים רק את המקום והזמן שלו.
// cut: מחזיר Blob שמורכב מפרוסה של הקובץ המקורי (Blob.slice) ולפניה פריים Xing/Info חדש, כדי שהאורך יוצג נכון.
// zip: קובץ ZIP בלי דחיסה (store) שמורכב מהפרוסות עצמן, גם הוא בלי להעתיק אותן לזיכרון.
// תומך ב-MPEG 1 / 2 / 2.5 Layer III. מדלג על ID3v2, ID3v1, APE ועל פריים Xing / Info / VBRI של המקור.
(function (root) {
  'use strict';
  var CHUNK = 1 << 20;
  var BR1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
  var BR2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0];
  var SR = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };

  // כותרת פריים ב-u[i..i+3], או null. ver: 3=MPEG1, 2=MPEG2, 0=MPEG2.5
  function head(u, i) {
    if (u[i] !== 0xFF || (u[i + 1] & 0xE0) !== 0xE0) return null;
    var ver = (u[i + 1] >> 3) & 3, layer = (u[i + 1] >> 1) & 3, bi = u[i + 2] >> 4, si = (u[i + 2] >> 2) & 3;
    if (ver === 1 || layer !== 1 || bi === 0 || bi === 15 || si === 3) return null;
    var kbps = (ver === 3 ? BR1 : BR2)[bi], sr = SR[ver][si], spf = ver === 3 ? 1152 : 576;
    return { ver: ver, sr: sr, kbps: kbps, spf: spf, len: Math.floor(spf / 8 * kbps * 1000 / sr) + ((u[i + 2] >> 1) & 1),
      mono: (u[i + 3] >> 6) === 3, crc: !(u[i + 1] & 1), b1: u[i + 1], b2: u[i + 2], b3: u[i + 3] };
  }
  function read(blob, from, to) { return blob.slice(from, to).arrayBuffer().then(function (ab) { return new Uint8Array(ab); }); }
  function str(u, i, n) { var s = ''; for (var k = 0; k < n; k++) s += String.fromCharCode(u[i + k] || 0); return s; }
  function fail(code) { var e = new Error(code); e.code = code; return e; }

  // סוג הקובץ לפי הבתים הראשונים, להודעה ברורה כשזה לא MP3
  function kind(u) {
    if (str(u, 4, 4) === 'ftyp') return 'M4A';
    if (str(u, 0, 4) === 'RIFF') return 'WAV';
    if (str(u, 0, 4) === 'OggS') return 'OGG';
    if (str(u, 0, 4) === 'fLaC') return 'FLAC';
    if (str(u, 0, 4) === '#!AM') return 'AMR';
    if (u[0] === 0x1A && u[1] === 0x45 && u[2] === 0xDF && u[3] === 0xA3) return 'WEBM';
    if (u[0] === 0xFF && (u[1] & 0xF6) === 0xF0) return 'AAC';
    return '';
  }
  // אורך תג ID3v2 שמתחיל כאן (0 אם אין)
  function id3len(u) {
    if (str(u, 0, 3) !== 'ID3' || u.length < 10) return 0;
    return 10 + ((u[6] & 127) << 21 | (u[7] & 127) << 14 | (u[8] & 127) << 7 | (u[9] & 127)) + ((u[5] & 16) ? 10 : 0);
  }
  // האם יש כאן רצף פריימים עקבי (מונע זיהוי שגוי בתוך זבל)
  function chain(u, i, atEnd) {
    var h = head(u, i);
    if (!h) return false;
    var p = i + h.len;
    for (var k = 0; k < 3; k++) {
      if (p + 4 > u.length) return atEnd && (k > 0 || p <= u.length);
      var n = head(u, p);
      if (!n || n.ver !== h.ver || n.sr !== h.sr) return false;
      p += n.len;
    }
    return true;
  }
  function isInfoFrame(u, i, h) {
    var x = i + 4 + (h.crc ? 2 : 0) + sideLen(h), t = str(u, x, 4);
    return t === 'Xing' || t === 'Info' || str(u, i + 36, 4) === 'VBRI';
  }
  function sideLen(h) { return h.ver === 3 ? (h.mono ? 17 : 32) : (h.mono ? 9 : 17); }

  function Grow() { this.a = new Float64Array(4096); this.n = 0; }
  Grow.prototype.push = function (v) {
    if (this.n === this.a.length) { var b = new Float64Array(this.n * 2); b.set(this.a); this.a = b; }
    this.a[this.n++] = v;
  };

  function scan(blob, onProgress) {
    var size = blob.size, pos = 0, end = size;
    var off = new Grow(), at = new Grow(), time = 0, endByte = 0, first = null, minK = 999, maxK = 0, audioBytes = 0, infoChecked = false;

    function skipTags() {
      return read(blob, pos, pos + 10).then(function (u) {
        var n = id3len(u);
        if (!n) return;
        pos += n; return skipTags();
      });
    }
    function step() {
      return read(blob, pos, Math.min(end, pos + CHUNK)).then(function (u) {
        var atEnd = pos + u.length >= end, i = 0, synced = false;
        while (i + 4 <= u.length) {
          // בסוף חתיכה משאירים מקום לפריים שלם ולבדיקת הרצף
          if (!atEnd && i + 8192 > u.length) break;
          var h = head(u, i);
          if (h && first && (h.ver !== first.ver || h.sr !== first.sr)) synced = false;
          if (!h || (!synced && !chain(u, i, atEnd))) {
            synced = false;
            var t = id3len(u.subarray(i, i + 10)); // קבצים שחוברו זה לזה: תג באמצע
            if (t) { if (i + t > u.length) { pos += i + t; return next(); } i += t; continue; }
            i++; continue;
          }
          if (i + h.len > u.length) break; // פריים קטוע בסוף הקובץ
          synced = true;
          if (!first) first = h;
          if (!infoChecked) { infoChecked = true; if (isInfoFrame(u, i, h)) { i += h.len; continue; } }
          off.push(pos + i); at.push(time);
          time += h.spf / h.sr; audioBytes += h.len; endByte = pos + i + h.len;
          if (h.kbps < minK) minK = h.kbps; if (h.kbps > maxK) maxK = h.kbps;
          i += h.len;
        }
        if (atEnd) return done();
        // בדיקה מוקדמת: אם ב-2 מגה ראשונים אין פריימים, זה לא MP3
        if (!off.n && pos > 2 * CHUNK) throw fail('not-mp3');
        pos += i || 1; return next();
      });
    }
    function next() {
      if (onProgress) onProgress(Math.min(1, pos / size));
      return pos < end ? step() : done();
    }
    function done() {
      if (off.n < 4 || audioBytes < (end - off.a[0]) * 0.5) throw fail('not-mp3');
      return { blob: blob, frames: off.n, off: off.a.subarray(0, off.n), at: at.a.subarray(0, at.n), duration: time, end: endByte,
        vbr: maxK !== minK, kbps: Math.round(audioBytes * 8 / time / 1000), first: first };
    }
    return read(blob, 0, 16).then(function (u) {
      var k = kind(u);
      if (k) { var e = fail('not-mp3'); e.kind = k; throw e; }
      return read(blob, Math.max(0, size - 128), size);
    }).then(function (tail) {
      if (tail.length === 128 && str(tail, 0, 3) === 'TAG') end = size - 128;
      return skipTags();
    }).then(step);
  }

  // מספר הפריים שהכי קרוב לזמן t (פריים = פחות מ-0.08 שנייה)
  function frameAt(info, t) {
    var lo = 0, hi = info.frames, at = info.at;
    while (lo < hi) { var m = (lo + hi) >> 1; if (at[m] < t) lo = m + 1; else hi = m; }
    if (lo > 0 && lo < info.frames && t - at[lo - 1] < at[lo] - t) lo--;
    if (lo === info.frames && info.duration - t > t - at[lo - 1]) lo--;
    return lo;
  }
  function byteAt(info, i) { return i >= info.frames ? info.end : info.off[i]; }
  function timeAt(info, i) { return i >= info.frames ? info.duration : info.at[i]; }

  // פריים שקט עם כותרת Xing (VBR) / Info (CBR): מספר פריימים, גודל, ותוכן עניינים לדילוג בנגן
  function infoFrame(info, i0, i1) {
    var f = info.first, table = f.ver === 3 ? BR1 : BR2, need = 4 + sideLen(f) + 120, bi, len = 0;
    for (bi = 1; bi < 15; bi++) { len = Math.floor(f.spf / 8 * table[bi] * 1000 / f.sr); if (len >= need) break; }
    var u = new Uint8Array(len), dv = new DataView(u.buffer);
    u[0] = 0xFF; u[1] = f.b1 | 1; u[2] = (bi << 4) | (f.b2 & 0x0C); u[3] = f.b3;
    var x = 4 + sideLen(f), tag = info.vbr ? 'Xing' : 'Info';
    for (var k = 0; k < 4; k++) u[x + k] = tag.charCodeAt(k);
    var a = byteAt(info, i0), bytes = byteAt(info, i1) - a + len, t0 = timeAt(info, i0), dur = timeAt(info, i1) - t0;
    dv.setUint32(x + 4, 7); // frames + bytes + toc
    dv.setUint32(x + 8, i1 - i0);
    dv.setUint32(x + 12, bytes);
    for (k = 0; k < 100; k++) {
      var j = Math.min(i1 - 1, frameAt(info, t0 + dur * k / 100));
      u[x + 16 + k] = Math.min(255, Math.floor((byteAt(info, j) - a + (k ? len : 0)) / bytes * 256));
    }
    return u;
  }

  // קטע בין שתי שניות. חלקים סמוכים חולקים את אותו גבול, כך שלא נאבד ולא משוכפל אף פריים.
  function cut(info, t0, t1) {
    var i0 = Math.min(info.frames - 1, frameAt(info, Math.max(0, t0)));
    var i1 = Math.max(i0 + 1, frameAt(info, Math.min(info.duration, t1)));
    var out = new Blob([infoFrame(info, i0, i1), info.blob.slice(byteAt(info, i0), byteAt(info, i1))], { type: 'audio/mpeg' });
    return { blob: out, start: timeAt(info, i0), end: timeAt(info, i1) };
  }

  var CRC = null;
  function crcOf(blob) {
    if (!CRC) {
      CRC = new Int32Array(256);
      for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c; }
    }
    var crc = -1, p = 0;
    return (function step() {
      if (p >= blob.size) return Promise.resolve((crc ^ -1) >>> 0);
      return read(blob, p, p + CHUNK).then(function (u) {
        for (var i = 0; i < u.length; i++) crc = CRC[(crc ^ u[i]) & 255] ^ (crc >>> 8);
        p += CHUNK; return step();
      });
    })();
  }
  // files: [{name, blob}]. שמות ב-UTF-8, עד 4 ג״ב.
  function zip(files, onProgress) {
    var parts = [], central = [], offset = 0, i = 0, d = new Date();
    var time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    var date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    function rec(len, fields) {
      var u = new Uint8Array(len), v = new DataView(u.buffer);
      fields.forEach(function (f) { if (f[2] === 4) v.setUint32(f[0], f[1], true); else v.setUint16(f[0], f[1], true); });
      return u;
    }
    function step() {
      if (i >= files.length) {
        var size = central.reduce(function (s, x) { return s + x.length; }, 0);
        var eocd = rec(22, [[0, 0x06054b50, 4], [8, files.length, 2], [10, files.length, 2], [12, size, 4], [16, offset, 4]]);
        return Promise.resolve(new Blob(parts.concat(central, [eocd]), { type: 'application/zip' }));
      }
      var f = files[i], name = new TextEncoder().encode(f.name);
      return crcOf(f.blob).then(function (crc) {
        var n = f.blob.size;
        parts.push(rec(30, [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [10, time, 2], [12, date, 2], [14, crc, 4], [18, n, 4], [22, n, 4], [26, name.length, 2]]), name, f.blob);
        central.push(rec(46, [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [12, time, 2], [14, date, 2], [16, crc, 4], [20, n, 4], [24, n, 4], [28, name.length, 2], [42, offset, 4]]), name);
        offset += 30 + name.length + n; i++;
        if (onProgress) onProgress(i / files.length);
        return step();
      });
    }
    return step();
  }

  root.kelimMp3 = { scan: scan, cut: cut, zip: zip };
})(typeof window !== 'undefined' ? window : globalThis);
