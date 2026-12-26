/* השבוע הראשון שלי כיהודי – שיתוף הדף בווטסאפ */
(function () {
  'use strict';
  var b = document.querySelector('[data-sharepage]');
  if (!b) return;
  b.addEventListener('click', function () {
    var G = window.GIUR;
    var t = 'После гиюра: вопросы и ответы из «Пниней Галаха – Гиюр»\nhttps://hakelim.com/kodesh/giur/shut/shavua-rishon/ru/';
    if (G && G.wa) G.wa(t); else window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });
})();
