/* איך מכשירים: כותבים שם של מכשיר. נוצר ע"י tools/gen_hechsher.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var CODES = {"clean": "Un bon nettoyage suffit", "heat": "Possible : on nettoie et on chauffe fort", "boil": "Possible : on nettoie et on fait bouillir de l’eau", "hag": "Il faut la hagala", "flame": "Liboun à la flamme", "no": "Impossible à cacheriser", "dep": "Cela dépend. Lisez le détail"};
  var ITEMS = [["Four non cacher ou d’occasion","four taref cuisson","heat","Nettoyez soigneusement, plaques comprises, puis faites fonctionner à haute température environ une heure avec les plaques.","https://ravazriel.co.il/t-04.04.03.html#q27176"],["Four entre carné et lacté","four carné lacté carne lacte bassari halavi viande lait","heat","Inutile d’attendre 24 heures. Nettoyez l’enceinte, changez de plaques et faites fonctionner à vide environ une demi-heure.","https://ravazriel.co.il/shela-39808.html"],["Four à pyrolyse","four pyrolyse autonettoyant autonettoyage","heat","L’autonettoyage constitue une bonne cacherisation. Après un bon nettoyage, le programme court peut aussi suffire.","https://ravazriel.co.il/shela-45378.html"],["Plaques et grille de four","plaque plaques grille four cuisson lèchefrite lechefrite taref","heat","Nettoyez soigneusement et mettez au four propre à haute température. Pas besoin de liboun.","https://ravazriel.co.il/t-04.02.01.01.html#q44935"],["Plaque émaillée","émail email émaillée emaillee plaque revêtue","dep","Un ustensile en métal émaillé peut être cacherisé. En terre cuite émaillée : non.","https://ravazriel.co.il/t-04.05.03.html#q43699"],["Micro-ondes","micro ondes microondes micro-ondes taref carné lacté bassari halavi","clean","Nettoyez soigneusement l’enceinte et le plateau, et cela suffit. On peut aussi y faire bouillir un verre d’eau avec un peu de savon.","https://ravazriel.co.il/t-04.02.01.06.html#q44552"],["Micro-ondes avec gril","micro ondes microondes gril grill","heat","Nettoyez soigneusement et faites fonctionner à vide en mode gril.","https://ravazriel.co.il/t-04.02.01.07.html#q43647"],["Plateau de micro-ondes","plateau micro ondes microondes tournant verre","clean","Le plateau est en verre : un rinçage suffit.","https://ravazriel.co.il/t-04.02.01.05.html#q43815"],["Grille-pain et mini-four","grille pain toaster mini four","dep","Seulement si l’on peut le nettoyer entièrement, tous les trous compris, puis on le fait fonctionner à vide. Le plus souvent, c’est impossible. Pour Pessah : on ne cacherise pas un grille-pain, on le nettoie et on le range.","https://ravazriel.co.il/shela-43558.html"],["Cuisinière à gaz et supports","cuisinière cuisiniere gaz plaques support supports brûleur bruleur","clean","Un bon nettoyage suffit. Celui qui veut être rigoureux versera de l’eau chaude sur les supports. Sans liboun.","https://ravazriel.co.il/shela-43758.html"],["Plaques à induction et électriques","plaques induction électrique electrique électriques vitrocéramique vitroceramique","clean","Nettoyez soigneusement à l’eau et au savon, cela suffit.","https://ravazriel.co.il/t-05.09.02.03.html#q43687"],["Évier","évier evier inox faïence faience","clean","Un bon nettoyage suffit. Celui qui veut être rigoureux versera de l’eau bouillante sur le fond.","https://ravazriel.co.il/shela-43621.html"],["Plan de travail","plan travail granit marbre surface cuisine","clean","Nettoyez. Si vous pouvez verser de l’eau bouillante, c’est très bien ; sinon, ce n’est pas un empêchement. Inutile d’attendre 24 heures.","https://ravazriel.co.il/t-05.09.02.06.html#q44471"],["Table","table bois repas","clean","Nettoyez soigneusement. Si vous pouvez verser de l’eau bouillante, c’est très bien.","https://ravazriel.co.il/t-05.09.02.03.html#q43826"],["Réfrigérateur et congélateur","réfrigérateur refrigerateur frigo congélateur congelateur","clean","Un nettoyage à fond, qu’il ne reste pas de hametz, même collé. C’est tout.","https://ravazriel.co.il/t-04.10.01.01.html#q40160"],["Lave-vaisselle","lave vaisselle","heat","Nettoyez soigneusement, filtre compris, et faites fonctionner à vide à la température la plus élevée. Le lave-vaisselle ne remplace pas la hagala des ustensiles.","https://ravazriel.co.il/t-05.09.02.09.html#q43909"],["Plata de Chabbat","plata plaque chauffante chabbat shabbat","clean","Nettoyez soigneusement et couvrez de papier aluminium.","https://ravazriel.co.il/shela-43748.html"],["Samovar électrique (meiham)","samovar meiham meham chabbat shabbat","clean","Il suffit de nettoyer. Si l’on pose dessus du pain ou du hametz directement, demandez à votre rav : le couvercle obéit à une autre règle.","https://ravazriel.co.il/t-05.09.02.03.html#q43814"],["Bouilloire électrique","bouilloire eau électrique electrique","boil","Nettoyez l’extérieur, remplissez d’eau un peu au-dessus de la ligne habituelle et faites bouillir.","https://ravazriel.co.il/shela-9728.html"],["Machine à café à capsules","machine café cafe capsules capsule expresso nespresso","clean","Nettoyez et faites fonctionner sans capsule.","https://ravazriel.co.il/t-04.04.09.html#q44066"],["Machine à café à broyeur","machine café cafe broyeur grains moulin","clean","Si l’on n’a utilisé que du café noir et du lait ordinaire, un bon nettoyage suffit.","https://ravazriel.co.il/t-04.04.09.html#q43911"],["Mixeur et robot de cuisine","mixeur blender robot plongeant ninja lames couteaux","dep","Les lames exigent la hagala ; pour les autres pièces, un nettoyage suffit. Après des boissons lactées froides, pour un milk-shake parvé, il suffit de nettoyer.","https://ravazriel.co.il/shela-43836.html"],["Batteur et cuve de pétrin","batteur pétrin petrin cuve pâte pate levée","dep","L’appareil : bon nettoyage, fentes comprises. Une cuve où l’on fait lever la pâte : hagala.","https://ravazriel.co.il/t-04.04.09.html#q36410"],["Gril Ninja","gril grill ninja","heat","Nettoyez soigneusement et faites fonctionner à haute température.","https://ravazriel.co.il/t-04.04.09.html#q32579"],["Barbecue à gaz","barbecue gaz gril","heat","Nettoyez soigneusement la grille et le couvercle et faites fonctionner couvercle fermé à haute température.","https://ravazriel.co.il/t-05.09.02.08.html#q46449"],["Grille de barbecue à charbon","grille barbecue charbon grillade","flame","Retirez la grosse saleté et mettez la grille dans les flammes jusqu’à ce qu’elle soit vraiment brûlante.","https://ravazriel.co.il/shela-41750.html"],["Casserole (hagala)","casserole casseroles marmite hagala métal metal inox aluminium","hag","Plongez dans une marmite d’eau bouillonnante sur le feu. Remplir la casserole d’eau bouillante ne sert à rien.","https://ravazriel.co.il/shela-12195.html"],["Autocuiseur","autocuiseur cocotte minute pression","hag","Même règle que toute casserole ordinaire : hagala.","https://ravazriel.co.il/t-04.04.10.html#q40165"],["Couverts","couverts couvert fourchette cuillère cuillere louche couteau","hag","Hagala. Même les couverts à moitié en plastique.","https://ravazriel.co.il/t-04.04.12.html#q43822"],["Poêle en Téflon","poêle poele téflon teflon casserole revêtement","hag","Hagala. Pas besoin de liboun.","https://ravazriel.co.il/shela-44060.html"],["Poêle en fonte","poêle poele fonte casserole fer","hag","Nettoyez soigneusement, suie comprise, puis faites la hagala dans un récipient.","https://ravazriel.co.il/t-04.04.01.html#q35551"],["Ustensiles en verre","verre verres assiette assiettes bol corelle","clean","Pas de cacherisation nécessaire, un nettoyage suffit. Les assiettes à décors en relief, selon le Rav, exigent la hagala.","https://ravazriel.co.il/t-04.04.11.html#q39780"],["Pyrex","pyrex plat verre","clean","Le Pyrex, c’est du verre : un bon lavage.","https://ravazriel.co.il/shela-4996.html"],["Ustensiles en plastique et silicone","plastique silicone boîte boite boîtes bol moule","hag","On peut cacheriser par hagala, à condition qu’il n’y ait pas de rainures profondes. Pour un grand récipient, l’irouy ne sert à rien.","https://ravazriel.co.il/t-05.09.02.11.html#q12900"],["Planche à découper","planche découper decouper bois plastique","clean","Nettoyez soigneusement. S’il y a des rainures impossibles à nettoyer, on ne l’utilise pas.","https://ravazriel.co.il/t-04.02.04.03.html#q43965"],["Cuillère en bois","cuillère cuillere bois spatule","hag","Hagala. S’il y a des fissures impossibles à nettoyer, elle ne peut être cacherisée.","https://ravazriel.co.il/shela-39241.html"],["Ustensile en terre cuite","terre cuite argile émaillée","no","Les Sages ont décrété qu’on ne peut cacheriser un ustensile en terre cuite, même au four de potier.","https://ravazriel.co.il/t-04.05.05.html#q44897"],["Céramique","céramique ceramique assiette tasse mug","no","Impossible à cacheriser. On peut y manger des aliments qui ne sont pas chauds.","https://ravazriel.co.il/t-04.04.11.html#q41702"],["Porcelaine et faïence","porcelaine faïence faience assiette verre","no","Même statut que la terre cuite. La faïence dans laquelle on chauffe de la nourriture ne peut être cacherisée.","https://ravazriel.co.il/t-04.05.03.html#q46145"]];
  function norm(s) {
    return String(s || '').replace(/[\u0591-\u05C7'"׳״?!.,()-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var GENERIC = ['verre', 'assiette', 'plaque', 'boîte', 'grille', 'bol', 'tasse', 'machine', 'ustensile'];
  var FILLER = ['comment', 'appareils', 'cacheriser', 'cacherisation', 'possible', 'pour', 'pessah', 'neuf', 'neuve', 'petit', 'grand', 'cuisine', 'je', 'il', 'quoi', 'règle', 'pas', 'cacher', 'mon'];
  var HARD = ['bois', 'plastique', 'silicone', 'céramique', 'terre', 'faïence', 'porcelaine', 'émail', 'verre'];
  var STOP = ['de', 'avec', 'le', 'ustensiles', 'est-ce', 'faut', 'ou', 'et'];
  function words(s) {
    return norm(s).split(' ').filter(function (w) { return w.length > 1 && STOP.indexOf(w) < 0; });
  }
  function hit(w, k) {
    if (w === k) return 3;
    if (w.length > 2 && 'הולמב'.indexOf(w.charAt(0)) >= 0 && w.slice(1) === k) return 3;
    return w.length > 2 && k.indexOf(w) === 0 ? 1 : 0;
  }
  function find(q) {
    var ws = words(q), out = [];
    ITEMS.forEach(function (it) {
      var keys = words(it[0] + ' ' + it[1]), score = 0, got = 0;
      var has = function (w) { return keys.some(function (k) { return hit(w, k); }); };
      ws.forEach(function (w) {
        var best = 0;
        keys.forEach(function (k) { best = Math.max(best, hit(w, k)); });
        if (best) { got++; score += best * (GENERIC.indexOf(w) < 0 ? 10 : 5); }
      });
      if (!got) return;
      /* חומר שהפריט לא עוסק בו, או מילה לא מוכרת: לא מנחשים */
      if (ws.some(function (w) { return !has(w) && (HARD.indexOf(w) >= 0 || (FILLER.indexOf(w) < 0 && GENERIC.indexOf(w) < 0)); })) return;
      if (norm(it[0]) === norm(q)) score += 100;
      if (got === ws.length) score += 15;
      if (words(it[0]).some(function (k) { return ws.some(function (w) { return hit(w, k) === 3; }); })) score += 4;
      out.push([score, it]);
    });
    out.sort(function (a, b) { return b[0] - a[0]; });
    var top = out.length ? out[0][0] : 0;
    return out.filter(function (x) { return x[0] >= top - 10; }).slice(0, 4).map(function (x) { return x[1]; });
  }
  if (typeof module !== 'undefined') module.exports = { find: find, ITEMS: ITEMS, CODES: CODES };
  if (!root.document) return;
  var doc = root.document, box = doc.querySelector('[data-hechsher]');
  if (!box) return;
  function $(n) { return box.querySelector('[data-hk="' + n + '"]'); }
  var input = $('q'), res = $('res'), msg = $('msg'), text = '';
  function el(tag, cls, t) { var e = doc.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }
  function link(href, t, cls) { var a = el('a', cls, t); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function draw() {
    var q = norm(input.value), list = q ? find(q) : [];
    res.textContent = ''; msg.textContent = ''; text = '';
    if (q && !list.length) {
      var c = el('div', 'hk-item');
      c.appendChild(el('p', 'g49-out hk-q', 'Demandez à votre rav'));
      c.appendChild(el('p', 'g49-note', 'Nous n’avons pas trouvé de réponse claire du rav sur « ' + q + '". Essayez un nom plus court, ou demandez au Rav.'));
      var p = el('p', 'g49-note');
      p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('Bonjour Rav, comment cacheriser ' + q + '?'), 'Question au Rav sur WhatsApp', 'g49-b g49-main'));
      c.appendChild(p);
      res.appendChild(c);
    }
    list.forEach(function (it) {
      var c = el('div', 'hk-item');
      c.appendChild(el('p', 'hk-name', it[0]));
      c.appendChild(el('p', 'g49-out hk-' + it[2], CODES[it[2]]));
      c.appendChild(el('p', 'g49-note', it[3]));
      var p = el('p', 'g49-note');
      p.appendChild(el('strong', '', 'Selon le rav Shaoul Azriel')); p.appendChild(doc.createTextNode(' · ')); p.appendChild(link(it[4], 'Sa réponse sur ce point (en hébreu)', 'gold'));
      p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('Bonjour Rav, une question sur la cacherisation de ' + it[0] + ': '), 'Question au Rav', 'gold'));
      c.appendChild(p);
      res.appendChild(c);
    });
    var first = list[0];
    if (first) text = first[0] + ': ' + CODES[first[2]] + '. ' + first[3] + '\n(selon le Rav Shaul Azriel) https://hakelim.com/kodesh/hagalat-kelim/fr/';
    $('btns').hidden = !first;
  }
  input.addEventListener('input', draw);
  box.querySelectorAll('[data-hk-pick]').forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-hk-pick'); draw(); });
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
