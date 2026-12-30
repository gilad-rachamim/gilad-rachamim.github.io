/* "שאלה שלא מצאתי" בשו"ת לגרים – /kodesh/giur/shut/#shaal. השרת: tools/giur-shaal-worker.
   לבדיקה מקומית: localStorage['gs-api'] = 'http://127.0.0.1:8797'. */
(function () {
  'use strict';
  var form = document.querySelector('[data-ask-form]');
  if (!form) return;
  // המילים לפי <html lang>. השרת עונה בעברית, ולכן בדפים המתורגמים ממפים את השגיאה לפי מילה מתוכה
  var LANG = (document.documentElement.lang || 'he').slice(0, 2);
  var T = {
    he: { left: ' תווים נותרו', send: 'לשלוח את השאלה', short: 'כתבו את השאלה במשפט או שניים.', consent: 'כדי לשלוח צריך לסמן שקראתם את ההבהרה.', sending: 'שולח…', offline: 'אין חיבור לשרת כרגע. השאלה נשארה בשדה, אפשר לנסות שוב בעוד רגע.' },
    en: { left: ' characters left', send: 'Send the question', short: 'Write the question in a sentence or two.', consent: 'To send, please tick that you have read the clarification.', sending: 'Sending…', offline: 'Cannot reach the server right now. Your question is still in the box; try again in a moment.',
      err: [['מהר', 'That was too fast. Check the question and send again.'], ['לסמן', 'To send, please tick that you have read the clarification.'], ['במשפט', 'Write the question in a sentence or two.'], ['ארוכה', 'The question is too long. Please shorten it to 600 characters.'], ['טלפון', 'The question seems to contain a phone number or an email address. Write only the question; there is a separate field if you want to be contacted.'], ['קיבלנו', 'We already received several questions from you today. Thank you! You can continue tomorrow.'], ['הגיעו', 'Very many questions arrived today. Please try again tomorrow.']], other: 'The question was not sent. Please try again later.' },
    ru: { left: ' знаков осталось', send: 'Отправить вопрос', short: 'Напишите вопрос одним-двумя предложениями.', consent: 'Чтобы отправить, отметьте, что вы прочитали пояснение.', sending: 'Отправляем…', offline: 'Сейчас нет связи с сервером. Вопрос остался в поле, попробуйте ещё раз чуть позже.',
      err: [['מהר', 'Слишком быстро. Проверьте вопрос и отправьте ещё раз.'], ['לסמן', 'Чтобы отправить, отметьте, что вы прочитали пояснение.'], ['במשפט', 'Напишите вопрос одним-двумя предложениями.'], ['ארוכה', 'Вопрос слишком длинный. Сократите его до 600 знаков.'], ['טלפון', 'Похоже, в вопросе есть телефон или электронная почта. Напишите только сам вопрос; если хотите, чтобы с вами связались, для этого есть отдельное поле.'], ['קיבלנו', 'Сегодня мы уже получили от вас несколько вопросов. Спасибо! Можно продолжить завтра.'], ['הגיעו', 'Сегодня пришло очень много вопросов. Попробуйте завтра.']], other: 'Вопрос не отправлен. Попробуйте позже.' }
  };
  var t = T[LANG] || T.he;
  function errText(msg) {
    if (!t.err) return msg;
    for (var i = 0; i < t.err.length; i++) if (String(msg).indexOf(t.err[i][0]) >= 0) return t.err[i][1];
    return t.other;
  }
  var API = 'https://giur-shaal.gilad4049.workers.dev';
  try { var o = localStorage.getItem('gs-api'); if (o && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o)) API = o; } catch (e) {}
  /* עד שהשרת עונה, הקטע כולו מוסתר, כדי שלא יוצג טופס שלא יכול לשלוח */
  var sec = document.getElementById('shaal'), links = [].slice.call(document.querySelectorAll('a[href="#shaal"]'));
  function off() { if (sec) sec.hidden = true; links.forEach(function (a) { a.hidden = true; }); }
  off();
  fetch(API + '/ping').then(function (r) { return r.json(); }).then(function (j) {
    if (j && j.name === 'giur-shaal') { if (sec) sec.hidden = false; links.forEach(function (a) { a.hidden = false; }); }
  }).catch(function () {});
  var done = document.querySelector('[data-ask-done]'), res = form.querySelector('[data-ask-res]'), btn = form.querySelector('.mm-send');
  var q = form.elements.q, left = form.querySelector('[data-ask-left]'), t0 = Date.now(), busy = false, started = false;
  function used(how) { if (window.toolUsed) window.toolUsed('giur_shut_ask', { how: how }); }
  function count() { if (left) left.textContent = (600 - q.value.length) + t.left; }
  q.addEventListener('input', count); count();
  form.addEventListener('focusin', function () { if (!started) { started = true; used('start'); } });
  function idle() { busy = false; btn.disabled = false; btn.textContent = t.send; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    res.textContent = '';
    var f = form.elements;
    if (f.q.value.trim().length < 8) { res.textContent = t.short; f.q.focus(); return; }
    if (!f.consent.checked) { res.textContent = t.consent; f.consent.focus(); return; }
    busy = true; btn.disabled = true; btn.textContent = t.sending;
    fetch(API + '/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ q: f.q.value, back: f.back.value, consent: true, hp: f.hp.value, ms: Date.now() - t0 }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j.error) { idle(); res.textContent = errText(j.error); return; }
        used('sent'); form.reset(); count(); idle();
        form.hidden = true; done.hidden = false; done.focus();
      }).catch(function () { idle(); res.textContent = t.offline; });
  });
  var again = document.querySelector('[data-ask-again]');
  if (again) again.addEventListener('click', function () { done.hidden = true; form.hidden = false; t0 = Date.now(); q.focus(); });
})();
