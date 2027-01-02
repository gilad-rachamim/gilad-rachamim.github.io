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
  var FMT = { QRCode: 'QR', MicroQRCode: 'QR', EAN13: 'Code-barres EAN-13', EAN8: 'Code-barres EAN-8', UPCA: 'Code-barres UPC-A', UPCE: 'Code-barres UPC-E', Code128: 'Code-barres Code 128',
    Code39: 'Code-barres Code 39', ITF: 'Code-barres ITF', DataMatrix: 'Data Matrix', PDF417: 'PDF417', Aztec: 'Aztec', Codabar: 'Codabar',
    qr_code: 'QR', ean_13: 'Code-barres EAN-13', ean_8: 'Code-barres EAN-8', upc_a: 'Code-barres UPC-A', upc_e: 'Code-barres UPC-E', code_128: 'Code-barres Code 128', code_39: 'Code-barres Code 39',
    itf: 'Code-barres ITF', data_matrix: 'Data Matrix', pdf417: 'PDF417', aztec: 'Aztec', codabar: 'Codabar' };
  // ---------- פענוח התוכן ----------
  function field(s, k) { var m = new RegExp('(?:^|;)' + k + ':((?:\\\\.|[^;])*)', 'i').exec(s); return m ? m[1].replace(/\\([\\;,:"])/g, '$1') : ''; }
  function parse(text, fmt) {
    var t = text.trim(), rows = [], kind = 'Texte', act = [];
    if (/^WIFI:/i.test(t)) {
      var b = t.slice(5), ssid = field(b, 'S'), pw = field(b, 'P'), sec = field(b, 'T') || 'Sans mot de passe';
      kind = '📶 Réseau Wi-Fi'; rows.push(['Nom du réseau', ssid], ['Mot de passe', pw || '(sans mot de passe)'], ['Chiffrement', sec === 'nopass' ? 'Aucun' : sec]);
      if (pw) act.push(['copy', '📋 Copier le mot de passe', pw]);
    } else if (/^https?:\/\//i.test(t)) {
      var u; try { u = new URL(t); } catch (e) { u = null; }
      kind = '🔗 Lien'; rows.push(['Site', u ? u.hostname.replace(/^www\./, '') : t]);
      act.push(['open', '↗️ Ouvrir le lien', t]);
      if (u && /(^|\.)(bit\.ly|tinyurl\.com|t\.co|cutt\.ly|rb\.gy|is\.gd|ow\.ly)$/i.test(u.hostname)) rows.push(['Attention', 'Lien raccourci – on ne voit pas où il mène réellement']);
      if (u && u.protocol === 'http:') rows.push(['Attention', 'Lien non chiffré (http) – n\'y saisissez pas de données personnelles']);
    } else if (/^tel:/i.test(t)) {
      kind = '📞 Numéro de téléphone'; rows.push(['Téléphone', t.slice(4)]); act.push(['open', '📞 Appeler', t]);
    } else if (/^(smsto|sms):/i.test(t)) {
      var p = t.replace(/^(smsto|sms):/i, '').split(':'); kind = '💬 Message SMS'; rows.push(['À', p[0]], ['Message', p.slice(1).join(':')]);
      act.push(['open', '💬 Ouvrir le message', 'sms:' + p[0] + (p[1] ? '?body=' + encodeURIComponent(p.slice(1).join(':')) : '')]);
    } else if (/^mailto:/i.test(t)) {
      kind = '✉️ E-mail'; rows.push(['À', t.slice(7).split('?')[0]]); act.push(['open', '✉️ Écrire un e-mail', t]);
    } else if (/^BEGIN:VCARD/i.test(t)) {
      kind = '👤 Contact';
      var g = function (k) { var m = new RegExp('^' + k + '[^:\\n]*:(.*)$', 'im').exec(t); return m ? m[1].trim() : ''; };
      var fn = g('FN') || g('N').split(';').reverse().join(' ').trim();
      if (fn) rows.push(['Nom', fn]); if (g('TEL')) rows.push(['Téléphone', g('TEL')]); if (g('EMAIL')) rows.push(['E-mail', g('EMAIL')]); if (g('ORG')) rows.push(['Organisation', g('ORG')]);
      act.push(['vcf', '👤 Enregistrer dans les contacts', t]);
    } else if (/^MECARD:/i.test(t)) {
      kind = '👤 Contact'; var mb = t.slice(7);
      rows.push(['Nom', field(mb, 'N').split(',').reverse().join(' ')]); if (field(mb, 'TEL')) rows.push(['Téléphone', field(mb, 'TEL')]); if (field(mb, 'EMAIL')) rows.push(['E-mail', field(mb, 'EMAIL')]);
    } else if (/^geo:/i.test(t)) {
      var c = t.slice(4).split('?')[0].split(','); kind = '📍 Position'; rows.push(['Coordonnées', c[0] + ', ' + c[1]]);
      act.push(['open', '🗺️ Ouvrir sur la carte', 'https://www.google.com/maps?q=' + c[0] + ',' + c[1]]);
    } else if (/^\d{8,14}$/.test(t) && fmt && !/QR|Matrix|Aztec|PDF/.test(fmt)) {
      kind = '🏷️ ' + fmt; rows.push(['Numéro', t]);
      if (/^729/.test(t)) rows.push(['Préfixe', '729 – produit enregistré en Israël (pas forcément fabriqué en Israël)']);
      act.push(['open', '🔎 Chercher le produit sur Google', 'https://www.google.com/search?q=' + t]);
    } else if (/^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(t)) {
      kind = '🔗 Adresse web'; rows.push(['Site', t]); act.push(['open', '↗️ Ouvrir', 'https://' + t]);
    }
    act.push(['copy', '📋 Tout copier', t]);
    return { kind: kind, rows: rows, act: act, text: t };
  }
  function show(results, src) {
    var box = $('sq-res'); box.textContent = '';
    results.forEach(function (r) {
      var p = parse(r.text, FMT[r.format] || r.format || ''), card = document.createElement('div');
      card.className = 'sq-card';
      var h = document.createElement('div'); h.className = 'sq-kind'; h.textContent = p.kind + (r.format && !/QR/.test(FMT[r.format] || '') && p.kind.indexOf('Code-barres') < 0 ? ' · ' + (FMT[r.format] || r.format) : ''); card.appendChild(h);
      if (p.rows.length) {
        var dl = document.createElement('dl');
        p.rows.forEach(function (x) { var dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = x[0]; dd.textContent = x[1]; dd.dir = 'auto'; dl.appendChild(dt); dl.appendChild(dd); });
        card.appendChild(dl);
      }
      var raw = document.createElement('div'); raw.className = 'sq-raw'; raw.dir = 'auto'; raw.textContent = p.text; card.appendChild(raw);
      if (/Lien|Adresse web/.test(p.kind)) { var w = document.createElement('p'); w.className = 'sq-warn'; w.textContent = '⚠️ Avant d\'entrer : vérifiez que le site est bien celui qu\'il prétend être. Ne saisissez ni mot de passe ni données bancaires sur un lien provenant d\'un code QR affiché sur un panneau ou reçu dans un message.'; card.appendChild(w); }
      var row = document.createElement('div'); row.className = 'kd-row';
      p.act.forEach(function (a) {
        var b = document.createElement(a[0] === 'open' ? 'a' : 'button');
        b.className = 'btn ' + (a[0] === 'copy' && p.act.length > 1 && a[1].indexOf('Tout') > 0 ? 'btn-line' : 'btn-gold') + ' btn-sm';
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
            (navigator.clipboard ? navigator.clipboard.writeText(a[2]) : Promise.reject()).then(function () { b.textContent = '✅ Copié'; }, function () { b.textContent = '❌ Non copié – sélectionnez et copiez à la main'; });
          });
        }
        row.appendChild(b);
      });
      card.appendChild(row); box.appendChild(card);
      remember(p.text, p.kind);
    });
    box.hidden = !results.length;
    if (results.length) { used('found'); info(results.length > 1 ? 'Trouvés : ' + results.length + ' codes ' + src : 'Code trouvé ' + src, 'ok'); }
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
    used(act); stopCam(); info('Analyse de l\'image...');
    var url = URL.createObjectURL(blob), img = $('sq-img');
    img.onload = function () { URL.revokeObjectURL(url); };
    img.src = url; img.alt = 'L\'image choisie pour l\'analyse';
    zx().then(function (Z) { return Z.readBarcodes(blob, { tryHarder: true, maxNumberOfSymbols: 8, formats: [] }); }).then(function (rs) {
      rs = (rs || []).filter(function (r) { return r.isValid !== false && r.text; });
      if (!rs.length) { $('sq-res').hidden = true; info('Aucun code trouvé dans l\'image. Essayez une photo plus nette, prise de plus près, ou recadrez l\'image autour du code.', 'warn'); return; }
      show(rs, src);
    }).catch(function () { info('Le scanner n\'a pas pu se charger – vérifiez la connexion Internet et réessayez.', 'warn'); });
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
      if (rs && rs.length) { if (navigator.vibrate) navigator.vibrate(80); stopCam(); show(rs, 'avec la caméra'); return; }
      loopT = setTimeout(tick, native ? 150 : 80);
    }).catch(function () { loopT = setTimeout(tick, 300); });
  }
  function startCam() {
    used('camera');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { info('Ce navigateur ne permet pas d\'accéder à la caméra. Vous pouvez photographier le code et choisir l\'image.', 'warn'); return; }
    info('Demande d\'accès à la caméra...');
    var ready = ('BarcodeDetector' in window ? window.BarcodeDetector.getSupportedFormats().then(function (f) {
      native = f.indexOf('qr_code') >= 0 ? new window.BarcodeDetector({ formats: f }) : null;
    }).catch(function () { native = null; }) : Promise.resolve());
    ready.then(function () {
      if (!native) zx();
      return navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    }).then(function (s) {
      stream = s; var v = $('sq-video'); v.srcObject = s; v.play().catch(function () {});
      $('sq-view').hidden = false; $('sq-cam').hidden = true; $('sq-res').hidden = true;
      info('Visez le code avec la caméra – la lecture est automatique.');
      var tr = s.getVideoTracks()[0], caps = tr && tr.getCapabilities ? tr.getCapabilities() : {};
      $('sq-torch').hidden = !caps.torch;
      scanning = true; tick();
    }).catch(function (e) {
      info(e && e.name === 'NotAllowedError' ? 'L\'accès à la caméra a été refusé. Vous pouvez l\'autoriser dans les paramètres du site (le cadenas à côté de l\'adresse) ou choisir une image du code.' :
        'Aucune caméra disponible. Vous pouvez choisir une photo ou une capture d\'écran du code.', 'warn');
    });
  }
  $('sq-cam').addEventListener('click', startCam);
  $('sq-stop').addEventListener('click', function () { stopCam(); info('Lecture arrêtée.'); });
  $('sq-flip').addEventListener('click', function () { facing = facing === 'environment' ? 'user' : 'environment'; stopCam(); startCam(); });
  $('sq-torch').addEventListener('click', function () {
    var tr = stream && stream.getVideoTracks()[0]; if (!tr) return;
    var on = !$('sq-torch').classList.contains('on');
    tr.applyConstraints({ advanced: [{ torch: on }] }).then(function () { $('sq-torch').classList.toggle('on', on); }).catch(function () {});
  });
  $('sq-file').addEventListener('change', function () { var f = this.files && this.files[0]; if (f) fileBlob(f, 'dans l\'image', 'file'); this.value = ''; });
  $('sq-sample').addEventListener('click', function () {
    fetch('/assets/demo/qr-dugma-fr.png').then(function (r) { return r.blob(); }).then(function (b) { fileBlob(b, 'dans l\'image d\'exemple', 'sample'); });
  });
  var drop = $('sq-drop');
  ['dragenter', 'dragover'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function (ev) { var f = ev.dataTransfer.files[0]; if (f && /^image\//.test(f.type)) fileBlob(f, 'dans l\'image', 'file'); });
  document.addEventListener('paste', function (ev) {
    var it = ev.clipboardData && ev.clipboardData.items; if (!it) return;
    for (var i = 0; i < it.length; i++) if (/^image\//.test(it[i].type)) { fileBlob(it[i].getAsFile(), 'dans la capture d\'écran', 'paste'); ev.preventDefault(); return; }
  });
  $('sq-clear').addEventListener('click', function () { try { localStorage.removeItem(KEY); } catch (e) {} renderHist(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && stream) stopCam(); });
  renderHist();
})();
