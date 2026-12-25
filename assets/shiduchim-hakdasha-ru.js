// טופס בקשת ההקדשה (/kelim/shiduchim/hakdasha/). נשמר בשרת shiduchim; האישור והתשלום ידניים.
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_hakdasha', { how: how }); }
  var form = $('hk-form'), st = { kind: 'zivug', span: 'day' };
  function text() {
    var name = form.elements.name.value.trim() || 'Исраэль бен Сара', when = st.span === 'week' ? 'На этой неделе' : 'Сегодня';
    var female = /(^|\s)בת(\s|$)/.test(name);
    var what = { zivug: (female ? 'зивугу – ' : 'зивугу – ') + name, refua: (female ? 'исцелению – ' : 'исцелению – ') + name, ilui: 'возвышению души – ' + name, hodaya: 'благодарности за свадьбу: ' + name }[st.kind];
    return when + ' сайт посвящён: ' + what;
  }
  function preview() { $('hk-preview').textContent = text(); }
  ['kind', 'span'].forEach(function (k) {
    $('hk-' + k).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      Array.prototype.forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      st[k] = b.value; preview();
    });
  });
  form.elements.name.addEventListener('input', preview);
  var d = new Date(); form.elements.date.min = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  var ERR = { name: 'Напишите имя для посвящения.', date: 'Выберите дату.', contact: 'Напишите эл. почту или телефон, чтобы мы могли подтвердить.', limit: 'Сегодня отправлено много заявок. Напишите Гиладу Рахамиму в WhatsApp.' };
  function say(t, bad) { var m = $('hk-msg'); m.textContent = t; m.className = 'sh-msg' + (bad ? ' err' : ''); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = { kind: st.kind, span: st.span, name: form.elements.name.value.trim(), date: form.elements.date.value, contact: form.elements.contact.value.trim(), note: form.elements.note.value.trim() };
    var bad = data.name.length < 2 ? 'name' : !data.date ? 'date' : data.contact.length < 5 ? 'contact' : '';
    if (bad) { say(ERR[bad], true); return; }
    // הקישור לווטסאפ מוכן תמיד, גם אם השרת לא זמין
    $('hk-wa').href = 'https://wa.me/972584049049?text=' + encodeURIComponent('Заявка на посвящение в «Кешер ле-хаим»: ' + text() + ', с даты ' + data.date.split('-').reverse().join('.') + '.');
    var btn = form.querySelector('[type="submit"]'); btn.disabled = true; say('Отправляем…');
    window.shApi('/hakdasha', data).then(function (j) {
      btn.disabled = false;
      if (j.error) { say(ERR[j.error] || 'Сейчас не удалось сохранить. Заявку можно отправить в WhatsApp.', true); $('hk-after').hidden = false; return; }
      say('Заявка получена. Осталось оплатить ниже; можно также сообщить мне в WhatsApp, чтобы я быстрее подтвердил.'); $('hk-after').hidden = false; used('request');
      $('tashlum').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }).catch(function () { btn.disabled = false; say('Сейчас нет связи с сервером. Заявку можно отправить в WhatsApp.', true); $('hk-after').hidden = false; });
  });
})();
