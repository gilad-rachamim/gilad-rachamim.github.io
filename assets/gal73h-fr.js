(function () {
  var root = document.querySelector('[data-g73]');
  if (!root) return;
  var kind = root.getAttribute('data-g73');
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var status = function (t) { var e = $('[data-status]'); if (e) e.textContent = t; };
  var on = function (s, ev, f) { var e = $(s); if (e) e.addEventListener(ev, f); };
  var copy = function (text) {
    var fail = function () { status('La copie a échoué. Sélectionnez le texte et copiez-le manuellement.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { status('Copié.'); }, fail);
  };
  on('[data-g73-print]', 'click', function () { window.print(); });

  if (kind === 'recipe') {
    var R = JSON.parse($('script[data-json]').textContent), n = $('[data-g73-n]'), list = $('[data-items]'), lines = [];
    var FRAC = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
    var amount = function (v, unit) {
      if (unit === 'g' || unit === 'grammes') return String(v < 30 ? Math.max(1, Math.round(v)) : Math.round(v / 5) * 5);
      var q = Math.max(1, Math.round(v * 4)) / 4, w = Math.floor(q);
      return (w ? String(w) : '') + (FRAC[q - w] || '');
    };
    var FORMS = [['verre', 'verres'], ['tasse', 'tasses'], ['cuillère à soupe', 'cuillères à soupe'], ['cuillère à café', 'cuillères à café']];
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
      if (save) status('Terminé : ' + c + ' sur ' + boxes.length + ' étapes.');
      else status(c === boxes.length ? 'Vous avez coché les sept conditions. Même ainsi, dans un cas concret, on demande à un rav avant de raconter.' : 'Cochées : ' + c + ' sur ' + boxes.length + '. Tant qu’il manque une seule condition, on ne raconte pas.');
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
      if (!facts.length) { status('Écrivez au moins un fait.'); doc.textContent = ''; return; }
      doc.textContent = [
        'Déclaration sous serment', '',
        'Je soussigné(e), ' + val('name') + ', numéro d’identité ' + val('tz') + ', demeurant rue ' + val('addr') + ', après avoir été averti(e) que je dois déclarer la vérité et que je serai passible des peines prévues par la loi si je ne le fais pas, déclare par écrit ce qui suit : ', '',
        '1. La présente déclaration est faite concernant ' + val('subject') + '.',
        facts.map(function (f, i) { return (i + 2) + '. ' + f; }).join('\n'),
        (facts.length + 2) + '. Ceci est mon nom, ceci est ma signature et le contenu de ma déclaration est vrai.', '',
        'Date : ______________          Signature du déclarant / de la déclarante : ______________', '',
        'Attestation',
        'Je soussigné(e) ______________, avocat(e) (n° de licence ______________), atteste que le ______________ a comparu devant moi ' + val('name') + ', que j’ai identifié(e) au moyen de la carte d’identité portant le numéro ' + val('tz') + ', et après l’avoir averti(e) qu’il/elle devait déclarer la vérité et qu’il/elle serait passible des peines prévues par la loi s’il/elle ne le faisait pas, il/elle a confirmé l’exactitude de sa déclaration et l’a signée devant moi.', '',
        'Signature et cachet : ______________'
      ].join('\n');
      status('Le brouillon est prêt. Ne signez pas avant d’être devant une personne habilitée à vous avertir.');
    };
    on('[data-g73-make]', 'click', make);
    on('[data-g73-copy]', 'click', function () { if (!doc.textContent) make(); if (doc.textContent) copy(doc.textContent); });
  }
})();
