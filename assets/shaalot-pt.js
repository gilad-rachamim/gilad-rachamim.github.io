/* "שאלה או תגובה" מתחת למאמרים האישיים. שרת: tools/shaalot-worker.
   בדיקה מקומית: localStorage['sh-api'] = 'http://127.0.0.1:8798'. */
(function () {
  'use strict';
  var API = 'https://kelim-shaalot.gilad4049.workers.dev';
  try { var o = localStorage.getItem('sh-api'); if (o && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o)) API = o; } catch (e) {}
  var form = document.querySelector('[data-shaalot]');
  if (!form) return;
  // פניות שגילעד בחר לפרסם (בעילום שם). הטקסט נכנס לדף רק דרך textContent.
  fetch(API + '/public?page=' + encodeURIComponent(form.getAttribute('data-shaalot')))
    .then(function (r) { return r.json(); })
    .then(function (j) {
      if (!j.items) return;
      var sec = form.parentNode, old = sec.querySelector('.sh-pub');
      if (old) old.remove();   // הבלוק שנבנה בדף: מתחלף בגרסה החיה
      if (!j.items.length) return;
      var el = function (tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text) x.textContent = text; return x; };
      var box = el('div', 'sh-pub');
      box.appendChild(el('h3', '', 'Perguntas e reações dos leitores'));
      j.items.forEach(function (it) {
        var item = el('div', 'sh-item');
        item.appendChild(el('p', 'sh-q', it.q));
        if (it.a) { item.appendChild(el('b', '', 'A resposta de Gilad Rachamim:')); item.appendChild(el('p', 'sh-a', it.a)); }
        box.appendChild(item);
      });
      sec.insertBefore(box, sec.querySelector('.sh-help'));
    })
    .catch(function () {});
  var msg = form.querySelector('.sh-msg'), btn = form.querySelector('button[type=submit]'), done = document.querySelector('[data-shaalot-done]');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    var g = function (n) { return form.elements[n].value.trim(); };
    var body = { text: g('text'), nick: g('nick'), email: g('email'), ok: form.elements.ok.checked, hp: g('_honey'), page: form.getAttribute('data-shaalot') };
    btn.disabled = true; btn.textContent = 'Enviando…'; msg.textContent = '';
    Promise.race([fetch(API + '/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), new Promise(function (_, no) { setTimeout(function () { no(new Error('network timeout')); }, 20000); })])
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.ok) throw new Error(j.error || '');
        form.hidden = true; done.hidden = false; done.focus();
        if (window.toolUsed) window.toolUsed('kelim_shaalot', { how: 'send', page: body.page });
      })
      .catch(function (err) {
        msg.textContent = /[א-ת]/.test(err.message || '') ? err.message : 'Não foi possível enviar. Verifique sua conexão e tente de novo.';
        btn.disabled = false; btn.textContent = 'Enviar';
      });
  });
})();
