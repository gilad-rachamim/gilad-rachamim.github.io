(function () {
  var root = document.querySelector('[data-gf]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var say = function (t) { var s = $('[data-status]'); if (s) s.textContent = t; };
  var zoom = 1;
  function show(id) {
    all('[data-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== id; });
    all('[data-tab]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-tab') === id)); });
  }
  function current() { return all('[data-panel]').filter(function (p) { return !p.hidden; })[0]; }

  /* פרק קי"ט לפי שם: שמונה פסוקים לכל אות */
  function byName() {
    var box = $('[data-name-out]'), data = JSON.parse($('[data-ps119]').textContent);
    var letters = 'אבגדהוזחטיכלמנסעפצקרשת', finals = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
    var name = $('[data-name]').value, n = 0;
    box.textContent = '';
    name.split('').forEach(function (c) {
      var i = letters.indexOf(finals[c] || c);
      if (i < 0) return;
      var h = document.createElement('h3'), p = document.createElement('p');
      h.textContent = 'Lettre ' + letters[i];
      p.textContent = data.slice(i * 8, i * 8 + 8).join(' ');
      box.appendChild(h); box.appendChild(p); n++;
    });
    say(n ? 'Affichage de ' + n + ' passages' : 'Écrivez un nom en lettres hébraïques');
  }

  /* שופר: הדמיה ב-Web Audio */
  var ac = null, timers = [], live = [];
  var PAT = { tk: [2.4], sh: [0.75, 0.75, 0.75], tr: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11] };
  function tone(at, dur) {
    var o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(330, at);
    o.frequency.linearRampToValueAtTime(392, at + Math.min(dur, 0.18));
    f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.1;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.5, at + 0.03);
    g.gain.setValueAtTime(0.5, at + dur - 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(f); f.connect(g); g.connect(ac.destination);
    o.start(at); o.stop(at + dur + 0.02);
    live.push(o);
  }
  function stop() {
    timers.forEach(clearTimeout); timers = [];
    live.forEach(function (o) { try { o.stop(); } catch (e) { /* כבר נעצר */ } }); live = [];
    all('li.on').forEach(function (l) { l.classList.remove('on'); });
  }
  function play(seq, items) {
    stop();
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) { say('Ce navigateur ne prend pas en charge la lecture audio'); return; }
    ac = ac || new C(); ac.resume();
    var t = 0.1;
    seq.forEach(function (kind, k) {
      if (items) timers.push(setTimeout(function () {
        items.forEach(function (l, i) { l.classList.toggle('on', i === k); });
        say('Son ' + (k + 1) + ' sur ' + seq.length);
      }, t * 1000));
      PAT[kind].forEach(function (d) { tone(ac.currentTime + t, d); t += d + (kind === 'tr' ? 0.05 : 0.2); });
      t += 0.5;
    });
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var d = b.dataset;
    if (d.tab) show(d.tab);
    else if ('zoom' in d) { zoom = Math.min(1.8, Math.max(0.8, zoom + Number(d.zoom))); root.style.setProperty('--gf-z', zoom); }
    else if ('print' in d) window.print();
    else if ('copy' in d) {
      var p = current();
      if (p && navigator.clipboard) navigator.clipboard.writeText(p.innerText).then(function () { say('Copié'); }, function () { say('La copie a échoué'); });
    } else if ('byname' in d) byName();
    else if (d.one) play([d.one]);
    else if ('all' in d) { var li = all('[data-s]'); play(li.map(function (l) { return l.dataset.s; }), li); }
    else if ('stop' in d) { stop(); say('Arrêté'); }
    else if ('hide' in d) { var h = root.classList.toggle('gf-hide'); b.setAttribute('aria-pressed', String(h)); }
    else if ('reveal' in d) { var x = b.parentNode.querySelector('.gf-ik'); x.style.visibility = x.style.visibility ? '' : 'visible'; }
  });
})();
