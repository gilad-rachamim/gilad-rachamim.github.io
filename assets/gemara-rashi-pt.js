/* מסע הגמרא – לומדים רש"י: כתב רש"י, על מה רש"י מדבר, מה רש"י עושה */
(function () {
  var app = document.getElementById('gm-app'); if (!app || !window.GM) return; var S = GM.S;
  var hud = GM.el('div'), main = GM.el('div'); app.appendChild(hud); app.appendChild(main); GM.hud(hud);
  var D = [], tab = 'ktav', ch = null, chUsed = false;
  var AB = 'א ב ג ד ה ו ז ח ט י כ ך ל מ ם נ ן ס ע פ ף צ ץ ק ר ש ת'.split(' ');
  var NAMES = { א: 'Álef', ב: 'Bet', ג: 'Guímel', ד: 'Dálet', ה: 'He', ו: 'Vav', ז: 'Zayin', ח: 'Chet', ט: 'Tet', י: 'Yod', כ: 'Kaf', ך: 'Kaf final', ל: 'Lamed', מ: 'Mem', ם: 'Mem final', נ: 'Nun', ן: 'Nun final', ס: 'Sámech', ע: 'Ayin', פ: 'Pe', ף: 'Pe final', צ: 'Tsadi', ץ: 'Tsadi final', ק: 'Kof', ר: 'Resh', ש: 'Shin', ת: 'Tav' };
  var LIKE = { א: 'ה ח', ב: 'כ ר', ג: 'נ ו', ד: 'ר ך', ה: 'ח ת', ו: 'ז ן', ז: 'ו ג', ח: 'ה ת', ט: 'מ ע', י: 'ו ז', כ: 'ב נ', ך: 'ד ר', ל: 'ך ז', מ: 'ט ס', ם: 'ס ט', נ: 'ג כ', ן: 'ו ך', ס: 'ם ט', ע: 'צ ש', פ: 'ב כ', ף: 'ך ץ', צ: 'ע ץ', ץ: 'צ ף', ק: 'ה ף', ר: 'ד ך', ש: 'ע ט', ת: 'ח ה' };
  var TY = { tr: 'Traduz ou explica uma palavra', case: 'Explica o caso', add: 'Acrescenta as palavras que faltam', why: 'Explica a razão', girsa: 'Corrige o texto', ref: 'Remete a outra passagem' };
  function pick(a, n, not) { var seen = {}; return GM.shuffle(a).filter(function (x) { if (x === not || seen[x]) return false; seen[x] = 1; return true; }).slice(0, n); }
  function mcq(q, c, w, x) { var o = GM.shuffle([c].concat(w)); x.t = 'mcq'; x.q = q; x.opts = o; x.a = o.indexOf(c); return x; }
  function rs(t) { return '<span class="gm-rashi-f">' + GM.esc(t) + '</span>'; }
  function tabs() {
    return '<div class="gm-tabs">' + [['ktav', '1. Letra Rashi'], ['al', '2. Do que fala Rashi'], ['ma', '3. O que faz Rashi']].map(function (t) { return '<button type="button" class="gm-tab" data-tab="' + t[0] + '" aria-pressed="' + (tab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>';
  }
  function bindTabs() { Array.prototype.forEach.call(main.querySelectorAll('[data-tab]'), function (b) { b.onclick = function () { tab = b.getAttribute('data-tab'); home(); }; }); }
  function home() {
    var h = '<div class="gm-card"><h2>📜 Aprender Rashi</h2>' + tabs();
    if (tab === 'ktav') {
      var ex = D[0];
      h += '<p><b>Exemplo:</b> assim se vê Rashi, e embaixo as mesmas palavras em letra comum (' + GM.esc(ex.sh) + ').</p><p class="gm-ex">' + rs(ex.dh + ' – ' + ex.body) + '<br>' + GM.esc(ex.dh + ' – ' + ex.body) + '</p><div class="gm-abc">' + AB.map(function (l) { return '<span>' + rs(l) + '<small>' + l + '</small></span>'; }).join('') + '</div>' +
        '<div class="gm-row"><button class="gm-btn l" id="gm-pt" type="button">🖨️ Imprimir a tabela</button></div><p><label for="gm-cv">Digite aqui e veja em letra Rashi:</label><br><input class="gm-in" id="gm-cv" value="שלום וברכה" autocomplete="off"></p><div class="gm-w gm-rashi-f" id="gm-out" aria-live="polite">שלום וברכה</div>' +
        '<div class="gm-row"><button class="gm-btn g" id="gm-lt" type="button">🔠 Exercício de letras</button><button class="gm-btn g" id="gm-wd" type="button">📖 Leitura de palavras</button></div>';
    } else if (tab === 'al') {
      h += '<p>Você vê uma linha da Guemará e o dibur hamatchil de Rashi em letra Rashi. Clique na linha sobre a palavra que Rashi explica.</p><div class="gm-row"><button class="gm-btn g" id="gm-al" type="button">▶️ Começar 6 linhas</button></div>';
    } else {
      h += '<p>Cada comentário de Rashi cumpre uma função: traduzir uma palavra, explicar o caso, acrescentar palavras que faltam, explicar uma razão ou corrigir o texto. Identifique-a.</p><div class="gm-row"><button class="gm-btn g" id="gm-ma" type="button">▶️ Começar 8 comentários</button></div>';
    }
    main.innerHTML = h + '</div>'; bindTabs();
    if (tab === 'ktav') { GM.$('#gm-lt', main).onclick = letters; GM.$('#gm-wd', main).onclick = words; GM.$('#gm-cv', main).oninput = function () { GM.$('#gm-out', main).textContent = this.value; }; GM.$('#gm-pt', main).onclick = function () { GM.ev('gemara_rashi_print', {}); document.body.classList.add('gm-print'); window.print(); document.body.classList.remove('gm-print'); }; }
    else if (tab === 'al') GM.$('#gm-al', main).onclick = about;
    else GM.$('#gm-ma', main).onclick = what;
  }
  function run(qs, name, again, rashiFont) {
    GM.ev('gemara_rashi_unit', { mode: name });
    main.innerHTML = ''; var qb = GM.el('div', rashiFont ? 'gm-rashi' : ''); main.appendChild(qb);
    GM.quiz(qb, qs, { tool: 'rashi', onDone: function (r, end) {
      qb.className = '';
      if (!r.failed) { S.units['ra_' + name] = 1; GM.save(); GM.addXp(5, 'rashi'); GM.chEnd(end, 'rashi', '/limudim/gemara/rashi/', { m: name }, r.pc, 'Aprender Rashi'); }
      if (ch && !chUsed) { chUsed = true; GM.chScore(ch, r.pc, end); }
      var a = GM.el('button', 'gm-btn g', 'Outra unidade! ←'); a.type = 'button'; a.onclick = again; end.appendChild(a);
      var b = GM.el('button', 'gm-btn l', 'Voltar'); b.type = 'button'; b.onclick = home; end.appendChild(b);
    } });
  }
  function letters() {
    var due = GM.due('ra:').filter(function (l) { return NAMES[l]; }), list = due.concat(GM.shuffle(AB.filter(function (l) { return due.indexOf(l) < 0; }))).slice(0, 10);
    run(list.map(function (l) {
      var w = LIKE[l].split(' '); w = w.concat(pick(AB.filter(function (x) { return x !== l && w.indexOf(x) < 0; }), 1, l));
      return mcq('Qual é esta letra?', l, w, { w: l, key: 'ra:' + l, why: 'É a letra ' + NAMES[l] + '.' });
    }), 'letters', letters, true);
  }
  function words() {
    var all = []; D.forEach(function (x) { (x.dh + ' ' + x.body).split(' ').forEach(function (w) { w = w.replace(/[^א-ת]/g, ''); if (w.length > 2 && all.indexOf(w) < 0) all.push(w); }); });
    run(GM.shuffle(all).slice(0, 8).map(function (w) {
      var near = all.filter(function (z) { return z !== w && (z.length === w.length || z[0] === w[0]); });
      return mcq('O que está escrito aqui?', w, pick(near.length >= 3 ? near : all, 3, w), { w: w, why: 'Está escrito: ' + w + '.' });
    }), 'words', words, true);
  }
  function what() {
    var list = GM.shuffle(D).slice(0, 8);
    run(list.map(function (x) {
      return mcq('O que faz Rashi aqui?', TY[x.ty], pick(['tr', 'case', 'add', 'why', 'girsa'].map(function (k) { return TY[k]; }), 3, TY[x.ty]), { ex: 'Na Guemará: ' + x.line + ' ◆ Rashi: ' + x.full, why: x.why, src: { sh: x.sh, ref: x.ref } });
    }), 'what', what);
  }
  function about() {
    var list = GM.shuffle(D.filter(function (x) { return x.loc; })).slice(0, 6), i = 0, ok = 0; GM.ev('gemara_rashi_unit', { mode: 'about' });
    function show() {
      if (i >= list.length) return fin();
      var x = list[i], words = x.line.split(' ');
      main.innerHTML = '<div class="gm-card"><p class="gm-note">Linha ' + (i + 1) + ' de ' + list.length + '</p><div class="gm-q">Rashi começa com as palavras:</div><div class="gm-w">' + rs(x.dh) + '</div><p><b>Clique na linha da Guemará sobre a palavra que Rashi explica.</b></p><div class="gm-line">' + words.map(function (w, k) { return '<button type="button" class="gm-tk" data-k="' + k + '">' + GM.esc(w) + '</button>'; }).join(' ') + '</div><div class="gm-fb" role="status" aria-live="polite"></div><div class="gm-row"><button type="button" class="gm-btn g" id="gm-nx" hidden>Continuar ←</button></div></div>';
      var done = false, btns = main.querySelectorAll('[data-k]');
      Array.prototype.forEach.call(btns, function (b) {
        b.onclick = function () {
          if (done) return; done = true; var k = +b.getAttribute('data-k'), good = k >= x.loc[0] && k <= x.loc[1];
          Array.prototype.forEach.call(btns, function (z, j) { z.disabled = true; if (j >= x.loc[0] && j <= x.loc[1]) z.classList.add('ok'); });
          if (good) { ok++; GM.snd('ok'); GM.addXp(10, 'rashi', b); } else { b.classList.add('bad'); GM.snd('bad'); }
          var fb = GM.$('.gm-fb', main); fb.className = 'gm-fb ' + (good ? 'ok' : 'bad');
          fb.innerHTML = (good ? '✅ Correto! ' : '❌ Não é aqui. ') + 'Rashi: ' + GM.esc(x.full) + '<br>' + GM.esc(x.why) + '<br><small>Fonte: <a href="' + GM.sefaria(x.ref) + '" target="_blank" rel="noopener">' + GM.esc(x.sh) + ' no Sefaria</a></small>';
          var nx = GM.$('#gm-nx', main); nx.hidden = false; try { nx.focus({ preventScroll: true }); } catch (e) { nx.focus(); } nx.onclick = function () { i++; show(); };
        };
      });
    }
    function fin() {
      var pc = Math.round(ok * 100 / list.length); if (pc >= 60) { S.units.ra_about = 1; GM.save(); } GM.snd('win');
      main.innerHTML = '<div class="gm-card"><h2>Muito bem! 🎉</h2><p>Você encontrou <b>' + ok + '</b> de <b>' + list.length + '</b> (' + pc + '%).</p><div class="gm-row" id="gm-end"></div></div>';
      var end = GM.$('#gm-end', main);
      var a = GM.el('button', 'gm-btn g', 'Outra unidade! ←'); a.type = 'button'; a.onclick = about; end.appendChild(a);
      var b = GM.el('button', 'gm-btn l', 'Voltar'); b.type = 'button'; b.onclick = home; end.appendChild(b);
      GM.chEnd(end, 'rashi', '/limudim/gemara/rashi/', { m: 'about' }, pc, 'Aprender Rashi');
      if (ch && !chUsed) { chUsed = true; GM.chScore(ch, pc, end); }
    }
    show();
  }
  GM.load('rashi').then(function (d) { D = d; ch = GM.chBanner(app, 'rashi'); if (ch && ch.m) { tab = ch.m === 'about' ? 'al' : ch.m === 'what' ? 'ma' : 'ktav'; } home(); });
})();
