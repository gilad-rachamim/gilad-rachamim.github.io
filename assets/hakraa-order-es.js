/* הזמנת הקראה בקולו של גילעד רחמים. המחיר כאן הוא הערכה – רק החישוב בשרת קובע. */
(function () {
  'use strict';
  var root = document.getElementById('ho');
  if (!root) return;
  var API = window.HAKRAA_ORDER_API || 'https://kelim-hakraa-order.gilad4049.workers.dev';
  var BIT = '0584049049', KEY = 'kelim-hakraa-order-code';
  var CFG = { pageWords: 250, trialPages: 2, page: 5, pagePartner: 3, pack: 180, packPartner: 90, packPages: 120, turnstile: '' };
  var $ = function (id) { return document.getElementById(id); };
  var form = $('ho-form'), text = $('ho-text'), res = $('ho-res'), me = null, widget = null;

  function store(v) { try { if (v === undefined) return localStorage.getItem(KEY) || ''; localStorage.setItem(KEY, v); } catch (e) { return ''; } }
  function countWords(t) {
    var clean = String(t || '').replace(/[֑-ֽֿ-ׇ]/g, '').replace(/־/g, ' ');
    return clean.split(/\s+/).reduce(function (n, w) { return /[\p{L}\p{N}]/u.test(w) ? n + Math.ceil(w.length / 15) : n; }, 0);
  }
  function kind() { return (form.querySelector('input[name=kind]:checked') || {}).value || 'page'; }

  function quote() {
    var w = countWords(text.value), p = Math.ceil(w / CFG.pageWords), k = kind(), partner = $('ho-partner').checked || (me && me.partner);
    var main, note = '';
    if (k === 'package') {
      main = (partner ? CFG.packPartner : CFG.pack) + ' ₪';
      note = 'Un paquete de ' + CFG.packPages + ' páginas por año.' + (p ? ' Este texto: ' + p + ' de ' + CFG.packPages + '.' : '');
    } else if (k === 'balance') {
      main = '0 ₪';
      note = p + ' páginas se descontarán del paquete (restantes: ' + (me ? me.balance : 0) + ').';
    } else {
      var rate = partner ? CFG.pagePartner : CFG.page;
      main = (me ? p : Math.max(0, p - CFG.trialPages)) * rate + ' ₪';
      if (p && !me) note = 'Después de las ' + CFG.trialPages + ' páginas gratuitas del mes. Si ya las usó: ' + p * rate + ' ₪.';
    }
    $('ho-words').textContent = w.toLocaleString('es-ES');
    $('ho-pages').textContent = p;
    $('ho-price').textContent = main;
    $('ho-note').textContent = note;
    $('ho-send').textContent = k === 'package' ? 'Enviar el pedido · ' + main : 'Enviar el encargo';
  }

  // גם דף חסימה של סינון אינטרנט (תשובה שאינה JSON) מגיע לכאן
  function offline() { throw new Error('No se puede conectar al servidor de pedidos. Revise su red o filtro web e intente de nuevo, o escríbame por WhatsApp.'); }
  function call(path, body) {
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 20000);
    return fetch(API + path, { method: body ? 'POST' : 'GET', body: body ? JSON.stringify(body) : undefined, signal: ctl.signal })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'Error del servidor'); return j; }, offline); }, offline)
      .finally(function () { clearTimeout(t); });
  }

  function turnstile() {
    if (!CFG.turnstile) return;
    window.hoTurnstile = function () { widget = window.turnstile.render('#ho-ts', { sitekey: CFG.turnstile, language: 'he', theme: 'auto' }); };
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=hoTurnstile';
    s.async = true;
    s.onerror = function () { say('La verificación de seguridad no cargó (posiblemente por un filtro web). Escríbame por WhatsApp y resolveremos su pedido.', true); };
    document.head.appendChild(s);
  }

  // הודעת שגיאה צמודה לשדה שבו הבעיה; בלי שדה – מעל כפתור השליחה
  function say(msg, err, at) {
    if (at) { at.closest('.field, .ho-check').after(res); at.focus(); } else $('ho-send').before(res);
    res.textContent = msg; res.classList.toggle('err', !!err);
  }
  function el(tag, txt, cls) { var e = document.createElement(tag); if (txt) e.textContent = txt; if (cls) e.className = cls; return e; }

  var LABEL = { new: 'Esperando mi revisión', approved: 'Aprobado, en producción', done: 'Listo', rejected: 'No aprobado' };
  function card(o) {
    var c = el('li', '', 'ho-order');
    c.appendChild(el('b', 'Pedido ' + o.no + (o.title ? ' – ' + o.title : '')));
    var pack = o.kind === 'package';
    c.appendChild(el('span', (pack && o.status === 'done' && !o.pages ? 'El paquete está activo' : LABEL[o.status] || o.status) + ' · ' + o.pages + ' páginas' +
      (o.price ? ' · ' + o.price + ' ₪' + (o.paid ? ' (pagado)' : '') : ' · gratis')));
    if (o.reason) c.appendChild(el('span', 'Motivo: ' + o.reason));
    if (!o.paid && o.price > 0 && o.status !== 'rejected' && (pack || o.status !== 'new'))
      c.appendChild(el('span', 'A pagar: ' + o.price + ' ₪ por Bit al número ' + BIT + ', y en la nota: Pedido ' + o.no + '.', 'ho-pay'));
    if (o.srt && /^https:\/\//.test(o.srt)) {
      var s = el('a', '⬇ Archivo de subtítulos (SRT)', 'btn btn-line btn-block');
      s.href = o.srt; s.target = '_blank'; s.rel = 'noopener';
      c.appendChild(s);
    }
    if (o.url && /^https:\/\//.test(o.url)) {
      var a = el('a', '⬇ Descargue la grabación', 'btn btn-gold btn-block');
      a.href = o.embed ? o.url + '?dl=1' : o.url; a.target = '_blank'; a.rel = 'noopener';
      c.appendChild(a);
    }
    if (o.video && /^https:\/\//.test(o.video)) {
      var v = el('a', '⬇ Descargue el video (MP4)', 'btn btn-gold btn-block');
      v.href = o.video + '?dl=1'; v.target = '_blank'; v.rel = 'noopener';
      c.appendChild(v);
    }
    if (o.embed && /^https:\/\//.test(o.embed)) embedBox(c, o);
    if (o.status === 'done' && o.pages) fixBox(c, o);
    return c;
  }

  function fixBox(c, o) {
    var d = el('details'), area = el('textarea', '', 'ho-code-box'), b = el('button', 'Enviar correcciones', 'btn btn-line'), out = el('p');
    d.appendChild(el('summary', '✏️ ¿Encontró un error en la narración?'));
    d.appendChild(el('p', 'En cada línea escriba: la palabra = cómo se pronuncia. Le enviaré los archivos corregidos en el mismo enlace, sin cargo.'));
    area.rows = 4; area.placeholder = 'ספר = סֵפֶר'; area.setAttribute('aria-label', 'Correcciones de pronunciación');
    b.type = 'button'; out.setAttribute('role', 'status');
    b.addEventListener('click', function () {
      b.disabled = true;
      call('/fix', { code: $('ho-code').value, no: o.no, fixes: area.value })
        .then(function (j) { out.textContent = 'Recibí ' + j.count + ' correcciones. Los archivos se actualizarán aquí.'; area.value = ''; }, function (e) { out.textContent = e.message; })
        .finally(function () { b.disabled = false; });
    });
    d.appendChild(area); d.appendChild(b); d.appendChild(out);
    c.appendChild(d);
  }

  function embedBox(c, o) {
    var code = '<iframe src="' + o.embed + '" title="Narración" loading="lazy" style="width:100%;height:320px;border:1px solid #ddd;border-radius:12px"></iframe>';
    var d = el('details'), area = el('textarea', '', 'ho-code-box'), b = el('button', 'Copiar el código de inserción', 'btn btn-line');
    d.appendChild(el('summary', '🔊 Reprodúzcalo en su sitio web'));
    var open = el('a', 'Abrir el reproductor (enlace para compartir)'); open.href = o.embed; open.target = '_blank'; open.rel = 'noopener';
    area.readOnly = true; area.dir = 'ltr'; area.rows = 3; area.value = code; area.setAttribute('aria-label', 'Código de inserción');
    b.type = 'button';
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(code).then(function () { b.textContent = '✓ Código copiado'; }, function () { area.select(); });
    });
    d.appendChild(el('p', 'Pegue el código en su página (en WordPress: un bloque HTML).'));
    d.appendChild(area); d.appendChild(b); d.appendChild(open);
    c.appendChild(d);
  }

  function loadStatus(code, quiet) {
    var box = $('ho-status');
    if (!quiet) box.textContent = 'Verificando…';
    return call('/status', { code: code }).then(function (j) {
      me = j; store(code);
      $('ho-code').value = code;
      box.textContent = '';
      if (j.balance) box.appendChild(el('p', 'Su paquete tiene ' + j.balance + ' páginas restantes, hasta ' + new Date(j.expires).toLocaleDateString('es-ES') + '.'));
      var ul = el('ul', '', 'ho-orders');
      j.orders.forEach(function (o) { ul.appendChild(card(o)); });
      box.appendChild(ul);
      $('ho-bal-row').hidden = !j.balance;
      if (!j.balance && kind() === 'balance') form.querySelector('input[value=page]').checked = true;
      quote();
    }).catch(function (e) { me = null; if (!quiet) box.textContent = e.message; quote(); });
  }

  form.addEventListener('input', quote);
  form.addEventListener('change', quote);
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var k = kind(), btn = $('ho-send');
    if (k !== 'package' && !countWords(text.value)) { say('Pegue el texto que se narrará.', true, text); return; }
    if (!$('ho-name').value.trim()) { say('Escriba un nombre.', true, $('ho-name')); return; }
    if ($('ho-phone').value.replace(/\D/g, '').length < 9) { say('Escriba un número de teléfono válido.', true, $('ho-phone')); return; }
    if (!$('ho-agree').checked) { say('Debe aceptar las condiciones de uso.', true, $('ho-agree')); return; }
    var ts = widget !== null && window.turnstile ? window.turnstile.getResponse(widget) : '';
    if (CFG.turnstile && !ts) { say('Espere un momento a que termine la verificación de seguridad y luego intente de nuevo.', true); return; }
    btn.disabled = true; say('Enviando…');
    call('/order', {
      kind: k, title: $('ho-title').value, text: text.value, name: $('ho-name').value, phone: $('ho-phone').value,
      use: $('ho-use').value, partner: $('ho-partner').checked, coupon: $('ho-coupon').checked, video: $('ho-video').checked,
      code: me ? $('ho-code').value : '', agree: true, ts: ts
    }).then(function (j) {
      say('');
      $('ho-done').hidden = false;
      $('ho-done-no').textContent = j.no;
      $('ho-done-code').textContent = j.code;
      $('ho-done-sum').textContent = j.kind === 'package' ? 'A pagar ahora: ' + j.price + ' ₪ por Bit al número ' + BIT + ', y en la nota: Pedido ' + j.no + '.'
        : j.pages + ' páginas' + (j.free ? ', de los cuales ' + j.free + ' gratis' : '') + '. ' + (j.price ? 'A pagar: ' + j.price + ' ₪ por Bit (los datos aparecen abajo una vez aprobado el texto).' : 'No se requiere pago. La grabación aparecerá abajo cuando esté lista.');
      text.value = ''; $('ho-title').value = '';
      loadStatus(j.code, true);
      $('ho-done').focus();
      if (window.toolUsed) window.toolUsed('tochen_hakraa_order', { how: 'add' });
    }).catch(function (e) { say(e.message, true); })
      .finally(function () { btn.disabled = false; if (widget !== null && window.turnstile) window.turnstile.reset(widget); });
  });

  function apiKey(body) {
    var out = $('ho-key-out');
    if (!me) { out.textContent = 'Primero, consulte el estado de su pedido con su código.'; $('ho-code').focus(); return; }
    body.code = $('ho-code').value;
    call('/apikey', body).then(function (j) {
      out.textContent = j.key ? 'La clave (se muestra solo ahora, así que guárdela): ' + j.key : 'Se revocaron todas las claves.';
    }).catch(function (e) { out.textContent = e.message; });
  }
  $('ho-key').addEventListener('click', function () { apiKey({ cap: $('ho-cap').value }); });
  $('ho-revoke').addEventListener('click', function () { apiKey({ revoke: true }); });
  $('ho-check').addEventListener('click', function () {
    var c = $('ho-code').value.trim();
    if (c) loadStatus(c); else { $('ho-status').textContent = 'Pegue el código que recibió.'; $('ho-code').focus(); }
  });
  $('ho-copy').addEventListener('click', function () {
    var b = this;
    navigator.clipboard.writeText($('ho-done-code').textContent).then(function () { b.textContent = '✓ Código copiado'; }, function () { b.textContent = 'Seleccione y copie manualmente'; });
  });

  quote();
  var saved = store();
  if (saved) loadStatus(saved, true);
  call('/config').then(function (j) { CFG = j; quote(); turnstile(); }).catch(function () { });
})();
