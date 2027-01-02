// E8 – תפריט דיגיטלי בקישור ו-QR (כלים לעסק קטן). כמו דף בית הכנסת: התפריט יושב בקישור (אחרי #), לא בשרת.
// הנתונים נדחסים (deflate) כדי שהקישור וה-QR יהיו קצרים. דפדפן ישן בלי דחיסה מקבל קישור רגיל (#d=).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('tf-form'), view = $('tf-view'), builder = $('tf-build');
  if (!form) return;
  var KEY = 'esek-tafrit', F = { name: 'n', sub: 's', items: 'i', phone: 'p', addr: 'a', hours: 'h', note: 't', color: 'c' };
  var SAMPLE = 'Pizzas :\nPizza familiale - 55 | sauce tomate et mozzarella\nPizza individuelle - 32\nPizza sans gluten - 45\nGarnitures (pour la familiale) :\nOlives - 6\nChampignons - 6\nOignons - 5\nThon - 9\nAutres plats :\nPain à l’ail - 18\nSalade grecque - 34 | tomate, concombre, olives et fromage bulgare\nFrites - 16\nBoissons :\nCanette - 8\nBouteille 1,5 litre - 14\nOffres :\nFamiliale + garniture + bouteille - 69';

  // ---------- קידוד: JSON → UTF-8 → deflate → base64url ----------
  function b64(bytes) { var s = ''; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); var bin = atob(s), out = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; }
  function pipe(bytes, stream) { return new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then(function (b) { return new Uint8Array(b); }); }
  function enc(o) {
    var bytes = new TextEncoder().encode(JSON.stringify(o));
    if (!window.CompressionStream) return Promise.resolve('d=' + b64(bytes));
    return pipe(bytes, new CompressionStream('deflate-raw')).then(function (z) { return 'z=' + b64(z); }).catch(function () { return 'd=' + b64(bytes); });
  }
  function dec(kind, s) {
    var bytes = unb64(s);
    var p = kind === 'z' ? pipe(bytes, new DecompressionStream('deflate-raw')) : Promise.resolve(bytes);
    return p.then(function (b) { return JSON.parse(new TextDecoder().decode(b)); });
  }
  function esc(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function intl(p) { p = String(p || '').replace(/[^\d+]/g, ''); if (p.indexOf('+') === 0) return p.slice(1); if (p.indexOf('0') === 0) return '972' + p.slice(1); return p; }
  // צבעי העסק: צבע הכותרת כמו שנבחר, וצבע הטקסט והמחירים מוכהה עד ניגודיות קריאה על רקע בהיר
  function lum(hex) { var n = parseInt(hex.slice(1), 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255].map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function hex6(r, g, b) { return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); }
  function okc(c) { return /^#[0-9a-f]{6}$/i.test(c || '') ? c.toLowerCase() : ''; }
  function darker(hex) { var n = parseInt(hex.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255; for (var i = 0; i < 30 && 1.05 / (lum(hex6(r, g, b)) + 0.05) < 4.5; i++) { r = Math.floor(r * 0.92); g = Math.floor(g * 0.92); b = Math.floor(b * 0.92); } return hex6(r, g, b); }
  function used(action, extra) { if (window.toolUsed) window.toolUsed('esek_tafrit', Object.assign({ action: action }, extra || {})); }

  // ---------- פענוח שורות התפריט ----------
  // "פיצות:" = כותרת. "פיצה משפחתית - 55 | הסבר" = מנה. מחיר: המספר בסוף השורה (עם או בלי ₪).
  var PRICE = /^(.*?)[\s\-–—.:…]*\s?(₪?\s*\d+(?:[.,]\d{1,2})?\s*(?:₪|ש"ח|ש״ח|שח)?)\s*$/;
  function parse(text) {
    var cats = [], cur = null;
    String(text || '').split('\n').forEach(function (raw) {
      var line = raw.trim(); if (!line) return;
      var parts = line.split('|'), main = parts[0].trim(), desc = parts.slice(1).join('|').trim();
      var head = /^#/.test(main) || /[:：]$/.test(main);
      if (head) { cur = { t: main.replace(/^#+\s*/, '').replace(/[:：]$/, '').trim(), it: [] }; cats.push(cur); return; }
      if (!cur) { cur = { t: '', it: [] }; cats.push(cur); }
      var m = main.match(PRICE), name = main, price = '';
      if (m && m[1].trim()) { name = m[1].trim(); price = m[2].replace(/₪|ש"ח|ש״ח|שח/g, '').trim(); }
      cur.it.push({ n: name, p: price, d: desc });
    });
    return cats.filter(function (c) { return c.it.length || c.t; });
  }

  function read() {
    var o = {};
    Object.keys(F).forEach(function (k) { var el = form.querySelector('[name=' + k + ']'); if (el && el.value.trim()) o[F[k]] = el.value.trim(); });
    return o;
  }
  function base() { return location.origin + location.pathname; }

  function qr(el, url, size) {
    el.innerHTML = '';
    if (!window.QRCode) return false;
    try { new window.QRCode(el, { text: url, width: size, height: size, correctLevel: window.QRCode.CorrectLevel.L }); return true; }
    catch (e) { el.innerHTML = '<p style="color:#900;padding:.5rem;max-width:14rem">Le menu est trop long pour un seul code QR. Raccourcissez les descriptions, ou envoyez le lien par WhatsApp.</p>'; return false; }
  }

  function render(o) {
    var cats = parse(o.i), col = okc(o.c), h = '<div class="tf' + (col ? ' tf-c' : '') + '"' + (col ? ' style="--tfb:' + col + ';--tfc:' + darker(col) + ';--tfon:' + (lum(col) > 0.42 ? '#111' : '#fff') + '"' : '') + '><div class="tf-head"><h2>' + esc(o.n) + '</h2>' + (o.s ? '<p class="s">' + esc(o.s) + '</p>' : '') + '</div>';
    if (o.p || o.a) {
      h += '<div class="tf-btns">';
      if (o.p) h += '<a class="btn btn-gold" href="https://wa.me/' + intl(o.p) + '?text=' + encodeURIComponent('Bonjour, je souhaite commander :\n') + '" data-tf-act="wa">💬 Commander sur WhatsApp</a><a class="btn btn-line" href="tel:+' + intl(o.p) + '" data-tf-act="call">📞 Appeler</a>';
      if (o.a) h += '<a class="btn btn-line" href="https://waze.com/ul?q=' + encodeURIComponent(o.a) + '&navigate=yes" data-tf-act="waze">🧭 Itinéraire Waze</a><a class="btn btn-line" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(o.a) + '" data-tf-act="maps">🗺️ Google Maps</a>';
      h += '</div>';
    }
    var named = cats.filter(function (c) { return c.t; });
    if (named.length > 2) h += '<nav class="tf-cats" aria-label="Catégories">' + cats.map(function (c, i) { return c.t ? '<a href="#tfc-' + i + '">' + esc(c.t) + '</a>' : ''; }).join('') + '</nav>';
    cats.forEach(function (c, i) {
      h += '<section class="tf-cat" id="tfc-' + i + '">' + (c.t ? '<h3>' + esc(c.t) + '</h3>' : '');
      c.it.forEach(function (it) { h += '<div class="tf-it"><b>' + esc(it.n) + '</b><span class="p">' + (it.p ? esc(it.p) + ' ₪' : '') + '</span>' + (it.d ? '<small>' + esc(it.d) + '</small>' : '') + '</div>'; });
      h += '</section>';
    });
    if (o.h || o.a || o.p || o.t) {
      h += '<div class="tf-info">';
      if (o.h) h += '<p>🕒 ' + esc(o.h) + '</p>';
      if (o.a) h += '<p>📍 ' + esc(o.a) + '</p>';
      if (o.p) h += '<p>📞 <span dir="ltr">' + esc(o.p) + '</span></p>';
      if (o.t) h += '<p>' + esc(o.t) + '</p>';
      h += '</div>';
    }
    h += '<p class="tf-credit">Les prix relèvent de la responsabilité du commerce · Menu gratuit par <a href="/esek/tafrit/">Outils pour petites entreprises</a></p></div>';
    view.innerHTML = h;
    view.hidden = false;
  }

  function sign(o, url) {
    var sc = okc(o.c), st = sc ? ' style="border:3mm solid ' + sc + ';--sg:' + darker(sc) + '"' : '';
    var one = '<div class="half"' + st + '><p class="small">Scannez avec l’appareil photo du téléphone</p><h2>' + esc(o.n) + '</h2>' + (o.s ? '<p>' + esc(o.s) + '</p>' : '') +
      '<p><b>Notre menu sur votre téléphone</b></p><div class="qrbig"></div>' + (o.p ? '<p>Commandes : <span dir="ltr">' + esc(o.p) + '</span></p>' : '') +
      '<p class="small">Créé gratuitement avec les Outils pour petites entreprises · hakelim.com/esek</p></div>';
    var s = $('tf-sign'); if (s.parentNode !== document.body) document.body.appendChild(s); s.innerHTML = one + one;
    [].forEach.call(s.querySelectorAll('.qrbig'), function (el) { qr(el, url, 600); });
  }

  var last = null; // { o, url }
  function build(o) {
    return enc(o).then(function (h) { last = { o: o, url: base() + '#' + h }; return last; });
  }
  function show(r) {
    $('tf-link').value = r.url;
    $('tf-open').href = r.url;
    $('tf-wa').href = 'https://wa.me/?text=' + encodeURIComponent('Le menu de ' + r.o.n + ':\n' + r.url);
    $('tf-qrimg').href = '/esek/qr/#u=' + encodeURIComponent(r.url) + '&t=' + encodeURIComponent(r.o.n);
    var okq = qr($('tf-qr-small'), r.url, 220);
    $('tf-len').textContent = okq && r.url.length > 900 ? 'Le menu est long, le code QR est donc dense. À l’impression il sort grand et se scanne bien. Vous pouvez aussi raccourcir les descriptions.' : '';
    $('tf-ready').hidden = false;
  }

  // קישור לתפריט שנפתח באותו דף (רק ה-# משתנה): טוענים מחדש כדי לעבור לתצוגה
  window.addEventListener('hashchange', function () { if (/#[zd]=/.test(location.hash)) location.reload(); });

  // ---------- מצב תצוגה: הגיעו מקישור ----------
  var m = location.hash.match(/#([zd])=([\w-]+)/);
  if (m) {
    builder.hidden = true;
    dec(m[1], m[2]).then(function (o) {
      render(o);
      document.title = o.n + ' – Le menu';
      $('tf-mine').hidden = false;
      used('view');
    }).catch(function () {
      view.innerHTML = '<p class="disclaimer">Le lien ne s’ouvre pas. Il a peut-être été tronqué à la copie, ou le navigateur est ancien. Demandez à nouveau le lien au commerce.</p>';
      view.hidden = false;
    });
    view.addEventListener('click', function (e) { var a = e.target.closest('[data-tf-act]'); if (a) used('click_' + a.getAttribute('data-tf-act')); });
    return;
  }

  // ---------- מצב בנייה ----------
  // כניסה מדף הקמפיין או מהודעה בוואטסאפ: ?n=שם העסק&c=צבע (בלי #) ממלאים את הטופס מראש
  (function () {
    var q = new URLSearchParams(location.search), n = q.get('n'), c = q.get('c');
    if (n && !$('tf-name').value) $('tf-name').value = n.slice(0, 60);
    if (c && /^[0-9a-f]{6}$/i.test(c)) { $('tf-color').value = '#' + c.toLowerCase(); $('tf-colorpick').value = '#' + c.toLowerCase(); }
  })();
  var sw = $('tf-swatches');
  function setColor(v) { $('tf-color').value = v; if (v) $('tf-colorpick').value = v; [].forEach.call(sw.children, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-c') === v)); }); form.dispatchEvent(new Event('input', { bubbles: true })); }
  sw.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { setColor(b.getAttribute('data-c')); used('color_swatch'); } });
  $('tf-colorpick').addEventListener('input', function () { setColor(this.value); });
  try { var st = JSON.parse(localStorage.getItem(KEY) || '{}'); Object.keys(F).forEach(function (k) { if (st[k] && !(k === 'name' && new URLSearchParams(location.search).get('n')) && !(k === 'color' && new URLSearchParams(location.search).get('c'))) form.querySelector('[name=' + k + ']').value = st[k]; }); } catch (e) {}
  function save() { var s = {}; Object.keys(F).forEach(function (k) { s[k] = form.querySelector('[name=' + k + ']').value; }); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var t = null;
  function preview() { var o = read(); if (o.n || o.i) render({ n: o.n || "Nom du commerce", s: o.s, i: o.i, p: o.p, a: o.a, h: o.h, t: o.t, c: o.c }); }
  form.addEventListener('input', function () { save(); clearTimeout(t); t = setTimeout(preview, 250); if (!$('tf-ready').hidden) $('tf-ready').hidden = true; });
  $('tf-sample').addEventListener('click', function () {
    var el = $('tf-items');
    if (el.value.trim() && !confirm('Remplacer ce que vous avez écrit par l’exemple ?')) return;
    el.value = SAMPLE; if (!$('tf-name').value.trim()) $('tf-name').value = 'Pizza chez Moshé';
    save(); preview();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var o = read();
    if (!o.n || !o.i) { form.reportValidity(); return; }
    render(o);
    build(o).then(function (r) { show(r); used('create', { items: parse(o.i).reduce(function (a, c) { return a + c.it.length; }, 0), len: r.url.length }); $('tf-ready').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  });
  $('tf-copy').addEventListener('click', function () {
    var b = this, v = $('tf-link').value;
    (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { b.textContent = 'Copié ✓'; used('copy'); }).catch(function () { $('tf-link').select(); });
  });
  $('tf-wa').addEventListener('click', function () { used('wa'); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tf="print"]');
    if (!b || !last) return;
    sign(last.o, last.url);
    document.body.classList.add('print-tf');
    used('print_sign');
    setTimeout(function () { window.print(); }, 300);
  });
  window.addEventListener('afterprint', function () { document.body.classList.remove('print-tf'); });
  preview();
})();
