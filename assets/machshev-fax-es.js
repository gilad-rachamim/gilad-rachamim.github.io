// חלופה לפקס, בחינם (/kelim/machshev/fax/).
// הכול בדפדפן: דף שער מצויר על canvas (עברית מימין לשמאל), כל צילום עובר "מצב סריקה" (שחור-לבן חד)
// ונכנס לעמוד A4 ב-pdf-lib, ו-PDF שהועלה מועתק כמו שהוא. אין שרת: השליחה היא שיתוף מהטלפון, מייל,
// או העלאה באתר הרשמי של המשרד. ת"ז לא נשמרת; שאר פרטי דף השער נשמרים בטלפון (localStorage).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('fx-go')) return;
  var KEY = 'kelim-machshev-fax';
  var LIB = '/assets/vendor/pdf-lib/pdf-lib.min.js';
  var A4 = [595.28, 841.89], MARGIN = 14, LIMIT = 4.5 * 1048576;
  var LEVELS = [[1750, 0.72], [1450, 0.62], [1150, 0.52], [900, 0.45], [700, 0.4]];

  // רק כתובות שנבדקו באתרים הרשמיים (09.11.2026).
  var TO = [
    { k: 'btl', n: 'Bituaj Leumí', s: 'Envío directo al empleado', dest: 'Instituto de Seguro Nacional (Bituaj Leumí)', url: 'https://b2b.btl.gov.il/BTL.ILG.Payments/DocumentsInfo.aspx', go: 'Sitio del Bituaj Leumí: envío de documentos',
      how: 'El Bituaj Leumí ofrece un servicio para enviar documentos en línea directamente al empleado, sin código ni contraseña. Prepare el archivo aquí, abra el servicio y súbalo. Gratis.' },
    { k: 'shikum', n: 'Departamento de Rehabilitación', s: 'Ministerio de Defensa', dest: 'Ministerio de Defensa: Departamento de Rehabilitación', url: 'https://shikum.mod.gov.il/', go: 'Sitio del Departamento de Rehabilitación',
      how: 'En el sitio del Departamento de Rehabilitación (אגף השיקום), haga clic en « פנייה לאגף » (contactar al departamento), identifíquese y adjunte el archivo que preparó la herramienta. Si el coordinador o el empleado le dio un correo, también puede enviarlo a esa dirección.' },
    { k: 'clalit', n: 'Clalit', s: 'Caja de salud', dest: 'Servicios de Salud Clalit', url: 'https://www.clalit.co.il/he/info/Pages/contact.aspx', go: 'Página de contacto de Clalit',
      how: 'En Clalit, envíe un documento desde la página « יצירת קשר ופניות הציבור » (contacto y consultas del público) o desde la aplicación, adjuntando el archivo que preparó la herramienta.' },
    { k: 'maccabi', n: 'Maccabi', s: 'Caja de salud', dest: 'Servicios de Salud Maccabi', url: 'https://www.maccabi4u.co.il/', go: 'Sitio de Maccabi',
      how: 'En Maccabi, entre al sitio o a la aplicación, en el área personal, haga una solicitud y adjunte el archivo que preparó la herramienta.' },
    { k: 'meuhedet', n: 'Meuhedet', s: 'Caja de salud', dest: 'Caja de salud Meuhedet', url: 'https://www.meuhedet.co.il/', go: 'Sitio de Meuhedet',
      how: 'En Meuhedet, entre al sitio o a la aplicación, en el área personal, haga una solicitud y adjunte el archivo que preparó la herramienta.' },
    { k: 'leumit', n: 'Leumit', s: 'Caja de salud', dest: 'Servicios de Salud Leumit', url: 'https://www.leumit.co.il/', go: 'Sitio de Leumit',
      how: 'En Leumit, entre al sitio o a la aplicación, en el área personal, haga una solicitud y adjunte el archivo que preparó la herramienta.' },
    { k: 'other', n: 'Municipio u otra oficina', s: 'Por correo', dest: '', url: '', go: '',
      how: 'La mayoría de las oficinas y municipios aceptan documentos por correo electrónico. Pida al empleado una dirección de correo en lugar de un número de fax, escríbala abajo y la herramienta abrirá un correo ya preparado.' }
  ];
  var DEMO = { to: 'btl', dest: 'Instituto de Seguro Nacional (Bituaj Leumí)', subj: 'Certificado de enfermedad para una solicitud', name: 'Israel Israeli', phone: '050-0000000', ref: '', note: 'Adjunto el certificado del médico. Le agradezco confirmarme que recibió el documento. ¡Gracias!', email: '' };
  var FIELDS = ['dest', 'subj', 'name', 'phone', 'ref', 'note', 'email'];

  var st = null, first = false;
  try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (!st || !st.to) { st = { to: 'btl', dest: DEMO.dest }; first = true; }
  // בכניסה הראשונה הדוגמה רק בתצוגה (placeholder), לא נשמרת כפרטים של המשתמש.
  function v(f) { return st[f] || (first ? DEMO[f] || '' : ''); }
  st.scan = st.scan !== false;
  function save() { if (first) return; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function cur() {
    if (st.to === 'hit' && st.hit) return hitTarget(st.hit);
    for (var i = 0; i < TO.length; i++) if (TO[i].k === st.to) return TO[i]; return TO[0];
  }
  // יעד שנמצא במאגר הפקסים (assets/machshev-fax-list.json)
  function hitTarget(h) {
    if (h.cat === 'btl') { var b = TO[0]; return { k: 'hit', n: h.n, s: '', dest: h.n, url: b.url, go: b.go, how: 'Este es el fax de: ' + h.n + '. ' + b.how }; }
    var how = 'Este es el fax de: ' + h.n + '. ';
    if (h.email) how += 'La fuente oficial también indica un correo: ' + h.email + '. La herramienta abrirá un correo ya preparado a esa dirección.';
    else if (h.url) how += 'La fuente oficial no indica un correo, pero hay un sitio. Envíe desde ese sitio o llame para pedir un correo en lugar del fax.';
    else how += 'La fuente oficial solo indica un fax. Llame y pregunte: « ¿A qué correo puedo enviar en lugar del fax? » Si no, use FaxZero más abajo.';
    return { k: 'hit', n: h.n, s: '', dest: h.n, url: h.url || '', go: 'Ir al sitio oficial', how: how };
  }

  var items = [], busy = false, run = 0, url = null, result = null;
  function mb(b) { return b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function msg(t, cls) { var m = $('fx-msg'); m.textContent = t; m.className = cls || ''; }
  function bar(p) { $('fx-barw').hidden = p < 0; $('fx-bar').style.width = Math.max(0, p) + '%'; }
  function used(how, x) { if (window.toolUsed) { var d = { how: how, to: st.to }; for (var k in x || {}) d[k] = x[k]; window.toolUsed('machshev_fax', d); } }
  function today() { var d = new Date(); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  function script(src) {
    return new Promise(function (ok, bad) {
      if (window.PDFLib) { ok(); return; }
      var s = document.createElement('script'); s.src = src; s.onload = function () { if (window.PDFLib) ok(); else bad(new Error('load')); }; s.onerror = function () { bad(new Error('load')); };
      setTimeout(function () { if (!window.PDFLib) bad(new Error('load')); }, 20000);
      document.head.appendChild(s);
    });
  }
  function readBuf(b) {
    if (b.arrayBuffer) return b.arrayBuffer();
    return new Promise(function (ok, bad) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = bad; r.readAsArrayBuffer(b); });
  }
  function toBlob(c, q) { return new Promise(function (ok, bad) { c.toBlob(function (b) { b ? ok(b) : bad(new Error('blob')); }, 'image/jpeg', q); }); }

  // ---------- דף השער ----------
  function wrap(x, text, maxW) {
    var words = String(text || '').split(/\s+/), lines = [], line = '';
    words.forEach(function (w) { var t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line);
    return lines;
  }
  function pagesCount() { var n = 1; items.forEach(function (it) { n += it.pages || 1; }); return n; }
  function drawCover(c, W) {
    var H = Math.round(W * 1.4142), s = W / 620, x = c.getContext('2d');
    c.width = W; c.height = H;
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    x.direction = 'ltr'; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = '#111';
    var L = 48 * s, E = W - 48 * s, R = L, F = 'Arial, "Segoe UI", sans-serif';
    x.font = 'bold ' + 40 * s + 'px ' + F; x.fillText('Carátula', R, 92 * s);
    x.font = 18 * s + 'px ' + F; x.fillStyle = '#555'; x.fillText('Documentos para enviar · ' + today(), R, 124 * s);
    x.fillStyle = '#111'; x.fillRect(L, 142 * s, E - L, 3 * s);
    var rows = [['Para', v('dest')], ['De', v('name')], ['N.º de identidad', idv()], ['Teléfono', v('phone')], ['N.º de expediente', v('ref')], ['Asunto', v('subj')], ['Total de páginas', pagesCount() + ' (con carátula)']];
    var y = 196 * s;
    rows.forEach(function (r) {
      if (!r[1] && r[0] !== 'N.º de identidad') return;
      x.font = 'bold ' + 21 * s + 'px ' + F; x.fillStyle = '#111'; x.fillText(r[0] + ':', R, y);
      x.font = 23 * s + 'px ' + F; x.fillText(r[1] || '_______________', R + 200 * s, y, E - R - 200 * s);
      x.fillStyle = '#ccc'; x.fillRect(L, y + 14 * s, E - L, 1 * s);
      y += 54 * s;
    });
    if (v('note')) {
      y += 14 * s;
      x.fillStyle = '#111'; x.font = 'bold ' + 21 * s + 'px ' + F; x.fillText('Mensaje:', R, y); y += 36 * s;
      x.font = 22 * s + 'px ' + F;
      wrap(x, v('note'), E - L - 20 * s).slice(0, 8).forEach(function (l) { x.fillText(l, R, y); y += 34 * s; });
    }
    x.fillStyle = '#777'; x.font = 15 * s + 'px ' + F; x.textAlign = 'center';
    x.fillText('Preparado gratis con «las herramientas de Gilad Rachamim» · hakelim.com/kelim', W / 2, H - 34 * s);
    return c;
  }
  function idv() { return ($('fx-id').value || '').replace(/[^\d]/g, '').slice(0, 9); }
  function preview() { drawCover($('fx-cover'), 620); }

  // ---------- עמוד דוגמה ----------
  function demoPage() {
    var c = document.createElement('canvas'), W = 1240, H = 1754, x = c.getContext('2d'), F = 'Arial, sans-serif';
    c.width = W; c.height = H; x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, W, H);
    x.direction = 'ltr'; x.textAlign = 'left'; x.fillStyle = '#222';
    x.font = 'bold 64px ' + F; x.fillText('Certificado médico', 100, 200);
    x.font = '36px ' + F; x.fillStyle = '#444';
    ['Esto es solo un ejemplo.', 'Aquí aparecerá la foto de su documento:', 'certificado médico, formulario, recibo o carta.', '', 'Elimine el ejemplo (✕)', 'y fotografíe sus páginas.'].forEach(function (l, i) { x.fillText(l, 100, 330 + i * 70); });
    x.strokeStyle = '#999'; x.lineWidth = 4; x.strokeRect(100, 900, 1040, 500);
    x.textAlign = 'center'; x.fillStyle = '#999'; x.font = '40px ' + F; x.fillText('Firma y sello', 620, 1170);
    return c;
  }

  // ---------- עמודים ----------
  function loadImg(f) {
    if (window.createImageBitmap) return createImageBitmap(f, { imageOrientation: 'from-image' }).catch(function () { return viaImg(f); });
    return viaImg(f);
  }
  function viaImg(f) {
    return new Promise(function (ok, bad) {
      var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () { ok(im); }; im.onerror = function () { URL.revokeObjectURL(u); bad(new Error('decode')); };
      im.src = u;
    });
  }
  // "מצב סריקה": אפור, ואז מתיחת ניגודיות כך שהרקע נהיה לבן והכתב שחור.
  function scanify(x, w, h) {
    var d = x.getImageData(0, 0, w, h), p = d.data, hist = new Uint32Array(256), n = w * h, i, v;
    for (i = 0; i < p.length; i += 4) { v = (p[i] * 0.299 + p[i + 1] * 0.587 + p[i + 2] * 0.114) | 0; p[i] = v; hist[v]++; }
    var acc = 0, lo = 0, hi = 255;
    for (i = 0; i < 256; i++) { acc += hist[i]; if (acc > n * 0.02) { lo = i; break; } }
    acc = 0; for (i = 255; i >= 0; i--) { acc += hist[i]; if (acc > n * 0.35) { hi = i; break; } }
    if (hi - lo < 40) { lo = Math.max(0, hi - 120); }
    var k = 255 / Math.max(1, (hi - 12) - lo);
    for (i = 0; i < p.length; i += 4) { v = (p[i] - lo) * k; v = v < 0 ? 0 : v > 255 ? 255 : v; p[i] = p[i + 1] = p[i + 2] = v; }
    x.putImageData(d, 0, 0);
  }
  function jpeg(it, side, q) {
    var src = it.demo ? Promise.resolve(demoPage()) : loadImg(it.f);
    return src.then(function (im) {
      var w0 = im.width || im.naturalWidth, h0 = im.height || im.naturalHeight;
      var k = Math.min(1, side / Math.max(w0, h0)), w = Math.round(w0 * k), h = Math.round(h0 * k);
      var rot = it.rot % 360, swap = rot === 90 || rot === 270;
      var c = document.createElement('canvas'); c.width = swap ? h : w; c.height = swap ? w : h;
      var x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      x.save(); x.translate(c.width / 2, c.height / 2); x.rotate(rot * Math.PI / 180);
      x.imageSmoothingQuality = 'high'; x.drawImage(im, -w / 2, -h / 2, w, h); x.restore();
      if (im.close) im.close();
      if (st.scan && !it.demo) scanify(x, c.width, c.height);
      return toBlob(c, q).then(function (b) { var r = { b: b, w: c.width, h: c.height }; c.width = c.height = 0; return r; });
    });
  }
  function addJpg(doc, blob, w, h) {
    return readBuf(blob).then(function (buf) { return doc.embedJpg(buf); }).then(function (img) {
      var land = w > h, pw = land ? A4[1] : A4[0], ph = land ? A4[0] : A4[1];
      var k = Math.min((pw - 2 * MARGIN) / w, (ph - 2 * MARGIN) / h), dw = w * k, dh = h * k;
      doc.addPage([pw, ph]).drawImage(img, { x: (pw - dw) / 2, y: (ph - dh) / 2, width: dw, height: dh });
    });
  }
  function build(lv, my, tryNo) {
    var L = window.PDFLib, side = LEVELS[lv][0], q = LEVELS[lv][1], doc, cv = document.createElement('canvas');
    return L.PDFDocument.create().then(function (d) {
      doc = d; drawCover(cv, 1240);
      return toBlob(cv, 0.85).then(function (b) { cv.width = cv.height = 0; return addJpg(doc, b, 1240, 1754); });
    }).then(function () {
      var i = 0;
      return (function next() {
        if (my !== run) throw new Error('stop');
        if (i >= items.length) return;
        var it = items[i];
        msg((tryNo > 1 ? 'Reduciendo de nuevo para que el archivo pase (intento ' + tryNo + '): ' : '') + 'Documento ' + (i + 1) + ' de ' + items.length + '…');
        var step = it.pdf ? readBuf(it.f).then(function (buf) { return L.PDFDocument.load(buf, { ignoreEncryption: true }); }).then(function (src) {
          return doc.copyPages(src, src.getPageIndices()).then(function (pp) { pp.forEach(function (p) { doc.addPage(p); }); });
        }) : jpeg(it, side, q).then(function (r) { return addJpg(doc, r.b, r.w, r.h); });
        return step.then(function () { i++; bar(Math.round(i / items.length * 100)); }).then(next);
      })();
    }).then(function () { return doc.save(); });
  }

  function go() {
    if (busy) return;
    if (!items.length) { msg('Agregue al menos una página (paso 3).', 'pd-err'); $('fx-box').hidden = false; return; }
    busy = true; var my = ++run; result = null;
    if (url) { URL.revokeObjectURL(url); url = null; }
    $('fx-box').hidden = false; $('fx-out').hidden = true; drawUI(); bar(0); msg('Preparando…');
    var lv = 0, tryNo = 0, bytes;
    script(LIB).then(function attempt() {
      tryNo++;
      return build(lv, my, tryNo).then(function (b) {
        bytes = b;
        if (b.length > LIMIT && lv < LEVELS.length - 1 && items.some(function (it) { return !it.pdf; })) { lv++; return attempt(); }
      });
    }).then(function () {
      var d = new Date(), name = 'documento-' + d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() + '.pdf';
      var blob = new Blob([bytes], { type: 'application/pdf' });
      result = { blob: blob, file: new File([blob], name, { type: 'application/pdf' }), name: name };
      url = URL.createObjectURL(blob);
      bar(-1); $('fx-out').hidden = false;
      $('fx-size').textContent = 'El archivo está listo: ' + pagesCount() + ' páginas · ' + mb(blob.size);
      msg(items.some(function (it) { return it.demo; }) ? 'Este es un archivo de ejemplo. Para enviar de verdad: elimine el ejemplo y fotografíe su documento.' : '¿Y ahora? Elija cómo enviarlo:', 'pd-ok');
      sendButtons();
      used('build', { pages: pagesCount(), mb: +(blob.size / 1048576).toFixed(1), lv: lv, demo: items.some(function (it) { return it.demo; }) ? 1 : 0 });
    }).catch(function (e) {
      if (my !== run) return;
      bar(-1);
      var m = e && e.message || '';
      if (/load/.test(m)) msg('No se pudo cargar la herramienta. Revise la conexión a Internet y vuelva a intentarlo.', 'pd-err');
      else if (/decode/.test(m)) msg('Una de las imágenes no se abrió. Si es una foto HEIC de iPhone, elíjala desde la fototeca.', 'pd-err');
      else if (/encrypt|password|parse|PDF/i.test(m)) msg('Uno de los archivos PDF está bloqueado o dañado. Fotografíelo en la pantalla o imprímalo y luego fotografíelo.', 'pd-err');
      else msg('Algo se trabó en el camino (quizá demasiadas páginas para el teléfono). Pruebe con menos páginas o en una computadora.', 'pd-err');
    }).then(function () { if (my === run) { busy = false; drawUI(); } });
  }
  function canShare(f) { try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { return false; } }
  function mailBody() {
    return 'Hola:\n\nAdjunto un documento' + (st.subj ? ' sobre: ' + st.subj : '') + '.\n' + (st.ref ? 'N.º de expediente: ' + st.ref + '\n' : '') +
      (st.name ? 'Nombre: ' + st.name + '\n' : '') + (st.phone ? 'Teléfono para llamarme: ' + st.phone + '\n' : '') + (st.note ? '\n' + st.note + '\n' : '') + '\nGracias.';
  }
  function copy(t) { try { if (navigator.clipboard) return navigator.clipboard.writeText(t).catch(function () {}); } catch (e) {} return Promise.resolve(); }
  function sendButtons() {
    var t = cur(), em = (st.email || '').trim(), h = [];
    if (canShare(result.file)) h.push('<button class="btn btn-gold" type="button" data-s="share">📤 Enviar desde el teléfono (correo, WhatsApp…)</button>');
    if (t.url) h.push('<a class="btn ' + (h.length ? 'btn-line' : 'btn-gold') + '" data-s="site" href="' + t.url + '" target="_blank" rel="noopener">🏛️ ' + esc(t.go) + '</a>');
    if (em) h.push('<a class="btn btn-line" data-s="mail" href="mailto:' + encodeURIComponent(em).replace(/%40/g, '@') + '?subject=' + encodeURIComponent(st.subj || 'Documentos para enviar') + '&body=' + encodeURIComponent(mailBody()) + '">✉️ Abrir un correo listo para ' + esc(em) + '</a>');
    h.push('<a class="btn btn-line" data-s="download" href="' + url + '" download="' + result.name + '">⬇️ Descargar el archivo</a>');
    $('fx-send').innerHTML = h.join('') + '<p class="note">' + (em ? 'Por correo: primero descargue el archivo y después adjúntelo (📎). ' : '') +
      (t.url ? 'En el sitio: descargue el archivo y selecciónelo con el botón para subir archivos del sitio.' : (em ? '' : '¿No tiene correo? Escriba en el paso 1 el correo que le dio el empleado y la herramienta abrirá un correo listo.')) + '</p>';
  }
  $('fx-send').addEventListener('click', function (e) {
    var b = e.target.closest('[data-s]'); if (!b || !result) return;
    var s = b.getAttribute('data-s');
    if (s === 'share') {
      var em = (st.email || '').trim();
      copy(em).then(function () {
        navigator.share({ files: [result.file], title: st.subj || 'Documents', text: mailBody() }).catch(function () {});
      });
      if (em) msg('Se copió la dirección de correo: péguela en el campo «Para».', 'pd-ok');
    }
    used(s);
  });
  $('fx-fz').addEventListener('click', function () { used('faxzero'); });

  // ---------- ממשק ----------
  function stale() { if (result || busy) { run++; busy = false; result = null; $('fx-out').hidden = true; msg('Usted cambió algo: haga clic otra vez en «Preparar el archivo para enviar».'); } }
  function drawTo() {
    $('fx-to').innerHTML = TO.map(function (t) { return '<button type="button" data-k="' + t.k + '" aria-pressed="' + (t.k === st.to) + '"><b>' + t.n + '</b><small>' + t.s + '</small></button>'; }).join('');
    var t = cur();
    $('fx-how').innerHTML = esc(t.how) + (t.url ? ' <a href="' + esc(t.url) + '" target="_blank" rel="noopener">' + esc(t.go) + ' ←</a>' : '') +
      (st.to === 'hit' && st.hit && st.hit.src ? '<br><span class="fx-src">Fuente: <a href="' + esc(st.hit.src) + '" target="_blank" rel="noopener">página oficial</a> · verificada el ' + esc(st.hit.checked || '') + '</span>' : '');
  }

  // ---------- חיפוש לפי מספר הפקס ----------
  var DB = null, dbP = null, hits = [], lookSent = '';
  function loadDB() {
    if (!dbP) dbP = fetch('/assets/machshev-fax-list.json').then(function (r) { if (!r.ok) throw new Error('db'); return r.json(); })
      .then(function (d) { DB = d; return d; }).catch(function (e) { dbP = null; throw e; });
    return dbP;
  }
  function onlyDigits(s) { var d = String(s || '').replace(/\D/g, ''); if (d.indexOf('972') === 0) d = '0' + d.slice(3); return d; }
  function norm(s) { return String(s || '').replace(/["'״׳\-–,.()]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function search(q) {
    var d = onlyDigits(q), out = [];
    if (d.length >= 5) {
      DB.forEach(function (r) {
        var best = 0;
        r.fax.forEach(function (f) { if (f === d) best = 3; else if (best < 2 && f.indexOf(d) === 0) best = 2; else if (best < 1 && f.indexOf(d) > 0) best = 1; });
        if (best) out.push([best, r]);
      });
    } else {
      var words = norm(q).split(' ').filter(function (w) { return w.length > 1; });
      if (!words.length) return [];
      DB.forEach(function (r) { var n = norm(r.n); if (words.every(function (w) { return n.indexOf(w) >= 0; })) out.push([1, r]); });
    }
    out.sort(function (a, b) { return b[0] - a[0]; });
    return out.map(function (x) { return x[1]; });
  }
  function drawHits() {
    var q = $('fx-fax').value, d = onlyDigits(q), box = $('fx-hits');
    if (!q.trim() || (d.length && d.length < 5 && d.length === q.replace(/[\s\-]/g, '').length)) { box.innerHTML = ''; return; }
    if (!DB) { box.innerHTML = '<p class="note">Buscando en la base…</p>'; return; }
    hits = search(q);
    var full = d.length >= 9;
    askLink();
    if (!hits.length) {
      if (!full) { box.innerHTML = d.length >= 5 ? '' : '<div class="fx-miss"><b>No encontré ninguna oficina con ese nombre.</b> Pruebe escribiendo el número de fax.</div>'; return; }
      var g = 'https://www.google.com/search?q=' + encodeURIComponent('"' + pretty(d) + '" מייל OR דוא"ל');
      box.innerHTML = '<div class="fx-miss"><b>El número ' + pretty(d) + ' todavía no está en la base.</b> Así puede seguir:<ol>' +
        '<li><b>Busque el correo en Internet.</b><br><a class="btn btn-line" data-s="google" href="' + g + '" target="_blank" rel="noopener">🔎 Buscar en Google un correo para este número</a><br>' +
        '<span class="note">Copie un correo solo del sitio oficial de la oficina (por ejemplo gov.il, ‎.muni.il, el sitio de la caja de salud o de la empresa), no de sitios de directorios.</span>' +
        '<div class="field"><label for="fx-paste">¿Lo encontró? Pegue aquí el correo</label><input id="fx-paste" type="email" dir="ltr" maxlength="80" placeholder="name@example.gov.il"></div></li>' +
        '<li><b>¿No lo encontró?</b> Llame a la oficina y pregunte: « ¿A qué correo puedo enviar en lugar del fax? »</li>' +
        '<li><b>¿Sin correo?</b> <a href="#fx-back" data-s="tofax">Envíe un fax de verdad ↓</a></li></ol></div>';
      track(d, 0);
      return;
    }
    var more = hits.length > 8 ? '<p class="note">Hay ' + (hits.length - 8) + ' más: siga escribiendo para afinar.</p>' : '';
    box.innerHTML = hits.slice(0, 8).map(function (r, i) {
      var how = r.cat === 'btl' ? esc('Envío gratis en el sitio del Bituaj Leumí') : r.email ? '✉️ <bdi dir="ltr">' + esc(r.email) + '</bdi>' : r.url ? 'Hay sitio oficial' : 'Solo fax según la fuente';
      return '<button type="button" class="fx-hit" data-h="' + i + '" aria-pressed="' + (st.to === 'hit' && st.hit && st.hit.n === r.n) + '"><b>' + esc(r.n) + '</b><small>' + how + ' · fax <bdi dir="ltr">' + esc(r.fax.map(pretty).join(', ')) + '</bdi></small></button>';
    }).join('') + more;
    if (full) track(d, 1);
  }
  function pretty(f) { return f.length === 10 ? f.slice(0, 3) + '-' + f.slice(3) : f.slice(0, 2) + '-' + f.slice(2); }
  // הכפתור "לכתוב לגילעד" בסעיף הפקס האמיתי, עם המספר שהוקלד
  function askLink() {
    var d = onlyDigits($('fx-fax').value), a = $('fx-ask'); if (!a) return;
    var t = 'Hola Gilad Rachamim, tengo que enviar un fax urgente al ' + (d.length >= 9 ? pretty(d) : '____') + ' y no encontré un correo.\nFecha límite: ____';
    a.href = 'https://wa.me/972584049049?text=' + encodeURIComponent(t);
  }
  function track(d, found) { if (lookSent === d) return; lookSent = d; used('lookup', { found: found }); }
  $('fx-fax').addEventListener('input', function () {
    if (!DB) loadDB().then(drawHits, function () { $('fx-hits').innerHTML = '<p class="pd-err">No se pudo cargar la base. Revise la conexión a Internet y vuelva a intentarlo.</p>'; });
    drawHits();
  });
  $('fx-hits').addEventListener('input', function (e) {
    if (e.target.id !== 'fx-paste') return;
    var em = e.target.value.trim();
    st.email = em; $('fx-email').value = em; first = false; save(); stale();
    if (/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(em) && st.pasteSent !== em) { st.pasteSent = em; used('paste_email'); }
  });
  if ($('fx-ask')) { askLink(); $('fx-ask').addEventListener('click', function () { used('ask_gilad'); }); }
  $('fx-hits').addEventListener('click', function (e) {
    var s = e.target.closest('[data-s]'); if (s) { used(s.getAttribute('data-s')); return; }
    var b = e.target.closest('[data-h]'); if (!b) return;
    var r = hits[+b.getAttribute('data-h')]; if (!r) return;
    var old = cur();
    st.to = 'hit'; st.hit = { n: r.n, cat: r.cat, email: r.email, url: r.url, src: r.src, checked: r.checked };
    if (!st.dest || st.dest === old.dest) { st.dest = r.n; $('fx-dest').value = r.n; }
    if (r.email) { st.email = r.email; $('fx-email').value = r.email; }
    first = false; save(); stale(); drawTo(); drawHits(); preview();
    used('pick', { found: 1, cat: r.cat });
    $('fx-how').scrollIntoView({ block: 'nearest' });
  });
  function drawUI() {
    $('fx-go').disabled = busy;
    $('fx-go').textContent = busy ? 'Preparando…' : 'Preparar el archivo para enviar (' + pagesCount() + ' páginas)';
    var n = items.length;
    $('fx-list').innerHTML = items.map(function (it, i) {
      var th = it.pdf || it.demo ? '<span class="tz-th">' + (it.demo ? '📝' : '📄') + '</span>' : '<span class="tz-th"><img src="' + it.u + '" alt="" style="transform:rotate(' + it.rot + 'deg)"></span>';
      return '<li>' + th + '<span><span class="pg">' + (it.pdf ? 'Archivo PDF' : 'Página') + ' ' + (i + 1) + '</span>' +
        (it.demo ? '<span class="fx-demo">Ejemplo: elimínelo y fotografíe el suyo</span>' : '<span class="nm">' + esc(it.f.name) + '</span>') +
        '<span class="tz-bt"><button type="button" data-a="up" data-i="' + i + '" aria-label="Subir"' + (i ? '' : ' disabled') + '>▲</button>' +
        '<button type="button" data-a="down" data-i="' + i + '" aria-label="Bajar"' + (i < n - 1 ? '' : ' disabled') + '>▼</button>' +
        (it.pdf ? '' : '<button type="button" data-a="rot" data-i="' + i + '" aria-label="Girar">⟳ Girar</button>') +
        '<button type="button" data-a="del" data-i="' + i + '" aria-label="Eliminar">✕</button></span></span></li>';
    }).join('');
    preview();
  }
  function add(list) {
    var fl = [].slice.call(list || []), got = 0;
    items = items.filter(function (it) { return !it.demo; });
    fl.forEach(function (f) {
      if (/pdf$/i.test(f.type) || /\.pdf$/i.test(f.name)) {
        got++; var it = { f: f, pdf: true, pages: 1, rot: 0 }; items.push(it);
        // מספר העמודים לדף השער
        script(LIB).then(function () { return readBuf(f); }).then(function (b) { return window.PDFLib.PDFDocument.load(b, { ignoreEncryption: true }); })
          .then(function (d) { it.pages = d.getPageCount(); drawUI(); }).catch(function () {});
      } else if (/^image\//.test(f.type) || /\.(heic|heif|jpe?g|png|webp)$/i.test(f.name)) {
        got++; items.push({ f: f, u: URL.createObjectURL(f), rot: 0, pages: 1 });
      }
    });
    if (got) { if (first) { first = false; save(); } used('add', { n: got }); }
    stale(); drawUI();
  }
  function fill() {
    FIELDS.forEach(function (f) { $('fx-' + f).value = st[f] || ''; if (DEMO[f] && f !== 'dest' && f !== 'note') $('fx-' + f).placeholder = 'Ej.: ' + DEMO[f]; });
    $('fx-scan').checked = st.scan;
  }
  FIELDS.forEach(function (f) {
    $('fx-' + f).addEventListener('input', function () { st[f] = this.value; first = false; save(); stale(); preview(); if (f === 'email' && result) sendButtons(); });
  });
  $('fx-id').addEventListener('input', function () { stale(); preview(); });
  $('fx-scan').addEventListener('change', function () { st.scan = this.checked; save(); stale(); });
  $('fx-to').addEventListener('click', function (e) {
    var b = e.target.closest('[data-k]'); if (!b) return;
    var old = cur(); st.to = b.getAttribute('data-k'); var t = cur();
    if (!st.dest || st.dest === old.dest) { st.dest = t.dest; $('fx-dest').value = t.dest; }
    save(); stale(); drawTo(); preview();
    used('to');
    if (t.k === 'other') $('fx-email').focus();
  });
  $('fx-file').addEventListener('change', function () { add(this.files); this.value = ''; });
  $('fx-cam').addEventListener('change', function () { add(this.files); this.value = ''; });
  $('fx-list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return;
    var i = +b.getAttribute('data-i'), a = b.getAttribute('data-a'), t;
    if (a === 'up' && i > 0) { t = items[i - 1]; items[i - 1] = items[i]; items[i] = t; }
    else if (a === 'down' && i < items.length - 1) { t = items[i + 1]; items[i + 1] = items[i]; items[i] = t; }
    else if (a === 'rot') items[i].rot = (items[i].rot + 90) % 360;
    else if (a === 'del') { if (items[i].u) URL.revokeObjectURL(items[i].u); items.splice(i, 1); }
    stale(); drawUI();
  });
  $('fx-go').addEventListener('click', go);

  if (first) items.push({ demo: true, rot: 0, pages: 1 });
  fill(); drawTo(); drawUI();
})();
