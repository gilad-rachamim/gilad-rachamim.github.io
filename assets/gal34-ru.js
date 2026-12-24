// גל 34: מזלות (מזל לפי תאריך + מסר יומי לשעשוע) ומחשבון מחזור. הכול במכשיר, בלי שרת.
(function () {
  'use strict';
  var box = document.querySelector('[data-g34]');
  if (!box) return;
  var kind = box.getAttribute('data-g34');
  var $ = function (s) { return box.querySelector(s); };
  var done = {};
  function used(a) { if (done[a]) return; done[a] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool'), { action: a }); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function D(y, m, d) { return new Date(y, m, d, 12); }
  function add(d, n) { return D(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function parse(v) { var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return p ? D(+p[1], p[2] - 1, +p[3]) : null; }
  function iso(d) { function p(n) { return (n < 10 ? '0' : '') + n; } return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function g(d) { return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  var WD = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  var today = (function () { var t = new Date(); return D(t.getFullYear(), t.getMonth(), t.getDate()); })();

  /* ---------- מזלות ---------- */
  var S = [
    ['tale', 'Овен', 321], ['shor', 'Телец', 420], ['teomim', 'Близнецы', 521], ['sartan', 'Рак', 621],
    ['aryeh', 'Лев', 723], ['betula', 'Дева', 823], ['moznayim', 'Весы', 923], ['akrav', 'Скорпион', 1023],
    ['keshet', 'Стрелец', 1122], ['gdi', 'Козерог', 1222], ['dli', 'Водолей', 120], ['dagim', 'Рыбы', 219]];
  function western(d) {
    var v = (d.getMonth() + 1) * 100 + d.getDate(), best = 9;
    var order = [10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    order.forEach(function (i) { if (v >= S[i][2]) best = i; });
    return best;
  }
  var HM = { nisan: [0, 'Нисан'], iyar: [1, 'Ияр'], sivan: [2, 'Сиван'], tamuz: [3, 'Тамуз'], av: [4, 'Ав'], elul: [5, 'Элуль'], tishri: [6, 'Тишрей'], tishrei: [6, 'Тишрей'], heshvan: [7, 'Хешван'], cheshvan: [7, 'Хешван'], kislev: [8, 'Кислев'], tevet: [9, 'Тевет'], shevat: [10, 'Шват'], adar: [11, 'Адар'], 'adar i': [11, 'Адар I'], 'adar ii': [11, 'Адар II'] };
  function hebrew(d) {
    try {
      var o = {};
      new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long' }).formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
      var m = HM[(o.month || '').toLowerCase()];
      return m ? { i: m[0], month: m[1], day: +o.day } : null;
    } catch (e) { return null; }
  }
  var MSG = {
    'На сегодня': ['Выберите одно небольшое дело, которое долго откладывали, и с радостью закончите его.', 'Начните с одного шага – идеальный план не нужен.', 'Сегодня слушайте чуть больше, чем говорите.', 'Остановитесь на минуту и поблагодарите за одну хорошую вещь.', 'Приведите в порядок один маленький уголок – и в голове тоже станет порядок.', 'Выберите главное, а об остальном не волнуйтесь.', 'Помогите кому-то в мелочи – это озарит и ваш день.', 'Когда что-то кажется сложным, разбейте это на маленькие шаги.', 'Выйдите на воздух, глубоко вдохните и посмотрите на мир вокруг.', 'Говорите с собой по-доброму, как с любимым другом.', 'Один прямой вопрос может снять много путаницы.', 'Дайте сегодня телу отдых – это тоже заповедь беречь здоровье.'],
    'В отношениях': ['Спросите близкого человека, как он, и дождитесь ответа.', 'Простой жест от сердца дорогого стоит.', 'Уделите время без телефона тем, кого любите.', 'Скажите спасибо за то, что кажется само собой разумеющимся.', 'Если что-то задевает, скажите об этом мягко и уважительно.', 'Начните утро с улыбки – она передаётся дальше.', 'Позвоните другу, с которым давно не разговаривали.', 'Судите в хорошую сторону, прежде чем делать выводы.', 'Сядьте вместе поесть, пусть и ненадолго.', 'Похвалите кого-нибудь при других.', 'Миритесь пораньше: маленькая уступка сохраняет связь.'],
    'В работе и заработке': ['Начните с трудной задачи – после неё на душе легко.', 'Перед крупной покупкой отложите решение до утра.', 'Коротко сообщите новости тем, кто вас ждёт.', 'Проверьте ещё раз, прежде чем отправить.', 'Попросите помощи у того, кто разбирается: это не слабость.', 'Запишите три дела на сегодня – этого достаточно.', 'Честно приложите усилия, а результат доверьте Всевышнему.', 'Узнайте сегодня что-то одно новое.', 'Отделите немного на цдаку.', 'Согласуйте ожидания, прежде чем начинать вместе.', 'Полчаса сосредоточенной работы продвигают очень далеко.']
  };
  var CHIZUK = ['«Кто богат? Тот, кто радуется своей доле» (Авот 4:1)', '«Суди каждого человека в хорошую сторону» (Авот 1:6)', '«Встречай каждого человека приветливо» (Авот 1:15)', '«Говори мало, а делай много» (Авот 1:15)', '«Не тебе завершить работу, но и не волен ты освободиться от неё» (Авот 2:16)', '«И если не сейчас, то когда?» (Авот 1:14)', '«Кто мудр? Тот, кто учится у каждого человека» (Авот 4:1)', '«Одна заповедь влечёт за собой другую» (Авот 4:2)', '«Люби ближнего своего, как самого себя» (Ваикра 19:18)', '«Служите Г-споду с радостью» (Теилим 100:2)', '«Добр Г-сподь ко всем, и милосердие Его на всех Его созданиях» (Теилим 145:9)', '«Надейся на Г-спода, крепись, и да будет мужественным сердце твоё» (Теилим 27:14)'];
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function daily(i, out, offset) {
    var day = add(today, offset || 0), k = iso(day) + '|' + S[i][0];
    out.textContent = '';
    out.appendChild(el('h2', null, 'Ободрение на день для знака: ' + S[i][1] + ' · день: ' + WD[day.getDay()] + ' ' + g(day)));
    Object.keys(MSG).forEach(function (cat) {
      var p = el('p'); p.appendChild(el('b', null, cat + ': ')); p.appendChild(document.createTextNode(MSG[cat][hash(k + cat) % MSG[cat].length])); out.appendChild(p);
    });
    var q = el('p'); q.appendChild(el('b', null, 'Слова поддержки: ')); q.appendChild(document.createTextNode(CHIZUK[hash(k + 'chizuk') % CHIZUK.length])); out.appendChild(q);
    out.appendChild(el('p', 'g34-fun', 'Это не предсказание, а поддержка. Хороший выбор в ваших руках, и «у Израиля нет мазаля».'));
  }
  if (kind === 'sign') {
    var si = +box.getAttribute('data-sign'), off = 0, dout = $('[data-daily]');
    daily(si, dout, 0);
    $('[data-next]').addEventListener('click', function () { used('tomorrow'); off = off ? 0 : 1; daily(si, dout, off); this.textContent = off ? 'Назад к сегодняшнему ободрению' : 'Ободрение на завтра'; });
  }
  if (kind === 'hub') {
    var res = $('[data-res]'), dbox = $('[data-daily]'), sel = $('[data-pick]');
    var show = function (click) {
      var d = parse($('[data-date]').value);
      res.textContent = '';
      if (!d || d.getFullYear() < 1900 || d > add(today, 1)) { res.appendChild(el('p', null, 'Выберите дату рождения с 1900 года по сегодняшний день.')); return; }
      var w = western(d), h = hebrew($('[data-night]').checked ? add(d, 1) : d);
      res.appendChild(el('div', 'g34-big', 'Знак зодиака по григорианской дате: ' + S[w][1]));
      var a = el('a', 'gold', 'Все черты знака ' + S[w][1]); a.href = '/kelim/chashiva/mazalot/' + S[w][0] + '/'; res.appendChild(a);
      if (h) {
        res.appendChild(el('div', 'g34-big', 'Знак зодиака по еврейской дате: ' + S[h.i][1]));
        res.appendChild(el('p', null, 'Вы родились в месяце ' + h.month + '. ' + (h.i === w ? 'Оба расчёта совпадают.' : 'Здесь два расчёта расходятся, и такое бывает часто.')));
        if (h.i !== w) { var b = el('a', 'gold', 'Все черты знака ' + S[h.i][1]); b.href = '/kelim/chashiva/mazalot/' + S[h.i][0] + '/'; res.appendChild(b); }
      }
      var v = (d.getMonth() + 1) * 100 + d.getDate();
      if (S.some(function (s) { return Math.abs(v - s[2]) <= 1; })) res.appendChild(el('p', 'g34-fun', 'Вы родились ровно на границе двух знаков. Час и год могут сдвинуть границу на день.'));
      sel.value = String(w); daily(w, dbox, 0);
      if (click) { used('sign'); res.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    };
    $('[data-go]').addEventListener('click', function () { show(true); });
    sel.addEventListener('change', function () { used('pick'); daily(+sel.value, dbox, 0); });
    show(false);
  }

  /* ---------- מחשבון מחזור ---------- */
  if (kind === 'machzor') {
    var KEY = 'mz1', out = $('[data-res]');
    var calc = function (st) {
      var L = parse(st.d), c = +st.c, len = +st.len;
      if (!L || L > today) return { err: 'Выберите первый день последних месячных (не будущую дату).' };
      if (!(c >= 21 && c <= 45)) return { err: 'Длина цикла – от 21 до 45 дней.' };
      if (!(len >= 2 && len <= 10)) return { err: 'Длительность кровотечения – от 2 до 10 дней.' };
      var rows = [], n = Math.max(1, Math.ceil((today - L) / 864e5 / c));
      for (var k = n; k < n + 6; k++) { var s = add(L, k * c); rows.push({ s: s, e: add(s, len - 1), ov: add(s, c - 14) }); }
      var expected = add(L, c), late = Math.round((today - expected) / 864e5);
      return { L: L, c: c, len: len, rows: rows, late: late };
    };
    var render = function (st, example) {
      var r = calc(st); out.textContent = '';
      if (r.err) { out.appendChild(el('p', null, r.err)); return; }
      if (example) out.appendChild(el('p', 'g34-fun', 'Пример: месячные две недели назад, цикл 28 дней. Введите свою дату.'));
      var next = r.rows[0].s, left = Math.round((next - today) / 864e5);
      out.appendChild(el('div', 'g34-big', 'Следующие месячные: ' + g(next) + ' (день: ' + WD[next.getDay()] + ')'));
      out.appendChild(el('p', null, left === 0 ? 'Это сегодня.' : left === 1 ? 'Завтра.' : 'Через ' + left + ' дн.'));
      if (r.late > 0 && r.late < r.c) out.appendChild(el('p', null, 'Обратите внимание: по введённой дате месячные ожидались ' + g(add(r.L, r.c)) + ', прошло ' + r.late + (r.late === 1 ? ' дн' : ' дн') + '. Если они пришли, обновите дату. Если нет и возможна беременность, стоит сделать тест. Даты ниже верны, только если они пришли вовремя.'));
      var cur = add(next, -r.c), ov = add(cur, r.c - 14);
      out.appendChild(el('p', null, 'Примерная овуляция в текущем цикле: ' + g(ov) + '. Фертильные дни примерно с ' + g(add(ov, -5)) + ' по ' + g(add(ov, 1)) + '.'));
      var t = el('table'), h = el('tr');
      ['Начало', 'Конец', 'Примерная овуляция'].forEach(function (x) { h.appendChild(el('th', null, x)); }); t.appendChild(h);
      r.rows.forEach(function (row) { var tr = el('tr'); [row.s, row.e, row.ov].forEach(function (d) { tr.appendChild(el('td', null, g(d))); }); t.appendChild(tr); });
      out.appendChild(t);
      out.appendChild(el('p', 'g34-fun', 'Только оценка: не средство контрацепции и не замена врачу.'));
    };
    var fld = function (n) { return $('[data-' + n + ']'); };
    $('[data-go]').addEventListener('click', function () {
      var st = { d: fld('date').value, c: fld('cycle').value, len: fld('len').value };
      if (!calc(st).err) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
      render(st); used('calc'); out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    var sv; try { sv = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (sv && sv.d) { fld('date').value = sv.d; fld('cycle').value = sv.c; fld('len').value = sv.len; render(sv); }
    else render({ d: iso(add(today, -14)), c: 28, len: 5 }, true);
  }
})();
