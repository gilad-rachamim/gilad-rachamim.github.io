// הכנה לוועדה: טופס → דף אחד להדפסה (שלושה סגנונות) או לווטסאפ. נשמר בטלפון (localStorage).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('va-form'), card = $('va-card');
  if (!form || !card) return;
  var KEY = 'kelim-shikum-vaada', TOOL = 'shikum_vaada';
  var F = [['what', ''], ['name', ''], ['sheina', 'Sono'], ['avoda', 'Trabalho ou estudos'], ['bait', 'Em casa e na família'], ['yetzia', 'Sair de casa, dirigir, lugares movimentados'],
    ['rikuz', 'Concentração e memória'], ['guf', 'Corpo e dores'], ['yom', 'Um dia normal meu'], ['ozer', 'O que e quem me ajuda'], ['q', 'Perguntas para fazer'], ['lehavi', 'O que levei']];
  var HARD = ['sheina', 'avoda', 'bait', 'yetzia', 'rikuz', 'guf'];
  // בכניסה הראשונה: דוגמה מלאה, כדי שיהיה ברור איך הדף נראה. מוחקים וכותבים במקום.
  var EX = { demo: 1, theme: 'lavan', what: 'Comissão médica, segunda 9:00', name: '',
    sheina: 'Acordo três ou quatro vezes por noite. Quase todas as manhãs acordo cansado.',
    avoda: 'Tenho dificuldade em aguentar uma jornada completa de trabalho. Depois de duas horas preciso de um descanso longo.',
    bait: 'Um barulho forte me assusta. Às vezes perco a paciência com as crianças e depois me arrependo.',
    yetzia: 'Evito shoppings e eventos grandes. Só dirijo por caminhos que conheço.',
    rikuz: 'Esqueço compromissos se não anoto. Tenho dificuldade de ler uma carta longa até o fim.',
    guf: 'Dor nas costas depois de mais de uma hora sentado.',
    yom: 'Levanto depois de uma noite ruim, tento trabalhar algumas horas e volto para casa para descansar. À noite não tenho forças para sair.',
    ozer: 'Um tratamento por semana. Uma caminhada de manhã. Um familiar me lembra dos compromissos.',
    q: 'Qual é o próximo passo depois da comissão e quando chegará a resposta?\nPosso receber a decisão por escrito?\nA quem recorrer se houver dúvidas sobre a decisão?',
    lehavi: 'A intimação, as cartas dos médicos, a lista de medicamentos' };
  var st = {};
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); st = sv || JSON.parse(JSON.stringify(EX)); } catch (e) { st = JSON.parse(JSON.stringify(EX)); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function v(k) { return String(st[k] || '').trim(); }
  function lines(k) { return v(k).split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  var text = '';
  function draw() {
    $('va-demo').hidden = !st.demo;
    card.className = 'sk-card t-' + (st.theme || 'lavan');
    [].forEach.call($('va-theme').children, function (b) { b.classList.toggle('on', b.getAttribute('data-t') === (st.theme || 'lavan')); });
    var title = 'Preparação para a comissão' + (v('name') ? ' – ' + v('name') : '');
    var hard = HARD.filter(function (k) { return v(k); });
    var rest = F.slice(8).filter(function (f) { return v(f[0]); });
    var html = '<h3>' + esc(title) + '</h3><p class="s2">' + (v('what') ? esc(v('what')) : 'O que é importante para mim contar e perguntar') + '</p>';
    if (hard.length) html += '<h4>O que me custa no dia a dia</h4><ul>' + hard.map(function (k) { var f = F.filter(function (x) { return x[0] === k; })[0]; return '<li><b>' + f[1] + ':</b> ' + esc(v(k)) + '</li>'; }).join('') + '</ul>';
    html += rest.map(function (f) {
      if (f[0] === 'q') return '<h4>' + f[1] + '</h4><ol>' + lines('q').map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
      return '<h4>' + f[1] + '</h4><p class="nt">' + esc(v(f[0])) + '</p>';
    }).join('');
    if (!hard.length && !rest.length) html += '<p class="s2">Preencha acima e a folha será montada aqui.</p>';
    html += '<p class="ft">Escrevi isto em casa, para não esquecer nada na comissão.</p>';
    card.innerHTML = html;
    text = title + (v('what') ? '\n' + v('what') : '') +
      (hard.length ? '\n\n*O que me custa no dia a dia*\n' + hard.map(function (k) { var f = F.filter(function (x) { return x[0] === k; })[0]; return '▫️ ' + f[1] + ': ' + v(k); }).join('\n') : '') +
      rest.map(function (f) { return '\n\n*' + f[1] + '*\n' + (f[0] === 'q' ? lines('q').map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n') : v(f[0])); }).join('');
    $('va-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
  }
  function fill() { F.forEach(function (f) { form.querySelector('[name=' + f[0] + ']').value = st[f[0]] || ''; }); }
  form.addEventListener('input', function () {
    F.forEach(function (f) { st[f[0]] = form.querySelector('[name=' + f[0] + ']').value; });
    st.demo = 0; save(); draw();
  });
  $('va-theme').addEventListener('click', function (e) {
    var b = e.target.closest('[data-t]'); if (!b) return;
    st.theme = b.getAttribute('data-t'); save(); draw();
  });
  function clear() { var t = st.theme; st = { demo: 0, theme: t }; save(); fill(); draw(); }
  $('va-clear').addEventListener('click', clear);
  $('va-new').addEventListener('click', function () { if (st.demo || confirm('Apagar a folha inteira?')) clear(); });
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how, theme: st.theme }); }
  $('va-print').addEventListener('click', function () { used('print'); window.print(); });
  $('va-wa').addEventListener('click', function () { used('wa'); });
  fill(); draw();
})();
