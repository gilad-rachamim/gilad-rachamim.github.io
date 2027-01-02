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
    return new Promise(function (ok, bad) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = bad; document.head.appendChild(s); setTimeout(bad, 30000); });
  }
  // מנוע תקוע (למשל קובץ wasm שלא יורד): לא ממתינים בלי סוף
  function within(p, ms) { return new Promise(function (ok, bad) { var t = setTimeout(function () { bad(new Error('timeout')); }, ms); p.then(function (v) { clearTimeout(t); ok(v); }, function (e) { clearTimeout(t); bad(e); }); }); }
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
      var b = t.slice(5), ssid = field(b, 'S'), pw = field(b, 'P'), sec = field(b, 'T') || 'Sem senha';
      kind = '📶 Rede Wi-Fi'; rows.push(['Nome da rede', ssid], ['Senha', pw || '(sem senha)'], ['Criptografia', sec === 'nopass' ? 'Nenhuma' : sec]);
      if (pw) act.push(['copy', '📋 Copiar a senha', pw]);
    } else if (/^https?:\/\//i.test(t)) {
      var u; try { u = new URL(t); } catch (e) { u = null; }
      kind = '🔗 Link'; rows.push(['Site', u ? u.hostname.replace(/^www\./, '') : t]);
      act.push(['open', '↗️ Abrir o link', t]);
      if (u && /(^|\.)(bit\.ly|tinyurl\.com|t\.co|cutt\.ly|rb\.gy|is\.gd|ow\.ly)$/i.test(u.hostname)) rows.push(['Atenção', 'Link encurtado: não dá para ver para onde ele leva de verdade']);
      if (u && u.protocol === 'http:') rows.push(['Atenção', 'Link sem criptografia (http): não informe dados pessoais']);
    } else if (/^tel:/i.test(t)) {
      kind = '📞 Número de telefone'; rows.push(['Telefone', t.slice(4)]); act.push(['open', '📞 Ligar', t]);
    } else if (/^(smsto|sms):/i.test(t)) {
      var p = t.replace(/^(smsto|sms):/i, '').split(':'); kind = '💬 Mensagem SMS'; rows.push(['Para', p[0]], ['Mensagem', p.slice(1).join(':')]);
      act.push(['open', '💬 Abrir a mensagem', 'sms:' + p[0] + (p[1] ? '?body=' + encodeURIComponent(p.slice(1).join(':')) : '')]);
    } else if (/^mailto:/i.test(t)) {
      kind = '✉️ E-mail'; rows.push(['Para', t.slice(7).split('?')[0]]); act.push(['open', '✉️ Escrever um e-mail', t]);
    } else if (/^BEGIN:VCARD/i.test(t)) {
      kind = '👤 Contato';
      var g = function (k) { var m = new RegExp('^' + k + '[^:\\n]*:(.*)$', 'im').exec(t); return m ? m[1].trim() : ''; };
      var fn = g('FN') || g('N').split(';').reverse().join(' ').trim();
      if (fn) rows.push(['Nome', fn]); if (g('TEL')) rows.push(['Telefone', g('TEL')]); if (g('EMAIL')) rows.push(['E-mail', g('EMAIL')]); if (g('ORG')) rows.push(['Organização', g('ORG')]);
      act.push(['vcf', '👤 Salvar nos contatos', t]);
    } else if (/^MECARD:/i.test(t)) {
      kind = '👤 Contato'; var mb = t.slice(7);
      rows.push(['Nome', field(mb, 'N').split(',').reverse().join(' ')]); if (field(mb, 'TEL')) rows.push(['Telefone', field(mb, 'TEL')]); if (field(mb, 'EMAIL')) rows.push(['E-mail', field(mb, 'EMAIL')]);
    } else if (/^geo:/i.test(t)) {
      var c = t.slice(4).split('?')[0].split(','); kind = '📍 Localização'; rows.push(['Coordenadas', c[0] + ', ' + c[1]]);
      act.push(['open', '🗺️ Abrir no mapa', 'https://www.google.com/maps?q=' + c[0] + ',' + c[1]]);
    } else if (/^\d{8,14}$/.test(t) && fmt && !/QR|Matrix|Aztec|PDF/.test(fmt)) {
      kind = '🏷️ ' + fmt; rows.push(['Número', t]);
      if (/^729/.test(t)) rows.push(['Prefixo', '729: produto registrado em Israel (não necessariamente fabricado em Israel)']);
      act.push(['open', '🔎 Pesquisar o produto no Google', 'https://www.google.com/search?q=' + t]);
    } else if (/^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(t)) {
      kind = '🔗 Endereço web'; rows.push(['Site', t]); act.push(['open', '↗️ Abrir', 'https://' + t]);
    }
    act.push(['copy', '📋 Copiar tudo', t]);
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
      if (/Enlace|Dirección web/.test(p.kind)) { var w = document.createElement('p'); w.className = 'sq-warn'; w.textContent = '⚠️ Antes de entrar: verifique se o site é realmente o que diz ser. Não digite senhas nem dados bancários em um link que veio de um QR code colado em um cartaz ou recebido em uma mensagem.'; card.appendChild(w); }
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
            (navigator.clipboard ? navigator.clipboard.writeText(a[2]) : Promise.reject()).then(function () { b.textContent = '✅ Copiado'; }, function () { b.textContent = '❌ Não foi copiado: selecione e copie manualmente'; });
          });
        }
        row.appendChild(b);
      });
      card.appendChild(row); box.appendChild(card);
      remember(p.text, p.kind);
    });
    box.hidden = !results.length;
    if (results.length) { used('found'); info(results.length > 1 ? 'Foram encontrados ' + results.length + ' códigos ' + src : 'Código encontrado ' + src, 'ok'); }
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
    used(act); stopCam(); info('Analisando a imagem...');
    var url = URL.createObjectURL(blob), img = $('sq-img');
    img.onload = function () { URL.revokeObjectURL(url); };
    img.src = url; img.alt = 'A imagem escolhida para análise';
    within(zx().then(function (Z) { return Z.readBarcodes(blob, { tryHarder: true, maxNumberOfSymbols: 8, formats: [] }); }), 45000).then(function (rs) {
      rs = (rs || []).filter(function (r) { return r.isValid !== false && r.text; });
      if (!rs.length) { $('sq-res').hidden = true; info('Não foi encontrado nenhum código na imagem. Tente uma foto mais nítida, tirada mais de perto, ou recorte a imagem em volta do código.', 'warn'); return; }
      show(rs, src);
    }).catch(function () { info('Não foi possível carregar o leitor. Verifique a conexão com a internet e tente novamente.', 'warn'); });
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
      if (rs && rs.length) { if (navigator.vibrate) navigator.vibrate(80); stopCam(); show(rs, 'com a câmera'); return; }
      loopT = setTimeout(tick, native ? 150 : 80);
    }).catch(function () { loopT = setTimeout(tick, 300); });
  }
  function startCam() {
    used('camera');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { info('Este navegador não permite acessar a câmera. Você pode fotografar o código e escolher a imagem.', 'warn'); return; }
    info('Solicitando acesso à câmera...');
    var ready = ('BarcodeDetector' in window ? window.BarcodeDetector.getSupportedFormats().then(function (f) {
      native = f.indexOf('qr_code') >= 0 ? new window.BarcodeDetector({ formats: f }) : null;
    }).catch(function () { native = null; }) : Promise.resolve());
    ready.then(function () {
      if (!native) zx();
      return navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    }).then(function (s) {
      stream = s; var v = $('sq-video'); v.srcObject = s; v.play().catch(function () {});
      $('sq-view').hidden = false; $('sq-cam').hidden = true; $('sq-res').hidden = true;
      info('Aponte a câmera para o código: a leitura é automática.');
      var tr = s.getVideoTracks()[0], caps = tr && tr.getCapabilities ? tr.getCapabilities() : {};
      $('sq-torch').hidden = !caps.torch;
      scanning = true; tick();
    }).catch(function (e) {
      info(e && e.name === 'NotAllowedError' ? 'O acesso à câmera foi recusado. Você pode autorizá-lo nas configurações do site (o cadeado ao lado do endereço) ou escolher uma imagem do código.' :
        'Nenhuma câmera disponível. Você pode escolher uma foto ou uma captura de tela do código.', 'warn');
    });
  }
  $('sq-cam').addEventListener('click', startCam);
  $('sq-stop').addEventListener('click', function () { stopCam(); info('Leitura interrompida.'); });
  $('sq-flip').addEventListener('click', function () { facing = facing === 'environment' ? 'user' : 'environment'; stopCam(); startCam(); });
  $('sq-torch').addEventListener('click', function () {
    var tr = stream && stream.getVideoTracks()[0]; if (!tr) return;
    var on = !$('sq-torch').classList.contains('on');
    tr.applyConstraints({ advanced: [{ torch: on }] }).then(function () { $('sq-torch').classList.toggle('on', on); }).catch(function () {});
  });
  $('sq-file').addEventListener('change', function () { var f = this.files && this.files[0]; if (f) fileBlob(f, 'na imagem', 'file'); this.value = ''; });
  $('sq-sample').addEventListener('click', function () {
    fetch('/assets/demo/qr-dugma-es.png').then(function (r) { return r.blob(); }).then(function (b) { fileBlob(b, 'na imagem de exemplo', 'sample'); });
  });
  var drop = $('sq-drop');
  ['dragenter', 'dragover'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function (ev) { var f = ev.dataTransfer.files[0]; if (f && /^image\//.test(f.type)) fileBlob(f, 'na imagem', 'file'); });
  document.addEventListener('paste', function (ev) {
    var it = ev.clipboardData && ev.clipboardData.items; if (!it) return;
    for (var i = 0; i < it.length; i++) if (/^image\//.test(it[i].type)) { fileBlob(it[i].getAsFile(), 'na captura de tela', 'paste'); ev.preventDefault(); return; }
  });
  $('sq-clear').addEventListener('click', function () { try { localStorage.removeItem(KEY); } catch (e) {} renderHist(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && stream) stopCam(); });
  renderHist();
})();
