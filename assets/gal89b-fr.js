(function () {
  var root = document.querySelector('[data-gal89]');
  if (!root) return;
  var kind = root.getAttribute('data-gal89');
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var status = function (t) { var e = $('[data-gal89-status]'); if (e) e.textContent = t; };
  var panes = $$('[data-gal89-pane]');
  var current = function () { return panes.filter(function (p) { return !p.hidden; })[0]; };
  var show = function (key) {
    panes.forEach(function (p) { p.hidden = p.getAttribute('data-gal89-pane') !== key; });
    $$('[data-gal89-tab]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-gal89-tab') === key)); });
    status('');
  };
  var each = function (s, ev, f) { $$(s).forEach(function (e) { e.addEventListener(ev, function () { f(e); }); }); };

  each('[data-gal89-tab]', 'click', function (b) { show(b.getAttribute('data-gal89-tab')); });
  var size = 1.15;
  each('[data-gal89-size]', 'click', function (b) {
    size = Math.min(2, Math.max(1, size + 0.15 * Number(b.getAttribute('data-gal89-size'))));
    root.style.setProperty('--g89-fs', size.toFixed(2) + 'rem');
  });
  each('[data-gal89-copy]', 'click', function () {
    var fail = function () { status('Nous n\'avons pas pu copier. Sélectionnez le texte et copiez-le manuellement.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(current().innerText).then(function () { status('Copié.'); }, fail);
  });
  each('[data-gal89-print]', 'click', function (b) {
    var key = b.getAttribute('data-gal89-print') === 'key';
    document.body.classList.toggle('g89-key', key);
    var hidden = key ? $$('[data-gal89-why]').filter(function (w) { return w.hidden; }) : [];
    hidden.forEach(function (w) {
      w.hidden = false;
      var q = w.parentNode;
      w.setAttribute('data-gal89-tmp', '1');
      w.textContent = 'Réponse : ' + q.querySelectorAll('label span')[Number(q.getAttribute('data-gal89-q'))].textContent + '. ' + w.textContent;
    });
    window.print();
    hidden.forEach(function (w) {
      w.textContent = w.textContent.replace(/^תשובה: [^.]*\. /, '');
      w.hidden = true;
    });
    document.body.classList.remove('g89-key');
  });

  if (kind === 'text') {
    var input = $('[data-gal89-input]');
    if (input) input.addEventListener('input', function () {
      var v = input.value.trim() || 'Plonit bat Plonit (Untel, fille d\'Untel)';
      $$('[data-gal89-name]').forEach(function (s) { s.textContent = v; });
    });
  }

  if (kind === 'read') {
    var clear = function (p) {
      [].forEach.call(p.querySelectorAll('[data-gal89-q]'), function (q) {
        q.classList.remove('g89-ok', 'g89-bad');
        q.querySelector('[data-gal89-why]').hidden = true;
      });
    };
    var pick = $('[data-gal89-story]');
    pick.addEventListener('change', function () { show(pick.value); });
    show(pick.value);
    each('[data-gal89-check]', 'click', function () {
      var p = current(), qs = [].slice.call(p.querySelectorAll('[data-gal89-q]')), ok = 0, open = 0;
      clear(p);
      qs.forEach(function (q) {
        var c = q.querySelector('input:checked');
        if (!c) { open++; return; }
        var good = c.value === q.getAttribute('data-gal89-q');
        if (good) ok++;
        q.classList.add(good ? 'g89-ok' : 'g89-bad');
        var why = q.querySelector('[data-gal89-why]');
        why.hidden = false;
        if (!why.getAttribute('data-base')) why.setAttribute('data-base', why.textContent);
        why.textContent = (good ? 'Correct. ' : 'Pas tout à fait. ') + why.getAttribute('data-base');
      });
      status('Réponses correctes : ' + ok + ' sur ' + qs.length + (open ? '. Non cochées : ' + open : ''));
    });
    each('[data-gal89-reset]', 'click', function () {
      var p = current();
      clear(p);
      [].forEach.call(p.querySelectorAll('input,textarea'), function (i) { if (i.type === 'radio') i.checked = false; else i.value = ''; });
      status('');
    });
  }

  if (kind === 'ush') {
    var nus = $('[data-gal89-nus]'), day = $('[data-gal89-day]');
    try {
      var parts = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long' }).formatToParts(new Date());
      var get = function (t) { return parts.filter(function (x) { return x.type === t; })[0].value; };
      var d = Number(get('day'));
      if (/^Tishr/.test(get('month')) && d >= 15 && d <= 21) day.value = String(d - 15);
    } catch (err) {}
    var upd = function () { show(nus.value + day.value); };
    nus.addEventListener('change', upd);
    day.addEventListener('change', upd);
    upd();
  }
})();
