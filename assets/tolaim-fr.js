/* תולעים בחסה ובירקות. נוצר ע"י tools/gen_tolaim.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var CODES = {"v": "Vérifier et nettoyer", "h": "Très difficile à nettoyer. Mieux vaut sans insectes ou surgelé", "s": "Un bon rinçage suffit", "l": "On regarde. Aucun traitement particulier", "q": "Demandez à un rav"};
  var ITEMS = [["Laitue","laitue laitues salade alik salanova","v","Séparez toutes les feuilles et rincez-les une à une sous l’eau courante. Certains permettent de tremper dans de l’eau savonneuse puis de rincer à nouveau. Examinez chaque feuille sous une lumière suffisante. Un simple coup d’œil sans nettoyage ne suffit pas. La laitue ordinaire est permise, mais un légume sous contrôle est préférable.","https://ravazriel.co.il/shela-16681.html","L"],["Légumes contrôlés anti-insectes (Hassalat, Goush Katif)","controle controles hassalat katif","s","Rincez bien à l’eau, car même sur un légume sans insectes des moucherons peuvent entrer pendant l’emballage. Acheter un légume sous contrôle n’est pas obligatoire, cela épargne seulement du travail.","https://ravazriel.co.il/shela-13918.html",""],["Chou","","v","Coupez et rincez les feuilles une à une. Si c’est difficile, coupez les feuilles, trempez-les dans de l’eau savonneuse et égouttez.","https://ravazriel.co.il/shela-29346.html","L"],["Chou-fleur","","h","Mieux vaut acheter du chou-fleur sans insectes, ou surgelé avec la mention qu’il a été vérifié. Pour un chou-fleur ordinaire : râpez une bonne partie de la couche supérieure, surtout les zones noires, coupez en petits morceaux, trempez quelques minutes dans de l’eau savonneuse, égouttez et recommencez jusqu’à ce que l’eau sorte propre. Cela prend beaucoup de temps.","https://ravazriel.co.il/shela-39570.html","L"],["Brocoli","brocolis broccoli","h","Mieux vaut acheter du brocoli sans insectes, ou surgelé avec la mention qu’il a été vérifié. Brocoli ordinaire : rincez, râpez une bonne partie de la couche supérieure des fleurettes, coupez en petits morceaux, trempez quelques minutes dans de l’eau savonneuse et égouttez, jusqu’à ce que l’eau sorte propre.","https://ravazriel.co.il/shela-31472.html","L"],["Chou-fleur et brocoli surgelés","chou fleur brocoli brocolis sunfrost","s","Vous pouvez acheter le chou-fleur et le brocoli surgelés Sunfrost, même ordinaires. Autre marque : vérifiez qu’il est écrit que le produit est sans insectes ou qu’il a été contrôlé.","https://ravazriel.co.il/t-04.07.07.html#q32968","F"],["Fraises","fraise fraisier","v","Retirez la queue, rincez sous l’eau courante et frottez bien le fruit avec la main ou le doigt. Bien nettoyées, les fraises se mangent sans problème.","https://ravazriel.co.il/t-04.07.09.html#q32047",""],["Fraises en smoothie ou mixées","smoothie fraise fraises mixe mixees","v","Vérifiez-les et nettoyez-les avant de mixer, exactement comme avant de les manger.","https://ravazriel.co.il/t-04.07.09.html#q17271",""],["Artichaut","artichauts","v","Cœurs en quartiers : séparez les feuilles. Artichaut entier : choisissez-le bien fermé, trempez-le dans de l’eau avec du vinaigre ou du savon et pressez, encore et encore, jusqu’à ce que plus rien ne sorte. En mangeant, vérifiez le bout des feuilles.","https://ravazriel.co.il/shela-60.html",""],["Blettes et feuilles de betterave","blette blettes betterave","v","Séparez les feuilles, rincez-les une à une sous l’eau courante, examinez chacune à la lumière, coupez-les et trempez-les environ cinq minutes dans de l’eau savonneuse. On peut en manger même sans contrôle, il faut seulement y consacrer plus d’effort.","https://ravazriel.co.il/t-04.07.04.html#q13915","L"],["Épinards","","v","Ce n’est pas obligatoire selon la cacherout méhadrine. Nettoyez à fond. Si c’est difficile, achetez une bonne marque.","https://ravazriel.co.il/shela-15293.html","L"],["Coriandre","","v","Rincez soigneusement, feuille par feuille, sous l’eau courante. La culture ordinaire convient aussi, il faut seulement y consacrer plus d’effort.","https://ravazriel.co.il/t-04.07.04.html#q44742","L"],["Persil et aneth","persil aneth","v","Vérifiez feuille par feuille, même les petites, et nettoyez bien. Un simple coup d’œil ne suffit pas.","https://ravazriel.co.il/shela-21082.html","L"],["Céleri","","v","Ouvrez la branche centrale et cherchez à l’intérieur, car des insectes peuvent se cacher au fond et ne partent pas au rinçage.","https://ravazriel.co.il/t-04.07.01.html#q38896","L"],["Menthe, verveine et sauge pour infusion","menthe verveine sauge the infusion feuilles","v","Rincez et vérifiez feuille par feuille. Vous pouvez aussi filtrer l’infusion avec une passoire fine (comme la maille d’un sachet).","https://ravazriel.co.il/t-04.07.01.html#q42373",""],["Thé en sachet","sachet the","l","Le sachet et la maille fine ne laissent pas passer les insectes, il n’est donc pas nécessaire de trier.","https://ravazriel.co.il/shela-9650.html",""],["Poireau","","v","Séparez les feuilles et rincez bien.","https://ravazriel.co.il/t-04.07.04.html#q45669",""],["Chou-rave","","l","Le rav n’a pas entendu dire que le chou-rave compte parmi les légumes infestés d’insectes.","https://ravazriel.co.il/t-04.07.08.html#q7957",""],["Maïs (épi)","mais epi epis","v","Coupez les extrémités (ou l’épi en deux). Si les grains ont bel aspect, ni ternes ni percés, rincez et mangez.","https://ravazriel.co.il/t-04.07.08.html#q37133",""],["Riz","","v","Étalez-le sur une surface blanche et cherchez insectes et vers. Des fils blancs qui collent les grains signalent une infestation. Les points noirs ne sont pas des insectes.","https://ravazriel.co.il/t-01.08.08.html#q28954",""],["Lentilles","lentille","v","Les lentilles exigent une vraie vérification, et regarder l’emballage ne suffit pas. Comment vérifier : demandez à un rav.","https://ravazriel.co.il/shela-43148.html",""],["Haricots blancs et légumineuses","haricot haricots legumineuses","l","Pour beaucoup de légumineuses, il suffit de voir que l’emballage n’est pas infesté. Inutile d’acheter « sans insectes ». Les lentilles se vérifient vraiment.","https://ravazriel.co.il/t-04.07.04.html#q31957",""],["Farine","farine ble","l","De nos jours, la farine du commerce est présumée propre et le tamisage n’est pas obligatoire. Si l’on voit des insectes, on tamise et on peut l’utiliser.","https://ravazriel.co.il/t-04.07.10.html#q44193",""],["Semoule","","l","Vérifiez que le sachet est intact et qu’il n’y a pas de fils à l’intérieur.","https://ravazriel.co.il/shela-38808.html",""],["Flocons d’avoine","avoine quaker","l","Vérifiez que l’emballage est intact et sans insectes. Inutile de tamiser.","https://ravazriel.co.il/t-05.09.03.08.html#q35791",""],["Granola","","v","Vérifiez à l’œil le mélange ainsi que les grains eux-mêmes.","https://ravazriel.co.il/t-04.07.03.html#q6288",""],["Graines de tournesol","tournesol graines pepites","v","Très infestées, même sans signe extérieur. Ouvrez chaque graine et vérifiez.","https://ravazriel.co.il/shela-871.html",""],["Noix de cajou et graines de courge","cajou courge graine graines","l","Pas besoin de vérification, sauf en présence de signes extérieurs suspects.","https://ravazriel.co.il/shela-871.html",""],["Ail","","l","Les insectes dans les peaux sont très rares et il n’y a pas lieu de s’en inquiéter.","https://ravazriel.co.il/t-04.10.03.03.html#q31751",""],["Raisins secs","raisin raisins","l","Dans de bonnes conditions de conservation, il ne devrait pas y avoir d’insectes. Vous pouvez en étaler un tas sur une surface claire et regarder.","https://ravazriel.co.il/t-04.07.10.html#q39505",""],["Fruits secs","secs sechees abricot abricots pruneau pruneaux","v","Rincez à l’eau chaude et regardez à l’œil. Si vous ne voyez pas d’insectes, il n’y a rien à craindre.","https://ravazriel.co.il/shela-3912.html",""],["Figues séchées","figue figues seches sechees","v","On peut les manger, et on les examine bien à l’œil.","https://ravazriel.co.il/t-04.07.10.html#q17172",""],["Dattes","datte medjool majhoul","v","Il semble que les dattes doivent être vérifiées.","https://ravazriel.co.il/shela-16606.html",""],["Champignons","champignon","q","Certains champignons sont très infestés et doivent être vérifiés. Lequel et comment : demandez à un rav.","https://ravazriel.co.il/t-04.07.08.html#q38131",""],["Olives","olive","q","Le rav ne connaît pas le niveau d’infestation des olives. S’il est élevé, il faut certainement vérifier.","https://ravazriel.co.il/shela-38722.html",""],["Feuilles de vigne","vigne","q","Le rav a dit qu’il ne connaît pas bien l’infestation des feuilles de vigne.","https://ravazriel.co.il/t-04.07.04.html#q8425",""],["Asperges","","q","Le rav a dit qu’il ne connaît pas suffisamment ce produit.","https://ravazriel.co.il/t-04.07.08.html#q27671",""],["Poissons (ver anisakis)","poisson poissons anisakis","q","Le rav ne connaît pas la question.","https://ravazriel.co.il/t-04.07.11.html#q30640",""]];
  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u0591-\u05C7'’«»"׳״?!.,()-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var FILLER = ['comment', 'que', 'est', 'faut', 'il', 'de', 'la', 'avec', 'ou', 'avant', 'manger', 'mange', 'peut', 'je', 'loi', 'nettoyer', 'nettoie', 'lavage', 'nettoyage', 'verifier', 'verifie', 'verification', 'controle', 'rincer', 'rince', 'rincage', 'laver', 'cacheriser', 'cacherisation', 'insectes', 'insecte', 'ver', 'vers', 'bestioles', 'parasites', 'legume', 'legumes', 'fruit', 'fruitier', 'frais', 'fraiche', 'fraiches', 'ordinaire', 'ordinaires', 'normal', 'normale', 'marche', 'boutique', 'feuille', 'feuilles', 'achete', 'achetee', 'chabbat', 'shabbat', 'pessah', 'tete', 'blanc', 'rouge', 'violet'];
  var NEED = { 'Noix de cajou et graines de courge': ['cajou', 'graine', 'graines'] };
  var FROZEN = ['surgele', 'surgelee', 'surgeles', 'surgelees'];
  var SUPER = ['hassalat', 'controle', 'controlee', 'controles', 'katif', 'goush', 'mehadrine', 'surveillance', 'propre', 'propres'];
  function forms(w) {
    var f = [w];
    if (w.length > 3 && ''.indexOf(w.charAt(0)) >= 0) f.push(w.slice(1));
    if (w.length > 4 && w.charAt(0) === 'מ' && w.charAt(1) === 'ה') f.push(w.slice(2));
    return f;
  }
  function inList(w, list) { return forms(w).some(function (x) { return list.indexOf(x) >= 0; }); }
  function keysOf(it) { return norm(it[0] + ' ' + it[1]).split(' '); }
  function match(ws, it) {
    var keys = keysOf(it), need = NEED[it[0]];
    if (need && !ws.some(function (w) { return inList(w, need); })) return false;
    return ws.every(function (w) { return inList(w, keys); });
  }
  function score(q, ws, it) {
    var name = norm(it[0]), first = name.split(' ')[0], s = 0;
    if (name === norm(q)) s += 100;
    ws.forEach(function (w) { if (inList(w, name.split(' '))) s += 10; if (inList(w, [first])) s += 5; });
    return s - name.split(' ').length;
  }
  function find(q) {
    var all = norm(q).split(' ').filter(function (w) { return w.length > 1 && ['le','les','la','un','une','des','du','de','au','aux','en','dans','sur','pour','mon','ma','mes','et','ou','avec','est','sont','on','que','quoi','comment','faut','il','je','ai','ne','pas','ce','cette','elle','se'].indexOf(w) < 0; });
    var frozen = all.some(function (w) { return inList(w, FROZEN); });
    var sup = all.some(function (w) { return inList(w, SUPER); });
    var ws = all.filter(function (w) {
      return !inList(w, FILLER) && !inList(w, FROZEN) && !inList(w, SUPER) && w !== 'sans';
    });
    var supItem = ITEMS.filter(function (it) { return it[5] === '' && it[0].indexOf('contrôlés') >= 0; })[0];
    if (sup && !frozen) {
      var ok = !ws.length || ITEMS.some(function (it) { return it[5] === 'L' && match(ws, it); });
      return ok ? [supItem] : [];
    }
    if (!ws.length) return [];
    var out = ITEMS.filter(function (it) { return it !== supItem && (it[5] === 'F') === frozen && match(ws, it); });
    out.sort(function (a, b) { return score(q, ws, b) - score(q, ws, a); });
    return out.slice(0, 3);
  }
  if (typeof module !== 'undefined') module.exports = { find: find, ITEMS: ITEMS, CODES: CODES };
  if (!root.document) return;
  var doc = root.document, box = doc.querySelector('[data-tolaim]');
  if (!box) return;
  function $(n) { return box.querySelector('[data-to="' + n + '"]'); }
  var input = $('q'), res = $('res'), msg = $('msg'), text = '';
  function el(tag, cls, t) { var e = doc.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }
  function link(href, t, cls) { var a = el('a', cls, t); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function card(it) {
    var c = el('div', 'tv-item');
    c.appendChild(el('p', 'tv-name', it[0]));
    c.appendChild(el('p', 'g49-out tv-' + it[2], CODES[it[2]]));
    c.appendChild(el('p', 'g49-note', it[3]));
    var p = el('p', 'g49-note');
    p.appendChild(el('strong', '', 'Selon le rav Shaoul Azriel')); p.appendChild(doc.createTextNode(' · ')); p.appendChild(link(it[4], 'Sa réponse sur ce point (en hébreu)', 'gold'));
    c.appendChild(p);
    return c;
  }
  function ask(q) {
    var c = el('div', 'tv-item');
    c.appendChild(el('p', 'g49-out tv-q', 'Demandez à un rav'));
    c.appendChild(el('p', 'g49-note', 'Nous n’avons pas trouvé de réponse claire du rav sur « ' + q + '". Essayez un nom plus court (par exemple : laitue, fraises, farine), ou demandez à un rav.'));
    var p = el('p', 'g49-note');
    p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('Bonjour Rav, comment vérifie-t-on les insectes dans ' + q + '?'), 'Poser la question au rav sur WhatsApp', 'g49-b g49-main'));
    c.appendChild(p);
    return c;
  }
  function draw() {
    var q = norm(input.value), list = q ? find(q) : [];
    res.textContent = ''; msg.textContent = ''; text = '';
    if (q && !list.length) res.appendChild(ask(q));
    list.forEach(function (it) { res.appendChild(card(it)); });
    if (list[0]) text = list[0][0] + ': ' + CODES[list[0][2]] + '. ' + list[0][3] + '\n(D’après le rav Shaoul Azriel) https://hakelim.com/kodesh/tolaim/fr/';
    $('btns').hidden = !list[0];
  }
  input.addEventListener('input', draw);
  box.querySelectorAll('[data-to-pick]').forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-to-pick'); draw(); });
  });
  $('copy').addEventListener('click', function () {
    root.navigator.clipboard.writeText(text).then(function () { msg.textContent = 'Copié'; }, function () { msg.textContent = 'La copie a échoué. Sélectionnez le texte et copiez-le à la main.'; });
  });
  $('share').addEventListener('click', function () {
    if (root.navigator.share) root.navigator.share({ text: text }).catch(function () {});
    else root.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });
  draw();
})(typeof window !== 'undefined' ? window : {});
