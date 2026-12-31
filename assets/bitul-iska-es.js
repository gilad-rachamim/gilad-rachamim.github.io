// מכתב ביטול עסקה (/kelim/mismach/bitul-iska/) – מועד אחרון, דמי ביטול ומכתב, למנוע assets/mismach.js.
// חוק הגנת הצרכן, תשמ"א-1981, ס' 13ד (עסקה מתמשכת), 14ג (מכר מרחוק), 14ג1 (אזרח ותיק, אדם עם מוגבלות, עולה חדש),
// 14ה (דמי ביטול), 31א (פיצוי לדוגמה) ותקנות ביטול עסקה. נבדק 26.12.2026 (נבו, כל זכות). לא ייעוץ משפטי.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var f = $('md-form');
  if (!f) return;
  function pd(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function fmt(d) { return d ? d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() : ''; }
  function add(d, days, months) { var x = new Date(d); if (months) x.setMonth(x.getMonth() + months); x.setDate(x.getDate() + (days || 0)); return x; }
  function money(n) { return (Math.round(n * 100) / 100).toLocaleString('es-ES'); }
  var STORE2 = { cloth: 'Ropa, calzado o joyería (hasta ₪3.000)' };

  function calc(v) {
    var t = v.type || 'ongoing', price = parseFloat(v.price) || 0;
    var deal = pd(v.deal), got = pd(v.got), base = got && deal && got > deal ? got : deal;
    var prot = !!v.prot, defect = !!v.defect, now = new Date(); now.setHours(0, 0, 0, 0);
    var last = null, notes = [], fee = 0, stop = '';
    if (t === 'ongoing') {
      stop = v.how === 'mail' ? '6 días hábiles desde la fecha de envío del correo certificado' : '3 días hábiles desde la fecha del aviso';
      notes.push('Una transacción vigente (suscripción, clases, telecomunicaciones) puede cancelarse en cualquier momento. Los cobros se detienen en un plazo de ' + stop + '.');
      notes.push('El anticipo por un período no utilizado se reembolsa. Se aplica una tarifa de salida solo si el contrato la establece y es razonable; los contratos de telecomunicaciones desde agosto de 2011 no tienen tarifa de salida.');
    } else {
      if (t === 'store') {
        if (v.kind === 'cloth' && base) last = add(base, 2);
        else if (base) last = add(base, 14);
        notes.push(v.kind === 'cloth' ? 'En tienda: ' + STORE2.cloth + ' – dos días.' : 'En tienda: artículos eléctricos, electrónica, muebles, relojes y productos en empaque sellado: 14 días.');
        notes.push('En compras en tienda, las devoluciones aplican a productos de más de ₪50 que no estén dañados ni usados. No hay devoluciones de alimentos, suplementos, ropa interior ni artículos hechos a medida.');
      } else {
        if (base) last = prot && v.talk ? add(base, 0, 4) : add(base, 14);
        notes.push(prot && v.talk ? 'Adulto mayor, persona con discapacidad o nuevo inmigrante, tras una conversación con el comercio: 4 meses para cancelar.' : '14 días desde la recepción del producto o del documento de información, lo que sea posterior. Para un servicio: 14 días desde la transacción.');
        if (prot && !v.talk) notes.push('El plazo extendido de 4 meses para ventas a distancia aplica solo si hubo una conversación (por teléfono o electrónica) con el comercio antes de la transacción.');
        if (v.travel) notes.push('Vacaciones, hoteles, eventos y entretenimiento: solo puede cancelar si quedan al menos 7 días que no sean de descanso antes de la fecha del servicio.');
      }
      if (!defect && price > 0) fee = Math.min(price * 0.05, 100);
    }
    var left = last ? Math.round((last - now) / 864e5) : null;
    return { t: t, price: price, last: last, left: left, fee: fee, notes: notes, defect: defect, prot: prot };
  }

  function result(r) {
    var box = $('pt-res'); if (!box) return;
    var h = '';
    if (r.t === 'ongoing') h += '<p class="pt-big">Puede cancelar en cualquier momento</p>';
    else if (r.last) h += '<p class="pt-big ba-date">' + (r.left >= 0 ? 'Al ' + fmt(r.last) : 'El plazo venció el ' + fmt(r.last)) + '</p><p class="pt-sub">' + (r.left > 1 ? 'Tiempo restante: ' + r.left + ' días' : r.left === 1 ? 'Queda 1 día' : r.left === 0 ? '¡Último día!' : r.defect ? 'Con un producto defectuoso tiene derechos adicionales: no los renuncie' : 'Revise si el comercio tiene una política más generosa') + '</p>';
    else h += '<p class="pt-sub">Ingrese la fecha de la transacción para conocer su plazo.</p>';
    if (r.t !== 'ongoing' && r.price) h += '<p class="pt-sub">' + (r.defect ? 'Cancelación por defecto o falta de conformidad: <b>sin cargo por cancelación</b>.' : 'Cargo máximo por cancelación: <b>₪' + money(r.fee) + '</b> (5% o ₪100, lo que sea menor). Reembolso en 14 días.') + '</p>';
    h += '<ul>' + r.notes.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
    box.innerHTML = h;
  }

  window.MD_TPL = {
    tool: 'mismach_bitul_iska', file: 'Aviso de cancelación de transacción',
    build: function (v) {
      var r = calc(v); result(r);
      var mode = v.mode || 'cancel', biz = v.or('biz'), what = v.or('what'), B = [], W = [];
      B.push({ p: 'Fecha: ' + fmt(new Date()) });
      B.push({ p: 'Para: ' + biz + (v.to ? ', ' + v.to : '') });
      B.push({ p: 'De: ' + v.or('name') + ', documento de identidad n.º ' + v.or('pid') + (v.phone ? ', teléfono ' + v.phone : '') + (v.addr ? ', ' + v.addr : '') });
      var ref = (v.num ? ', número de cliente/pedido ' + v.num : '') + (v.deal ? ', con fecha ' + fmt(pd(v.deal)) : '');
      var title = mode === 'cancel' ? 'Aviso de cancelación de transacción' : mode === 'remind' ? 'Recordatorio y requerimiento antes de acciones legales' : 'Solicitud de reembolso de cargos tras la cancelación';
      B.push({ p: 'Asunto: ' + title + ' – ' + what + ref });
      if (mode === 'cancel') {
        B.push({ p: (r.t === 'ongoing' ? 'Por medio de la presente le notifico que cancelo la transacción vigente ' : 'Por medio de la presente le notifico que cancelo la transacción de compra de ') + what + (r.price ? ' por ₪' + money(r.price) : '') + ', conforme a la Ley de Protección al Consumidor, 5741-1981' + (r.t === 'ongoing' ? ' (artículo 13D).' : r.t === 'remote' ? ' (artículo 14C' + (r.prot && v.talk ? '1' : '') + ').' : ' y el Reglamento de Protección al Consumidor (Cancelación de Transacción).') });
        if (r.prot && r.t === 'remote' && v.talk) B.push({ p: 'Tengo derecho a un plazo de cancelación extendido como adulto mayor, persona con discapacidad o nuevo inmigrante, y presentaré un certificado si me lo solicitan.' });
        if (r.defect) B.push({ p: 'La cancelación se debe a un defecto, falta de conformidad o falta de entrega, por lo que no debería cobrárseme cargo por cancelación.' });
        if (v.reason) B.push({ p: 'Motivo (que elijo informar): ' + v.reason });
        B.push({ p: 'Solicito que:' });
        if (r.t === 'ongoing') {
          B.push({ n: 'Detengan todos los cobros en un plazo de ' + (v.how === 'mail' ? '6 días hábiles' : '3 días hábiles') + ' desde la recepción de este aviso.' });
          B.push({ n: 'Reembolsen cualquier monto pagado por adelantado por el período posterior a la cancelación.' });
        } else {
          B.push({ n: 'Cancelen la transacción y reembolsen mi pago en un plazo de 14 días' + (r.defect ? ', sin descuentos.' : (r.fee ? ', menos un cargo por cancelación de ₪' + money(r.fee) + ' como máximo.' : '.')) });
          B.push({ n: 'Cancelen cualquier cobro futuro, incluidas las cuotas de tarjeta de crédito.' });
        }
        B.push({ n: 'Envíen confirmación por escrito de la cancelación y de la fecha en que surte efecto.' });
      } else if (mode === 'remind') {
        B.push({ p: 'El ' + (fmt(pd(v.sent)) || '_______') + ' le notifiqué que cancelaba la transacción, y a la fecha no he recibido lo que me corresponde.' });
        B.push({ p: 'Le pido que complete la cancelación y el reembolso' + (r.price ? ' por ₪' + money(r.price - r.fee) : '') + ' en un plazo de 14 días, y confirme por escrito.' });
        B.push({ p: 'Si no recibo respuesta, consideraré presentar una reclamación, incluida una solicitud de daños punitivos conforme al artículo 31A de la Ley de Protección al Consumidor.' });
      } else {
        B.push({ p: 'Cancelé la transacción el ' + (fmt(pd(v.sent)) || '_______') + ', y aun así me cobraron ₪' + (v.over || '_______') + '.' });
        B.push({ p: 'Le pido reembolsar el monto en un plazo de 14 días, detener cualquier cobro adicional y confirmar por escrito.' });
        B.push({ p: 'Si no se reembolsa el cargo, también pediré a mi compañía de tarjeta de crédito o banco que lo impugne, y consideraré presentar una reclamación.' });
      }
      B.push({ p: 'Atentamente,' }); B.push({ p: v.or('name') });
      if (mode === 'cancel' && r.left !== null && r.left < 0 && r.t !== 'ongoing') W.push('Membresía de gimnasio');
      W.push('Guarde la prueba de envío: una captura de pantalla, una confirmación por correo electrónico o un recibo de correo certificado. Esta es una carta modelo, no asesoría legal.');
      return { title: title, blocks: B, warn: W };
    }
  };

  // מילוי מהיר לשירותים נפוצים
  var QUICK = {
    gym: ['ongoing', 'Membresía de gimnasio'], cell: ['ongoing', 'Plan de celular'], net: ['ongoing', 'Servicio de internet / TV'],
    app: ['ongoing', 'Suscripción a aplicación o servicio digital'], course: ['ongoing', 'Inscripción a clase / curso con pagos periódicos'], online: ['remote', 'Producto que compré en un sitio web'], phone: ['remote', 'Transacción realizada por teléfono']
  };
  [].forEach.call(document.querySelectorAll('[data-quick]'), function (b) {
    b.addEventListener('click', function () {
      var q = QUICK[b.getAttribute('data-quick')];
      [].forEach.call(f.elements.type, function (r) { r.checked = r.value === q[0]; });
      f.elements.what.value = q[1]; toggles(); if (window.mdRender) window.mdRender();
      if (window.toolUsed) window.toolUsed('bitul_iska', { how: 'quick' });
    });
  });
  var ics = $('ba-ics');
  if (ics) ics.addEventListener('click', function () {
    var p = function (n) { return ('0' + n).slice(-2); }, d = add(new Date(), 14);
    var day = '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate());
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//bitul-iska//HE', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@hakelim.com', 'DTSTAMP:' + day + 'T090000', 'DTSTART;VALUE=DATE:' + day, 'SUMMARY:Cancelación de transacción – verifique que el reembolso haya llegado y que no haya más cargos', 'DESCRIPTION:https://hakelim.com/kelim/mismach/bitul-iska/', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'tizkoret-bitul.ics';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 3000);
    if (window.toolUsed) window.toolUsed('bitul_iska', { how: 'ics' });
  });
  function toggles() {
    var t = f.elements.type.value, m = f.elements.mode.value;
    [].forEach.call(f.querySelectorAll('[data-k]'), function (el) {
      el.hidden = !el.getAttribute('data-k').split(' ').some(function (k) { return k === t || k === m; });
    });
  }
  f.addEventListener('change', toggles); toggles();
})();
