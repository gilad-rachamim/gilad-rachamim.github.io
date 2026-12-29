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
  var FMT = { QRCode: 'QR', MicroQRCode: 'QR', EAN13: 'Código de barras EAN-13', EAN8: 'Código de barras EAN-8', UPCA: 'Código de barras UPC-A', UPCE: 'Código de barras UPC-E', Code128: 'Código de barras Code 128',
    Code39: 'Código de barras Code 39', ITF: 'Código de barras ITF', DataMatrix: 'Data Matrix', PDF417: 'PDF417', Aztec: 'Aztec', Codabar: 'Codabar',
    qr_code: 'QR', ean_13: 'Código de barras EAN-13', ean_8: 'Código de barras EAN-8', upc_a: 'Código de barras UPC-A', upc_e: 'Código de barras UPC-E', code_128: 'Código de barras Code 128', code_39: 'Código de barras Code 39',
    itf: 'Código de barras ITF', data_matrix: 'Data Matrix', pdf417: 'PDF417', aztec: 'Aztec', codabar: 'Codabar' };
  // ---------- פענוח התוכן ----------
  function field(s, k) { var m = new RegExp('(?:^|;)' + k + ':((?:\\\\.|[^;])*)', 'i').exec(s); return m ? m[1].replace(/\\([\\;,:"])/g, '$1') : ''; }
  function parse(text, fmt) {
    var t = text.trim(), rows = [], kind = 'Texto', act = [];
    if (/^WIFI:/i.test(t)) {
      var b = t.slice(5), ssid = field(b, 'S'), pw = field(b, 'P'), sec = field(b, 'T') || 'Sin contraseña';
      kind = '📶 Red Wi-Fi'; rows.push(['Nombre de la red', ssid], ['Contraseña', pw || '(sin contraseña)'], ['Cifrado', sec === 'nopass' ? 'Ninguno' : sec]);
      if (pw) act.push(['copy', '📋 Copiar la contraseña', pw]);
    } else if (/^https?:\/\//i.test(t)) {
      var u; try { u = new URL(t); } catch (e) { u = null; }
      kind = '🔗 Enlace'; rows.push(['Sitio', u ? u.hostname.replace(/^www\./, '') : t]);
      act.push(['open', '↗️ Abrir el enlace', t]);
      if (u && /(^|\.)(bit\.ly|tinyurl\.com|t\.co|cutt\.ly|rb\.gy|is\.gd|ow\.ly)$/i.test(u.hostname)) rows.push(['Atención', 'Enlace acortado: no se ve a dónde lleva en realidad']);
      if (u && u.protocol === 'http:') rows.push(['Atención', 'Enlace sin cifrar (http): no ingrese datos personales']);
    } else if (/^tel:/i.test(t)) {
      kind = '📞 Número de teléfono'; rows.push(['Teléfono', t.slice(4)]); act.push(['open', '📞 Llamar', t]);
    } else if (/^(smsto|sms):/i.test(t)) {
      var p = t.replace(/^(smsto|sms):/i, '').split(':'); kind = '💬 Mensaje SMS'; rows.push(['Para', p[0]], ['Mensaje', p.slice(1).join(':')]);
      act.push(['open', '💬 Abrir el mensaje', 'sms:' + p[0] + (p[1] ? '?body=' + encodeURIComponent(p.slice(1).join(':')) : '')]);
    } else if (/^mailto:/i.test(t)) {
      kind = '✉️ Correo'; rows.push(['Para', t.slice(7).split('?')[0]]); act.push(['open', '✉️ Escribir un correo', t]);
    } else if (/^BEGIN:VCARD/i.test(t)) {
      kind = '👤 Contacto';
      var g = function (k) { var m = new RegExp('^' + k + '[^:\\n]*:(.*)$', 'im').exec(t); return m ? m[1].trim() : ''; };
      var fn = g('FN') || g('N').split(';').reverse().join(' ').trim();
      if (fn) rows.push(['Nombre', fn]); if (g('TEL')) rows.push(['Teléfono', g('TEL')]); if (g('EMAIL')) rows.push(['Correo', g('EMAIL')]); if (g('ORG')) rows.push(['Organización', g('ORG')]);
      act.push(['vcf', '👤 Guardar en los contactos', t]);
    } else if (/^MECARD:/i.test(t)) {
      kind = '👤 Contacto'; var mb = t.slice(7);
      rows.push(['Nombre', field(mb, 'N').split(',').reverse().join(' ')]); if (field(mb, 'TEL')) rows.push(['Teléfono', field(mb, 'TEL')]); if (field(mb, 'EMAIL')) rows.push(['Correo', field(mb, 'EMAIL')]);
    } else if (/^geo:/i.test(t)) {
      var c = t.slice(4).split('?')[0].split(','); kind = '📍 Ubicación'; rows.push(['Coordenadas', c[0] + ', ' + c[1]]);
      act.push(['open', '🗺️ Abrir en el mapa', 'https://www.google.com/maps?q=' + c[0] + ',' + c[1]]);
    } else if (/^\d{8,14}$/.test(t) && fmt && !/QR|Matrix|Aztec|PDF/.test(fmt)) {
      kind = '🏷️ ' + fmt; rows.push(['Número', t]);
      if (/^729/.test(t)) rows.push(['Prefijo', '729: producto registrado en Israel (no necesariamente fabricado en Israel)']);
      act.push(['open', '🔎 Buscar el producto en Google', 'https://www.google.com/search?q=' + t]);
    } else if (/^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(t)) {
      kind = '🔗 Dirección web'; rows.push(['Sitio', t]); act.push(['open', '↗️ Abrir', 'https://' + t]);
    }
    act.push(['copy', '📋 Copiar todo', t]);
    return { kind: kind, rows: rows, act: act, text: t };
  }
  function show(results, src) {
    var box = $('sq-res'); box.textContent = '';
    results.forEach(function (r) {
      var p = parse(r.text, FMT[r.format] || r.format || ''), card = document.createElement('div');
      card.className = 'sq-card';
      var h = document.createElement('div'); h.className = 'sq-kind'; h.textContent = p.kind + (r.format && !/QR/.test(FMT[r.format] || '') && p.kind.indexOf('Código de barras') < 0 ? ' · ' + (FMT[r.format] || r.format) : ''); card.appendChild(h);
      if (p.rows.length) {
        var dl = document.createElement('dl');
        p.rows.forEach(function (x) { var dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = x[0]; dd.textContent = x[1]; dd.dir = 'auto'; dl.appendChild(dt); dl.appendChild(dd); });
        card.appendChild(dl);
      }
      var raw = document.createElement('div'); raw.className = 'sq-raw'; raw.dir = 'auto'; raw.textContent = p.text; card.appendChild(raw);
      if (/Enlace|Dirección web/.test(p.kind)) { var w = document.createElement('p'); w.className = 'sq-warn'; w.textContent = '⚠️ Antes de entrar: verifique que el sitio sea realmente el que dice ser. No ingrese contraseñas ni datos bancarios en un enlace que venga de un código QR pegado en un cartel o recibido en un mensaje.'; card.appendChild(w); }
      var row = document.createElement('div'); row.className = 'kd-row';
      p.act.forEach(function (a) {
        var b = document.createElement(a[0] === 'open' ? 'a' : 'button');
        b.className = 'btn ' + (a[0] === 'copy' && p.act.length > 1 && a[1].indexOf('todo') > 0 ? 'btn-line' : 'btn-gold') + ' btn-sm';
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
            (navigator.clipboard ? navigator.clipboard.writeText(a[2]) : Promise.reject()).then(function () { b.textContent = '✅ Copiado'; }, function () { b.textContent = '❌ No se copió: seleccione y copie a mano'; });
          });
        }
        row.appendChild(b);
      });
      card.appendChild(row); box.appendChild(card);
      remember(p.text, p.kind);
    });
    box.hidden = !results.length;
    if (results.length) { used('found'); info(results.length > 1 ? 'Se encontraron ' + results.length + ' códigos ' + src : 'Código encontrado ' + src, 'ok'); }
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
    used(act); stopCam(); info('Analizando la imagen...');
    var url = URL.createObjectURL(blob), img = $('sq-img');
    img.onload = function () { URL.revokeObjectURL(url); };
    img.src = url; img.alt = 'La imagen elegida para analizar';
    zx().then(function (Z) { return Z.readBarcodes(blob, { tryHarder: true, maxNumberOfSymbols: 8, formats: [] }); }).then(function (rs) {
      rs = (rs || []).filter(function (r) { return r.isValid !== false && r.text; });
      if (!rs.length) { $('sq-res').hidden = true; info('No se encontró ningún código en la imagen. Pruebe con una foto más nítida, tomada más de cerca, o recorte la imagen alrededor del código.', 'warn'); return; }
      show(rs, src);
    }).catch(function () { info('No se pudo cargar el escáner. Revise la conexión a Internet y vuelva a intentarlo.', 'warn'); });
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
      if (rs && rs.length) { if (navigator.vibrate) navigator.vibrate(80); stopCam(); show(rs, 'con la cámara'); return; }
      loopT = setTimeout(tick, native ? 150 : 80);
    }).catch(function () { loopT = setTimeout(tick, 300); });
  }
  function startCam() {
    used('camera');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { info('Este navegador no permite acceder a la cámara. Puede fotografiar el código y elegir la imagen.', 'warn'); return; }
    info('Solicitando acceso a la cámara...');
    var ready = ('BarcodeDetector' in window ? window.BarcodeDetector.getSupportedFormats().then(function (f) {
      native = f.indexOf('qr_code') >= 0 ? new window.BarcodeDetector({ formats: f }) : null;
    }).catch(function () { native = null; }) : Promise.resolve());
    ready.then(function () {
      if (!native) zx();
      return navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    }).then(function (s) {
      stream = s; var v = $('sq-video'); v.srcObject = s; v.play().catch(function () {});
      $('sq-view').hidden = false; $('sq-cam').hidden = true; $('sq-res').hidden = true;
      info('Apunte la cámara al código: la lectura es automática.');
      var tr = s.getVideoTracks()[0], caps = tr && tr.getCapabilities ? tr.getCapabilities() : {};
      $('sq-torch').hidden = !caps.torch;
      scanning = true; tick();
    }).catch(function (e) {
      info(e && e.name === 'NotAllowedError' ? 'Se rechazó el acceso a la cámara. Puede autorizarlo en la configuración del sitio (el candado junto a la dirección) o elegir una imagen del código.' :
        'No hay ninguna cámara disponible. Puede elegir una foto o una captura de pantalla del código.', 'warn');
    });
  }
  $('sq-cam').addEventListener('click', startCam);
  $('sq-stop').addEventListener('click', function () { stopCam(); info('Lectura detenida.'); });
  $('sq-flip').addEventListener('click', function () { facing = facing === 'environment' ? 'user' : 'environment'; stopCam(); startCam(); });
  $('sq-torch').addEventListener('click', function () {
    var tr = stream && stream.getVideoTracks()[0]; if (!tr) return;
    var on = !$('sq-torch').classList.contains('on');
    tr.applyConstraints({ advanced: [{ torch: on }] }).then(function () { $('sq-torch').classList.toggle('on', on); }).catch(function () {});
  });
  $('sq-file').addEventListener('change', function () { var f = this.files && this.files[0]; if (f) fileBlob(f, 'en la imagen', 'file'); this.value = ''; });
  $('sq-sample').addEventListener('click', function () {
    fetch('/assets/demo/qr-dugma-es.png').then(function (r) { return r.blob(); }).then(function (b) { fileBlob(b, 'en la imagen de ejemplo', 'sample'); });
  });
  var drop = $('sq-drop');
  ['dragenter', 'dragover'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function (ev) { var f = ev.dataTransfer.files[0]; if (f && /^image\//.test(f.type)) fileBlob(f, 'en la imagen', 'file'); });
  document.addEventListener('paste', function (ev) {
    var it = ev.clipboardData && ev.clipboardData.items; if (!it) return;
    for (var i = 0; i < it.length; i++) if (/^image\//.test(it[i].type)) { fileBlob(it[i].getAsFile(), 'en la captura de pantalla', 'paste'); ev.preventDefault(); return; }
  });
  $('sq-clear').addEventListener('click', function () { try { localStorage.removeItem(KEY); } catch (e) {} renderHist(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && stream) stopCam(); });
  renderHist();
})();
