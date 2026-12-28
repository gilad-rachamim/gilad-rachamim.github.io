(function () {
  'use strict';
  var root = document.querySelector('[data-g108b]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var TABLES = JSON.parse($('[data-g108b-data]').textContent);
  var URL_ = 'https://hakelim.com/kesef/hanacha-bearnona/';
  var year = '2027';
  var fmt = function (n) { return Math.round(n).toLocaleString('ru-RU'); };
  var num = function (s) {
    var raw = String($(s).value).replace(/[,\s₪]/g, '');
    var v = parseFloat(raw);
    return raw !== '' && isFinite(v) && v >= 0 ? v : NaN;
  };
  var ID = 'Удостоверение личности с вкладышем';

  /* key: [שם, אחוז, תקרת מ"ר ('s' = 70 או 90 לפי נפשות), מסמכים] */
  var ITEMS = {
    old: ['Пожилые граждане, получающие пособие', 25, 100, 'Справка о пособии из Битуах леуми'],
    supp: ['Пожилые граждане с надбавкой к доходу', 100, 100, 'Справка о пособии по обеспечению прожиточного минимума'],
    gen: ['Полное пособие по инвалидности, нетрудоспособность 75% и выше', 80, 0, 'Справка о пособии и проценте нетрудоспособности из Битуах леуми'],
    med: ['Медицинская инвалидность 90% и выше', 40, 0, 'Протокол медицинской комиссии или справка об инвалидности'],
    blind: ['Обладатели удостоверения слепого', 90, 0, 'Удостоверение слепого'],
    care: ['Получатели пособия по уходу', 70, 0, 'Справка о пособии по уходу'],
    child: ['Ребёнок с пособием по инвалидности', 33, 100, 'Справка о пособии на ребёнка-инвалида'],
    idf: ['Инвалиды ЦАХАЛ, полиции, жертвы террора или семья погибшего', 200 / 3, 's', 'Подтверждение права на выплаты от выплачивающего органа'],
    shoah: ['Инвалиды — жертвы нацистских преследований или узники Сиона', 66, 's', 'Справка о пособии'],
    righteous: ['Праведники народов мира', 66, 0, 'Удостоверение от «Яд ва-Шем»'],
    pow: ['Бывшие военнопленные', 20, 0, 'Подтверждение права по закону о выплатах бывшим военнопленным'],
    soldier: ['Солдаты срочной службы и до 4 месяцев после демобилизации', 100, 's', 'Справка о службе или удостоверение о демобилизации'],
    national: ['Национальная служба', 100, 's', 'Справка от организации, проводящей службу'],
    res: ['Действующие милуимники', 5, 0, 'Удостоверение действующего милуимника или справка из ЦАХАЛ'],
    cmd: ['Командиры действующего милуима', 25, 100, 'Удостоверение командира действующего милуима или справка из ЦАХАЛ'],
    single: ['Неполная семья', 20, 0, 'Справка о статусе одинокого родителя'],
    oleh: ['Новые репатрианты (12 из первых 24 месяцев)', 90, 100, 'Удостоверение репатрианта и дата регистрации'],
    hard: ['Нуждаемость, по решению комиссии по скидкам', 70, 0, 'Квитанции и справки о расходе или падении дохода и форма для нуждающихся']
  };

  function on(k) { return $('[data-g108b-s="' + k + '"]').getAttribute('aria-pressed') === 'true'; }

  function incomePct(n, inc) {
    var table = TABLES[year], row = table[Math.min(n, 9) - 1], extra = Math.max(n - 9, 0);
    var pcts = [90, 70, 50, 30];
    for (var i = 0; i < 4; i++) if (inc <= row[i] + extra * TABLES.add[year][i]) return pcts[i];
    return 0;
  }

  var summary = '';

  function run() {
    var n = num('[data-g108b-n]'), inc = num('[data-g108b-inc]'), area = num('[data-g108b-area]'), bill = num('[data-g108b-bill]');
    n = n >= 1 ? Math.round(n) : NaN;
    var found = [], note = '';
    Object.keys(ITEMS).forEach(function (k) {
      if (on(k)) found.push({ name: ITEMS[k][0], pct: ITEMS[k][1], cap: ITEMS[k][2], docs: ITEMS[k][3] });
    });
    if (!isNaN(inc) && !isNaN(n)) {
      var p = incomePct(n, inc);
      if (p) found.push({ name: 'Проверка по доходу: ' + n + ' чел., доход ' + fmt(inc) + ' ₪ (таблица ' + year + ')', pct: p, cap: 0, docs: 'Расчётные листы за 12 месяцев или налоговая оценка всех членов семьи' });
      else note = 'Доход выше порога проверки по доходу для семьи из ' + n + ' чел.';
      if (on('old') || on('supp')) {
        var limit = on('old2') ? 20434.5 : 13623;
        if (inc <= limit) found.push({ name: 'Пожилые граждане с доходом до ' + fmt(Math.floor(limit)) + ' ₪', pct: 30, cap: 100, docs: 'Декларация о доходах и подтверждения доходов' });
      }
    }
    var sized = !isNaN(area) && area > 0;
    found.forEach(function (x) {
      x.sqm = x.cap === 's' ? (n > 4 ? 90 : 70) : x.cap;
      x.share = x.sqm && sized ? Math.min(area, x.sqm) / area : 1;
      x.value = x.pct * x.share;
    });
    found.sort(function (a, b) { return b.value - a.value; });

    var cap = $('[data-g108b-cap]'), res = $('[data-g108b-res]'), save = $('[data-g108b-save]'), list = $('[data-g108b-list]');
    var picked = all('[data-g108b-s][aria-pressed="true"]').length;
    list.textContent = '';
    save.textContent = '';
    var label = function (x) { return 'до ' + Math.round(x.pct * 100) / 100 + '%' + (x.sqm ? ' на ' + x.sqm + ' кв. м' : ''); };
    var docs = [ID, 'Квитанция на арнону и договор аренды или подтверждение права собственности'];
    if (!found.length) {
      cap.textContent = '';
      res.textContent = !picked && isNaN(inc) ? 'Вы ещё ничего не отметили' : (isNaN(n) && !picked ? 'Укажите, сколько человек живёт в квартире' : 'По вашим отметкам скидка не найдена');
      save.textContent = !picked && isNaN(inc) ? 'Отметьте хотя бы одну ситуацию или укажите число человек и доход.' : note + ' Проверьте, есть ли основание по нуждаемости или дополнительная местная скидка.';
      summary = 'Скидка на арнону: ' + res.textContent + '\n' + URL_;
    } else {
      var best = found[0];
      cap.textContent = 'Самая большая скидка, которую можно запросить (даётся только одна)';
      res.textContent = label(best);
      if (!isNaN(bill) && bill > 0) save.textContent = 'Возможная экономия: до ' + fmt(bill * best.value / 100) + ' ₪ в год. ';
      if (note) save.textContent += note;
      found.forEach(function (x, i) {
        var li = document.createElement('li'), b = document.createElement('strong'), d = document.createElement('span');
        b.textContent = (i === 0 ? '★ ' : '') + x.name + ': ' + label(x);
        d.textContent = 'Документы: ' + x.docs;
        li.appendChild(b); li.appendChild(d); list.appendChild(li);
      });
      docs.push(best.docs);
      summary = 'Проверка скидки на арнону на год: ' + year + '\n' + found.map(function (x) { return x.name + ': ' + label(x) + ' (документы: ' + x.docs + ')'; }).join('\n')
        + (save.textContent ? '\n' + save.textContent : '') + '\nВ любом случае: ' + ID + '. Проценты — это потолок, решает местная власть.\n' + URL_;
    }
    var reason = found.length ? found[0].name + ' (' + label(found[0]) + ')' : '[укажите причину заявления]';
    $('[data-g108b-letter]').value = 'В отдел сборов и арноны\nМуниципалитет / местный совет [название]\n\nТема: заявление о скидке на арнону на год ' + year + '\n\n'
      + 'Имя: [полное имя]\nНомер удостоверения личности: [номер]\nАдрес объекта: [улица, дом, квартира]\nНомер счёта или объекта в квитанции: [номер]\n'
      + (isNaN(n) ? '' : 'Число проживающих в объекте: ' + n + '\n')
      + '\nПрошу утвердить мне скидку на арнону по основанию: ' + reason + ', в соответствии с правилами об урегулировании государственной экономики (скидка с арноны) и решением местного совета.\n'
      + 'Прилагаются:\n- ' + docs.join('\n- ') + '\n\nЕсли какого-то документа не хватает, прошу сообщить мне письменно. Прошу дать мотивированный ответ.\n\nС уважением,\n[подпись]\nДата: [дата]\nТелефон: [телефон]';
  }

  function copy(text) {
    var st = $('[data-g108b-status]');
    var fail = function () { st.textContent = 'Копирование в этом браузере не удалось'; };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { st.textContent = 'Скопировано'; }, fail);
  }

  all('[data-g108b-n],[data-g108b-inc],[data-g108b-area],[data-g108b-bill]').forEach(function (el) { el.addEventListener('input', run); });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-g108b-year')) {
      year = b.getAttribute('data-g108b-year');
      all('[data-g108b-year]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      run();
    } else if (b.hasAttribute('data-g108b-s')) {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      run();
    } else if (b.hasAttribute('data-g108b-copy')) {
      copy(b.getAttribute('data-g108b-copy') === 'letter' ? $('[data-g108b-letter]').value : summary);
    } else if (b.hasAttribute('data-g108b-print')) {
      window.print();
    }
  });
  run();
})();
