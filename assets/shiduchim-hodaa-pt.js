// הודעה ראשונה (/kelim/shiduchim/hodaa-rishona/): 3 נוסחים לפי 3 דברים מהכרטיס ו-2 על עצמי, ו"איך אומרים לא בכבוד".
// תבניות בלבד, בדפדפן. שום טקסט לא נשלח לשרת.
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_hodaa', { how: how }); }
  var st = { to: 'f', me: 'm', variant: 0, no: 'f' };
  function v(id) { return $(id).value.trim().replace(/[.!?,]+$/, ''); }
  function g(who, m, f) { return who === 'f' ? f : m; }
  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]; }

  function build() {
    var name = v('sm-name'), things = [v('sm-a'), v('sm-b'), v('sm-c')].filter(Boolean), mine = [v('sm-d'), v('sm-e')].filter(Boolean), myName = v('sm-my');
    if (!things.length) return null;
    var T = st.to, M = st.me, first = things[0], all = list(things), me = list(mine), n = st.variant % 3;
    var hi = name ? 'Olá ' + name : 'Olá', sign = myName ? '\n' + myName : '';
    var q = g(T, ['O que mais chama a sua atenção nisso?', 'Como você começou com isso?', 'Você tem alguma boa história sobre isso?'], ['O que mais chama a sua atenção nisso?', 'Como você começou com isso?', 'Você tem alguma boa história sobre isso?'])[n];
    var warm = [
      hi + '.\nLi seu cartão, e o que vi sobre isso: ' + first + ' me tocou.' + (me ? '\nUm pouco sobre mim: ' + me + '.' : '') + '\nSeria um prazer nos conhecermos, se para você também fizer sentido. ' + q + sign,
      hi + ' :)\nUm detalhe do seu cartão me fez sorrir, em especial: ' + first + '.' + (me ? '\nDa minha parte: ' + me + '.' : '') + '\nVocê gostaria que nos conhecêssemos? ' + q + sign,
      hi + ', tenha uma boa semana.\nO que li sobre você me tocou, em especial: ' + '"' + first + '".' + (me ? '\nEm resumo sobre mim: ' + me + '.' : '') + '\nSe para você também fizer sentido, ' + g(T, 'seria um prazer lê-lo', 'seria um prazer lê-la') + '. ' + q + sign
    ][n];
    var light = [
      hi + '! Vi: ' + first + ', e achei que tinha que perguntar: ' + q + (me ? '\n(em troca, eu conto sobre: ' + me + ')' : '') + sign,
      hi + ', uma pergunta importante para começar: ' + first + ': paixão de toda a vida ou descoberta recente?' + (me ? '\nO meu é: ' + me + '.' : '') + sign,
      hi + '! Temos do que falar: ' + all + '.' + (me ? '\nE ' + g(M, 'agrego', 'agrego') + ' à lista: ' + me + '.' : '') + '\nPor onde começamos?' + sign
    ][n];
    var direct = [
      hi + ', ' + (myName ? 'meu nome é ' + myName + '. ' : '') + 'li seu cartão e ' + g(M, 'eu gostaria', 'eu gostaria') + ' conhecê-lo com vistas a uma relação séria.\nO que me chamou a atenção: ' + all + '.' + (me ? '\nSobre mim: ' + me + '.' : '') + '\nVocê concorda em conversar?',
      hi + '. Escrevo porque vi um caminho em comum: ' + all + '.' + (me ? '\nEm resumo sobre mim: ' + me + '.' : '') + '\nSe você concordar, podemos começar com uma ligação curta esta semana.' + sign,
      hi + ', gostaria de conhecê-lo. Reparei em: ' + all + '.' + (me ? '\nDa minha parte: ' + me + '.' : '') + '\n' + g(T, 'Diga-me', 'Diga-me') + ' se para você fizer sentido; se não, sem problema, e que tudo vá muito bem.' + sign
    ][n];
    return [['cálido', warm], ['ligero', light], ['directo', direct]];
  }

  function card(title, text, how) {
    var d = document.createElement('div'); d.className = 'sh-msgcard';
    var h = document.createElement('h3'); h.textContent = title; var p = document.createElement('p'); p.textContent = text;
    var row = document.createElement('div'); row.className = 'sh-row';
    var c = document.createElement('button'); c.type = 'button'; c.className = 'btn btn-line btn-sm'; c.textContent = 'Copiar';
    c.onclick = function () {
      (navigator.clipboard ? navigator.clipboard.writeText(p.textContent) : Promise.reject()).then(function () { c.textContent = 'Copiado ✓'; setTimeout(function () { c.textContent = 'Copiar'; }, 2000); }).catch(function () { window.prompt('Copie isto:', p.textContent); });
      used(how);
    };
    row.appendChild(c); d.appendChild(h); d.appendChild(p); d.appendChild(row); return d;
  }
  function show() {
    var box = $('sm-out'), r = build(); box.textContent = '';
    if (!r) { var p = document.createElement('p'); p.className = 'sh-msg'; p.textContent = 'Anote pelo menos uma coisa que consta no cartão.'; box.appendChild(p); return; }
    r.forEach(function (x) { box.appendChild(card('Estilo ' + x[0], x[1], 'copy')); });
  }

  var NOS = [
    ['Depois de uma ligação ou mensagens', function (t, m) { return 'Olá, obrigado por ' + 'a conversa e pela sua sinceridade. Pensei bem e sinto que não é o caminho certo para mim. ' + g(t, 'Você é uma boa pessoa', 'Você é uma boa pessoa') + ', e desejo que muito em breve você encontre seu zivug.'; }],
    ['Depois de um encontro', function (t, m) { return 'Olá, obrigado pelo encontro e pelo seu tempo. Foi bom conhecê-lo, mas não senti a conexão que procuro, então prefiro não continuar. Muito sucesso e boas notícias.'; }],
    ['Quando não há interesse desde o início', function (t, m) { return 'Olá, obrigado pela sua mensagem, não é algo que se dê por certo. Não acho que possa dar certo, e ' + g(m, 'prefiero', 'prefiero') + ' é melhor dizer isso com sinceridade em vez de deixar' + g(t, '-lo esperando', '-la esperando') + '. Desejo tudo de bom!'; }],
    ['Encerrar um relacionamento que já durou um tempo', function (t, m) { return 'Olá, para mim é importante ser ' + g(m, 'honesto', 'honesta') + ' com você. Apesar dos bons momentos, tomei a decisão de encerrar. Não é fácil escrever isso. Obrigado por tudo o que você trouxe, e ' + g(t, 'você merece', 'você merece') + ' uma relação plena. Se quiser conversar sobre isso uma vez, ' + 'estou aqui para isso.'; }]
  ];
  function showNo() {
    var box = $('sm-no-out'); box.textContent = '';
    NOS.forEach(function (x) {
      var text = x[1](st.no, st.no === 'f' ? 'm' : 'f');
      if (st.no === 'f') text = text.replace('Se quiser conversar sobre isso', 'Se quiser conversar sobre isso');
      box.appendChild(card(x[0], text, 'copy_no'));
    });
  }

  function chips(id, key, then) {
    $(id).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      Array.prototype.forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      st[key] = b.value;
      if (key === 'to') st.me = b.value === 'f' ? 'm' : 'f';
      then();
    });
  }
  chips('sm-to', 'to', show); chips('sm-no', 'no', showNo);
  $('sm-form').addEventListener('submit', function (e) { e.preventDefault(); show(); used('build'); $('sm-out').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  $('sm-more').addEventListener('click', function () { st.variant++; show(); used('variant'); });
  // הדוגמה מוחלפת בלחיצה הראשונה על שדה
  var cleared = false;
  $('sm-form').addEventListener('focusin', function (e) {
    if (cleared || e.target.tagName !== 'INPUT') return; cleared = true;
    Array.prototype.forEach.call(this.querySelectorAll('input'), function (i) { i.placeholder = i.value; i.value = ''; });
  });
  show(); showNo();
})();
