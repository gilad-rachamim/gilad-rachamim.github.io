// הודעות מוכנות: מצבים × נוסחים, עם מילוי שם ({n}). שליחה בווטסאפ או העתקה. הבחירה האחרונה נשמרת בטלפון.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var box = $('hd-msgs');
  if (!box) return;
  var KEY = 'kelim-hodaot';
  var M = [
    ['late', 'Retard', [
      'Bonjour{ ,n}, j’ai un peu de retard, j’arrive dans environ un quart d’heure. Désolé pour l’attente 🙏',
      '{n}, juste pour prévenir : j’ai quelques minutes de retard. Je suis en route !',
      'Bonjour{ ,n}, j’ai un contretemps et j’aurai environ une demi-heure de retard. Si cela ne vous convient pas, nous pouvons fixer un autre moment. Toutes mes excuses.']],
    ['cancel', 'Annuler ou reporter', [
      'Bonjour{ ,n}, je suis vraiment navré, mais je ne pourrai pas venir aujourd’hui. Peut-on fixer un autre jour cette semaine ?',
      '{n}, je dois malheureusement annuler ce que nous avions prévu, et j’en suis gêné. Quand pourrions-nous reprendre rendez-vous ?',
      'Bonjour{ ,n}, j’ai un imprévu impossible à repousser. Désolé de prévenir si tard. Je serai ravi de reprendre rendez-vous quand cela vous arrange.']],
    ['yes', 'Confirmer', [
      'Bonjour{ ,n}, nous viendrons avec grand plaisir ! Merci pour l’invitation 😊',
      '{n}, nous confirmons notre présence, nous serons là avec l’aide de Dieu. Nous avons hâte !',
      'Merci beaucoup pour l’invitation{ ,n}. Nous ne pourrons malheureusement pas venir, mais nous partageons votre joie et vous envoyons nos vœux les plus chaleureux.']],
    ['thanks', 'Merci', [
      'Bonjour{ ,n}, je voulais vous remercier de tout cœur. Cela m’a vraiment aidé ❤',
      '{n}, merci beaucoup ! C’est loin d’aller de soi. Si vous avez besoin de quoi que ce soit, je suis là.',
      'Merci{ ,n} pour cette charmante soirée. C’était un vrai plaisir, à bientôt pour de joyeuses occasions 🙂']],
    ['shalom', 'Des nouvelles', [
      'Bonjour{ ,n}, cela fait bien longtemps ! J’ai pensé à vous aujourd’hui et je voulais prendre de vos nouvelles 🙂',
      '{n}, comment allez-vous ? Vous me manquez. Et si on se parlait cette semaine, ou autour d’un café ?',
      'Bonjour{ ,n}, je voulais simplement vous dire que je pense à vous. J’espère que tout va bien.']],
    ['refua', 'Refoua cheléma', [
      'Bonjour{ ,n}, j’ai appris que vous n’alliez pas bien. Je vous souhaite une refoua cheléma, un prompt rétablissement 🙏 Avez-vous besoin de quelque chose ?',
      '{n}, nous pensons à vous et prions pour votre guérison. Si nous pouvons aider (courses, trajets, enfants), dites-le simplement.',
      'Refoua cheléma{ ,n} ! Retrouvez vite toutes vos forces. Je suis là pour tout.']],
    ['nichum', 'Condoléances', [
      '{n}, je partage votre peine de tout cœur. Hamakom yenahem ethem betokh shear avelei Tsion vIrouchalayim.',
      'Bonjour{ ,n}, j’ai appris la nouvelle et je suis profondément désolé. Je suis là si vous avez besoin de quoi que ce soit, à toute heure.',
      '{n}, les mots me manquent. Je pense à vous et à votre famille. Que Dieu vous console et que vous ne connaissiez plus de chagrin.']],
    ['mazal', 'Mazal tov', [
      'Mazal tov{ ,n} ! Quelle grande joie, qu’elle vous apporte beaucoup de bonheur 🎉',
      '{n}, mazal tov de tout cœur ! Nous nous réjouissons avec vous ❤',
      'Mazal tov{ ,n} ! Que tout se passe pour le mieux, et que nous n’entendions que de bonnes nouvelles.']],
    ['sorry', 'Pardon', [
      'Bonjour{ ,n}, j’ai le sentiment de vous avoir blessé, et ce n’était vraiment pas voulu. Pardon. Il m’importe que tout aille bien entre nous.',
      '{n}, j’ai eu tort et je vous demande pardon. J’aimerais en parler quand cela vous conviendra.']],
    ['ezra', 'Demander de l’aide', [
      'Bonjour{ ,n}, j’ai un petit service à vous demander, et si ce n’est pas possible, aucun souci : pourriez-vous m’aider cette semaine ?',
      '{n}, je n’aime pas demander, mais j’ai besoin d’un peu d’aide. Auriez-vous quelques minutes pour en parler ?']]
  ];
  var st = { k: 'late', n: '' };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) Object.keys(sv).forEach(function (k) { st[k] = sv[k]; }); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // {n} = השם; {,n} = ", השם"; { ,n} = " השם". בלי שם: כולם נעלמים, ו-{n} בתחילת משפט הופך ל"היי".
  function fill(t, n) {
    n = (n || '').trim();
    if (!n) return t.replace(/^\{n\}, /, 'Bonjour,').replace(/\{n\}, /g, '').replace(/\{,n\}|\{ ,n\}|\{n\}/g, '');
    return t.replace(/\{,n\}/g, ', ' + n).replace(/\{ ,n\}/g, ' ' + n).replace(/\{n\}/g, n);
  }
  $('hd-name').value = st.n || '';
  function draw() {
    $('hd-tabs').innerHTML = M.map(function (m) { return '<button type="button" role="tab" data-k="' + m[0] + '" aria-selected="' + (m[0] === st.k) + '">' + m[1] + '</button>'; }).join('');
    var m = M.filter(function (x) { return x[0] === st.k; })[0] || M[0];
    box.innerHTML = m[2].map(function (t, i) {
      var txt = fill(t, st.n);
      return '<div class="hd-msg"><p>' + esc(txt) + '</p><div class="share-row"><a class="btn btn-gold btn-sm" target="_blank" rel="noopener" data-i="' + i + '" href="https://api.whatsapp.com/send?text=' + encodeURIComponent(txt) + '"><svg class="ic"><use href="#wa"/></svg> Envoyer</a><button class="btn btn-line btn-sm" type="button" data-copy="' + i + '">Copier</button></div></div>';
    }).join('');
  }
  $('hd-tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (!b) return; st.k = b.getAttribute('data-k'); save(); draw(); });
  $('hd-name').addEventListener('input', function () { st.n = this.value; save(); draw(); });
  box.addEventListener('click', function (e) {
    var c = e.target.closest('[data-copy]');
    if (c) {
      var p = c.closest('.hd-msg').querySelector('p').textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(p) : Promise.reject()).then(function () { c.textContent = 'Copié ✓'; setTimeout(function () { c.textContent = 'Copier'; }, 1800); }).catch(function () {});
    }
    var a = e.target.closest('[data-i]');
    if ((a || c) && window.toolUsed) window.toolUsed('kesharim_hodaot', { how: a ? 'wa' : 'copy', kind: st.k });
  });
  draw();
})();
