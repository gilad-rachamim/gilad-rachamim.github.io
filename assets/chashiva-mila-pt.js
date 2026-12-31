// מילה ביום – /kelim/chashiva/mila/
// מנחשים מילה בת חמש אותיות בשישה ניסיונות. זהב = האות במקום, טורקיז = האות במילה אבל במקום אחר.
// לכל מילה יש הגדרה קצרה: אפשר לבקש אותה כרמז, והיא מופיעה בסוף בכל מקרה.
(function () {
  'use strict';
  var CH = window.CH, TOOL = 'chashiva_mila', G = 'mila';
  function $(id) { return document.getElementById(id); }
  if (!$('ml-grid')) return;

  var WORDS = [
    ['mesa', 'Um móvel em que você come'], ['caderno', 'Você escreve nele na aula'], ['Guarda-chuva', 'Mantém você seco quando chove'], ['Estudante', 'Estuda na escola'],
    ['Chanucá', 'Festa das Luzes'], ['Família', 'Pais, filhos, avós'], ['Coelho', 'Um animal de orelhas compridas'], ['sorvete', 'Uma sobremesa gelada em copinho'],
    ['Biscoito', 'Um petisco assado pequeno e crocante'], ['chuveiro', 'Você se lava nele de manhã ou à noite'], ['varanda', 'Você sai por ela da sala para tomar um ar'], ['Escada', 'Você sobe um degrau de cada vez'],
    ['sapo', 'Pula na piscina e coaxa'], ['abelha', 'Faz mel; seu nome em hebraico também é o de uma profetisa'], ['Caixa', 'Você guarda coisas nela e fecha a tampa'], ['Envelope', 'Você põe uma carta dentro'],
    ['Mochila', 'Uma bolsa que você usa nas costas em trilhas'], ['Câmera', 'Você tira fotos com ele'], ['telefone', 'Você faz ligações por ele'], ['Teclado', 'Você digita nele no computador'],
    ['Moldura', 'Você põe uma foto dentro dela na parede'], ['quadro', 'Você a pendura na parede'], ['História', 'Você conta na hora de dormir'], ['Lição', 'Você aprende na aula'],
    ['Dígitos', 'Poemas, romances e contos'], ['Matemática', 'Mais, menos, vezes e dividido por'], ['Geometria', 'Triângulos, quadrados e círculos'], ['nascente', 'Água que sai do chão'],
    ['pôr do sol', 'O sol se põe à noite'], ['nascer do sol', 'O sol nasce de manhã'], ['Refeição', 'Café da manhã, almoço ou jantar'], ['Banquete', 'Uma refeição festiva, como no Shabat'],
    ['omelete', 'Um ovo frito na frigideira'], ['almôndega', 'É feito de carne moída'], ['falafel', 'Bolinho de grão-de-bico na pita'], ['homus', 'Patê de grão-de-bico com tahini'],
    ['tahine', 'Molho feito de gergelim'], ['bourekas', 'Massa folhada com queijo ou batata'], ['latke', 'Você frita no Chanucá'], ['abajur', 'Você acende quando escurece'],
    ['Pavio', 'Queima no óleo'], ['Sucot', 'Um feriado em que nos sentamos ao ar livre'], ['Purim', 'Um feriado com fantasias e mishloach manot (presentes de comida)'], ['Meguilá', 'É lida em Purim'],
    ['Serviço de oração', 'Shacharit, Minchá ou Arvit'], ['Sidur', 'Você reza por ele'], ['Mezuzá', 'É fixada no batente da porta'], ['Casamento', 'Chupá, noiva e noivo'],
    ['Convite', 'Você recebe antes de um evento'], ['Celebração', 'Uma ocasião grande e alegre, com muita gente'], ['Dança', 'Mover-se ao ritmo da música'], ['Violão', 'Um instrumento musical de seis cordas'],
    ['Natação', 'Você nada numa piscina ou no mar'], ['Caminhão', 'Um veículo grande que transporta mercadorias'], ['Navio', 'Navega no mar, maior que um barco'], ['Semáforo', 'Vermelho, amarelo e verde'],
    ['Calçada', 'Você anda por ela ao lado da rua'], ['Bairro', 'Algumas ruas próximas numa cidade'], ['Clínica', 'Você vai lá quando não se sente bem'], ['Remédio', 'Você toma para melhorar'],
    ['Vacina', 'Uma injeção que protege contra doenças'], ['cobertor', 'Você se cobre com ele à noite'], ['gaveta', 'Sai de uma gaveta ou armário'], ['Escova', 'Você escova os dentes com ela'],
    ['máquina', 'Faz o trabalho no nosso lugar'], ['Roupa para lavar', 'Roupas que precisam de limpeza'], ['vassoura', 'Você limpa o chão com ele'], ['Shopping', 'Muitas lojas sob o mesmo teto'],
    ['Trabalho', 'Você vai lá de manhã e recebe um salário'], ['Reunião', 'Você se encontra nela no horário marcado'], ['Pensamento', 'Passa pela sua mente'], ['Ideia', 'Surge de repente na sua cabeça'],
    ['Esperança', 'Esperar e acreditar que as coisas vão dar certo'], ['Fé', 'Confiança no que não se vê'], ['Serenidade', 'Tranquilidade e calma no coração'], ['Amizade', 'O vínculo entre bons amigos'],
    ['Beijo', 'Você dá no rosto'], ['Abraço', 'Envolver alguém com os braços'], ['Heroísmo', 'Grande coragem num momento difícil'], ['Liberdade', 'No Pessach passamos da escravidão para isto'],
    ['País', 'Tem bandeira, hino e fronteiras'], ['Governo', 'O primeiro-ministro e os ministros do gabinete'], ['Soldada', 'Uma mulher que serve no exército'], ['Salvar', 'Você a deixa de guarda à noite para todos dormirem em paz'],
    ['Palácio', 'Um rei vive nele'], ['Princesa', 'A filha de um rei'], ['Dragão', 'Uma criatura de conto de fadas que solta fogo pela boca'], ['Pirata', 'Um ladrão do mar com tapa-olho'],
    ['fechadura', 'Abre só com chave'], ['pássaro', 'Voa e canta na árvore'], ['coruja', 'Um pássaro que fica acordado à noite'], ['polvo', 'Um animal marinho com oito braços'],
    ['água-viva', 'Transparente, vive no mar e pica'], ['aranha', 'Tece uma teia'], ['Caracol', 'Rasteja devagar com a casa nas costas'], ['minhoca', 'Vive na terra e também na maçã'],
    ['Lírio', 'Uma flor com espinhos e um nome de menina'], ['crisântemo', 'Uma flor amarela e branca no campo'], ['anêmona', 'Uma flor vermelha de inverno em Israel'], ['narciso', 'Uma flor branca e perfumada de inverno'],
    ['romã', 'Uma fruta com muitas sementes vermelhas'], ['uvas', 'Crescem em cachos na videira'], ['melancia', 'Uma fruta verde por fora e vermelha por dentro'], ['fermento', 'Você a adiciona à massa para ela crescer'],
    ['sobremesa', 'Vem no final da refeição e é doce'], ['Sefarim', 'Há muitos deles na biblioteca'], ['Jardinagem', 'Plantar, regar e cuidar'], ['Festa', 'Música, amigos e diversão'],
    ['Voos', 'Você decola neles para viajar ao exterior'], ['Colchão', 'Você se deita nele na cama']
  ].filter(function (w) { return w[0].length === 5; });
  // 13.11.2026: עוד 110 מילים. נכנסות אחרי הרשימה הראשונה, כך שהמילה היומית של הימים הקודמים לא משתנה.
  var MORE = [
    ['limão', 'Uma fruta amarela e azeda'], ['pêssego', 'Uma fruta aveludada com caroço'], ['Figos', 'Uma fruta doce, uma das Sete Espécies'], ['Tâmaras', 'Uma fruta doce que cresce numa palmeira'],
    ['Azeitonas', 'Delas se faz óleo'], ['lentilhas', 'Leguminosas usadas para fazer sopa'], ['escalope', 'Peito de frango empanado e frito'], ['Torradeira', 'Um aparelho que torra o pão'],
    ['poltrona', 'Uma poltrona macia e confortável, com braços'], ['cortina', 'Tecido que você pendura na janela'], ['Elevador', 'Você o usa para se deslocar entre andares'], ['ouriço', 'Um pequeno animal com espinhos nas costas'],
    ['Coruja-das-torres', 'Uma ave noturna, parente da coruja'], ['cegonha', 'Uma ave migratória de pernas longas e bico comprido'], ['pato', 'Uma ave aquática que faz nhec-nhec'], ['Filhote de cachorro', 'Um cachorro pequeno e fofo'],
    ['Camaleão', 'Um lagarto que muda de cor'], ['Gafanhoto', 'Um inseto que pula e canta'], ['Íris', 'Uma flor roxa e alta'], ['senécio', 'Uma pequena flor amarela que floresce no inverno'],
    ['Cogumelo', 'Cresce na floresta depois da chuva'], ['Cacto', 'Uma planta espinhosa do deserto'], ['Amendoeira', 'Uma árvore que floresce branca no Tu BiShvat'], ['Guarda-sol de praia', 'Protege você do sol na praia'],
    ['Camisa', 'Você a veste na parte de cima do corpo'], ['Saia', 'Peça de roupa que cai da cintura'], ['Joias', 'Um anel, colar ou pulseira'], ['Colar', 'Joia usada no pescoço'],
    ['Gravata', 'Você a amarra na gola'], ['Cinto', 'Segura sua calça'], ['Luvas', 'Mantêm suas mãos aquecidas no frio'], ['Boletim escolar', 'Você o recebe no fim do ano letivo'],
    ['Pausa', 'Recreio entre uma aula e outra'], ['Impressora', 'Imprime as páginas do computador'], ['Diretora', 'Ela dirige a escola'], ['médica', 'Cuida de pessoas doentes'],
    ['engenheiro', 'Projeta prédios e pontes'], ['Policial feminina', 'Faz cumprir a lei'], ['Caminhão de bombeiros', 'Um veículo vermelho que apaga incêndios'], ['Patinete', 'Uma pequena motocicleta'],
    ['Táxi', 'Você anda nele e paga ao motorista'], ['Túnel', 'Uma estrada que passa por baixo de uma montanha'], ['Estacionamento', 'Lugar onde os carros ficam estacionados'], ['Kipur', 'O grande dia de jejum'],
    ['Etrog', 'Uma das Quatro Espécies'], ['Decoração', 'Você a pendura na sucá'], ['Entrega', 'No Purim enviamos ___ manot'], ['Kidush', 'Recitado sobre o vinho na noite de sexta-feira'],
    ['Havdalá', 'Recitada após o Shabat, com vela e especiarias'], ['Especiarias', 'Você as cheira na Havdalá'], ['Yeshivá', 'Lugar onde se estuda a Torá'], ['Mitzvá', 'Aos 13 anos: Bar ___'],
    ['Gratidão', 'Uma palavra mais formal para agradecer'], ['Humildade', 'Modéstia, sem orgulho'], ['União', 'Quando todos estão juntos, como um só'], ['Sucesso', 'Quando alcançamos o que queríamos'],
    ['Competição', 'Onde as pessoas competem pelo primeiro lugar'], ['Lágrimas', 'Caem dos seus olhos quando você chora'], ['Saudade', 'O sentimento quando sentimos falta de alguém'], ['Surpresa', 'Algo bom que não esperávamos'],
    ['Ingresso', 'Você o apresenta na entrada de um espetáculo'], ['Apresentação', 'Um cantor no palco diante do público'], ['Violino', 'Um instrumento musical tocado com arco'], ['Bateria', 'Você as toca no ritmo'],
    ['Piano', 'Um instrumento musical com teclas pretas e brancas'], ['Coral', 'Um grupo que canta junto'], ['Pincel', 'Você pinta com ele usando aquarela'], ['Fogueira', 'Uma grande fogueira no Lag BaÔmer'],
    ['Tesouro', 'Um tesouro escondido'], ['Monstro', 'Uma criatura assustadora dos contos de fadas'], ['Mensagem', 'Você a envia pelo celular'], ['Pilha', 'Alimenta o controle remoto'],
    ['Alto-falante', 'Deixa o som mais alto'], ['Robô', 'Uma máquina que realiza trabalho por conta própria'], ['Kibutz', 'Uma comunidade cooperativa'], ['Restaurante', 'Onde você come fora'],
    ['Mercado', 'Uma pequena loja de bairro'], ['Netos', 'Os filhos dos seus filhos'], ['Sobrinho', 'Filho de irmão ou irmã'], ['Bebê', 'Nascido há pouco tempo'],
    ['Berço', 'Uma cama pequena para bebê'], ['Fralda', 'Você a troca no bebê'], ['Escrita', 'O que você faz com a caneta'], ['Leitura', 'O que você faz com um livro'],
    ['Contagem', 'Um, dois, três…'], ['Caminhada', 'Locomover-se a pé'], ['Pular', 'O que você faz com uma corda de pular'], ['Escalada', 'Subir uma parede ou uma montanha'],
    ['Cozinhar', 'Preparar comida no fogão'], ['Assar', 'Fazer um bolo no forno'], ['Tocar música', 'O que você faz com um instrumento musical'], ['Pintar', 'O que você faz com desenhos para colorir'],
    ['Fotografia', 'O que você faz com uma câmera'], ['Trilha', 'O caminho que você segue numa caminhada'], ['vaso', 'Um recipiente para flores'], ['Verduras', 'Tomate, pepino e cenoura'],
    ['Frutas', 'Maçã, banana e pera'], ['Saladas', 'Servidas junto com a refeição'], ['Chapéu de aba larga', 'Um chapéu com aba larga'], ['Reino', 'Um país que tem rei'],
    ['Contos de fadas', 'Histórias sobre princesas e dragões'], ['Gravetos', 'Pequenos galhos secos'], ['Lanternas', 'Iluminam o escuro'], ['Mirantes', 'Um ponto de observação'],
    ['Barbatana', 'Peixes e tubarões têm'], ['Gaivotas', 'Aves marinhas brancas'], ['Conchas', 'Você as coleta na praia'], ['Coral', 'Cresce em um recife no mar'],
    ['Cavernas', 'Espaços ocos dentro da rocha'], ['Florestas', 'Muitas árvores juntas']
  ].filter(function (w) { return w[0].length === 5; });
  // 22.11.2026: עוד 47 מילים, בסוף הרשימה כדי שהמילה היומית של הימים הקודמים לא תשתנה.
  var MORE2 = [
    ['Bananas', 'Uma fruta amarela que você descasca'],
    ['Peras', 'Uma fruta suculenta em formato de gota'],
    ['Cebolas', 'Trazem lágrimas quando você as corta'],
    ['Cenouras', 'Uma verdura laranja que os coelhos adoram'],
    ['salsicha', 'Você a come no pão'],
    ['ervilhas', 'Sementes verdes numa vagem'],
    ['Chiclete', 'Você o mastiga e não engole'],
    ['Presentes', 'Dados em aniversários'],
    ['Campainha', 'Toca na escola'],
    ['Navio', 'Navega no mar'],
    ['Trens', 'Viajam sobre trilhos'],
    ['Pontos', 'Onde você espera o ônibus'],
    ['Jornal', 'Você lê as notícias nele'],
    ['milon', 'Onde você consulta o significado de uma palavra'],
    ['Chave de fenda', 'Gira parafusos'],
    ['Lápis', 'Você escreve com ele e pode apagar'],
    ['Quiz', 'Perguntas e respostas para um concurso'],
    ['Dado', 'Você o joga no gamão'],
    ['Termômetro', 'Você mede a temperatura com ele'],
    ['Onda de calor', 'Um dia quente e seco'],
    ['Raios', 'Um clarão no céu antes do trovão'],
    ['Trovão', 'Um som forte no céu'],
    ['Chuvas', 'Cai das nuvens'],
    ['Nuvens', 'Coisas brancas no céu'],
    ['Duna', 'Um monte de areia'],
    ['Riachos', 'Água correndo entre as montanhas'],
    ['Lagos', 'Grandes corpos de água em terra firme'],
    ['Vales', 'Terreno baixo entre montanhas'],
    ['Pedras', 'Pedras grandes'],
    ['Ashdod', 'Uma cidade portuária no sul'],
    ['Netânia', 'Uma cidade no litoral'],
    ['Holon', 'Uma cidade perto de Tel Aviv'],
    ['Tiberíades', 'Uma cidade na margem do Mar da Galileia'],
    ['Levítico', 'O terceiro livro da Torá'],
    ['No deserto', 'O quarto livro da Torá'],
    ['Deuteronômio', 'O quinto livro da Torá'],
    ['Abraão', 'Pai da nação'],
    ['Arão', 'Irmão de Moisés, o primeiro Kohen'],
    ['Samuel', 'Um profeta e juiz'],
    ['Elias', 'O profeta que sobe num redemoinho'],
    ['Sansão', 'Um herói muito forte'],
    ['Mordecai', 'Tio de Ester']
  ];
  var FIN = { 'ך': 'Kaf', 'ם': 'Mem', 'ן': 'Nun', 'ף': 'Pe', 'ץ': 'Tsadi' }, TOFIN = { 'Kaf': 'ך', 'Mem': 'ם', 'Nun': 'ן', 'Pe': 'ף', 'Tsadi': 'ץ' };
  function norm(s) { return s.replace(/[ךםןףץ]/g, function (c) { return FIN[c]; }); }
  function show(ch, pos) { return pos === 4 && TOFIN[ch] ? TOFIN[ch] : ch; }
  var ORDER = CH.shuffle(WORDS, CH.rng('mila-order-v1')).concat(CH.shuffle(MORE, CH.rng('mila-order-v2'))).concat(CH.shuffle(MORE2, CH.rng('mila-order-v3')));
  function todayIdx() { var i = (CH.dayNum() - 1) % ORDER.length; return i < 0 ? i + ORDER.length : i; }

  // ---------- מצב ----------
  var data = CH.load(G); data.dist = data.dist || [0, 0, 0, 0, 0, 0, 0];
  var W = null, guesses = [], cur = '', won = false, lost = false, mode = 'daily', hint = false, keys = {};
  function say(t) { $('ml-msg').textContent = t || ''; }
  function persist() {
    var s = CH.load(G); s.dist = data.dist;
    s.cur = { key: W.key, g: guesses, h: hint, done: won || lost };
    data.cur = s.cur; CH.save(G, s);
  }
  function start(m, vi) {
    if (m !== 'vs') CH.vsReset();
    mode = m; guesses = []; cur = ''; won = false; lost = false; hint = false; keys = {}; $('ml-win').innerHTML = ''; say('');
    var key, w, i;
    if (m === 'daily') { i = todayIdx(); key = 'mila-daily-' + CH.today(); }
    else if (m === 'vs') { i = vi; key = 'mila-vs-' + vi + '-' + Date.now(); }
    else { i = Math.floor(Math.random() * ORDER.length); key = 'mila-practice-' + Date.now(); }
    w = ORDER[i];
    W = { word: norm(w[0]), raw: w[0], clue: w[1], key: key, i: i };
    var sv = data.cur;
    if (m === 'daily' && sv && sv.key === key) { guesses = sv.g || []; hint = !!sv.h; guesses.forEach(function (g) { score(g).forEach(function (s, k) { mark(g[k], s); }); }); won = guesses.indexOf(W.word) > -1; lost = !won && guesses.length >= 6; }
    $('ml-label').textContent = m === 'daily' ? 'Palavra do dia · #' + CH.dayNum() : m === 'vs' ? 'Desafio do criador' : 'Ilimitado · Palavra aleatória';
    $('ml-clue').hidden = !hint; $('ml-clue').textContent = '💡 ' + W.clue;
    draw();
    if (won || lost) { say(won ? 'Você acertou a palavra de hoje ✓ Uma nova palavra aguarda você amanhã.' : 'A palavra de hoje era: ' + W.raw + '. Uma nova palavra aguarda você amanhã.'); $('ml-clue').hidden = false; }
    persist();
  }

  // ---------- ניקוד: זהב = במקום, טורקיז = במילה, כהה = לא במילה ----------
  function score(g) {
    var res = [0, 0, 0, 0, 0], left = {};
    for (var i = 0; i < 5; i++) { if (g[i] === W.word[i]) res[i] = 2; else left[W.word[i]] = (left[W.word[i]] || 0) + 1; }
    for (var j = 0; j < 5; j++) if (res[j] !== 2 && left[g[j]]) { res[j] = 1; left[g[j]]--; }
    return res;
  }
  function mark(ch, s) { if ((keys[ch] || -1) < s) keys[ch] = s; }

  // ---------- ציור ----------
  var CLS = ['no', 'in', 'ok'];
  function draw() {
    var h = '';
    for (var r = 0; r < 6; r++) {
      var g = guesses[r], sc = g ? score(g) : null, row = g || (r === guesses.length ? cur : '');
      h += '<div class="ml-row' + (r === guesses.length && !won && !lost ? ' now' : '') + '">';
      for (var c = 0; c < 5; c++) h += '<span class="' + (sc ? CLS[sc[c]] : row[c] ? 'typed' : '') + '">' + (row[c] ? show(row[c], c) : '') + '</span>';
      h += '</div>';
    }
    $('ml-grid').innerHTML = h;
    $('ml-kb').querySelectorAll('[data-l]').forEach(function (b) {
      var l = norm(b.getAttribute('data-l')); if (l.length !== 1) return;
      b.className = keys[l] === 2 ? 'ok' : keys[l] === 1 ? 'in' : keys[l] === 0 ? 'no' : '';
    });
    $('ml-hint').disabled = hint || won || lost;
  }

  // ---------- קלט ----------
  var startedUse = false;
  function type(ch) { if (won || lost || cur.length >= 5) return; cur += norm(ch); draw(); }
  function back() { if (won || lost) return; cur = cur.slice(0, -1); draw(); }
  function enter() {
    if (won || lost) return;
    if (cur.length < 5) { say('São necessárias cinco letras'); shake(); return; }
    if (!startedUse) { startedUse = true; CH.used(TOOL, 'start', { mode: mode }); }
    var g = cur; guesses.push(g); cur = '';
    score(g).forEach(function (s, k) { mark(g[k], s); });
    won = g === W.word; lost = !won && guesses.length >= 6;
    draw(); persist(); say('');
    if (won || lost) finish();
  }
  function shake() { var r = $('ml-grid').querySelector('.now'); if (!r) return; r.classList.remove('shake'); void r.offsetWidth; r.classList.add('shake'); }
  $('ml-kb').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var k = b.getAttribute('data-l');
    if (k === 'del') back(); else if (k === 'enter') enter(); else type(k);
  });
  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input,textarea,select')) return;
    if (/^[א-ת]$/.test(e.key)) { type(e.key); e.preventDefault(); }
    else if (e.key === 'Backspace') { back(); e.preventDefault(); }
    else if (e.key === 'Enter') { enter(); e.preventDefault(); }
  });
  $('ml-hint').onclick = function () { if (hint || won || lost) return; hint = true; $('ml-clue').hidden = false; draw(); persist(); CH.used(TOOL, 'hint', { mode: mode }); };

  // ---------- סיום ----------
  function finish() {
    $('ml-clue').hidden = false;
    var daily = mode === 'daily', st = CH.stats(G);
    if (won) { st = CH.record(G, daily, 1, hint ? 1 : 0); if (daily) data.dist[guesses.length - 1]++; }
    else if (daily) data.dist[6]++;
    persist();
    CH.used(TOOL, won ? 'solve' : 'fail', { mode: mode, tries: guesses.length, hint: hint ? 1 : 0 });
    var dots = guesses.map(function (g) { return score(g).map(function (s) { return ['⚫', '🔵', '🟡'][s]; }).join(''); }).join('\n');
    var share = '🔤 Wordle em hebraico' + (daily ? ' #' + CH.dayNum() : mode === 'vs' ? ' · Desafio do criador' : ' · Ilimitado') + '\n' + (won ? 'Acertei em ' + guesses.length + ' de 6' : 'Desta vez não consegui') + (hint ? ' (com uma dica)' : '') + '\n' + dots + (daily && won && st.streak ? '\n🔥 Sequência ' + CH.days(st.streak) : '') + '\nE você? 😉';
    var max = Math.max.apply(0, data.dist) || 1;
    var bars = '<div class="ml-dist"><b>Suas tentativas na palavra do dia</b>' + data.dist.map(function (n, i) {
      return '<div><span>' + (i < 6 ? i + 1 : '✕') + '</span><i style="width:' + Math.max(6, Math.round(n / max * 100)) + '%"' + (won && daily && i === guesses.length - 1 ? ' class="me"' : '') + '>' + n + '</i></div>';
    }).join('') + '</div>';
    var next = [{ label: daily ? 'Outra palavra, ilimitado →' : 'Outra palavra →', fn: function () { tab('practice'); } }];
    CH.win({ tool: TOOL, el: $('ml-win'), daily: daily && won, stats: st,
      title: won ? (guesses.length <= 2 ? 'Incrível! 🎉' : guesses.length <= 4 ? 'Muito bem! 🎉' : 'Acertou! 🎉') : 'Por pouco! A palavra era ' + W.raw,
      line: '<span>A palavra: <b>' + W.raw + '</b></span><span>' + W.clue + '</span>',
      extra: daily ? bars : '', share: share, next: next,
      vs: { g: 'mila', i: W.i }, vsMine: { t: won ? guesses.length : 7, h: hint ? 1 : 0, q: 'tries' }, vsWhat: 'Mesma palavra',
      vsMsg: won ? '⚔️ Desafio Palavra do Dia: acertei esta palavra em ' + guesses.length + ' tentativas' + (hint ? ' (com uma dica)' : '') + '. Você consegue fazer em menos?' : '⚔️ Desafio Palavra do Dia: esta palavra me venceu. Você consegue acertar?' });
  }

  // ---------- לשוניות ----------
  function tab(m) {
    CH.vsReset();
    document.querySelectorAll('#ml-tabs button').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-m') === m); });
    start(m);
  }
  document.querySelectorAll('#ml-tabs button').forEach(function (b) { b.onclick = function () { tab(b.getAttribute('data-m')); }; });
  var V = CH.vsIn && CH.vsIn.g === 'mila' && ORDER[CH.vsIn.i] ? CH.vsIn : null;
  if (V && V.i === todayIdx()) { tab('daily'); CH.vsStart(TOOL, 'Esta palavra'); }
  else if (V) { document.querySelectorAll('#ml-tabs button').forEach(function (b) { b.setAttribute('aria-selected', 'false'); }); start('vs', V.i); CH.vsStart(TOOL, 'Esta palavra'); }
  else tab('daily');

  // התראה יומית "המילה של היום מחכה" - רק באפליקציית אנדרואיד (window.HakelimApp)
  (function () {
    var box = $('ml-rem'), A = window.HakelimApp; if (!box || !A || !A.setReminder) return;
    var on = $('ml-rem-on'), tm = $('ml-rem-time'), K = 'kelim_mila_rem', s = { on: false, h: 20, m: 0 };
    try { s = JSON.parse(localStorage.getItem(K)) || s; } catch (e) {}
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    box.hidden = false; on.checked = !!s.on; tm.value = pad(s.h) + ':' + pad(s.m);
    function apply() {
      var p = (tm.value || '20:00').split(':'); s = { on: on.checked, h: +p[0] || 0, m: +p[1] || 0 };
      try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) {}
      try { A.setReminder(s.on, s.h, s.m); } catch (e) {}
      CH.used(TOOL, s.on ? 'reminder_on' : 'reminder_off', {});
    }
    on.addEventListener('change', apply); tm.addEventListener('change', apply);
    try { A.setReminder(s.on, s.h, s.m); } catch (e) {}
  })();
})();
