/* גל 112: שלד רפלקציה, מילים רנדומליות, תשובות לאות בארץ עיר */
(function () {
  function q(r, s) { return r.querySelector(s); }
  function copy(text, st) {
    var ok = function () { st.textContent = 'Скопировано.'; }, no = function () { st.textContent = 'Скопировать не удалось. Выделите текст и скопируйте вручную.'; };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, no); else no();
  }

  function ref(r) {
    var ids = ['what', 'feel', 'learn', 'next'], out = q(r, '[data-out]'), st = q(r, '[data-status]');
    var EX = ['Я провёл урок о дробях, и через четверть часа класс начал разговаривать', 'Я занервничал и повысил голос', 'Я слишком долго говорил один, и шум был знаком, что они потеряли темп', 'Разделю объяснение на две части и добавлю задание в парах'];
    function end(t) { return /[.!?]$/.test(t) ? t : t + '.'; }
    function make() {
      var v = ids.map(function (i) { return q(r, '#g112-' + i).value.trim(); });
      if (!v[0]) { st.textContent = 'Напишите хотя бы, что произошло.'; return; }
      var kind = q(r, '#g112-kind').value;
      out.value = 'Рефлексия: ' + kind + '\n\n' +
        'Описание\nМомент, о котором я хочу написать: ' + end(v[0]) + '\n\n' +
        'Реакция\nВ тот момент: ' + end(v[1] || '(что я чувствовал и думал)') + '\n\n' +
        'Анализ\nОглядываясь назад, я понимаю' + (v[2] ? ': ' + end(v[2]) : ', что... (почему так вышло? что это говорит обо мне?)') + '\n\n' +
        'Дальше\nВ следующий раз: ' + end(v[3] || '(одно выполнимое решение)');
      st.textContent = 'Заготовка готова. Отредактируйте её своими словами и расширьте анализ.';
    }
    q(r, '[data-make]').addEventListener('click', make);
    q(r, '[data-example]').addEventListener('click', function () { ids.forEach(function (i, n) { q(r, '#g112-' + i).value = EX[n]; }); make(); });
    q(r, '[data-g112-copy]').addEventListener('click', function () { if (out.value) copy(out.value, st); else st.textContent = 'Сначала составьте заготовку.'; });
  }

  var W = {
    chai: 'собака,кошка,слон,жираф,лев,тигр,волк,лиса,медведь,обезьяна,черепаха,заяц,лошадь,осёл,корова,овца,коза,петух,утка,сова,попугай,голубь,орёл,пингвин,дельфин,кит,акула,крокодил,лягушка,змея,бабочка,пчела,муравей,ёж,белка,кенгуру,зебра,верблюд',
    chefetz: 'стул,стол,кровать,лампа,ключ,лестница,зонт,часы,книга,тетрадь,карандаш,ножницы,молоток,гвоздь,щётка,полотенце,стакан,тарелка,вилка,ложка,кастрюля,сковорода,сумка,шляпа,ботинок,очки,шарик,мяч,гитара,барабан,зеркало,окно,дверь,ковёр,подушка,одеяло,ведро,верёвка',
    ochel: 'хлеб,пита,рис,суп,салат,яйцо,сыр,йогурт,торт,печенье,шоколад,мороженое,арбуз,дыня,яблоко,банан,апельсин,виноград,клубника,гранат,инжир,финик,огурец,помидор,морковь,лук,кукуруза,фалафель,хумус,тхина,варенье,мёд,паста,блинчик',
    makom: 'школа,библиотека,рынок,продуктовый магазин,детская площадка,синагога,больница,вокзал,аэропорт,пляж,лес,пустыня,гора,река,озеро,пещера,музей,зоопарк,бассейн,пекарня,магазин игрушек,почта,банк,ферма,маяк,дворец,мост,парк,кухня,чердак',
    miktzoa: 'учитель,врач,медсестра,столяр,пекарь,повар,лётчик,водитель автобуса,пожарный,полицейский,фермер,садовник,художник,фотограф,певец,инженер,архитектор,электрик,сантехник,парикмахер,швея,рыбак,моряк,ветеринар,библиотекарь,почтальон,строитель,часовщик,аптекарь,спасатель',
    peula: 'бегать,прыгать,плавать,танцевать,петь,рисовать,готовить,печь,спать,просыпаться,смеяться,плакать,свистеть,хлопать,карабкаться,ползать,вырезать,клеить,мыть,подметать,читать,писать,фотографировать,играть на инструменте,ловить рыбу,сажать,поливать,чистить овощи,надувать,одеваться,толкать,тянуть',
    tchuna: 'терпеливый,смелый,щедрый,трудолюбивый,честный,скромный,весёлый,спокойный,любознательный,осторожный,аккуратный,творческий,вежливый,верный,мудрый,проворный,нежный,ответственный,внимательный,оптимистичный,застенчивый,упрямый,смешной,серьёзный,отважный,чуткий,благодарный,уступчивый'
  };
  function words(r) {
    var decks = {}, last = [], list = q(r, '[data-list]'), st = q(r, '[data-status]');
    function pool(c) { return c === 'all' ? Object.keys(W).map(function (k) { return W[k]; }).join(',').split(',') : W[c].split(','); }
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    q(r, '[data-gen]').addEventListener('click', function () {
      var c = q(r, '#g112-cat').value, n = +q(r, '#g112-n').value;
      last = [];
      while (last.length < n) {
        if (!decks[c] || !decks[c].length) decks[c] = shuffle(pool(c).filter(function (w) { return last.indexOf(w) < 0; }));
        last.push(decks[c].pop());
      }
      list.textContent = '';
      last.forEach(function (w) { var li = document.createElement('li'); li.textContent = w; list.appendChild(li); });
      st.textContent = 'Выпали ' + last.length + ' слов. В этом круге осталось ' + decks[c].length + '.';
    });
    q(r, '[data-g112-copy]').addEventListener('click', function () { copy([].map.call(list.children, function (li) { return li.textContent; }).join(', '), st); });
    q(r, '[data-g112-print]').addEventListener('click', function () { window.print(); });
  }

  function eretz(r) {
    var box = q(r, '[data-ansbox]'), shown = '';
    new MutationObserver(function () { if (q(r, '[data-letter]').textContent !== shown) box.textContent = ''; }).observe(q(r, '[data-letter]'), { childList: true, characterData: true, subtree: true });
    q(r, '[data-ans]').addEventListener('click', function () {
      var l = q(r, '[data-letter]').textContent.trim();
      shown = l;
      if (l === '?') { box.textContent = 'Сначала выберите букву.'; return; }
      box.textContent = 'Загрузка...';
      fetch('/kelim/chashiva/eretz-ir/tshuvot/').then(function (x) { return x.text(); }).then(function (t) {
        var row = new DOMParser().parseFromString(t, 'text/html').querySelector('[data-row="' + l + '"]');
        if (!row) throw 0;
        box.innerHTML = row.innerHTML;
      }).catch(function () { box.textContent = 'Не удалось загрузить. Ответы есть на странице ответов к игре «Города и страны».'; });
    });
  }

  function start() {
    [].forEach.call(document.querySelectorAll('[data-g112="ref"]'), ref);
    [].forEach.call(document.querySelectorAll('[data-g112="words"]'), words);
    [].forEach.call(document.querySelectorAll('[data-g5="eretz"]'), eretz);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
