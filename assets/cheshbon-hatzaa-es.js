// הצעת מחיר ללקוח של רואה חשבון (/kelim/cheshbon/hatzaa/ + הבונה בחדר של רואה החשבון).
// ההצעה מגיעה ללקוח בקישור: עם קוד המשרד בגוגל (גרסה 5) היא נשמרת בגיליון של המשרד, והאישור נרשם שם ונשלח במייל.
// בלי חיבור – כל ההצעה בתוך הקישור עצמו (אחרי #, לא נשלח לשום שרת), והאישור נשלח בווטסאפ למשרד.
(function () {
  'use strict';
  var CH = window.CH; if (!CH) return;
  var $ = CH.$, esc = CH.esc;
  var HZ = window.HZ = {};
  var VAT = 0.18;
  var U = { m: 'al mes', y: 'al año', '1': 'único', h: 'por hora' };
  var COLORS = ['#c9a24d', '#5fbfa6', '#7aa7e0', '#e08a72', '#b48ad6', '#e0c35a'];

  HZ.nis = function (n) { return Math.round(n).toLocaleString('es-419') + ' ₪'; };
  function lines(s) { return String(s || '').replace(/\r/g, '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function dPlus(iso, days) { var d = CH.date(iso) || new Date(); d.setDate(d.getDate() + (+days || 0)); return d; }
  function phoneWa(p) { p = String(p || '').replace(/\D/g, ''); if (/^0\d{8,9}$/.test(p)) p = '972' + p.slice(1); return /^\d{10,15}$/.test(p) ? p : ''; }
  function initials(o) { var w = String(o || '').replace(/["'״׳]/g, '').split(/[\s·\-–,]+/).filter(Boolean); return (w[0] ? w[0][0] : '') + (w[1] ? '·' + w[1][0] : ''); }

  // ---- סכומים ----
  HZ.totals = function (q) {
    var m = 0, y = 0, one = 0, h = 0;
    (q.it || []).forEach(function (i) { var p = +i.p || 0; if (i.u === 'm') m += p; else if (i.u === 'y') y += p; else if (i.u === '1') one += p; else if (i.u === 'h' && p) h++; });
    return { m: m, year: m * 12 + y, y: y, one: one, h: h };
  };
  HZ.summary = function (q) {
    var t = HZ.totals(q), s = [];
    if (t.m) s.push(HZ.nis(t.m) + ' al mes (' + HZ.nis(t.year) + ' al año)');
    else if (t.year) s.push(HZ.nis(t.year) + ' al año');
    if (t.one) s.push((s.length ? 'y ' : '') + HZ.nis(t.one) + ' en un solo pago');
    return s.join(', ') + (s.length && q.vat === 'plus' ? ' + IVA' : '');
  };

  // ---- ההצעה עצמה: אותו עיצוב בתצוגה המקדימה, בדף הלקוח וב-PDF ----
  HZ.render = function (q, brand) {
    brand = brand || {};
    var color = COLORS.indexOf(brand.color || q.c) >= 0 ? (brand.color || q.c) : COLORS[0];
    var t = HZ.totals(q), office = q.o || 'El despacho';
    var logo = brand.logo ? '<img class="hz-logo" src="' + esc(brand.logo) + '" alt="' + esc(office) + '">' : '<span class="hz-mono" aria-hidden="true">' + esc(initials(office)) + '</span>';
    var contact = [q.ph ? '<span dir="ltr">' + esc(q.ph) + '</span>' : '', q.em ? '<span dir="ltr">' + esc(q.em) + '</span>' : ''].filter(Boolean).join(' · ');
    var dt = CH.date(q.dt) || new Date();
    var s = '<article class="hz-doc" style="--hz:' + color + '">';
    s += '<header class="hz-top"><div class="hz-brand">' + logo + '<div class="hz-o">' + (brand.logo ? '' : '<b>' + esc(office) + '</b>') + (contact ? '<span>' + contact + '</span>' : '') + '</div></div>' +
      '<div class="hz-meta"><h2>Cotización</h2>' + (q.no ? '<span>N° ' + esc(q.no) + '</span>' : '') + '<span>' + CH.heDate(dt) + (q.vd ? ' · válida hasta el ' + CH.heDate(dPlus(q.dt, q.vd)) : '') + '</span></div></header>';
    if (q.cl) s += '<p class="hz-to">Para: <b>' + esc(q.cl) + '</b></p>';
    if (q.intro) s += '<p class="hz-intro">' + esc(q.intro).replace(/\n/g, '<br>') + '</p>';
    s += '<h3 class="hz-h">Lo que usted recibe</h3><ul class="hz-items">' + (q.it || []).map(function (i) {
      var p = +i.p || 0, price = p ? HZ.nis(p) + ' <small>' + (U[i.u] || '') + '</small>' : '<span class="hz-inc">Incluido</span>';
      var d = lines(i.d);
      return '<li><div class="hz-ih"><b>' + esc(i.n) + '</b><span class="hz-p">' + price + '</span></div>' + (d.length ? '<ul class="hz-d">' + d.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</li>';
    }).join('') + '</ul>';
    if (q.portal) {
      s += '<section class="hz-portal"><h3>Portal personal de documentos, incluido en el servicio</h3><p class="hz-pl">En vez de buscar recibos a fin de año y mandar fotos por WhatsApp, usted recibe del despacho un enlace personal que funciona desde el teléfono:</p><ul>' +
        '<li><b>Fotografíe y envíe en cuanto llegue el documento.</b> Un recibo, el formulario 106, una constancia anual o una factura entran directamente en su carpeta en el despacho.</li>' +
        '<li><b>Nada se pierde.</b> Cada documento se guarda en una carpeta ordenada por año y tipo, y usted ve en todo momento qué se envió y qué falta.</li>' +
        '<li><b>Todo se entrega a tiempo.</b> El despacho sigue su carpeta y le envía un recordatorio cuando falta algo, para que cada declaración se presente dentro del plazo.</li>' +
        '<li><b>Sin aplicación ni contraseña.</b> Sin ir al despacho y sin correr detrás del papeleo.</li></ul></section>';
    }
    s += '<div class="hz-total">';
    if (t.m) s += '<div class="hz-big">' + HZ.nis(t.m) + ' <small>al mes</small></div><div class="hz-sub">Total ' + HZ.nis(t.year) + ' al año</div>';
    else if (t.year) s += '<div class="hz-big">' + HZ.nis(t.year) + ' <small>al año</small></div>';
    if (t.one) s += '<div class="hz-sub">' + (t.year ? 'Además, ' : '') + 'Pago único: ' + HZ.nis(t.one) + '</div>';
    if (!t.m && !t.year && !t.one) s += '<div class="hz-sub">Precio según las horas de trabajo, como se detalla arriba</div>';
    if (q.vat === 'inc') s += '<div class="hz-vat">Los precios incluyen IVA</div>';
    else if (q.vat === 'plus') s += '<div class="hz-vat">Los precios no incluyen IVA (' + Math.round(VAT * 100) + '%)' + (t.m ? '. Al mes con IVA: ' + HZ.nis(t.m * (1 + VAT)) : t.year ? '. Al año con IVA: ' + HZ.nis(t.year * (1 + VAT)) : '') + '</div>';
    s += '</div>';
    var tr = lines(q.terms);
    if (tr.length) s += '<h3 class="hz-h">Condiciones</h3><ul class="hz-terms">' + tr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    s += '<footer class="hz-sign"><div>Atentamente,<br><b>' + esc(q.sig || office) + '</b></div><div class="hz-ok-line" id="hz-ok-line"><span>Conformidad del cliente</span><i></i><span>Fecha</span><i></i></div></footer>';
    return s + '</article>';
  };

  // ---- קידוד ההצעה לקישור (UTF-8 → base64url) ----
  HZ.pack = function (q) {
    var b = new TextEncoder().encode(JSON.stringify(q)), s = '';
    for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  HZ.unpack = function (s) {
    try {
      s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
      var r = atob(s), b = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) b[i] = r.charCodeAt(i);
      var q = JSON.parse(new TextDecoder().decode(b)); return q && q.it ? q : null;
    } catch (e) { return null; }
  };
  HZ.PAGE = 'https://hakelim.com/kelim/cheshbon/hatzaa/';

  // ---- דוגמה כללית (#demo) ----
  HZ.DEMO = {
    v: 1, no: '2026-001', dt: CH.iso(new Date()), vd: 30, o: 'Despacho ejemplo · asesoría fiscal', sig: 'Despacho ejemplo · asesoría fiscal', ph: '', em: '', c: '#c9a24d', cl: 'Israel Israeli', vat: 'inc', portal: 1,
    intro: 'Con gusto le ofrecemos un acompañamiento profesional y tranquilo durante todo el año. Aquí se detalla exactamente qué incluye y cuánto cuesta.',
    it: [
      { n: 'Servicio continuo durante todo el año', p: 150, u: 'm', d: 'Contabilidad corriente\nDeclaraciones de IVA y anticipos del impuesto a la renta\nDeclaraciones al Bituaj Leumí\nRespuesta a todas sus preguntas durante el año, por teléfono y WhatsApp' },
      { n: 'Declaración anual de ingresos', p: 0, u: 'y', d: 'Preparación y presentación de la declaración anual\nRevisión de todos los créditos y deducciones a los que usted tiene derecho' }
    ],
    terms: 'Pago a principio de mes, por transferencia o domiciliación permanente\nCompromiso de un año, cancelable con un aviso de 30 días\nNo incluye: representación en una auditoría o audiencia, declaraciones de años anteriores ni nómina de empleados. Con cita previa'
  };

  // =================== דף הלקוח ===================
  var page = $('hz-page');
  if (page) (function () {
    var h = window.__hzH || location.hash || '';
    try { if (h) sessionStorage.setItem('hz-h', h); else h = sessionStorage.getItem('hz-h') || ''; } catch (e) {}
    var p = new URLSearchParams(h.replace(/^#/, '')), T = window.TIK;
    var q = null, brand = {}, conn = null;
    var box = $('hz-view'), msg = $('hz-msg');

    function draw(approved, by) {
      box.innerHTML = HZ.render(q, brand); $('hz-act').hidden = false;
      var ph = phoneWa(q.ph);
      $('hz-ask').hidden = !ph;
      if (ph) $('hz-ask').href = 'https://wa.me/' + ph + '?text=' + encodeURIComponent('Hola, tengo una pregunta sobre la cotización' + (q.no ? ' n.º ' + q.no : '') + ':\n');
      if (approved) done(approved, by);
      if (p.get('p') === '1') setTimeout(function () { window.print(); }, 400);
    }
    function done(at, by) {
      $('hz-form').hidden = true;
      var d = CH.date(String(at).slice(0, 10)) || new Date();
      $('hz-done').hidden = false;
      $('hz-done').innerHTML = '✓ Cotización aceptada' + (by ? ' por <b>' + esc(by) + '</b>' : '') + ' el ' + CH.heDate(d) + '. ' + (conn ? 'La conformidad quedó registrada en el despacho.' : '');
      var ol = $('hz-ok-line'); if (ol) ol.innerHTML = '<span>Aceptada por ' + esc(by || '') + ', ' + CH.heDate(d) + '</span>';
    }

    if (p.get('d')) q = HZ.unpack(p.get('d'));
    else if (/^#?demo/.test(h)) q = JSON.parse(JSON.stringify(HZ.DEMO));
    if (q) { draw(); CH.used('cheshbon_hatzaa', 'view'); }
    else if (T && p.get('u') && p.get('q') && T.okUrl(p.get('u'))) {
      conn = { u: p.get('u'), q: p.get('q') };
      msg.textContent = 'Cargando la cotización…';
      T.call(conn.u, { a: 'qGet', q: conn.q }).then(function (r) {
        if (!r.ok) { msg.textContent = r.err === 'quote' ? 'No se encontró la cotización. Pida al despacho un enlace nuevo.' : T.err(r.err); return; }
        q = JSON.parse(r.data); brand = r.brand || {}; msg.textContent = ''; draw(r.approved, r.by); CH.used('cheshbon_hatzaa', 'view');
      }).catch(function () { msg.textContent = 'Por ahora no hay conexión con el despacho. Vuelva a intentarlo en un minuto.'; });
    } else { msg.textContent = 'Aquí se abre una cotización que usted recibió de su contador. El enlace está incompleto: vuelva a abrirlo desde el mensaje.'; $('hz-empty').hidden = false; }

    $('hz-print').addEventListener('click', function () { CH.used('cheshbon_hatzaa', 'print'); window.print(); });
    $('hz-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('hz-name').value.trim(), m = $('hz-fmsg');
      if (!name) { m.textContent = 'Escriba su nombre completo, para que el despacho sepa quién aceptó.'; $('hz-name').focus(); return; }
      var text = 'Hola, soy ' + name + ' y acepto la cotización' + (q.no ? ' n.º ' + q.no : '') + (q.cl && q.cl !== name ? ' (' + q.cl + ')' : '') + ': ' + HZ.summary(q) + '.';
      if (conn) {
        m.textContent = 'Enviando la conformidad…';
        T.call(conn.u, { a: 'qOk', q: conn.q, name: name }).then(function (r) {
          if (!r.ok) { m.textContent = T.err(r.err); return; }
          m.textContent = ''; done(r.approved, r.by); CH.used('cheshbon_hatzaa', 'approve');
        }).catch(function () { m.textContent = 'No se envió la conformidad. Vuelva a intentarlo en un minuto.'; });
        return;
      }
      if (/^#?demo/.test(h)) { done(new Date().toISOString(), name); m.textContent = 'Esto es un ejemplo, así que no se envió nada.'; return; }
      var ph = phoneWa(q.ph); CH.used('cheshbon_hatzaa', 'approve_wa');
      done(new Date().toISOString(), name);
      if (ph) location.href = 'https://wa.me/' + ph + '?text=' + encodeURIComponent(text);
      else { CH.copy(text, m); m.textContent = 'Se copió la conformidad. Envíela al despacho por mensaje.'; }
    });
  })();

  // =================== הבונה, בחדר של רואה החשבון ===================
  var bld = $('hz-build');
  if (!bld) return;
  var SKEY = 'hatzaa-set';
  var CAT = [
    { k: 'livui', n: 'Servicio continuo para un osek murshé', u: 'm', d: 'Contabilidad corriente\nDeclaraciones de IVA y anticipos del impuesto a la renta\nDeclaraciones al Bituaj Leumí\nRespuesta a las preguntas durante el año' },
    { k: 'patur', n: 'Servicio continuo para un osek patur', u: 'm', d: 'Anticipos del impuesto a la renta y Bituaj Leumí\nDeclaración anual de facturación ante el IVA\nRespuesta a las preguntas durante el año' },
    { k: 'doch', n: 'Declaración anual de ingresos (independiente)', u: 'y', d: 'Preparación y presentación de la declaración anual\nEstado de resultados\nRevisión de todos los créditos y deducciones' },
    { k: 'sachir', n: 'Declaración anual o devolución de impuestos para asalariados', u: 'y', d: 'Revisión del derecho a una devolución de impuestos\nPreparación y presentación de la declaración\nSeguimiento hasta recibir la devolución' },
    { k: 'hon', n: 'Declaración patrimonial', u: '1', d: 'Preparación y presentación de la declaración patrimonial\nAcompañamiento ante el inspector de impuestos' },
    { k: 'ptiha', n: 'Apertura de un expediente de independiente', u: '1', d: 'Inscripción en el IVA, el impuesto a la renta y el Bituaj Leumí\nBreve capacitación para emitir facturas' },
    { k: 'sachar', n: 'Recibos de nómina de empleados', u: 'm', d: 'Elaboración del recibo de nómina mensual\nDeclaración 102 al Bituaj Leumí y al impuesto a la renta\nFormulario 106 a fin de año' },
    { k: 'sgira', n: 'Cierre de expediente', u: '1', d: 'Cierre del expediente en el IVA, el impuesto a la renta y el Bituaj Leumí\nInforme de cierre' },
    { k: 'shaa', n: 'Asesoría o representación ante las autoridades', u: 'h', d: 'Reunión, llamada o representación ante el inspector de impuestos' }
  ];
  var DEF = { o: '', sig: '', ph: '', em: '', c: '', vat: 'inc', vd: 30, n: 0, intro: HZ.DEMO.intro, terms: HZ.DEMO.terms, portal: 1, cat: CAT.map(function (c) { return { k: c.k, n: c.n, u: c.u, d: c.d, p: '', on: 0 }; }) };
  var st = CH.load(SKEY, null) || JSON.parse(JSON.stringify(DEF));
  var room = CH.load('tik-cheder', null), ver = 0, brand = {}, last = { h: '', link: '' };
  if (!st.o && room && room.office) st.o = room.office;
  if (!st.sig) st.sig = st.o;

  function isPartner() { try { return /^\d{3}-?\d{5}$/.test((localStorage.getItem('kelim-partner') || '').replace(/\s/g, '')); } catch (e) { return false; } }
  function save() { CH.save(SKEY, st); }
  function no() { return new Date().getFullYear() + '-' + ('00' + ((st.n || 0) + 1)).slice(-3); }
  function quote() {
    return { v: 1, no: $('hz-no').value.trim() || no(), dt: CH.iso(new Date()), vd: +st.vd || 0, o: st.o, sig: st.sig, ph: st.ph, em: st.em, c: brand.color || st.c || '', cl: $('hz-cl').value.trim(), vat: st.vat, portal: st.portal ? 1 : 0, intro: st.intro, terms: st.terms,
      it: st.cat.filter(function (c) { return c.on && c.n; }).map(function (c) { return { n: c.n, p: +String(c.p).replace(/[^\d.]/g, '') || 0, u: c.u, d: c.d }; }) };
  }

  function rows() {
    $('hz-cat').innerHTML = st.cat.map(function (c, i) {
      return '<div class="hz-row' + (c.on ? ' is-on' : '') + '"><label class="hz-on"><input type="checkbox" data-i="' + i + '" data-f="on"' + (c.on ? ' checked' : '') + '><span class="sr">Incluir</span></label>' +
        '<input class="hz-n" type="text" maxlength="70" data-i="' + i + '" data-f="n" value="' + esc(c.n) + '" aria-label="Nombre del servicio">' +
        '<input class="hz-pr" type="text" inputmode="decimal" dir="ltr" maxlength="8" data-i="' + i + '" data-f="p" value="' + esc(c.p) + '" placeholder="0 = incluido" aria-label="Precio en shéquels">' +
        '<select data-i="' + i + '" data-f="u" aria-label="Por">' + Object.keys(U).map(function (k) { return '<option value="' + k + '"' + (c.u === k ? ' selected' : '') + '>' + U[k] + '</option>'; }).join('') + '</select>' +
        '<details class="hz-more"' + (c.on ? '' : '') + '><summary>Qué incluye</summary><textarea data-i="' + i + '" data-f="d" rows="4" aria-label="Qué incluye, un elemento por línea">' + esc(c.d) + '</textarea>' +
        '<button class="btn btn-line btn-sm" type="button" data-del="' + i + '">Eliminar el servicio</button></details></div>';
    }).join('');
  }
  function preview() { $('hz-prev').innerHTML = HZ.render(quote(), brand); $('hz-sum').textContent = HZ.summary(quote()) || 'Elija al menos un servicio'; }
  function fill() {
    ['o', 'sig', 'ph', 'em', 'intro', 'terms', 'vd'].forEach(function (k) { $('hz-' + k).value = st[k] == null ? '' : st[k]; });
    $('hz-vat').value = st.vat; $('hz-portal').checked = !!st.portal; $('hz-no').placeholder = no();
    rows(); preview();
  }

  bld.addEventListener('input', function (e) {
    var el = e.target, i = el.getAttribute('data-i');
    if (i != null) { var c = st.cat[+i], f = el.getAttribute('data-f'); c[f] = el.type === 'checkbox' ? (el.checked ? 1 : 0) : el.value; if (f === 'on') el.closest('.hz-row').classList.toggle('is-on', !!c.on); }
    else if (el.id && /^hz-(o|sig|ph|em|intro|terms|vd)$/.test(el.id)) st[el.id.slice(3)] = el.value;
    else if (el.id === 'hz-vat') st.vat = el.value;
    else if (el.id === 'hz-portal') st.portal = el.checked ? 1 : 0;
    save(); preview();
  });
  bld.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-del')) { st.cat.splice(+b.getAttribute('data-del'), 1); save(); rows(); preview(); }
    else if (b.id === 'hz-addrow') { st.cat.push({ k: 'x' + Date.now(), n: '', u: 'm', d: '', p: '', on: 1 }); save(); rows(); var ins = $('hz-cat').querySelectorAll('.hz-n'); ins[ins.length - 1].focus(); }
    else if (b.id === 'hz-reset') { if (confirm('¿Restablecer la lista de servicios predeterminada? Se borrarán los precios ingresados.')) { st.cat = JSON.parse(JSON.stringify(DEF.cat)); save(); rows(); preview(); } }
    else if (b.id === 'hz-wa') send('wa');
    else if (b.id === 'hz-copy') send('copy');
    else if (b.id === 'hz-pdf') send('pdf');
    else if (b.id === 'hz-list-r') list();
  });

  // יצירת הקישור: בגיליון של המשרד (גרסה 5) או כולו בתוך הקישור
  function link(q) {
    var h = JSON.stringify(q);
    if (last.h === h) return Promise.resolve(last.link);
    if (room && ver >= 5 && window.TIK) {
      return window.TIK.call(room.u, { a: 'mQuote', key: room.key, data: h, no: q.no, client: q.cl, month: HZ.totals(q).m, year: HZ.totals(q).year }).then(function (r) {
        if (!r.ok) throw new Error(r.err);
        last = { h: h, link: HZ.PAGE + '#u=' + encodeURIComponent(room.u) + '&q=' + r.q }; return last.link;
      });
    }
    last = { h: h, link: HZ.PAGE + '#d=' + HZ.pack(q) }; return Promise.resolve(last.link);
  }
  function copyRaw(text) { var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); }
  function send(how) {
    var q = quote(), m = $('hz-smsg');
    if (!q.it.length) { m.textContent = 'Elija al menos un servicio.'; return; }
    if (!q.cl) { m.textContent = 'Escriba el nombre del cliente.'; $('hz-cl').focus(); return; }
    m.textContent = 'Preparando el enlace…';
    link(q).then(function (L) {
      if (!$('hz-no').value.trim()) { st.n = (st.n || 0) + 1; save(); $('hz-no').value = q.no; }
      CH.used('cheshbon_hatzaa', 'send_' + how);
      if (how === 'pdf') { m.textContent = ''; window.open(L.replace('#', '#p=1&'), '_blank', 'noopener'); return; }
      var text = 'Hola ' + q.cl + ',\nAquí tiene la cotización' + (q.no ? ' n.º ' + q.no : '') + ' de ' + (q.o || 'el despacho') + ': ' + HZ.summary(q) + '.\n\nTodos los detalles y conformidad con un clic:\n' + L + '\n\n' + (q.sig || q.o || '');
      if (how === 'wa') { m.textContent = ''; location.href = 'https://wa.me/?text=' + encodeURIComponent(text); }
      else { copyRaw(text); m.textContent = 'Mensaje con el enlace copiado ✓ Puede pegarlo en un correo o en WhatsApp.'; }
      setTimeout(list, 1500);
    }).catch(function () { m.textContent = 'No se pudo guardar la cotización en la hoja. Vuelva a intentarlo en un minuto.'; });
  }

  function list() {
    var box = $('hz-list');
    if (!room || ver < 5) { box.innerHTML = ''; return; }
    window.TIK.call(room.u, { a: 'mQuotes', key: room.key }).then(function (r) {
      if (!r.ok || !r.quotes.length) { box.innerHTML = ''; return; }
      box.innerHTML = '<h3>Sus cotizaciones enviadas</h3><div class="tbl-wrap"><table><thead><tr><th>Cliente</th><th>Número</th><th>Al mes</th><th>Al año</th><th>Estado</th></tr></thead><tbody>' + r.quotes.slice(0, 50).map(function (x) {
        var stt = x.approved ? '<b class="hz-yes">✓ Aceptada' + (x.by ? ' (' + esc(x.by) + ')' : '') + '</b>' : x.seen ? 'Vista el ' + CH.heDate(new Date(x.seen)) : 'Enviada';
        return '<tr><td>' + esc(x.client) + '</td><td>' + esc(x.no) + '</td><td class="n">' + (x.month ? HZ.nis(x.month) : '') + '</td><td class="n">' + (x.year ? HZ.nis(x.year) : '') + '</td><td>' + stt + '</td></tr>';
      }).join('') + '</tbody></table></div><button class="btn btn-line btn-sm" type="button" id="hz-list-r">Actualizar</button>';
    }).catch(function () {});
  }

  function gate() {
    var on = isPartner();
    $('hz-tool').hidden = !on; $('hz-teaser').hidden = on;
    if (!on) return;
    room = CH.load('tik-cheder', null);
    $('hz-mode').textContent = room ? 'Conectado al espacio: cuando prepara un enlace, la cotización se guarda en la hoja del despacho, la conformidad del cliente queda registrada allí y le llega por correo.' : 'Sin un espacio conectado, toda la cotización va dentro del enlace, y el cliente la acepta por WhatsApp al teléfono del despacho.';
    if (room && window.TIK) window.TIK.call(room.u, { a: 'mInfo', key: room.key }).then(function (r) {
      if (!r.ok) return;
      ver = r.ver || 1; brand = r.brand || {};
      if (!st.o && r.office) { st.o = st.sig = r.office; save(); fill(); } else preview();
      $('hz-mode').textContent = ver >= 5 ? 'Conectado al espacio ✓ Cada cotización se guarda en la hoja «הצעות מחיר» (cotizaciones) del Drive del despacho. Aquí ve cuándo el cliente la abrió y la aceptó, y recibe un correo cuando la acepta.' : 'Para que las conformidades se guarden en la hoja, actualice el código de Google a la versión 5 (instrucciones en el espacio de arriba). Mientras tanto, el cliente acepta por WhatsApp.';
      list();
    }).catch(function () {});
  }
  var pc = $('cd-pcode'); if (pc) pc.addEventListener('input', function () { setTimeout(gate, 50); });
  fill(); gate();
})();
