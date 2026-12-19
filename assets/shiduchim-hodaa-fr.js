// הודעה ראשונה (/kelim/shiduchim/hodaa-rishona/): 3 נוסחים לפי 3 דברים מהכרטיס ו-2 על עצמי, ו"איך אומרים לא בכבוד".
// תבניות בלבד, בדפדפן. שום טקסט לא נשלח לשרת.
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_hodaa', { how: how }); }
  var st = { to: 'f', me: 'm', variant: 0, no: 'f' };
  function v(id) { return $(id).value.trim().replace(/[.!?,]+$/, ''); }
  function g(who, m, f) { return who === 'f' ? f : m; }
  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1]; }

  function build() {
    var name = v('sm-name'), things = [v('sm-a'), v('sm-b'), v('sm-c')].filter(Boolean), mine = [v('sm-d'), v('sm-e')].filter(Boolean), myName = v('sm-my');
    if (!things.length) return null;
    var T = st.to, M = st.me, first = things[0], all = list(things), me = list(mine), n = st.variant % 3;
    var hi = name ? 'Bonjour ' + name : 'Bonjour', sign = myName ? '\n' + myName : '';
    var q = g(T, ['Qu’est-ce qui vous attire le plus là-dedans ?', 'Comment cela a-t-il commencé pour vous ?', 'Vous avez une bonne anecdote à ce sujet ?'], ['Qu’est-ce qui vous attire le plus là-dedans ?', 'Comment cela a-t-il commencé pour vous ?', 'Vous avez une bonne anecdote à ce sujet ?'])[n];
    var warm = [
      hi + '.\nJ’ai lu votre fiche, et ce que j’y ai vu à propos de : ' + first + ' m’a parlé.' + (me ? '\nUn peu sur moi : ' + me + '.' : '') + '\nCe serait un plaisir de faire connaissance, si cela vous convient aussi. ' + q + sign,
      hi + ' :)\nUn détail de votre fiche m’a fait sourire, en particulier : ' + first + '.' + (me ? '\nDe mon côté : ' + me + '.' : '') + '\nÇa vous dit de faire connaissance ? ' + q + sign,
      hi + ', bonne semaine.\nCe que j’ai lu sur vous m’a parlé, en particulier : ' + '"' + first + '".' + (me ? '\nEn bref sur moi : ' + me + '.' : '') + '\nSi pour vous aussi cela sonne juste, ' + g(T, 'ce serait un plaisir de vous lire', 'ce serait un plaisir de vous lire') + '. ' + q + sign
    ][n];
    var light = [
      hi + ' ! J’ai vu : ' + first + ', et je me suis dit qu’il fallait' + g(M, '', '') + ' demander : ' + q + (me ? '\n(en échange, je vous parlerai de : ' + me + ')' : '') + sign,
      hi + ', une question importante pour commencer : ' + first + ' : passion de longue date ou découverte récente ?' + (me ? '\nPour moi, c’est : ' + me + '.' : '') + sign,
      hi + ' ! Nous avons de quoi parler : ' + all + '.' + (me ? '\nEt ' + g(M, 'j’ajoute', 'j’ajoute') + ' à la liste : ' + me + '.' : '') + '\nPar quoi commence-t-on ?' + sign
    ][n];
    var direct = [
      hi + ', ' + (myName ? 'je m’appelle ' + myName + '. ' : '') + 'j’ai lu votre fiche et je ' + g(M, 'souhaite', 'souhaite') + ' faire votre connaissance en vue d’une relation sérieuse.\nCe qui a retenu mon attention : ' + all + '.' + (me ? '\nÀ propos de moi : ' + me + '.' : '') + '\nSeriez-vous d’accord pour échanger ?',
      hi + '. Je vous écris car j’ai vu une direction commune : ' + all + '.' + (me ? '\nEn bref sur moi : ' + me + '.' : '') + '\nSi cela vous convient, nous pouvons commencer par un court appel cette semaine.' + sign,
      hi + ', j’aimerais faire votre connaissance. J’ai remarqué : ' + all + '.' + (me ? '\nDe mon côté : ' + me + '.' : '') + '\n' + g(T, 'Dites-moi', 'Dites-moi') + ' si cela vous convient ; sinon, aucun souci, et bonne continuation.' + sign
    ][n];
    return [['chaleureux', warm], ['léger', light], ['direct', direct]];
  }

  function card(title, text, how) {
    var d = document.createElement('div'); d.className = 'sh-msgcard';
    var h = document.createElement('h3'); h.textContent = title; var p = document.createElement('p'); p.textContent = text;
    var row = document.createElement('div'); row.className = 'sh-row';
    var c = document.createElement('button'); c.type = 'button'; c.className = 'btn btn-line btn-sm'; c.textContent = 'Copier';
    c.onclick = function () {
      (navigator.clipboard ? navigator.clipboard.writeText(p.textContent) : Promise.reject()).then(function () { c.textContent = 'Copié ✓'; setTimeout(function () { c.textContent = 'Copier'; }, 2000); }).catch(function () { window.prompt('À copier :', p.textContent); });
      used(how);
    };
    row.appendChild(c); d.appendChild(h); d.appendChild(p); d.appendChild(row); return d;
  }
  function show() {
    var box = $('sm-out'), r = build(); box.textContent = '';
    if (!r) { var p = document.createElement('p'); p.className = 'sh-msg'; p.textContent = 'Notez au moins une chose qui figure sur la fiche.'; box.appendChild(p); return; }
    r.forEach(function (x) { box.appendChild(card('Style ' + x[0], x[1], 'copy')); });
  }

  var NOS = [
    ['Après un appel ou des messages', function (t, m) { return 'Bonjour, merci pour ' + 'cet échange et votre sincérité. J’y ai réfléchi et je sens' + g(m, '', '') + ' que ce n’est pas la bonne direction pour moi. ' + g(t, 'Vous êtes quelqu’un de bien', 'Vous êtes quelqu’un de bien') + ', et je vous souhaite' + g(m, '', '') + ' de trouver très bientôt votre zivoug.'; }],
    ['Après un rendez-vous', function (t, m) { return 'Bonjour, merci pour le rendez-vous et pour votre temps. C’était agréable de faire votre connaissance, mais je n’ai pas ressenti la connexion que je recherche' + g(m, '', '') + ', je préfère donc ne pas donner suite. Beaucoup de réussite et de bonnes nouvelles.'; }],
    ['Quand on n’est pas intéressé dès le départ', function (t, m) { return 'Bonjour, merci pour votre message, cela ne va pas de soi. Je ne pense' + g(m, '', '') + ' pas que cela puisse convenir, et ' + g(m, 'je préfère', 'je préfère') + ' vous le dire sincèrement plutôt que de vous laisser ' + g(t, 'attendre', 'attendre') + '. Bonne continuation !'; }],
    ['Mettre fin à une relation qui a duré', function (t, m) { return 'Bonjour, il est important pour moi d’être ' + g(m, 'honnête', 'honnête') + ' avec vous. Malgré les bons moments, j’ai pris la décision d’arrêter. Ce n’est pas facile à écrire. Merci pour tout ce que vous avez apporté, et ' + g(t, 'vous méritez', 'vous méritez') + ' une relation pleine. Si vous souhaitez' + g(t, '', '') + ' en parler une fois, ' + 'je suis là pour cela.'; }]
  ];
  function showNo() {
    var box = $('sm-no-out'); box.textContent = '';
    NOS.forEach(function (x) {
      var text = x[1](st.no, st.no === 'f' ? 'm' : 'f');
      if (st.no === 'f') text = text.replace('Si vous souhaitez parler', 'Si vous souhaitez parler');
      box.appendChild(card(x[0], text, 'copy_no'));
    });
  }

  function chips(id, key, then) {
    $(id).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      Array.prototype.forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      st[key] = b.value;
      if (key === 'to') st.me = b.value === 'f' ? 'm' : 'f';
      then();
    });
  }
  chips('sm-to', 'to', show); chips('sm-no', 'no', showNo);
  $('sm-form').addEventListener('submit', function (e) { e.preventDefault(); show(); used('build'); $('sm-out').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  $('sm-more').addEventListener('click', function () { st.variant++; show(); used('variant'); });
  // הדוגמה מוחלפת בלחיצה הראשונה על שדה
  var cleared = false;
  $('sm-form').addEventListener('focusin', function (e) {
    if (cleared || e.target.tagName !== 'INPUT') return; cleared = true;
    Array.prototype.forEach.call(this.querySelectorAll('input'), function (i) { i.placeholder = i.value; i.value = ''; });
  });
  show(); showNo();
})();
