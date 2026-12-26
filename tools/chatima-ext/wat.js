// כפתור "תמלל" מתחת לכל הודעה קולית ב-WhatsApp Web (מופעל רק אחרי הסכמה בחלון התוסף).
// ההקלטה נשלחת לשרת התמלול רק בלחיצה על הכפתור. הטקסט נשמר רק במחשב (chrome.storage.local).
(function () {
  'use strict';
  if (window.__hkWat) return;
  window.__hkWat = true;
  var waiting = new Map(), seq = 0;

  window.addEventListener('message', function (e) {
    var d = e.data;
    if (e.source !== window || !d || d.from !== 'wat-page') return;
    var f = waiting.get(d.req);
    if (f) { waiting.delete(d.req); f(d); }
  });

  function ask(msg, timeout) {
    return new Promise(function (res, rej) {
      var req = ++seq;
      var t = setTimeout(function () { waiting.delete(req); rej(new Error('page')); }, timeout);
      waiting.set(req, function (d) { clearTimeout(t); if (d.error) rej(new Error(d.error)); else res(d); });
      window.postMessage(Object.assign({ from: 'wat-content', req: req }, msg), location.origin);
    });
  }

  var ERRORS = {
    limit: 'הגעתם לתקרה היומית של התמלול. נסו שוב מחר.',
    expired: 'ההקלטה כבר לא זמינה להורדה. בקשו מהשולח לשלוח שוב.',
    toobig: 'ההקלטה ארוכה מדי לתמלול מכאן (עד 10 דקות). אפשר לתמלל ב-hakelim.com/kelim/tamlul',
    notfound: 'לא מצאתי את ההקלטה. רעננו את הדף ונסו שוב.',
    consent: 'כפתור התמלול כבוי. מדליקים אותו בחלון התוסף.',
    empty: 'לא זוהה דיבור בהקלטה.'
  };
  function say(err) { return ERRORS[err] || 'התמלול לא הצליח. בדקו את החיבור ונסו שוב.'; }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function showText(box, text) {
    var copy = el('button', 'wat-small', 'העתקה');
    copy.type = 'button';
    copy.onclick = function (ev) {
      ev.stopPropagation();
      navigator.clipboard.writeText(text).then(function () { copy.textContent = 'הועתק ✓'; });
    };
    box.replaceChildren(el('div', 'wat-text', text), copy);
  }

  function transcribe(id, box) {
    var status = el('div', 'wat-status', 'מוריד את ההקלטה…');
    box.replaceChildren(status);
    ask({ cmd: 'get', id: id }, 90000).then(function (audio) {
      if (audio.sec > 600) throw new Error('toobig');
      status.textContent = 'מתמלל… (בפעם הראשונה זה יכול לקחת דקה)';
      return chrome.runtime.sendMessage({ cmd: 'wat-transcribe', b64: audio.b64, sec: audio.sec });
    }).then(function (r) {
      if (!r || r.error) throw new Error((r && r.error) || 'server');
      if (!r.text) throw new Error('empty');
      chrome.runtime.sendMessage({ cmd: 'wat-save', id: id, text: r.text }).catch(function () {});
      showText(box, r.text);
    }).catch(function (e) {
      box.replaceChildren(el('div', 'wat-status', say(e.message)), button(id, box, 'לנסות שוב'));
    });
  }

  function button(id, box, label) {
    var b = el('button', 'wat-btn', label || 'תמלל 📝');
    b.type = 'button';
    b.onclick = function (ev) { ev.stopPropagation(); transcribe(id, box); };
    return b;
  }

  var busy = false;
  function scan() {
    if (busy) return;
    var rows = Array.from(document.querySelectorAll('#main [data-id]')).filter(function (r) { return !r.querySelector('.wat-box'); });
    if (!rows.length) return;
    busy = true;
    ask({ cmd: 'which', ids: rows.map(function (r) { return r.dataset.id; }) }, 10000).then(function (d) {
      var ids = new Set(d.ids);
      if (!ids.size) return;
      return chrome.storage.local.get('watText').then(function (o) {
        var cache = o.watText || {};
        rows.forEach(function (row) {
          var id = row.dataset.id;
          if (!ids.has(id) || row.querySelector('.wat-box')) return;
          var box = el('div', 'wat-box');
          box.dir = 'rtl';
          (row.querySelector('.message-in, .message-out') || row).appendChild(box);
          if (cache[id]) showText(box, cache[id]); else box.appendChild(button(id, box));
        });
      });
    }).catch(function () {}).then(function () { busy = false; });
  }

  var timer = 0;
  new MutationObserver(function () {
    if (!timer) timer = setTimeout(function () { timer = 0; scan(); }, 400);
  }).observe(document.body, { childList: true, subtree: true });
  scan();
})();
