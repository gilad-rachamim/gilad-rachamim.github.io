/* גל 47, קבוצה b: ברכה לשנה טובה, החלמה מהירה, ברכה למורה. כל הנוסחים מקוריים.
   [זכר|נקבה|רבים] ו-~x מתחלפים לפי הפנייה שנבחרה. */
(function () {
  'use strict';

  var MACRO = {
    l: '[você|você|vocês]', o: '[você|você|vocês]', sh: '[seu|seu|seus]', el: '[você|você|vocês]',
    im: '[você|você|vocês]', al: '[você|você|vocês]', a: '[você|você|vocês]', z: '[que você mereça|que você mereça|que vocês mereçam]',
    h: '[seja|seja|sejam]', r: '[veja|veja|vejam]', y: '[querido|querida|queridos]'
  };
  var ORDER = ['sh', 'el', 'im', 'al', 'l', 'o', 'a', 'z', 'h', 'r', 'y'];
  var IDX = { m: 0, f: 1, p: 2 };

  function fill(text, g) {
    ORDER.forEach(function (k) { text = text.split('~' + k).join(MACRO[k]); });
    return text.replace(/\[([^\]|]*)\|([^\]|]*)\|([^\]|]*)\]/g, function (all, m, f, p) {
      return [m, f, p][IDX[g]];
    });
  }

  /* כל קטגוריה: [מפתח, שם, פנייה ברשימה, נוסחים] */
  var DATA = {
    shana: [
      ['ktzara', 'Curta', 'm', [
        'Shanah tovah, um ano bom e doce! Que ~l tenha bondade em casa, no seu coração e pelo caminho.',
        'Que você seja inscrito e selado para um ano bom, com saúde e alegria todos os dias.',
        'Que ~l tenha um ano de luz, contentamento e boas notícias.',
        'Shaná Tová! Menos preocupações, mais sorrisos e muita ajuda do Céu.',
        'Ketivah vachatimah tovah, que você seja inscrito e selado para o bem. Que todo bom desejo de ~sh se realize.',
        'Mel na maçã, alegria no seu rosto e um ano doce para ~l.',
        'Um ano novo, uma página limpa. Que ela se encha apenas de boas notícias para ~l.',
        'Feliz Rosh Hashaná! Que só ouçamos coisas boas uns dos outros.'
      ]],
      ['mishpacha', 'Família', 'p', [
        'Shanah tovah! Que a casa de ~sh se encha de risos, cheiro de chalá e paz entre todos.',
        'Ao começar o ano, quero desejar a ~l uma mesa cheia, convidados felizes e filhos que cresçam com tranquilidade.',
        'Que o Santo, bendito seja Ele, cuide de todos na sua casa, na saída e na volta.',
        'Que você seja inscrito para um ano bom. Que ~l tenha força para criar sua família, paciência para ouvir e tempo para sentar juntos.',
        'Que você seja abençoado com um ano em que cada festa seja em família e cada Shabat seja um verdadeiro descanso.',
        'Desejamos de todo o coração um sustento abundante, saúde forte e ocasiões alegres em breve.',
        'Que este ano traga para ~l muitos motivos para erguer um copo e dizer obrigado.'
      ]],
      ['horim', 'Para Pais', 'p', [
        'Queridos mamãe e papai, Shaná Tová. Tudo o que aprendemos sobre dar aprendemos com vocês, e que sejam abençoados por isso.',
        'Que vocês tenham um ano de descanso depois de tudo o que fizeram, e de nachat de todos os seus filhos e netos.',
        'Um ano bom e doce para nossos pais: saúde, vida longa e dias bons e agradáveis.',
        'Obrigado pelo ano que passou. Oramos para que o próximo seja ainda mais fácil e feliz.',
        'Que a casa em que crescemos continue sendo um lugar acolhedor, para onde todos queremos voltar.',
        'Que vocês vejam bênção em tudo o que fazem, e que não lhes falte nada.',
        'Vovô e vovó, um ano tão doce quanto os doces que vocês sempre guardam para nós.'
      ]],
      ['chaverim', 'Amigos', 'm', [
        'Um bom amigo é um presente. Shaná Tová, e que continuemos conversando mesmo quando não há tempo.',
        'Que o ano abra para ~l portas que você nunca soube que existiam. Shanah tovah, ~y!',
        'Desejamos de todo o coração que você encontre tempo para si, e não só para todos os outros.',
        'Um ano de sucesso nos estudos, no trabalho e em tudo que ~a planeja tentar.',
        'Que ~l tenha manhãs tranquilas, bons vizinhos e engarrafamentos curtos. Shanah tovah!',
        'Obrigado por ser alguém em quem podemos confiar. Que o ano seja tão bom para você quanto ~a é para os outros.',
        'Shaná Tová! Que possamos celebrar juntos pelo menos uma grande ocasião feliz.'
      ]],
      ['avoda', 'Trabalho e clientes', 'p', [
        'Para toda a equipe, Shaná Tová. Que continuemos trabalhando com respeito, paciência e alegria.',
        'Obrigado por um ano de trabalho conjunto. Desejamos a vocês um ano de crescimento e um bom sustento.',
        'Aos nossos clientes especiais: um ano bom e abençoado, e obrigado pela confiança.',
        'Que o ano traga novas oportunidades, decisões sábias e tranquilidade.',
        'Um desejo de Shaná Tová para colegas: menos reuniões, mais conquistas.',
        'Que seja um ano de bênção no trabalho e em casa, com um bom equilíbrio entre os dois.',
        'De todos nós, que você e sua família sejam escritos e selados para um bom ano.'
      ]],
      ['tefila', 'Estilo de oração', 'm', [
        'Que o ano e suas maldições terminem, e que o novo ano e suas bênçãos comecem. Que você seja inscrito para um ano bom.',
        'Que um ano bom e doce se renove para ~l, do seu começo ao seu fim.',
        '"Você coroa o ano com a Sua bondade" (Salmos 65). Que o ano de ~sh seja coroado com tudo que é bom.',
        '"Que o Senhor o abençoe e o guarde" (Números 6). Bênção e proteção para ~l e para o seu lar o ano todo.',
        'Que um portão de luz, um portão de bênção e um portão de sustento se abram para ~l.',
        'Que a sua oração seja aceita, e que o seu nome seja escrito no Livro da boa vida e da paz.',
        'Que todos nós mereçamos um ano de redenção, de paz na terra e de proteção para os nossos soldados.'
      ]]
    ],
    hachlama: [
      ['ktzara', 'Curta', 'm', [
        'Melhoras! Mal podemos esperar para ver ~o de pé de novo.',
        'Recuperação completa e rápida. ~h forte.',
        'Mando um abraço e força para ~l. Que isso passe logo.',
        'Que você se levante da cama revigorado(a) e nunca mais sinta dor.',
        'Rezo pela sua recuperação e aguardo boas notícias.',
        'Tire seu tempo para descansar. Tudo pode esperar.',
        'Só se recupere! Se precisar de algo, meu celular está ligado.',
        'A cada dia um pouco melhor. Refuah shleimah!'
      ]],
      ['chaver', 'Para um amigo', 'm', [
        'Soube que ~a não está se sentindo bem, e isso me pegou no meio do dia. Refuah shlemah, ~y.',
        'Os intervalos ficam silenciosos demais sem você. Volte logo.',
        'Não precisa responder. Saiba que estamos pensando em você e desejando uma recuperação tranquila.',
        'Quando você estiver pronto, iremos até aí com um bolo e todas as novidades que você perdeu.',
        'Que ~l tenha noites tranquilas, bons médicos e paciência para o caminho que vem pela frente.',
        'Descanse sem culpa. O mundo vai se virar por alguns dias sem ~o.',
        'Amigos de verdade levam sopa. A minha está a caminho, junto com votos de uma rápida recuperação.'
      ]],
      ['horim', 'Para pai, mãe e avós', 'f', [
        'Mãe, você sempre foi a primeira a cuidar de todos. Agora é a nossa vez. Refuah shleimah.',
        'Querido pai, ouça os médicos desta vez. Precisamos de você saudável.',
        'Querida vovó, os netos perguntam quando você vai voltar para contar histórias. Que seja logo.',
        'Que seu corpo descanse, que a dor passe e que o sorriso volte ao seu rosto.',
        'A família toda está rezando. Nós cuidamos da casa, e ~a só precisa ficar mais forte.',
        'E ~z para se levantar com saúde e dar nachas para todos nós por muitos anos.',
        'Amamos muito você. Que o Céu mande uma recuperação completa.'
      ]],
      ['yeled', 'Para crianças', 'm', [
        'Pequeno herói, ficamos sabendo que você foi muito corajoso no médico. Muito bem!',
        'A turma está esperando ~l. Volte logo para brincar no pátio.',
        'Um adesivo, uma história e um bilhete de amor: tudo que você precisa para melhorar.',
        'Que a febre baixe, o apetite volte e as brincadeiras recomecem.',
        'Você pode pedir mais uma xícara de chá e mais um capítulo da história. Refuah shlemah, querido(a).',
        'Mandamos mil abraços para ~l. Quando estiver melhor, conte para nós se todos chegaram.',
        'Alguns dias de pijama e depois volta para a bicicleta. Melhoras!'
      ]],
      ['nituach', 'Após cirurgia ou lesão', 'm', [
        'Graças a Deus isso já ficou para trás. Agora vem a fase de recuperação, e que seja tranquila e suave.',
        'Que os pontos cicatrizem, que a dor diminua e que cada consulta traga boas notícias.',
        'Um pequeno passo hoje, outro amanhã. Não precisa ter pressa, o importante é seguir em frente.',
        'Que a fisioterapia seja menos difícil do que dizem, e que os resultados deixem ~o feliz.',
        'Depois desta fase, ~l merece um descanso de verdade. Recuperação completa.',
        'Que ~l tenha uma equipe médica dedicada, pessoas que amam ao seu lado e muita paciência.',
        'Que você volte a andar, trabalhar e rir como antes, e ainda melhor.'
      ]],
      ['avoda', 'Para um colega de trabalho', 'm', [
        'A equipe inteira deseja a ~l uma rápida recuperação. Nós cuidamos das tarefas, então não se preocupe.',
        'A saúde vem primeiro. O e-mail pode esperar.',
        'Esta manhã sentimos falta da presença de ~sh perto da máquina de café. Refuah shlemah.',
        'Da parte de todos nós: descanse bem, e volte só quando realmente se sentir pronto(a).',
        'Dividimos o trabalho entre nós. ~a só precisa se recuperar.',
        'Votos calorosos de uma recuperação tranquila, de todo o departamento.',
        'Esperamos saber logo que está tudo bem. A porta está aberta e sua cadeira está esperando.'
      ]],
      ['tefila', 'Oração e versículos', 'm', [
        'Que o Onipresente tenha compaixão de você entre os doentes de Israel e envie a ~l uma recuperação completa.',
        '"רפאני יי וארפא, הושיעני ואושעה" (Jeremias 17). Amém.',
        '"O Senhor o sustentará sobre o leito da doença" (Salmos 41). Que Ele seja o apoio de ~sh em cada hora.',
        '"כי אעלה ארכה לך וממכותיך ארפאך נאם יי" (Jeremias 30).',
        '"וקוי יי יחליפו כח" (Isaías 40). Que suas forças sejam renovadas.',
        '"יי ישמרך מכל רע, ישמר את נפשך" (Salmos 121).',
        '"כי אני יי רפאך" (Êxodo 15). Cura para o espírito e cura para o corpo.'
      ]]
    ],
    mora: [
      ['sof', 'Fim do ano', 'f', [
        'Durante um ano inteiro você abriu a porta para as crianças e, depois, o seu coração. Obrigado, e tenha umas férias maravilhosas.',
        'O ano está terminando, mas o que você ensinou permanece. Obrigado por cada lição.',
        'Vimos uma menina que chegou hesitante e está saindo segura de si. Isso se deve em grande parte a você.',
        '~l merecem umas férias longas e tranquilas, sem cadernos para corrigir.',
        'Obrigado pela paciência nas manhãs difíceis e pelo sorriso nos dias bons.',
        'Que o verão encha você de forças, para que outra turma tenha a chance de conhecê-la.',
        'No fim do ano, queríamos simplesmente dizer: nós vimos, percebemos e valorizamos.'
      ]],
      ['ktzara', 'Curta', 'f', [
        'Obrigado por um ano de coração aberto.',
        'Um bom professor é lembrado para a vida toda. Obrigado!',
        'Você nos ensinou a perguntar, não apenas a responder.',
        'Obrigado por acreditar, mesmo quando era difícil.',
        'Por cada palavra gentil dita na hora certa: obrigado.',
        'Que ~l tenha nachas com todos os seus alunos por muitos anos.',
        'Graças a você, aprender foi um prazer.'
      ]],
      ['horim', 'Dos pais', 'f', [
        'Como pais, é difícil saber o que acontece na sala de aula. Vimos muito claramente o rosto da nossa filha no fim do dia. Obrigado.',
        'Colocamos o que nos é mais querido em suas mãos, e você cuidou com amor.',
        'Obrigado por aquela conversa, que mudou a forma como olhamos para o nosso filho.',
        '~a educa e não apenas ensina, e nós valorizamos essa diferença.',
        'Por estar disponível, ser honesta e ter tato: obrigado do fundo do nosso coração.',
        'E ~z para ver bênção no seu trabalho e alegria no seu lar.',
        'Nossa criança voltou para casa curiosa. Não há presente maior.'
      ]],
      ['talmid', 'De um aluno', 'f', [
        'Professora, obrigado por explicar de novo, mesmo pela terceira vez.',
        'Às vezes eu não escutava. Mesmo assim, ~a nunca desistiu. Obrigado(a).',
        'Suas aulas são as que eu conto em casa.',
        'Obrigado por me deixar errar sem sentir vergonha.',
        'Quando eu crescer, vou lembrar de quem me ensinou a acreditar em mim mesmo.',
        'Desculpe pela bagunça, e obrigado por todo o resto.',
        '~a são um professor que escuta, e isso foi o que mais me ajudou.'
      ]],
      ['gan', 'Para a professora e a auxiliar da educação infantil', 'f', [
        'Obrigado pelos cadarços amarrados, pelos narizes limpos e pelas canções que ainda se ouvem em casa.',
        'Chegamos chorando no portão, e agora é difícil dizer adeus. Vocês devem ter feito algo maravilhoso.',
        'Para nossa dedicada professora da educação infantil: mãos acolhedoras, voz calma e olhos que veem tudo.',
        'Cada desenho que veio para casa com a gente contava sobre um lugar seguro e feliz.',
        'Obrigado a você e às auxiliares por um dia longo que sempre passa de forma agradável.',
        'Na educação infantil, eles aprenderam a dividir, a esperar a vez e a perdoar. São alicerces para a vida.',
        'Que você continue formando gerações de crianças felizes, com saúde e força.'
      ]],
      ['prati', 'Para um rabino, melamed (professor de Torá) ou professor particular', 'm', [
        'Obrigado pelo aprendizado sem pressa, um sugya (tema do Talmud) após o outro, sem nunca encurtar nem poupar explicações.',
        '"E os sábios brilharão como o esplendor do firmamento" (Daniel 12). Feliz é a sua parte, ~y.',
        'Uma aula por semana, e uma influência que dura a semana toda. Obrigado.',
        'Graças à sua paciência, a matéria que parecia impossível de entender fica clara.',
        '"Dê ao sábio, e ele ficará ainda mais sábio" (Provérbios 9). Que você continue somando e inspirando.',
        'Obrigado por adaptar o aprendizado ao ritmo do aluno, e não o contrário.',
        'Que ~z formar muitos alunos, com saúde e alegria.'
      ]],
      ['preda', 'Despedida e novo ano', 'f', [
        'Uma nova turma está esperando ~l, e ainda não sabe a sorte que tem.',
        'Estamos nos despedindo, mas não vamos esquecer. Desejamos sucesso e alegria no que vem pela frente.',
        'Para o início do ano: que você tenha uma turma atenciosa, pais colaborativos e um ano tranquilo.',
        '~a estão deixando a escola, mas a sua marca permanece nos corredores.',
        'Para o novo ano letivo: força, criatividade e muitos momentos de nachat.',
        'E ~z para ter sucesso no seu novo caminho, assim como fomos privilegiados no tempo em que estivemos com você.',
        '"Ela abre a boca com sabedoria" (Provérbios 31). Obrigado pela sabedoria e pelo ensino da bondade.'
      ]]
    ]
  };

  var DEF = {
    shana: { style: 'mishpacha', g: 'p', name: 'A família Cohen', from: 'A família Levi' },
    hachlama: { style: 'chaver', g: 'm', name: 'דוד', from: '' },
    mora: { style: 'sof', g: 'f', name: 'Michal', from: 'Os pais de Noa' }
  };

  function cat(kind, key) { return DATA[kind].filter(function (c) { return c[0] === key; })[0]; }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

  function opening(kind, name, g) {
    name = clean(name);
    if (!name) return '';
    if (kind === 'mora') return fill('Para nossa professora ' + name + ' ~y,', g);
    return name + ' ' + fill('~y', g) + ',';
  }

  function compose(kind, o) {
    var list = cat(kind, o.style)[3];
    var i = ((o.i || 0) % list.length + list.length) % list.length;
    var out = [];
    var head = opening(kind, o.name, o.g);
    if (head) out.push(head);
    out.push(fill(list[i], o.g));
    if (clean(o.from)) out.push((kind === 'mora' ? 'Com gratidão, ' : 'Com amor, ') + clean(o.from));
    return out.join('\n');
  }

  function names(text) {
    return String(text || '').split(/[\n,]+/).map(clean).filter(Boolean).slice(0, 40);
  }

  /* רשימת שמות: ברכה אחרת לכל אחד */
  function many(o, text) {
    return names(text).map(function (n, i) {
      var fam = /^(משפחת|אבא ואמא|סבא וסבתא)/.test(n);
      return compose('shana', { style: 'ktzara', g: fam ? 'p' : o.g, name: n, from: o.from, i: i });
    });
  }

  function prayer(name, mother, female) {
    name = clean(name); mother = clean(mother);
    if (!name) return '';
    var who = name + (mother ? (female ? ' filha de ' : ' filho de ') + mother : '');
    return 'Por favor, reze por ' + who + ', para uma recuperação completa entre todos os doentes de Israel.';
  }

  function classCard(o) {
    var kids = names(o.kids);
    var out = compose('mora', { style: o.style, g: o.g, name: o.name, i: o.i });
    var sign = 'Com amor, ' + (clean(o.klass) ? 'Turma ' + clean(o.klass) : 'A turma inteira');
    return out + '\n' + sign + (kids.length ? ':\n' + kids.join(', ') : '');
  }

  var api = { DATA: DATA, DEF: DEF, fill: fill, compose: compose, many: many, prayer: prayer, classCard: classCard, names: names };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  function wa(t) { return 'https://wa.me/?text=' + encodeURIComponent(t); }
  function copy(t, btn) { if (window.kelimCopy) window.kelimCopy(t, btn, 'Copiado ✓'); else navigator.clipboard.writeText(t); }

  Array.prototype.forEach.call(document.querySelectorAll('[data-g47="shana"],[data-g47="hachlama"],[data-g47="mora"]'), function (root) {
    var kind = root.getAttribute('data-g47');
    var q = function (s) { return root.querySelector('[data-g47-' + s + ']'); };
    var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll('[data-g47-' + s + ']')); };
    var d = DEF[kind];
    var st = { style: d.style, g: d.g, i: 0 };

    function opts() { return { style: st.style, g: st.g, i: st.i, name: q('name').value, from: q('from').value }; }
    function press(attr, val) {
      all(attr).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-g47-' + attr) === val ? 'true' : 'false'); });
    }
    function out(el, text) {
      var box = q(el);
      box.textContent = text;
      var send = q(el + '-wa');
      if (send) send.href = wa(text);
    }
    function render() { press('style', st.style); press('g', st.g); out('out', compose(kind, opts())); extra(); }

    function extra() {
      if (kind === 'hachlama') {
        out('pray', prayer(q('sick').value, q('mother').value, q('female').checked) || 'Digite o nome da pessoa doente');
      } else if (kind === 'mora') {
        var o = opts(); o.kids = q('kids').value; o.klass = q('klass').value;
        out('class', classCard(o));
      }
    }

    function list() {
      var box = q('list');
      box.textContent = '';
      var items = many(opts(), q('names').value);
      if (!items.length) { box.textContent = 'Digite pelo menos um nome.'; return; }
      items.forEach(function (t) {
        var div = document.createElement('div');
        div.setAttribute('data-g47-item', '');
        div.style.cssText = 'border:1px solid #7f96c9;border-radius:12px;padding:8px 10px;margin:8px 0';
        var para = document.createElement('p');
        para.style.cssText = 'margin:0;white-space:pre-line';
        para.setAttribute('data-g47-text', '');
        para.textContent = t;
        var bar = document.createElement('div');
        bar.className = 'g47-btns';
        bar.innerHTML = '<button type="button" class="g47-b" data-g47-copy>Copiar</button><a class="g47-b" target="_blank" rel="noopener">WhatsApp</a>';
        bar.lastChild.href = wa(t);
        div.appendChild(para); div.appendChild(bar); box.appendChild(div);
      });
    }

    root.addEventListener('input', function () { extra(); out('out', compose(kind, opts())); });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g47-style')) {
        st.style = b.getAttribute('data-g47-style'); st.i = 0; if (!st.picked) st.g = cat(kind, st.style)[2]; render();
      } else if (b.hasAttribute('data-g47-g')) { st.g = b.getAttribute('data-g47-g'); st.picked = true; render(); }
      else if (b.hasAttribute('data-g47-next')) { st.i++; render(); }
      else if (b.hasAttribute('data-g47-make')) { list(); }
      else if (b.hasAttribute('data-g47-copy')) {
        var from = b.getAttribute('data-g47-copy');
        var item = b.closest('[data-g47-item]');
        copy(from ? q(from).textContent : item.querySelector('[data-g47-text]').textContent, b);
      }
    });

    /* כפתורים ברשימות שמתחת לכלי */
    Array.prototype.forEach.call(document.querySelectorAll('[data-g47-ready]'), function (item) {
      item.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        if (b.hasAttribute('data-g47-copy')) { copy(item.querySelector('[data-g47-text]').textContent, b); return; }
        var p = item.getAttribute('data-g47-ready').split(':');
        st.style = p[0]; st.i = +p[1]; if (!st.picked) st.g = cat(kind, p[0])[2]; render();
        root.scrollIntoView({ behavior: 'smooth' });
      });
    });
    render();
  });
})();
