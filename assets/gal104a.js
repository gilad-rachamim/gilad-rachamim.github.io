(function () {
  'use strict';
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-g104-say]');
    if (!b || !window.speechSynthesis) return;
    var u = new SpeechSynthesisUtterance(b.getAttribute('data-g104-say'));
    u.lang = 'en-US';
    u.rate = 0.8;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  });
})();
