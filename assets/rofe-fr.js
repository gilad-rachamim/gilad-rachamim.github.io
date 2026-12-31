// הכנה לביקור אצל רופא: טופס → דף להראות בחדר, ווטסאפ או הדפסה. נשמר בטלפון (localStorage).
(function () {
  var LG = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2), FR = LG === 'fr';
  function t(o) { return o[LG] || o.he; }
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('rf-form'), card = $('rf-card');
  if (!form) return;
  var KEY = 'kelim-rofe';
  var F = [['who', ''], ['doc', ''], ['what', t({ he: 'Ce que vous ressentez', es: 'Qué siento', fr: 'Ce que je ressens' })], ['since', t({ he: 'Depuis quand et à quelle fréquence', es: 'Desde cuándo y con qué frecuencia', fr: 'Depuis quand, combien de fois' })], ['better', t({ he: 'Ce qui aide et ce qui aggrave', es: 'Qué ayuda y qué empeora', fr: 'Ce qui soulage, ce qui aggrave' })], ['q', t({ he: 'Questions à poser à votre médecin', es: 'Preguntas para el médico', fr: 'Questions pour le médecin' })], ['meds', t({ he: 'Médicaments habituels', es: 'Medicamentos habituales', fr: 'Médicaments habituels' })], ['allerg', t({ he: 'Allergies', es: 'Alergias', fr: 'Allergies' })], ['docs', t({ he: 'Ce que j\'apporte', es: 'Qué llevo', fr: 'Ce que j’apporte' })]];
  var st = {};
  try { st = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function v(k) { return String(st[k] || '').trim(); }
  var text = '';
  function draw() {
    var title = t({ he: 'Pour la consultation médicale', es: 'Para la consulta médica', fr: 'Pour la consultation chez le médecin' }) + (v('who') ? ' – ' + v('who') : '');
    var body = F.slice(2).filter(function (f) { return v(f[0]); });
    card.innerHTML = '<h3>' + esc(title) + '</h3><p class="s2">' + (v('doc') ? esc(v('doc')) : t({ he: 'Ce que je veux dire et demander', es: 'Lo que quiero contar y preguntar', fr: 'Ce qui compte pour moi à dire et à demander' })) + '</p>' +
      (body.length ? body.map(function (f) {
        var val = v(f[0]);
        if (f[0] === 'q') return '<h4>' + f[1] + '</h4><ol style="padding-inline-start:1.3rem">' + val.split('\n').filter(function (x) { return x.trim(); }).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
        return '<h4>' + f[1] + '</h4><p class="nt">' + esc(val) + '</p>';
      }).join('') : '<p class="s2">' + t({ he: 'Remplissez les champs ci-dessus, et la page se crée ici.', es: 'Complete arriba y la hoja se arma aquí.', fr: 'Remplissez le formulaire ci-dessus : la fiche se construit ici.' }) + '</p>');
    text = title + (v('doc') ? '\n' + v('doc') : '') + '\n\n' + body.map(function (f) {
      var val = v(f[0]);
      if (f[0] === 'q') val = val.split('\n').filter(function (x) { return x.trim(); }).map(function (x, i) { return (i + 1) + '. ' + x.trim(); }).join('\n');
      return '*' + f[1] + '*\n' + val;
    }).join('\n\n');
    $('rf-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
  }
  function fill() { F.forEach(function (f) { form.querySelector('[name=' + f[0] + ']').value = st[f[0]] || ''; }); }
  form.addEventListener('input', function () { F.forEach(function (f) { st[f[0]] = form.querySelector('[name=' + f[0] + ']').value; }); save(); draw(); });
  // ביקור חדש: מנקה את התלונה והשאלות, ומשאיר את מי, התרופות והאלרגיות
  $('rf-new').addEventListener('click', function () { ['doc', 'what', 'since', 'better', 'q', 'docs'].forEach(function (k) { st[k] = ''; }); save(); fill(); draw(); });
  function used(how) { if (window.toolUsed) window.toolUsed('rofe', { how: how }); }
  $('rf-print').addEventListener('click', function () { used('print'); window.print(); });
  $('rf-wa').addEventListener('click', function () { used('wa'); });
  fill(); draw();
})();
