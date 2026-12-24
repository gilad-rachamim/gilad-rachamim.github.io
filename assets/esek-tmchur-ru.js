// מחשבון תמחור מנה (כלים לעסק קטן). הכול בדפדפן, הנתונים נשמרים רק ב-localStorage של הטלפון.
(function () {
  'use strict';
  var L = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2);
  function tt(d) { return d[L] || d.he; }
  function dec(x) { return L === 'fr' ? String(x).replace('.', ',') : String(x); }
  var $ = function (id) { return document.getElementById(id); };
  var form = $('tm-form'), rows = $('tm-rows'), KEY = 'esek-tmchur';
  if (!form) return;
  function used(a, x) { if (window.toolUsed) window.toolUsed('esek_tmchur' + (L === 'he' ? '' : '_' + L), Object.assign({ action: a }, x || {})); }
  function num(v) { v = String(v == null ? '' : v).replace(',', '.').replace(/[^\d.]/g, ''); var n = parseFloat(v); return isFinite(n) ? n : 0; }
  function esc(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { return (Math.round(n * 100) / 100).toLocaleString(L === 'fr' ? 'fr-FR' : 'ru-RU', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' ₪'; }

  function addRow(d) {
    d = d || {};
    var r = document.createElement('div'); r.className = 'tm-row';
    r.innerHTML = '<input data-k="n" type="text" maxlength="40" placeholder="' + tt({ he: 'Ингредиент', fr: 'Ingrédient' }) + '" aria-label="' + tt({ he: 'Название ингредиента', fr: 'Nom de l’ingrédient' }) + '">' +
      '<input data-k="p" type="text" inputmode="decimal" maxlength="8" placeholder="' + tt({ he: 'Цена ₪', fr: 'Prix ₪' }) + '" aria-label="' + tt({ he: 'Сколько вы заплатили', fr: 'Prix payé' }) + '">' +
      '<input data-k="q" type="text" inputmode="decimal" maxlength="8" placeholder="' + tt({ he: 'В упаковке', fr: 'Emballage' }) + '" aria-label="' + tt({ he: 'Количество в упаковке', fr: 'Quantité dans l’emballage' }) + '">' +
      '<input data-k="u" type="text" inputmode="decimal" maxlength="8" placeholder="' + tt({ he: 'В блюде', fr: 'Par plat' }) + '" aria-label="' + tt({ he: 'Количество в блюде', fr: 'Quantité dans le plat' }) + '">' +
      '<button type="button" class="tm-x" aria-label="' + tt({ he: 'Удалить ингредиент', fr: 'Supprimer l’ingrédient' }) + '">×</button>';
    ['n', 'p', 'q', 'u'].forEach(function (k) { if (d[k] != null) r.querySelector('[data-k=' + k + ']').value = d[k]; });
    rows.appendChild(r);
    return r;
  }
  function readRows() {
    return [].map.call(rows.children, function (r) {
      var o = {}; [].forEach.call(r.querySelectorAll('input'), function (i) { o[i.getAttribute('data-k')] = i.value.trim(); }); return o;
    });
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ dish: $('tm-dish').value, rows: readRows(), pack: $('tm-pack').value, waste: $('tm-waste').value, target: $('tm-target').value, vat: $('tm-vat').value, price: $('tm-price').value, qty: $('tm-qty').value })); } catch (e) {}
  }
  var SAMPLE = [{ n: tt({ he: 'Говяжий фарш', fr: 'Viande hachée' }), p: '62', q: '1000', u: '200' }, { n: tt({ he: 'Булочка', fr: 'Pain à burger' }), p: '14', q: '8', u: '1' }, { n: tt({ he: 'Салат, помидор, солёный огурец', fr: 'Salade, tomate, cornichon' }), p: '20', q: '10', u: '1' }, { n: tt({ he: 'Соус и масло', fr: 'Sauce et huile' }), p: '25', q: '50', u: '1' }, { n: tt({ he: 'Картофель фри (порция)', fr: 'Frites (portion)' }), p: '9', q: '', u: '' }];

  rows.addEventListener('click', function (e) { var b = e.target.closest('.tm-x'); if (b) { b.parentNode.remove(); if (!rows.children.length) addRow(); save(); } });
  $('tm-add').addEventListener('click', function () { addRow().querySelector('input').focus(); });
  $('tm-sample').addEventListener('click', function () {
    if (readRows().some(function (r) { return r.n || r.p; }) && !confirm(tt({ he: 'Заменить то, что вы написали, примером?', fr: 'Remplacer ce que vous avez saisi par l’exemple ?' }))) return;
    rows.innerHTML = ''; SAMPLE.forEach(addRow);
    $('tm-dish').value = tt({ he: 'Гамбургер 200 г', fr: 'Hamburger 200 g' }); $('tm-pack').value = '1.2'; $('tm-price').value = '58'; $('tm-qty').value = '400';
    save(); used('sample');
  });
  form.addEventListener('input', save);

  var st = null; try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (st && st.rows && st.rows.length) {
    st.rows.forEach(addRow);
    $('tm-dish').value = st.dish || ''; $('tm-pack').value = st.pack || ''; $('tm-waste').value = st.waste || '5'; $('tm-target').value = st.target || '30'; $('tm-vat').value = st.vat || '18'; $('tm-price').value = st.price || ''; $('tm-qty').value = st.qty || '';
  } else { addRow(); addRow(); addRow(); }

  var summary = '';
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var items = readRows().filter(function (r) { return num(r.p) > 0; });
    if (!items.length) { $('tm-res').hidden = false; $('tm-res').innerHTML = tt({ he: '<p>Впишите хотя бы один ингредиент с ценой.</p>', fr: '<p>Indiquez au moins un ingrédient avec un prix.</p>' }); return; }
    var sum = 0, lines = [];
    items.forEach(function (r) {
      var p = num(r.p), q = num(r.q), u = num(r.u), c = q > 0 && u > 0 ? p / q * u : p;
      sum += c; lines.push({ n: r.n || tt({ he: 'Ингредиент', fr: 'Ingrédient' }), c: c });
    });
    var pack = num($('tm-pack').value), waste = Math.min(num($('tm-waste').value), 100), target = num($('tm-target').value), vat = num($('tm-vat').value);
    if (target <= 0 || target >= 100) { target = 30; $('tm-target').value = '30'; }
    var cost = (sum + pack) * (1 + waste / 100);
    var exV = cost / (target / 100), incV = exV * (1 + vat / 100), sugg = Math.ceil(incV);
    var cur = num($('tm-price').value), qty = num($('tm-qty').value), dish = $('tm-dish').value.trim() || tt({ he: 'Блюдо', fr: 'Le plat' });
    var h = '<h3>' + esc(dish) + tt({ he: ': себестоимость ', fr: ' : coût ' }) + money(cost) + '</h3>';
    h += '<p class="tm-big">' + tt({ he: 'Рекомендуемая цена в меню: ', fr: 'Prix conseillé sur le menu : ' }) + '<b>' + sugg + ' ₪</b> <span>' + tt({ he: 'с НДС, при доле стоимости сырья ', fr: 'TVA comprise, pour un coût matières de ' }) + dec(target) + '%</span></p>';
    h += '<table class="tm-t"><tbody>' + lines.map(function (l) { return '<tr><td>' + esc(l.n) + '</td><td>' + money(l.c) + '</td></tr>'; }).join('') +
      (pack ? '<tr><td>' + tt({ he: 'Упаковка', fr: 'Emballage' }) + '</td><td>' + money(pack) + '</td></tr>' : '') +
      (waste ? '<tr><td>' + tt({ he: 'Отходы', fr: 'Pertes' }) + ' (' + dec(waste) + '%)</td><td>' + money((sum + pack) * waste / 100) + '</td></tr>' : '') +
      '<tr class="tot"><td>' + tt({ he: 'Себестоимость блюда', fr: 'Coût du plat' }) + '</td><td>' + money(cost) + '</td></tr></tbody></table>';
    var sum2 = dish + tt({ he: ': себестоимость ', fr: ' : coût ' }) + money(cost) + tt({ he: ', рекомендуемая цена ', fr: ', prix conseillé ' }) + sugg + tt({ he: ' ₪ с НДС (доля стоимости сырья ', fr: ' ₪ TVA comprise (coût matières ' }) + dec(target) + '%).';
    h += '<p>' + tt({ he: 'Цена без НДС: ', fr: 'Prix hors TVA : ' }) + money(exV) + ' · ' + tt({ he: 'Прибыль с порции до постоянных расходов: ', fr: 'marge par plat avant charges fixes : ' }) + money(exV - cost) + '</p>';
    if (cur > 0) {
      var exCur = cur / (1 + vat / 100), pct = cost / exCur * 100, prof = exCur - cost;
      var verdict = pct <= 28 ? tt({ he: 'Отлично, есть место для скидок и акций.', fr: 'Excellent : il y a de la place pour des remises et des promotions.' }) : pct <= 35 ? tt({ he: 'Нормально для заведения общепита.', fr: 'Correct pour un commerce de restauration.' }) : tt({ he: 'Высоко: либо цена слишком низкая, либо блюдо дорого готовить. Стоит проверить цену или количества.', fr: 'Élevé : soit le prix est trop bas, soit le plat coûte cher à préparer. Vérifiez le prix ou les quantités.' });
      h += '<p class="tm-cur">' + tt({ he: 'При вашей цене сегодня (', fr: 'À votre prix actuel (' }) + money(cur) + tt({ he: '): доля стоимости сырья <b>', fr: ') : coût matières <b>' }) + dec(Math.round(pct * 10) / 10) + '%</b>' + tt({ he: ', прибыль с порции ', fr: ', marge par plat ' }) + money(prof) + '. ' + verdict + '</p>';
      sum2 += tt({ he: ' при сегодняшней цене ', fr: ' Au prix actuel ' }) + money(cur) + tt({ he: ': ', fr: ' : ' }) + dec(Math.round(pct * 10) / 10) + tt({ he: '% затрат, прибыль ', fr: ' % de coût, marge ' }) + money(prof) + tt({ he: ' с порции.', fr: ' par plat.' });
      if (qty > 0) { h += '<p>' + tt({ he: 'Прибыль за месяц с этого блюда, ', fr: 'Marge mensuelle sur ce plat, ' }) + qty + tt({ he: ' порций: ', fr: ' plats : ' }) + '<b>' + money(prof * qty) + '</b>. ' + tt({ he: 'Если поднять до рекомендуемой цены: ', fr: 'Si vous passez au prix conseillé : ' }) + money((sugg / (1 + vat / 100) - cost) * qty) + '.</p>'; }
    }
    h += '<table class="tm-t"><caption>' + tt({ he: 'Цена в меню при разной доле затрат', fr: 'Prix du menu selon le pourcentage de coût' }) + '</caption><tbody>' + [25, 30, 35].map(function (t) { return '<tr><td>' + t + tt({ he: '% стоимости сырья', fr: ' % de coût matières' }) + '</td><td>' + Math.ceil(cost / (t / 100) * (1 + vat / 100)) + ' ₪</td></tr>'; }).join('') + '</tbody></table>';
    var el = $('tm-res'); el.innerHTML = h; el.hidden = false; $('tm-share').hidden = false;
    summary = sum2;
    $('tm-wa').href = 'https://wa.me/?text=' + encodeURIComponent(sum2);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    used('calc', { items: items.length, pct: Math.round(target) });
  });
  $('tm-copy').addEventListener('click', function () {
    var b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(summary) : Promise.reject()).then(function () { b.textContent = tt({ he: 'Скопировано ✓', fr: 'Copié ✓' }); used('copy'); }).catch(function () {});
  });
  $('tm-wa').addEventListener('click', function () { used('wa'); });
})();
