/* תרומות ומעשרות: כותבים פרי, ירק או מצב. נוצר ע"י tools/gen_trumot.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var BLESS = 'בָּרוּךְ אַתָּה יי אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ לְהַפְרִישׁ תְּרוּמוֹת וּמַעַשְׂרוֹת';
  var CODES = {"b":"Отделяют, с благословением","s":"Отделяют, без благословения","d":"Отделяют. Точно не отделено: с благословением. Сомнение: без благословения","n":"Отделять не нужно","c":"Зависит от случая. Читайте подробности","q":"Спросите раввина"};
  var SOURCES = [{"id":"shuk","name":"Куплено на рынке или в магазине без надзора","words":["рынок","рынка","рынке","рынку","прилавок","зеленщик","купил","купила","купленный","без"],"code":"s","note":"По мнению рава, в наше время нет уверенности, что от большинства фруктов на рынке отделён маасер, поэтому, пока не выяснено, отделяют без благословения.","urls":["https://ravazriel.co.il/shela-46483.html","https://ravazriel.co.il/shela-46423.html"]},{"id":"hechsher","name":"Магазин с сертификатом надзора","words":["надзор","сертификат","кашрут","супермаркет","хехшер","удостоверение"],"code":"q","note":"Мы не нашли прямого ответа рава о продукции из магазина с надзором. Проверьте, что сертификат действителен и что в нём написано, что трумот и маасерот отделены, и спросите раввина.","urls":[]},{"id":"mine","name":"С дерева или из моего сада, и я занёс в дом","words":["сад","садик","двор","мой","моя","мое","моего","моей","моем","моих","свой","своего","дерева"],"code":"b","note":"Продукция из вашего двора, от которой не отделяли: отделяют чуть больше одного процента, каждый вид от своего, и благословляют перед отделением.","urls":["https://ravazriel.co.il/shela-43115.html","https://ravazriel.co.il/shela-35563.html"]},{"id":"tree","name":"Едят по одному фрукту прямо у дерева","words":["под","один"],"code":"n","note":"Временная еда (арай): срывают один фрукт и едят его там же, не занося в дом (машина, по всей видимости, тоже приравнивается ко двору). Больше одного фрукта или занесли в дом: отделять обязательно.","urls":["https://ravazriel.co.il/shela-43077.html","https://ravazriel.co.il/t-04.10.01.03.html#q43165"]},{"id":"katif","name":"Самостоятельный сбор на поле","words":["катиф","самосбор","собирал","собрали","собирали"],"code":"d","note":"Нельзя есть во время сбора, не отделив. Если хозяин поля уже отделил, не нужно.","urls":["https://ravazriel.co.il/shela-43079.html","https://ravazriel.co.il/shela-9169.html"]},{"id":"gift","name":"Подарок от соседа или родственника из частного сада","words":["подарок","сосед","соседа","друг","друга","получил","получили","родственник","принесли"],"code":"d","note":"Каждый, кто получает продукцию из частного сада, должен проверить, отделено ли, или отделить самому из-за сомнения (без благословения). Когда точно не отделено, благословляют.","urls":["https://ravazriel.co.il/t-04.10.01.06.html#q41122","https://ravazriel.co.il/t-04.10.01.06.html#q25507"]},{"id":"pot","name":"Горшок с отверстием или ящик для растений на балконе","words":["ящик","балкон","отверстием","дырками"],"code":"b","note":"Горшок с отверстием подлежит, как любая зелень. И в ящике на крытом балконе отделяют с благословением.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q45768","https://ravazriel.co.il/t-04.10.01.05.html#q40405"]},{"id":"potin","name":"Горшок без отверстия внутри дома","words":["горшок","горшке","дом","дома"],"code":"q","note":"Раньше рав отвечал, что и горшок без отверстия подлежит по постановлению мудрецов, а в более позднем ответе написал, что есть разница между горшком с отверстием и без. Поэтому спросите раввина.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q46644","https://ravazriel.co.il/shela-30260.html"]},{"id":"water","name":"Выращивание в стакане с водой","words":["вода","стакане","стакан","проращивание"],"code":"s","note":"Зелень, выращенная в стакане с водой: отделяют без благословения из-за сомнения.","urls":["https://ravazriel.co.il/t-04.10.01.05.html#q12393"]},{"id":"goy","name":"Нееврей вырастил и собрал","words":["нееврей","нееврея","гой","иноверца","араб","араба","друз"],"code":"n","note":"Продукция, которую вырастил и собрал нееврей, не подлежит отделению. Если вырастил еврей, даже если вы купили у нееврея, спросите раввина.","urls":["https://ravazriel.co.il/t-04.10.01.02.html#q41156","https://ravazriel.co.il/t-04.10.01.01.html#q20984"]},{"id":"chul","name":"Продукция, выращенная за границей","words":["заграница","границы","импорт","импортный","импортные"],"code":"n","note":"В продукции, выращенной за границей, нет трумот и маасерот.","urls":["https://ravazriel.co.il/shela-30663.html"]},{"id":"hefker","name":"Настоящий эфкер, без хозяина","words":["эфкер","ничейный"],"code":"n","note":"Освобождён только настоящий эфкер: хозяина нет и никто не ухаживает. Ветви вашего дерева, выходящие в общественное пространство, подлежат отделению.","urls":["https://ravazriel.co.il/shela-46512.html","https://ravazriel.co.il/shela-34195.html"]},{"id":"public","name":"Из городского сада","words":["городской","городском","общественный","общественном","муниципалитет","мэрия","парк"],"code":"c","note":"Если муниципалитет разрешает срывать без ограничений, плоды освобождены. Иначе, по всей видимости, отделять обязательно, и нужно также выяснить, разрешено ли вообще срывать, потому что эти деревья посажены для красоты.","urls":["https://ravazriel.co.il/t-04.10.01.01.html#q20866","https://ravazriel.co.il/t-04.10.01.01.html#q44890"]}];
  var ITEMS = [{"name":"Трава, которую не едят (полынь-шиба, лимонная вербена, лимонная трава)","words":["полынь","шиба","вербена","лемонграсс","мелисса","лимонная","трава"],"kind":"veg","code":"n","note":"Травы, которые не едят, а только дают вкус и вынимают: освобождены.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q43373","https://ravazriel.co.il/t-04.10.01.04.html#q16662"]},{"name":"лавровый лист","words":["лавр","лавровый"],"kind":"veg","code":"n","note":"Их не едят сами по себе, поэтому отделять не нужно.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q11420"]},{"name":"Виноградные листья","words":["виноградные"],"kind":"veg","code":"n","note":"Распространённый обычай — освобождать виноградные листья.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q37205"]},{"name":"Грибы","words":["гриб","грибы"],"kind":"veg","code":"n","note":"Грибы освобождены от трумот и маасерот.","urls":["https://ravazriel.co.il/t-04.10.01.05.html#q19494"]},{"name":"розмарин","words":["розмарин"],"kind":"veg","code":"c","note":"Когда его едят: отделяют. Когда кладут только для вкуса и не едят: освобождён.","urls":["https://ravazriel.co.il/shela-39582.html","https://ravazriel.co.il/t-04.10.01.04.html#q19456"]},{"name":"шалфей","words":["шалфей"],"kind":"veg","code":"","note":"Служит также приправой, поэтому подлежит, даже когда кладут только в чай.","urls":["https://ravazriel.co.il/shela-46395.html"]},{"name":"Мята","words":["мята"],"kind":"veg","code":"","note":"Многие едят листья, поэтому подлежит.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q30257","https://ravazriel.co.il/shela-46395.html"]},{"name":"Этрог","words":["этрог","этроги"],"kind":"etrog","code":"","note":"Этрог, сорванный для еды, подлежит, как любой фрукт.","urls":["https://ravazriel.co.il/t-04.10.01.08.html#q40547"]},{"name":"Оливки и масло","words":["оливка","оливки","маслина","маслины","масло"],"kind":"fruit","code":"","note":"От оливкового масла отделяют, как от любого фрукта. На маслодавильне отделяют от масла по порядку из сидура.","urls":["https://ravazriel.co.il/t-04.10.01.05.html#q16845","https://ravazriel.co.il/shela-2979.html"]},{"name":"Виноград и вино","words":["виноград","вино"],"kind":"fruit","code":"","note":"Когда делают вино, отделяют от вина, потому что это завершение работы с плодом.","urls":["https://ravazriel.co.il/shela-46288.html"]},{"name":"Сок","words":["сок"],"kind":"fruit","code":"","note":"Фрукты, предназначенные для выжимания: отделяют до выжимания.","urls":["https://ravazriel.co.il/shela-39581.html"]},{"name":"Листья и приправы, которые едят","words":["приправа","приправы","зелень","листья","петрушка","кинза","укроп","базилик","заатар","зира"],"kind":"veg","code":"","note":"Листья, которые также едят, подлежат отделению.","urls":["https://ravazriel.co.il/shela-39582.html","https://ravazriel.co.il/t-04.10.01.04.html#q38939"]},{"name":"овощ","words":["овощ","овощи","помидор","помидоры","томат","томаты","огурец","огурцы","перец","перцы","лук","чеснок","салат","капуста","брокколи","морковь","картофель","картошка","батат","кабачок","кабачки","баклажан","баклажаны","тыква","свекла","редис","редиска","кольраби","сельдерей","фенхель","артишок","спаржа","шпинат","мангольд","репа","бамия","фасоль","горох","бобы","чечевица","хумус","нут","кукуруза","дыня","арбуз","клубника"],"kind":"veg","code":"","note":"","urls":[]},{"name":"фрукт","words":["фрукт","фрукты","яблоко","яблоки","груша","груши","лимон","лимоны","апельсин","апельсины","клементин","клементины","мандарин","мандарины","грейпфрут","грейпфруты","помело","банан","бананы","финик","финики","инжир","гранат","гранаты","слива","сливы","персик","персики","нектарин","абрикос","абрикосы","черешня","мушмула","авокадо","манго","папайя","гуава","киви","хурма","миндаль","орех","орехи","пекан","шелковица","маракуйя","личи","ананас","сабра","опунция","рожок"],"kind":"fruit","code":"","note":"","urls":[]}];
  var FILLER = ["для","на","с","в","и","о","у","к","по","из","за","не","ли","меня","есть","я","мы","что","закон","надо","нужно","отделить","отделять","отделяют","маасер","маасерот","трумот","трума","отделение","без","да","это","он","она","свежий","свежие","домашний","домашние","органический","маленький","большой","красный","зеленый","белый","черри","острый","острые","магазин","магазина","магазине","дерево","вырастил","выросший","выросшие","растет","растут","купленный","купленная","рядом","еда","едят","лист","листья","горшка","отверстия","отверстие","мой"];
  function norm(s) {
    return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[\u0591-\u05C7'"«»„“׳״?!.,():;–—\/-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function stem(w) { var s = w.replace(/(иями|ями|ами|ого|его|ому|ему|ыми|ими|ией|ия|ию|ии|ой|ей|ий|ый|ая|яя|ое|ее|ые|ие|ом|ем|ах|ях|ов|ев|ам|ям|ть|у|ю|а|я|ы|и|е|о|ь)$/, ''); if (s.length > 4) s = s.replace(/ец$/, 'ц'); return s.length >= 3 ? s : w; }
  function forms(w) { return [w]; }
  function inList(w, list) { var s = stem(w); return list.some(function (x) { var p = norm(x).split(' '); return p.some(function (q) { return q === w || ((p.length === 1 || q.length > 2) && stem(q) === s); }); }); }
  var RUFILL = ['в', 'на', 'с', 'и', 'о', 'у', 'к', 'по', 'из', 'за', 'не', 'ли', 'как', 'что', 'если', 'мне', 'мой', 'моя', 'мое', 'нужно', 'надо', 'можно', 'нельзя', 'это', 'при', 'для', 'какой', 'какая', 'когда'];
  function source(id) { return SOURCES.filter(function (s) { return s.id === id; })[0]; }
  // מזהה תוצרת ומצב מתוך הטקסט. unknown = מילים שלא מוכרות
  function parse(q) {
    var item = null, src = '', unknown = [], ws = norm(q).split(' ').filter(Boolean);
    var text = ' ' + ws.join(' ') + ' ';
    /*forced-ru*/ var forced = /( без )[^ ]*(надзор|сертификат|кашрут|хехшер)/.test(text) ? 'shuk'
      : /без (отверсти|дыр)/.test(text) ? 'potin'
      : /(с отверсти|с дырк)/.test(text) ? 'pot'
      : /(за границ|из за границ|импорт)/.test(text) ? 'chul' : '';
    ws.forEach(function (w) {
      var found = false;
      ITEMS.forEach(function (it) {
        if (inList(w, it.words)) { found = true; if (!item) item = it; }
      });
      SOURCES.forEach(function (s) {
        if (inList(w, s.words)) { found = true; if (!src) src = s.id; }
      });
      if (!found && w.length > 1 && !(inList(w, FILLER) || RUFILL.indexOf(w) >= 0) && !(forced && /^(надзор|сертификат|кашрут|хехшер|отверсти|дыр|границ)/.test(w))) unknown.push(w);
    });
    return { item: item, src: forced || src, unknown: unknown };
  }
  // פסק: q = טקסט חופשי, picked = מצב שנבחר ברשימה
  function decide(q, picked) {
    var p = parse(q), id = picked || p.src, it = p.item;
    if (p.unknown.length) return { code: 'q', name: norm(q), note: 'Мы не нашли ясного ответа рава на запрос "' + p.unknown.join(' ') + '». Напишите название фрукта или овоща, выберите, откуда он, или спросите раввина.', urls: [] };
    if (it && it.code === 'n') return { code: 'n', name: it.name, note: it.note, urls: it.urls, kind: it.kind };
    if (!id) return it ? { code: '', name: it.name, note: 'Выберите, откуда продукция.', urls: [], kind: it.kind } : null;
    var s = source(id), notes = [s.note], urls = s.urls.slice(), code = s.code;
    if (it) {
      if (it.note) { notes.unshift(it.note); urls = it.urls.concat(urls); }
      if (it.code === 'c' && code !== 'n') code = 'c';
    }
    return { code: code, name: (it ? it.name + ', ' : '') + s.name, note: notes.join(' '), urls: urls, kind: it ? it.kind : 'veg', src: id };
  }
  if (typeof module !== 'undefined') module.exports = { parse: parse, decide: decide, SOURCES: SOURCES, ITEMS: ITEMS, CODES: CODES };
  if (!root.document) return;
  var doc = root.document, box = doc.querySelector('[data-trumot-az]');
  if (!box) return;
  function $(n) { return box.querySelector('[data-tm="' + n + '"]'); }
  var input = $('q'), sel = $('src'), res = $('res'), msg = $('msg'), text = '', last = null;
  function el(tag, cls, t) { var e = doc.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }
  function link(href, t, cls) { var a = el('a', cls, t); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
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
    if (r.code === 'b' || r.code === 'd') {
      c.appendChild(el('p', 'g49-note', r.code === 'd' ? 'Благословение, только когда точно не отделено:' : 'Благословение перед отделением:'));
      c.appendChild(el('p', 'g49-out', BLESS));
    }
    if (r.code && r.code !== 'n' && r.code !== 'q') {
      var b = el('button', 'g49-b g49-main', 'К полному тексту отделения');
      b.type = 'button'; b.addEventListener('click', toNusach);
      var w = el('div', 'g49-btns'); w.appendChild(b); c.appendChild(w);
    }
    r.urls.forEach(function (u, i) {
      var p = el('p', 'g49-note'); p.appendChild(link(u, i ? 'Ещё один ответ рава' : 'Полный ответ рава (на иврите)', 'gold')); c.appendChild(p);
    });
    if (r.code === 'q') {
      var p = el('p', 'g49-note');
      p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('Здравствуйте, рав, что насчёт трумот и маасерот:' + (q || r.name) + '?'), 'Вопрос раву в WhatsApp', 'g49-b g49-main'));
      c.appendChild(p);
    }
    res.appendChild(c);
    if (r.code) {
      text = r.name + ': ' + CODES[r.code] + '. ' + r.note + (r.code === 'b' ? '\n' + BLESS : '') +
        '\n(по раву Шаулю Азриэлю) https://hakelim.com/kodesh/brachot/trumot-maasrot/ru/';
    }
  }
  input.addEventListener('input', draw);
  sel.addEventListener('change', draw);
  box.querySelectorAll('[data-tm-pick]').forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-tm-pick'); sel.value = b.getAttribute('data-tm-src'); draw(); });
  });
  $('copy').addEventListener('click', function () {
    root.navigator.clipboard.writeText(text).then(function () { msg.textContent = 'Скопировано'; }, function () { msg.textContent = 'Не удалось скопировать. Выделите и скопируйте вручную.'; });
  });
  $('share').addEventListener('click', function () {
    if (root.navigator.share) root.navigator.share({ text: text }).catch(function () {});
    else root.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });
  draw();
})(typeof window !== 'undefined' ? window : {});
