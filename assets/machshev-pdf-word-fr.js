// המרת PDF לוורד (/kelim/machshev/pdf-word/) – שכבת הטקסט של ה-PDF לקובץ DOCX, עם עברית בכיוון הנכון.
// הכול בדפדפן: PDF.js (עותק מקומי ב-assets/vendor, נטען רק בלחיצה) קורא את הטקסט, assets/docx.js בונה DOCX.
// סידור: שורות לפי גובה, בשורה עברית מימין לשמאל ורצף אנגלית/מספרים משמאל לימין, חיבור אותיות שנחתכו,
// היפוך סוגריים בשורות עבריות, פסקה חדשה ברווח גדול, כותרת לפי גודל גופן. PDF סרוק (בלי טקסט) – הודעה כנה.
// מדידה: window.toolUsed – file / sample / convert / download / share / copy, פעם אחת לכל פעולה. בלי שמות קבצים.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var V = '/assets/vendor/';
  var SAMPLE = { url: '/assets/mah-magia-leoved-sheputar.pdf', name: 'Ce qui revient à un salarié licencié.pdf' };
  var HEB = /[֐-׿יִ-ﭏ]/, HEBG = /[֐-׿יִ-ﭏ]/g, LAT = /[A-Za-z0-9À-ɏ]/, LATG = /[A-Za-z0-9À-ɏ]/g;
  var MIRROR = { '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<' };

  // ---- מנוע: מערך עמודים של פריטי טקסט (כמו getTextContent) -> בלוקים ל-kelimDocx
  function cls(s) { return HEB.test(s) ? 'r' : LAT.test(s) ? 'l' : 'n'; }
  function lineOf(items) {
    var heb = 0, lat = 0;
    items.forEach(function (it) { heb += (it.s.match(HEBG) || []).length; lat += (it.s.match(LATG) || []).length; });
    var rtl = heb > 0 && heb * 3 >= lat;
    items.sort(function (p, q) { return rtl ? (q.x + q.w) - (p.x + p.w) : p.x - q.x; });
    if (rtl) {
      // רצף של פריטי אנגלית/מספרים (עם סימנים ביניהם) – חוזר לסדר משמאל לימין
      var i = 0, k, out = [];
      while (i < items.length) {
        if (items[i].c === 'l') {
          k = i; var end = i;
          while (k + 1 < items.length && items[k + 1].c !== 'r') { k++; if (items[k].c === 'l') end = k; }
          out = out.concat(items.slice(i, end + 1).reverse()); i = end + 1;
        } else { items[i].m = true; out.push(items[i]); i++; }
      }
      items = out;
    }
    function build(mirror) {
      var t = '', prev = null;
      items.forEach(function (it) {
        if (it.s === ' ') { if (t && !/\s$/.test(t)) t += ' '; return; }
        if (prev) {
          var gap = Math.max(it.x - (prev.x + prev.w), prev.x - (it.x + it.w));
          if (gap >= 0.15 * Math.max(it.size, prev.size) && !/\s$/.test(t) && !/^\s/.test(it.s)) t += ' ';
        }
        t += mirror && it.m ? it.s.replace(/[()[\]{}<>]/g, function (ch) { return MIRROR[ch]; }) : it.s;
        prev = it;
      });
      return t.replace(/\s+/g, ' ').trim();
    }
    var size = 0; items.forEach(function (it) { if (it.size > size) size = it.size; });
    var t1 = build(true), t0 = rtl ? build(false) : t1;
    return { t: t1, t0: t0, rtl: rtl, size: size, y: items[0].y };
  }
  function pageLines(raw) {
    var items = [];
    raw.forEach(function (it) {
      if (!it.str) return; // פריט ריק (סוף שורה)
      var tr = it.transform, size = Math.hypot(tr[2], tr[3]) || it.height || 10, sp = !it.str.replace(/\s/g, '');
      items.push({ s: sp ? ' ' : it.str, x: tr[4], y: tr[5], w: it.width || 0, size: size, c: sp ? 'n' : cls(it.str) });
    });
    items.sort(function (p, q) { return q.y - p.y; });
    var lines = [], cur = [], cy = null;
    items.forEach(function (it) {
      if (cy !== null && Math.abs(it.y - cy) > 0.45 * it.size) { lines.push(cur); cur = []; cy = null; }
      cur.push(it); if (cy === null) cy = it.y;
    });
    if (cur.length) lines.push(cur);
    return lines.map(lineOf).filter(function (l) { return l.t; });
  }
  function median(a) { if (!a.length) return 0; a = a.slice().sort(function (p, q) { return p - q; }); return a[a.length >> 1]; }
  function toBlocks(pages) {
    var all = [], sizes = [];
    pages.forEach(function (raw) { var ls = pageLines(raw); all.push(ls); ls.forEach(function (l) { sizes.push(l.size); }); });
    // סוגריים: יש קבצים שבהם הסוגריים בשורה עברית יוצאים הפוכים ויש שלא – בוחרים לפי כל המסמך את הגרסה המאוזנת
    function bad(t) { var d = 0, n = 0; for (var i = 0; i < t.length; i++) { var ch = t[i]; if (ch === '(') d++; else if (ch === ')') { if (d) d--; else n++; } } return n + d; }
    var b1 = 0, b0 = 0;
    all.forEach(function (ls) { ls.forEach(function (l) { if (l.rtl) { b1 += bad(l.t); b0 += bad(l.t0); } }); });
    if (b0 < b1) all.forEach(function (ls) { ls.forEach(function (l) { l.t = l.t0; }); });
    var body = median(sizes) || 10, blocks = [], chars = 0;
    all.forEach(function (ls, pi) {
      if (pi && blocks.length) blocks.push({ pageBreak: true });
      var gaps = []; for (var i = 1; i < ls.length; i++) gaps.push(ls[i - 1].y - ls[i].y);
      var lg = median(gaps.filter(function (g) { return g > 0; })) || body * 1.3, para = null;
      ls.forEach(function (l, i) {
        chars += l.t.length;
        var head = l.size > body * 1.18, gap = i ? ls[i - 1].y - l.y : 0;
        var brk = !para || head || para.head || gap > lg * 1.5 || l.rtl !== para.rtl || Math.abs(l.size - para.sz) > body * 0.12;
        if (brk) {
          para = { t: l.t, rtl: l.rtl, head: head, sz: l.size };
          blocks.push(para);
        } else para.t += (/-$/.test(para.t) && !l.rtl ? '' : ' ') + l.t;
      });
    });
    blocks.forEach(function (b) {
      if (b.pageBreak) return;
      b.size = b.head ? Math.min(40, Math.max(28, Math.round(b.sz / body * 24))) : 24;
      b.bold = b.head; b.after = b.head ? 120 : 160;
      delete b.head; delete b.sz;
    });
    return { blocks: blocks, chars: chars };
  }
  window.kelimPdfWord = { toBlocks: toBlocks, pageLines: pageLines };
  if (!$('pw-file')) return;

  var KEY = 'kelim-machshev-pdf-word';
  var file = null, isSample = true, url = null, blob = null, outName = '', busy = false, done = {}, text = '', libs = null;
  function used(a) { if (done[a]) return; done[a] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'machshev_pdf_word', { action: a }); }
  function mb(b) { return b >= 1048576 ? (b / 1048576).toFixed(1) + ' Mo' : Math.max(1, Math.round(b / 1024)) + ' Ko'; }
  function msg(t, c) { var m = $('pw-msg'); m.textContent = t; m.className = c || ''; }
  function script(src, name) {
    return new Promise(function (ok, bad) {
      var s = document.createElement('script'), t = setTimeout(fail, 60000);
      function fail() { clearTimeout(t); s.remove(); bad(new Error('load')); }
      s.src = src; s.onload = function () { clearTimeout(t); if (window[name]) ok(); else fail(); }; s.onerror = fail;
      document.head.appendChild(s);
    });
  }
  // worker של PDF.js שלא נטען (סינון אינטרנט) לא מחזיר תשובה אף פעם, לכן יש מגבלת זמן לפתיחה
  function openPdf(data) {
    var task = window.pdfjsLib.getDocument({ data: data, isEvalSupported: false });
    return new Promise(function (ok, bad) {
      var t = setTimeout(function () { bad(new Error('load')); task.destroy(); }, 60000);
      task.promise.then(function (d) { clearTimeout(t); ok(d); }, function (e) { clearTimeout(t); bad(/worker/i.test(e && e.message) ? new Error('load') : e); });
    });
  }
  function load() {
    if (!libs) libs = Promise.all([script(V + 'pdfjs/pdf.min.js', 'pdfjsLib'), window.kelimDocx ? 0 : script('/assets/docx.js', 'kelimDocx')]).then(function () {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = V + 'pdfjs/pdf.worker.min.js';
    }).catch(function (e) { libs = null; throw e; });
    return libs;
  }
  function info() { $('pw-info').textContent = isSample ? 'Fichier d\'exemple : ' + SAMPLE.name + ' – choisissez votre propre fichier en haut' : file.name + ' · ' + mb(file.size); }
  function reset() { if (url) { URL.revokeObjectURL(url); url = null; } blob = null; text = ''; $('pw-box').hidden = true; $('pw-prev').hidden = true; }
  function useFile(f) {
    if (!f) return;
    if (!/pdf$/i.test(f.type) && !/\.pdf$/i.test(f.name)) { reset(); $('pw-box').hidden = false; msg('Choisissez un fichier PDF.', 'warn'); return; }
    file = f; isSample = false; reset(); info(); used('file');
    load().catch(function () {});
    convert();
  }
  $('pw-file').addEventListener('change', function () { useFile(this.files[0]); this.value = ''; });
  var drop = $('pw-drop');
  ['dragover', 'dragenter'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function () { drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function (ev) { ev.preventDefault(); if (ev.dataTransfer && ev.dataTransfer.files) useFile(ev.dataTransfer.files[0]); });

  function convert() {
    if (busy) return;
    busy = true; $('pw-go').disabled = true; reset(); $('pw-box').hidden = false; msg('Lecture du texte du PDF…'); $('pw-size').textContent = '';
    var getBuf = isSample ? fetch(SAMPLE.url).then(function (r) { if (!r.ok) throw new Error('load'); return r.arrayBuffer(); }) : file.arrayBuffer();
    var nPages = 0;
    Promise.all([load(), getBuf]).then(function (r) {
      return openPdf(new Uint8Array(r[1]));
    }).then(function (doc) {
      nPages = doc.numPages;
      var pages = [], chain = Promise.resolve();
      for (var i = 1; i <= nPages; i++) (function (i) {
        chain = chain.then(function () { return doc.getPage(i); }).then(function (pg) { return pg.getTextContent(); })
          .then(function (tc) { pages.push(tc.items); if (nPages > 3) msg('Lecture de la page ' + i + ' sur ' + nPages + '…'); });
      })(i);
      return chain.then(function () { return pages; });
    }).then(function (pages) {
      var r = toBlocks(pages);
      if (r.chars < 15 * Math.max(1, nPages) && r.chars < 200) { var e = new Error('scan'); throw e; }
      var bn = (isSample ? SAMPLE.name : file.name).replace(/\.pdf$/i, '').replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'Document';
      outName = bn + '.docx';
      blob = window.kelimDocx(r.blocks, { rtl: true }); url = URL.createObjectURL(blob);
      text = r.blocks.filter(function (b) { return !b.pageBreak; }).map(function (b) { return b.t; }).join('\n\n');
      var a = $('pw-dl'); a.href = url; a.download = outName; a.hidden = false;
      $('pw-share').hidden = !(navigator.canShare && navigator.canShare({ files: [new File([blob], outName, { type: blob.type })] }));
      $('pw-size').textContent = nPages + ' pages · ' + mb(blob.size);
      var pv = $('pw-prev'); pv.innerHTML = '';
      r.blocks.slice(0, 40).forEach(function (b) {
        if (b.pageBreak) { pv.appendChild(document.createElement('hr')); return; }
        var p = document.createElement(b.bold ? 'h3' : 'p'); p.textContent = b.t; p.dir = b.rtl ? 'rtl' : 'ltr'; pv.appendChild(p);
      });
      pv.hidden = false; $('pw-copy').hidden = false;
      msg(isSample ? 'C\'est prêt ! Ce n\'était qu\'un exemple – choisissez maintenant votre PDF en haut.' : 'C\'est prêt ! Le fichier a été créé sur votre appareil, rien n\'a été envoyé sur Internet.', 'ok');
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
      used(isSample ? 'sample' : 'convert');
    }).catch(function (e) {
      var m = e && e.message;
      msg(m === 'scan' ? 'Ce PDF ne contient presque pas de texte – il s\'agit probablement d\'un scan (la photo d\'une page). Cette image ne peut pas être convertie en texte ici ; voyez plus bas « PDF scanné – que faire ».' :
        m === 'load' ? 'Impossible de charger l\'outil. Vérifiez votre connexion Internet et réessayez.' :
        /password/i.test(m || '') || (e && e.name === 'PasswordException') ? 'Le fichier est protégé par un mot de passe. Ouvrez-le, enregistrez une copie sans mot de passe et réessayez.' :
        'Impossible de lire le fichier. Il est peut-être endommagé.', 'warn');
      $('pw-copy').hidden = true; $('pw-dl').hidden = true; $('pw-share').hidden = true; $('pw-prev').hidden = true;
    }).then(function () { busy = false; $('pw-go').disabled = false; });
  }
  $('pw-go').addEventListener('click', convert);
  $('pw-dl').addEventListener('click', function () { used('download'); });
  $('pw-share').addEventListener('click', function () {
    if (!blob) return;
    var f = new File([blob], outName, { type: blob.type });
    navigator.share({ files: [f], title: f.name }).then(function () { used('share'); }).catch(function () {});
  });
  $('pw-copy').addEventListener('click', function () {
    if (!text || !navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(function () { $('pw-copy').textContent = '✓ Texte copié'; used('copy'); setTimeout(function () { $('pw-copy').textContent = 'Copier le texte'; }, 2000); });
  });
  info();
})();
