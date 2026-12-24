/* סביבון דיגיטלי לחנוכה – מסתובב בטלפון, בלי שרת, עובד גם בלי אינטרנט. */
(function () {
  'use strict';
  var KEY = 'chanuka_sevivon_v1';
  var KL = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2);
  function tt(d) { return d[KL] || d.he; }
  function $(id) { return document.getElementById(id); }
  function used(how) { try { if (window.toolUsed) window.toolUsed('chanuka_sevivon', { how: how }); } catch (e) {} }
  function rnd(n) {
    try { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; } catch (e) { return Math.floor(Math.random() * n); }
  }

  var st = { abroad: false, game: null, last: null };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv && typeof sv === 'object') { st.abroad = !!sv.abroad; st.game = sv.game || null; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ abroad: st.abroad, game: st.game })); } catch (e) {} }

  function letters() { return [tt({ he: 'נ', fr: 'נ' }), tt({ he: 'ג', fr: 'ג' }), tt({ he: 'ה', fr: 'ה' }), st.abroad ? tt({ he: 'ש', fr: 'ש' }) : tt({ he: 'פ', fr: 'פ' })]; }
  var WORDS = function () { return [tt({ he: 'Нес', fr: 'Nès' }), tt({ he: 'Гадоль', fr: 'Gadol' }), tt({ he: 'Хая', fr: 'Haya' }), st.abroad ? tt({ he: 'Шам', fr: 'Cham' }) : tt({ he: 'По', fr: 'Po' })]; };

  /* ---------- הציור: מנסרה מרובעת שמסתובבת (שני פאות נראות) ---------- */
  var W = 120, CX = 150, TOP = 92, H = 104;
  var faceA, faceB, txtA, txtB, tip, tipB, handle, cap, top, svgEl;
  function draw(angle, tilt) {
    var a = ((angle % 360) + 360) % 360, idx = Math.floor(a / 90), phi = (a - idx * 90) * Math.PI / 180;
    var wa = W * Math.cos(phi), wb = W * Math.sin(phi), tot = wa + wb, x0 = CX - tot / 2;
    var L = letters();
    // פאה A (נכנסת שמאלה) ופאה B (יוצאת מימין) – בעברית הסיבוב קדימה
    faceA.setAttribute('x', x0 + wb); faceA.setAttribute('width', Math.max(0.01, wa));
    faceB.setAttribute('x', x0); faceB.setAttribute('width', Math.max(0.01, wb));
    txtA.textContent = L[idx]; txtB.textContent = L[(idx + 1) % 4];
    txtA.setAttribute('transform', 'translate(' + (x0 + wb + wa / 2) + ' ' + (TOP + H / 2 + 26) + ') scale(' + Math.max(0.01, wa / W) + ' 1)');
    txtB.setAttribute('transform', 'translate(' + (x0 + wb / 2) + ' ' + (TOP + H / 2 + 26) + ') scale(' + Math.max(0.01, wb / W) + ' 1)');
    faceA.setAttribute('fill', shade(Math.cos(phi)));
    faceB.setAttribute('fill', shade(Math.sin(phi) * 0.85));
    var bot = TOP + H;
    tip.setAttribute('d', 'M' + (x0 + wb) + ' ' + bot + ' L' + (x0 + tot) + ' ' + bot + ' L' + CX + ' ' + (bot + 62) + ' Z');
    tipB.setAttribute('d', 'M' + x0 + ' ' + bot + ' L' + (x0 + wb) + ' ' + bot + ' L' + CX + ' ' + (bot + 62) + ' Z');
    top.setAttribute('d', 'M' + x0 + ' ' + TOP + ' L' + (x0 + tot) + ' ' + TOP + ' L' + (x0 + tot - 10) + ' ' + (TOP - 12) + ' L' + (x0 + 10) + ' ' + (TOP - 12) + ' Z');
    svgEl.style.transform = 'rotate(' + (tilt || 0).toFixed(2) + 'deg)';
  }
  function shade(k) { var l = Math.round(40 + 22 * k); return 'hsl(40,62%,' + l + '%)'; }

  function buildTop() {
    var box = $('sv-top');
    box.innerHTML = '<svg viewBox="0 0 300 280" id="sv-svg" aria-hidden="true">' +
      '<defs><linearGradient id="svh" x1="0" x2="1"><stop offset="0" stop-color="#7a5c1e"/><stop offset=".5" stop-color="#f1d48a"/><stop offset="1" stop-color="#7a5c1e"/></linearGradient></defs>' +
      '<ellipse cx="150" cy="268" rx="46" ry="7" fill="rgba(0,0,0,.35)"/>' +
      '<rect x="140" y="22" width="20" height="60" rx="6" fill="url(#svh)"/>' +
      '<path id="sv-tp" fill="#f1d48a"/>' +
      '<rect id="sv-fb" y="' + TOP + '" height="' + H + '" stroke="#3b2a0b" stroke-width="2"/>' +
      '<rect id="sv-fa" y="' + TOP + '" height="' + H + '" stroke="#3b2a0b" stroke-width="2"/>' +
      '<text id="sv-tb" text-anchor="middle" font-size="80" font-weight="800" fill="#fff8e6" font-family="Frank Ruhl Libre, David, serif"></text>' +
      '<text id="sv-ta" text-anchor="middle" font-size="80" font-weight="800" fill="#fff8e6" font-family="Frank Ruhl Libre, David, serif"></text>' +
      '<path id="sv-tib" fill="#8a6a26" stroke="#3b2a0b" stroke-width="2"/>' +
      '<path id="sv-ti" fill="#b48a3c" stroke="#3b2a0b" stroke-width="2"/>' +
      '</svg>';
    svgEl = $('sv-svg'); faceA = $('sv-fa'); faceB = $('sv-fb'); txtA = $('sv-ta'); txtB = $('sv-tb'); tip = $('sv-ti'); tipB = $('sv-tib'); top = $('sv-tp');
  }

  /* ---------- סיבוב ---------- */
  var angle = 0, busy = false;
  function spin() {
    if (busy) return;
    if (st.game && st.game.over) return;
    busy = true;
    $('sv-spin').disabled = true;
    $('sv-res').classList.remove('on');
    $('sv-res').innerHTML = '&nbsp;';
    var res = rnd(4), start = angle % 360, turns = 5 + rnd(3);
    var end = turns * 360 + res * 90 + 4; // עוצר קצת אחרי האמצע של הפאה, כמו סביבון אמיתי שנופל
    var dur = 2600 + rnd(900), t0 = null, wob = (rnd(2) ? 1 : -1);
    function ease(t) { return 1 - Math.pow(1 - t, 3.2); }
    function step(ts) {
      if (t0 === null) t0 = ts;
      var t = Math.min(1, (ts - t0) / dur), e = ease(t);
      angle = start + (end - start) * e;
      var tilt = wob * (3 + 9 * t * t) * Math.sin(ts / 70) * (t < 0.9 ? 1 : (1 - t) * 10) + wob * 14 * Math.max(0, (t - 0.86) / 0.14);
      draw(angle, tilt);
      if (t < 1) requestAnimationFrame(step); else { angle = res * 90 + 4; done(res); }
    }
    requestAnimationFrame(step);
    used(st.game ? 'spin_game' : 'spin');
  }

  function done(res) {
    busy = false;
    var L = letters()[res], w = WORDS()[res];
    try { if (navigator.vibrate) navigator.vibrate(35); } catch (e) {}
    var line = '<b>' + L + '</b> – ' + w;
    if (st.game) line += '<br><span>' + applyRule(res) + '</span>';
    else line += '<br><span>' + [tt({ he: 'Ничего не происходит', fr: 'Rien ne se passe' }), tt({ he: 'Забирает всю кассу', fr: 'On prend toute la cagnotte' }), tt({ he: 'Берёт половину кассы', fr: 'On prend la moitié de la cagnotte' }), tt({ he: 'Кладёт одну в кассу', fr: 'On ajoute un à la cagnotte' })][res] + '</span>';
    $('sv-res').innerHTML = line;
    $('sv-res').classList.add('on');
    $('sv-spin').disabled = !!(st.game && st.game.over);
    renderGame();
  }

  /* ---------- משחק משפחתי ---------- */
  function active(g) { return g.players.filter(function (p) { return !p.out; }); }
  function ante(g) {
    var note = [];
    g.players.forEach(function (p) {
      if (p.out) return;
      if (p.coins > 0) { p.coins--; g.pot++; } else { p.out = true; note.push(p.name); }
    });
    return note.length ? ' ' + note.join(', ') + ' ' + tt({ he: (note.length > 1 ? 'выбыли' : 'выбыл(а)') + ' из игры.', fr: note.length > 1 ? 'sont éliminé(e)s.' : 'est éliminé(e).' }) : '';
  }
  function nextTurn(g) {
    var n = g.players.length, k;
    for (k = 1; k <= n; k++) { var i = (g.turn + k) % n; if (!g.players[i].out) { g.turn = i; return; } }
  }
  function checkEnd(g) {
    var a = active(g);
    if (a.length <= 1) { g.over = true; if (a[0]) { a[0].coins += g.pot; g.pot = 0; } return true; }
    return false;
  }
  function applyRule(res) {
    var g = st.game, p = g.players[g.turn], msg = '', got;
    if (res === 0) msg = p.name + tt({ he: ': נ – ничего не происходит.', fr: ' : נ – ничего не происходит.' });
    else if (res === 1) { got = g.pot; p.coins += got; g.pot = 0; msg = p.name + tt({ he: ' забирает всю кассу! (', fr: ' prend toute la cagnotte ! (' }) + got + ')'; }
    else if (res === 2) { got = Math.ceil(g.pot / 2); p.coins += got; g.pot -= got; msg = p.name + tt({ he: ' берёт половину: ', fr: ' prend la moitié : ' }) + got + '.'; }
    else {
      if (p.coins > 0) { p.coins--; g.pot++; msg = p.name + tt({ he: ' кладёт одну в кассу.', fr: ' ajoute un à la cagnotte.' }); }
      else { p.out = true; msg = p.name + tt({ he: ' должен(на) заплатить, но нечем, и выбывает из игры.', fr: ' doit payer mais n’a plus rien : il ou elle est éliminé(e).' }); }
    }
    if (!checkEnd(g) && g.pot <= 1) msg += tt({ he: ' Касса почти пуста: каждый кладёт по одной.', fr: ' La cagnotte est presque vide : chacun en remet un.' }) + ante(g);
    if (!checkEnd(g)) nextTurn(g);
    else { var w = active(g)[0]; msg += w ? ' 🏆 ' + w.name + tt({ he: ' побеждает, счёт: ', fr: ' gagne avec ' }) + w.coins + '!' : ''; used('game_over'); }
    save();
    return msg;
  }
  function renderGame() {
    var g = st.game, box = $('sv-board');
    $('sv-setup').hidden = !!g;
    box.hidden = !g;
    if (!g) { $('sv-spin').textContent = tt({ he: 'Крутить!', fr: 'Tourner !' }); return; }
    var cur = g.players[g.turn], h = '<p class="sv-pot">' + tt({ he: 'В кассе:', fr: 'Dans la cagnotte :' }) + ' <b>' + g.pot + '</b> ' + g.unit + '</p><ul class="sv-pl">';
    g.players.forEach(function (p, i) {
      h += '<li class="' + (p.out ? 'out' : '') + (i === g.turn && !g.over ? ' now' : '') + '"><span></span><b>' + p.coins + '</b></li>';
    });
    box.querySelector('.sv-g').innerHTML = h + '</ul>';
    var lis = box.querySelectorAll('.sv-pl li span');
    g.players.forEach(function (p, i) { lis[i].textContent = (i === g.turn && !g.over ? '👉 ' : '') + p.name + (p.out ? tt({ he: ' (выбыл/а)', fr: ' (éliminé(e))' }) : ''); });
    $('sv-spin').textContent = g.over ? tt({ he: 'Игра окончена', fr: 'La partie est terminée' }) : (tt({ he: 'Ход: ', fr: 'Au tour de ' }) + cur.name + tt({ he: ': крутите!', fr: ' : tourner !' }));
    $('sv-spin').disabled = busy || !!g.over;
  }
  function startGame() {
    var names = [].map.call(document.querySelectorAll('.sv-nm'), function (i) { return i.value.trim(); }).filter(Boolean);
    if (names.length < 2) { $('sv-err').textContent = tt({ he: 'Нужны минимум два игрока', fr: 'Il faut au moins deux joueurs.' }); return; }
    var coins = Math.max(2, Math.min(100, parseInt($('sv-coins').value, 10) || 10));
    var g = { players: names.map(function (n) { return { name: n.slice(0, 20), coins: coins, out: false }; }), pot: 0, turn: 0, over: false, unit: $('sv-unit').value };
    ante(g);
    st.game = g; save();
    $('sv-err').textContent = '';
    $('sv-res').innerHTML = tt({ he: 'Каждый положил в кассу по одной. ', fr: 'Chacun met un objet dans la cagnotte. ' }) + g.players[0].name + tt({ he: ' начинает.', fr: ' commence.' });
    $('sv-res').classList.add('on');
    renderGame(); used('game_start');
    $('sv-top').scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function endGame() {
    if (st.game && !st.game.over && !confirm(tt({ he: 'Закончить игру?', fr: 'Terminer la partie ?' }))) return;
    st.game = null; save(); $('sv-res').innerHTML = '&nbsp;'; $('sv-res').classList.remove('on'); renderGame(); used('game_end');
  }
  function addRow(v) {
    var list = $('sv-names');
    if (list.children.length >= 8) return;
    var i = document.createElement('input');
    i.className = 'sv-nm'; i.type = 'text'; i.maxLength = 20; i.placeholder = tt({ he: 'Имя игрока ', fr: 'Prénom du joueur ' }) + (list.children.length + 1); i.value = v || '';
    list.appendChild(i);
  }

  function setAbroad(v) {
    st.abroad = v; save();
    var ls = document.querySelectorAll('.sv-p'), k;
    for (k = 0; k < ls.length; k++) ls[k].textContent = v ? tt({ he: 'ש', fr: 'ש' }) : tt({ he: 'פ', fr: 'פ' });
    var ws = document.querySelectorAll('.sv-pw'); for (k = 0; k < ws.length; k++) ws[k].textContent = v ? tt({ he: 'шам', fr: 'cham' }) : tt({ he: 'по', fr: 'po' });
    draw(angle, 0);
  }

  function init() {
    if (!$('sv-top')) return;
    buildTop();
    angle = 4; draw(angle, 0);
    $('sv-spin').onclick = spin;
    $('sv-top').onclick = spin;
    $('sv-ab').checked = st.abroad; setAbroad(st.abroad);
    $('sv-ab').onchange = function () { setAbroad(this.checked); used('abroad'); };
    [tt({ he: 'Папа', fr: 'Papa' }), tt({ he: 'Мама', fr: 'Maman' }), tt({ he: 'Ребёнок', fr: 'Enfant' })].forEach(function (n) { addRow(n); });
    $('sv-add').onclick = function () { addRow(); };
    $('sv-start').onclick = startGame;
    $('sv-end').onclick = endGame;
    renderGame();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
