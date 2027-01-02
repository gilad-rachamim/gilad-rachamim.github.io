/* השבוע הראשון שלי כיהודי – שיתוף הדף בווטסאפ */
(function () {
  'use strict';
  var b = document.querySelector('[data-sharepage]');
  if (!b) return;
  b.addEventListener('click', function () {
    var G = window.GIUR;
    var t = 'Depois da conversão: perguntas e respostas de "Peninei Halachá – Conversão" (em hebraico)\nhttps://hakelim.com/kodesh/giur/shut/shavua-rishon/';
    if (G && G.wa) G.wa(t); else window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });
})();
