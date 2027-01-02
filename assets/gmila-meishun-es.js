(function () {
  'use strict';
  var KEY = 'gmilaMeishun1', H = 3600000, D = 86400000;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('gm-tool')) return;

  function demoState() {
    var now = Date.now();
    return {
      v: 1, demo: true, mode: 'full', type: 'cig', quit: now - 10 * D - 3 * H,
      perDay: 15, price: 40, perPack: 20, weekly: 70, msg: 'Dejo de fumar para poder correr con los niños sin quedarme sin aire.',
      goal: { name: 'Una bicicleta para mi hija', sum: 900 },
      log: [
        { t: now - 8 * D + H, k: 'urge', why: 'Café' },
        { t: now - 6 * D, k: 'slip', n: 1, why: 'Estrés en el trabajo' },
        { t: now - 3 * D + H, k: 'urge', why: 'Café' },
        { t: now - D + 2 * H, k: 'urge', why: 'Después de comer' }
      ],
      sh: { target: 25, step: 3, run: 0, wins: [] }
    };
  }

  function num(v, def, max) {
    var n = parseFloat(v);
    return isFinite(n) && n >= 0 ? Math.min(n, max) : def;
  }

  // גם לקובץ גיבוי: מקבלים רק שדות מוכרים, בטווחים סבירים
  function clean(o) {
    var d = demoState(), now = Date.now();
    if (!o || o.v !== 1 || !Array.isArray(o.log)) return null;
    var sh = o.sh || {}, g = o.goal || {};
    return {
      v: 1, demo: false,
      mode: o.mode === 'step' ? 'step' : 'full',
      type: ['cig', 'ecig', 'narg'].indexOf(o.type) > -1 ? o.type : 'cig',
      quit: num(o.quit, now, now + 3650 * D),
      perDay: num(o.perDay, 15, 200), price: num(o.price, 40, 1000), perPack: num(o.perPack, 20, 100) || 20,
      weekly: num(o.weekly, 70, 10000), msg: String(o.msg || '').slice(0, 300),
      goal: { name: String(g.name || '').slice(0, 60), sum: num(g.sum, 0, 1e7) },
      log: o.log.slice(-2000).filter(function (e) { return e && isFinite(e.t); }).map(function (e) {
        return { t: +e.t, k: e.k === 'slip' ? 'slip' : 'urge', n: num(e.n, 1, 200), why: String(e.why || '').slice(0, 40) };
      }),
      sh: {
        target: num(sh.target, 25, 336) || d.sh.target, step: num(sh.step, 3, 48) || 3, run: num(sh.run, 0, now),
        wins: (Array.isArray(sh.wins) ? sh.wins : []).slice(-500).map(function (w) { return { t: num(w && w.t, 0, now), h: num(w && w.h, 0, 1000) }; })
      }
    };
  }

  var S = null;
  try { S = clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
  if (!S) S = demoState();

  function save() {
    if (S.demo) return;
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { say('Su navegador no permite guardar. Descargue un archivo de respaldo para no perder sus datos.'); }
  }
  function used(how) { if (window.toolUsed) window.toolUsed('gmila_meishun', { how: how }); }
  function say(t) { $('gm-msg').textContent = t; }
  function demoTail() { return S.demo ? ' (Este es un ejemplo y no se guarda. Complete sus propios datos arriba.)' : ''; }

  function dailyUnits() { return S.perDay; }
  function dailyCost() { return S.type === 'cig' ? S.perDay * S.price / S.perPack : S.weekly / 7; }
  function unitCost() { return S.perDay > 0 ? dailyCost() / S.perDay : 0; }
  function unitName() { return S.type === 'cig' ? 'Cigarrillos' : S.type === 'ecig' ? 'Sesiones de vapeo' : 'Cazoletas de narguile'; }
  function slips() { return S.log.filter(function (e) { return e.k === 'slip' && e.t >= S.quit; }); }
  function urges() { return S.log.filter(function (e) { return e.k === 'urge'; }); }

  function calc() {
    var now = Date.now(), ms, last = S.quit, sl = slips(), n = 0, best = 0, prev = S.quit;
    if (S.mode === 'step') {
      ms = S.sh.wins.reduce(function (a, w) { return a + w.h * H; }, 0) + (S.sh.run ? Math.max(0, now - S.sh.run) : 0);
      return { ms: ms, streak: S.sh.run ? now - S.sh.run : 0, best: ms, money: ms / D * dailyCost(), units: ms / D * dailyUnits() };
    }
    ms = Math.max(0, now - S.quit);
    sl.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (e) {
      n += e.n; best = Math.max(best, e.t - prev); prev = e.t; last = Math.max(last, e.t);
    });
    var streak = Math.max(0, now - last);
    return {
      ms: ms, streak: streak, best: Math.max(best, streak),
      money: Math.max(0, ms / D * dailyCost() - n * unitCost()),
      units: Math.max(0, ms / D * dailyUnits() - n)
    };
  }

  function dur(ms, secs) {
    var s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
    var t = (d ? (d === 1 ? 'día, ' : d + ' días, ') : '') + h + ' horas, ' + m + ' min';
    return secs ? t + ', ' + (s % 60) + ' s' : t;
  }
  function nis(v) { return Math.floor(v).toLocaleString('es-ES') + ' ₪'; }
  function when(t) { return new Date(t).toLocaleString('es-ES', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  function el(tag, text, cls) { var x = document.createElement(tag); if (text != null) x.textContent = text; if (cls) x.className = cls; return x; }
  function fill(box, items) { box.textContent = ''; items.forEach(function (i) { box.appendChild(i); }); }

  function tick() {
    var c = calc(), future = S.mode === 'full' && S.quit > Date.now();
    $('gm-time-label').textContent = S.mode === 'step' ? 'Tiempo sin fumar hasta ahora' : future ? 'Hasta el día de dejarlo' : 'Desde que dejé de fumar';
    $('gm-time').textContent = future ? dur(S.quit - Date.now(), true) : dur(c.ms, true);
    $('gm-money').textContent = nis(c.money);
    $('gm-units').textContent = Math.floor(c.units).toLocaleString('es-ES');
    $('gm-units-label').textContent = unitName() + ' sin fumar';
    $('gm-streak').textContent = dur(c.streak);
    stepClock();
  }

  /* קלפי חיזוק */
  var ART = {
    wave: '<path d="M6 40c9-12 17-12 26 0s17 12 26 0"/><path d="M6 52c9-12 17-12 26 0s17 12 26 0"/><circle cx="46" cy="16" r="7"/>',
    clock: '<circle cx="32" cy="32" r="24"/><path d="M32 18v15l10 7"/>',
    heart: '<path d="M32 54S8 41 8 24a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 17-24 30-24 30z"/>',
    sprout: '<path d="M32 56V30"/><path d="M32 34C16 34 12 22 12 14c14 0 20 8 20 20zM32 30c0-14 8-20 20-20 0 12-6 20-20 20z"/><path d="M18 56h28"/>',
    mountain: '<path d="M4 54 24 20l10 17 7-10 19 27z"/><path d="M24 20V6h12l-4 4 4 4H24"/>',
    gift: '<path d="M10 28h44v28H10zM6 18h52v10H6zM32 18v38"/><path d="M32 18c-18 0-14-18 0 0 14-18 18 0 0 0z"/>',
    friend: '<circle cx="21" cy="20" r="9"/><circle cx="45" cy="24" r="7"/><path d="M5 54c0-24 32-24 32 0M38 40c10-7 21 0 21 14"/>',
    drop: '<path d="M32 6S14 28 14 39a18 18 0 0 0 36 0C50 28 32 6 32 6z"/><path d="M23 40a9 9 0 0 0 8 9"/>',
    sun: '<circle cx="32" cy="32" r="12"/><path d="M32 4v9M32 51v9M4 32h9M51 32h9M12 12l7 7M45 45l7 7M52 12l-7 7M19 45l-7 7"/>',
    star: '<path d="m32 6 8 17 18 2-13 13 3 18-16-9-16 9 3-18L6 25l18-2z"/>'
  };
  var CARDS = [
    ['wave', 'Las ganas son una ola. Suben, llegan al punto máximo y bajan.'],
    ['clock', 'No tiene que ganar para siempre. Solo estos cinco minutos.'],
    ['mountain', 'Ya dio el paso más difícil: decidió.'],
    ['sun', 'Un día a la vez. Hoy basta.'],
    ['heart', 'Cada cigarro que no fumó es un regalo para su corazón.'],
    ['sprout', 'Una recaída no es un fracaso. Siga creciendo desde aquí.'],
    ['drop', 'Un vaso de agua, una respiración profunda, y siga adelante.'],
    ['gift', 'El dinero que todavía tiene en el bolsillo espera algo que realmente desea.'],
    ['friend', 'No está solo. Llame a un amigo ahora.'],
    ['star', 'Usted elige, no el hábito.']
  ];
  var deckAt = Math.floor(Date.now() / D) % CARDS.length;
  function drawCard(box, card, i) {
    box.setAttribute('data-c', i % 6);
    // הציורים קבועים בקוד; הטקסט נכנס רק כ-textContent
    box.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true">' + ART[card[0]] + '</svg>';
    if (card[2]) box.appendChild(el('small', card[2]));
    box.appendChild(el('p', card[1]));
    box.classList.remove('gm-flip'); void box.offsetWidth; box.classList.add('gm-flip');
  }
  function showDeck() {
    var all = S.msg ? [['heart', S.msg, 'Mi motivo']].concat(CARDS) : CARDS;
    var i = deckAt % all.length;
    drawCard($('gm-kc'), all[i], i);
  }
  $('gm-kc-next').addEventListener('click', function () { deckAt++; showDeck(); used('card_draw'); });

  var HEALTH = [
    [20 * 60000, '20 minutos', 'Bajan el pulso y la presión arterial'],
    [12 * H, '12 horas', 'El nivel de monóxido de carbono en la sangre vuelve a la normalidad'],
    [14 * D, '2 a 12 semanas', 'Mejoran la circulación y la función pulmonar'],
    [30 * D, '1 a 9 meses', 'Menos tos y falta de aire'],
    [365 * D, 'Año', 'El riesgo de enfermedad coronaria es cerca de la mitad del de una persona fumadora'],
    [5 * 365 * D, '5 a 15 años', 'El riesgo de accidente cerebrovascular baja al de una persona no fumadora'],
    [10 * 365 * D, '10 años', 'El riesgo de cáncer de pulmón es cerca de la mitad del de una persona fumadora, y el de otros cánceres también baja'],
    [15 * 365 * D, '15 años', 'El riesgo de enfermedad coronaria es igual al de una persona no fumadora']
  ];

  var HEALTH_ICON = ['💓', '🌬️', '🫁', '😮‍💨', '❤️', '🧠', '🎗️', '🏆'];
  function renderHealth() {
    var s = S.mode === 'step' ? (S.sh.run ? Date.now() - S.sh.run : 0) : calc().streak, next = true;
    fill($('gm-health'), HEALTH.map(function (h, i) {
      var done = s >= h[0], li = el('li'), mark = done ? '✅ Alcanzado' : next ? '⏳ Próximo' : '○ Más adelante';
      li.setAttribute('data-state', done ? 'done' : next ? 'next' : 'later'); li.setAttribute('data-c', i % 6);
      if (!done) next = false;
      li.appendChild(el('i', HEALTH_ICON[i])); li.appendChild(el('b', h[1])); li.appendChild(el('span', h[2])); li.appendChild(el('small', mark));
      return li;
    }));
  }

  function renderAwards() {
    var c = calc(), res = urges().length;
    var list = [
      ['Sunday', c.best >= D], ['3 días', c.best >= 3 * D], ['Una semana', c.best >= 7 * D], ['Dos semanas', c.best >= 14 * D],
      ['Mes', c.best >= 30 * D], ['100 días', c.best >= 100 * D], ['Año', c.best >= 365 * D],
      ['100 ₪ ahorrados', c.money >= 100], ['1,000 ₪ ahorrados', c.money >= 1000], ['100 cigarros no fumados', c.units >= 100],
      ['Primer impulso vencido', res >= 1], ['10 impulsos vencidos', res >= 10], ['50 impulsos vencidos', res >= 50]
    ];
    fill($('gm-awards'), list.map(function (a, i) {
      var li = el('li'); li.setAttribute('data-state', a[1] ? 'done' : 'later'); li.setAttribute('data-c', i % 6);
      li.appendChild(el('i', a[1] ? '🏆' : '🔒')); li.appendChild(el('b', a[0])); li.appendChild(el('small', a[1] ? 'Logrado' : 'Todavía no'));
      return li;
    }));
  }

  function renderGoal() {
    var c = calc(), g = S.goal, p = g.sum > 0 ? Math.min(100, c.money / g.sum * 100) : 0;
    $('gm-bar').style.width = p + '%';
    $('gm-bar-box').setAttribute('aria-valuenow', Math.floor(p));
    var left = g.sum - c.money, days = dailyCost() > 0 ? Math.ceil(left / dailyCost()) : 0;
    $('gm-goal-out').textContent = !g.sum ? 'Ingrese una meta y un monto, y vea cuánto ha ahorrado hasta ahora.' :
      (g.name || 'Mi meta') + ': ' + Math.floor(p) + '% de ' + nis(g.sum) + (left > 0 ? (days ? ', aproximadamente ' + days + ' días más sin fumar' : '') : ' – ¡lo logró! 🎉');
  }

  function topHours() {
    var a = [], i;
    for (i = 0; i < 24; i++) a.push(0);
    S.log.forEach(function (e) { a[new Date(e.t).getHours()]++; });
    var top = a.map(function (n, h) { return [n, h]; }).filter(function (x) { return x[0]; })
      .sort(function (x, y) { return y[0] - x[0]; }).slice(0, 3).map(function (x) { return x[1]; });
    return { all: a, top: top };
  }
  function hh(h) { return (h < 10 ? '0' : '') + h + ':00'; }

  function renderLog() {
    var t = topHours(), max = Math.max.apply(null, t.all) || 1;
    fill($('gm-hours'), t.all.map(function (n) { var i = el('i'); i.style.height = (n / max * 100) + '%'; return i; }));
    $('gm-risk').textContent = t.top.length ? 'Sus horas de riesgo: ' + t.top.map(hh).join(', ') : 'Todavía no hay registros. Después de algunas ganas, sus horas difíciles aparecerán aquí.';
    var rows = S.log.slice().sort(function (a, b) { return b.t - a.t; }).slice(0, 15);
    fill($('gm-log'), rows.map(function (e) {
      var li = el('li'), b = el('button', '✕');
      b.type = 'button';
      b.setAttribute('aria-label', 'Borrar el registro de ' + when(e.t));
      b.addEventListener('click', function () {
        if (!window.confirm('¿Borrar este registro?')) return;
        S.log.splice(S.log.indexOf(e), 1); save(); render(); say('Registro borrado.');
      });
      li.appendChild(el('span', when(e.t) + ' · ' + (e.k === 'slip' ? 'Fumé ' + e.n : 'Impulso vencido') + (e.why ? ' · ' + e.why : '')));
      li.appendChild(b);
      return li;
    }));
  }

  function renderSheet() {
    var c = calc(), sl = S.log.filter(function (e) { return e.k === 'slip'; }), why = {};
    S.log.forEach(function (e) { if (e.why) why[e.why] = (why[e.why] || 0) + 1; });
    var trig = Object.keys(why).sort(function (a, b) { return why[b] - why[a]; }).slice(0, 4).join(', ');
    var t = topHours();
    var lines = [
      'Tipo: ' + (S.type === 'cig' ? 'Cigarrillos' : S.type === 'ecig' ? 'Cigarrillo electrónico' : 'Narguile'),
      'Antes de dejarlo: ' + S.perDay + ' ' + unitName() + ' por día',
      S.mode === 'step' ? 'Dejar de fumar gradualmente, meta actual: ' + S.sh.target + ' horas' : 'Fecha para dejarlo: ' + new Date(S.quit).toLocaleDateString('es-ES'),
      'Racha actual: ' + dur(c.streak),
      'Recaídas registradas: ' + sl.length,
      'Impulsos vencidos sin fumar: ' + urges().length,
      'Lo que dispara las ganas: ' + (trig || 'No registrado'),
      'Horas difíciles: ' + (t.top.length ? t.top.map(hh).join(', ') : 'No registrado'),
      'Intentos anteriores y preguntas para el taller: ____________________'
    ];
    fill($('gm-sheet-list'), lines.map(function (x) { return el('li', x); }));
  }

  function render() {
    $('gm-demo').hidden = !S.demo;
    $('gm-step-card').hidden = S.mode !== 'step';
    tick(); showDeck(); renderHealth(); renderAwards(); renderGoal(); renderLog(); renderSheet();
  }

  /* טופס הפרטים */
  function toLocal(t) { var d = new Date(t - new Date(t).getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); }
  function showFields() {
    var cig = $('gm-type').value === 'cig';
    $('gm-cig-fields').hidden = !cig; $('gm-other-fields').hidden = cig;
    $('gm-quit-box').hidden = $('gm-mode').value === 'step';
  }
  function toForm() {
    $('gm-mode').value = S.mode; $('gm-type').value = S.type; $('gm-quit').value = toLocal(S.quit);
    $('gm-perday').value = S.perDay; $('gm-price').value = S.price; $('gm-perpack').value = S.perPack;
    $('gm-weekly').value = S.weekly; $('gm-mymsg').value = S.msg;
    $('gm-goal-name').value = S.goal.name; $('gm-goal-sum').value = S.goal.sum || '';
    $('gm-step').value = S.sh.step; $('gm-target').value = S.sh.target;
    showFields();
  }
  function goReal() {
    if (!S.demo) return;
    S.demo = false; S.log = []; S.msg = ''; S.goal = { name: '', sum: 0 }; S.sh.run = 0; S.sh.wins = [];
    $('gm-mymsg').value = ''; $('gm-goal-name').value = ''; $('gm-goal-sum').value = '';
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  }
  $('gm-type').addEventListener('change', showFields);
  $('gm-mode').addEventListener('change', showFields);
  $('gm-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var q = new Date($('gm-quit').value).getTime();
    var mine = $('gm-mymsg').value === demoState().msg ? '' : $('gm-mymsg').value;
    goReal();
    S.mode = $('gm-mode').value; S.type = $('gm-type').value;
    S.quit = isFinite(q) ? q : Date.now();
    S.perDay = num($('gm-perday').value, 15, 200); S.price = num($('gm-price').value, 40, 1000);
    S.perPack = num($('gm-perpack').value, 20, 100) || 20; S.weekly = num($('gm-weekly').value, 70, 10000);
    S.msg = mine.slice(0, 300); $('gm-mymsg').value = S.msg;
    save(); render(); used('save'); say('Guardado en su celular o computadora. ¡Mucha suerte!');
  });
  $('gm-goal-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    S.goal = { name: $('gm-goal-name').value.slice(0, 60), sum: num($('gm-goal-sum').value, 0, 1e7) };
    save(); renderGoal(); used('goal'); say('Meta actualizada.' + demoTail());
  });

  /* כפתור דחף */
  var timer = null, end = 0, began = 0;
  function breathe() {
    var s = Math.floor((Date.now() - began) / 1000) % 14;
    var p = s < 4 ? ['Inhale lentamente', 1] : s < 8 ? ['Mantenga', 1] : ['Exhale lentamente', 0.6];
    if ($('gm-breath').textContent !== p[0]) { $('gm-breath').textContent = p[0]; $('gm-circle').style.transform = 'scale(' + p[1] + ')'; }
  }
  function urgeTick() {
    var left = Math.max(0, Math.round((end - Date.now()) / 1000));
    $('gm-count').textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2);
    if (left) breathe();
    else { clearInterval(timer); $('gm-breath').textContent = 'Han pasado 5 minutos. ¿Cómo se siente ahora?'; }
  }
  $('gm-urge-btn').addEventListener('click', function () {
    $('gm-urge').hidden = false; began = Date.now(); end = began + 5 * 60000;
    $('gm-mine').textContent = $('gm-mymsg').value || 'Las ganas son una ola: suben, llegan al máximo y bajan. Espere a que pasen.';
    clearInterval(timer); urgeTick(); timer = setInterval(urgeTick, 500);
    var k = Math.floor(Math.random() * CARDS.length); drawCard($('gm-kc-urge'), CARDS[k], k);
    $('gm-urge-h').focus(); used('urge_start');
  });
  function closeUrge() { clearInterval(timer); $('gm-urge').hidden = true; $('gm-urge-btn').focus(); }
  function record(k, n, why) {
    S.log.push({ t: Date.now(), k: k, n: n, why: why });
    if (k === 'slip' && S.mode === 'step') S.sh.run = 0;
    save(); render(); used(k);
  }
  $('gm-passed').addEventListener('click', function () {
    record('urge', 1, $('gm-why').value); closeUrge(); say('Muy bien. Las ganas pasaron sin fumar.' + demoTail());
  });
  $('gm-close').addEventListener('click', closeUrge);
  $('gm-slip').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var n = Math.max(1, Math.round(num($('gm-slip-n').value, 1, 200)));
    record('slip', n, $('gm-slip-why').value); $('gm-slip-box').open = false;
    say('Registrado. Una recaída no borra lo que ha ahorrado ni su historial. Siga desde ahora.' + demoTail());
  });

  /* הפסקה בהדרגה */
  function stepClock() {
    if (S.mode !== 'step') return;
    var run = S.sh.run, goal = S.sh.target * H, gone = run ? Date.now() - run : 0;
    $('gm-step-out').textContent = !run ? 'Próxima meta: ' + S.sh.target + ' horas sin fumar. Toque cuando empiece, por ejemplo cuando comience el Shabat.' :
      gone < goal ? '' + dur(goal - gone) + ' para llegar a la meta de ' + S.sh.target + ' horas.' : 'Alcanzó la meta de ' + S.sh.target + ' horas. ¡Toque “Lo logré” para extenderla!';
    $('gm-step-start').hidden = !!run;
    $('gm-step-done').hidden = !(run && gone >= goal);
    $('gm-step-stop').hidden = !run;
  }
  $('gm-step-start').addEventListener('click', function () { S.sh.run = Date.now(); save(); render(); used('step_start'); say('El temporizador se ha iniciado.' + demoTail()); });
  $('gm-step-stop').addEventListener('click', function () {
    var h = (Date.now() - S.sh.run) / H;
    S.sh.wins.push({ t: Date.now(), h: h }); S.sh.run = 0; save(); render(); say('Detenido. Las horas transcurridas quedaron guardadas.');
  });
  $('gm-step-done').addEventListener('click', function () {
    S.sh.wins.push({ t: Date.now(), h: (Date.now() - S.sh.run) / H }); S.sh.run = 0;
    S.sh.target = Math.min(336, S.sh.target + S.sh.step); $('gm-target').value = S.sh.target;
    save(); render(); used('step_done'); say('Excelente. Próxima meta: ' + S.sh.target + ' horas.');
  });
  $('gm-step-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    S.sh.target = num($('gm-target').value, 25, 336) || 25; S.sh.step = num($('gm-step').value, 3, 48) || 3;
    save(); render(); say('Meta actualizada.' + demoTail());
  });

  /* קבצים */
  function download(name, blob) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  $('gm-ics').addEventListener('click', function () {
    var hours = topHours().top;
    if (!hours.length) { say('Todavía no hay horas de riesgo en el registro. Registre algunas ganas e intente de nuevo.'); return; }
    function stamp(d) { function p(n) { return (n < 10 ? '0' : '') + n; } return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + 'T' + p(d.getHours()) + p(d.getMinutes()) + '00'; }
    var out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//gmila//HE'], now = new Date();
    hours.forEach(function (h) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, h - 1, 45);
      out.push('BEGIN:VEVENT', 'UID:gmila-' + h + '-' + now.getTime() + '@hakelim.com', 'DTSTAMP:' + stamp(now), 'DTSTART:' + stamp(d),
        'DURATION:PT15M', 'RRULE:FREQ=DAILY;COUNT=30', 'SUMMARY:Una hora difícil se acerca pronto – prepárese',
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Prepárese para las ganas', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
    });
    out.push('END:VCALENDAR');
    download('tizkorot-gmila.ics', new Blob([out.join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
    used('ics'); say('El archivo se descargó. Ábralo para agregar los recordatorios a su calendario.');
  });
  $('gm-export').addEventListener('click', function () {
    if (S.demo) { say('Sigue siendo un ejemplo. Complete sus propios datos y luego podrá hacer el respaldo.'); return; }
    download('gmila-meishun-backup.json', new Blob([JSON.stringify(S)], { type: 'application/json' }));
    used('export'); say('El archivo de respaldo se descargó. Guárdelo en un lugar seguro.');
  });
  $('gm-import').addEventListener('change', function () {
    var f = this.files[0], input = this;
    if (!f || f.size > 1000000) { say('Este archivo no es válido.'); return; }
    var r = new FileReader();
    r.onload = function () {
      var o = null;
      try { o = clean(JSON.parse(r.result)); } catch (e) {}
      input.value = '';
      if (!o) { say('Este no es un archivo de respaldo de esta herramienta.'); return; }
      if (!S.demo && !window.confirm('¿Reemplazar los datos de aquí con los datos del archivo?')) return;
      S = o; save(); toForm(); render(); used('import'); say('Datos restaurados.');
    };
    r.readAsText(f);
  });
  $('gm-reset').addEventListener('click', function () {
    if (!window.confirm('¿Borrar todos los datos de esta herramienta de este dispositivo? Esto no se puede deshacer.')) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    S = demoState(); toForm(); render(); say('Datos borrados.');
  });
  $('gm-print').addEventListener('click', function () { renderSheet(); used('print'); window.print(); });

  /* כרטיס שיתוף */
  $('gm-card-btn').addEventListener('click', function () {
    var cv = $('gm-canvas'), x = cv.getContext('2d'), c = calc();
    cv.hidden = false;
    x.fillStyle = '#0b3d91'; x.fillRect(0, 0, 1080, 1350);
    x.direction = 'rtl'; x.textAlign = 'center';
    function line(t, y, size, color) { x.fillStyle = color || '#fff'; x.font = 'bold ' + size + 'px Arial'; x.fillText(t, 540, y, 1000); }
    line('Dejar de fumar', 190, 90, '#ffe14d');
    line(String(Math.floor(c.ms / D)), 520, 300);
    line('Días sin fumar', 640, 80);
    line(nis(c.money), 860, 140, '#ffe14d');
    line('Dinero ahorrado', 950, 64);
    line(Math.floor(c.units).toLocaleString('es-ES') + ' ' + unitName() + ' menos', 1100, 60);
    line('hakelim.com · Gratis', 1270, 52);
    cv.setAttribute('aria-label', 'Tarjeta para compartir: ' + Math.floor(c.ms / D) + ' días, ' + nis(c.money) + ' ahorrados');
    $('gm-share').hidden = false; used('card');
  });
  $('gm-share').addEventListener('click', function () {
    $('gm-canvas').toBlob(function (b) {
      if (!b) return;
      var f = null;
      try { f = new File([b], 'gmila.png', { type: 'image/png' }); } catch (e) {}
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) {
        navigator.share({ files: [f], text: 'https://hakelim.com/kelim/briut/gmila-meishun/' }).then(function () { used('share'); }).catch(function () {});
      } else { download('gmila.png', b); used('download'); }
    });
  });

  toForm(); render();
  setInterval(tick, 1000);
  setInterval(function () { renderHealth(); renderAwards(); renderGoal(); }, 60000);
})();
