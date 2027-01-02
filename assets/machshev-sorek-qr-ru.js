// סורק QR וברקוד (/kelim/machshev/sorek-qr/) – סריקה במצלמה, מתמונה, מצילום מסך או בהדבקה (Ctrl+V).
// מצלמה: BarcodeDetector של הדפדפן כשקיים (אנדרואיד, מק); אחרת zxing-wasm (MIT) מתוך assets/vendor/zxing, נטען רק בלחיצה.
// קבצים ותמונות – תמיד zxing (tryHarder, כמה קודים בתמונה אחת). שום תמונה לא נשמרת ולא נשלחת; היסטוריה רק ב-localStorage.
// התוצאה לא נפתחת לבד: קישור מוצג עם הדומיין בולט ואזהרה, ורק לחיצה פותחת אותו (הגנה מקודים מזויפים).
// מדידה: window.toolUsed – camera / file / paste / sample / found / open / copy, פעם אחת לכל פעולה בביקור.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('sq-cam')) return;
  var V = '/assets/vendor/zxing/';
  var KEY = 'kelim-machshev-sorek-qr';
  var done = {}, zxP = null, stream = null, loopT = 0, facing = 'environment', native = null, scanning = false, canvas = null;
  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'machshev_sorek_qr', { action: x }); }
  function info(t, cls) { var m = $('sq-info'); m.textContent = t; m.className = 'kd-info' + (cls ? ' ' + cls : ''); }
  function loadScript(src) {
    return new Promise(function (ok, bad) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = bad; document.head.appendChild(s); });
  }
  function zx() {
    if (!zxP) zxP = loadScript(V + 'zxing-reader-3.1.8.js').then(function () {
      var Z = window.ZXingWASM;
      Z.prepareZXingModule({ overrides: { locateFile: function (p) { return V + p; } }, fireImmediately: true });
      return Z;
    });
    return zxP;
  }
  var FMT = { QRCode: 'QR', MicroQRCode: 'QR', EAN13: 'Штрих-код EAN-13', EAN8: 'Штрих-код EAN-8', UPCA: 'Штрих-код UPC-A', UPCE: 'Штрих-код UPC-E', Code128: 'Штрих-код Code 128',
    Code39: 'Штрих-код Code 39', ITF: 'Штрих-код ITF', DataMatrix: 'Data Matrix', PDF417: 'PDF417', Aztec: 'Aztec', Codabar: 'Codabar',
    qr_code: 'QR', ean_13: 'Штрих-код EAN-13', ean_8: 'Штрих-код EAN-8', upc_a: 'Штрих-код UPC-A', upc_e: 'Штрих-код UPC-E', code_128: 'Штрих-код Code 128', code_39: 'Штрих-код Code 39',
    itf: 'Штрих-код ITF', data_matrix: 'Data Matrix', pdf417: 'PDF417', aztec: 'Aztec', codabar: 'Codabar' };
  // ---------- פענוח התוכן ----------
  function field(s, k) { var m = new RegExp('(?:^|;)' + k + ':((?:\\\\.|[^;])*)', 'i').exec(s); return m ? m[1].replace(/\\([\\;,:"])/g, '$1') : ''; }
  function parse(text, fmt) {
    var t = text.trim(), rows = [], kind = 'Текст', act = [];
    if (/^WIFI:/i.test(t)) {
      var b = t.slice(5), ssid = field(b, 'S'), pw = field(b, 'P'), sec = field(b, 'T') || 'без пароля';
      kind = '📶 Сеть Wi-Fi'; rows.push(['Название сети', ssid], ['Пароль', pw || '(без пароля)'], ['Шифрование', sec === 'nopass' ? 'Нет' : sec]);
      if (pw) act.push(['copy', '📋 Скопировать пароль', pw]);
    } else if (/^https?:\/\//i.test(t)) {
      var u; try { u = new URL(t); } catch (e) { u = null; }
      kind = '🔗 Ссылка'; rows.push(['Сайт', u ? u.hostname.replace(/^www\./, '') : t]);
      act.push(['open', '↗️ Открыть ссылку', t]);
      if (u && /(^|\.)(bit\.ly|tinyurl\.com|t\.co|cutt\.ly|rb\.gy|is\.gd|ow\.ly)$/i.test(u.hostname)) rows.push(['Внимание', 'Короткая ссылка: не видно, куда она ведёт на самом деле']);
      if (u && u.protocol === 'http:') rows.push(['Внимание', 'Незашифрованная ссылка (http): не вводите в неё личные данные']);
    } else if (/^tel:/i.test(t)) {
      kind = '📞 Номер телефона'; rows.push(['Телефон', t.slice(4)]); act.push(['open', '📞 Позвонить', t]);
    } else if (/^(smsto|sms):/i.test(t)) {
      var p = t.replace(/^(smsto|sms):/i, '').split(':'); kind = '💬 SMS-сообщение'; rows.push(['Кому', p[0]], ['Сообщение', p.slice(1).join(':')]);
      act.push(['open', '💬 Открыть сообщение', 'sms:' + p[0] + (p[1] ? '?body=' + encodeURIComponent(p.slice(1).join(':')) : '')]);
    } else if (/^mailto:/i.test(t)) {
      kind = '✉️ Письмо'; rows.push(['Кому', t.slice(7).split('?')[0]]); act.push(['open', '✉️ Написать письмо', t]);
    } else if (/^BEGIN:VCARD/i.test(t)) {
      kind = '👤 Контакт';
      var g = function (k) { var m = new RegExp('^' + k + '[^:\\n]*:(.*)$', 'im').exec(t); return m ? m[1].trim() : ''; };
      var fn = g('FN') || g('N').split(';').reverse().join(' ').trim();
      if (fn) rows.push(['Имя', fn]); if (g('TEL')) rows.push(['Телефон', g('TEL')]); if (g('EMAIL')) rows.push(['Эл. почта', g('EMAIL')]); if (g('ORG')) rows.push(['Организация', g('ORG')]);
      act.push(['vcf', '👤 Сохранить в контакты', t]);
    } else if (/^MECARD:/i.test(t)) {
      kind = '👤 Контакт'; var mb = t.slice(7);
      rows.push(['Имя', field(mb, 'N').split(',').reverse().join(' ')]); if (field(mb, 'TEL')) rows.push(['Телефон', field(mb, 'TEL')]); if (field(mb, 'EMAIL')) rows.push(['Эл. почта', field(mb, 'EMAIL')]);
    } else if (/^geo:/i.test(t)) {
      var c = t.slice(4).split('?')[0].split(','); kind = '📍 Место'; rows.push(['Координаты', c[0] + ', ' + c[1]]);
      act.push(['open', '🗺️ Открыть на карте', 'https://www.google.com/maps?q=' + c[0] + ',' + c[1]]);
    } else if (/^\d{8,14}$/.test(t) && fmt && !/QR|Matrix|Aztec|PDF/.test(fmt)) {
      kind = '🏷️ ' + fmt; rows.push(['Номер', t]);
      if (/^729/.test(t)) rows.push(['Префикс', '729: товар зарегистрирован в Израиле (не обязательно произведён там)']);
      act.push(['open', '🔎 Найти товар в Google', 'https://www.google.com/search?q=' + t]);
    } else if (/^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(t)) {
      kind = '🔗 Адрес сайта'; rows.push(['Сайт', t]); act.push(['open', '↗️ Открыть', 'https://' + t]);
    }
    act.push(['copy', '📋 Скопировать всё', t]);
    return { kind: kind, rows: rows, act: act, text: t };
  }
  function show(results, src) {
    var box = $('sq-res'); box.textContent = '';
    results.forEach(function (r) {
      var p = parse(r.text, FMT[r.format] || r.format || ''), card = document.createElement('div');
      card.className = 'sq-card';
      var h = document.createElement('div'); h.className = 'sq-kind'; h.textContent = p.kind + (r.format && !/QR/.test(FMT[r.format] || '') && p.kind.indexOf('Штрих-код') < 0 ? ' · ' + (FMT[r.format] || r.format) : ''); card.appendChild(h);
      if (p.rows.length) {
        var dl = document.createElement('dl');
        p.rows.forEach(function (x) { var dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = x[0]; dd.textContent = x[1]; dd.dir = 'auto'; dl.appendChild(dt); dl.appendChild(dd); });
        card.appendChild(dl);
      }
      var raw = document.createElement('div'); raw.className = 'sq-raw'; raw.dir = 'auto'; raw.textContent = p.text; card.appendChild(raw);
      if (/קישור|כתובת/.test(p.kind)) { var w = document.createElement('p'); w.className = 'sq-warn'; w.textContent = '⚠️ Прежде чем открыть: убедитесь, что сайт действительно тот, за кого себя выдаёт. Не вводите пароль или данные карты по ссылке из QR-кода на табличке или в сообщении.'; card.appendChild(w); }
      var row = document.createElement('div'); row.className = 'kd-row';
      p.act.forEach(function (a) {
        var b = document.createElement(a[0] === 'open' ? 'a' : 'button');
        b.className = 'btn ' + (a[0] === 'copy' && p.act.length > 1 && a[1].indexOf('всё') > 0 ? 'btn-line' : 'btn-gold') + ' btn-sm';
        b.textContent = a[1];
        if (a[0] === 'open') { b.href = a[2]; b.target = '_blank'; b.rel = 'noopener noreferrer'; b.addEventListener('click', function () { used('open'); }); }
        else {
          b.type = 'button';
          b.addEventListener('click', function () {
            if (a[0] === 'vcf') {
              var url = URL.createObjectURL(new Blob([a[2]], { type: 'text/vcard' })), l = document.createElement('a');
              l.href = url; l.download = 'contact.vcf'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000); return;
            }
            used('copy');
            (navigator.clipboard ? navigator.clipboard.writeText(a[2]) : Promise.reject()).then(function () { b.textContent = '✅ Скопировано'; }, function () { b.textContent = '❌ Не скопировано: выделите и скопируйте вручную'; });
          });
        }
        row.appendChild(b);
      });
      card.appendChild(row); box.appendChild(card);
      remember(p.text, p.kind);
    });
    box.hidden = !results.length;
    if (results.length) { used('found'); info(results.length > 1 ? 'Найдено кодов: ' + results.length + ' ' + src : 'Найден код ' + src, 'ok'); }
  }
  // ---------- היסטוריה ----------
  function hist() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function remember(text, kind) {
    var h = hist().filter(function (x) { return x.x !== text; });
    h.unshift({ x: text, k: kind, t: Date.now() });
    try { localStorage.setItem(KEY, JSON.stringify(h.slice(0, 20))); } catch (e) {}
    renderHist();
  }
  function renderHist() {
    var h = hist(), ul = $('sq-hist'); ul.textContent = ''; $('sq-hist-box').hidden = !h.length;
    h.forEach(function (x) { var li = document.createElement('li'); li.dir = 'auto'; li.textContent = x.k + ' · ' + (x.x.length > 70 ? x.x.slice(0, 70) + '…' : x.x); ul.appendChild(li); });
  }
  // ---------- סריקת קובץ ----------
  function fileBlob(blob, src, act) {
    used(act); stopCam(); info('Сканируем картинку...');
    var url = URL.createObjectURL(blob), img = $('sq-img');
    img.onload = function () { URL.revokeObjectURL(url); };
    img.src = url; img.alt = 'Картинка, выбранная для сканирования';
    zx().then(function (Z) { return Z.readBarcodes(blob, { tryHarder: true, maxNumberOfSymbols: 8, formats: [] }); }).then(function (rs) {
      rs = (rs || []).filter(function (r) { return r.isValid !== false && r.text; });
      if (!rs.length) { $('sq-res').hidden = true; info('Код на картинке не найден. Попробуйте фото почётче и поближе или обрежьте картинку вокруг кода.', 'warn'); return; }
      show(rs, src);
    }).catch(function () { info('Сканер не загрузился: проверьте подключение к интернету и попробуйте ещё раз.', 'warn'); });
  }
  // ---------- מצלמה ----------
  function stopCam() {
    scanning = false; clearTimeout(loopT);
    if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
    $('sq-view').hidden = true; $('sq-cam').hidden = false;
  }
  function tick() {
    if (!scanning) return;
    var v = $('sq-video');
    if (v.readyState < 2) { loopT = setTimeout(tick, 120); return; }
    var p;
    if (native) p = native.detect(v).then(function (rs) { return rs.map(function (r) { return { text: r.rawValue, format: r.format }; }); });
    else {
      var w = v.videoWidth, h = v.videoHeight, k = Math.min(1, 1280 / Math.max(w, h));
      canvas = canvas || document.createElement('canvas');
      canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
      var cx = canvas.getContext('2d', { willReadFrequently: true }); cx.drawImage(v, 0, 0, canvas.width, canvas.height);
      p = zx().then(function (Z) { return Z.readBarcodes(cx.getImageData(0, 0, canvas.width, canvas.height), { tryHarder: true, maxNumberOfSymbols: 1, formats: [] }); })
        .then(function (rs) { return (rs || []).filter(function (r) { return r.isValid !== false && r.text; }); });
    }
    p.then(function (rs) {
      if (!scanning) return;
      if (rs && rs.length) { if (navigator.vibrate) navigator.vibrate(80); stopCam(); show(rs, 'камерой'); return; }
      loopT = setTimeout(tick, native ? 150 : 80);
    }).catch(function () { loopT = setTimeout(tick, 300); });
  }
  function startCam() {
    used('camera');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { info('Этот браузер не даёт доступ к камере. Можно сфотографировать код и выбрать картинку.', 'warn'); return; }
    info('Запрашиваем доступ к камере...');
    var ready = ('BarcodeDetector' in window ? window.BarcodeDetector.getSupportedFormats().then(function (f) {
      native = f.indexOf('qr_code') >= 0 ? new window.BarcodeDetector({ formats: f }) : null;
    }).catch(function () { native = null; }) : Promise.resolve());
    ready.then(function () {
      if (!native) zx();
      return navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    }).then(function (s) {
      stream = s; var v = $('sq-video'); v.srcObject = s; v.play().catch(function () {});
      $('sq-view').hidden = false; $('sq-cam').hidden = true; $('sq-res').hidden = true;
      info('Наведите камеру на код: сканирование происходит автоматически.');
      var tr = s.getVideoTracks()[0], caps = tr && tr.getCapabilities ? tr.getCapabilities() : {};
      $('sq-torch').hidden = !caps.torch;
      scanning = true; tick();
    }).catch(function (e) {
      info(e && e.name === 'NotAllowedError' ? 'Доступ к камере не разрешён. Его можно включить в настройках сайта (значок замка рядом с адресом) или выбрать картинку с кодом.' :
        'Камера не найдена. Можно выбрать картинку или скриншот с кодом.', 'warn');
    });
  }
  $('sq-cam').addEventListener('click', startCam);
  $('sq-stop').addEventListener('click', function () { stopCam(); info('Сканирование остановлено.'); });
  $('sq-flip').addEventListener('click', function () { facing = facing === 'environment' ? 'user' : 'environment'; stopCam(); startCam(); });
  $('sq-torch').addEventListener('click', function () {
    var tr = stream && stream.getVideoTracks()[0]; if (!tr) return;
    var on = !$('sq-torch').classList.contains('on');
    tr.applyConstraints({ advanced: [{ torch: on }] }).then(function () { $('sq-torch').classList.toggle('on', on); }).catch(function () {});
  });
  $('sq-file').addEventListener('change', function () { var f = this.files && this.files[0]; if (f) fileBlob(f, 'на картинке', 'file'); this.value = ''; });
  $('sq-sample').addEventListener('click', function () {
    fetch('/assets/demo/qr-dugma-en.png').then(function (r) { return r.blob(); }).then(function (b) { fileBlob(b, 'на примере', 'sample'); });
  });
  var drop = $('sq-drop');
  ['dragenter', 'dragover'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function (ev) { var f = ev.dataTransfer.files[0]; if (f && /^image\//.test(f.type)) fileBlob(f, 'на картинке', 'file'); });
  document.addEventListener('paste', function (ev) {
    var it = ev.clipboardData && ev.clipboardData.items; if (!it) return;
    for (var i = 0; i < it.length; i++) if (/^image\//.test(it[i].type)) { fileBlob(it[i].getAsFile(), 'на скриншоте', 'paste'); ev.preventDefault(); return; }
  });
  $('sq-clear').addEventListener('click', function () { try { localStorage.removeItem(KEY); } catch (e) {} renderHist(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && stream) stopCam(); });
  renderHist();
})();
