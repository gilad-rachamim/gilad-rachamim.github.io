// פיצול וחיתוך MP3 (/kelim/shir/pitzul-mp3/): כל X דקות, לפי גודל, ל-N חלקים, לפי זמנים, או קטע אחד.
// החיתוך ברמת הפריימים (assets/shir-mp3-frames.js), בלי קידוד מחדש ובלי לטעון את הקובץ לזיכרון. הקובץ לא עולה לשום שרת.
// מדידה: window.toolUsed – file / cut / play / download / zip, פעם אחת לכל פעולה בביקור. בלי שמות קבצים.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('pz-file') || !window.kelimMp3) return;
  var M = window.kelimMp3, info = null, isSample = true, base = '', parts = [], audioUrl = null, done = {}, job = 0, stopAt = null;
  var MAX = 200, au = $('pz-audio');

  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'shir_pitzul', { action: x }); }
  // "25:00" / "1:05:00" / "90" (דקות) -> שניות; NaN אם לא תקין
  function parseT(s) {
    s = String(s || '').trim();
    if (/^\d+(\.\d+)?$/.test(s)) return +s * 60;
    var m = /^(?:(\d+):)?(\d+):(\d{1,2}(?:\.\d+)?)$/.exec(s);
    return m ? (+(m[1] || 0)) * 3600 + +m[2] * 60 + +m[3] : NaN;
  }
  function fmtT(t) {
    t = Math.round(Math.max(0, t));
    var h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60, p = function (x) { return (x < 10 ? '0' : '') + x; };
    return h ? h + ':' + p(m) + ':' + p(s) : m + ':' + p(s);
  }
  function mb(x) { return x >= 1048576 ? (x / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(x / 1024)) + ' KB'; }
  function clean(s) { return String(s || '').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').trim().slice(0, 120); }
  function mode() { return document.querySelector('input[name=pz-mode]:checked').value; }
  function msg(t, cls) { var m = $('pz-msg'); m.textContent = t; m.className = 'kd-plan' + (cls ? ' ' + cls : ''); }

  // ---- הגבולות לפי האופן שנבחר: [[התחלה, סוף], ...] או מחרוזת שגיאה
  function ranges() {
    var d = info.duration, md = mode(), cuts = [], i;
    if (md === 'one') {
      var a = parseT($('pz-from').value), b = parseT($('pz-to').value);
      if (isNaN(a) || isNaN(b)) return 'Enter a start and end, for example 12:30 and 48:00.';
      b = Math.min(b, d);
      if (a >= b) return 'The start must be before the end (file length ' + fmtT(d) + ').';
      return [[a, b]];
    }
    if (md === 'min') {
      var step = +$('pz-min').value * 60;
      if (!(step >= 6)) return 'Enter how many minutes per part.';
      if (d / step > MAX) return 'That makes too many parts. Choose longer parts.';
      for (i = 1; i * step < d; i++) cuts.push(i * step);
      // זנב זעיר בסוף מצטרף לחלק שלפניו
      if (cuts.length && d - cuts[cuts.length - 1] < Math.min(10, step / 10)) cuts.pop();
    } else if (md === 'size') {
      var max = +$('pz-mb').value * 1048576;
      if (!(max >= 50000)) return 'Enter the maximum MB per part.';
      if (info.blob.size / max > MAX) return 'That makes too many parts. Choose larger parts.';
      // כל חלק: עד הפריים האחרון שעוד נכנס בתקרה (עם מרווח לכותרת החלק)
      for (i = 0; ;) {
        var lo = i + 1, hi = info.frames, lim = info.off[i] + max - 2000;
        if (info.end <= lim) break;
        while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (mid < info.frames && info.off[mid] <= lim) lo = mid; else hi = mid - 1; }
        if (lo >= info.frames) break;
        i = lo; cuts.push(info.at[i]);
      }
    } else if (md === 'parts') {
      var n = Math.floor(+$('pz-n').value);
      if (!(n >= 2 && n <= MAX)) return 'Enter a number of parts, 2 or more.';
      for (i = 1; i < n; i++) cuts.push(d * i / n);
    } else {
      var list = $('pz-times').value.split(/[,;\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
      if (!list.length) return 'Enter the times where each part starts, for example 0:00, 25:00, 51:30.';
      for (i = 0; i < list.length; i++) {
        var t = parseT(list[i]);
        if (isNaN(t)) return 'We didn\'t understand the time "' + list[i] + '". Write it like this: 25:00 or 1:05:00.';
        if (t >= d) return 'The time ' + list[i] + ' is past the end of the file (' + fmtT(d) + ').';
        if (t > 0 && cuts.indexOf(t) < 0) cuts.push(t);
      }
      cuts.sort(function (x, y) { return x - y; });
      if (!cuts.length) return 'At least one time after 0:00 is needed.';
      if (cuts.length >= MAX) return 'That makes too many parts.';
    }
    var pts = [0].concat(cuts, [d]), out = [];
    for (i = 0; i + 1 < pts.length; i++) out.push([pts[i], pts[i + 1]]);
    return out;
  }

  function clearParts() {
    parts.forEach(function (p) { URL.revokeObjectURL(p.url); });
    parts = []; $('pz-list').textContent = ''; $('pz-box').hidden = true;
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function render() {
    if (!info) return;
    clearParts();
    var r = ranges();
    if (typeof r === 'string') { msg(r, 'warn'); return; }
    var one = mode() === 'one', b = clean($('pz-base').value) || base;
    r.forEach(function (x, i) {
      var c = M.cut(info, x[0], x[1]);
      var p = { blob: c.blob, start: c.start, end: c.end, url: URL.createObjectURL(c.blob), name: b + (one ? ' - clip' : ' - part ' + (i + 1)) };
      parts.push(p);
      var li = el('li', 'pz-part'), inp = el('input'), a = el('a', 'btn btn-gold btn-sm', '⬇️ Download'), play = el('button', 'btn btn-line btn-sm', '▶ Play');
      inp.type = 'text'; inp.value = p.name; inp.setAttribute('aria-label', 'Name of part ' + (i + 1));
      a.href = p.url; a.download = p.name + '.mp3';
      inp.addEventListener('input', function () { p.name = clean(inp.value) || b + ' ' + (i + 1); a.download = p.name + '.mp3'; });
      a.addEventListener('click', function () { used(isSample ? 'sample_download' : 'download'); });
      play.type = 'button';
      play.addEventListener('click', function () { au.currentTime = p.start; stopAt = p.end; var q = au.play(); if (q && q.catch) q.catch(function () {}); used('play'); });
      var row = el('div', 'kd-row'), meta = el('span', 'pz-meta');
      var bdi = el('bdi', '', fmtT(p.start) + ' – ' + fmtT(p.end)); bdi.dir = 'ltr';
      meta.appendChild(bdi); meta.appendChild(document.createTextNode(' · length ' + fmtT(p.end - p.start) + ' · ' + mb(p.blob.size)));
      row.appendChild(play); row.appendChild(a);
      li.appendChild(inp); li.appendChild(meta); li.appendChild(row);
      $('pz-list').appendChild(li);
    });
    $('pz-box').hidden = false; $('pz-zip').hidden = parts.length < 2;
    msg(parts.length === 1 ? 'The clip is ready to download.' : parts.length + ' parts are ready to download.', 'ok');
    if (!isSample) used('cut');
  }

  function load(file, sample, wantOne) {
    if (!file) return;
    var mine = ++job, prog = $('pz-prog');
    clearParts(); info = null; au.pause(); au.hidden = true; $('pz-zip').disabled = false;
    $('pz-name').textContent = 'Reading the file…'; msg('', ''); prog.hidden = false; prog.value = 0;
    if (!sample) used('file');
    M.scan(file, function (p) { if (mine === job) prog.value = p; }).then(function (r) {
      if (mine !== job) return;
      info = r; isSample = sample; prog.hidden = true;
      base = sample ? 'Sample recording' : clean(String(file.name || '').replace(/\.[^.]+$/, '')) || 'Class';
      $('pz-base').value = base;
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      audioUrl = URL.createObjectURL(file); au.src = audioUrl; au.hidden = false; stopAt = null;
      $('pz-name').textContent = (sample ? 'Sample recording' : file.name) + ' · ' + fmtT(r.duration) + ' · ' + mb(file.size) + (sample ? ' – choose your own file above' : '');
      $('pz-min').value = sample ? 0.5 : 30;
      $('pz-mb').value = sample ? 0.1 : 16;
      $('pz-times').value = sample ? '0:00, 0:30, 1:00' : '';
      $('pz-from').value = sample ? '0:15' : '0:00';
      $('pz-to').value = fmtT(sample ? 45 : r.duration);
      if (wantOne) document.querySelector('input[name=pz-mode][value=one]').checked = true;
      showMode(); render();
    }).catch(function (e) {
      if (mine !== job) return;
      prog.hidden = true; $('pz-name').textContent = file.name || '';
      var m = $('pz-msg'); m.className = 'kd-plan warn';
      if (e && e.code === 'not-mp3') {
        m.textContent = (e.kind ? 'This is a ' + e.kind + ' file, not an MP3. ' : 'We didn\'t find a valid MP3 file here. ') + 'Convert it first with ';
        var l = el('a', '', 'Convert to MP3'); l.href = '/kelim/shir/mp4-mp3/'; m.appendChild(l);
        m.appendChild(document.createTextNode(', then open it here.'));
      } else m.textContent = 'We couldn\'t read the file. If it\'s in the cloud (Drive, WhatsApp), save it to your device first and try again.';
    });
  }

  function showMode() {
    var md = mode();
    [].forEach.call(document.querySelectorAll('[data-pz]'), function (x) { x.hidden = x.getAttribute('data-pz') !== md; });
  }
  $('pz-file').addEventListener('change', function () { load(this.files[0], false); this.value = ''; });
  var drop = $('pz-drop');
  ['dragover', 'dragenter'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function () { drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function (ev) { ev.preventDefault(); if (ev.dataTransfer && ev.dataTransfer.files) load(ev.dataTransfer.files[0], false); });
  [].forEach.call(document.querySelectorAll('input[name=pz-mode]'), function (x) { x.addEventListener('change', function () { showMode(); render(); }); });
  ['pz-min', 'pz-mb', 'pz-n', 'pz-times', 'pz-from', 'pz-to', 'pz-base'].forEach(function (id) { $(id).addEventListener('change', render); });

  // ---- סימון זמנים מתוך הנגן
  au.addEventListener('timeupdate', function () { if (stopAt != null && au.currentTime >= stopAt) { stopAt = null; au.pause(); } });
  au.addEventListener('seeking', function () { if (stopAt != null && au.currentTime >= stopAt) stopAt = null; });
  $('pz-mark').addEventListener('click', function () {
    if (!info) return;
    var v = $('pz-times').value.trim().replace(/,$/, '');
    $('pz-times').value = (v ? v + ', ' : '0:00, ') + fmtT(au.currentTime); render();
  });
  $('pz-mark-a').addEventListener('click', function () { if (info) { $('pz-from').value = fmtT(au.currentTime); render(); } });
  $('pz-mark-b').addEventListener('click', function () { if (info) { $('pz-to').value = fmtT(au.currentTime); render(); } });

  $('pz-zip').addEventListener('click', function () {
    if (!parts.length) return;
    var btn = this, prog = $('pz-prog');
    btn.disabled = true; prog.hidden = false; prog.value = 0;
    var seen = {};
    var files = parts.map(function (p) {
      var n = p.name, k = 2; while (seen[n]) n = p.name + ' ' + k++; seen[n] = 1;
      return { name: n + '.mp3', blob: p.blob };
    });
    var zipName = (clean($('pz-base').value) || base) + ' - parts.zip';
    M.zip(files, function (p) { prog.value = p; }).then(function (z) {
      btn.disabled = false; prog.hidden = true;
      var a = document.createElement('a'); a.href = URL.createObjectURL(z); a.download = zipName;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
      used(isSample ? 'sample_zip' : 'zip');
    }).catch(function () { btn.disabled = false; prog.hidden = true; msg('We couldn\'t create a ZIP. You can download each part separately.', 'warn'); });
  });

  function sample() {
    fetch('/assets/demo/pitzul-dugma.mp3').then(function (r) { if (!r.ok) throw new Error(); return r.blob(); })
      .then(function (b) { if (!job) load(b, true); })
      .catch(function () { if (!job) $('pz-name').textContent = 'Choose an MP3 file above to start'; });
  }
  // קובץ שהועבר מדף חיתוך השיר (הקלטה ארוכה): נקרא פעם אחת ונמחק
  function handoff() {
    return new Promise(function (ok, bad) {
      var rq = indexedDB.open('kelim-handoff', 1);
      rq.onupgradeneeded = function () { rq.result.createObjectStore('f'); };
      rq.onerror = bad;
      rq.onsuccess = function () {
        var db = rq.result, tx = db.transaction('f', 'readwrite'), st = tx.objectStore('f'), g = st.get('mp3');
        st.delete('mp3');
        tx.oncomplete = function () { db.close(); ok(g.result); };
        tx.onerror = bad;
      };
    });
  }
  showMode();
  if (location.hash === '#cut') {
    handoff().then(function (f) { if (job) return; if (f) load(f, false, true); else sample(); }).catch(function () { if (!job) sample(); });
  } else sample();
})();
