(function () {
  var root = document.querySelector('[data-gal89-kegel]');
  if (!root) return;
  var $ = function (k) { return root.querySelector('[data-gal89-' + k + ']'); };
  var squeeze = $('squeeze'), relax = $('relax'), reps = $('reps'), level = $('level');
  var phase = $('phase'), num = $('num'), count = $('count'), ring = $('ring'), go = $('go');
  var timer = null, lock = null;
  var LEVELS = { start: [3, 3, 10], mid: [5, 5, 10], long: [10, 10, 10], quick: [1, 1, 10] };
  var val = function (e, min, max, d) { return Math.min(max, Math.max(min, Math.round(+e.value) || d)); };

  function stop(text) {
    clearInterval(timer);
    timer = null;
    if (lock) { lock.release().catch(function () {}); lock = null; }
    go.textContent = 'Commencer l\'exercice';
    ring.removeAttribute('data-state');
    phase.textContent = text || 'Prêt ?';
    num.textContent = '';
  }

  function start() {
    var steps = [['ready', 'Préparez-vous', 3, 0]];
    var s = val(squeeze, 1, 15, 3), r = val(relax, 1, 20, 3), n = val(reps, 1, 30, 10);
    for (var i = 1; i <= n; i++) steps.push(['squeeze', 'Serrer', s, i], ['relax', 'Relâcher', r, i]);
    var at = 0, since = Date.now(), shown = -1;
    go.textContent = 'Arrêter';
    if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { if (timer) lock = l; else l.release(); }, function () {});
    function tick() {
      var st = steps[at], left = st[2] - Math.floor((Date.now() - since) / 1000);
      if (left <= 0) {
        at++;
        since = Date.now();
        if (at >= steps.length) {
          stop('Bravo, vous avez terminé une série');
          count.textContent = n + ' sur ' + n + ' répétitions';
          return;
        }
        st = steps[at];
        left = st[2];
        shown = -1;
        if (navigator.vibrate) navigator.vibrate(st[0] === 'squeeze' ? 200 : [80, 60, 80]);
      }
      if (shown === -1) {
        ring.setAttribute('data-state', st[0]);
        phase.textContent = st[1];
        count.textContent = st[3] ? 'Répétition ' + st[3] + ' sur ' + n : '';
      }
      if (left !== shown) { shown = left; num.textContent = left; }
    }
    timer = setInterval(tick, 100);
    tick();
  }

  go.addEventListener('click', function () {
    if (timer) { stop(); count.textContent = ''; } else start();
  });
  level.addEventListener('change', function () {
    var v = LEVELS[level.value];
    if (!v) return;
    if (timer) stop();
    squeeze.value = v[0];
    relax.value = v[1];
    reps.value = v[2];
    count.textContent = '';
  });
  [squeeze, relax, reps].forEach(function (e) {
    e.addEventListener('input', function () { level.value = 'own'; if (timer) stop(); });
  });
})();
