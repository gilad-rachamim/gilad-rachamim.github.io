// אילן יוחסין ועץ משפחה בחינם: הכול נשמר במכשיר בלבד (IndexedDB). בלי שרת, בלי הרשמה, בלי תקרת אנשים.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var L = window.YochasinLuach, G = window.YochasinGedcom;
  var db = empty(), focus = '', editing = '', editRel = null, demo = false;

  function empty() { return { v: 1, people: {}, families: {}, extra: [] }; }
  function uid(p) { var i = 1; while ((p === 'I' ? db.people : db.families)[p + i]) i++; return p + i; }
  function ids() { return Object.keys(db.people); }
  function newDate() { return { g: '', raw: '', afterSunset: false, place: '' }; }
  function newPerson() {
    return { id: uid('I'), first: '', last: '', maiden: '', sex: '', birth: newDate(), death: newDate(), dead: false, notes: '', extra: [] };
  }
  function name(p) { return (p.first + ' ' + p.last).trim() || 'Sans nom'; }
  function el(tag, attrs, text) {
    var e = document.createElement(tag), k;
    for (k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- קשרים ---------- */
  function famList() { return Object.keys(db.families).map(function (k) { return db.families[k]; }); }
  function parentFam(id) { return famList().filter(function (f) { return f.children.indexOf(id) >= 0; })[0]; }
  function ownFams(id) { return famList().filter(function (f) { return f.husb === id || f.wife === id; }); }
  function spouses(id) {
    return ownFams(id).map(function (f) { return f.husb === id ? f.wife : f.husb; }).filter(function (x) { return x && db.people[x]; });
  }
  function kids(id) {
    var out = [];
    ownFams(id).forEach(function (f) { f.children.forEach(function (c) { if (db.people[c] && out.indexOf(c) < 0) out.push(c); }); });
    return out;
  }
  function parents(id) {
    var f = parentFam(id);
    return f ? [f.husb, f.wife].filter(function (x) { return x && db.people[x]; }) : [];
  }
  function newFam() { var f = { id: uid('F'), husb: '', wife: '', children: [], marr: { g: '', raw: '', place: '' }, extra: [] }; db.families[f.id] = f; return f; }
  function slot(f, p) {
    var s = p.sex === 'f' ? 'wife' : 'husb';
    if (f[s] && f[s] !== p.id) s = s === 'wife' ? 'husb' : 'wife';
    f[s] = p.id;
  }
  // rel: {type:'father'|'mother'|'spouse'|'child'|'sibling', of:id}
  function link(p, rel) {
    var base = db.people[rel.of], f;
    if (!base) return;
    if (rel.type === 'father' || rel.type === 'mother') {
      f = parentFam(base.id) || newFam();
      if (f.children.indexOf(base.id) < 0) f.children.push(base.id);
      slot(f, p);
    } else if (rel.type === 'sibling') {
      f = parentFam(base.id);
      if (!f) { f = newFam(); f.children.push(base.id); }
      f.children.push(p.id);
    } else if (rel.type === 'spouse') {
      f = ownFams(base.id).filter(function (x) { return !x.husb || !x.wife; })[0] || newFam();
      slot(f, base); slot(f, p);
    } else if (rel.type === 'child') {
      f = ownFams(base.id)[0];
      if (!f) { f = newFam(); slot(f, base); }
      f.children.push(p.id);
    }
  }
  function remove(id) {
    delete db.people[id];
    famList().forEach(function (f) {
      if (f.husb === id) f.husb = '';
      if (f.wife === id) f.wife = '';
      f.children = f.children.filter(function (c) { return c !== id; });
      if (f.children.length + (f.husb ? 1 : 0) + (f.wife ? 1 : 0) < 2) delete db.families[f.id];
    });
    if (focus === id) focus = ids()[0] || '';
  }

  /* ---------- שמירה ---------- */
  var idb = null;
  function openDb() {
    return new Promise(function (ok) {
      if (!window.indexedDB) return ok(null);
      var r = indexedDB.open('yochasin', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('s'); };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function () { ok(null); };
    });
  }
  function load() {
    return openDb().then(function (d) {
      idb = d;
      if (!d) return;
      return new Promise(function (ok) {
        var r = d.transaction('s').objectStore('s').get('db');
        r.onsuccess = function () { if (r.result && r.result.people) db = r.result; ok(); };
        r.onerror = function () { ok(); };
      });
    });
  }
  function save() {
    if (demo) return;
    if (!idb) return status('Votre navigateur ne permet pas d\'enregistrer ici. Téléchargez une sauvegarde avant de fermer.');
    var t = idb.transaction('s', 'readwrite');
    t.objectStore('s').put(db, 'db');
    t.onerror = function () { status('L\'enregistrement a échoué. Téléchargez une sauvegarde.'); };
    if (navigator.storage && navigator.storage.persist && ids().length > 2) navigator.storage.persist();
  }
  function status(s) { $('yo-status').textContent = s; }

  /* ---------- תאריכים ---------- */
  function full(g) { return /^\d{4}-\d\d-\d\d$/.test(g || ''); }
  function loazi(g) {
    if (!g) return '';
    var a = g.split('-');
    return a.length === 3 ? (+a[2]) + '.' + (+a[1]) + '.' + a[0] : a.length === 2 ? (+a[1]) + '.' + a[0] : a[0];
  }
  function when(d) {
    if (!d.g) return d.raw || '';
    var s = loazi(d.g);
    if (full(d.g) && L) s = L.format(L.toHebrew(d.g, d.afterSunset)) + ' (' + s + ')';
    return s;
  }
  function years(p) {
    var b = (p.birth.g || '').slice(0, 4), d = (p.death.g || '').slice(0, 4);
    if (p.dead || d) return (b || '?') + '–' + (d || '?');
    return b ? 'n. ' + b : '';
  }

  /* ---------- ציור העץ ---------- */
  var NW = 150, NH = 58, GX = 14, GY = 46, NS = 'http://www.w3.org/2000/svg';
  function downTree(id, depth, seen) {
    seen[id] = 1;
    var n = { id: id, sp: spouses(id).slice(0, 3), kids: [] };
    if (depth > 0) kids(id).forEach(function (c) { if (!seen[c]) n.kids.push(downTree(c, depth - 1, seen)); });
    n.own = (1 + n.sp.length) * (NW + 4);
    var sum = n.kids.reduce(function (a, k) { return a + k.w + GX; }, -GX);
    n.kw = Math.max(sum, 0);
    n.w = Math.max(n.own, n.kw);
    return n;
  }
  function upTree(id, depth, seen) {
    var n = { id: id, up: [] };
    if (depth > 0) parents(id).forEach(function (p) { if (!seen[p]) { seen[p] = 1; n.up.push(upTree(p, depth - 1, seen)); } });
    var sum = n.up.reduce(function (a, k) { return a + k.w + GX; }, -GX);
    n.kw = Math.max(sum, 0);
    n.w = Math.max(NW, n.kw);
    return n;
  }
  function draw() {
    var box = $('yo-tree');
    box.textContent = '';
    if (!db.people[focus]) focus = ids()[0] || '';
    if (!focus) return;
    var depth = +$('yo-depth').value, seen = {}, nodes = [], lines = [];
    var down = downTree(focus, depth, seen), up = upTree(focus, depth, seen);
    // ימין לשמאל: בן הזוג משמאל לאדם, הילד הבכור מימין
    function placeDown(n, cx, y) {
      var x = cx + n.own / 2 - NW - 2, me = x + NW / 2;
      nodes.push({ id: n.id, x: x, y: y });
      n.sp.forEach(function (s, i) {
        var sx = x - (i + 1) * (NW + 4);
        nodes.push({ id: s, x: sx, y: y, sp: true });
        lines.push('M' + (sx + NW) + ' ' + (y + NH / 2) + 'h4');
      });
      var cur = cx + n.kw / 2;
      n.kids.forEach(function (k) {
        var kc = cur - k.w / 2, kx = kc + k.own / 2 - 2 - NW / 2;
        lines.push('M' + me + ' ' + (y + NH) + 'V' + (y + NH + GY / 2) + 'H' + kx + 'V' + (y + NH + GY));
        placeDown(k, kc, y + NH + GY);
        cur -= k.w + GX;
      });
      return me;
    }
    function placeUp(n, cx, y) {
      var cur = cx + n.kw / 2;
      n.up.forEach(function (p) {
        var pc = cur - p.w / 2;
        nodes.push({ id: p.id, x: pc - NW / 2, y: y - NH - GY });
        lines.push('M' + pc + ' ' + (y - GY) + 'V' + (y - GY / 2) + 'H' + n.mx + 'V' + y);
        p.mx = pc;
        placeUp(p, pc, y - NH - GY);
        cur -= p.w + GX;
      });
    }
    up.mx = placeDown(down, 0, 0);
    placeUp(up, up.mx, 0);
    var xs = nodes.map(function (n) { return n.x; }), ys = nodes.map(function (n) { return n.y; });
    var minX = Math.min.apply(null, xs) - 10, minY = Math.min.apply(null, ys) - 10;
    var W = Math.max.apply(null, xs) + NW + 10 - minX, H = Math.max.apply(null, ys) + NH + 10 - minY;
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', minX + ' ' + minY + ' ' + W + ' ' + H);
    svg.setAttribute('width', W); svg.setAttribute('height', H);
    svg.setAttribute('direction', 'rtl');
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', 'Arbre généalogique de ' + name(db.people[focus]));
    function add(tag, a, parent, text) {
      var e = document.createElementNS(NS, tag), k;
      for (k in a) e.setAttribute(k, a[k]);
      if (text != null) e.textContent = text;
      (parent || svg).appendChild(e);
      return e;
    }
    add('path', { d: lines.join(''), 'class': 'yo-ln' });
    nodes.forEach(function (n) {
      var p = db.people[n.id];
      var g = add('g', {
        'class': 'yo-nd ' + (p.sex === 'f' ? 'f' : p.sex === 'm' ? 'm' : '') + (n.id === focus ? ' on' : ''),
        tabindex: '0', role: 'button', 'data-id': n.id, 'aria-label': name(p) + ' ' + years(p)
      });
      add('rect', { x: n.x, y: n.y, width: NW, height: NH, rx: 10 }, g);
      var nm = name(p);
      add('text', { x: n.x + NW / 2, y: n.y + 25, 'text-anchor': 'middle', 'class': 'yo-nm' }, g, nm.length > 20 ? nm.slice(0, 19) + '…' : nm);
      add('text', { x: n.x + NW / 2, y: n.y + 45, 'text-anchor': 'middle', 'class': 'yo-yr' }, g, years(p));
    });
    box.appendChild(svg);
    var on = nodes.filter(function (n) { return n.id === focus; })[0];
    box.scrollLeft = 0;
    var r = box.getBoundingClientRect(), t = svg.querySelector('.on rect').getBoundingClientRect();
    if (on) box.scrollLeft += t.left + t.width / 2 - (r.left + r.width / 2);
  }

  /* ---------- כרטיס האדם ---------- */
  function card() {
    var c = $('yo-card');
    c.textContent = '';
    var p = db.people[focus];
    c.hidden = !p;
    if (!p) return;
    c.appendChild(el('h2', {}, name(p) + (p.maiden ? ' (née ' + p.maiden + ')' : '')));
    if (when(p.birth) || p.birth.place) c.appendChild(el('p', {}, (p.sex === 'f' ? 'Né(e) : ' : 'Né(e) : ') + [when(p.birth), p.birth.place].filter(Boolean).join(', ')));
    if (p.dead) c.appendChild(el('p', {}, 'Décédé(e) : ' + [when(p.death), p.death.place].filter(Boolean).join(', ')));
    if (p.notes) c.appendChild(el('p', { 'class': 'yo-notes' }, p.notes));
    var row = el('div', { 'class': 'tools' });
    [['edit', 'Modifier'], ['father', '+ Père'], ['mother', '+ Mère'], ['spouse', '+ Conjoint'], ['child', '+ Enfant'], ['sibling', '+ Frère/sœur']].forEach(function (a) {
      var has = parents(focus).map(function (x) { return db.people[x].sex; });
      if ((a[0] === 'father' && has.indexOf('m') >= 0) || (a[0] === 'mother' && has.indexOf('f') >= 0)) return;
      if ((a[0] === 'father' || a[0] === 'mother') && has.length > 1) return;
      row.appendChild(el('button', { type: 'button', 'class': 'btn btn-sm ' + (a[0] === 'edit' ? 'btn-gold' : 'btn-line'), 'data-a': a[0] }, a[1]));
    });
    c.appendChild(row);
  }

  /* ---------- אזכרות וימי הולדת ---------- */
  function events() {
    var out = [];
    ids().forEach(function (i) {
      var p = db.people[i];
      if (p.dead && full(p.death.g)) out.push({ name: name(p), iso: p.death.g, afterSunset: p.death.afterSunset, type: 'death' });
      if (!p.dead && full(p.birth.g)) out.push({ name: name(p), iso: p.birth.g, afterSunset: p.birth.afterSunset, type: 'birth' });
    });
    return out;
  }
  function today() { var d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function upcoming() {
    var box = $('yo-up');
    box.textContent = '';
    var list = L ? L.upcoming(events(), today(), +$('yo-days').value, { minhag: $('yo-minhag').value }) : [];
    if (!list.length) { box.appendChild(el('li', {}, 'Aucun yahrzeit ni anniversaire dans cette période. Ajoutez des dates complètes aux personnes et elles apparaîtront ici automatiquement.')); return; }
    list.forEach(function (e) {
      var li = el('li', {}, (e.type === 'death' ? '🕯️ Yahrzeit : ' : '🎂 Anniversaire : ') + e.name + ' · ' + e.hebrew + ' (' + loazi(e.iso) + ')' + (e.years ? ' · ' + e.years + ' ans' : ''));
      if (e.note) li.appendChild(el('small', {}, ' ' + e.note));
      box.appendChild(li);
    });
  }

  /* ---------- רשימה וחיפוש ---------- */
  function list() {
    var q = $('yo-q').value.trim(), box = $('yo-list'), all = ids();
    box.textContent = '';
    var hit = all.filter(function (i) { var p = db.people[i]; return !q || (name(p) + ' ' + p.maiden).indexOf(q) >= 0; });
    hit.slice(0, 60).forEach(function (i) {
      box.appendChild(el('button', { type: 'button', 'class': 'chip', 'data-id': i }, name(db.people[i])));
    });
    $('yo-count').textContent = all.length + ' personnes dans l\'arbre' + (hit.length > 60 ? ' · 60 affichées, recherchez par nom' : '');
  }

  function render() {
    var has = ids().length > 0;
    $('yo-empty').hidden = has;
    $('yo-app').hidden = !has;
    $('yo-demo').hidden = !demo;
    if (!has) return;
    draw(); card(); list(); upcoming();
  }

  /* ---------- טופס ---------- */
  function openForm(id, rel) {
    editing = id; editRel = rel;
    var p = id ? db.people[id] : null, f = $('yo-form');
    f.reset();
    var sex = rel && rel.type === 'father' ? 'm' : rel && rel.type === 'mother' ? 'f' : '';
    var last = rel && /child|sibling|father/.test(rel.type) ? db.people[rel.of].last : '';
    var v = p || { first: '', last: last, maiden: '', sex: sex, birth: newDate(), death: newDate(), dead: false, notes: '' };
    ['first', 'last', 'maiden', 'sex', 'notes'].forEach(function (k) { f.elements[k].value = v[k] || ''; });
    ['birth', 'death'].forEach(function (k) {
      var d = v[k];
      f.elements[k].value = full(d.g) ? d.g : '';
      f.elements[k + 'year'].value = full(d.g) ? '' : (d.g || '').slice(0, 4);
      f.elements[k + 'sun'].checked = !!d.afterSunset;
      f.elements[k + 'place'].value = d.place || '';
    });
    f.elements.dead.checked = !!v.dead;
    $('yo-death').hidden = !v.dead;
    $('yo-del').hidden = !id;
    $('yo-form-h').textContent = id ? 'Modifier ' + name(p) : rel ? 'Ajouter un proche de ' + name(db.people[rel.of]) : 'La première personne de l\'arbre';
    $('yo-dlg').showModal();
  }
  function submit(e) {
    e.preventDefault();
    var f = $('yo-form'), p = editing ? db.people[editing] : newPerson();
    ['first', 'last', 'maiden', 'sex', 'notes'].forEach(function (k) { p[k] = f.elements[k].value.trim(); });
    p.dead = f.elements.dead.checked;
    ['birth', 'death'].forEach(function (k) {
      var y = f.elements[k + 'year'].value.trim(), old = p[k];
      var g = f.elements[k].value || (/^\d{4}$/.test(y) ? y : '');
      // תאריך חלקי (שנה-חודש) שהגיע מקובץ לא נכנס לשדה התאריך: לא למחוק אותו בשמירה
      if (!g && /^\d{4}-\d\d$/.test(old.g || '')) g = old.g;
      var keep = !g && old.raw && !old.g;
      p[k] = Object.assign({}, old, { g: g, raw: keep ? old.raw : (g === old.g ? old.raw : ''), afterSunset: f.elements[k + 'sun'].checked, place: f.elements[k + 'place'].value.trim() });
    });
    if (!p.dead) p.death = newDate();
    if (!editing) {
      db.people[p.id] = p;
      if (editRel) link(p, editRel); else focus = p.id;
    }
    $('yo-dlg').close();
    save(); render();
  }

  /* ---------- קבצים ---------- */
  function download(text, fname, type) {
    var a = el('a', { href: URL.createObjectURL(new Blob([text], { type: type })), download: fname });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  function valid(d) { return d && d.people && d.families && typeof d.people === 'object'; }
  function importFile(file) {
    var r = new FileReader();
    r.onload = function () {
      var next, warn = [];
      try {
        var bytes = new Uint8Array(r.result);
        if (/\.json$/i.test(file.name)) next = JSON.parse(new TextDecoder().decode(bytes));
        else { var res = G.parse(G.decode(bytes)); next = res.db; warn = res.warnings || []; }
        if (!valid(next) || !Object.keys(next.people).length) throw new Error('empty');
      } catch (err) { return status('Impossible de lire le fichier. Il vous faut un fichier GEDCOM (‎.ged) ou un fichier de sauvegarde de l\'outil.'); }
      if (ids().length && !demo && !window.confirm('Le fichier remplacera l\'arbre affiché actuellement (' + ids().length + ' personnes). Il est conseillé de télécharger d\'abord une sauvegarde. Continuer ?')) return;
      db = next; demo = false; focus = ids()[0];
      save(); render();
      status('Chargé : ' + ids().length + ' personnes.' + (warn.length ? ' Notes : ' + warn.slice(0, 3).join(' · ') : ''));
    };
    r.readAsArrayBuffer(file);
  }

  /* ---------- דוגמה ---------- */
  function sample() {
    db = empty(); demo = true;
    function p(first, last, sex, born, died, rel) {
      var x = newPerson();
      x.first = first; x.last = last; x.sex = sex; x.birth.g = born;
      if (died) { x.dead = true; x.death.g = died; }
      db.people[x.id] = x;
      if (rel) link(x, { type: rel[0], of: rel[1] });
      return x.id;
    }
    var me = p('Noam', 'Israélien', 'm', '2012-05-14', '');
    var dad = p('David', 'Israélien', 'm', '1984-03-02', '', ['father', me]);
    var mom = p('Michal', 'Israélien', 'f', '1986-11-20', '', ['mother', me]);
    var g1 = p('Avraham', 'Israélien', 'm', '1950-07-09', '2019-01-15', ['father', dad]);
    p('Sarah', 'Israélien', 'f', '1953-02-28', '', ['mother', dad]);
    p('Yossef', 'Cohen', 'm', '1955-09-30', '', ['father', mom]);
    p('Rachel', 'Cohen', 'f', '1958-12-05', '2021-03-10', ['mother', mom]);
    p('Tamar', 'Israélien', 'f', '2015-08-01', '', ['sibling', me]);
    p('Moshé', 'Israélien', 'm', '1920', '1998-06-22', ['father', g1]);
    focus = me;
    render();
  }

  /* ---------- חיבורים ---------- */
  function on(id, ev, fn) { $(id).addEventListener(ev, fn); }
  on('yo-start', 'click', function () { openForm('', null); });
  on('yo-sample', 'click', sample);
  on('yo-demo-end', 'click', function () {
    demo = false; db = empty(); focus = '';
    load().then(function () { focus = ids()[0] || ''; render(); });
  });
  on('yo-form', 'submit', submit);
  on('yo-cancel', 'click', function () { $('yo-dlg').close(); });
  on('yo-del', 'click', function () {
    if (!window.confirm('Supprimer ' + name(db.people[editing]) + ' de l\'arbre ? Cette action est irréversible.')) return;
    remove(editing); $('yo-dlg').close(); save(); render();
  });
  $('yo-form').elements.dead.addEventListener('change', function () { $('yo-death').hidden = !this.checked; });
  function pick(e) {
    var t = e.target.closest('[data-id]');
    if (!t) return;
    focus = t.getAttribute('data-id'); draw(); card();
  }
  on('yo-tree', 'click', pick);
  on('yo-tree', 'keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); pick(e);
    var n = $('yo-tree').querySelector('.on'); if (n) n.focus();
  });
  on('yo-list', 'click', function (e) { pick(e); $('yo-tree').scrollIntoView({ block: 'nearest' }); });
  on('yo-card', 'click', function (e) {
    var a = e.target.getAttribute('data-a');
    if (!a) return;
    if (a === 'edit') openForm(focus, null); else openForm('', { type: a, of: focus });
  });
  on('yo-q', 'input', list);
  on('yo-depth', 'change', draw);
  on('yo-days', 'change', upcoming);
  on('yo-minhag', 'change', function () { try { localStorage.setItem('yochasin-minhag', this.value); } catch (e) {} upcoming(); });
  on('yo-ics', 'click', function () {
    var ev = events();
    if (!ev.length) return status('Aucune date complète dans l\'arbre pour le moment.');
    download(L.ics(ev, { minhag: $('yo-minhag').value }), 'azkarot-mishpacha.ics', 'text/calendar');
  });
  on('yo-ged', 'click', function () { download(G.serialize(db), 'etz-mishpacha.ged', 'text/plain'); });
  on('yo-json', 'click', function () { download(JSON.stringify(db), 'etz-mishpacha-gibui.json', 'application/json'); });
  on('yo-print', 'click', function () { window.print(); });
  [].forEach.call(document.querySelectorAll('.yo-file'), function (i) {
    i.addEventListener('change', function () { if (i.files[0]) importFile(i.files[0]); i.value = ''; });
  });

  try { $('yo-minhag').value = localStorage.getItem('yochasin-minhag') || 'sefaradi'; } catch (e) {}
  load().then(function () { focus = ids()[0] || ''; render(); });
})();
