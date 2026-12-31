/* שלט למזגן – בדיקת טלפון, מונה קודים, השלטים של הבית. הכול נשמר רק בטלפון (localStorage). */
(function () {
  var KEY = 'bait_mazgan_v1';
  var $ = function (id) { return document.getElementById(id); };
  var used = {};
  function use(act) { if (used[act]) return; used[act] = 1; if (window.toolUsed) window.toolUsed('mazgan', { how: act }); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return ('00' + n).slice(-3); }

  var st = load() || {
    n: 1, brand: 'Tadiran',
    list: [{ room: 'salon (sala de estar)', brand: 'Tadiran', code: '012', note: 'Apenas um exemplo, o código não é real. Ele é removido quando você adiciona um controle remoto', ex: 1 }]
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
    samsung: ['no', 'Celulares Samsung não têm emissor de infravermelho', 'A Samsung deixou de colocar esse tipo de emissor nos celulares após o Galaxy S6 (2015). Nenhum Galaxy mais novo, incluindo as séries S e A, consegue controlar um ar-condicionado por conta própria. Escolha uma das três opções abaixo. Se o seu ar-condicionado for inteligente, o mais fácil é o SmartThings, que já vem instalado no seu celular.'],
    iphone: ['no', 'iPhones não têm emissor de infravermelho', 'Nenhum iPhone foi fabricado com esse tipo de emissor. A opção prática: um hub Wi-Fi ou um ar-condicionado inteligente com o aplicativo do fabricante.'],
    xiaomi: ['ok', 'Provavelmente sim!', 'A maioria dos celulares Xiaomi, Redmi e POCO tem emissor. Procure no seu celular um aplicativo de controle remoto chamado Mi Remote (geralmente já instalado) e escolha "AC" e a marca. Como verificar? Olhe a borda superior do celular: um pequeno ponto escuro ao lado do microfone é o emissor.'],
    huawei: ['ok', 'Em alguns modelos, sim', 'Muitos modelos Huawei e Honor têm emissor, com o aplicativo Smart Remote já instalado. Se o seu celular não tiver o aplicativo, provavelmente não tem emissor, então escolha uma das opções abaixo.'],
    pixel: ['no', 'Celulares Pixel não têm emissor', 'Os celulares do Google não são fabricados com emissor de infravermelho. Escolha uma das três opções abaixo.'],
    other: ['', 'Como verificar por conta própria', 'Olhe a borda superior do celular: um pequeno ponto escuro, parecido com uma lente, geralmente é o emissor. Você também pode instalar um aplicativo de controle remoto: se ele disser que não há emissor, escolha uma das opções abaixo.']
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
    $('mz-tried').textContent = done > 0 ? 'Você já tentou ' + done + ' códigos para ' + st.brand + '. Continuando a partir de ' + pad(st.n) + '.' : '';
    $('mz-brand-codes').textContent = c.length
      ? 'No ' + st.brand + ' Há ' + c.length + ' códigos para testar. O contador abaixo percorre apenas esses.'
      : 'Não temos códigos para ' + st.brand + '. A busca automática é a sua melhor opção.';
  }

  function list() {
    var ul = $('mz-list');
    if (!st.list.length) { ul.innerHTML = '<li class="muted">Nenhum controle salvo ainda.</li>'; }
    else ul.innerHTML = st.list.map(function (x, i) {
      return '<li><span><b>' + esc(x.room) + '</b> · ' + esc(x.brand) + (x.note ? '<br><span class="muted">' + esc(x.note) + '</span>' : '') + '</span>' +
        '<span><span class="k">' + esc(x.code) + '</span> <button type="button" class="btn btn-line btn-sm" data-del="' + i + '" aria-label="Excluir">✕</button></span></li>';
    }).join('');
    var t = '❄️ Nossos códigos de ar-condicionado de casa:\n' + st.list.filter(function (x) { return !x.ex; }).map(function (x) {
      return '• ' + x.room + ' (' + x.brand + '): código ' + x.code + (x.note ? ' – ' + x.note : '');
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
      st.list.push({ room: $('mz-room').value.trim() || 'mazgan (ar-condicionado)', brand: $('mz-fbrand').value.trim() || st.brand, code: code, note: $('mz-note').value.trim() });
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
