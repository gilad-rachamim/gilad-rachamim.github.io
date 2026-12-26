// חנוכייה משותפת בקישור: פותחים חנוכייה (לעילוי נשמה, לרפואה, של קהילה...), שולחים קישור,
// וכל מי שנכנס מדליק נר עם הקדשה. השרת: tools/chanuka-worker (Cloudflare, נמחק לבד אחרי 90 יום).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('chk-app')) return;
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = LOCAL ? 'http://127.0.0.1:8789' : 'https://kodesh-chanuka.gilad4049.workers.dev';
  var VER = 1;   // גרסת השרת: הבקשות מופיעות רק משרת v2 ומעלה
  // בקשות מתחת לחנוכייה: [עם שם, בלי שם]
  var KIND = {
    refua: ['Por la curación de', 'Por una curación completa'], zivug: ['Por un buen matrimonio de', 'Por un buen matrimonio'], parnasa: ['Por el buen sustento de', 'Por un buen sustento'],
    banim: ['Por la descendencia de', 'Por descendencia'], shalom: ['Por la paz del hogar de', 'Por la paz del hogar'], yeshua: ['Por la salvación de', 'Por la salvación'],
    hatzlacha: ['Por el éxito de', 'Por el éxito'], other: ['Pedido por', 'Pedido']
  };
  // שם ה' נכתב ה׳; מילים פוגעניות ופרטי קשר נחסמים (אותה רשימה כמו בשרת)
  function holyName(s) { return s.replace(/י[\s'"׳״-]*ה[\s'"׳״-]*ו[\s'"׳״-]*ה/g, 'ה׳').replace(/אלוהים/g, 'אלוקים'); }
  var BAD_SUB = ['שרמוט', 'זונה', 'כוסאמ', 'כוס אמ', 'כוסעמ', 'מניאק', 'קוקסינ', 'בןזונה', 'ימח שמ', 'מוות ל', 'שימות', 'שתמות', 'נאצי', 'fuck', 'shit', 'bitch', 'cunt', 'porn', 'dick', 'whore', 'slut', 'nigg', 'פורנו', 'סקס'];
  var BAD_WORD = /(^|[^א-ת])[והשלבכמ]?(זין|חרא|זבל|דפוק|מפגר|אידיוט|טמבל|כלב|חזיר|לעזאזל|תמות)([^א-ת]|$)/;
  function badWords(s) { var t = s.toLowerCase(); return BAD_SUB.some(function (w) { return t.indexOf(w) >= 0; }) || BAD_WORD.test(t); }
  function contactInfo(s) { return /\d[\d\s-]{6,}\d/.test(s) || /https?:|www\.|\.com|\.co\.il|@/i.test(s); }
  function reqTitle(k, who) { var a = KIND[k] || KIND.other; return who ? (/(^|\s)ל$/.test(a[0]) ? a[0] + who : a[0] + ' ' + who) : a[1]; }
  var PHR = { niftar: 'en memoria de', refua: 'por la curación de', hatzlacha: 'por el éxito de', zivug: 'por un buen matrimonio para', zchut: 'por el mérito de' };
  var store = {
    get: function (k) { try { return localStorage.getItem('chk-' + k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('chk-' + k, v); } catch (e) {} }
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tok() { var t = store.get('t'); if (!t) { t = Math.random().toString(36).slice(2) + Date.now().toString(36); store.set('t', t); } return t; }
  function api(path, body) {
    return fetch(API + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || 'Error'); return d; }); });
  }
  function ded(p, pt, who) {
    if (!who) return '';
    var ph = p === 'other' ? pt : PHR[p] || '';
    return ph ? (/(^|\s)ל$/.test(ph) ? ph + who : ph + ' ' + who) : who;
  }
  function title(m) {
    if (m.p === 'kehila') return m.n;
    return 'Janukiá ' + ded(m.p, m.pt, m.n + (m.par ? (m.bb === 'בת' ? ' hija de ' : ' hijo de ') + m.par : ''));
  }
  function menorah(n) {
    var lit = Math.min(8, n), h = '<div class="cn-menorah" aria-hidden="true">';
    for (var i = 1; i <= 8; i++) h += '<span class="c' + (i <= lit ? ' lit' : '') + '"></span>' + (i === 4 ? '<span class="c sh lit"></span>' : '');
    return h + '</div>';
  }
  function purposeFields(pre) {
    return '<div class="field"><label for="' + pre + '-p">La dedicatoria</label><select id="' + pre + '-p">' +
      (pre === 'nw' ? '<option value="kehila">Janukiá de una comunidad / familia / grupo</option>' : '<option value="">Sin dedicatoria, solo encender</option>') +
      '<option value="niftar">En memoria de</option><option value="refua">Por la curación de</option><option value="hatzlacha">Por el éxito de</option><option value="zivug">Por un buen matrimonio de</option><option value="zchut">Por el mérito de</option><option value="other">Otro (escríbalo)</option></select></div>' +
      '<div class="field" id="' + pre + '-pt-w" hidden><label for="' + pre + '-pt">Texto de la dedicatoria</label><input id="' + pre + '-pt" maxlength="30" placeholder="por la paz de los soldados y de"></div>' +
      '<div class="chk-row" id="' + pre + '-who"><div class="field"><label for="' + pre + '-n" id="' + pre + '-n-l">Nombre</label><input id="' + pre + '-n" maxlength="50"></div>' +
      '<div class="field chk-bb" id="' + pre + '-bb-w"><label for="' + pre + '-bb">Hijo / hija</label><select id="' + pre + '-bb"><option value="בן">hijo de</option><option value="בת">hija de</option></select></div>' +
      '<div class="field" id="' + pre + '-par-w"><label for="' + pre + '-par">Nombre de la madre o del padre <span class="opt">(opcional)</span></label><input id="' + pre + '-par" maxlength="40"></div></div>';
  }
  function wirePurpose(pre) {
    function upd() {
      var p = $(pre + '-p').value;
      $(pre + '-pt-w').hidden = p !== 'other';
      $(pre + '-who').hidden = pre !== 'nw' && !p;
      var kehila = p === 'kehila';
      $(pre + '-bb-w').hidden = kehila; $(pre + '-par-w').hidden = kehila;
      $(pre + '-n-l').textContent = kehila ? 'Nombre de la janukiá' : 'Nombre';
      $(pre + '-n').placeholder = kehila ? 'La janukiá de la sinagoga Ohel Moshé' : '';
    }
    $(pre + '-p').onchange = upd; upd();
  }

  // ---------- פתיחת חנוכייה ----------
  function newForm() {
    var mine = []; try { mine = JSON.parse(store.get('mine') || '[]'); } catch (e) {}
    $('chk-app').innerHTML = '<div class="cn-box">' + menorah(3) + '<h2>Abrir una janukiá compartida</h2><p class="cn-sm">Complete los datos, reciba un enlace y envíelo a la familia y a los amigos. Cada visitante enciende una vela.</p></div>' +
      '<form class="k-form chk-form" id="nw" novalidate>' + purposeFields('nw') +
      '<div class="field"><label for="nw-x">Unas palabras <span class="opt">(opcional)</span></label><textarea id="nw-x" rows="2" maxlength="200" placeholder="A papá le encantaba Janucá. Encendamos juntos en su memoria."></textarea></div>' +
      '<div class="field"><label for="nw-cr">Abierta por <span class="opt">(opcional)</span></label><input id="nw-cr" maxlength="40" placeholder="Familia Cohen"></div>' +
      '<button class="btn btn-gold" type="submit">Abrir la janukiá</button><p class="chk-err" id="nw-err" role="alert"></p></form>' +
      '<p class="cn-note">¿Solo quiere encender una vela? <a href="?h=kn7cgpdj">Enciéndala en la janukiá de Kodesh, abierta a todos</a>.</p>' +
      (mine.length ? '<h3 class="chk-h3">Las janukiot abiertas desde este celular</h3><ul class="chk-mine">' + mine.map(function (x) { return '<li><a href="?h=' + esc(x[0]) + '">' + esc(x[1]) + '</a></li>'; }).join('') + '</ul>' : '');
    wirePurpose('nw');
    $('nw').onsubmit = function (e) {
      e.preventDefault();
      var m = { p: $('nw-p').value, pt: $('nw-pt').value, n: $('nw-n').value.trim(), bb: $('nw-bb').value, par: $('nw-par').value, x: $('nw-x').value, cr: $('nw-cr').value };
      if (!m.n) { $('nw-err').textContent = m.p === 'kehila' ? 'Póngale un nombre a la janukiá.' : 'Escriba el nombre.'; return; }
      $('nw-err').textContent = 'Abriendo…';
      api('/h', { m: m }).then(function (d) {
        store.set('a-' + d.id, d.a);
        mine.unshift([d.id, title(m)]); store.set('mine', JSON.stringify(mine.slice(0, 20)));
        if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'add' });
        location.href = '?h=' + d.id + '&new=1';
      }).catch(function (er) { $('nw-err').textContent = er.message; });
    };
  }

  // ---------- חנוכייה פתוחה ----------
  var H = null, ADMIN = null;
  function show(id) {
    // קישור ניהול (#a=...) – שומר את המפתח בטלפון הזה ומוחק אותו מהכתובת
    var ha = /#a=([a-z0-9]{14})$/.exec(location.hash);
    if (ha) { store.set('a-' + id, ha[1]); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
    ADMIN = store.get('a-' + id);
    $('chk-app').innerHTML = '<p class="cn-sm">Cargando la janukiá…</p>';
    api('/h/' + id).then(function (s) { H = s; draw(); }).catch(function (er) {
      $('chk-app').innerHTML = '<div class="cn-box"><p>' + esc(er.message) + '</p><a class="btn btn-gold" href="./">Abrir una janukiá nueva</a></div>';
    });
  }
  function shareUrl() { return (LOCAL ? location.origin + location.pathname + '?h=' : API + '/j/') + H.id; }
  function draw() {
    var m = H.m, isNew = /[?&]new=1/.test(location.search);
    var f = m.bb === 'בת', TO = { niftar: f ? ' por la elevación de su alma' : ' por la elevación de su alma', refua: f ? ' por su curación' : ' por su curación', hatzlacha: f ? ' por su éxito' : ' por su éxito', zchut: f ? ' por su mérito' : ' por su mérito' };
    var wa = title(m) + ' 🕎\n' + (m.x ? m.x + '\n' : '') + 'Entre y encienda una vela' + (TO[m.p] || '') + '. Cada vela suma luz:\n' + shareUrl();
    $('chk-app').innerHTML = '<div class="cn-box">' + menorah(H.n) +
      '<h2>' + esc(title(m)) + '</h2>' + (m.x ? '<p class="cn-sm">' + esc(m.x) + '</p>' : '') +
      '<p class="chk-cnt"><b>' + H.n + '</b> ' + (H.n === 1 ? 'vela encendida' : 'velas encendidas') + '</p>' + (m.cr ? '<p class="cn-sm">Abierta por: ' + esc(m.cr) + '</p>' : '') + '</div>' +
      (isNew ? '<p class="cn-note">¡La janukiá está abierta! Envíe ahora el enlace a la familia y a los amigos.' + (ADMIN ? ' La janukiá solo se puede administrar desde este celular.' : '') + '</p>' : '') +
      '<div class="actions"><a class="btn btn-gold" id="chk-wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(wa) + '"><svg class="ic"><use href="#wa"/></svg> Enviar el enlace</a>' +
      '<button class="btn btn-line" type="button" id="chk-copy">Copiar el enlace</button></div>' +
      '<form class="k-form chk-form" id="lt" novalidate><h3 class="chk-h3">Encender una vela</h3>' +
      '<div class="field"><label for="lt-w">Su nombre <span class="opt">(opcional)</span></label><input id="lt-w" maxlength="40" value="' + esc(store.get('w') || '') + '"></div>' +
      purposeFields('lt') +
      '<div class="field"><label for="lt-x">Un deseo breve <span class="opt">(opcional)</span></label><input id="lt-x" maxlength="100" placeholder="Que la luz sea grande"></div>' +
      '<button class="btn btn-gold" type="submit">🕯️ Encender una vela</button><p class="chk-err" id="lt-err" role="alert"></p></form>' +
      (VER >= 2 ? bakashot() : '') +
      '<h3 class="chk-h3">Las velas encendidas</h3><div class="chk-wall" id="chk-wall">' + wall() + '</div>' +
      (ADMIN ? '<details class="cn-d chk-adm"><summary>Administración (solo en este celular)</summary><p class="cn-sm">Al tocar «Ocultar» junto a una vela, se quita de la lista. La janukiá se borra automáticamente después de 90 días.</p><p class="cn-sm">Para administrar también desde otro celular: <button type="button" class="chk-hide" id="chk-alink">Copiar el enlace de administración</button> (¡no lo comparta!)</p><button class="btn btn-line btn-sm" type="button" id="chk-del">Borrar la janukiá ahora</button></details>' : '') +
      '<p class="note"><a href="./">Abrir una janukiá nueva</a></p>';
    wirePurpose('lt');
    $('chk-copy').onclick = function () {
      var b = this; (navigator.clipboard ? navigator.clipboard.writeText(shareUrl()) : Promise.reject()).then(function () { b.textContent = 'Copiado ✓'; }).catch(function () { prompt('El enlace:', shareUrl()); });
    };
    $('chk-wa').onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'wa' }); };
    $('lt').onsubmit = function (e) {
      e.preventDefault();
      var p = $('lt-p').value, b = { t: tok(), w: $('lt-w').value, p: p, pt: $('lt-pt').value, n: p ? $('lt-n').value.trim() : '', bb: $('lt-bb').value, par: $('lt-par').value, x: $('lt-x').value };
      if (p && !b.n) { $('lt-err').textContent = 'Escriba el nombre para la dedicatoria o elija «Sin dedicatoria».'; return; }
      store.set('w', b.w);
      $('lt-err').textContent = 'Encendiendo…';
      api('/h/' + H.id + '/light', b).then(function (d) {
        H = d.s; draw();
        var w = $('chk-wall'); if (w) w.scrollIntoView({ block: 'start' });
        if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'light' });
      }).catch(function (er) { $('lt-err').textContent = er.message; });
    };
    if (VER >= 2) wireBakashot();
    if (ADMIN) {
      [].forEach.call(document.querySelectorAll('[data-hide-r]'), function (x) {
        x.onclick = function () { api('/h/' + H.id + '/admin', { a: ADMIN, op: 'hideR', k: +x.getAttribute('data-hide-r') }).then(function (d) { H = d.s; draw(); }); };
      });
      [].forEach.call(document.querySelectorAll('[data-hide]'), function (x) {
        x.onclick = function () { api('/h/' + H.id + '/admin', { a: ADMIN, op: 'hide', k: +x.getAttribute('data-hide') }).then(function (d) { H = d.s; draw(); }); };
      });
      $('chk-alink').onclick = function () {
        var u = location.origin + location.pathname + '?h=' + H.id + '#a=' + ADMIN, b = this;
        (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = 'Copiado ✓'; }).catch(function () { prompt('Enlace de administración:', u); });
      };
      $('chk-del').onclick = function () {
        if (!confirm('¿Borrar la janukiá y todas las velas? Esta acción no se puede deshacer.')) return;
        api('/h/' + H.id + '/admin', { a: ADMIN, op: 'delete' }).then(function () { location.href = './'; });
      };
    }
  }
  // ---------- בקשות מתחת לחנוכייה ----------
  function bakashot() {
    var r = H.r || [];
    return '<section class="chk-bq" aria-labelledby="bq-h"><h3 class="chk-h3" id="bq-h">Pedidos bajo la janukiá</h3>' +
      '<p class="cn-sm">Deje un breve pedido bajo la janukiá: curación, matrimonio, sustento. Cada visitante puede responder amén.</p>' +
      '<details class="cn-d" id="bq-d"' + (r.length ? '' : ' open') + '><summary>Dejar un pedido</summary>' +
      '<form class="k-form" id="bq" novalidate>' +
      '<div class="field"><label for="bq-k">Motivo del pedido</label><select id="bq-k">' +
      '<option value="refua">Curación</option><option value="zivug">Un buen matrimonio</option><option value="parnasa">Buen sustento</option>' +
      '<option value="banim">Descendencia</option><option value="shalom">Paz del hogar</option><option value="yeshua">Salvación</option>' +
      '<option value="hatzlacha">Éxito</option><option value="other">Otro pedido</option></select></div>' +
      '<div class="chk-row"><div class="field"><label for="bq-n">Nombre <span class="opt">(opcional)</span></label><input id="bq-n" maxlength="30" autocomplete="off"></div>' +
      '<div class="field"><label for="bq-bb">Hijo / hija</label><select id="bq-bb"><option value="בן">hijo de</option><option value="בת">hija de</option></select></div>' +
      '<div class="field"><label for="bq-par">Nombre de la madre <span class="opt">(opcional)</span></label><input id="bq-par" maxlength="30" autocomplete="off"></div></div>' +
      '<div class="field"><label for="bq-x" id="bq-x-l">En sus palabras <span class="opt">(opcional, máximo 80 caracteres)</span></label><input id="bq-x" maxlength="80" placeholder="Que regrese a casa con buena salud"></div>' +
      '<p class="cn-sm chk-priv">Sin apellido, teléfono ni dirección. Bastan el nombre y el de la madre.</p>' +
      '<button class="btn btn-gold" type="submit">Dejar el pedido</button><p class="chk-err" id="bq-err" role="alert"></p></form></details>' +
      '<div class="chk-wall" id="bq-wall">' + reqWall() + '</div></section>';
  }
  function reqWall() {
    var r = H.r || [];
    if (!r.length) return '<p class="cn-sm">Todavía no hay pedidos. Sea el primero.</p>';
    return (H.nr > r.length ? '<p class="cn-sm">' + H.nr + ' pedidos. Se muestran los más recientes.</p>' : '') + r.map(function (x) {
      // [k, סוג, שם, טקסט, זמן, אמן]
      var said = store.get('am-' + H.id + '-' + x[0]);
      return '<div class="chk-c chk-r"><div><b>' + esc(reqTitle(x[1], x[2])) + '</b>' + (x[3] ? '<span class="bl">' + esc(x[3]) + '</span>' : '') + '</div>' +
        '<div class="chk-am"><button type="button" class="btn btn-line btn-sm" data-amen="' + x[0] + '"' + (said ? ' disabled' : '') + '>' + (said ? '✓ Dijo amén' : 'Amén') + '</button>' +
        (x[5] ? '<small>Dijeron amén: ' + x[5] + '</small>' : '') +
        (ADMIN ? '<button type="button" class="chk-hide" data-hide-r="' + x[0] + '">Ocultar</button>' : '') + '</div></div>';
    }).join('');
  }
  function wireBakashot() {
    function upd() {
      var o = $('bq-k').value === 'other';
      $('bq-x-l').innerHTML = o ? 'El pedido en pocas palabras <span class="opt">(máximo 80 caracteres)</span>' : 'En sus palabras <span class="opt">(opcional, máximo 80 caracteres)</span>';
    }
    $('bq-k').onchange = upd; upd();
    $('bq').onsubmit = function (e) {
      e.preventDefault();
      var b = { t: tok(), k: $('bq-k').value, n: holyName($('bq-n').value.trim()), bb: $('bq-bb').value, par: holyName($('bq-par').value.trim()), x: holyName($('bq-x').value.trim()) };
      var all = b.n + ' ' + b.par + ' ' + b.x;
      if (b.k === 'other' && !b.x) { $('bq-err').textContent = 'Escriba el pedido en pocas palabras.'; return; }
      if (badWords(all)) { $('bq-err').textContent = 'Por favor, escriba con un lenguaje respetuoso. Es un pedido bajo la janukiá.'; return; }
      if (contactInfo(all)) { $('bq-err').textContent = 'Sin teléfono ni enlaces: solo el nombre y el de la madre.'; return; }
      $('bq-err').textContent = 'Guardando…';
      api('/h/' + H.id + '/ask', b).then(function (d) {
        H = d.s; draw();
        var w = $('bq-h'); if (w) w.scrollIntoView({ block: 'start' });
        if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'bakasha' });
      }).catch(function (er) { $('bq-err').textContent = er.message; });
    };
    wireAmen();
  }
  function wireAmen() {
    [].forEach.call(document.querySelectorAll('[data-amen]'), function (x) {
      x.onclick = function () {
        var k = +x.getAttribute('data-amen');
        x.disabled = true;
        api('/h/' + H.id + '/amen', { t: tok(), k: k }).then(function (d) {
          store.set('am-' + H.id + '-' + k, '1');
          H = d.s;
          $('bq-wall').innerHTML = reqWall(); wireAmen(); wireHideR();
          if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'amen' });
        }).catch(function (er) { x.disabled = false; x.textContent = er.message; });
      };
    });
  }
  function wireHideR() {
    if (!ADMIN) return;
    [].forEach.call(document.querySelectorAll('[data-hide-r]'), function (x) {
      x.onclick = function () { api('/h/' + H.id + '/admin', { a: ADMIN, op: 'hideR', k: +x.getAttribute('data-hide-r') }).then(function (d) { H = d.s; draw(); }); };
    });
  }
  function wall() {
    if (!H.c.length) return '<p class="cn-sm">Todavía no hay velas encendidas. ¡Encienda la primera!</p>';
    return H.c.map(function (x) {
      // [k, מי, מטרה, ניסוח, שם, ברכה, זמן]
      var d = ded(x[2], x[3], x[4]);
      return '<div class="chk-c"><span class="fl" aria-hidden="true"></span><div><b>' + esc(x[1] || 'Una vela') + '</b>' +
        (d ? '<span>' + esc(d) + '</span>' : '') + (x[5] ? '<span class="bl">' + esc(x[5]) + '</span>' : '') + '</div>' +
        (ADMIN ? '<button type="button" class="chk-hide" data-hide="' + x[0] + '">Ocultar</button>' : '') + '</div>';
    }).join('');
  }

  // קודם בודקים שהשרת חי. אם לא – הודעה רגועה במקום שגיאה.
  var m = /[?&]h=([a-z0-9]{6,12})/.exec(location.search);
  var ctl = window.AbortController ? new AbortController() : null;
  if (ctl) setTimeout(function () { ctl.abort(); }, 8000);
  fetch(API + '/ping', ctl ? { signal: ctl.signal } : {}).then(function (r) { return r.json(); }).then(function (d) {
    if (!d || !d.ok) throw new Error('x');
    VER = +d.v || 1;
    if (m) show(m[1]); else newForm();
  }).catch(function () {
    $('chk-app').innerHTML = '<div class="cn-box">' + menorah(1) + '<h2>La janukiá compartida abrirá pronto</h2><p class="cn-sm">La estamos preparando para la fiesta. Mientras tanto, use el tablero de las ocho velas.</p></div>';
  });
})();
