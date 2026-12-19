/* שלט למזגן – בדיקת טלפון, מונה קודים, השלטים של הבית. הכול נשמר רק בטלפון (localStorage). */
(function () {
  var KEY = 'bait_mazgan_fr_v1';
  var $ = function (id) { return document.getElementById(id); };
  var used = {};
  function use(act) { if (used[act]) return; used[act] = 1; if (window.toolUsed) window.toolUsed('mazgan', { how: act }); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return ('00' + n).slice(-3); }

  var st = load() || {
    n: 1, brand: 'Tadiran',
    list: [{ room: 'Salon', brand: 'Tadiran', code: '012', note: 'Exemple seulement, le code n’est pas réel. Il disparaît quand vous ajoutez une télécommande', ex: 1 }]
  };

  var CODES = {
    'Tadiran': '947 501 508 509 532 630 969 978 979 991', 'Electra': '131 952 982', 'Tornado': '441',
    'Mitsubishi': '551-599', 'LG': '600-609', 'Samsung': '610-629', 'Gree': '0 20-39', 'Haier': '1-19',
    'Midea': '40-58', "Fujitsu": '700-719', 'Daikin': '740-759', 'Sharp': '720-739', 'Toshiba': '630-639'
  };
  function codes(brand) {
    var out = [];
    (CODES[brand] || '').split(' ').filter(Boolean).forEach(function (p) {
      var r = p.split('-'), i = +r[0], to = +(r[1] || r[0]);
      for (; i <= to; i++) out.push(i);
    });
    return out;
  }
  function first() { var c = codes(st.brand); return c.length ? c[0] : 1; }
  function step(d) {
    var c = codes(st.brand);
    if (!c.length) return Math.min(999, Math.max(1, st.n + d));
    var i = c.indexOf(st.n);
    return c[i < 0 ? 0 : Math.min(c.length - 1, Math.max(0, i + d))];
  }

  var PH = {
    samsung: ['no', 'Samsung n’a pas d’émetteur infrarouge', 'Samsung a cessé d’intégrer cet émetteur après le Galaxy S6 (2015). Aucun Galaxy récent, séries S et A comprises, ne peut commander seul le climatiseur. Choisissez l’une des trois solutions ci-dessous. Si le climatiseur est connecté, le plus simple : SmartThings, déjà installée chez vous.'],
    iphone: ['no', 'L’iPhone n’a pas d’émetteur infrarouge', 'Aucun iPhone n’a été conçu avec un tel émetteur. La solution pratique : un boîtier Wi-Fi, ou un climatiseur connecté avec l’application du fabricant.'],
    xiaomi: ['ok', 'Probablement oui !', 'La plupart des Xiaomi, Redmi et Poco ont un émetteur. Cherchez sur le téléphone une application « Télécommande » ou Mi Remote (généralement déjà installée), choisissez « Climatiseur » et la marque. Comment vérifier ? Regardez la tranche supérieure du téléphone : un petit point sombre près du micro, c’est l’émetteur.'],
    huawei: ['ok', 'Oui sur certains modèles', 'De nombreux modèles Huawei et Honor ont un émetteur, avec l’application « Télécommande » (Smart Remote) préinstallée. Si elle n’est pas sur le téléphone, il n’y a sans doute pas d’émetteur : choisissez une solution ci-dessous.'],
    pixel: ['no', 'Le Pixel n’a pas d’émetteur', 'Les téléphones de Google n’ont pas d’émetteur infrarouge. Choisissez l’une des trois solutions ci-dessous.'],
    other: ['', 'Comment vérifier vous-même', 'Regardez la tranche supérieure du téléphone : un petit point sombre, comme une lentille, c’est généralement l’émetteur. Vous pouvez aussi installer une application de télécommande : si elle indique qu’il n’y a pas d’émetteur, choisissez une solution ci-dessous.']
  };

  function phone(k) {
    var p = PH[k]; if (!p) return;
    [].forEach.call(document.querySelectorAll('#mz-phones .chip'), function (b) { b.classList.toggle('on', b.getAttribute('data-ph') === k); });
    var r = $('mz-phone-res');
    r.className = 'box mz-res' + (p[0] ? ' mz-' + p[0] : '');
    r.innerHTML = '<b>' + esc(p[1]) + '</b><p style="margin:.3rem 0 0">' + esc(p[2]) + '</p>';
    st.ph = k; save(); use('phone');
  }

  function count() {
    var c = codes(st.brand);
    if (c.length && c.indexOf(st.n) < 0) st.n = c[0];
    var done = c.length ? c.indexOf(st.n) : st.n - 1;
    $('mz-num').textContent = pad(st.n);
    $('mz-tried').textContent = done > 0 ? 'Vous avez déjà essayé ' + done + ' codes pour ' + st.brand + '. On reprend à ' + pad(st.n) + '.' : '';
    $('mz-brand-codes').textContent = c.length
      ? 'Pour ' + st.brand + ' : il y a ' + c.length + ' codes à essayer. Le compteur ci-dessous ne parcourt que ceux-là.'
      : 'Nous n’avons pas de codes pour ' + st.brand + '. Mieux vaut la recherche automatique.';
  }

  function list() {
    var ul = $('mz-list');
    if (!st.list.length) { ul.innerHTML = '<li class="muted">Aucune télécommande enregistrée.</li>'; }
    else ul.innerHTML = st.list.map(function (x, i) {
      return '<li><span><b>' + esc(x.room) + '</b> · ' + esc(x.brand) + (x.note ? '<br><span class="muted">' + esc(x.note) + '</span>' : '') + '</span>' +
        '<span><span class="k">' + esc(x.code) + '</span> <button type="button" class="btn btn-line btn-sm" data-del="' + i + '" aria-label="Supprimer">✕</button></span></li>';
    }).join('');
    var t = '❄️ Les codes des climatiseurs de la maison :\n' + st.list.filter(function (x) { return !x.ex; }).map(function (x) {
      return '• ' + x.room + ' (' + x.brand + ') : code ' + x.code + (x.note ? ' – ' + x.note : '');
    }).join('\n');
    $('mz-wa').href = 'https://wa.me/?text=' + encodeURIComponent(t);
  }

  function init() {
    if (!$('mz-num')) return;
    [].forEach.call(document.querySelectorAll('#mz-phones .chip'), function (b) {
      b.addEventListener('click', function () { phone(b.getAttribute('data-ph')); });
    });
    if (st.ph) phone(st.ph);
    var sel = $('mz-brand'); sel.value = st.brand;
    sel.addEventListener('change', function () {
      if (sel.value !== st.brand) { st.brand = sel.value; st.n = first(); save(); count(); }
      $('mz-fbrand').value = st.brand;
    });
    $('mz-fbrand').value = st.brand;
    $('mz-next').addEventListener('click', function () { st.n = step(1); save(); count(); use('next'); });
    $('mz-minus').addEventListener('click', function () { st.n = step(-1); save(); count(); });
    $('mz-reset').addEventListener('click', function () { st.n = first(); save(); count(); });
    $('mz-found').addEventListener('click', function () {
      $('mz-code').value = pad(st.n); $('mz-fbrand').value = st.brand;
      $('mz-form').scrollIntoView({ behavior: 'smooth', block: 'center' }); $('mz-room').focus();
    });
    $('mz-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var code = $('mz-code').value.trim(); if (!code) { $('mz-code').focus(); return; }
      st.list = st.list.filter(function (x) { return !x.ex; });
      st.list.push({ room: $('mz-room').value.trim() || 'Climatiseur', brand: $('mz-fbrand').value.trim() || st.brand, code: code, note: $('mz-note').value.trim() });
      st.n = first(); save(); list(); count(); use('add');
      $('mz-room').value = ''; $('mz-code').value = ''; $('mz-note').value = '';
    });
    $('mz-list').addEventListener('click', function (e) {
      var b = e.target.closest('[data-del]'); if (!b) return;
      st.list.splice(+b.getAttribute('data-del'), 1); save(); list();
    });
    $('mz-wa').addEventListener('click', function () { use('wa'); });
    count(); list();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
