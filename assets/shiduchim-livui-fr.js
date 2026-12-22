// מלווה הקשר (/kelim/shiduchim/livui/): סולם שלבים, יומן פגישות, נוסחים מוכנים ודיווח אנונימי.
// כל היומן נשמר רק בטלפון: 'sh-livui' = { stage, log:[{d,h,n}] }. לשרת נשלח רק סוג אירוע (meet_first / meet_continue / engaged).
(function () {
  'use strict';
  var KEY = 'sh-livui', GAP_DAYS = 5;
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_livui', { how: how }); }

  var STAGES = [
    { k: 'hatzaa', n: 'La proposition', do: 'Avant de dire oui : renseignez-vous auprès de deux ou trois personnes qui connaissent vraiment, et posez des questions sur le caractère, pas seulement sur les données.',
      qs: ['Sur quelle base commune est-ce important pour moi que nous soyons ?', 'Qu’est-ce que je sais déjà, et que me manque-t-il pour accepter une rencontre ?', 'À qui puis-je poser la question en toute franchise ?'],
      bad: 'Décider uniquement sur une photo et un CV, ou d’après le nombre de lignes écrites sur la personne.', cheer: 'Je suis là, un peu plus loin sur le chemin. De bons renseignements maintenant évitent bien des peines ensuite.' },
    { k: 'sicha', n: 'Premier échange', do: 'Un appel ou de courts messages : se présenter, fixer un rendez-vous, sans chercher à trancher quoi que ce soit.',
      qs: ['Comment je veux que l’on m’entende : chaleureux, direct et sans pression ?', 'Quelles sont les deux questions faciles que je vais poser ?', 'Quand et où est-il pratique pour nous deux de nous voir ?'],
      bad: 'De très longues conversations avant la rencontre, qui créent des attentes et de l’imagination au lieu d’une vraie connaissance.', cheer: 'Un échange court et chaleureux suffit. Le rendez-vous est le vrai lieu.' },
    { k: 'pgisha1', n: 'Rendez-vous 1', do: 'Un endroit agréable et calme, une à deux heures, une conversation légère avec des questions ouvertes. On écoute plus qu’on ne parle.',
      qs: ['Ai-je trouvé agréable d’être avec cette personne ?', 'Ai-je senti que je pouvais être moi-même ?', 'Ai-je envie d’en savoir plus ?'],
      bad: 'Mener une enquête, ou décider dans les cinq premières minutes. Parfois le trac brouille l’impression.', cheer: 'Un premier rendez-vous n’est qu’un début. Il suffit qu’il ait été agréable.' },
    { k: 'pgisha23', n: 'Rendez-vous 2–3', do: 'On passe à des questions plus profondes : à quoi ressemble un bon foyer, ce qui compte au quotidien, comment on affronte les difficultés.',
      qs: ['À quoi ressemble chez nous un beau Chabbat ?', 'À quoi ne renoncerai-je pas, et sur quoi suis-je flexible ?', 'Comment cette personne réagit-elle quand quelque chose tourne mal ?'],
      bad: 'Éviter un sujet important de peur que cela ne fasse tout annuler. Mieux vaut vérifier tôt, avec délicatesse.', cheer: 'Une franchise douce aujourd’hui construit la confiance pour des années.' },
    { k: 'ramaim', n: 'On continue sérieusement', do: 'Dites à voix haute ce que vous ressentez. Consultez un proche et vérifiez que la direction est vraiment commune.',
      qs: ['Est-ce que je me sens en paix à ses côtés ?', 'Y a-t-il un grand sujet dont nous n’avons pas encore parlé ?', 'Que voit de l’extérieur le proche qui me conseille ?'],
      bad: 'Continuer par habitude ou par peur de blesser, sans vous demander si c’est vraiment la bonne personne.', cheer: 'Arriver jusqu’ici ne va pas de soi. Continuez à votre rythme.' },
    { k: 'mishpachot', n: 'Rencontre des familles', do: 'Organisez une rencontre détendue, préparez qui raconte quoi, et veillez à continuer, vous aussi, à vous parler.',
      qs: ['Qu’est-ce qu’il est important pour moi que ma famille comprenne à son sujet ?', 'Comment préserver notre lien pendant ce temps ?', 'Qui dans la famille peut nous rassurer ?'],
      bad: 'Transformer la rencontre en examen des familles au lieu d’en faire la fête du couple.', cheer: 'C’est une étape émouvante. Respirez profondément, et souriez.' },
    { k: 'erusin', n: 'Fiançailles', do: 'Vous commencez à préparer la fête, répartissez les tâches et préservez du temps de qualité en dehors des préparatifs.',
      qs: ['Qu’est-ce qui compte pour nous deux lors de la fête ?', 'Comment répartir les dépenses et les tâches ?', 'Comment rester sereins quand la pression monte ?'],
      bad: 'Laisser l’organisation engloutir la relation elle-même.', cheer: 'Mazal tov ! Heureux d’avoir été une petite partie du chemin.' },
    { k: 'chatuna', n: 'Mariage', do: 'Vous terminez les préparatifs, invitez, recevez les confirmations de présence, et n’oubliez pas de profiter du jour.',
      qs: ['Quelle est la chose que nous voulons absolument vivre ce jour-là ?', 'Qui nous aidera le jour même ?', 'Comment nous réserver un moment de calme ?'],
      bad: 'S’occuper des petits détails jusqu’à passer à côté de la joie.', cheer: 'Jusqu’à la houppa, et après. Je suis là, un peu plus loin sur le chemin.' }
  ];

  var TPL = [
    { t: 'Continuer après un bon rendez-vous', x: 'Bonjour [prénom], merci pour ce rendez-vous, j’ai passé un très bon moment. J’aimerais continuer à faire connaissance. Quand serait-il pratique de se revoir ?' },
    { t: 'Terminer avec respect', x: 'Bonjour [prénom], merci beaucoup pour le temps accordé et pour ce moment agréable. Après réflexion, je ne sens pas d’affinité entre nous et je tenais à le dire sincèrement. Je vous souhaite beaucoup de réussite et de trouver la personne qui vous convient.' },
    { t: 'Demander des renseignements à un ami ou un employeur', x: 'Bonjour [prénom], je rencontre en ce moment [surnom] dans le cadre d’un chidoukh, et vous connaissez cette personne. Pourriez-vous me parler franchement de son caractère, de sa façon d’être avec les gens et de votre impression ? Tout restera entre nous, et je vous remercie d’avance.' },
    { t: 'Demander des informations au chadkhan', x: 'Bonjour [nom du chadkhan], merci pour la proposition. Avant de décider, j’aimerais en savoir un peu plus : son mode de vie, son caractère et ce que cette personne recherche. Peut-on en parler au moment qui vous convient ?' },
    { t: 'Remercier le chadkhan ou l’ami qui a proposé', x: 'Bonjour [prénom], je tenais à vous remercier du fond du cœur pour la proposition et l’attention. Cela a beaucoup changé pour nous. Merci d’avoir pensé à nous, et puissiez-vous connaître de grandes joies à votre tour.' }
  ];

  function load() { try { var j = JSON.parse(get(KEY) || 'null'); if (j && j.log) return j; } catch (e) {} return { stage: 'hatzaa', log: [] }; }
  var st = load();
  function save() { set(KEY, JSON.stringify(st)); }
  function copy(text, btn) {
    var old = btn.textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () {
      btn.textContent = 'Copié ✓'; setTimeout(function () { btn.textContent = old; }, 2500);
    }).catch(function () { window.prompt('À copier :', text); });
  }

  // ---------- סולם שלבים ----------
  function stageBtns() {
    var box = $('lv-stages'); box.textContent = '';
    STAGES.forEach(function (s) {
      var b = el('button', '', s.n); b.type = 'button'; b.setAttribute('aria-pressed', s.k === st.stage ? 'true' : 'false');
      b.onclick = function () { st.stage = s.k; save(); stageBtns(); card(); used('stage'); };
      box.appendChild(b);
    });
  }
  function card() {
    var s = STAGES.filter(function (x) { return x.k === st.stage; })[0], c = $('lv-card'); c.textContent = '';
    c.appendChild(el('h3', '', s.n));
    c.appendChild(el('p', '', 'Que faire maintenant : ' + s.do));
    c.appendChild(el('p', '', '3 questions à vous poser :'));
    var ul = el('ul', 'sh-q'); s.qs.forEach(function (q) { ul.appendChild(el('li', '', q)); }); c.appendChild(ul);
    c.appendChild(el('p', '', 'Erreur fréquente : ' + s.bad));
    c.appendChild(el('p', '', s.cheer));
  }

  // ---------- יומן ----------
  function dayDiff(iso) { var a = new Date(iso + 'T00:00:00'), b = new Date(); b.setHours(0, 0, 0, 0); return Math.round((b - a) / 86400000); }
  function nudge() {
    var n = $('lv-nudge'); n.textContent = ''; n.hidden = true;
    if (!st.log.length) return;
    var last = st.log[0];
    if (last.h === 'Ça ne convient pas' || !last.d) return;
    var gap = dayDiff(last.d);
    if (gap >= GAP_DAYS) {
      n.hidden = false;
      n.appendChild(el('b', '', 'Déjà ' + gap + ' jours depuis le dernier rendez-vous. Continuer ou terminer avec respect ?'));
      var row = el('div', 'sh-row'); row.style.marginTop = '.6rem';
      [[0, 'Copier un message pour continuer'], [1, 'Copier un message pour terminer avec respect']].forEach(function (p) {
        var b = el('button', 'btn btn-line btn-sm', p[1]); b.type = 'button'; b.onclick = function () { copy(TPL[p[0]].x, b); used('nudge_copy'); }; row.appendChild(b);
      });
      n.appendChild(row);
    }
  }
  function list() {
    var ol = $('lv-list'); ol.textContent = '';
    st.log.forEach(function (e, i) {
      var li = el('li'); li.appendChild(el('b', '', (e.d || '') + (e.h ? ' · ' + e.h : '')));
      li.appendChild(document.createTextNode(e.n || ''));
      var del = el('button', 'sh-link', 'Supprimer'); del.type = 'button'; del.onclick = function () { st.log.splice(i, 1); save(); list(); nudge(); };
      li.appendChild(del); ol.appendChild(li);
    });
  }
  var form = $('lv-form');
  form.elements.date.value = new Date().toISOString().slice(0, 10);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = form.elements.date.value, h = form.elements.how.value, n = form.elements.note.value.trim();
    if (!d || (!h && !n)) { $('lv-msg').textContent = 'Choisissez une date, et au moins « Comment c’était ? » ou quelques mots.'; $('lv-msg').className = 'sh-msg err'; return; }
    st.log.unshift({ d: d, h: h, n: n }); st.log.sort(function (a, b) { return a.d < b.d ? 1 : -1; }); save(); list(); nudge();
    form.elements.note.value = ''; form.elements.how.value = '';
    $('lv-msg').textContent = 'Enregistré sur votre téléphone.'; $('lv-msg').className = 'sh-msg'; used('log');
  });

  // ---------- נוסחים ----------
  var tpl = $('lv-tpl');
  TPL.forEach(function (t) {
    var c = el('div', 'sh-msgcard'); c.style.marginBottom = '.7rem';
    c.appendChild(el('h3', '', t.t)); c.appendChild(el('p', '', t.x));
    var b = el('button', 'btn btn-line btn-sm', 'Copier'); b.type = 'button'; b.onclick = function () { copy(t.x, b); used('tpl'); };
    c.appendChild(b); tpl.appendChild(c);
  });

  // ---------- דיווח אנונימי ----------
  var reps = document.querySelectorAll('[data-rep]');
  Array.prototype.forEach.call(reps, function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-rep');
      if (window.shEv) window.shEv(t, true);
      $('lv-rep-msg').textContent = 'Merci ! Compté sans nom et sans détails.';
      if (t === 'engaged') { $('lv-mazal').hidden = false; set('sh-engaged', '1'); $('lv-mazal').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      used('report_' + t);
    });
  });
  if (get('sh-engaged')) $('lv-mazal').hidden = false;

  // ---------- פנייה במייל: משתמשים בקישור המייל שכבר קיים בתחתית האתר ----------
  var m = document.querySelector('footer a[href^="mailto:"]') || document.querySelector('a[href^="mailto:"]');
  if (m) $('lv-mail').href = m.getAttribute('href').split('?')[0] + '?subject=' + encodeURIComponent('Accompagnement de la relation – Kesher LaChayim');

  stageBtns(); card(); list(); nudge();
})();
