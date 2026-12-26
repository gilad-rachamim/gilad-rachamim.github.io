// מכתב ביטול עסקה (/kelim/mismach/bitul-iska/) – מועד אחרון, דמי ביטול ומכתב, למנוע assets/mismach.js.
// חוק הגנת הצרכן, תשמ"א-1981, ס' 13ד (עסקה מתמשכת), 14ג (מכר מרחוק), 14ג1 (אזרח ותיק, אדם עם מוגבלות, עולה חדש),
// 14ה (דמי ביטול), 31א (פיצוי לדוגמה) ותקנות ביטול עסקה. נבדק 26.12.2026 (נבו, כל זכות). לא ייעוץ משפטי.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var f = $('md-form');
  if (!f) return;
  function pd(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function fmt(d) { return d ? d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() : ''; }
  function add(d, days, months) { var x = new Date(d); if (months) x.setMonth(x.getMonth() + months); x.setDate(x.getDate() + (days || 0)); return x; }
  function money(n) { return (Math.round(n * 100) / 100).toLocaleString('ru-RU'); }
  var STORE2 = { cloth: 'одежда, обувь или украшение (до 3000 ₪)' };

  function calc(v) {
    var t = v.type || 'ongoing', price = parseFloat(v.price) || 0;
    var deal = pd(v.deal), got = pd(v.got), base = got && deal && got > deal ? got : deal;
    var prot = !!v.prot, defect = !!v.defect, now = new Date(); now.setHours(0, 0, 0, 0);
    var last = null, notes = [], fee = 0, stop = '';
    if (t === 'ongoing') {
      stop = v.how === 'mail' ? '6 рабочих дней со дня отправки заказного письма' : '3 рабочих дней с момента уведомления';
      notes.push('Длящуюся сделку (подписка, кружок, связь) можно отменить в любое время. Списания прекращаются в течение ' + stop + '.');
      notes.push('Предоплата за неиспользованный период возвращается. Штраф за выход – только если он установлен в договоре и разумен, а в договорах связи с августа 2011 года штрафа нет.');
    } else {
      if (t === 'store') {
        if (v.kind === 'cloth' && base) last = add(base, 2);
        else if (base) last = add(base, 14);
        notes.push(v.kind === 'cloth' ? 'В магазине: ' + STORE2.cloth + ' – два дня.' : 'В магазине: электротовары, электроника, мебель, часы и товар в закрытой упаковке – 14 дней.');
        notes.push('При покупке в магазине возврат распространяется на товар дороже 50 ₪, который не повреждён и не использовался. Нет возврата на продукты питания, пищевые добавки, нижнее бельё и товар по индивидуальному заказу.');
      } else {
        if (base) last = prot && v.talk ? add(base, 0, 4) : add(base, 14);
        notes.push(prot && v.talk ? 'Пожилой человек, человек с инвалидностью или новый репатриант после разговора с продавцом: 4 месяца на отмену.' : '14 дней с получения товара или документа с раскрытием информации, смотря что позже. Для услуги – 14 дней со дня сделки.');
        if (prot && !v.talk) notes.push('Продлённый срок 4 месяца при дистанционной покупке действует, только если до сделки был разговор с продавцом (по телефону или электронно).');
        if (v.travel) notes.push('Отдых, гостиница, мероприятие и развлечения: отменить можно, только если до даты услуги осталось не менее 7 дней, не считая выходных.');
      }
      if (!defect && price > 0) fee = Math.min(price * 0.05, 100);
    }
    var left = last ? Math.round((last - now) / 864e5) : null;
    return { t: t, price: price, last: last, left: left, fee: fee, notes: notes, defect: defect, prot: prot };
  }

  function result(r) {
    var box = $('pt-res'); if (!box) return;
    var h = '';
    if (r.t === 'ongoing') h += '<p class="pt-big">Отменить можно в любое время</p>';
    else if (r.last) h += '<p class="pt-big ba-date">' + (r.left >= 0 ? 'до ' + fmt(r.last) : 'Срок истёк: ' + fmt(r.last)) + '</p><p class="pt-sub">' + (r.left > 1 ? 'Осталось ' + r.left + ' дн.' : r.left === 1 ? 'Остался один день' : r.left === 0 ? 'Сегодня последний день!' : r.defect ? 'При бракованном товаре есть дополнительные права – не отказывайтесь от них' : 'Проверьте, нет ли у продавца более щедрых условий') + '</p>';
    else h += '<p class="pt-sub">Укажите дату сделки и получите крайний срок.</p>';
    if (r.t !== 'ongoing' && r.price) h += '<p class="pt-sub">' + (r.defect ? 'Отмена из-за брака или несоответствия: <b>без платы за отмену</b>.' : 'Плата за отмену не более: <b>₪' + money(r.fee) + '</b> (5% или 100 ₪, меньшее). Возврат в течение 14 дней.') + '</p>';
    h += '<ul>' + r.notes.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
    box.innerHTML = h;
  }

  window.MD_TPL = {
    tool: 'mismach_bitul_iska', file: 'Уведомление об отмене сделки',
    build: function (v) {
      var r = calc(v); result(r);
      var mode = v.mode || 'cancel', biz = v.or('biz'), what = v.or('what'), B = [], W = [];
      B.push({ p: 'Дата: ' + fmt(new Date()) });
      B.push({ p: 'Кому: ' + biz + (v.to ? ', ' + v.to : '') });
      B.push({ p: 'От: ' + v.or('name') + ', теудат зеут (уд. личности) ' + v.or('pid') + (v.phone ? ', телефон ' + v.phone : '') + (v.addr ? ', ' + v.addr : '') });
      var ref = (v.num ? ', номер клиента/заказа ' + v.num : '') + (v.deal ? ', от ' + fmt(pd(v.deal)) : '');
      var title = mode === 'cancel' ? 'Уведомление об отмене сделки' : mode === 'remind' ? 'Напоминание и требование перед иском' : 'Требование вернуть списания после отмены';
      B.push({ p: 'Тема: ' + title + ' – ' + what + ref });
      if (mode === 'cancel') {
        B.push({ p: (r.t === 'ongoing' ? 'Сообщаю об отмене длящейся сделки ' : 'Сообщаю об отмене сделки на покупку ') + what + (r.price ? ' на сумму ₪' + money(r.price) : '') + ', согласно Закону о защите прав потребителей 5741-1981' + (r.t === 'ongoing' ? ' (статья 13Г).' : r.t === 'remote' ? ' (статья 14В' + (r.prot && v.talk ? '1' : '') + ').' : ' и Правила защиты прав потребителей (отмена сделки).') });
        if (r.prot && r.t === 'remote' && v.talk) B.push({ p: 'Я имею право на продлённый срок отмены как пожилой гражданин, человек с инвалидностью или новый репатриант и предъявлю удостоверение по требованию.' });
        if (r.defect) B.push({ p: 'Отмена связана с браком, несоответствием или непоставкой, поэтому плату за отмену с меня взимать нельзя.' });
        if (v.reason) B.push({ p: 'Причина (по моему выбору): ' + v.reason });
        B.push({ p: 'Прошу:' });
        if (r.t === 'ongoing') {
          B.push({ n: 'прекратить все списания в течение ' + (v.how === 'mail' ? '6 рабочих дней' : '3 рабочих дней') + ' с момента получения этого уведомления.' });
          B.push({ n: 'вернуть мне все суммы, уплаченные заранее за период после отмены.' });
        } else {
          B.push({ n: 'отменить сделку и вернуть мне оплату в течение 14 дней' + (r.defect ? ', без удержаний.' : (r.fee ? ', за вычетом платы за отмену в размере ₪' + money(r.fee) + ' максимум.' : '.')) });
          B.push({ n: 'отменить все будущие списания, включая платежи по кредитной карте.' });
        }
        B.push({ n: 'прислать письменное подтверждение отмены и даты её вступления в силу.' });
      } else if (mode === 'remind') {
        B.push({ p: 'Дата уведомления: ' + (fmt(pd(v.sent)) || '_______') + '. Я сообщил(а) вам об отмене сделки и до сих пор не получил(а) того, что мне причитается.' });
        B.push({ p: 'Прошу завершить отмену и возврат' + (r.price ? ' на сумму ₪' + money(r.price - r.fee) : '') + ' в течение 14 дней и подтвердить это письменно.' });
        B.push({ p: 'Если ответа не будет, рассмотрю подачу иска, в том числе требование штрафной компенсации по статье 31А Закона о защите прав потребителей.' });
      } else {
        B.push({ p: 'Я отменил(а) сделку ' + (fmt(pd(v.sent)) || '_______') + ', и тем не менее с меня списали ₪' + (v.over || '_______') + '.' });
        B.push({ p: 'Прошу вернуть мне эту сумму в течение 14 дней, прекратить любые дальнейшие списания и подтвердить это письменно.' });
        B.push({ p: 'Если списание не будет возвращено, я также обращусь в кредитную компанию или банк с просьбой оспорить списание и рассмотрю иск.' });
      }
      B.push({ p: 'С уважением,' }); B.push({ p: v.or('name') });
      if (mode === 'cancel' && r.left !== null && r.left < 0 && r.t !== 'ongoing') W.push('По указанной вами дате срок отмены по закону уже прошёл. Проверьте, не даёт ли продавец больше, или нет ли брака либо введения в заблуждение.');
      W.push('Сохраните подтверждение отправки: снимок экрана, подтверждение по почте или квитанцию заказного письма. Это образец письма, а не юридическая консультация.');
      return { title: title, blocks: B, warn: W };
    }
  };

  // מילוי מהיר לשירותים נפוצים
  var QUICK = {
    gym: ['ongoing', 'Абонемент в спортзал'], cell: ['ongoing', 'Мобильная связь'], net: ['ongoing', 'Интернет / телевидение'],
    app: ['ongoing', 'Подписка на приложение или цифровую услугу'], course: ['ongoing', 'Абонемент на кружок / длящийся курс'], online: ['remote', 'Товар, купленный на сайте'], phone: ['remote', 'Сделка по телефонному разговору']
  };
  [].forEach.call(document.querySelectorAll('[data-quick]'), function (b) {
    b.addEventListener('click', function () {
      var q = QUICK[b.getAttribute('data-quick')];
      [].forEach.call(f.elements.type, function (r) { r.checked = r.value === q[0]; });
      f.elements.what.value = q[1]; toggles(); if (window.mdRender) window.mdRender();
      if (window.toolUsed) window.toolUsed('bitul_iska', { how: 'quick' });
    });
  });
  var ics = $('ba-ics');
  if (ics) ics.addEventListener('click', function () {
    var p = function (n) { return ('0' + n).slice(-2); }, d = add(new Date(), 14);
    var day = '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate());
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//bitul-iska//HE', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@hakelim.com', 'DTSTAMP:' + day + 'T090000', 'DTSTART;VALUE=DATE:' + day, 'SUMMARY:Отмена сделки – проверить, что возврат поступил и нет новых списаний', 'DESCRIPTION:https://hakelim.com/kelim/mismach/bitul-iska/', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'tizkoret-bitul.ics';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 3000);
    if (window.toolUsed) window.toolUsed('bitul_iska', { how: 'ics' });
  });
  function toggles() {
    var t = f.elements.type.value, m = f.elements.mode.value;
    [].forEach.call(f.querySelectorAll('[data-k]'), function (el) {
      el.hidden = !el.getAttribute('data-k').split(' ').some(function (k) { return k === t || k === m; });
    });
  }
  f.addEventListener('change', toggles); toggles();
})();
