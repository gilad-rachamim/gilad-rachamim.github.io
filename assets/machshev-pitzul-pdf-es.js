// פיצול PDF (/kelim/machshev/pitzul-pdf/) – הפרדת דפים מקובץ PDF לקבצים נפרדים, בתוך הדפדפן.
// שלושה מצבים: כל עמוד לקובץ משלו / טווחים ("1-3, 5, 8-") – כל טווח קובץ / שליפת עמודים נבחרים לקובץ אחד.
// pdf-lib ו-JSZip (עותקים מקומיים ב-assets/vendor) נטענים רק כשבוחרים קובץ או מפצלים. שום קובץ לא עולה לשרת.
// בכניסה הכלי מוכן עם קובץ דוגמה (6 עמודים) – הקובץ עצמו נטען רק בלחיצה.
// מדידה: window.toolUsed – file / sample / split / download / share, פעם אחת לכל פעולה בביקור. בלי שמות קבצים.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var V = '/assets/vendor/';
  var SAMPLE = { url: '/assets/mismachim-leroe-cheshbon.pdf', name: 'Documentos para el contador.pdf', pages: 6 };

  // ---- פענוח טווחים: "1-3, 5, 8-" -> [[1,2,3],[5],[8..n]]. מחזיר {groups} או {error} בעברית.
  function parse(text, n) {
    var t = String(text || '').replace(/[–—־‐]/g, '-').replace(/עד/g, '-').replace(/[;\n،]/g, ',').replace(/\s+/g, '');
    if (!t) return { error: 'Indique las páginas que quiere, por ejemplo 1-3, 5' };
    var groups = [], parts = t.split(','), i, m, a, b, g, k;
    for (i = 0; i < parts.length; i++) {
      if (!parts[i]) continue;
      m = /^(\d*)-(\d*)$/.exec(parts[i]);
      if (m) {
        a = m[1] ? +m[1] : 1; b = m[2] ? +m[2] : n;
        if (!m[1] && !m[2]) return { error: 'El rango «' + parts[i] + '» está vacío. Escriba, por ejemplo, 2-4.' };
      } else if (/^\d+$/.test(parts[i])) { a = b = +parts[i]; }
      else return { error: 'No entendimos «' + parts[i] + '». Escriba números de página y guiones, por ejemplo 1-3, 5, 8-' };
      if (a < 1 || b < 1) return { error: 'No existe la página 0. La primera página es la 1.' };
      if (a > n || b > n) return { error: 'El archivo tiene solo ' + pagesText(n) + ', y «' + parts[i] + '» se pasa del archivo.' };
      if (a > b) { k = a; a = b; b = k; }
      g = []; for (k = a; k <= b; k++) g.push(k);
      groups.push(g);
    }
    if (!groups.length) return { error: 'Indique las páginas que quiere, por ejemplo 1-3, 5' };
    return { groups: groups };
  }
  window.kelimPitzulParse = parse;
  if (!$('pz-file')) return;

  var KEY = 'kelim-machshev-pitzul-pdf';
  var file = null, isSample = true, pages = SAMPLE.pages, srcBuf = null, url = null, blob = null, outName = '', busy = false, done = {};
  function used(a) { if (done[a]) return; done[a] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'machshev_pitzul_pdf', { action: a }); }
  function mb(b) { return b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; }
  function msg(t, cls) { var m = $('pz-msg'); m.textContent = t; m.className = cls || ''; }
  var loaded = {};
  function script(src) {
    if (loaded[src]) return loaded[src];
    loaded[src] = new Promise(function (ok, bad) {
      var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { delete loaded[src]; bad(new Error('load')); };
      document.head.appendChild(s);
    });
    return loaded[src];
  }
  function mode() { var r = document.querySelector('input[name="pz-mode"]:checked'); return r ? r.value : 'each'; }
  function base() { var n = isSample ? SAMPLE.name : file.name; return n.replace(/\.pdf$/i, '').replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'archivo'; }
  function reset() { if (url) { URL.revokeObjectURL(url); url = null; } blob = null; $('pz-dl').hidden = true; $('pz-share').hidden = true; $('pz-size').textContent = ''; }

  function plan() {
    var m = mode(), all = [], k;
    for (k = 1; k <= pages; k++) all.push(k);
    if (m === 'each') return { groups: all.map(function (p) { return [p]; }) };
    var r = parse($('pz-ranges').value, pages);
    if (r.error) return r;
    if (m === 'pick') {
      var seen = {}, one = [];
      r.groups.forEach(function (g) { g.forEach(function (p) { if (!seen[p]) { seen[p] = 1; one.push(p); } }); });
      return { groups: [one] };
    }
    return r;
  }
  function pagesText(n) { return n === 1 ? 'una página' : n + ' páginas'; }
  function label(g) {
    if (g.length === 1) return 'Página ' + g[0];
    var run = true; for (var i = 1; i < g.length; i++) if (g[i] !== g[i - 1] + 1) run = false;
    return run ? 'Páginas ' + g[0] + '-' + g[g.length - 1] : pagesText(g.length);
  }
  function preview() {
    var m = mode();
    $('pz-rf').hidden = m === 'each';
    $('pz-info').textContent = (isSample ? 'Archivo de ejemplo: ' : '') + (isSample ? SAMPLE.name : file.name) + (pages ? ' · ' + pagesText(pages) : '');
    var p = pages ? plan() : null, el = $('pz-plan');
    if (!p) { el.textContent = 'Contando páginas…'; el.className = 'pz-plan'; }
    else if (p.error) { el.textContent = p.error; el.className = 'pz-plan warn'; }
    else {
      var g = p.groups;
      el.textContent = (g.length === 1 ? 'Obtendrá un solo archivo PDF: ' : 'Obtendrá ' + g.length + ' archivos PDF (en un archivo ZIP): ') +
        g.slice(0, 6).map(label).join(' · ') + (g.length > 6 ? ' · …' : '');
      el.className = 'pz-plan';
    }
    $('pz-go').disabled = busy || !p || !!p.error;
    if ($('pz-thumbs').children.length) markThumbs();
  }

  // ---- תמונות ממוזערות (PDF.js, נטען רק אחרי שבוחרים קובץ). לחיצה על עמוד = בחירה לשליפה
  var thumbFor = null;
  function compress(list) {
    var out = [], i = 0;
    while (i < list.length) { var j = i; while (j + 1 < list.length && list[j + 1] === list[j] + 1) j++; out.push(j > i ? list[i] + '-' + list[j] : String(list[i])); i = j + 1; }
    return out.join(', ');
  }
  function marked() {
    if (mode() !== 'pick') return {};
    var r = parse($('pz-ranges').value, pages), on = {};
    if (!r.error) r.groups.forEach(function (g) { g.forEach(function (p) { on[p] = 1; }); });
    return on;
  }
  function markThumbs() { var on = marked(); [].forEach.call($('pz-thumbs').children, function (b) { b.setAttribute('aria-pressed', on[+b.getAttribute('data-p')] ? 'true' : 'false'); }); }
  function thumbs(buf, key) {
    var box = $('pz-thumbs'); box.innerHTML = ''; box.hidden = true; thumbFor = key;
    Promise.all([script(V + 'pdfjs/pdf.min.js')]).then(function () {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = V + 'pdfjs/pdf.worker.min.js';
      return window.pdfjsLib.getDocument({ data: new Uint8Array(buf.slice(0)), isEvalSupported: false }).promise;
    }).then(function (doc) {
      if (thumbFor !== key) return;
      box.hidden = false;
      var n = Math.min(doc.numPages, 80), chain = Promise.resolve();
      for (var i = 1; i <= n; i++) (function (i) {
        var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-p', i); b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', 'Página ' + i + ': seleccionar para extraerla'); b.innerHTML = '<span>' + i + '</span>'; box.appendChild(b);
        chain = chain.then(function () { return thumbFor === key && doc.getPage(i); }).then(function (pg) {
          if (!pg) return;
          var vp = pg.getViewport({ scale: 1 }), sc = 120 / vp.width, v2 = pg.getViewport({ scale: sc }), c = document.createElement('canvas');
          c.width = Math.round(v2.width); c.height = Math.round(v2.height); b.insertBefore(c, b.firstChild);
          return pg.render({ canvasContext: c.getContext('2d'), viewport: v2 }).promise;
        });
      })(i);
      markThumbs();
    }).catch(function () { box.hidden = true; });
  }
  $('pz-thumbs').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b || busy) return;
    var p = +b.getAttribute('data-p'), on = marked(), list = [];
    if (mode() !== 'pick') { document.querySelector('input[name="pz-mode"][value="pick"]').checked = true; on = {}; }
    if (on[p]) delete on[p]; else on[p] = 1;
    for (var k = 1; k <= pages; k++) if (on[k]) list.push(k);
    $('pz-ranges').value = compress(list); reset(); preview();
  });

  function useFile(f) {
    if (!f) return;
    if (!/pdf$/i.test(f.type) && !/\.pdf$/i.test(f.name)) { msg('Solo se puede dividir un archivo PDF.', 'warn'); $('pz-box').hidden = false; return; }
    file = f; isSample = false; srcBuf = null; pages = 0; reset(); $('pz-box').hidden = true; preview(); used('file');
    script(V + 'pdf-lib/pdf-lib.min.js').then(function () { return f.arrayBuffer(); }).then(function (b) {
      srcBuf = b; thumbs(b, f); return PDFLib.PDFDocument.load(b, { ignoreEncryption: true });
    }).then(function (d) {
      if (file !== f) return;
      pages = d.getPageCount();
      if (pages < 2) { $('pz-box').hidden = false; msg('Este archivo tiene una sola página: no hay nada que dividir.', 'warn'); }
      if (pages === 2 && mode() !== 'each' && !$('pz-ranges').value) $('pz-ranges').value = '1, 2';
      preview();
    }).catch(function (e) {
      if (file !== f) return;
      $('pz-box').hidden = false;
      msg(e && e.message === 'load' ? 'No se pudo cargar la herramienta. Revise la conexión a Internet e inténtelo de nuevo.' : 'No se pudo leer el archivo. Quizá esté protegido con contraseña o dañado.', 'warn');
      $('pz-plan').textContent = '';
    });
  }
  $('pz-file').addEventListener('change', function () { useFile(this.files[0]); this.value = ''; });
  var drop = $('pz-drop');
  ['dragover', 'dragenter'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function () { drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function (ev) { ev.preventDefault(); if (ev.dataTransfer && ev.dataTransfer.files) useFile(ev.dataTransfer.files[0]); });
  [].forEach.call(document.querySelectorAll('input[name="pz-mode"]'), function (r) { r.addEventListener('change', function () { reset(); preview(); }); });
  $('pz-ranges').addEventListener('input', function () { reset(); preview(); });

  function source() {
    if (srcBuf) return Promise.resolve(srcBuf);
    if (isSample) return fetch(SAMPLE.url).then(function (r) { if (!r.ok) throw new Error('load'); return r.arrayBuffer(); }).then(function (b) { srcBuf = b; return b; });
    return file.arrayBuffer().then(function (b) { srcBuf = b; return b; });
  }

  $('pz-go').addEventListener('click', function () {
    var p = plan(); if (busy || p.error) return;
    busy = true; reset(); preview(); $('pz-box').hidden = false; msg('Dividiendo…', '');
    var L, outs = [];
    var libs = [script(V + 'pdf-lib/pdf-lib.min.js')];
    if (p.groups.length > 1) libs.push(script(V + 'jszip/jszip-3.10.1.min.js'));
    Promise.all(libs).then(source).then(function (buf) {
      L = window.PDFLib;
      return L.PDFDocument.load(buf, { ignoreEncryption: true });
    }).then(function (src) {
      var chain = Promise.resolve();
      p.groups.forEach(function (g) {
        chain = chain.then(function () { return L.PDFDocument.create(); }).then(function (out) {
          return out.copyPages(src, g.map(function (x) { return x - 1; })).then(function (pp) {
            pp.forEach(function (x) { out.addPage(x); });
            out.setTitle(base() + ' – ' + label(g)); out.setProducer('hakelim.com');
            return out.save();
          }).then(function (bytes) { outs.push({ g: g, bytes: bytes }); });
        });
      });
      return chain;
    }).then(function () {
      var b = base();
      function nm(g) { return b + ' - ' + label(g) + '.pdf'; }
      if (outs.length === 1) {
        outName = nm(outs[0].g);
        return new Blob([outs[0].bytes], { type: 'application/pdf' });
      }
      var z = new window.JSZip(), names = {};
      outs.forEach(function (o, i) {
        var n = String(i + 1).padStart(2, '0') + ' ' + nm(o.g);
        if (names[n]) n = i + '-' + n; names[n] = 1;
        z.file(n, o.bytes);
      });
      outName = b + ' - dividido.zip';
      return z.generateAsync({ type: 'blob', mimeType: 'application/zip' });
    }).then(function (bl) {
      blob = bl; url = URL.createObjectURL(blob);
      var a = $('pz-dl'); a.href = url; a.download = outName; a.hidden = false;
      a.textContent = outs.length > 1 ? '⬇️ Descargar ' + outs.length + ' archivos (ZIP)' : '⬇️ Descargar el archivo';
      $('pz-share').hidden = !(navigator.canShare && navigator.canShare({ files: [new File([blob], outName, { type: blob.type })] }));
      $('pz-size').textContent = mb(blob.size) + ' · ' + (outs.length > 1 ? outs.length + ' archivos' : pagesText(outs[0].g.length));
      msg(isSample ? '¡Listo! Era solo un ejemplo: ahora elija su archivo arriba.' : '¡Listo! La división se hizo en su dispositivo, nada se envió a Internet.', 'ok');
      try { localStorage.setItem(KEY, JSON.stringify({ mode: mode(), ranges: $('pz-ranges').value })); } catch (e) {}
      if (isSample && thumbFor !== 'sample') thumbs(srcBuf, 'sample');
      used(isSample ? 'sample' : 'split');
    }).catch(function (e) {
      msg(e && e.message === 'load' ? 'No se pudo cargar la herramienta. Revise la conexión a Internet e inténtelo de nuevo.' : 'No se pudo dividir. El archivo quizá esté protegido con contraseña o dañado.', 'warn');
    }).then(function () { busy = false; preview(); });
  });
  $('pz-dl').addEventListener('click', function () { used('download'); });
  $('pz-share').addEventListener('click', function () {
    if (!blob) return;
    var f = new File([blob], outName, { type: blob.type });
    navigator.share({ files: [f], title: f.name }).then(function () { used('share'); }).catch(function () {});
  });
  try {
    var sv = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (sv && sv.mode) { var r = document.querySelector('input[name="pz-mode"][value="' + sv.mode + '"]'); if (r) r.checked = true; }
  } catch (e) {}
  preview();
})();
