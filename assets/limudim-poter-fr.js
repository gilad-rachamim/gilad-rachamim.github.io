/* הפותר – שאלות בגרות במתמטיקה עם דרך מלאה ובדיקה (/limudim/poter/)
   השרת: Cloudflare Worker limudim-poter (tools/poter-worker). כאן רק קלט, המתנה ותצוגה. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('pt-app')) return;

  var API = 'https://limudim-poter.gilad4049.workers.dev';
  try { // בדיקה מקומית: ?api=http://127.0.0.1:8899
    var qa = new URLSearchParams(location.search).get('api');
    if (qa && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(qa)) API = qa;
  } catch (_) {}

  var usedOnce = {};
  function used(action) { if (usedOnce[action]) return; usedOnce[action] = 1; if (window.toolUsed) window.toolUsed('poter', { action: action }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (_) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- רמה ----------
  var level = +(store('pt-lv') || 5);
  var lvBtns = document.querySelectorAll('#pt-app .cx-lv button');
  function setLv(n) {
    level = n; store('pt-lv', String(n));
    for (var i = 0; i < lvBtns.length; i++) { var on = +lvBtns[i].getAttribute('data-lv') === n; lvBtns[i].classList.toggle('on', on); lvBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false'); }
  }
  for (var i = 0; i < lvBtns.length; i++) lvBtns[i].addEventListener('click', function () { setLv(+this.getAttribute('data-lv')); });
  setLv(level);

  // ---------- דוגמאות לפי נושא (רק ממלאות את התיבה; שלוש הראשונות כבר נפתרו ונבדקו – מגיעות מהזיכרון מיד) ----------
  var EX = {
    rakevet: [3, 'Un train part de la ville A vers la ville B à 80 km/h. Une heure plus tard, un second train part de la ville A vers la ville B, sur le même trajet, à 100 km/h.\na. Combien d’heures après son départ le second train rattrapera-t-il le premier ?\nb. À quelle distance de la ville A cela se produira-t-il ?\nc. La distance entre la ville A et la ville B est de 600 km. Quel train arrivera le premier à la ville B, et avec combien d’avance sur l’autre ?'],
    ahuzim: [3, 'Le prix d’un produit a augmenté de 20 %, puis baissé de 20 %. Après ces changements, il est de 480 shekels.\na. Quel était le prix initial du produit ?\nb. De quel pourcentage le prix a-t-il varié au total, et dans quel sens ?\nc. Une somme est placée sur un plan d’épargne à intérêts composés de 3 % par an. Au bout de combien d’années entières la somme sera-t-elle pour la première fois multipliée par au moins 1,5 ?'],
    mashik: [4, 'Soit la fonction f(x) = x^3 - 3x^2 + 4.\na. Trouvez les extremums de la fonction, précisez leur nature, ainsi que les intervalles de croissance et de décroissance.\nb. Trouvez le point d’inflexion de la fonction.\nc. Trouvez l’équation de la tangente à la courbe au point d’inflexion.\nd. Calculez l’aire délimitée par la courbe de la fonction et l’axe des abscisses.'],
    shetach: [5, 'Soit les fonctions f(x) = e^x et g(x) = e^(-x).\na. Trouvez le point d’intersection des deux courbes.\nb. Calculez l’aire délimitée par les deux courbes et la droite x = 1.'],
    sidra: [4, 'Dans une suite arithmétique, le premier terme est 5 et la raison est 3.\na. Trouvez le 20e terme de la suite.\nb. Trouvez la somme des 20 premiers termes.\nc. Combien de termes faut-il additionner depuis le début de la suite pour que la somme soit égale à 440 ?'],
    hastabrut: [3, 'Une urne contient 5 boules rouges et 3 boules bleues. On tire deux boules l’une après l’autre, sans remise.\na. Quelle est la probabilité que les deux boules soient rouges ?\nb. Quelle est la probabilité que les boules soient de couleurs différentes ?\nc. On sait que la seconde boule est bleue. Quelle est la probabilité que la première soit rouge ?'],
    trigo: [4, 'Dans le triangle ABC, on donne : AB = 8 cm, AC = 5 cm et l’angle BAC égal à 60°.\na. Calculez la longueur du côté BC.\nb. Calculez l’aire du triangle.\nc. Calculez la mesure de l’angle ABC.'],
    avoda: [3, 'Deux ouvriers terminent ensemble un travail en 6 heures. Seul, le premier met 5 heures de moins que le second seul.\na. Combien d’heures faut-il à chacun pour terminer le travail seul ?\nb. Le premier a travaillé seul pendant 3 heures, puis le second l’a rejoint. Combien de temps ont-ils travaillé ensemble jusqu’à la fin ?']
  };
  var exBtns = document.querySelectorAll('#pt-app .pt-topics button');
  for (var e = 0; e < exBtns.length; e++) exBtns[e].addEventListener('click', function () {
    var x = EX[this.getAttribute('data-ex')]; if (!x) return;
    setLv(x[0]); $('pt-q').value = x[1]; $('pt-q').focus(); used('example');
  });

  // ---------- צילום ----------
  var image = null; // {mime, data}
  function loadImage(file) {
    if (!file || !/^image\//.test(file.type)) return;
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var max = 1800, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
      var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
      var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      var d = c.toDataURL('image/jpeg', 0.88);
      image = { mime: 'image/jpeg', data: d.split(',')[1] };
      $('pt-imgp').src = d; $('pt-img').hidden = false;
      URL.revokeObjectURL(url); used('photo');
    };
    img.onerror = function () { showErr('Impossible d’ouvrir l’image. Essayez une autre photo ou tapez la question.'); };
    img.src = url;
  }
  $('pt-file').addEventListener('change', function () { loadImage(this.files && this.files[0]); this.value = ''; });
  $('pt-imgx').addEventListener('click', function () { image = null; $('pt-img').hidden = true; $('pt-imgp').removeAttribute('src'); });
  $('pt-q').addEventListener('paste', function (e) {
    var items = (e.clipboardData && e.clipboardData.items) || [];
    for (var j = 0; j < items.length; j++) if (items[j].kind === 'file' && /^image\//.test(items[j].type)) { e.preventDefault(); loadImage(items[j].getAsFile()); return; }
  });

  // ---------- קול ----------
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, listening = false;
  var mic = $('pt-mic'), micNote = $('pt-mic-note');
  if (!SR) { mic.hidden = true; }
  mic.addEventListener('click', function () {
    if (listening) { rec && rec.stop(); return; }
    rec = new SR(); rec.lang = 'fr-FR'; rec.interimResults = false; rec.continuous = true;
    var ta = $('pt-q');
    rec.onresult = function (e) {
      for (var k = e.resultIndex; k < e.results.length; k++) if (e.results[k].isFinal) {
        var t = e.results[k][0].transcript.trim();
        ta.value = (ta.value ? ta.value.replace(/\s+$/, '') + ' ' : '') + t;
      }
    };
    rec.onend = function () { listening = false; mic.setAttribute('aria-pressed', 'false'); mic.textContent = '🎤 Dicter'; micNote.hidden = true; };
    rec.onerror = function (e) { if (e.error === 'not-allowed') { micNote.hidden = false; micNote.textContent = 'Veuillez autoriser l’accès au micro dans le navigateur.'; } };
    try { rec.start(); } catch (_) { return; }
    listening = true; mic.setAttribute('aria-pressed', 'true'); mic.textContent = '⏹ Arrêter';
    micNote.hidden = false; micNote.textContent = 'J’écoute… Dites la question lentement, avec toutes ses parties. Par exemple : « soit la fonction f de x égale x au carré moins quatre ».';
    used('voice');
  });

  // ---------- שליחה ----------
  var timers = [];
  function stage(n) {
    var lis = document.querySelectorAll('#pt-stages li');
    for (var k = 0; k < lis.length; k++) { var s = +lis[k].getAttribute('data-s'); lis[k].className = s < n ? 'done' : s === n ? 'now' : ''; }
    $('pt-stage').textContent = ['Lecture de la question…', 'Résolution question par question…', 'Remplacement et vérification à la calculatrice…', 'Le second vérificateur résout et compare…', 'Correction et nouvelle vérification…'][n] || '';
  }
  function busy(on) {
    $('pt-wait').hidden = !on; $('pt-go').disabled = on;
    timers.forEach(clearTimeout); timers = [];
    if (on) {
      stage(0);
      [[5000, 1], [60000, 2], [70000, 3], [170000, 4]].forEach(function (t) { timers.push(setTimeout(function () { stage(t[1]); }, t[0])); });
    }
  }
  function showErr(msg) { var e = $('pt-err'); e.hidden = !msg; e.textContent = msg || ''; }

  $('pt-go').addEventListener('click', function () {
    var text = $('pt-q').value.trim();
    showErr('');
    if (!text && !image) { showErr('Tapez, photographiez ou dictez une question.'); $('pt-q').focus(); return; }
    if (listening && rec) rec.stop();
    busy(true); $('pt-out').innerHTML = '';
    used('solve');
    var payload = JSON.stringify({ text: text, image: image, level: level });
    // השרת שולח רווחים בזמן העבודה ("סימן חיים") ואת התשובה בסוף. אם החיבור נקטע – מנסים שוב:
    // השרת ממשיך לפתור גם בלי הדפדפן, והניסיון הבא מקבל את הפתרון מהזיכרון.
    function attempt(n) {
      fetch(API + '/solve', { method: 'POST', headers: (function (h) { try { var c = localStorage.getItem('kelim-partner'); if (c) h['x-kelim-partner'] = c; } catch (e) {} return h; })({ 'content-type': 'application/json' }), body: payload })
        .then(function (r) { return r.text().then(function (t) { var j = {}; try { j = JSON.parse(t.trim() || '{}'); } catch (_) {} return { s: r.status, j: j }; }); })
        .then(function (x) {
          var j = x.j || {};
          if (x.s === 200 && !j.error && !j.parts && j.readable !== false && n < 3) return retry(n); // תשובה ריקה = נקטע באמצע
          busy(false);
          if (x.s === 429 || j.error === 'quota') return showErr('Vous avez atteint les 12 questions du jour. Vous pourrez continuer demain. C’est ainsi que le service reste gratuit pour tous.' + (document.documentElement.classList.contains('in-app') ? '' : ' Partenaires du projet : sans limite, avec le code partenaire ci-dessus.'));
          if (x.s !== 200 || j.error) return showErr(j.busy ? 'Le solveur est très sollicité pour le moment, ou le quota gratuit du jour est épuisé. Réessayez dans quelques minutes et, si cela se reproduit, demain matin.' : 'Une erreur s’est produite. Réessayez dans un instant.');
          render(j);
        })
        .catch(function () { if (n < 3) return retry(n); busy(false); showErr('Pas de connexion au serveur. Vérifiez votre connexion internet et réessayez.'); });
    }
    function retry(n) { $('pt-stage').textContent = 'La connexion s’est interrompue un instant – j’attends toujours la solution…'; setTimeout(function () { attempt(n + 1); }, 4000); }
    attempt(0);
  });

  function demo(scroll) {
    showErr(''); used('demo');
    fetch('/assets/limudim-poter-demo-fr.json').then(function (r) { return r.json(); }).then(function (j) { render(j, true, scroll); }).catch(function () { showErr('L’exemple n’a pas pu être chargé.'); });
  }
  $('pt-demo').addEventListener('click', function () { demo(true); });
  if (/[?&]demo=1/.test(location.search)) demo(false); // קישור ישיר לדוגמה

  // ---------- תצוגה ----------
  function tex(el, s) {
    if (window.katex) { try { window.katex.render(String(s), el, { throwOnError: false, displayMode: false, output: 'html' }); return; } catch (_) {} }
    el.textContent = s;
  }
  function verdictHtml(v) {
    if (!v) return '';
    if (v.ok) return '<div class="pt-badge ok"><b>✓ Vérifié</b><span>Un second vérificateur a trouvé les mêmes réponses' + (v.passed ? ', et ' + v.passed + ' vérification(s) à la calculatrice sont correctes' : '') + '.</span></div>';
    var why = [];
    if (v.disagree) why.push('Désaccord du second vérificateur sur ' + (v.disagree === 1 ? 'une partie' : v.disagree + ' parties'));
    if (v.failed) why.push((v.failed === 1 ? 'une vérification' : v.failed + ' vérifications') + ' à la calculatrice en échec');
    return '<div class="pt-badge warn"><b>⚠️ À vérifier avec le professeur</b><span>' + esc(why.join(', ') || 'Nous n’avons pas pu vérifier toutes les parties') + '. La partie concernée indique précisément quoi.</span></div>';
  }

  function render(d, demo, scroll) {
    var out = $('pt-out'); out.innerHTML = '';
    if (!d || d.readable === false) {
      showErr('Impossible de lire la question. ' + (d && d.question_text ? d.question_text : 'Reprenez la photo sous un bon éclairage, ou tapez la question.'));
      return;
    }
    var vparts = {}, checks = d.checks || [];
    ((d.verdict && d.verdict.parts) || []).forEach(function (p) { vparts[p.label] = p; });
    var sheet = document.createElement('article'); sheet.className = 'cx-sheet pt-sheet';
    var h = (demo ? '<p class="pt-demo-tag">Exemple – 35482, été 2024, question 5</p>' : '') + verdictHtml(d.verdict);
    if (d.topic) h += '<p class="pt-topic">' + esc(d.topic) + '</p>';
    h += '<details class="pt-qtext"' + (image ? '' : '') + '><summary>La question telle que le solveur l’a comprise</summary><p>' + esc(d.question_text).replace(/\n/g, '<br>') + '</p></details>';
    if ((d.given || []).length) h += '<h3>Données</h3><ul class="pt-given">' + d.given.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul>';
    sheet.innerHTML = h;

    (d.parts || []).forEach(function (p) {
      var sec = document.createElement('section'); sec.className = 'pt-part';
      var vp = vparts[p.label];
      var mark = vp ? (vp.agree === false ? '<span class="pt-mk warn" title="Le second vérificateur n’est pas d’accord">⚠️</span>' : (vp.checks_bad ? '<span class="pt-mk warn">⚠️</span>' : '<span class="pt-mk ok" title="Vérifié">✓</span>')) : '';
      sec.innerHTML = '<h3>Partie ' + esc(p.label) + ' ' + mark + '</h3>' + (p.ask ? '<p class="pt-ask">' + esc(p.ask) + '</p>' : '');
      var ol = document.createElement('ol'); ol.className = 'cx-steps';
      (p.steps || []).forEach(function (s) {
        var li = document.createElement('li');
        li.appendChild(document.createTextNode(s.say || ''));
        if (s.math) { var m = document.createElement('div'); m.className = 'pt-math'; m.setAttribute('dir', 'ltr'); tex(m, s.math); li.appendChild(m); }
        ol.appendChild(li);
      });
      sec.appendChild(ol);
      var ans = document.createElement('div'); ans.className = 'cx-ans pt-ans';
      ans.innerHTML = '<span>Réponse :</span> <b dir="auto"></b>'; ans.querySelector('b').textContent = p.answer || '';
      sec.appendChild(ans);
      if (vp && vp.agree === false) {
        var w = document.createElement('p'); w.className = 'pt-dis';
        w.textContent = 'Le second vérificateur a obtenu : ' + (vp.other || '—') + (vp.why ? '. ' + vp.why : '');
        sec.appendChild(w);
      }
      var mine = checks.filter(function (c) { return String(c.part) === String(p.label); });
      if (mine.length) {
        var ul = document.createElement('ul'); ul.className = 'pt-checks';
        mine.forEach(function (c) {
          var li = document.createElement('li');
          li.className = c.pass === true ? 'ok' : c.pass === false ? 'bad' : 'skip';
          li.textContent = (c.pass === true ? '✓ ' : c.pass === false ? '✗ ' : '– ') + (c.what || 'Vérification à la calculatrice') + (c.pass === false ? ' (en échec)' : c.skip ? ' (non vérifié)' : '');
          ul.appendChild(li);
        });
        var cap = document.createElement('p'); cap.className = 'pt-chcap'; cap.textContent = 'Vérifications à la calculatrice :';
        sec.appendChild(cap); sec.appendChild(ul);
      }
      sheet.appendChild(sec);
    });
    if (d.tip) { var tp = document.createElement('p'); tp.className = 'note pt-tip'; tp.textContent = '💡 ' + d.tip; sheet.appendChild(tp); }
    out.appendChild(sheet);

    var act = document.createElement('div'); act.className = 'btns pt-act';
    act.innerHTML = '<button type="button" class="btn" id="pt-again">Nouvelle question</button><button type="button" class="btn" id="pt-print">Imprimer</button>';
    out.appendChild(act);
    $('pt-again').addEventListener('click', function () { $('pt-q').value = ''; $('pt-imgx').click(); out.innerHTML = ''; $('pt-q').focus(); window.scrollTo({ top: $('pt-in').offsetTop - 20, behavior: 'smooth' }); });
    $('pt-print').addEventListener('click', function () { used('print'); window.print(); });
    if (!demo) {
      var sp = document.createElement('div'); sp.className = 'mx-support no-print';
      sp.innerHTML = '<p>💛 Le solveur est gratuit et a demandé de nombreuses heures de travail. S’il vous aide, vous pouvez contribuer à faire vivre le projet, même avec une petite somme.</p><a class="btn btn-line btn-sm" href="/kelim/#litmoch" data-support="1">Soutenir le projet</a>';
      sp.querySelector('a').addEventListener('click', function () { used('support_click'); });
      out.appendChild(sp);
    }
    if (d.cached) { var cf = document.createElement('p'); cf.className = 'note'; cf.textContent = '⚡ Quelqu’un a déjà posé cette question : la solution vérifiée est arrivée immédiatement (et n’est pas comptée dans votre quota).'; out.appendChild(cf); }
    if (typeof d.left === 'number') { var lf = document.createElement('p'); lf.className = 'note'; lf.textContent = 'Il vous reste aujourd’hui ' + d.left + ' question(s).'; out.appendChild(lf); }
    if (scroll !== false) sheet.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
})();
