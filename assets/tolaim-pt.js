/* תולעים בחסה ובירקות. נוצר ע"י tools/gen_tolaim.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var CODES = {"v": "Revisar e limpar", "h": "Muito difícil de limpar. É preferível sem insetos ou congelado", "s": "Basta um bom enxágue", "l": "Confere-se. Não requer tratamento especial", "q": "Pergunte a um rav"};
  var ITEMS = [["Alface","alface alfaces salada salanova","v","Separe todas as folhas e enxágue-as uma por uma sob a água corrente. Alguns permitem deixá-las de molho em água com sabão e enxaguar de novo. Confira cada folha com luz suficiente. Um olhar rápido sem limpar não basta. A alface comum é permitida, mas é preferível uma verdura com supervisão.","https://ravazriel.co.il/shela-16681.html","L"],["Verduras controladas contra insetos (Jaslat, Gush Katif)","controlada controladas controlado jaslat hassalat katif","s","Enxágue bem com água, porque mesmo numa verdura sem insetos podem entrar mosquinhas durante a embalagem. Não é obrigatório comprar verdura com supervisão; só economiza trabalho.","https://ravazriel.co.il/shela-13918.html",""],["Repolho","repolho repolhos couve","v","Corte e enxágue as folhas uma por uma. Se for difícil, corte as folhas, deixe-as de molho em água com sabão e escorra.","https://ravazriel.co.il/shela-29346.html","L"],["Couve-flor","coliflores","h","É preferível comprar couve-flor sem insetos, ou congelada com a indicação de que foi verificada. Para uma couve-flor comum: raspe boa parte da camada superior, sobretudo as partes escuras, corte em pedaços pequenos, deixe de molho por alguns minutos em água com sabão, escorra e repita até a água sair limpa. Leva muito tempo.","https://ravazriel.co.il/shela-39570.html","L"],["Brócolis","brócolis brócoli","h","É preferível comprar brócolis sem insetos, ou congelado com a indicação de que foi verificado. Brócolis comum: enxágue, raspe boa parte da camada superior dos ramos, corte em pedaços pequenos, deixe de molho por alguns minutos em água com sabão e escorra, até a água sair limpa.","https://ravazriel.co.il/shela-31472.html","L"],["Couve-flor e brócolis congelados","couve-flor couve flor brócolis brocolis sunfrost","s","Pode comprar couve-flor e brócolis congelados da Sunfrost, mesmo os comuns. Se for de outra marca, confira se o produto diz que é sem insetos ou que foi controlado.","https://ravazriel.co.il/t-04.07.07.html#q32968","F"],["Morangos","morango morangos","v","Retire o cabinho, enxágue sob a água corrente e esfregue bem a fruta com a mão ou o dedo. Bem limpos, os morangos podem ser comidos sem problema.","https://ravazriel.co.il/t-04.07.09.html#q32047",""],["Morangos em vitamina ou triturados","vitamina batido smoothie morango morangos triturados","v","Confira e limpe-os antes de bater, exatamente como antes de comer.","https://ravazriel.co.il/t-04.07.09.html#q17271",""],["Alcachofra","alcachofra alcachofras","v","Corações em quartos: separe as folhas. Alcachofra inteira: escolha bem fechada, deixe de molho em água com vinagre ou sabão e aperte, uma e outra vez, até não sair mais nada. Ao comer, confira a ponta das folhas.","https://ravazriel.co.il/shela-60.html",""],["Acelga e folhas de beterraba","acelga acelgas beterraba beterrabas","v","Separe as folhas, enxágue-as uma por uma sob a água corrente, confira cada uma à luz, corte-as e deixe-as de molho por cinco minutos em água com sabão. Pode ser comida mesmo sem supervisão; só é preciso dedicar mais esforço.","https://ravazriel.co.il/t-04.07.04.html#q13915","L"],["Espinafre","espinacas","v","Não é obrigatório segundo a kashrut mehadrin. Limpe bem. Se for difícil, compre uma boa marca.","https://ravazriel.co.il/shela-15293.html","L"],["Coentro","culantro","v","Enxágue com cuidado, folha por folha, sob a água corrente. O cultivo comum também serve; só é preciso dedicar mais esforço.","https://ravazriel.co.il/t-04.07.04.html#q44742","L"],["Salsinha e endro","salsinha endro","v","Confira folha por folha, inclusive as pequenas, e limpe bem. Um olhar rápido não basta.","https://ravazriel.co.il/shela-21082.html","L"],["Aipo","apios","v","Abra o talo central e procure no interior, porque insetos podem se esconder no fundo e não saem ao enxaguar.","https://ravazriel.co.il/t-04.07.01.html#q38896","L"],["Hortelã, erva-cidreira e sálvia para infusão","hortelã menta erva-cidreira capim-limão sálvia chá infusão folhas","v","Enxágue e confira folha por folha. Também pode coar a infusão com uma peneira fina (como a tela de um saquinho).","https://ravazriel.co.il/t-04.07.01.html#q42373",""],["Chá em saquinho","saquinho saquinhos chá em saquinho","l","O saquinho e a malha fina não deixam passar insetos, por isso não é preciso conferir.","https://ravazriel.co.il/shela-9650.html",""],["Alho-poró","alho-poró alho poró","v","Separe as folhas e enxágue bem.","https://ravazriel.co.il/t-04.07.04.html#q45669",""],["Couve-rábano","colinabo","l","O Rav não ouviu que o couve-rábano esteja entre as verduras infestadas de insetos.","https://ravazriel.co.il/t-04.07.08.html#q7957",""],["Milho (espiga)","milho espiga espigas","v","Corte as pontas (ou a espiga ao meio). Se os grãos tiverem bom aspecto, sem partes opacas nem furos, enxágue e coma.","https://ravazriel.co.il/t-04.07.08.html#q37133",""],["Arroz","","v","Espalhe sobre uma superfície branca e procure insetos e larvas. Fios brancos que grudam os grãos indicam infestação. Os pontinhos pretos não são insetos.","https://ravazriel.co.il/t-01.08.08.html#q28954",""],["Lentilhas","lenteja","v","As lentilhas exigem uma verificação de verdade, e olhar a embalagem não basta. Como verificar: pergunte a um rav.","https://ravazriel.co.il/shela-43148.html",""],["Feijões brancos e leguminosas","feijão feijões leguminosas favas","l","Em muitas leguminosas basta ver que a embalagem não esteja infestada. Não é preciso comprar «sem insetos». As lentilhas, sim, são verificadas de verdade.","https://ravazriel.co.il/t-04.07.04.html#q31957",""],["Farinha","farinha farinhas trigo","l","Hoje em dia a farinha comercial é considerada limpa, e peneirá-la não é obrigatório. Se forem vistos insetos, peneira-se e pode ser usada.","https://ravazriel.co.il/t-04.07.10.html#q44193",""],["Sêmola","sêmola semolina","l","Confira se o pacote está intacto e se não há fios dentro.","https://ravazriel.co.il/shela-38808.html",""],["Flocos de aveia","aveia quaker flocos","l","Confira se a embalagem está intacta e sem insetos. Não é preciso peneirar.","https://ravazriel.co.il/t-05.09.03.08.html#q35791",""],["Granola","","v","Confira a olho nu a mistura e também os grãos.","https://ravazriel.co.il/t-04.07.03.html#q6288",""],["Sementes de girassol","girassol sementes","v","Muito infestadas, mesmo sem sinais externos. Abra cada semente e confira.","https://ravazriel.co.il/shela-871.html",""],["Castanha de caju e sementes de abóbora","caju castanha castanhas abóbora semente sementes","l","Não é preciso conferir, a não ser que haja sinais externos suspeitos.","https://ravazriel.co.il/shela-871.html",""],["Alho","ajos","l","Insetos nas cascas são muito raros e não há motivo para preocupação.","https://ravazriel.co.il/t-04.10.03.03.html#q31751",""],["Uvas-passas","passa passas uva uvas uva-passa","l","Em boas condições de conservação não deveria haver insetos. Pode espalhar um punhado sobre uma superfície clara e olhar.","https://ravazriel.co.il/t-04.07.10.html#q39505",""],["Frutas secas","fruta frutas seca secas damasco ameixa ameixas","v","Enxágue com água morna e olhe a olho nu. Se não vir insetos, não há nada a temer.","https://ravazriel.co.il/shela-3912.html",""],["Figos secos","figo figos secos","v","Podem ser comidos, e são conferidos bem a olho nu.","https://ravazriel.co.il/t-04.07.10.html#q17172",""],["Tâmaras","tâmara tâmaras medjool","v","Parece que as tâmaras devem ser verificadas.","https://ravazriel.co.il/shela-16606.html",""],["Cogumelos","champignon champignons cogumelo cogumelos","q","Alguns cogumelos são muito infestados e devem ser verificados. Quais e como: pergunte a um rav.","https://ravazriel.co.il/t-04.07.08.html#q38131",""],["Azeitonas","azeitona azeitonas","q","O Rav não conhece o nível de infestação das azeitonas. Se for alto, certamente devem ser verificadas.","https://ravazriel.co.il/shela-38722.html",""],["Folhas de videira","videira parreira vide","q","O Rav disse que não conhece bem a infestação das folhas de videira.","https://ravazriel.co.il/t-04.07.04.html#q8425",""],["Aspargos","esparrago","q","O Rav disse que não conhece suficientemente este produto.","https://ravazriel.co.il/t-04.07.08.html#q27671",""],["Peixe (verme anisakis)","peixe peixes anisakis","q","O Rav não conhece este assunto.","https://ravazriel.co.il/t-04.07.11.html#q30640",""]];
  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u0591-\u05C7'’«»"“”׳״¿?¡!.,()-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var FILLER = ['como', 'que', 'es', 'son', 'hay', 'se', 'la', 'el', 'los', 'las', 'lo', 'un', 'una', 'unos', 'unas', 'de', 'del', 'al', 'en', 'con', 'sin', 'o', 'y', 'antes', 'comer', 'comen', 'como', 'puede', 'puedo', 'ley', 'limpiar', 'limpia', 'limpio', 'limpieza', 'lavar', 'lava', 'lavo', 'lavado', 'revisar', 'revisa', 'revision', 'controlar', 'control', 'enjuagar', 'enjuague', 'kasherizar', 'casherizar', 'insectos', 'insecto', 'gusanos', 'gusano', 'bichos', 'bicho', 'parasitos', 'verdura', 'verduras', 'vegetal', 'vegetales', 'fruta', 'frutas', 'fresco', 'fresca', 'frescos', 'frescas', 'comun', 'comunes', 'normal', 'mercado', 'tienda', 'hoja', 'hojas', 'compre', 'comprado', 'comprada', 'shabat', 'pesaj', 'cabeza', 'blanco', 'blanca', 'rojo', 'roja', 'morado', 'morada'];
  var NEED = { 'Castanha de caju e sementes de abóbora': ['caju', 'anacardo', 'anacardos', 'semilla', 'semillas', 'pepitas'], 'Frutas secas': ['seca', 'secas', 'orejones', 'ciruela', 'ciruelas'] };
  var FROZEN = ['congelado', 'congelada', 'congelados', 'congeladas'];
  var SUPER = ['jaslat', 'hassalat', 'controlada', 'controlado', 'controladas', 'controlados', 'katif', 'gush', 'mehadrin', 'supervision', 'limpio', 'limpia', 'limpios', 'limpias'];
  function forms(w) {
    var f = [w];
    if (w.length > 3 && ''.indexOf(w.charAt(0)) >= 0) f.push(w.slice(1));
    if (w.length > 4 && w.charAt(0) === 'מ' && w.charAt(1) === 'ה') f.push(w.slice(2));
    return f;
  }
  function inList(w, list) { return forms(w).some(function (x) { return list.indexOf(x) >= 0; }); }
  function keysOf(it) { return norm(it[0] + ' ' + it[1]).split(' '); }
  function match(ws, it) {
    var keys = keysOf(it), need = NEED[it[0]];
    if (need && !ws.some(function (w) { return inList(w, need); })) return false;
    return ws.every(function (w) { return inList(w, keys); });
  }
  function score(q, ws, it) {
    var name = norm(it[0]), first = name.split(' ')[0], s = 0;
    if (name === norm(q)) s += 100;
    ws.forEach(function (w) { if (inList(w, name.split(' '))) s += 10; if (inList(w, [first])) s += 5; });
    return s - name.split(' ').length;
  }
  function find(q) {
    var all = norm(q).split(' ').filter(function (w) { return w.length > 1 && ['el','la','los','las','lo','un','una','unos','unas','de','del','al','en','por','para','mi','mis','su','sus','con','es','son','que','como','hay','se','yo','no','este','esta','me','le','a'].indexOf(w) < 0; });
    var frozen = all.some(function (w) { return inList(w, FROZEN); });
    var sup = all.some(function (w) { return inList(w, SUPER); });
    var ws = all.filter(function (w) {
      return !inList(w, FILLER) && !inList(w, FROZEN) && !inList(w, SUPER) && w !== 'sin';
    });
    var supItem = ITEMS.filter(function (it) { return it[5] === '' && it[0].indexOf('controladas') >= 0; })[0];
    if (sup && !frozen) {
      var ok = !ws.length || ITEMS.some(function (it) { return it[5] === 'L' && match(ws, it); });
      return ok ? [supItem] : [];
    }
    if (!ws.length) return [];
    var out = ITEMS.filter(function (it) { return it !== supItem && (it[5] === 'F') === frozen && match(ws, it); });
    out.sort(function (a, b) { return score(q, ws, b) - score(q, ws, a); });
    return out.slice(0, 3);
  }
  if (typeof module !== 'undefined') module.exports = { find: find, ITEMS: ITEMS, CODES: CODES };
  if (!root.document) return;
  var doc = root.document, box = doc.querySelector('[data-tolaim]');
  if (!box) return;
  function $(n) { return box.querySelector('[data-to="' + n + '"]'); }
  var input = $('q'), res = $('res'), msg = $('msg'), text = '';
  function el(tag, cls, t) { var e = doc.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }
  function link(href, t, cls) { var a = el('a', cls, t); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function card(it) {
    var c = el('div', 'tv-item');
    c.appendChild(el('p', 'tv-name', it[0]));
    c.appendChild(el('p', 'g49-out tv-' + it[2], CODES[it[2]]));
    c.appendChild(el('p', 'g49-note', it[3]));
    var p = el('p', 'g49-note');
    p.appendChild(el('strong', '', 'Segundo o Rav Shaul Azriel')); p.appendChild(doc.createTextNode(' · ')); p.appendChild(link(it[4], 'Sua resposta sobre isso (em hebraico)', 'gold'));
    c.appendChild(p);
    return c;
  }
  function ask(q) {
    var c = el('div', 'tv-item');
    c.appendChild(el('p', 'g49-out tv-q', 'Pergunte a um rav'));
    c.appendChild(el('p', 'g49-note', 'Não encontramos uma resposta clara do Rav sobre «' + q + '». Tente um nome mais curto (por exemplo: alface, morangos, farinha) ou pergunte a um rav.'));
    var p = el('p', 'g49-note');
    p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('Olá Rav, como se verificam os insetos em ' + q + '?'), 'Pergunte ao Rav pelo WhatsApp', 'g49-b g49-main'));
    c.appendChild(p);
    return c;
  }
  function draw() {
    var q = norm(input.value), list = q ? find(q) : [];
    res.textContent = ''; msg.textContent = ''; text = '';
    if (q && !list.length) res.appendChild(ask(input.value.trim()));
    list.forEach(function (it) { res.appendChild(card(it)); });
    if (list[0]) text = list[0][0] + ': ' + CODES[list[0][2]] + '. ' + list[0][3] + '\n(segundo o Rav Shaul Azriel) https://hakelim.com/kodesh/tolaim/pt/';
    $('btns').hidden = !list[0];
  }
  input.addEventListener('input', draw);
  box.querySelectorAll('[data-to-pick]').forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-to-pick'); draw(); });
  });
  $('copy').addEventListener('click', function () {
    root.navigator.clipboard.writeText(text).then(function () { msg.textContent = 'Copiado'; }, function () { msg.textContent = 'Não foi possível copiar. Selecione o texto e copie-o manualmente.'; });
  });
  $('share').addEventListener('click', function () {
    if (root.navigator.share) root.navigator.share({ text: text }).catch(function () {});
    else root.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });
  draw();
})(typeof window !== 'undefined' ? window : {});
