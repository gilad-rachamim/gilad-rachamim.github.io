// רשימת ציוד לטיול: בוחרים סוג טיול (אפשר כמה), מסמנים מה ארוז, מוסיפים פריטים, ושולחים בווטסאפ.
// הכול נשמר בטלפון (localStorage).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var box = $('ty-list');
  if (!box) return;
  var KEY = 'kelim-tiyulim-tziyud', TOOL = 'tiyulim_tziyud';
  var TYPES = [['yom', 'Day trip'], ['laila', 'Overnight outdoors'], ['tzimer', 'Zimmer or hotel'], ['chul', 'חו"ל'], ['yeladim', 'With kids']];
  // לכל סוג: קבוצות של [שם קבוצה, [[מזהה, פריט, הערה]]]. "base" תמיד מופיע.
  var LISTS = {
    base: [['Always', [
      ['mayim', 'Water, at least 3 liters per person', 'More in summer'], ['kova', 'Hat and sunscreen'], ['naalayim', 'Comfortable closed shoes'],
      ['telefon', 'Charged phone and power bank'], ['mapa', 'Map or route saved on the phone', 'Sometimes there is no reception'], ['ezra', 'Small first aid kit'],
      ['trufot', 'Regular medication', 'Even for a single day'], ['ochel', 'Food and snacks'], ['sakit', 'Trash bag', 'Leave the area clean'],
      ['tfila', 'Tefilat HaDerech (the Traveler Prayer)', 'In your pocket or on your phone']]]],
    yom: [['Day trip', [
      ['tik', 'Small backpack'], ['magvonim', 'Wipes and tissues'], ['bgadim', 'Change of shirt'], ['mishkafei', 'Sunglasses'],
      ['dmei', 'Small change for parking or entrance fees'], ['mayim2', 'Swimsuit and towel', 'If there is water on the trail']]]],
    laila: [['Overnight outdoors', [
      ['ohel', 'Tent and stakes'], ['sakshina', 'Sleeping bag and mat'], ['panas', 'Headlamp and batteries'], ['chamim', 'Warm clothes for the evening', 'Even in summer, nights are cold'],
      ['gaz', 'Camp stove, gas and a lighter'], ['sir', 'Pot, dishes and cutlery'], ['kafe', 'Coffee, tea and sugar'], ['tzidanit', 'Cooler and ice'],
      ['kisot', 'Folding chairs'], ['chevel', 'Rope and clothespins'], ['niyar', 'Toilet paper and a small trowel']]]],
    tzimer: [['Zimmer or hotel', [
      ['ishur', 'Booking confirmation and the phone number of the place'], ['mitanim', 'Chargers for all devices'], ['bgadim2', 'Clothes for every day plus one extra set'],
      ['pijama', 'Pajamas and a swimsuit for the hot tub'], ['hygiena', 'Toothbrush and toiletry bag'], ['ochel2', 'Groceries for the morning', 'If breakfast is not included'],
      ['shabat', 'For Shabbat: candles, wine, challah and a hot plate', 'Check what the place already has']]]],
    chul: [['חו"ל', [
      ['darkon', 'Valid passport', 'Check the expiration date months ahead'], ['kartis', 'Flight tickets and hotel confirmations on the phone and in print'], ['bituach', 'Travel insurance'],
      ['matbea', 'Local currency and a credit card'], ['mataem', 'Plug adapter'], ['sim', 'Data plan or local SIM'],
      ['trufot2', 'Medication for all the days, plus a prescription in English'], ['kasher', 'Kosher food for the first days', 'and check ahead where to find it'],
      ['tzilum', 'Photo of the passport on the phone and in email']]]],
    yeladim: [['With kids', [
      ['bgadimy', 'Change of clothes for each child'], ['chatifimy', 'Snacks and drinks for each child'], ['mischakim', 'Games or a book for the road'],
      ['agala', 'Stroller or carrier'], ['chitulim', 'Diapers and wipes'], ['shem', 'Note with a parent phone number in each child pocket'],
      ['kova2', 'Hat for each child'], ['tikenot', 'Band-aids and bug bite ointment']]]]
  };
  var st = null;
  try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  // בכניסה הראשונה: דוגמה מלאה עם שמות בדויים.
  if (!st || !st.types) st = { demo: 1, title: 'Camping in the Golan with the Levi family', types: ['laila', 'yeladim'], on: { mayim: 1, kova: 1, telefon: 1, ohel: 1, sakshina: 1, panas: 1, bgadimy: 1 }, mine: [{ id: 'm1', name: 'Grill and charcoal' }, { id: 'm2', name: 'Guitar' }] };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }
  function undemo() { if (st.demo) { st.demo = 0; $('ty-demo').hidden = true; } }
  function groups() {
    var g = [];
    ['base'].concat(TYPES.map(function (t) { return t[0]; }).filter(function (k) { return st.types.indexOf(k) > -1; })).forEach(function (k) {
      LISTS[k].forEach(function (x) { g.push([x[0], x[1].map(function (i) { return { id: i[0], name: i[1], note: i[2] || '' }; })]); });
    });
    if (st.mine.length) g.push(['My items', st.mine.map(function (m) { return { id: m.id, name: m.name, note: '', mine: 1 }; })]);
    return g;
  }
  function li(i) {
    return '<li><label><input type="checkbox" data-id="' + i.id + '"' + (st.on[i.id] ? ' checked' : '') + '><span>' + esc(i.name) + (i.note ? '<small>' + esc(i.note) + '</small>' : '') + '</span>' +
      (i.mine ? '<button class="x" type="button" data-del="' + i.id + '" aria-label="Delete">×</button>' : '<i></i>') + '</label></li>';
  }
  function draw() {
    $('ty-demo').hidden = !st.demo;
    [].forEach.call($('ty-types').children, function (b) { b.classList.toggle('on', st.types.indexOf(b.getAttribute('data-k')) > -1); });
    var gs = groups();
    box.innerHTML = gs.map(function (g) {
      var n = g[1].filter(function (i) { return st.on[i.id]; }).length;
      return '<div class="ty-grp"><h2>' + esc(g[0]) + ' <small>' + n + '/' + g[1].length + '</small></h2><ul class="ty-ck">' + g[1].map(li).join('') + '</ul></div>';
    }).join('');
    var it = gs.reduce(function (a, g) { return a.concat(g[1]); }, []), n = it.filter(function (i) { return st.on[i.id]; }).length;
    $('ty-bar').style.width = (it.length ? n / it.length * 100 : 0) + '%';
    $('ty-txt').textContent = n === it.length && n ? 'All packed ✓ Have a great trip!' : n + ' of ' + it.length + ' packed';
    var title = st.title || 'Trip packing list', link = '\n\n' + location.origin + location.pathname;
    var miss = gs.map(function (g) { var m = g[1].filter(function (i) { return !st.on[i.id]; }); return m.length ? '*' + g[0] + '*\n' + m.map(function (i) { return '▫️ ' + i.name; }).join('\n') : ''; }).filter(Boolean).join('\n\n');
    var full = gs.map(function (g) { return '*' + g[0] + '*\n' + g[1].map(function (i) { return (st.on[i.id] ? '✅ ' : '▫️ ') + i.name; }).join('\n'); }).join('\n\n');
    $('ty-wa-miss').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(miss ? 'What is still missing (' + title + '):\n\n' + miss + link : title + ': all packed ✓ Have a great trip!' + link);
    $('ty-wa-all').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent('*' + title + '*\n\n' + full + '\n\nCheck off what is packed on your phone:' + link);
  }
  $('ty-types').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var k = b.getAttribute('data-k'), i = st.types.indexOf(k);
    if (i > -1) st.types.splice(i, 1); else st.types.push(k);
    undemo(); save(); draw(); used('type');
  });
  $('ty-title').addEventListener('input', function () { st.title = this.value.trim(); undemo(); save(); draw(); });
  box.addEventListener('change', function (e) {
    var id = e.target.getAttribute('data-id'); if (!id) return;
    if (e.target.checked) st.on[id] = 1; else delete st.on[id];
    undemo(); save(); draw();
    if (!checked) { checked = 1; used('check'); }
  });
  var checked = 0;
  box.addEventListener('click', function (e) {
    var d = e.target.closest('[data-del]'); if (!d) return;
    e.preventDefault();
    var id = d.getAttribute('data-del');
    st.mine = st.mine.filter(function (m) { return m.id !== id; }); delete st.on[id]; save(); draw();
  });
  $('ty-add').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('ty-new').value.trim(); if (!v) return;
    st.mine.push({ id: 'm' + Date.now(), name: v }); $('ty-new').value = ''; undemo(); save(); draw(); used('add');
  });
  $('ty-reset').addEventListener('click', function () { if (confirm('Clear all check marks for the next trip? Items you added will stay.')) { st.on = {}; save(); draw(); } });
  $('ty-demo-x').addEventListener('click', function () { st = { demo: 0, title: '', types: ['yom'], on: {}, mine: [] }; save(); $('ty-title').value = ''; draw(); });
  ['ty-wa-miss', 'ty-wa-all'].forEach(function (id) { $(id).addEventListener('click', function () { used('wa'); }); });
  $('ty-title').value = st.title || '';
  draw();
})();
