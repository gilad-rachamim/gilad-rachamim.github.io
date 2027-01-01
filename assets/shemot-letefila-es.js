// רשימת שמות לתפילה: קהילתית, בקישור. השרת: tools/tehillim-worker (נתיבי /l)
(function () {
  'use strict';
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = local ? 'http://localhost:8788' : 'https://kodesh-tehillim.gilad4049.workers.dev';
  var PAGE = location.origin + location.pathname;
  var CATS = { refua: 'Recuperación completa', yoledet: 'Por las mujeres que dan a luz', zivug: 'Encontrar pareja', hatzlacha: 'Éxito', niftar: 'Elevación del alma' };
  var $ = function (i) { return document.getElementById(i); };
  function ls(k, v) {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem(k));
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) { return null; }
  }
  var q = new URLSearchParams(location.search);
  var ID = (q.get('l') || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  var HOME = !ID, KLALI = 'klali000';
  if (HOME) ID = KLALI; // הדף הראשי הוא הלוח הכללי: נכנסים ומוסיפים שם
  var hashA = (location.hash.match(/a=([a-z0-9]+)/) || [])[1];
  var admins = ls('shemot-adm') || {};
  if (ID && hashA) {
    admins[ID] = hashA; ls('shemot-adm', admins);
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  }
  var ADM = admins[ID] || '';
  var TOK = ls('shemot-tok');
  if (!TOK) { TOK = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); ls('shemot-tok', TOK); }
  var S = null, CAT = 'all';
  // קישור של רשימה לא אמור להופיע בגוגל
  function noindex() { var m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m); }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function err(id, msg) { var e = $(id); e.textContent = msg || ''; e.hidden = !msg; }
  function call(path, body) {
    var c = new AbortController(), timer = setTimeout(function () { c.abort(); }, 15000);
    return fetch(API + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: c.signal } : { signal: c.signal })
      .then(function (r) { return r.json(); })
      .then(function (d) { clearTimeout(timer); if (d.error) throw new Error(d.error); return d; },
        function () { clearTimeout(timer); throw new Error('No se puede conectar con el servidor. Revise su conexión de red e intente de nuevo.'); });
  }

  // ---------- פתיחת רשימה ----------
  function initNew() {
    var mine = ls('shemot-lists') || [];
    if (mine.length) {
      $('sh-mine').hidden = false;
      mine.forEach(function (x) {
        var li = el('li'), a = el('a', 'gold', x.n);
        a.href = PAGE + '?l=' + x.id; li.appendChild(a); $('sh-mine-list').appendChild(li);
      });
    }
    $('sh-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var n = $('sh-title').value.trim();
      if (!n) return err('sh-err', 'Ingrese el nombre de la lista');
      $('sh-create').disabled = true; err('sh-err');
      call('/l', { n: n }).then(function (d) {
        mine.unshift({ id: d.id, n: n }); ls('shemot-lists', mine.slice(0, 20));
        admins[d.id] = d.a; ls('shemot-adm', admins);
        location.href = PAGE + '?l=' + d.id;
      }).catch(function (e) { $('sh-create').disabled = false; err('sh-err', e.message); });
    });
  }

  // ---------- הרשימה ----------
  function full(x) { return x.n + (x.par ? ' ' + x.bb + ' ' + x.par : ''); }
  // הרך הנולד: עוד אין שם? "תינוק בן רחל" / "תינוקת בת רחל"
  function baby(x) {
    if (x.c !== 'yoledet' || !x.bg) return '';
    var rel = x.bg === 'Gemelos' ? 'Mi hijo' : x.bg;
    var name = x.bn || (x.bg === 'Hijo' ? 'Niño' : x.bg === 'Hija' ? 'Niña' : 'Gemelos');
    return name + ' ' + rel + ' ' + (x.par ? x.n : 'La nueva madre');
  }
  function born(x) {
    if (!x.bd) return '';
    var d = new Date(x.bd + 'T12:00:00');
    if (x.eve) d.setDate(d.getDate() + 1);
    try {
      var p = {};
      new Intl.DateTimeFormat('he-IL-u-ca-hebrew', { day: 'numeric', month: 'long' }).formatToParts(d).forEach(function (a) { p[a.type] = a.value; });
      var g = num(+p.day);
      return 'Dio a luz el ' + (g.length > 1 ? g.slice(0, -1) + '״' + g.slice(-1) : g + '׳') + ' a las ' + p.month;
    } catch (e) { return ''; }
  }
  function iso(daysAgo) {
    var d = new Date(); d.setDate(d.getDate() - daysAgo);
    return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  }
  function yoledetFields() {
    var on = $('sh-c').value === 'yoledet';
    $('sh-yb').hidden = !on;
    document.querySelector('label[for="sh-n"]').textContent = on ? 'Nombre de la madre' : 'Nombre';
    if (on && !$('sh-bd').value) $('sh-bd').value = iso(0);
    if (on) $('sh-bb').value = 'Hija';
    $('sh-bd').max = iso(0); $('sh-bd').min = iso(29);
  }
  function live(cat) { return S.names.filter(function (x) { return !x.old && (cat === 'all' || x.c === cat); }); }
  function act(path, body) {
    body.t = TOK; if (ADM) body.a = ADM;
    return call('/l/' + ID + '/' + path, body).then(function (d) { err('sh-list-err'); if (d.s) { S = d.s; draw(); } return d; })
      .catch(function (e) { err('sh-list-err', e.message); throw e; });
  }
  function small(text, fn) {
    var b = el('button', 'sh-mini', text); b.type = 'button';
    b.addEventListener('click', fn); return b;
  }
  function row(x) {
    var li = el('li'), name = el('span', 'sh-name', full(x));
    if (x.perm) name.appendChild(el('small', '', ' · Permanente'));
    if (born(x)) name.appendChild(el('small', '', ' · ' + born(x)));
    if (baby(x)) name.appendChild(el('span', 'sh-baby', baby(x)));
    li.appendChild(name);
    var tools = el('span', 'sh-tools');
    if (x.old) tools.appendChild(small('Renovar por 30 días', function () { act('renew', { k: x.k }).catch(function () {}); }));
    if (ADM && x.c !== 'niftar') tools.appendChild(small(x.perm ? 'Quitar estado permanente' : 'Permanente', function () { act('admin', { op: 'perm', k: x.k }).catch(function () {}); }));
    if (ADM || x.mine) tools.appendChild(small('Quitar', function () {
      if (confirm('Eliminar ' + full(x) + ' de la lista?')) act('del', { k: x.k }).catch(function () {});
    }));
    if (ID === KLALI && !ADM && !x.mine) tools.appendChild(small('Reportar', function () {
      if (confirm('Reportar que el nombre ' + full(x) + ' no le corresponde?')) act('report', { k: x.k }).then(function () { alert('Gracias, su reporte fue recibido.'); }).catch(function () {});
    }));
    if (ADM && x.rep) {
      name.appendChild(el('small', 'sh-err', ' · Reportado ' + x.rep));
      tools.appendChild(small('El nombre está bien', function () { act('admin', { op: 'restore', k: x.k }).catch(function () {}); }));
    }
    li.appendChild(tools);
    return li;
  }
  function draw() {
    $('sh-h').textContent = ID === KLALI ? 'Tablero general de oración' : S.n;
    var box = $('sh-names'); box.textContent = '';
    $('sh-count').hidden = false;
    $('sh-count-n').textContent = live('all').length;
    var chips = $('sh-count-cats'); chips.textContent = '';
    Object.keys(CATS).forEach(function (c) {
      if (live(c).length) chips.appendChild(el('span', '', CATS[c] + ': ' + live(c).length));
    });
    var all = S.all;
    $('sh-count-all').hidden = !all || !all.names;
    if (all) $('sh-count-all').textContent = 'Total en todo el proyecto: ' + many(all.names, 'Un nombre', 'Shemot') + ' a las ' + (all.lists === 1 ? 'Una lista' : '-' + all.lists + ' listas') +
      (all.read ? ' · ' + many(all.read, 'Un capítulo de Salmos', 'Capítulos de Salmos') : '') + (all.books ? ' · ' + many(all.books, 'Un libro completo', 'libros completos') : '');
    Object.keys(CATS).forEach(function (c) {
      var list = live(c);
      if (!list.length || (CAT !== 'all' && CAT !== c)) return;
      box.appendChild(el('h3', '', CATS[c] + ' (' + list.length + ')'));
      var ul = el('ul', 'sh-ul'); list.forEach(function (x) { ul.appendChild(row(x)); }); box.appendChild(ul);
    });
    if (!box.firstChild) box.appendChild(el('p', 'sh-empty', 'Todavía no hay nombres. Agregue el primero.'));
    var old = S.names.filter(function (x) { return x.old; });
    $('sh-old').hidden = !old.length;
    $('sh-old-ul').textContent = '';
    old.forEach(function (x) { $('sh-old-ul').appendChild(row(x)); });
    var link = API + '/lj/' + ID;
    $('sh-wa').href = 'https://wa.me/?text=' + encodeURIComponent('Nombres para la oración – ' + S.n + '. Entre, ore y agregue un nombre:\n' + link);
    $('sh-link').setAttribute('data-link', link);
    $('sh-siyum').hidden = !S.sid;
    if (S.sid) $('sh-siyum').href = '/kodesh/tehillim/?s=' + S.sid;
    drawTh();
    $('sh-admin').hidden = !ADM;
    $('sh-del').hidden = ID === KLALI;
    $('sh-consent-w').hidden = ID !== KLALI;
  }
  function copy(text, btn) {
    var was = btn.textContent;
    var done = function () { btn.textContent = 'Copiado ✓'; setTimeout(function () { btn.textContent = was; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { prompt('Copiar:', text); });
    else prompt('Copiar:', text);
  }
  function load() {
    return call('/l/' + ID + '?t=' + TOK + (ADM ? '&a=' + ADM : '')).then(function (d) { S = d; err('sh-list-err'); draw(); })
      .catch(function (e) { if (!S) $('sh-h').textContent = 'No se pudo cargar la lista'; err('sh-list-err', e.message); });
  }
  function initView() {
    if (!HOME) { noindex(); $('sh-new').hidden = true; }
    $('sh-view').hidden = false;
    if (ID === KLALI) { $('sh-view').classList.add('sh-grand'); $('sh-verse').hidden = false; }
    document.querySelector('[data-newlist]').addEventListener('click', function (ev) {
      if (!HOME) { ev.preventDefault(); location.href = PAGE; }
    });
    $('sh-th-take').addEventListener('click', take);
    $('sh-c').addEventListener('change', yoledetFields);
    yoledetFields();
    $('sh-th-mine').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-r]'); if (b) open({ r: +b.getAttribute('data-r'), i: +b.getAttribute('data-i') });
    });
    $('sh-add').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var n = $('sh-n').value.trim();
      if (!n) return err('sh-add-err', 'Ingrese un nombre');
      if (!$('sh-par').value.trim()) return err('sh-add-err', 'Ingrese el nombre de la madre. ¿No lo sabe? Ingrese Eva');
      if (ID === KLALI && !$('sh-consent').checked) return err('sh-add-err', 'Marque la casilla para confirmar que tiene permiso para agregar el nombre');
      err('sh-add-err'); $('sh-add-go').disabled = true;
      var data = { n: n, par: $('sh-par').value.trim(), bb: $('sh-bb').value, c: $('sh-c').value };
      if (data.c === 'yoledet') {
        data.bd = $('sh-bd').value; data.eve = $('sh-eve').checked ? 1 : 0;
        data.bg = $('sh-bg').value; data.bn = $('sh-bn').value.trim();
      }
      act('add', data).then(function () {
        $('sh-n').value = ''; $('sh-par').value = ''; $('sh-bn').value = ''; $('sh-bd').value = ''; $('sh-eve').checked = false;
        yoledetFields();
      }).catch(function (e) { err('sh-add-err', e.message); }).then(function () { $('sh-add-go').disabled = false; });
    });
    $('sh-filter').addEventListener('change', function () { CAT = this.value; if (S) draw(); });
    $('sh-big').addEventListener('click', function () {
      var on = $('sh-view').classList.toggle('sh-pray');
      this.textContent = on ? 'Volver a la vista normal' : 'Vista de oración en letra grande';
    });
    $('sh-copy').addEventListener('click', function () {
      if (!S) return;
      var text = Object.keys(CATS).filter(function (c) { return live(c).length && (CAT === 'all' || CAT === c); })
        .map(function (c) { return CATS[c] + ':\n' + live(c).map(function (x) { return full(x) + (baby(x) ? '\n' + baby(x) : ''); }).join('\n'); }).join('\n\n');
      copy(text, this);
    });
    $('sh-link').addEventListener('click', function () { copy(this.getAttribute('data-link'), this); });
    $('sh-adm-link').addEventListener('click', function () { copy(PAGE + '?l=' + ID + '#a=' + ADM, this); });
    $('sh-del').addEventListener('click', function () {
      if (!confirm('¿Eliminar toda la lista? Esto no se puede deshacer.')) return;
      act('admin', { op: 'delete' }).then(function () { location.href = PAGE; }).catch(function () {});
    });
    load();
    document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
  }

  // ---------- תהילים בלי סוף ----------
  var reading = null;
  function many(n, one, more) { return n === 1 ? one : n + ' ' + more; }
  function num(n) { return window.TehillimText.num(n); }
  // 151 יחידות: פרק קי"ט בשניים
  function unit(i) {
    if (i === 118) return { name: 'Capítulo 119 (1–96)', ref: 'Psalms.119.1-96' };
    if (i === 119) return { name: 'Capítulo 119 (97–176)', ref: 'Psalms.119.97-176' };
    var c = i < 118 ? i + 1 : i;
    return { name: 'Capítulo ' + num(c), ref: 'Psalms.' + c };
  }
  function drawTh() {
    var t = S.th;
    $('sh-th').hidden = !t;
    if (!t) return;
    $('sh-th-books').textContent = t.books;
    $('sh-th-read').textContent = t.read;
    var bar = $('sh-th-bar');
    bar.querySelector('.d').style.width = (t.done / t.n * 100) + '%';
    bar.querySelector('.t').style.width = (t.taken / t.n * 100) + '%';
    $('sh-th-prog').textContent = 'En el libro actual: ' + t.done + ' de ' + t.n + ' leídos' + (t.taken ? ', otros ' + t.taken + ' tomados' : '') + '.';
    var box = $('sh-th-mine'); box.textContent = '';
    if (t.mine.length) {
      box.appendChild(el('p', '', 'Los capítulos que tomó y que están pendientes:'));
      t.mine.forEach(function (m) {
        var b = el('button', 'sh-mini', unit(m.i).name); b.type = 'button';
        b.setAttribute('data-r', m.r); b.setAttribute('data-i', m.i); box.appendChild(b);
      });
    }
  }
  function take() {
    var btn = $('sh-th-take'); btn.disabled = true; err('sh-th-err');
    act('take', {}).then(function (d) { if (d.got) open(d.got); })
      .catch(function (e) { err('sh-th-err', e.message); }).then(function () { btn.disabled = false; });
  }
  function open(u) {
    reading = u;
    var box = $('sh-th-reader'), info = unit(u.i);
    box.hidden = false; box.textContent = '';
    var h = el('h4', '', 'Salmos ' + info.name); h.tabIndex = -1; box.appendChild(h);
    var text = el('div', 'sh-psalm', ''); text.appendChild(el('p', '', 'Cargando…')); box.appendChild(text);
    var nav = el('div', 'sh-rnav');
    var ok = el('button', 'btn btn-gold btn-block sh-big-btn', 'Lo leí ✓'); ok.type = 'button';
    var back = small('No llegaré a leerlo, devolver el capítulo', function () {
      act('free', { r: u.r, i: u.i }).then(function () { box.hidden = true; reading = null; }).catch(function (e) { err('sh-th-err', e.message); });
    });
    ok.addEventListener('click', function () {
      ok.disabled = true; err('sh-th-err');
      act('read', { r: u.r, i: u.i }).then(function () {
        if (window.toolUsed) window.toolUsed('shemot_letefila', { how: 'psalm_read' });
        nav.textContent = '';
        nav.appendChild(el('p', 'sh-thanks', '¡Tizku l\'mitzvot! El capítulo se contó por el mérito de todos los nombres.'));
        var more = el('button', 'btn btn-gold btn-block sh-big-btn', 'Tomar otro capítulo'); more.type = 'button';
        more.addEventListener('click', take); nav.appendChild(more);
      }).catch(function (e) { ok.disabled = false; err('sh-th-err', e.message); });
    });
    nav.appendChild(ok); nav.appendChild(back); box.appendChild(nav);
    h.focus({ preventScroll: true }); box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.TehillimText.load(info.ref).then(function (vs) {
      if (reading !== u) return;
      text.textContent = '';
      if (!vs) {
        var again = small('No se cargó el texto. Intente de nuevo', function () { open(u); }); text.appendChild(again); return;
      }
      vs.forEach(function (v) { var p = el('p'); p.appendChild(el('sup', '', num(v.v))); p.appendChild(document.createTextNode(' ' + v.t)); text.appendChild(p); });
    });
  }

  initView();
  if (HOME) initNew();
})();
