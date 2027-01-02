/* הכיתה הווירטואלית – פורטל המורה (/limudim/kita/).
   כל הכיתות וההקבצות של המורה בקישור אישי אחד (#t=), מטלות עם דפי עבודה מועלים, מחשבון / סרטון / שיעור לכל תרגיל,
   שאלות לכיתה עם ניהול, התלמידים והנקודות. השרת: kelim-kita (tools/kita-worker). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('kp-app')) return;
  var API = (function () { try { var o = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?localStorage.getItem('kita-api'):null); if (o) return o; } catch (e) {} return /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://127.0.0.1:8796' : 'https://kelim-kita.gilad4049.workers.dev'; })();
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var usedOnce = {};
  function used(a, again) { if (usedOnce[a] && !again) return; usedOnce[a] = 1; if (window.toolUsed) window.toolUsed('kita_portal', { action: a }); }
  function call(path, body) {
    var ctl = window.AbortController ? new AbortController() : null; if (ctl) setTimeout(function () { ctl.abort(); }, 20000);
    return fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json().then(function (d) { d._s = r.status; return d; }); })
      .catch(function () { return { _s: 0, error: 'Impossible de joindre le serveur pour le moment. Vérifiez votre connexion Internet et réessayez.' }; });
  }
  function admin(act, x) { return call('/c/' + C.code + '/admin', Object.assign({ key: C.key, act: act }, x || {})); }
  function ago(t) {
    if (!t) return '—';
    var m = Math.round((Date.now() - t) / 60000);
    if (m < 1) return 'En ce moment'; if (m < 60) return '' + m + ' min'; var h = Math.round(m / 60); if (h < 24) return '' + h + ' h';
    var d = Math.round(h / 24); return d < 8 ? '' + d + ' jours' : new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'numeric' });
  }
  function toast(msg) { var t = $('kp-toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { t.hidden = true; }, 4500); }
  function err(id, msg) { var e = $(id); e.hidden = !msg; e.textContent = msg || ''; }
  function copy(text, okMsg) { try { navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, function () { prompt('Copier :', text); }); } catch (e) { prompt('Copier :', text); } }
  var TOPICS = [["seder", "Ordre des opérations"], ["shvarim", "Addition et soustraction de fractions"], ["achuzim", "Pourcentages"], ["mishvaa", "Équations à une inconnue"], ["pilug", "Développer les parenthèses et réduire les termes semblables"], ["pitagoras", "Théorème de Pythagore"], ["shorashim", "Équations du second degré et formule quadratique"], ["kefel", "Table de multiplication"], ["shetach", "Aire et périmètre"], ["kefel-shvarim", "Multiplier et diviser des fractions"], ["chezkot", "Puissances"], ["maarechet", "Système d'équations"], ["hiluk", "Division longue"], ["asroni", "Nombres décimaux"], ["memutza", "Moyenne"], ["yachas", "Rapport et proportionnalité"], ["histabrut", "Probabilités"], ["kav", "Fonction linéaire et graphique"], ["sidra", "Suite arithmétique"], ["merchak", "Distance entre deux points et milieu d'un segment"], ["parabola", "Fonction quadratique : sommet et points d'intersection"], ["trigo", "Trigonométrie dans un triangle rectangle"], ["gdila", "Croissance et décroissance (intérêts)"], ["stiya", "Médiane, mode et écart type"], ["nigzeret", "Dérivée d'un polynôme"], ["mashik", "Équation d'une tangente"], ["kitzon", "Points extrêmes"], ["integral", "Intégrales et aire sous une courbe"], ["maagal", "Équation d’un cercle"], ["normalit", "Loi normale"], ["handasit", "Suite géométrique"], ["sinusim", "Loi des sinus, loi des cosinus et aire d'un triangle"], ["tnua", "Problèmes de mouvement et de travail"], ["merchav", "Trigonométrie dans l'espace : la boîte"], ["rationalit", "Fonction rationnelle : domaine et asymptotes"], ["shoresh-f", "Fonction racine carrée : domaine et dérivée"], ["etz", "Probabilités : arbres pondérés et probabilité conditionnelle"], ["trig-nigzeret", "Dérivée de sin et cos"], ["vektor", "Vecteurs"], ["merukav", "Nombres complexes"], ["logaritm", "Logarithmes et équations exponentielles"], ["exp-ln", "La dérivée de e et de ln"], ["piramida", "Pyramide : arête, hauteur et angles"], ["dimyon", "Triangles semblables"], ["zaviot-maagal", "Angles dans un cercle"], ["parametr", "Étude de fonction avec paramètre"], ["induktzia", "Récurrence"], ["nefach-sivuv", "Volume d'un solide de révolution"]];

  // ---------- הפורטל האישי: קישור אחד לכל הכיתות (#t=tid.tkey) ----------
  var HUB = lsGet('kita-hub', null), CL = [], C = null, tab = 'hw';
  var hp = new URLSearchParams(location.hash.slice(1));
  var ht = (hp.get('t') || '').match(/^([a-z0-9]{10})\.([a-z0-9]{24})$/);
  if (ht) { HUB = { tid: ht[1], tkey: ht[2] }; lsSet('kita-hub', HUB); }
  var addFromLink = /^\d{6}$/.test(hp.get('c') || '') && /^[a-z0-9]{24}$/.test(hp.get('k') || '') ? { code: hp.get('c'), key: hp.get('k'), name: '' } : null;
  var LOCAL = lsGet('kita-teach', []); // כיתות שנפתחו בדפים הקודמים (מחברת / כיתה משחקת) בטלפון הזה

  function hub(act, x) { return call('/t/x', Object.assign({ tid: HUB.tid, tkey: HUB.tkey, act: act }, x || {})); }
  function myLink() { return location.origin + '/limudim/kita/#t=' + HUB.tid + '.' + HUB.tkey; }
  function ensureHub() {
    if (HUB) return Promise.resolve(true);
    return call('/t/new', {}).then(function (d) { if (!d.ok) { toast(d.error); return false; } HUB = { tid: d.tid, tkey: d.tkey }; lsSet('kita-hub', HUB); used('hub_new'); return true; });
  }
  function loadHub() {
    var extra = LOCAL.slice(); if (addFromLink) extra.unshift(addFromLink);
    if (!HUB && !extra.length) { render(); return; }
    ensureHub().then(function (ok) {
      if (!ok) { CL = extra; render(); return; }
      hub('get').then(function (d) {
        if (!d.ok) { $('kp-hub-err').hidden = false; $('kp-hub-err').textContent = d.error; CL = extra; render(); return; }
        CL = d.classes;
        var missing = extra.filter(function (x) { return !CL.some(function (c) { return c.code === x.code; }); });
        (function next(i) {
          if (i >= missing.length) { render(); return; }
          hub('add', { code: missing[i].code, key: missing[i].key, name: missing[i].name }).then(function (r) { if (r.ok) CL = r.classes; next(i + 1); });
        })(0);
      });
    });
  }

  // ---------- הכיתות ----------
  function render() {
    $('kp-loading').hidden = true;
    var cur = lsGet('kita-portal-cur', '');
    if (addFromLink) cur = addFromLink.code;
    C = CL.filter(function (c) { return c.code === cur; })[0] || CL[0] || null;
    $('kp-classes').innerHTML = CL.map(function (c) { return '<button type="button" class="kp-cl' + (C && c.code === C.code ? ' on' : '') + '" data-code="' + c.code + '"' + (C && c.code === C.code ? ' aria-current="true"' : '') + '><b>' + esc(c.name) + '</b><span dir="ltr">' + c.code + '</span></button>'; }).join('') +
      '<button type="button" class="kp-cl kp-cl-new" id="kp-new-b">➕ Classe / groupe</button>';
    $('kp-mine').hidden = !HUB || !CL.length;
    if (HUB) $('kp-mylink').value = myLink();
    $('kp-start').hidden = !!CL.length; $('kp-new').hidden = !!CL.length;
    if (!CL.length) { $('kp-class').hidden = true; return; }
    openClass();
  }
  $('kp-classes').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'kp-new-b') { $('kp-new').hidden = false; $('kp-cname').focus(); return; }
    lsSet('kita-portal-cur', b.dataset.code); addFromLink = null; render();
  });
  $('kp-create').addEventListener('click', function () {
    var b = this; b.disabled = true; err('kp-cerr', '');
    var name = $('kp-cname').value.trim();
    call('/create', { name: name, teacher: $('kp-cteacher').value }).then(function (d) {
      if (!d.ok) { b.disabled = false; return err('kp-cerr', d.error); }
      var c = { code: d.code, key: d.key, name: name };
      LOCAL = [c].concat(LOCAL); lsSet('kita-teach', LOCAL); // גם הדפים הקודמים (מעקב חי, כיתה משחקת) מכירים אותה
      ensureHub().then(function () {
        hub('add', c).then(function (r) {
          b.disabled = false; if (r.ok) CL = r.classes; else CL = [c].concat(CL);
          $('kp-cname').value = ''; $('kp-new').hidden = true; lsSet('kita-portal-cur', c.code); used('class_new', true); render();
          toast('✓ La classe est ouverte. Envoyez maintenant le lien à vos élèves.');
        });
      });
    });
  });
  $('kp-copymine').addEventListener('click', function () { copy(myLink(), '✓ Votre lien personnel a été copié. Conservez-le en lieu sûr.'); used('hub_copy'); });
  $('kp-wamine').addEventListener('click', function () { window.open('https://wa.me/?text=' + encodeURIComponent('Mon lien personnel vers le portail enseignant (ne pas l\'envoyer aux élèves) :\n' + myLink()), '_blank'); used('hub_wa'); });

  function sLink() { return location.origin + '/limudim/kita/talmidim/?kita=' + C.code; }
  function openClass() {
    $('kp-class').hidden = false;
    $('kp-cl-name').textContent = C.name; $('kp-code').textContent = C.code;
    $('kp-slink').value = sLink();
    $('kp-live').href = '/limudim/machberet/kita/#c=' + C.code + '&k=' + C.key;
    $('kp-gifts').href = '/kelim/chashiva/kita/more/#c=' + C.code + '&k=' + C.key;
    $('kp-proj').href = '/limudim/kita/makren/#c=' + C.code + '&k=' + C.key;
    setTab(tab);
  }
  $('kp-copy').addEventListener('click', function () { copy(sLink(), '✓ Le lien élèves a été copié'); used('slink_copy'); });
  $('kp-wa').addEventListener('click', function () {
    window.open('https://wa.me/?text=' + encodeURIComponent('📚 ' + C.name + ' – notre classe virtuelle\nEntrez ici, choisissez un pseudo (pas de nom complet) et lancez-vous :\n' + sLink() + '\nCode de classe : ' + C.code), '_blank'); used('slink_wa');
  });
  $('kp-rename').addEventListener('click', function () {
    var n = prompt('Nouveau nom de la classe / du groupe :', C.name); if (!n || !n.trim()) return;
    admin('settings', { name: n }).then(function (d) {
      if (!d.ok) return toast(d.error);
      C.name = n.trim(); if (HUB) hub('rename', { code: C.code, name: n }).then(function (r) { if (r.ok) CL = r.classes; render(); }); else render();
    });
  });
  $('kp-remove').addEventListener('click', function () {
    if (!confirm('Retirer « ' + C.name + ' » du portail ? La classe elle-même n\'est pas supprimée, et vous pourrez la rétablir avec son lien enseignant.')) return;
    LOCAL = LOCAL.filter(function (c) { return c.code !== C.code; }); lsSet('kita-teach', LOCAL);
    if (HUB) hub('del', { code: C.code }).then(function (r) { if (r.ok) CL = r.classes; render(); });
  });

  // ---------- לשוניות ----------
  var TABS = ['hw', 'forum', 'kids', 'fun', 'par'];
  function setTab(t) {
    tab = t;
    TABS.forEach(function (x) { $('kp-t-' + x).setAttribute('aria-selected', x === t ? 'true' : 'false'); $('kp-p-' + x).hidden = x !== t; });
    if (t === 'hw') loadHw(); else if (t === 'forum') loadForum(); else if (t === 'kids') { loadKids(); loadNotes(); } else if (t === 'fun') { loadKids(); race(); } else loadPar();
  }
  TABS.forEach(function (x) { $('kp-t-' + x).addEventListener('click', function () { setTab(x); used('tab_' + x); }); });
  setInterval(function () { if (!C || document.hidden) return; if (tab === 'forum') loadForum(); else if (tab === 'hw') loadHw(); }, 40000);

  // ---------- מטלה חדשה: דפים ותרגילים ----------
  var PAGES = []; // { data (base64 בלי הקידומת), mime, url }
  function pageThumbs() {
    $('kp-thumbs').innerHTML = PAGES.map(function (p, i) { return '<figure><img src="' + p.url + ' » alt="Page ' + (i + 1) + ' »><figcaption>Page ' + (i + 1) + ' <button type="button" class="linkish" data-rm="' + i + ' » aria-label="Retirer la page ' + (i + 1) + '">✕</button></figcaption></figure>'; }).join('');
    $('kp-pgcount').textContent = PAGES.length ? PAGES.length + ' pages' : '';
    fillPgSelects();
  }
  $('kp-thumbs').addEventListener('click', function (e) { var b = e.target.closest('[data-rm]'); if (b) { PAGES.splice(+b.dataset.rm, 1); pageThumbs(); } });
  function shrink(src, cb) { // תמונה -> JPEG ברוחב עד 1500 פיקסלים, עד ~600KB
    var img = new Image();
    img.onload = function () {
      var w = img.naturalWidth, h = img.naturalHeight, s = Math.min(1, 1500 / w), cv = document.createElement('canvas');
      cv.width = Math.round(w * s); cv.height = Math.round(h * s);
      var x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(img, 0, 0, cv.width, cv.height);
      var q = 0.82, url = cv.toDataURL('image/jpeg', q);
      while (url.length > 820000 && q > 0.4) { q -= 0.12; url = cv.toDataURL('image/jpeg', q); }
      cb(url);
    };
    img.onerror = function () { cb(null); };
    img.src = src;
  }
  function addUrl(url) { if (url && PAGES.length < 20) PAGES.push({ url: url, data: url.split(',')[1], mime: 'image/jpeg' }); }
  function loadPdfJs(cb) {
    if (window.pdfjsLib) return cb(window.pdfjsLib);
    var s = document.createElement('script'); s.src = '/assets/vendor/pdfjs/pdf.min.js';
    s.onload = function () { window.pdfjsLib.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.js'; cb(window.pdfjsLib); };
    s.onerror = function () { toast('Impossible d\'ouvrir le PDF. Vous pouvez photographier la feuille et téléverser l\'image.'); };
    document.head.appendChild(s);
  }
  $('kp-files').addEventListener('change', function () {
    var files = Array.prototype.slice.call(this.files || []); this.value = '';
    $('kp-pgst').textContent = 'Préparation des pages…';
    (function next(i) {
      if (i >= files.length || PAGES.length >= 20) { $('kp-pgst').textContent = PAGES.length >= 20 ? 'Vous pouvez ajouter jusqu\'à 20 pages par devoir.' : ''; pageThumbs(); return; }
      var f = files[i];
      if (/pdf$/i.test(f.type) || /\.pdf$/i.test(f.name)) {
        loadPdfJs(function (pdfjs) {
          f.arrayBuffer().then(function (buf) { return pdfjs.getDocument({ data: buf }).promise; }).then(function (doc) {
            (function pg(n) {
              if (n > doc.numPages || PAGES.length >= 20) { next(i + 1); return; }
              doc.getPage(n).then(function (page) {
                var vp = page.getViewport({ scale: 1 }), sc = Math.min(2.2, 1500 / vp.width), v2 = page.getViewport({ scale: sc });
                var cv = document.createElement('canvas'); cv.width = Math.round(v2.width); cv.height = Math.round(v2.height);
                var x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
                page.render({ canvasContext: x, viewport: v2 }).promise.then(function () { shrink(cv.toDataURL('image/png'), function (u) { addUrl(u); pageThumbs(); pg(n + 1); }); });
              });
            })(1);
          }).catch(function () { toast('Le fichier ' + f.name + ' n\'a pas pu être ouvert.'); next(i + 1); });
        });
      } else if (/^image\//.test(f.type)) {
        var r = new FileReader(); r.onload = function () { shrink(r.result, function (u) { addUrl(u); pageThumbs(); next(i + 1); }); }; r.readAsDataURL(f);
      } else next(i + 1);
    })(0);
    used('pages_add');
  });

  function exRow(o) {
    o = o || {};
    var li = document.createElement('li'); li.className = 'kp-exrow';
    li.innerHTML = '<div class="kp-exline"><input class="kh-in kp-exq" dir="ltr" maxlength="200" placeholder="x^2-5x+6=0" aria-label="L\'exercice">' +
      '<label class="kp-frompg"><input type="checkbox" class="kp-pg-on"> D\'après la feuille</label><select class="kh-in kp-pg" aria-label="Quelle page" hidden></select>' +
      '<button type="button" class="linkish kp-exdel" aria-label="Supprimer l\'exercice">✕</button></div>' +
      '<details class="kp-exmore"><summary>Calculatrice, vidéo, leçon, indice et réponse</summary><div class="kp-exgrid">' +
      '<label>🧮 Calculatrice<select class="kh-in kp-tl"><option value="sci">Calculatrice scientifique</option><option value="graph">Calculatrice et graphiques</option><option value="exam">Mode examen</option><option value="none">Pas de calculatrice</option></select></label>' +
      '<label>▶️ Vidéo explicative (lien YouTube)<input class="kh-in kp-v" dir="ltr" placeholder="https://youtu.be/…"></label>' +
      '<label>🎬 Courte leçon du site<select class="kh-in kp-top"><option value="">— Aucune —</option>' + TOPICS.map(function (t) { return '<option value="' + t[0] + '">' + t[1] + '</option>'; }).join('') + '</select></label>' +
      '<label>💡 Indice prêt à l\'emploi (les élèves ne le voient qu\'après envoi)<input class="kh-in kp-h" maxlength="300"></label>' +
      '<label>🔓 Réponse prête à l\'emploi<input class="kh-in kp-a" dir="ltr" maxlength="300"></label></div></details>';
    if (o.q) li.querySelector('.kp-exq').value = o.q;
    if (o.pg) { li.querySelector('.kp-pg-on').checked = true; }
    $('kp-exlist').appendChild(li); fillPgSelects(); syncRow(li);
    if (o.pg) li.querySelector('.kp-pg').value = String(o.pg);
    return li;
  }
  function syncRow(li) {
    var on = li.querySelector('.kp-pg-on').checked, q = li.querySelector('.kp-exq');
    li.querySelector('.kp-pg').hidden = !on;
    q.placeholder = on ? 'Facultatif : le numéro de la question sur la feuille, par ex. 3a' : 'x^2-5x+6=0';
    q.dir = on ? 'rtl' : 'ltr';
  }
  function fillPgSelects() {
    var n = Math.max(1, PAGES.length);
    Array.prototype.forEach.call(document.querySelectorAll('.kp-pg'), function (s) {
      var v = s.value || '1'; s.innerHTML = ''; for (var i = 1; i <= n; i++) s.insertAdjacentHTML('beforeend', '<option value="' + i + '">Page ' + i + '</option>'); s.value = +v <= n ? v : '1';
    });
  }
  $('kp-exlist').addEventListener('change', function (e) { if (e.target.classList.contains('kp-pg-on')) syncRow(e.target.closest('li')); });
  $('kp-exlist').addEventListener('click', function (e) { if (e.target.closest('.kp-exdel')) { e.target.closest('li').remove(); if (!$('kp-exlist').children.length) exRow(); } });
  $('kp-exadd').addEventListener('click', function () { exRow().querySelector('.kp-exq').focus(); });
  $('kp-pgadd').addEventListener('click', function () {
    var n = Math.max(1, Math.min(20, +$('kp-pgn').value || 0));
    var first = $('kp-exlist').children[0];
    if ($('kp-exlist').children.length === 1 && !first.querySelector('.kp-exq').value.trim() && !first.querySelector('.kp-pg-on').checked) first.remove();
    for (var i = 0; i < n; i++) exRow({ pg: 1 });
    used('pg_questions');
  });
  exRow();

  var BANK = [["meunach", "🧾", "Addition, soustraction et multiplication en colonnes", "Niveaux CP–CE2"], ["kefel", "✖️", "Table de multiplication", "Niveaux 2 à 3"], ["seder", "🧮", "Ordre des opérations", "Niveaux 3–6"], ["hiluk", "➗", "Division longue", "Niveaux 4 à 5"], ["shetach", "▭", "Aire et périmètre", "Niveaux 4 à 7"], ["hashvaat-shvarim", "⚖️", "Comparer, élargir et simplifier des fractions", "Niveaux 4 à 5"], ["shvarim", "🍕", "Addition et soustraction de fractions", "Niveaux 4–6"], ["asroni", "🔢", "Nombres décimaux", "Niveaux 5e–4e"], ["kefel-shvarim", "🍰", "Multiplier et diviser des fractions", "6e"], ["memutza", "📊", "Moyenne", "Niveaux 5e–4e et 3e"], ["achuzim", "％", "Pourcentages", "Niveaux 6 et 8"], ["yachas", "🍹", "Rapport et proportionnalité", "Niveaux 6 et 8"], ["igul", "⭕", "Circonférence et aire d'un cercle", "Niveaux 6e–5e"], ["gufim", "📦", "Solides : pavé, prisme, cylindre et cône", "Niveaux 6e–5e"], ["mechuvanim", "➖", "Nombres relatifs : additionner, soustraire, multiplier et diviser", "Classe de 7e"], ["tzirim", "🗺️", "Plan de coordonnées : points, segments et aires", "Classe de 7e"], ["zaviot", "📐", "Angles : adjacents, opposés par le sommet et dans un triangle", "Niveaux 7–8"], ["bituyim", "🔤", "Expressions algébriques et substitution", "Classe de 7e"], ["shchiut", "📋", "Fréquence, fréquence relative et mode", "Niveaux 7–8"], ["histabrut", "🎲", "Probabilités", "Niveaux 7 à 9"], ["pilug", "🔓", "Développer les parenthèses et réduire les termes semblables", "Niveaux 7 et 9"], ["mishvaa", "⚖️", "Équations à une inconnue", "Niveaux 7–8"], ["chezkot", "⚡", "Puissances", "Niveaux 7 et 9"], ["pitagoras", "📐", "Théorème de Pythagore", "Niveaux 7 à 9"], ["grafim", "🧭", "Lecture de tableaux et de graphiques, introduction aux fonctions", "Niveaux 8 à 9"], ["kav", "📈", "Fonction linéaire et graphique", "Niveaux 8 à 9"], ["i-shivyon", "↔️", "Inéquations du premier degré", "Niveaux 8 à 9"], ["hafifa", "🔺", "Triangles isométriques et triangle isocèle", "Niveaux 8 à 9"], ["maarechet", "🔗", "Système d'équations", "Niveaux 8 à 9"], ["kefel-mekutzar", "🧮", "Développement des parenthèses et identités remarquables", "Troisième"], ["gorem-meshutaf", "🧲", "Factorisation : mise en facteur commun", "Troisième"], ["mechanim", "➗", "Équations avec dénominateurs et domaine", "Troisième"], ["shorashim", "√", "Équations du second degré et formule quadratique", "Niveaux 9 à 10"], ["i-shivyon-ribui", "🌗", "Inéquation du second degré", "Classe de 3e et baccalauréat"], ["merubaim", "🔷", "Quadrilatères : parallélogramme, losange, cerf-volant et trapèze", "Troisième"], ["peulot", "↔️", "Transformations de fonctions : translations, symétries et valeur absolue", "bac"], ["regresia", "📍", "Droite de régression et corrélation", "bac"], ["trig-yechida", "🔄", "Cercle trigonométrique, identités et équations trigonométriques", "bac"], ["thales", "📐", "Théorème de Thalès et théorème de la bissectrice", "bac"], ["chatchei-charut", "🥚", "Parabole, ellipse et hyperbole comme lieux géométriques", "bac"], ["bernoulli", "🎯", "Formule de Bernoulli : probabilité de succès dans des épreuves répétées", "bac"], ["tichnun-lineari", "🏭", "Programmation linéaire : profit maximal", "bac"], ["sidra", "🪜", "Suite arithmétique", "bac"], ["merchak", "📍", "Distance entre deux points et milieu d'un segment", "bac"], ["parabola", "🌈", "Fonction quadratique : sommet et points d'intersection", "bac"], ["trigo", "📏", "Trigonométrie dans un triangle rectangle", "bac"], ["gdila", "💰", "Croissance et décroissance (intérêts)", "bac"], ["stiya", "📉", "Médiane, mode et écart type", "bac"], ["nigzeret", "🧭", "Dérivée d'un polynôme", "bac"], ["mashik", "↗️", "Équation d'une tangente", "bac"], ["kitzon", "⛰️", "Points extrêmes", "bac"], ["integral", "∫", "Intégrales et aire sous une courbe", "bac"], ["maagal", "⭕", "Équation d’un cercle", "bac"], ["normalit", "🔔", "Loi normale", "bac"], ["handasit", "✖", "Suite géométrique", "bac"], ["sinusim", "🔺", "Loi des sinus, loi des cosinus et aire d'un triangle", "bac"], ["etz", "🌳", "Probabilités : arbres pondérés et probabilité conditionnelle", "bac"], ["tnua", "🚗", "Problèmes de mouvement et de travail", "bac"], ["rationalit", "🎢", "Fonction rationnelle : domaine et asymptotes", "bac"], ["shoresh-f", "🌱", "Fonction racine carrée : domaine et dérivée", "bac"], ["merchav", "📦", "Trigonométrie dans l'espace : la boîte", "bac"], ["trig-nigzeret", "〰️", "Dérivée de sin et cos", "bac"], ["piramida", "⛺", "Pyramide : arête, hauteur et angles", "bac"], ["vektor", "➡️", "Vecteurs", "bac"], ["merukav", "🌀", "Nombres complexes", "bac"], ["logaritm", "🔍", "Logarithmes et équations exponentielles", "bac"], ["exp-ln", "🧪", "La dérivée de e et de ln", "bac"], ["dimyon", "🪞", "Triangles semblables", "bac"], ["zaviot-maagal", "🎯", "Angles dans un cercle", "bac"], ["parametr", "🎛️", "Étude de fonction avec paramètre", "bac"], ["induktzia", "🁢", "Récurrence", "bac"], ["nefach-sivuv", "🏺", "Volume d'un solide de révolution", "bac"]];
  // ---------- מאגר השיעורים של האתר: 72 נושאים, שולחים לכיתה כ"הכנה לשיעור" ----------
  function band(g) { var m = (g || '').match(/כית(?:ות|ה) ([א-ת])/); if (!m) return 'bg'; if ('bcdef'.indexOf(m[1]) >= 0) return 'ys'; return 'ghi'.indexOf(m[1]) >= 0 ? 'zt' : 'bg'; }
  var bandF = 'all';
  function renderBank() {
    var q = $('kp-bq').value.trim();
    var l = BANK.filter(function (t) { return (bandF === 'all' || band(t[3]) === bandF) && (!q || t[2].indexOf(q) >= 0); });
    $('kp-bgrid').innerHTML = l.map(function (t) {
      return '<div class="kp-bk"><span class="kp-bk-e" aria-hidden="true">' + t[1] + '</span><b>' + esc(t[2]) + '</b><small>' + esc(t[3] || 'bac') + '</small>' +
        '<span class="btns"><button type="button" class="btn btn-sm btn-gold" data-bsend="' + t[0] + '">📨 Envoyer à la classe</button><a class="btn btn-sm" href="/limudim/matematika/#' + t[0] + '" target="_blank" rel="noopener">👀 Aperçu</a></span></div>';
    }).join('') || '<p class="note">Nous n\'avons pas trouvé ce thème. Vous pouvez nous demander de l\'ajouter.</p>';
  }
  $('kp-bfilter').addEventListener('click', function (e) {
    var b = e.target.closest('[data-band]'); if (!b) return; bandF = b.dataset.band;
    Array.prototype.forEach.call(this.querySelectorAll('[data-band]'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    renderBank();
  });
  $('kp-bq').addEventListener('input', renderBank);
  $('kp-bank').addEventListener('toggle', function () { if (this.open) { renderBank(); used('bank_open'); } });
  $('kp-bgrid').addEventListener('click', function (e) {
    var b = e.target.closest('[data-bsend]'); if (!b) return;
    var t = BANK.filter(function (x) { return x[0] === b.dataset.bsend; })[0];
    $('kp-newhw').open = true; document.querySelector('input[name="kp-kind"][value="prep"]').click();
    $('kp-ptop').value = t[0]; $('kp-title').value = 'Leçon : ' + t[2];
    $('kp-bank').open = false; $('kp-newhw').scrollIntoView({ behavior: 'smooth', block: 'start' });
    toast('📚 La leçon a été ajoutée au devoir. Vous pouvez ajouter une date et des questions, puis « Donner à la classe ».'); used('bank_pick', true);
  });
  $('kp-ptop').innerHTML = '<option value="">— Aucune, seulement ma vidéo —</option>' + BANK.map(function (t) { return '<option value="' + t[0] + '">' + t[1] + ' ' + t[2] + '</option>'; }).join('');

  // ---------- הכנה לשיעור: סרטון + עד 3 שאלות ----------
  function kind() { var r = document.querySelector('input[name="kp-kind"]:checked'); return r ? r.value : ''; }
  Array.prototype.forEach.call(document.querySelectorAll('input[name="kp-kind"]'), function (r) {
    r.addEventListener('change', function () { var p = kind() === 'prep'; $('kp-prepparts').hidden = !p; $('kp-hwparts').hidden = p; if (p && !$('kp-title').value) $('kp-title').placeholder = 'Par exemple : Préparation du cours – dérivées'; used('kind_' + (p ? 'prep' : 'hw')); });
  });
  $('kp-pq').innerHTML = [1, 2, 3].map(function (i) {
    return '<fieldset class="kp-pqrow"><legend>Question ' + i + '</legend><input class="kh-in kp-pq-q" maxlength="200" placeholder="La question, par ex. : Quelle est la dérivée de x² ?">' +
      '<div class="kp-2"><input class="kh-in kp-pq-ok" maxlength="80" placeholder="✓ La bonne réponse"><input class="kh-in kp-pq-no" maxlength="160" placeholder="✗ Mauvaises réponses, séparées par des virgules"></div></fieldset>';
  }).join('');
  function prepData() {
    return { v: $('kp-pv').value.trim(), top: $('kp-ptop').value, q: Array.prototype.map.call(document.querySelectorAll('.kp-pqrow'), function (f) {
      var q = f.querySelector('.kp-pq-q').value.trim(), ok = f.querySelector('.kp-pq-ok').value.trim(), no = f.querySelector('.kp-pq-no').value.split(/[,،]/).map(function (x) { return x.trim(); }).filter(Boolean);
      return q && ok && no.length ? { q: q, a: [ok].concat(no.slice(0, 3)) } : null;
    }).filter(Boolean) };
  }
  function resetNew() {
    PAGES = []; pageThumbs(); $('kp-title').value = ''; $('kp-due').value = ''; $('kp-note').value = ''; $('kp-exlist').innerHTML = ''; exRow();
    $('kp-pv').value = ''; $('kp-ptop').value = ''; $('kp-mar').checked = false; $('kp-mar-d').hidden = true; Array.prototype.forEach.call(document.querySelectorAll('.kp-pqrow input'), function (i) { i.value = ''; });
    $('kp-newhw').open = false; loadHw();
  }

  $('kp-mar').addEventListener('change', function () { $('kp-mar-d').hidden = !this.checked; if (this.checked && !$('kp-title').value) $('kp-title').value = 'Marathon de révision d\'examen'; used('mar_toggle'); });
  $('kp-send').addEventListener('click', function () {
    var b = this; err('kp-err', '');
    if (kind() === 'prep') {
      if (!$('kp-title').value.trim()) { err('kp-err', 'Saisissez un titre, par ex. : Préparation du cours – dérivées.'); $('kp-title').focus(); return; }
      if (!$('kp-pv').value.trim() && !$('kp-ptop').value) { err('kp-err', 'Choisissez une leçon dans la bibliothèque ou collez un lien vidéo.'); $('kp-ptop').focus(); return; }
      b.disabled = true;
      admin('hw_new', { kind: 'prep', title: $('kp-title').value, due: $('kp-due').value, note: $('kp-note').value, prep: prepData() }).then(function (d) {
        b.disabled = false; if (!d.ok) return err('kp-err', d.error);
        used('prep_new', true); resetNew(); toast('✓ La préparation du cours a été envoyée à la classe');
      });
      return;
    }
    var ex = Array.prototype.map.call($('kp-exlist').children, function (li, i) {
      var pgOn = li.querySelector('.kp-pg-on').checked, q = li.querySelector('.kp-exq').value.trim();
      return { q: pgOn ? (q ? 'Question ' + q + ' d\'après la feuille' : '') : q, pg: pgOn ? +li.querySelector('.kp-pg').value : 0, tl: li.querySelector('.kp-tl').value, v: li.querySelector('.kp-v').value.trim(), top: li.querySelector('.kp-top').value, h: li.querySelector('.kp-h').value.trim(), a: li.querySelector('.kp-a').value.trim() };
    }).filter(function (e) { return e.q || e.pg; });
    if (!$('kp-title').value.trim()) { err('kp-err', 'Saisissez un titre pour le devoir, par ex. : Fiche – équations.'); $('kp-title').focus(); return; }
    if (!ex.length) { err('kp-err', 'Il vous faut au moins un exercice. Si les exercices figurent sur la feuille téléversée : « Combien de questions sur la feuille ? » ← Ajouter.'); return; }
    if (ex.some(function (e) { return e.pg; }) && !PAGES.length) { err('kp-err', 'Vous avez indiqué des exercices « D\'après la feuille », mais vous n\'avez pas encore téléversé la feuille.'); return; }
    b.disabled = true; $('kp-sendst').textContent = 'Envoi…';
    if ($('kp-mar').checked && !$('kp-due').value) { err('kp-err', 'Un marathon de révision nécessite une date : l\'échéance (jour de l\'examen).'); $('kp-due').focus(); return; }
    admin('hw_new', { title: $('kp-title').value, due: $('kp-due').value, note: $('kp-note').value, ex: ex, mar: $('kp-mar').checked ? +$('kp-marp').value : 0 }).then(function (d) {
      if (!d.ok) { b.disabled = false; $('kp-sendst').textContent = ''; return err('kp-err', d.error); }
      var id = d.id;
      (function up(i) {
        if (i >= PAGES.length) {
          b.disabled = false; $('kp-sendst').textContent = '';
          used('hw_new', true); resetNew(); toast('✓ Le devoir a été envoyé à la classe');
          return;
        }
        $('kp-sendst').textContent = 'Téléversement de la fiche : page ' + (i + 1) + ' sur ' + PAGES.length + '…';
        admin('hw_page', { hw: id, i: i, mime: PAGES[i].mime, data: PAGES[i].data }).then(function (r) {
          if (!r.ok) { b.disabled = false; $('kp-sendst').textContent = ''; err('kp-err', 'Le devoir a été envoyé, mais la page ' + (i + 1) + ' n\'a pas pu être téléversée : ' + r.error); loadHw(); return; }
          up(i + 1);
        });
      })(0);
    });
  });

  // ---------- רשימת המטלות ----------
  function loadHw() {
    admin('hw_list').then(function (d) {
      if (!d.ok) { $('kp-hwlist').innerHTML = '<p class="pt-err">' + esc(d.error) + '</p>'; return; }
      $('kp-nst').textContent = d.students + ' élèves dans la classe';
      $('kp-hwlist').innerHTML = d.hw.length ? d.hw.map(function (h) {
        var pct = d.students ? Math.round(h.full / d.students * 100) : 0;
        var late = h.due && new Date(h.due + 'T23:59:00') < Date.now(), left = d.students - h.full;
        var acts = '<button type="button" class="btn btn-sm" data-open="' + h.id + '" data-v="' + (h.open ? 0 : 1) + '">' + (h.open ? 'Fermer' : 'Rouvrir') + '</button><button type="button" class="btn btn-sm" data-del="' + h.id + '">Supprimer</button>';
        if (h.open && left > 0) acts = '<button type="button" class="btn btn-sm" data-remind="' + h.id + '">🔔 Envoyer un rappel à ' + left + ' qui n\'ont pas terminé</button>' + acts;
        if (h.kind === 'prep') {
          return '<div class="kp-card kp-tcard' + (h.open ? '' : ' is-closed') + '"><span class="kp-card-t"><b>' + esc(h.title) + '</b><span class="kp-tag">🎬 Préparation du cours</span>' +
            (h.due ? '<span class="kp-tag' + (late ? ' warn' : '') + '">📅 ' + new Date(h.due + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'numeric' }) + '</span>' : '') + (h.open ? '' : '<span class="kp-tag">Fermé</span>') + '</span>' +
            '<span class="kp-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></span><span class="kp-sub">' + h.full + ' sur ' + d.students + ' ont regardé et répondu' + (h.full ? ' · ' + h.okSum + ' bonnes réponses' : '') + '</span>' +
            '<span class="btns"><button type="button" class="btn btn-sm btn-gold" data-pv="' + h.id + '">👀 Qui a regardé et ce qu\'ils ont répondu</button>' + acts + '</span><div class="kp-pvbox" id="pv-' + h.id + '" hidden></div></div>';
        }
        return '<div class="kp-card kp-tcard' + (h.open ? '' : ' is-closed') + '"><span class="kp-card-t"><b>' + esc(h.title) + '</b>' +
          (h.mar ? '<span class="kp-tag">🏃 Marathon · objectif ' + h.mar + '%</span>' : '') + (h.np ? '<span class="kp-tag">📄 ' + h.np + ' p.</span>' : '') + (h.due ? '<span class="kp-tag">📅 ' + new Date(h.due + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'numeric' }) + '</span>' : '') + (h.open ? '' : '<span class="kp-tag">Fermé</span>') + (h.stuck ? '<span class="kp-tag warn">🙋 ' + h.stuck + ' bloqué(s)</span>' : '') + '</span>' +
          '<span class="kp-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></span><span class="kp-sub">' + h.full + ' sur ' + d.students + ' ont tout terminé · ' + h.who + ' ont commencé · ' + h.n + ' exercices</span>' +
          '<span class="btns"><a class="btn btn-sm btn-gold" href="/limudim/machberet/kita/#c=' + C.code + '&k=' + C.key + '">📊 Suivi en direct et indices</a>' + acts + '</span></div>';
      }).join('') : '<p class="note">Aucun devoir pour le moment. Cliquez sur « Nouveau devoir » ci-dessus.</p>';
    });
  }
  $('kp-hwlist').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.remind) { b.disabled = true; admin('remind', { hw: b.dataset.remind }).then(function (d) { toast(d.ok ? '🔔 Un rappel personnel a été envoyé à ' + d.n + ' élèves' : d.error); used('remind', true); }); }
    else if (b.dataset.pv) {
      var box = $('pv-' + b.dataset.pv); if (!box.hidden) { box.hidden = true; return; }
      admin('prep_view', { hw: b.dataset.pv }).then(function (d) {
        if (!d.ok) return toast(d.error);
        var q = d.prep.q || [];
        box.hidden = false;
        box.innerHTML = '<table class="kp-tbl"><thead><tr><th>Pseudo</th><th>Regardé</th>' + q.map(function (x, i) { return '<th title="' + esc(x.q) + '">Q' + (i + 1) + '</th>'; }).join('') + '</tr></thead><tbody>' + d.rows.map(function (r) {
          return '<tr><td><b>' + esc(r.nick) + '</b></td><td>' + (r.done ? '✓' : '—') + '</td>' + q.map(function (x, i) { var a = r.ans[i]; return '<td>' + (!r.done || a === undefined || a < 0 ? '·' : a === 0 ? '✓' : '✗') + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table>' + (q.length ? '<p class="note">' + q.map(function (x, i) { var n = d.rows.filter(function (r) { return r.done; }).length, okn = d.rows.filter(function (r) { return r.ans[i] === 0; }).length; return 'S' + (i + 1) + ': ' + esc(x.q) + ' – ' + okn + '/' + n + ' correct(e)s'; }).join('<br>') + '</p>' : '');
      });
    }
    else if (b.dataset.open) admin('hw_open', { hw: b.dataset.open, open: +b.dataset.v }).then(loadHw);
    else if (b.dataset.del && confirm('Supprimer le devoir, la fiche et les travaux des élèves à ce sujet ?')) admin('hw_del', { hw: b.dataset.del }).then(loadHw);
  });

  // ---------- שאלות לכיתה ----------
  var FD = null;
  function loadForum() { admin('forum').then(function (d) { if (!d.ok) { $('kp-posts').innerHTML = '<p class="pt-err">' + esc(d.error) + '</p>'; return; } FD = d; renderForum(); }); }
  function pHtml(p) {
    return '<div class="kp-post' + (p.teacher ? ' is-t' : '') + (p.good ? ' is-good' : '') + (p.hid ? ' is-hid' : '') + '"><div class="kp-post-h"><b>' + (p.teacher ? '👩‍🏫 ' : '') + esc(p.nick) + '</b><span>' + ago(p.t) + '</span>' +
      (p.hid ? '<span class="kp-badge warn">🙈 Masqué' + (p.rep ? ' (' + p.rep + ' signalements)' : '') + '</span>' : p.rep ? '<span class="kp-badge warn">🚩 ' + p.rep + '</span>' : '') +
      (p.good ? '<span class="kp-badge">⭐ Excellent</span>' : '') + (p.help ? '<span class="kp-badge">👍 Utile</span>' : '') + '</div>' +
      '<p dir="auto">' + esc(p.text).replace(/\n/g, '<br>') + '</p><div class="kp-post-a">' +
      (!p.teacher && !p.good ? '<button type="button" class="btn btn-sm" data-good="' + p.id + '">⭐ Excellent (+15)</button>' : '') +
      '<button type="button" class="linkish" data-hide="' + p.id + '" data-v="' + (p.hid ? 0 : 1) + '">' + (p.hid ? '👁 Afficher' : '🙈 Masquer') + '</button>' +
      '<button type="button" class="linkish" data-del="' + p.id + '">🗑 Supprimer</button></div></div>';
  }
  function renderForum() {
    $('kp-fopen').checked = FD.open;
    var n = FD.posts.length, unans = FD.posts.filter(function (p) { return !p.replies.length && !p.teacher; }).length;
    $('kp-fsum').textContent = n ? n + ' questions' + (unans ? ' · ' + unans + ' sans réponse' : '') : '';
    $('kp-posts').innerHTML = n ? FD.posts.map(function (p) {
      return '<article class="kp-thread">' + pHtml(p) + '<div class="kp-replies">' + p.replies.map(pHtml).join('') + '</div>' +
        '<div class="kp-reply"><textarea class="kh-in" rows="1" maxlength="600" placeholder="Répondre à la classe…" aria-label="Réponse"></textarea><button type="button" class="btn btn-sm" data-par="' + p.id + '">Répondre</button></div></article>';
    }).join('') : '<p class="note">Aucune question pour le moment. Vous pouvez commencer par une question à la classe, par ex. « Qui peut expliquer pourquoi on divise par 2a ? »</p>';
  }
  function fafter(d) { if (!d.ok) { toast(d.error); return false; } FD = d; renderForum(); return true; }
  $('kp-fopen').addEventListener('change', function () { admin('forum_open', { open: this.checked ? 1 : 0 }).then(fafter); used('forum_toggle'); });
  $('kp-fask-b').addEventListener('click', function () {
    var t = $('kp-fask').value.trim(); if (!t) return $('kp-fask').focus();
    admin('post', { text: t }).then(function (d) { if (fafter(d)) { $('kp-fask').value = ''; used('t_post', true); } });
  });
  $('kp-posts').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.par) { var ta = b.parentNode.querySelector('textarea'), t = ta.value.trim(); if (!t) return ta.focus(); admin('post', { text: t, par: +b.dataset.par }).then(function (d) { if (fafter(d)) used('t_reply', true); }); }
    else if (b.dataset.good) admin('post_good', { id: +b.dataset.good }).then(function (d) { if (fafter(d)) { toast('⭐ Marqué. 15 points ont été ajoutés à l\'auteur'); used('t_good', true); } });
    else if (b.dataset.hide) admin('post_hide', { id: +b.dataset.hide, hid: +b.dataset.v }).then(fafter);
    else if (b.dataset.del && confirm('Supprimer le message (ainsi que ses réponses) ?')) admin('post_del', { id: +b.dataset.del }).then(fafter);
  });

  // ---------- התלמידים ----------
  var KD = null;
  function loadKids() {
    admin('get', {}).then(function (d) {
      if (!d.ok) { $('kp-kids').innerHTML = '<p class="pt-err">' + esc(d.error) + '</p>'; return; }
      KD = d; fillKto(); if (tab === 'kids') fillRoles(); if (tab === 'fun') showBrk(d.brk);
      $('kp-lock').checked = !!d.locked; $('kp-cmsg').value = d.msg || '';
      var act = d.rows.filter(function (r) { return r.last > Date.now() - 7 * 864e5; }).length;
      $('kp-ksum').textContent = d.rows.length + ' élèves · ' + act + ' actifs cette semaine';
      $('kp-kids').innerHTML = d.rows.length ? '<table class="kp-tbl"><thead><tr><th>Rang</th><th>Pseudo</th><th>Points</th><th>Dernière visite</th><th></th></tr></thead><tbody>' + d.rows.map(function (r) {
        return '<tr><td>' + (r.place ? ['🥇', '🥈', '🥉'][r.place - 1] || r.place : '·') + '</td><td><b>' + esc(r.nick) + '</b>' + (r.crown ? ' 👑 ' + esc(r.crown) : '') + '</td><td>' + r.pts + '</td><td>' + ago(r.last) + '</td><td><button type="button" class="linkish" data-kudo="' + r.sid + '" aria-label="Envoyer un message de félicitations">💐</button> <button type="button" class="linkish" data-rm="' + r.sid + '" data-n="' + esc(r.nick) + '">Retirer</button></td></tr>';
      }).join('') + '</tbody></table>' : '<p class="note">Personne n\'a encore rejoint la classe. Envoyez-lui le lien ci-dessus.</p>';
    });
  }
  $('kp-kids').addEventListener('click', function (e) {
    var b = e.target.closest('[data-rm]'); if (!b) return;
    if (confirm('Retirer « ' + b.dataset.n + ' de la classe ? Ses points et ses travaux seront supprimés.')) admin('remove', { sid: b.dataset.rm }).then(loadKids);
  });
  $('kp-lock').addEventListener('change', function () { admin('settings', { locked: this.checked }).then(function (d) { toast(d.ok ? (d.locked ? '🔒 Les inscriptions sont désormais fermées' : '✓ Enregistré') : d.error); }); });
  $('kp-cmsg-b').addEventListener('click', function () { admin('settings', { msg: $('kp-cmsg').value }).then(function (d) { toast(d.ok ? '✓ La classe peut maintenant voir le message' : d.error); if (d.ok) used('class_msg', true); }); });

  // ---------- פרגון ----------
  var KTPL = [['🌟', 'Quelle belle persévérance cette semaine ! Je suis fier de vous'], ['🚀', 'Une amélioration énorme depuis la semaine dernière. Continuez ainsi !'], ['🤝', 'Merci d\'aider vos camarades avec leurs questions à la classe'], ['💯', 'Tous les exercices ont été résolus correctement. Bravo !'], ['🧠', 'Une façon créative et originale de résoudre le problème'], ['💐', 'Bravo à toute la classe pour les efforts !']];
  var kEmoji = '💐';
  $('kp-ktpl').innerHTML = KTPL.map(function (t, i) { return '<button type="button" class="kp-chip-b" data-k="' + i + '">' + t[0] + ' ' + esc(t[1]) + '</button>'; }).join('');
  $('kp-ktpl').addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (!b) return; var t = KTPL[+b.dataset.k]; kEmoji = t[0]; $('kp-ktext').value = t[1]; });
  function fillKto() {
    if (!KD) return; var v = $('kp-kto').value;
    $('kp-kto').innerHTML = '<option value="*">À toute la classe</option>' + KD.rows.slice().sort(function (a, b) { return a.nick.localeCompare(b.nick, 'he'); }).map(function (r) { return '<option value="' + r.sid + '">' + esc(r.nick) + '</option>'; }).join('');
    if (v) $('kp-kto').value = v;
  }
  $('kp-ksend').addEventListener('click', function () {
    var t = $('kp-ktext').value.trim(), b = this; if (!t) { $('kp-ktext').focus(); return; }
    var to = $('kp-kto').value, nick = to === '*' ? '' : $('kp-kto').selectedOptions[0].textContent;
    b.disabled = true;
    admin('kudos', { sid: to, text: t, emoji: kEmoji, pts: +$('kp-kpts').value }).then(function (d) {
      b.disabled = false; if (!d.ok) return toast(d.error);
      toast('💐 Votre message de félicitations a été envoyé' + (+$('kp-kpts').value ? ' avec ' + $('kp-kpts').value + ' points' : ''));
      var w = $('kp-kpar'); w.hidden = false;
      w.href = 'https://wa.me/?text=' + encodeURIComponent((nick ? 'Bonjour, je voulais partager un message de félicitations bien mérité pour ' + nick + ' 💐\n' : 'Chers parents, je voulais féliciter toute la classe 💐\n') + t + '\n' + (C.name ? '– ' + C.name : ''));
      $('kp-ktext').value = ''; kEmoji = '💐'; used('kudos', true); loadNotes(); loadKids();
    });
  });
  $('kp-kids').addEventListener('click', function (e) { var b = e.target.closest('[data-kudo]'); if (!b) return; $('kp-kto').value = b.dataset.kudo; $('kp-kudos').scrollIntoView({ behavior: 'smooth', block: 'start' }); $('kp-ktext').focus(); });
  function loadNotes() {
    admin('notes').then(function (d) {
      if (!d.ok) return;
      $('kp-klist').innerHTML = d.notes.length ? d.notes.map(function (n) { return '<li>' + esc(n.emoji) + ' <b>' + esc(n.nick) + '</b>: ' + esc(n.text) + (n.pts ? ' (+' + n.pts + ')' : '') + ' <small>' + ago(n.t) + '</small></li>'; }).join('') : '<li class="note">Aucun message de félicitations envoyé pour le moment.</li>';
    });
  }

  // ---------- תפקידים בכיתה (crown) + הצעה: מי עזר/ה הכי הרבה השבוע בשאלות ----------
  function fillRoles() {
    if (!KD) return;
    $('kp-rwho').innerHTML = KD.rows.slice().sort(function (a, b) { return a.nick.localeCompare(b.nick, 'he'); }).map(function (r) { return '<option value="' + r.sid + '">' + esc(r.nick) + (r.crown ? ' – ' + esc(r.crown) : '') + '</option>'; }).join('');
    admin('forum').then(function (d) {
      if (!d.ok) return;
      var cnt = {}, wk = Date.now() - 7 * 864e5;
      d.posts.forEach(function (p) { p.replies.forEach(function (r) { if (r.sid && r.sid !== 'T' && r.t > wk) cnt[r.sid] = (cnt[r.sid] || 0) + 1 + (r.help ? 2 : 0) + (r.good ? 2 : 0); }); });
      var best = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0], who = best && KD.rows.filter(function (r) { return r.sid === best; })[0];
      var el = $('kp-rsugg'); el.hidden = !who;
      if (who) { el.innerHTML = '💡 L\'élève qui a le plus aidé ses camarades avec leurs questions cette semaine : <b>' + esc(who.nick) + '</b> <button type="button" class="btn btn-sm" id="kp-rsugg-b">Attribuer « Aide de la semaine »</button>'; $('kp-rsugg-b').onclick = function () { $('kp-rwho').value = who.sid; $('kp-rrole').selectedIndex = 0; $('kp-rgo').click(); }; }
    });
  }
  $('kp-rgo').addEventListener('click', function () {
    var sid = $('kp-rwho').value, role = $('kp-rrole').value; if (!sid) return;
    admin('crown', { sid: sid, label: role }).then(function (d) { if (!d.ok) return toast(d.error); toast(role ? '🦸 Le rôle a été attribué' : 'Le rôle a été retiré'); used('role', true); loadKids(); });
  });

  // ---------- הפסקת חשיבה ----------
  var GAMES = [['sudoku', 'Sudoku'], ['mila', 'Mot – Wordle en hébreu'], ['avanim', 'Tuiles numériques'], ['reviiot', 'Puissance 4'], ['tzviya-misparim', 'Coloriage par numéros'], ['tashbetz', 'tashbetz (mots croisés)'], ['damka', 'Dames'], ['shachmat', 'Échecs']];
  $('kp-bgame').innerHTML = GAMES.map(function (g) { return '<option value="' + g[0] + '">' + g[1] + '</option>'; }).join('');
  var brkT = null;
  function showBrk(k) {
    clearInterval(brkT); $('kp-bstop').hidden = !k; $('kp-bgo').hidden = !!k;
    if (!k) { $('kp-bst').textContent = ''; return; }
    var name = (GAMES.filter(function (g) { return g[0] === k.g; })[0] || [0, k.g])[1];
    var tick = function () { var s = Math.max(0, Math.round((k.until - Date.now()) / 1000)); $('kp-bst').textContent = '🧩 ' + name + ' – temps restant : ' + Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); if (!s) { clearInterval(brkT); showBrk(null); } };
    tick(); brkT = setInterval(tick, 1000);
  }
  $('kp-bgo').addEventListener('click', function () {
    admin('brk', { game: $('kp-bgame').value, min: +$('kp-bmin').value }).then(function (d) { if (!d.ok) return toast(d.error); showBrk(d.brk); toast('🧩 La pause a commencé. Les élèves la voient dans le portail'); used('brk', true); });
  });
  $('kp-bstop').addEventListener('click', function () { admin('brk', { min: 0 }).then(function (d) { showBrk(null); }); });

  // ---------- תחרות בין הכיתות שלי (לוח השבוע של כל כיתה) ----------
  var RACE = [];
  function race() {
    var el = $('kp-race'); el.innerHTML = '<li class="note">Comptage en cours…</li>';
    Promise.all(CL.map(function (c) {
      return fetch(API + '/c/' + c.code + '/board?p=week').then(function (r) { return r.json(); }).then(function (d) {
        var rows = (d && d.rows) || [], pts = rows.reduce(function (s, r) { return s + r.pts; }, 0), act = rows.filter(function (r) { return r.pts > 0; }).length;
        return { name: c.name, pts: pts, n: rows.length, act: act, avg: rows.length ? Math.round(pts / rows.length) : 0, me: c.code === C.code };
      }).catch(function () { return null; });
    })).then(function (l) {
      RACE = l.filter(Boolean).sort(function (a, b) { return b.avg - a.avg; });
      el.innerHTML = RACE.map(function (r, i) { return '<li class="' + (r.me ? 'me' : '') + '"><span>' + (['🥇', '🥈', '🥉'][i] || i + 1) + '</span><b>' + esc(r.name) + ' <small>(' + r.act + ' sur ' + r.n + ' actifs)</small></b><em>' + r.avg + '</em></li>'; }).join('') || '<li class="note">Aucun point cette semaine pour le moment.</li>';
    });
  }
  $('kp-racewa').addEventListener('click', function () {
    if (!RACE.length) return;
    window.open('https://wa.me/?text=' + encodeURIComponent('🏆 Compétition de classe – cette semaine (points moyens par élève)\n' + RACE.map(function (r, i) { return (['🥇', '🥈', '🥉'][i] || (i + 1) + '.') + ' ' + r.name + ' – ' + r.avg; }).join('\n') + '\nContinuez à vous entraîner dans la classe virtuelle !'), '_blank'); used('race_wa');
  });

  // ---------- הורים ----------
  function pLink() { return location.origin + '/limudim/kita/horim/?kita=' + C.code; }
  function loadPar() {
    $('kp-plink').href = pLink(); $('kp-plink').textContent = pLink();
    admin('get', {}).then(function (d) { if (!d.ok) return; KD = d; renderPar(d.pmsgs || []); });
  }
  function renderPar(l) {
    $('kp-plist').innerHTML = l.map(function (m) { return '<li><p dir="auto">' + esc(m.text).replace(/\n/g, '<br>') + '</p><small>' + ago(m.t) + '</small> <button type="button" class="linkish" data-pdel="' + m.id + '">Supprimer</button></li>'; }).join('');
  }
  $('kp-plist').addEventListener('click', function (e) { var b = e.target.closest('[data-pdel]'); if (b && confirm('Supprimer le message de la page des parents ?')) admin('pmsg_del', { id: b.dataset.pdel }).then(function (d) { if (d.ok) renderPar(d.pmsgs); }); });
  $('kp-psend').addEventListener('click', function () {
    var t = $('kp-ptext').value.trim(), b = this; if (!t) { $('kp-ptext').focus(); return; }
    var w = window.open('', '_blank'); b.disabled = true;
    admin('pmsg', { text: t }).then(function (d) {
      b.disabled = false;
      if (!d.ok) { if (w) w.close(); return toast(d.error); }
      renderPar(d.pmsgs); $('kp-ptext').value = ''; used('pmsg', true);
      var url = 'https://wa.me/?text=' + encodeURIComponent('📣 ' + C.name + '\n' + t + '\n\nToutes les annonces de la classe et les devoirs :\n' + pLink());
      if (w) w.location = url; else location.href = url;
    });
  });
  $('kp-pweek').addEventListener('click', function () {
    Promise.all([admin('get', { p: 'week' }), admin('hw_list')]).then(function (r) {
      var g = r[0], h = r[1]; if (!g.ok || !h.ok) return;
      var act = g.rows.filter(function (x) { return x.pts > 0; }).length, top = g.rows.filter(function (x) { return x.pts > 0; }).slice(0, 3).map(function (x) { return x.nick; });
      var open = h.hw.filter(function (x) { return x.open; });
      $('kp-ptext').value = 'Chers parents, voici le bilan de la semaine pour ' + C.name + ':\n' +
        '• ' + act + ' sur ' + g.rows.length + ' élèves se sont entraînés dans la classe virtuelle cette semaine.\n' +
        (open.length ? '• Ouvert maintenant : ' + open.map(function (x) { return x.title + (x.due ? ' (jusqu\'au ' + new Date(x.due + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'numeric' }) + ')' : ''); }).join(', ') + '.\n' : '') +
        (top.length ? '• Bravo à ' + top.join(', ') + ' pour ses efforts ! 🌟\n' : '') +
        'Merci pour l\'encouragement à la maison. ' + (g.teacher || '');
      $('kp-ptext').focus(); used('pweek', true);
    });
  });

  loadHub();
})();
