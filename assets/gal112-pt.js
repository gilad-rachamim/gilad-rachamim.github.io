/* גל 112: שלד רפלקציה, מילים רנדומליות, תשובות לאות בארץ עיר */
(function () {
  function q(r, s) { return r.querySelector(s); }
  function copy(text, st) {
    var ok = function () { st.textContent = 'Copiado.'; }, no = function () { st.textContent = 'Copiar não funcionou. Selecione o texto e copie manualmente.'; };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, no); else no();
  }

  function ref(r) {
    var ids = ['what', 'feel', 'learn', 'next'], out = q(r, '[data-out]'), st = q(r, '[data-status]');
    var EX = ['Dei uma aula sobre frações e, depois de quinze minutos, a turma começou a conversar', 'Fiquei estressado e levantei a voz', 'Falei sozinho por tempo demais, e o barulho era sinal de que tinham perdido o fio da meada', 'Vou dividir a explicação em duas partes e acrescentar um exercício em duplas'];
    function end(t) { return /[.!?]$/.test(t) ? t : t + '.'; }
    function make() {
      var v = ids.map(function (i) { return q(r, '#g112-' + i).value.trim(); });
      if (!v[0]) { st.textContent = 'Escreva pelo menos o que aconteceu.'; return; }
      var kind = q(r, '#g112-kind').value;
      out.value = 'Reflexão: ' + kind + '\n\n' +
        'Descrição\nO momento em que escolhi focar: ' + end(v[0]) + '\n\n' +
        'Reação\nNaquele momento: ' + end(v[1] || '(o que senti e o que pensei)') + '\n\n' +
        'Análise\nOlhando para trás, eu entendo' + (v[2] ? ': ' + end(v[2]) : ' que... (Por que aconteceu? O que isso me ensina sobre mim mesmo?)') + '\n\n' +
        'Próximos passos\nDa próxima vez: ' + end(v[3] || '(uma decisão que você pode colocar em prática)');
      st.textContent = 'O esboço está pronto. Edite com suas próprias palavras e amplie a análise.';
    }
    q(r, '[data-make]').addEventListener('click', make);
    q(r, '[data-example]').addEventListener('click', function () { ids.forEach(function (i, n) { q(r, '#g112-' + i).value = EX[n]; }); make(); });
    q(r, '[data-g112-copy]').addEventListener('click', function () { if (out.value) copy(out.value, st); else st.textContent = 'Primeiro monte um esboço.'; });
  }

  var W = {
    chai: 'cachorro,gato,elefante,girafa,leão,tigre,lobo,raposa,urso,macaco,tartaruga,coelho,cavalo,burro,vaca,ovelha,cabra,galo,pato,coruja,papagaio,pomba,águia,pinguim,golfinho,baleia,tubarão,crocodilo,sapo,cobra,borboleta,abelha,formiga,ouriço,esquilo,canguru,zebra,camelo',
    chefetz: 'cadeira,mesa,cama,lâmpada,chave,escada,guarda-chuva,relógio,livro,caderno,lápis,tesoura,martelo,prego,pincel,toalha,xícara,prato,garfo,colher,panela,frigideira,bolsa,chapéu,sapato,óculos,balão,bola,violão,tambor,espelho,janela,porta,tapete,travesseiro,cobertor,balde,corda',
    ochel: 'pão,pita,arroz,sopa,salada,ovo,queijo,iogurte,bolo,biscoito,chocolate,sorvete,melancia,melão,maçã,banana,laranja,uva,morango,romã,figo,tâmara,pepino,tomate,cenoura,cebola,milho,falafel,homus,tahine,geleia,mel,macarrão,panqueca',
    makom: 'escola,biblioteca,mercado,mercearia,playground,sinagoga,hospital,estação de trem,aeroporto,praia,floresta,deserto,montanha,rio,lago,caverna,museu,zoológico,piscina,padaria,loja de brinquedos,correio,banco,fazenda,farol,palácio,ponte,parque,cozinha,sótão',
    miktzoa: 'professor,médico,enfermeiro,carpinteiro,padeiro,chef,piloto,motorista de ônibus,bombeiro,policial,fazendeiro,jardineiro,pintor,fotógrafo,cantor,engenheiro,arquiteto,eletricista,encanador,barbeiro,costureira,pescador,marinheiro,veterinário,bibliotecário,carteiro,construtor,relojoeiro,farmacêutico,salva-vidas',
    peula: 'correr, pular, nadar, dançar, cantar, desenhar, cozinhar, assar, dormir, acordar, rir, chorar, assobiar, bater palmas, escalar, engatinhar, recortar, colar, lavar, varrer, ler, escrever, tirar uma foto, tocar música, pescar, plantar, regar, descascar, encher, vestir-se, empurrar, puxar',
    tchuna: 'paciente, corajoso, generoso, trabalhador, honesto, modesto, feliz, calmo, curioso, cuidadoso, organizado, criativo, educado, leal, sábio, rápido, gentil, responsável, bom ouvinte, otimista, tímido, teimoso, engraçado, sério, ousado, atencioso, grato, tranquilo'
  };
  function words(r) {
    var decks = {}, last = [], list = q(r, '[data-list]'), st = q(r, '[data-status]');
    function pool(c) { return c === 'all' ? Object.keys(W).map(function (k) { return W[k]; }).join(',').split(',') : W[c].split(','); }
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    q(r, '[data-gen]').addEventListener('click', function () {
      var c = q(r, '#g112-cat').value, n = +q(r, '#g112-n').value;
      last = [];
      while (last.length < n) {
        if (!decks[c] || !decks[c].length) decks[c] = shuffle(pool(c).filter(function (w) { return last.indexOf(w) < 0; }));
        last.push(decks[c].pop());
      }
      list.textContent = '';
      last.forEach(function (w) { var li = document.createElement('li'); li.textContent = w; list.appendChild(li); });
      st.textContent = 'Palavras sorteadas: ' + last.length + '. Restam nesta rodada: ' + decks[c].length + '.';
    });
    q(r, '[data-g112-copy]').addEventListener('click', function () { copy([].map.call(list.children, function (li) { return li.textContent; }).join(', '), st); });
    q(r, '[data-g112-print]').addEventListener('click', function () { window.print(); });
  }

  function eretz(r) {
    var box = q(r, '[data-ansbox]'), shown = '';
    new MutationObserver(function () { if (q(r, '[data-letter]').textContent !== shown) box.textContent = ''; }).observe(q(r, '[data-letter]'), { childList: true, characterData: true, subtree: true });
    q(r, '[data-ans]').addEventListener('click', function () {
      var l = q(r, '[data-letter]').textContent.trim();
      shown = l;
      if (l === '?') { box.textContent = 'Primeiro sorteie uma letra.'; return; }
      box.textContent = 'Carregando...';
      fetch('/kelim/chashiva/eretz-ir/tshuvot/').then(function (x) { return x.text(); }).then(function (t) {
        var row = new DOMParser().parseFromString(t, 'text/html').querySelector('[data-row="' + l + '"]');
        if (!row) throw 0;
        box.innerHTML = row.innerHTML;
      }).catch(function () { box.textContent = 'Não conseguimos carregar. As respostas estão na página de respostas do Eretz Ir (jogo de categorias).'; });
    });
  }

  function start() {
    [].forEach.call(document.querySelectorAll('[data-g112="ref"]'), ref);
    [].forEach.call(document.querySelectorAll('[data-g112="words"]'), words);
    [].forEach.call(document.querySelectorAll('[data-g5="eretz"]'), eretz);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
