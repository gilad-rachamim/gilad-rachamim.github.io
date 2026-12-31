/* גל 47, קבוצה c: ניחום אבלים, ברכה להולדת בן, ברכה לאירוסין. */
(function (root) {
  'use strict';

  /* {זכר|נקבה|רבים} נבחר לפי מי שכותבים לו */
  var NICHUM = [
    { id: 'short', t: 'Mensagens curtas', list: [
      'Fiquei muito triste ao saber. Meu coração está com você.',
      'Não tenho grandes palavras, só um coração cheio de solidariedade por você na sua dor.',
      'Sinto muito pela sua perda. Você está em meus pensamentos.',
      'Compartilho da sua dor do fundo do coração.',
      'A notícia me entristeceu muito. Mando um abraço à distância.',
      'Que você não conheça mais tristeza. Estamos aqui para o que precisar.',
      'Fiquei abalado ao receber a notícia. Enviando força e amor.',
      'Em dias como este, saiba que você não está sozinho.' ] },
    { id: 'friend', t: 'Para um amigo ou alguém próximo', list: [
      'Querido, meu coração está com você. Não precisa responder, só saiba que estou aqui.',
      'Não tenho as palavras certas para um momento assim, então só isto: me importo, e estou ao seu lado.',
      'Quando tiver força para conversar, adoraria ouvir histórias. E quando não tiver, ficarei feliz em sentar em silêncio.',
      'Gostaria de levar uma refeição nesta semana. Me escreva qual horário funciona.',
      'Se as crianças precisarem ser buscadas na escola, ou se precisar comprar ou resolver algo, deixe comigo. Não fique com vergonha.',
      'Lembro de como você falava com carinho sobre quem partiu. Esse amor não vai embora.',
      'Mesmo depois da shivá, meu telefone está aberto para você. Não há pressa nenhuma.',
      'Um abraço grande. Pode chorar, pode ficar em silêncio, e também pode sorrir ao lembrar de um bom momento.' ] },
    { id: 'work', t: 'Do trabalho e da equipe', list: [
      'Em nome de toda a equipe, compartilhamos da sua dor e enviamos nossas sinceras condolências.',
      'Ficamos tristes ao saber da notícia. Não se preocupe com o trabalho, vamos dividi-lo entre nós.',
      'A direção e os funcionários compartilham do seu luto e desejam a você e à sua família força e conforto.',
      'Estamos aqui para quando você voltar, no ritmo que for melhor para você.',
      'Sentimos muito. Se houver alguma tarefa urgente em sua mente, passe para mim e eu cuido.',
      'Por favor, aceite nossas sinceras condolências, e que você encontre conforto no abraço da sua família.' ] },
    { id: 'neighbor', t: 'Para vizinhos, comunidade e conhecidos', list: [
      'Como vizinhos, nossa porta está aberta para qualquer visita que precise de um lugar para sentar.',
      'Temos cadeiras, uma mesa e espaço na geladeira. É só dizer.',
      'Toda a comunidade sente a perda. Faremos o possível para comparecer às orações na sua casa.',
      'Não nos conhecíamos bem, mas você sempre nos cumprimentava com carinho. Nossos corações estão com você.',
      'Vamos lembrar do sorriso e da palavra gentil. Que a memória do falecido seja uma bênção.',
      'Rezo para que você encontre força na sua família nos dias que virão.' ] },
    { id: 'hard', t: 'Perda súbita e momentos especialmente difíceis', list: [
      'Não há explicação e não há palavras. Saiba apenas que choramos com você.',
      'Aconteceu rápido demais. Não vamos tentar explicar, só estar ao seu lado.',
      'Depois de um longo período de doença e dedicação, saiba o quanto de entrega nós vimos.',
      'Mesmo uma vida longa e plena deixa um grande vazio. Compartilhamos da sua dor.',
      'Se ler mensagens estiver difícil, fique à vontade para ignorá-las. Esta pode esperar com calma.',
      'Você está em nossas orações, dia após dia.' ] },
    { id: 'source', t: 'Com um versículo de consolo', list: [
      '״כאיש אשר אמו תנחמנו כן אנכי אנחמכם״. Que você sinta este consolo perto de você.',
      '״ומחה אדני יי דמעה מעל כל פנים״. Rezo por dias de luz.',
      '״כי נחם יי עמו ועניו ירחם״. Que você seja consolado junto com todo o Israel.',
      '״לתת להם פאר תחת אפר״. Que chegue um dia em que a lembrança também traga luz.' ] }
  ];

  var BEN = [
    { id: 'parents', t: 'Para pais', list: [
      'Mazal tov pelo nascimento do seu filho! Que você o crie com alegria, boa saúde e felicidade.',
      'Que notícia maravilhosa. Que o pequeno traga luz, risos e muitas horas de sono para o seu lar.',
      'Bem-vindo ao novo príncipe. Que você veja só coisas boas dele, hoje e em todos os anos.',
      'Seu lar está crescendo, e nossos corações crescem junto. Mazal tov!',
      'Que você o eduque com paciência, com amor e no caminho certo.',
      'Não há alegria como mãozinhas segurando o seu dedo. Aproveite cada momento.',
      'Desejo a você noites tranquilas, manhãs doces e um filho que cresça e o faça sentir orgulho.',
      'Mazal tov de coração. Que ele seja um filho de paz e de bênção.' ] },
    { id: 'mom', t: 'Para a mãe', list: [
      'Mazal tov, nova mamãe! Primeiro descanse um pouco, e a gente liga depois.',
      'Você fez algo incrível. Desejo uma recuperação tranquila e dias de alegria com seu filho.',
      'Como você é abençoada. Que tenha força, boa ajuda ao seu redor e um sorriso pequenino que faça você esquecer tudo.',
      'Que você o veja crescer, aprender e cumprimentar todos com o rosto iluminado.',
      'Não hesite em pedir. Nós levamos comida, dobramos a roupa e seguramos o bebê.',
      'Que mãe doce essa criança ganhou. Mazal tov do fundo do coração.' ] },
    { id: 'dad', t: 'Para o pai', list: [
      'Mazal tov, papai! A partir de agora, as fraldas também são sua responsabilidade.',
      'Que você crie um filho que ame a Torá, ame as pessoas e ame o pai.',
      'Você é abençoado. Que seja um bom exemplo para ele, e que ele traga alegria a você.',
      'Bênçãos para o pai orgulhoso. Que você tenha força nos braços e paciência no coração.',
      'Você entrou para o clube dos felizes e exaustos. Seja bem-vindo e mazal tov!' ] },
    { id: 'saba', t: 'Para os avós', list: [
      'Mazal tov pelo nascimento do seu neto! Que você desfrute muita nachat com ele por muitos anos.',
      '״וראה בנים לבניך, שלום על ישראל״. Que privilégio ver mais uma geração.',
      'Agora você tem um motivo oficial para mimar alguém. Mazal tov!',
      'Que seu neto dê continuidade a tudo o que é bom no lar que vocês construíram.',
      'Bênçãos para o vovô e a vovó. Que o seu lar se encha de vozinhas a cada Shabat.' ] },
    { id: 'brit', t: 'Para o brit milá', list: [
      'כשם שנכנס לברית, כך יכנס לתורה, לחופה ולמעשים טובים.',
      'Mazal tov pelo brit! Que ele tenha um bom nome e seja amado por todos.',
      'No dia em que ele entra na aliança de Abraão, nosso pai, nos alegramos junto com você.',
      'Que o brit aconteça em uma boa hora, que o bebê se sinta bem e que os pais desfrutem muita nachat.',
      'Obrigado por nos convidar para celebrar. Mazal tov, e que possamos nos encontrar em ocasiões felizes.' ] },
    { id: 'psukim', t: 'Bênçãos com versículos', list: [
      '״הנה נחלת יי בנים, שכר פרי הבטן״. Mazal tov por este grande presente.',
      '״אל הנער הזה התפללתי ויתן יי לי את שאלתי״. Compartilhamos a alegria de uma oração atendida.',
      '״וכל בניך למודי יי ורב שלום בניך״. Que assim seja para você.',
      '״ישמח אביך ואמך ותגל יולדתך״. Que você tenha essa alegria todos os dias da sua vida.',
      '״המלאך הגואל אותי מכל רע יברך את הנערים״. Proteção e bênção para o pequeno.',
      '״בניך כשתילי זיתים סביב לשולחנך״. Que a sua mesa esteja cheia e alegre.' ] },
    { id: 'rhyme', t: 'Em rima', list: [
      'Um menino tão doce e pequenino, traga alegria e riso ao seu destino.',
      'Com mãozinhas e olhos tão brilhantes, mazal tov de nós, que suas gerações sejam luzes radiantes.',
      'Chora de noite e sorri de dia; que você o crie bem, e que a bênção o acompanhe todo dia.',
      'Um berço novo, um cobertor também, que a alegria cresça com você no seu lar também.' ] },
    { id: 'office', t: 'Do trabalho', list: [
      'A equipe toda diz: mazal tov pelo nascimento do seu filho! Aproveite a licença, nós cuidamos de tudo.',
      'Votos calorosos do seu local de trabalho. Que o pequeno cresça saudável e feliz.',
      'Soubemos da notícia e o escritório inteiro sorriu. Mazal tov para a família.',
      'Desejamos a você um começo calmo e agradável com o bebê. Esperamos as fotos, quando você quiser.' ] }
  ];

  var ERUSIN = [
    { id: 'zug', t: 'Por casal', list: [
      'Mazal tov pelo seu noivado! Que vocês construam um lar de alegria, paz e respeito mútuo.',
      'Que casal! Continuem se ouvindo mesmo depois que o buquê secar.',
      'Vocês se encontraram, e agora estamos todos esperando pela chupá. Em uma boa e feliz hora!',
      'Que vocês cheguem ao casamento tranquilos, sorrindo e ainda falando de algo além de salões de festa.',
      'Que o caminho que começa hoje seja longo, saudável e cheio de bondade.',
      'Compartilhamos a sua alegria. Que vocês estabeleçam um lar fiel em Israel.',
      'Quando está bom para vocês juntos, está bom para todos ao redor. Mazal tov!',
      'Que vocês tenham pequenas discussões, grandes acordos e um amor que nunca acabe.',
      'Sua notícia alegrou o nosso dia. Desejamos a você um começo doce.' ] },
    { id: 'chatan', t: 'Para o noivo', list: [
      'Mazal tov, chatan! Você é abençoado. Cuide bem do que lhe foi dado.',
      'Vimos você procurando, e agora vemos você sorrindo. Em uma boa hora.',
      'Que você seja um marido atencioso, feliz com a sua sorte e generoso com elogios.',
      'Meu querido irmão, que você construa um lar ao qual seja um prazer voltar. Mazal tov!',
      'Um bom amigo virou noivo. Estamos ensaiando nossos passos de dança.',
      'Que você veja o bem nela de novo, todos os dias.' ] },
    { id: 'kala', t: 'Para a noiva', list: [
      'Mazal tov, kalá! Cuidado com conselhos demais e aproveite cada momento.',
      'Que brilho no seu rosto. Que ele permaneça por muitos anos.',
      'Que você tenha o casamento que sonhou, e um lar ainda melhor que o sonho.',
      'Minha querida irmã, você encontrou um bom homem. Meu coração transborda de alegria.',
      'Que você continue sendo você, e que cresçam juntos.',
      'Estou livre para cada prova, lista e dilema. Mazal tov!' ] },
    { id: 'parents', t: 'Para os pais do casal', list: [
      'Mazal tov pelo noivado da sua filha! Que vocês vejam um novo lar, forte, sendo construído.',
      'Parabéns pelo noivado. Que o vínculo entre as famílias seja caloroso e respeitoso.',
      'Vocês ganharam mais um filho ou filha. Que o jovem casal lhes traga só alegria.',
      'Que alegria para os pais. Desejamos preparativos tranquilos e um sustento generoso.',
      'Que você os conduza com alegria à chupá e, depois, se deleite com os netos.',
      'É um grande privilégio acompanhar um filho até o próprio lar. Mazal tov do fundo do coração.' ] },
    { id: 'psukim', t: 'Bênçãos com versículos', list: [
      '״וארשתיך לי לעולם, וארשתיך לי בצדק ובמשפט ובחסד וברחמים״. Que estes sejam os pilares do seu lar.',
      '״קול ששון וקול שמחה, קול חתן וקול כלה״. Que essas vozes acompanhem vocês.',
      '״ומשוש חתן על כלה ישיש עליך אלהיך״. Alegria completa para vocês dois.',
      '״מיי יצא הדבר״. Que vocês sempre saibam que o vínculo entre vocês é abençoado.',
      '״יתן יי את האשה הבאה אל ביתך כרחל וכלאה״. Que você construa um lar em Israel.' ] },
    { id: 'rhyme', t: 'Em rima', list: [
      'Um anel brilhante e um sorriso tão radiante, mazal tov para os dois, que a alegria voe adiante.',
      'Dois corações se encontraram num caminho de amor, que a bondade e o carinho encham seu lar com esplendor.',
      'Noivos hoje, a chupá logo em vista, que a alegria de vocês seja plena e bela conquista.',
      'Juntos vão enfrentar sol e chuva, que cada dia seja melhor que o anterior, com amor que não se muda.' ] },
    { id: 'office', t: 'Do trabalho', list: [
      'A equipe toda ficou feliz em saber: mazal tov pelo noivado! Que o caminho até a chupá seja agradável.',
      'Os melhores votos de todos nós. Prometemos não perguntar todo dia se já há data marcada.',
      'Mazal tov! Que o sucesso que conhecemos no trabalho acompanhe você também em casa.',
      'Que notícia maravilhosa para começar a manhã. Desejamos a você sucesso e amor.' ] }
  ];

  var END_ASH = 'המקום ינחם אתכם בתוך שאר אבלי ציון וירושלים';
  var END_SFA = 'מן השמים תנוחמו';
  var LOSS = { '': '', av: 'o falecimento do seu pai', em: 'o falecimento da sua mãe', ach: 'o falecimento do seu irmão', achot: 'o falecimento da sua irmã', saba: 'o falecimento do seu avô', savta: 'o falecimento da sua avó', zug: 'o falecimento do seu cônjuge ou companheiro(a)', karov: 'o falecimento de alguém próximo a você' };

  function fill(t, g) {
    return t.replace(/\{([^|{}]*)\|([^|{}]*)\|([^|{}]*)\}/g, function (m, a, b, c) { return [a, b, c][g]; });
  }

  function find(data, id) {
    for (var i = 0; i < data.length; i++) if (data[i].id === id) return data[i];
    return data[0];
  }

  /* o: {group, i, name, gender 0/1/2, loss, end 'ash'|'ashx'|'sfa'|'none', sign, baby} */
  function compose(kind, o) {
    var data = kind === 'nichum' ? NICHUM : kind === 'ben' ? BEN : ERUSIN;
    var list = find(data, o.group).list;
    var body = fill(list[((o.i || 0) % list.length + list.length) % list.length], o.gender === undefined ? 2 : o.gender);
    var name = (o.name || '').trim(), sign = (o.sign || '').trim(), baby = (o.baby || '').trim();
    var out = [];
    if (name) out.push(name + ',');
    if (kind === 'nichum' && LOSS[o.loss]) out.push('Fiquei profundamente triste ao saber do ' + LOSS[o.loss] + '.');
    out.push(body);
    if (kind === 'ben' && baby) out.push('E que ' + baby + ' cresça e seja motivo de orgulho da família.');
    if (kind === 'nichum') {
      if (o.end === 'sfa') out.push(END_SFA + '.');
      else if (o.end === 'ashx') out.push(END_ASH + ' ולא תוסיפו לדאבה עוד.');
      else if (o.end !== 'none') out.push(END_ASH + '.');
    }
    if (sign) out.push((kind === 'nichum' ? 'Com pesar, ' : 'Com carinho, ') + sign);
    return out.join('\n');
  }

  var api = { NICHUM: NICHUM, BEN: BEN, ERUSIN: ERUSIN, END_ASH: END_ASH, END_SFA: END_SFA, fill: fill, compose: compose };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.gal47c = api;

  var doc = root.document;

  function copy(text, btn) {
    var old = btn.textContent;
    function done(ok) {
      btn.textContent = ok ? 'Copiado ✓' : 'Selecione e copie manualmente';
      root.setTimeout(function () { btn.textContent = old; }, 1800);
    }
    function legacy() {
      var ta = doc.createElement('textarea'), ok = false;
      ta.value = text;
      doc.body.appendChild(ta);
      ta.select();
      try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
      doc.body.removeChild(ta);
      done(ok);
    }
    if (root.navigator.clipboard && root.navigator.clipboard.writeText) {
      root.navigator.clipboard.writeText(text).then(function () { done(true); }, legacy);
    } else legacy();
  }

  function init(box) {
    var kind = box.getAttribute('data-g47');
    var out = box.querySelector('[data-g47-out]');
    if (!out) return;
    var wa = box.querySelector('[data-g47-wa]');
    var i = 0;
    function val(n, d) {
      var el = box.querySelector('[data-g47-' + n + ']');
      return el ? el.value : d;
    }
    function render() {
      var text = compose(kind, {
        group: val('group'), i: i, name: val('name', ''), gender: Number(val('gender', 2)), loss: val('loss', ''),
        end: val('end'), sign: val('sign', ''), baby: val('baby', '')
      });
      out.textContent = text;
      wa.href = 'https://wa.me/?text=' + encodeURIComponent(text);
    }
    box.addEventListener('input', function () { render(); });
    box.addEventListener('change', function (e) {
      if (e.target.hasAttribute('data-g47-group')) i = 0;
      render();
    });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g47-next')) { i++; render(); }
      if (b.hasAttribute('data-g47-copy')) copy(out.textContent, b);
    });
    render();
  }

  Array.prototype.forEach.call(doc.querySelectorAll('[data-g47="nichum"],[data-g47="ben"],[data-g47="erusin"]'), init);
  doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-g47-item]');
    if (b) copy(b.parentNode.querySelector('[data-g47-text]').textContent, b);
  });
})(typeof window !== 'undefined' ? window : this);
