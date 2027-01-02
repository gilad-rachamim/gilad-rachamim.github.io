// כלים למשפחה ולבית: קניות, תורנויות, שבת ואורחים, מי מביא מה.
// הכול בטלפון (localStorage). שיתוף עם אחרים: ווטסאפ + קישור שמכיל את המצב (#d=...), בלי שרת.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function uid() { return Math.random().toString(36).slice(2, 9); }
  function wa(t) { return 'https://api.whatsapp.com/send?text=' + encodeURIComponent(t); }
  function enc(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function dec(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return JSON.parse(decodeURIComponent(escape(atob(s)))); }
  function hashData() { var m = /[#&]d=([A-Za-z0-9_-]+)/.exec(location.hash); if (!m) return null; try { return dec(m[1]); } catch (e) { return null; } }
  function clearHash() { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
  // סנכרון בין ההורים: כל ההגדרות בתוך הקישור (#d=), ומי שפותח מקבל שאלה אם לייבא
  function partnerSync(o) {
    var inc = hashData();
    if (inc && inc.sync === o.kind && inc.s) {
      var b = document.createElement('div'); b.className = 'mv-banner no-print'; b.setAttribute('role', 'status');
      b.innerHTML = '<p>' + esc(o.ask) + '</p><div class="tools" style="margin-top:.6rem"><button class="btn btn-gold btn-sm" type="button" data-y>Importer (à la place de ce qui est ici)</button><button class="btn btn-line btn-sm" type="button" data-n>Pas maintenant</button></div>';
      o.at.parentNode.insertBefore(b, o.at);
      b.querySelector('[data-y]').onclick = function () { o.set(inc.s); b.parentNode.removeChild(b); clearHash(); toast('Mise à jour ✓ Les deux téléphones affichent maintenant la même chose'); use(o.T, 'sync_import'); };
      b.querySelector('[data-n]').onclick = function () { b.parentNode.removeChild(b); clearHash(); };
    }
    function link() { return location.origin + location.pathname + '#d=' + enc({ sync: o.kind, s: o.get() }); }
    var w = $(o.id + '-sync-wa'), c = $(o.id + '-sync-copy');
    if (w) w.addEventListener('click', function () { w.href = wa(o.msg + '\n' + link()); use(o.T, 'sync_send'); });
    if (c) c.onclick = function () { copy(link()); use(o.T, 'sync_copy'); };
  }
  var used = {};
  function use(tool, act) { if (used[tool + act]) return; used[tool + act] = 1; if (window.toolUsed) window.toolUsed(tool, { action: act }); }
  var toastT;
  function toast(msg) {
    var t = document.querySelector('.bt .toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); (document.querySelector('.bt') || document.body).appendChild(t); }
    t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2600);
  }
  function copy(text) {
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { toast('Lien copié'); })
      .catch(function () { window.prompt('Copiez le lien :', text); });
  }
  function toImage(el, name, tool) {
    if (!window.htmlToImage) { toast('Un instant, chargement en cours… réessayez'); return; }
    window.htmlToImage.toBlob(el, { pixelRatio: 2, backgroundColor: '#fffdf7' }).then(function (b) {
      var f = new File([b], name, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function () {});
      else { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
      use(tool, 'image');
    }).catch(function () { toast('Impossible de créer l’image. Vous pouvez imprimer à la place'); });
  }
  function num(v, d) { v = parseFloat(String(v).replace(',', '.')); return isFinite(v) ? v : d; }
  function heCount(n) { return Math.round(n * 10) / 10; }

  // ---------- קטגוריות לרשימת הקניות (לפי מילים בשם) ----------
  var CATS = [
    ['Entretien et maison', ['papier', 'savon', 'javel', 'lingette', 'sac', 'lessive', 'éponge', 'aluminium', 'film plastique', 'adoucissant', 'shampo', 'dentifrice', 'couche', 'lange', 'désodorisant', 'jetable', 'à usage unique', 'assiette', 'gobelet', 'couvert', 'bougie', 'charbon', 'nappe']],
    ['Surgelés', ['surgelé', 'glace', 'esquimau', 'sorbet']],
    ['Boissons', ['jus', 'vin', 'boisson', 'limonade', 'eau min', 'soda', 'coca', 'bière', 'sprite', 'sirop']],
    ['Produits laitiers et œufs', ['lait', 'fromage', 'yaourt', 'crème', 'beurre', 'œuf', 'cottage', 'labneh', 'dessert', 'lait chocolaté', 'mozza', 'féta', 'bulgare']],
    ['Viandes, volailles et poissons', ['poulet', 'viande', 'poisson', 'saumon', 'thon', 'escalope', 'cuisse', 'poitrine', 'haché', 'saucisse', 'pargit', 'kebab', 'hamburger', 'dinde', 'rôti', 'aile', 'entrecôte', 'steak']],
    ['Pain et pâtisserie', ['pain', 'hallah', 'hallot', 'pita', 'brioche', 'gâteau', 'bourekas', 'tortilla', 'baguette', 'croissant', 'pâtisserie']],
    ['Fruits et légumes', ['tomate', 'concombre', 'oignon', 'ail', 'carotte', 'pomme', 'banane', 'citron', 'salade', 'poivron', 'pomme de terre', 'patate', 'légume', 'persil', 'coriandre', 'aneth', 'avocat', 'courgette', 'aubergine', 'chou', 'raisin', 'fraise', 'pastèque', 'melon', 'orange', 'clémentine', 'poire', 'fruit', 'fruits', 'menthe', 'patate douce', 'betterave', 'courge', 'champignon', 'céleri', 'radis']],
    ['Épicerie', ['riz', 'pâtes', 'farine', 'sucre', 'sel', 'huile', 'café', 'thé', 'concentré', 'conserve', 'lentille', 'houmous', 'tahin', 'épice', 'ptitim', 'couscous', 'céréale', 'cornflakes', 'confiture', 'miel', 'chocolat', 'tartinade', 'snack', 'bamba', 'bissli', 'poudre', 'cacao', 'noix', 'amande', 'raisins secs', 'popcorn', 'gaufre', 'nouille', 'haricot', 'blé', 'ketchup', 'mayonnaise', 'moutarde', 'levure', 'chapelure', 'amidon', 'vanille']]
  ];
  var CAT_ORDER = ['Fruits et légumes', 'Pain et pâtisserie', 'Produits laitiers et œufs', 'Viandes, volailles et poissons', 'Épicerie', 'Boissons', 'Surgelés', 'Entretien et maison', 'Autres'];
  function guessCat(n) {
    for (var i = 0; i < CATS.length; i++) for (var j = 0; j < CATS[i][1].length; j++) if (n.indexOf(CATS[i][1][j]) > -1) return CATS[i][0];
    return 'Autres';
  }
  var KN_KEY = 'bait-kniyot';
  function knLoad() {
    return load(KN_KEY, { items: [], always: ['lait', 'pain', 'œufs', 'tomates', 'concombres', 'fromage blanc', 'cottage', 'bananes', 'papier toilette'], mode: 'home', budget: 100, kid: '' });
  }
  // מוסיף פריטים לרשימת הקניות (גם מהמתכנן של שבת). מחזיר כמה נוספו.
  function knAdd(st, name, qty) {
    name = String(name || '').trim(); if (!name) return 0;
    var ex = st.items.filter(function (i) { return i.n === name && !i.on; })[0];
    if (ex) { if (qty) ex.q = qty; return 0; }
    st.items.push({ id: uid(), n: name, q: qty || '', c: guessCat(name), on: 0, p: '' });
    return 1;
  }

  // ======================================================================
  // 1. רשימת קניות שבועית + משחק הקניות
  // ======================================================================
  (function kniyot() {
    var box = $('kn-list'); if (!box) return;
    var T = 'bait_kniyot';
    var st = knLoad();
    var CH = ['Trouvez le même produit moins cher', 'Regardez : combien coûtent 100 grammes ? (écrit en petit sur le rayon)', 'Trouvez un produit en promo dont on a vraiment besoin', 'Qui arrive en premier au rayon des légumes ?', 'Devinez le total, et on vérifiera à la caisse', 'Trouvez un produit bleu et blanc (fabriqué en Israël)', 'Choisissez un nouveau fruit qu’on n’a jamais goûté', 'Vérifiez la date sur le lait et prenez la plus éloignée'];
    var chI = Math.floor(Math.random() * CH.length);
    function persist() { save(KN_KEY, st); }

    // קיבלנו רשימה בקישור?
    var inc = hashData();
    if (inc && inc.k) {
      var b = $('kn-import');
      b.hidden = false;
      $('kn-import-txt').textContent = 'Vous avez reçu une liste' + (inc.f ? ' de' + inc.f : '') + ' avec' + inc.k.length + ' articles.';
      $('kn-import-add').onclick = function () { inc.k.forEach(function (x) { knAdd(st, x[0], x[1]); }); persist(); b.hidden = true; clearHash(); draw(); toast('Ajouté à votre liste'); use(T, 'import'); };
      $('kn-import-rep').onclick = function () { st.items = []; inc.k.forEach(function (x) { knAdd(st, x[0], x[1]); }); persist(); b.hidden = true; clearHash(); draw(); toast('La liste a été remplacée'); use(T, 'import'); };
      $('kn-import-no').onclick = function () { b.hidden = true; clearHash(); };
    }

    function inList(n) { return st.items.some(function (i) { return i.n === n && !i.on; }); }
    function drawAlways() {
      $('kn-always').innerHTML = st.always.map(function (n) {
        return '<button type="button" class="chip' + (inList(n) ? ' on' : '') + '" data-al="' + esc(n) + '">' + (inList(n) ? '✓ ' : '+ ') + esc(n) + '</button>';
      }).join('') || '<span class="muted">Rien pour l’instant. Cochez ☆ à côté d’un article de la liste, et il apparaîtra ici.</span>';
    }
    function li(i, game) {
      var al = st.always.indexOf(i.n) > -1;
      return '<li class="' + (i.on ? 'done' : '') + '"><input type="checkbox" data-on="' + i.id + '"' + (i.on ? ' checked' : '') + ' aria-label="' + esc(i.n) + '">' +
        '<span class="nm" data-tap="' + i.id + '">' + esc(i.n) + (i.q ? '<small>' + esc(i.q) + '</small>' : '') + '</span>' +
        (game ? '<input class="pr" type="number" inputmode="decimal" min="0" step="0.1" placeholder="₪ Prix" data-pr="' + i.id + '" value="' + esc(i.p) + '" aria-label="Prix de' + esc(i.n) + '">' :
          '<button type="button" class="star kn-edit-only' + (al ? ' on' : '') + '" data-star="' + i.id + '" aria-label="' + (al ? 'Retirer des habituels' : 'On achète toujours') + '" title="On achète toujours">' + (al ? '★' : '☆') + '</button>') +
        '<button type="button" class="x kn-edit-only" data-del="' + i.id + '" aria-label="Supprimer">×</button></li>';
    }
    function draw() {
      var mode = st.mode, game = mode === 'game';
      document.body.classList.toggle('kn-shop', mode !== 'home');
      Array.prototype.forEach.call(document.querySelectorAll('[data-mode]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mode') === mode ? 'true' : 'false'); });
      $('kn-game').hidden = !game;
      $('kn-home-only').hidden = mode !== 'home';
      drawAlways();
      if (!st.items.length) { box.innerHTML = '<p class="empty">La liste est vide. Écrivez en haut, ou touchez ce que vous achetez toujours.</p>'; meter(); return; }
      var groups = {};
      st.items.forEach(function (i) { var g = (mode !== 'home' && i.on) ? '__cart' : (i.c || 'Autres'); (groups[g] = groups[g] || []).push(i); });
      var order = CAT_ORDER.concat(['__cart']);
      box.innerHTML = order.filter(function (g) { return groups[g]; }).map(function (g) {
        var list = groups[g];
        var name = g === '__cart' ? 'Dans le chariot ✓' : g;
        return '<div class="kn-cat">' + name + ' <small>' + list.length + '</small></div><ul class="kn-list">' + list.map(function (i) { return li(i, game); }).join('') + '</ul>';
      }).join('');
      meter();
    }
    function spent() { return st.items.reduce(function (s, i) { return s + (i.on ? num(i.p, 0) : 0); }, 0); }
    function meter() {
      var n = st.items.filter(function (i) { return i.on; }).length, all = st.items.length;
      var fill = $('kn-bar'), txt = $('kn-txt');
      if (st.mode === 'game') {
        var B = num(st.budget, 0), s = spent(), left = B - s;
        fill.style.width = (B ? Math.min(100, s / B * 100) : 0) + '%';
        fill.classList.toggle('over', left < 0);
        txt.textContent = left < 0 ? 'Budget dépassé de' + heCount(-left) + ' ₪. Que remet-on en rayon ?' : 'Il reste' + heCount(left) + ' ₪ sur' + heCount(B) + ' · ' + n + '/' + all + ' dans le chariot';
        var stars = $('kn-stars');
        if (all && n === all) {
          var k = left < 0 ? 0 : (left >= B * 0.1 ? 3 : (left >= B * 0.03 ? 2 : 1));
          stars.textContent = k ? '⭐'.repeat(k) + ' Bravo' + (st.kid ? ', ' + st.kid : '') + ' ! Il reste' + heCount(left) + ' ₪' : 'Presque ! La prochaine fois, on réussira';
          if (k) use(T, 'game_done');
        } else stars.textContent = '';
      } else {
        fill.classList.remove('over');
        fill.style.width = (all ? n / all * 100 : 0) + '%';
        txt.textContent = !all ? 'La liste est vide' : (n === all ? 'Tout est dans le chariot ✓' : (st.mode === 'shop' ? n + ' sur' + all + ' dans le chariot' : all - n + ' articles à acheter'));
      }
      var left2 = st.items.filter(function (i) { return !i.on; });
      var link = location.origin + location.pathname + '#d=' + enc({ k: left2.map(function (i) { return i.q ? [i.n, i.q] : [i.n]; }) });
      var byCat = {};
      left2.forEach(function (i) { (byCat[i.c] = byCat[i.c] || []).push(i); });
      var body = CAT_ORDER.filter(function (c) { return byCat[c]; }).map(function (c) { return '*' + c + '*\n' + byCat[c].map(function (i) { return '▫️ ' + i.n + (i.q ? ' (' + i.q + ')' : ''); }).join('\n'); }).join('\n\n');
      $('kn-wa').href = wa(left2.length ? '🛒 Liste de courses :\n\n' + body + '\n\nPour cocher sur le téléphone au magasin :\n' + link : 'Tout est acheté ✓');
      $('kn-wa').onclick = function () { use(T, 'wa'); };
      $('kn-link').onclick = function () { copy(link); use(T, 'link'); };
    }
    function find(id) { return st.items.filter(function (i) { return i.id === id; })[0]; }
    $('kn-add').addEventListener('submit', function (e) {
      e.preventDefault();
      var n = $('kn-new'), q = $('kn-qty');
      String(n.value).split(/[,،\n]/).forEach(function (p) { knAdd(st, p, q.value.trim()); });
      n.value = ''; q.value = ''; n.focus(); persist(); draw(); use(T, 'add');
    });
    $('kn-always').addEventListener('click', function (e) {
      var b = e.target.closest('[data-al]'); if (!b) return;
      var n = b.getAttribute('data-al');
      if (inList(n)) st.items = st.items.filter(function (i) { return !(i.n === n && !i.on); }); else knAdd(st, n, '');
      persist(); draw(); use(T, 'always');
    });
    $('kn-all').onclick = function () { var c = 0; st.always.forEach(function (n) { c += knAdd(st, n, ''); }); persist(); draw(); toast(c ? 'Ajout de' + c + ' articles habituels' : 'Tous les habituels sont déjà dans la liste'); use(T, 'always_all'); };
    box.addEventListener('change', function (e) {
      var id = e.target.getAttribute('data-on'), it;
      if (id && (it = find(id))) { it.on = e.target.checked ? 1 : 0; persist(); draw(); use(T, st.mode === 'game' ? 'game' : 'check'); }
    });
    box.addEventListener('input', function (e) {
      var id = e.target.getAttribute('data-pr'), it;
      if (id && (it = find(id))) { it.p = e.target.value; if (it.p !== '' && !it.on) { it.on = 1; persist(); draw(); var el = box.querySelector('[data-pr="' + id + '"]'); if (el) { el.focus(); var v = el.value; el.value = ''; el.value = v; } } else { persist(); meter(); } }
    });
    box.addEventListener('click', function (e) {
      var s = e.target.closest('[data-star]'), d = e.target.closest('[data-del]'), t = e.target.closest('[data-tap]'), it;
      if (s && (it = find(s.getAttribute('data-star')))) {
        var k = st.always.indexOf(it.n);
        if (k > -1) st.always.splice(k, 1); else { st.always.push(it.n); toast('"' + it.n + '" ajouté à « On achète toujours »'); }
        persist(); draw();
      } else if (d) { st.items = st.items.filter(function (i) { return i.id !== d.getAttribute('data-del'); }); persist(); draw(); }
      else if (t && (it = find(t.getAttribute('data-tap')))) { it.on = it.on ? 0 : 1; persist(); draw(); }
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-mode]'), function (b) {
      b.addEventListener('click', function () { st.mode = b.getAttribute('data-mode'); persist(); draw(); use(T, 'mode_' + st.mode); window.scrollTo({ top: $('kn-modes').offsetTop - 70, behavior: 'smooth' }); });
    });
    $('kn-budget').value = st.budget; $('kn-kid').value = st.kid || '';
    $('kn-budget').addEventListener('input', function () { st.budget = num(this.value, 0); persist(); meter(); });
    $('kn-kid').addEventListener('input', function () { st.kid = this.value.trim(); persist(); });
    function ch() { $('kn-ch').textContent = '🎯 ' + CH[chI % CH.length]; }
    $('kn-ch-next').onclick = function () { chI++; ch(); };
    ch();
    $('kn-clear-done').onclick = function () { var c = st.items.filter(function (i) { return i.on; }).length; if (!c) { toast('Rien n’a encore été acheté'); return; } st.items = st.items.filter(function (i) { return !i.on; }); persist(); draw(); toast('Suppression de' + c + ' articles achetés'); };
    $('kn-clear-all').onclick = function () { if (!st.items.length || !confirm('Supprimer toute la liste ? (Les habituels sont conservés)')) return; st.items = []; persist(); draw(); };
    $('kn-prices-reset').onclick = function () { st.items.forEach(function (i) { i.p = ''; i.on = 0; }); persist(); draw(); };
    draw();
  })();

  // ======================================================================
  // 2. לוח תורנויות משפחתי
  // ======================================================================
  (function toranut() {
    var card = $('tr-card'); if (!card) return;
    var T = 'bait_toranut', KEY = 'bait-toranut';
    var DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Chabbat'], DS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    var COL = ['#f6d7a7', '#bfe3c8', '#c9d8f5', '#f5c4c4', '#e3d0f2', '#f8e79c', '#c6ece9', '#f3cfe4'];
    function sunday(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - x.getDay()); return x; }
    function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function fromIso(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
    function dm(d) { return d.getDate() + '.' + (d.getMonth() + 1); }
    var st = load(KEY, null) || {
      fam: '', people: ['Papa', 'Maman', 'Noa', 'Itaï'], days: [0, 1, 2, 3, 4, 5], start: iso(sunday(new Date())),
      chores: [{ id: uid(), n: 'Faire la vaisselle', f: 'd', w: '' }, { id: uid(), n: 'Sortir les poubelles', f: 'd', w: '' }, { id: uid(), n: 'Mettre la table', f: 'd', w: '' },
        { id: uid(), n: 'Sortie de la crèche', f: 'd', w: 'Maman' }, { id: uid(), n: 'Rangement pour Chabbat', f: 'w', w: '' }, { id: uid(), n: 'Arroser les plantes', f: 'w', w: '' }]
    };
    var view = 0;
    function persist() { save(KEY, st); }
    function weekIdx(off) { return Math.round((sunday(new Date()).getTime() + off * 7 * 864e5 - fromIso(st.start).getTime()) / (7 * 864e5)); }
    function rot(ppl) { return st.people.filter(function (p) { return p.trim(); }); }
    // מי עושה את המטלה ci ביום di (מיקום בתוך הימים הפעילים) בשבוע wk
    function who(c, ci, wk, di) {
      if (c.w) return c.w;
      var P = rot(); if (!P.length) return '';
      var D = st.days.length || 1;
      var k = c.f === 'w' ? wk + ci : wk * D + di + ci;
      return P[((k % P.length) + P.length) % P.length];
    }
    function pcol(n) { var i = st.people.indexOf(n); return i < 0 ? '#eee' : COL[i % COL.length]; }
    function pn(n) { return n ? '<span class="pn" style="background:' + pcol(n) + '">' + esc(n) + '</span>' : '<span style="color:#aaa">—</span>'; }
    function weekText(wk, sun) {
      var days = st.days.slice().sort();
      return st.chores.filter(function (c) { return c.n.trim(); }).map(function (c, ci) {
        if (c.f === 'w') return '▫️ ' + c.n + ' (cette semaine) :' + who(c, ci, wk, 0);
        return '*' + c.n + '*\n' + days.map(function (d, di) { return DS[d] + ' ' + who(c, ci, wk, di); }).join(' · ');
      }).join('\n');
    }
    function draw() {
      var wk = weekIdx(view), sun = sunday(new Date()); sun.setDate(sun.getDate() + view * 7);
      var end = new Date(sun); end.setDate(end.getDate() + 6);
      var days = st.days.slice().sort(), today = new Date(), tdi = view === 0 ? days.indexOf(today.getDay()) : -1;
      var chores = st.chores.filter(function (c) { return c.n.trim(); });
      $('tr-week').textContent = view === 0 ? 'Cette semaine' : (view === 1 ? 'La semaine prochaine' : (view === -1 ? 'La semaine dernière' : (view > 0 ? 'Dans' + view + ' semaines' : 'Il y a' + (-view) + ' semaines')));
      var head = '<tr><th>Tâche</th>' + days.map(function (d, di) { return '<th' + (di === tdi ? ' class="today"' : '') + '>' + DS[d] + '<br><small style="font-weight:400">' + (function () { var x = new Date(sun); x.setDate(x.getDate() + d); return dm(x); })() + '</small></th>'; }).join('') + '</tr>';
      var rows = chores.map(function (c) {
        var ci = st.chores.indexOf(c);
        if (c.f === 'w') return '<tr><td class="ch">' + esc(c.n) + '</td><td colspan="' + days.length + '">Toute la semaine :' + pn(who(c, ci, wk, 0)) + '</td></tr>';
        return '<tr><td class="ch">' + esc(c.n) + '</td>' + days.map(function (d, di) { return '<td' + (di === tdi ? ' class="today"' : '') + '>' + pn(who(c, ci, wk, di)) + '</td>'; }).join('') + '</tr>';
      }).join('');
      card.innerHTML = '<h3>' + esc(st.fam ? 'Les corvées de' + st.fam : 'Notre tableau des corvées') + '</h3><p class="sub2">Semaine' + dm(sun) + '–' + dm(end) + '</p>' +
        (chores.length && rot().length ? '<table>' + head + rows + '</table>' : '<p class="sub2">Ajoutez des membres de la famille et des tâches ci-dessous, et le tableau se construit tout seul.</p>') +
        '<div class="legend">' + rot().map(pn).join('') + '</div><p class="ft">Chaque semaine, la rotation avance d’un cran, pour que ce soit équitable<br><span dir="ltr">hakelim.com/bait</span></p>';
      // היום
      var td = $('tr-today');
      if (view === 0 && tdi > -1 && chores.length) {
        td.innerHTML = chores.map(function (c) { var ci = st.chores.indexOf(c); return '<div><span>' + esc(c.n) + (c.f === 'w' ? ' <small class="muted">(cette semaine)</small>' : '') + '</span><b>' + esc(who(c, ci, wk, tdi) || '—') + '</b></div>'; }).join('');
      } else td.innerHTML = '<p class="muted">' + (view === 0 ? 'Aucune corvée au tableau aujourd’hui.' : '') + 'Le tableau ci-dessous montre toute la semaine.</p>';
      var link = location.origin + location.pathname;
      var todayTxt = tdi > -1 ? chores.map(function (c) { var ci = st.chores.indexOf(c); return '▫️ ' + c.n + ': ' + who(c, ci, wk, tdi); }).join('\n') : '';
      $('tr-wa-today').href = wa('🧹 Qui fait quoi aujourd’hui (' + DAYS[today.getDay()] + '):\n\n' + (todayTxt || 'Aujourd’hui, pas de corvées 🙂') + '\n\n' + link);
      $('tr-wa-week').href = wa('🧹 Tableau des corvées, semaine' + dm(sun) + '–' + dm(end) + ':\n\n' + weekText(wk, sun) + '\n\n' + link);
    }
    function drawEdit() {
      $('tr-fam').value = st.fam;
      $('tr-people').innerHTML = st.people.map(function (p, i) {
        return '<div class="row"><span class="no-flex" style="width:1.3rem;height:1.3rem;border-radius:50%;background:' + COL[i % COL.length] + '"></span><input type="text" maxlength="20" value="' + esc(p) + '" data-p="' + i + '" aria-label="Nom"><button type="button" class="x no-flex" data-pdel="' + i + '" aria-label="Retirer">×</button></div>';
      }).join('');
      var opts = function (w) { return '<option value="">En rotation</option>' + rot().map(function (p) { return '<option' + (p === w ? ' selected' : '') + '>' + esc(p) + '</option>'; }).join(''); };
      $('tr-chores').innerHTML = st.chores.map(function (c, i) {
        return '<div class="box" style="margin-top:.5rem;padding:.7rem"><div class="row"><input type="text" maxlength="30" value="' + esc(c.n) + '" data-cn="' + i + '" aria-label="Tâche"><button type="button" class="x no-flex" data-cdel="' + i + '" aria-label="Retirer">×</button></div>' +
          '<div class="row" style="margin-top:.4rem"><select data-cf="' + i + '" aria-label="Fréquence"><option value="d"' + (c.f === 'd' ? ' selected' : '') + '>Chaque jour</option><option value="w"' + (c.f === 'w' ? ' selected' : '') + '>Une fois par semaine</option></select>' +
          '<select data-cw="' + i + '" aria-label="Qui">' + opts(c.w) + '</select></div></div>';
      }).join('');
      $('tr-days').innerHTML = DAYS.map(function (d, i) { return '<button type="button" class="chip' + (st.days.indexOf(i) > -1 ? ' on' : '') + '" data-day="' + i + '">' + d + '</button>'; }).join('');
    }
    var ed = $('tr-edit');
    ed.addEventListener('input', function (e) {
      var t = e.target, a;
      if (t.id === 'tr-fam') st.fam = t.value.trim();
      else if ((a = t.getAttribute('data-p')) != null) {
        var old = st.people[+a]; st.people[+a] = t.value;
        st.chores.forEach(function (c) { if (c.w && c.w === old) c.w = t.value; });
      } else if ((a = t.getAttribute('data-cn')) != null) st.chores[+a].n = t.value;
      else return;
      persist(); draw(); use(T, 'edit');
    });
    ed.addEventListener('change', function (e) {
      var t = e.target, a;
      if ((a = t.getAttribute('data-cf')) != null) st.chores[+a].f = t.value;
      else if ((a = t.getAttribute('data-cw')) != null) st.chores[+a].w = t.value;
      else if (t.getAttribute('data-p') != null) { drawEdit(); return; }
      else return;
      persist(); draw();
    });
    ed.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return; var a;
      if ((a = t.getAttribute('data-pdel')) != null) { var gone = st.people.splice(+a, 1)[0]; st.chores.forEach(function (c) { if (c.w === gone) c.w = ''; }); }
      else if ((a = t.getAttribute('data-cdel')) != null) st.chores.splice(+a, 1);
      else if ((a = t.getAttribute('data-day')) != null) { a = +a; var k = st.days.indexOf(a); if (k > -1) { if (st.days.length > 1) st.days.splice(k, 1); } else st.days.push(a); }
      else if (t.id === 'tr-padd') { st.people.push(''); persist(); drawEdit(); draw(); var ins = $('tr-people').querySelectorAll('input'); ins[ins.length - 1].focus(); return; }
      else if (t.id === 'tr-cadd') { st.chores.push({ id: uid(), n: '', f: 'd', w: '' }); persist(); drawEdit(); draw(); var cs = $('tr-chores').querySelectorAll('[data-cn]'); cs[cs.length - 1].focus(); return; }
      else return;
      persist(); drawEdit(); draw(); use(T, 'edit');
    });
    $('tr-prev').onclick = function () { view--; draw(); };
    $('tr-next').onclick = function () { view++; draw(); };
    $('tr-print').onclick = function () { use(T, 'print'); window.print(); };
    $('tr-img').onclick = function () { toImage(card, 'toranut.png', T); };
    $('tr-wa-today').addEventListener('click', function () { use(T, 'wa_today'); });
    $('tr-wa-week').addEventListener('click', function () { use(T, 'wa_week'); });
    $('tr-shift').onclick = function () { var d = fromIso(st.start); d.setDate(d.getDate() - 7); st.start = iso(d); persist(); draw(); toast('La rotation a avancé d’un cran'); };
    partnerSync({ kind: 'toranut', id: 'tr', T: T, at: $('tr-today'),
      ask: 'Votre conjoint vous a envoyé un tableau des corvées. L’importer sur ce téléphone ? Le tableau actuel sera remplacé.',
      msg: '🧹 Voici notre tableau des corvées. Ouvrez le lien et touchez « Importer » pour que nous ayons tous les deux le même tableau :',
      get: function () { return { fam: st.fam, people: st.people, days: st.days, start: st.start, chores: st.chores }; },
      set: function (s) { if (!s || !s.people || !s.chores) return; st = { fam: s.fam || '', people: s.people, days: s.days && s.days.length ? s.days : [0, 1, 2, 3, 4, 5], start: s.start || st.start, chores: s.chores }; persist(); drawEdit(); draw(); } });
    drawEdit(); draw();
  })();

  // ======================================================================
  // 3. מתכנן שבת ואורחים
  // ======================================================================
  (function shabat() {
    var root = $('sh-root'); if (!root) return;
    var T = 'bait_shabat', KEY = 'bait-shabat';
    var MEALS = [['fri', 'Vendredi soir'], ['lunch', 'Déjeuner de Chabbat'], ['s3', 'Troisième repas']];
    var WHEN = { wed: 'Mercredi : les courses', thu: 'Jeudi : préparer à l’avance', fri: 'Vendredi matin', pre: 'Vendredi avant Chabbat' };
    // כל מנה: [שם פריט, כמות לסועד, יחידה, עיגול] · כמות לסועד מוכפלת במספר הסועדים (ילד = 0.6)
    var D = {
      challot: { n: 'Hallot', s: [['Hallot', 0.25, 'pièces', 1, 2]], w: 'fri', t: 'Acheter ou cuire les hallot' },
      wine: { n: 'Vin / jus de raisin pour le Kiddouch', s: [['Vin ou jus de raisin', 0.12, 'bouteilles', 1, 1]], w: 'wed' },
      fish: { n: 'Poisson en entrée', s: [['Filet de saumon ou de poisson', 0.12, 'kg', 0.1]], w: 'thu', t: 'Préparer le poisson' },
      salads: { n: 'Salades', s: [['Tomates', 0.1, 'kg', 0.1], ['Concombres', 0.1, 'kg', 0.1], ['Laitue', 0.1, 'têtes', 1], ['Houmous / tehina / matbouha', 0.15, 'boîtes', 1]], w: 'fri', t: 'On coupe les salades' },
      soup: { n: 'Soupe de poulet', s: [['Poulet pour la soupe (dos / ailes)', 0.12, 'kg', 0.1], ['Carottes', 0.07, 'kg', 0.1], ['Courgettes', 0.06, 'kg', 0.1], ['Croûtons à soupe', 0.08, 'sachets', 1]], w: 'thu', t: 'On prépare la soupe' },
      chicken: { n: 'Poulet au four', s: [['Poulet (cuisses / pilons)', 0.3, 'kg', 0.1]], w: 'fri', t: 'On enfourne le poulet' },
      meat: { n: 'Viande / rôti', s: [['Viande à rôtir', 0.22, 'kg', 0.1]], w: 'thu', t: 'On prépare le rôti' },
      rice: { n: 'Riz', s: [['Riz', 0.08, 'kg', 0.1]], w: 'pre', t: 'On prépare le riz' },
      potato: { n: 'Pommes de terre au four', s: [['Pommes de terre', 0.25, 'kg', 0.1]], w: 'fri', t: 'Pommes de terre au four' },
      kugel: { n: 'Kougel', s: [['Nouilles fines pour le kougel', 0.1, 'paquets', 1], ['Œufs', 0.3, 'pièces', 1]], w: 'thu', t: 'On enfourne le kougel' },
      chamin: { n: 'Tchoulent', s: [['Viande pour le tchoulent', 0.18, 'kg', 0.1], ['Pommes de terre pour le tchoulent', 0.2, 'kg', 0.1], ['Blé / haricots', 0.05, 'kg', 0.1], ['Œufs pour le tchoulent', 1, 'pièces', 1]], w: 'pre', t: 'On met le tchoulent sur la plata' },
      dessert: { n: 'Dessert', s: [['Fruits', 0.15, 'kg', 0.1], ['Gâteau ou dessert', 0.1, 'pièces', 1]], w: 'thu', t: 'On prépare le dessert' },
      cake: { n: 'Gâteau et café', s: [['Gâteau', 0.1, 'pièces', 1], ['Café et thé', 0.05, 'paquets', 1]], w: 'thu' },
      cheese: { n: 'Fromages et tartinades', s: [['Fromages', 0.08, 'kg', 0.1], ['Tartinades', 0.15, 'boîtes', 1]], w: 'wed' },
      drinks: { n: 'Boissons fraîches', s: [['Boissons (bouteilles de 1,5 L)', 0.3, 'bouteilles', 1]], w: 'wed' },
      dispo: { n: 'Vaisselle jetable', s: [['Assiettes jetables', 1.2, 'pièces', 10], ['Gobelets jetables', 1.5, 'pièces', 10]], w: 'wed' }
    };
    var MD = {
      fri: ['challot', 'wine', 'fish', 'salads', 'soup', 'chicken', 'rice', 'potato', 'meat', 'dessert', 'drinks', 'dispo'],
      lunch: ['challot', 'wine', 'salads', 'chamin', 'kugel', 'meat', 'chicken', 'dessert', 'drinks', 'dispo'],
      s3: ['challot', 'salads', 'fish', 'cheese', 'cake', 'drinks', 'dispo']
    };
    var DEF = { fri: ['challot', 'wine', 'fish', 'salads', 'soup', 'chicken', 'rice', 'dessert', 'drinks'], lunch: ['challot', 'wine', 'salads', 'chamin', 'kugel', 'dessert', 'drinks'], s3: ['challot', 'salads', 'cake'] };
    var st = load(KEY, null);
    if (!st) { st = { a: 6, k: 3, m: { fri: 1, lunch: 1, s3: 0 }, sel: {}, mine: [] }; Object.keys(DEF).forEach(function (m) { DEF[m].forEach(function (d) { st.sel[m + ':' + d] = 1; }); }); }
    function persist() { save(KEY, st); }
    function P() { return Math.max(0, num(st.a, 0)) + Math.max(0, num(st.k, 0)) * 0.6; }
    function rnd(v, r) { return r >= 1 ? Math.ceil(v / r - 1e-9) * r : Math.ceil(v / r - 1e-9) * r; }
    function fmt(v, u) { v = Math.round(v * 100) / 100; if (u === 'kg' && v < 1) return Math.round(v * 1000 / 50) * 50 + ' g'; v = Math.round(v * 10) / 10; var one = { 'sachets': 'un sachet', 'paquets': 'un paquet', 'bouteilles': 'une bouteille', 'boîtes': 'une boîte', 'têtes': 'une tête' }; return v === 1 && one[u] ? one[u] : v + ' ' + u; }
    function selected() {
      var out = [];
      MEALS.forEach(function (m) { if (!st.m[m[0]]) return; MD[m[0]].forEach(function (d) { if (st.sel[m[0] + ':' + d]) out.push([m[0], d]); }); });
      return out;
    }
    function shopping() {
      var p = P(), agg = {}, order = [];
      selected().forEach(function (x) {
        D[x[1]].s.forEach(function (s) {
          var k = s[0] + '|' + s[2];
          if (!agg[k]) { agg[k] = { n: s[0], u: s[2], v: 0, r: s[3] }; order.push(k); }
          agg[k].v += Math.max(s[4] || 0, p * s[1]);
        });
      });
      return order.map(function (k) { var a = agg[k]; return { n: a.n, q: fmt(rnd(a.v, a.r), a.u) }; });
    }
    function drawMeals() {
      $('sh-meals').innerHTML = MEALS.map(function (m) {
        var on = !!st.m[m[0]];
        return '<div class="sh-meal' + (on ? '' : ' off') + '"><label><input type="checkbox" data-meal="' + m[0] + '"' + (on ? ' checked' : '') + '> ' + m[1] + '</label><div class="chips">' +
          MD[m[0]].map(function (d) { var s = st.sel[m[0] + ':' + d]; return '<button type="button" class="chip' + (s ? ' on' : '') + '" data-dish="' + m[0] + ':' + d + '">' + (s ? '✓ ' : '') + D[d].n + '</button>'; }).join('') +
          st.mine.filter(function (x) { return x.m === m[0]; }).map(function (x) { return '<span class="chip on">✓ ' + esc(x.n) + ' <button type="button" class="x" style="font-size:1rem;padding:0 .2rem" data-mdel="' + x.id + '" aria-label="Supprimer">×</button></span>'; }).join('') +
          '<button type="button" class="chip add" data-madd="' + m[0] + '">+ Mon propre plat</button></div></div>';
      }).join('');
    }
    function draw() {
      var p = P(), sel = selected(), people = Math.round(num(st.a, 0) + num(st.k, 0));
      $('sh-sum').textContent = people ? people + ' convives (' + num(st.a, 0) + ' adultes,' + num(st.k, 0) + ' enfants) ·' + MEALS.filter(function (m) { return st.m[m[0]]; }).length + ' repas' : 'Combien serez-vous ?';
      var sh = shopping();
      $('sh-shop').innerHTML = sh.length ? sh.map(function (x) { return '<li><span>' + esc(x.n) + '</span><b>' + esc(x.q) + '</b></li>'; }).join('') : '<li class="muted">Choisissez des plats ci-dessus</li>';
      // מה מכינים ומתי
      var by = { wed: [], thu: [], fri: [], pre: [] }, seen = {};
      by.wed.push('On achète tout (la liste ci-dessus) et on vérifie qu’il y a' + people + ' chaises et assiettes');
      sel.forEach(function (x) { var d = D[x[1]]; if (d.t && !seen[x[1]]) { seen[x[1]] = 1; by[d.w].push(d.t); } });
      st.mine.forEach(function (x) { if (st.m[x.m]) by[x.w || 'thu'].push(x.n); });
      if (st.m.lunch && !seen.chamin) by.pre.push('On réchauffe le déjeuner sur la plata');
      by.pre.push('On allume la plata et la bouilloire de Chabbat', 'On dresse la table', 'Bougies de Chabbat');
      $('sh-time').innerHTML = Object.keys(WHEN).map(function (w) { return by[w].length ? '<h3>' + WHEN[w] + '</h3><ul class="sh-out">' + by[w].map(function (t) { return '<li><span>▫️ ' + esc(t) + '</span></li>'; }).join('') + '</ul>' : ''; }).join('');
      var dishes = []; sel.forEach(function (x) { var n = D[x[1]].n; if (dishes.indexOf(n) < 0) dishes.push(n); }); st.mine.forEach(function (x) { if (st.m[x.m] && dishes.indexOf(x.n) < 0) dishes.push(x.n); });
      var txt = '🕯️ Préparation de Chabbat ·' + $('sh-sum').textContent + '\n\n' + MEALS.filter(function (m) { return st.m[m[0]]; }).map(function (m) {
        var ds = MD[m[0]].filter(function (d) { return st.sel[m[0] + ':' + d]; }).map(function (d) { return D[d].n; }).concat(st.mine.filter(function (x) { return x.m === m[0]; }).map(function (x) { return x.n; }));
        return '*' + m[1] + '*: ' + ds.join(', ');
      }).join('\n') + '\n\n*À acheter :*\n' + sh.map(function (x) { return '▫️ ' + x.n + ' – ' + x.q; }).join('\n') + '\n\n' + location.origin + location.pathname;
      $('sh-wa').href = wa(txt);
      $('sh-mevi').href = '/bait/mevi/#d=' + enc({ t: 'Chabbat chez nous', w: '', i: dishes.map(function (n) { return [n, '']; }) });
    }
    $('sh-a').value = st.a; $('sh-k').value = st.k;
    $('sh-a').addEventListener('input', function () { st.a = Math.max(0, num(this.value, 0)); persist(); draw(); use(T, 'guests'); });
    $('sh-k').addEventListener('input', function () { st.k = Math.max(0, num(this.value, 0)); persist(); draw(); use(T, 'guests'); });
    root.addEventListener('change', function (e) { var m = e.target.getAttribute('data-meal'); if (m) { st.m[m] = e.target.checked ? 1 : 0; persist(); drawMeals(); draw(); } });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var a;
      if ((a = b.getAttribute('data-dish'))) { if (st.sel[a]) delete st.sel[a]; else st.sel[a] = 1; use(T, 'dish'); }
      else if ((a = b.getAttribute('data-mdel'))) st.mine = st.mine.filter(function (x) { return x.id !== a; });
      else if ((a = b.getAttribute('data-madd'))) {
        var n = (prompt('Quel plat ? (par exemple : quiche, malawah)') || '').trim(); if (!n) return;
        var w = prompt('Quand le préparer ? 1 = jeudi, 2 = vendredi matin, 3 = avant Chabbat', '1');
        st.mine.push({ id: uid(), m: a, n: n.slice(0, 40), w: w === '2' ? 'fri' : (w === '3' ? 'pre' : 'thu') });
      } else return;
      persist(); drawMeals(); draw();
    });
    $('sh-to-kn').onclick = function () {
      var kn = knLoad(), c = 0;
      shopping().forEach(function (x) { c += knAdd(kn, x.n, x.q); });
      save(KN_KEY, kn); use(T, 'to_kniyot');
      $('sh-done').hidden = false; $('sh-done-txt').textContent = c ? 'Ajouté :' + c + ' articles à la liste de courses.' : 'Tout était déjà dans la liste de courses (quantités mises à jour).';
    };
    $('sh-print').onclick = function () { use(T, 'print'); window.print(); };
    $('sh-wa').addEventListener('click', function () { use(T, 'wa'); });
    $('sh-mevi').addEventListener('click', function () { use(T, 'to_mevi'); });
    $('sh-reset').onclick = function () { if (!confirm('Revenir à la préparation par défaut ?')) return; localStorage.removeItem(KEY); location.reload(); };
    drawMeals(); draw();
  })();

  // ======================================================================
  // 4. מי מביא מה – בלי שרת: כל המצב בתוך הקישור, וכל עדכון = הודעת ווטסאפ חדשה
  // ======================================================================
  (function mevi() {
    var root = $('mv-root'); if (!root) return;
    var T = 'bait_mevi', ME = 'bait-mevi-me', LAST = 'bait-mevi-last';
    var TPL = {
      'Barbecue': ['Charbon et allume-feu', 'Viande et saucisses', 'Poulet / cuisses désossées', 'Petits pains et pitas', 'Salades', 'Sauces (tehina, ketchup)', 'Boissons', 'Pastèque / fruits', 'Vaisselle jetable', 'Sacs-poubelle', 'Barbecue (grill)'],
      'Chabbat en famille': ['Hallot', 'Vin pour le kiddouch', 'Salades', 'Poisson', 'Soupe', 'Poulet', 'Accompagnement', 'Kougel', 'Dessert', 'Boissons'],
      'Fête de classe': ['Boissons', 'En-cas', 'Gâteau', 'Fruits coupés', 'Pizzas', 'Vaisselle jetable', 'Nappes', 'Ballons et décorations', 'Musique et enceinte'],
      'Pique-nique': ['Couverture / natte', 'Sandwichs', 'Crudités coupées', 'Fruits', 'Boissons et glaçons', 'Biscuits', 'Vaisselle jetable', 'Jeux (ballon, frisbee)', 'Sacs-poubelle'],
      'Anniversaire': ['Gâteau et bougies', 'Boissons', 'En-cas', 'Pizzas / sandwichs', 'Vaisselle jetable', 'Décorations et ballons', 'Pochettes surprises', 'Musique']
    };
    var st = hashData(), fromLink = !!st;
    if (!st) st = load(LAST, null);
    var editing = !st || !st.i || !st.i.length;
    if (!st || !st.i) st = { t: '', w: '', i: [] };
    var me = load(ME, '');
    function persist() {
      save(LAST, st);
      try { history.replaceState(null, '', location.pathname + '#d=' + enc(st)); } catch (e) {}
    }
    function link() { return location.origin + location.pathname + '#d=' + enc(st); }
    function msg() {
      var free = st.i.filter(function (x) { return !x[1]; }).length;
      return '🎉 *' + (st.t || 'Qui apporte quoi') + '*' + (st.w ? '\n' + st.w : '') + '\n\nQui apporte quoi :\n' +
        st.i.map(function (x) { return (x[1] ? '✅ ' : '⬜ ') + x[0] + ' – ' + (x[1] || 'libre'); }).join('\n') +
        '\n\n' + (free ? 'Encore libre :' + free + ' sur' + st.i.length : 'Tout est prévu, merci à tous ! 🙏') +
        '\n\nPour vous inscrire (s’ouvre sur le téléphone, sans inscription). Important : utilisez toujours le lien du dernier message :\n' + link();
    }
    function draw() {
      $('mv-edit').hidden = !editing; $('mv-view').hidden = editing;
      if (editing) {
        $('mv-t').value = st.t; $('mv-w').value = st.w;
        $('mv-items').innerHTML = st.i.map(function (x, k) { return '<li><span class="nm">' + esc(x[0]) + (x[1] ? '<span class="who">' + esc(x[1]) + '</span>' : '') + '</span><button type="button" class="x" data-rm="' + k + '" aria-label="Supprimer">×</button></li>'; }).join('') || '<li class="muted" style="display:block">Aucun article pour l’instant. Choisissez un modèle ou écrivez ci-dessous.</li>';
        $('mv-tpl').innerHTML = Object.keys(TPL).map(function (k) { return '<button type="button" class="chip" data-tpl="' + esc(k) + '">' + esc(k) + '</button>'; }).join('');
        return;
      }
      $('mv-title').textContent = st.t || 'Qui apporte quoi';
      $('mv-when').textContent = st.w || '';
      $('mv-me').value = me;
      var free = st.i.filter(function (x) { return !x[1]; }).length;
      $('mv-count').textContent = free ? 'Encore libre :' + free + ' sur' + st.i.length : 'Tout est prévu ✓';
      $('mv-list').innerHTML = st.i.map(function (x, k) {
        var mine = me && x[1] === me;
        return '<li class="' + (x[1] ? 'taken' : '') + (mine ? ' mine' : '') + '"><span class="nm">' + esc(x[0]) + (x[1] ? '<span class="who">✅ ' + esc(x[1]) + '</span>' : '<span class="free">libre</span>') + '</span>' +
          (mine ? '<button type="button" class="btn btn-line btn-sm" data-un="' + k + '">Annuler</button>' : (x[1] ? '' : '<button type="button" class="btn btn-gold btn-sm" data-take="' + k + '">Je l’apporte</button>')) + '</li>';
      }).join('');
      $('mv-wa').href = wa(msg());
    }
    function needMe() {
      me = ($('mv-me').value || '').trim();
      if (!me) { toast('Écrivez d’abord votre nom en haut'); $('mv-me').focus(); return false; }
      save(ME, me); return true;
    }
    function changed(t) { persist(); draw(); $('mv-nudge').hidden = false; toast(t + ' Envoyez maintenant la mise à jour au groupe ↓'); }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var a;
      if ((a = b.getAttribute('data-take')) != null) { if (!needMe()) return; st.i[+a][1] = me; use(T, 'take'); changed('Vous êtes inscrit.'); }
      else if ((a = b.getAttribute('data-un')) != null) { st.i[+a][1] = ''; use(T, 'untake'); changed('Vous avez annulé.'); }
      else if ((a = b.getAttribute('data-rm')) != null) { st.i.splice(+a, 1); persist(); draw(); }
      else if ((a = b.getAttribute('data-tpl'))) {
        TPL[a].forEach(function (n) { if (!st.i.some(function (x) { return x[0] === n; })) st.i.push([n, '']); });
        if (!st.t) st.t = a; persist(); draw(); use(T, 'template');
      }
    });
    $('mv-add').addEventListener('submit', function (e) {
      e.preventDefault(); var v = $('mv-new').value.trim(); if (!v) return;
      v.split(/[,،\n]/).forEach(function (n) { n = n.trim(); if (n) st.i.push([n.slice(0, 50), '']); });
      $('mv-new').value = ''; $('mv-new').focus(); persist(); draw();
    });
    $('mv-t').addEventListener('input', function () { st.t = this.value.slice(0, 60); persist(); });
    $('mv-w').addEventListener('input', function () { st.w = this.value.slice(0, 80); persist(); });
    $('mv-go').onclick = function () {
      if (!st.i.length) { toast('Ajoutez au moins un article'); return; }
      editing = false; persist(); draw(); use(T, 'create'); $('mv-nudge').hidden = false; window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    $('mv-mine').addEventListener('submit', function (e) {
      e.preventDefault(); var v = $('mv-mine-n').value.trim(); if (!v || !needMe()) return;
      st.i.push([v.slice(0, 50), me]); $('mv-mine-n').value = ''; use(T, 'add_mine'); changed('Ajouté.');
    });
    $('mv-me').addEventListener('change', function () { me = this.value.trim(); save(ME, me); draw(); });
    $('mv-wa').addEventListener('click', function () { use(T, 'wa'); $('mv-nudge').hidden = true; });
    $('mv-copy').onclick = function () { copy(link()); use(T, 'link'); };
    $('mv-editbtn').onclick = function () { editing = true; draw(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    $('mv-newev').onclick = function () { if (!confirm('Créer un nouvel événement ? (l’ancien reste dans le lien déjà envoyé)')) return; st = { t: '', w: '', i: [] }; editing = true; clearHash(); save(LAST, null); draw(); };
    if (fromLink) use(T, 'open_link');
    draw();
  })();
  // ======================================================================
  // 5. המסמכים של הבית – מה פג מתי, ותזכורת ליומן
  // ======================================================================
  (function mismachim() {
    var box = $('ms-list'); if (!box) return;
    var T = 'bait_mismachim', KEY = 'bait-mismachim';
    var st = load(KEY, { docs: [] });
    var editId = null;
    function persist() { save(KEY, st); }
    function today() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
    function pd(s) { var p = String(s || '').split('-'); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null; }
    function days(s) { var d = pd(s); return d ? Math.round((d - today()) / 864e5) : null; }
    function he(s) { var d = pd(s); return d ? d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() : ''; }
    function ymd(d) { return d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2); }
    function status(x) {
      var n = days(x.exp);
      if (n == null) return ['ok', 'Sans date'];
      if (n < 0) return ['bad', 'Expiré depuis' + (-n) + ' jours'];
      if (n === 0) return ['bad', 'Expire aujourd’hui'];
      if (n <= 30) return ['warn', 'Dans' + n + ' jours'];
      if (n <= 90) return ['soon', 'Dans' + Math.round(n / 7) + ' semaines'];
      return ['ok', n > 365 ? 'Dans' + (Math.round(n / 36.5) / 10) + ' ans' : 'Dans' + Math.round(n / 30) + ' mois'];
    }
    function remindDate(x) { var d = pd(x.exp); if (!d) return null; d.setDate(d.getDate() - 30); return d < today() ? today() : d; }
    function gcal(x) {
      var d = remindDate(x); if (!d) return '#';
      var e = new Date(d); e.setDate(e.getDate() + 1);
      return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('À renouveler :' + x.n + (x.who ? ' (' + x.who + ')' : '')) +
        '&dates=' + ymd(d) + '/' + ymd(e) + '&details=' + encodeURIComponent('Valable jusqu’au' + he(x.exp) + (x.where ? '\nOù le trouver :' + x.where : '') + '\n\nDepuis l’outil « Les papiers de la maison » :' + location.origin + location.pathname);
    }
    function ics(x) {
      var d = remindDate(x); if (!d) return;
      var e = new Date(d); e.setDate(e.getDate() + 1);
      var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//gilad-rachamim//bait//HE', 'BEGIN:VEVENT', 'UID:' + x.id + '@hakelim.com', 'DTSTAMP:' + ymd(new Date()) + 'T000000Z',
        'DTSTART;VALUE=DATE:' + ymd(d), 'DTEND;VALUE=DATE:' + ymd(e), 'SUMMARY:À renouveler :' + x.n + (x.who ? ' (' + x.who + ')' : ''), 'DESCRIPTION:Valable jusqu’au' + he(x.exp),
        'BEGIN:VALARM', 'TRIGGER:PT9H', 'ACTION:DISPLAY', 'DESCRIPTION:Rappel', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'tizkoret.ics'; document.body.appendChild(a); a.click(); a.remove();
    }
    function sorted() { return st.docs.slice().sort(function (a, b) { var x = days(a.exp), y = days(b.exp); return (x == null ? 1e9 : x) - (y == null ? 1e9 : y); }); }
    function draw() {
      var list = sorted();
      var soon = list.filter(function (x) { var n = days(x.exp); return n != null && n <= 90; }).length;
      $('ms-sum').textContent = !list.length ? 'Aucun document dans la liste pour l’instant' : list.length + ' documents ·' + (soon ? soon + ' à renouveler dans les 3 prochains mois' : 'Rien à renouveler prochainement ✓');
      box.innerHTML = list.map(function (x) {
        var s = status(x);
        return '<li class="ms-' + s[0] + '"><div class="nm" data-ed="' + x.id + '"><b>' + esc(x.n) + '</b>' + (x.who ? ' · ' + esc(x.who) : '') +
          '<span class="meta">' + (x.exp ? 'Valable jusqu’au' + he(x.exp) + ' · ' : '') + '<em>' + s[1] + '</em>' + (x.where ? '<br>📁 ' + esc(x.where) : '') + '</span></div>' +
          (x.exp ? '<div class="acts"><a class="btn btn-line btn-sm" href="' + gcal(x) + '" target="_blank" rel="noopener" data-cal="g">📅 Google Agenda</a><button type="button" class="btn btn-line btn-sm" data-ics="' + x.id + '">Pour iPhone</button></div>' : '') + '</li>';
      }).join('') || '<li class="empty" style="display:block">Touchez un document ci-dessus, ou écrivez votre propre nom.</li>';
      var up = list.filter(function (x) { var n = days(x.exp); return n != null && n <= 90; });
      $('ms-wa').href = wa('📁 Les papiers de la maison à renouveler bientôt :\n\n' + (up.length ? up.map(function (x) { return '▫️ ' + x.n + (x.who ? ' (' + x.who + ')' : '') + ' – jusqu’au' + he(x.exp); }).join('\n') : 'Aucun, tout est en règle ✓') + '\n\n' + location.origin + location.pathname);
      $('ms-print-list').innerHTML = list.map(function (x) { return '<tr><td>' + esc(x.n) + '</td><td>' + esc(x.who || '') + '</td><td>' + he(x.exp) + '</td><td>' + esc(x.where || '') + '</td></tr>'; }).join('');
    }
    function fill(x) {
      editId = x ? x.id : null;
      $('ms-n').value = x ? x.n : ''; $('ms-who').value = x ? x.who : ''; $('ms-exp').value = x ? x.exp : ''; $('ms-where').value = x ? x.where : '';
      $('ms-save').textContent = x ? 'Enregistrer les modifications' : 'Ajouter à la liste';
      $('ms-del').hidden = !x;
    }
    $('ms-presets').addEventListener('click', function (e) {
      var b = e.target.closest('[data-pre]'); if (!b) return;
      fill(null); $('ms-n').value = b.getAttribute('data-pre'); $('ms-exp').focus();
    });
    $('ms-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var x = { n: $('ms-n').value.trim().slice(0, 50), who: $('ms-who').value.trim().slice(0, 30), exp: $('ms-exp').value, where: $('ms-where').value.trim().slice(0, 60) };
      if (!x.n) { toast('Quel est le nom du document ?'); $('ms-n').focus(); return; }
      if (editId) { var o = st.docs.filter(function (d) { return d.id === editId; })[0]; if (o) { o.n = x.n; o.who = x.who; o.exp = x.exp; o.where = x.where; } }
      else { x.id = uid(); st.docs.push(x); }
      persist(); fill(null); draw(); toast('Enregistré'); use(T, 'add');
    });
    $('ms-del').onclick = function () { if (!editId || !confirm('Supprimer ce document de la liste ?')) return; st.docs = st.docs.filter(function (d) { return d.id !== editId; }); persist(); fill(null); draw(); };
    $('ms-cancel').onclick = function () { fill(null); };
    box.addEventListener('click', function (e) {
      var ed = e.target.closest('[data-ed]'), ic = e.target.closest('[data-ics]'), g = e.target.closest('[data-cal]');
      if (ic) { ics(st.docs.filter(function (d) { return d.id === ic.getAttribute('data-ics'); })[0]); use(T, 'ics'); }
      else if (g) use(T, 'gcal');
      else if (ed) { fill(st.docs.filter(function (d) { return d.id === ed.getAttribute('data-ed'); })[0]); window.scrollTo({ top: $('ms-form').getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' }); }
    });
    $('ms-wa').addEventListener('click', function () { use(T, 'wa'); });
    $('ms-print').onclick = function () { use(T, 'print'); window.print(); };
    fill(null); draw();
  })();

  // ======================================================================
  // 6. מתנה קבוצתית – מי השתתף, כמה נאסף. בלי שרת: הכול בקישור. לא מעביר כסף.
  // ======================================================================
  (function matana() {
    var root = $('mt-root'); if (!root) return;
    var T = 'bait_matana', ME = 'bait-mevi-me', LAST = 'bait-matana-last';
    var st = hashData(), fromLink = !!st;
    if (!st) st = load(LAST, null);
    var editing = !st || !st.t;
    if (!st) st = { t: '', g: 0, p: '', d: '', h: 0, l: [] };
    if (!st.l) st.l = [];
    var me = load(ME, '');
    function total() { return st.l.reduce(function (s, x) { return s + num(x[1], 0); }, 0); }
    function link() { return location.origin + location.pathname + '#d=' + enc(st); }
    function persist() { save(LAST, st); try { history.replaceState(null, '', location.pathname + '#d=' + enc(st)); } catch (e) {} }
    function bar(p) { var n = Math.max(0, Math.min(10, Math.round(p / 10))); return '🟩'.repeat(n) + '⬜'.repeat(10 - n); }
    function msg() {
      var tt = total(), G = num(st.g, 0), pc = G ? Math.round(tt / G * 100) : 0;
      return '🎁 *' + st.t + '*' + (st.d ? '\n' + st.d : '') + '\n\n' +
        (G ? 'Collecté :' + heCount(tt) + ' ₪ sur' + heCount(G) + ' ₪ (' + pc + '%)\n' + bar(pc) : 'Collecté jusqu’ici :' + heCount(tt) + ' ₪') +
        '\n\nIls participent déjà (' + st.l.length + '):\n' + (st.l.length ? st.l.map(function (x) { return '✅ ' + x[0] + (st.h ? '' : ' – ' + heCount(num(x[1], 0)) + ' ₪'); }).join('\n') : 'Personne pour l’instant, soyez les premiers 🙂') +
        (st.p ? '\n\nComment payer :' + st.p : '') + '\n\nPour participer (sans inscription), toujours avec le lien du dernier message :\n' + link();
    }
    function draw() {
      $('mt-edit').hidden = !editing; $('mt-view').hidden = editing;
      if (editing) { $('mt-t').value = st.t; $('mt-g').value = st.g || ''; $('mt-p').value = st.p; $('mt-d').value = st.d; $('mt-h').checked = !!st.h; return; }
      var tt = total(), G = num(st.g, 0), pc = G ? Math.min(100, tt / G * 100) : 0;
      $('mt-title').textContent = '🎁 ' + st.t; $('mt-when').textContent = st.d || '';
      $('mt-bar').style.width = pc + '%';
      $('mt-sum').textContent = G ? (tt >= G ? 'Objectif atteint !' : '') + 'Collecté :' + heCount(tt) + ' ₪ sur' + heCount(G) + ' ₪' + (tt < G ? ' · il manque' + heCount(G - tt) + ' ₪' : '') : 'Collecté :' + heCount(tt) + ' ₪';
      $('mt-pay').hidden = !st.p; $('mt-pay-t').textContent = st.p;
      $('mt-me').value = me;
      $('mt-list').innerHTML = st.l.map(function (x, k) {
        var mine = me && x[0] === me;
        return '<li class="taken' + (mine ? ' mine' : '') + '"><span class="nm">' + esc(x[0]) + (st.h ? '' : '<span class="who">' + heCount(num(x[1], 0)) + ' ₪</span>') + '</span>' + (mine ? '<button type="button" class="btn btn-line btn-sm" data-out="' + k + '">Retirer</button>' : '') + '</li>';
      }).join('') || '<li style="display:block" class="muted">Personne ne s’est encore inscrit.</li>';
      $('mt-wa').href = wa(msg());
    }
    $('mt-join').addEventListener('submit', function (e) {
      e.preventDefault();
      me = $('mt-me').value.trim().slice(0, 25); var a = num($('mt-amt').value, 0);
      if (!me) { toast('Écrivez d’abord le nom'); $('mt-me').focus(); return; }
      if (!(a > 0)) { toast('Combien de ₪ ?'); $('mt-amt').focus(); return; }
      save(ME, me);
      var ex = st.l.filter(function (x) { return x[0] === me; })[0];
      if (ex) ex[1] = a; else st.l.push([me, a]);
      $('mt-amt').value = ''; persist(); draw(); $('mt-nudge').hidden = false; toast('Vous êtes inscrit. Envoyez maintenant la mise à jour au groupe ↓'); use(T, 'join');
    });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-out]'); if (!b) return;
      st.l.splice(+b.getAttribute('data-out'), 1); persist(); draw(); $('mt-nudge').hidden = false;
    });
    root.addEventListener('click', function (e) { var b = e.target.closest('[data-amt]'); if (b) $('mt-amt').value = b.getAttribute('data-amt'); });
    $('mt-go').onclick = function () {
      st.t = $('mt-t').value.trim().slice(0, 60); st.g = num($('mt-g').value, 0); st.p = $('mt-p').value.trim().slice(0, 80); st.d = $('mt-d').value.trim().slice(0, 60); st.h = $('mt-h').checked ? 1 : 0;
      if (!st.t) { toast('Pour qui est le cadeau ?'); $('mt-t').focus(); return; }
      editing = false; persist(); draw(); $('mt-nudge').hidden = false; use(T, 'create'); window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    $('mt-wa').addEventListener('click', function () { use(T, 'wa'); $('mt-nudge').hidden = true; });
    $('mt-copy').onclick = function () { copy(link()); use(T, 'link'); };
    $('mt-editbtn').onclick = function () { editing = true; draw(); };
    $('mt-new').onclick = function () { if (!confirm('Ouvrir une nouvelle collecte ? (l’ancienne reste dans le lien déjà envoyé)')) return; st = { t: '', g: 0, p: '', d: '', h: 0, l: [] }; editing = true; clearHash(); save(LAST, null); draw(); };
    if (fromLink) use(T, 'open_link');
    draw();
  })();

  // ======================================================================
  // 7. שגרת בוקר וערב לילדים – לוח עם ציורים, הילד מסמן, כוכב בסוף
  // ======================================================================
  (function shigra() {
    var grid = $('sg-grid'); if (!grid) return;
    var T = 'bait_shigra', KEY = 'bait-shigra';
    var DEF = {
      boker: [['🛏️', 'Faire son lit'], ['🚽', 'Toilettes et lavage des mains'], ['👕', 'S’habiller'], ['🦷', 'Se brosser les dents'], ['🥣', 'Petit-déjeuner'], ['🎒', 'Prendre son sac'], ['👟', 'Mettre ses chaussures']],
      erev: [['🧸', 'Ranger les jouets'], ['🛁', 'Douche'], ['🩳', 'Pyjama'], ['🦷', 'Se brosser les dents'], ['🎒', 'Préparer son sac pour demain'], ['📖', 'Une histoire'], ['🙏', 'Chema Israël']]
    };
    var st = load(KEY, null) || { kids: ['Noa', 'Itaï'], kid: 0, mode: new Date().getHours() >= 14 ? 'erev' : 'boker', items: DEF, day: '', done: {}, stars: {} };
    function persist() { save(KEY, st); }
    var td = new Date().toDateString();
    if (st.day !== td) { st.day = td; st.done = {}; persist(); }
    function kidName() { return st.kids[st.kid] || ''; }
    function dk() { return st.kid + ':' + st.mode; }
    function drawKids() {
      $('sg-kids').innerHTML = st.kids.map(function (k, i) { return '<button type="button" class="chip' + (i === st.kid ? ' on' : '') + '" data-kid="' + i + '">' + esc(k) + ' ⭐' + (st.stars[k] || 0) + '</button>'; }).join('');
      Array.prototype.forEach.call(document.querySelectorAll('[data-sg-mode]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-sg-mode') === st.mode ? 'true' : 'false'); });
    }
    function draw() {
      drawKids();
      var items = st.items[st.mode] || [], d = st.done[dk()] || {};
      grid.innerHTML = items.map(function (x, i) { return '<button type="button" class="sg-card' + (d[i] ? ' on' : '') + '" data-i="' + i + '" aria-pressed="' + (d[i] ? 'true' : 'false') + '"><span class="e">' + esc(x[0]) + '</span><span class="t">' + esc(x[1]) + '</span>' + (d[i] ? '<span class="v">✓</span>' : '') + '</button>'; }).join('');
      var n = items.filter(function (x, i) { return d[i]; }).length;
      $('sg-bar').style.width = (items.length ? n / items.length * 100 : 0) + '%';
      var all = items.length && n === items.length;
      $('sg-txt').textContent = all ? '⭐ Bravo,' + kidName() + '! ' + (st.mode === 'boker' ? 'Bonne journée !' : 'Bonne nuit !') : n + ' sur' + items.length + (kidName() ? ' · ' + kidName() : '');
      $('sg-win').hidden = !all;
      drawPrint(); drawPrize();
    }
    function drawAll() { draw(); drawEdit(); }
    function drawEdit() {
      $('sg-items').innerHTML = (st.items[st.mode] || []).map(function (x, i) {
        return '<div class="row" style="margin-top:.4rem"><input type="text" maxlength="4" value="' + esc(x[0]) + '" data-ie="' + i + '" aria-label="Dessin" style="flex:0 0 3.6rem;text-align:center;font-size:1.3rem"><input type="text" maxlength="30" value="' + esc(x[1]) + '" data-it="' + i + '" aria-label="Activité"><button type="button" class="x no-flex" data-idel="' + i + '" aria-label="Supprimer">×</button></div>';
      }).join('');
      $('sg-kidlist').innerHTML = st.kids.map(function (k, i) { return '<div class="row" style="margin-top:.4rem"><input type="text" maxlength="15" value="' + esc(k) + '" data-kn="' + i + '" aria-label="Prénom"><button type="button" class="x no-flex" data-kdel="' + i + '" aria-label="Supprimer">×</button></div>'; }).join('');
    }
    function drawPrint() {
      var DS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
      $('sg-paper').innerHTML = '<h3>' + (st.mode === 'boker' ? '☀️ Routine du matin' : '🌙 Routine du soir') + (kidName() ? ' de' + esc(kidName()) : '') + '</h3><p class="sub2">Tout ce que j’ai fait, je le coche ✓</p>' +
        '<table><tr><th></th>' + DS.map(function (d) { return '<th>' + d + '</th>'; }).join('') + '</tr>' +
        (st.items[st.mode] || []).map(function (x) { return '<tr><td class="ch"><span style="font-size:1.4em">' + esc(x[0]) + '</span> ' + esc(x[1]) + '</td>' + DS.map(function () { return '<td style="height:2.2rem"></td>'; }).join('') + '</tr>'; }).join('') +
        '</table><p class="ft">hakelim.com/bait</p>';
    }
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('[data-i]'); if (!b) return;
      var k = dk(), i = b.getAttribute('data-i'); st.done[k] = st.done[k] || {};
      var items = st.items[st.mode] || [], before = items.every(function (x, j) { return st.done[k][j]; });
      if (st.done[k][i]) delete st.done[k][i]; else st.done[k][i] = 1;
      var after = items.length && items.every(function (x, j) { return st.done[k][j]; });
      if (after && !before) { st.stars[kidName()] = (st.stars[kidName()] || 0) + 1; use(T, 'done'); }
      if (!after && before) st.stars[kidName()] = Math.max(0, (st.stars[kidName()] || 0) - 1);
      persist(); draw(); use(T, 'tap');
    });
    $('sg-kids').addEventListener('click', function (e) { var b = e.target.closest('[data-kid]'); if (!b) return; st.kid = +b.getAttribute('data-kid'); persist(); draw(); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-sg-mode]'), function (b) { b.addEventListener('click', function () { st.mode = b.getAttribute('data-sg-mode'); persist(); drawAll(); }); });
    var ed = $('sg-edit');
    ed.addEventListener('input', function (e) {
      var t = e.target, a, L = st.items[st.mode];
      if ((a = t.getAttribute('data-ie')) != null) L[+a][0] = t.value;
      else if ((a = t.getAttribute('data-it')) != null) L[+a][1] = t.value;
      else if ((a = t.getAttribute('data-kn')) != null) { var old = st.kids[+a]; st.kids[+a] = t.value; ['stars', 'jars', 'goals'].forEach(function (f) { if (st[f] && st[f][old] != null) { st[f][t.value] = st[f][old]; delete st[f][old]; } }); }
      else return;
      persist(); draw();
    });
    ed.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var a;
      if ((a = b.getAttribute('data-idel')) != null) { st.items[st.mode].splice(+a, 1); st.done = {}; }
      else if ((a = b.getAttribute('data-kdel')) != null) { if (st.kids.length < 2) return; st.kids.splice(+a, 1); st.kid = 0; st.done = {}; }
      else if (b.id === 'sg-iadd') st.items[st.mode].push(['⭐', '']);
      else if (b.id === 'sg-kadd') st.kids.push('');
      else if (b.id === 'sg-reset') { if (!confirm('Revenir aux listes d’origine ?')) return; st.items = JSON.parse(JSON.stringify(DEF)); st.done = {}; }
      else return;
      persist(); drawAll();
    });
    // ---------- המבצע: כוכבים → מתנה, או כוכבים → כסף בשלוש צנצנות (להוציא, לחסוך, צדקה) ----------
    st.cfg = st.cfg || { val: 1, mult: 2, tz: 10 };
    st.goals = st.goals || {};
    st.jars = st.jars || {};
    function goal() { var k = kidName(); return st.goals[k] = st.goals[k] || { n: 20, prize: '' }; }
    function jars() { var k = kidName(); return st.jars[k] = st.jars[k] || { spend: 0, save: 0, tz: 0, given: 0 }; }
    function stars() { return st.stars[kidName()] || 0; }
    function nis(v) { return (Math.round(v * 10) / 10) + ' ₪'; }
    function split() {
      var n = Math.max(0, Math.min(stars(), Math.floor(num($('pz-n').value, 0)))), base = n * num(st.cfg.val, 1);
      var tzp = Math.max(num(st.cfg.tz, 0), num($('pz-tz').value, 0)), svp = Math.min(100 - tzp, num($('pz-sv').value, 0));
      var tz = base * tzp / 100, sv = base * svp / 100, sp = base - tz - sv, bonus = sv * (num(st.cfg.mult, 1) - 1);
      return { n: n, base: base, tz: tz, sv: sv, sp: sp, bonus: bonus, tzp: tzp, svp: svp };
    }
    function drawPreview() {
      var s = split();
      $('pz-tz-v').textContent = s.tzp + '%'; $('pz-sv-v').textContent = s.svp + '%';
      $('pz-prev').innerHTML = s.n ? s.n + ' étoiles = <b>' + nis(s.base) + '</b><br>🛍️ À dépenser :' + nis(s.sp) + '<br>🐷 À épargner :' + nis(s.sv) +
        (s.bonus > 0 ? ' <b class="pz-bonus">+ ' + nis(s.bonus) + ' de papa et maman =' + nis(s.sv + s.bonus) + '</b>' : '') + '<br>💝 Pour la tsedaka :' + nis(s.tz) : 'Combien d’étoiles transformer en argent ?';
    }
    function drawPrize() {
      var k = kidName(), g = goal(), j = jars(), s = stars();
      $('pz-name').textContent = k;
      $('pz-stars').textContent = '⭐ ' + s;
      $('pz-goal-bar').style.width = Math.min(100, g.n ? s / g.n * 100 : 0) + '%';
      $('pz-goal-txt').textContent = g.prize ? (s >= g.n ? '🎉 Objectif atteint :' + g.n + ' étoiles ! Récompense :' + g.prize : s + ' sur' + g.n + ' étoiles →' + g.prize + ' (encore' + (g.n - s) + ')') : 'Aucun cadeau choisi pour l’instant. Choisissez-le ci-dessous, dans « Définir le défi ».';
      $('pz-got').hidden = !(g.prize && s >= g.n);
      $('pz-j-sp').textContent = nis(j.spend); $('pz-j-sv').textContent = nis(j.save); $('pz-j-tz').textContent = nis(j.tz);
      $('pz-given').textContent = j.given ? 'Donné à la tsedaka à ce jour :' + nis(j.given) + ' 💝' : '';
      $('pz-n').max = s; if (num($('pz-n').value, 0) > s) $('pz-n').value = s;
      $('pz-tz').min = st.cfg.tz; if (num($('pz-tz').value, 0) < num(st.cfg.tz, 0)) $('pz-tz').value = st.cfg.tz;
      $('pz-g-n').value = g.n; $('pz-g-p').value = g.prize; $('pz-val').value = st.cfg.val; $('pz-mult').value = String(st.cfg.mult); $('pz-mintz').value = st.cfg.tz;
      $('pz-mult-t').textContent = num(st.cfg.mult, 1) > 1 ? 'Pour chaque shekel épargné, papa et maman ajoutent encore' + (num(st.cfg.mult, 1) === 2 ? 'un shekel' : (num(st.cfg.mult, 1) - 1) + ' ₪') + '.' : '';
      drawPreview();
    }
    var pz = $('pz-root');
    pz.addEventListener('input', function (e) {
      var id = e.target.id;
      if (id === 'pz-n' || id === 'pz-tz' || id === 'pz-sv') { drawPreview(); return; }
      if (id === 'pz-g-n') goal().n = Math.max(1, Math.floor(num(e.target.value, 20)));
      else if (id === 'pz-g-p') goal().prize = e.target.value.slice(0, 40);
      else if (id === 'pz-val') st.cfg.val = Math.max(0, num(e.target.value, 1));
      else if (id === 'pz-mintz') st.cfg.tz = Math.max(0, Math.min(100, num(e.target.value, 10)));
      else return;
      persist(); drawPrize(); drawKids();
    });
    $('pz-mult').addEventListener('change', function () { st.cfg.mult = num(this.value, 1); persist(); drawPrize(); });
    pz.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var k = kidName(), j = jars(), a;
      if (b.id === 'pz-plus') { st.stars[k] = stars() + 1; toast('⭐ Étoile bonus pour' + k); use(T, 'bonus_star'); }
      else if (b.id === 'pz-minus') { st.stars[k] = Math.max(0, stars() - 1); }
      else if (b.id === 'pz-got') { if (!confirm('Noter que le cadeau a été reçu ? Cela retire' + goal().n + ' étoiles.')) return; st.stars[k] = stars() - goal().n; use(T, 'prize'); toast('🎁 Mazal tov ! Un nouveau défi commence'); }
      else if (b.id === 'pz-go') {
        var s = split(); if (!s.n) { toast('Combien d’étoiles ?'); $('pz-n').focus(); return; }
        st.stars[k] = stars() - s.n; j.spend += s.sp; j.save += s.sv + s.bonus; j.tz += s.tz;
        $('pz-n').value = ''; use(T, 'redeem');
        toast(s.bonus > 0 ? '🐷 Mis en épargne, et papa et maman ont ajouté' + nis(s.bonus) + '!' : 'L’argent est dans les tirelires');
      }
      else if ((a = b.getAttribute('data-jar'))) {
        if (a === 'tz') { if (!j.tz) { toast('La tirelire de tsedaka est vide'); return; } if (!confirm('Noter que vous avez donné' + nis(j.tz) + ' à la tsedaka ?')) return; j.given += j.tz; j.tz = 0; use(T, 'tzedaka'); toast('💝 Bravo ! Le bien donné vous revient'); }
        else {
          var v = num(prompt(a === 'spend' ? 'Combien avez-vous dépensé ? (₪)' : 'Combien retirer de l’épargne ? (₪)'), 0); if (!(v > 0)) return;
          var key = a === 'spend' ? 'spend' : 'save'; if (v > j[key]) { toast('Il n’y a pas assez dans la tirelire'); return; } j[key] -= v;
        }
      }
      else return;
      persist(); drawKids(); drawPrize();
    });
    $('sg-print').onclick = function () { use(T, 'print'); window.print(); };
    $('sg-again').onclick = function () { st.done[dk()] = {}; persist(); draw(); };
    partnerSync({ kind: 'shigra', id: 'sg', T: T, at: $('sg-kids'),
      ask: 'Vous avez reçu la routine des enfants de votre conjoint : les listes, les étoiles, le défi et les tirelires. L’importer sur ce téléphone ? Ce qui s’y trouve actuellement sera remplacé.',
      msg: '☀️ Voici la routine des enfants, avec les étoiles et les tirelires. Ouvrez le lien et touchez « Importer », nous aurons alors tous les deux la même chose :',
      get: function () { return { kids: st.kids, items: st.items, stars: st.stars, cfg: st.cfg, goals: st.goals, jars: st.jars }; },
      set: function (s) {
        if (!s || !s.kids || !s.items) return;
        ['kids', 'items', 'stars', 'cfg', 'goals', 'jars'].forEach(function (f) { if (s[f] != null) st[f] = s[f]; });
        st.kid = 0; st.done = {}; persist(); drawAll();
      } });
    drawAll();
  })();
  // ======================================================================
  // גיבוי ושחזור של כל הכלים (דף הבית /bait/): כל המפתחות bait-* בקובץ JSON אחד
  // ======================================================================
  (function backup() {
    var sv = $('bk-save'); if (!sv) return;
    var T = 'bait_home';
    function keys() { var a = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('bait-') === 0) a.push(k); } } catch (e) {} return a.sort(); }
    var NAMES = { 'bait-kniyot': 'Courses', 'bait-toranut': 'Corvées', 'bait-shabat': 'Chabbat et invités', 'bait-shigra': 'Routine des enfants', 'bait-mismachim': 'Les papiers de la maison' };
    function status() {
      var k = keys(), n = k.map(function (x) { return NAMES[x]; }).filter(Boolean);
      $('bk-status').textContent = k.length ? 'Enregistré actuellement sur le téléphone :' + (n.length ? n.join(', ') : k.length + ' éléments') + '.' : 'Rien n’est encore enregistré dans les outils sur ce téléphone.';
    }
    sv.onclick = function () {
      var k = keys(); if (!k.length) { toast('Rien à sauvegarder pour l’instant'); return; }
      var d = { app: 'bait', v: 1, saved: new Date().toISOString(), data: {} };
      k.forEach(function (x) { d.data[x] = localStorage.getItem(x); });
      var now = new Date(), name = 'gibui-bait-' + now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2) + '.json';
      var blob = new Blob([JSON.stringify(d, null, 1)], { type: 'application/json' }), f = null;
      try { f = new File([blob], name, { type: 'application/json' }); } catch (e) {}
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.parentNode.removeChild(a); }, 1500);
      toast('Sauvegarde enregistrée :' + name); use(T, 'backup');
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) $('bk-share').hidden = false, $('bk-share').onclick = function () { navigator.share({ files: [f], title: 'Sauvegarde – outils pour la famille et la maison' }).catch(function () {}); };
    };
    $('bk-file').addEventListener('change', function () {
      var file = this.files && this.files[0], inp = this; if (!file) return;
      var r = new FileReader();
      r.onload = function () {
        var d; try { d = JSON.parse(r.result); } catch (e) { d = null; }
        if (!d || d.app !== 'bait' || !d.data) { toast('Ce n’est pas un fichier de sauvegarde des outils pour la famille et la maison'); inp.value = ''; return; }
        var k = Object.keys(d.data).filter(function (x) { return x.indexOf('bait-') === 0; });
        var when = d.saved ? new Date(d.saved).toLocaleDateString('fr-FR') : '';
        if (!confirm('Restaurer' + k.length + ' éléments d’une sauvegarde' + (when ? ' du' + when : '') + ' ? Ce qui est actuellement enregistré dans ces outils sera remplacé.')) { inp.value = ''; return; }
        try { k.forEach(function (x) { localStorage.setItem(x, d.data[x]); }); } catch (e) { toast('Impossible d’enregistrer sur le téléphone'); return; }
        inp.value = ''; status(); toast('Restauré ✓' + k.length + ' éléments'); use(T, 'restore');
      };
      r.readAsText(file);
    });
    status();
  })();
})();
