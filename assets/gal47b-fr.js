/* גל 47, קבוצה b: ברכה לשנה טובה, החלמה מהירה, ברכה למורה. כל הנוסחים מקוריים.
   [זכר|נקבה|רבים] ו-~x מתחלפים לפי הפנייה שנבחרה. */
(function () {
  'use strict';

  var MACRO = {
    l: 'vous', o: 'vous', sh: 'votre', el: 'vous',
    im: 'vous', al: 'vous', a: 'vous', z: '[puissiez|puissiez|puissiez]',
    h: '[soyez|soyez|soyez]', r: '[voyiez|voyiez|voyiez]', y: '[cher|chère|chers]'
  };
  var ORDER = ['sh', 'el', 'im', 'al', 'l', 'o', 'a', 'z', 'h', 'r', 'y'];
  var IDX = { m: 0, f: 1, p: 2 };

  function fill(text, g) {
    ORDER.forEach(function (k) { text = text.split('~' + k).join(MACRO[k]); });
    return text.replace(/\[([^\]|]*)\|([^\]|]*)\|([^\]|]*)\]/g, function (all, m, f, p) {
      return [m, f, p][IDX[g]];
    });
  }

  /* כל קטגוריה: [מפתח, שם, פנייה ברשימה, נוסחים] */
  var DATA = {
    shana: [
      ['ktzara', 'Courts', 'm', [
        'Bonne et douce année ! Que tout aille bien pour vous, à la maison, dans votre cœur et sur votre chemin.',
        'Chana tova, soyez [inscrit et scellé|inscrite et scellée|inscrits et scellés] pour une bonne année, avec santé et joie chaque jour.',
        'Que ce soit pour vous une année de lumière, de sérénité et de bonnes nouvelles.',
        'Chana tova ! Moins de soucis, plus de sourires, et beaucoup d’aide du Ciel.',
        'Ketiva va-hatima tova. Que chacun de vos vœux pour le bien soit exaucé.',
        'Du miel sur la pomme, de la joie sur les visages et une douce année pour vous.',
        'Une nouvelle année, une page blanche. Qu’elle ne se remplisse que de bonnes nouvelles pour vous.',
        'Joyeux Roch Hachana ! Puissions-nous n’entendre que de bonnes choses les uns des autres.'
      ]],
      ['mishpacha', 'Pour la famille', 'p', [
        'Chana tova ! Que votre maison résonne de rires, sente bon la halla et connaisse la paix entre tous.',
        'Au seuil de l’année, je vous souhaite une table bien garnie, des invités joyeux et des enfants qui grandissent sereinement.',
        'Que le Saint béni soit-Il protège chacun des membres du foyer, à l’aller comme au retour.',
        'Chana tova, soyez inscrits pour une bonne année. Que vous ayez la force d’élever, la patience d’écouter et le temps de rester ensemble.',
        'Puissiez-vous avoir une année où chaque fête sera familiale et chaque Chabbat un vrai repos.',
        'Nous vous souhaitons de tout cœur une large subsistance, une santé solide et de joyeux événements bientôt chez vous.',
        'Que cette année vous donne mille raisons de lever votre verre et de dire merci.'
      ]],
      ['horim', 'Pour les parents', 'p', [
        'Chers papa et maman, chana tova. Tout ce que nous avons appris sur le don, nous l’avons appris de vous : soyez bénis.',
        'Que ce soit pour vous une année de repos après tant d’efforts, et de joie auprès de tous les enfants et petits-enfants.',
        'Une bonne et douce année à nos parents : santé, longue vie et de beaux jours.',
        'Merci pour l’année écoulée. Nous prions pour que la prochaine soit encore plus douce et plus joyeuse.',
        'Que la maison où nous avons grandi reste un lieu chaleureux où nous voulons tous revenir.',
        'Puissiez-vous voir la bénédiction dans tout ce que vous entreprenez, et ne manquer de rien.',
        'Papi et mamie, une année douce comme les bonbons que vous gardez toujours pour nous.'
      ]],
      ['chaverim', 'Pour les amis', 'm', [
        'Un bon ami est un cadeau. Chana tova, et continuons à nous parler même quand le temps manque.',
        'Que l’année vous ouvre des portes dont vous ignoriez l’existence. Chana tova !',
        'Nous vous souhaitons de tout cœur de trouver du temps pour vous, et pas seulement pour les autres.',
        'Une année de réussite dans les études, au travail et dans tout ce que vous comptez entreprendre.',
        'Des matins paisibles, de bons voisins et des embouteillages courts. Chana tova !',
        'Merci d’être quelqu’un sur qui on peut compter. Que l’année soit aussi bonne avec vous que vous l’êtes avec les autres.',
        'Chana tova ! Puissions-nous fêter ensemble au moins un grand événement heureux.'
      ]],
      ['avoda', 'Travail et clients', 'p', [
        'À toute l’équipe, chana tova. Continuons à travailler avec respect, patience et bonne humeur.',
        'Merci pour une année de collaboration. Que ce soit pour vous une année de croissance et de bonne prospérité.',
        'À nos chers clients : une bonne année bénie, et merci pour votre confiance.',
        'Que l’année apporte de nouvelles occasions, des décisions avisées et la paix du cœur.',
        'Chana tova aux collègues : moins de réunions, plus de réussites.',
        'Une année de bénédiction pour l’entreprise comme pour la maison, et un bon équilibre entre les deux.',
        'Ketiva va-hatima tova à vous et à votre famille, de notre part à tous.'
      ]],
      ['tefila', 'Style prière', 'm', [
        'Que s’achève l’année avec ses malédictions, que commence l’année avec ses bénédictions. Soyez [inscrit|inscrite|inscrits] pour une bonne année.',
        'Que ce soit la volonté divine de renouveler pour vous une année bonne et douce, du début à la fin.',
        '« Tu couronnes l’année de tes bienfaits » (Psaumes 65). Que votre année soit couronnée de tout le bien.',
        '« Que l’Éternel vous bénisse et vous garde » (Nombres 6). Bénédiction et protection pour vous et votre maison toute l’année.',
        'Que s’ouvrent pour vous la porte de la lumière, la porte de la bénédiction et la porte de la subsistance.',
        'Que votre prière soit agréée et que votre nom soit inscrit dans le livre de la bonne vie et de la paix.',
        'Puissions-nous tous mériter une année de délivrance, de paix dans le pays et de protection pour nos soldats.'
      ]]
    ],
    hachlama: [
      ['ktzara', 'Courts', 'm', [
        'Prompt rétablissement ! Nous avons hâte de vous revoir sur pied.',
        'Refoua chelema, et vite. Courage !',
        'Nous vous envoyons une accolade et des forces. Que cela passe vite.',
        'Que vous vous releviez du lit [reposé|reposée|reposés], et que vous ne connaissiez plus la douleur.',
        'Nous prions pour votre guérison et attendons de bonnes nouvelles.',
        'Prenez le temps de vous reposer. Tout le reste attendra.',
        'La santé avant tout ! Si vous avez besoin de quoi que ce soit, mon téléphone est ouvert.',
        'Chaque jour un peu mieux. Refoua chelema !'
      ]],
      ['chaver', 'Pour un ami ou une amie', 'm', [
        'J’ai appris que vous n’alliez pas bien, et cela m’a saisi en pleine journée. Refoua chelema.',
        'Sans vous, les pauses sont trop calmes. Revenez vite.',
        'Inutile de répondre. Sachez seulement qu’on pense à vous et qu’on vous souhaite une guérison facile.',
        'Quand vous vous sentirez [prêt|prête|prêts], nous viendrons avec un gâteau et toutes les nouvelles que vous avez manquées.',
        'Que vos nuits soient paisibles, vos médecins bons, et que la patience vous accompagne.',
        'Reposez-vous sans mauvaise conscience. Le monde se débrouillera quelques jours sans vous.',
        'Les vrais amis apportent de la soupe. La mienne est en route, avec mes vœux de prompt rétablissement.'
      ]],
      ['horim', 'Papa, maman, grands-parents', 'f', [
        'Maman, vous avez toujours été la première à soigner tout le monde. À notre tour maintenant. Refoua chelema.',
        'Cher papa, écoutez les médecins cette fois. Nous avons besoin de vous en bonne santé.',
        'Mamie chérie, les petits-enfants demandent quand vous reviendrez raconter des histoires. Que ce soit bientôt.',
        'Que le corps se repose, que la douleur passe et que le sourire revienne sur le visage.',
        'Toute la famille prie. Laissez-nous nous occuper de la maison, et vous, reprenez simplement des forces.',
        'Puissiez-vous vous relever en bonne santé et avoir encore de longues années de joie avec nous tous.',
        'Nous vous aimons beaucoup. Une guérison complète venue du Ciel.'
      ]],
      ['yeled', 'Pour les enfants', 'm', [
        '[Petit héros|Petite héroïne|Petits héros], nous avons entendu que vous avez été très [courageux|courageuse|courageux] chez le docteur. Bravo !',
        'La classe vous attend. Revenez vite jouer dans la cour.',
        'Un autocollant, une histoire et un petit mot d’amour : tout ce qu’il faut pour guérir.',
        'Que la fièvre baisse, que l’appétit revienne et que les jeux reprennent.',
        'On a le droit de demander encore une tasse de thé et encore un chapitre. Refoua chelema, [mon chéri|ma chérie|mes chéris].',
        'Nous vous avons envoyé mille câlins. Quand vous serez [guéri|guérie|guéris], comptez s’ils sont tous arrivés.',
        'Quelques jours en pyjama, puis retour au vélo. Prompt rétablissement !'
      ]],
      ['nituach', 'Après une opération', 'm', [
        'Baroukh Hachem, c’est derrière vous. Place à la convalescence, qu’elle soit douce et sans accroc.',
        'Que les points cicatrisent, que les douleurs s’atténuent et que chaque examen apporte une bonne nouvelle.',
        'Un petit pas aujourd’hui, un autre demain. Inutile de se presser, l’essentiel est d’avancer.',
        'Que la kiné soit moins dure qu’on le dit, et que le résultat vous réjouisse.',
        'Après cette période, un vrai repos vous attend. Bon rétablissement complet.',
        'Qu’une équipe dévouée, des proches aimants et beaucoup de patience vous accompagnent.',
        'Puissiez-vous remarcher, retravailler et rire comme avant, et même mieux.'
      ]],
      ['avoda', 'Pour un collègue', 'm', [
        'Toute l’équipe vous souhaite un prompt rétablissement. Les tâches sont chez nous, pas d’inquiétude.',
        'La santé d’abord. Les e-mails peuvent attendre.',
        'Vous nous manquez le matin près de la machine à café. Refoua chelema.',
        'De notre part à tous : reposez-vous bien, et ne revenez que lorsque vous vous sentirez vraiment [prêt|prête|prêts].',
        'Nous nous sommes réparti le travail. Vous n’avez qu’à guérir.',
        'Chaleureux vœux de bon rétablissement de la part de tout le service.',
        'Nous espérons vite apprendre que tout va bien. La porte est ouverte et votre chaise vous attend.'
      ]],
      ['tefila', 'Prières et versets', 'm', [
        'Que Dieu vous prenne en miséricorde parmi les malades d’Israël et vous envoie une guérison complète.',
        '« Guéris-moi, Éternel, et je serai guéri ; sauve-moi, et je serai sauvé » (Jérémie 17). Amen.',
        '« L’Éternel le soutiendra sur son lit de douleur » (Psaumes 41). Qu’Il vous soutienne à toute heure.',
        '« Car Je te rendrai la santé et Je guérirai tes plaies, dit l’Éternel » (Jérémie 30).',
        '« Ceux qui espèrent en l’Éternel renouvellent leurs forces » (Isaïe 40). Que vos forces se renouvellent.',
        '« L’Éternel te gardera de tout mal, Il gardera ton âme » (Psaumes 121).',
        '« Car Je suis l’Éternel qui te guérit » (Exode 15). Guérison de l’âme et du corps.'
      ]]
    ],
    mora: [
      ['sof', 'Fin d’année', 'f', [
        'Toute une année, vous avez ouvert la porte aux enfants, puis votre cœur. Merci, et très bonnes vacances.',
        'L’année se termine, mais ce que vous avez enseigné reste. Merci pour chaque leçon.',
        'Nous avons vu une petite fille arriver hésitante et repartir sûre d’elle. C’est en grande partie grâce à vous.',
        'Vous méritez de longues vacances, calmes et sans cahiers à corriger.',
        'Merci pour la patience des matins difficiles et le sourire des beaux jours.',
        'Que l’été vous remplisse de forces, pour qu’une autre classe ait la chance de vous rencontrer.',
        'En cette fin d’année, nous voulions simplement vous dire : nous avons vu, remarqué et apprécié.'
      ]],
      ['ktzara', 'Courts', 'f', [
        'Merci pour une année à cœur ouvert.',
        'Une bonne maîtresse, on s’en souvient toute la vie. Merci !',
        'Vous nous avez appris à poser des questions, pas seulement à répondre.',
        'Merci d’avoir cru en nous, même quand c’était difficile.',
        'Pour chaque bonne parole dite au bon moment : merci.',
        'Puissiez-vous tirer beaucoup de fierté de tous vos élèves, pendant de longues années.',
        'Grâce à vous, apprendre était un plaisir.'
      ]],
      ['horim', 'Des parents', 'f', [
        'En tant que parents, il nous est difficile de savoir ce qui se passe en classe. Mais nous avons bien vu le visage de notre fille en fin de journée. Merci.',
        'Nous vous avons confié ce que nous avons de plus cher, et vous avez veillé sur lui avec amour.',
        'Merci pour cette conversation, qui a changé notre regard sur notre enfant.',
        'Vous éduquez, vous ne faites pas qu’enseigner, et nous mesurons la différence.',
        'Pour votre disponibilité, votre franchise et votre tact : merci du fond du cœur.',
        'Puissiez-vous voir la bénédiction dans votre travail et la joie dans votre foyer.',
        'Notre enfant est rentré à la maison plein de curiosité. Il n’y a pas de plus beau cadeau.'
      ]],
      ['talmid', 'D’un élève', 'f', [
        'Maîtresse, merci d’avoir réexpliqué, même la troisième fois.',
        'Parfois je n’écoutais pas. Vous n’avez pourtant pas abandonné. Merci.',
        'Vos leçons sont celles dont j’ai parlé à la maison.',
        'Merci de m’avoir laissé me tromper sans avoir honte.',
        'Quand je serai grand, je me souviendrai de qui m’a appris à croire en moi.',
        'Pardon pour le bruit, et merci pour tout le reste.',
        'Vous êtes [un enseignant|une maîtresse|des enseignants] qui écoutez, et c’est ce qui m’a le plus aidé.'
      ]],
      ['gan', 'Au jardin d’enfants', 'f', [
        'Merci pour les lacets noués, les nez mouchés et les chansons qui résonnent encore à la maison.',
        'Vous les avez accueillis en larmes au portail, et maintenant ils ont du mal à vous quitter. Vous avez sûrement fait quelque chose de merveilleux.',
        'À notre maîtresse si dévouée : des mains chaleureuses, une voix apaisante et des yeux qui voient tout.',
        'Chaque dessin rapporté à la maison racontait un endroit sûr et joyeux.',
        'Merci à vous et aux assistantes pour de longues journées toujours passées dans la douceur.',
        'Chez vous, ils ont appris à partager, à attendre leur tour et à pardonner. Ce sont des bases pour la vie.',
        'Continuez à élever des générations d’enfants heureux, en bonne santé et pleins de forces.'
      ]],
      ['prati', 'Rav ou professeur particulier', 'm', [
        'Merci pour cette étude sereine, sujet après sujet, sans raccourcis et sans compter les explications.',
        '« Les sages resplendiront comme la splendeur du firmament » (Daniel 12). Heureux est votre sort.',
        'Un cours par semaine, et une influence sur tous les jours de la semaine. Merci.',
        'Grâce à votre patience, ce qui semblait obscur est devenu clair.',
        '« Donne au sage et il deviendra plus sage encore » (Proverbes 9). Continuez à transmettre et à inspirer.',
        'Merci d’avoir adapté l’étude au rythme de l’élève, et non l’inverse.',
        'Puissiez-vous former de nombreux élèves, dans la santé et la joie.'
      ]],
      ['preda', 'Départ et rentrée', 'f', [
        'Une nouvelle classe vous attend, et ils ne savent pas encore quelle chance ils ont.',
        'Nous nous quittons, mais nous n’oublions pas. Que la suite soit belle et heureuse.',
        'Pour la rentrée : une classe attentive, des parents bienveillants et une année sereine.',
        'Vous quittez l’école, et votre empreinte reste dans ses couloirs.',
        'Pour la nouvelle année scolaire : force, créativité et beaucoup de satisfactions.',
        'Puissiez-vous réussir dans votre nouveau chemin, comme nous avons réussi à vos côtés.',
        '« Sa bouche s’ouvre avec sagesse » (Proverbes 31). Merci pour votre sagesse et votre enseignement plein de bonté.'
      ]]
    ]
  };

  var DEF = {
    shana: { style: 'mishpacha', g: 'p', name: 'Famille Cohen', from: 'la famille Lévy' },
    hachlama: { style: 'chaver', g: 'm', name: 'David', from: '' },
    mora: { style: 'sof', g: 'f', name: 'Michal', from: 'les parents de Noa' }
  };

  function cat(kind, key) { return DATA[kind].filter(function (c) { return c[0] === key; })[0]; }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

  function opening(kind, name, g) {
    name = clean(name);
    if (!name) return '';
    if (kind === 'mora') return fill('[Cher|Chère|Chers] ' + name + ',', g);
    return name + ',';
  }

  function compose(kind, o) {
    var list = cat(kind, o.style)[3];
    var i = ((o.i || 0) % list.length + list.length) % list.length;
    var out = [];
    var head = opening(kind, o.name, o.g);
    if (head) out.push(head);
    out.push(fill(list[i], o.g));
    if (clean(o.from)) out.push((kind === 'mora' ? 'Avec reconnaissance, ' : 'Avec affection, ') + clean(o.from));
    return out.join('\n');
  }

  function names(text) {
    return String(text || '').split(/[\n,]+/).map(clean).filter(Boolean).slice(0, 40);
  }

  /* רשימת שמות: ברכה אחרת לכל אחד */
  function many(o, text) {
    return names(text).map(function (n, i) {
      var fam = /^(Famille|famille|Papa et maman|Papi et mamie)/.test(n);
      return compose('shana', { style: 'ktzara', g: fam ? 'p' : o.g, name: n, from: o.from, i: i });
    });
  }

  function prayer(name, mother, female) {
    name = clean(name); mother = clean(mother);
    if (!name) return '';
    var who = name + (mother ? (female ? ' fille de ' : ' fils de ') + mother : '');
    return 'Merci de prier pour ' + who + ', pour une guérison complète parmi tous les malades d’Israël.';
  }

  function classCard(o) {
    var kids = names(o.kids);
    var out = compose('mora', { style: o.style, g: o.g, name: o.name, i: o.i });
    var sign = 'Avec affection, ' + (clean(o.klass) ? 'la classe ' + clean(o.klass) : 'toute la classe');
    return out + '\n' + sign + (kids.length ? ':\n' + kids.join(', ') : '');
  }

  var api = { DATA: DATA, DEF: DEF, fill: fill, compose: compose, many: many, prayer: prayer, classCard: classCard, names: names };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  function wa(t) { return 'https://wa.me/?text=' + encodeURIComponent(t); }
  function copy(t, btn) { if (window.kelimCopy) window.kelimCopy(t, btn, 'Copié ✓'); else navigator.clipboard.writeText(t); }

  Array.prototype.forEach.call(document.querySelectorAll('[data-g47="shana"],[data-g47="hachlama"],[data-g47="mora"]'), function (root) {
    var kind = root.getAttribute('data-g47');
    var q = function (s) { return root.querySelector('[data-g47-' + s + ']'); };
    var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll('[data-g47-' + s + ']')); };
    var d = DEF[kind];
    var st = { style: d.style, g: d.g, i: 0 };

    function opts() { return { style: st.style, g: st.g, i: st.i, name: q('name').value, from: q('from').value }; }
    function press(attr, val) {
      all(attr).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-g47-' + attr) === val ? 'true' : 'false'); });
    }
    function out(el, text) {
      var box = q(el);
      box.textContent = text;
      var send = q(el + '-wa');
      if (send) send.href = wa(text);
    }
    function render() { press('style', st.style); press('g', st.g); out('out', compose(kind, opts())); extra(); }

    function extra() {
      if (kind === 'hachlama') {
        out('pray', prayer(q('sick').value, q('mother').value, q('female').checked) || 'Écrivez le nom du malade');
      } else if (kind === 'mora') {
        var o = opts(); o.kids = q('kids').value; o.klass = q('klass').value;
        out('class', classCard(o));
      }
    }

    function list() {
      var box = q('list');
      box.textContent = '';
      var items = many(opts(), q('names').value);
      if (!items.length) { box.textContent = 'Écrivez au moins un prénom.'; return; }
      items.forEach(function (t) {
        var div = document.createElement('div');
        div.setAttribute('data-g47-item', '');
        div.style.cssText = 'border:1px solid #7f96c9;border-radius:12px;padding:8px 10px;margin:8px 0';
        var para = document.createElement('p');
        para.style.cssText = 'margin:0;white-space:pre-line';
        para.setAttribute('data-g47-text', '');
        para.textContent = t;
        var bar = document.createElement('div');
        bar.className = 'g47-btns';
        bar.innerHTML = '<button type="button" class="g47-b" data-g47-copy>Copier</button><a class="g47-b" target="_blank" rel="noopener">WhatsApp</a>';
        bar.lastChild.href = wa(t);
        div.appendChild(para); div.appendChild(bar); box.appendChild(div);
      });
    }

    root.addEventListener('input', function () { extra(); out('out', compose(kind, opts())); });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g47-style')) {
        st.style = b.getAttribute('data-g47-style'); st.i = 0; if (!st.picked) st.g = cat(kind, st.style)[2]; render();
      } else if (b.hasAttribute('data-g47-g')) { st.g = b.getAttribute('data-g47-g'); st.picked = true; render(); }
      else if (b.hasAttribute('data-g47-next')) { st.i++; render(); }
      else if (b.hasAttribute('data-g47-make')) { list(); }
      else if (b.hasAttribute('data-g47-copy')) {
        var from = b.getAttribute('data-g47-copy');
        var item = b.closest('[data-g47-item]');
        copy(from ? q(from).textContent : item.querySelector('[data-g47-text]').textContent, b);
      }
    });

    /* כפתורים ברשימות שמתחת לכלי */
    Array.prototype.forEach.call(document.querySelectorAll('[data-g47-ready]'), function (item) {
      item.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        if (b.hasAttribute('data-g47-copy')) { copy(item.querySelector('[data-g47-text]').textContent, b); return; }
        var p = item.getAttribute('data-g47-ready').split(':');
        st.style = p[0]; st.i = +p[1]; if (!st.picked) st.g = cat(kind, p[0])[2]; render();
        root.scrollIntoView({ behavior: 'smooth' });
      });
    });
    render();
  });
})();
