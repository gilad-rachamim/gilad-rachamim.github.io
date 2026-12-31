(function () {
  'use strict';
  var $ = function (r, s) { return r.querySelector(s); };
  var all = function (r, s) { return Array.prototype.slice.call(r.querySelectorAll(s)); };
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

  var BN = ['Kal', 'Nif\'al', 'Pi\'el', 'Hif\'il', 'Hitpa\'el'];
  var VERBS = {
    'Kal': 'lishmor (guardar) sh-m-r,likhtov (escrever) k-t-v,lilmod (estudar) l-m-d,likpotz (pular) k-f-tz,le\'ekhol (comer) a-kh-l,lishtot (beber) sh-t-h,liknot (comprar) k-n-h,lakum (levantar-se) k-v-m,lashir (cantar) sh-y-r,lashevet (sentar-se) y-sh-v,lada\'at (saber) y-d-a,lakachat (pegar) l-k-ch,latet (dar) n-t-n',
    'Nif\'al': 'lehikanes (entrar) k-n-s,lehishaver (quebrar) sh-v-r,lehizaher (ter cuidado) z-h-r,leheradem (adormecer) r-d-m,lehipagesh (encontrar-se) p-g-sh,lehilachem (lutar) l-ch-m,lehisha\'er (ficar) sh-a-r',
    'Pi\'el': 'ledaber (falar) d-b-r,lesaper (contar) s-p-r,leshalem (pagar) sh-l-m,levakesh (pedir) b-k-sh,levashel (cozinhar) b-sh-l,lenagen (tocar música) n-g-n,letayel (fazer trilha) t-y-l',
    'Hif\'il': 'lehargish (sentir) r-g-sh,lehadlik (acender) d-l-k,lehasbir (explicar) s-b-r,lehazmin (convidar) z-m-n,lehavi (trazer) b-v-a,lehakhin (preparar) k-v-n,lehagia (chegar) n-g-a,lehakir (conhecer alguém) n-k-r',
    'Hitpa\'el': 'lehitlabesh (vestir-se) l-b-sh,lehitpalel (rezar) p-l-l,lehitkasher (ligar) k-sh-r,lehistakel (olhar) s-k-l,lehishtamesh (usar) sh-m-sh,lehitzta\'er (lamentar-se) tz-a-r,lehizdaken (envelhecer) z-k-n'
  };
  var SHEM = [];
  BN.forEach(function (b) {
    VERBS[b].split(',').forEach(function (s) {
      var p = s.split(' ');
      SHEM.push({ q: p[0], a: b, o: BN, fixed: true, why: 'Binyan ' + b + ', raiz ' + p[1] });
    });
  });
  var Q = function (q, a, others, why) { return { q: q, a: a, o: [a].concat(others), why: why }; };
  var SMI = [
    Q('Como se torna definido "beit sefer" (escola)?', 'beit ha-sefer (a escola)', ['ha-beit sefer', 'ha-bayit ha-sefer'], 'O artigo definido ha- é acrescentado apenas ao segundo substantivo (somekh).'),
    Q('Como se torna definido "mekhonat kvisa" (máquina de lavar)?', 'mechonat ha-kvisah (a máquina de lavar)', ['ha-mechonat kvisah', 'ha-mekhonah kvisa'], 'O artigo definido ha- é acrescentado ao segundo substantivo (somekh).'),
    Q('Qual é o plural de "beit sefer" (escola)?', 'batei sefer (escolas)', ['batei sfarim', 'beit sfarim'], 'Apenas o primeiro substantivo (nismakh) vai para o plural.'),
    Q('Qual é o plural de "gan yeladim" (jardim de infância)?', 'ganei yeladim (jardins de infância)', ['ganim yeladim', 'gan yaldut'], 'O primeiro substantivo, "gan", vira "ganei".'),
    Q('Qual é o plural de "yom huledet" (aniversário)?', 'yemei huledet (aniversários)', ['yom huladot', 'yamim huledet'], '"Yom" é a palavra que vai para o plural.'),
    Q('Qual é o plural de "orekh din" (advogado)?', 'orchei din (advogados)', ['orekh dinim', 'orkhim din'], 'O primeiro substantivo, "orekh", vira "orkhei".'),
    Q('"Simlah" (vestido) + "Shabat" no estado construto (smikhut):', 'simlat Shabbat (vestido de Shabat)', ['simlah Shabat', 'simlah shel shabatit'], 'Um -ah final do primeiro substantivo muda para -at.'),
    Q('"Mishkafayim" (óculos) + "shemesh" (sol) no estado construto:', 'mishkefei shemesh (óculos de sol)', ['mishkafayim shemesh', 'mishkafim shemesh'], 'A terminação "-ayim" muda para "-ei".'),
    Q('Qual é o segundo substantivo (somekh) em "chadar sheinah" (quarto de dormir)?', 'Sono', ['cheder (quarto)', 'Não existe somekh'], 'O somekh é o segundo substantivo.'),
    Q('Qual é o primeiro substantivo (nismakh) em "gag ha-bayit" (o telhado da casa)?', 'gag (telhado)', ['Casa', 'Início'], 'O nismakh é o primeiro substantivo.'),
    Q('Que tipo de estado construto é "beito shel ha-nasi" (a casa do presidente)?', 'Duplo', ['Regular', 'Separado'], 'Tem um sufixo possessivo no primeiro substantivo e também "shel".'),
    Q('Que tipo de estado construto é "ha-bayit shel ha-nasi" (a casa do presidente)?', 'Separado', ['Duplo', 'Regular'], 'Dois substantivos com "shel" e sem sufixo possessivo.'),
    Q('Qual expressão não pode ser separada com "shel"?', 'beit cholim (hospital)', ['beit ha-talmid (a casa do aluno)', 'kise hamelech (a cadeira do rei)'], '"Beit cholim" (hospital) é um composto fixo.'),
    Q('Como você deixa definida a cadeia "memale makom sgan nasi" (vice-presidente em exercício)?', 'memale makom sgan ha-nasi', ['ha-memale makom sgan nasi', 'memale ha-makom sgan nasi'], 'Só a última palavra recebe o artigo definido.')
  ];
  var FOTO = [
    Q('O que entra na fotossíntese?', 'Água, dióxido de carbono e luz', ['Oxigênio e açúcar', 'Nitrogênio e luz'], 'Os reagentes são água e dióxido de carbono, e a energia vem da luz.'),
    Q('O que sai dela?', 'Açúcar e oxigênio', ['Dióxido de carbono e água', 'Nitrogênio'], 'Os produtos são glicose e oxigênio.'),
    Q('Onde na célula vegetal isso acontece?', 'No cloroplasto', ['No núcleo', 'Na parede celular'], 'É aí que está a clorofila.'),
    Q('De onde vem o oxigênio liberado?', 'Da água', ['Do dióxido de carbono', 'Do solo'], 'A água é quebrada na fase luminosa.'),
    Q('Qual cor a clorofila quase não absorve?', 'Verde', ['Vermelho', 'Azul'], 'Por isso as folhas parecem verdes.'),
    Q('O que é o ciclo de Calvin?', 'Fixação do carbono em açúcar', ['Quebra da água', 'Respiração das plantas'], 'É aqui que o dióxido de carbono é captado.'),
    Q('O que a fase luminosa produz para a etapa seguinte?', 'ATP e NADPH', ['Amido', 'Nitrogênio'], 'Eles carregam energia para a fixação do carbono.'),
    Q('O que os estômatos permitem?', 'A entrada de dióxido de carbono', ['A entrada apenas de luz', 'A saída de clorofila'], 'O carbono entra na folha por eles.')
  ];
  var BANK = { shem: SHEM, smichut: SMI, foto: FOTO };

  function quiz(root) {
    var bank = BANK[root.getAttribute('data-g105q')], order, i, ok, done, answered;
    var q = $(root, '[data-q]'), opts = $(root, '[data-opts]'), fb = $(root, '[data-msg]'), score = $(root, '[data-score]');
    function show() {
      if (i >= order.length) { order = shuffle(bank); i = 0; }
      var it = order[i];
      answered = false;
      q.textContent = it.q;
      fb.textContent = '';
      opts.textContent = '';
      (it.fixed ? it.o : shuffle(it.o)).forEach(function (o) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'g73-b'; b.textContent = o;
        b.addEventListener('click', function () {
          if (answered) return;
          answered = true; done++;
          var right = o === it.a;
          if (right) ok++;
          all(opts, 'button').forEach(function (x) { if (x.textContent === it.a) x.setAttribute('data-right', ''); });
          fb.textContent = (right ? 'Correto! ' : 'Não exatamente. A resposta: ' + it.a + '. ') + it.why;
          score.textContent = 'Com pontos vocálicos: ' + ok + ' de ' + done;
        });
        opts.appendChild(b);
      });
    }
    function reset() { order = shuffle(bank); i = 0; ok = 0; done = 0; score.textContent = ''; show(); }
    $(root, '[data-next]').addEventListener('click', function () { i++; show(); });
    $(root, '[data-reset]').addEventListener('click', reset);
    reset();
  }

  var STAGE = {
    all: ['Água, gás carbônico, luz', 'Cloroplasto', 'A energia luminosa se transforma em energia química no açúcar.', 'Açúcar, oxigênio'],
    light: ['Água, luz', 'Membrana do tilacoide', 'A água é quebrada, e a energia da luz fica armazenada em moléculas transportadoras de energia.', 'Oxigênio, ATP, NADPH'],
    calvin: ['Dióxido de carbono, ATP, NADPH', 'Ciclo de Calvin', 'O carbono é fixado com a ajuda da enzima RuBisCO, e o açúcar é formado.', 'Açúcar']
  };
  function foto(root) {
    var f = ['[data-in]', '[data-where]', '[data-what]', '[data-out]'];
    all(root, '[data-stage]').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = STAGE[b.getAttribute('data-stage')];
        all(root, '[data-stage]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        f.forEach(function (sel, n) { $(root, sel).textContent = s[n]; });
      });
    });
    $(root, '[data-print]').addEventListener('click', function () { window.print(); });
  }

  all(document, '[data-g105q]').forEach(quiz);
  all(document, '[data-g105f]').forEach(foto);
})();
