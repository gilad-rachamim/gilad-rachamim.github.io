(function () {
  var root = document.querySelector('[data-g102c]');
  if (!root) return;
  function all(s) { return Array.prototype.slice.call(root.querySelectorAll(s)); }
  function press(list, on) { list.forEach(function (b) { b.setAttribute('aria-pressed', b === on ? 'true' : 'false'); }); }
  var kind = root.getAttribute('data-g102c');

  if (kind === 'lights') {
    var data = JSON.parse(root.querySelector('[data-json]').textContent);
    var out = root.querySelector('[data-out]'), tiles = all('[data-light]'), filters = all('[data-filter]');
    tiles.forEach(function (b) {
      b.addEventListener('click', function () {
        var d = data[b.getAttribute('data-light')];
        press(tiles, b);
        out.hidden = false;
        out.querySelector('h2').textContent = d.n;
        var tag = out.querySelector('[data-tag]');
        tag.className = 'g102c-tag c-' + d.c;
        tag.textContent = d.t;
        out.querySelector('[data-mean]').textContent = d.m;
        out.querySelector('[data-do]').textContent = d.d;
        out.scrollIntoView({ block: 'nearest' });
      });
    });
    filters.forEach(function (f) {
      f.addEventListener('click', function () {
        var c = f.getAttribute('data-filter');
        press(filters, f);
        tiles.forEach(function (b) { b.hidden = c !== 'all' && b.className !== 'c-' + c; });
        out.hidden = true;
      });
    });
  }

  if (kind === 'checks') {
    var boxes = all('input[type=checkbox]'), st = root.querySelector('[data-status]');
    function count() {
      var n = boxes.filter(function (x) { return x.checked; }).length;
      st.textContent = n === boxes.length ? 'Terminó. Deje la puerta y el cajón abiertos para que se sequen.' : n + ' de ' + boxes.length + ' pasos completados';
    }
    boxes.forEach(function (x) { x.addEventListener('change', count); });
    root.querySelector('[data-reset]').addEventListener('click', function () {
      boxes.forEach(function (x) { x.checked = false; }); count();
    });
    count();
  }

  if (kind === 'timer') {
    var methods = all('[data-min]'), clock = root.querySelector('[data-clock]'), status = root.querySelector('[data-status]');
    var go = root.querySelector('[data-go]'), mins = 4, left = 240, end = 0, tick = null, ctx = null;
    function show() { var m = Math.floor(left / 60), s = left % 60; clock.textContent = m + ':' + (s < 10 ? '0' : '') + s; }
    function stop() { clearInterval(tick); tick = null; go.textContent = 'Iniciar temporizador'; }
    function beep() {
      if (!ctx) return;
      [0, 0.5, 1].forEach(function (t) {
        var o = ctx.createOscillator();
        o.frequency.value = 880; o.connect(ctx.destination);
        o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.3);
      });
    }
    function step() {
      left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      show();
      if (!left) { stop(); status.textContent = 'Se acabó el tiempo. Revise un grano antes de sacarlo.'; beep(); if (navigator.vibrate) navigator.vibrate([300, 150, 300]); }
    }
    function set(m) { stop(); mins = m; left = Math.round(m * 60); show(); status.textContent = ''; }
    methods.forEach(function (b) {
      b.addEventListener('click', function () { press(methods, b); set(+b.getAttribute('data-min')); });
    });
    go.addEventListener('click', function () {
      if (tick) { stop(); status.textContent = 'El temporizador está en pausa.'; return; }
      if (!left) left = Math.round(mins * 60);
      var A = window.AudioContext || window.webkitAudioContext;
      if (!ctx && A) ctx = new A();
      end = Date.now() + left * 1000;
      tick = setInterval(step, 250);
      go.textContent = 'Pausa';
      status.textContent = 'El temporizador está corriendo.';
    });
    root.querySelector('[data-plus]').addEventListener('click', function () {
      left += 60; if (tick) end += 60000; show();
    });
    root.querySelector('[data-reset]').addEventListener('click', function () { set(mins); });
  }
})();
