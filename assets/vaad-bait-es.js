// הודעה לדיירים / ועד בית: טופס → דף מעוצב להדפסה, מסך ללובי, תמונה וטקסט לווטסאפ. הכול בדפדפן; נשמר במכשיר (localStorage, מפתחות vaad-).
(function (root) {
  'use strict';
  // ---------- לוגיקה טהורה (נבדקת ב-node) ----------
  var MONTHS_HE = null;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function parseISO(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function tomorrow(now) { var d = new Date((now || new Date()).getTime()); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + 1); return iso(d); }
  function gem(n) {
    var ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], hund = ['', 'ק', 'ר', 'ש', 'ת'];
    var s = '';
    while (n >= 400) { s += 'ת'; n -= 400; }
    if (n >= 100) { s += hund[Math.floor(n / 100)]; n %= 100; }
    if (n === 15) s += 'טו'; else if (n === 16) s += 'טז'; else { s += tens[Math.floor(n / 10)] + ones[n % 10]; }
    if (s.length > 1) s = s.slice(0, -1) + '״' + s.slice(-1); else if (s.length === 1) s += '׳';
    return s;
  }
  function hebDate(d) {
    try {
      var parts = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(d), o = {};
      parts.forEach(function (p) { o[p.type] = p.value; });
      var day = o.day;
      var yr = o.year;
      var ES = { tishri: 'Tishrei', tishrei: 'Tishrei', heshvan: 'Jeshván', cheshvan: 'Jeshván', kislev: 'Kislev', tevet: 'Tevet', shevat: 'Shevat', 'adar i': 'Adar I', 'adar ii': 'Adar II', adar: 'Adar', nisan: 'Nisán', iyar: 'Iyar', sivan: 'Siván', tamuz: 'Tamuz', av: 'Av', elul: 'Elul' };
      return day + ' de ' + (ES[String(o.month).toLowerCase()] || o.month) + ' de ' + yr;
    } catch (e) { return ''; }
  }
  function weekday(d) { try { return new Intl.DateTimeFormat('es-MX', { weekday: 'long' }).format(d); } catch (e) { return ''; } }
  function dm(d) { return d.getDate() + '/' + (d.getMonth() + 1); }
  function fmtDate(s, heb) {
    var d = parseISO(s); if (!d) return '';
    var out = weekday(d) + ' ' + dm(d) + '/' + d.getFullYear();
    return out;
  }
  function fmtHeb(s) { var d = parseISO(s); return d ? hebDate(d) : ''; }
  function fmtRange(a, b) {
    var d1 = parseISO(a), d2 = parseISO(b);
    if (!d1) return '';
    if (!d2 || d2 <= d1) return fmtDate(a);
    return weekday(d1) + ' ' + dm(d1) + ' al ' + fmtDate(b);
  }
  function fmtTime(m) {
    if (m.allDay) return 'Todo el día';
    if (m.from && m.to) return 'Horario: ' + m.from + '–' + m.to;
    if (m.from) return 'A partir de las ' + m.from;
    return '';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // *מילים* = אדום ומודגש
  function markup(s) { return esc(s).replace(/\*([^*\n]+)\*/g, '<b class="rd">$1</b>'); }
  function lines(t) { return String(t || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function paras(t) { return lines(t).map(function (x) { return '<p>' + markup(x) + '</p>'; }).join(''); }
  function parseFixed(t) {
    return lines(t).map(function (x) { var i = x.indexOf(':'); return i > 0 ? { l: x.slice(0, i).trim(), v: x.slice(i + 1).trim() } : { l: '', v: x }; });
  }
  function b64e(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function b64d(t) { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; return decodeURIComponent(escape(atob(t))); }
  function waText(m, p) {
    p = p || {};
    var o = [];
    if (p.name) o.push('🏢 ' + p.name + (p.address ? ', ' + p.address : ''));
    o.push('*' + (m.title || 'Aviso a los vecinos') + '*');
    var when = [fmtRange(m.date, m.dateEnd), fmtTime(m)].filter(Boolean).join(', ');
    if (when) o.push('📅 ' + when);
    if (m.heb !== false && m.date) { var h = fmtHeb(m.date); if (h) o.push('(' + h + ')'); }
    if (m.place) o.push('📍 ' + m.place);
    var body = lines(m.body); if (body.length) { o.push(''); o.push(body.join('\n')); }
    var imp = lines(m.important); if (imp.length) { o.push(''); o.push('⚠️ *Importante:*'); imp.forEach(function (x) { o.push('• *' + x.replace(/\*/g, '') + '*'); }); }
    var req = lines(m.requests); if (req.length) { o.push(''); o.push('*Se pide:*'); req.forEach(function (x) { o.push('• ' + x); }); }
    var ex = (parseFixed(p.fixedText)).concat(m.extras || []).filter(function (x) { return x && (x.l || x.v); });
    if (ex.length) { o.push(''); ex.forEach(function (x) { o.push((x.l ? x.l + ': ' : '') + x.v); }); }
    var sg = [p.sign || 'La administración del edificio', m.phone || p.phone].filter(Boolean).join(' · ');
    o.push(''); o.push('— ' + sg);
    return o.join('\n');
  }
  // ---------- תבניות ----------
  var LK = {
    moda: { href: '/kelim/tochen/moda/', t: '¿Organiza una fiesta del edificio? Cree un cartel del evento' },
    toranut: { href: '/bait/toranut/', t: '¿Necesita turnos de limpieza? Una tabla de tareas que rota sola' },
    yipui: { href: '/kelim/mismach/yipui-koach/', t: '¿Convocó una reunión? Un poder para el vecino ausente' },
    taktziv: { href: '/kesef/taktziv/', t: '¿Maneja la caja del edificio? Tabla de ingresos y gastos' },
    tizkoret: { href: '/kelim/machshev/tizkoret/es/', t: 'Para no olvidar: un recordatorio en el celular antes de la fecha' },
    hagrala: { href: '/kelim/chashiva/hagrala/', t: '¿Lugares de estacionamiento o turnos por repartir? Un sorteo justo' },
    raash: { href: '/kelim/machshev/mad-raash/', t: '¿Quiere medir el ruido? Un medidor de ruido en el celular' },
    hazmana: { href: '/kelim/eruim/hazmana/', t: '¿Celebramos juntos? Una invitación digital cuidada' },
    wa: { href: '/kelim/tochen/wa/', t: '¿Va a enviarlo al grupo del edificio? Formato de texto para WhatsApp' }
  };
  var TEMPLATES = {
    maim: { n: 'Corte de agua', title: 'Corte de agua en el edificio', body: 'Debido a trabajos de mantenimiento en la red, se cortará el suministro de agua del edificio.\nSe recomienda reservar con anticipación agua para beber y asearse.', important: ['No habrá agua corriente durante el corte', 'No deje llaves abiertas: al volver el agua, puede derramarse', 'Apague el calentador de agua eléctrico antes del corte'], requests: ['Llene botellas de agua con anticipación', 'Avise a la administración de cualquier fuga cuando vuelva el agua'], place: 'Todo el edificio', from: '08:00', to: '14:00', link: 'tizkoret' },
    chashmal: { n: 'Corte de luz', title: 'Corte de luz en el edificio', body: 'Debido a trabajos en el tablero eléctrico principal, se cortará la electricidad del edificio.\nEl elevador no funcionará durante el corte.', important: ['Elevador fuera de servicio durante todo el corte', 'Desconecte los aparatos sensibles (computadoras, refrigeradores antiguos)'], requests: ['Si hay en casa una persona enferma o dependiente, avise antes a la administración', 'Tenga a mano una linterna'], place: 'Todo el edificio', from: '09:00', to: '13:00', link: 'tizkoret' },
    maalit: { n: 'Elevador en reparación', title: 'Elevador en reparación', body: 'El elevador está fuera de servicio por reparación y revisión.\nPedimos disculpas por las molestias y agradecemos su comprensión.', important: ['El elevador no funcionará', 'Vecinos con dificultad para subir escaleras: comuníquense con la administración para organizar ayuda'], requests: ['No deje objetos pesados en el vestíbulo', 'Planee con anticipación las mudanzas y las compras grandes'], place: 'Todo el edificio', from: '', to: '', allDay: true, link: 'wa' },
    asifa: { n: 'Reunión de vecinos', title: 'Convocatoria a la reunión de vecinos', body: 'La administración del edificio invita a todos los vecinos a la reunión.\nOrden del día:\n1. Aprobación del presupuesto anual\n2. Reparación de las tuberías de la escalera\n3. Asuntos varios', important: ['Es importante que todos los vecinos asistan o den un poder a otro vecino'], requests: ['Para agregar un punto al orden del día, avise antes a la administración'], place: 'Vestíbulo del edificio', from: '20:30', to: '', link: 'yipui' },
    tashlum: { n: 'Cuota de mantenimiento', title: 'Recordatorio: cuota de mantenimiento', body: 'Gracias a todos los que ya pagaron. A quienes aún no han pagado la cuota del mes en curso se les pide hacerlo.\nEse dinero se usa para la limpieza, la iluminación, las reparaciones y el elevador.', important: ['Por favor pague antes de la fecha indicada'], requests: ['Pago por transferencia, por Bit o en efectivo al tesorero'], extras: [{ l: 'Monto mensual', v: '120 ₪' }, { l: 'Pago por Bit', v: '050-0000000' }], place: '', from: '', to: '', allDay: true, link: 'taktziv' },
    nikayon: { n: 'Limpieza y jardín', title: 'Limpieza de la escalera', body: 'La escalera y el vestíbulo se limpian dos veces por semana.\nLos días de limpieza, por favor no deje nada en las escaleras.', important: ['Los días de limpieza los escalones están mojados: tengan cuidado'], requests: ['No deje zapatos, carriolas ni bicicletas en la escalera', 'Avise a la administración de cualquier suciedad fuera de lo común'], extras: [{ l: 'Días de limpieza', v: 'Lunes y jueves' }], place: 'Escalera', from: '', to: '', allDay: true, link: 'toranut' },
    shaket: { n: 'Silencio en el edificio', title: 'Respetemos la tranquilidad del edificio', body: 'En el edificio viven familias con niños pequeños, personas mayores y gente que madruga para trabajar.\nGracias por su colaboración.', important: ['Horas de silencio: 14:00–16:00 y 23:00–06:00'], requests: ['No azote las puertas ni ponga música fuerte', 'Trabajos ruidosos solo durante el día', '¿Tiene una fiesta? Avise antes a los vecinos'], place: '', from: '', to: '', allDay: true, link: 'raash' },
    chnaya: { n: 'Estacionamiento', title: 'Reglas del estacionamiento del edificio', body: 'Para que todos estén cómodos, por favor respete las reglas de estacionamiento.', important: ['No bloquee la entrada ni la salida del estacionamiento', 'Las visitas se estacionan solo en los lugares señalados'], requests: ['No se estacione en el lugar de un vecino', 'Deje un teléfono en el parabrisas, por si hace falta mover el auto'], place: 'Estacionamiento del edificio', from: '', to: '', allDay: true, link: 'hagrala' },
    ashpa: { n: 'Basura y reciclaje', title: 'Basura y reciclaje', body: 'Para mantener un edificio limpio y agradable:', important: ['No deje bolsas junto a los botes: solo dentro'], requests: ['Doble las cajas de cartón antes de reciclarlas', 'Botellas y latas en el bote naranja', 'Objetos voluminosos (armarios, colchones): coordine el retiro con el municipio'], place: 'Cuarto de basura', from: '', to: '', allDay: true, link: 'toranut' },
    shiputz: { n: 'Obras en un departamento', title: 'Obras de remodelación en un departamento', body: 'Estimados vecinos, habrá obras de remodelación en nuestro departamento.\nDe antemano pedimos disculpas por el ruido y el polvo, y haremos todo para reducirlos.', important: ['Trabajos ruidosos solo entre las 08:00 y las 17:00'], requests: ['Si le molesta el ruido, háblenos y buscaremos una solución', 'El contratista usará el elevador por la mañana'], extras: [{ l: 'Departamento', v: '12, piso 3' }, { l: 'Duración de la obra', v: 'Unas tres semanas' }], place: 'Departamento 12', from: '08:00', to: '17:00', link: 'raash' },
    hadbara: { n: 'Fumigación', title: 'Fumigación en el edificio', body: 'El día indicado se fumigará la escalera, el cuarto de basura y el estacionamiento.', important: ['No deje comida ni vajilla descubierta en las áreas comunes', 'Mascotas y niños pequeños: manténgalos lejos de la zona durante la fumigación'], requests: ['Para fumigar también dentro de su departamento, comuníquese antes con la administración'], place: 'Áreas comunes', from: '10:00', to: '12:00', link: 'tizkoret' },
    bracha: { n: 'Saludo a los vecinos', title: '¡Felices fiestas a todos los vecinos!', body: 'La administración del edificio desea a todos los vecinos felices fiestas, salud y un año de buena vecindad.', important: [], requests: [], place: '', from: '', to: '', allDay: true, style: 'chag', link: 'hazmana' },
    chofshi: { n: 'Aviso libre', title: 'Aviso a los vecinos', body: 'Escriba aquí el aviso.\nPuede poner palabras en rojo con asteriscos: *así*.', important: [], requests: [], place: '', from: '', to: '', allDay: false, link: 'wa' }
  };
  var API = { fmtDate: fmtDate, fmtRange: fmtRange, fmtHeb: fmtHeb, fmtTime: fmtTime, hebDate: hebDate, gem: gem, markup: markup, lines: lines, parseFixed: parseFixed, waText: waText, b64e: b64e, b64d: b64d, tomorrow: tomorrow, TEMPLATES: TEMPLATES, LINKS: LK, esc: esc, iso: iso };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; }
  root.VaadLogic = API;
  if (typeof document === 'undefined' || !document.getElementById('vb-form')) return;

  // ---------- ממשק ----------
  var $ = function (id) { return document.getElementById(id); };
  var K = { profiles: 'vaad-profiles', active: 'vaad-active', draft: 'vaad-draft', msgs: 'vaad-msgs', lobby: 'vaad-lobby' };
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function uid() { return 'b' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
  var FORMATS = {
    a4p: { r: 210 / 297, w: 210, page: 'A4 portrait', copies: 1 },
    a4l: { r: 297 / 210, w: 297, page: 'A4 landscape', copies: 1 },
    a5x2: { r: 210 / 148.5, w: 210, page: 'A4 portrait', copies: 2 },
    a3p: { r: 210 / 297, w: 297, page: 'A3 portrait', copies: 1 }
  };
  var STYLES = ['formal', 'warm', 'urgent', 'chag', 'bw'];

  var profiles = load(K.profiles, null);
  if (!profiles || !profiles.length) profiles = [{ id: uid(), name: 'Calle HaRimón 12', address: 'Bet Shemesh', entrance: '', committee: '', phone: '050-0000000', sign: 'La administración del edificio', style: 'formal', fixedText: '', logo: '' }];
  var activeId = load(K.active, profiles[0].id);
  function prof() { return profiles.filter(function (p) { return p.id === activeId; })[0] || profiles[0]; }
  function defaultMsg() {
    var t = TEMPLATES.maim;
    return { id: '', tpl: 'maim', style: 'formal', fmt: 'a4p', size: 0, heb: true, credit: true, title: t.title, body: t.body, date: tomorrow(), dateEnd: '', allDay: false, from: t.from, to: t.to, place: t.place, important: t.important.join('\n'), requests: t.requests.join('\n'), extras: [], phone: '', qr: '', qrLabel: '' };
  }
  var m = load(K.draft, null) || defaultMsg();
  var d0 = defaultMsg(); Object.keys(d0).forEach(function (k) { if (m[k] === undefined) m[k] = d0[k]; });
  if (parseISO(m.date) && parseISO(m.date) < new Date(new Date().setHours(0, 0, 0, 0))) m.date = tomorrow();

  // קישור שיתוף: #s=...
  try {
    var hm = /[#&]s=([\w-]+)/.exec(location.hash);
    if (hm) {
      var sh = JSON.parse(b64d(hm[1]));
      if (sh.m) m = Object.assign(defaultMsg(), sh.m, { id: '' });
      if (sh.p) { var np = Object.assign({ logo: '' }, sh.p, { id: uid() }); profiles.push(np); activeId = np.id; }
      save(K.profiles, profiles); save(K.active, activeId);
      history.replaceState(null, '', location.pathname);
    }
  } catch (e) {}

  var form = $('vb-form'), view = $('vb-view'), sheet = $('vb-sheet'), pgStyle = $('vb-pg');
  document.body.appendChild(sheet);
  function persist() { save(K.draft, m); save(K.profiles, profiles); save(K.active, activeId); }
  function toolUsed(how) { if (window.toolUsed) window.toolUsed('vaad_bait', { how: how, tpl: m.tpl, style: m.style }); }

  // ---------- QR ----------
  var qrCache = {};
  function qrData(text) {
    if (!text || !window.QRCode) return '';
    if (qrCache[text]) return qrCache[text];
    try {
      var tmp = document.createElement('div');
      new window.QRCode(tmp, { text: text, width: 160, height: 160, correctLevel: window.QRCode.CorrectLevel.M });
      var c = tmp.querySelector('canvas'); if (c) { qrCache[text] = c.toDataURL('image/png'); return qrCache[text]; }
    } catch (e) {}
    return '';
  }

  // ---------- הדף המעוצב ----------
  function posterHTML(msg, p, now) {
    p = p || {};
    var date = fmtRange(msg.date, msg.dateEnd), heb = msg.heb !== false && msg.date ? fmtHeb(msg.date) : '', time = fmtTime(msg), imp = lines(msg.important), req = lines(msg.requests);
    var ex = parseFixed(p.fixedText).concat(msg.extras || []).filter(function (x) { return x && (x.l || x.v); });
    var bn = [p.name, p.address].filter(Boolean).join(' · '), bn2 = [p.entrance ? 'Entrada ' + p.entrance : '', p.committee ? 'Administración: ' + p.committee : ''].filter(Boolean).join(' · ');
    var qr = msg.qr ? qrData(msg.qr) : '';
    var sign = [p.sign || 'La administración del edificio', msg.phone || p.phone].filter(Boolean).map(esc).join(' · ');
    var pub = 'Publicado el ' + dm(now) + '/' + now.getFullYear();
    var h = '<div class="vp-band">Aviso urgente</div>';
    if (bn || p.logo) h += '<div class="vp-hd">' + (p.logo ? '<img class="vp-logo" alt="" src="' + esc(p.logo) + '">' : '') + '<div class="vp-bn"><b>' + esc(bn) + '</b>' + (bn2 ? '<span>' + esc(bn2) + '</span>' : '') + '</div></div>';
    h += '<h1 class="vp-t">' + markup(msg.title || 'Aviso a los vecinos') + '</h1>';
    if (date || time || msg.place) h += '<div class="vp-when">' + (date ? '<div class="vp-d">' + esc(date) + '</div>' : '') + (heb ? '<div class="vp-h">' + esc(heb) + '</div>' : '') + (time ? '<div class="vp-tm">' + esc(time) + '</div>' : '') + (msg.place ? '<div class="vp-pl">Lugar: ' + esc(msg.place) + '</div>' : '') + '</div>';
    h += '<div class="vp-cols' + (imp.length ? '' : ' one') + '"><div class="vp-c1">' + paras(msg.body);
    if (req.length) h += '<div class="vp-req"><h2>Se pide</h2><ul>' + req.map(function (x) { return '<li>' + markup(x) + '</li>'; }).join('') + '</ul></div>';
    if (ex.length) h += '<dl class="vp-ex">' + ex.map(function (x) { return (x.l ? '<dt>' + esc(x.l) + '</dt>' : '') + '<dd>' + esc(x.v) + '</dd>'; }).join('') + '</dl>';
    h += '</div>';
    if (imp.length) h += '<div class="vp-c2"><div class="vp-imp"><div class="vp-ih"><span aria-hidden="true">⚠</span> ¡Importante!</div><ul>' + imp.map(function (x) { return '<li>' + markup(x) + '</li>'; }).join('') + '</ul></div></div>';
    h += '</div><div class="vp-sign"><div class="vp-sg"><b>' + sign + '</b>' + (msg.qrLabel ? '<span>' + esc(msg.qrLabel) + '</span>' : '') + '</div>' + (qr ? '<img class="vp-qr" alt="Código QR" src="' + qr + '">' : '') + '</div>';
    h += '<div class="vp-ft">' + esc(pub) + (msg.credit !== false ? ' · Creado gratis en hakelim.com' : '') + '</div>';
    return h;
  }
  function paras(t) { return lines(t).map(function (x) { return '<p>' + markup(x) + '</p>'; }).join(''); }
  function mount(el, msg, p, u, o) {
    o = o || {};
    var base = o.screen ? 9 / 16 : (o.r && o.r >= 1 ? 1 / o.r : 1);
    el.className = 'vp s-' + (STYLES.indexOf(msg.style) >= 0 ? msg.style : 'formal') + (base < 1 ? ' o-s' : '');
    el.style.setProperty('--u', u);
    el.innerHTML = posterHTML(msg, p, o.now || new Date());
    fit(el, base, msg.size || 0);
  }
  function fit(el, base, sz) {
    var hi = (base || 1) * 1.45 * Math.pow(1.12, sz || 0), lo = 0.2, k = hi;
    function over(x) { el.style.setProperty('--k', x); return el.scrollHeight > el.clientHeight + 1; }
    if (over(hi)) { for (var i = 0; i < 6; i++) { k = Math.sqrt(lo * hi); if (over(k)) hi = k; else lo = k; } k = lo; }
    k *= 0.97; el.style.setProperty('--k', k);
    return k;
  }
  var poster = document.createElement('div'); view.appendChild(poster);
  var scale = {};
  var draw = function () {
    var f = FORMATS[m.fmt] || FORMATS.a4p, w = view.clientWidth || 360, p = prof();
    var maxW = f.r >= 1 ? 760 : 520; w = Math.min(w, maxW);
    poster.style.width = w + 'px'; poster.style.height = Math.round(w / f.r) + 'px';
    mount(poster, m, p, (w / 100) + 'px', { r: f.r });
    // גיליון להדפסה (מוסתר על המסך)
    var u = (f.w / 100) + 'mm', html = '', i;
    for (i = 0; i < f.copies; i++) html += '<div class="vp-sh' + (f.copies > 1 && i === 0 ? ' cut' : '') + '" style="width:' + f.w + 'mm;height:' + Math.round(f.w / f.r * 100) / 100 + 'mm"><div class="vp s-' + m.style + (f.r >= 1 ? ' o-s' : '') + '" style="--u:' + u + ';--k:' + poster.style.getPropertyValue('--k') + '">' + poster.innerHTML + '</div></div>';
    sheet.innerHTML = html;
    pgStyle.textContent = '@page{size:' + f.page + ';margin:0}';
    renderCtx();
  }
  function renderCtx() {
    var t = TEMPLATES[m.tpl], l = t && LK[t.link];
    $('vb-ctx').innerHTML = l ? '<a class="vb-ctx-a" data-vb-rel="' + t.link + '" data-vb-from="context" href="' + l.href + '">💡 ' + esc(l.t) + ' ←</a>' : '';
  }

  // ---------- שדות ----------
  var FIELDS = ['title', 'body', 'date', 'dateEnd', 'from', 'to', 'place', 'important', 'requests', 'phone', 'qr', 'qrLabel'];
  var PF = ['name', 'address', 'entrance', 'committee', 'phone', 'sign', 'fixedText'];
  function fillForm() {
    FIELDS.forEach(function (k) { var e = form.elements['m-' + k]; if (e) e.value = m[k] || ''; });
    ['allDay', 'heb', 'credit'].forEach(function (k) { form.elements['m-' + k].checked = !!m[k]; });
    form.elements['m-style'].value = m.style; form.elements['m-fmt'].value = m.fmt; form.elements['m-size'].value = m.size || 0;
    var p = prof(); PF.forEach(function (k) { var e = form.elements['p-' + k]; if (e) e.value = p[k] || ''; });
    form.elements['p-style'].value = p.style || 'formal';
    $('vb-logo-st').textContent = p.logo ? 'Logotipo guardado ✓' : 'Sin logotipo';
    var sel = form.elements['p-pick']; sel.innerHTML = profiles.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === activeId ? ' selected' : '') + '>' + esc(x.name || 'Edificio sin nombre') + '</option>'; }).join('');
    $('vb-tpls').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-t') === m.tpl ? 'true' : 'false'); });
    drawExtras(); drawSaved(); updateTime();
  }
  function updateTime() { form.elements['m-from'].disabled = form.elements['m-to'].disabled = !!m.allDay; }
  function drawExtras() {
    $('vb-extras').innerHTML = (m.extras || []).map(function (x, i) { return '<div class="vb-ex-row"><input aria-label="Título de la línea ' + (i + 1) + '" data-ex="l" data-i="' + i + '" value="' + esc(x.l) + '" maxlength="30" placeholder="Título (ej.: piso)"><input aria-label="Valor de la línea ' + (i + 1) + '" data-ex="v" data-i="' + i + '" value="' + esc(x.v) + '" maxlength="80" placeholder="Valor"><button type="button" class="btn btn-line btn-sm" data-ex-del="' + i + '" aria-label="Eliminar la línea ' + (i + 1) + '">✕</button></div>'; }).join('');
  }
  form.addEventListener('input', function (e) {
    var n = e.target.name || '';
    if (n.indexOf('m-') === 0) {
      var k = n.slice(2);
      if (e.target.type === 'checkbox') m[k] = e.target.checked; else if (k === 'size') m[k] = +e.target.value; else m[k] = e.target.value;
      if (k === 'allDay') updateTime();
    } else if (n.indexOf('p-') === 0 && n !== 'p-pick') {
      prof()[n.slice(2)] = e.target.value;
      if (n === 'p-name') form.elements['p-pick'].options[form.elements['p-pick'].selectedIndex].textContent = e.target.value || 'Edificio sin nombre';
    } else if (e.target.hasAttribute('data-ex')) {
      m.extras[+e.target.getAttribute('data-i')][e.target.getAttribute('data-ex')] = e.target.value;
    }
    persist(); draw();
  });
  form.addEventListener('change', function (e) {
    if (e.target.name === 'p-pick') { activeId = e.target.value; var p = prof(); if (p.style) m.style = p.style; persist(); fillForm(); draw(); }
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $('vb-extra-add').addEventListener('click', function () { m.extras = m.extras || []; m.extras.push({ l: '', v: '' }); drawExtras(); persist(); draw(); var r = $('vb-extras').querySelectorAll('.vb-ex-row'); if (r.length) r[r.length - 1].querySelector('input').focus(); });
  $('vb-extras').addEventListener('click', function (e) { var b = e.target.closest('[data-ex-del]'); if (!b) return; m.extras.splice(+b.getAttribute('data-ex-del'), 1); drawExtras(); persist(); draw(); });
  $('vb-tpls').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-t]'); if (!b) return;
    var t = TEMPLATES[b.getAttribute('data-t')]; if (!t) return;
    m.tpl = b.getAttribute('data-t'); m.title = t.title; m.body = t.body; m.important = t.important.join('\n'); m.requests = t.requests.join('\n'); m.place = t.place || '';
    m.allDay = !!t.allDay; m.from = t.from || ''; m.to = t.to || ''; m.extras = (t.extras || []).map(function (x) { return { l: x.l, v: x.v }; });
    if (t.style) m.style = t.style; else if (m.style === 'chag') m.style = prof().style || 'formal';
    m.id = ''; persist(); fillForm(); draw(); toolUsed('template');
  });
  $('vb-red').addEventListener('click', function () {
    var ta = form.elements['m-body'], a = ta.selectionStart, b = ta.selectionEnd;
    if (a === b) { ta.focus(); return; }
    var v = ta.value, sel = v.slice(a, b);
    ta.value = v.slice(0, a) + '*' + sel.replace(/\*/g, '') + '*' + v.slice(b); m.body = ta.value; persist(); draw(); ta.focus();
  });

  // ---------- פרופילי בניין ----------
  $('vb-p-new').addEventListener('click', function () { var p = { id: uid(), name: 'Edificio nuevo', address: '', entrance: '', committee: '', phone: '', sign: 'La administración del edificio', style: 'formal', fixedText: '', logo: '' }; profiles.push(p); activeId = p.id; persist(); fillForm(); draw(); form.elements['p-name'].focus(); form.elements['p-name'].select(); });
  $('vb-p-del').addEventListener('click', function () { if (profiles.length < 2) { $('vb-p-msg').textContent = 'Debe quedar al menos un edificio.'; return; } if (!confirm('¿Borrar el edificio "' + (prof().name || '') + '"?')) return; profiles = profiles.filter(function (x) { return x.id !== activeId; }); activeId = profiles[0].id; persist(); fillForm(); draw(); });
  $('vb-logo').addEventListener('change', function () {
    var f = this.files && this.files[0]; if (!f) return;
    var r = new FileReader(); r.onload = function () {
      var im = new Image(); im.onload = function () {
        var s = Math.min(1, 240 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); prof().logo = c.toDataURL('image/png'); persist(); fillForm(); draw();
      }; im.src = r.result;
    }; r.readAsDataURL(f);
  });
  $('vb-logo-rm').addEventListener('click', function () { prof().logo = ''; persist(); fillForm(); draw(); });

  // ---------- הודעות שמורות ----------
  function msgs() { return load(K.msgs, []); }
  function drawSaved() {
    var l = msgs(), el = $('vb-saved');
    if (!l.length) { el.innerHTML = '<p class="vb-hint">Todavía no hay avisos guardados. «Guardar el aviso» lo conserva en el dispositivo, para volver a abrirlo o alternar varios avisos en la pantalla del lobby.</p>'; return; }
    el.innerHTML = '<ul class="vb-sv">' + l.map(function (x) { return '<li><label class="vb-chk"><input type="checkbox" data-lb="' + esc(x.id) + '"' + (x.lobby ? ' checked' : '') + '> <span>' + esc(x.m.title || 'Sin título') + '</span></label><span class="vb-sv-b"><button type="button" class="btn btn-line btn-sm" data-sv="open" data-id="' + esc(x.id) + '">Abrir</button><button type="button" class="btn btn-line btn-sm" data-sv="dup" data-id="' + esc(x.id) + '">Duplicar</button><button type="button" class="btn btn-line btn-sm" data-sv="del" data-id="' + esc(x.id) + '">Eliminar</button></span></li>'; }).join('') + '</ul><p class="vb-hint">Marque los avisos que quiere mostrar en la pantalla del lobby (se alternan solos).</p>';
  }
  $('vb-save').addEventListener('click', function () {
    var l = msgs(), cur = JSON.parse(JSON.stringify(m)), ex = l.filter(function (x) { return x.id === m.id; })[0];
    if (ex) { ex.m = cur; ex.p = prof().id; } else { m.id = uid(); cur.id = m.id; l.unshift({ id: m.id, m: cur, p: prof().id, lobby: true }); }
    l = l.slice(0, 40);
    var ok = save(K.msgs, l); persist(); drawSaved(); $('vb-save-msg').textContent = ok ? 'Guardado ✓' : 'No se pudo guardar (no hay espacio en el navegador)'; setTimeout(function () { $('vb-save-msg').textContent = ''; }, 2500); toolUsed('save');
  });
  $('vb-saved').addEventListener('click', function (e) {
    var b = e.target.closest('[data-sv]'); if (!b) return; var id = b.getAttribute('data-id'), l = msgs(), x = l.filter(function (y) { return y.id === id; })[0]; if (!x) return;
    if (b.getAttribute('data-sv') === 'open') { m = Object.assign(defaultMsg(), JSON.parse(JSON.stringify(x.m)), { id: x.id }); if (profiles.some(function (p) { return p.id === x.p; })) activeId = x.p; persist(); fillForm(); draw(); window.scrollTo({ top: form.offsetTop, behavior: 'smooth' }); }
    else if (b.getAttribute('data-sv') === 'dup') { var c = JSON.parse(JSON.stringify(x)); c.id = uid(); c.m.id = c.id; c.m.title = (c.m.title || '') + ' (copia)'; l.unshift(c); save(K.msgs, l); drawSaved(); }
    else { save(K.msgs, l.filter(function (y) { return y.id !== id; })); if (m.id === id) m.id = ''; drawSaved(); }
  });
  $('vb-saved').addEventListener('change', function (e) { var id = e.target.getAttribute('data-lb'); if (!id) return; var l = msgs(); l.forEach(function (y) { if (y.id === id) y.lobby = e.target.checked; }); save(K.msgs, l); });

  // ---------- גיבוי ושיתוף ----------
  function download(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
  $('vb-export').addEventListener('click', function () { download(new Blob([JSON.stringify({ v: 1, profiles: profiles, msgs: msgs() })], { type: 'application/json' }), 'vaad-bait-gibui.json'); toolUsed('export'); });
  $('vb-import').addEventListener('change', function () {
    var f = this.files && this.files[0]; if (!f) return; var r = new FileReader();
    r.onload = function () { try { var d = JSON.parse(r.result); if (d.profiles && d.profiles.length) { d.profiles.forEach(function (p) { if (!profiles.some(function (q) { return q.id === p.id; })) profiles.push(p); }); } if (d.msgs) { var l = msgs(); d.msgs.forEach(function (x) { if (!l.some(function (y) { return y.id === x.id; })) l.push(x); }); save(K.msgs, l); } persist(); fillForm(); draw(); $('vb-p-msg').textContent = 'Copia de seguridad cargada ✓'; } catch (e) { $('vb-p-msg').textContent = 'Este archivo no parece una copia de seguridad de la herramienta.'; } };
    r.readAsText(f);
  });
  $('vb-link').addEventListener('click', function () {
    var p = JSON.parse(JSON.stringify(prof())); delete p.logo; delete p.id;
    var url = location.origin + location.pathname + '#s=' + b64e(JSON.stringify({ p: p, m: Object.assign({}, m, { id: '' }) }));
    var done = function () { $('vb-link-msg').textContent = 'Enlace copiado ✓ (todo va dentro del enlace, sin servidor)'; setTimeout(function () { $('vb-link-msg').textContent = ''; }, 4000); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { prompt('Copie esto:', url); }); else prompt('Copie esto:', url);
    toolUsed('link'); after();
  });

  // ---------- פלטים ----------
  function after() { $('vb-after').hidden = false; }
  $('vb-print').addEventListener('click', function () { toolUsed('print'); after(); window.print(); });
  function blobOf(msg, p, w, screen) {
    return new Promise(function (res, rej) {
      if (!window.htmlToImage) { rej(new Error('lib')); return; }
      var f = FORMATS[msg.fmt] || FORMATS.a4p, h = screen ? Math.round(w * 9 / 16) : Math.round(w / f.r);
      var el = document.createElement('div'); el.style.cssText = 'position:relative;width:' + w + 'px;height:' + h + 'px';
      // html-to-image מעתיק את סגנון הצומת עצמו: ההזזה מחוץ למסך חייבת להיות על העוטף, אחרת התמונה יוצאת שקופה (שחורה בווטסאפ)
      var hold = document.createElement('div'); hold.style.cssText = 'position:fixed;left:-99999px;top:0'; hold.appendChild(el);
      document.body.appendChild(hold); mount(el, msg, p, (w / 100) + 'px', { screen: screen, r: f.r });
      var go = function () { window.htmlToImage.toBlob(el, { pixelRatio: 1, width: w, height: h }).then(function (b) { hold.remove(); res(b); }, function (e) { hold.remove(); rej(e); }); };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
    });
  }
  function btnBusy(b, t) { var o = b.innerHTML; b.textContent = t; b.disabled = true; return function (msg) { b.disabled = false; b.innerHTML = o; if (msg) { var s = $('vb-out-msg'); s.textContent = msg; setTimeout(function () { s.textContent = ''; }, 5000); } }; }
  $('vb-png').addEventListener('click', function () {
    var done = btnBusy(this, 'Preparando la imagen…');
    blobOf(m, prof(), 1080, false).then(function (b) {
      var name = (m.title || 'Aviso a los vecinos') + '.png', f = new File([b], name, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function () {}); else download(b, name);
      toolUsed('image'); after(); done();
    }).catch(function () { done('No se pudo crear la imagen. Puede imprimir y guardar como PDF.'); });
  });
  $('vb-png-hd').addEventListener('click', function () {
    var done = btnBusy(this, 'Preparando la imagen…');
    blobOf(m, prof(), 1920, true).then(function (b) { download(b, (m.title || 'Aviso a los vecinos') + ' - pantalla 1920x1080.png'); toolUsed('image_hd'); after(); done('La imagen se descargó. Puede llevarla a la pantalla con una memoria USB.'); }).catch(function () { done('No se pudo crear la imagen.'); });
  });
  $('vb-wa-text').addEventListener('click', function () {
    var t = waText(m, prof());
    var a = document.createElement('a'); a.href = 'https://wa.me/?text=' + encodeURIComponent(t); a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
    toolUsed('wa_text'); after();
  });
  $('vb-copy').addEventListener('click', function () {
    var t = waText(m, prof()), b = this, o = b.textContent;
    var ok = function () { b.textContent = 'Copiado ✓'; setTimeout(function () { b.textContent = o; }, 2000); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { prompt('Copie esto:', t); }); else prompt('Copie esto:', t);
    toolUsed('copy'); after();
  });
  $('vb-wa-img').addEventListener('click', function () { $('vb-png').click(); });

  // ---------- מסך לובי ----------
  var lobby = null;
  function lobbyList() {
    var l = msgs().filter(function (x) { return x.lobby; }).map(function (x) { return { m: Object.assign(defaultMsg(), x.m), p: profiles.filter(function (p) { return p.id === x.p; })[0] || prof() }; });
    if (!l.length) l = [{ m: m, p: prof() }];
    return l;
  }
  function openLobby() {
    var list = lobbyList(), idx = 0, secs = Math.max(5, Math.min(120, +form.elements['vb-secs'].value || 12));
    var ov = document.createElement('div'); ov.className = 'vb-lobby'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Aviso en la pantalla del lobby');
    ov.innerHTML = '<div class="vb-lb-stage"><div class="vp-box"></div></div><div class="vb-lb-clock" aria-hidden="true"></div><button type="button" class="vb-lb-x" aria-label="Salir de la pantalla del lobby">✕ Salir (Esc)</button>';
    document.body.appendChild(ov);
    var stage = ov.querySelector('.vb-lb-stage'), box = ov.querySelector('.vp-box'), clock = ov.querySelector('.vb-lb-clock'), timer, ct;
    function size() { var w = Math.min(window.innerWidth, window.innerHeight * 16 / 9); stage.style.width = w + 'px'; stage.style.height = Math.round(w * 9 / 16) + 'px'; return w; }
    function show() { var w = size(); box.style.width = w + 'px'; box.style.height = Math.round(w * 9 / 16) + 'px'; var it = list[idx % list.length]; mount(box, it.m, it.p, (w / 100) + 'px', { screen: true }); }
    function tick() { var n = new Date(); clock.innerHTML = '<b>' + pad(n.getHours()) + ':' + pad(n.getMinutes()) + '</b><span>' + esc(fmtDate(iso(n))) + '</span>'; }
    function close() { clearInterval(timer); clearInterval(ct); document.removeEventListener('keydown', key); window.removeEventListener('resize', show); if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {}); ov.remove(); lobby = null; }
    function key(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', key); window.addEventListener('resize', show);
    ov.querySelector('.vb-lb-x').addEventListener('click', close);
    if (ov.requestFullscreen) ov.requestFullscreen().catch(function () {});
    show(); tick(); ct = setInterval(tick, 15000);
    if (list.length > 1) timer = setInterval(function () { idx++; show(); }, secs * 1000);
    lobby = { close: close, show: show }; ov.querySelector('.vb-lb-x').focus();
    toolUsed('lobby'); after();
  }
  $('vb-lobby').addEventListener('click', openLobby);
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && lobby) lobby.close(); });

  // ---------- מדידת קישורים לכלים נוספים ----------
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-vb-rel]'); if (!a) return;
    if (window.kelimEv) window.kelimEv('vaad_rel_click', { tool: a.getAttribute('data-vb-rel'), from: a.getAttribute('data-vb-from') || 'block' });
  });

  // ---------- פתיחה ----------
  $('vb-tpls').innerHTML = Object.keys(TEMPLATES).map(function (k) { return '<button type="button" class="vb-chip" data-t="' + k + '" aria-pressed="false">' + esc(TEMPLATES[k].n) + '</button>'; }).join('');
  var raf = 0, drawn = false, drawNow = function () { drawn = true; draw0(); };
  var draw0 = draw;
  draw = function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; drawNow(); }); };
  fillForm(); renderCtx();
  // התצוגה נמצאת מתחת לטופס: מציירים אותה רק כשמתקרבים אליה (חוסך עבודה בטעינה, במיוחד בטלפון)
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); if (!drawn) draw(); } }, { rootMargin: '700px 0px' });
    io.observe(view);
  } else drawNow();
  // גיבוי להדפסה בלי לגלול (Ctrl+P): מציירים גם אחרי כמה שניות של שקט
  setTimeout(function () { if (!drawn) draw(); }, 6000);
  window.addEventListener('resize', function () { if (drawn) draw(); });
  window.addEventListener('beforeprint', function () { if (!drawn) drawNow(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (drawn) draw(); });
  window.__vaad = { get m() { return m; }, get profiles() { return profiles; }, draw: draw, mount: mount, fit: fit };
})(typeof window !== 'undefined' ? window : globalThis);
