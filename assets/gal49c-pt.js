/* גל 49, קבוצה c: מזוזה, טבילת כלים, ברקים ורעמים. */
(function (root) {
  'use strict';
  var OPEN = 'בָּרוּךְ אַתָּה יי אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם ';
  var B = {
    mezuza: OPEN + 'אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ לִקְבֹּעַ מְזוּזָה',
    kli: OPEN + 'אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל טְבִילַת כְּלִי',
    kelim: OPEN + 'אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל טְבִילַת כֵּלִים',
    barak: OPEN + 'עוֹשֶׂה מַעֲשֵׂה בְרֵאשִׁית',
    raam: OPEN + 'שֶׁכֹּחוֹ וּגְבוּרָתוֹ מָלֵא עוֹלָם'
  };
  /* [מפתח, שם, פסק, הסבר] */
  var ROOMS = [
    ['salon', 'Sala, quarto, quarto das crianças', 'Obrigatório, com brachá', 'Os cômodos de uso residencial são obrigatórios, inclusive aqueles onde se dorme (Shulchan Aruch, Yoré Deá 286, 2, glosa).'],
    ['machsan', 'Depósito dentro de casa', 'Obrigatório', 'O celeiro e o depósito de lenha estão sujeitos à obrigação (ibid. 286, 2). Se for muito pequeno, consulte um rabino.'],
    ['sherutim', 'Vaso sanitário ou banheiro', 'Isento', 'Não são feitos para uma residência digna (ibid. 286, 4).'],
    ['nodelet', 'Abertura sem porta', 'Obrigatório, segundo alguns isento', 'Quando há dois batentes e uma verga. Por causa dessa divergência, consulte um rabino se deve recitar a brachá (ibid. 286, 15).'],
    ['nomashkof', 'Abertura sem verga ou com um lado só', 'Isento', 'Não há obrigação sem dois batentes e uma verga (ibid. 287, 1). Arcos e colunas exigem revisão.'],
    ['schirut', 'Apartamento alugado em Israel', 'Obrigatório imediatamente', 'O inquilino em Israel está obrigado de imediato, pelo povoamento da Terra de Israel (ibid. 286, 22).'],
    ['mirpeset', 'Varanda, pátio, escadas, estacionamento', 'Consulte um rabino', 'Depende da estrutura, do teto e do uso.']
  ];
  var KELIM = [
    ['metal', 'Utensílios de metal (aço inoxidável, alumínio, prata)', 'bless', 'Os utensílios de comida de metal devem ser mergulhados (Shulchan Aruch, Yoré Deá 120, 1).'],
    ['glass', 'Utensílios de vidro', 'bless', 'O vidro é mencionado no Shulchan Aruch junto com o metal (120, 1).'],
    ['pirex', 'Vidro resistente ao calor', 'bless', 'A lei dele é a do vidro.'],
    ['glazed', 'Barro esmaltado, cerâmica ou porcelana', 'nobless', 'Muitos mergulham sem brachá por causa do esmalte. Alguns são mais indulgentes e outros mais rigorosos.'],
    ['lead', 'Utensílio revestido de chumbo por dentro', 'nobless', 'Glosa: mergulha-se sem brachá, e assim é o costume (120, 1).'],
    ['wood', 'Madeira', 'none', 'Um utensílio de madeira não requer imersão (Rambam, Maachalot Assurot 17, 6).'],
    ['stone', 'Pedra ou mármore', 'none', 'Os utensílios de pedra não requerem imersão (ibid.).'],
    ['clay', 'Barro sem esmalte', 'none', 'Os utensílios de barro não requerem imersão (ibid.).'],
    ['plastic', 'Plástico, silicone, melamina', 'none', 'Não estão entre os materiais mencionados, e o costume é isentá-los. Alguns mergulham sem brachá.'],
    ['disposable', 'Forma descartável de alumínio', 'ask', 'Alguns isentam para uso único, outros exigem a imersão. Consulte um rabino.'],
    ['electric', 'Aparelho elétrico com superfície de metal ou vidro', 'ask', 'A imersão pode danificar o aparelho, e os poskim propõem várias soluções. Consulte um rabino antes de mergulhá-lo.'],
    ['tripod', 'Trempe ou suporte de panela sem contato com os alimentos', 'none', 'Não requer imersão (120, 4).'],
    ['knife', 'Faca de shechitá', 'nobless', 'Há divergência, e é bom mergulhá-la sem brachá (120, 5, glosa).'],
    ['borrow', 'Utensílio emprestado ou alugado a um não judeu', 'none', 'Não requer imersão (120, 8). Se um judeu o comprou e depois o emprestou, é preciso mergulhá-lo.'],
    ['jew', 'Utensílio fabricado por um judeu para si mesmo com materiais judaicos', 'none', 'A obrigação recai sobre um utensílio que provém de um não judeu (120, 10).']
  ];
  var VERDICT = { bless: 'Imersão com brachá', nobless: 'Imersão sem brachá', none: 'Não precisa de imersão', ask: 'Pergunta para um rabino' };

  function find(list, k) { return list.filter(function (x) { return x[0] === k; })[0] || list[0]; }
  function room(k) { var r = find(ROOMS, k); return { verdict: r[2], why: r[3] }; }
  /* גובה המשקוף ואורך בית המזוזה בסנטימטרים; טפח בערך 8 ס"מ */
  function height(door, len) {
    door = Number(door); len = Number(len);
    if (!(door >= 100 && door <= 600) || !(len > 0 && len <= 60)) return { ok: false, text: 'Escreva uma altura de abertura entre 100 e 600 cm e um comprimento de estojo de até 60 cm.' };
    var low = Math.ceil(door * 2 / 3), high = Math.floor(door - 8), last = high - len;
    if (last < low) return { ok: false, low: low, high: high, text: 'O estojo é longo demais para o terço superior de uma abertura assim. Escolha um estojo mais curto ou consulte um rabino.' };
    return { ok: true, low: low, high: high, text: 'Parte inferior do estojo: a uma altura de ' + low + ' cm do chão ou um pouco mais. Parte superior: não além de ' + high + ' cm.' };
  }
  function kli(k, count) {
    var r = find(KELIM, k), n = Number(count) || 1;
    var out = { code: r[2], verdict: VERDICT[r[2]], why: r[3], blessing: r[2] === 'bless' ? (n > 1 ? B.kelim : B.kli) : '' };
    return out;
  }
  /* what: barak | raam | both ; late: עבר יותר מכדי דיבור ; again: כבר ברכתם ; cleared: השמים התבהרו מאז */
  function storm(what, late, again, cleared) {
    if (late) return { blessing: '', text: 'Passou mais tempo do que o «kedê dibur»: não recite a brachá agora. Espere o próximo relâmpago ou trovão.' };
    if (again && !cleared) return { blessing: '', text: 'Você já recitou a brachá e as nuvens não se dissiparam: a primeira brachá vale; não se recita de novo.' };
    if (what === 'raam') return { blessing: B.raam, text: 'Pelo trovão costuma-se dizer «Shekochó ugvuratô malê olam».' };
    if (what === 'both') return { blessing: B.barak, text: 'Relâmpago e trovão juntos: uma só brachá, «Oseh maassei bereshit», pelos dois.' };
    return { blessing: B.barak, text: 'Pelo relâmpago costuma-se dizer «Oseh maassei bereshit».' };
  }
  function distance(sec) {
    sec = Number(sec);
    if (!(sec >= 0 && sec <= 120)) return 'Escreva uma quantidade de segundos entre 0 e 120.';
    var km = sec * 343 / 1000;
    return 'O relâmpago estava a cerca de ' + km.toFixed(1) + ' km.' + (sec <= 30 ? ' Está perto: abrigue-se dentro de um edifício.' : '');
  }

  var api = { B: B, ROOMS: ROOMS, KELIM: KELIM, VERDICT: VERDICT, room: room, height: height, kli: kli, storm: storm, distance: distance };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (!root.document) return;

  function $(el, s) { return el.querySelector('[data-g49-' + s + ']'); }
  function copy(text, note) {
    function done() { note.textContent = 'O texto foi copiado.'; }
    function fail() { note.textContent = 'Selecione o texto e copie à mão.'; }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, fail); else fail();
  }
  function share(text, note) {
    if (navigator.share) navigator.share({ text: text, url: location.href }).catch(function () {});
    else copy(text + '\n' + location.href, note);
  }
  function actions(el, get) {
    var note = $(el, 'msg');
    $(el, 'copy').addEventListener('click', function () { copy(get(), note); });
    $(el, 'share').addEventListener('click', function () { share(get(), note); });
  }
  function on(input, fn) { input.addEventListener('input', fn); input.addEventListener('change', fn); }

  function mezuza(el) {
    var sel = $(el, 'room'), door = $(el, 'door'), len = $(el, 'len');
    function draw() {
      var r = room(sel.value);
      $(el, 'verdict').textContent = r.verdict + '. ' + r.why;
      $(el, 'height').textContent = height(door.value, len.value).text;
    }
    [sel, door, len].forEach(function (x) { on(x, draw); });
    actions(el, function () { return B.mezuza; });
    draw();
  }
  function tvila(el) {
    var sel = $(el, 'kli'), count = $(el, 'count'), cur = '';
    function draw() {
      var r = kli(sel.value, count.value);
      cur = r.blessing;
      $(el, 'verdict').textContent = r.verdict + '. ' + r.why;
      $(el, 'bless').textContent = cur || (r.code === 'nobless' ? 'Mergulha-se sem brachá.' : r.code === 'none' ? 'Não se recita brachá.' : 'Primeiro consulte e depois recite conforme a resposta recebida.');
    }
    [sel, count].forEach(function (x) { on(x, draw); });
    actions(el, function () { return cur || $(el, 'verdict').textContent; });
    draw();
  }
  function storms(el) {
    var what = 'barak', nusach = 'with', late = $(el, 'late'), again = $(el, 'again'), cleared = $(el, 'cleared'), cur = '';
    var btns = el.querySelectorAll('[data-g49-what]');
    function draw() {
      var r = storm(what, late.checked, again.checked, cleared.checked);
      cur = nusach === 'marokko' ? r.blessing.replace(OPEN, 'בָּרוּךְ ') : r.blessing;
      $(el, 'verdict').textContent = r.text;
      $(el, 'bless').textContent = cur || 'Por enquanto não se recita brachá.';
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        what = b.getAttribute('data-g49-what');
        btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        draw();
      });
    });
    var nb = el.querySelectorAll('[data-g49-nusach]');
    nb.forEach(function (b) {
      b.addEventListener('click', function () {
        nusach = b.getAttribute('data-g49-nusach');
        nb.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        draw();
      });
    });
    [late, again, cleared].forEach(function (x) { on(x, draw); });
    var sec = $(el, 'sec');
    on(sec, function () { $(el, 'dist').textContent = distance(sec.value); });
    actions(el, function () { return cur || $(el, 'verdict').textContent; });
    draw();
  }
  root.document.querySelectorAll('[data-g49="mezuza"]').forEach(mezuza);
  root.document.querySelectorAll('[data-g49="tvila"]').forEach(tvila);
  root.document.querySelectorAll('[data-g49="reamim"]').forEach(storms);
})(typeof window !== 'undefined' ? window : {});
