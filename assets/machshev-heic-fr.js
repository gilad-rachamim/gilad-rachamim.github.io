// המרת HEIC ל-JPG (/kelim/machshev/heic/) – תמונות HEIC מהאייפון הופכות ל-JPG או PNG, אחת או הרבה יחד.
// הכול בדפדפן: בספארי החדש הדפדפן עצמו יודע לפתוח HEIC; בשאר הדפדפנים libheif (קוד פתוח, LGPL) רץ ב-WebAssembly
// מתוך assets/vendor/libheif ונטען רק בלחיצה. כמה תמונות – ZIP עם JSZip המקומי. שום קובץ לא עולה לשרת.
// מידע המיקום (EXIF) לא עובר לקובץ החדש – זה מכוון, כדי שתמונה ששולחים לא תגלה איפה צולמה.
// מדידה: window.toolUsed – file / sample / convert / download / share, פעם אחת לכל פעולה בביקור. בלי שמות קבצים.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('hc-file')) return;
  var V = '/assets/vendor/libheif/';
  var SAMPLE = { url: '/assets/demo/heic-dugma.heic', name: 'heic-dugma.heic' };
  var KEY = 'kelim-machshev-heic';
  var files = null, busy = false, done = {}, heifP = null, outs = [], zipUrl = null, single = null;
  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'machshev_heic', { action: x }); }
  function msg(t, cls) { var m = $('hc-msg'); m.textContent = t; m.className = cls || ''; $('hc-box').hidden = !t && !outs.length; }
  function mb(x) { return x >= 1048576 ? (x / 1048576).toFixed(1) + ' Mo' : Math.max(1, Math.round(x / 1024)) + ' Ko'; }
  function fmt() { var r = document.querySelector('input[name=hc-fmt]:checked'); return r ? r.value : 'jpg'; }
  function q() { var r = document.querySelector('input[name=hc-q]:checked'); return r ? +r.value : 0.9; }
  function isHeic(f) { return /\.(heic|heif|hif)$/i.test(f.name) || /image\/hei[cf]/i.test(f.type); }
  function reset() {
    outs.forEach(function (o) { URL.revokeObjectURL(o.url); }); outs = [];
    if (zipUrl) { URL.revokeObjectURL(zipUrl); zipUrl = null; } single = null;
    $('hc-grid').textContent = ''; $('hc-dl').hidden = true; $('hc-share').hidden = true; $('hc-size').textContent = '';
  }
  function plan() {
    var n = files ? files.length : 1, f = fmt() === 'png' ? 'PNG' : 'JPG';
    $('hc-qf').hidden = fmt() === 'png';
    $('hc-go').textContent = '🔄 Convertir en ' + f;
    $('hc-plan').textContent = n === 1 ? '1 photo sera convertie en ' + f + (f === 'JPG' ? ', qualité ' + ({ 0.95: 'maximale', 0.9: 'élevée', 0.8: 'réduite (petit fichier)' })[q()] : ' sans perte de qualité') + '.'
      : n + ' photos seront converties en ' + f + ' et téléchargées ensemble dans un seul fichier ZIP (vous pouvez aussi télécharger chaque photo séparément).';
    $('hc-go').disabled = busy;
  }
  function useFiles(list) {
    var arr = [].slice.call(list || []).filter(function (f) { return f && f.size; });
    if (!arr.length) return;
    var ok = arr.filter(isHeic);
    if (!ok.length) { msg(arr[0] && /^image\//.test(arr[0].type) ? 'Cette image n’est déjà plus au format HEIC (' + (arr[0].type.split('/')[1] || '').toUpperCase() + '), inutile de la convertir.' : 'Choisissez un fichier HEIC ou HEIF, le format des photos d’iPhone.', 'warn'); return; }
    files = ok; reset(); used('file');
    $('hc-prev').hidden = true;
    var tot = ok.reduce(function (s, f) { return s + f.size; }, 0);
    $('hc-info').textContent = (ok.length === 1 ? ok[0].name : ok.length + ' photos HEIC') + ' · ' + mb(tot) + (ok.length < arr.length ? ' · ' + (arr.length - ok.length) + ' fichiers non HEIC ignorés' : '');
    msg('', ''); plan();
  }
  $('hc-file').addEventListener('change', function () { useFiles(this.files); this.value = ''; });
  var drop = $('hc-drop');
  ['dragover', 'dragenter'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function () { drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function (ev) { ev.preventDefault(); if (ev.dataTransfer) useFiles(ev.dataTransfer.files); });
  [].forEach.call(document.querySelectorAll('input[name=hc-fmt],input[name=hc-q]'), function (r) { r.addEventListener('change', function () { reset(); msg('', ''); plan(); }); });

  // ---- טעינת libheif (רק בלחיצה)
  // קובץ חסום או תקוע (סינון אינטרנט) נגמר בשגיאת 'load' ולא בהמתנה בלי סוף
  function script(src, name) {
    return new Promise(function (ok, bad) {
      var s = document.createElement('script'), t = setTimeout(fail, 60000);
      function fail() { clearTimeout(t); s.remove(); bad(new Error('load')); }
      s.src = src; s.onload = function () { clearTimeout(t); if (window[name]) ok(); else fail(); }; s.onerror = fail; document.head.appendChild(s);
    });
  }
  // הורדה עם שומר: נכשלת אחרי 45 שניות בלי שום התקדמות, כך שגם רשת איטית מספיקה
  function wasm(url) {
    var ac = window.AbortController ? new AbortController() : null;
    return new Promise(function (ok, bad) {
      var t = null;
      function fail() { clearTimeout(t); bad(new Error('load')); if (ac) ac.abort(); }
      function kick() { clearTimeout(t); t = setTimeout(fail, 45000); }
      kick();
      fetch(url, ac ? { signal: ac.signal } : {}).then(function (r) {
        if (!r.ok) throw new Error('load');
        kick();
        if (!r.body || !r.body.getReader) return r.arrayBuffer().then(function (b) { return new Uint8Array(b); });
        var rd = r.body.getReader(), chunks = [], got = 0;
        return rd.read().then(function step(x) {
          if (x.done) { var all = new Uint8Array(got), at = 0; chunks.forEach(function (c) { all.set(c, at); at += c.length; }); return all; }
          chunks.push(x.value); got += x.value.length; kick(); return rd.read().then(step);
        });
      }).then(function (u) {
        if (u[0] !== 0 || u[1] !== 97 || u[2] !== 115 || u[3] !== 109) throw new Error('load'); // לא wasm: דף חסימה
        clearTimeout(t); ok(u.buffer);
      }).catch(fail);
    });
  }
  function heif() {
    if (heifP) return heifP;
    heifP = Promise.all([window.libheif ? 0 : script(V + 'libheif.js', 'libheif'), wasm(V + 'libheif.wasm')]).then(function (a) {
      return new Promise(function (ok, bad) {
        var fin = false, mod = null;
        var res = window.libheif({ wasmBinary: a[1], onRuntimeInitialized: function () { if (!fin && mod) { fin = true; ok(mod); } } });
        if (res && typeof res.then === 'function') res.then(function (m) { if (!fin) { fin = true; ok(m); } }, bad);
        else { mod = res; if (res && res.HeifDecoder && res.calledRun !== false) { setTimeout(function () { if (!fin) { fin = true; ok(res); } }, 0); } }
      });
    });
    heifP.catch(function () { heifP = null; });
    return heifP;
  }
  function decodeHeif(buf) {
    return heif().then(function (lib) {
      var dec = new lib.HeifDecoder(), imgs = dec.decode(new Uint8Array(buf));
      if (!imgs || !imgs.length) throw new Error('bad');
      var im = imgs.filter(function (x) { return x.is_primary && x.is_primary(); })[0] || imgs[0];
      var w = im.get_width(), h = im.get_height(), c = document.createElement('canvas'); c.width = w; c.height = h;
      var g = c.getContext('2d'), d = g.createImageData(w, h);
      return new Promise(function (ok, bad) {
        im.display(d, function (r) {
          imgs.forEach(function (x) { try { x.free(); } catch (e) {} });
          if (!r) return bad(new Error('bad'));
          g.putImageData(d, 0, 0); ok(c);
        });
      });
    });
  }
  // ספארי (macOS 14 / iOS 17 ומעלה) פותח HEIC לבד – מהיר יותר; אחרת libheif
  function toCanvas(blob) {
    var nat = window.createImageBitmap ? createImageBitmap(blob).then(function (bm) {
      var c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height; c.getContext('2d').drawImage(bm, 0, 0); if (bm.close) bm.close(); return c;
    }) : Promise.reject();
    return nat.catch(function () { return blob.arrayBuffer().then(decodeHeif); });
  }
  function enc(c) {
    var t = fmt() === 'png' ? 'image/png' : 'image/jpeg';
    return new Promise(function (ok, bad) {
      if (t === 'image/jpeg') { var g = c.getContext('2d'); g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
      c.toBlob(function (b) { if (b) ok(b); else bad(new RangeError('memory')); }, t, q());
    });
  }
  function outName(n) { return n.replace(/\.(heic|heif|hif)$/i, '') + (fmt() === 'png' ? '.png' : '.jpg'); }
  function zipLib() { return window.JSZip ? Promise.resolve(window.JSZip) : script('/assets/vendor/jszip/jszip-3.10.1.min.js', 'JSZip').then(function () { return window.JSZip; }); }

  $('hc-go').addEventListener('click', function () {
    if (busy) return;
    busy = true; reset(); plan();
    var isSample = !files, list = files || [null], p = $('hc-prog'), i = 0, w = 0, h = 0;
    p.hidden = false; p.value = 0; p.max = list.length;
    msg(isSample ? 'Chargement du fichier d’exemple et conversion…' : 'Conversion…', '');
    function next() {
      if (i >= list.length) return Promise.resolve();
      var f = list[i], get = f ? Promise.resolve(f) : fetch(SAMPLE.url).then(function (r) { if (!r.ok) throw new Error('load'); return r.blob(); });
      var name = f ? f.name : SAMPLE.name;
      if (list.length > 1) msg('Conversion de la photo ' + (i + 1) + ' sur ' + list.length + '…', '');
      return get.then(toCanvas).then(function (c) { w = c.width; h = c.height; return enc(c).then(function (b) { c.width = c.height = 0; return b; }); }).then(function (b) {
        outs.push({ name: outName(name), blob: b, url: URL.createObjectURL(b), w: w, h: h });
      }, function (e) {
        if (list.length === 1 || (e && e.message === 'load')) throw e;
        outs.push({ name: name, err: true });
      }).then(function () { i++; p.value = i; return next(); });
    }
    next().then(function () {
      var good = outs.filter(function (o) { return !o.err; }), bad = outs.length - good.length;
      if (!good.length) throw new Error('bad');
      var grid = $('hc-grid');
      outs.forEach(function (o) {
        if (o.err) return;
        var a = document.createElement('a'); a.href = o.url; a.download = o.name;
        var im = document.createElement('img'); im.src = o.url; im.alt = o.name; im.loading = 'lazy'; a.appendChild(im);
        a.appendChild(document.createTextNode(o.name)); a.addEventListener('click', function () { used('download'); });
        grid.appendChild(a);
      });
      var dl = $('hc-dl'), tot = good.reduce(function (s, o) { return s + o.blob.size; }, 0);
      if (good.length === 1) {
        single = good[0]; dl.href = single.url; dl.download = single.name; dl.textContent = '⬇️ Télécharger ' + (fmt() === 'png' ? 'PNG' : 'JPG');
        $('hc-size').textContent = mb(tot) + ' · ' + single.w + '×' + single.h;
        dl.hidden = false;
        $('hc-share').hidden = !(navigator.canShare && navigator.canShare({ files: [new File([single.blob], single.name, { type: single.blob.type })] }));
        return;
      }
      $('hc-size').textContent = good.length + ' photos · ' + mb(tot);
      return zipLib().then(function (JSZip) {
        var z = new JSZip(), seen = {};
        good.forEach(function (o) { var n = o.name, k = 2; while (seen[n]) n = o.name.replace(/(\.\w+)$/, ' (' + (k++) + ')$1'); seen[n] = 1; z.file(n, o.blob); });
        return z.generateAsync({ type: 'blob', compression: 'STORE' });
      }).then(function (zb) {
        zipUrl = URL.createObjectURL(zb); dl.href = zipUrl; dl.download = 'Photos ' + (fmt() === 'png' ? 'PNG' : 'JPG') + '.zip'; dl.textContent = '⬇️ Tout télécharger (ZIP)'; dl.hidden = false;
        if (bad) $('hc-size').textContent += ' · ' + bad + ' non converties';
      });
    }).then(function () {
      var good = outs.filter(function (o) { return !o.err; }).length;
      msg(isSample ? 'Terminé ! C’était un exemple : choisissez maintenant vos propres photos HEIC ci-dessus.' : (good === 1 ? 'Terminé ! La photo a été convertie' : 'Terminé ! ' + good + ' photos converties') + ' sur votre appareil, rien n’a été envoyé sur Internet. Les données de localisation de l’iPhone ne sont pas conservées dans le nouveau fichier.', 'ok');
      try { localStorage.setItem(KEY, JSON.stringify({ f: fmt(), q: q() })); } catch (e) {}
      used(isSample ? 'sample' : 'convert');
    }).catch(function (e) {
      reset();
      msg(e && e.message === 'load' ? 'Impossible de charger le module de conversion. Vérifiez la connexion Internet et réessayez.' :
        e && /memory|allocation|RangeError/i.test(String(e.name) + String(e.message)) ? 'La photo est trop grande pour la mémoire de l’appareil. Essayez sur un ordinateur, ou une photo à la fois.' :
        'Impossible d’ouvrir le fichier. Il est peut-être endommagé ou n’est pas une photo HEIC ordinaire (par exemple une Live Photo ou une rafale). Essayez de l’enregistrer à nouveau depuis l’iPhone.', 'warn');
    }).then(function () { busy = false; p.hidden = true; plan(); });
  });
  $('hc-dl').addEventListener('click', function () { used('download'); });
  $('hc-share').addEventListener('click', function () {
    if (!single) return;
    navigator.share({ files: [new File([single.blob], single.name, { type: single.blob.type })], title: single.name }).then(function () { used('share'); }).catch(function () {});
  });
  try {
    var sv = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (sv) {
      var a = document.querySelector('input[name=hc-fmt][value="' + sv.f + '"]'); if (a) a.checked = true;
      var b = document.querySelector('input[name=hc-q][value="' + sv.q + '"]'); if (b) b.checked = true;
    }
  } catch (e) {}
  plan();
})();
