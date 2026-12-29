/* איך מכשירים: כותבים שם של מכשיר. נוצר ע"י tools/gen_hechsher.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var CODES = {"clean": "Basta uma boa limpeza", "heat": "É possível: limpa-se e aquece-se bem forte", "boil": "É possível: limpa-se e ferve-se água", "hag": "Precisa de hagalá", "flame": "Libun com chama", "no": "Não é possível kasherizar", "dep": "Depende. Leia o detalhe"};
  var ITEMS = [["Forno não kosher ou de segunda mão","forno taref usado cocção","heat","Limpe com cuidado, inclusive as assadeiras, e depois faça o forno funcionar em temperatura alta por cerca de uma hora com as assadeiras.","https://ravazriel.co.il/t-04.04.03.html#q27176"],["Forno entre carne e laticínios","forno carne cárnico lácteo lácteos bsari chalavi leite","heat","Não é preciso esperar 24 horas. Limpe o interior, troque as assadeiras e faça-o funcionar vazio por cerca de meia hora.","https://ravazriel.co.il/shela-39808.html"],["Forno pirolítico","forno pirolítico autolimpante autolimpeza","heat","A autolimpeza é uma boa kasherização. Depois de uma boa limpeza, o programa curto também pode bastar.","https://ravazriel.co.il/shela-45378.html"],["Assadeiras e grelha do forno","assadeira assadeiras grelha forno cocção charola charolas asadera taref","heat","Limpe com cuidado e coloque-as no forno limpo em temperatura alta. Não é preciso libun.","https://ravazriel.co.il/t-04.02.01.01.html#q44935"],["Assadeira esmaltada","esmalte esmaltada esmaltado assadeira asadera revestida","dep","Um utensílio de metal esmaltado pode ser kasherizado. De barro esmaltado: não.","https://ravazriel.co.il/t-04.05.03.html#q43699"],["Micro-ondas","micro ondas micro-ondas taref carne lácteo bsari chalavi","clean","Limpe com cuidado o interior e o prato, e isso basta. Também se pode ferver ali um copo de água com um pouco de sabão.","https://ravazriel.co.il/t-04.02.01.06.html#q44552"],["Micro-ondas com grill","micro ondas micro-ondas grill gratinador","heat","Limpe com cuidado e faça-o funcionar vazio no modo grill.","https://ravazriel.co.il/t-04.02.01.07.html#q43647"],["Prato de micro-ondas","prato micro ondas micro-ondas giratório vidro","clean","O prato é de vidro: basta enxaguá-lo.","https://ravazriel.co.il/t-04.02.01.05.html#q43815"],["Torradeira e forno elétrico pequeno","torradeira torradeira pão forno elétrico forninho","dep","Só dá para fazer se puder limpar por completo, incluindo todos os orifícios, e depois ligá-lo vazio. Em geral é impossível. Para Pessach: a torradeira não se kasheriza; basta limpar e guardar.","https://ravazriel.co.il/shela-43558.html"],["Fogão a gás e suportes","fogão cozinha gás bocas trempes suporte suportes queimador queimadores","clean","Basta uma boa limpeza. Quem quiser ser rigoroso derramará água quente sobre os suportes. Sem libun.","https://ravazriel.co.il/shela-43758.html"],["Cooktop de indução e elétrico","cooktop fogão placa placas indução elétrica elétrico vitrocerâmica","clean","Limpe com cuidado usando água e sabão; isso basta.","https://ravazriel.co.il/t-05.09.02.03.html#q43687"],["Pia","lava-louças pia cuba lavatório inox louça","clean","Basta uma boa limpeza. Quem quiser ser rigoroso derramará água fervente sobre o fundo.","https://ravazriel.co.il/shela-43621.html"],["Bancada de cozinha","bancada balcão granito mármore superfície cozinha","clean","Limpe. Se puder derramar água fervente, ótimo; se não, não é impedimento. Não é preciso esperar 24 horas.","https://ravazriel.co.il/t-05.09.02.06.html#q44471"],["Mesa","mesa madeira comida","clean","Limpe com cuidado. Se puder derramar água fervente, ótimo.","https://ravazriel.co.il/t-05.09.02.03.html#q43826"],["Geladeira e freezer","geladeira refrigerador frigorífico congelador freezer","clean","Uma limpeza completa, para que não fique chametz, nem mesmo grudado. Só isso.","https://ravazriel.co.il/t-04.10.01.01.html#q40160"],["Lava-louças","lava-louças lava-louça lavalouças","heat","Limpe com cuidado, incluindo o filtro, e faça-a funcionar vazia na temperatura mais alta. A lava-louças não substitui o hagalá dos utensílios.","https://ravazriel.co.il/t-05.09.02.09.html#q43909"],["Placa de Shabat","placa chapa aquecedora shabat sábado","clean","Limpe com cuidado e cubra com papel-alumínio.","https://ravazriel.co.il/shela-43748.html"],["Aquecedor elétrico de Shabat (meijam)","termo mijam meijam samovar dispensador shabat","clean","Basta limpá-lo. Se pão ou chametz for apoiado diretamente sobre ele, pergunte ao seu rav: a tampa segue outra regra.","https://ravazriel.co.il/t-05.09.02.03.html#q43814"],["Chaleira elétrica","chaleira bule jarra água elétrica elétrico","boil","Limpe o exterior, encha de água um pouco acima da linha habitual e ferva.","https://ravazriel.co.il/shela-9728.html"],["Cafeteira de cápsulas","máquina café cafeteira cápsulas cápsula expresso espresso nespresso","clean","Limpe e faça-a funcionar sem cápsula.","https://ravazriel.co.il/t-04.04.09.html#q44066"],["Cafeteira com moedor","máquina café cafeteira moedor grãos moinho","clean","Se só foram usados café preto e leite comum, basta uma boa limpeza.","https://ravazriel.co.il/t-04.04.09.html#q43911"],["Liquidificador e processador de alimentos","liquidificador processador batedeira mixer mini-pimer ninja lâminas facas","dep","As lâminas exigem hagalá; para as demais peças basta a limpeza. Depois de bebidas lácteas frias, para um batido pareve, basta limpar.","https://ravazriel.co.il/shela-43836.html"],["Batedeira e tigela de amassar","batedeira amassadeira tigela bacia massa fermentado","dep","O aparelho: boa limpeza, incluindo as ranhuras. Uma tigela em que se deixa a massa fermentar: hagalá.","https://ravazriel.co.il/t-04.04.09.html#q36410"],["Grill Ninja","grill grelha ninja","heat","Limpe com cuidado e faça-o funcionar em temperatura alta.","https://ravazriel.co.il/t-04.04.09.html#q32579"],["Churrasqueira a gás","churrasqueira grelha assador churrasco gás grill","heat","Limpe com cuidado a grelha e a tampa e faça-a funcionar com a tampa fechada em temperatura alta.","https://ravazriel.co.il/t-05.09.02.08.html#q46449"],["Grelha de churrasqueira a carvão","grelha churrasqueira assador churrasco carvão assado","flame","Retire a sujeira grossa e coloque a grelha entre as chamas até ficar realmente em brasa.","https://ravazriel.co.il/shela-41750.html"],["Panela (hagalá)","panela panelas caçarola marmita hagalá metal aço inox alumínio","hag","Mergulhe-a em uma panela com água fervendo em fogo alto. Encher a panela com água fervente não serve.","https://ravazriel.co.il/shela-12195.html"],["Panela de pressão","panela pressão express","hag","A mesma regra de qualquer panela comum: hagalá.","https://ravazriel.co.il/t-04.04.10.html#q40165"],["Talheres","talheres talher garfo colher concha faca","hag","Hagalá. Inclusive os talheres que são em parte de plástico.","https://ravazriel.co.il/t-04.04.12.html#q43822"],["Frigideira de teflon","frigideira teflon antiaderente revestimento","hag","Hagalá. Não é preciso libun.","https://ravazriel.co.il/shela-44060.html"],["Frigideira de ferro fundido","frigideira ferro fundido ferro","hag","Limpe com cuidado, incluindo a fuligem, e depois faça hagalá num recipiente.","https://ravazriel.co.il/t-04.04.01.html#q35551"],["Utensílios de vidro","vidro cristal copo copos prato pratos tigela corelle","clean","Não é preciso kasherizar; basta limpar. Os pratos com decorações em relevo, segundo o Rav, exigem hagalá.","https://ravazriel.co.il/t-04.04.11.html#q39780"],["Pyrex","pyrex travessa vidro","clean","O Pyrex é vidro: uma boa lavagem.","https://ravazriel.co.il/shela-4996.html"],["Utensílios de plástico e silicone","plástico silicone caixa caixas recipiente pote tupperware tigela forma","hag","Podem ser kasherizados com hagalá, desde que não tenham ranhuras profundas. Para um recipiente grande, o irui não serve.","https://ravazriel.co.il/t-05.09.02.11.html#q12900"],["Tábua de cortar","tábua cortar picar madeira plástico","clean","Limpe com cuidado. Se tiver ranhuras impossíveis de limpar, não se usa.","https://ravazriel.co.il/t-04.02.04.03.html#q43965"],["Colher de pau","colher pau espátula","hag","Hagalá. Se tiver rachaduras impossíveis de limpar, não se pode kasherizar.","https://ravazriel.co.il/shela-39241.html"],["Utensílio de barro","barro argila cozida esmaltada","no","Os Sábios decretaram que um utensílio de barro não pode ser kasherizado, nem mesmo no forno do oleiro.","https://ravazriel.co.il/t-04.05.05.html#q44897"],["Cerâmica","cerâmica prato xícara caneca","no","Não pode ser kasherizada. Podem-se comer nela alimentos que não estejam quentes.","https://ravazriel.co.il/t-04.04.11.html#q41702"],["Porcelana e louça","porcelana louça prato esmaltado","no","O mesmo status do barro. A louça em que se esquenta comida não pode ser kasherizada.","https://ravazriel.co.il/t-04.05.03.html#q46145"]];
  function norm(s) {
    return String(s || '').replace(/[\u0591-\u05C7'"«»“”׳״¿?¡!.,()-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var GENERIC = ['vidrio', 'plato', 'bandeja', 'caja', 'rejilla', 'bol', 'taza', 'maquina', 'utensilio'];
  var FILLER = ['como', 'aparatos', 'electrodomestico', 'electrodomesticos', 'kasherizar', 'casherizar', 'kasherizo', 'caserizar', 'kasheriza', 'se', 'puede', 'puedo', 'posible', 'para', 'pesaj', 'nuevo', 'nueva', 'pequeno', 'grande', 'cocina', 'yo', 'que', 'regla', 'no', 'kasher', 'casher', 'mi'];
  var HARD = ['madera', 'plastico', 'silicona', 'ceramica', 'barro', 'loza', 'porcelana', 'esmalte', 'vidrio', 'cristal'];
  var STOP = ['de', 'del', 'con', 'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'en', 'al', 'utensilios', 'es', 'hay', 'se', 'mi', 'su', 'por', 'que'];
  function fold(s) { return norm(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function words(s) {
    return fold(s).split(' ').filter(function (w) { return w.length > 1 && STOP.indexOf(w) < 0; });
  }
  function hit(w, k) {
    if (w === k) return 3;
    if (w.length > 2 && 'הולמב'.indexOf(w.charAt(0)) >= 0 && w.slice(1) === k) return 3;
    return w.length > 2 && k.indexOf(w) === 0 ? 1 : 0;
  }
  function find(q) {
    var ws = words(q), out = [];
    ITEMS.forEach(function (it) {
      var keys = words(it[0] + ' ' + it[1]), score = 0, got = 0;
      var has = function (w) { return keys.some(function (k) { return hit(w, k); }); };
      ws.forEach(function (w) {
        var best = 0;
        keys.forEach(function (k) { best = Math.max(best, hit(w, k)); });
        if (best) { got++; score += best * (GENERIC.indexOf(w) < 0 ? 10 : 5); }
      });
      if (!got) return;
      /* חומר שהפריט לא עוסק בו, או מילה לא מוכרת: לא מנחשים */
      if (ws.some(function (w) { return !has(w) && (HARD.indexOf(w) >= 0 || (FILLER.indexOf(w) < 0 && GENERIC.indexOf(w) < 0)); })) return;
      if (fold(it[0]) === fold(q)) score += 100;
      if (got === ws.length) score += 15;
      if (words(it[0]).some(function (k) { return ws.some(function (w) { return hit(w, k) === 3; }); })) score += 4;
      out.push([score, it]);
    });
    out.sort(function (a, b) { return b[0] - a[0]; });
    var top = out.length ? out[0][0] : 0;
    return out.filter(function (x) { return x[0] >= top - 10; }).slice(0, 4).map(function (x) { return x[1]; });
  }
  if (typeof module !== 'undefined') module.exports = { find: find, ITEMS: ITEMS, CODES: CODES };
  if (!root.document) return;
  var doc = root.document, box = doc.querySelector('[data-hechsher]');
  if (!box) return;
  function $(n) { return box.querySelector('[data-hk="' + n + '"]'); }
  var input = $('q'), res = $('res'), msg = $('msg'), text = '';
  function el(tag, cls, t) { var e = doc.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }
  function link(href, t, cls) { var a = el('a', cls, t); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function draw() {
    var q = norm(input.value), list = q ? find(q) : [];
    res.textContent = ''; msg.textContent = ''; text = '';
    if (q && !list.length) {
      var c = el('div', 'hk-item');
      c.appendChild(el('p', 'g49-out hk-q', 'Pergunte ao seu rav'));
      c.appendChild(el('p', 'g49-note', 'Não encontramos uma resposta clara do Rav sobre «' + q + '». Tente um nome mais curto ou pergunte ao Rav.'));
      var p = el('p', 'g49-note');
      p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('Olá Rav, como se kasheriza ' + q + '?'), 'Pergunte ao Rav pelo WhatsApp', 'g49-b g49-main'));
      c.appendChild(p);
      res.appendChild(c);
    }
    list.forEach(function (it) {
      var c = el('div', 'hk-item');
      c.appendChild(el('p', 'hk-name', it[0]));
      c.appendChild(el('p', 'g49-out hk-' + it[2], CODES[it[2]]));
      c.appendChild(el('p', 'g49-note', it[3]));
      var p = el('p', 'g49-note');
      p.appendChild(el('strong', '', 'Segundo o Rav Shaul Azriel')); p.appendChild(doc.createTextNode(' · ')); p.appendChild(link(it[4], 'Sua resposta sobre isso (em hebraico)', 'gold'));
      p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('Olá Rav, uma pergunta sobre a kasherização de ' + it[0] + ': '), 'Pergunte ao Rav', 'gold'));
      c.appendChild(p);
      res.appendChild(c);
    });
    var first = list[0];
    if (first) text = first[0] + ': ' + CODES[first[2]] + '. ' + first[3] + '\n(segundo o Rav Shaul Azriel) https://hakelim.com/kodesh/hagalat-kelim/pt/';
    $('btns').hidden = !first;
  }
  input.addEventListener('input', draw);
  box.querySelectorAll('[data-hk-pick]').forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-hk-pick'); draw(); });
  });
  $('copy').addEventListener('click', function () {
    root.navigator.clipboard.writeText(text).then(function () { msg.textContent = 'Copiado'; }, function () { msg.textContent = 'Não foi possível copiar. Selecione o texto e copie manualmente.'; });
  });
  $('share').addEventListener('click', function () {
    if (root.navigator.share) root.navigator.share({ text: text }).catch(function () {});
    else root.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });
  draw();
})(typeof window !== 'undefined' ? window : {});
