// חידון חנוכה למשפחה: שלוש רמות, 10 שאלות בכל סיבוב, הסבר קצר אחרי כל תשובה, ושני צוותים לשולחן.
// השאלות: גמרא שבת כא ע"ב, "על הניסים", נוסח ההדלקה (עדות המזרח) ומנהגי מרוקו מדף החנוכה.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('cd-app')) return;
  // [שאלה, תשובה נכונה, [3 תשובות לא נכונות], הסבר]
  var Q = {
    ktanim: [
      ['Quantos dias se celebra Chanucá?', '8 dias', ['7 dias', '3 dias', '10 dias'], 'Oito dias, como os oito dias em que o óleo ardeu.'],
      ['Quantas velas se acendem na primeira noite, sem o shamash?', 'Uma vela', ['Duas velas', 'Oito velas', 'Quatro velas'], 'Uma vela na primeira noite e depois se acrescenta uma a cada noite.'],
      ['Como se chama a vela que serve para acender as outras?', 'O shamash', ['O rei', 'O guardião', 'O macabeu'], 'O shamash «serve» às outras velas: por isso fica separado ou mais alto.'],
      ['O que os hasmoneus encontraram no Templo?', 'Um frasco de azeite puro', ['Um Sefer Torá', 'Uma espada de ouro', 'Oito sevivonim'], 'Os gregos tinham contaminado todos os azeites: só se achou um frasco com o selo do Cohen Gadol.'],
      ['Para quantos dias bastava o azeite do frasco?', 'Para um dia', ['Para oito dias', 'Para uma semana', 'Para um mês'], 'Havia azeite só para um dia e por milagre ardeu oito dias.'],
      ['O que está escrito no sevivon na terra de Israel?', 'נ ג ה פ', ['נ ג ה ש', 'א ב ג ד', 'ש ל ו ם'], '«Um grande milagre aconteceu aqui» (nes gadol hayá po). Fora de Israel escreve-se a letra shin (ש): «um grande milagre aconteceu ali».'],
      ['Qual comida frita em óleo se come em Chanucá?', 'Sufganiot e latkes', ['Matzot', 'Orelhas de Haman', 'Maçã com mel'], 'As comidas com óleo lembram o milagre do frasco.'],
      ['Qual herói conduziu os hasmoneus à batalha?', 'Yehudá HaMacabi', ['O rei Davi', 'Moshé Rabenu', 'Sansão'], 'Yehudá, filho de Matitiyahu, dirigiu a guerra contra o exército grego.'],
      ['Quantas velas se acendem na oitava noite, sem o shamash?', 'Oito velas', ['Uma vela', 'Sete velas', 'Nove velas'], 'Na última noite arderão as oito velas, além do shamash.'],
      ['O que os gregos contaminaram no Templo?', 'Os azeites', ['O pão', 'A água', 'As frutas'], 'Ao entrar no Santuário, os gregos contaminaram todos os azeites.'],
      ['Pode-se ler à luz das velas de Chanucá?', 'Não, só se olham', ['Sim, para isso elas servem', 'Só no oitavo dia', 'Só as crianças'], '«Não temos permissão para usá-las, mas apenas para olhá-las», diz o texto «Hanerot halalu».'],
      ['Do que trata o canto «Maoz Tzur»?', 'As salvações que Hashem concedeu ao povo de Israel', ['O Shabat', 'Só Purim', 'As sufganiot'], 'Cada estrofe de Maoz Tzur lembra uma salvação: Egito, Babilônia, Purim e Chanucá.']
    ],
    gdolim: [
      ['Em que data começa Chanucá?', 'Em 25 de Kislev', ['Em 15 de Shevat', 'Em 1º de Tevet', 'Em 14 de Adar'], 'A primeira vela se acende à noite, e o 25 de Kislev é o primeiro dia da festa.'],
      ['Quem foi o pai da família dos hasmoneus?', 'Matitiyahu, filho de Yochanan, o Cohen Gadol', ['Aarão, o cohen', 'Esdras, o escriba', 'O profeta Samuel'], 'Assim é mencionado na oração «Al Hanissim».'],
      ['Que acréscimo se recita em Chanucá na oração e no Birkat Hamazon?', 'Al Hanissim', ['Yaalé Veyavô', 'Anenu', 'Mashiv Haruach'], 'Em «Al Hanissim» se agradece pelo milagre e pela salvação da época dos hasmoneus.'],
      ['Que reino se levantou contra o povo de Israel na época de Chanucá?', 'O reino grego', ['O reino persa', 'O reino da Babilônia', 'O reino do Egito'], 'Assim é mencionado na oração «Al Hanissim».'],
      ['O que os gregos tentaram fazer com o povo de Israel?', 'Fazê-los esquecer a Torá e as mitzvot', ['Exilá-los na Babilônia', 'Escravizá-los no Egito', 'Cobrar-lhes um imposto'], 'Segundo «Al Hanissim»: fazê-los esquecer a Torá e afastá-los das mitzvot. A guerra era pelo espírito.'],
      ['Que bênção se acrescenta só na primeira noite?', 'Shehecheyanu', ['Boré peri hagafen', 'Hamotzi', 'Hagomel'], 'Na primeira noite se recitam três bênçãos; nas demais noites, duas.'],
      ['Quantas velas se acendem em toda a festa, sem os shamash?', '36', ['8', '44', '64'], '1+2+3+4+5+6+7+8 = 36. Com os shamash: 44.'],
      ['Que salmo se recita depois do acendimento segundo o rito sefardita?', 'Mizmor shir chanukat habait', ['Shir Hamaalot', 'Ashrei', 'Hashem Roê'], 'O Salmo 30. Seu título corresponde à inauguração do Templo.'],
      ['Que heroína está ligada às narrativas de Chanucá?', 'Judite', ['Ester', 'Débora', 'Rute'], 'Judite salvou sua cidade do exército inimigo.'],
      ['Que mês começa no meio de Chanucá?', 'Tevet', ['Shevat', 'Adar', 'Cheshvan'], 'Rosh Chodesh Tevet cai durante a festa e acrescenta-se a oração de Musaf de Rosh Chodesh.'],
      ['De que lugar os hasmoneus saíram para a guerra?', 'Modiin', ['Jerusalém', 'Hebron', 'Safed'], 'Matitiyahu e seus filhos viviam em Modiin, e ali começou a revolta.'],
      ['O que significa a palavra «Chanucá»?', 'A reinauguração do altar e do Templo', ['O descanso', 'A luz', 'O azeite'], 'Depois da vitória, o Templo foi purificado e o altar foi reinaugurado.']
    ],
    mevugarim: [
      ['Em que tratado do Guemará aparece a narrativa do milagre do frasco?', 'Shabat', ['Berachot', 'Meguilá', 'Pesachim'], 'Tratado Shabat, página 21b: «מאי חנוכה?» (O que é Chanucá?).'],
      ['Segundo a escola de Hilel, como se acende?', 'Acrescenta-se uma vela a cada noite', ['Começa-se com oito e vai-se diminuindo', 'Uma vela a cada noite', 'Oito velas a cada noite'], 'A escola de Hilel: «vai-se acrescentando». Assim é o costume.'],
      ['E segundo a escola de Shamai?', 'Começa-se com oito e vai-se diminuindo', ['Acrescenta-se uma vela a cada noite', 'Uma vela a cada noite', 'Só duas velas'], 'A escola de Shamai: «no primeiro dia acendem-se oito e depois vai-se diminuindo».'],
      ['Segundo a Guemará, o que é essencial na mitzvá?', 'Uma vela por lar a cada noite', ['Oito velas por pessoa', 'Uma vela só na sinagoga', 'Uma vela só na primeira noite'], '«A mitzvá de Chanucá: uma vela por cada homem e sua casa». O resto é embelezamento (hidur).'],
      ['Quantos dias se recita o Halel completo em Chanucá?', 'Os oito dias', ['Só no primeiro dia', 'Só no Shabat', 'Nenhum dia'], 'Nos oito dias se recita o Halel inteiro.'],
      ['Que nome está assinado em acróstico nas estrofes de «Maoz Tzur»?', 'Mordechai', ['Yehudá', 'Abraão', 'Matitiyahu'], 'O sinal no sidur: «מרדכי חזק» (Mordechai, seja forte): מ, ר, ד, כ, י e depois ח, ז, ק.'],
      ['«Mizmor shir chanukat habait»: a qual capítulo dos Salmos pertence?', 'Salmo 30', ['Salmo 23', 'Salmo 91', 'Salmo 150'], 'Salmo 30, «ארוממך ה׳ כי דליתני» (Eu te exaltarei, Hashem, porque me levantaste).'],
      ['O que significa «pirsumei nissa»?', 'Divulgar o milagre', ['Conservar o azeite', 'Rezar em comunidade', 'Comer sufganiot'], 'As velas servem para dar a conhecer o milagre a todos que as veem.'],
      ['Segundo o costume marroquino, acende-se antes ou depois de Arvit?', 'Depois de Arvit', ['Antes de Arvit', 'Só de manhã', 'No meio de Arvit'], 'No Marrocos sempre se acendia depois de Arvit, e rezava-se cedo, ao pôr do sol.'],
      ['Segundo o costume marroquino, o que se faz no nono dia?', 'Uma fogueira onde se queimam os pavios e o azeite que sobraram', ['Jejua-se', 'Acende-se mais uma vela', 'Lê-se a Meguilá'], 'Uma grande fogueira, em público e com alegria.'],
      ['Como se saúda em Chanucá segundo o costume marroquino?', '«Chanucá abençoada»', ['«Gmar chatimá tová»', '«Festa kasher e alegre»', '«Shaná tová»'], 'Assim costumavam saudar.'],
      ['O que se responde, segundo o costume marroquino, depois das bênçãos do acendimento?', 'Um «amém» longo e melodioso', ['Guarda-se silêncio', 'Só «Baruch hu uvaruch shemô»', 'Aplaude-se'], 'Assim respondem os judeus do Marrocos há gerações.'],
      ['Segundo o costume marroquino, em que altura se colocava a chanukiá?', 'Acima de dez tefachim, dentro de casa', ['Só no chão', 'Só fora de casa', 'Exatamente abaixo de três tefachim'], 'Como se acendia dentro, não se insistia em acender abaixo dos dez tefachim.']
    ]
  };
  var LV = { ktanim: 'Crianças pequenas', gdolim: 'Crianças maiores', mevugarim: 'Adultos' };
  var game = null;
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function start(lv) {
    var teams = $('cd-teams').checked;
    game = { lv: lv, list: shuffle(Q[lv]).slice(0, 10), i: 0, score: [0, 0], teams: teams };
    if (window.toolUsed) window.toolUsed('chanuka_chidon', { how: 'add' });
    ask();
  }
  function who() { return game.teams ? (game.i % 2 === 0 ? 'Equipe A' : 'Equipe B') : ''; }
  function ask() {
    var q = game.list[game.i], opts = shuffle([q[1]].concat(q[2]));
    $('cd-app').innerHTML = '<p class="cd-k">' + LV[game.lv] + ' · Pergunta ' + (game.i + 1) + ' de ' + game.list.length + (game.teams ? ' · vez de <b>' + who() + '</b>' : '') + '</p>' +
      '<h2 class="cd-q">' + esc(q[0]) + '</h2><div class="cd-opts">' +
      opts.map(function (o) { return '<button type="button" class="cd-o">' + esc(o) + '</button>'; }).join('') + '</div><div id="cd-fb"></div>';
    [].forEach.call(document.querySelectorAll('.cd-o'), function (b) { b.onclick = function () { answer(b, q); }; });
  }
  function answer(btn, q) {
    var ok = btn.textContent === q[1];
    if (ok) game.score[game.teams ? game.i % 2 : 0]++;
    [].forEach.call(document.querySelectorAll('.cd-o'), function (b) { b.disabled = true; if (b.textContent === q[1]) b.classList.add('ok'); });
    if (!ok) btn.classList.add('no');
    var last = game.i === game.list.length - 1;
    $('cd-fb').innerHTML = '<p class="cd-fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? 'Correto! 🎉' : 'Desta vez não.') + '</b> ' + esc(q[3]) + '</p>' +
      '<button type="button" class="btn btn-gold" id="cd-next">' + (last ? 'Ver o resultado' : 'Próxima pergunta') + '</button>';
    $('cd-next').onclick = function () { game.i++; if (last) end(); else ask(); };
    $('cd-next').focus();
  }
  function end() {
    var s = game.score, txt, msg;
    if (game.teams) {
      txt = 'Equipe A: ' + s[0] + ' · Equipe B: ' + s[1];
      msg = s[0] === s[1] ? 'Empate! Todos ganham 🕎' : (s[0] > s[1] ? 'Ganhou a equipe A! 🕎' : 'Ganhou a equipe B! 🕎');
    } else {
      txt = s[0] + ' de ' + game.list.length;
      msg = s[0] >= 9 ? 'Campeões de Chanucá! 🕎' : (s[0] >= 6 ? 'Muito bem! 🕎' : 'Cada vela soma luz. Jogamos de novo? 🕎');
    }
    var share = 'Jogamos um quiz de Chanucá (' + LV[game.lv] + '): ' + txt + '. Quem vai se sair melhor? 🕎\n' + location.origin + '/kodesh/chanuka/chidon/pt/';
    $('cd-app').innerHTML = '<p class="cd-k">' + LV[game.lv] + '</p><h2 class="cd-q">' + msg + '</h2><p class="cd-score">' + txt + '</p>' +
      '<div class="actions"><button type="button" class="btn btn-gold" id="cd-again">Jogar de novo</button>' +
      '<button type="button" class="btn btn-line" id="cd-lv">Mudar de nível</button>' +
      '<a class="btn btn-line" id="cd-wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(share) + '"><svg class="ic"><use href="#wa"/></svg> Desafiar outra família</a></div>';
    $('cd-again').onclick = function () { start(game.lv); };
    $('cd-lv').onclick = menu;
    $('cd-wa').onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_chidon', { how: 'wa' }); };
  }
  function menu() {
    $('cd-app').innerHTML = '<h2 class="cd-q">Escolha um nível</h2><div class="cd-lvls">' +
      Object.keys(LV).map(function (k) { return '<button type="button" class="cd-lv" data-lv="' + k + '"><b>' + LV[k] + '</b><span>' + Q[k].length + ' perguntas, 10 por rodada</span></button>'; }).join('') + '</div>';
    [].forEach.call(document.querySelectorAll('.cd-lv'), function (b) { b.onclick = function () { start(b.getAttribute('data-lv')); }; });
  }
  window.CHANUKA_CHIDON = Q;
  menu();
})();
