// SPDX-License-Identifier: GPL-3.0-or-later
// נר של חסד: מעשה טוב משפחתי קטן לכל לילה של חנוכה. בכל לילה שלוש הצעות לבחירה,
// מסמנים "עשינו" ונר נדלק בחנוכייה. הכול נשמר בטלפון בלבד.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('ch-app')) return;
  var KEY = 'kodesh-chanuka-chesed';
  var NUM = ['', 'Primeiro', 'segunda-feira', 'Terceiro', 'quarta-feira', 'quinta-feira', 'Sexto', 'Sétimo', 'Shemini'];
  var DAYS = ['Primeiro', 'segunda-feira', 'Terceiro', 'quarta-feira', 'quinta-feira', 'Sexto', 'Shabat'];
  // [נושא הלילה, [שלוש הצעות]]
  var N = [
    ['Luz em casa', ['Todos agradecem a cada membro da casa, em uma frase.', 'Ajudem a pôr a mesa e se preparem juntos para acender as velas.', 'Escreva um bilhetinho com “eu te amo” e esconda para alguém da casa.']],
    ['Vovó e vovô', ['Ligue para a vovó e o vovô e cante para eles uma música de Chanucá.', 'Envie a foto da menorá acesa com um desejo carinhoso.', 'Desenhe para eles e envie, ou leve na sua próxima visita.']],
    ['Vizinhos', ['Leve para um vizinho uma sufganiyá (sonho) ou um latke com um bilhete “Feliz Chanucá”.', 'Pergunte a um vizinho idoso se ele precisa de ajuda com as compras.', 'Faça um cartão de felicitações para o prédio e pendure na entrada.']],
    ['Alguém que está sozinho', ['Ligue para alguém que mora sozinho e pergunte como está.', 'Convide alguém que está sozinho para acender as velas ou para uma refeição.', 'Envie uma mensagem carinhosa para alguém com quem você não fala há muito tempo.']],
    ['charity', ['Cada um coloca uma moeda do seu gelt de Chanucá na caixa de tsedacá.', 'Escolham juntos um jogo ou uma peça de roupa que não usam e deem a quem precisa.', 'Compre um alimento e leve para a coleta da comunidade.']],
    ['Soldados e suas famílias', ['Escreva uma carta de agradecimento a um soldado.', 'Desenhe um quadro para os soldados e envie pela escola ou pela comunidade.', 'Ajude uma família cujo pai ou mãe está na reserva: um bolo, brincar com as crianças, uma mensagem carinhosa.']],
    ['Uma palavra gentil', ['Cada um escreve um elogio para um professor, educador de creche ou líder de jovens.', 'Uma noite sem nenhuma palavra ruim sobre ninguém. Quem conseguir ganha uma sufganiyá.', 'Cada um diz algo bom sobre a pessoa sentada ao seu lado.']],
    ['Luz para o mundo', ['Saiam juntos para recolher lixo no parque ou na rua.', 'Compartilhe uma receita da família com amigos ou vizinhos.', 'Sentem-se juntos e compartilhem: qual ato de bondade desta semana mais gostamos?']]
  ];
  var st = { done: {}, pick: {} };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) { st.done = sv.done || {}; st.pick = sv.pick || {}; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function noon(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); }
  function add(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var first = null;
  function firstEvening(H, now) {
    var hy = new H.HDate(now).getFullYear();
    var f = noon(new H.HDate(24, H.months.KISLEV, hy).greg());
    if (add(f, 8) < noon(now)) f = noon(new H.HDate(24, H.months.KISLEV, hy + 1).greg());
    return f;
  }
  function tonight() {
    if (!first) return 0;
    var d = Math.round((noon(new Date()) - first) / 864e5) + 1;
    return d >= 1 && d <= 8 ? d : 0;
  }
  function menorah() {
    var h = '<div class="cn-menorah" aria-hidden="true">';
    for (var i = 1; i <= 8; i++) h += '<span class="c' + (st.done[i] ? ' lit' : '') + '"></span>' + (i === 4 ? '<span class="c sh lit"></span>' : '');
    return h + '</div>';
  }
  function count() { var c = 0; for (var i = 1; i <= 8; i++) if (st.done[i]) c++; return c; }

  function draw() {
    var t = tonight(), c = count();
    $('ch-top').innerHTML = menorah() + '<p class="ch-cnt"><b>' + c + '</b> de 8 velas de bondade' + (c === 8 ? ' – muito bem! 🕎' : '') + '</p>' +
      (t ? '<p class="cn-sm">Hoje à noite: vela ' + NUM[t] + '</p>' : (first && noon(new Date()) < first ? '<p class="cn-sm">Começamos com a primeira vela, em ' + DAYS[first.getDay()] + ' ' + first.getDate() + '.' + (first.getMonth() + 1) + ' à noite</p>' : ''));
    var h = '';
    for (var n = 1; n <= 8; n++) {
      var p = st.pick[n] || 0, idea = N[n - 1][1][p], dt = first ? add(first, n - 1) : null;
      h += '<article class="ch-n' + (n === t ? ' now' : '') + (st.done[n] ? ' done' : '') + '" id="n' + n + '">' +
        '<p class="ch-k">Vela ' + NUM[n] + (dt ? ' · ' + DAYS[dt.getDay()] + ' ' + dt.getDate() + '.' + (dt.getMonth() + 1) : '') + (n === t ? ' · <b>Hoje</b>' : '') + '</p>' +
        '<h3>' + esc(N[n - 1][0]) + '</h3><p class="ch-idea">' + esc(idea) + '</p>' +
        '<div class="ch-act no-print"><button type="button" class="btn btn-sm ' + (st.done[n] ? 'btn-gold' : 'btn-line') + '" data-done="' + n + '">' + (st.done[n] ? '✓ Fizemos!' : 'Fizemos') + '</button>' +
        '<button type="button" class="btn btn-sm btn-line" data-next="' + n + '">Outra ideia</button>' +
        '<a class="btn btn-sm btn-line" target="_blank" rel="noopener" data-wa="' + n + '" href="https://wa.me/?text=' + encodeURIComponent('Uma vela de bondade – vela ' + NUM[n] + ' de Chanucá 🕎\n' + idea + '\n\nUma pequena boa ação para cada noite, em família:\n' + location.origin + '/kodesh/chanuka/chesed/') + '"><svg class="ic"><use href="#wa"/></svg> Compartilhar</a></div></article>';
    }
    $('ch-app').innerHTML = h;
    [].forEach.call(document.querySelectorAll('[data-done]'), function (b) {
      b.onclick = function () { var n = +b.getAttribute('data-done'); st.done[n] = !st.done[n]; save(); draw(); if (st.done[n] && window.toolUsed) window.toolUsed('chanuka_chesed', { how: 'add' }); };
    });
    [].forEach.call(document.querySelectorAll('[data-next]'), function (b) {
      b.onclick = function () { var n = +b.getAttribute('data-next'); st.pick[n] = ((st.pick[n] || 0) + 1) % 3; save(); draw(); };
    });
    [].forEach.call(document.querySelectorAll('[data-wa]'), function (a) { a.onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_chesed', { how: 'wa' }); }; });
  }
  $('ch-print').onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_chesed', { how: 'print' }); window.print(); };
  $('ch-reset').onclick = function () { if (confirm('Desmarcar os itens e começar de novo?')) { st = { done: {}, pick: {} }; save(); draw(); } };

  draw();
  (function wait() {
    if (window.hebcal) { try { first = firstEvening(window.hebcal, new Date()); } catch (e) {} draw(); var m = /^#n(\d)$/.exec(location.hash); var t = m ? +m[1] : tonight(); if (t && $('n' + t) && location.hash) $('n' + t).scrollIntoView(); }
    else setTimeout(wait, 120);
  })();
})();
