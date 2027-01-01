/* "שאלה שלא מצאתי" בשו"ת לגרים – /kodesh/giur/shut/#shaal. השרת: tools/giur-shaal-worker.
   לבדיקה מקומית: localStorage['gs-api'] = 'http://127.0.0.1:8797'. */
(function () {
  'use strict';
  var form = document.querySelector('[data-ask-form]');
  if (!form) return;
  // המילים לפי <html lang>. השרת עונה בעברית, ולכן בדפים המתורגמים ממפים את השגיאה לפי מילה מתוכה
  var LANG = (document.documentElement.lang || 'he').slice(0, 2);
  var T = {
    he: { left: ' caracteres restantes', send: 'Enviar la pregunta', short: 'Escriba su pregunta en una o dos oraciones.', consent: 'Para enviar, debe confirmar que leyó el descargo de responsabilidad.', sending: 'Enviando…', offline: 'No se puede conectar con el servidor en este momento. Su pregunta sigue en el cuadro; puede intentarlo de nuevo en un momento.' },
    en: { left: ' characters left', send: 'Send the question', short: 'Write the question in a sentence or two.', consent: 'To send, please tick that you have read the clarification.', sending: 'Sending…', offline: 'Cannot reach the server right now. Your question is still in the box; try again in a moment.',
      err: [['rápidamente', 'That was too fast. Check the question and send again.'], ['para marcar', 'To send, please tick that you have read the clarification.'], ['en una oración', 'Write the question in a sentence or two.'], ['largo', 'The question is too long. Please shorten it to 600 characters.'], ['Teléfono', 'The question seems to contain a phone number or an email address. Write only the question; there is a separate field if you want to be contacted.'], ['recibido', 'We already received several questions from you today. Thank you! You can continue tomorrow.'], ['llegó', 'Very many questions arrived today. Please try again tomorrow.']], other: 'The question was not sent. Please try again later.' },
    ru: { left: ' знаков осталось', send: 'Отправить вопрос', short: 'Напишите вопрос одним-двумя предложениями.', consent: 'Чтобы отправить, отметьте, что вы прочитали пояснение.', sending: 'Отправляем…', offline: 'Сейчас нет связи с сервером. Вопрос остался в поле, попробуйте ещё раз чуть позже.',
      err: [['rápidamente', 'Слишком быстро. Проверьте вопрос и отправьте ещё раз.'], ['para marcar', 'Чтобы отправить, отметьте, что вы прочитали пояснение.'], ['en una oración', 'Напишите вопрос одним-двумя предложениями.'], ['largo', 'Вопрос слишком длинный. Сократите его до 600 знаков.'], ['Teléfono', 'Похоже, в вопросе есть телефон или электронная почта. Напишите только сам вопрос; если хотите, чтобы с вами связались, для этого есть отдельное поле.'], ['recibido', 'Сегодня мы уже получили от вас несколько вопросов. Спасибо! Можно продолжить завтра.'], ['llegó', 'Сегодня пришло очень много вопросов. Попробуйте завтра.']], other: 'Вопрос не отправлен. Попробуйте позже.' },
    fr: { left: ' caractères restants', send: 'Envoyer la question', short: 'Écrivez la question en une ou deux phrases.', consent: 'Pour envoyer, cochez que vous avez lu la précision.', sending: 'Envoi…', offline: 'Impossible de joindre le serveur pour le moment. Votre question est restée dans le champ ; réessayez dans un instant.',
      err: [['rápidamente', 'C’était trop rapide. Vérifiez la question et envoyez-la à nouveau.'], ['para marcar', 'Pour envoyer, cochez que vous avez lu la précision.'], ['en una oración', 'Écrivez la question en une ou deux phrases.'], ['largo', 'La question est trop longue. Raccourcissez-la à 600 caractères.'], ['Teléfono', 'La question semble contenir un numéro de téléphone ou une adresse e-mail. Écrivez seulement la question ; un champ séparé est prévu si vous souhaitez être recontacté.'], ['recibido', 'Nous avons déjà reçu plusieurs questions de votre part aujourd’hui. Merci ! Vous pourrez continuer demain.'], ['llegó', 'Beaucoup de questions sont arrivées aujourd’hui. Réessayez demain.']], other: 'La question n’a pas été envoyée. Réessayez plus tard.' },
    es: { left: ' caracteres restantes', send: 'Enviar la pregunta', short: 'Escriba la pregunta en una o dos oraciones.', consent: 'Para enviar, marque que leyó la aclaración.', sending: 'Enviando…', offline: 'No hay conexión con el servidor en este momento. Su pregunta quedó en el campo; inténtelo de nuevo en un momento.',
      err: [['rápidamente', 'Fue demasiado rápido. Revise la pregunta y envíela de nuevo.'], ['para marcar', 'Para enviar, marque que leyó la aclaración.'], ['en una oración', 'Escriba la pregunta en una o dos oraciones.'], ['largo', 'La pregunta es demasiado larga. Acórtela a 600 caracteres.'], ['Teléfono', 'Parece que la pregunta contiene un teléfono o un correo electrónico. Escriba solo la pregunta; hay un campo aparte si desea que lo contacten.'], ['recibido', 'Hoy ya recibimos varias preguntas suyas. ¡Gracias! Puede continuar mañana.'], ['llegó', 'Hoy llegaron muchísimas preguntas. Inténtelo de nuevo mañana.']], other: 'La pregunta no se envió. Inténtelo más tarde.' },
    pt: { left: ' caracteres restantes', send: 'Enviar a pergunta', short: 'Escreva a pergunta em uma ou duas frases.', consent: 'Para enviar, marque que você leu o esclarecimento.', sending: 'Enviando…', offline: 'Não há conexão com o servidor no momento. Sua pergunta continua no campo; tente de novo em instantes.',
      err: [['rápidamente', 'Foi rápido demais. Confira a pergunta e envie novamente.'], ['para marcar', 'Para enviar, marque que você leu o esclarecimento.'], ['en una oración', 'Escreva a pergunta em uma ou duas frases.'], ['largo', 'A pergunta é longa demais. Reduza-a para até 600 caracteres.'], ['Teléfono', 'Parece que a pergunta contém um telefone ou um e-mail. Escreva somente a pergunta; há um campo separado caso queira ser contatado.'], ['recibido', 'Hoje já recebemos várias perguntas suas. Obrigado! Você pode continuar amanhã.'], ['llegó', 'Chegaram muitas perguntas hoje. Tente novamente amanhã.']], other: 'A pergunta não foi enviada. Tente mais tarde.' }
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
