// מחשבון פיצוי על טיסה (/kelim/mismach/pitzui-tisa/) – זכאות, סכום ומכתב דרישה, למנוע assets/mismach.js.
// חוק שירותי תעופה (פיצוי וסיוע בשל ביטול טיסה או שינוי בתנאיה), תשע"ב-2012; תקנה אירופית 261/2004.
// נבדק 26.12.2026 (נבו, ספר החוקים, EUR-Lex). הסכומים מתעדכנים – לעדכן כאן בלבד. לא ייעוץ משפטי.
(function () {
  'use strict';
  var AMOUNT = { 1: 1530, 2: 2450, 3: 3670 };   // ₪ לנוסע, 2026
  var EUR = { 1: 250, 2: 400, 3: 600 };
  // [שם, קוד, רוחב, אורך, באיחוד האירופי (כולל איסלנד, נורווגיה, שווייץ)]
  var AP = [
    ['Tel Aviv', 'TLV', 32.01, 34.87, 0], ['Eilat (Ramón)', 'ETM', 29.73, 35.01, 0],
    ['Atenas', 'ATH', 37.94, 23.94, 1], ['Ámsterdam', 'AMS', 52.31, 4.76, 1], ['Estambul', 'IST', 41.26, 28.74, 0],
    ['Budapest', 'BUD', 47.44, 19.26, 1], ['Bucarest', 'OTP', 44.57, 26.09, 1], ['Berlín', 'BER', 52.37, 13.50, 1],
    ['Barcelona', 'BCN', 41.30, 2.08, 1], ['Batumi', 'BUS', 41.61, 41.60, 0], ['Bangkok', 'BKK', 13.69, 100.75, 0],
    ['Bruselas', 'BRU', 50.90, 4.48, 1], ['Dubái', 'DXB', 25.25, 55.36, 0], ['Viena', 'VIE', 48.11, 16.57, 1],
    ['Varna', 'VAR', 43.23, 27.83, 1], ['Varsovia', 'WAW', 52.17, 20.97, 1], ['Venecia', 'VCE', 45.51, 12.35, 1],
    ['Zanzíbar', 'ZNZ', -6.22, 39.22, 0], ['Ginebra', 'GVA', 46.24, 6.11, 1], ['Tokio', 'NRT', 35.77, 140.39, 0],
    ['Tiflis', 'TBS', 41.67, 44.95, 0], ['Lisboa', 'LIS', 38.77, -9.13, 1], ['Londres', 'LHR', 51.47, -0.45, 0],
    ['Larnaca', 'LCA', 34.88, 33.62, 1], ['Madrid', 'MAD', 40.47, -3.56, 1], ['Milán', 'MXP', 45.63, 8.72, 1],
    ['Múnich', 'MUC', 48.35, 11.79, 1], ['Moscú', 'SVO', 55.97, 37.41, 0], ['Nueva York', 'JFK', 40.64, -73.78, 0],
    ['Newark', 'EWR', 40.69, -74.17, 0], ['Miami', 'MIA', 25.79, -80.29, 0], ['Los Ángeles', 'LAX', 33.94, -118.41, 0],
    ['Toronto', 'YYZ', 43.68, -79.63, 0], ['Sofía', 'SOF', 42.70, 23.41, 1], ['Pafos', 'PFO', 34.72, 32.49, 1],
    ['Praga', 'PRG', 50.10, 14.26, 1], ['París', 'CDG', 49.01, 2.55, 1], ['Fráncfort', 'FRA', 50.03, 8.57, 1],
    ['Podgorica', 'TGD', 42.36, 19.25, 0], ['Cracovia', 'KRK', 50.08, 19.79, 1], ['Rodas', 'RHO', 36.41, 28.09, 1],
    ['Roma', 'FCO', 41.80, 12.25, 1], ['Creta (Heraclión)', 'HER', 35.34, 25.18, 1], ['Salónica', 'SKG', 40.52, 22.97, 1],
    ['Zúrich', 'ZRH', 47.46, 8.55, 1], ['Chisináu', 'RMO', 46.93, 28.93, 0], ['Koh Samui', 'USM', 9.55, 100.06, 0],
    ['Hong Kong', 'HKG', 22.31, 113.91, 0], ['Delhi', 'DEL', 28.56, 77.10, 0], ['Adís Abeba', 'ADD', 8.98, 38.80, 0],
    ['Nápoles', 'NAP', 40.88, 14.29, 1], ['Marsella', 'MRS', 43.44, 5.22, 1], ['Copenhague', 'CPH', 55.62, 12.66, 1]
  ];
  var WAR = [['2023-10-07', '2023-11-30'], ['2024-04-12', '2024-04-18'], ['2024-08-03', '2024-08-08'], ['2024-10-01', '2024-10-05']];
  var WAR3 = ['2023-12-01', '2024-02-29'];   // אין פיצוי אם ההודעה ניתנה 3 ימים מראש או יותר
  var $ = function (id) { return document.getElementById(id); };
  var f = $('md-form');
  if (!f) return;
  var from = f.elements.from, to = f.elements.to;
  AP.forEach(function (a, i) {
    from.add(new Option(a[0] + ' (' + a[1] + ')', i)); to.add(new Option(a[0] + ' (' + a[1] + ')', i));
  });
  from.value = '0'; to.value = '23';

  function km(a, b) {
    var r = Math.PI / 180, x = Math.sin((b[2] - a[2]) * r / 2), y = Math.sin((b[3] - a[3]) * r / 2);
    var h = x * x + Math.cos(a[2] * r) * Math.cos(b[2] * r) * y * y;
    return Math.round(12742 * Math.asin(Math.sqrt(h)));
  }
  function num(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }
  function money(n) { return Math.round(n).toLocaleString('es-ES'); }
  function pd(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function fmt(d) { return d ? d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() : ''; }

  // מחזיר את כל מה שנגזר מהשאלון
  function calc(v) {
    var A = AP[+v.from] || AP[0], B = AP[+v.to] || AP[23];
    var d = km(A, B), band = d <= 2000 ? 1 : d <= 4500 ? 2 : 3;
    var kind = v.kind || 'delay', h = num(v.hours), notice = num(v.notice), alt = v.alt === 'yes';
    var arr = num(v.arr), early = num(v.early);
    var pax = Math.max(1, Math.min(20, Math.round(num(v.pax) || 1)));
    var comp = false, half = false, rights = [], why = [], warn = [];
    var assist = 'Servicios de asistencia: comida y bebida, dos llamadas telefónicas y un correo electrónico o fax, y un hotel con transporte cuando se requiere pernoctar';
    if (kind === 'delay') {
      if (h >= 2) rights.push(assist);
      if (h >= 5) rights.push('A elección entre un reembolso total o un boleto de vuelo alternativo');
      if (h >= 8) { comp = true; why.push('Una demora de 8 horas o más se considera legalmente una cancelación del vuelo'); }
      else if (h >= 2) why.push('Con hasta 8 horas de demora no hay una compensación monetaria fija, pero tiene otros derechos');
      else why.push('Una demora de menos de dos horas no otorga derechos según la ley');
    } else if (kind === 'cancel') {
      rights.push(assist, 'A elección entre un reembolso total o un boleto de vuelo alternativo');
      comp = true;
      if (notice >= 14) { comp = false; why.push('Fue notificado con 14 días o más de anticipación – sin compensación monetaria'); }
      else if (alt && notice >= 7 && early <= 2 && arr <= 4) { comp = false; why.push('Aviso de 7 a 14 días, con un vuelo alternativo que sale hasta dos horas antes y llega hasta 4 horas después – sin compensación'); }
      else if (alt && notice < 7 && early <= 1 && arr <= 2) { comp = false; why.push('Aviso de menos de 7 días, con un vuelo alternativo que sale hasta una hora antes y llega hasta dos horas después – sin compensación'); }
      else why.push('Cancelación con menos de 14 días de aviso');
      if (comp && alt && arr <= [0, 2, 3, 4][band]) { half = true; why.push('El vuelo alternativo llegó con no más de ' + [0, 2, 3, 4][band] + ' horas de retraso – la compensación puede reducirse en un 50%'); }
    } else if (kind === 'advance') {
      if (early >= 5) rights.push('A elección entre un reembolso total o un boleto de vuelo alternativo');
      if (early > 8) { comp = true; why.push('Adelantar un vuelo más de 8 horas también le da derecho a compensación'); }
      else why.push(early >= 5 ? 'Adelantar un vuelo entre 5 y 8 horas le da derecho a un reembolso o a un vuelo alternativo, sin compensación' : 'Adelantar un vuelo en menos de 5 horas no otorga derechos según la ley');
    } else {
      rights.push(assist, 'A elección entre un reembolso total o un boleto de vuelo alternativo');
      comp = true; why.push('La negativa de embarque (por ejemplo, por sobreventa) da derecho a compensación');
    }
    var date = v.date || '', cancelLike = kind === 'cancel' || kind === 'advance';
    if (comp && cancelLike && date) {
      var hit = WAR.some(function (r) { return date >= r[0] && date <= r[1]; });
      if (hit) { comp = false; why.push('En esta fecha la ley anuló la compensación monetaria por la guerra (el reembolso o el vuelo alternativo sigue vigente)'); }
      else if (date >= WAR3[0] && date <= WAR3[1] && notice >= 3) { comp = false; why.push('Entre el 1 de diciembre de 2023 y el 29 de febrero de 2024 no hay compensación si el aviso se dio con 3 días o más de anticipación'); }
    }
    var kelavi = date >= '2025-06-13' && date <= '2025-06-24';
    if (kelavi) warn.push('En las fechas de la Operación Am Kelavi (León Naciente) puede no haber compensación monetaria: las aerolíneas pidieron una exención retroactiva y el asunto llegó al Tribunal Superior de Justicia. Verifique el estado actual antes de reclamar la compensación.');
    if (v.security) warn.push('Cancelación por combates o cierre del espacio aéreo (por ejemplo, la Operación Am Kelavi (León Naciente) en junio de 2025 o la Operación Rugido del León en 2026): es probable que la aerolínea alegue circunstancias extraordinarias, y los tribunales deciden cada caso según sus méritos. En cualquier caso, tiene derecho a un reembolso o a un vuelo alternativo.');
    if (v.special) warn.push('La aerolínea alega circunstancias extraordinarias: debe probar que estaban fuera de su control y que no podía evitar la cancelación. Una falla técnica común normalmente no basta – pida los detalles por escrito.');
    if (v.free) { comp = false; rights = []; why = ['Un boleto gratuito o una tarifa no ofrecida al público – la ley no se aplica (los boletos de programas de viajero frecuente están cubiertos)']; }
    var each = comp ? AMOUNT[band] * (half ? 0.5 : 1) : 0;
    // אירופה: יציאה מנמל באיחוד, או נחיתה באיחוד בחברה אירופית
    var euOn = !v.free && (A[4] === 1 || (B[4] === 1 && !!v.eucarrier));
    var eb = d <= 1500 ? 1 : (d <= 3500 || (A[4] && B[4])) ? 2 : 3, euEach = 0;
    if (euOn && !v.special && !v.security) {
      if (kind === 'denied') euEach = EUR[eb];
      else if (kind === 'cancel' && notice < 14 && !(alt && notice >= 7 && early <= 2 && arr < 4) && !(alt && notice < 7 && early <= 1 && arr < 2)) euEach = EUR[eb] * (alt && arr <= [0, 2, 3, 4][eb] ? 0.5 : 1);
      else if (kind === 'delay') { var lh = num(v.arrdelay) || h; if (lh >= 3) euEach = EUR[eb] * (eb === 3 && lh < 4 ? 0.5 : 1); }
    }
    var dd = pd(date), limit = dd ? new Date(dd.getFullYear() + 4, dd.getMonth(), dd.getDate()) : null;
    return { A: A, B: B, km: d, band: band, comp: comp, half: half, each: each, total: each * pax, pax: pax, rights: rights, why: why, warn: warn, euOn: euOn, euEach: euEach, limit: limit, kind: kind };
  }

  var WHAT = { delay: 'Demora del vuelo', cancel: 'Cancelación del vuelo', advance: 'Vuelo adelantado', denied: 'Negativa de embarque' };
  var WHAT_EN = { delay: 'delay', cancel: 'cancellation', advance: 'early rescheduling', denied: 'denied boarding' };

  function result(r) {
    var box = $('pt-res');
    if (!box) return;
    var h = '<p class="pt-big">' + (r.total ? '₪' + money(r.total) : r.rights.length ? 'Sin compensación monetaria, pero tiene derechos' : 'Aparentemente no califica') + '</p>';
    if (r.total) h += '<p class="pt-sub">Aparentemente, según lo que ingresó: ₪' + money(r.each) + ' por pasajero × ' + r.pax + (r.half ? ' (después de una reducción del 50%)' : '') + '</p>';
    h += '<p class="pt-sub">Distancia: ' + money(r.km) + ' km en línea recta (' + r.A[0] + ' ← ' + r.B[0] + ')</p><ul>';
    r.why.concat(r.rights.map(function (x) { return '✔ ' + x; })).forEach(function (x) { h += '<li>' + x + '</li>'; });
    h += '</ul>';
    if (r.total) h += '<p class="pt-keep">Envíelo usted mismo: se queda con todo, ₪' + money(r.total) + '. A través de una empresa de reclamos con comisión del 25% + IVA: aproximadamente ₪' + money(r.total * (1 - 0.25 * 1.18)) + '. Con 35%: aproximadamente ₪' + money(r.total * 0.65) + '.</p>';
    if (r.euOn) h += '<p class="pt-eu">🇪🇺 <b>La normativa europea (EU261) también podría aplicarse.</b> ' + (r.euEach ? 'Según ella, aparentemente: ' + money(r.euEach) + ' euros por pasajero, ' + money(r.euEach * r.pax) + ' euros en total. ' : 'Según los datos, no hay compensación monetaria bajo esa normativa. ') + 'No se puede cobrar dos veces por el mismo vuelo: elija la vía más conveniente.</p>';
    if (r.limit) h += '<p class="pt-sub">Última fecha para presentar un reclamo según la ley israelí (4 años): ' + fmt(r.limit) + (r.limit < new Date() ? ' – vencida' : '') + '</p>';
    r.warn.forEach(function (x) { h += '<p class="pt-warn">⚠️ ' + x + '</p>'; });
    box.innerHTML = h;
  }

  window.MD_TPL = {
    tool: 'mismach_pitzui_tisa', file: 'Reclamo por compensación de vuelo',
    build: function (v) {
      var r = calc(v); result(r);
      var B = [], W = [];
      var names = v.or('name'), air = v.or('airline'), flight = v.or('flight'), date = fmt(pd(v.date)) || '_______';
      if (v.en) {
        var eur = r.euEach ? 'EUR ' + r.euEach + ' per passenger under Regulation (EC) 261/2004' : 'ILS ' + money(r.each) + ' per passenger under the Israeli Aviation Services Law, 2012';
        B.push({ p: 'To: ' + air + ', Customer Relations' });
        B.push({ p: 'From: ' + names });
        B.push({ p: 'Re: Flight ' + flight + ', ' + date + ', ' + r.A[1] + ' to ' + r.B[1] + ' – ' + WHAT_EN[r.kind] + (v.ref ? ', booking ' + v.ref : '') });
        B.push({ p: 'I held a confirmed reservation on the flight above, which was affected by ' + WHAT_EN[r.kind] + '.' });
        if (r.each || r.euEach) B.push({ p: 'I request compensation of ' + eur + ', for ' + r.pax + ' passenger(s).' });
        B.push({ p: 'I also request reimbursement of any reasonable expenses caused by the disruption (receipts available), and a written explanation of the cause.' });
        B.push({ p: 'Please reply and pay within ' + (r.euEach ? '30' : '45') + ' days. If I receive no satisfactory answer I will consider further action before the competent authority or court.' });
        B.push({ p: 'Sincerely,' }); B.push({ p: names });
      } else {
        B.push({ p: 'Fecha: ' + fmt(new Date()) });
        B.push({ p: 'Para: ' + air + ', Servicio al Cliente' });
        B.push({ p: 'De: ' + names + (v.pid ? ', documento de identidad n.º ' + v.pid : '') });
        B.push({ p: 'Asunto: ' + (v.second ? 'Recordatorio antes de presentar un reclamo – ' : 'Reclamo de compensación y derechos del pasajero – ') + WHAT[r.kind] + ', vuelo ' + flight + ' del ' + date + (v.ref ? ', reserva ' + v.ref : ''), c: false });
        B.push({ p: 'Tenía una reserva confirmada para el vuelo ' + flight + ' de ' + r.A[0] + ' a ' + r.B[0] + ' del ' + date + '. ' + { delay: 'El vuelo despegó con una demora de aproximadamente ' + num(v.hours) + ' horas.', cancel: 'El vuelo fue cancelado' + (num(v.notice) ? ', y me notificaron ' + num(v.notice) + ' días antes de la fecha programada.' : ', sin aviso previo.'), advance: 'El vuelo fue adelantado aproximadamente ' + num(v.early) + ' horas.', denied: 'No me permitieron abordar el vuelo.' }[r.kind] });
        var log = readLog();
        if (v.withlog && log.length) { B.push({ h: 'Lo que sucedió, en orden' }); log.forEach(function (x) { B.push({ sub: x.t + ' – ' + x.n }); }); }
        B.push({ p: 'Conforme a la Ley de Servicios de Aviación israelí (Compensación y Asistencia por Cancelación o Cambio de Condiciones de Vuelo), 5772-2012, solicito:' });
        if (r.total) B.push({ n: 'Compensación monetaria de ₪' + money(r.each) + ' por pasajero, ₪' + money(r.total) + ' por ' + r.pax + ' pasajeros.' });
        r.rights.forEach(function (x) { B.push({ n: x + ' (o el reembolso de los gastos que pagué en su lugar, según los recibos).' }); });
        B.push({ n: 'Una explicación por escrito del motivo del cambio en el vuelo.' });
        if (v.second) B.push({ p: 'Ya me he comunicado con ustedes y no he recibido una respuesta completa. Si no recibo el pago dentro de 14 días, consideraré presentar un reclamo, incluyendo una solicitud de daños punitivos conforme a la sección 11 de la ley.' });
        else B.push({ p: 'Según la ley, la compensación debe pagarse dentro de los 45 días de la solicitud por escrito. Por favor, confirme la recepción de esta carta.' });
        B.push({ p: 'Atentamente,' }); B.push({ p: names + (v.phone ? ', ' + v.phone : '') });
      }
      if (!r.total && !r.euEach) W.push('Según lo que ingresó, aparentemente no hay compensación monetaria. La carta igualmente reclama sus otros derechos – verifique que le convenga.');
      W.push('Esta carta es un borrador propio y no es asesoría legal. Guarde sus tarjetas de embarque, mensajes y recibos.');
      return { title: v.en ? 'Flight compensation claim' : (v.second ? 'Recordatorio antes de un reclamo' : 'Reclamo por compensación de vuelo'), blocks: B, warn: W };
    }
  };

  // ---------- מצב שדה תעופה: שעון איחור ויומן ראיות (נשמר במכשיר בלבד) ----------
  var KEY = 'hk-pitzui-tisa';
  function store() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function readLog() { return store().log || []; }
  function paintLog() {
    var ul = $('pt-log'); if (!ul) return;
    ul.textContent = '';
    readLog().forEach(function (x, i) {
      var li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('button');
      s.textContent = x.t + ' – ' + x.n; b.type = 'button'; b.textContent = 'Eliminar'; b.className = 'pt-del';
      b.setAttribute('aria-label', 'Eliminar fila ' + x.t);
      b.onclick = function () { var o = store(); o.log.splice(i, 1); save(o); paintLog(); if (window.mdRender) window.mdRender(); };
      li.appendChild(s); li.appendChild(b); ul.appendChild(li);
    });
  }
  function tick() {
    var el = $('pt-clock'), start = $('pt-sched'); if (!el || !start) return;
    var t = start.value ? new Date(start.value) : null;
    if (!t || isNaN(t)) { el.textContent = 'Ingrese la hora prevista de despegue del vuelo y el cronómetro comenzará a contar.'; return; }
    var ms = Date.now() - t.getTime();
    if (ms < 0) { el.textContent = 'El vuelo todavía no debía despegar.'; return; }
    var h = Math.floor(ms / 36e5), m = Math.floor(ms / 6e4) % 60;
    el.textContent = 'Demora: ' + h + ' horas y ' + m + ' minutos. ' + (h >= 8 ? 'Han pasado 8 horas: esto cuenta como cancelación, y también parece corresponder una compensación.' : h >= 5 ? 'Han pasado 5 horas: puede pedir un reembolso o un vuelo alternativo.' : h >= 2 ? 'Han pasado 2 horas: pida en el mostrador comida, bebidas y servicios de comunicación.' : 'Otras ' + (120 - Math.floor(ms / 6e4)) + ' minutos para que comiencen sus derechos.');
  }
  var sc = $('pt-sched');
  if (sc) { sc.value = store().sched || ''; sc.addEventListener('input', function () { var o = store(); o.sched = sc.value; save(o); tick(); }); }
  var add = $('pt-add');
  if (add) add.addEventListener('click', function () {
    var i = $('pt-note'), n = i.value.trim(); if (!n) { i.focus(); return; }
    var o = store(), d = new Date();
    o.log = (o.log || []).concat({ t: fmt(d) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2), n: n });
    save(o); i.value = ''; paintLog(); if (window.mdRender) window.mdRender();
    if (window.toolUsed) window.toolUsed('pitzui_tisa', { how: 'add' });
  });
  var ics = $('pt-ics');
  if (ics) ics.addEventListener('click', function () {
    var d = new Date(Date.now() + 45 * 864e5), p = function (n) { return ('0' + n).slice(-2); };
    var day = '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate());
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//pitzui-tisa//HE', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@hakelim.com', 'DTSTAMP:' + day + 'T090000', 'DTSTART;VALUE=DATE:' + day, 'SUMMARY:Compensación por vuelo – han pasado 45 días, revise si hay pago y envíe un recordatorio', 'DESCRIPTION:https://hakelim.com/kelim/mismach/pitzui-tisa/', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'tizkoret-tisa.ics';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 3000);
    if (window.toolUsed) window.toolUsed('pitzui_tisa', { how: 'ics' });
  });
  function toggles() {
    var k = f.elements.kind.value;
    [].forEach.call(f.querySelectorAll('[data-k]'), function (el) { el.hidden = el.getAttribute('data-k').split(' ').indexOf(k) < 0; });
  }
  f.addEventListener('change', toggles); toggles(); paintLog(); tick(); setInterval(tick, 30000);
})();
