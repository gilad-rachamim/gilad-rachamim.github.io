(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var box = $('ty-list');
  if (!box) return;
  var KEY = 'kelim-tiyulim-tziyud-es', TOOL = 'tiyulim_tziyud';
  var TYPES = [['yom', 'Passeio de um dia'], ['laila', 'Noite ao ar livre'], ['tzimer', 'Cabana ou hotel'], ['chul', 'Exterior'], ['yeladim', 'Com crianças']];
  var LISTS = {
    base: [['Sempre', [
      ['mayim', 'Água, pelo menos 3 litros por pessoa', 'mais no verão'], ['kova', 'Chapéu e protetor solar'], ['naalayim', 'Sapatos confortáveis e fechados'],
      ['telefon', 'Celular carregado e bateria externa'], ['mapa', 'Mapa ou rota salva no celular', 'nem sempre há sinal'], ['ezra', 'Kit pequeno de primeiros socorros'],
      ['trufot', 'Medicamentos de uso habitual', 'mesmo para um só dia'], ['ochel', 'Comida e lanches'], ['sakit', 'Saco para o lixo', 'deixe o local limpo'],
      ['tfila', 'Tefilat HaDérej (oração do viajante)', 'no bolso ou no celular']]]],
    yom: [['Passeio de um dia', [
      ['tik', 'Mochila pequena'], ['magvonim', 'Lenços umedecidos e lenços de papel'], ['bgadim', 'Camiseta de reserva'], ['mishkafei', 'Óculos de sol'],
      ['dmei', 'Moedas para o estacionamento ou a entrada'], ['mayim2', 'Roupa de banho e toalha', 'se houver água no percurso']]]],
    laila: [['Noite ao ar livre', [
      ['ohel', 'Barraca e estacas'], ['sakshina', 'Saco de dormir e colchonete'], ['panas', 'Lanterna de cabeça e pilhas'], ['chamim', 'Roupa quente para a noite', 'mesmo no verão, a noite é fria'],
      ['gaz', 'Fogareiro, gás e isqueiro'], ['sir', 'Panela, louça e talheres'], ['kafe', 'Café, chá e açúcar'], ['tzidanit', 'Caixa térmica e gelo'],
      ['kisot', 'Cadeiras dobráveis'], ['chevel', 'Corda e prendedores de roupa'], ['niyar', 'Papel higiênico e pá pequena']]]],
    tzimer: [['Cabana ou hotel', [
      ['ishur', 'Confirmação da reserva e telefone do local'], ['mitanim', 'Carregadores de todos os aparelhos'], ['bgadim2', 'Roupa para cada dia e uma muda extra'],
      ['pijama', 'Pijama e roupa de banho para o jacuzzi'], ['hygiena', 'Escova de dentes e nécessaire'], ['ochel2', 'Compras para a manhã', 'se não incluir café da manhã'],
      ['shabat', 'Para Shabat: velas, vinho, chalot e placa aquecedora', 'verifique o que há no local']]]],
    chul: [['Exterior', [
      ['darkon', 'Passaporte válido', 'confira a data de validade com meses de antecedência'], ['kartis', 'Passagens aéreas e confirmações de hotel, no celular e impressas'], ['bituach', 'Seguro de viagem'],
      ['matbea', 'Moeda local e cartão de crédito'], ['mataem', 'Adaptador de tomada'], ['sim', 'Plano de internet ou chip local'],
      ['trufot2', 'Medicamentos de uso diário e receita em inglês'], ['kasher', 'Comida kosher para os primeiros dias', 'e descubra com antecedência onde encontrá-la'],
      ['tzilum', 'Foto do passaporte no celular e no e-mail']]]],
    yeladim: [['Com crianças', [
      ['bgadimy', 'Roupa reserva para cada criança'], ['chatifimy', 'Lanches e bebida para cada criança'], ['mischakim', 'Jogo ou livro para o caminho'],
      ['agala', 'Carrinho ou porta-bebê'], ['chitulim', 'Fraldas e lenços umedecidos'], ['shem', 'Papel com o telefone dos pais no bolso da criança'],
      ['kova2', 'Um chapéu para cada criança'], ['tikenot', 'Curativos e creme para picadas']]]]
  };
  var st = null;
  try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (!st || !st.types) st = { demo: 1, title: 'Acampamento no Golã com a família Levy', types: ['laila', 'yeladim'], on: { mayim: 1, kova: 1, telefon: 1, ohel: 1, sakshina: 1, panas: 1, bgadimy: 1 }, mine: [{ id: 'm1', name: 'Churrasqueira e carvão' }, { id: 'm2', name: 'Violão' }] };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }
  function undemo() { if (st.demo) { st.demo = 0; $('ty-demo').hidden = true; } }
  function groups() {
    var g = [];
    ['base'].concat(TYPES.map(function (t) { return t[0]; }).filter(function (k) { return st.types.indexOf(k) > -1; })).forEach(function (k) {
      LISTS[k].forEach(function (x) { g.push([x[0], x[1].map(function (i) { return { id: i[0], name: i[1], note: i[2] || '' }; })]); });
    });
    if (st.mine.length) g.push(['Minhas coisas', st.mine.map(function (m) { return { id: m.id, name: m.name, note: '', mine: 1 }; })]);
    return g;
  }
  function li(i) {
    return '<li><label><input type="checkbox" data-id="' + i.id + '"' + (st.on[i.id] ? ' checked' : '') + '><span>' + esc(i.name) + (i.note ? '<small>' + esc(i.note) + '</small>' : '') + '</span>' +
      (i.mine ? '<button class="x" type="button" data-del="' + i.id + '" aria-label="Excluir">×</button>' : '<i></i>') + '</label></li>';
  }
  function draw() {
    $('ty-demo').hidden = !st.demo;
    [].forEach.call($('ty-types').children, function (b) { b.classList.toggle('on', st.types.indexOf(b.getAttribute('data-k')) > -1); });
    var gs = groups();
    box.innerHTML = gs.map(function (g) {
      var n = g[1].filter(function (i) { return st.on[i.id]; }).length;
      return '<div class="ty-grp"><h2>' + esc(g[0]) + ' <small>' + n + '/' + g[1].length + '</small></h2><ul class="ty-ck">' + g[1].map(li).join('') + '</ul></div>';
    }).join('');
    var it = gs.reduce(function (a, g) { return a.concat(g[1]); }, []), n = it.filter(function (i) { return st.on[i.id]; }).length;
    $('ty-bar').style.width = (it.length ? n / it.length * 100 : 0) + '%';
    $('ty-txt').textContent = n === it.length && n ? 'Tudo pronto ✓ Boa viagem!' : n + ' de ' + it.length + ' na mochila';
    var title = st.title || 'Lista de bagagem de viagem', link = '\n\n' + location.origin + location.pathname;
    var miss = gs.map(function (g) { var m = g[1].filter(function (i) { return !st.on[i.id]; }); return m.length ? '*' + g[0] + '*\n' + m.map(function (i) { return '▫️ ' + i.name; }).join('\n') : ''; }).filter(Boolean).join('\n\n');
    var full = gs.map(function (g) { return '*' + g[0] + '*\n' + g[1].map(function (i) { return (st.on[i.id] ? '✅ ' : '▫️ ') + i.name; }).join('\n'); }).join('\n\n');
    $('ty-wa-miss').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(miss ? 'O que ainda falta (' + title + '):\n\n' + miss + link : title + ': tudo pronto ✓ Boa viagem!' + link);
    $('ty-wa-all').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent('*' + title + '*\n\n' + full + '\n\nMarque no celular o que já está pronto:' + link);
  }
  $('ty-types').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var k = b.getAttribute('data-k'), i = st.types.indexOf(k);
    if (i > -1) st.types.splice(i, 1); else st.types.push(k);
    undemo(); save(); draw(); used('type');
  });
  $('ty-title').addEventListener('input', function () { st.title = this.value.trim(); undemo(); save(); draw(); });
  box.addEventListener('change', function (e) {
    var id = e.target.getAttribute('data-id'); if (!id) return;
    if (e.target.checked) st.on[id] = 1; else delete st.on[id];
    undemo(); save(); draw();
    if (!checked) { checked = 1; used('check'); }
  });
  var checked = 0;
  box.addEventListener('click', function (e) {
    var d = e.target.closest('[data-del]'); if (!d) return;
    e.preventDefault();
    var id = d.getAttribute('data-del');
    st.mine = st.mine.filter(function (m) { return m.id !== id; }); delete st.on[id]; save(); draw();
  });
  $('ty-add').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('ty-new').value.trim(); if (!v) return;
    st.mine.push({ id: 'm' + Date.now(), name: v }); $('ty-new').value = ''; undemo(); save(); draw(); used('add');
  });
  $('ty-reset').addEventListener('click', function () { if (confirm('Desmarcar tudo para a próxima viagem? Os itens adicionados são mantidos.')) { st.on = {}; save(); draw(); } });
  $('ty-demo-x').addEventListener('click', function () { st = { demo: 0, title: '', types: ['yom'], on: {}, mine: [] }; save(); $('ty-title').value = ''; draw(); });
  ['ty-wa-miss', 'ty-wa-all'].forEach(function (id) { $(id).addEventListener('click', function () { used('wa'); }); });
  $('ty-title').value = st.title || '';
  draw();
})();
