/* "שאלה או תגובה" מתחת למאמרים האישיים. שרת: tools/shaalot-worker.
   בדיקה מקומית: localStorage['sh-api'] = 'http://127.0.0.1:8798'. */
(function () {
  'use strict';
  var API = 'https://kelim-shaalot.gilad4049.workers.dev';
  try { var o = localStorage.getItem('sh-api'); if (o && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o)) API = o; } catch (e) {}
  var form = document.querySelector('[data-shaalot]');
  if (!form) return;
  var msg = form.querySelector('.sh-msg'), btn = form.querySelector('button[type=submit]'), done = document.querySelector('[data-shaalot-done]');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    var g = function (n) { return form.elements[n].value.trim(); };
    var body = { text: g('text'), nick: g('nick'), email: g('email'), ok: form.elements.ok.checked, hp: g('_honey'), page: form.getAttribute('data-shaalot') };
    btn.disabled = true; btn.textContent = 'שולח…'; msg.textContent = '';
    fetch(API + '/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.ok) throw new Error(j.error || '');
        form.hidden = true; done.hidden = false; done.focus();
        if (window.toolUsed) window.toolUsed('kelim_shaalot', { how: 'send', page: body.page });
      })
      .catch(function (err) {
        msg.textContent = /[א-ת]/.test(err.message || '') ? err.message : 'לא הצלחתי לשלוח. בדקו את החיבור ונסו שוב.';
        btn.disabled = false; btn.textContent = 'לשלוח';
      });
  });
})();
