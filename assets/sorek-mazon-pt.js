// סורק מזון לפי ברקוד (/kelim/briut/sorek-mazon/). הנתונים מ-Open Food Facts (ODbL), ישר מהדפדפן, בלי שרת שלנו.
// קריאה אחת לכל סריקה; תוצאות נשמרות ב-localStorage כדי לא לחזור על קריאה. אין ציון משלנו: רק מה שכתוב במאגר וספי הסימון האדום.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('sm-form')) return;
  var API = 'https://world.openfoodfacts.org/api/v2/product/';
  var FIELDS = 'code,product_name,product_name_he,brands,quantity,nutriments,nutriscore_grade,nova_group,categories_tags,ingredients_text_he,ingredients_text,additives_tags,allergens_tags,traces_tags,ingredients_analysis_tags,image_front_small_url';
  var KEY = 'kelim-briut-sorek-mazon';
  var V = '/assets/vendor/zxing/';
  // ספי הסימון האדום ל-100 גרם / 100 מ"ל (נתרן במ"ג)
  var LIM = { solid: { sugars: 10, sat: 4, sodium: 400 }, drink: { sugars: 5, sat: 3, sodium: 300 } };
  var ALL = { 'en:gluten': 'Glúten', 'en:milk': 'Leite', 'en:eggs': 'Ovos', 'en:peanuts': 'Amendoim', 'en:nuts': 'Oleaginosas', 'en:soybeans': 'Soja', 'en:sesame-seeds': 'Gergelim', 'en:fish': 'Peixe', 'en:celery': 'Aipo', 'en:mustard': 'Mostarda', 'en:crustaceans': 'Crustáceos', 'en:molluscs': 'Moluscos', 'en:lupin': 'Tremoço', 'en:sulphur-dioxide-and-sulphites': 'Sulfitos' };
  // EXAMPLE: צילום מצב של הנתונים במאגר, כדי שהדף יראה דוגמה מלאה בלי קריאה לרשת
  var EXAMPLE = { code: '7290000066318', name: 'Bamba', brand: 'celeiro', q: '', drink: false, kcal: 535, sugars: 3.5, sat: 3.9, sodium: 390, protein: 17, fat: null, carbs: null, fiber: null, salt: null, grade: 'd', nova: null, ingr: '', add: null, allergens: ['en:peanuts'], traces: [], analysis: [], img: '', example: true };
  var done = {}, zxP = null, stream = null, loopT = 0, scanning = false, native = null, canvas = null, busy = false, current = null;

  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed('briut_sorek_mazon', { action: x }); }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || '{}'); return { hist: s.hist || [], prefs: s.prefs || [] }; } catch (e) { return { hist: [], prefs: [] }; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  function info(t, cls) { var m = $('sm-info'); m.textContent = t; m.className = 'sm-info' + (cls ? ' ' + cls : ''); }
  function num(v) { v = parseFloat(v); return isFinite(v) ? v : null; }
  function fmt(v, unit) { return v == null ? 'Sem dados' : (Math.round(v * 10) / 10) + ' ' + unit; }

  function parse(p, code) {
    var n = p.nutriments || {}, cats = p.categories_tags || [];
    var sodium = num(n.sodium_100g); if (sodium != null) sodium = sodium * 1000;
    if (sodium == null && num(n.salt_100g) != null) sodium = num(n.salt_100g) * 400;
    var drink = cats.indexOf('en:beverages') >= 0 || cats.indexOf('en:milks') >= 0 || cats.indexOf('en:plant-based-beverages') >= 0;
    var img = String(p.image_front_small_url || '');
    return {
      code: code, name: p.product_name_he || p.product_name || 'Produto sem nome no banco de dados', brand: p.brands || '', q: p.quantity || '', drink: drink,
      kcal: num(n['energy-kcal_100g']), sugars: num(n.sugars_100g), sat: num(n['saturated-fat_100g']), sodium: sodium,
      protein: num(n.proteins_100g), fat: num(n.fat_100g), carbs: num(n.carbohydrates_100g), fiber: num(n.fiber_100g), salt: num(n.salt_100g),
      grade: /^[a-e]$/.test(p.nutriscore_grade || '') ? p.nutriscore_grade : '', nova: num(p.nova_group),
      ingr: p.ingredients_text_he || p.ingredients_text || '', add: p.additives_tags || null,
      allergens: p.allergens_tags || [], traces: p.traces_tags || [], analysis: p.ingredients_analysis_tags || [],
      img: img.indexOf('https://images.openfoodfacts.org/') === 0 ? img : ''
    };
  }

  function flags(p) {
    var l = p.drink ? LIM.drink : LIM.solid, out = [], unknown = [];
    [['sugars', 'Açúcar', 'g'], ['sat', 'Gordura saturada', 'g'], ['sodium', 'Sódio', 'M"G']].forEach(function (x) {
      var v = p[x[0]];
      if (v == null) unknown.push(x[1]);
      else if (v > l[x[0]]) out.push({ label: x[1] + ' em quantidade alta', why: fmt(v, x[2]) + ' por 100 ' + (p.drink ? 'M"L' : 'g') + ', acima do limite de ' + l[x[0]] });
    });
    return { high: out, unknown: unknown };
  }

  function myAlerts(p, prefs) {
    var out = [];
    prefs.forEach(function (k) {
      if (k === 'vegan') { if (p.analysis.indexOf('en:non-vegan') >= 0) out.push('De acordo com o banco de dados: não é vegano'); else if (p.analysis.indexOf('en:vegan') < 0) out.push('Informações insuficientes para saber se é vegano'); return; }
      if (k === 'palm') { if (p.analysis.indexOf('en:palm-oil') >= 0) out.push('De acordo com o banco de dados: contém óleo de palma'); else if (p.analysis.indexOf('en:palm-oil-free') < 0) out.push('Informações insuficientes sobre óleo de palma'); return; }
      if (p.allergens.indexOf(k) >= 0) out.push('Contém ' + ALL[k]);
      else if (p.traces.indexOf(k) >= 0) out.push('Pode conter ' + ALL[k]);
      else if (!p.allergens.length) out.push('O banco de dados não tem informações sobre alérgenos – verifique ' + ALL[k] + ' na embalagem');
      else out.push(ALL[k] + ' não consta no banco de dados – isso não confirma que não esteja presente. Verifique a embalagem');
    });
    return out;
  }

  function offLink(code, text) {
    var a = el('a', text); a.href = 'https://il.openfoodfacts.org/product/' + encodeURIComponent(code); a.target = '_blank'; a.rel = 'noopener'; return a;
  }

  function card(p) {
    var box = $('sm-res'), prefs = load().prefs; box.textContent = ''; box.hidden = false; current = p;
    if (p.example) box.appendChild(el('p', 'Exemplo – escaneie o seu próprio produto para substituí-lo', 'sm-tag'));
    var head = el('div', null, 'sm-head');
    if (p.img) { var im = el('img'); im.src = p.img; im.alt = 'Embalagem de ' + p.name; im.width = 90; im.height = 90; head.appendChild(im); }
    var t = el('div'); var h = el('h2', p.name); h.dir = 'auto'; t.appendChild(h);
    t.appendChild(el('p', [p.brand, p.q, 'Código de barras ' + p.code].filter(Boolean).join(' · '), 'sm-sub')); head.appendChild(t); box.appendChild(head);

    var al = myAlerts(p, prefs);
    if (al.length) { var u = el('ul', null, 'sm-my'); al.forEach(function (x) { u.appendChild(el('li', x)); }); box.appendChild(el('h3', 'Com base nas suas configurações')); box.appendChild(u); }

    var f = flags(p);
    box.appendChild(el('h3', 'Açúcar, gordura saturada e sódio' + (p.drink ? ' (pelos limites para bebidas)' : '')));
    if (f.high.length) { var ul = el('ul', null, 'sm-red'); f.high.forEach(function (x) { var li = el('li'); li.appendChild(el('b', x.label)); li.appendChild(el('span', x.why)); ul.appendChild(li); }); box.appendChild(ul); }
    else if (!f.unknown.length) box.appendChild(el('p', 'De acordo com o banco de dados, nenhum dos três ultrapassa o limite do rótulo vermelho. Isso não significa que o produto seja saudável.', 'sm-ok'));
    if (f.unknown.length) box.appendChild(el('p', 'Sem dados sobre ' + f.unknown.join(', ') + ', então não há como saber se ' + (f.unknown.length > 1 ? 'são altos' : 'é alto') + '.', 'sm-miss'));

    var grades = el('p', null, 'sm-grades');
    if (p.grade) { grades.appendChild(el('span', 'Nutri-Score ' + p.grade.toUpperCase(), 'sm-ns sm-ns-' + p.grade)); }
    else grades.appendChild(el('span', 'Este produto não tem Nutri-Score', 'sm-miss'));
    if (p.nova) grades.appendChild(el('span', 'Grupo de processamento NOVA ' + p.nova + ' de 4' + (p.nova === 4 ? ' (ultraprocessado)' : ''), 'sm-nova'));
    box.appendChild(grades);

    var tb = el('table', null, 'sm-t'); tb.appendChild(el('caption', 'Valores por 100 ' + (p.drink ? 'M"L' : 'g')));
    [['Energia', p.kcal, 'Kaka"l'], ['Proteína', p.protein, 'g'], ['Carboidratos', p.carbs, 'g'], ['dos quais açúcares', p.sugars, 'g'], ['Gordura', p.fat, 'g'], ['dos quais saturadas', p.sat, 'g'], ['Fibras', p.fiber, 'g'], ['Sódio', p.sodium, 'M"G']].forEach(function (r) {
      var tr = el('tr'), th = el('th', r[0]); th.scope = 'row'; tr.appendChild(th); tr.appendChild(el('td', fmt(r[1], r[2]))); tb.appendChild(tr);
    });
    box.appendChild(tb);

    var al2 = p.allergens.concat(p.traces).map(function (k) { return ALL[k]; }).filter(Boolean);
    box.appendChild(el('p', 'Alérgenos listados no banco de dados: ' + (al2.length ? al2.filter(function (x, i) { return al2.indexOf(x) === i; }).join(', ') : 'Sem informação') + '.'));
    if (p.add && p.add.length) box.appendChild(el('p', 'Aditivos alimentares identificados (' + p.add.length + '): ' + p.add.map(function (x) { return x.replace('en:', '').toUpperCase(); }).join(', ')));
    var ing = el('details'); ing.appendChild(el('summary', 'Lista de ingredientes')); var ip = el('p', p.ingr || 'O banco de dados não tem a lista de ingredientes deste produto.'); ip.dir = 'auto'; ing.appendChild(ip); box.appendChild(ing);

    var more = el('p', 'Está faltando ou errado? ', 'sm-fix'); more.appendChild(offLink(p.code, 'Complete os dados no Open Food Facts')); box.appendChild(more);
    box.appendChild(el('p', 'Fonte: Open Food Facts (ODbL), dados enviados por usuários que podem estar errados ou desatualizados. Imagem: CC BY-SA. Apenas informação geral, não é orientação médica.', 'sm-src'));

    var row = el('div', null, 'sm-btns');
    var wa = el('a', 'Enviar pelo WhatsApp', 'btn btn-gold btn-sm');
    var lines = [p.name + (p.brand ? ' (' + p.brand + ')' : '')].concat(f.high.map(function (x) { return '🔴 ' + x.label; }), p.grade ? ['Nutri-Score ' + p.grade.toUpperCase()] : [], ['Consultado em: https://hakelim.com/kelim/briut/sorek-mazon/']);
    wa.href = 'https://wa.me/?text=' + encodeURIComponent(lines.join('\n')); wa.target = '_blank'; wa.rel = 'noopener'; wa.addEventListener('click', function () { used('wa'); });
    var cmp = el('button', 'Comparar com outro produto', 'btn btn-line btn-sm'); cmp.type = 'button'; cmp.addEventListener('click', function () { addCompare(p); });
    var pr = el('button', 'Imprimir', 'btn btn-line btn-sm'); pr.type = 'button'; pr.addEventListener('click', function () { used('print'); window.print(); });
    row.appendChild(wa); row.appendChild(cmp); row.appendChild(pr); box.appendChild(row);
  }

  var compare = [];
  function addCompare(p) {
    compare = compare.filter(function (x) { return x.code !== p.code; }); compare.push(p); if (compare.length > 2) compare.shift();
    var box = $('sm-cmp'); box.textContent = ''; box.hidden = false; used('compare');
    box.appendChild(el('h2', 'Comparação'));
    if (compare.length < 2) { box.appendChild(el('p', p.name + ' selecionado. Agora escaneie um segundo produto e toque em "Comparar" nele também.')); return; }
    var tb = el('table', null, 'sm-t'), tr = el('tr'); tr.appendChild(el('td', ''));
    compare.forEach(function (x) { var th = el('th', x.name); th.scope = 'col'; th.dir = 'auto'; tr.appendChild(th); }); tb.appendChild(tr);
    [['Kaka"l', 'kcal'], ['Açúcares (g)', 'sugars'], ['Gordura saturada (g)', 'sat'], ['Sódio (mg)', 'sodium'], ['Proteína (g)', 'protein'], ['Nutri-Score', 'grade']].forEach(function (r) {
      var row = el('tr'), th = el('th', r[0]); th.scope = 'row'; row.appendChild(th);
      compare.forEach(function (x) { var v = x[r[1]]; row.appendChild(el('td', v == null || v === '' ? 'Sem dados' : (r[1] === 'grade' ? v.toUpperCase() : String(Math.round(v * 10) / 10)))); });
      tb.appendChild(row);
    });
    box.appendChild(tb);
    box.appendChild(el('p', 'Os valores são por 100 g ou 100 ml, não por embalagem.', 'sm-sub'));
    box.scrollIntoView({ block: 'nearest' });
  }

  function remember(p) {
    var s = load(); s.hist = s.hist.filter(function (x) { return x.code !== p.code; }); s.hist.unshift(p); s.hist = s.hist.slice(0, 30); save(s); renderHist();
  }
  function renderHist() {
    var h = load().hist, ul = $('sm-hist'); ul.textContent = ''; $('sm-hist-box').hidden = !h.length;
    h.forEach(function (p) {
      var li = el('li'), b = el('button'); b.type = 'button';
      var n = flags(p).high.length;
      b.textContent = p.name + (n ? ' · 🔴 ' + n : '') + (p.grade ? ' · ' + p.grade.toUpperCase() : '');
      b.addEventListener('click', function () { card(p); info('Do histórico neste dispositivo (funciona também offline).'); $('sm-res').scrollIntoView({ block: 'start' }); });
      li.appendChild(b); ul.appendChild(li);
    });
  }

  function notFound(code) {
    var box = $('sm-res'); box.textContent = ''; box.hidden = false; current = null;
    box.appendChild(el('h2', 'Produto não encontrado no banco de dados'));
    box.appendChild(el('p', 'Código de barras ' + code + ' ainda não está no Open Food Facts ou foi digitado errado. Verifique os números embaixo das barras.'));
    var p = el('p'); p.appendChild(offLink(code, 'Adicione o produto ao banco de dados (leva um minuto e ajuda todo mundo)')); box.appendChild(p);
  }

  function lookup(raw) {
    var code = String(raw || '').replace(/[^0-9]/g, '');
    if (code.length < 8 || code.length > 14) { info('Um código de barras tem de 8 a 14 dígitos. Confira se você digitou todos.', 'warn'); return; }
    $('sm-code').value = code;
    var hit = load().hist.filter(function (x) { return x.code === code; })[0];
    if (hit) { card(hit); info('Encontrado no histórico deste dispositivo.', 'ok'); used('found'); return; }
    if (busy) return; busy = true; info('Buscando no banco de dados...');
    var tries = 0;
    (function go() {
      var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
      fetch(API + code + '.json?fields=' + FIELDS, ctl ? { signal: ctl.signal } : {}).then(function (r) {
        clearTimeout(to);
        if (r.status === 404) return { status: 0 };
        if (!r.ok) throw new Error(r.status);
        return r.json();
      }).then(function (d) {
        busy = false;
        if (!d || !d.status || !d.product) { notFound(code); info('Não encontrado.', 'warn'); used('notfound'); return; }
        var p = parse(d.product, code); card(p); remember(p); info('Encontrado.', 'ok'); used('found');
        $('sm-res').scrollIntoView({ block: 'nearest' });
      }).catch(function () {
        clearTimeout(to);
        if (++tries < 2) { setTimeout(go, 2500); return; }
        busy = false;
        info(navigator.onLine === false ? 'Sem conexão com a internet. Os produtos que você já escaneou estão no histórico abaixo.' : 'O banco de dados está ocupado agora (ou muitos produtos foram escaneados em um minuto). Aguarde um minuto e tente novamente.', 'warn');
      });
    })();
  }

  // ---------- מצלמה ותמונה ----------
  function timed(p, ms) {
    return new Promise(function (ok, bad) {
      var to = setTimeout(function () { bad(new Error('timeout')); }, ms);
      p.then(function (v) { clearTimeout(to); ok(v); }, function (e) { clearTimeout(to); bad(e); });
    });
  }
  function zx() {
    if (!zxP) zxP = timed(new Promise(function (ok, bad) {
      var s = document.createElement('script'); s.src = V + 'zxing-reader-3.1.8.js'; s.onload = ok; s.onerror = bad; document.head.appendChild(s);
    }).then(function () {
      var Z = window.ZXingWASM;
      return Promise.resolve(Z.prepareZXingModule({ overrides: { locateFile: function (p) { return V + p; } }, fireImmediately: true })).then(function () { return Z; });
    }), 30000).catch(function (e) { zxP = null; throw e; });
    return zxP;
  }
  var FMTS = ['EAN13', 'EAN8', 'UPCA', 'UPCE'];
  function read(src) { return zx().then(function (Z) { return Z.readBarcodes(src, { tryHarder: true, maxNumberOfSymbols: 1, formats: FMTS }); }).then(function (rs) { return (rs || []).filter(function (r) { return r.isValid !== false && r.text; }).map(function (r) { return r.text; }); }); }
  function stopCam() { scanning = false; clearTimeout(loopT); if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; } $('sm-view').hidden = true; $('sm-cam').hidden = false; }
  function tick() {
    if (!scanning) return;
    var v = $('sm-video'), p;
    if (v.readyState < 2) { loopT = setTimeout(tick, 120); return; }
    if (native) p = native.detect(v).then(function (rs) { return rs.map(function (r) { return r.rawValue; }); });
    else {
      var w = v.videoWidth, h = v.videoHeight, k = Math.min(1, 1280 / Math.max(w, h));
      canvas = canvas || document.createElement('canvas'); canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
      var cx = canvas.getContext('2d', { willReadFrequently: true }); cx.drawImage(v, 0, 0, canvas.width, canvas.height);
      p = read(cx.getImageData(0, 0, canvas.width, canvas.height));
    }
    p.then(function (rs) {
      if (!scanning) return;
      if (rs && rs.length) { if (navigator.vibrate) navigator.vibrate(80); stopCam(); lookup(rs[0]); return; }
      loopT = setTimeout(tick, native ? 150 : 80);
    }).catch(function () { loopT = setTimeout(tick, 300); });
  }
  function startCam() {
    used('camera');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { info('O navegador não permite acesso à câmera. Você pode fotografar o código de barras e escolher a imagem, ou digitar o número.', 'warn'); return; }
    info('Solicitando acesso à câmera...');
    var ready = 'BarcodeDetector' in window ? window.BarcodeDetector.getSupportedFormats().then(function (f) { native = f.indexOf('ean_13') >= 0 ? new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'].filter(function (x) { return f.indexOf(x) >= 0; }) }) : null; }).catch(function () { native = null; }) : Promise.resolve();
    ready.then(function () {
      return navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    }).then(function (s) {
      stream = s; var v = $('sm-video'); v.srcObject = s; v.play().catch(function () {});
      $('sm-view').hidden = false; $('sm-cam').hidden = true; info('Aponte a câmera para as barras – a leitura é automática.'); scanning = true; tick();
      if (!native) zx().catch(function () { stopCam(); info('O leitor não carregou – verifique sua conexão e tente novamente.', 'warn'); });
    }).catch(function (e) {
      info(e && e.name === 'NotAllowedError' ? 'A permissão para a câmera não foi concedida. Você pode liberá-la nas configurações do site, escolher uma imagem ou digitar o número.' : 'Nenhuma câmera disponível foi encontrada. Você pode escolher uma imagem ou digitar o número.', 'warn');
    });
  }

  // ---------- חיפוש לפי שם: אינדקס סטטי שנטען רק כשמתחילים להקליד ----------
  var idxP = null, qT = 0;
  function norm(s) { return String(s).toLowerCase().replace(/[\u0591-\u05C7'"\u05F3\u05F4]/g, ''); }
  function index() {
    if (!idxP) idxP = timed(fetch('/assets/sorek-mazon-idx.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }), 20000)
      .then(function (d) { return d.items.map(function (x) { return [x[0], x[1], x[2], norm(x[1] + ' ' + x[2])]; }); })
      .catch(function (e) { idxP = null; throw e; });
    return idxP;
  }
  function search() {
    var q = norm($('sm-q').value).split(/\s+/).filter(Boolean), ul = $('sm-q-list'), msg = $('sm-q-info');
    if (q.join('').length < 2) { ul.textContent = ''; msg.textContent = ''; return; }
    index().then(function (items) {
      if (norm($('sm-q').value).split(/\s+/).filter(Boolean).join(' ') !== q.join(' ')) return;
      var hits = items.filter(function (x) { return q.every(function (w) { return x[3].indexOf(w) >= 0; }); });
      ul.textContent = '';
      msg.textContent = hits.length ? (hits.length > 20 ? 'Encontrado: ' + hits.length + ', mostrando as 20 mais comuns. Adicione uma palavra para refinar a busca.' : 'Encontrado: ' + hits.length) : 'Não encontrado. Tente outra palavra ou tente em inglês, ou digite o código de barras.';
      hits.slice(0, 20).forEach(function (x) {
        var li = el('li'), b = el('button', x[1] + (x[2] ? ' · ' + x[2] : '')); b.type = 'button'; b.dir = 'auto';
        b.addEventListener('click', function () { used('name'); ul.textContent = ''; msg.textContent = ''; lookup(x[0]); });
        li.appendChild(b); ul.appendChild(li);
      });
    }).catch(function () { msg.textContent = 'A lista de nomes não carregou. Verifique sua conexão e tente novamente, ou digite um código de barras.'; });
  }
  $('sm-q').addEventListener('input', function () { clearTimeout(qT); qT = setTimeout(search, 250); });
  $('sm-q').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); search(); } });

  $('sm-form').addEventListener('submit', function (e) { e.preventDefault(); used('type'); lookup($('sm-code').value); });
  $('sm-cam').addEventListener('click', startCam);
  $('sm-stop').addEventListener('click', function () { stopCam(); info('Leitura interrompida.'); });
  $('sm-file').addEventListener('change', function () {
    var f = this.files && this.files[0]; this.value = ''; if (!f) return; used('file'); stopCam(); info('Lendo a imagem...');
    read(f).then(function (rs) { if (rs.length) lookup(rs[0]); else info('Nenhum código de barras encontrado na imagem. Fotografe de perto e de frente, ou digite o número.', 'warn'); }).catch(function () { info('O leitor não carregou – verifique sua conexão e tente novamente.', 'warn'); });
  });
  [].forEach.call(document.querySelectorAll('[data-sm-ex]'), function (b) { b.addEventListener('click', function () { used('sample'); lookup(b.getAttribute('data-sm-ex')); }); });
  var boxes = document.querySelectorAll('input[name="sm-pref"]');
  [].forEach.call(boxes, function (c) {
    c.checked = load().prefs.indexOf(c.value) >= 0;
    c.addEventListener('change', function () {
      var s = load(); s.prefs = [].filter.call(boxes, function (x) { return x.checked; }).map(function (x) { return x.value; }); save(s); used('prefs'); if (current) card(current);
    });
  });
  $('sm-clear').addEventListener('click', function () { if (!window.confirm('Apagar o histórico deste dispositivo?')) return; var s = load(); s.hist = []; save(s); renderHist(); info('Histórico apagado.'); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && scanning) stopCam(); });

  renderHist();
  card(load().hist[0] || EXAMPLE);
})();
