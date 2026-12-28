// הכנה לראיון עבודה: שאלות נפוצות + התשובות שלי + מה אני רוצה לשאול → דף אחד להדפסה (שלושה סגנונות) או לווטסאפ.
// נשמר בטלפון (localStorage).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('re-form'), card = $('re-card');
  if (!form || !card) return;
  var KEY = 'kelim-avoda-reayon', TOOL = 'avoda_reayon';
  var QS = [
    ['q1', 'Conte um pouco sobre você'],
    ['q2', 'Por que você quer trabalhar justamente aqui?'],
    ['q3', 'O que você fazia no seu último trabalho?'],
    ['q4', 'Quais são seus pontos fortes?'],
    ['q5', 'O que você tem mais dificuldade em fazer, e como lida com isso?'],
    ['q6', 'Conte uma vez em que você resolveu um problema no trabalho'],
    ['q7', 'Como você trabalha com outras pessoas e com um chefe?'],
    ['q8', 'Por que você deixou seu trabalho anterior?'],
    ['q9', 'Quando você pode começar, e em que horários?'],
    ['q10', 'Por que deveríamos escolher você?']
  ];
  var FIELDS = ['at', 'when', 'where', 'ask', 'bring'].concat(QS.map(function (q) { return q[0]; }));
  var EX = { demo: 1, theme: 'lavan', blank: 0, at: 'Centro logístico, vaga de almoxarife', when: 'Terça, 10:00', where: 'Zona industrial, 2.º andar. Perguntar por Sarit, de recursos humanos.',
    q1: 'Tenho 27 anos e moro em Ashkelon. Trabalhei três anos como entregador e dois em um armazém. Gosto de trabalho organizado e físico.',
    q2: 'Um amigo que trabalha aqui me contou que há organização e bom tratamento aos funcionários. Busco uma vaga estável, de longo prazo.',
    q3: 'Recebimento de mercadoria, inventário e organização do armazém. No último ano também treinei os funcionários novos.',
    q4: 'A responsabilidade e a precisão. Quando digo que vou, eu vou.',
    q5: 'Às vezes o muito barulho e a bagunça me pesam. Trabalho com uma lista e organizo o lugar para que tudo fique tranquilo e claro.',
    q6: 'Uma vez chegou um caminhão com um pedido errado. Parei tudo, revisei a nota fiscal e liguei para o fornecedor antes que a mercadoria entrasse.',
    q7: 'Bem. Eu escuto, pergunto quando algo não está claro e não me ofendo com uma observação.',
    q8: 'O armazém se mudou para outra cidade, e eu queria trabalhar perto de casa.',
    q9: 'Posso em duas semanas. Manhã e tarde, exceto as noites.',
    q10: 'Porque tenho exatamente essa experiência, e venho para trabalhar de longo prazo.',
    ask: 'Como é um dia normal nesta vaga?\nQuem será meu chefe direto?\nComo é o treinamento no início?\nQuando posso esperar uma resposta?',
    bring: 'Currículo impresso, licença de empilhadeira, carta de recomendação' };
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  var st;
  try { st = JSON.parse(localStorage.getItem(KEY) || 'null') || copy(EX); } catch (e) { st = copy(EX); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function v(k) { return String(st[k] || '').trim(); }
  function lines(k) { return v(k).split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how, theme: st.theme }); }
  $('re-qs').innerHTML = QS.map(function (q) {
    return '<div class="field"><label for="re-' + q[0] + '">' + q[1] + '</label><textarea id="re-' + q[0] + '" name="' + q[0] + '" maxlength="500"></textarea></div>';
  }).join('');
  var text = '';
  function draw() {
    $('re-demo').hidden = !st.demo;
    var th = st.theme || 'lavan';
    card.className = 'av-card t-' + th;
    [].forEach.call($('re-theme').children, function (b) { b.classList.toggle('on', b.getAttribute('data-t') === th); });
    var shown = QS.filter(function (q) { return v(q[0]) || st.blank; });
    var ask = lines('ask');
    var h = '<h3>Preparação para a entrevista</h3><p class="s2">' + esc(v('at') || 'Onde e para qual vaga') + '</p>' +
      ((v('when') || v('where')) ? '<p class="ct">' + [v('when'), v('where')].filter(Boolean).map(esc).join(' · ') + '</p>' : '');
    if (shown.length) h += '<h4>O que quero dizer</h4>' + shown.map(function (q) {
      return '<div class="qa"><b>' + q[1] + '</b><p class="ans' + (v(q[0]) ? '' : ' blank') + '">' + esc(v(q[0])) + '</p></div>';
    }).join('');
    if (ask.length) h += '<h4>O que quero perguntar</h4><ol>' + ask.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
    if (v('bring')) h += '<h4>O que levar</h4><p class="nt">' + esc(v('bring')) + '</p>';
    if (!shown.length && !ask.length) h += '<p class="s2">Preencha acima, e a folha é montada aqui.</p>';
    h += '<p class="ft">Respirar, sorrir e falar com as minhas palavras.</p>';
    card.innerHTML = h;
    text = '*Preparação para a entrevista*' + (v('at') ? '\n' + v('at') : '') + (v('when') ? '\n' + v('when') : '') + (v('where') ? '\n' + v('where') : '') +
      QS.filter(function (q) { return v(q[0]); }).map(function (q) { return '\n\n*' + q[1] + '*\n' + v(q[0]); }).join('') +
      (ask.length ? '\n\n*O que quero perguntar*\n' + ask.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n') : '') +
      (v('bring') ? '\n\n*O que levar*\n' + v('bring') : '');
    $('re-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
  }
  function fill() { FIELDS.forEach(function (k) { form.querySelector('[name=' + k + ']').value = st[k] || ''; }); $('re-blank').checked = !!st.blank; }
  form.addEventListener('input', function (e) {
    if (e.target.id === 're-blank') { st.blank = e.target.checked ? 1 : 0; save(); draw(); return; }
    FIELDS.forEach(function (k) { st[k] = form.querySelector('[name=' + k + ']').value; });
    st.demo = 0; save(); draw();
  });
  $('re-theme').addEventListener('click', function (e) {
    var b = e.target.closest('[data-t]'); if (!b) return;
    st.theme = b.getAttribute('data-t'); save(); draw();
  });
  function clear() { st = { demo: 0, theme: st.theme, blank: 1 }; save(); fill(); draw(); }
  $('re-clear').addEventListener('click', clear);
  $('re-new').addEventListener('click', function () { if (st.demo || confirm('Apagar a folha inteira?')) clear(); });
  $('re-print').addEventListener('click', function () { used('print'); window.print(); });
  $('re-wa').addEventListener('click', function () { used('wa'); });
  fill(); draw();
})();
