/* מטפלים מומלצים להלומי קרב. כל טקסט מהשרת נכנס לדף רק כטקסט (textContent), אף פעם לא כ-HTML. */
(function () {
  'use strict';
  var API = 'https://kelim-metaplim.gilad4049.workers.dev';
  var $ = function (id) { return document.getElementById(id); };
  var list = $('mp-list'), status = $('mp-status'), demo = $('mp-demo'), form = $('mp-form');
  if (!list || !form) return;
  var items = [], loaded = false, editId = null;

  // מפתחות הבעלים: נשמרים רק במכשיר הזה, ורק איתם אפשר לערוך את ההמלצה שכתבתם
  function ownKeys() { try { return JSON.parse(get('mp-own') || '{}') || {}; } catch (e) { return {}; } }
  function saveOwn(id, key) {
    var o = ownKeys(), ids = Object.keys(o);
    o[id] = key;
    if (ids.length > 60) delete o[ids[0]];
    set('mp-own', JSON.stringify(o));
  }

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function used(how) { if (window.toolUsed) window.toolUsed('tipul_post_trauma', { how: how }); }

  // מפתח ניהול: מגיע רק בקישור מההתראה (#k=...), נשמר בטלפון ונמחק מיד משורת הכתובת
  var admin = null, m = /^#k=([\w-]+)$/.exec(location.hash);
  if (m) { set('mp-adm', m[1]); admin = m[1]; history.replaceState(null, '', location.pathname + location.search); }
  else admin = get('mp-adm');

  function api(path, body) {
    var opt = { headers: {} };
    if (body) { opt.method = 'POST'; opt.body = JSON.stringify(body); opt.headers['Content-Type'] = 'application/json'; }
    if (admin && path.indexOf('/admin/') === 0) opt.headers['X-Admin-Key'] = admin;
    return fetch(API + path, opt).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) { var e = new Error(j.error || 'Un problème est survenu. Réessayez dans un instant.'); e.status = r.status; throw e; }
        return j;
      });
    });
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function button(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', function () { fn(b); }); return b; }
  // לחיצה ראשונה מבקשת אישור, לחיצה שנייה מבצעת (בלי חלון קופץ)
  function twice(cls, text, ask, fn) {
    var armed = false;
    return button(cls, text, function (b) {
      if (!armed) { armed = true; b.textContent = ask; setTimeout(function () { armed = false; b.textContent = text; }, 5000); return; }
      armed = false; b.disabled = true; fn(b);
    });
  }

  function card(r) {
    var c = el('article', 'mp-card' + (r.hid ? ' mp-hidden' : ''));
    var h = el('h3', '', r.name); h.appendChild(el('small', '', r.roleText || r.role)); c.appendChild(h);
    if (r.hid) c.appendChild(el('p', 'mp-msg', 'Masquée du public (' + r.rep + ' signalements)'));
    var tags = el('p', 'mp-tags');
    if (r.mod) tags.appendChild(el('span', '', 'Reconnu par le département de réadaptation'));
    if (r.path) tags.appendChild(el('span', '', r.path));
    if (r.online) tags.appendChild(el('span', '', 'Aussi par Zoom'));
    c.appendChild(tags);
    var facts = el('p', 'mp-facts'), where = [r.place, r.city || r.area].filter(Boolean).join(', ');
    [['Lieu', where], ['Méthode', r.spec], ['Prix', r.price]].forEach(function (f) {
      if (!f[1]) return;
      if (facts.childNodes.length) facts.appendChild(document.createTextNode(' · '));
      facts.appendChild(el('b', '', f[0] + ': ')); facts.appendChild(document.createTextNode(f[1]));
    });
    if (facts.childNodes.length) c.appendChild(facts);
    c.appendChild(el('p', 'mp-why', r.why));
    c.appendChild(el('p', 'mp-since', 'Ajouté en ' + String(r.since).split('-').reverse().join('.')));
    var act = el('div', 'mp-act');
    if (r.phone) {
      var a = el('a', 'btn btn-gold mp-call', 'Appeler '); a.href = 'tel:' + r.phone.replace(/[^\d+*]/g, '');
      var num = el('bdi', '', r.phone); num.dir = 'ltr'; a.appendChild(num);
      a.addEventListener('click', function () { used('call'); });
      act.appendChild(a);
    }
    var done = (get('mp-rep') || '').split(',');
    if (done.indexOf(r.id) >= 0) act.appendChild(el('span', 'mp-since', 'Signalé. Merci.'));
    else act.appendChild(twice('mp-link', 'Signaler', 'Appuyez encore pour signaler', function (b) {
      api('/report', { id: r.id }).then(function (j) {
        set('mp-rep', done.concat(r.id).slice(-200).join(','));
        used('report');
        if (j.hidden && !admin) { items = items.filter(function (x) { return x.id !== r.id; }); render(); status.textContent = 'Merci. La recommandation a été masquée.'; }
        else b.replaceWith(el('span', 'mp-since', 'Signalement envoyé. Merci.'));
      }).catch(function (e) { b.disabled = false; b.textContent = e.message; });
    }));
    if (admin || ownKeys()[r.id]) act.appendChild(button('mp-link', '✏️ Modifier', function () { openEdit(r); }));
    if (admin) {
      act.appendChild(twice('mp-link', '🗑 Supprimer', 'Appuyez encore pour supprimer', function () {
        api('/admin/del', { id: r.id }).then(load).catch(function (e) { status.textContent = e.message; });
      }));
      if (r.hid) act.appendChild(button('mp-link', 'Remettre dans la liste', function () {
        api('/admin/show', { id: r.id }).then(load).catch(function (e) { status.textContent = e.message; });
      }));
    }
    c.appendChild(act);
    return c;
  }

  function render() {
    var q = $('mp-q').value.trim().toLowerCase(), role = $('mp-frole').value, area = $('mp-farea').value,
      path = $('mp-fpath').value, mod = $('mp-fmod').checked;
    var shown = items.filter(function (r) {
      if (role && r.role !== role) return false;
      if (area === 'zoom' ? !r.online : (area && r.area !== area)) return false;
      if (path && r.path !== path) return false;
      if (mod && !r.mod) return false;
      return !q || [r.name, r.role, r.roleText, r.place, r.city, r.area, r.spec, r.why].join(' ').toLowerCase().indexOf(q) >= 0;
    });
    list.textContent = '';
    shown.forEach(function (r) { list.appendChild(card(r)); });
    demo.hidden = items.length > 0;
    if (!loaded) return;
    if (!items.length) status.textContent = 'La liste est nouvelle et ne contient pas encore de recommandations. Un thérapeute vous a aidé ? Soyez le premier.';
    else if (!shown.length) status.textContent = 'Aucune recommandation ne correspond à ce filtre. Essayez d’en retirer un.';
    else status.textContent = shown.length === 1 ? 'Une recommandation' : shown.length + ' recommandations';
  }

  function load() {
    var p = admin ? api('/admin/list').catch(function (e) {
      if (e.status === 403) { admin = null; set('mp-adm', null); return api('/list'); }
      throw e;
    }) : api('/list');
    return p.then(function (j) { items = j.items || []; loaded = true; render(); })
      .catch(function () { status.textContent = 'Impossible de charger la liste. Vérifiez la connexion et actualisez la page.'; });
  }

  ['mp-q', 'mp-frole', 'mp-farea', 'mp-fpath', 'mp-fmod'].forEach(function (id) {
    $(id).addEventListener(id === 'mp-q' ? 'input' : 'change', render);
  });

  function open(on, edit) {
    form.hidden = !on; $('mp-openbtn').hidden = on;
    if (on && !edit) { editId = null; form.reset(); $('mp-submit').textContent = 'Publier la recommandation'; $('mp-msg').textContent = ''; }
    if (on) { form.elements.name.focus({ preventScroll: true }); form.scrollIntoView({ block: 'start' }); }
  }
  function openEdit(r) {
    open(true, true);
    editId = r.id;
    var f = form.elements;
    ['name', 'role', 'roleText', 'phone', 'area', 'city', 'place', 'path', 'price', 'spec', 'why'].forEach(function (k) { f[k].value = r[k] || ''; });
    f.mod.checked = !!r.mod; f.online.checked = !!r.online;
    $('mp-submit').textContent = 'Enregistrer la modification';
    $('mp-msg').textContent = '';
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-mp-open]'), function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); open(true); });
  });
  $('mp-cancel').addEventListener('click', function () { editId = null; open(false); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, msg = $('mp-msg'), send = form.querySelector('[type=submit]');
    var body = {};
    ['name', 'role', 'roleText', 'phone', 'area', 'city', 'place', 'path', 'price', 'spec', 'why', 'hp'].forEach(function (k) { body[k] = f[k].value.trim(); });
    body.mod = f.mod.checked; body.online = f.online.checked;
    if (body.name.length < 3) { msg.textContent = 'Écrivez le nom du ou de la thérapeute.'; f.name.focus(); return; }
    if (!body.role) { msg.textContent = 'Choisissez une spécialité.'; f.role.focus(); return; }
    if (body.role === 'אחר' && body.roleText.length < 2) { msg.textContent = 'Vous avez choisi « Autre » : précisez le titre ou le domaine.'; f.roleText.focus(); return; }
    if (body.why.length < 10) { msg.textContent = 'Écrivez en une phrase pourquoi vous le recommandez.'; f.why.focus(); return; }
    send.disabled = true; msg.textContent = 'Envoi…';
    var wasEdit = editId, key = wasEdit ? ownKeys()[wasEdit] : '', path = '/add';
    if (wasEdit) { body.id = wasEdit; if (key) { body.key = key; path = '/edit'; } else path = '/admin/edit'; }
    api(path, body).then(function (res) {
      used(wasEdit ? 'edit' : 'add');
      if (!wasEdit && res.id && res.key) saveOwn(res.id, res.key);
      editId = null; form.reset(); msg.textContent = ''; open(false);
      ['mp-q', 'mp-frole', 'mp-farea', 'mp-fpath'].forEach(function (id) { $(id).value = ''; }); $('mp-fmod').checked = false;
      return load().then(function () { status.textContent = wasEdit ? 'Modification enregistrée.' : 'Merci ! La recommandation est déjà dans la liste.'; status.scrollIntoView({ block: 'center' }); });
    }).catch(function (err) {
      msg.textContent = err.status ? err.message : 'Envoi impossible. Vérifiez la connexion et réessayez.';
    }).then(function () { send.disabled = false; });
  });

  load();
})();
