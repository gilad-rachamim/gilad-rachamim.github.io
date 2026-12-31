// בונה "קישור בביו": דף קישורים אישי בקובץ HTML אחד. הכול בדפדפן; שום ערך לא נשלח לשרת ולא לאנליטיקס.
(function () {
  'use strict';
  var KEY = 'kishur-babio-v1';
  var TYPES = {
    link: ['Lien vers un site ou un réseau social', 'Adresse (https)', 'https://www.instagram.com/yourname'],
    wa: ['WhatsApp', 'Numéro de téléphone', '050-0000000'],
    tel: ['Téléphone', 'Numéro de téléphone', '050-0000000'],
    mail: ['E-mail', 'Adresse e-mail', 'name@example.com'],
    waze: ['Naviguer avec Waze', 'Adresse, ou lien Waze', '1 rue Herzl, Jérusalem'],
    bit: ['Bit', 'Lien de paiement Bit, ou numéro de téléphone', '050-0000000'],
    vcard: ['Enregistrer le contact', 'Numéro de téléphone du contact', '050-0000000']
  };
  var RULES = [['', 'Toujours affiché'], ['noshabbat', 'Masqué pendant Chabbat'], ['open', 'Seulement pendant les heures d\'ouverture'], ['closed', 'Seulement en dehors des heures d\'ouverture']];
  // שם הערכה, רקע, טקסט, רקע כפתור, טקסט כפתור (כל הזוגות מעל ניגודיות 4.5:1)
  var THEMES = {
    light: ['clair', '#faf8f3', '#1f2933', '#1f4e79', '#ffffff'],
    night: ['Nuit', '#0f172a', '#f1f5f9', '#fbbf24', '#111827'],
    olive: ['Olive', '#f1f4ea', '#23301c', '#3f5a2a', '#ffffff'],
    wine: ['Vin', '#3b0a22', '#fff5f8', '#ffd6e4', '#3b0a22'],
    sea: ['mer', '#e6f6f8', '#0b2e36', '#0b6170', '#ffffff'],
    mono: ['Noir et blanc', '#ffffff', '#000000', '#000000', '#ffffff']
  };
  var CITIES = { jer: [31.778, 35.235, 'Jerusalem', 'Jerusalem'], tlv: [32.085, 34.782, 'Tel Aviv', 'Tel Aviv'], hfa: [32.794, 34.99, 'Haifa', 'Haifa'], bsv: [31.252, 34.791, 'Beersheba', 'Beer Sheva'], elt: [29.558, 34.952, 'Eilat', 'Eilat'] };
  var DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Chabbat'];
  var IMG_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function used(how) { if (window.toolUsed) window.toolUsed('kishur_babio', { how: how }); }

  function example() {
    var hours = DAYS.map(function (d, i) { return i < 5 ? ['09:00', '18:00'] : i === 5 ? ['09:00', '12:00'] : ['', '']; });
    return {
      name: 'Dana Cohen', bio: 'Ateliers de pâtisserie à Tel Aviv. Tous les liens au même endroit.', img: '', theme: 'light', lang: 'he', city: 'tlv', before: 30, after: 40,
      hours: hours, cdTitle: '', cdAt: '', credit: true,
      items: [
        { type: 'wa', label: 'Envoyez-moi un message WhatsApp', value: '050-0000000', msg: 'Bonjour, j\'aimerais avoir des détails sur l\'atelier', rule: 'noshabbat' },
        { type: 'link', label: 'Mon Instagram', value: 'https://www.instagram.com/', msg: '', rule: '' },
        { type: 'tel', label: 'Appelez-moi', value: '050-0000000', msg: '', rule: 'open' },
        { type: 'waze', label: 'Comment y aller', value: '1 rue Dizengoff, Tel Aviv', msg: '', rule: '' },
        { type: 'vcard', label: 'Enregistrez-moi dans vos contacts', value: '050-0000000', msg: '', rule: '' }
      ]
    };
  }
  function empty() {
    var s = example();
    s.name = ''; s.bio = ''; s.items = [{ type: 'link', label: '', value: '', msg: '', rule: '' }];
    return s;
  }
  function str(v, n) { return typeof v === 'string' ? v.slice(0, n) : ''; }
  function time(v) { return /^\d\d:\d\d$/.test(v) ? v : ''; }
  // כל נתון שמגיע מטיוטה או מקובץ עובר כאן: טיפוסים, אורכים ורשימות מותרות בלבד
  function clean(o) {
    if (!o || typeof o !== 'object' || !Array.isArray(o.items)) return null;
    var has = Object.prototype.hasOwnProperty;
    return {
      name: str(o.name, 80), bio: str(o.bio, 300),
      img: typeof o.img === 'string' && o.img.length < 600000 && IMG_RE.test(o.img) ? o.img : '',
      theme: has.call(THEMES, o.theme) ? o.theme : 'light',
      lang: o.lang === 'en' ? 'en' : 'he',
      city: has.call(CITIES, o.city) ? o.city : 'jer',
      before: Math.min(90, Math.max(0, parseInt(o.before, 10) || 0)),
      after: Math.min(90, Math.max(0, parseInt(o.after, 10) || 0)),
      hours: DAYS.map(function (d, i) { var h = (Array.isArray(o.hours) && o.hours[i]) || []; return [time(h[0]), time(h[1])]; }),
      cdTitle: str(o.cdTitle, 80), cdAt: /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(o.cdAt) ? o.cdAt : '',
      credit: o.credit !== false,
      items: o.items.slice(0, 500).map(function (it) {
        it = it || {};
        return {
          type: has.call(TYPES, it.type) ? it.type : 'link', label: str(it.label, 80), value: str(it.value, 1000), msg: str(it.msg, 500),
          rule: RULES.some(function (r) { return r[0] === it.rule; }) ? it.rule : ''
        };
      })
    };
  }

  // ---------- בניית הקישורים: רק https, tel, mailto ----------
  function intl(v) {
    var p = String(v).replace(/[^\d+]/g, '');
    if (p.charAt(0) === '+') p = p.slice(1);
    else if (p.slice(0, 2) === '00') p = p.slice(2);
    else if (p.charAt(0) === '0') p = '972' + p.slice(1);
    p = p.replace(/\+/g, '').replace(/^9720/, '972');
    return p.length >= 8 && p.length <= 15 ? p : '';
  }
  function dial(v) {
    var p = String(v).trim();
    if (/^\*\d{3,6}$|^1[\d-]{2,12}$/.test(p)) return p.replace(/-/g, '');
    var n = intl(p);
    return n ? '+' + n : '';
  }
  function https(v) {
    var s = String(v).trim();
    if (!s || /\s/.test(s)) return '';
    if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = 'https://' + s;
    try {
      var u = new URL(s);
      return u.protocol === 'https:' && u.hostname.indexOf('.') > 0 && !u.username && !u.password ? u.href : '';
    } catch (e) { return ''; }
  }
  function vcf(t) { return String(t).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([;,])/g, '\\$1'); }

  // מחזיר {href} או {copy} או {error} או null (שדה ריק)
  function target(it, s) {
    var v = it.value.trim(), x;
    if (!v) return null;
    if (it.type === 'link') { x = https(v); return x ? { href: x } : { error: 'Saisissez une adresse complète commençant par https' }; }
    if (it.type === 'wa') { x = intl(v); return x ? { href: 'https://wa.me/' + x + (it.msg.trim() ? '?text=' + encodeURIComponent(it.msg.trim()) : '') } : { error: 'Le numéro de téléphone est invalide' }; }
    if (it.type === 'tel') { x = dial(v); return x ? { href: 'tel:' + x } : { error: 'Le numéro de téléphone est invalide' }; }
    if (it.type === 'mail') { return /^[^\s@<>"?&#%]+@[^\s@<>"?&#%]+\.[^\s@<>"?&#%]+$/.test(v) ? { href: 'mailto:' + v } : { error: 'L\'adresse e-mail est invalide' }; }
    if (it.type === 'waze') {
      if (/^https?:/i.test(v)) {
        x = https(v);
        return x && /(^|\.)waze\.com$/.test(new URL(x).hostname) ? { href: x } : { error: 'Ce n\'est pas un lien https Waze' };
      }
      return { href: 'https://waze.com/ul?q=' + encodeURIComponent(v) + '&navigate=yes' };
    }
    if (it.type === 'bit') {
      if (/^[\d\s+()-]+$/.test(v)) return intl(v) ? { copy: v } : { error: 'Le numéro de téléphone est invalide' };
      x = https(v);
      return x ? { href: x } : { error: 'Saisissez un lien https Bit, ou un numéro de téléphone' };
    }
    x = dial(v);
    if (!x) return { error: 'Le numéro de téléphone est invalide' };
    var name = vcf(s.name.trim() || it.label.trim() || 'Contact');
    var lines = ['BEGIN:VCARD', 'VERSION:3.0', 'N:;' + name + ';;;', 'FN:' + name, 'TEL;TYPE=CELL:' + x];
    s.items.forEach(function (o) {
      var t;
      if (o.type === 'mail' && (t = target(o, s)) && t.href) lines.push('EMAIL:' + vcf(o.value.trim()));
    });
    lines.push('END:VCARD');
    return { href: 'data:text/vcard;charset=utf-8,' + encodeURIComponent(lines.join('\r\n')), file: 'contact.vcf' };
  }

  // ---------- הסקריפט שרץ בתוך הדף המוכן (קבוע; קורא רק מאפייני data-) ----------
  function pageScript() {
    var b = document.body, d = b.dataset;
    var lat = +d.lat, lon = +d.lon, before = +d.before, after = +d.after, en = d.lang === 'en';
    var R = Math.PI / 180;
    // שקיעה לפי משוואת השקיעה הסטנדרטית, במילישניות UTC
    function sunset(y, m, day) {
      var n = Math.round((Date.UTC(y, m - 1, day, 12) - Date.UTC(2000, 0, 1, 12)) / 864e5);
      var J = n - lon / 360, M = (357.5291 + 0.98560028 * J) % 360;
      var C = 1.9148 * Math.sin(M * R) + 0.02 * Math.sin(2 * M * R) + 0.0003 * Math.sin(3 * M * R);
      var L = (M + C + 180 + 102.9372) % 360;
      var transit = 2451545 + J + 0.0053 * Math.sin(M * R) - 0.0069 * Math.sin(2 * L * R);
      var dec = Math.asin(Math.sin(L * R) * Math.sin(23.4397 * R));
      var w = Math.acos((Math.sin(-0.833 * R) - Math.sin(lat * R) * Math.sin(dec)) / (Math.cos(lat * R) * Math.cos(dec))) / R;
      return (transit + w / 360 - 2440587.5) * 864e5;
    }
    function israel(now) {
      var o = {};
      new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jerusalem', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', weekday: 'short' })
        .formatToParts(new Date(now)).forEach(function (p) { o[p.type] = p.value; });
      return { y: +o.year, m: +o.month, d: +o.day, min: (+o.hour % 24) * 60 + +o.minute, wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday) };
    }
    function mins(t) { var p = t.split(':'); return p[0] * 60 + +p[1]; }
    function tick() {
      var now = Date.now(), t = israel(now), shabbat = false, open = false;
      if (t.wd === 5) shabbat = now >= sunset(t.y, t.m, t.d) - before * 6e4;
      if (t.wd === 6) shabbat = now <= sunset(t.y, t.m, t.d) + after * 6e4;
      var h = (d.hours || '').split(',');
      var today = (h[t.wd] || '').split('-'), prev = (h[(t.wd + 6) % 7] || '').split('-');
      if (today.length === 2) {
        var a = mins(today[0]), z = mins(today[1]);
        open = z > a ? t.min >= a && t.min < z : t.min >= a;
      }
      if (prev.length === 2 && mins(prev[1]) <= mins(prev[0]) && t.min < mins(prev[1])) open = true;
      if (shabbat) open = false;
      var hid = false;
      [].forEach.call(document.querySelectorAll('[data-rule]'), function (el) {
        var r = el.getAttribute('data-rule');
        el.hidden = (r === 'noshabbat' && shabbat) || (r === 'open' && !open) || (r === 'closed' && open);
        if (r === 'noshabbat' && el.hidden) hid = true;
      });
      var note = document.getElementById('shabbat');
      if (note) note.hidden = !hid;
      var cd = document.getElementById('cd');
      if (cd) {
        var left = Math.max(0, +cd.getAttribute('data-at') - now), s = Math.floor(left / 1000);
        cd.textContent = !left ? (en ? 'The time has come!' : 'C\'est maintenant !') :
          Math.floor(s / 86400) + (en ? ' days ' : ' jours ') + Math.floor(s % 86400 / 3600) + (en ? ' h ' : ' heures ') +
          Math.floor(s % 3600 / 60) + (en ? ' min ' : ' minutes ') + s % 60 + (en ? ' s' : ' secondes');
      }
    }
    document.addEventListener('click', function (e) {
      var c = e.target.closest && e.target.closest('[data-copy]');
      if (!c) return;
      var out = c.querySelector('small'), num = c.getAttribute('data-copy');
      var done = function () { out.textContent = en ? 'Copied: ' + num + ' – now open Bit' : 'Copié : ' + num + ' – ouvrir Bit maintenant'; };
      var fail = function () { out.textContent = num; };
      if (navigator.clipboard) navigator.clipboard.writeText(num).then(done, fail); else fail();
    });
    tick();
    setInterval(tick, 1000);
  }

  function buildPage(s, preview) {
    var t = THEMES[s.theme], en = s.lang === 'en', city = CITIES[s.city];
    var name = s.name.trim() || (en ? 'My links' : 'Mes liens');
    var buttons = s.items.map(function (it) {
      var x = target(it, s);
      if (!x || x.error) return '';
      var label = esc(it.label.trim() || (en ? 'Link' : TYPES[it.type][0]));
      var rule = it.rule ? ' data-rule="' + it.rule + '"' : '';
      if (x.copy) return '<li' + rule + '><button type="button" class="b" data-copy="' + esc(x.copy) + '">' + label + '<small aria-live="polite">' + esc(x.copy) + '</small></button></li>';
      return '<li' + rule + '><a class="b" href="' + esc(x.href) + '"' + (x.file ? ' download="' + x.file + '"' : ' rel="noopener"') + '>' + label + '</a></li>';
    }).join('\n');
    var hours = s.hours.map(function (h) { return h[0] && h[1] ? h[0] + '-' + h[1] : ''; }).join(',');
    var cdAt = s.cdAt ? new Date(s.cdAt).getTime() : 0;
    var css = '*{box-sizing:border-box}body{margin:0;min-height:100vh;background:' + t[1] + ';color:' + t[2] + ';font:1.05rem/1.5 system-ui,"Segoe UI",Arial,sans-serif;text-align:center;padding:2rem 1rem}' +
      'main{max-width:30rem;margin:0 auto}img{width:7rem;height:7rem;border-radius:50%;object-fit:cover}h1{font-size:1.6rem;margin:.6rem 0 .2rem;overflow-wrap:anywhere}p{margin:.3rem 0;white-space:pre-line;overflow-wrap:anywhere}' +
      'ul{list-style:none;padding:0;margin:1.4rem 0;display:grid;gap:.8rem}.b{display:block;width:100%;min-height:3.2rem;padding:.85rem 1rem;border:0;border-radius:14px;background:' + t[3] + ';color:' + t[4] + ';font:inherit;font-weight:700;text-decoration:none;cursor:pointer;overflow-wrap:anywhere}' +
      '.b:hover{filter:brightness(1.1)}.b:focus-visible,footer a:focus-visible{outline:3px solid ' + t[2] + ';outline-offset:3px}.b small{display:block;font-weight:400}.cd{border:2px solid ' + t[2] + ';border-radius:14px;padding:.7rem;margin-top:1rem}footer{font-size:.85rem}footer a{color:inherit}[hidden]{display:none!important}';
    return '<!doctype html>\n<html lang="' + (en ? 'en' : 'he') + '" dir="' + (en ? 'ltr' : 'rtl') + '">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">\n' + (preview ? '<base target="_blank">\n' : '') +
      '<title>' + esc(name) + '</title>\n<meta name="description" content="' + esc(s.bio.trim() || name) + '">\n' +
      '<meta property="og:title" content="' + esc(name) + '">\n<meta property="og:description" content="' + esc(s.bio.trim()) + '">\n' +
      '<style>' + css + '</style>\n</head>\n' +
      '<body data-lang="' + s.lang + '" data-lat="' + city[0] + '" data-lon="' + city[1] + '" data-before="' + s.before + '" data-after="' + s.after + '" data-hours="' + hours + '">\n<main>\n' +
      (s.img ? '<img src="' + s.img + '" alt="' + esc(name) + '">\n' : '') +
      '<h1>' + esc(name) + '</h1>\n' + (s.bio.trim() ? '<p>' + esc(s.bio.trim()) + '</p>\n' : '') +
      (cdAt ? '<div class="cd">' + (s.cdTitle.trim() ? '<p><b>' + esc(s.cdTitle.trim()) + '</b></p>' : '') + '<p id="cd" data-at="' + cdAt + '" role="timer">' + esc(s.cdAt.replace('T', ' ')) + '</p></div>\n' : '') +
      '<p id="shabbat" hidden>' + (en ? 'Shabbat Shalom. Some buttons will return after Shabbat.' : 'Chabbat Chalom. Certains boutons reviendront après la fin de Chabbat.') + '</p>\n' +
      '<ul>\n' + buttons + '\n</ul>\n' +
      (s.credit ? '<footer><a href="https://hakelim.com/kelim/tochen/kishur-babio/" rel="noopener">' + (en ? 'Made with a free tool on hakelim.com' : 'Créé avec un outil gratuit sur hakelim.com') + '</a></footer>\n' : '') +
      '</main>\n<script>(' + pageScript.toString() + ')();<\/script>\n</body>\n</html>\n';
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { buildPage: buildPage, clean: clean, target: target, example: example, THEMES: THEMES }; return; }

  // ---------- הממשק ----------
  var root = $('kb');
  if (!root) return;
  var state = null, timer = 0;
  try { state = clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
  if (!state) state = example();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function render() { $('kb-frame').srcdoc = buildPage(state, true); }
  function changed() {
    clearTimeout(timer);
    timer = setTimeout(function () { save(); render(); }, 300);
  }
  function say(msg) { $('kb-status').textContent = msg; }

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) n.setAttribute(k, attrs[k]);
    if (text) n.textContent = text;
    return n;
  }
  function field(id, label, node) {
    var w = el('div', { class: 'field' });
    node.id = id;
    w.appendChild(el('label', { for: id }, label));
    w.appendChild(node);
    return w;
  }
  function select(options, value) {
    var s = el('select');
    options.forEach(function (o) { s.appendChild(el('option', { value: o[0] }, o[1])); });
    s.value = value;
    return s;
  }

  var uid = 0;
  function itemNode(it, i) {
    var id = 'kb-i' + (++uid), li = el('li', { class: 'kb-item' });
    var head = el('div', { class: 'kb-head' }), acts = el('div', { class: 'kb-acts' });
    head.appendChild(el('b', {}, 'Bouton ' + (i + 1)));
    [['up', '↑', 'Bouton monter '], ['down', '↓', 'Bouton descendre '], ['del', '✕', 'Bouton supprimer ']].forEach(function (a) {
      var b = el('button', { type: 'button', class: 'kb-ib', 'data-act': a[0], 'data-i': i, 'aria-label': a[2] + (i + 1) }, a[1]);
      if ((a[0] === 'up' && !i) || (a[0] === 'down' && i === state.items.length - 1)) b.disabled = true;
      acts.appendChild(b);
    });
    head.appendChild(acts);
    li.appendChild(head);
    var type = select(Object.keys(TYPES).map(function (k) { return [k, TYPES[k][0]]; }), it.type);
    var label = el('input', { type: 'text', maxlength: '80', placeholder: TYPES[it.type][0] });
    var value = el('input', { type: 'text', maxlength: '1000', dir: 'auto', autocomplete: 'off' });
    var msg = el('input', { type: 'text', maxlength: '500' });
    var rule = select(RULES, it.rule);
    var err = el('p', { class: 'kb-err', id: id + 'e', 'aria-live': 'polite' });
    label.value = it.label; value.value = it.value; msg.value = it.msg;
    value.setAttribute('aria-describedby', id + 'e');
    var vf = field(id + 'v', TYPES[it.type][1], value), mf = field(id + 'm', 'Message prérempli (facultatif)', msg);
    function sync() {
      value.placeholder = TYPES[it.type][2];
      label.placeholder = TYPES[it.type][0];
      vf.firstChild.textContent = TYPES[it.type][1];
      mf.hidden = it.type !== 'wa';
      var x = target(it, state);
      err.textContent = x && x.error ? x.error : '';
      value.setAttribute('aria-invalid', x && x.error ? 'true' : 'false');
    }
    type.addEventListener('change', function () { it.type = type.value; sync(); changed(); });
    label.addEventListener('input', function () { it.label = label.value; changed(); });
    value.addEventListener('input', function () { it.value = value.value; sync(); changed(); });
    msg.addEventListener('input', function () { it.msg = msg.value; changed(); });
    rule.addEventListener('change', function () { it.rule = rule.value; changed(); });
    li.appendChild(field(id + 't', 'Type de bouton', type));
    li.appendChild(field(id + 'l', 'Texte du bouton', label));
    li.appendChild(vf);
    li.appendChild(err);
    li.appendChild(mf);
    li.appendChild(field(id + 'r', 'Quand l\'afficher', rule));
    sync();
    return li;
  }
  function list() {
    var ul = $('kb-items');
    ul.textContent = '';
    state.items.forEach(function (it, i) { ul.appendChild(itemNode(it, i)); });
  }
  $('kb-items').addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var i = +b.getAttribute('data-i'), act = b.getAttribute('data-act'), a = state.items;
    if (act === 'del') {
      a.splice(i, 1);
      say('Bouton ' + (i + 1) + ' supprimé');
    } else {
      var j = act === 'up' ? i - 1 : i + 1;
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
      say('Le bouton est passé en position ' + (j + 1));
      i = j;
    }
    list(); changed();
    var next = $('kb-items').querySelector('[data-act="' + act + '"][data-i="' + Math.min(i, a.length - 1) + '"]:not(:disabled)') ||
      $('kb-items').querySelector('[data-i="' + Math.min(i, a.length - 1) + '"]:not(:disabled)') || $('kb-add');
    next.focus();
  });
  $('kb-add').addEventListener('click', function () {
    state.items.push({ type: 'link', label: '', value: '', msg: '', rule: '' });
    list(); changed(); used('add');
    var all = $('kb-items').querySelectorAll('select');
    all[all.length - 2].focus();
  });

  var FIELDS = { 'kb-name': 'name', 'kb-bio': 'bio', 'kb-theme': 'theme', 'kb-lang': 'lang', 'kb-city': 'city', 'kb-before': 'before', 'kb-after': 'after', 'kb-cdtitle': 'cdTitle', 'kb-cdat': 'cdAt' };
  Object.keys(THEMES).forEach(function (k) { $('kb-theme').appendChild(el('option', { value: k }, THEMES[k][0])); });
  Object.keys(CITIES).forEach(function (k) { $('kb-city').appendChild(el('option', { value: k }, CITIES[k][2])); });
  DAYS.forEach(function (d, i) {
    var row = el('div', { class: 'kb-day' });
    row.appendChild(el('span', {}, d));
    [0, 1].forEach(function (k) {
      var inp = el('input', { type: 'time', 'data-day': i, 'data-k': k, 'aria-label': 'Jour : ' + d + (k ? ', heure de fermeture' : ', heure d\'ouverture') });
      inp.addEventListener('input', function () { state.hours[i][k] = inp.value; changed(); });
      row.appendChild(inp);
    });
    $('kb-hours').appendChild(row);
  });
  Object.keys(FIELDS).forEach(function (id) {
    $(id).addEventListener('input', function () {
      var k = FIELDS[id];
      state[k] = k === 'before' || k === 'after' ? Math.min(90, Math.max(0, parseInt($(id).value, 10) || 0)) : $(id).value;
      changed();
    });
  });
  $('kb-credit').addEventListener('change', function () { state.credit = $('kb-credit').checked; changed(); });

  function fill() {
    Object.keys(FIELDS).forEach(function (id) { $(id).value = state[FIELDS[id]]; });
    $('kb-credit').checked = state.credit;
    [].forEach.call($('kb-hours').querySelectorAll('input'), function (i) { i.value = state.hours[i.getAttribute('data-day')][i.getAttribute('data-k')]; });
    $('kb-img-del').hidden = !state.img;
    list(); render();
  }

  $('kb-img').addEventListener('change', function () {
    var f = $('kb-img').files[0];
    if (!f) return;
    var url = URL.createObjectURL(f), im = new Image();
    im.onload = function () {
      var c = document.createElement('canvas'), side = Math.min(im.naturalWidth, im.naturalHeight), out = Math.min(256, side);
      c.width = c.height = out;
      var g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, out, out);
      g.drawImage(im, (im.naturalWidth - side) / 2, (im.naturalHeight - side) / 2, side, side, 0, 0, out, out);
      state.img = c.toDataURL('image/jpeg', 0.85);
      URL.revokeObjectURL(url);
      $('kb-img-del').hidden = false;
      changed(); say('Image ajoutée');
    };
    im.onerror = function () { URL.revokeObjectURL(url); say('Nous n\'avons pas pu lire l\'image. Essayez un fichier JPG ou PNG.'); };
    im.src = url;
  });
  $('kb-img-del').addEventListener('click', function () { state.img = ''; $('kb-img').value = ''; $('kb-img-del').hidden = true; changed(); $('kb-img').focus(); });

  function download(name, text, type) {
    var a = el('a', { href: URL.createObjectURL(new Blob([text], { type: type })), download: name });
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  $('kb-download').addEventListener('click', function () {
    var bad = 0, good = 0;
    state.items.forEach(function (it) { var x = target(it, state); if (x && x.error) bad++; else if (x) good++; });
    if (!good) { say('Il n\'y a encore aucun bouton valide. Remplissez au moins un bouton.'); return; }
    if (bad) { say('Il y a ' + bad + ' boutons comportent des erreurs. Corrigez-les ou supprimez-les, puis téléchargez.'); return; }
    download('index.html', buildPage(state, false), 'text/html;charset=utf-8');
    say('Le fichier index.html a été téléchargé. Publiez-le maintenant en suivant les étapes ci-dessous.');
    used('download');
  });
  $('kb-export').addEventListener('click', function () {
    download('kishur-babio.json', JSON.stringify(state, null, 1), 'application/json');
    say('Le fichier de sauvegarde a été téléchargé.');
    used('export');
  });
  $('kb-import').addEventListener('change', function () {
    var f = $('kb-import').files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      var s = null;
      try { s = clean(JSON.parse(r.result)); } catch (e) {}
      $('kb-import').value = '';
      if (!s) { say('Ce fichier n\'est pas une sauvegarde de cet outil.'); return; }
      state = s; save(); fill(); say('Sauvegarde chargée.'); used('import');
    };
    r.readAsText(f);
  });
  function reset(s, msg) {
    if (!window.confirm('Effacer ce qui figure actuellement dans le formulaire ? Vous pouvez d\'abord télécharger un fichier de sauvegarde.')) return;
    state = s; $('kb-img').value = ''; save(); fill(); say(msg);
  }
  $('kb-new').addEventListener('click', function () { reset(empty(), 'Le formulaire est vide. Vous pouvez commencer.'); });
  $('kb-example').addEventListener('click', function () { reset(example(), 'L\'exemple est de retour.'); });

  $('kb-qr-make').addEventListener('click', function () {
    var url = https($('kb-url').value), box = $('kb-qr');
    box.textContent = '';
    $('kb-qr-save').hidden = true;
    if (!url) { say('Collez ici l\'adresse complète de la page publiée, commençant par https.'); return; }
    if (!window.QRCode) { say('Le composant QR ne s\'est pas chargé. Actualisez la page et réessayez.'); return; }
    try {
      new window.QRCode(box, { text: url, width: 240, height: 240, correctLevel: window.QRCode.CorrectLevel.M });
    } catch (e) { box.textContent = ''; say('L\'adresse est trop longue pour un code QR.'); return; }
    $('kb-qr-save').hidden = false;
    say('Le code QR est prêt.');
    used('qr');
  });
  $('kb-qr-save').addEventListener('click', function () {
    var src = $('kb-qr').querySelector('canvas');
    if (!src) return;
    var c = document.createElement('canvas');
    c.width = src.width + 48; c.height = src.height + 48;
    var g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(src, 24, 24);
    var a = el('a', { href: c.toDataURL('image/png'), download: 'qr.png' });
    document.body.appendChild(a); a.click(); a.remove();
  });

  fill();
})();
