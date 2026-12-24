/* גל 64: הכנסת שם לנוסח ההזכרה */
(function () {
  'use strict';
  var inName = document.querySelector('[data-g64-name]');
  var inPar = document.querySelector('[data-g64-parent]');
  var rel = document.querySelector('[data-g64-rel]');
  if (!inName) return;
  function fill() {
    var n = inName.value.trim(), m = inPar.value.trim();
    var text = n ? (m ? n + ' ' + rel.value + ' ' + m : n) : '(Ploni ben Ploni)';
    [].forEach.call(document.querySelectorAll('.g64-name'), function (s) { s.textContent = text; });
  }
  [inName, inPar, rel].forEach(function (e) { e.addEventListener('input', fill); });
  fill();
})();
