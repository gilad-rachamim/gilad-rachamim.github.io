// "קשר לחיים" – דף המאגר (/kelim/shiduchim/maagar/): מצבי הכניסה, רשת הכרטיסים, גיליון כרטיס, סינון, הצעות.
// אף כרטיס לא נמצא ב-HTML: הכול מגיע מהשרת אחרי כניסה. הקוד האישי ('sh-me') נשלח רק בגוף POST.
(function () {
  'use strict';
  var api = window.shApi, app = document.getElementById('mg-app'), demo = window.shDemo; // demo: מצב הבודק
  if (!api || !app) return;
  var API = 'https://shiduchim.gilad4049.workers.dev';
  try { var o = localStorage.getItem('sh-api'); if (o && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) API = o; } catch (e) {}

  function $(id) { return document.getElementById(id); }
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function btn(cls, text, on) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', on); return b; }
  function link(cls, text, href) { var a = el('a', cls, text); a.href = href; return a; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); return n; }
  function say(node, text, bad) { node.textContent = text; node.className = 'sh-msg' + (bad ? ' err' : ''); }
  function ga(name) { try { if (window.gtag && !demo) gtag('event', name); } catch (e) {} }

  var OFFLINE = 'No hay conexión con el servidor en este momento. Inténtelo de nuevo en unos minutos.';
  var ERR = {
    contact: 'Para proponer una conversación, agregue a su tarjeta una forma de contactarle (teléfono, correo, un padre o un shadján) y envíela de nuevo.',
    'pending-limit': '10 solicitudes ya esperan respuesta. Esperemos las respuestas y luego podrá proponer otras.',
    'talks-limit': 'Usted ya tiene 3 conversaciones abiertas. Para abrir otra, cierre una con delicadeza.',
    limit: 'Usted alcanzó el límite del día. Mañana se podrá de nuevo.',
    exists: 'Ya existe una solicitud entre ustedes. Aparece en «Mis propuestas y conversaciones».',
    incoming: 'Ya le espera una solicitud de esta persona. Respóndala en «Mis propuestas y conversaciones».',
    paused: 'Por ahora no se puede aprobar. Inténtelo de nuevo en unos días.',
    notfound: 'Esta tarjeta ya no está disponible.',
    taken: 'Usted indicó que está en una relación. Para proponer una conversación, primero vuelva a la base.'
  };
  function errText(j) { return ERR[j.error] || 'La acción no se completó. Inténtelo de nuevo en unos minutos.'; }
  var REL = { sent: 'Usted envió una solicitud', incoming: 'Espera su respuesta', open: 'Conversación abierta', done: 'Esta vez no avanzó' };
  var SAFE = 'Primera cita: en un lugar público, y avise a alguien cercano adónde va.';

  var token = demo ? 'demo' : get('sh-me');
  var msg = $('mg-msg'), box = $('mg-state'), main = $('mg-main'), grid = $('mg-grid'), moreBtn = $('mg-more'), sheet = $('mg-sheet');
  var viewerCode = '', page = 0, filters = {};

  function post(path, data) {
    data = data || {}; data.t = token;
    return api(path, data).then(function (j) {
      if (j.error === 'token') { set('sh-me', ''); token = ''; out(); throw new Error('token'); }
      return j;
    });
  }
  function fail(node) { return function (e) { if (e && e.message === 'token') return; say(node || msg, OFFLINE, true); }; }

  // ---------- בלי כניסה ----------
  function out() { app.hidden = true; $('mg-out').hidden = false; }

  // ---------- שורה אחת וכפתור אחד לכל מצב ----------
  function state(title, text, action) {
    clear(box); box.hidden = false;
    box.appendChild(el('b', '', title));
    if (text) box.appendChild(el('p', '', text));
    if (action) { var r = el('div', 'sh-row'); r.appendChild(action); box.appendChild(r); }
  }
  function card(text) { return link('sh-big', text, '/kelim/shiduchim/kartis/#maagar'); }
  function sendLogin() {
    var f = $('mg-out');
    f.hidden = false; app.hidden = false;
    f.scrollIntoView({ behavior: 'smooth', block: 'center' });
    var i = f.querySelector('input[type="email"]'); if (i) i.focus();
  }
  function backFree() {
    api('/status', { t: token, status: 'free' }).then(function (j) { if (j.ok) location.reload(); else say(msg, errText(j), true); }).catch(fail());
  }
  // כמה כרטיסים מהמין השני מחכים, קודם בגילאים קרובים
  function teaser(j) {
    var n = j.near || j.waiting;
    return (n === 1 ? 'Ya le espera aquí una tarjeta' : 'Ya le esperan aquí ' + n + ' tarjetas') + (j.near ? ', de edades cercanas a la suya 💛' : ' 💛');
  }
  function showState(j) {
    var s = j.state;
    if (s === 'nocard') state(j.waiting ? teaser(j) : 'Usted todavía no tiene tarjeta en la base.', 'Las tarjetas de los demás se ven solo cuando la suya ya está aquí.', card('Crear y enviar una tarjeta'));
    else if (s === 'pending') state('La tarjeta se recibió y espera su aprobación.', 'Recibirá un correo en cuanto sea aprobada.', card('Ver mi tarjeta'));
    else if (s === 'fix') state('Hace falta una pequeña corrección antes de aprobarla.', j.note || '', card('Corregir la tarjeta'));
    else if (s === 'mail') state('La tarjeta está aprobada ✓ Falta verificar su correo.', 'Se enviará un enlace de ingreso por correo; ábralo en este teléfono.', btn('sh-big', 'Envíenme un enlace de ingreso', sendLogin));
    else if (s === 'closed') state('Su tarjeta está lista ✓', '¡La base abre! Las tarjetas se mostrarán esta noche a partir de las 20:00.', link('sh-big', 'Invitar amigos y acercar la apertura', '/kelim/shiduchim/sheli/'));
    else if (s === 'taken') state('Su tarjeta está oculta porque usted indicó que está en una relación.', '', btn('sh-big', 'Volver a la base', backFree));
    else if (s === 'hidden') state('Su tarjeta está oculta por ahora mientras se revisa.', 'Puede escribirnos ante cualquier duda.', link('sh-big', 'Ir a mi página personal', '/kelim/shiduchim/sheli/'));
    else box.hidden = true;
  }

  // ---------- תמונה: מצוירת על canvas עם קוד הצופה, בלי כתובת ציבורית ----------
  function drawPhoto(holder, id, size) {
    if (demo) { demo.photo(holder); return; }
    fetch(API + '/photo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: token, id: id, size: size }) })
      .then(function (r) { if (!r.ok) throw new Error('photo'); return r.blob(); })
      .then(function (blob) {
        var url = URL.createObjectURL(blob), im = new Image();
        im.onload = function () {
          var c = el('canvas'), x = c.getContext('2d');
          c.width = im.width; c.height = im.height;
          x.drawImage(im, 0, 0);
          var fs = Math.max(11, Math.round(c.width / 18));
          x.font = fs + 'px sans-serif'; x.textBaseline = 'bottom'; x.direction = 'ltr'; x.textAlign = 'left';
          x.fillStyle = 'rgba(255,255,255,.45)';
          x.fillText(viewerCode, fs / 2, c.height - fs / 2);
          x.fillStyle = 'rgba(0,0,0,.3)';
          x.fillText(viewerCode, fs / 2, c.height / 2);
          c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Foto de perfil');
          clear(holder).appendChild(c);
          URL.revokeObjectURL(url);
        };
        im.src = url;
      }).catch(function () { holder.textContent = 'La foto no se cargó'; });
  }
  var lazy = 'IntersectionObserver' in window ? new IntersectionObserver(function (list) {
    list.forEach(function (en) {
      if (!en.isIntersecting) return;
      lazy.unobserve(en.target);
      drawPhoto(en.target, Number(en.target.dataset.id), 'thumb');
    });
  }, { rootMargin: '200px' }) : null;
  function photoBox(item, id, size) {
    var h = el('div', 'mg-ph');
    if (item.photo === 'yes') {
      h.dataset.id = id;
      if (size === 'thumb' && lazy) lazy.observe(h); else drawPhoto(h, id, size);
    } else h.textContent = item.photo === 'mutual' ? 'Foto tras aprobación mutua' : 'Sin foto';
    return h;
  }
  function line(c) { return [c.age, c.city || c.area].filter(Boolean).join(' · '); }

  // ---------- הרשת ----------
  function tile(it) {
    var b = btn('mg-tile', '', function () { openSheet({ id: it.id, card: it.card, photo: it.photo, rel: it.rel }); });
    var c = it.card;
    b.appendChild(photoBox(it, it.id, 'thumb'));
    var t = el('span', 'mg-tx');
    t.appendChild(el('b', '', c.name));
    t.appendChild(el('span', '', line(c)));
    t.appendChild(el('span', '', [c.life, c.status].filter(Boolean).join(' · ')));
    if (it.active) t.appendChild(el('span', 'mg-tag', 'Activo esta semana'));
    if (it.rel) t.appendChild(el('span', 'mg-tag', REL[it.rel]));
    b.appendChild(t);
    return b;
  }
  function load(reset) {
    if (reset) { page = 0; clear(grid); }
    var q = { page: page };
    Object.keys(filters).forEach(function (k) { q[k] = filters[k]; });
    say(msg, 'Cargando…'); moreBtn.hidden = true;
    return post('/browse', q).then(function (j) {
      if (!j.ok) { say(msg, errText(j), true); return; }
      say(msg, '');
      if (j.state !== 'open') {
        showState(j);
        // תפוס/ה ועדיין חבר/ה: ההצעות והשיחות נשארות זמינות
        if (j.state === 'taken') { main.hidden = false; tab('offers'); }
        return;
      }
      viewerCode = j.viewer;
      box.hidden = true; main.hidden = false;
      if (j.noContact) state('A la tarjeta le falta una forma de contactarle.', 'Sin eso no se puede enviar ni recibir una solicitud de conversación. Agregue «A quién contactar» y envíela de nuevo.', card('Agregar ahora'));
      var small = $('mg-small');
      small.hidden = true;
      j.cards.forEach(function (it) { grid.appendChild(tile(it)); });
      var empty = $('mg-empty');
      empty.hidden = !!grid.firstChild;
      var filtered = Object.keys(filters).length > 0;
      $('mg-empty-t').textContent = j.limit ? 'Ya vio todo lo que se puede ver en un día. Mañana continúa.' : filtered ? 'Por ahora no hay tarjetas con estos filtros.' : 'Por ahora no hay tarjetas para mostrar.';
      $('mg-empty-clear').hidden = !filtered || j.limit;
      moreBtn.hidden = !j.more || j.limit;
      if (j.limit && grid.firstChild) say(msg, 'Alcanzó la cantidad de tarjetas por día. Mañana continúa.');
    }).catch(fail());
  }
  moreBtn.addEventListener('click', function () { page++; load(false); });

  // ---------- סינון ----------
  var ff = $('mg-filter');
  function pressed(group) {
    return Array.prototype.map.call(ff.querySelectorAll('[data-f="' + group + '"] [aria-pressed="true"]'), function (b) { return b.value; });
  }
  ff.addEventListener('click', function (e) {
    var b = e.target.closest('[data-f] button'); if (!b) return;
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
  });
  ff.addEventListener('submit', function (e) {
    e.preventDefault();
    filters = {};
    var min = Number(ff.elements.ageMin.value), max = Number(ff.elements.ageMax.value);
    if (min) filters.ageMin = min;
    if (max) filters.ageMax = max;
    var areas = pressed('areas'), marital = [];
    pressed('marital').forEach(function (v) { marital = marital.concat(v.split(',')); });
    if (areas.length) filters.areas = areas;
    if (marital.length) filters.marital = marital;
    $('mg-filterbox').open = false;
    load(true);
  });
  function clearFilter() {
    ff.reset(); filters = {};
    Array.prototype.forEach.call(ff.querySelectorAll('[aria-pressed]'), function (b) { b.setAttribute('aria-pressed', 'false'); });
    load(true);
  }
  $('mg-clear').addEventListener('click', clearFilter);
  $('mg-empty-clear').addEventListener('click', clearFilter);

  // ---------- גיליון הכרטיס ----------
  var FIELDS = [['height', 'Estatura'], ['status', 'Estado civil'], ['life', 'Estilo de vida'], ['work', 'Ocupación y estudios'], ['family', 'Familia'], ['about', 'Un poco sobre mí'], ['want', 'Lo que busco'], ['ages', 'Rango de edad']];
  function close() { if (sheet.close) sheet.close(); else sheet.removeAttribute('open'); }
  sheet.addEventListener('click', function (e) { if (e.target === sheet) close(); });
  // it: { id (של האדם), card, photo, rel, pid (מזהה ההצעה), contact, paused }
  function openSheet(it) {
    var b = clear($('mg-sheet-body')), c = it.card, note = el('p', 'sh-msg');
    note.setAttribute('role', 'status');
    var x = btn('mg-x', '✕', close); x.setAttribute('aria-label', 'Cerrar'); b.appendChild(x);
    b.appendChild(photoBox(it, it.id, ''));
    var h = el('h2', '', c.name); h.id = 'mg-sheet-h'; b.appendChild(h);
    b.appendChild(el('p', 'mg-sub', [c.age, c.city, c.area].filter(Boolean).join(' · ')));
    var dl = el('dl', 'mg-dl');
    FIELDS.forEach(function (f) {
      if (!c[f[0]]) return;
      dl.appendChild(el('dt', '', f[1]));
      dl.appendChild(el('dd', '', String(c[f[0]])));
    });
    b.appendChild(dl);
    if (it.rel === 'open') {
      var n = el('div', 'sh-note');
      n.appendChild(el('b', '', 'Ambos dijeron que sí. Contacto:'));
      n.appendChild(el('p', 'mg-contact', it.contact || 'Aparece en «Mis propuestas y conversaciones»'));
      n.appendChild(el('p', '', SAFE));
      n.appendChild(el('p', '', '☕ ¿Van a encontrarse? Yo invito 50 ₪ para el café de la primera cita, y un regalo personal para cada uno. Escríbanme.'));
      n.appendChild(link('gold', 'Ayuda para el primer mensaje', '/kelim/shiduchim/hodaa-rishona/'));
      n.appendChild(link('gold', 'Preguntas y acompañamiento para la cita', '/kelim/shiduchim/livui/'));
      b.appendChild(n);
    }
    var row = el('div', 'sh-row');
    function act(path, data, done) {
      return function () {
        Array.prototype.forEach.call(row.querySelectorAll('button'), function (x) { x.disabled = true; });
        post(path, data).then(function (j) {
          if (!j.ok) { say(note, errText(j), true); Array.prototype.forEach.call(row.querySelectorAll('button'), function (x) { x.disabled = false; }); return; }
          clear(row); say(note, done);
          refresh();
        }).catch(fail(note));
      };
    }
    if (it.rel === 'incoming') {
      var yes = act('/answer', { id: it.pid, yes: true }, '¡Excelente! El contacto ya aparece en «Mis propuestas y conversaciones». ' + SAFE);
      row.appendChild(btn('sh-big', 'Me gustaría conversar', function () { ga('sh_answer_yes'); yes(); }));
      row.appendChild(btn('btn btn-line', 'Ahora no', act('/answer', { id: it.pid, yes: false }, 'Sin problema. No se envía ningún mensaje.')));
      if (!it.pid) { clear(row); row.appendChild(btn('sh-big', 'Responder la solicitud', function () { close(); tab('offers'); })); }
    } else if (!it.rel) {
      var go = act('/propose', { id: it.id }, 'Solicitud enviada 💚 Si la respuesta es sí, recibirá un correo.');
      row.appendChild(btn('sh-big', 'Me gustaría conversar', function () { ga('sh_propose'); go(); }));
      row.appendChild(btn('btn btn-line', 'Ahora no', close));
    } else if (it.pid && (it.rel === 'sent' || it.rel === 'open')) {
      var text = it.rel === 'open' ? 'Cerrar con delicadeza' : 'Cancelar la solicitud';
      var end = act('/close', { id: it.pid }, 'Quedó cerrado.');
      row.appendChild(btn('btn btn-line', text, function () { if (window.confirm('¿' + text + '?')) end(); }));
    } else row.appendChild(el('p', 'sh-msg', REL[it.rel] || ''));
    b.appendChild(row);
    b.appendChild(note);
    b.appendChild(moreMenu(it.id, note));
    b.appendChild(btn('sh-link', 'Cerrar', close));
    if (!sheet.open) { if (sheet.showModal) sheet.showModal(); else sheet.setAttribute('open', ''); }
    sheet.scrollTop = 0;
  }

  // ---------- לדווח / לחסום ----------
  function moreMenu(id, note) {
    var d = el('details', 'mg-menu');
    d.appendChild(el('summary', '', '⋯ Denunciar / bloquear'));
    var l = el('label', 'sh-f', 'Motivo de la denuncia'), s = el('select');
    [['fake', 'Los datos parecen falsos'], ['photo', 'Foto inapropiada o que no es de la persona'], ['notfree', 'No está disponible'], ['conduct', 'Conducta inapropiada'], ['other', 'Otro']].forEach(function (r) {
      var o = el('option', '', r[1]); o.value = r[0]; s.appendChild(o);
    });
    l.appendChild(s);
    var l2 = el('label', 'sh-f', 'Detalles (opcional)'), t = el('textarea'); t.maxLength = 300; l2.appendChild(t);
    d.appendChild(l); d.appendChild(l2);
    var r = el('div', 'sh-row');
    r.appendChild(btn('btn btn-line', 'Enviar la denuncia', function () {
      post('/report', { id: id, reason: s.value, text: t.value }).then(function (j) {
        say(note, j.ok ? 'Denuncia recibida, la vamos a revisar. Gracias.' : errText(j), !j.ok);
        d.open = false;
      }).catch(fail(note));
    }));
    r.appendChild(btn('btn btn-line', 'Bloquear', function () {
      if (!window.confirm('¿Bloquear? Ya no se verán el uno al otro.')) return;
      post('/block', { id: id }).then(function (j) {
        if (!j.ok) { say(note, errText(j), true); return; }
        close(); if (!$('mg-p-offers').hidden) offers(); load(true).then(function () { say(msg, 'Bloqueado. Ya no se verán el uno al otro.'); });
      }).catch(fail(note));
    }));
    d.appendChild(r);
    return d;
  }

  // ---------- ההצעות והשיחות שלי ----------
  function offers() {
    var list = clear($('mg-offers'));
    list.appendChild(el('p', 'sh-msg', 'Cargando…'));
    post('/mine').then(function (j) {
      clear(list);
      if (!j.ok) { list.appendChild(el('p', 'sh-msg err', errText(j))); return; }
      viewerCode = j.viewer || viewerCode;
      if (!j.items.length) { list.appendChild(el('p', 'sh-note', 'Todavía no hay solicitudes. Elija una tarjeta en la base y pulse «Me gustaría conversar».')); return; }
      var order = { incoming: 0, open: 1, sent: 2, done: 3 };
      j.items.sort(function (a, b) { return order[a.rel] - order[b.rel]; }).forEach(function (p) {
        var name = p.card ? p.card.name : p.name;
        var row = el('div', 'mg-offer');
        row.appendChild(el('b', '', name));
        row.appendChild(el('span', '', REL[p.rel] + (p.paused && p.rel !== 'done' ? ' · actualmente en una relación' : '')));
        if (p.contact) row.appendChild(el('span', 'mg-contact', p.contact));
        if (p.card) row.appendChild(btn('btn btn-line', p.rel === 'incoming' ? 'Ver y responder' : 'Ver', function () {
          openSheet({ id: p.who, card: p.card, photo: p.photo, rel: p.rel, pid: p.id, contact: p.contact });
        }));
        list.appendChild(row);
      });
    }).catch(fail());
  }

  // ---------- לשוניות ----------
  var tabs = $('mg-tabs');
  function tab(name) {
    Array.prototype.forEach.call(tabs.querySelectorAll('button'), function (b) { b.setAttribute('aria-selected', b.value === name ? 'true' : 'false'); });
    ['grid', 'offers', 'card'].forEach(function (n) { $('mg-p-' + n).hidden = n !== name; });
    if (name === 'offers') offers();
  }
  tabs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) tab(b.value); });
  function refresh() { if (!$('mg-p-offers').hidden) offers(); else load(true); }
  $('mg-taken').addEventListener('click', function () {
    api('/status', { t: token, status: 'taken' }).then(function (j) { if (j.ok) location.reload(); else say(msg, errText(j), true); }).catch(fail());
  });

  // אחרי קישור כניסה חוזרים לכאן
  var lf = $('ma-login');
  if (lf) lf.addEventListener('submit', function () { set('sh-back', 'maagar'); });
  var tj = $('mg-join');
  if (tj) tj.addEventListener('click', function () { set('sh-back', 'kartis'); });

  if (demo) { demo.start = function () { app.hidden = false; load(true); }; return; }
  if (!token) { out(); return; }
  app.hidden = false;
  $('mg-out').hidden = true;
  load(true);
})();
