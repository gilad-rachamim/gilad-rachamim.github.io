/* gal 101h: מציג את ההנחיה לפי הבחירה */
(function () {
  var sel = document.querySelector('[data-h101]');
  if (!sel) return;
  var show = function () {
    Array.prototype.forEach.call(document.querySelectorAll('[data-h101-show]'), function (el) {
      el.hidden = el.getAttribute('data-h101-show') !== sel.value;
    });
  };
  sel.addEventListener('change', show);
  show();
})();
