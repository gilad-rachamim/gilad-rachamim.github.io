/* מנוע הקריאה של "הקראת טקסט": קובץ סרוק ותמונות מהטלפון -> טקסט, הכול במכשיר (tesseract.js + pdf.js).
   מטפל בדף ששוכב על הצד או הפוך, בסריקה של שני עמודים יחד, ובשכבת טקסט שגויה שסורקים מוסיפים לקובץ. */
(function () {
  'use strict';
  var V = location.origin + '/assets/vendor/tesseract/';
  var scripts = {};
  function script(src) {
    if (scripts[src]) return scripts[src];
    var s = document.createElement('script');
    // בלי תשובה מהשרת (סינון אינטרנט) לא מחכים לנצח
    scripts[src] = window.kelimOcr.guard(90000, function (ok, bad) {
      s.src = src; s.onload = ok;
      s.onerror = function () { bad(new Error('load')); };
      document.head.appendChild(s);
    }).catch(function () { delete scripts[src]; s.remove(); throw new Error('load'); });
    return scripts[src];
  }
  var workerP = null;
  function worker() {
    if (!workerP) workerP = window.kelimOcr.worker('heb').catch(function () { workerP = null; throw new Error('load'); });
    return workerP;
  }
  // זיהוי שנתקע לא נשאר תלוי: עוצרים, ובפעם הבאה נפתח worker חדש
  function recognize(w, img) {
    return window.kelimOcr.recognize(w, img).catch(function (e) { if (e && e.message === 'stall') { workerP = null; throw new Error('load'); } throw e; });
  }

  // ---------- האם שכבת הטקסט של הקובץ אמיתית ----------
  var COMMON = /^[ו]?(של|את|על|לא|כי|הוא|היא|זה|זאת|גם|אני|היה|או|כל|אל|עם|אם|מה|יש|אשר|אין|רק|the|and|of|to|is|in|for|with|that)$/i;
  function looksFake(t) {
    var w = String(t || '').split(/\s+/).map(function (x) { return x.replace(/^[^A-Za-zא-ת]+|[^A-Za-zא-ת]+$/g, ''); }).filter(Boolean);
    if (w.length < 8) return true;
    var hit = 0;
    w.forEach(function (x) { if (COMMON.test(x)) hit++; });
    return hit / w.length < 0.03;
  }

  // ---------- עיבוד התמונה ----------
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function draw(c) { var g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); return g; }
  function rotate(src, deg) {
    if (!deg) return src;
    var side = deg === 90 || deg === 270, c = canvas(side ? src.height : src.width, side ? src.width : src.height), g = draw(c);
    g.translate(c.width / 2, c.height / 2); g.rotate(deg * Math.PI / 180); g.drawImage(src, -src.width / 2, -src.height / 2);
    return c;
  }
  function crop(src, x, y, w, h) { var c = canvas(w, h); draw(c).drawImage(src, x, y, w, h, 0, 0, c.width, c.height); return c; }
  // כמה "דיו" יש בכל שורה ובכל עמודה, על עותק מוקטן
  function profiles(src) {
    var k = Math.min(1, 800 / Math.max(src.width, src.height)), c = canvas(src.width * k, src.height * k), g = draw(c);
    g.drawImage(src, 0, 0, c.width, c.height);
    var d = g.getImageData(0, 0, c.width, c.height).data, rows = new Float64Array(c.height), cols = new Float64Array(c.width), sum = 0, i;
    for (i = 0; i < d.length; i += 4) sum += d[i] + d[i + 1] + d[i + 2];
    var thr = sum / (d.length / 4) / 3 * 0.75;
    for (var y = 0; y < c.height; y++) for (var x = 0; x < c.width; x++) {
      i = (y * c.width + x) * 4;
      if ((d[i] + d[i + 1] + d[i + 2]) / 3 < thr) { rows[y] += 1 / c.width; cols[x] += 1 / c.height; }
    }
    return { rows: rows, cols: cols, k: k };
  }
  // דגימה מאמצע הדף, לבדוק לאיזה כיוון הכתב נקרא
  function score(w, c) {
    
    var part = crop(c, c.width * 0.08, c.height * 0.22, c.width * 0.84, c.height * 0.45);
    return recognize(w, part).then(function (r) { return String(r.data.text || '').replace(/[^א-ת]/g, '').length < 15 ? r.data.confidence / 2 : r.data.confidence; });
  }
  // מנסים את הכיוונים לפי הסדר, ועוצרים בראשון שנקרא טוב
  function orient(w, src, state) {
    if (state.deg !== undefined) return Promise.resolve(state.deg);
    var best = 0, top = -1;
    return [0, 90, 270, 180].reduce(function (chain, deg) {
      return chain.then(function () {
        if (top >= 70) return;
        return score(w, rotate(src, deg)).then(function (s) { if (s > top) { top = s; best = deg; } });
      });
    }, Promise.resolve()).then(function () { state.deg = best; return best; });
  }
  // שני עמודים בסריקה אחת: חותכים בקפל, והימני קודם
  function spread(c) {
    if (c.width <= c.height * 1.2) return [c];
    var p = profiles(c), cols = p.cols, from = Math.floor(cols.length * 0.38), to = Math.ceil(cols.length * 0.62);
    var best = 0, bestAt = -1, run = 0, dark = 0, darkAt = -1;
    for (var i = from; i < to; i++) {
      if (cols[i] < 0.02) { run++; if (run > best) { best = run; bestAt = i - run / 2; } } else run = 0;
      if (cols[i] > dark) { dark = cols[i]; darkAt = i; }
    }
    // בלי קפל ברור (רווח לבן רחב או פס שחור) זה עמוד אחד רחב, ולא חותכים באמצע השורות
    if (best < cols.length * 0.03 && dark <= 0.5) return [c];
    var at = best >= cols.length * 0.03 ? bestAt : darkAt;
    var x = Math.round(at / p.k);
    return [crop(c, x, 0, c.width - x, c.height), crop(c, 0, 0, x, c.height)];
  }

  // ---------- מתוצאת הזיהוי לטקסט נקי ----------
  function tidy(data, seen) {
    var lines = String(data.text || '').split('\n').map(function (l) {
      return l.replace(/[|_~^<>{}\[\]\\=₪¬•■]+/g, ' ').replace(/\s+/g, ' ').replace(/^\s*[-–.,'/%]+\s+/, '').trim();
    });
    lines = lines.filter(function (l, i) {
      if (!l) return true;
      var letters = (l.match(/[א-תA-Za-z]/g) || []).length;
      if (letters < 2 || letters < l.replace(/\s/g, '').length * 0.4) return false;
      return true;
    });
    // כותרת עליונה עם מספר עמוד ("שם הפרק | 27") לא מוקראת
    var first = 0;
    while (first < lines.length && !lines[first]) first++;
    for (var k = first; k < Math.min(first + 2, lines.length); k++) {
      if (lines[k] && /\d/.test(lines[k]) && lines[k].split(' ').length <= 6 && !/[.?!:]$/.test(lines[k])) lines[k] = '';
    }
    // כותרת רצה שכבר הופיעה בראש עמוד קודם לא מוקראת שוב
    var top = 0;
    while (top < lines.length && !lines[top]) top++;
    if (top < lines.length && lines[top].split(' ').length <= 5) {
      var core = lines[top].split(' ').filter(function (x) { return /^[א-תA-Za-z]{3,}$/.test(x); }).join(' ');
      if (core) { if (seen[core]) lines[top] = ''; seen[core] = true; }
    }
    var out = [], cur = '', width = 0;
    lines.forEach(function (l) { width = Math.max(width, l.length); });
    lines.forEach(function (l) {
      if (!l) return;
      if (/[א-ת]-$/.test(cur)) cur = cur.slice(0, -1) + l; else cur = cur ? cur + ' ' + l : l;
      if (l.length < width * 0.7 && /[.?!:"'״]$/.test(l)) { out.push(cur); cur = ''; }
    });
    if (cur) out.push(cur);
    return out.join('\n').replace(/^(?:[\d:;.,*\-\/%]+\s+)+/, '').replace(/(\s+[\d*:]{1,4})+$/, '');
  }
  function ocrCanvas(src, state) {
    var reused = state.deg !== undefined;
    return worker().then(function (w) {
      return orient(w, src, state).then(function (deg) {
        var texts = [], confs = [];
        return spread(rotate(src, deg)).reduce(function (chain, part) {
          return chain.then(function () { return recognize(w, part); }).then(function (r) {
            var t = tidy(r.data, state.heads || (state.heads = {}));
            if (r.data.confidence >= 40 && t.length >= 10) { texts.push(t); confs.push(r.data.confidence); }
          });
        }, Promise.resolve()).then(function () {
          var conf = confs.length ? confs.reduce(function (a, b) { return a + b; }) / confs.length : 0;
          if (conf < 60) { delete state.deg; if (reused) return ocrCanvas(src, state); }
          return { text: texts.join('\n'), conf: conf };
        });
      });
    });
  }

  // ---------- מקורות: תמונות וקובץ PDF ----------
  function imageCanvas(f) {
    return new Promise(function (ok, bad) {
      var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () {
        var L = Math.max(im.naturalWidth, im.naturalHeight), k = L > 2800 ? 2800 / L : Math.min(3, Math.max(1, 2000 / L));
        var c = canvas(im.naturalWidth * k, im.naturalHeight * k), g = draw(c);
        g.filter = 'grayscale(1) contrast(1.25)'; g.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u); ok(c);
      };
      im.onerror = function () { URL.revokeObjectURL(u); bad(new Error('img')); };
      im.src = u;
    });
  }
  function imagePage(f) { return function () { return imageCanvas(f).then(function (c) { return { canvas: c }; }); }; }
  function isImage(f) { return /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i.test(f.name || ''); }
  function isPdf(f) { return f.type === 'application/pdf' || /\.pdf$/i.test(f.name || ''); }
  function sortImages(list) {
    return list.slice().sort(function (a, b) { return String(a.name).localeCompare(String(b.name), undefined, { numeric: true }) || a.lastModified - b.lastModified; });
  }
  function pdfLib() {
    return (window.pdfjsLib ? Promise.resolve() : script('/assets/vendor/pdfjs/pdf.min.js')).then(function () {
      if (!window.pdfjsLib) { delete scripts['/assets/vendor/pdfjs/pdf.min.js']; throw new Error('load'); } // דף חסימה במקום הקובץ
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.js';
      return window.pdfjsLib;
    });
  }
  function hasImage(lib, page) {
    return page.getOperatorList().then(function (ops) {
      var O = lib.OPS, kinds = [O.paintImageXObject, O.paintInlineImageXObject, O.paintImageMaskXObject, O.paintJpegXObject];
      return ops.fnArray.some(function (fn) { return fn !== undefined && kinds.indexOf(fn) >= 0; });
    });
  }
  // מחזיר לכל עמוד: { text } אם יש טקסט אמיתי, או { scan: true } אם צריך לקרוא את התמונה
  function openPdf(buf, onProgress) {
    return pdfLib().then(function (lib) {
      var task, kick;
      return window.kelimOcr.guard(90000, function (ok, bad, k) { // 90 שניות בלי אף עמוד חדש = תקוע
      kick = k;
      task = lib.getDocument({ data: buf });
      task.promise.then(function (doc) {
        kick();
        var info = [], chain = Promise.resolve();
        function one(i) {
          return doc.getPage(i).then(function (page) {
            return page.getTextContent().then(function (tc) {
              var t = tc.items.map(function (it) { return (it.str || '') + (it.hasEOL ? '\n' : ''); }).join('').replace(/[ \t]+\n/g, '\n').trim();
              if (!looksFake(t)) { info.push({ text: t }); return; }
              return hasImage(lib, page).then(function (img) { info.push(img ? { scan: true, text: '' } : { text: t }); });
            });
          }).then(function () { kick(); if (onProgress) onProgress(i, doc.numPages); });
        }
        for (var i = 1; i <= doc.numPages; i++) chain = chain.then(one.bind(null, i));
        return chain.then(function () {
          return {
            scanned: info.some(function (p) { return p.scan; }),
            texts: info.map(function (p) { return p.text; }),
            pages: info.map(function (p, k) {
              return function () {
                if (!p.scan) return Promise.resolve({ text: p.text });
                return doc.getPage(k + 1).then(function (page) {
                  var v = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: 2900 / Math.max(v.width, v.height) });
                  var c = canvas(vp.width, vp.height);
                  return page.render({ canvasContext: draw(c), viewport: vp, intent: 'print' }).promise.then(function () { page.cleanup(); return { canvas: c }; });
                });
              };
            })
          };
        });
      }).then(ok, bad);
      }).catch(function (e) {
        // תקוע, או שקובץ ה-worker חסום: זה כשל טעינה ולא קובץ פגום
        if (e && /stall|worker/i.test(e.message)) { if (task) task.destroy().catch(function () {}); throw new Error('load'); }
        throw e;
      });
    });
  }
  function readPage(getter, state) {
    return getter().then(function (p) {
      if (!p.canvas) return { text: p.text || '', conf: 100 };
      return ocrCanvas(p.canvas, state).then(function (r) { p.canvas.width = p.canvas.height = 1; return r; });
    });
  }

  // המסך לא נכבה בזמן שקוראים ומקריאים
  var lock = null, wanted = false;
  function awake(on) {
    wanted = on;
    if (!navigator.wakeLock) return;
    if (!on) { if (lock) { lock.release().catch(function () {}); lock = null; } return; }
    if (lock) return;
    navigator.wakeLock.request('screen').then(function (l) {
      if (!wanted) { l.release().catch(function () {}); return; }
      lock = l; l.addEventListener('release', function () { lock = null; });
    }).catch(function () {});
  }
  document.addEventListener('visibilitychange', function () { if (wanted && document.visibilityState === 'visible') awake(true); });

  window.HKScan = { openPdf: openPdf, imagePage: imagePage, isImage: isImage, isPdf: isPdf, sortImages: sortImages, readPage: readPage, looksFake: looksFake, awake: awake };
})();
