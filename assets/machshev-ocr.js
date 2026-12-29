// תמונה לטקסט (/kelim/machshev/ocr/) – מזהים טקסט בעברית ובאנגלית מתוך תמונה, צילום או צילום מסך, ומעתיקים.
// הכול בדפדפן עם tesseract.js (קוד פתוח, Apache-2.0) מתוך assets/vendor/tesseract – נטען רק בלחיצה, בלי CDN. שום תמונה לא עולה לשרת.
// לפני הזיהוי: הגדלה של תמונה קטנה (צלע ארוכה עד ~2000, עד פי 3), גווני אפור, והפיכת צבעים כשהרקע כהה – משפר מאוד צילומי מסך וצילומים.
// מדידה: window.toolUsed – file / paste / sample / ocr / copy / download / share, פעם אחת לכל פעולה בביקור. בלי שמות קבצים ובלי הטקסט.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('oc-file')) return;
  var SAMPLE = '/assets/demo/ocr-dugma.jpg';
  var KEY = 'kelim-machshev-ocr';
  var files = null, busy = false, done = {}, worker = null, wLang = '', prevUrl = null, txtUrl = null;
  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'machshev_ocr', { action: x }); }
  function msg(t, cls) { var m = $('oc-msg'); m.textContent = t; m.className = cls || ''; }
  function lang() { var r = document.querySelector('input[name=oc-lang]:checked'); return r ? r.value : 'heb'; }
  function plan(t, cls) { var p = $('oc-plan'); p.textContent = t || ''; p.className = 'kd-plan' + (cls ? ' ' + cls : ''); }
  function setText(t) {
    var a = $('oc-text'); a.value = t;
    $('oc-copy').disabled = !t;
    if (txtUrl) { URL.revokeObjectURL(txtUrl); txtUrl = null; }
    var dl = $('oc-dl');
    if (t) { txtUrl = URL.createObjectURL(new Blob(['﻿' + t], { type: 'text/plain;charset=utf-8' })); dl.href = txtUrl; dl.download = 'טקסט מהתמונה.txt'; }
    dl.hidden = !t;
    $('oc-share').hidden = !(t && navigator.share);
  }
  // PDF: כל עמוד הופך לתמונה בדפדפן (pdf.js מתוך assets/vendor) ונכנס לאותו זיהוי
  var PDFMAX = 50;
  function isPdf(f) { return f && (f.type === 'application/pdf' || /\.pdf$/i.test(f.name || '')); }
  function pdfPages(f) {
    var P = location.origin + '/assets/vendor/pdfjs/';
    var lib = window.pdfjsLib ? Promise.resolve() : script(P + 'pdf.min.js');
    return window.kelimOcr.guard(60000, function (ok, bad) { lib.then(ok, bad); }).then(function () {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = P + 'pdf.worker.min.js';
      return f.arrayBuffer();
    }).then(function (buf) {
      return window.kelimOcr.guard(60000, function (ok, bad) { window.pdfjsLib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise.then(ok, bad); });
    }).then(function (doc) {
      var out = [], n = Math.min(doc.numPages, PDFMAX), i = 1;
      function next() {
        if (i > n) { var all = doc.numPages; doc.destroy(); return { pages: out, cut: all > PDFMAX ? all : 0 }; }
        msg('קוראים את ה-PDF – עמוד ' + i + ' מתוך ' + n + '…', '');
        return window.kelimOcr.guard(90000, function (ok, bad) { doc.getPage(i).then(function (pg) {
          var v = pg.getViewport({ scale: 1 }), v2 = pg.getViewport({ scale: 2000 / Math.max(v.width, v.height) });
          var c = document.createElement('canvas'); c.width = Math.round(v2.width); c.height = Math.round(v2.height);
          return pg.render({ canvasContext: c.getContext('2d'), viewport: v2 }).promise.then(function () {
            return new Promise(function (ok, bad) { c.toBlob(function (b) { if (b) ok(b); else bad(new Error('blob')); }, 'image/jpeg', 0.92); });
          });
        }).then(ok, bad); }).then(function (b) { out.push(new File([b], 'עמוד ' + i + '.jpg', { type: 'image/jpeg' })); i++; return next(); });
      }
      return next();
    });
  }
  function isPg(f) { return !!f && /^עמוד \d+\.jpg$/.test(f.name || ''); }
  function usePdf(all) {
    var out = [], cut = 0, i = 0;
    busy = true; $('oc-go').disabled = true; used('pdf'); setText(''); plan(''); msg('קוראים את ה-PDF…', '');
    function next() {
      if (i >= all.length) return Promise.resolve();
      var f = all[i++];
      if (!isPdf(f)) { out.push(f); return next(); }
      return pdfPages(f).then(function (r) { out = out.concat(r.pages); cut = cut || r.cut; return next(); });
    }
    next().then(function () {
      busy = false; $('oc-go').disabled = false;
      useFiles(out, 'file');
      if (cut) plan('ב-PDF יש ' + cut + ' עמודים – מזהים את ' + PDFMAX + ' הראשונים.', 'warn');
    }, function (e) {
      busy = false; $('oc-go').disabled = false;
      msg(e && e.name === 'PasswordException' ? 'ה-PDF נעול בסיסמה. שומרים עותק בלי סיסמה ומנסים שוב.' : e && (e.message === 'stall' || e.message === 'load') ? 'קריאת ה-PDF נתקעה. מרעננים את הדף ומנסים שוב; אם האינטרנט מסונן, ייתכן שהוא חוסם את hakelim.com/assets/vendor/pdfjs.' : 'לא הצלחנו לקרוא את ה-PDF. בודקים שהקובץ תקין ומנסים שוב.', 'warn');
    });
  }
  function useFiles(list, how) {
    if (busy) return;
    if ([].some.call(list || [], isPdf)) { usePdf([].slice.call(list)); return; }
    var arr = [].slice.call(list || []).filter(function (f) { return f && f.size && (/^image\//.test(f.type) || /\.(jpe?g|png|webp|bmp|gif|tiff?)$/i.test(f.name || '')); });
    if (!arr.length) { msg(/heic|heif/i.test(list && list[0] ? list[0].name + list[0].type : '') ? 'תמונת HEIC מהאייפון – קודם ממירים אותה ל-JPG בכלי HEIC ל-JPG שלנו, ואז מזהים כאן.' : 'בוחרים תמונה או PDF – JPG, PNG, WEBP או PDF.', 'warn'); return; }
    files = arr; used(how || 'file');
    if (prevUrl) URL.revokeObjectURL(prevUrl);
    prevUrl = URL.createObjectURL(arr[0]);
    var im = $('oc-img'); im.src = prevUrl; im.alt = 'התמונה שנבחרה';
    $('oc-info').textContent = arr.length === 1 ? (arr[0].name || 'צילום מסך מודבק') : arr.length + (isPg(arr[0]) ? ' עמודים' : ' תמונות') + ' – הטקסט של כולן יופיע ברצף, לפי הסדר';
    setText(''); msg('לוחצים "לזהות את הטקסט".', ''); plan('');
  }
  $('oc-file').addEventListener('change', function () { useFiles(this.files); this.value = ''; });
  var drop = $('oc-drop');
  ['dragover', 'dragenter'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function () { drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function (ev) { ev.preventDefault(); if (ev.dataTransfer) useFiles(ev.dataTransfer.files); });
  // הדבקת צילום מסך (Ctrl+V) – בכל מקום בדף, חוץ מתוך תיבת הטקסט
  document.addEventListener('paste', function (ev) {
    if (ev.target && ev.target.id === 'oc-text') return;
    var it = ev.clipboardData && ev.clipboardData.items, out = [];
    if (!it) return;
    for (var i = 0; i < it.length; i++) if (it[i].kind === 'file' && /^image\//.test(it[i].type)) { var f = it[i].getAsFile(); if (f) out.push(f); }
    if (out.length) { ev.preventDefault(); useFiles(out, 'paste'); }
  });
  [].forEach.call(document.querySelectorAll('input[name=oc-lang]'), function (r) { r.addEventListener('change', function () { try { localStorage.setItem(KEY, JSON.stringify({ l: lang() })); } catch (e) {} }); });

  function script(src) {
    return new Promise(function (ok, bad) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { bad(new Error('load')); }; document.head.appendChild(s); });
  }
  // הטעינה עצמה, זמני התקיעה וההודעות על כשל – ב-assets/ocr-engine.js
  function getWorker(l, onp) {
    if (worker && wLang === l) return Promise.resolve(worker);
    if (worker) worker.terminate();
    worker = null; wLang = '';
    return window.kelimOcr.worker(l, onp).then(function (w) { worker = w; wLang = l; return w; });
  }
  function loadImg(src) {
    return new Promise(function (ok, bad) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { bad(new Error('img')); }; im.src = src; });
  }
  // הכנת התמונה: הגדלה, אפור, והפיכה כשהרקע כהה
  function prep(im) {
    var W = im.naturalWidth, H = im.naturalHeight, L = Math.max(W, H);
    var k = L < 2000 ? Math.min(3, 2000 / L) : 1;
    if (L * k > 4000) k = 4000 / L;
    var c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k);
    var g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
    var d = g.getImageData(0, 0, c.width, c.height), p = d.data, n = p.length, sum = 0;
    for (var i = 0; i < n; i += 4) { var y = (p[i] * 299 + p[i + 1] * 587 + p[i + 2] * 114) / 1000; p[i] = p[i + 1] = p[i + 2] = y; sum += y; }
    if (sum / (n / 4) < 110) for (var j = 0; j < n; j += 4) p[j] = p[j + 1] = p[j + 2] = 255 - p[j];
    g.putImageData(d, 0, 0);
    return c;
  }
  var STAT = { 'loading tesseract core': 'טוענים את רכיב הזיהוי', 'initializing tesseract': 'מכינים את רכיב הזיהוי', 'loading language traineddata': 'טוענים את מילון השפה', 'initializing api': 'מכינים את רכיב הזיהוי', 'recognizing text': 'מזהים טקסט' };

  $('oc-go').addEventListener('click', function () {
    if (busy) return;
    busy = true; $('oc-go').disabled = true;
    var isSample = !files, list = files || [null], l = lang(), p = $('oc-prog'), parts = [], confs = [], i = 0;
    p.hidden = false; p.value = 0; setText('');
    msg(isSample ? 'מזהים את תמונת הדוגמה…' : 'מזהים…', '');
    plan('בפעם הראשונה נטען רכיב הזיהוי (כמה מגה-בייט) – אחר כך זה מהיר יותר.', '');
    var t0 = Date.now(), stage = '';
    var tick = setInterval(function () { var el = $('oc-plan'); if (stage) el.textContent = stage + ' (' + Math.round((Date.now() - t0) / 1000) + ' שנ׳)'; }, 1000);
    p.removeAttribute('value');
    var onp = function (st, v) {
      var base = i / list.length, part = 1 / list.length;
      if (st === 'recognizing text') p.value = base + part * v; else if (st === 'loading language traineddata' && v > 0 && v < 1) p.value = v; else p.removeAttribute('value');
      var t = STAT[st]; if (t) { stage = t + (list.length > 1 && st === 'recognizing text' ? ' – תמונה ' + (i + 1) + ' מתוך ' + list.length : '') + '…' + (st === 'loading language traineddata' && v > 0 && v < 1 ? ' ' + Math.round(v * 100) + '%' : ''); plan(stage, ''); }
    };
    function next() {
      if (i >= list.length) return Promise.resolve();
      var f = list[i], u = f ? URL.createObjectURL(f) : SAMPLE;
      return getWorker(l, onp).then(function (w) {
        return loadImg(u).then(function (im) { if (f) URL.revokeObjectURL(u); return window.kelimOcr.recognize(w, prep(im), onp); });
      }).then(function (r) {
        var t = (r.data.text || '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
        parts.push(list.length > 1 ? (isPg(f) ? '— עמוד ' : '— תמונה ') + (i + 1) + ' —\n' + (t || '(לא נמצא טקסט)') : t);
        if (t) confs.push(r.data.confidence || 0);
      }, function (e) {
        if (e && (e.message === 'load' || e.message === 'stall')) { if (e.message === 'stall') { worker = null; wLang = ''; } throw e; }
        if (list.length === 1) throw e;
        parts.push('— תמונה ' + (i + 1) + ' —\n(לא הצלחנו לפתוח את התמונה)');
      }).then(function () { i++; p.value = i / list.length; return next(); });
    }
    next().then(function () {
      var text = parts.join('\n\n').trim(), c = confs.length ? Math.round(confs.reduce(function (a, b) { return a + b; }, 0) / confs.length) : 0;
      setText(confs.length ? text : '');
      if (!confs.length) { msg('לא מצאנו טקסט בתמונה. בודקים שהטקסט חד וברור, ושבחרתם את השפה הנכונה למעלה.', 'warn'); plan(''); return; }
      plan('ביטחון הזיהוי: ' + c + '%' + (c < 70 ? ' – כדאי לבדוק את הטקסט. תמונה חדה, ישרה ומוארת היטב תיתן תוצאה טובה יותר.' : ''), c < 70 ? 'warn' : '');
      msg(isSample ? 'מוכן! זו הייתה דוגמה – עכשיו בוחרים תמונה משלכם למעלה, או מדביקים צילום מסך (Ctrl+V).' : 'מוכן! הטקסט זוהה אצלכם במכשיר, שום תמונה לא עלתה לאינטרנט. אפשר לתקן מילים ישר בתיבה ואז להעתיק.', 'ok');
      used(isSample ? 'sample' : 'ocr');
    }).catch(function (e) {
      setText(''); plan('');
      msg(e && e.message === 'load' ? 'לא הצלחנו לטעון את רכיב הזיהוי – אחד הקבצים לא ירד או נעצר באמצע. אם יש לכם אינטרנט מסונן (כמו נטפרי או רימון), ייתכן שהסינון חוסם אותו: מבקשים מספק הסינון לאשר את hakelim.com/assets/vendor/tesseract ומנסים שוב.' + (e.where ? ' (לצילום מסך – נעצר ב: ' + e.where + ')' : '') :
        e && e.message === 'stall' ? 'הזיהוי נעצר ולא התקדם. מרעננים את הדף ומנסים שוב, עם פחות עמודים או תמונה קטנה יותר, או במחשב.' :
        e && /memory|allocation|RangeError/i.test(String(e.name) + String(e.message)) ? 'התמונה גדולה מדי לזיכרון של המכשיר. נסו תמונה קטנה יותר, או במחשב.' :
        'לא הצלחנו לקרוא את התמונה. נסו לשמור אותה מחדש כ-JPG או PNG.', 'warn');
    }).then(function () { clearInterval(tick); busy = false; $('oc-go').disabled = false; p.hidden = true; });
  });
  $('oc-text').addEventListener('input', function () { var t = this.value; $('oc-copy').disabled = !t; });
  $('oc-copy').addEventListener('click', function () {
    var a = $('oc-text'), t = a.value, b = this;
    if (!t) return;
    var ok = function () { b.textContent = '✅ הועתק'; setTimeout(function () { b.textContent = '📋 להעתיק את הטקסט'; }, 1800); used('copy'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { a.select(); try { document.execCommand('copy'); ok(); } catch (e) {} });
    else { a.select(); try { document.execCommand('copy'); ok(); } catch (e) {} }
  });
  $('oc-dl').addEventListener('click', function () {
    var t = $('oc-text').value; if (!t) return;
    if (txtUrl) URL.revokeObjectURL(txtUrl);
    txtUrl = URL.createObjectURL(new Blob(['﻿' + t], { type: 'text/plain;charset=utf-8' })); this.href = txtUrl;
    used('download');
  });
  $('oc-share').addEventListener('click', function () {
    var t = $('oc-text').value; if (!t) return;
    navigator.share({ text: t }).then(function () { used('share'); }).catch(function () {});
  });
  try {
    var sv = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (sv) { var a = document.querySelector('input[name=oc-lang][value="' + sv.l + '"]'); if (a) a.checked = true; }
  } catch (e) {}
})();
