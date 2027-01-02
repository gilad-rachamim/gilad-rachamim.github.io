// המרת PDF לתמונה (/kelim/machshev/pdf-jpg/) – כל עמוד ב-PDF הופך לתמונת JPG או PNG, בתוך הדפדפן.
// PDF.js ו-JSZip (עותקים מקומיים ב-assets/vendor) נטענים רק כשבוחרים קובץ או ממירים. שום קובץ לא עולה לשרת.
// בכניסה הכלי מוכן עם קובץ דוגמה (6 עמודים) – הקובץ עצמו נטען רק בלחיצה.
// מדידה: window.toolUsed – file / sample / convert / download / share, פעם אחת לכל פעולה בביקור. בלי שמות קבצים.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var V = '/assets/vendor/';
  var SAMPLE = { url: '/assets/mismachim-leroe-cheshbon.pdf', name: 'Documents pour le comptable.pdf', pages: 6 };

  // ---- פענוח עמודים: "1-3, 5, 8-" -> [1,2,3,5,8..n] (בלי כפילויות, לפי הסדר). מחזיר {pages} או {error} בעברית.
  function pagesText(n) { return n === 1 ? 'une page' : n + ' pages'; }
  function parse(text, n) {
    var t = String(text || '').replace(/[–—־‐]/g, '-').replace(/עד/g, '-').replace(/[;\n،]/g, ',').replace(/\s+/g, '');
    if (!t) return { error: 'Indiquez les pages voulues, par exemple 1-3, 5' };
    var out = [], seen = {}, parts = t.split(','), i, m, a, b, k;
    for (i = 0; i < parts.length; i++) {
      if (!parts[i]) continue;
      m = /^(\d*)-(\d*)$/.exec(parts[i]);
      if (m) {
        if (!m[1] && !m[2]) return { error: 'La plage « ' + parts[i] + ' » est vide. Écrivez par exemple 2-4.' };
        a = m[1] ? +m[1] : 1; b = m[2] ? +m[2] : n;
      } else if (/^\d+$/.test(parts[i])) { a = b = +parts[i]; }
      else return { error: 'Nous n’avons pas compris « ' + parts[i] + ' ». Écrivez des numéros de page et des tirets, par exemple 1-3, 5' };
      if (a < 1 || b < 1) return { error: 'Il n’y a pas de page 0. La première page est la 1.' };
      if (a > n || b > n) return { error: 'Le fichier compte seulement ' + pagesText(n) + ', et « ' + parts[i] + ' » dépasse le fichier.' };
      if (a > b) { k = a; a = b; b = k; }
      for (k = a; k <= b; k++) if (!seen[k]) { seen[k] = 1; out.push(k); }
    }
    if (!out.length) return { error: 'Indiquez les pages voulues, par exemple 1-3, 5' };
    return { pages: out };
  }
  window.kelimPdfJpgParse = parse;
  if (!$('pj-file')) return;

  var KEY = 'kelim-machshev-pdf-jpg';
  var file = null, isSample = true, pages = SAMPLE.pages, srcBuf = null, doc = null, docFor = null, busy = false, done = {};
  var outs = [], zipUrl = null, zipBlob = null, zipName = '';
  function used(a) { if (done[a]) return; done[a] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'machshev_pdf_jpg', { action: a }); }
  function mb(b) { return b >= 1048576 ? (b / 1048576).toFixed(1) + ' Mo' : Math.max(1, Math.round(b / 1024)) + ' Ko'; }
  function msg(t, cls) { var m = $('pj-msg'); m.textContent = t; m.className = cls || ''; }
  var loaded = {};
  function script(src, name) {
    if (loaded[src]) return loaded[src];
    loaded[src] = new Promise(function (ok, bad) {
      var s = document.createElement('script'), t = setTimeout(fail, 60000);
      function fail() { clearTimeout(t); s.remove(); delete loaded[src]; bad(new Error('load')); }
      s.src = src; s.onload = function () { clearTimeout(t); if (window[name]) ok(); else fail(); }; s.onerror = fail;
      document.head.appendChild(s);
    });
    return loaded[src];
  }
  // worker של PDF.js שלא נטען (סינון אינטרנט) לא מחזיר תשובה אף פעם, לכן יש מגבלת זמן לפתיחה
  function openPdf(data) {
    var task = window.pdfjsLib.getDocument({ data: data, isEvalSupported: false });
    return new Promise(function (ok, bad) {
      var t = setTimeout(function () { bad(new Error('load')); task.destroy(); }, 60000);
      task.promise.then(function (d) { clearTimeout(t); ok(d); }, function (e) { clearTimeout(t); bad(/worker/i.test(e && e.message) ? new Error('load') : e); });
    });
  }
  function radio(name, def) { var r = document.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : def; }
  function fmt() { return radio('pj-fmt', 'jpg'); }
  function dpi() { return +radio('pj-dpi', '150'); }
  function which() { return radio('pj-which', 'all'); }
  function base() { var n = isSample ? SAMPLE.name : file.name; return n.replace(/\.pdf$/i, '').replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'fichier'; }
  function reset() {
    outs.forEach(function (o) { URL.revokeObjectURL(o.url); }); outs = [];
    if (zipUrl) { URL.revokeObjectURL(zipUrl); zipUrl = null; } zipBlob = null;
    $('pj-grid').innerHTML = ''; $('pj-dl').hidden = true; $('pj-share').hidden = true; $('pj-size').textContent = '';
  }

  function plan() {
    var all = [], k;
    for (k = 1; k <= pages; k++) all.push(k);
    if (which() === 'all') return { pages: all };
    return parse($('pj-ranges').value, pages);
  }
  function preview() {
    $('pj-rf').hidden = which() === 'all';
    $('pj-info').textContent = (isSample ? 'Fichier d’exemple : ' + SAMPLE.name : file.name) + (pages ? ' · ' + pagesText(pages) : '');
    var p = pages ? plan() : null, el = $('pj-plan');
    if (!p) { el.textContent = 'Comptage des pages…'; el.className = 'kd-plan'; }
    else if (p.error) { el.textContent = p.error; el.className = 'kd-plan warn'; }
    else {
      var n = p.pages.length, f = fmt().toUpperCase();
      el.textContent = (n === 1 ? 'Vous obtiendrez une seule image ' + f + ' (page ' + p.pages[0] + ')' : 'Vous obtiendrez ' + n + ' images ' + f + ' – une image par page, le tout réuni dans un fichier ZIP') + ' · ' + dpi() + ' DPI';
      el.className = 'kd-plan';
    }
    $('pj-go').disabled = busy || !p || !!p.error;
  }

  function source() {
    if (srcBuf) return Promise.resolve(srcBuf);
    if (isSample) return fetch(SAMPLE.url).then(function (r) { if (!r.ok) throw new Error('load'); return r.arrayBuffer(); }).then(function (b) { srcBuf = b; return b; });
    return file.arrayBuffer().then(function (b) { srcBuf = b; return b; });
  }
  function openDoc() {
    var key = isSample ? 'sample' : file;
    if (doc && docFor === key) return Promise.resolve(doc);
    return script(V + 'pdfjs/pdf.min.js', 'pdfjsLib').then(function () {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = V + 'pdfjs/pdf.worker.min.js';
      return source();
    }).then(function (buf) {
      return openPdf(new Uint8Array(buf.slice(0)));
    }).then(function (d) { if (doc && doc !== d) try { doc.destroy(); } catch (e) {} doc = d; docFor = key; return d; });
  }

  function useFile(f) {
    if (!f) return;
    if (!/pdf$/i.test(f.type) && !/\.pdf$/i.test(f.name)) { $('pj-box').hidden = false; msg('Ici, on ne convertit que des fichiers PDF. Pour transformer une image en PDF, il y a un autre outil – le lien est plus bas.', 'warn'); return; }
    file = f; isSample = false; srcBuf = null; pages = 0; reset(); $('pj-box').hidden = true; preview(); used('file');
    openDoc().then(function (d) {
      if (file !== f) return;
      pages = d.numPages; preview();
    }).catch(function (e) {
      if (file !== f) return;
      $('pj-box').hidden = false; $('pj-plan').textContent = '';
      msg(e && e.message === 'load' ? 'Impossible de charger l’outil. Vérifiez la connexion Internet et réessayez.' :
        e && e.name === 'PasswordException' ? 'Le fichier est protégé par un mot de passe. Ouvrez-le d’abord, enregistrez une copie sans mot de passe et réessayez.' : 'Impossible de lire le fichier. Il est peut-être endommagé.', 'warn');
    });
  }
  $('pj-file').addEventListener('change', function () { useFile(this.files[0]); this.value = ''; });
  var drop = $('pj-drop');
  ['dragover', 'dragenter'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function () { drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function (ev) { ev.preventDefault(); if (ev.dataTransfer && ev.dataTransfer.files) useFile(ev.dataTransfer.files[0]); });
  [].forEach.call(document.querySelectorAll('input[name="pj-fmt"],input[name="pj-dpi"],input[name="pj-which"]'), function (r) { r.addEventListener('change', function () { reset(); preview(); }); });
  $('pj-ranges').addEventListener('input', function () { reset(); preview(); });

  // עמוד ענק (שרטוט A0) ב-300 DPI יוצר קנבס שהטלפון לא מסוגל לו – מגבילים לכ-16 מגה-פיקסל, ומדווחים אם הוקטן
  var MAXPX = 16e6;
  function render(d, n, f, q) {
    return d.getPage(n).then(function (pg) {
      var vp = pg.getViewport({ scale: 1 }), sc = q / 72, shrunk = false;
      if (vp.width * vp.height * sc * sc > MAXPX) { sc = Math.sqrt(MAXPX / (vp.width * vp.height)); shrunk = true; }
      var v2 = pg.getViewport({ scale: sc }), c = document.createElement('canvas'), g = c.getContext('2d');
      c.width = Math.round(v2.width); c.height = Math.round(v2.height);
      if (f === 'jpg') { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
      return pg.render({ canvasContext: g, viewport: v2, background: f === 'jpg' ? 'rgb(255,255,255)' : 'rgba(0,0,0,0)' }).promise.then(function () {
        return new Promise(function (ok, bad) {
          c.toBlob(function (bl) { c.width = c.height = 0; if (bl) ok({ blob: bl, w: v2.width, h: v2.height, shrunk: shrunk }); else bad(new Error('blob')); }, f === 'jpg' ? 'image/jpeg' : 'image/png', 0.92);
        });
      }).then(function (r) { r.w = Math.round(r.w); r.h = Math.round(r.h); pg.cleanup(); return r; });
    });
  }

  $('pj-go').addEventListener('click', function () {
    var p = plan(); if (busy || p.error) return;
    busy = true; reset(); preview(); $('pj-box').hidden = false; msg('Conversion en cours…', '');
    var f = fmt(), q = dpi(), ext = f === 'jpg' ? '.jpg' : '.png', b = base(), shrunk = false;
    var libs = [script(V + 'pdfjs/pdf.min.js', 'pdfjsLib')];
    if (p.pages.length > 1) libs.push(script(V + 'jszip/jszip-3.10.1.min.js', 'JSZip'));
    Promise.all(libs).then(openDoc).then(function (d) {
      var chain = Promise.resolve(), grid = $('pj-grid');
      p.pages.forEach(function (n, i) {
        chain = chain.then(function () {
          msg('Conversion de la page ' + (i + 1) + ' sur ' + p.pages.length + '…', '');
          return render(d, n, f, q);
        }).then(function (r) {
          if (r.shrunk) shrunk = true;
          var name = b + (p.pages.length > 1 || pages > 1 ? ' - page ' + n : '') + ext, u = URL.createObjectURL(r.blob);
          outs.push({ n: n, name: name, blob: r.blob, url: u });
          var a = document.createElement('a'); a.href = u; a.download = name; a.className = 'pj-item';
          a.setAttribute('aria-label', 'Télécharger la page ' + n + ' en image');
          var im = document.createElement('img'); im.src = u; im.alt = 'Page ' + n; im.width = 120; im.height = Math.round(120 * r.h / r.w); im.loading = 'lazy';
          var s = document.createElement('span'); s.textContent = 'Page ' + n + ' · ' + r.w + '×' + r.h + ' · ' + mb(r.blob.size);
          a.appendChild(im); a.appendChild(s); grid.appendChild(a);
        });
      });
      return chain;
    }).then(function () {
      if (outs.length === 1) { zipBlob = outs[0].blob; zipName = outs[0].name; return zipBlob; }
      var z = new window.JSZip();
      outs.forEach(function (o) { z.file(o.name, o.blob); });
      zipName = b + ' - images.zip';
      return z.generateAsync({ type: 'blob', mimeType: 'application/zip' }).then(function (bl) { zipBlob = bl; return bl; });
    }).then(function (bl) {
      zipUrl = URL.createObjectURL(bl);
      var a = $('pj-dl'); a.href = zipUrl; a.download = zipName; a.hidden = false;
      a.textContent = outs.length > 1 ? '⬇️ Télécharger les ' + outs.length + ' images (ZIP)' : '⬇️ Télécharger l’image';
      var files = outs.map(function (o) { return new File([o.blob], o.name, { type: o.blob.type }); });
      $('pj-share').hidden = !(navigator.canShare && files.length <= 10 && navigator.canShare({ files: files }));
      $('pj-size').textContent = (outs.length > 1 ? outs.length + ' images' : 'Une image') + ' · ' + mb(bl.size);
      msg((isSample ? 'C’est prêt ! Ce n’était qu’un exemple – choisissez maintenant votre fichier en haut.' : 'C’est prêt ! La conversion s’est faite sur votre appareil, rien n’a été envoyé sur Internet.') +
        (outs.length > 1 ? ' Vous pouvez aussi toucher une image pour ne télécharger que celle-là.' : '') +
        (shrunk ? ' Une page particulièrement grande a été un peu réduite pour que l’appareil puisse la traiter.' : ''), 'ok');
      try { localStorage.setItem(KEY, JSON.stringify({ fmt: f, dpi: q })); } catch (e) {}
      used(isSample ? 'sample' : 'convert');
    }).catch(function (e) {
      reset();
      msg(e && e.message === 'load' ? 'Impossible de charger l’outil. Vérifiez la connexion Internet et réessayez.' :
        e && e.name === 'PasswordException' ? 'Le fichier est protégé par un mot de passe. Ouvrez-le d’abord, enregistrez une copie sans mot de passe et réessayez.' : 'La conversion a échoué. Le fichier est peut-être endommagé ou trop lourd pour l’appareil – essayez une résolution plus basse ou moins de pages.', 'warn');
    }).then(function () { busy = false; preview(); });
  });
  $('pj-dl').addEventListener('click', function () { used('download'); });
  $('pj-grid').addEventListener('click', function (ev) { if (ev.target.closest('a')) used('download'); });
  $('pj-share').addEventListener('click', function () {
    if (!outs.length) return;
    var files = outs.map(function (o) { return new File([o.blob], o.name, { type: o.blob.type }); });
    navigator.share({ files: files, title: base() }).then(function () { used('share'); }).catch(function () {});
  });
  try {
    var sv = JSON.parse(localStorage.getItem(KEY) || 'null'), r;
    if (sv && sv.fmt) { r = document.querySelector('input[name="pj-fmt"][value="' + sv.fmt + '"]'); if (r) r.checked = true; }
    if (sv && sv.dpi) { r = document.querySelector('input[name="pj-dpi"][value="' + sv.dpi + '"]'); if (r) r.checked = true; }
  } catch (e) {}
  preview();
})();
