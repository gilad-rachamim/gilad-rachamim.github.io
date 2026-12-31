/* גל 112: שלד רפלקציה, מילים רנדומליות, תשובות לאות בארץ עיר */
(function () {
  function q(r, s) { return r.querySelector(s); }
  function copy(text, st) {
    var ok = function () { st.textContent = 'Copied.'; }, no = function () { st.textContent = 'Copying didn\'t work. Select the text and copy it manually.'; };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, no); else no();
  }

  function ref(r) {
    var ids = ['what', 'feel', 'learn', 'next'], out = q(r, '[data-out]'), st = q(r, '[data-status]');
    var EX = ['I taught a lesson on fractions, and after fifteen minutes the class started talking', 'I got stressed and raised my voice', 'I talked on my own for too long, and the noise was a sign that they had lost the thread', 'I\'ll split the explanation into two parts and add a pair exercise'];
    function end(t) { return /[.!?]$/.test(t) ? t : t + '.'; }
    function make() {
      var v = ids.map(function (i) { return q(r, '#g112-' + i).value.trim(); });
      if (!v[0]) { st.textContent = 'Write at least what happened.'; return; }
      var kind = q(r, '#g112-kind').value;
      out.value = 'Reflection: ' + kind + '\n\n' +
        'Description\nThe moment I chose to focus on: ' + end(v[0]) + '\n\n' +
        'Reaction\nAt that moment: ' + end(v[1] || '(what I felt and what I thought)') + '\n\n' +
        'Analysis\nLooking back, I understand' + (v[2] ? ': ' + end(v[2]) : ' that... (Why did it happen? What does it teach me about myself?)') + '\n\n' +
        'Next steps\nNext time: ' + end(v[3] || '(one decision you can carry out)');
      st.textContent = 'The outline is ready. Edit it in your own words and expand the analysis.';
    }
    q(r, '[data-make]').addEventListener('click', make);
    q(r, '[data-example]').addEventListener('click', function () { ids.forEach(function (i, n) { q(r, '#g112-' + i).value = EX[n]; }); make(); });
    q(r, '[data-g112-copy]').addEventListener('click', function () { if (out.value) copy(out.value, st); else st.textContent = 'First build an outline.'; });
  }

  var W = {
    chai: 'dog,cat,elephant,giraffe,lion,tiger,wolf,fox,bear,monkey,turtle,rabbit,horse,donkey,cow,sheep,goat,rooster,duck,owl,parrot,dove,eagle,penguin,dolphin,whale,shark,crocodile,frog,snake,butterfly,bee,ant,hedgehog,squirrel,kangaroo,zebra,camel',
    chefetz: 'chair,table,bed,lamp,key,ladder,umbrella,clock,book,notebook,pencil,scissors,hammer,nail,brush,towel,cup,plate,fork,spoon,pot,frying pan,bag,hat,shoe,glasses,balloon,ball,guitar,drum,mirror,window,door,rug,pillow,blanket,bucket,rope',
    ochel: 'bread,pita,rice,soup,salad,egg,cheese,yogurt,cake,cookie,chocolate,ice cream,watermelon,melon,apple,banana,orange,grapes,strawberry,pomegranate,fig,date,cucumber,tomato,carrot,onion,corn,falafel,hummus,tahini,jam,honey,pasta,pancake',
    makom: 'school,library,market,grocery store,playground,synagogue,hospital,train station,airport,beach,forest,desert,mountain,river,lake,cave,museum,zoo,swimming pool,bakery,toy store,post office,bank,farm,lighthouse,palace,bridge,park,kitchen,attic',
    miktzoa: 'teacher,doctor,nurse,carpenter,baker,chef,pilot,bus driver,firefighter,police officer,farmer,gardener,painter,photographer,singer,engineer,architect,electrician,plumber,barber,seamstress,fisherman,sailor,veterinarian,librarian,mail carrier,builder,watchmaker,pharmacist,lifeguard',
    peula: 'run,jump,swim,dance,sing,draw,cook,bake,sleep,wake up,laugh,cry,whistle,clap,climb,crawl,cut out,glue,wash,sweep,read,write,take a photo,play music,fish,plant,water,peel,inflate,get dressed,push,pull',
    tchuna: 'patient,brave,generous,hardworking,honest,modest,happy,calm,curious,careful,organized,creative,polite,loyal,wise,quick,gentle,responsible,a good listener,optimistic,shy,stubborn,funny,serious,daring,considerate,grateful,easygoing'
  };
  function words(r) {
    var decks = {}, last = [], list = q(r, '[data-list]'), st = q(r, '[data-status]');
    function pool(c) { return c === 'all' ? Object.keys(W).map(function (k) { return W[k]; }).join(',').split(',') : W[c].split(','); }
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    q(r, '[data-gen]').addEventListener('click', function () {
      var c = q(r, '#g112-cat').value, n = +q(r, '#g112-n').value;
      last = [];
      while (last.length < n) {
        if (!decks[c] || !decks[c].length) decks[c] = shuffle(pool(c).filter(function (w) { return last.indexOf(w) < 0; }));
        last.push(decks[c].pop());
      }
      list.textContent = '';
      last.forEach(function (w) { var li = document.createElement('li'); li.textContent = w; list.appendChild(li); });
      st.textContent = 'Words drawn: ' + last.length + '. Left in this round: ' + decks[c].length + '.';
    });
    q(r, '[data-g112-copy]').addEventListener('click', function () { copy([].map.call(list.children, function (li) { return li.textContent; }).join(', '), st); });
    q(r, '[data-g112-print]').addEventListener('click', function () { window.print(); });
  }

  function eretz(r) {
    var box = q(r, '[data-ansbox]'), shown = '';
    new MutationObserver(function () { if (q(r, '[data-letter]').textContent !== shown) box.textContent = ''; }).observe(q(r, '[data-letter]'), { childList: true, characterData: true, subtree: true });
    q(r, '[data-ans]').addEventListener('click', function () {
      var l = q(r, '[data-letter]').textContent.trim();
      shown = l;
      if (l === '?') { box.textContent = 'First draw a letter.'; return; }
      box.textContent = 'Loading...';
      fetch('/kelim/chashiva/eretz-ir/tshuvot/').then(function (x) { return x.text(); }).then(function (t) {
        var row = new DOMParser().parseFromString(t, 'text/html').querySelector('[data-row="' + l + '"]');
        if (!row) throw 0;
        box.innerHTML = row.innerHTML;
      }).catch(function () { box.textContent = 'We couldn\'t load it. The answers are on the Eretz Ir (categories game) answers page.'; });
    });
  }

  function start() {
    [].forEach.call(document.querySelectorAll('[data-g112="ref"]'), ref);
    [].forEach.call(document.querySelectorAll('[data-g112="words"]'), words);
    [].forEach.call(document.querySelectorAll('[data-g5="eretz"]'), eretz);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
