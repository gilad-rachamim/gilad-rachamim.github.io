/* טוען את המחוללים הכבדים (limudim-math-ru.js ומה שתלוי בו) בלי לתקוע את הדף, ואומר בבירור כשהם לא מגיעים.
   בדף: <a hidden data-boot href="/assets/x.js"> לפי הסדר (href כדי ש-build.py יוסיף ?v=), ו-data-box = איפה להציג את ההודעה.
   כפתור עם data-boot-wait נשאר מושבת עד שהכול נטען. */
(function () {
  'use strict';
  var me = document.currentScript;
  function run() {
    var box = document.getElementById(me.getAttribute('data-box')), links = document.querySelectorAll('a[data-boot]'), left = links.length, msg = null;
    function fail() {
      if (msg || !box) return;
      msg = document.createElement('p'); msg.className = 'note'; msg.setAttribute('role', 'alert');
      msg.textContent = 'Задачи не загрузились. Проверьте интернет и обновите страницу.';
      box.insertBefore(msg, box.firstChild);
    }
    var slow = setTimeout(fail, 20000);
    function loaded() {
      if (--left) return;
      clearTimeout(slow);
      if (!window.MX) return fail();   // דף חסימה של סינון: "נטען" אבל זה לא הקובץ
      if (msg) { msg.remove(); msg = null; }
      document.querySelectorAll('[data-boot-wait]').forEach(function (b) { b.disabled = false; });
    }
    Array.prototype.forEach.call(links, function (a) {
      var s = document.createElement('script'); s.src = a.getAttribute('href'); s.async = false;
      s.onload = loaded; s.onerror = fail;
      document.head.appendChild(s);
    });
  }
  if (document.readyState === 'complete') run(); else document.addEventListener('DOMContentLoaded', run);
})();
