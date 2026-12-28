(function () {
  var root = document.getElementById('tp');
  if (!root) return;
  var items = [].slice.call(root.querySelectorAll('.tp-list li'));
  var $ = function (id) { return document.getElementById(id); };
  var who = '', home = false, mine = false, q = '';
  var KEY = 'tachposot-saved';
  var saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}

  function name(li) { return li.querySelector('b').textContent; }
  function visible() { return items.filter(function (li) { return !li.hidden; }); }

  function paint() {
    items.forEach(function (li) {
      var on = saved.indexOf(name(li)) > -1;
      li.hidden = !((!who || li.dataset.w === who) && (!home || li.dataset.c === 'h') &&
        (!mine || on) && (!q || li.textContent.indexOf(q) > -1));
      li.querySelector('[data-save]').textContent = on ? '✓ Na minha lista' : 'Adicionar à minha lista';
    });
    $('tp-n').textContent = saved.length;
    $('tp-count').textContent = visible().length + ' ideias';
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-who')) {
      who = b.getAttribute('data-who');
      root.querySelectorAll('[data-who]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    } else if (b.id === 'tp-home') {
      home = !home; b.setAttribute('aria-pressed', home);
    } else if (b.id === 'tp-mine') {
      mine = !mine; b.setAttribute('aria-pressed', mine);
    } else if (b.hasAttribute('data-save')) {
      var n = name(b.closest('li')), i = saved.indexOf(n);
      if (i > -1) saved.splice(i, 1); else saved.push(n);
      try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (err) {}
    } else if (b.id === 'tp-rand') {
      var list = visible(), box = $('tp-pick');
      box.hidden = false;
      if (!list.length) { box.textContent = 'Nenhuma ideia corresponde a este filtro. Tente redefini-lo.'; return; }
      var li = list[Math.floor(Math.random() * list.length)];
      box.textContent = '🎭 ' + name(li) + ': ' + li.querySelector('span').textContent;
      return;
    } else if (b.id === 'tp-share') {
      var pick = saved.length ? items.filter(function (li) { return saved.indexOf(name(li)) > -1; }) : visible().slice(0, 10);
      var text = 'Ideias de fantasias de Purim:\n' + pick.map(function (li) {
        return '• ' + name(li) + ' – ' + li.querySelector('span').textContent;
      }).join('\n') + '\nhttps://hakelim.com/kelim/eruim/tachposot/pt/';
      window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
      return;
    } else if (b.id === 'tp-print') {
      window.print();
      return;
    } else return;
    paint();
  });
  $('tp-q').addEventListener('input', function () { q = this.value.trim(); paint(); });
  paint();
})();
