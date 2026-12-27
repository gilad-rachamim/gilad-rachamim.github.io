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
    if (t) { txtUrl = URL.createObjectURL(new Blob(['﻿' + t], { type: 'text/plain;charset=utf-8' })); dl.href = txtUrl; dl.download = 'Текст с картинки.txt'; }
    dl.hidden = !t;
    $('oc-share').hidden = !(t && navigator.share);
  }
  function useFiles(list, how) {
    var arr = [].slice.call(list || []).filter(function (f) { return f && f.size && (/^image\//.test(f.type) || /\.(jpe?g|png|webp|bmp|gif|tiff?)$/i.test(f.name || '')); });
    if (!arr.length) { msg(/heic|heif/i.test(list && list[0] ? list[0].name + list[0].type : '') ? 'Это фото HEIC с iPhone – сначала переведите его в JPG нашим конвертером HEIC в JPG, а потом распознайте здесь.' : 'Выберите картинку – JPG, PNG или WEBP.', 'warn'); return; }
    files = arr; used(how || 'file');
    if (prevUrl) URL.revokeObjectURL(prevUrl);
    prevUrl = URL.createObjectURL(arr[0]);
    var im = $('oc-img'); im.src = prevUrl; im.alt = 'Выбранная картинка';
    $('oc-info').textContent = arr.length === 1 ? (arr[0].name || 'Вставленный скриншот') : arr.length + ' картинок (файлов) – весь текст появится подряд, по порядку';
    setText(''); msg('Нажмите «Распознать текст».', ''); plan('');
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
  var STAT = { 'loading tesseract core': 'Загружаем модуль распознавания', 'initializing tesseract': 'Готовим модуль распознавания', 'loading language traineddata': 'Загружаем словарь языка', 'initializing api': 'Готовим модуль распознавания', 'recognizing text': 'Распознаём текст' };

  $('oc-go').addEventListener('click', function () {
    if (busy) return;
    busy = true; $('oc-go').disabled = true;
    var isSample = !files, list = files || [null], l = lang(), p = $('oc-prog'), parts = [], confs = [], i = 0;
    p.hidden = false; p.value = 0; setText('');
    msg(isSample ? 'Распознаём пример картинки…' : 'Распознаём…', '');
    plan('В первый раз загружается модуль распознавания (несколько мегабайт), потом будет быстрее.', '');
    var t0 = Date.now(), stage = '';
    var tick = setInterval(function () { var el = $('oc-plan'); if (stage) el.textContent = stage + ' (' + Math.round((Date.now() - t0) / 1000) + ' сек.)'; }, 1000);
    p.removeAttribute('value');
    var onp = function (st, v) {
      var base = i / list.length, part = 1 / list.length;
      if (st === 'recognizing text') p.value = base + part * v; else if (st === 'loading language traineddata' && v > 0 && v < 1) p.value = v; else p.removeAttribute('value');
      var t = STAT[st]; if (t) { stage = t + (list.length > 1 && st === 'recognizing text' ? ' – картинка ' + (i + 1) + ' из ' + list.length : '') + '…' + (st === 'loading language traineddata' && v > 0 && v < 1 ? ' ' + Math.round(v * 100) + '%' : ''); plan(stage, ''); }
    };
    function next() {
      if (i >= list.length) return Promise.resolve();
      var f = list[i], u = f ? URL.createObjectURL(f) : SAMPLE;
      return getWorker(l, onp).then(function (w) {
        return loadImg(u).then(function (im) { if (f) URL.revokeObjectURL(u); return window.kelimOcr.recognize(w, prep(im), onp); });
      }).then(function (r) {
        var t = (r.data.text || '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
        parts.push(list.length > 1 ? '— Картинка ' + (i + 1) + ' —\n' + (t || '(текст не найден)') : t);
        if (t) confs.push(r.data.confidence || 0);
      }, function (e) {
        if (e && (e.message === 'load' || e.message === 'stall')) { if (e.message === 'stall') { worker = null; wLang = ''; } throw e; }
        if (list.length === 1) throw e;
        parts.push('— Картинка ' + (i + 1) + ' —\n(не удалось открыть картинку)');
      }).then(function () { i++; p.value = i / list.length; return next(); });
    }
    next().then(function () {
      var text = parts.join('\n\n').trim(), c = confs.length ? Math.round(confs.reduce(function (a, b) { return a + b; }, 0) / confs.length) : 0;
      setText(confs.length ? text : '');
      if (!confs.length) { msg('Мы не нашли текст на картинке. Проверьте, что текст чёткий и ясный, и что выше выбран правильный язык.', 'warn'); plan(''); return; }
      plan('Уверенность распознавания: ' + c + '%' + (c < 70 ? ' – стоит проверить текст. Чёткая, ровная и хорошо освещённая картинка даст результат лучше.' : ''), c < 70 ? 'warn' : '');
      msg(isSample ? 'Готово! Это был пример – теперь выберите свою картинку выше или вставьте скриншот (Ctrl+V).' : 'Готово! Текст распознан на вашем устройстве, ни одна картинка не попала в интернет. Слова можно исправить прямо в поле, а потом скопировать.', 'ok');
      used(isSample ? 'sample' : 'ocr');
    }).catch(function (e) {
      setText(''); plan('');
      msg(e && e.message === 'load' ? 'Не удалось загрузить модуль распознавания: один из файлов не скачался или остановился на середине. Если у вас фильтрованный интернет, фильтр может блокировать hakelim.com/assets/vendor/tesseract. Попросите службу фильтрации разрешить этот адрес. Попробуйте ещё раз.' :
        e && e.message === 'stall' ? 'Распознавание остановилось. Обновите страницу и попробуйте изображение поменьше или воспользуйтесь компьютером.' :
        e && /memory|allocation|RangeError/i.test(String(e.name) + String(e.message)) ? 'Картинка слишком велика для памяти устройства. Попробуйте картинку поменьше или компьютер.' :
        'Не удалось прочитать картинку. Попробуйте сохранить её заново как JPG или PNG.', 'warn');
    }).then(function () { clearInterval(tick); busy = false; $('oc-go').disabled = false; p.hidden = true; });
  });
  $('oc-text').addEventListener('input', function () { var t = this.value; $('oc-copy').disabled = !t; });
  $('oc-copy').addEventListener('click', function () {
    var a = $('oc-text'), t = a.value, b = this;
    if (!t) return;
    var ok = function () { b.textContent = '✅ Скопировано'; setTimeout(function () { b.textContent = '📋 Скопировать текст'; }, 1800); used('copy'); };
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
