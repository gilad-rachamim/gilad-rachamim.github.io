// "קשר לחיים" – משותף לכל דפי /kelim/shiduchim/: פס ההקדשה, קליטת קישור הזמנה (?h=), הצטרפות לרשימת הפתיחה,
// אזור אישי (פנוי/תפוס, הזמנת חברים, מתנות). שרת: tools/shiduchim-worker. הקוד האישי נשמר ב-localStorage 'sh-me'.
(function () {
  'use strict';
  var API = 'https://shiduchim.gilad4049.workers.dev';
  try { var o = localStorage.getItem('sh-api'); if (o && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) API = o; } catch (e) {}
  var HOME = 'https://hakelim.com/kelim/shiduchim/';
  var HELP_WA = 'https://wa.me/972584049049?text=' + encodeURIComponent('Hola, Gilad Rachamim: me inscribí en «Kesher LeJaim» y por ahora no tengo a quién invitar. Me gustaría recibir la ficha decorada :)');
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim', { how: how }); }
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function api(path, data) {
    var init = data ? { method: 'POST', keepalive: path === '/ev', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {};
    return fetch(API + path, init).then(function (r) { return r.json().then(function (j) { j._status = r.status; return j; }); });
  }
  window.shApi = api;

  // ---------- מקור הגעה (utm) ומדידה אנונימית: רק סוג אירוע + מקור, בלי פרטים אישיים ----------
  var qs = new URLSearchParams(location.search);
  (function () {
    var s = (qs.get('utm_source') || '').toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 20);
    var c = (qs.get('utm_campaign') || '').toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 18);
    var v = s ? (c ? s + '|' + c : s) : (qs.get('h') ? 'invite' : '');
    if (v && !get('sh-src')) set('sh-src', v);
  })();
  // once=true: פעם אחת לכל מכשיר ולכל סוג, כדי שהמספרים יהיו של אנשים ולא של לחיצות חוזרות
  function ev(type, once) {
    try {
      if (once) { if (get('sh-ev-' + type)) return; set('sh-ev-' + type, '1'); }
      api('/ev', { t: type, src: get('sh-src') }).catch(function () {});
      if (type === 'share_click') ga('sh_share', {});
    } catch (e) {}
  }
  function ga(name, p) { try { if (window.gtag) gtag('event', name, p || {}); } catch (e) {} }
  window.shEv = ev;
  // קישור לשיתוף: הקישור האישי אם כבר הצטרפו, אחרת קישור הדף עם utm (כדי שנדע שהגיעו מחבר)
  var REF_UTM = '&utm_source=whatsapp&utm_medium=nirshamim';
  function mine(code) { return HOME + '?h=' + code + REF_UTM; }
  window.shInvite = function (camp) {
    var c = get('sh-code');
    return c ? mine(c) : HOME + '?utm_source=invite&utm_campaign=' + (camp || 'share');
  };
  // לחיצות לכל מדרגה בסולם (7.12.2026): שותפים במיזם, הקדשה, כלי האירועים. נספרות גם ב-GA4 וגם בלוח
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a'); if (!a) return;
    var h = a.getAttribute('href') || '';
    var kind = a.getAttribute('data-sh') === 'shutaf' || a.hasAttribute('data-shutaf-wa') || h.indexOf('/kelim/shutafim/') === 0 ? 'shutaf'
      : h.indexOf('/kelim/shiduchim/hakdasha/') === 0 ? 'hakdasha' : h.indexOf('/kelim/eruim/') === 0 ? 'chupa' : '';
    if (a.getAttribute('data-sh') === 'share') ev('share_click');
    if (!kind) return;
    ga('sh_' + kind + '_click', { page: location.pathname, transport_type: 'beacon' });
    ev(kind + '_click');
  });
  // חזרה מהמייל לכלי
  if (qs.get('utm_source') === 'mail') { ga('sh_mail_back', { campaign: qs.get('utm_campaign') || '' }); ev('mail_back'); }

  // ---------- קישור הזמנה: ?h=CODE ----------
  var h = new URLSearchParams(location.search).get('h');
  if (h && /^[0-9A-Za-z]{5,12}$/.test(h)) set('sh-ref', h);

  // ---------- פס ההקדשה ----------
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var banners = document.querySelectorAll('[data-sh-banner]');
  if (banners.length) fetch('/assets/shiduchim-hakdashot.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) {
    var t = today(), hit = (j.list || []).filter(function (x) { return x.from <= t && t <= x.to; })[0];
    if (!hit) return;
    Array.prototype.forEach.call(banners, function (b) {
      b.textContent = hit.text;
      b.appendChild(el('small', '', 'El mérito de la comunidad: cada shiduj que comienza ahora es gracias a ustedes'));
    });
  }).catch(function () {});

  // ---------- מונה ----------
  var cnt = $('sh-count');
  function counter() {
    if (!cnt) return;
    api('/count').then(function (j) {
      if (typeof j.n !== 'number') return;
      cnt.textContent = '';
      if (!j.n) { cnt.textContent = 'La lista acaba de abrir. Sea de los primeros.'; }
      else { cnt.appendChild(el('b', '', String(j.n))); cnt.appendChild(document.createTextNode(j.open ? ' ya están inscritos' : ' ya están inscritos')); }
      cnt.hidden = false;
      var cc = $('sh-cards');
      if (cc && j.cards >= 20) { cc.textContent = ''; cc.appendChild(el('b', '', String(j.cards))); cc.appendChild(document.createTextNode(' fichas de shiduj ya creadas aquí')); cc.hidden = false; }
    }).catch(function () {});
  }
  counter();

  // טקסטים שמתחלפים בפתיחה: השרת אומר אם המאגר פתוח
  var when = document.querySelectorAll('[data-sh-when]');
  if (when.length) api('/count').then(function (j) {
    if (!j.open) return;
    Array.prototype.forEach.call(when, function (n) { n.hidden = n.getAttribute('data-sh-when') !== 'open'; });
  }).catch(function () {});

  // ---------- להזמין: ווטסאפ, העתקה ומודעה לסטטוס, עם הקישור האישי ----------
  var SHARE = '«Kesher LeJaim» acaba de abrir: citas serias para casarse, gratis, y cada ficha se revisa personalmente. Pensé en usted 💚';
  function poster(done) {
    var c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = 1080; c.height = 1920;
    var g = x.createLinearGradient(0, 0, 1080, 1920); g.addColorStop(0, '#d6185e'); g.addColorStop(1, '#ff8a3d');
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
    x.direction = 'ltr'; x.textAlign = 'center'; x.fillStyle = '#fff';
    function line(t, y, size) { x.font = '800 ' + size + 'px Heebo, Arial, sans-serif'; x.fillText(t, 540, y, 980); }
    line('¿Quiere', 330, 150); line('casarse?', 500, 170);
    x.fillStyle = '#ffe14d'; line('¡Gratis!', 760, 240);
    x.fillStyle = '#fff'; line('Kesher LeJaim 💍', 1000, 120);
    line('Citas serias para casarse', 1120, 66); line('Cada ficha se revisa', 1220, 66);
    line('Sin suscripción, sin anuncios', 1320, 66); line('☕ El primer café es un regalo', 1420, 66);
    x.fillStyle = '#fff'; x.fillRect(90, 1530, 900, 150);
    x.fillStyle = '#b1104c'; x.direction = 'ltr'; line('hakelim.com/kelim/shiduchim', 1630, 58);
    x.fillStyle = '#fff'; line('Proyecto de jésed, sin fines de lucro', 1800, 50);
    c.toBlob(done, 'image/png');
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-sh-invite]'), function (box) {
    var where = box.getAttribute('data-sh-invite'), row = el('div', 'sh-row'), note = el('p', 'sh-msg', '');
    function url() { return window.shInvite(where); }
    var wa = el('a', 'sh-big', 'Enviar a un amigo por WhatsApp'); wa.target = '_blank'; wa.rel = 'noopener';
    function fill() { wa.href = 'https://wa.me/?text=' + encodeURIComponent(SHARE + url()); }
    fill(); wa.addEventListener('click', function () { fill(); ev('share_click'); });
    var cp = el('button', 'btn btn-line', 'Copiar el enlace'); cp.type = 'button';
    cp.addEventListener('click', function () {
      ev('share_click');
      var u = url();
      if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { note.textContent = 'Enlace copiado ✓'; }, function () { note.textContent = u; });
      else note.textContent = u;
    });
    var ad = el('button', 'btn btn-line', 'Cartel para el estado'); ad.type = 'button';
    ad.addEventListener('click', function () {
      poster(function (b) {
        ev('share_click');
        var f = new File([b], 'kesher-lachaim.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], text: SHARE + url() }).catch(function () {}); return; }
        var a = el('a'); a.href = URL.createObjectURL(b); a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
        note.textContent = 'El cartel se descargó. Publíquelo en su estado y agregue el enlace.';
      });
    });
    row.appendChild(wa); row.appendChild(cp); row.appendChild(ad); box.appendChild(row); box.appendChild(note);
  });

  // ---------- הצטרפות ----------
  var form = $('sh-join'), me = $('sh-mebox');
  var ERR = {
    email: 'La dirección de correo no parece válida.', gender: 'Elija: hombre o mujer.', age: 'La inscripción está abierta a partir de los 18 años.', area: 'Elija una zona.',
    agree: 'Debe aceptar la declaración para inscribirse.', limit: 'Hoy hubo demasiadas inscripciones desde la misma red. Inténtelo mañana.'
  };
  function say(node, text, bad) { node.textContent = text; node.className = 'sh-msg' + (bad ? ' err' : ''); }
  function pressed(group) { var b = form.querySelector('[data-g="' + group + '"] [aria-pressed="true"]'); return b ? b.value : ''; }
  if (form) {
    form.addEventListener('click', function (e) {
      var b = e.target.closest('[data-g] button'); if (!b) return;
      Array.prototype.forEach.call(b.parentNode.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    });
    // מילוי מראש של המייל למי שהגיע מדף המתנה "30 שאלות" (4.12.2026)
    try { var pm = get('sh-prefill'); if (pm && !form.elements.email.value) form.elements.email.value = pm; } catch (e) {}
    // מילוי מראש מהכרטיס שכבר נבנה בטלפון
    try {
      var k = JSON.parse(get('sh-kartis') || 'null');
      if (k) {
        if (k.age) form.elements.age.value = k.age;
        if (k.area) form.elements.area.value = k.area;
        if (k.gender) { var gb = form.querySelector('[data-g="gender"] [value="' + k.gender + '"]'); if (gb) gb.click(); }
      }
    } catch (e) {}
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = $('sh-join-msg'), btn = form.querySelector('[type="submit"]');
      var d = { email: form.elements.email.value.trim(), gender: pressed('gender'), age: parseInt(form.elements.age.value, 10), area: form.elements.area.value,
        status: pressed('status') || 'free', shabbat: pressed('shabbat'), agree: form.elements.agree.checked, ref: get('sh-ref'), src: get('sh-src') };
      var bad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email) ? 'email' : !d.gender ? 'gender' : !(d.age >= 18 && d.age <= 99) ? 'age' : !d.area ? 'area' : !d.agree ? 'agree' : '';
      if (bad) { say(msg, ERR[bad], true); return; }
      btn.disabled = true; say(msg, 'Guardando…');
      join(d).then(function (j) {
        btn.disabled = false;
        if (j.error) { say(msg, ERR[j.error] || 'No se pudo guardar por ahora. Inténtelo de nuevo en unos minutos.', true); return; }
        if (j.exists) { say(msg, 'Este correo ya está en la lista. El área personal se abre en el teléfono con el que se inscribió, o con el enlace enviado por correo.'); loginButton(msg, d.email); return; }
        say(msg, ''); counter(); showMe(true); goBack(msg);
      }).catch(function () { btn.disabled = false; say(msg, 'No hay conexión con el servidor por el momento. Inténtelo de nuevo en unos minutos.', true); });
    });
  }

  // הרשמה אחת לכל המקומות (דף הפתיחה, ובונה הכרטיס שרושם ומעלה בלחיצה אחת)
  function join(d) {
    return api('/join', d).then(function (j) {
      if (j.error || j.exists) return j;
      set('sh-me', j.token); set('m30-kg', d.gender); kitMail(d.email, d.gender, j.token, j.code); used('join'); set('sh-prefill', ''); if (d.ref) ga('sh_ref_join', { src: get('sh-src') }); try { if (window.gtag) gtag('event', 'sh_join', { src: get('sh-src') }); if (window.fbq) fbq('track', 'CompleteRegistration', { content_name: 'kesher_lachaim_join' }); } catch (e2) {}
      return j;
    });
  }
  window.shJoin = join;
  window.shJoinErr = ERR;

  // מי שהגיע להירשם מתוך בונה הכרטיס חוזר לשם להעלות אותו (השהיה קצרה כדי שהמדידה והמייל יישלחו)
  function goBack(msg) {
    var to = { kartis: '/kelim/shiduchim/kartis/#maagar', maagar: '/kelim/shiduchim/maagar/' }[get('sh-back')];
    if (!to) return;
    set('sh-back', '');
    if (msg) say(msg, '¡Inscripción completada! Lo llevamos de vuelta…');
    setTimeout(function () { location.href = to; }, 1500);
  }
  function loginButton(msg, email) {
    var b = el('button', 'btn btn-line btn-sm', 'Enviarme un enlace de acceso por correo'); b.type = 'button';
    b.onclick = function () {
      b.disabled = true;
      api('/login', { email: email }).then(function (j) { say(msg, j.ok ? 'Le llegará un enlace de acceso por correo. Revise también el correo no deseado.' : 'No se pudo enviar por ahora. Inténtelo más tarde.', !j.ok); })
        .catch(function () { b.disabled = false; });
    };
    msg.appendChild(document.createElement('br')); msg.appendChild(b);
  }

  // 5.12.2026: המתנה השנייה (מה כותבים אחרי הפגישה) נשלחת גם במייל, דרך צינור הלידים (מקור "קשר לחיים: הצטרפות")
  function kitMail(email, g, token, code) {
    try {
      var fd = new FormData();
      fd.append('email', email); fd.append('מקור', 'קשר לחיים: הצטרפות'); fd.append('מגדר', g); fd.append('קוד', token || ''); fd.append('הזמנה', code || ''); fd.append('_page', location.pathname);
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) { fd.append(k, qs.get(k) || ''); });
      fetch('https://script.google.com/macros/s/AKfycbxgWe4xxaclqfzmOD_E0hOg2XDr2genZZyvAcf0hpHw_AHkgvQAqDop-XjdURdARYNx-Q/exec', { method: 'POST', body: fd, mode: 'no-cors', keepalive: true }).catch(function () {});
    } catch (e) {}
  }

  // ---------- אזור אישי ----------
  function showMe(scroll) {
    var t = get('sh-me');
    if (!me || !t) return;
    api('/me', { t: t }).then(function (j) {
      if (j._status === 404) { set('sh-me', ''); return; }
      if (j.ok) { render(j, t, scroll); if (location.hash === '#me') goBack(); }
    }).catch(function () {});
  }
  function render(j, t, scroll) {
    set('sh-code', j.code);
    var invite = mine(j.code), personal = HOME + '#me=' + t;
    if (form) form.hidden = true;
    me.hidden = false;
    $('sh-free').setAttribute('aria-pressed', j.status === 'free' ? 'true' : 'false');
    $('sh-taken').setAttribute('aria-pressed', j.status === 'taken' ? 'true' : 'false');
    $('sh-state').textContent = j.status === 'free' ? 'Su estado con nosotros: libre.' : 'Su estado con nosotros: con pareja por ahora. ¡Mucho éxito! Puede volver a «Libre» en cualquier momento.';
    $('sh-refs').textContent = j.referrals === 0 ? 'Todavía no se ha inscrito ningún amigo con su enlace.' : j.referrals === 1 ? 'Ya se inscribió un amigo gracias a usted. ¡Uno más y la ficha dorada es suya!' : j.referrals + ' amigos se inscribieron gracias a usted. ¡Gracias!';
    var gold = j.referrals >= 2;
    $('sh-gold').hidden = !gold; $('sh-nogold').hidden = gold;
    if (gold) set('sh-zahav', '1');
    var text = 'Me inscribí en «Kesher LeJaim»: shidujim para quienes de verdad quieren casarse, gratis y con regalos. Usted me conoce, ¿quizás también le convenga?' + invite;
    $('sh-wa').href = 'https://wa.me/?text=' + encodeURIComponent(text);
    $('sh-help').href = HELP_WA;
    if ($('sh-sheli')) $('sh-sheli').href = '/kelim/shiduchim/sheli/?c=' + j.code;
    $('sh-copy').onclick = function () { copy(text, this, 'Copiado ✓'); used('invite_copy'); ev('share_click'); };
    $('sh-copyme').onclick = function () { copy(personal, this, 'Enlace personal copiado ✓'); };
    $('sh-wa').onclick = function () { used('invite_wa'); ev('share_click'); };
    if (scroll) me.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function copy(text, btn, done) {
    var old = btn.textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () {
      btn.textContent = done; setTimeout(function () { btn.textContent = old; }, 2500);
    }).catch(function () { window.prompt('Para copiar:', text); });
  }
  if (me) {
    me.addEventListener('click', function (e) {
      var s = e.target.closest('[data-status]'), t = get('sh-me');
      if (s) api('/status', { t: t, status: s.getAttribute('data-status') }).then(function (j) { if (j.ok) { render(j, t); used('status'); } })
        .catch(function () { $('sh-state').textContent = 'No se pudo actualizar por ahora. Inténtelo de nuevo.'; });
      if (e.target.closest('#sh-leave') && window.confirm('¿Retirarse de la lista de apertura? Sus datos se borrarán.')) {
        api('/leave', { t: t }).then(function (j) { if (j.ok) { set('sh-me', ''); me.hidden = true; if (form) { form.hidden = false; form.reset(); say($('sh-join-msg'), 'Sus datos fueron borrados. Siempre puede volver.'); } counter(); } }).catch(function () {});
      }
      // "התארסתי": סימון בלבד, לא נשלחת שום הודעה
      if (e.target.closest('#sh-engaged') && window.confirm('¡Mazal tov! ¿Indicar que usted se comprometió?')) {
        api('/status', { t: t, status: 'engaged' }).then(function (j) { if (j.ok) { render(j, t); $('sh-state').textContent = '¡¡Mazal tov!! 🎉 Que construyan un hogar fiel en Israel.'; used('engaged'); ev('engaged', true); } })
          .catch(function () { $('sh-state').textContent = 'No se pudo actualizar por ahora. Inténtelo de nuevo.'; });
      }
      if (e.target.closest('#sh-print30')) {
        document.body.appendChild($('sh-30'));
        document.body.classList.add('sh-printing'); used('print30'); window.print();
        setTimeout(function () { document.body.classList.remove('sh-printing'); }, 500);
      }
    });
    showMe(location.hash === '#me');
  }
})();
