/* תרומות ומעשרות: כותבים פרי, ירק או מצב. נוצר ע"י tools/gen_trumot.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var BLESS = 'בָּרוּךְ אַתָּה יי אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ לְהַפְרִישׁ תְּרוּמוֹת וּמַעַשְׂרוֹת';
  var CODES = {"b":"Separa-se, com berachá","s":"Separa-se, sem berachá","d":"Separa-se. Se é certo que não foi separado: com berachá. Em caso de dúvida: sem berachá","n":"Não é preciso separar","c":"Depende. Leia os detalhes","q":"Pergunte a um rabino"};
  var SOURCES = [{"id":"shuk","name":"Comprado na feira ou em loja sem supervisão","words":["feira mercado","na feira no mercado","da feira do mercado","barraca banca","verdureiro quitanda","do verdureiro da quitanda","sem","sem","comprei"],"code":"s","note":"Segundo o rabino, hoje em dia não é certo que o maasser da maioria das frutas da feira tenha sido separado, e por isso, enquanto não se esclarecer, separa-se sem berachá.","urls":["https://ravazriel.co.il/shela-46483.html"],"pn":["same","Quando surge a dúvida se o maasser das frutas foi separado, separa-se tudo sem berachá. Quanto ao maasser rishon e ao maasser ani, não há obrigação de dá-los ao levi e ao pobre; as terumot são colocadas embrulhadas no lixo, e o maasser sheni é resgatado sobre uma perutá.","https://ph.yhb.org.il/17-08-13/"]},{"id":"hechsher","name":"Loja com certificado de supervisão","words":["supervisão","certificado","certificação","hechsher selo","kashrut","supermercado","no supermercado","do supermercado"],"code":"c","note":"Verduras embaladas, como as da Chasalat, nas quais está escrito que as terumot e os maasrot foram separados: não é preciso separar. Sobre produtos a granel em loja com certificado, não encontramos uma resposta explícita do rabino: verifique se o certificado está válido e se nele consta que foram separados, e em caso de dúvida pergunte a um rabino.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q30033"],"pn":["same","Em loja com certificado de kashrut, as terumot e os maasrot já estão separados, e por isso é preferível comprar nela. No caso de frutas e verduras de uma loja em que não se sabe se fazem a separação, é preciso verificar, e se não separaram, separa-se (17-38-09).","https://ph.yhb.org.il/17-02-11/"]},{"id":"mine","name":"Da árvore ou da minha horta, e levei para dentro de casa","words":["horta jardim","da horta do jardim","na horta no jardim","minha horta","quintal pátio","do quintal","no quintal","meu minha","da árvore"],"code":"b","note":"Produtos do quintal de vocês dos quais não foi feita a separação: separa-se um pouco mais de 1%, de cada espécie pela própria espécie, e recita-se a berachá antes da separação.","urls":["https://ravazriel.co.il/shela-43115.html"],"pn":["same","Quando é claro que não foi separado, separa-se com berachá um pouco mais de 1% para as terumot, e designa-se um lugar para os maasrot. Em caso de dúvida, separa-se sem berachá.","https://ph.yhb.org.il/17-10-01/"]},{"id":"tree","name":"Comer uma fruta de cada vez junto à árvore","words":["sob debaixo","embaixo","um uma"],"code":"n","note":"Achilat arai (consumo ocasional): colhe-se uma fruta, come-se junto à árvore, e só depois de terminar colhe-se mais uma. Se você colheu mais de uma, ou levou para dentro de casa (e é razoável que também para o carro): é obrigatório separar. Na romã e nas uvas, cada grão é considerado uma fruta, e por isso uma romã ou um cacho inteiro são obrigados.","urls":["https://ravazriel.co.il/shela-1156.html"],"pn":["differ","Em um quintal resguardado, é permitido comer sem separar apenas uma fruta pequena, que se come de uma só vez, como uma uva ou um figo. Uma fruta grande como uma maçã, ou duas frutas pequenas, já são obrigadas desde a colheita; quem subiu na árvore pode comer ali de modo ocasional (arai), enquanto não tiver descido para o quintal.","https://ph.yhb.org.il/17-08-08/"]},{"id":"katif","name":"Colheita própria no campo","words":["colheita colher","na colheita","colhemos"],"code":"s","note":"Separa-se antes de comer, também no campo, e sem berachá, pois segundo o rabino há várias dúvidas nesta separação. É possível colher uma quantidade, separar e comer, e assim várias vezes. Não se pode comer durante a colheita sem separar. Se o dono do campo já separou, não é preciso.","urls":["https://ravazriel.co.il/shela-43079.html#a3"],"pn":["none","",""]},{"id":"gift","name":"Presente de vizinho ou parente, de horta particular","words":["presente","vizinho","do vizinho","amigo","de amigo","recebi ganhei","recebemos ganhamos","parente","trouxeram"],"code":"d","note":"Todo aquele que recebe produtos de uma horta particular precisa verificar se foi feita a separação, ou separar por conta própria devido à dúvida (sem berachá). Quando é certo que não foi separado, recita-se a berachá.","urls":["https://ravazriel.co.il/t-04.10.01.06.html#q41122"],"pn":["same","Quando há dúvida se foram separados, separa-se sem berachá, e não há obrigação de dar os presentes monetários (maasser rishon e maasser ani). Quem deu tevel a um amigo por engano e não pode avisá-lo, separa por ele do que é seu (17-09-03).","https://ph.yhb.org.il/17-08-13/"]},{"id":"pot","name":"Vaso perfurado ou jardineira na varanda","words":["jardineira","na jardineira","varanda sacada","na varanda na sacada","perfurado furado"],"code":"b","note":"Um vaso perfurado é obrigado como qualquer verdura. Mesmo em uma jardineira numa varanda coberta, separa-se com berachá.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q45768"],"pn":["same","Um vaso perfurado tem a lei do solo, e separa-se. Quanto a um cultivo dentro da escola, o rabino orienta separar sem berachá. Sobre uma varanda coberta especificamente, não há um psak dele.","https://ph.yhb.org.il/17-08-12/"]},{"id":"potin","name":"Vaso não perfurado dentro de casa","words":["vaso","no vaso","casa","em casa"],"code":"q","note":"No passado, o rabino respondeu que também um vaso não perfurado é obrigado miderabanan (por decreto rabínico), e em uma resposta posterior escreveu que há diferença entre um vaso perfurado e um não perfurado. Por isso, pergunte a um rabino.","urls":["https://ravazriel.co.il/shela-30260.html"],"pn":["differ","O livro decide: daquilo que cresce dentro de casa separa-se sem berachá, pois há divergência se os sábios o obrigaram. Mesmo quando o vaso não é perfurado, não se deve ser leniente nisso; fora de casa, um vaso não perfurado é obrigado por determinação dos sábios, com berachá.","https://ph.yhb.org.il/17-08-12/"]},{"id":"water","name":"Cultivo em copo d'água","words":["água","na água","copo","no copo"],"code":"c","note":"Em uma resposta sobre verduras em um copo d'água, o rabino orientou separar sem berachá por causa da dúvida. Em uma resposta posterior, sobre uma horta hidropônica em uma varanda coberta, escreveu que há nisso uma divergência e muitos argumentos para dizer que não é preciso separar, e quem quiser, separe sem berachá.","urls":["https://ravazriel.co.il/t-04.10.03.09.html#q42744"],"pn":["differ","Em cultivos na água, há divergência se há obrigação, e na prática separa-se sem berachá. Brotos que cresceram de sementes são isentos.","https://ph.yhb.org.il/17-08-12/"]},{"id":"goy","name":"Um não judeu plantou e colheu","words":["não-judeu","nochri","goy","goyim","árabe","arabe","druso"],"code":"n","note":"Produto que um não judeu plantou e colheu não tem obrigação. Se um judeu plantou, é preciso separar mesmo quando vocês compraram de um não judeu. Compraram de um não judeu e não se sabe quem plantou: por ser dúvida, não é preciso separar.","urls":["https://ravazriel.co.il/t-04.10.01.01.html#q6516"],"pn":["same","Terra de um não judeu, em que o não judeu também concluiu a colheita dos frutos, é isenta. Se um judeu concluiu o trabalho, há obrigação. No campo de um judeu em que trabalhadores não judeus colheram, ainda há obrigação miderabanan.","https://ph.yhb.org.il/17-08-10/"]},{"id":"chul","name":"Produto cultivado fora de Israel","words":["chul","fora","importado","importados","exterior","importação"],"code":"n","note":"Não há terumot e maasrot em produto cultivado fora de Israel.","urls":["https://ravazriel.co.il/shela-30663.html"],"pn":["same","São isentos quando a conclusão do trabalho foi fora de Israel. Se foi concluído na Terra de Israel, há obrigação miderabanan, e na prática só quando cresceram no campo de um judeu. No campo de um goy, são isentos.","https://ph.yhb.org.il/17-08-09/"]},{"id":"hefker","name":"Hefker de verdade, sem dono","words":["hefker","abandonado"],"code":"n","note":"Isento somente em hefker de verdade: não há dono e ninguém cuida. Galhos de uma árvore de vocês que saem para o domínio público têm obrigação.","urls":["https://ravazriel.co.il/shela-46512.html"],"pn":["same","Hefker para qualquer pessoa é isento. Hefker somente para os pobres não é hefker. Quem declara hefker os seus frutos faz isso diante de três pessoas, dentro do prazo em que o hefker é válido. Quem semeia em um campo hefker, a sua colheita tem obrigação.","https://ph.yhb.org.il/17-08-03/"]},{"id":"public","name":"De um jardim público","words":["pública","público","prefeitura","municipal"],"code":"c","note":"Se a prefeitura permite colher sem limite, é isento. Caso contrário, é razoável que haja obrigação, e é preciso também verificar se é permitido colher, pois essas árvores foram plantadas como ornamento.","urls":["https://ravazriel.co.il/t-04.10.01.01.html#q20866"],"pn":["same","Árvores ornamentais em um jardim da prefeitura ou de uma associação são isentas quando é permitido a qualquer pessoa colher sem limite. Se isso não estiver claro, avisem a três pessoas que os frutos são hefker, e então são isentos sem dúvida.","https://ph.yhb.org.il/17-08-03/"]}];
  var ITEMS = [{"name":"Erva que não se come (losna, erva-luísa, capim-limão)","words":["losna","sheba","erva-luísa","capim-limão","melissa"],"kind":"veg","code":"n","note":"Ervas que não se comem, apenas dão sabor e são retiradas: isentas.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q43373"],"pn":["same","Tempero que dá apenas sabor, aroma ou cor e não é comido por si só é isento. Verduras que se costuma comer (como salsinha) têm obrigação, e também a sopa em que foram cozidas.","https://ph.yhb.org.il/17-08-02/"]},{"name":"Folhas de louro","words":["louro"],"kind":"veg","code":"n","note":"Não são comidas por si sós, e por isso não é preciso separar.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q11420"],"pn":["same","Folhas que servem apenas para dar sabor e não são comidas por si sós são isentas. O livro não menciona o louro pelo nome.","https://ph.yhb.org.il/17-08-02/"]},{"name":"Folhas de uva","words":["parreira"],"kind":"veg","code":"n","note":"O costume difundido é isentar as folhas de parreira.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q37205"],"pn":["same","São isentas mesmo quando foram colhidas para serem comidas como invólucro para recheio, porque em geral não são consideradas alimento.","https://ph.yhb.org.il/17-08-02/"]},{"name":"Cogumelos","words":["cogumelo","cogumelos"],"kind":"veg","code":"n","note":"Cogumelos são isentos de terumot e maasrot.","urls":["https://ravazriel.co.il/t-04.10.01.05.html#q19494"],"pn":["same","Cogumelos são isentos porque não crescem da terra.","https://ph.yhb.org.il/17-08-01/"]},{"name":"Alecrim","words":["alecrim"],"kind":"veg","code":"c","note":"Quando se come: separa-se. Quando se coloca só para dar sabor e não se come: isento.","urls":["https://ravazriel.co.il/shela-39582.html"],"pn":["same","Tempero que serve apenas para sabor, aroma ou cor é isento, e folhas que se costuma comer como estão, por exemplo em salada, têm obrigação. O livro traz essa regra sem mencionar o alecrim pelo nome.","https://ph.yhb.org.il/17-08-02/"]},{"name":"Sálvia","words":["sálvia"],"kind":"veg","code":"","note":"Serve também como tempero, e por isso tem obrigação mesmo quando é colocada só no chá.","urls":["https://ravazriel.co.il/shela-46395.html"],"pn":["none","",""]},{"name":"Hortelã","words":["hortelã"],"kind":"veg","code":"","note":"Muita gente come as folhas, e por isso separa-se. Quem nunca come as folhas e só as coloca para dar sabor, por exemplo no chá, não precisa separar.","urls":["https://ravazriel.co.il/shela-46395.html#a2"],"pn":["same","Hortelã que foi plantada para ser comida tem obrigação, e hortelã que foi plantada só para dar sabor a uma bebida é isenta. Na dúvida, separa-se sem berachá.","https://ph.yhb.org.il/17-08-02/"]},{"name":"Etrog","words":["etrog","etroguim"],"kind":"etrog","code":"c","note":"Um etrog que foi colhido ou comprado simplesmente para comer tem obrigação como qualquer fruta. Etrog que vocês compraram de um lugar organizado antes de Sucot: não é preciso separar, porque certamente já separaram dele antes da festa.","urls":["https://ravazriel.co.il/shela-38971.html"],"pn":["same","O etrog tem obrigação de terumot e maasrot, e se não foram separados ele também é inválido para a mitzvá. O ano do seu maasser é determinado pelo momento da colheita, e o seu Rosh Hashaná é em Tu BiShvat (17-08-05).","https://ph.yhb.org.il/13-04-12/"]},{"name":"Azeitonas e azeite","words":["azeitona","azeitonas","azeite"],"kind":"fruit","code":"","note":"O azeite de oliva tem maasser como qualquer fruta. No lagar de azeite, separa-se do azeite conforme o sidur.","urls":["https://ravazriel.co.il/shela-2979.html"],"pn":["same","Em azeitonas para azeite, separa-se depois do preparo do azeite, e em azeitonas em conserva, no fim do processo de conserva. Não se separa antes da conclusão do trabalho, e bediavad, se separou, cumpriu. Atenção: a separação feita de azeitonas pelo azeite não tem validade (17-09-01, nota 1).","https://ph.yhb.org.il/17-08-06/"]},{"name":"Uvas e vinho","words":["uva","uvas","vinho"],"kind":"fruit","code":"","note":"Quando se faz vinho, separa-se do vinho, porque essa é a conclusão do trabalho da fruta.","urls":["https://ravazriel.co.il/shela-46288.html"],"pn":["same","Em uvas para vinho, a conclusão do trabalho é no fim do preparo do vinho, e então se separa. Uvas que foram compradas para comer, das quais se separou, e depois se fez vinho, não é preciso separar de novo.","https://ph.yhb.org.il/17-08-06/"]},{"name":"Suco","words":["suco"],"kind":"fruit","code":"","note":"Frutas destinadas a serem espremidas: separa-se antes de espremer.","urls":["https://ravazriel.co.il/shela-39581.html"],"pn":["same","Também a fruta da qual se faz suco tem obrigação de separação. O livro não especifica se se deve separar antes ou depois de espremer, exceto quanto ao vinho e ao azeite.","https://ph.yhb.org.il/17-08-02/"]},{"name":"Folhas e temperos que se comem","words":["tempero","temperos","folhas","salsinha","coentro","endro","manjericão","zaatar"],"kind":"veg","code":"","note":"Folhas que também são comidas têm obrigação.","urls":["https://ravazriel.co.il/shela-39582.html"],"pn":["same","Folhas que se comem e são perceptíveis no alimento têm obrigação. Uma sopa em que foram cozidas verduras que se costuma comer tem obrigação mesmo que tenham sido jogadas fora.","https://ph.yhb.org.il/17-08-02/"]},{"name":"Verdura","words":["verdura","verduras","tomate","tomates","tomatinho","pepino","pepinos","pimentão","pimentões","cebola","cebolas","alho","alhos","alface","repolho","couve-flor","brócolis","cenoura","cenouras","batata","inglesa","batatas","batata-doce","batatas-doces","abobrinha","abobrinhas","berinjela","berinjelas","abóbora","butternut","beterraba","daikon","rabanete","couve-rábano","salsão","erva-doce","alcachofra","aspargos","espinafre","acelga","nabo","kohlrabi","quiabo","feijão","ervilha","fava","lentilhas","grão-de-bico","milho","melão","melancia","morango","morangos","moranguinho","silvestre","salsa","coentro","dill","manjericão","zaatar","menta","sálvia","pimentões","ardidos"],"kind":"veg","code":"","note":"","urls":[],"pn":null},{"name":"Fruta","words":["fruta","frutas","maçã","maçãs","pera","peras","limão","limões","laranja","laranjas","clementina","clementinas","tangerina","tangerinas","toranja","toranjas","pomelo","pomelos","banana","bananas","uva","uvas","azeitona","azeitonas","tâmara","tâmaras","figo","figos","romã","romãs","ameixa","ameixas","pêssego","pêssegos","nectarina","damasco","damascos","cereja","cerejas","nêspera","nêsperas","abacate","manga","mamão","goiaba","goiabas","kiwi","caqui","amêndoa","amêndoas","noz","nozes","pecã","amora","árvore","amoreira","maracujá","lichia","abacaxi","sabra","figo-da-índia","alfarroba","pinha"],"kind":"fruit","code":"","note":"","urls":[],"pn":null}];
  var FILLER = ["de","sobre","com","o","me","tem","eu","nós","que","lei","será","precisa","separar","dizimar","maasser","terumot","maasrot","terumá","separação","da","do","em","sem","sim","não","esse","isso","ele","ela","fresco","frescos","caseiro","caseira","orgânico","pequeno","grande","loja","mercado","da loja","árvore","plantei","cresceu","cresceram","cresce","crescem","comprado","comprada","perto","como","comem","folhas","folha","vermelho","verde","branco","cereja","picante","picantes","vaso"];
  function norm(s) {
    return String(s || '').toLowerCase().replace(/[\u0591-\u05C7'"׳״?!.,()-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function forms(w) {
    var f = [w];
    if (w.length > 2 && /^[הובמל]/.test(w)) f.push(w.slice(1));
    if (w.length > 3 && /^(וה|מה|שה|בה)/.test(w)) f.push(w.slice(2));
    return f;
  }
  function inList(w, list) { return forms(w).some(function (x) { return list.join('\n').toLowerCase().split('\n').indexOf(x) >= 0; }); }
  function source(id) { return SOURCES.filter(function (s) { return s.id === id; })[0]; }
  // מזהה תוצרת ומצב מתוך הטקסט. unknown = מילים שלא מוכרות
  function parse(q) {
    var item = null, src = '', unknown = [], ws = norm(q).split(' ').filter(Boolean);
    var text = ' ' + ws.join(' ') + ' ';
    var forced = /( בלי | ללא )[^ ]*(השגחה|תעודה|תעודת|הכשר|כשרות)/.test(text) ? 'shuk'
      : /(לא נקוב|שאינו נקוב)/.test(text) ? 'potin'
      : /(חוץ לארץ|מחול)/.test(text) ? 'chul' : '';
    ws.forEach(function (w) {
      var found = false;
      ITEMS.forEach(function (it) {
        if (inList(w, it.words)) { found = true; if (!item) item = it; }
      });
      SOURCES.forEach(function (s) {
        if (inList(w, s.words)) { found = true; if (!src) src = s.id; }
      });
      if (!found && w.length > 1 && !inList(w, FILLER) && !(forced && ['furado', 'não', 'fora', 'exterior', 'importado'].indexOf(w) >= 0)) unknown.push(w);
    });
    return { item: item, src: forced || src, unknown: unknown };
  }
  // פסק: q = טקסט חופשי, picked = מצב שנבחר ברשימה
  function decide(q, picked) {
    var p = parse(q), id = picked || p.src, it = p.item;
    if (p.unknown.length) return { code: 'q', name: norm(q), note: 'Não encontramos uma resposta clara do rabino sobre "' + p.unknown.join(' ') + '". Digite o nome de uma fruta ou verdura, escolha de onde veio, ou pergunte ao rabino.', urls: [] };
    if (it && it.code === 'n') return { code: 'n', name: it.name, note: it.note, urls: it.urls, kind: it.kind, pns: [it.pn] };
    if (!id) return it ? { code: '', name: it.name, note: 'Escolha de onde veio o produto.', urls: [], kind: it.kind, pns: it.note ? [it.pn] : [] } : null;
    var s = source(id), notes = [s.note], urls = s.urls.slice(), code = s.code;
    if (it) {
      if (it.note) { notes.unshift(it.note); urls = it.urls.concat(urls); }
      if (it.code === 'c' && code !== 'n' && code !== 'q') code = 'c';
    }
    return { code: code, name: (it ? it.name + ', ' : '') + s.name, note: notes.join(' '), urls: urls, kind: it ? it.kind : 'veg', src: id, pns: [it && it.note ? it.pn : null, s.pn] };
  }
  if (typeof module !== 'undefined') module.exports = { parse: parse, decide: decide, SOURCES: SOURCES, ITEMS: ITEMS, CODES: CODES };
  if (!root.document) return;
  var doc = root.document, box = doc.querySelector('[data-trumot-az]');
  if (!box) return;
  function $(n) { return box.querySelector('[data-tm="' + n + '"]'); }
  var input = $('q'), sel = $('src'), res = $('res'), msg = $('msg'), text = '', last = null;
  function el(tag, cls, t) { var e = doc.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }
  function link(href, t, cls) { var a = el('a', cls, t); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }

  var PNH = {"same": "Peninei Halachá: coincide", "differ": "Peninei Halachá: outra opinião", "none": "Peninei Halachá: não tratado explicitamente"};
  function pnBlock(c, p) {
    if (!p) return;
    var d = doc.createElement('div'); d.className = 'pnp pnp-' + p[0];
    var h = doc.createElement('strong'); h.textContent = PNH[p[0]]; d.appendChild(h);
    if (p[1]) { var t = doc.createElement('p'); t.textContent = p[1]; d.appendChild(t); }
    if (p[2]) { var a = doc.createElement('a'); a.href = p[2]; a.target = '_blank'; a.rel = 'noopener'; a.className = 'gold'; a.textContent = 'Ver o trecho em Peninei Halachá'; d.appendChild(a); }
    c.appendChild(d);
  }
  var only = doc.querySelector('[data-pk-only]');
  if (only) only.addEventListener('click', function () {
    var on = only.getAttribute('aria-pressed') !== 'true';
    only.setAttribute('aria-pressed', on ? 'true' : 'false');
    only.textContent = only.getAttribute(on ? 'data-off' : 'data-on');
    doc.querySelectorAll('tr[data-pn]').forEach(function (r) { r.classList.toggle('pn-hide', on && r.getAttribute('data-pn') !== 'differ'); });
  });
  function toNusach() {
    var g = doc.querySelector('[data-g50="trumot"]');
    if (!g || !last) return;
    function set(sl, v) { var e = g.querySelector(sl); if (e) { e.value = v; e.dispatchEvent(new root.Event('change', { bubbles: true })); } }
    set('[data-g50-status]', last.code === 'b' ? 'vadai' : 'safek');
    set('[data-g50-kind]', last.kind || 'veg');
    g.scrollIntoView({ behavior: 'smooth' });
  }
  function draw() {
    var q = norm(input.value), r = decide(q, sel.value);
    res.textContent = ''; msg.textContent = ''; text = ''; last = r;
    $('btns').hidden = !(r && r.code);
    if (!r) return;
    var c = el('div', 'tm-item');
    c.appendChild(el('p', 'tm-name', r.name));
    if (r.code) c.appendChild(el('p', 'g49-out tm-' + r.code, CODES[r.code]));
    c.appendChild(el('p', 'g49-note', r.note));
    if (r.urls[0]) {
      var by = el('p', 'g49-note'); by.appendChild(el('strong', '', 'Segundo o rabino Shaul Azriel')); by.appendChild(doc.createTextNode(' · ')); by.appendChild(link(r.urls[0], 'Ver a resposta do rabino sobre isso', 'gold')); c.appendChild(by);
    }
    if (r.code === 'b' || r.code === 'd') {
      c.appendChild(el('p', 'g49-note', r.code === 'd' ? 'A berachá, somente quando é certo que não foi separado:' : 'A berachá, antes da separação:'));
      c.appendChild(el('p', 'g49-out', BLESS));
    }
    if (r.code && r.code !== 'n' && r.code !== 'q') {
      var b = el('button', 'g49-b g49-main', 'Ver o texto completo da separação');
      b.type = 'button'; b.addEventListener('click', toNusach);
      var w = el('div', 'g49-btns'); w.appendChild(b); c.appendChild(w);
    }
    (r.pns || []).forEach(function (p) { pnBlock(c, p); });
    if (r.code === 'q') {
      var p = el('p', 'g49-note');
      p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('Shalom, rabino. Qual é a lei de terumot e maasrot: ' + (q || r.name) + '?'), 'Perguntar ao rabino pelo WhatsApp', 'g49-b g49-main'));
      c.appendChild(p);
    }
    res.appendChild(c);
    if (r.code) {
      text = r.name + ': ' + CODES[r.code] + '. ' + r.note + (r.code === 'b' ? '\n' + BLESS : '') +
        '\n(segundo o Rabino Shaul Azriel' + ((r.pns || []).some(function (p) { return p && p[0] === 'differ'; }) ? '; no Peninei Halacha há outra opinião' : '') + ') https://hakelim.com/kodesh/brachot/trumot-maasrot/';
    }
  }
  input.addEventListener('input', draw);
  sel.addEventListener('change', draw);
  box.querySelectorAll('[data-tm-pick]').forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-tm-pick'); sel.value = b.getAttribute('data-tm-src'); draw(); });
  });
  $('copy').addEventListener('click', function () {
    root.navigator.clipboard.writeText(text).then(function () { msg.textContent = 'Copiado'; }, function () { msg.textContent = 'Não conseguimos copiar. Selecione e copie manualmente.'; });
  });
  $('share').addEventListener('click', function () {
    if (root.navigator.share) root.navigator.share({ text: text }).catch(function () {});
    else root.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });
  draw();
})(typeof window !== 'undefined' ? window : {});
