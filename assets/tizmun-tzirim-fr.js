/* תזמון צירים – הכול בדפדפן, בלי שרת */
(function () {
  'use strict';
  var KEY = 'hk-tzirim', MIN = 60000;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('tz-app')) return;
  var mine = load(), demo = null, lock = null, armed = 0;

  function load() {
    var d = { list: [], active: null, gap: 5, dur: 60 };
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && Array.isArray(s.list)) {
        d.list = s.list.filter(function (c) { return c && c.s > 0 && c.e >= c.s; });
        d.active = s.active > 0 ? s.active : null;
        d.gap = +s.gap || 5; d.dur = +s.dur || 60;
      }
    } catch (e) { }
    return d;
  }
  function save() { if (demo) return; try { localStorage.setItem(KEY, JSON.stringify(mine)); } catch (e) { } }
  function cur() { return demo || mine; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function mmss(ms) { var s = Math.round(ms / 1000), h = Math.floor(s / 3600); s %= 3600; return (h ? h + ':' + pad(Math.floor(s / 60)) : Math.floor(s / 60)) + ':' + pad(s % 60); }
  function hm(t) { var d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function ev(n) { if (window.gtag) window.gtag('event', n); }

  function stats(st, now) {
    var w = st.list.filter(function (c) { return c.s >= now - 60 * MIN; });
    var dur = 0, gap = 0;
    w.forEach(function (c) { dur += c.e - c.s; });
    for (var i = 1; i < w.length; i++) gap += w[i].s - w[i - 1].s;
    return { n: w.length, dur: w.length ? dur / w.length : 0, gap: w.length > 1 ? gap / (w.length - 1) : 0, span: w.length > 1 ? w[w.length - 1].s - w[0].s : 0 };
  }

  // הכלל: בשעה האחרונה צירים בכל gap דקות או פחות, באורך dur שניות בערך, לאורך כמעט שעה שלמה
  function verdict(st, now) {
    var x = stats(st, now), last = st.list[st.list.length - 1];
    if (last && now - last.e < 30 * MIN && last.e - last.s >= 120000) return { cls: '', text: 'La dernière contraction a duré deux minutes ou plus. Appelez la maternité ou le 101 maintenant.' };
    if (x.n >= 4 && x.gap <= 2 * MIN && last && now - last.s < 10 * MIN) return { cls: '', text: 'Les contractions sont très rapprochées, toutes les deux minutes ou moins. Appelez la maternité ou le 101 maintenant.' };
    var near = last && now - last.s < 20 * MIN && x.n >= 3 && x.gap <= st.gap * MIN + 15000 && x.dur >= st.dur * 900;
    if (near && x.span >= (60 - st.gap - 5) * MIN) return { cls: '', text: 'Vous avez atteint le seuil choisi : contractions toutes les ' + st.gap + ' minutes ou moins pendant environ une heure. Il est temps d\'appeler la maternité.' };
    if (near) return { cls: 'calm', text: 'L\'intervalle a déjà atteint le seuil choisi. Continuez à chronométrer pour vérifier qu\'il se maintient, et préparez votre valise.' };
    return null;
  }

  function summary() {
    var st = cur(), now = Date.now(), x = stats(st, now);
    var t = 'Chronométrage des contractions, ' + hm(now) + (demo ? ' (exemple)' : '') + '\n' + 'Dans la dernière heure : ' + x.n + ' contractions';
    if (x.n) t += ', durée moyenne ' + mmss(x.dur);
    if (x.gap) t += ', intervalle moyen ' + mmss(x.gap) + ' (minutes:secondes)';
    st.list.slice(-5).forEach(function (c) { t += '\n' + hm(c.s) + ' – ' + mmss(c.e - c.s); });
    return t + '\nhttps://hakelim.com/kelim/herayon/tizmun-tzirim/';
  }

  function render() {
    var st = cur(), body = $('tz-rows');
    body.textContent = '';
    for (var i = st.list.length - 1; i >= 0; i--) {
      (function (c, i) {
        var tr = document.createElement('tr');
        [hm(c.s), mmss(c.e - c.s), i ? mmss(c.s - st.list[i - 1].s) : '–'].forEach(function (v) { var td = document.createElement('td'); td.textContent = v; tr.appendChild(td); });
        var sel = document.createElement('select'); sel.setAttribute('aria-label', 'Intensité de la contraction commencée à ' + hm(c.s));
        ['–', 'Kal', 'Moyenne', 'Forte'].forEach(function (o) { var op = document.createElement('option'); op.textContent = o; sel.appendChild(op); });
        sel.value = c.i || '–';
        sel.addEventListener('change', function () { c.i = sel.value; save(); });
        var del = document.createElement('button'); del.type = 'button'; del.textContent = '✕'; del.setAttribute('aria-label', 'Supprimer la contraction commencée à ' + hm(c.s));
        del.addEventListener('click', function () { st.list.splice(i, 1); save(); render(); });
        [sel, del].forEach(function (el) { var td = document.createElement('td'); td.appendChild(el); tr.appendChild(td); });
        body.appendChild(tr);
      })(st.list[i], i);
    }
    $('tz-table').hidden = !st.list.length;
    $('tz-tools').hidden = !st.list.length;
    $('tz-demo-note').hidden = !demo;
    $('tz-example').textContent = demo ? 'Retour à mon chronométrage' : 'Afficher un exemple complet';
    $('tz-gap').value = st.gap; $('tz-dur').value = st.dur;
    tick();
  }

  function tick() {
    var st = cur(), now = Date.now(), x = stats(st, now), go = $('tz-go'), last = st.list[st.list.length - 1];
    var on = !!st.active;
    go.classList.toggle('on', on);
    var label = on ? 'Fin de la contraction' : 'Contraction commencée';
    if (go.textContent !== label) go.textContent = label;
    $('tz-clock').textContent = on ? mmss(now - st.active) : (last && now - last.s < 180 * MIN ? mmss(now - last.s) : '0:00');
    var s = on ? (now - st.active > 3 * MIN ? 'Beaucoup de temps s\'est écoulé. Avez-vous oublié d\'appuyer à la fin ? Vous pouvez annuler cette contraction.' : 'Durée de la contraction en cours. Appuyez quand elle se termine.')
      : (last && now - last.s < 180 * MIN ? 'Temps écoulé depuis le début de la contraction précédente. Appuyez quand la suivante commence.' : 'Appuyez au moment où la contraction commence.');
    if ($('tz-status').textContent !== s) $('tz-status').textContent = s;
    $('tz-cancel').hidden = !on;
    $('tz-n').textContent = x.n;
    $('tz-avgd').textContent = x.n ? mmss(x.dur) : '–';
    $('tz-avgg').textContent = x.gap ? mmss(x.gap) : '–';
    var v = verdict(st, now), box = $('tz-alert');
    box.hidden = !v;
    if (v && box.textContent !== v.text) { box.textContent = v.text; box.className = 'tz-alert ' + v.cls; }
  }

  function wake() {
    if (lock || !('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
    navigator.wakeLock.request('screen').then(function (l) { lock = l; l.addEventListener('release', function () { lock = null; }); }).catch(function () { });
  }

  $('tz-go').addEventListener('click', function () {
    if (demo) { demo = null; render(); }
    var now = Date.now();
    if (mine.active) {
      if (now - mine.active >= 3000) { mine.list.push({ s: mine.active, e: now }); ev('tzirim_stop'); }
      mine.active = null;
    } else { mine.active = now; ev('tzirim_start'); }
    if (navigator.vibrate) navigator.vibrate(40);
    save(); render(); wake();
  });
  $('tz-cancel').addEventListener('click', function () { cur().active = null; save(); render(); });
  $('tz-example').addEventListener('click', function () {
    if (demo) { demo = null; } else {
      var now = Date.now(), list = [];
      for (var k = 11; k >= 0; k--) { var s = now - (k * 5 + 2) * MIN + (k % 3) * 9000; list.push({ s: s, e: s + (55 + (k * 7) % 15) * 1000, i: k > 6 ? 'Moyenne' : 'Forte' }); }
      demo = { list: list, active: null, gap: mine.gap, dur: mine.dur };
      ev('tzirim_example');
    }
    render();
  });
  ['gap', 'dur'].forEach(function (k) { $('tz-' + k).addEventListener('change', function () { cur()[k] = +this.value; if (demo) mine[k] = +this.value; try { demo ? localStorage.setItem(KEY, JSON.stringify(mine)) : save(); } catch (e) { } render(); }); });
  $('tz-wa').addEventListener('click', function () { this.href = 'https://wa.me/?text=' + encodeURIComponent(summary()); ev('tzirim_share'); });
  $('tz-copy').addEventListener('click', function () {
    var b = this, t = summary();
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = 'Copié'; }, function () { window.prompt('Copier le résumé', t); });
    setTimeout(function () { b.textContent = 'Copier le résumé'; }, 2000);
  });
  $('tz-print').addEventListener('click', function () { window.print(); });
  $('tz-clear').addEventListener('click', function () {
    var b = this;
    if (Date.now() - armed > 4000) { armed = Date.now(); b.textContent = 'Appuyez à nouveau pour tout supprimer'; setTimeout(function () { b.textContent = 'Tout supprimer'; }, 4000); return; }
    armed = 0; b.textContent = 'Tout supprimer';
    if (demo) demo = null; else { mine.list = []; mine.active = null; save(); }
    render();
  });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { if (mine.active || mine.list.length) wake(); tick(); } });
  setInterval(tick, 1000);
  render();
})();
