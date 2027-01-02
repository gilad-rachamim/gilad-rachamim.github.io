/* גל 49, קבוצה c: מזוזה, טבילת כלים, ברקים ורעמים. */
(function (root) {
  'use strict';
  var OPEN = 'בָּרוּךְ אַתָּה יי אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם ';
  var B = {
    mezuza: OPEN + 'אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ לִקְבֹּעַ מְזוּזָה',
    kli: OPEN + 'אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל טְבִילַת כְּלִי',
    kelim: OPEN + 'אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל טְבִילַת כֵּלִים',
    barak: OPEN + 'עוֹשֶׂה מַעֲשֵׂה בְרֵאשִׁית',
    raam: OPEN + 'שֶׁכֹּחוֹ וּגְבוּרָתוֹ מָלֵא עוֹלָם'
  };
  /* [מפתח, שם, פסק, הסבר] */
  var ROOMS = [
    ['salon', 'Salon, chambre à coucher, chambre d’enfants', 'Obligatoire, avec bénédiction', 'Pièce d’habitation obligatoire, y compris une pièce où l’on dort (Choulhan Aroukh, Yoré Déa 286, 2, glose).'],
    ['machsan', 'Réserve à l’intérieur de la maison', 'Obligatoire', 'La grange à paille et le bûcher sont soumis à l’obligation (ibid. 286, 2). Pour une très petite taille, demandez à un rav.'],
    ['sherutim', 'Toilettes ou salle de bains', 'Dispensé', 'Elles ne sont pas faites pour une résidence honorable (ibid. 286, 4).'],
    ['nodelet', 'Ouverture sans porte', 'Obligatoire, selon certains dispensée', 'Quand il y a deux montants et un linteau. À cause de cette divergence, demandez à un rav s’il faut réciter (ibid. 286, 15).'],
    ['nomashkof', 'Ouverture sans linteau ou avec un seul côté', 'Dispensé', 'Pas d’obligation sans deux montants et un linteau (ibid. 287, 1). Les arches et les colonnes demandent un examen.'],
    ['schirut', 'Appartement loué en Israël', 'Obligatoire immédiatement', 'Le locataire en Israël y est tenu aussitôt, au titre du peuplement de la terre d’Israël (ibid. 286, 22).'],
    ['mirpeset', 'Balcon, cour, escaliers, parking', 'Demandez à un rav', 'Dépend de la structure, du plafond et de l’usage.']
  ];
  var KELIM = [
    ['metal', 'Ustensiles en métal (inox, aluminium, argent)', 'bless', 'Les ustensiles de repas en métal doivent être immergés (Choulhan Aroukh, Yoré Déa 120, 1).'],
    ['glass', 'Ustensiles en verre', 'bless', 'Le verre est mentionné dans le Choulhan Aroukh avec le métal (120, 1).'],
    ['pirex', 'Verre résistant à la chaleur', 'bless', 'Sa règle est celle du verre.'],
    ['glazed', 'Terre cuite émaillée, céramique ou porcelaine', 'none', 'Selon le Rav Azriel, la céramique et la porcelaine ne demandent pas d’immersion. Un ustensile en terre cuite enduit n’y est pas obligé, et certains sont stricts et immergent sans bénédiction.'],
    ['lead', 'Ustensile revêtu de plomb à l’intérieur', 'nobless', 'Glose : on immerge sans bénédiction, et tel est l’usage (120, 1).'],
    ['wood', 'Bois', 'none', 'Un ustensile en bois ne demande pas d’immersion (Rambam, Maakhalot Assourot 17, 6).'],
    ['stone', 'Pierre ou marbre', 'none', 'Les ustensiles en pierre ne demandent pas d’immersion (ibid.).'],
    ['clay', 'Terre cuite non émaillée', 'none', 'Pas d’obligation (Rambam, Maakhalot Assourot 17, 6). Selon le Rav Azriel, la terre cuite ordinaire ne demande pas d’immersion, et certains sont stricts et immergent sans bénédiction.'],
    ['plastic', 'Plastique, silicone, mélamine', 'none', 'Ils ne font pas partie des matériaux mentionnés, et l’usage est de les dispenser. Certains immergent sans bénédiction.'],
    ['disposable', 'Moule jetable en aluminium', 'ask', 'Rav Azriel : il est difficile d’être indulgent, et il vaut mieux acheter des moules portant un tampon de cacherout. Il existe d’autres avis, demandez à un rav.'],
    ['electric', 'Appareil électrique avec surface en métal ou en verre', 'odita', 'Selon le Rav Azriel, un appareil électrique qui cuit ou touche les aliments doit être immergé. Quand l’eau risque de l’abîmer, on peut faire un simple kinyan odita : déclarer devant deux témoins qu’il appartient à un non-Juif précis, puis l’utiliser comme un ustensile emprunté.'],
    ['tripod', 'Trépied ou support de casserole sans contact avec les aliments', 'none', 'Ne demande pas d’immersion (120, 4).'],
    ['knife', 'Couteau de chehita', 'nobless', 'Il y a divergence, et il est bon d’immerger sans bénédiction (120, 5, glose).'],
    ['borrow', 'Ustensile emprunté ou loué à un non-Juif', 'none', 'Ne demande pas d’immersion (120, 8). Si un Juif l’a acheté puis prêté, il faut l’immerger.'],
    ['jew', 'Ustensile fabriqué par un Juif pour lui-même avec des matériaux juifs', 'none', 'L’obligation porte sur un ustensile venant d’un non-Juif (120, 10).']
  ];
  var VERDICT = { bless: 'Immersion avec bénédiction', nobless: 'Immersion sans bénédiction', none: 'Pas d’immersion nécessaire', ask: 'Question à un rav', odita: 'Un simple kinyan odita est possible à la place de l’immersion, quand l’eau risque d’abîmer l’appareil' };

  function find(list, k) { return list.filter(function (x) { return x[0] === k; })[0] || list[0]; }
  function room(k) { var r = find(ROOMS, k); return { verdict: r[2], why: r[3] }; }
  /* גובה המשקוף ואורך בית המזוזה בסנטימטרים; טפח בערך 8 ס"מ */
  function height(door, len) {
    door = Number(door); len = Number(len);
    if (!(door >= 100 && door <= 600) || !(len > 0 && len <= 60)) return { ok: false, text: 'Saisissez une hauteur d’ouverture entre 100 et 600 cm et une longueur de boîtier jusqu’à 60 cm.' };
    var low = Math.ceil(door * 2 / 3), high = Math.floor(door - 8), last = high - len;
    if (last < low) return { ok: false, low: low, high: high, text: 'Le boîtier est trop long pour le tiers supérieur d’une telle ouverture. Choisissez un boîtier plus court ou demandez à un rav.' };
    return { ok: true, low: low, high: high, text: 'Bas du boîtier : à une hauteur de' + low + ' cm du sol ou un peu plus. Haut : pas au-delà de' + high + ' cm.' };
  }
  function kli(k, count) {
    var r = find(KELIM, k), n = Number(count) || 1;
    var out = { code: r[2], verdict: VERDICT[r[2]], why: r[3], blessing: r[2] === 'bless' ? (n > 1 ? B.kelim : B.kli) : '' };
    return out;
  }
  /* what: barak | raam | both ; late: עבר יותר מכדי דיבור ; again: כבר ברכתם ; cleared: השמים התבהרו מאז */
  function storm(what, late, again, cleared) {
    if (late) return { blessing: '', text: 'Plus de temps que le « kedé dibour » s’est écoulé : ne récitez pas maintenant. Attendez le prochain éclair ou tonnerre.' };
    if (again && !cleared) return { blessing: '', text: 'Vous avez déjà récité et les nuages ne se sont pas dissipés : la première bénédiction acquitte, on ne récite pas de nouveau.' };
    if (what === 'raam') return { blessing: B.raam, text: 'Sur le tonnerre, on a l’habitude de dire « chéko’ho ouguevourato malé olam ».' };
    if (what === 'both') return { blessing: B.barak, text: 'Éclair et tonnerre ensemble : une seule bénédiction, « ossé maassé beréchit », pour les deux.' };
    return { blessing: B.barak, text: 'Sur l’éclair, on a l’habitude de dire « ossé maassé beréchit ».' };
  }
  function distance(sec) {
    sec = Number(sec);
    if (!(sec >= 0 && sec <= 120)) return 'Saisissez un nombre de secondes entre 0 et 120.';
    var km = sec * 343 / 1000;
    return 'L’éclair était à environ' + km.toFixed(1) + ' km.' + (sec <= 30 ? ' C’est proche : mettez-vous à l’abri dans un bâtiment.' : '');
  }

  var api = { B: B, ROOMS: ROOMS, KELIM: KELIM, VERDICT: VERDICT, room: room, height: height, kli: kli, storm: storm, distance: distance };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (!root.document) return;

  function $(el, s) { return el.querySelector('[data-g49-' + s + ']'); }
  function copy(text, note) {
    function done() { note.textContent = 'Le texte a été copié.'; }
    function fail() { note.textContent = 'Sélectionnez le texte et copiez-le à la main.'; }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, fail); else fail();
  }
  function share(text, note) {
    if (navigator.share) navigator.share({ text: text, url: location.href }).catch(function () {});
    else copy(text + '\n' + location.href, note);
  }
  function actions(el, get) {
    var note = $(el, 'msg');
    $(el, 'copy').addEventListener('click', function () { copy(get(), note); });
    $(el, 'share').addEventListener('click', function () { share(get(), note); });
  }
  function on(input, fn) { input.addEventListener('input', fn); input.addEventListener('change', fn); }

  function mezuza(el) {
    var sel = $(el, 'room'), door = $(el, 'door'), len = $(el, 'len');
    function draw() {
      var r = room(sel.value);
      $(el, 'verdict').textContent = r.verdict + '. ' + r.why;
      $(el, 'height').textContent = height(door.value, len.value).text;
    }
    [sel, door, len].forEach(function (x) { on(x, draw); });
    actions(el, function () { return B.mezuza; });
    draw();
  }
  function tvila(el) {
    var sel = $(el, 'kli'), count = $(el, 'count'), cur = '';
    function draw() {
      var r = kli(sel.value, count.value);
      cur = r.blessing;
      $(el, 'verdict').textContent = r.verdict + '. ' + r.why;
      $(el, 'bless').textContent = cur || (r.code === 'odita' ? 'Avec le kinyan odita, il n’y a pas de bénédiction.' : r.code === 'nobless' ? 'On immerge sans bénédiction.' : r.code === 'none' ? 'Pas de bénédiction.' : 'Vérifiez d’abord, puis récitez selon la réponse reçue.');
    }
    [sel, count].forEach(function (x) { on(x, draw); });
    actions(el, function () { return cur || $(el, 'verdict').textContent; });
    draw();
  }
  function storms(el) {
    var what = 'barak', nusach = 'with', late = $(el, 'late'), again = $(el, 'again'), cleared = $(el, 'cleared'), cur = '';
    var btns = el.querySelectorAll('[data-g49-what]');
    function draw() {
      var r = storm(what, late.checked, again.checked, cleared.checked);
      cur = nusach === 'marokko' ? r.blessing.replace(OPEN, 'בָּרוּךְ ') : r.blessing;
      $(el, 'verdict').textContent = r.text;
      $(el, 'bless').textContent = cur || 'Pas de bénédiction pour le moment.';
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        what = b.getAttribute('data-g49-what');
        btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        draw();
      });
    });
    var nb = el.querySelectorAll('[data-g49-nusach]');
    nb.forEach(function (b) {
      b.addEventListener('click', function () {
        nusach = b.getAttribute('data-g49-nusach');
        nb.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        draw();
      });
    });
    [late, again, cleared].forEach(function (x) { on(x, draw); });
    var sec = $(el, 'sec');
    on(sec, function () { $(el, 'dist').textContent = distance(sec.value); });
    actions(el, function () { return cur || $(el, 'verdict').textContent; });
    draw();
  }
  root.document.querySelectorAll('[data-g49="mezuza"]').forEach(mezuza);
  root.document.querySelectorAll('[data-g49="tvila"]').forEach(tvila);
  root.document.querySelectorAll('[data-g49="reamim"]').forEach(storms);
})(typeof window !== 'undefined' ? window : {});
