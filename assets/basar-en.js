/* מה קרה במטבח. נוצר ע"י tools/gen_basar.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var CODES = {"m": "Permitted", "w": "Rinse or clean", "k": "The utensil needs kashering", "t": "Depends on details", "n": "Wait", "x": "Forbidden, or not done"};
  var C = {"CHN": "milk cheese cheeses butter cream yogurt yoghurt whipped yellow parmesan", "CHA": "dairy milky", "BSN": "meat chicken poultry schnitzel sausage sausages meatball meatballs cutlet pastrami cholent roast beef", "BSA": "meaty fleishig", "PAR": "pareve parve vegetable vegetables rice pasta egg eggs omelette cake cakes bread challah cookies", "DAG": "fish tuna salmon sushi", "DROP": "fell fall falls spilled spill spills spilt dripped drip drop drops splashed splash poured", "CUT": "cut cutting sliced slice chopped chop", "KNIFE": "knife knives", "ONION": "onion onions garlic pepper spicy sharp lemon radish horseradish", "POT": "pot pots pan pans stew soup cooked", "SPOON": "spoon spoons teaspoon fork ladle spatula tongs", "STIR": "stirred stir stirring mixed mix used flipped tasted", "PLATE": "plate plates bowl cup mug box container utensil utensils dish dishes", "LID": "lid cover", "OVEN": "oven bake baked baking tray trays", "MICRO": "microwave microwaved", "DISH": "dishwasher", "SINK": "sink", "SPONGE": "sponge scourer scrubber", "TABLE": "table tablecloth", "BLEND": "blender mixer grater chopper", "GRILL": "grill bbq barbecue", "WAIT": "long wait waiting waited hours hour time", "AFTER": "after", "BETWEEN": "between", "KID": "child children kid kids baby son daughter toddler", "NURSE": "nursing breastfeeding pregnant sick ill", "TEETH": "teeth tooth braces", "TASTE": "tasted taste chewed licked drop sauce", "BREAD": "bread rolls buns challah dough", "OIL": "oil fried frying fries chips", "REST": "restaurant pizzeria", "SOY": "soy almond plant tofu vegan", "SHOK": "chocolate ice icecream margarine"};
  var ITEMS = [["How long to wait between meat and dairy",[["BSN","BSA"],["CHN","CHA","BETWEEN"],["WAIT","AFTER"]],["AFTER_CH","DROP","POT","PLATE","SPOON","KNIFE","OVEN","MICRO","DISH","TABLE","KID","NURSE","TEETH","DAG","SINK","SPONGE","GRILL"],"n","After meat, and after poultry too: six hours, and most Jews of Moroccan origin did so with no difference between poultry and meat. Those of Mogador origin whose family waited three hours may continue.","https://ravazriel.co.il/shela-36775.html",1],["After dairy, how long to wait for meat",[["AFTER_CH"]],[],"m","There is no time limit. Rinse your mouth and you may eat meat.","https://ravazriel.co.il/shela-33598.html",3],["Cheese, even yellow or hard, and then meat",[["CHEESE"],["AFTER_CH"]],["PLATE","KNIFE","PAR","POT","DROP","OVEN"],"m","According to Maran there is no need to wait even after hard cheese: rinse your mouth, eat something, and you may eat meat.","https://ravazriel.co.il/t-04.01.03.html#q20163",4],["Fish after meat",[["DAG"],["BSN","BSA"]],["CHN","CHA"],"w","No waiting time is needed. Change or clean the cutlery and you may eat right away. Do not eat fish and meat together.","https://ravazriel.co.il/t-04.01.03.html#q39293",2],["Fish with milk or cheese",[["DAG"],["CHN","CHA"]],[],"m","The sages of Morocco who discussed this permitted it completely, and so it is right to rule.","https://ravazriel.co.il/shela-43328.html",2],["I tasted a little meat sauce",[["TASTE"],["BSN","BSA"]],["DROP","PAR","CHN","CHA"],"n","If you swallowed meat or chicken sauce, even a little, you are fleishig and wait as after meat.","https://ravazriel.co.il/t-04.01.04.html#q40199",2],["A meat dish, or food cooked with meat",[["POT","PAR"],["BSN"],["AFTER","WAIT"]],["CUT","DROP"],"n","A meat dish, such as a potato from chicken soup, counts as real meat, and you wait after it before dairy.","https://ravazriel.co.il/t-04.01.04.html#q33225",2],["A child and the six hours",[["KID"],["BSN","BSA","WAIT"],["CHN","CHA","WAIT","SHOK","AFTER"]],["PLATE","POT"],"t","Do not withhold what children need because of the waiting time, and you may give them a dairy supper from the outset. An older child who already notices times is treated like an adult.","https://ravazriel.co.il/shela-37330.html",3],["A nursing, pregnant or ill person",[["NURSE"],["BSN","BSA","CHN","CHA","WAIT"]],[],"t","A nursing woman waits six hours like anyone else. Illness, or any case of medical need: ask a rabbi.","https://ravazriel.co.il/t-04.01.09.html#q6576",4],["Meat stuck between the teeth",[["TEETH"],["BSN","BSA","CHN","WAIT"]],[],"w","The six hours are counted from the end of eating. Before dairy food, remove what is stuck. Someone who swallowed a small piece that had been stuck does not need to count again.","https://ravazriel.co.il/shela-40665.html",4],["Fries or food fried in oil used for meat",[["OIL"],["BSN","BSA","REST"]],["DROP","CUT"],"t","If you taste meat in it, it is meat and you wait six hours after it. If you do not taste it, you are not fleishig. When planning ahead to eat it with dairy: ask a rabbi.","https://ravazriel.co.il/shela-39338.html",3],["Tofu or a meat substitute from a meat kitchen",[["SOY"],["REST","BSN","BSA"]],["DROP","CUT","SPOON","STIR"],"t","Do not eat the dish with milk. Regarding six hours: taste it, and if there is a meat taste wait, and if not, there is no need.","https://ravazriel.co.il/t-04.01.05.html#q34344",2],["Soy milk in a meat utensil",[["SOY"],["PLATE","POT"],["BSA","BSN"]],[],"w","Soy milk is pareve. If you ate dairy cornflakes with soy milk in a meat bowl, rinse the bowl and that is enough.","https://ravazriel.co.il/t-04.02.02.07.html#q39099",4],["Milk fell into a meat pot or dish",[["DROP"],["CHN"],["BSA","BSN"],["POT"]],["CHA"],"t","One drop into a pot with a cooked dish: the dish has sixty times its amount, and it stays as it was; clean the pot. A large amount of milk, or little food in the pot: the dish and pot may become forbidden. If it fell on the outside wall, or the pot was empty: ask a rabbi and describe where and when.","https://ravazriel.co.il/t-04.02.01.03.html#q37791",6],["Milk, butter or cheese in a meat pot or pan",[["CHN"],["BSA"],["POT","PLATE"]],["DROP","PAR","SOY","SPOON","KNIFE","OVEN","MICRO","DISH","SINK","SPONGE","TABLE","CHA","BLEND"],"k","If the dairy was heated inside the meat utensil (for example butter melted in the pan), the utensil needs hagalah. When the utensil was not ben yomo, the dairy food is permitted. A ben yomo utensil: ask a rabbi about the food. If everything was cold and clean, ask a rabbi or see the answer.","https://ravazriel.co.il/shela-46659.html",4],["Pareve food cooked in a meat pot, eaten with dairy",[["PAR"],["POT"],["BSA"],["CHN","CHA"]],["DROP","SPOON","KNIFE","OVEN","MICRO"],"m","A pot that is not ben yomo: permitted, even from the outset. A ben yomo pot: do not plan ahead to cook pareve in it to eat with dairy, but if you already cooked, it may be eaten.","https://ravazriel.co.il/t-04.02.03.03.html#q41438",5],["Pareve food cooked in a dairy pot, eaten with meat",[["PAR"],["POT"],["CHA"],["BSN","BSA"]],["DROP","SPOON","KNIFE","OVEN","MICRO"],"m","A pot that is not ben yomo: permitted, even from the outset. A ben yomo pot: do not plan ahead to cook pareve in it to eat with meat, but if you already cooked, it may be eaten.","https://ravazriel.co.il/shela-43529.html",5],["Drops of milk on an empty meat pot or in the sink",[["DROP"],["CHN","CHA"],["SINK"],["BSA","BSN"]],[],"w","A few drops of hot milk that fell while pouring over the sink onto a clean meat pot: no need to kasher the pot, only clean it.","https://ravazriel.co.il/t-04.02.04.05.html#q35241",8],["Meat soup dripped onto a dairy utensil",[["DROP"],["BSN","BSA"],["CHA"],["PLATE","POT"]],[],"t","It dripped from a spoon onto a dairy pan after the heat was off, and it is doubtful whether it was hot: rinsing is enough. If really hot liquid was poured into a dairy utensil, or it was on the heat: ask a rabbi.","https://ravazriel.co.il/t-04.02.02.10.html#q44667",6],["A meat spoon in a dairy dish or food, or the reverse",[["SPOON"],["BSA","BSN"],["CHA","CHN"]],["KNIFE","DROP"],"t","If the spoon and pot are clean and not ben yomo and the food is pareve: it affects nothing. If the spoon touched hot food of the other kind: the spoon needs kashering, and the food is permitted when the spoon was not ben yomo. If the spoon touched food only inside a plate: rinsing is enough. A ben yomo spoon: ask a rabbi.","https://ravazriel.co.il/t-04.02.02.03.html#q44899",5],["I stirred a pareve dish with a spoon of the other kind",[["SPOON"],["PAR"],["BSA","CHA"]],["BSN","CHN"],"m","A pot or pan and a spoon that are not ben yomo, and a pareve dish: it affects neither the spoon, the pot nor the dish. If one of the utensils is ben yomo: ask a rabbi.","https://ravazriel.co.il/t-04.02.03.04.html#q41244",6],["I ate meat soup with a dairy spoon",[["SPOON"],["CHA"],["BSN"]],["PAR","DROP"],"t","If the spoon touched the soup only in the plate and not in the pot: rinsing is enough. If it went into the hot pot: the spoon needs kashering.","https://ravazriel.co.il/t-04.02.02.04.html#q44588",6],["I cut onion, garlic or something sharp with a meat or dairy knife",[["ONION"],["KNIFE","CUT"],["BSA","CHA","BSN","CHN"]],[],"t","A knife used in the last 24 hours on hot meat or dairy food: the sharp food that was cut counts as meat or dairy, and is not eaten with the other kind. A clean knife that is not ben yomo: the onion stays pareve. The knife itself is not affected.","https://ravazriel.co.il/shela-43425.html",7],["A pareve knife on a meat or dairy board",[["ONION","CUT"],["KNIFE"],["PAR"],["BSA","CHA"]],["BSN","CHN"],"m","When the board is clean it affects neither the knife nor what was cut. They stay pareve.","https://ravazriel.co.il/t-04.02.02.06.html#q40556",5],["I fried onion or vegetables in a clean pot that was not ben yomo",[["ONION"],["POT"],["CHA","BSA"]],["KNIFE","CUT"],"t","When 24 hours have passed since meat or dairy was cooked in the pot, even something sharp stays pareve. If the pot is ben yomo: ask a rabbi.","https://ravazriel.co.il/t-04.02.02.06.html#q42653",3],["A meat knife cut cheese (or the reverse)",[["KNIFE","CUT"],["CHN","CHA"],["BSA","BSN"]],["ONION"],"t","Cold cheese and a clean knife: rinsing the knife and board is enough. If something was hot (for example hot pasta in dairy sauce spilled on a meat knife): the food is permitted depending on the case, and the knife needs kashering.","https://ravazriel.co.il/t-04.02.02.05.html#q33563",3],["Meat food and dairy food in the same oven",[["OVEN"],["BSA","BSN"],["CHA","CHN"]],["PAR"],"t","You can use one oven, but not together: between uses clean it, change the trays (separate trays for meat and dairy) and run it on high heat for about half an hour. There is no need to wait 24 hours. If something was already baked on the same tray without heating in between: that is a problem, ask a rabbi before eating.","https://ravazriel.co.il/shela-21481.html",3],["A cake or pareve food in a meat or dairy oven",[["OVEN"],["PAR"]],["DROP"],"m","A clean oven: the food stays pareve even if meat or dairy was made in it before. In a disposable pan on a clean surface: it may be eaten with dairy and with meat. On the oven's own tray: it depends, ask a rabbi.","https://ravazriel.co.il/shela-21481.html",3],["Heating in the microwave: meat and dairy",[["MICRO"]],["PAR"],"t","One microwave can serve both, one after the other, with a clean surface and the food inside a dish. Keep a cover for dairy and one for meat. If meat was heated in a dairy dish or under the wrong cover: it may become forbidden, see \"I warmed chicken on a dairy plate\".","https://ravazriel.co.il/shela-27454.html",2],["I microwaved meat in a dairy dish (or the reverse)",[["MICRO"],["BSN","BSA"],["CHA","CHN"],["PLATE","LID"]],["PAR"],"k","A dish that is not ben yomo: the food is permitted and the dish needs hagalah. A ben yomo dish: the food is forbidden too. Wrong cover: it depends on when it was last used, ask a rabbi.","https://ravazriel.co.il/t-04.02.02.07.html#q46058",6],["Pareve food in a microwave or in a meat container",[["MICRO"],["PAR"],["BSA","CHA"]],[],"t","In a clean container: the food is fully pareve. With a meat cover it is treated as meat.","https://ravazriel.co.il/t-04.02.01.05.html#q40898",4],["Dishwasher: meat and dairy",[["DISH"]],[],"t","If the utensils go in with no stuck food residue: permitted. For grease it depends on the dishwasher (if the soap enters before the hot water, permitted). If a dishwasher was run with both by mistake: after the fact one need not be strict.","https://ravazriel.co.il/shela-45624.html",5],["One sink for meat and dairy",[["SINK"]],["DROP"],"m","You can wash as usual. Take care not to leave meat and dairy utensils with food residue for 24 hours, and not to pour hot leftovers into a sink holding utensils of the other kind.","https://ravazriel.co.il/shela-38749.html",2],["I washed a utensil with a sponge of the other kind",[["SPONGE"]],[],"m","In cold water and with a clean utensil, washing with a sponge of the other kind does not forbid it. If the water was boiling or the sponge has food residue: ask a rabbi.","https://ravazriel.co.il/t-04.05.03.html#q45299",3],["Meat and dairy on the same table",[["TABLE"]],[],"t","Two people eating meat and dairy at one table: if neither can reach the other's food it is fine, and if it can be reached with a little effort, it appears problematic. A reminder sign helps.","https://ravazriel.co.il/t-04.02.04.06.html#q44775",3],["A blender, mixer or grater of the other kind",[["BLEND"]],["OVEN"],"t","A clean utensil used for cold work: no problem, for example a carrot grated on a dairy grater may be eaten at a meat meal. If it was hot or had residue: ask a rabbi.","https://ravazriel.co.il/t-04.02.03.09.html#q10678",3],["Pareve food on a meat grill",[["GRILL"]],[],"t","If the grill is not clean where the food was, it is quite likely to have a meat taste. A clean rack: no need to be strict. Smell and roasting together: ask a rabbi.","https://ravazriel.co.il/t-04.02.03.07.html#q37915",3],["Dairy bread or pastry",[["BREAD"],["CHN","CHA"]],["DROP"],"x","Do not put milk in dough when the bread looks like ordinary bread, and if it was done, do not eat it. It is permitted in a small amount eaten entirely in one meal, or in a shape that makes it clear it is dairy.","https://ravazriel.co.il/shela-1725.html",3]];
  var WORDS = {};
  Object.keys(C).forEach(function (k) { C[k].split(' ').forEach(function (w) { (WORDS[w] = WORDS[w] || []).push(k); }); });
  /* מילים שמוציאות את המקרה מתחום הכלי */
  var OUT = ['passover', 'shabbat', 'gentile', 'nonjew', 'treif', 'treifa', 'neveilah', 'pork', 'chametz', 'immersion', 'immerse', 'kashrut', 'hechsher'];
  function norm(s) {
    return String(s || '').toLowerCase().replace(/\b(meat|dairy|milk) (pot|pan|knife|spoon|fork|plate|bowl|oven|utensil|dish|container|board|grill|tray|soup|food|meal|kitchen)\b/g, function (m, a, b) { return (a === 'meat' ? 'meaty ' : 'dairy ') + b; }).replace(/[\u0591-\u05C7]/g, '').replace(/[׳״"?!.,()\-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function forms(w) {
    var f = [w];
    if (w.length > 2 && 'הוב'.indexOf(w.charAt(0)) >= 0) f.push(w.slice(1));
    if (w.length > 3 && 'למשכ'.indexOf(w.charAt(0)) >= 0) f.push(w.slice(1));
    if (w.length > 4 && 'וש'.indexOf(w.charAt(0)) >= 0 && 'הבלמ'.indexOf(w.charAt(1)) >= 0) f.push(w.slice(2));
    if (w.length > 4 && w.charAt(0) === 'מ' && w.charAt(1) === 'ה') f.push(w.slice(2));
    return f;
  }
  function concepts(q) {
    var ws = norm(q).split(' '), got = {}, chAt = -1, afterAt = -1;
    ws.forEach(function (w, i) {
      var hit = null;
      forms(w).some(function (x) { if (WORDS.hasOwnProperty(x)) { hit = WORDS[x]; return true; } return false; });
      if (!hit) return;
      hit.forEach(function (k) { got[k] = true; });
      if (hit.indexOf('AFTER') >= 0 && afterAt < 0) afterAt = i;
    });
    /* "אחרי חלב/גבינה ... בשר" */
    if (afterAt >= 0) {
      var next = ws[afterAt + 1] || '', two = next + ' ' + (ws[afterAt + 2] || '');
      var isCh = function (w) { return forms(w).some(function (x) { return /^(milk|dairy|cheese|cheeses)$/.test(x); }); };
      if (isCh(next) || (/\b(eating|having|drinking|a|an|some|the)\b/.test(two) && two.split(' ').some(isCh))) got.AFTER_CH = true;
    }
    if (ws.some(function (w) { return forms(w).some(function (x) { return x === 'cheese' || x === 'yellow' || x === 'cheeses'; }); })) got.CHEESE = true;
    return got;
  }
  function find(q) {
    var got = concepts(q), ws = norm(q).split(' ');
    var out = ws.some(function (w) { return forms(w).some(function (x) { return OUT.indexOf(x) >= 0; }); });
    if (out) return [];
    var res = [];
    ITEMS.forEach(function (it, idx) {
      var ok = it[1].every(function (group) { return group.some(function (k) { return got[k]; }); });
      if (!ok || it[2].some(function (k) { return got[k]; })) return;
      res.push({ it: it, s: it[6] * 10 + it[1].length, idx: idx });
    });
    res.sort(function (a, b) { return b.s - a.s || a.idx - b.idx; });
    if (!res.length) return [];
    var top = res[0].s;
    return res.filter(function (r) { return top - r.s <= 12; }).slice(0, 3).map(function (r) { return r.it; });
  }
  if (typeof module !== 'undefined') module.exports = { find: find, ITEMS: ITEMS, CODES: CODES, concepts: concepts };
  if (!root.document) return;
  var doc = root.document, box = doc.querySelector('[data-basar]');
  if (!box) return;
  function $(n) { return box.querySelector('[data-bs="' + n + '"]'); }
  var input = $('q'), res = $('res'), msg = $('msg'), text = '';
  function el(tag, cls, t) { var e = doc.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }
  function link(href, t, cls) { var a = el('a', cls, t); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function card(it) {
    var c = el('div', 'bs-item');
    c.appendChild(el('p', 'bs-name', it[0]));
    c.appendChild(el('p', 'g49-out bs-' + it[3], CODES[it[3]]));
    c.appendChild(el('p', 'g49-note', it[4]));
    var p = el('p', 'g49-note');
    p.appendChild(el('strong', '', 'According to Rav Shaul Azriel')); p.appendChild(doc.createTextNode(' · ')); p.appendChild(link(it[5], 'His answer on this (in Hebrew)', 'gold'));
    c.appendChild(p);
    return c;
  }
  function ask(q, found) {
    var c = el('div', 'bs-item');
    if (!found) {
      c.appendChild(el('p', 'g49-out bs-q', 'Ask a rabbi'));
      c.appendChild(el('p', 'g49-note', 'We did not find a clear ruling for this case. Do not guess: send the case to a rabbi. It is worth writing what touched what, whether it was hot, and when the utensil was last used.'));
    } else {
      c.appendChild(el('p', 'g49-note', 'Is your case different? Is there a detail not written here?'));
    }
    var p = el('p', 'g49-note');
    p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('Hello Rabbi, ' + q), 'Ask the rabbi on WhatsApp', 'g49-b g49-main'));
    c.appendChild(p);
    return c;
  }
  function draw() {
    var q = norm(input.value), list = q ? find(q) : [];
    res.textContent = ''; msg.textContent = ''; text = '';
    if (q.length > 2) {
      list.forEach(function (it) { res.appendChild(card(it)); });
      res.appendChild(ask(input.value.trim(), list.length));
    }
    if (list[0]) text = list[0][0] + ': ' + list[0][4] + '\n(According to Rabbi Shaul Azriel) https://hakelim.com/kodesh/basar-vechalav/';
    $('btns').hidden = !list[0];
  }
  input.addEventListener('input', draw);
  box.querySelectorAll('[data-bs-pick]').forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-bs-pick'); draw(); });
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
