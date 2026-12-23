/* גל 47, קבוצה c: ניחום אבלים, ברכה להולדת בן, ברכה לאירוסין. */
(function (root) {
  'use strict';

  /* {זכר|נקבה|רבים} נבחר לפי מי שכותבים לו */
  var NICHUM = [
    { id: 'short', t: 'Textes courts', list: [
      'J’ai appris la nouvelle avec beaucoup de tristesse. Mon cœur est avec vous.',
      'Je n’ai pas de grands mots, seulement un cœur plein de sympathie pour votre peine.',
      'Je suis tellement {désolé|désolé|désolé} pour cette perte. Vous êtes dans mes pensées.',
      'Nous partageons votre chagrin du fond du cœur.',
      'La nouvelle m’a fait de la peine. Je vous embrasse de loin.',
      'Puissiez-vous ne plus connaître de peine. Nous sommes là pour tout.',
      'J’ai reçu la nouvelle avec douleur. Recevez mon soutien et mon affection.',
      'En ces jours, sachez que vous n’êtes pas {seul|seule|seuls}.' ] },
    { id: 'friend', t: 'Pour un ami ou un proche', list: [
      '{Mon très cher|Ma très chère|Mes très chers}, mon cœur est avec vous. Inutile de répondre, sachez seulement que je suis là.',
      'Je n’ai pas les mots justes pour un moment pareil, alors simplement ceci : je tiens à vous et je suis à vos côtés.',
      'Quand vous aurez la force de parler, j’aimerai écouter vos souvenirs. Et sinon, je m’assiérai volontiers en silence.',
      'J’aimerais apporter un repas cette semaine. Écrivez-moi seulement à quelle heure cela vous convient.',
      'S’il faut aller chercher les enfants, faire des courses ou régler quelque chose, je m’en charge. Sans gêne.',
      'Je me souviens avec quel amour vous parliez de la personne disparue. Cet amour ne va nulle part.',
      'Même après la chiva, mon téléphone vous reste ouvert. Rien ne presse.',
      'Je vous serre fort. On a le droit de pleurer, de se taire et aussi de sourire à un bon souvenir.' ] },
    { id: 'work', t: 'Du travail et de l’équipe', list: [
      'Au nom de toute l’équipe, nous partageons votre peine et vous adressons nos sincères condoléances.',
      'C’est avec tristesse que nous avons appris la nouvelle. Ne vous souciez pas du travail, nous nous le répartirons.',
      'La direction et les employés s’associent à votre deuil et vous souhaitent, à vous et à votre famille, force et réconfort.',
      'Nous serons là à votre retour, au rythme qui vous convient.',
      'Nous sommes très désolés. Si une tâche urgente vous préoccupe, transmettez-la-moi et je m’en occupe.',
      'Recevez nos sincères condoléances, et puissiez-vous trouver du réconfort auprès des vôtres.' ] },
    { id: 'neighbor', t: 'Voisins, communauté et connaissances', list: [
      'En voisins, notre porte est ouverte à tout visiteur qui aurait besoin d’un endroit pour s’asseoir.',
      'Nous avons des chaises, une table et de la place au réfrigérateur. Il suffit de demander.',
      'Toute la communauté ressent ce vide. Nous nous efforcerons de venir aux offices chez vous.',
      'Nous ne nous connaissions pas de près, mais vous nous avez toujours accueillis avec le sourire. Notre cœur est avec vous.',
      'Nous nous souviendrons du sourire et de la bonne parole. Que le souvenir du défunt soit une bénédiction.',
      'Nous prions pour que vous trouviez de la force au sein de la famille dans les jours qui viennent.' ] },
    { id: 'hard', t: 'Décès soudain et moments très difficiles', list: [
      'Il n’y a ni explication ni mots. Sachez seulement que nous pleurons avec vous.',
      'C’est arrivé trop vite. Nous n’essaierons pas d’expliquer, seulement d’être à vos côtés.',
      'Après une longue période de maladie et de dévouement, sachez combien de générosité nous avons vue.',
      'Même une vie longue et bien remplie laisse un grand vide. Nous partageons votre douleur.',
      'Si lire les messages est difficile, vous pouvez les laisser. Celui-ci attendra patiemment.',
      'Vous êtes dans nos prières, jour après jour.' ] },
    { id: 'source', t: 'Avec un verset de consolation', list: [
      '« Comme un homme que sa mère console, ainsi Je vous consolerai. » Puissiez-vous sentir cette consolation tout près.',
      '« L’Éternel Dieu essuiera les larmes de tous les visages. » Nous prions pour des jours de lumière.',
      '« Car l’Éternel console Son peuple et prend pitié de Ses affligés. » Puissiez-vous être consolés avec tout Israël.',
      '« Leur donner un diadème au lieu de la cendre. » Que vienne le jour où le souvenir apportera aussi de la lumière.' ] }
  ];

  var BEN = [
    { id: 'parents', t: 'Aux parents', list: [
      'Mazal tov pour la naissance de votre fils ! Puissiez-vous l’élever dans la sérénité, la santé et la joie.',
      'Quelle heureuse nouvelle. Que le petit apporte à votre foyer de la lumière, des rires et beaucoup d’heures de sommeil.',
      'Bienvenue au nouveau petit prince. Puissiez-vous n’en retirer que du bonheur, aujourd’hui et chaque année.',
      'Votre maison s’agrandit, et notre cœur avec elle. Grand mazal tov !',
      'Puissiez-vous l’éduquer avec patience, amour et droiture.',
      'Aucune joie ne vaut de petites mains qui serrent un doigt. Profitez de chaque instant.',
      'Nous vous souhaitons des nuits paisibles, des matins doux et un enfant qui grandit à merveille.',
      'Mazal tov du fond du cœur. Qu’il soit un enfant de paix et de bénédiction.' ] },
    { id: 'mom', t: 'À la maman', list: [
      'Mazal tov, jeune maman ! D’abord reposez-vous, on s’appellera ensuite.',
      'Vous avez accompli quelque chose de grand. Nous vous souhaitons un bon rétablissement et de doux jours avec votre fils.',
      'Quelle chance vous avez. Que vous ayez des forces, une bonne aide autour de vous et un petit sourire qui fait tout oublier.',
      'Puissiez-vous le voir grandir, apprendre et accueillir chacun avec un visage rayonnant.',
      'N’hésitez pas à demander. Nous apportons à manger, plions le linge et portons le bébé.',
      'Quelle douce maman a reçue cet enfant. Mazal tov de tout cœur.' ] },
    { id: 'dad', t: 'Au papa', list: [
      'Mazal tov, papa ! À partir de maintenant, les couches sont aussi pour vous.',
      'Puissiez-vous élever un fils qui aime la Torah, aime les gens et aime son papa.',
      'Vous avez de la chance. Soyez pour lui un bon exemple, et qu’il vous comble de fierté.',
      'Vœux à l’heureux papa. Que vous ayez de la force dans les bras et de la patience dans le cœur.',
      'Vous avez rejoint le club des fatigués heureux. Bienvenue et mazal tov !' ] },
    { id: 'saba', t: 'Aux grands-parents', list: [
      'Mazal tov pour la naissance de votre petit-fils ! Puissiez-vous en tirer de la joie pendant de longues années.',
      '« Puisses-tu voir des enfants à tes enfants ! Paix sur Israël ! » Quel mérite de voir une génération de plus.',
      'Vous avez maintenant une raison officielle de gâter. Mazal tov !',
      'Que ce petit-fils poursuive tout ce qu’il y a de bon dans le foyer que vous avez bâti.',
      'Vœux aux grands-parents. Que votre maison se remplisse de petites voix chaque Chabbat.' ] },
    { id: 'brit', t: 'Pour la brit mila', list: [
      'De même qu’il est entré dans l’alliance, qu’il entre dans la Torah, sous la houppa et dans les bonnes actions.',
      'Mazal tov pour la brit ! Que son nom soit un bon nom et qu’il soit aimé de tous.',
      'En ce jour où on le fait entrer dans l’alliance d’Avraham notre père, nous nous réjouissons avec vous.',
      'Que la brit se passe en une heure favorable, que le bébé se porte bien et que les parents connaissent beaucoup de joie.',
      'Merci de nous avoir invités à nous réjouir. Mazal tov, et puissions-nous nous revoir pour des joies.' ] },
    { id: 'psukim', t: 'Vœux avec des versets', list: [
      '« Voici, les fils sont un héritage de l’Éternel, le fruit des entrailles est une récompense. » Mazal tov pour ce grand cadeau.',
      '« C’est pour cet enfant que j’avais prié, et l’Éternel m’a accordé ma demande. » Nous partageons la joie de cette prière exaucée.',
      '« Tous tes enfants seront instruits par l’Éternel, et grande sera la paix de tes enfants. » Qu’il en soit ainsi chez vous.',
      '« Que ton père et ta mère se réjouissent, que celle qui t’a enfanté soit dans l’allégresse. » Puissiez-vous connaître cette joie tous vos jours.',
      '« Que l’ange qui m’a délivré de tout mal bénisse ces jeunes gens. » Protection et bénédiction pour le petit.',
      '« Tes fils seront comme des plants d’olivier autour de ta table. » Que votre table soit pleine et joyeuse.' ] },
    { id: 'rhyme', t: 'En rimes', list: [
      'Un fils vous est né, tout petit, tout doux, qu’il apporte la joie et les rires chez vous.',
      'De minuscules mains, des yeux pleins de lumière, mazal tov de nous tous, et pour des générations entières.',
      'La nuit il pleurera, le jour il sourira, puissiez-vous l’élever, et la maison bénira.',
      'Un berceau tout neuf, une tétine, un drap, que la joie chez vous grandisse à chaque pas.' ] },
    { id: 'office', t: 'Du travail', list: [
      'Toute l’équipe vous félicite : mazal tov pour la naissance de votre fils ! Profitez du congé, nous nous débrouillons.',
      'Chaleureux vœux de la part du travail. Que le petit grandisse en bonne santé et dans la joie.',
      'Nous avons appris la nouvelle et tout le bureau a souri. Mazal tov à la famille.',
      'Nous vous souhaitons des débuts calmes et agréables avec le bébé. Nous attendons les photos, quand vous voudrez.' ] }
  ];

  var ERUSIN = [
    { id: 'zug', t: 'Au couple', list: [
      'Mazal tov pour les fiançailles ! Puissiez-vous bâtir un foyer de joie, de paix et de respect mutuel.',
      'Quel beau couple. Continuez à vous écouter, même après que le bouquet a fané.',
      'Vous vous êtes trouvés, et maintenant nous attendons tous la houppa. Qu’elle ait lieu en une heure favorable !',
      'Arrivez au mariage sereins, souriants et parlant encore d’autre chose que des salles.',
      'Que le chemin qui commence aujourd’hui soit long, en bonne santé et plein de bonté.',
      'Nous partageons votre joie. Puissiez-vous fonder un foyer fidèle en Israël.',
      'Quand vous êtes heureux ensemble, tout le monde autour l’est aussi. Mazal tov !',
      'Que vous ayez de petites disputes, de grands compromis et un amour sans fin.',
      'Votre nouvelle a illuminé notre journée. Nous vous souhaitons de doux débuts.' ] },
    { id: 'chatan', t: 'Au fiancé', list: [
      'Mazal tov, hatan ! Vous avez de la chance. Prenez soin de ce que vous avez reçu.',
      'Nous vous avons vu chercher, et maintenant nous vous voyons sourire. En une heure favorable.',
      'Soyez un mari attentif, heureux de son sort et généreux en compliments sans compter.',
      'Cher frère, bâtissez une maison où il fait bon rentrer. Mazal tov !',
      'Un bon ami devient hatan. Nous répétons déjà les danses.',
      'Puissiez-vous découvrir chaque jour le bien qui est en elle.' ] },
    { id: 'kala', t: 'À la fiancée', list: [
      'Mazal tov, kala ! Gardez-vous du trop-plein de conseils et profitez de chaque instant.',
      'Quelle lumière sur votre visage. Qu’elle y reste de longues années.',
      'Que votre mariage soit comme vous l’avez rêvé, et votre foyer encore plus beau que le rêve.',
      'Ma chère sœur, vous avez trouvé un homme bien. Mon cœur déborde de joie.',
      'Restez vous-même et grandissez à ses côtés.',
      'Je suis disponible pour chaque essayage, liste et hésitation. Mazal tov !' ] },
    { id: 'parents', t: 'Aux parents du couple', list: [
      'Mazal tov pour les fiançailles de votre fille ! Puissiez-vous voir s’élever un foyer nouveau et solide.',
      'Nos vœux à l’occasion des fiançailles. Que le lien entre les familles soit agréable et respectueux.',
      'Vous gagnez un fils ou une fille de plus. Que le jeune couple ne vous donne que des joies.',
      'Quelle joie pour les parents. Nous vous souhaitons des préparatifs faciles et une large subsistance.',
      'Puissiez-vous les conduire sous la houppa dans la joie, puis vous réjouir de vos petits-enfants.',
      'C’est un grand mérite d’accompagner un enfant vers son propre foyer. Mazal tov de tout cœur.' ] },
    { id: 'psukim', t: 'Vœux avec des versets', list: [
      '« Je te fiancerai à Moi pour toujours, Je te fiancerai par la justice et le droit, par la bonté et la miséricorde. » Que ce soient les piliers de votre foyer.',
      '« La voix de l’allégresse et la voix de la joie, la voix du fiancé et la voix de la fiancée. » Que ces voix vous accompagnent.',
      '« Comme le fiancé se réjouit de sa fiancée, ton Dieu se réjouira de toi. » Une joie complète à vous deux.',
      '« La chose vient de l’Éternel. » Sachez toujours que votre union est bénie.',
      '« Que l’Éternel rende la femme qui entre dans ta maison semblable à Rachel et à Léa. » Puissiez-vous bâtir un foyer en Israël.' ] },
    { id: 'rhyme', t: 'En rimes', list: [
      'Une bague qui brille et un sourire radieux, mazal tov à vous deux, et soyez toujours heureux.',
      'Deux cœurs se sont trouvés sur un beau chemin, que bonté et amour habitent votre foyer sans fin.',
      'Aujourd’hui les fiançailles, demain la houppa, que la joie soit entière et ne s’arrête pas.',
      'Ensemble vous marcherez sous la pluie, le soleil, que chaque jour soit plus beau que la veille.' ] },
    { id: 'office', t: 'Du travail', list: [
      'Toute l’équipe est heureuse d’apprendre la nouvelle : mazal tov pour les fiançailles ! Que le chemin vers la houppa soit agréable.',
      'Vœux de nous tous. Promis, nous ne demanderons pas chaque jour si la date est fixée.',
      'Mazal tov ! Que la réussite que nous vous connaissons au travail vous suive aussi à la maison.',
      'Quelle merveilleuse nouvelle pour commencer la matinée. Bonne chance et avec affection.' ] }
  ];

  var END_ASH = 'HaMakom yénahem etkhem betokh chear avelé Tsion viYrouchalayim';
  var END_SFA = 'Min hachamayim tenouhamou';
  var LOSS = { '': '', av: 'le décès de votre père', em: 'le décès de votre mère', ach: 'le décès de votre frère', achot: 'le décès de votre sœur', saba: 'le décès de votre grand-père', savta: 'le décès de votre grand-mère', zug: 'le décès de votre conjoint', karov: 'le décès d’un être cher' };

  function fill(t, g) {
    return t.replace(/\{([^|{}]*)\|([^|{}]*)\|([^|{}]*)\}/g, function (m, a, b, c) { return [a, b, c][g]; });
  }

  function find(data, id) {
    for (var i = 0; i < data.length; i++) if (data[i].id === id) return data[i];
    return data[0];
  }

  /* o: {group, i, name, gender 0/1/2, loss, end 'ash'|'ashx'|'sfa'|'none', sign, baby} */
  function compose(kind, o) {
    var data = kind === 'nichum' ? NICHUM : kind === 'ben' ? BEN : ERUSIN;
    var list = find(data, o.group).list;
    var body = fill(list[((o.i || 0) % list.length + list.length) % list.length], o.gender === undefined ? 2 : o.gender);
    var name = (o.name || '').trim(), sign = (o.sign || '').trim(), baby = (o.baby || '').trim();
    var out = [];
    if (name) out.push(name + ',');
    if (kind === 'nichum' && LOSS[o.loss]) out.push('C’est avec une grande peine que j’ai appris ' + LOSS[o.loss] + '.');
    out.push(body);
    if (kind === 'ben' && baby) out.push('Et que ' + baby + ' grandisse pour la fierté de la famille.');
    if (kind === 'nichum') {
      if (o.end === 'sfa') out.push(END_SFA + '.');
      else if (o.end === 'ashx') out.push(END_ASH + ' Velo tossifou ledaava od (et que vous ne connaissiez plus de peine).');
      else if (o.end !== 'none') out.push(END_ASH + '.');
    }
    if (sign) out.push((kind === 'nichum' ? 'De tout cœur avec vous, ' : 'Avec affection, ') + sign);
    return out.join('\n');
  }

  var api = { NICHUM: NICHUM, BEN: BEN, ERUSIN: ERUSIN, END_ASH: END_ASH, END_SFA: END_SFA, fill: fill, compose: compose };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.gal47c = api;

  var doc = root.document;

  function copy(text, btn) {
    var old = btn.textContent;
    function done(ok) {
      btn.textContent = ok ? 'Copié ✓' : 'Sélectionnez et copiez à la main';
      root.setTimeout(function () { btn.textContent = old; }, 1800);
    }
    function legacy() {
      var ta = doc.createElement('textarea'), ok = false;
      ta.value = text;
      doc.body.appendChild(ta);
      ta.select();
      try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
      doc.body.removeChild(ta);
      done(ok);
    }
    if (root.navigator.clipboard && root.navigator.clipboard.writeText) {
      root.navigator.clipboard.writeText(text).then(function () { done(true); }, legacy);
    } else legacy();
  }

  function init(box) {
    var kind = box.getAttribute('data-g47');
    var out = box.querySelector('[data-g47-out]');
    if (!out) return;
    var wa = box.querySelector('[data-g47-wa]');
    var i = 0;
    function val(n, d) {
      var el = box.querySelector('[data-g47-' + n + ']');
      return el ? el.value : d;
    }
    function render() {
      var text = compose(kind, {
        group: val('group'), i: i, name: val('name', ''), gender: Number(val('gender', 2)), loss: val('loss', ''),
        end: val('end'), sign: val('sign', ''), baby: val('baby', '')
      });
      out.textContent = text;
      wa.href = 'https://wa.me/?text=' + encodeURIComponent(text);
    }
    box.addEventListener('input', function () { render(); });
    box.addEventListener('change', function (e) {
      if (e.target.hasAttribute('data-g47-group')) i = 0;
      render();
    });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g47-next')) { i++; render(); }
      if (b.hasAttribute('data-g47-copy')) copy(out.textContent, b);
    });
    render();
  }

  Array.prototype.forEach.call(doc.querySelectorAll('[data-g47="nichum"],[data-g47="ben"],[data-g47="erusin"]'), init);
  doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-g47-item]');
    if (b) copy(b.parentNode.querySelector('[data-g47-text]').textContent, b);
  });
})(typeof window !== 'undefined' ? window : this);
