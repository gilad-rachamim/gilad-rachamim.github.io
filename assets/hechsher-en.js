/* איך מכשירים: כותבים שם של מכשיר. נוצר ע"י tools/gen_hechsher.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var CODES = {"clean": "A good cleaning is enough", "heat": "Possible: clean and heat strongly", "boil": "Possible: clean and boil water", "hag": "Needs hagalah", "flame": "Libun in a flame", "no": "Cannot be kashered", "dep": "It depends. Read the details"};
  var ITEMS = [["Non-kosher or second-hand oven","oven treif non-kosher baking","heat","Clean thoroughly, including the trays, and run on high heat for about an hour together with the trays.","https://ravazriel.co.il/t-04.04.03.html#q27176"],["Oven between meat and dairy","oven meat dairy between from to switch","heat","No need to wait 24 hours. Clean the oven cavity, change trays and run it empty for about half an hour.","https://ravazriel.co.il/shela-39808.html"],["Pyrolytic oven","pyrolytic oven self cleaning","heat","Self-cleaning is a good kashering. After a good cleaning the short program is also enough.","https://ravazriel.co.il/shela-45378.html"],["Oven trays and rack","tray trays rack oven baking pan treif","heat","Clean thoroughly and put into a clean oven on high heat. Libun is not needed.","https://ravazriel.co.il/t-04.02.01.01.html#q44935"],["Enamel tray","enamel tray coated","dep","An enamel-coated metal utensil can be kashered. A coated clay one cannot.","https://ravazriel.co.il/t-04.05.03.html#q43699"],["Microwave","microwave treif meat dairy","clean","Clean the cavity and surface thoroughly and that is enough. You can also boil a cup of water with a little soap inside.","https://ravazriel.co.il/t-04.02.01.06.html#q44552"],["Microwave with grill","microwave grill","heat","Clean thoroughly and run it empty on grill mode.","https://ravazriel.co.il/t-04.02.01.07.html#q43647"],["Microwave plate","plate microwave turntable rotating glass","clean","The plate is glass, so rinsing is enough.","https://ravazriel.co.il/t-04.02.01.05.html#q43815"],["Toaster and toaster oven","toaster oven sandwich press","dep","Only if it can be cleaned completely, including all the holes, and then run it empty. In most cases it is not possible. For Pesach: do not kasher a toaster; clean it and put it away.","https://ravazriel.co.il/shela-43558.html"],["Gas stovetop and burner grates","stovetop stove cooktop hob gas burner burners supports grates","clean","A good cleaning is enough. One who is strict pours hot water on the grates. No libun.","https://ravazriel.co.il/shela-43758.html"],["Induction and electric stovetops","stovetop stove cooktop hob induction electric ceramic","clean","Clean thoroughly with water and soap and that is enough.","https://ravazriel.co.il/t-05.09.02.03.html#q43687"],["Sink","sink stainless steel porcelain","clean","A good cleaning is enough. One who is strict pours boiling water on the bottom.","https://ravazriel.co.il/shela-43621.html"],["Countertop","countertop counter granite marble surface kitchen worktop","clean","Clean it. If you can pour boiling water, all the better, and if not, it does not hold you back. No need to wait 24 hours.","https://ravazriel.co.il/t-05.09.02.06.html#q44471"],["Table","table wood wooden dining","clean","Clean thoroughly. If you can pour boiling water, all the better.","https://ravazriel.co.il/t-05.09.02.03.html#q43826"],["Fridge and freezer","fridge refrigerator freezer","clean","A thorough cleaning so that no chametz remains, not even stuck. That is all.","https://ravazriel.co.il/t-04.10.01.01.html#q40160"],["Dishwasher","dishwasher","heat","Clean thoroughly, including the filter, and run empty on the highest heat. A dishwasher is not a substitute for hagalah of utensils.","https://ravazriel.co.il/t-05.09.02.09.html#q43909"],["Shabbat hot plate","hotplate hot plate plata shabbat","clean","Clean thoroughly and cover with foil.","https://ravazriel.co.il/shela-43748.html"],["Water urn","urn meicham miham shabbat","clean","Cleaning is enough. If bread or chametz is placed directly on it, ask a rabbi: the lid has a different law.","https://ravazriel.co.il/t-05.09.02.03.html#q43814"],["Electric kettle","kettle water electric","boil","Clean the outside, fill with water slightly above the usual line and boil.","https://ravazriel.co.il/shela-9728.html"],["Capsule coffee machine","coffee machine capsules capsule espresso nespresso","clean","Clean and run without a capsule.","https://ravazriel.co.il/t-04.04.09.html#q44066"],["Bean-grinding coffee machine","coffee machine grinding beans grinder","clean","If only black coffee and regular milk were used, a thorough cleaning is enough.","https://ravazriel.co.il/t-04.04.09.html#q43911"],["Blender and food processor","blender food processor immersion stick ninja knives blades","dep","The blades need hagalah; for the other parts cleaning is enough. After cold milk drinks, for a pareve shake, cleaning is enough.","https://ravazriel.co.il/shela-43836.html"],["Mixer and kneading bowl","mixer stand bowl dough rising kneading","dep","The machine: a good cleaning, in the crevices too. A bowl in which dough rises: hagalah.","https://ravazriel.co.il/t-04.04.09.html#q36410"],["Ninja grill","grill ninja","heat","Clean thoroughly and run on high heat.","https://ravazriel.co.il/t-04.04.09.html#q32579"],["Gas barbecue","barbecue bbq gas grill","heat","Clean the grate and lid thoroughly and run it closed on high heat.","https://ravazriel.co.il/t-05.09.02.08.html#q46449"],["Charcoal grill grate","grate grill barbecue bbq charcoal roasting","flame","Remove large dirt and put the grate into the flames until it is truly red-hot.","https://ravazriel.co.il/shela-41750.html"],["Pot (hagalah)","pot pots saucepan hagalah metal stainless steel aluminum aluminium","hag","Put it into a pot of bubbling water on the fire. Filling the pot with boiling water does not help.","https://ravazriel.co.il/shela-12195.html"],["Pressure cooker","pressure cooker pot","hag","It is treated like any ordinary pot: hagalah.","https://ravazriel.co.il/t-04.04.10.html#q40165"],["Cutlery","cutlery silverware fork forks spoon spoons teaspoon ladle knife knives","hag","Do hagalah, even on cutlery that is half plastic.","https://ravazriel.co.il/t-04.04.12.html#q43822"],["Teflon frying pan","teflon frying pan pot nonstick non-stick coating","hag","Do hagalah. Libun is not needed.","https://ravazriel.co.il/shela-44060.html"],["Cast iron pan","cast iron pan pot skillet","hag","Clean thoroughly, soot included, and do hagalah inside a vessel.","https://ravazriel.co.il/t-04.04.01.html#q35551"],["Glassware","glass glasses glassware cup cups plate plates bowl corelle","clean","No kashering needed, cleaning is enough. Plates with raised decorations need hagalah according to the rabbi.","https://ravazriel.co.il/t-04.04.11.html#q39780"],["Pyrex","pyrex dish glass","clean","Pyrex is glass: a good wash.","https://ravazriel.co.il/shela-4996.html"],["Plastic and silicone utensils","plastic silicone box boxes container containers bowl tray mold","hag","Can be kashered by hagalah, provided there are no deep grooves. For a large container irui does not help.","https://ravazriel.co.il/t-05.09.02.11.html#q12900"],["Cutting board","cutting board chopping wood wooden plastic","clean","Clean thoroughly. If it has grooves that cannot be cleaned, do not use it.","https://ravazriel.co.il/t-04.02.04.03.html#q43965"],["Wooden spoon","wooden wood spoon stick spatula","hag","Do hagalah. If there are cracks that cannot be cleaned, it cannot be kashered.","https://ravazriel.co.il/shela-39241.html"],["Earthenware","earthenware clay pottery coated","no","The Sages ruled that earthenware cannot be kashered, not even in a kiln.","https://ravazriel.co.il/t-04.05.05.html#q44897"],["Ceramic","ceramic plate mug","no","Cannot be kashered. Cold food may be eaten from them.","https://ravazriel.co.il/t-04.04.11.html#q41702"],["Porcelain and china","porcelain china plate cup","no","They are treated like earthenware. China used to heat food cannot be kashered.","https://ravazriel.co.il/t-04.05.03.html#q46145"]];
  function norm(s) {
    return String(s || '').toLowerCase().replace(/[\u0591-\u05C7'"׳״?!.,()-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var GENERIC = ['cup', 'plate', 'tray', 'box', 'rack', 'bowl', 'mug', 'machine', 'utensil'];
  var FILLER = ['how', 'kasher', 'kashering', 'kosher-ize', 'possible', 'for', 'pesach', 'new', 'newer', 'small', 'large', 'kitchen', 'i', 'is', 'what', 'law', 'not', 'kosher', 'my'];
  var HARD = ['wood', 'plastic', 'silicone', 'ceramic', 'clay', 'china', 'porcelain', 'enamel', 'glass'];
  var STOP = ['of', 'with', 'the', 'utensils', 'does', 'need', 'or', 'and'];
  function words(s) {
    return norm(s).split(' ').filter(function (w) { return w.length > 1 && STOP.indexOf(w) < 0 && ['how','to','do','you','can','a','an','in','on','at','it','we','are','if','passover','clean','after','when','there','be'].indexOf(w) < 0; });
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
      c.appendChild(el('p', 'g49-out hk-q', 'Ask a rabbi'));
      c.appendChild(el('p', 'g49-note', 'We did not find a clear answer from the rabbi about "' + q + '". Try a shorter name, or ask a rabbi.'));
      var p = el('p', 'g49-note');
      p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('Hello Rabbi, how do you kasher ' + q + '?'), 'Ask the rabbi on WhatsApp', 'g49-b g49-main'));
      c.appendChild(p);
      res.appendChild(c);
    }
    list.forEach(function (it) {
      var c = el('div', 'hk-item');
      c.appendChild(el('p', 'hk-name', it[0]));
      c.appendChild(el('p', 'g49-out hk-' + it[2], CODES[it[2]]));
      c.appendChild(el('p', 'g49-note', it[3]));
      var p = el('p', 'g49-note');
      p.appendChild(el('strong', '', 'According to Rav Shaul Azriel')); p.appendChild(doc.createTextNode(' · ')); p.appendChild(link(it[4], 'His answer on this (in Hebrew)', 'gold'));
      p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('Hello Rabbi, a question about kashering ' + it[0] + ': '), 'Ask a rabbi', 'gold'));
      c.appendChild(p);
      res.appendChild(c);
    });
    var first = list[0];
    if (first) text = first[0] + ': ' + CODES[first[2]] + '. ' + first[3] + '\n(According to Rabbi Shaul Azriel) https://hakelim.com/kodesh/hagalat-kelim/';
    $('btns').hidden = !first;
  }
  input.addEventListener('input', draw);
  box.querySelectorAll('[data-hk-pick]').forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-hk-pick'); draw(); });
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
