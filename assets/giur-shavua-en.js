/* השבוע הראשון שלי כיהודי – שיתוף הדף בווטסאפ */
(function () {
  'use strict';
  var b = document.querySelector('[data-sharepage]');
  if (!b) return;
  b.addEventListener('click', function () {
    var G = window.GIUR;
    var t = 'Life after Jewish conversion: questions and answers from "Peninei Halakhah – Conversion"\nhttps://hakelim.com/kodesh/giur/shut/shavua-rishon/';
    if (G && G.wa) G.wa(t); else window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });
})();
