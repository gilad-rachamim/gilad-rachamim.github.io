(function () {
  var root = document.querySelector('[data-gal90]');
  if (!root) return;
  var kind = root.getAttribute('data-gal90');
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var on = function (s, ev, f) { $$(s).forEach(function (e) { e.addEventListener(ev, f); }); };
  var status = function (t) { var e = $('[data-status]'); if (e) e.textContent = t; };
  var num = function (v) { return Math.round(v).toLocaleString('en-US'); };

  if (kind === 'tax') {
    var T = JSON.parse($('[data-gal90-json]').textContent), text = '';
    var calc = function () {
      var income = Math.max(0, parseFloat($('[data-gal90-income]').value) || 0);
      var k = $('[data-gal90-period]').value === 'm' ? 12 : 1;
      var year = income * k, br = T[$('[data-gal90-type]').value];
      var pts = Math.max(0, parseFloat($('[data-gal90-points]').value) || 0);
      var low = 0, tax = 0, marg = br[0][1], rows = '';
      br.forEach(function (b) {
        var top = b[0] === null ? Infinity : b[0], part = Math.max(0, Math.min(year, top) - low);
        if (part > 0) {
          tax += part * b[1] / 100; marg = b[1];
          rows += '<tr><td>' + b[1] + '%</td><td>' + num(part / k) + ' ₪</td><td>' + num(part * b[1] / 100 / k) + ' ₪</td></tr>';
        }
        low = top;
      });
      var credit = Math.min(tax, pts * T.point * 12), net = tax - credit, per = k === 12 ? 'Per month' : 'Per year';
      var rate = year ? (net / year * 100).toFixed(1) : '0';
      $('[data-gal90-result]').innerHTML = '<p class="gal90-big">Income tax: ' + num(net / k) + ' ₪ ' + per + '</p>' +
        '<p>Before credit: ' + num(tax / k) + ' ₪. Credit: ' + num(credit / k) + ' ₪. Marginal tax: ' + marg + '%. Effective tax: ' + rate + '%.</p>' +
        '<div class="gal90-scroll"><table><tr><th>Bracket</th><th>Portion of income</th><th>Tax</th></tr>' + rows + '</table></div>';
      text = 'Income ' + num(income) + ' ₪ ' + per + ', ' + pts + ' tax credit points: income tax ' + num(net / k) + ' ₪ ' + per + ' (2026 brackets).';
    };
    on('input, select', 'input', calc);
    on('select', 'change', calc);
    on('[data-gal90-copy]', 'click', function () {
      var fail = function () { status('We couldn\'t copy it. Select the text and copy it manually.'); };
      if (!navigator.clipboard) return fail();
      navigator.clipboard.writeText(text).then(function () { status('Copied.'); }, fail);
    });
    calc();
  }

  if (kind === 'nus') {
    var total = $$('[data-gal90-f]').length, topics = $$('[data-gal90-topic]').length;
    on('[data-gal90-search]', 'input', function () {
      var q = this.value.trim().toLowerCase(), shown = 0;
      $$('[data-gal90-topic]').forEach(function (t) {
        var all = t.querySelector('h3').textContent.toLowerCase().indexOf(q) > -1, any = false;
        [].forEach.call(t.querySelectorAll('[data-gal90-f]'), function (f) {
          var ok = all || f.textContent.toLowerCase().indexOf(q) > -1;
          f.hidden = !ok; if (ok) { any = true; shown++; }
        });
        t.hidden = !any;
      });
      $('[data-gal90-count]').textContent = q ? (shown ? 'Found ' + shown + ' formulas' : 'No formula found. Try another word.') : total + ' formulas in ' + topics + ' topics';
    });
    on('[data-gal90-print]', 'click', function () { window.print(); });
  }

  if (kind === 'cal') {
    var mode = function (one) { root.classList.toggle('gal90-one', one); root.classList.toggle('gal90-big-print', !one); };
    mode(true);
    on('[data-gal90-print]', 'click', function () { mode(this.getAttribute('data-gal90-print') === 'year'); window.print(); });
    on('[data-gal90-heb]', 'change', function () { root.classList.toggle('gal90-noheb', !this.checked); });
  }

  if (kind === 'abs') {
    var plan = [], at = 0, left = 0, end = 0, timer = null, audio = null, lock = null;
    var startBtn = $('[data-gal90-start]'), clock = $('[data-gal90-clock]');
    var fmt = function (s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
    var show = function () {
      var st = plan[at];
      clock.classList.toggle('gal90-work', !!st && st.work);
      if (!st) {
        $('[data-gal90-phase]').textContent = plan.length ? 'You\'re done, great job!' : 'Choose at least one exercise';
        $('[data-gal90-time]').textContent = '0:00'; $('[data-gal90-name]').textContent = ''; return;
      }
      $('[data-gal90-phase]').textContent = st.label;
      $('[data-gal90-time]').textContent = fmt(left);
      $('[data-gal90-name]').textContent = st.name;
    };
    var stop = function (label) {
      clearInterval(timer); timer = null; startBtn.textContent = label || 'Start workout';
      if (lock) { lock.release().catch(function () {}); lock = null; }
    };
    var build = function () {
      stop();
      var lv = $('[data-gal90-level]').value.split(',').map(Number);
      var rounds = Math.min(6, Math.max(1, parseInt($('[data-gal90-rounds]').value, 10) || 1));
      var names = $$('[data-gal90-x]').filter(function (c) { return c.checked; }).map(function (c) { return c.getAttribute('data-gal90-x'); });
      var sum = 0;
      plan = [];
      for (var r = 0; r < rounds; r++) names.forEach(function (n) {
        if (plan.length) plan.push({ label: 'Rest, next up:', name: n, sec: lv[1] });
        plan.push({ label: 'Work', name: n, sec: lv[0], work: true });
      });
      plan.forEach(function (s) { sum += s.sec; });
      if (plan.length) plan.unshift({ label: 'Get ready', name: names[0], sec: 5 });
      at = 0; left = plan.length ? plan[0].sec : 0;
      $('[data-gal90-total]').textContent = names.length + ' exercises, ' + rounds + ' rounds, ' + fmt(sum) + ' minutes';
      show();
      if (plan.length) { $('[data-gal90-phase]').textContent = 'Ready?'; $('[data-gal90-time]').textContent = fmt(lv[0]); }
    };
    var beep = function () {
      if (!audio || !$('[data-gal90-sound]').checked) return;
      var o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = 880; g.gain.value = 0.25; o.connect(g); g.connect(audio.destination);
      o.start(); o.stop(audio.currentTime + 0.25);
    };
    var next = function () {
      at++; beep();
      if (at >= plan.length) { stop(); show(); return; }
      left = plan[at].sec; end = Date.now() + left * 1000; show();
    };
    var tick = function () {
      var s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      if (s !== left) { left = s; show(); }
      if (s === 0) next();
    };
    on('[data-gal90-start]', 'click', function () {
      if (timer) { left = Math.max(1, Math.ceil((end - Date.now()) / 1000)); stop('Resume'); return; }
      if (at >= plan.length) build();
      if (!plan.length) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC && !audio) audio = new AC();
      if (audio && audio.resume) audio.resume();
      end = Date.now() + left * 1000; timer = setInterval(tick, 200); startBtn.textContent = 'Pause'; show();
      if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { if (timer) lock = l; else l.release(); }, function () {});
    });
    on('[data-gal90-skip]', 'click', function () { if (at < plan.length) next(); });
    on('[data-gal90-reset]', 'click', build);
    on('[data-gal90-level], [data-gal90-rounds], [data-gal90-x]', 'change', build);
    build();
  }
})();
