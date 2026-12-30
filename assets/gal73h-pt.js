(function () {
  var root = document.querySelector('[data-g73]');
  if (!root) return;
  var kind = root.getAttribute('data-g73');
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var status = function (t) { var e = $('[data-status]'); if (e) e.textContent = t; };
  var on = function (s, ev, f) { var e = $(s); if (e) e.addEventListener(ev, f); };
  var copy = function (text) {
    var fail = function () { status('Não foi possível copiar. Selecione o texto e copie manualmente.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { status('Copiado.'); }, fail);
  };
  on('[data-g73-print]', 'click', function () { window.print(); });

  if (kind === 'recipe') {
    var R = JSON.parse($('script[data-json]').textContent), n = $('[data-g73-n]'), list = $('[data-items]'), lines = [];
    var FRAC = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
    var amount = function (v, unit) {
      if (unit === 'gramas') return String(v < 30 ? Math.max(1, Math.round(v)) : Math.round(v / 5) * 5);
      var q = Math.max(1, Math.round(v * 4)) / 4, w = Math.floor(q);
      return (w ? String(w) : '') + (FRAC[q - w] || '');
    };
    var FORMS = [['xícara', 'xícaras'], ['colher de sopa', 'colheres de sopa'], ['colher de chá', 'colheres de chá']];
    var unitFor = function (v, unit) {
      var f = FORMS.filter(function (x) { return x.indexOf(unit) > -1; })[0];
      return f ? f[Math.round(v * 4) / 4 > 1 ? 1 : 0] : unit;
    };
    var draw = function () {
      var k = Math.min(200, Math.max(1, +n.value || R.base)) / R.base;
      list.textContent = '';
      lines = [];
      R.items.forEach(function (x) {
        var text = [amount(x[0] * k, x[1]), unitFor(x[0] * k, x[1]), x[2]].filter(Boolean).join(' ');
        lines.push(text);
        var li = document.createElement('li'), lab = document.createElement('label'), c = document.createElement('input'), s = document.createElement('span');
        c.type = 'checkbox';
        s.textContent = text;
        lab.appendChild(c);
        lab.appendChild(s);
        li.appendChild(lab);
        list.appendChild(li);
      });
      status('');
    };
    n.addEventListener('input', draw);
    on('[data-g73-copy]', 'click', function () { copy(lines.join('\n')); });
    draw();
  }

  if (kind === 'check' || kind === 'conds') {
    var boxes = $$('[data-g73-c]'), KEY = 'g73-' + location.pathname, save = kind === 'check';
    var count = function () {
      var c = boxes.filter(function (b) { return b.checked; }).length;
      if (save) status('Concluído ' + c + ' de ' + boxes.length + ' passos.');
      else status(c === boxes.length ? 'Você verificou todas as sete condições. Mesmo assim, em um caso real, pergunte a um rabino antes de contar.' : 'Verificadas ' + c + ' de ' + boxes.length + '. Enquanto faltar pelo menos uma condição, não conte.');
      if (save) try { localStorage.setItem(KEY, JSON.stringify(boxes.map(function (b) { return b.checked ? 1 : 0; }))); } catch (e) {}
    };
    if (save) try { JSON.parse(localStorage.getItem(KEY) || '[]').forEach(function (v, i) { if (boxes[i]) boxes[i].checked = !!v; }); } catch (e) {}
    boxes.forEach(function (b) { b.addEventListener('change', count); });
    on('[data-g73-reset]', 'click', function () { boxes.forEach(function (b) { b.checked = false; }); count(); });
    count();
  }

  if (kind === 'tazhir') {
    var doc = $('[data-doc]');
    var val = function (k, blank) { return $('[data-g73-' + k + ']').value.trim() || blank || '______________'; };
    var make = function () {
      var facts = $('[data-g73-facts]').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      if (!facts.length) { status('Escreva pelo menos um fato.'); doc.textContent = ''; return; }
      doc.textContent = [
        'Declaração juramentada', '',
        'Eu, abaixo assinado, ' + val('name') + ', documento de identidade nº ' + val('tz') + ', residente em ' + val('addr') + ', tendo sido advertido de que devo declarar a verdade e de que estarei sujeito às penalidades previstas em lei caso não o faça, declaro por escrito o seguinte:', '',
        '1. Esta declaração é feita no processo de ' + val('subject') + '.',
        facts.map(function (f, i) { return (i + 2) + '. ' + f; }).join('\n'),
        (facts.length + 2) + '. Este é o meu nome, esta é a minha assinatura, e o conteúdo da minha declaração é verdadeiro.', '',
        'Data: ______________          Assinatura do declarante: ______________', '',
        'Certificação',
        'Eu, abaixo assinado, ______________, advogado (inscrição nº ______________), certifico que em ______________ compareceu perante mim ' + val('name') + ', que identifiquei pelo documento de identidade nº ' + val('tz') + ', e, após advertê-lo/a de que deve declarar a verdade e de que estaria sujeito às penalidades previstas em lei caso não o fizesse, ele/ela confirmou que sua declaração é verdadeira e a assinou na minha presença.', '',
        'Assinatura e carimbo: ______________'
      ].join('\n');
      status('O rascunho está pronto. Não assine até estar na frente de alguém autorizado a aplicar a advertência.');
    };
    on('[data-g73-make]', 'click', make);
    on('[data-g73-copy]', 'click', function () { if (!doc.textContent) make(); if (doc.textContent) copy(doc.textContent); });
  }
})();
