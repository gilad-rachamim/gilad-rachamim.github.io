(function () {
  var root = document.querySelector('[data-g73]');
  if (!root) return;
  var kind = root.getAttribute('data-g73');
  var $ = function (s) { return root.querySelector(s); };
  var status = function (t) { var e = $('[data-status]'); if (e) e.textContent = t; };
  var on = function (s, ev, f) { var e = $(s); if (e) e.addEventListener(ev, f); };

  if (kind === 'shtar') {
    var doc = $('[data-doc]');
    var val = function (k) { return $('[data-g73-' + k + ']').value.trim() || '______________'; };
    var day = function (d) { return d.toLocaleDateString('es-ES'); };
    var make = function () {
      var sum = +$('[data-g73-sum]').value, due = $('[data-g73-due]').value;
      var n = Math.min(120, Math.max(1, Math.floor(+$('[data-g73-pay]').value || 1)));
      doc.textContent = '';
      if (!(sum > 0)) return status('Ingrese un monto.');
      var money = function (v) { return v.toLocaleString('es-ES', { maximumFractionDigits: 2 }) + ' ₪'; };
      var when = due ? day(new Date(due + 'T12:00:00')) : 'A la vista';
      var lines = ['Pagaré', '', 'Fecha: ______________          Lugar: ______________', '',
        'Yo, el abajo firmante, ' + val('dn') + ', documento de identidad n.º ' + val('dz') + ', con domicilio en ' + val('da') + ', me obligo incondicionalmente a pagar ' + val('cn') + ', documento de identidad n.º ' + val('cz') + ', o a su orden, la suma de ' + money(sum) + ' (en letras: ______________________________).', ''];
      if (n === 1) lines.push('Fecha de vencimiento: ' + when + '.');
      else {
        if (!due) return status('Para las cuotas, debe elegir una fecha para el primer pago.');
        lines.push('La suma se pagará en ' + n + ' cuotas mensuales:');
        var cents = Math.round(sum * 100), each = Math.floor(cents / n), first = new Date(due + 'T12:00:00');
        for (var i = 0; i < n; i++) {
          var d = new Date(first.getFullYear(), first.getMonth() + i, 1, 12);
          d.setDate(Math.min(first.getDate(), new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
          lines.push((i + 1) + '. ' + day(d) + ' - ' + money((i === n - 1 ? cents - each * (n - 1) : each) / 100));
        }
      }
      lines.push('', 'El préstamo no devenga intereses.', '',
        'Firma del deudor: ______________', '', 'Garante (opcional): Nombre ______________  Documento n.º ______________  Firma ______________', '',
        'Testigo 1: ______________          Testigo 2: ______________');
      doc.textContent = lines.join('\n');
      status('El borrador está listo. Imprímalo, complete el monto en letras y fírmelo.');
    };
    on('[data-g74-make]', 'click', make);
    on('[data-g74-copy]', 'click', function () {
      if (!doc.textContent) make();
      if (!doc.textContent) return;
      var fail = function () { status('No pudimos copiarlo. Seleccione el texto y cópielo manualmente.'); };
      if (!navigator.clipboard) return fail();
      navigator.clipboard.writeText(doc.textContent).then(function () { status('Copiado.'); }, fail);
    });
  }

  if (kind === 'shtar') {
    // בהדפסה יוצא רק השטר, בלי שאר הדף
    var note = $('[data-doc]'), home = note.parentNode;
    window.addEventListener('beforeprint', function () {
      if (!note.textContent) return;
      document.body.appendChild(note);
      document.body.classList.add('g74-printing');
    });
    window.addEventListener('afterprint', function () {
      home.appendChild(note);
      document.body.classList.remove('g74-printing');
    });
  }

  if (kind === 'labels') {
    var sheet = $('[data-sheet]');
    var el = function (cls, text) { var e = document.createElement('div'); e.className = cls; e.textContent = text; return e; };
    var draw = function () {
      var names = $('[data-g73-names]').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      var copies = Math.min(100, Math.max(1, Math.floor(+$('[data-g73-copies]').value || 1)));
      var sub = $('[data-g73-sub]').value.trim(), icon = $('[data-g74-icon]').value;
      sheet.textContent = '';
      sheet.setAttribute('data-cols', $('[data-g74-size]').value);
      sheet.style.setProperty('--g74-c', $('[data-g74-color]').value);
      var total = Math.min(1000, names.length * copies);
      for (var i = 0; i < total; i++) {
        var box = el('g74-lab', '');
        if (icon) box.appendChild(el('g74-ic', icon));
        var t = el('g74-t', '');
        t.appendChild(el('g74-n', names[Math.floor(i / copies)]));
        if (sub) t.appendChild(el('g74-s', sub));
        box.appendChild(t);
        sheet.appendChild(box);
      }
      status(total ? total + ' etiquetas listas para imprimir.' : 'Ingrese al menos un nombre.');
    };
    root.addEventListener('input', draw);
    root.addEventListener('change', draw);
    on('[data-g74-print]', 'click', function () {
      draw();
      if (!sheet.firstChild) return;
      // הדף מועבר ישירות ל-body כדי שבהדפסה יופיעו רק המדבקות
      var home = sheet.parentNode;
      document.body.appendChild(sheet);
      document.body.classList.add('g74-printing');
      var back = function () {
        home.appendChild(sheet);
        document.body.classList.remove('g74-printing');
        window.removeEventListener('afterprint', back);
      };
      window.addEventListener('afterprint', back);
      window.print();
    });
    draw();
  }
})();
