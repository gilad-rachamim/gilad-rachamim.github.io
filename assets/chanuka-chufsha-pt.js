// SPDX-License-Identifier: GPL-3.0-or-later
// לוח פעילות לחופשת חנוכה – /kodesh/chanuka/chufsha/
// רעיון לכל יום, בבית ובחינם, לשלוש קבוצות גיל. מסמנים "עשינו" (נשמר בטלפון).
(function () {
  'use strict';
  var TOOL = 'chanuka_chufsha', KEY = 'kodesh-chanuka-chufsha';
  function $(id) { return document.getElementById(id); }
  var AGES = ['Pequenos (3–6)', 'Idade escolar (7–10)', 'Maiores (11 anos ou mais)'];
  var DAYS = [
    { t: 'Fazendo uma menorá', a: [
      'Uma menorá de massinha ou massa de modelar: oito bolinhas em fila e uma mais alta para o shamash.',
      'Uma menorá de tampinhas, papelão e papel-alumínio. Cole, pinte e coloque perto da janela (sem fogo).',
      'Uma menorá de Lego ou papelão, com um plano no papel antes de montar. Tire uma foto e envie para a vovó e o vovô.'] },
    { t: 'Colorir e contar histórias', a: [
      'Desenhos de Chanucá para colorir, no celular ou impressos. <a href="/kodesh/chanuka/tzviya/">Para as páginas de colorir</a>',
      'Teatro de fantoches de meia: conte a história dos Hasmoneus, com cada criança dando voz a um personagem.',
      'Uma história em quadrinhos de quatro quadros sobre o milagre do jarro de óleo. Quem quiser pode acrescentar balões de fala.'] },
    { t: 'Dia do pião', a: [
      'Uma corrida de piões na mesa: quem gira por mais tempo? <a href="/kodesh/chanuka/sevivon/">Pião no celular</a>',
      'Um jogo de pião com um pote de balas ou feijões secos, seguindo as regras de verdade.',
      'Faça um pião de papelão e um palito, e teste como a forma muda o giro.'] },
    { t: 'Cozinha de Chanucá', a: [
      'Decorem biscoitos ou fatias de pão em formato de pião com creme e balas.',
      'Sovem a massa e façam bolinhas para as sufganiyot juntos com um adulto (só o adulto frita).',
      'Façam latkes para a família toda, com um adulto perto da frigideira. <a href="/kodesh/chanuka/matkonim/">Para as receitas</a>'] },
    { t: 'Uma pequena bondade', a: [
      'Desenhe um “Feliz Chanucá” para um vizinho ou para a vovó e entreguem juntos.',
      'Faça um bilhete de agradecimento para um educador de creche, professor ou porteiro, e coloque uma bala.',
      'Ligue para uma pessoa idosa ou sozinha e deseje um feliz Chanucá. <a href="/kodesh/chanuka/chesed/">Mais ideias de bondade</a>'] },
    { t: 'Passeio das menorás', a: [
      'Depois de acender, dê uma pequena volta pelo bairro e conte as menorás nas janelas.',
      'Quem encontra mais menorás nas janelas? Cada um conta, e vocês comparam no fim.',
      'Fotografe a menorá mais bonita do bairro (da rua, sem entrar) e monte um álbum de família do feriado.'] },
    { t: 'Noite de canto', a: [
      'Cantem juntos ao lado das velas, com gestos para cada música.',
      'Cada criança escolhe uma música e ensina para a família toda. <a href="/kodesh/chanuka/shiron/">Para o cancioneiro</a>',
      'Grave a família cantando Maoz Tzur e envie para a vovó e o vovô.'] },
    { t: 'Zot Chanucá (o último dia)', a: [
      'Cada um conta um pequeno milagre que aconteceu com ele este ano, e vocês acendem juntos.',
      'Um quiz de família em duas equipes, com um pequeno prêmio para os vencedores. <a href="/kodesh/chanuka/chidon/">Para o quiz</a>',
      'Escrevam uma carta para vocês mesmos, “O que quero acrescentar no próximo ano”, e guardem até o próximo Chanucá.'] }
  ];
  var st = { done: {}, cur: 0 }, first = null;
  try { var sv = JSON.parse(localStorage.getItem(KEY) || '{}'); if (sv.done) st.done = sv.done; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ done: st.done })); } catch (e) {} }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how, day: st.cur + 1 }); }
  var NUM = ['א', 'ב', 'ג', 'ד', 'ה', 'e', 'ז', 'ח'];

  function tabs() {
    $('cf-tabs').innerHTML = DAYS.map(function (d, i) {
      return '<button type="button" role="tab" data-i="' + i + '" aria-selected="' + (i === st.cur) + '"' + (st.done[i] ? ' class="done"' : '') + '>Dia ' + NUM[i] + (st.done[i] ? ' ✓' : '') + '</button>';
    }).join('');
    $('cf-tabs').querySelectorAll('button').forEach(function (b) { b.onclick = function () { st.cur = +b.getAttribute('data-i'); show(); used('day'); }; });
  }
  function show() {
    var d = DAYS[st.cur];
    $('cf-title').textContent = 'Dia ' + NUM[st.cur] + ' de Chanucá: ' + d.t;
    $('cf-ideas').innerHTML = d.a.map(function (x, j) { return '<li><b>' + AGES[j] + '</b><span>' + x + '</span></li>'; }).join('');
    $('cf-done').textContent = st.done[st.cur] ? '✓ Fizemos! (desfazer)' : 'Fizemos hoje ✓';
    $('cf-done').className = 'btn ' + (st.done[st.cur] ? 'btn-line' : 'btn-gold');
    var plain = d.a.map(function (x, j) { return '• ' + AGES[j] + ': ' + x.replace(/<[^>]+>.*?<\/a>/g, '').replace(/<[^>]+>/g, '').trim(); }).join('\n');
    $('cf-wa').href = 'https://wa.me/?text=' + encodeURIComponent('Uma ideia para as férias de Chanucá – dia ' + NUM[st.cur] + ': ' + d.t + '\n' + plain + '\n\nUma ideia para cada dia, em casa e de graça:\n' + location.origin + '/kodesh/chanuka/chufsha/');
    var sh = '';
    if (first) {
      var dd = new Date(first.getFullYear(), first.getMonth(), first.getDate() + st.cur);
      sh = (dd.getDay() === 6 ? '🕯️ Este ano este dia cai em Shabat: escolha apenas o que é permitido em Shabat (nada de massinha, colagem, escrita, fotos ou gravações). ' : '') + 'Este ano: ' + dd.getDate() + '.' + (dd.getMonth() + 1) + '.';
    }
    $('cf-shabbat').textContent = sh;
    var n = Object.keys(st.done).filter(function (k) { return st.done[k]; }).length;
    $('cf-count').textContent = n ? 'Você já fez ' + n + ' de 8 dias' + (n === 8 ? ' – muito bem! 🎉' : '') : '';
    tabs();
  }
  $('cf-done').onclick = function () { st.done[st.cur] = st.done[st.cur] ? 0 : 1; save(); show(); if (st.done[st.cur]) used('done'); };
  $('cf-wa').addEventListener('click', function () { used('wa'); });
  $('cf-print').onclick = function () {
    $('cf-all').innerHTML = DAYS.map(function (d, i) {
      return '<div class="cf-p"><h3>Dia ' + NUM[i] + ': ' + d.t + '</h3><ul>' + d.a.map(function (x, j) { return '<li><b>' + AGES[j] + ':</b> ' + x.replace(/<a [^>]*>.*?<\/a>/g, '') + '</li>'; }).join('') + '</ul></div>';
    }).join('');
    used('print'); window.print();
  };

  // היום הנוכחי של חנוכה, אם אנחנו בתוך החג
  function today() {
    var H = window.hebcal; if (!H) return;
    var now = new Date(), hy = new H.HDate(now).getFullYear();
    var f = new H.HDate(25, H.months.KISLEV, hy).greg(), d = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(f.getFullYear(), f.getMonth(), f.getDate())) / 864e5);
    first = f;
    if (d >= 0 && d < 8) st.cur = d;
    show();
    if (d >= 0 && d < 8) return;
    else if (d < 0) $('cf-when').textContent = 'Primeiro dia de Chanucá este ano: ' + f.getDate() + '.' + (f.getMonth() + 1) + ' (a primeira vela é na noite anterior).';
  }
  show();
  (function wait(n) { if (window.hebcal) today(); else if (n < 40) setTimeout(function () { wait(n + 1); }, 120); })(0);
})();
