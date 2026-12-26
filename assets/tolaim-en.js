/* תולעים בחסה ובירקות. נוצר ע"י tools/gen_tolaim.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var CODES = {"v": "Check and clean", "h": "Very hard to clean. Prefer insect-free or frozen", "s": "A good rinse is enough", "l": "Just look. No special treatment needed", "q": "Ask a rabbi"};
  var ITEMS = [["Lettuce","lettuce lalik lettuces salanova romaine","v","Separate all the leaves and rinse them one by one under running water. Some are lenient to soak in soapy water and rinse again. Check each leaf in good light. Just looking without cleaning is not enough. Regular lettuce may be used, but supervised produce is preferable.","https://ravazriel.co.il/shela-16681.html","L"],["Insect-free supervised produce (Chasalat, Gush Katif)","supervised chasalat hasalat katif","s","Rinse well with water, because even insect-free produce can get small flies during packing. There is no obligation to buy supervised produce; it only saves work.","https://ravazriel.co.il/shela-13918.html",""],["Cabbage","","v","Cut and rinse the leaves one by one. If that is hard, cut the leaves, soak in soapy water and strain.","https://ravazriel.co.il/shela-29346.html","L"],["Cauliflower","","h","It is preferable to buy insect-free cauliflower or frozen cauliflower labeled as checked. With regular cauliflower: grate off a good part of the top layer, especially black spots, cut into small pieces, soak a few minutes in soapy water, strain, and repeat until the water comes out clean. It takes a lot of time.","https://ravazriel.co.il/shela-39570.html","L"],["Broccoli","broccoli brocoli","h","It is preferable to buy insect-free broccoli or frozen broccoli labeled as checked. Regular broccoli: rinse, grate off a good part of the top layer of the florets, cut into small pieces, soak in soapy water a few minutes and strain, until the water comes out clean.","https://ravazriel.co.il/shela-31472.html","L"],["Frozen cauliflower and broccoli","cauliflower broccoli sunfrost","s","You can buy Sunfrost frozen cauliflower and broccoli, even the regular ones. Another brand: make sure it says the product is insect-free or has been checked.","https://ravazriel.co.il/t-04.07.07.html#q32968","F"],["Strawberries","strawberry strawberries","v","Remove the top, rinse under running water and rub the body of the fruit well with your hand or finger. There is no problem eating strawberries when cleaned properly.","https://ravazriel.co.il/t-04.07.09.html#q32047",""],["Strawberries in a shake or ground","shake smoothie strawberry strawberries ground blended","v","Check and clean them before blending, just as before eating.","https://ravazriel.co.il/t-04.07.09.html#q17271",""],["Artichoke","artichokes","v","For artichoke heads: separate the leaves. A whole artichoke: choose closed ones, soak in water with vinegar or soap and squeeze, again and again until nothing comes out. While eating, check the leaf tips.","https://ravazriel.co.il/shela-60.html",""],["Swiss chard and beet greens","chard beet greens","v","Separate the leaves, rinse them one by one under running water, check each leaf against the light, cut and soak in soapy water for about five minutes. You may eat it without supervision too, you just need to put in more effort.","https://ravazriel.co.il/t-04.07.04.html#q13915","L"],["Spinach","","v","It is not obligatory in mehadrin kashrut. Clean thoroughly. If that is hard, buy from a good company.","https://ravazriel.co.il/shela-15293.html","L"],["Coriander","","v","Rinse each leaf well under running water. Regular produce is also fine, you just need more effort.","https://ravazriel.co.il/t-04.07.04.html#q44742","L"],["Parsley and dill","parsley dill","v","Check each leaf even when the leaves are small, and clean well. Just looking is not enough.","https://ravazriel.co.il/shela-21082.html","L"],["Celery","","v","Open the stalk and look inside, because insects can hide deep inside and do not come off with washing.","https://ravazriel.co.il/t-04.07.01.html#q38896","L"],["Mint, lemon verbena and sheba for tea","mint lemon verbena louisa sheba tea leaves","v","Rinse and check leaf by leaf. You can also strain the tea through a fine strainer (like teabag mesh).","https://ravazriel.co.il/t-04.07.01.html#q42373",""],["Tea in a teabag","teabag bag tea","l","A teabag and fine mesh do not let insects through, so there is no need to sort.","https://ravazriel.co.il/shela-9650.html",""],["Leek","","v","Separate the leaves and rinse well.","https://ravazriel.co.il/t-04.07.04.html#q45669",""],["Kohlrabi","","l","The rabbi has not heard that kohlrabi is among the insect-infested vegetables.","https://ravazriel.co.il/t-04.07.08.html#q7957",""],["Corn (on the cob)","corn cob cobs maize","v","Cut off the ends (or cut the cob in two). If the kernels look good, not faded or pierced, rinse and eat.","https://ravazriel.co.il/t-04.07.08.html#q37133",""],["Rice","","v","Spread on a white surface and look for insects and worms. White webs joining grains are a sign of infestation. Black dots are not insects.","https://ravazriel.co.il/t-01.08.08.html#q28954",""],["Lentils","lentil","v","Lentils really need checking, and looking at the package is not enough. How to check: ask a rabbi.","https://ravazriel.co.il/shela-43148.html",""],["White beans and legumes","beans legumes","l","With many legumes it is enough to see that the package is not infested. There is no need to buy \"insect-free\". Lentils are truly checked.","https://ravazriel.co.il/t-04.07.04.html#q31957",""],["Flour","flour wheat","l","Today store flour is presumed clean, and sifting is not obligatory. If you see insects, sift and you may use it.","https://ravazriel.co.il/t-04.07.10.html#q44193",""],["Semolina","","l","Make sure the bag is whole and there are no webs inside.","https://ravazriel.co.il/shela-38808.html",""],["Oats","oatmeal quaker oats","l","Check that the package is whole and there are no insects. No need to sift.","https://ravazriel.co.il/t-05.09.03.08.html#q35791",""],["Granola","","v","Check by eye both the mixture and the grains themselves.","https://ravazriel.co.il/t-04.07.03.html#q6288",""],["Sunflower seeds","sunflower seed seeds nuts","v","Very infested, even without signs outside. Open every seed and check.","https://ravazriel.co.il/shela-871.html",""],["Cashews and pumpkin seeds","cashew cashews pumpkin seeds seed","l","No need to check unless there are suspicious outward signs.","https://ravazriel.co.il/shela-871.html",""],["Garlic","","l","Insects in the peels are very rare and there is no need to worry about them.","https://ravazriel.co.il/t-04.10.03.03.html#q31751",""],["Raisins","raisin","l","Under proper storage there should be no insects. You can spread a handful on a light surface and look.","https://ravazriel.co.il/t-04.07.10.html#q39505",""],["Dried fruit","dried fruits apricot prune apricots prunes","v","Rinse in hot water and look with your eyes. If you see no insects, there is no concern.","https://ravazriel.co.il/shela-3912.html",""],["Dried figs","figs fig dried","v","You may eat them, and check well with your eyes.","https://ravazriel.co.il/t-04.07.10.html#q17172",""],["Dates","date medjool medjoul","v","It appears there is an obligation to check dates.","https://ravazriel.co.il/shela-16606.html",""],["Mushrooms","mushroom","q","Some mushrooms are very highly infested and need checking. Which mushroom and how: ask a rabbi.","https://ravazriel.co.il/t-04.07.08.html#q38131",""],["Olives","olive","q","The rabbi does not know the level of infestation in olives. If it is high, they certainly must be checked.","https://ravazriel.co.il/shela-38722.html",""],["Grape leaves","grape vine leaves","q","The rabbi said he is not expert in the infestation of grape leaves.","https://ravazriel.co.il/t-04.07.04.html#q8425",""],["Asparagus","","q","The rabbi said he does not know the product well enough.","https://ravazriel.co.il/t-04.07.08.html#q27671",""],["Fish (the Anisakis worm)","fish anisakis worm","q","The rabbi is not familiar with the topic.","https://ravazriel.co.il/t-04.07.11.html#q30640",""]];
  function norm(s) {
    return String(s || '').toLowerCase().replace(/[\u0591-\u05C7'"׳״?!.,()-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var FILLER = ['how', 'what', 'does', 'need', 'is', 'of', 'to', 'with', 'or', 'before', 'eating', 'eat', 'can', 'i', 'law', 'cleaning', 'clean', 'wash', 'washing', 'check', 'checking', 'checked', 'inspection', 'rinse', 'rinsing', 'rinsed', 'washed', 'kashering', 'kasher', 'kashered', 'bugs', 'bug', 'wormy', 'insects', 'insect', 'worms', 'vegetable', 'vegetables', 'fruit', 'fresh', 'fruits', 'produce', 'freshly', 'raw', 'regular', 'ordinary', 'normal', 'market', 'bought', 'leaf', 'leaves', 'store', 'shabbat', 'pesach', 'passover', 'head', 'white', 'red', 'purple'];
  var NEED = { 'Cashews and pumpkin seeds': ['cashew', 'pumpkin', 'seeds'] };
  var FROZEN = ['frozen', 'freeze', 'frozens', 'deepfrozen'];
  var SUPER = ['chasalat', 'supervised', 'hasalat', 'supervision', 'katif', 'gush', 'mehadrin', 'certified', 'insectfree', 'bugfree'];
  function forms(w) {
    var f = [w];
    if (w.length > 3 && 'בהוכשל'.indexOf(w.charAt(0)) >= 0) f.push(w.slice(1));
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
    var all = norm(q).split(' ').filter(function (w) { return w.length > 1 && ['how','to','do','you','an','the','in','on','of','for','my','is','are','it','and','or','with','from','what','does','need','free'].indexOf(w) < 0; });
    var frozen = all.some(function (w) { return inList(w, FROZEN); });
    var sup = all.some(function (w) { return inList(w, SUPER); });
    var ws = all.filter(function (w) {
      return !inList(w, FILLER) && !inList(w, FROZEN) && !inList(w, SUPER) && w !== 'without';
    });
    var supItem = ITEMS.filter(function (it) { return it[5] === '' && it[0].indexOf('supervised') >= 0; })[0];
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
    p.appendChild(el('strong', '', 'According to Rav Shaul Azriel')); p.appendChild(doc.createTextNode(' · ')); p.appendChild(link(it[4], 'His answer on this (in Hebrew)', 'gold'));
    c.appendChild(p);
    return c;
  }
  function ask(q) {
    var c = el('div', 'tv-item');
    c.appendChild(el('p', 'g49-out tv-q', 'Ask a rabbi'));
    c.appendChild(el('p', 'g49-note', 'We did not find a clear answer from the rabbi about "' + q + '". Try a shorter name (for example: lettuce, strawberries, flour), or ask a rabbi.'));
    var p = el('p', 'g49-note');
    p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('Hello Rabbi, how do I check for insects in' + q + '?'), 'Ask the rabbi on WhatsApp', 'g49-b g49-main'));
    c.appendChild(p);
    return c;
  }
  function draw() {
    var q = norm(input.value), list = q ? find(q) : [];
    res.textContent = ''; msg.textContent = ''; text = '';
    if (q && !list.length) res.appendChild(ask(q));
    list.forEach(function (it) { res.appendChild(card(it)); });
    if (list[0]) text = list[0][0] + ': ' + CODES[list[0][2]] + '. ' + list[0][3] + '\n(According to Rabbi Shaul Azriel) https://hakelim.com/kodesh/tolaim/';
    $('btns').hidden = !list[0];
  }
  input.addEventListener('input', draw);
  box.querySelectorAll('[data-to-pick]').forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-to-pick'); draw(); });
  });
  $('copy').addEventListener('click', function () {
    root.navigator.clipboard.writeText(text).then(function () { msg.textContent = 'Copied'; }, function () { msg.textContent = 'We could not copy. Select the text and copy it manually.'; });
  });
  $('share').addEventListener('click', function () {
    if (root.navigator.share) root.navigator.share({ text: text }).catch(function () {});
    else root.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });
  draw();
})(typeof window !== 'undefined' ? window : {});
