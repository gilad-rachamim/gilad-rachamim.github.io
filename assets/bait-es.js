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
      b.innerHTML = '<p>' + esc(o.ask) + '</p><div class="tools" style="margin-top:.6rem"><button class="btn btn-gold btn-sm" type="button" data-y>Importar (reemplaza lo que hay aquí)</button><button class="btn btn-line btn-sm" type="button" data-n>Ahora no</button></div>';
      o.at.parentNode.insertBefore(b, o.at);
      b.querySelector('[data-y]').onclick = function () { o.set(inc.s); b.parentNode.removeChild(b); clearHash(); toast('Actualizado ✓ Ahora los dos celulares muestran lo mismo'); use(o.T, 'sync_import'); };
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
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { toast('Enlace copiado'); })
      .catch(function () { window.prompt('Copie el enlace:', text); });
  }
  function toImage(el, name, tool) {
    if (!window.htmlToImage) { toast('Un momento, se está cargando… inténtelo de nuevo'); return; }
    window.htmlToImage.toBlob(el, { pixelRatio: 2, backgroundColor: '#fffdf7' }).then(function (b) {
      var f = new File([b], name, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function () {});
      else { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
      use(tool, 'image');
    }).catch(function () { toast('No se pudo crear la imagen. Puede imprimir en su lugar'); });
  }
  function num(v, d) { v = parseFloat(String(v).replace(',', '.')); return isFinite(v) ? v : d; }
  function heCount(n) { return Math.round(n * 10) / 10; }

  // ---------- קטגוריות לרשימת הקניות (לפי מילים בשם) ----------
  var CATS = [
    ['Limpieza y hogar', ['papel', 'jabón', 'cloro', 'toallita', 'bolsa', 'detergente', 'esponja', 'aluminio', 'film', 'suavizante', 'champú', 'pasta dental', 'dentífrico', 'pañal', 'desodorante', 'ambientador', 'desechable', 'plato', 'vaso', 'cubiertos', 'vela', 'carbón', 'mantel', 'servilleta', 'lavaplatos', 'limpiador']],
    ['Congelados', ['congelad', 'helado', 'paleta', 'sorbete', 'nieve']],
    ['Bebidas', ['jugo', 'zumo', 'vino', 'bebida', 'limonada', 'agua mineral', 'agua con', 'agua de', 'refresco', 'gaseosa', 'soda', 'coca', 'cerveza', 'sprite', 'jarabe']],
    ['Lácteos y huevos', ['leche', 'queso', 'yogur', 'crema', 'mantequilla', 'huevo', 'cottage', 'labne', 'postre', 'mozzarella', 'feta', 'requesón']],
    ['Carnes, aves y pescado', ['pollo', 'carne', 'pescado', 'salmón', 'atún', 'pechuga', 'muslo', 'molida', 'salchicha', 'pargit', 'kebab', 'hamburguesa', 'pavo', 'asado', 'alitas', 'filete', 'bistec']],
    ['Pan y repostería', ['pan', 'jalá', 'jalot', 'pita', 'brioche', 'pastel', 'torta', 'bureka', 'tortilla', 'baguette', 'croissant', 'medialuna', 'bizcocho']],
    ['Frutas y verduras', ['tomate', 'jitomate', 'pepino', 'cebolla', 'ajo', 'zanahoria', 'manzana', 'banana', 'plátano', 'limón', 'lechuga', 'ensalada', 'pimiento', 'pimentón', 'papa', 'patata', 'verdura', 'perejil', 'cilantro', 'eneldo', 'aguacate', 'palta', 'calabacín', 'calabacita', 'berenjena', 'repollo', 'coliflor', 'uva', 'fresa', 'frutilla', 'sandía', 'melón', 'naranja', 'mandarina', 'pera', 'fruta', 'menta', 'camote', 'betabel', 'remolacha', 'calabaza', 'champiñ', 'apio', 'rábano']],
    ['Despensa', ['arroz', 'pasta', 'fideo', 'harina', 'azúcar', 'sal', 'aceite', 'café', 'té', 'puré', 'conserva', 'lenteja', 'humus', 'tahini', 'tehina', 'especia', 'ptitim', 'cuscús', 'cereal', 'mermelada', 'miel', 'chocolate', 'untable', 'botana', 'bamba', 'bisli', 'polvo', 'cacao', 'nuez', 'nueces', 'almendra', 'pasas', 'palomitas', 'galleta', 'frijol', 'alubia', 'trigo', 'kétchup', 'ketchup', 'mayonesa', 'mostaza', 'levadura', 'pan rallado', 'maicena', 'vainilla']]
  ];
  var CAT_ORDER = ['Frutas y verduras', 'Pan y repostería', 'Lácteos y huevos', 'Carnes, aves y pescado', 'Despensa', 'Bebidas', 'Congelados', 'Limpieza y hogar', 'Otros'];
  function guessCat(n) {
    for (var i = 0; i < CATS.length; i++) for (var j = 0; j < CATS[i][1].length; j++) if ((' ' + n.toLowerCase()).indexOf(' ' + CATS[i][1][j]) > -1) return CATS[i][0];
    return 'Otros';
  }
  var KN_KEY = 'bait-kniyot';
  function knLoad() {
    return load(KN_KEY, { items: [], always: ['leche', 'pan', 'huevos', 'tomates', 'pepinos', 'queso blanco', 'cottage', 'bananas', 'papel higiénico'], mode: 'home', budget: 100, kid: '' });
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
    var CH = ['Encuentre el mismo producto más barato', 'Fíjese: ¿cuánto cuestan 100 gramos? (está en letra pequeña en el estante)', 'Encuentre un producto en oferta que de verdad necesiten', '¿Quién llega primero a la sección de verduras?', 'Adivinen el total y lo comprobamos en la caja', 'Encuentre un producto azul y blanco (hecho en Israel)', 'Elijan una fruta nueva que nunca hayan probado', 'Revise la fecha de la leche y tome la que vence más tarde'];
    var chI = Math.floor(Math.random() * CH.length);
    function persist() { save(KN_KEY, st); }

    // קיבלנו רשימה בקישור?
    var inc = hashData();
    if (inc && inc.k) {
      var b = $('kn-import');
      b.hidden = false;
      $('kn-import-txt').textContent = 'Recibió una lista' + (inc.f ? ' de ' + inc.f : '') + ' con ' + inc.k.length + ' artículos.';
      $('kn-import-add').onclick = function () { inc.k.forEach(function (x) { knAdd(st, x[0], x[1]); }); persist(); b.hidden = true; clearHash(); draw(); toast('Se agregó a su lista'); use(T, 'import'); };
      $('kn-import-rep').onclick = function () { st.items = []; inc.k.forEach(function (x) { knAdd(st, x[0], x[1]); }); persist(); b.hidden = true; clearHash(); draw(); toast('La lista fue reemplazada'); use(T, 'import'); };
      $('kn-import-no').onclick = function () { b.hidden = true; clearHash(); };
    }

    function inList(n) { return st.items.some(function (i) { return i.n === n && !i.on; }); }
    function drawAlways() {
      $('kn-always').innerHTML = st.always.map(function (n) {
        return '<button type="button" class="chip' + (inList(n) ? ' on' : '') + '" data-al="' + esc(n) + '">' + (inList(n) ? '✓ ' : '+ ') + esc(n) + '</button>';
      }).join('') || '<span class="muted">Nada por ahora. Marque ☆ junto a un artículo de la lista y aparecerá aquí.</span>';
    }
    function li(i, game) {
      var al = st.always.indexOf(i.n) > -1;
      return '<li class="' + (i.on ? 'done' : '') + '"><input type="checkbox" data-on="' + i.id + '"' + (i.on ? ' checked' : '') + ' aria-label="' + esc(i.n) + '">' +
        '<span class="nm" data-tap="' + i.id + '">' + esc(i.n) + (i.q ? '<small>' + esc(i.q) + '</small>' : '') + '</span>' +
        (game ? '<input class="pr" type="number" inputmode="decimal" min="0" step="0.1" placeholder="₪ Precio" data-pr="' + i.id + '" value="' + esc(i.p) + '" aria-label="Precio de ' + esc(i.n) + '">' :
          '<button type="button" class="star kn-edit-only' + (al ? ' on' : '') + '" data-star="' + i.id + '" aria-label="' + (al ? 'Quitar de los habituales' : 'Siempre se compra') + '" title="Siempre se compra">' + (al ? '★' : '☆') + '</button>') +
        '<button type="button" class="x kn-edit-only" data-del="' + i.id + '" aria-label="Eliminar">×</button></li>';
    }
    function draw() {
      var mode = st.mode, game = mode === 'game';
      document.body.classList.toggle('kn-shop', mode !== 'home');
      Array.prototype.forEach.call(document.querySelectorAll('[data-mode]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mode') === mode ? 'true' : 'false'); });
      $('kn-game').hidden = !game;
      $('kn-home-only').hidden = mode !== 'home';
      drawAlways();
      if (!st.items.length) { box.innerHTML = '<p class="empty">La lista está vacía. Escriba arriba o toque lo que siempre compra.</p>'; meter(); return; }
      var groups = {};
      st.items.forEach(function (i) { var g = (mode !== 'home' && i.on) ? '__cart' : (i.c || 'Otros'); (groups[g] = groups[g] || []).push(i); });
      var order = CAT_ORDER.concat(['__cart']);
      box.innerHTML = order.filter(function (g) { return groups[g]; }).map(function (g) {
        var list = groups[g];
        var name = g === '__cart' ? 'En el carrito ✓' : g;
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
        txt.textContent = left < 0 ? 'Se pasó del presupuesto por ' + heCount(-left) + ' ₪. ¿Qué devolvemos al estante?' : 'Quedan ' + heCount(left) + ' ₪ de ' + heCount(B) + ' · ' + n + '/' + all + ' en el carrito';
        var stars = $('kn-stars');
        if (all && n === all) {
          var k = left < 0 ? 0 : (left >= B * 0.1 ? 3 : (left >= B * 0.03 ? 2 : 1));
          stars.textContent = k ? '⭐'.repeat(k) + ' ¡Muy bien' + (st.kid ? ', ' + st.kid : '') + '! Quedan ' + heCount(left) + ' ₪' : '¡Casi! La próxima vez lo logramos';
          if (k) use(T, 'game_done');
        } else stars.textContent = '';
      } else {
        fill.classList.remove('over');
        fill.style.width = (all ? n / all * 100 : 0) + '%';
        txt.textContent = !all ? 'La lista está vacía' : (n === all ? 'Todo está en el carrito ✓' : (st.mode === 'shop' ? n + ' de ' + all + ' en el carrito' : all - n + ' artículos por comprar'));
      }
      var left2 = st.items.filter(function (i) { return !i.on; });
      var link = location.origin + location.pathname + '#d=' + enc({ k: left2.map(function (i) { return i.q ? [i.n, i.q] : [i.n]; }) });
      var byCat = {};
      left2.forEach(function (i) { (byCat[i.c] = byCat[i.c] || []).push(i); });
      var body = CAT_ORDER.filter(function (c) { return byCat[c]; }).map(function (c) { return '*' + c + '*\n' + byCat[c].map(function (i) { return '▫️ ' + i.n + (i.q ? ' (' + i.q + ')' : ''); }).join('\n'); }).join('\n\n');
      $('kn-wa').href = wa(left2.length ? '🛒 Lista de compras:\n\n' + body + '\n\nPara marcar en el celular en la tienda:\n' + link : 'Todo está comprado ✓');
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
    $('kn-all').onclick = function () { var c = 0; st.always.forEach(function (n) { c += knAdd(st, n, ''); }); persist(); draw(); toast(c ? 'Se agregaron ' + c + ' artículos habituales' : 'Todos los habituales ya están en la lista'); use(T, 'always_all'); };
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
        if (k > -1) st.always.splice(k, 1); else { st.always.push(it.n); toast('"' + it.n + '" se agregó a «Siempre se compra»'); }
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
    $('kn-clear-done').onclick = function () { var c = st.items.filter(function (i) { return i.on; }).length; if (!c) { toast('Todavía no se ha comprado nada'); return; } st.items = st.items.filter(function (i) { return !i.on; }); persist(); draw(); toast('Se eliminaron ' + c + ' artículos comprados'); };
    $('kn-clear-all').onclick = function () { if (!st.items.length || !confirm('¿Borrar toda la lista? (Los habituales se conservan)')) return; st.items = []; persist(); draw(); };
    $('kn-prices-reset').onclick = function () { st.items.forEach(function (i) { i.p = ''; i.on = 0; }); persist(); draw(); };
    draw();
  })();

  // ======================================================================
  // 2. לוח תורנויות משפחתי
  // ======================================================================
  (function toranut() {
    var card = $('tr-card'); if (!card) return;
    var T = 'bait_toranut', KEY = 'bait-toranut';
    var DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Shabat'], DS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    var COL = ['#f6d7a7', '#bfe3c8', '#c9d8f5', '#f5c4c4', '#e3d0f2', '#f8e79c', '#c6ece9', '#f3cfe4'];
    function sunday(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - x.getDay()); return x; }
    function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function fromIso(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
    function dm(d) { return d.getDate() + '/' + (d.getMonth() + 1); }
    var st = load(KEY, null) || {
      fam: '', people: ['Papá', 'Mamá', 'Noa', 'Itai'], days: [0, 1, 2, 3, 4, 5], start: iso(sunday(new Date())),
      chores: [{ id: uid(), n: 'Lavar los platos', f: 'd', w: '' }, { id: uid(), n: 'Sacar la basura', f: 'd', w: '' }, { id: uid(), n: 'Poner la mesa', f: 'd', w: '' },
        { id: uid(), n: 'Buscar en el jardín', f: 'd', w: 'Mamá' }, { id: uid(), n: 'Ordenar para Shabat', f: 'w', w: '' }, { id: uid(), n: 'Regar las plantas', f: 'w', w: '' }]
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
        if (c.f === 'w') return '▫️ ' + c.n + ' (esta semana): ' + who(c, ci, wk, 0);
        return '*' + c.n + '*\n' + days.map(function (d, di) { return DS[d] + ' ' + who(c, ci, wk, di); }).join(' · ');
      }).join('\n');
    }
    function draw() {
      var wk = weekIdx(view), sun = sunday(new Date()); sun.setDate(sun.getDate() + view * 7);
      var end = new Date(sun); end.setDate(end.getDate() + 6);
      var days = st.days.slice().sort(), today = new Date(), tdi = view === 0 ? days.indexOf(today.getDay()) : -1;
      var chores = st.chores.filter(function (c) { return c.n.trim(); });
      $('tr-week').textContent = view === 0 ? 'Esta semana' : (view === 1 ? 'La próxima semana' : (view === -1 ? 'La semana pasada' : (view > 0 ? 'En ' + view + ' semanas' : 'Hace ' + (-view) + ' semanas')));
      var head = '<tr><th>Tarea</th>' + days.map(function (d, di) { return '<th' + (di === tdi ? ' class="today"' : '') + '>' + DS[d] + '<br><small style="font-weight:400">' + (function () { var x = new Date(sun); x.setDate(x.getDate() + d); return dm(x); })() + '</small></th>'; }).join('') + '</tr>';
      var rows = chores.map(function (c) {
        var ci = st.chores.indexOf(c);
        if (c.f === 'w') return '<tr><td class="ch">' + esc(c.n) + '</td><td colspan="' + days.length + '">Toda la semana: ' + pn(who(c, ci, wk, 0)) + '</td></tr>';
        return '<tr><td class="ch">' + esc(c.n) + '</td>' + days.map(function (d, di) { return '<td' + (di === tdi ? ' class="today"' : '') + '>' + pn(who(c, ci, wk, di)) + '</td>'; }).join('') + '</tr>';
      }).join('');
      card.innerHTML = '<h3>' + esc(st.fam ? 'Tareas de la familia ' + st.fam : 'Nuestra tabla de tareas') + '</h3><p class="sub2">Semana ' + dm(sun) + '–' + dm(end) + '</p>' +
        (chores.length && rot().length ? '<table>' + head + rows + '</table>' : '<p class="sub2">Agregue abajo a las personas de la casa y las tareas, y la tabla se arma sola.</p>') +
        '<div class="legend">' + rot().map(pn).join('') + '</div><p class="ft">Cada semana el turno avanza un lugar, para que sea justo<br><span dir="ltr">hakelim.com/bait</span></p>';
      // היום
      var td = $('tr-today');
      if (view === 0 && tdi > -1 && chores.length) {
        td.innerHTML = chores.map(function (c) { var ci = st.chores.indexOf(c); return '<div><span>' + esc(c.n) + (c.f === 'w' ? ' <small class="muted">(esta semana)</small>' : '') + '</span><b>' + esc(who(c, ci, wk, tdi) || '—') + '</b></div>'; }).join('');
      } else td.innerHTML = '<p class="muted">' + (view === 0 ? 'Hoy no hay tareas en la tabla. ' : '') + 'La tabla de abajo muestra toda la semana.</p>';
      var link = location.origin + location.pathname;
      var todayTxt = tdi > -1 ? chores.map(function (c) { var ci = st.chores.indexOf(c); return '▫️ ' + c.n + ': ' + who(c, ci, wk, tdi); }).join('\n') : '';
      $('tr-wa-today').href = wa('🧹 Quién hace qué hoy (' + DAYS[today.getDay()] + '):\n\n' + (todayTxt || 'Hoy no hay tareas 🙂') + '\n\n' + link);
      $('tr-wa-week').href = wa('🧹 Tabla de tareas, semana ' + dm(sun) + '–' + dm(end) + ':\n\n' + weekText(wk, sun) + '\n\n' + link);
    }
    function drawEdit() {
      $('tr-fam').value = st.fam;
      $('tr-people').innerHTML = st.people.map(function (p, i) {
        return '<div class="row"><span class="no-flex" style="width:1.3rem;height:1.3rem;border-radius:50%;background:' + COL[i % COL.length] + '"></span><input type="text" maxlength="20" value="' + esc(p) + '" data-p="' + i + '" aria-label="Nombre"><button type="button" class="x no-flex" data-pdel="' + i + '" aria-label="Quitar">×</button></div>';
      }).join('');
      var opts = function (w) { return '<option value="">Por turnos</option>' + rot().map(function (p) { return '<option' + (p === w ? ' selected' : '') + '>' + esc(p) + '</option>'; }).join(''); };
      $('tr-chores').innerHTML = st.chores.map(function (c, i) {
        return '<div class="box" style="margin-top:.5rem;padding:.7rem"><div class="row"><input type="text" maxlength="30" value="' + esc(c.n) + '" data-cn="' + i + '" aria-label="Tarea"><button type="button" class="x no-flex" data-cdel="' + i + '" aria-label="Quitar">×</button></div>' +
          '<div class="row" style="margin-top:.4rem"><select data-cf="' + i + '" aria-label="Frecuencia"><option value="d"' + (c.f === 'd' ? ' selected' : '') + '>Todos los días</option><option value="w"' + (c.f === 'w' ? ' selected' : '') + '>Una vez por semana</option></select>' +
          '<select data-cw="' + i + '" aria-label="Quién">' + opts(c.w) + '</select></div></div>';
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
    $('tr-img').onclick = function () { toImage(card, 'tabla-de-tareas.png', T); };
    $('tr-wa-today').addEventListener('click', function () { use(T, 'wa_today'); });
    $('tr-wa-week').addEventListener('click', function () { use(T, 'wa_week'); });
    $('tr-shift').onclick = function () { var d = fromIso(st.start); d.setDate(d.getDate() - 7); st.start = iso(d); persist(); draw(); toast('El turno avanzó un lugar'); };
    partnerSync({ kind: 'toranut', id: 'tr', T: T, at: $('tr-today'),
      ask: 'Su pareja le envió una tabla de tareas. ¿Importarla en este celular? La tabla actual será reemplazada.',
      msg: '🧹 Esta es nuestra tabla de tareas. Abra el enlace y toque «Importar» para que los dos tengamos la misma tabla:',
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
    var MEALS = [['fri', 'Viernes por la noche'], ['lunch', 'Almuerzo de Shabat'], ['s3', 'Tercera comida']];
    var WHEN = { wed: 'Miércoles: las compras', thu: 'Jueves: preparar con anticipación', fri: 'Viernes por la mañana', pre: 'Viernes antes de Shabat' };
    // כל מנה: [שם פריט, כמות לסועד, יחידה, עיגול] · כמות לסועד מוכפלת במספר הסועדים (ילד = 0.6)
    var D = {
      challot: { n: 'Jalot', s: [['Jalot', 0.25, 'unidades', 1, 2]], w: 'fri', t: 'Comprar u hornear las jalot' },
      wine: { n: 'Vino / jugo de uva para el Kidush', s: [['Vino o jugo de uva', 0.12, 'botellas', 1, 1]], w: 'wed' },
      fish: { n: 'Pescado de entrada', s: [['Filete de salmón o de pescado', 0.12, 'kg', 0.1]], w: 'thu', t: 'Preparar el pescado' },
      salads: { n: 'Ensaladas', s: [['Tomates', 0.1, 'kg', 0.1], ['Pepinos', 0.1, 'kg', 0.1], ['Lechuga', 0.1, 'cabezas', 1], ['Humus / tehina / matbuja', 0.15, 'potes', 1]], w: 'fri', t: 'Cortar las ensaladas' },
      soup: { n: 'Sopa de pollo', s: [['Pollo para la sopa (carcasas / alas)', 0.12, 'kg', 0.1], ['Zanahorias', 0.07, 'kg', 0.1], ['Calabacines', 0.06, 'kg', 0.1], ['Crutones para sopa', 0.08, 'bolsas', 1]], w: 'thu', t: 'Preparar la sopa' },
      chicken: { n: 'Pollo al horno', s: [['Pollo (muslos / piernas)', 0.3, 'kg', 0.1]], w: 'fri', t: 'Meter el pollo al horno' },
      meat: { n: 'Carne / asado', s: [['Carne para asar', 0.22, 'kg', 0.1]], w: 'thu', t: 'Preparar el asado' },
      rice: { n: 'Arroz', s: [['Arroz', 0.08, 'kg', 0.1]], w: 'pre', t: 'Preparar el arroz' },
      potato: { n: 'Papas al horno', s: [['Papas', 0.25, 'kg', 0.1]], w: 'fri', t: 'Papas al horno' },
      kugel: { n: 'Kúguel', s: [['Fideos finos para el kúguel', 0.1, 'paquetes', 1], ['Huevos', 0.3, 'unidades', 1]], w: 'thu', t: 'Hornear el kúguel' },
      chamin: { n: 'Jamín (cholent)', s: [['Carne para el jamín', 0.18, 'kg', 0.1], ['Papas para el jamín', 0.2, 'kg', 0.1], ['Trigo / frijoles', 0.05, 'kg', 0.1], ['Huevos para el jamín', 1, 'unidades', 1]], w: 'pre', t: 'Poner el jamín en la plata' },
      dessert: { n: 'Postre', s: [['Frutas', 0.15, 'kg', 0.1], ['Pastel o postre', 0.1, 'unidades', 1]], w: 'thu', t: 'Preparar el postre' },
      cake: { n: 'Pastel y café', s: [['Pastel', 0.1, 'unidades', 1], ['Café y té', 0.05, 'paquetes', 1]], w: 'thu' },
      cheese: { n: 'Quesos y untables', s: [['Quesos', 0.08, 'kg', 0.1], ['Untables', 0.15, 'potes', 1]], w: 'wed' },
      drinks: { n: 'Bebidas frías', s: [['Bebidas (botellas de 1,5 L)', 0.3, 'botellas', 1]], w: 'wed' },
      dispo: { n: 'Vajilla desechable', s: [['Platos desechables', 1.2, 'unidades', 10], ['Vasos desechables', 1.5, 'unidades', 10]], w: 'wed' }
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
    function fmt(v, u) { v = Math.round(v * 100) / 100; if (u === 'kg' && v < 1) return Math.round(v * 1000 / 50) * 50 + ' g'; v = Math.round(v * 10) / 10; var one = { 'bolsas': 'una bolsa', 'paquetes': 'un paquete', 'botellas': 'una botella', 'potes': 'un pote', 'cabezas': 'una cabeza', 'unidades': 'una unidad' }; return v === 1 && one[u] ? one[u] : v + ' ' + u; }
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
          st.mine.filter(function (x) { return x.m === m[0]; }).map(function (x) { return '<span class="chip on">✓ ' + esc(x.n) + ' <button type="button" class="x" style="font-size:1rem;padding:0 .2rem" data-mdel="' + x.id + '" aria-label="Eliminar">×</button></span>'; }).join('') +
          '<button type="button" class="chip add" data-madd="' + m[0] + '">+ Mi propio plato</button></div></div>';
      }).join('');
    }
    function draw() {
      var p = P(), sel = selected(), people = Math.round(num(st.a, 0) + num(st.k, 0));
      $('sh-sum').textContent = people ? people + ' comensales (' + num(st.a, 0) + ' adultos, ' + num(st.k, 0) + ' niños) · ' + MEALS.filter(function (m) { return st.m[m[0]]; }).length + ' comidas' : '¿Cuántos serán?';
      var sh = shopping();
      $('sh-shop').innerHTML = sh.length ? sh.map(function (x) { return '<li><span>' + esc(x.n) + '</span><b>' + esc(x.q) + '</b></li>'; }).join('') : '<li class="muted">Elija platos arriba</li>';
      // מה מכינים ומתי
      var by = { wed: [], thu: [], fri: [], pre: [] }, seen = {};
      by.wed.push('Comprar todo (la lista de arriba) y revisar que haya ' + people + ' sillas y platos');
      sel.forEach(function (x) { var d = D[x[1]]; if (d.t && !seen[x[1]]) { seen[x[1]] = 1; by[d.w].push(d.t); } });
      st.mine.forEach(function (x) { if (st.m[x.m]) by[x.w || 'thu'].push(x.n); });
      if (st.m.lunch && !seen.chamin) by.pre.push('Calentar el almuerzo en la plata');
      by.pre.push('Encender la plata y el hervidor de Shabat', 'Poner la mesa', 'Velas de Shabat');
      $('sh-time').innerHTML = Object.keys(WHEN).map(function (w) { return by[w].length ? '<h3>' + WHEN[w] + '</h3><ul class="sh-out">' + by[w].map(function (t) { return '<li><span>▫️ ' + esc(t) + '</span></li>'; }).join('') + '</ul>' : ''; }).join('');
      var dishes = []; sel.forEach(function (x) { var n = D[x[1]].n; if (dishes.indexOf(n) < 0) dishes.push(n); }); st.mine.forEach(function (x) { if (st.m[x.m] && dishes.indexOf(x.n) < 0) dishes.push(x.n); });
      var txt = '🕯️ Preparativos de Shabat · ' + $('sh-sum').textContent + '\n\n' + MEALS.filter(function (m) { return st.m[m[0]]; }).map(function (m) {
        var ds = MD[m[0]].filter(function (d) { return st.sel[m[0] + ':' + d]; }).map(function (d) { return D[d].n; }).concat(st.mine.filter(function (x) { return x.m === m[0]; }).map(function (x) { return x.n; }));
        return '*' + m[1] + '*: ' + ds.join(', ');
      }).join('\n') + '\n\n*Para comprar:*\n' + sh.map(function (x) { return '▫️ ' + x.n + ' – ' + x.q; }).join('\n') + '\n\n' + location.origin + location.pathname;
      $('sh-wa').href = wa(txt);
      $('sh-mevi').href = '/bait/mevi/es/#d=' + enc({ t: 'Shabat en casa', w: '', i: dishes.map(function (n) { return [n, '']; }) });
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
        var n = (prompt('¿Qué plato? (por ejemplo: quiche, malawaj)') || '').trim(); if (!n) return;
        var w = prompt('¿Cuándo prepararlo? 1 = jueves, 2 = viernes por la mañana, 3 = antes de Shabat', '1');
        st.mine.push({ id: uid(), m: a, n: n.slice(0, 40), w: w === '2' ? 'fri' : (w === '3' ? 'pre' : 'thu') });
      } else return;
      persist(); drawMeals(); draw();
    });
    $('sh-to-kn').onclick = function () {
      var kn = knLoad(), c = 0;
      shopping().forEach(function (x) { c += knAdd(kn, x.n, x.q); });
      save(KN_KEY, kn); use(T, 'to_kniyot');
      $('sh-done').hidden = false; $('sh-done-txt').textContent = c ? 'Se agregaron ' + c + ' artículos a la lista de compras.' : 'Todo ya estaba en la lista de compras (cantidades actualizadas).';
    };
    $('sh-print').onclick = function () { use(T, 'print'); window.print(); };
    $('sh-wa').addEventListener('click', function () { use(T, 'wa'); });
    $('sh-mevi').addEventListener('click', function () { use(T, 'to_mevi'); });
    $('sh-reset').onclick = function () { if (!confirm('¿Volver a la preparación original?')) return; localStorage.removeItem(KEY); location.reload(); };
    drawMeals(); draw();
  })();

  // ======================================================================
  // 4. מי מביא מה – בלי שרת: כל המצב בתוך הקישור, וכל עדכון = הודעת ווטסאפ חדשה
  // ======================================================================
  (function mevi() {
    var root = $('mv-root'); if (!root) return;
    var T = 'bait_mevi', ME = 'bait-mevi-me', LAST = 'bait-mevi-last';
    var TPL = {
      'Parrillada': ['Carbón y encendedor', 'Carne y salchichas', 'Pollo / muslos deshuesados', 'Panecillos y pitas', 'Ensaladas', 'Salsas (tehina, kétchup)', 'Bebidas', 'Sandía / fruta', 'Vajilla desechable', 'Bolsas de basura', 'Parrilla'],
      'Shabat en familia': ['Jalot', 'Vino para el kidush', 'Ensaladas', 'Pescado', 'Sopa', 'Pollo', 'Guarnición', 'Kúguel', 'Postre', 'Bebidas'],
      'Fiesta escolar': ['Bebidas', 'Botanas', 'Pastel', 'Fruta cortada', 'Pizzas', 'Vajilla desechable', 'Manteles', 'Globos y adornos', 'Música y bocina'],
      'Pícnic': ['Manta / estera', 'Sándwiches', 'Verduras cortadas', 'Fruta', 'Bebidas y hielo', 'Galletas', 'Vajilla desechable', 'Juegos (pelota, frisbee)', 'Bolsas de basura'],
      'Cumpleaños': ['Pastel y velas', 'Bebidas', 'Botanas', 'Pizzas / sándwiches', 'Vajilla desechable', 'Adornos y globos', 'Bolsitas de sorpresas', 'Música']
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
      return '🎉 *' + (st.t || 'Quién trae qué') + '*' + (st.w ? '\n' + st.w : '') + '\n\nQuién trae qué:\n' +
        st.i.map(function (x) { return (x[1] ? '✅ ' : '⬜ ') + x[0] + ' – ' + (x[1] || 'libre'); }).join('\n') +
        '\n\n' + (free ? 'Todavía libres: ' + free + ' de ' + st.i.length : '¡Todo está cubierto, gracias a todos! 🙏') +
        '\n\nPara anotarse (se abre en el celular, sin registro). Importante: use siempre el enlace del último mensaje:\n' + link();
    }
    function draw() {
      $('mv-edit').hidden = !editing; $('mv-view').hidden = editing;
      if (editing) {
        $('mv-t').value = st.t; $('mv-w').value = st.w;
        $('mv-items').innerHTML = st.i.map(function (x, k) { return '<li><span class="nm">' + esc(x[0]) + (x[1] ? '<span class="who">' + esc(x[1]) + '</span>' : '') + '</span><button type="button" class="x" data-rm="' + k + '" aria-label="Eliminar">×</button></li>'; }).join('') || '<li class="muted" style="display:block">Todavía no hay artículos. Elija una plantilla o escriba abajo.</li>';
        $('mv-tpl').innerHTML = Object.keys(TPL).map(function (k) { return '<button type="button" class="chip" data-tpl="' + esc(k) + '">' + esc(k) + '</button>'; }).join('');
        return;
      }
      $('mv-title').textContent = st.t || 'Quién trae qué';
      $('mv-when').textContent = st.w || '';
      $('mv-me').value = me;
      var free = st.i.filter(function (x) { return !x[1]; }).length;
      $('mv-count').textContent = free ? 'Todavía libres: ' + free + ' de ' + st.i.length : 'Todo está cubierto ✓';
      $('mv-list').innerHTML = st.i.map(function (x, k) {
        var mine = me && x[1] === me;
        return '<li class="' + (x[1] ? 'taken' : '') + (mine ? ' mine' : '') + '"><span class="nm">' + esc(x[0]) + (x[1] ? '<span class="who">✅ ' + esc(x[1]) + '</span>' : '<span class="free">libre</span>') + '</span>' +
          (mine ? '<button type="button" class="btn btn-line btn-sm" data-un="' + k + '">Cancelar</button>' : (x[1] ? '' : '<button type="button" class="btn btn-gold btn-sm" data-take="' + k + '">Yo lo traigo</button>')) + '</li>';
      }).join('');
      $('mv-wa').href = wa(msg());
    }
    function needMe() {
      me = ($('mv-me').value || '').trim();
      if (!me) { toast('Primero escriba su nombre arriba'); $('mv-me').focus(); return false; }
      save(ME, me); return true;
    }
    function changed(t) { persist(); draw(); $('mv-nudge').hidden = false; toast(t + ' Ahora envíe la actualización al grupo ↓'); }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var a;
      if ((a = b.getAttribute('data-take')) != null) { if (!needMe()) return; st.i[+a][1] = me; use(T, 'take'); changed('Quedó anotado.'); }
      else if ((a = b.getAttribute('data-un')) != null) { st.i[+a][1] = ''; use(T, 'untake'); changed('Canceló su anotación.'); }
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
      if (!st.i.length) { toast('Agregue al menos un artículo'); return; }
      editing = false; persist(); draw(); use(T, 'create'); $('mv-nudge').hidden = false; window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    $('mv-mine').addEventListener('submit', function (e) {
      e.preventDefault(); var v = $('mv-mine-n').value.trim(); if (!v || !needMe()) return;
      st.i.push([v.slice(0, 50), me]); $('mv-mine-n').value = ''; use(T, 'add_mine'); changed('Agregado.');
    });
    $('mv-me').addEventListener('change', function () { me = this.value.trim(); save(ME, me); draw(); });
    $('mv-wa').addEventListener('click', function () { use(T, 'wa'); $('mv-nudge').hidden = true; });
    $('mv-copy').onclick = function () { copy(link()); use(T, 'link'); };
    $('mv-editbtn').onclick = function () { editing = true; draw(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    $('mv-newev').onclick = function () { if (!confirm('¿Crear un evento nuevo? (el anterior sigue en el enlace ya enviado)')) return; st = { t: '', w: '', i: [] }; editing = true; clearHash(); save(LAST, null); draw(); };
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
    function he(s) { var d = pd(s); return d ? d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear() : ''; }
    function ymd(d) { return d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2); }
    function status(x) {
      var n = days(x.exp);
      if (n == null) return ['ok', 'Sin fecha'];
      if (n < 0) return ['bad', 'Vencido hace ' + (-n) + ' días'];
      if (n === 0) return ['bad', 'Vence hoy'];
      if (n <= 30) return ['warn', 'En ' + n + ' días'];
      if (n <= 90) return ['soon', 'En ' + Math.round(n / 7) + ' semanas'];
      return ['ok', n > 365 ? 'En ' + (Math.round(n / 36.5) / 10) + ' años' : 'En ' + Math.round(n / 30) + ' meses'];
    }
    function remindDate(x) { var d = pd(x.exp); if (!d) return null; d.setDate(d.getDate() - 30); return d < today() ? today() : d; }
    function gcal(x) {
      var d = remindDate(x); if (!d) return '#';
      var e = new Date(d); e.setDate(e.getDate() + 1);
      return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Para renovar: ' + x.n + (x.who ? ' (' + x.who + ')' : '')) +
        '&dates=' + ymd(d) + '/' + ymd(e) + '&details=' + encodeURIComponent('Vigente hasta el ' + he(x.exp) + (x.where ? '\nDónde está: ' + x.where : '') + '\n\nDesde la herramienta «Los documentos de la casa»: ' + location.origin + location.pathname);
    }
    function ics(x) {
      var d = remindDate(x); if (!d) return;
      var e = new Date(d); e.setDate(e.getDate() + 1);
      var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//gilad-rachamim//bait//ES', 'BEGIN:VEVENT', 'UID:' + x.id + '@hakelim.com', 'DTSTAMP:' + ymd(new Date()) + 'T000000Z',
        'DTSTART;VALUE=DATE:' + ymd(d), 'DTEND;VALUE=DATE:' + ymd(e), 'SUMMARY:Para renovar: ' + x.n + (x.who ? ' (' + x.who + ')' : ''), 'DESCRIPTION:Vigente hasta el ' + he(x.exp),
        'BEGIN:VALARM', 'TRIGGER:PT9H', 'ACTION:DISPLAY', 'DESCRIPTION:Recordatorio', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'recordatorio.ics'; document.body.appendChild(a); a.click(); a.remove();
    }
    function sorted() { return st.docs.slice().sort(function (a, b) { var x = days(a.exp), y = days(b.exp); return (x == null ? 1e9 : x) - (y == null ? 1e9 : y); }); }
    function draw() {
      var list = sorted();
      var soon = list.filter(function (x) { var n = days(x.exp); return n != null && n <= 90; }).length;
      $('ms-sum').textContent = !list.length ? 'Todavía no hay documentos en la lista' : list.length + ' documentos · ' + (soon ? soon + ' por renovar en los próximos 3 meses' : 'Nada por renovar próximamente ✓');
      box.innerHTML = list.map(function (x) {
        var s = status(x);
        return '<li class="ms-' + s[0] + '"><div class="nm" data-ed="' + x.id + '"><b>' + esc(x.n) + '</b>' + (x.who ? ' · ' + esc(x.who) : '') +
          '<span class="meta">' + (x.exp ? 'Vigente hasta el ' + he(x.exp) + ' · ' : '') + '<em>' + s[1] + '</em>' + (x.where ? '<br>📁 ' + esc(x.where) : '') + '</span></div>' +
          (x.exp ? '<div class="acts"><a class="btn btn-line btn-sm" href="' + gcal(x) + '" target="_blank" rel="noopener" data-cal="g">📅 Google Calendar</a><button type="button" class="btn btn-line btn-sm" data-ics="' + x.id + '">Para iPhone</button></div>' : '') + '</li>';
      }).join('') || '<li class="empty" style="display:block">Toque un documento arriba o escriba usted el nombre.</li>';
      var up = list.filter(function (x) { var n = days(x.exp); return n != null && n <= 90; });
      $('ms-wa').href = wa('📁 Documentos de la casa por renovar pronto:\n\n' + (up.length ? up.map(function (x) { return '▫️ ' + x.n + (x.who ? ' (' + x.who + ')' : '') + ' – hasta el ' + he(x.exp); }).join('\n') : 'Ninguno, todo está en orden ✓') + '\n\n' + location.origin + location.pathname);
      $('ms-print-list').innerHTML = list.map(function (x) { return '<tr><td>' + esc(x.n) + '</td><td>' + esc(x.who || '') + '</td><td>' + he(x.exp) + '</td><td>' + esc(x.where || '') + '</td></tr>'; }).join('');
    }
    function fill(x) {
      editId = x ? x.id : null;
      $('ms-n').value = x ? x.n : ''; $('ms-who').value = x ? x.who : ''; $('ms-exp').value = x ? x.exp : ''; $('ms-where').value = x ? x.where : '';
      $('ms-save').textContent = x ? 'Guardar los cambios' : 'Agregar a la lista';
      $('ms-del').hidden = !x;
    }
    $('ms-presets').addEventListener('click', function (e) {
      var b = e.target.closest('[data-pre]'); if (!b) return;
      fill(null); $('ms-n').value = b.getAttribute('data-pre'); $('ms-exp').focus();
    });
    $('ms-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var x = { n: $('ms-n').value.trim().slice(0, 50), who: $('ms-who').value.trim().slice(0, 30), exp: $('ms-exp').value, where: $('ms-where').value.trim().slice(0, 60) };
      if (!x.n) { toast('¿Cómo se llama el documento?'); $('ms-n').focus(); return; }
      if (editId) { var o = st.docs.filter(function (d) { return d.id === editId; })[0]; if (o) { o.n = x.n; o.who = x.who; o.exp = x.exp; o.where = x.where; } }
      else { x.id = uid(); st.docs.push(x); }
      persist(); fill(null); draw(); toast('Guardado'); use(T, 'add');
    });
    $('ms-del').onclick = function () { if (!editId || !confirm('¿Eliminar este documento de la lista?')) return; st.docs = st.docs.filter(function (d) { return d.id !== editId; }); persist(); fill(null); draw(); };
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
        (G ? 'Recaudado: ' + heCount(tt) + ' ₪ de ' + heCount(G) + ' ₪ (' + pc + '%)\n' + bar(pc) : 'Recaudado hasta ahora: ' + heCount(tt) + ' ₪') +
        '\n\nYa participan (' + st.l.length + '):\n' + (st.l.length ? st.l.map(function (x) { return '✅ ' + x[0] + (st.h ? '' : ' – ' + heCount(num(x[1], 0)) + ' ₪'); }).join('\n') : 'Nadie todavía, sean los primeros 🙂') +
        (st.p ? '\n\nCómo pagar: ' + st.p : '') + '\n\nPara participar (sin registro), siempre con el enlace del último mensaje:\n' + link();
    }
    function draw() {
      $('mt-edit').hidden = !editing; $('mt-view').hidden = editing;
      if (editing) { $('mt-t').value = st.t; $('mt-g').value = st.g || ''; $('mt-p').value = st.p; $('mt-d').value = st.d; $('mt-h').checked = !!st.h; return; }
      var tt = total(), G = num(st.g, 0), pc = G ? Math.min(100, tt / G * 100) : 0;
      $('mt-title').textContent = '🎁 ' + st.t; $('mt-when').textContent = st.d || '';
      $('mt-bar').style.width = pc + '%';
      $('mt-sum').textContent = G ? (tt >= G ? '¡Meta alcanzada! ' : '') + 'Recaudado: ' + heCount(tt) + ' ₪ de ' + heCount(G) + ' ₪' + (tt < G ? ' · faltan ' + heCount(G - tt) + ' ₪' : '') : 'Recaudado: ' + heCount(tt) + ' ₪';
      $('mt-pay').hidden = !st.p; $('mt-pay-t').textContent = st.p;
      $('mt-me').value = me;
      $('mt-list').innerHTML = st.l.map(function (x, k) {
        var mine = me && x[0] === me;
        return '<li class="taken' + (mine ? ' mine' : '') + '"><span class="nm">' + esc(x[0]) + (st.h ? '' : '<span class="who">' + heCount(num(x[1], 0)) + ' ₪</span>') + '</span>' + (mine ? '<button type="button" class="btn btn-line btn-sm" data-out="' + k + '">Quitar</button>' : '') + '</li>';
      }).join('') || '<li style="display:block" class="muted">Todavía no se ha anotado nadie.</li>';
      $('mt-wa').href = wa(msg());
    }
    $('mt-join').addEventListener('submit', function (e) {
      e.preventDefault();
      me = $('mt-me').value.trim().slice(0, 25); var a = num($('mt-amt').value, 0);
      if (!me) { toast('Primero escriba el nombre'); $('mt-me').focus(); return; }
      if (!(a > 0)) { toast('¿Cuántos ₪?'); $('mt-amt').focus(); return; }
      save(ME, me);
      var ex = st.l.filter(function (x) { return x[0] === me; })[0];
      if (ex) ex[1] = a; else st.l.push([me, a]);
      $('mt-amt').value = ''; persist(); draw(); $('mt-nudge').hidden = false; toast('Quedó anotado. Ahora envíe la actualización al grupo ↓'); use(T, 'join');
    });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-out]'); if (!b) return;
      st.l.splice(+b.getAttribute('data-out'), 1); persist(); draw(); $('mt-nudge').hidden = false;
    });
    root.addEventListener('click', function (e) { var b = e.target.closest('[data-amt]'); if (b) $('mt-amt').value = b.getAttribute('data-amt'); });
    $('mt-go').onclick = function () {
      st.t = $('mt-t').value.trim().slice(0, 60); st.g = num($('mt-g').value, 0); st.p = $('mt-p').value.trim().slice(0, 80); st.d = $('mt-d').value.trim().slice(0, 60); st.h = $('mt-h').checked ? 1 : 0;
      if (!st.t) { toast('¿Para quién es el regalo?'); $('mt-t').focus(); return; }
      editing = false; persist(); draw(); $('mt-nudge').hidden = false; use(T, 'create'); window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    $('mt-wa').addEventListener('click', function () { use(T, 'wa'); $('mt-nudge').hidden = true; });
    $('mt-copy').onclick = function () { copy(link()); use(T, 'link'); };
    $('mt-editbtn').onclick = function () { editing = true; draw(); };
    $('mt-new').onclick = function () { if (!confirm('¿Abrir una colecta nueva? (la anterior sigue en el enlace ya enviado)')) return; st = { t: '', g: 0, p: '', d: '', h: 0, l: [] }; editing = true; clearHash(); save(LAST, null); draw(); };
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
      boker: [['🛏️', 'Tender la cama'], ['🚽', 'Baño y lavado de manos'], ['👕', 'Vestirse'], ['🦷', 'Cepillarse los dientes'], ['🥣', 'Desayunar'], ['🎒', 'Tomar la mochila'], ['👟', 'Ponerse los zapatos']],
      erev: [['🧸', 'Guardar los juguetes'], ['🛁', 'Ducha'], ['🩳', 'Pijama'], ['🦷', 'Cepillarse los dientes'], ['🎒', 'Preparar la mochila para mañana'], ['📖', 'Un cuento'], ['🙏', 'Shemá Israel']]
    };
    var st = load(KEY, null) || { kids: ['Noa', 'Itai'], kid: 0, mode: new Date().getHours() >= 14 ? 'erev' : 'boker', items: DEF, day: '', done: {}, stars: {} };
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
      $('sg-txt').textContent = all ? '⭐ ¡Muy bien, ' + kidName() + '! ' + (st.mode === 'boker' ? '¡Que tenga un buen día!' : '¡Buenas noches!') : n + ' de ' + items.length + (kidName() ? ' · ' + kidName() : '');
      $('sg-win').hidden = !all;
      drawPrint(); drawPrize();
    }
    function drawAll() { draw(); drawEdit(); }
    function drawEdit() {
      $('sg-items').innerHTML = (st.items[st.mode] || []).map(function (x, i) {
        return '<div class="row" style="margin-top:.4rem"><input type="text" maxlength="4" value="' + esc(x[0]) + '" data-ie="' + i + '" aria-label="Dibujo" style="flex:0 0 3.6rem;text-align:center;font-size:1.3rem"><input type="text" maxlength="30" value="' + esc(x[1]) + '" data-it="' + i + '" aria-label="Actividad"><button type="button" class="x no-flex" data-idel="' + i + '" aria-label="Eliminar">×</button></div>';
      }).join('');
      $('sg-kidlist').innerHTML = st.kids.map(function (k, i) { return '<div class="row" style="margin-top:.4rem"><input type="text" maxlength="15" value="' + esc(k) + '" data-kn="' + i + '" aria-label="Nombre"><button type="button" class="x no-flex" data-kdel="' + i + '" aria-label="Eliminar">×</button></div>'; }).join('');
    }
    function drawPrint() {
      var DS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
      $('sg-paper').innerHTML = '<h3>' + (st.mode === 'boker' ? '☀️ Rutina de la mañana' : '🌙 Rutina de la noche') + (kidName() ? ' de ' + esc(kidName()) : '') + '</h3><p class="sub2">Todo lo que hice, lo marco ✓</p>' +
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
      else if (b.id === 'sg-reset') { if (!confirm('¿Volver a las listas originales?')) return; st.items = JSON.parse(JSON.stringify(DEF)); st.done = {}; }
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
      $('pz-prev').innerHTML = s.n ? s.n + ' estrellas = <b>' + nis(s.base) + '</b><br>🛍️ Para gastar: ' + nis(s.sp) + '<br>🐷 Para ahorrar: ' + nis(s.sv) +
        (s.bonus > 0 ? ' <b class="pz-bonus">+ ' + nis(s.bonus) + ' de papá y mamá = ' + nis(s.sv + s.bonus) + '</b>' : '') + '<br>💝 Para tzedaká: ' + nis(s.tz) : '¿Cuántas estrellas cambiar por dinero?';
    }
    function drawPrize() {
      var k = kidName(), g = goal(), j = jars(), s = stars();
      $('pz-name').textContent = k;
      $('pz-stars').textContent = '⭐ ' + s;
      $('pz-goal-bar').style.width = Math.min(100, g.n ? s / g.n * 100 : 0) + '%';
      $('pz-goal-txt').textContent = g.prize ? (s >= g.n ? '🎉 Meta alcanzada: ¡' + g.n + ' estrellas! Premio: ' + g.prize : s + ' de ' + g.n + ' estrellas → ' + g.prize + ' (faltan ' + (g.n - s) + ')') : 'Todavía no se eligió un premio. Elíjalo abajo, en «Definir el reto».';
      $('pz-got').hidden = !(g.prize && s >= g.n);
      $('pz-j-sp').textContent = nis(j.spend); $('pz-j-sv').textContent = nis(j.save); $('pz-j-tz').textContent = nis(j.tz);
      $('pz-given').textContent = j.given ? 'Entregado a tzedaká hasta hoy: ' + nis(j.given) + ' 💝' : '';
      $('pz-n').max = s; if (num($('pz-n').value, 0) > s) $('pz-n').value = s;
      $('pz-tz').min = st.cfg.tz; if (num($('pz-tz').value, 0) < num(st.cfg.tz, 0)) $('pz-tz').value = st.cfg.tz;
      $('pz-g-n').value = g.n; $('pz-g-p').value = g.prize; $('pz-val').value = st.cfg.val; $('pz-mult').value = String(st.cfg.mult); $('pz-mintz').value = st.cfg.tz;
      $('pz-mult-t').textContent = num(st.cfg.mult, 1) > 1 ? 'Por cada shékel ahorrado, papá y mamá agregan ' + (num(st.cfg.mult, 1) === 2 ? 'otro shékel' : (num(st.cfg.mult, 1) - 1) + ' ₪') + '.' : '';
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
      if (b.id === 'pz-plus') { st.stars[k] = stars() + 1; toast('⭐ Estrella extra para ' + k); use(T, 'bonus_star'); }
      else if (b.id === 'pz-minus') { st.stars[k] = Math.max(0, stars() - 1); }
      else if (b.id === 'pz-got') { if (!confirm('¿Anotar que se recibió el premio? Se restan ' + goal().n + ' estrellas.')) return; st.stars[k] = stars() - goal().n; use(T, 'prize'); toast('🎁 ¡Mazal tov! Empieza un nuevo reto'); }
      else if (b.id === 'pz-go') {
        var s = split(); if (!s.n) { toast('¿Cuántas estrellas?'); $('pz-n').focus(); return; }
        st.stars[k] = stars() - s.n; j.spend += s.sp; j.save += s.sv + s.bonus; j.tz += s.tz;
        $('pz-n').value = ''; use(T, 'redeem');
        toast(s.bonus > 0 ? '🐷 Se guardó en el ahorro, y papá y mamá agregaron ' + nis(s.bonus) + '.' : 'El dinero ya está en las alcancías');
      }
      else if ((a = b.getAttribute('data-jar'))) {
        if (a === 'tz') { if (!j.tz) { toast('La alcancía de tzedaká está vacía'); return; } if (!confirm('¿Anotar que entregaron ' + nis(j.tz) + ' a tzedaká?')) return; j.given += j.tz; j.tz = 0; use(T, 'tzedaka'); toast('💝 ¡Muy bien! El bien que se da, vuelve'); }
        else {
          var v = num(prompt(a === 'spend' ? '¿Cuánto gastó? (₪)' : '¿Cuánto retirar del ahorro? (₪)'), 0); if (!(v > 0)) return;
          var key = a === 'spend' ? 'spend' : 'save'; if (v > j[key]) { toast('No hay suficiente en la alcancía'); return; } j[key] -= v;
        }
      }
      else return;
      persist(); drawKids(); drawPrize();
    });
    $('sg-print').onclick = function () { use(T, 'print'); window.print(); };
    $('sg-again').onclick = function () { st.done[dk()] = {}; persist(); draw(); };
    partnerSync({ kind: 'shigra', id: 'sg', T: T, at: $('sg-kids'),
      ask: 'Recibió de su pareja la rutina de los niños: las listas, las estrellas, el reto y las alcancías. ¿Importarla en este celular? Lo que hay actualmente será reemplazado.',
      msg: '☀️ Esta es la rutina de los niños, con las estrellas y las alcancías. Abra el enlace y toque «Importar», así los dos tendremos lo mismo:',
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
    var NAMES = { 'bait-kniyot': 'Compras', 'bait-toranut': 'Tareas', 'bait-shabat': 'Shabat e invitados', 'bait-shigra': 'Rutina de los niños', 'bait-mismachim': 'Los documentos de la casa' };
    function status() {
      var k = keys(), n = k.map(function (x) { return NAMES[x]; }).filter(Boolean);
      $('bk-status').textContent = k.length ? 'Guardado ahora en el celular: ' + (n.length ? n.join(', ') : k.length + ' elementos') + '.' : 'Todavía no hay nada guardado en las herramientas de este celular.';
    }
    sv.onclick = function () {
      var k = keys(); if (!k.length) { toast('Todavía no hay nada que respaldar'); return; }
      var d = { app: 'bait', v: 1, saved: new Date().toISOString(), data: {} };
      k.forEach(function (x) { d.data[x] = localStorage.getItem(x); });
      var now = new Date(), name = 'respaldo-bait-' + now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2) + '.json';
      var blob = new Blob([JSON.stringify(d, null, 1)], { type: 'application/json' }), f = null;
      try { f = new File([blob], name, { type: 'application/json' }); } catch (e) {}
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.parentNode.removeChild(a); }, 1500);
      toast('Respaldo guardado: ' + name); use(T, 'backup');
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) $('bk-share').hidden = false, $('bk-share').onclick = function () { navigator.share({ files: [f], title: 'Respaldo – herramientas para la familia y el hogar' }).catch(function () {}); };
    };
    $('bk-file').addEventListener('change', function () {
      var file = this.files && this.files[0], inp = this; if (!file) return;
      var r = new FileReader();
      r.onload = function () {
        var d; try { d = JSON.parse(r.result); } catch (e) { d = null; }
        if (!d || d.app !== 'bait' || !d.data) { toast('Este no es un archivo de respaldo de las herramientas para la familia y el hogar'); inp.value = ''; return; }
        var k = Object.keys(d.data).filter(function (x) { return x.indexOf('bait-') === 0; });
        var when = d.saved ? new Date(d.saved).toLocaleDateString('es-419') : '';
        if (!confirm('¿Restaurar ' + k.length + ' elementos de un respaldo' + (when ? ' del ' + when : '') + '? Lo que está guardado ahora en estas herramientas será reemplazado.')) { inp.value = ''; return; }
        try { k.forEach(function (x) { localStorage.setItem(x, d.data[x]); }); } catch (e) { toast('No se pudo guardar en el celular'); return; }
        inp.value = ''; status(); toast('Restaurado ✓ ' + k.length + ' elementos'); use(T, 'restore');
      };
      r.readAsText(file);
    });
    status();
  })();
})();
