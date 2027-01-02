// "קשר לחיים" – הדף האישי (/kelim/shiduchim/sheli/). הקוד מגיע ב-?c= , נשמר ב-'sh-sheli' ונמחק מהכתובת לפני המדידה.
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  var code = '';
  try { code = localStorage.getItem('sh-sheli') || localStorage.getItem('sh-code') || ''; } catch (e) {}
  // מתנות מדפי המתנות הקיימים: 3, 6, 9
  var GIFTS = [
    [3, '10 הכלים הכי שימושיים באתר', '/matana/kelim/'],
    [6, '12 בקשות מוכנות ל-Claude', '/matana/claude/'],
    [9, 'ערכת שולחן שבת לפרשה', '/matana/parasha/']
  ];
  function none() { $('sl-msg').textContent = ''; $('sl-none').hidden = false; }
  function copy(text, btn) {
    var old = btn.textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () {
      btn.textContent = 'הועתק ✓'; setTimeout(function () { btn.textContent = old; }, 2500);
    }).catch(function () { window.prompt('להעתקה:', text); });
  }
  function gift(g) {
    var box = document.createElement('div'), b = document.createElement('b'), a = document.createElement('a');
    box.className = 'sh-gift';
    b.textContent = '🎁 מגיעה לך מתנה שווה (על ' + g[0] + ' מצטרפים)';
    a.href = g[2] + '?utm_source=sheli&utm_medium=gift&utm_campaign=kesher' + g[0];
    a.textContent = g[1];
    a.addEventListener('click', function () { if (window.shEv) window.shEv('gift_click'); });
    box.appendChild(b); box.appendChild(a);
    $('sl-gifts').appendChild(box);
  }
  function show(j) {
    $('sl-msg').textContent = '';
    $('sl-box').hidden = false; $('sl-share').hidden = false;
    $('sl-n').textContent = String(j.joined);
    var left = 3 - (j.joined % 3);
    $('sl-next').textContent = 'עוד ' + (left === 1 ? 'מצטרף אחד' : left + ' מצטרפים') + ' למתנה הבאה.';
    $('sl-next').hidden = j.joined >= 9;
    $('sl-first').hidden = !j.first;
    GIFTS.forEach(function (g) { if (j.joined >= g[0]) gift(g); });
    var link = 'https://hakelim.com/kelim/shiduchim/?h=' + code + '&utm_source=whatsapp&utm_medium=nirshamim';
    var text = 'מחפשים שידוך? 💍 "קשר לחיים", בחינם, למי שרוצה להתחתן:\n' + link;
    $('sl-wa').href = 'https://wa.me/?text=' + encodeURIComponent(text);
    $('sl-copy').onclick = function () { copy(link, this); if (window.shEv) window.shEv('share_click'); };
    $('sl-text').hidden = false;
    $('sl-text').onclick = function () { copy(text, this); if (window.shEv) window.shEv('share_click'); };
  }
  if (!/^[0-9A-Za-z]{5,12}$/.test(code) || !window.shApi) { none(); return; }
  window.shApi('/sheli', { c: code }).then(function (j) {
    if (j._status === 404) { try { localStorage.removeItem('sh-sheli'); } catch (e) {} none(); return; }
    if (j.ok) show(j); else $('sl-msg').textContent = 'לא הצלחנו לטעון כרגע. נסו שוב בעוד כמה דקות.';
  }).catch(function () { $('sl-msg').textContent = 'אין חיבור לשרת כרגע. נסו שוב בעוד כמה דקות.'; });
})();
