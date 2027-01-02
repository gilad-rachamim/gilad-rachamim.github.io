(function () {
  var root = document.querySelector('[data-g104c]');
  if (!root) return;
  var msg = JSON.parse(root.querySelector('[data-json]').textContent);
  var out = root.querySelector('[data-out]');
  var boxes = Array.prototype.slice.call(root.querySelectorAll('input[data-level]'));
  var order = ['n', 'a', 'r', 'e'];
  function update() {
    var top = -1;
    boxes.forEach(function (b) {
      if (b.checked) top = Math.max(top, order.indexOf(b.getAttribute('data-level')));
    });
    var lv = top < 0 ? '0' : order[top];
    out.setAttribute('data-lv', lv);
    out.textContent = msg[lv];
  }
  boxes.forEach(function (b) { b.addEventListener('change', update); });
  root.querySelector('[data-reset]').addEventListener('click', function () {
    boxes.forEach(function (b) { b.checked = false; });
    update();
  });
})();
