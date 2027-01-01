// התיק הרפואי: "להוריד את כל התיק" – zip בלי דחיסה שנכתב כאן, ואינדקס. הכול בטלפון.
// קובצי PDF ותמונה כבר דחוסים, וחלקי Blob מהמסד לא נטענים לזיכרון – רק נקראים בנתחים לחישוב CRC.
(function (root) {
  'use strict';
  var CHUNK = 4 * 1048576, MAX_BYTES = 3.5 * 1024 * 1048576, MAX_FILES = 60000;
  var TABLE = null;
  function crc32(u8, prev) {
    if (!TABLE) {
      TABLE = new Int32Array(256);
      for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; TABLE[n] = c; }
    }
    var x = ~(prev || 0);
    for (var i = 0; i < u8.length; i++) x = TABLE[(x ^ u8[i]) & 255] ^ (x >>> 8);
    return ~x >>> 0;
  }
  function crcOf(blob) {
    var crc = 0, at = 0;
    function next() {
      if (at >= blob.size) return crc;
      return blob.slice(at, at + CHUNK).arrayBuffer().then(function (a) { crc = crc32(new Uint8Array(a), crc); at += CHUNK; return next(); });
    }
    return Promise.resolve().then(next);
  }
  function header(size, fields) {
    var u = new Uint8Array(size), v = new DataView(u.buffer), at = 0;
    fields.forEach(function (f) { if (f[0] === 2) v.setUint16(at, f[1], true); else v.setUint32(at, f[1], true); at += f[0]; });
    return u;
  }
  // entries: [{ name, data: Blob או מחרוזת }] → Blob. onProgress(כמה גמורים, מתוך)
  function zipStore(entries, onProgress, when) {
    var d = when || new Date(), parts = [], central = [], offset = 0, enc = new TextEncoder();
    var time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    var date = ((Math.max(1980, d.getFullYear()) - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    var blobs = entries.map(function (e) { return typeof e.data === 'string' ? new Blob([e.data]) : e.data; });
    var total = blobs.reduce(function (n, b, i) { return n + b.size + 76 + 2 * enc.encode(entries[i].name).length; }, 22);
    if (entries.length > MAX_FILES || total > MAX_BYTES) return Promise.reject(new Error('too-big'));
    return entries.reduce(function (p, e, i) {
      return p.then(function () {
        var blob = blobs[i], name = enc.encode(e.name);
        return crcOf(blob).then(function (crc) {
          // 0x0800 = שמות ב-UTF-8; שיטה 0 = בלי דחיסה
          var common = [[2, 20], [2, 0x0800], [2, 0], [2, time], [2, date], [4, crc], [4, blob.size], [4, blob.size], [2, name.length], [2, 0]];
          parts.push(header(30, [[4, 0x04034b50]].concat(common)), name, blob);
          central.push(header(46, [[4, 0x02014b50], [2, 20]].concat(common, [[2, 0], [2, 0], [2, 0], [4, 0], [4, offset]])), name);
          offset += 30 + name.length + blob.size;
          if (onProgress) onProgress(i + 1, entries.length);
        });
      });
    }, Promise.resolve()).then(function () {
      var size = central.reduce(function (n, u) { return n + u.length; }, 0);
      var end = header(22, [[4, 0x06054b50], [2, 0], [2, 0], [2, entries.length], [2, entries.length], [4, size], [4, offset], [2, 0]]);
      return new Blob(parts.concat(central, [end]), { type: 'application/zip' });
    });
  }

  // ---------- שמות ואינדקס ----------
  // בלי תווים שאסורים בשם קובץ, בלי תווי בקרה ובלי תווי כיווניות (שיכולים להסתיר סיומת)
  function clean(s, max) {
    return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g, '').replace(/[\\\/:*?"<>|]/g, ' ')
      .replace(/\s+/g, ' ').replace(/^[. ]+/, '').slice(0, max || 80).replace(/[\ud800-\udbff]$/, '').replace(/[. ]+$/, '');
  }
  var SAFE = /^(pdf|jpe?g|png|gif|webp|heic|heif|bmp|tiff?|txt)$/;
  var MIME = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/heic': 'heic', 'image/heif': 'heif' };
  function extOf(fileName, mime) {
    var m = /\.([A-Za-z0-9]{1,5})$/.exec(String(fileName || '')), e = m ? m[1].toLowerCase() : '';
    return SAFE.test(e) ? e : MIME[mime] || 'bin';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function he(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); return m ? m[3] + '.' + m[2] + '.' + m[1] : ''; }

  function indexHtml(rows, areas, today) {
    var body = areas.map(function (a) {
      var l = rows.filter(function (r) { return r.area === a[0]; });
      if (!l.length) return '';
      return '<h2>' + esc(a[1]) + ' (' + l.length + ')</h2><table><tr><th>Fecha</th><th>Documento</th><th>Médico o terapeuta</th></tr>' + l.map(function (r) {
        var notes = [r.approx ? 'Fecha estimada' : '', r.guess ? 'Área estimada' : '', r.missing ? 'No se encontró el archivo original' : ''].filter(Boolean).join(' · ');
        var title = r.path ? '<a href="' + esc(r.path.split('/').map(encodeURIComponent).join('/')) + '">' + esc(r.title) + '</a>' : esc(r.title);
        return '<tr><td>' + (r.approx ? '~ ' : '') + esc(he(r.date) || 'Sin fecha') + '</td><td>' + title + (notes ? '<br><small>' + esc(notes) + '</small>' : '') + '</td><td>' + esc(r.doctor || '') + '</td></tr>';
      }).join('') + '</table>';
    }).join('');
    return '<!doctype html>\n<html lang="es" dir="ltr"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Índice del expediente médico</title>' +
      '<style>body{font-family:system-ui,Arial,sans-serif;margin:1rem auto;max-width:50rem;padding:0 .8rem;line-height:1.5}table{width:100%;border-collapse:collapse;margin-bottom:1.5rem}th,td{border:1px solid #999;padding:.4rem;text-align:start;vertical-align:top;overflow-wrap:anywhere}td:first-child{white-space:nowrap}</style></head><body>' +
      '<h1>Índice del expediente médico</h1><p>Creado el ' + esc(he(today)) + '. ' + rows.length + ' documentos. Abra los enlaces después de extraer todo el archivo comprimido en una carpeta.</p><p><b>El archivo no está cifrado.</b></p>' + body + '</body></html>';
  }

  // docs: מסמכים מאושרים. info(d) → { area, guess, doctor }. getFile(id) → Promise<Blob>
  // only = מפתח של תחום אחד, או ריק לכל התיק
  function archive(docs, areas, info, getFile, today, only) {
    var top = 'expediente-medico-' + today, used = {}, rows = [], entries = [], folder = {};
    areas.forEach(function (a) { folder[a[0]] = a[2]; });
    var list = docs.map(function (d) { return { d: d, i: info(d) }; }).filter(function (x) { return !x.d.draft && (!only || x.i.area === only); })
      .sort(function (a, b) { return (a.d.date || '') < (b.d.date || '') ? 1 : (a.d.date || '') > (b.d.date || '') ? -1 : 0; });
    function path(d, ext) {
      var base = folder[info(d).area] + '/' + (/^\d{4}-\d{2}-\d{2}$/.test(d.date || '') ? d.date + ' ' : '') + (clean(d.title) || 'Documento');
      var p = base + '.' + ext, n = 1;
      while (used[p.toLowerCase()]) p = base + ' (' + (++n) + ').' + ext;
      used[p.toLowerCase()] = true;
      return p;
    }
    return list.reduce(function (p, x) {
      return p.then(function () { return x.d.fileId ? getFile(x.d.fileId) : null; }).then(function (blob) {
        var d = x.d, file = '';
        if (blob) { file = path(d, extOf(d.fileName, d.mime || blob.type)); entries.push({ name: top + '/' + file, data: blob }); }
        else if (d.text) { file = path(d, 'txt'); entries.push({ name: top + '/' + file, data: '\ufeff' + d.text }); }
        rows.push({ area: x.i.area, guess: x.i.guess, date: d.date, approx: d.dateSrc === 'file', title: d.title || 'Documento', doctor: x.i.doctor, path: file, missing: !!d.fileId && !blob });
      });
    }, Promise.resolve()).then(function () {
      entries.unshift({ name: top + '/index.html', data: indexHtml(rows, areas, today) });
      return { name: top + (only ? '-' + folder[only] : '') + '.zip', entries: entries, count: rows.length, missing: rows.filter(function (r) { return r.missing; }).length };
    });
  }

  var api = { crc32: crc32, zipStore: zipStore, cleanName: clean, extOf: extOf, indexHtml: indexHtml, archive: archive };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.TR = root.TR || {}; root.TR.zip = api; }
})(typeof window !== 'undefined' ? window : this);
