(function () {
  'use strict';
  var root = document.querySelector('[data-gal97]');
  if (!root) return;
  var R = JSON.parse(root.querySelector('script[data-gal97-rules]').textContent);
  var q = function (n) { return root.querySelector('[data-gal97-' + n + ']'); };
  var say = function (t) { q('msg').textContent = t; };
  var esc = function (s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; };
  var lines = [], head = '';
  var draw = function () {
    var v = {};
    [].forEach.call(root.querySelectorAll('[data-gal97-f]'), function (e) {
      v[e.getAttribute('data-gal97-f')] = e.type === 'checkbox' ? (e.checked ? '1' : '0') : e.value;
    });
    var sum = 0;
    lines = [];
    R.rules.forEach(function (r) {
      var ok = Object.keys(r['if']).every(function (k) { return r['if'][k].indexOf(v[k]) > -1; });
      if (ok) { lines.push(r.t); sum += r.sum || 0; }
    });
    head = R.sum ? (sum ? 'Valor possível com base no que você marcou: ' + sum.toLocaleString('en-US') + ' ₪' : 'Com base no que você marcou, não surgiu nenhum benefício de valor fixo') : R.head;
    q('out').innerHTML = '<p class="g94-big">' + esc(head) + '</p><ul>' +
      lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>';
    say('');
  };
  root.addEventListener('change', draw);
  draw();
  var late = q('late');
  if (late && new Date() > new Date(late.getAttribute('data-gal97-late') + 'T23:59:59')) late.hidden = false;
  q('copy').addEventListener('click', function () {
    var fail = function () { say('Não foi possível copiar. Selecione o texto e copie manualmente.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(head + '\n' + lines.join('\n') + '\n' + location.href).then(function () { say('Copiado.'); }, fail);
  });
  q('print').addEventListener('click', function () {
    var n = q('out');
    n.classList.add('g94-printme');
    document.body.classList.add('g94-printing');
    window.print();
    document.body.classList.remove('g94-printing');
    n.classList.remove('g94-printme');
  });
})();
