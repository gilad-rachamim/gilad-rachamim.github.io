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
    var day = function (d) { return d.toLocaleDateString('ru-RU'); };
    var make = function () {
      var sum = +$('[data-g73-sum]').value, due = $('[data-g73-due]').value;
      var n = Math.min(120, Math.max(1, Math.floor(+$('[data-g73-pay]').value || 1)));
      doc.textContent = '';
      if (!(sum > 0)) return status('Введите сумму.');
      var money = function (v) { return v.toLocaleString('ru-RU', { maximumFractionDigits: 2 }) + ' ₪'; };
      var when = due ? day(new Date(due + 'T12:00:00')) : 'По требованию';
      var lines = ['Долговая расписка (штар хов)', '', 'Дата: ______________          Место: ______________', '',
        'Я, нижеподписавшийся(-аяся) ' + val('dn') + ', уд. личности № ' + val('dz') + ', проживающий(-ая) на ул. ' + val('da') + ', настоящим безоговорочно обязуюсь выплатить лицу: ' + val('cn') + ', уд. личности № ' + val('cz') + ', или по его (её) приказу, сумму ' + money(sum) + ' (прописью: ______________________________).', ''];
      if (n === 1) lines.push('Срок погашения: ' + when + '.');
      else {
        if (!due) return status('Для платежей частями выберите дату первого платежа.');
        lines.push('Сумма выплачивается ежемесячными платежами, их количество: ' + n + ':');
        var cents = Math.round(sum * 100), each = Math.floor(cents / n), first = new Date(due + 'T12:00:00');
        for (var i = 0; i < n; i++) {
          var d = new Date(first.getFullYear(), first.getMonth() + i, 1, 12);
          d.setDate(Math.min(first.getDate(), new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
          lines.push((i + 1) + '. ' + day(d) + ' - ' + money((i === n - 1 ? cents - each * (n - 1) : each) / 100));
        }
      }
      lines.push('', 'Заём предоставляется без процентов.', '',
        'Подпись заёмщика: ______________', '', 'Поручитель (не обязательно): имя ______________  уд. личности ______________  подпись ______________', '',
        'Свидетель 1: ______________          Свидетель 2: ______________');
      doc.textContent = lines.join('\n');
      status('Черновик готов. Распечатайте, впишите сумму прописью и подпишите.');
    };
    on('[data-g74-make]', 'click', make);
    on('[data-g74-copy]', 'click', function () {
      if (!doc.textContent) make();
      if (!doc.textContent) return;
      var fail = function () { status('Не удалось скопировать. Выделите текст и скопируйте вручную.'); };
      if (!navigator.clipboard) return fail();
      navigator.clipboard.writeText(doc.textContent).then(function () { status('Скопировано.'); }, fail);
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
      status(total ? total + ' шт. — наклейки готовы к печати.' : 'Напишите хотя бы одно имя.');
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
