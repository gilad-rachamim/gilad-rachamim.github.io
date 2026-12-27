/* טרמפים – /kelim/kehila/trempim/
   השרת: trempim.gilad4049.workers.dev (Cloudflare Worker + D1). כניסה: Google Identity Services.
   כתובות: Photon (OpenStreetMap). מסלול: OSRM. */
(function () {
  'use strict';
  var API = 'https://trempim.gilad4049.workers.dev';
  // בדיקה מקומית בלבד: ?api=http://127.0.0.1:8799
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) { var qa = new URLSearchParams(location.search).get('api'); if (qa) API = qa; }
  var CLIENT_ID = '811978831024-vp67lekd6gmffh9sq07jqapvjvmdpudn.apps.googleusercontent.com';
  var CAL_SCOPE = 'https://www.googleapis.com/auth/calendar.events.readonly';
  var TOKEN_KEY = 'trempim_token';
  var $ = function (id) { return document.getElementById(id); };
  var used = function (how) { try { window.toolUsed && window.toolUsed('trempim', { how: how }); } catch (e) {} };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var lsGet = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var lsSet = function (k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };

  var token = lsGet(TOKEN_KEY);
  var me = null;
  // קישור הזמנה אישי (?ref=): נשמר עד הכניסה הראשונה
  var REF_KEY = 'trempim_ref';
  (function () { var r = new URLSearchParams(location.search).get('ref'); if (r && /^[a-z0-9]{6,12}$/.test(r)) lsSet(REF_KEY, r); })();

  /* ---------- דרגות ---------- */
  var LV = [null, { ic: '🥉', name: 'Conductor solidario' }, { ic: '🥈', name: 'Conductor fiel' }, { ic: '🥇', name: 'Pilar del proyecto' }];
  function badge(level, amb) {
    var l = LV[level];
    return (l ? '<span class="tp-lv lv' + level + '" title="' + l.name + '">' + l.ic + ' ' + l.name + '</span>' : '') + (amb ? '<span class="tp-lv amb" title="Embajador del barrio">💎</span>' : '');
  }
  function starsOf(n) { return '★★★★★'.slice(0, n) + '<span class="off">' + '★★★★★'.slice(n) + '</span>'; }

  /* ---------- שרת ---------- */
  function api(path, data) {
    var opt = { method: data === undefined ? 'GET' : 'POST', headers: {} };
    if (token) opt.headers.Authorization = 'Bearer ' + token;
    if (data !== undefined) { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(data); }
    return fetch(API + path, opt).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 401) { logout(true); }
        if (!r.ok) { var e = new Error(j.error || 'http ' + r.status); e.code = j.error; throw e; }
        return j;
      });
    });
  }
  var ERR = {
    'not on route': 'Sus puntos ya no están en la ruta del conductor.', 'full': 'Ya no hay lugar en este viaje.', 'ride gone': 'El viaje fue cancelado.',
    'date': 'Fecha no válida (hasta 30 días de anticipación).', 'time': 'Falta la hora.', 'route': 'No pude calcular la ruta.', 'phone': 'El número de teléfono parece incorrecto.',
    'name': 'Falta el nombre.', 'agree': 'Marque que tiene más de 18 años y que acepta las reglas.', 'paybox': 'El enlace de PayBox parece incorrecto.', 'profile': 'Complete su perfil.',
    'seats': 'En taxi, 3 pasajeros como máximo.', 'too many rides': 'Ya tiene muchos viajes abiertos.', 'too many requests': 'Ha enviado muchas solicitudes hoy. Inténtelo de nuevo mañana.', 'place out of range': 'La dirección está fuera de Israel.',
    'already rated': 'Ya calificó este viaje.', 'too early': 'Podrá calificar después del viaje.', 'stars': 'Elija la cantidad de estrellas.',
    'too many wants': 'Ya tiene 10 solicitudes «Avísenme». Elimine una de la lista e inténtelo de nuevo.', 'blocked': 'La cuenta está bloqueada. Puede escribirle a Gilad Rachamim.',
  };
  var errText = function (e) { return ERR[e && e.code] || 'Ocurrió un error. Inténtelo de nuevo en un momento.'; };

  /* ---------- תאריכים ---------- */
  var LET = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Shab'];
  var DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'Shabat'];
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function addDays(n) { var d = new Date(); d.setDate(d.getDate() + n); return ymd(d); }
  function dayLabel(s) {
    if (s === addDays(0)) return 'hoy';
    if (s === addDays(1)) return 'mañana';
    var d = new Date(s + 'T12:00:00');
    return 'el ' + DAYS[d.getDay()] + ' ' + d.getDate() + '.' + (d.getMonth() + 1);
  }
  function price(km, rate) { return rate ? Math.max(5, Math.round(km * rate)) : 0; }
  // מונית: אותו תעריף מונה כמו בשרת (משרד התחבורה, בתוקף מ-01.04.2026). א' ביום חול, ב' בערב ובשבת, ג' בלילה של שישי ושבת.
  var TAXI = { start: 12.46, booking: 5.78, a: 1.95, b: 2.34, c: 2.73, over10: 1.84 };
  function taxiRate(date, time) {
    var wd = new Date((date || addDays(0)) + 'T12:00:00').getDay(), t = +(time || '12:00').slice(0, 2) * 60 + +(time || '12:00').slice(3, 5);
    var day = t >= 360 && t <= 1260;
    if (wd === 6) return day && t <= 1140 ? TAXI.b : TAXI.c;
    if (wd === 5 && !day) return t > 1380 || t < 360 ? TAXI.c : TAXI.b;
    return day ? TAXI.a : TAXI.b;
  }
  function taxiFare(km, min, date, time) { var r = taxiRate(date, time); return Math.round(TAXI.start + TAXI.booking + km * r + min * r + Math.max(0, km - 10) * TAXI.over10); }

  /* ---------- כתובות: השלמה אוטומטית ---------- */
  function photonLabel(p) {
    var a = p.properties || {};
    var street = a.street ? a.street + (a.housenumber ? ' ' + a.housenumber : '') : '';
    var main = a.name && a.name !== a.street ? a.name : street || a.name || '';
    var sub = [a.name && street && a.name !== a.street ? street : '', a.city || a.town || a.village || a.county || ''].filter(Boolean).join(', ');
    return { main: main || sub, sub: main ? sub : '', label: [main, a.city || a.town || a.village || ''].filter(function (x, i, arr) { return x && arr.indexOf(x) === i; }).join(', ') };
  }
  // Photon (OpenStreetMap). בישראל אין בו מספרי בתים, אז: מחפשים בלי המספר, מעדיפים את העיר שנכתבה
  // ואת האזור של המשתמש, ומחזירים את המספר לתווית. lang=default = שמות בעברית כמו במפה.
  var BIAS_KEY = 'trempim_bias';
  function bias() { try { var b = JSON.parse(lsGet(BIAS_KEY) || 'null'); if (b && b.lat) return b; } catch (e) {} return null; }
  function setBias(p) { lsSet(BIAS_KEY, JSON.stringify({ lat: +p.lat.toFixed(3), lng: +p.lng.toFixed(3) })); }
  function splitNum(q) {
    var m = q.match(/(^|\s)(\d{1,4}[א-ת]?)(?=\s|,|$)/);
    return m ? { num: m[2], text: (q.slice(0, m.index) + ' ' + q.slice(m.index + m[0].length)).replace(/\s+/g, ' ').replace(/\s*,\s*,/g, ',').trim() } : { num: '', text: q };
  }
  function geocode(q) {
    var sp = splitNum(q.replace(/[״]/g, '"'));
    if (sp.text.length < 2) return Promise.resolve([]);
    var b = bias() || { lat: 31.78, lng: 35.05 };
    var u = 'https://photon.komoot.io/api/?limit=12&lang=default&lat=' + b.lat + '&lon=' + b.lng + '&location_bias_scale=0.4&bbox=34.2,29.4,35.95,33.4&q=' + encodeURIComponent(sp.text);
    var words = sp.text.split(/[\s,]+/).filter(function (w) { return w.length > 2; });
    return fetch(u).then(function (r) { return r.json(); }).then(function (j) {
      var seen = {};
      return (j.features || []).filter(function (f) {
        var a = f.properties || {};
        if (a.countrycode !== 'IL' && a.countrycode !== 'PS') return false;
        // תחנות אוטובוס וצמתים ("א/ב") רק מבלבלים
        return !(a.osm_value === 'bus_stop' || a.osm_key === 'public_transport' || a.osm_value === 'platform' || /\//.test(a.name || ''));
      }).map(function (f, i) {
        var l = photonLabel(f), a = f.properties || {};
        var city = a.city || a.town || a.village || '';
        var isStreet = a.type === 'street' || (a.osm_key === 'highway' && !a.housenumber);
        var main = l.main, label = l.label;
        if (sp.num && isStreet) { main = (a.name || a.street) + ' ' + sp.num; label = main + (city ? ', ' + city : ''); }
        // ניקוד: עיר שנכתבה בחיפוש קודם, ואחר כך הסדר של Photon (שכבר מתחשב באזור)
        var score = i;
        words.forEach(function (w) { if (city && city.indexOf(w) >= 0) score -= 20; });
        if (main && main.indexOf(sp.text.split(',')[0].trim()) === 0) score -= 8;
        // עיר או שכונה בשם שנכתב קודמת למסעדה או חנות באותה עיר
        if (a.osm_key === 'place' && main && main.indexOf(sp.text.split(',')[0].trim()) === 0) score -= 60;
        return { label: label, main: main, sub: l.sub || city, lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0], score: score };
      }).filter(function (it) { var k = it.label; if (seen[k]) return false; seen[k] = 1; return true; })
        .sort(function (x, y) { return x.score - y.score; }).slice(0, 7);
    });
  }
  function reverse(lat, lng) {
    return fetch('https://photon.komoot.io/reverse?lang=default&lat=' + lat + '&lon=' + lng).then(function (r) { return r.json(); }).then(function (j) {
      var f = (j.features || [])[0];
      return f ? photonLabel(f).label : 'Mi ubicación';
    }).catch(function () { return 'Mi ubicación'; });
  }
  // כל שדה כתובת זוכר את הנקודה שנבחרה (input._place)
  function autocomplete(input) {
    var ul = document.createElement('ul'); ul.className = 'tp-sug'; ul.hidden = true;
    input.parentNode.appendChild(ul);
    var timer, items = [], idx = -1;
    function close() { ul.hidden = true; idx = -1; }
    function pick(it) { input.value = it.label; input._place = { label: it.label, lat: it.lat, lng: it.lng }; setBias(it); close(); input.dispatchEvent(new Event('placechange')); }
    input.addEventListener('input', function () {
      input._place = null;
      clearTimeout(timer);
      var q = input.value.trim();
      if (q.length < 3) { close(); return; }
      timer = setTimeout(function () {
        geocode(q).then(function (list) {
          if (input.value.trim() !== q) return;
          items = list; idx = -1;
          ul.innerHTML = list.map(function (it, i) { return '<li data-i="' + i + '">' + esc(it.main) + (it.sub ? '<small>' + esc(it.sub) + '</small>' : '') + '</li>'; }).join('');
          ul.hidden = !list.length;
        }).catch(close);
      }, 300);
    });
    input.addEventListener('keydown', function (e) {
      if (ul.hidden) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); idx = (idx + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; [].forEach.call(ul.children, function (li, i) { li.classList.toggle('on', i === idx); }); }
      else if (e.key === 'Enter' && idx >= 0) { e.preventDefault(); pick(items[idx]); }
      else if (e.key === 'Escape') close();
    });
    ul.addEventListener('mousedown', function (e) { var li = e.target.closest('li'); if (li) { e.preventDefault(); pick(items[+li.getAttribute('data-i')]); } });
    input.addEventListener('blur', function () { setTimeout(close, 150); });
  }
  // אם לא בחרו מהרשימה – לוקחים את התוצאה הראשונה
  function placeOf(input) {
    if (input._place) return Promise.resolve(input._place);
    var q = input.value.trim();
    if (!q) return Promise.reject(new Error('empty'));
    return geocode(q).then(function (l) {
      if (!l.length) throw new Error('notfound');
      input._place = { label: l[0].label, lat: l[0].lat, lng: l[0].lng };
      input.value = l[0].label;
      setBias(l[0]);
      return input._place;
    });
  }
  function hereInto(input, btn) {
    if (!navigator.geolocation) return;
    btn.disabled = true; btn.textContent = 'Localizando...';
    navigator.geolocation.getCurrentPosition(function (pos) {
      var lat = +pos.coords.latitude.toFixed(5), lng = +pos.coords.longitude.toFixed(5);
      reverse(lat, lng).then(function (label) {
        input.value = label; input._place = { label: label, lat: lat, lng: lng }; setBias({ lat: lat, lng: lng });
        btn.disabled = false; btn.textContent = 'Mi ubicación';
      });
    }, function () { btn.disabled = false; btn.textContent = 'Mi ubicación'; alert('No fue posible obtener la ubicación. Puede escribir una dirección.'); }, { timeout: 12000, maximumAge: 60000 });
  }

  /* ---------- מסלול ---------- */
  function routeOf(a, b) {
    var u = 'https://router.project-osrm.org/route/v1/driving/' + a.lng + ',' + a.lat + ';' + b.lng + ',' + b.lat + '?overview=simplified&geometries=geojson';
    return fetch(u).then(function (r) { return r.json(); }).then(function (j) {
      var r = j.routes && j.routes[0];
      if (!r) throw new Error('route');
      var pts = r.geometry.coordinates.map(function (c) { return [+c[1].toFixed(5), +c[0].toFixed(5)]; });
      if (pts.length > 1400) { var step = Math.ceil(pts.length / 1400); pts = pts.filter(function (p, i) { return i % step === 0 || i === pts.length - 1; }); }
      return { km: r.distance / 1000, min: r.duration / 60, pts: pts };
    });
  }

  /* ---------- קישורים ---------- */
  var waze = function (p) { return 'https://waze.com/ul?ll=' + p.lat + ',' + p.lng + '&navigate=yes'; };
  function waPhone(ph, text) { var n = String(ph || '').replace(/\D/g, '').replace(/^0/, '972'); return 'https://wa.me/' + n + (text ? '?text=' + encodeURIComponent(text) : ''); }
  function calLink(title, date, time, mins, where, details) {
    var s = date.replace(/-/g, '') + 'T' + time.replace(':', '') + '00';
    var t = new Date(date + 'T' + time + ':00'); t.setMinutes(t.getMinutes() + Math.max(15, Math.round(mins || 30)));
    var e = ymd(t).replace(/-/g, '') + 'T' + String(t.getHours()).padStart(2, '0') + String(t.getMinutes()).padStart(2, '0') + '00';
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&ctz=Asia/Jerusalem&text=' + encodeURIComponent(title) + '&dates=' + s + '/' + e +
      '&location=' + encodeURIComponent(where || '') + '&details=' + encodeURIComponent(details || '');
  }
  var PAGE = 'https://hakelim.com/kelim/kehila/trempim/';

  /* ---------- מונים ---------- */
  function loadStats() {
    fetch(API + '/stats').then(function (r) { return r.json(); }).then(function (s) {
      if (!s || s.rides == null) return;
      $('tp-stats').innerHTML = '<span><b>' + s.rides + '</b> viajes abiertos</span><span><b>' + s.users + '</b> miembros del proyecto</span><span><b>' + s.joined + '</b> aventones aceptados</span>' +
        (s.taxis ? '<span><b>' + s.taxis + '</b> taxis compartidos</span>' : '') +
        (s.wants ? '<span><b>' + s.wants + '</b> ' + (s.wants === 1 ? 'persona busca' : 'personas buscan') + ' un aventón</span>' : '');
    }).catch(function () {});
  }

  /* ---------- מחשבון ---------- */
  function initCalc() {
    autocomplete($('tc-from')); autocomplete($('tc-to'));
    $('tc-go').addEventListener('click', function () {
      var res = $('tc-res');
      res.textContent = 'Calculando...';
      Promise.all([placeOf($('tc-from')), placeOf($('tc-to'))]).then(function (pp) { return routeOf(pp[0], pp[1]); }).then(function (r) {
        var km = Math.round(r.km * 10) / 10;
        res.innerHTML = '<div class="tp-big">' + price(km, 1) + ' ₪ <small>por pasajero, a 1 ₪ el km</small></div>' +
          '<p>' + km + ' km · aprox.' + Math.round(r.min) + ' min de camino sin tráfico. Gasolina para el conductor: aprox.' + Math.round(km * 0.75) + ' ₪. Tope del proyecto (x1,5): ' + price(km, 1.5) + ' ₪.</p>' +
          taxiSplitText(taxiFare(km, r.min));
        used('calc');
      }).catch(function () { res.textContent = 'No encontré una de las direcciones. Intente escribir la calle y la ciudad.'; });
    });
  }

  // כמה כל אחד משלם במונית כשמתחלקים
  function taxiSplitText(fare) {
    return '<div class="tp-pay tp-taxi-calc">🚕 <b>Solo en taxi: aprox.' + fare + ' ₪.</b> Entre dos: ' + Math.round(fare / 2) + ' ₪ cada uno · entre tres: ' + Math.round(fare / 3) +
      ' ₪ · entre cuatro: ' + Math.round(fare / 4) + ' ₪. <small>Estimación según la tarifa del taxímetro del Ministerio de Transporte, con reserva, sin tráfico. El taxímetro es el que manda.</small></div>';
  }

  /* ---------- כניסה ---------- */
  function initGoogle() {
    if (CLIENT_ID === 'PENDING') { $('tp-login-msg').textContent = 'El ingreso se abrirá pronto.'; return; }
    var tries = 0;
    (function wait() {
      if (window.google && google.accounts && google.accounts.id) {
        google.accounts.id.initialize({ client_id: CLIENT_ID, callback: onCredential, ux_mode: 'popup', auto_select: false });
        google.accounts.id.renderButton($('tp-gbtn'), { theme: 'filled_black', size: 'large', text: 'continue_with', shape: 'pill', locale: 'es' });
      } else if (tries++ < 60) setTimeout(wait, 250);
      else $('tp-login-msg').textContent = 'No fue posible cargar el ingreso con Google. Intente actualizar.';
    })();
  }
  function onCredential(resp) {
    $('tp-login-msg').textContent = 'Ingresando...';
    api('/auth', { credential: resp.credential, ref: lsGet(REF_KEY) || '' }).then(function (j) {
      token = j.token; lsSet(TOKEN_KEY, token); lsSet(REF_KEY, null); me = j.user; used('login'); showApp();
    }).catch(function () { $('tp-login-msg').textContent = 'El ingreso falló. Inténtelo de nuevo.'; });
  }
  function logout(silent) {
    if (!silent) pushOff(token);
    token = null; me = null; lsSet(TOKEN_KEY, null);
    setGuest();
    if (!silent && window.google && google.accounts) google.accounts.id.disableAutoSelect();
  }
  // אורח: רואה את החיפוש, הלוח והטופס; כניסה רק כשמבקשים, מפרסמים או שומרים "להודיע לי"
  function setGuest() {
    $('tp-guest').hidden = false; $('tp-main').hidden = false;
    ['tp-me', 'tp-rank', 'tp-cert', 'tp-profile', 'tp-badge', 'rd-wants'].forEach(function (id) { $(id).hidden = true; });
    $('dr-list').innerHTML = '<p class="kh-empty">Después de ingresar, sus viajes publicados aparecerán aquí.</p>';
    $('tp-push-slot').innerHTML = '';
  }
  var loggedIn = function () { return !!(token && me && me.ready); };
  var pending = null;
  // פעולה שצריכה כניסה: נשמרת, ורצה מיד אחרי הכניסה (והשלמת הפרופיל)
  function needLogin(why, fn) {
    pending = fn;
    if (token && !me) return; // עוד בודקים את הכניסה השמורה
    var w = $('tp-login-why'); w.textContent = why; w.hidden = false;
    var box = $('tp-login-box');
    box.classList.add('flash'); setTimeout(function () { box.classList.remove('flash'); }, 2500);
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    used('login_ask');
  }
  function runPending() {
    if (!pending) return;
    var f = pending; pending = null; $('tp-login-why').hidden = true;
    setTimeout(f, 60);
  }

  function showApp() {
    $('tp-guest').hidden = true; $('tp-me').hidden = false;
    renderMe();
    if (!me.ready) {
      $('tp-profile').hidden = false; $('tp-main').hidden = true;
      $('pf-name').value = me.name || ''; $('pf-phone').value = me.phone || ''; $('pf-paybox').value = me.paybox || '';
      $('pf-board').checked = me.board !== false;
    } else {
      $('tp-profile').hidden = true; $('tp-main').hidden = false;
      loadInbox(); loadMyRides(); loadWants();
      pushSync().then(function () { if (lsGet('trempim_acted')) offerPush($('tp-push-slot')); });
      runPending();
      // הגיעו מתזכורת ביומן: ישר ל"שוב כמו בפעם הקודמת"
      if (location.hash === '#again') { tab('drive'); setTimeout(function () { $('dr-again').scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 300); }
    }
  }
  function renderMe() {
    var stars = me.rating ? ' · ★ ' + me.rating + ' (' + me.ratingN + ')' : '';
    $('tp-me').innerHTML = '<div class="who">' + (me.pic ? '<img src="' + esc(me.pic) + '" alt="" referrerpolicy="no-referrer">' : '') +
      '<div><b>' + esc(me.name) + '</b> ' + badge(me.level, me.amb) + '<div class="pts">' + (me.points || 0) + ' puntos de ayuda mutua' + stars + '</div></div></div>' +
      '<div><button type="button" id="tp-edit">Editar perfil</button> · <button type="button" id="tp-out">Cerrar sesión</button></div>';
    $('tp-out').onclick = function () { logout(false); };
    $('tp-edit').onclick = function () { me.ready = false; showApp(); };
    renderRank();
  }

  /* ---------- סולם המעמד: איפה אני ומה חסר ---------- */
  function nextStep() {
    var s = me.stats || { active: 0, waiting: 0, approved: 0, refs: 0 }, lv = me.level || 0;
    var one = function (n, a, b) { return n === 1 ? a : 'Falta ' + n + ' ' + b; };
    if (lv === 0) {
      var n = Math.max(1, 3 - s.active);
      return { pct: s.active / 3, to: LV[1], text: one(n, 'Falta 1 viaje fijo activo', 'viajes fijos activos') + ' para llegar a ser' + LV[1].ic + ' ¡Conductor solidario!' };
    }
    if (lv < 3) {
      var A = lv === 1 ? 6 : 10, B = lv === 1 ? 10 : 30;
      var pa = s.active / A, pb = s.approved / B;
      var t = pa >= pb ? one(A - s.active, 'Falta 1 viaje fijo activo', 'viajes fijos activos') : one(B - s.approved, 'Falta aceptar 1 pasajero', 'pasajeros por aceptar');
      return { pct: Math.max(pa, pb), to: LV[lv + 1], text: t + ' para llegar a ser' + LV[lv + 1].ic + ' ' + LV[lv + 1].name + '!' };
    }
    return { pct: 1, to: null, text: 'Usted está en la cima: pilar del proyecto. ¡Gracias!' };
  }
  function cnt(n, one, many) { return n === 1 ? one : n + ' ' + many; }
  function renderRank() {
    var box = $('tp-rank');
    if (!me.ready) { box.hidden = true; return; }
    var s = me.stats || { active: 0, waiting: 0, approved: 0, refs: 0 }, st = nextStep();
    var invite = PAGE + '?ref=' + encodeURIComponent(me.refCode || '');
    var h = '<div class="tp-rank-top"><div><span class="tp-rank-pts">' + (me.points || 0) + '</span> puntos de ayuda mutua</div>' +
      (me.level ? '<div>' + badge(me.level, me.amb) + '</div>' : '<div class="kh-hint">Todavía sin insignia</div>') + '</div>' +
      '<div class="tp-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(st.pct * 100) + '"><i style="width:' + Math.round(Math.min(1, st.pct) * 100) + '%"></i></div>' +
      '<p class="tp-next">' + st.text + '</p>' +
      '<p class="kh-hint">' + cnt(s.active, '1 viaje fijo activo', 'viajes fijos activos') + ' · ' + cnt(s.approved, '1 pasajero aceptado', 'pasajeros aceptados') +
      (s.waiting ? ' · ' + (s.waiting === 1 ? '1 viaje fijo pendiente' : s.waiting + ' viajes fijos pendientes') + ' de activarse (después de dos semanas, o en cuanto alguien se sume)' : '') + '</p>' +
      '<div class="acts">' +
      (me.level ? '<button class="btn btn-gold btn-sm" type="button" id="tp-cert-open">🎖️ Mi diploma de honor</button>' : '') +
      '<button class="btn btn-line btn-sm" type="button" id="tp-pts-open">Detalle de puntos</button>' +
      '<a class="btn btn-line btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent('Súmese a los aventones del barrio: quienes manejan publican, quienes van por la ruta se suman. Gratis o con una participación justa en la gasolina: ' + invite) + '">💎 Invitar conductores (' + s.refs + '/5)</a>' +
      '</div><div id="tp-pts" hidden></div>';
    box.innerHTML = h; box.hidden = false;
    if ($('tp-cert-open')) $('tp-cert-open').onclick = openCert;
    $('tp-pts-open').onclick = loadPoints;
  }
  var REASON = { upload: 'Publicación de un viaje', upload_regular: 'Publicación de un viaje fijo', upload_cancel: 'Viaje cancelado rápidamente', active: 'Viaje fijo activo 🎉', approve: 'Pasajero aceptado', approve_free: 'Pasajero gratuito aceptado', approve_cancel: 'Pasajero aceptado y luego cancelado', warm: 'Comentario cálido de 5 estrellas', before: 'Puntos anteriores al detalle' };
  function loadPoints() {
    var box = $('tp-pts');
    if (!box.hidden) { box.hidden = true; return; }
    box.hidden = false; box.innerHTML = '<p class="kh-hint">Cargando...</p>';
    api('/me/points').then(function (j) {
      box.innerHTML = j.log.length ? '<ul class="tp-log">' + j.log.map(function (x) {
        var d = new Date(x.created);
        return '<li><b class="' + (x.points < 0 ? 'neg' : '') + '">' + (x.points > 0 ? '+' : '') + x.points + '</b> ' + esc(REASON[x.reason] || x.reason) +
          (x.from_label ? ' <small>' + esc(x.from_label) + ' ← ' + esc(x.to_label) + '</small>' : '') + ' <small>' + d.getDate() + '.' + (d.getMonth() + 1) + '</small></li>';
      }).join('') + '</ul>' : '<p class="kh-hint">Todavía no hay puntos. Publicar un viaje fijo suma 5 puntos de inmediato.</p>';
    }).catch(function () { box.innerHTML = '<p class="kh-hint">No fue posible cargar.</p>'; });
  }

  /* ---------- תעודת הוקרה דיגיטלית ---------- */
  var SERIF = '"Frank Ruhl Libre", "David Libre", David, serif', SANS = '"Assistant", Arial, sans-serif';
  var CERT_WHY = {
    1: 'Por viajes fijos que abrieron camino a los vecinos',
    2: 'Por numerosos viajes fijos y pasajeros, con corazón y fidelidad',
    3: 'Por haberse convertido en pilar del proyecto de aventones, y por un ‘jesed que no se detiene',
  };
  function drawCert() {
    var c = $('tp-cert-canvas'), ctx = c.getContext('2d'), W = c.width, H = c.height, M = 46;
    var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#f6efdd'); g.addColorStop(1, '#ead9b4');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 6; ctx.strokeRect(M, M, W - 2 * M, H - 2 * M);
    ctx.lineWidth = 2; ctx.strokeRect(M + 16, M + 16, W - 2 * M - 32, H - 2 * M - 32);
    [[M + 36, M + 36, 1, 1], [W - M - 36, M + 36, -1, 1], [M + 36, H - M - 36, 1, -1], [W - M - 36, H - M - 36, -1, -1]].forEach(function (p) {
      ctx.beginPath(); ctx.moveTo(p[0], p[1] + 70 * p[3]); ctx.lineTo(p[0], p[1]); ctx.lineTo(p[0] + 70 * p[2], p[1]); ctx.stroke();
      ctx.beginPath(); ctx.arc(p[0] + 18 * p[2], p[1] + 18 * p[3], 5, 0, Math.PI * 2); ctx.fillStyle = '#8a6a2a'; ctx.fill();
    });
    ctx.direction = 'ltr'; ctx.textAlign = 'right'; ctx.fillStyle = '#8a6a2a'; ctx.font = '600 30px ' + SANS; ctx.fillText('בס"ד', W - M - 70, M + 90);
    ctx.textAlign = 'center';
    var lv = Math.min(3, me.level || 1), L = LV[lv], y = 300;
    function line(t, font, color, dy) { ctx.font = font; ctx.fillStyle = color; ctx.fillText(t, W / 2, y); y += dy; }
    function wrap(t, font, color, maxW, lh) {
      ctx.font = font; var words = t.split(' '), cur = '', out = [];
      words.forEach(function (w) { var test = cur ? cur + ' ' + w : w; if (ctx.measureText(test).width > maxW && cur) { out.push(cur); cur = w; } else cur = test; });
      if (cur) out.push(cur);
      out.forEach(function (l) { line(l, font, color, lh); });
    }
    line('Diploma de honor', '700 112px ' + SERIF, '#6b4f1a', 90);
    line('—  ✦  —', '400 34px ' + SANS, '#8a6a2a', 120);
    line(L.ic, '400 150px ' + SANS, '#6b4f1a', 90);
    line(L.name, '700 72px ' + SERIF, '#6b4f1a', 110);
    line('Otorgado a', '400 42px ' + SANS, '#241d14', 110);
    wrap(me.name || '', '700 104px ' + SERIF, '#241d14', W - 300, 120);
    y += 10;
    wrap(CERT_WHY[lv], '400 44px ' + SANS, '#241d14', W - 320, 62);
    var s = me.stats || {};
    y += 10;
    line(cnt(s.active, '1 viaje fijo activo', 'viajes fijos activos') + ' · ' + cnt(s.approved, '1 pasajero', 'pasajeros'), '600 36px ' + SANS, '#8a6a2a', 70);
    var heb = '';
    try { heb = new Intl.DateTimeFormat('es-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()); } catch (e) {}
    line(heb || new Date().toLocaleDateString('es-419'), '400 34px ' + SANS, '#8a6a2a', 0);
    // חתימה
    var sy = H - M - 170;
    ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(W / 2 - 200, sy); ctx.lineTo(W / 2 + 200, sy); ctx.stroke();
    ctx.font = '700 40px ' + SERIF; ctx.fillStyle = '#6b4f1a'; ctx.fillText('Gilad Rachamim', W / 2, sy + 50);
    ctx.font = '400 28px ' + SANS; ctx.fillStyle = '#6b5d45'; ctx.fillText('Aventones del barrio · Las herramientas de Gilad Rachamim', W / 2, sy + 95);
  }
  function openCert() {
    var box = $('tp-cert'); box.hidden = false;
    var go = function () { drawCert(); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('700 40px "Frank Ruhl Libre"'), document.fonts.load('400 30px "Assistant"')]).then(go, go); else go();
    used('cert');
  }
  function certBlob(cb) { $('tp-cert-canvas').toBlob(cb, 'image/png'); }
  function initCert() {
    $('tp-cert-x').onclick = function () { $('tp-cert').hidden = true; };
    $('tp-cert-dl').onclick = function () {
      certBlob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'diploma-aventones.png'; document.body.appendChild(a); a.click(); a.remove(); used('cert_dl'); });
    };
    $('tp-cert-share').onclick = function () {
      var text = '¡Recibí un diploma de honor de los aventones del barrio! Quienes manejan publican, quienes van por la ruta se suman: ' + PAGE + (me.refCode ? '?ref=' + me.refCode : '');
      certBlob(function (b) {
        var f = new File([b], 'teuda-trempim.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: text }).then(function () { used('cert_share'); }).catch(function () {});
        else { window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener'); used('cert_share'); }
      });
    };
  }

  /* ---------- לוח הכבוד ---------- */
  function loadBoard() {
    fetch(API + '/leaders').then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.leaders) return;
      $('tp-board').hidden = false;
      $('tp-board-list').innerHTML = j.leaders.length ? j.leaders.map(function (x) {
        return '<li><b>' + esc(x.name) + '</b> ' + badge(x.level, x.amb) +
          '<span class="meta">' + x.points + ' puntos este mes' + (x.rating ? ' · ★ ' + x.rating + ' (' + x.ratingN + ')' : '') + (x.cert ? ' · 🎖️ recibió diploma de honor' : '') + '</span></li>';
      }).join('') : '<li class="kh-empty">El mes apenas comienza. El primero en publicar un viaje fijo aparecerá aquí de primero.</li>';
    }).catch(function () {});
  }
  function initProfile() {
    $('tp-profile').addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = $('pf-msg'); msg.textContent = 'Guardando...';
      api('/me', { name: $('pf-name').value, phone: $('pf-phone').value, paybox: $('pf-paybox').value.trim(), agreed: $('pf-agree').checked, board: $('pf-board').checked })
        .then(function (j) { me = j.user; msg.textContent = ''; showApp(); })
        .catch(function (err) { msg.textContent = errText(err); });
    });
  }

  /* ---------- לשוניות ---------- */
  function initTabs() {
    document.querySelectorAll('.tp-tabs button').forEach(function (b) {
      b.addEventListener('click', function () { tab(b.getAttribute('data-tab')); });
    });
  }
  function tab(name) {
    if (name === 'inbox' && !loggedIn()) { needLogin('Para ver sus solicitudes, hay que ingresar.', function () { tab('inbox'); }); return; }
    document.querySelectorAll('.tp-tabs button').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-tab') === name); });
    document.querySelectorAll('.tp-pane').forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== name; });
    if (name === 'inbox') loadInbox();
    if (name === 'drive') loadMyRides();
    keepPushOffer();
  }
  // הצעת ההתראות יושבת בכרטיס של הפעולה. עוברים ללשונית אחרת – היא עוברת למעלה, מעל הלשוניות, כדי שלא תיעלם
  function keepPushOffer() {
    var x = document.querySelector('.tp-push'), slot = $('tp-push-slot');
    if (x && slot && x.parentNode !== slot && !x.offsetParent) slot.appendChild(x);
  }
  function chips(id, multi) {
    var box = $(id);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (multi) b.classList.toggle('on');
      else box.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      box.dispatchEvent(new Event('change'));
    });
  }
  var chipVal = function (id, attr) { var b = $(id).querySelector('button.on'); return b ? b.getAttribute(attr) : null; };

  /* ---------- טרמפיסט ---------- */
  var lastSearch = null, lastWhen = 'today';
  function initRider() {
    autocomplete($('rd-from')); autocomplete($('rd-to'));
    chips('rd-when'); chips('rd-radius');
    $('rd-here').addEventListener('click', function () { hereInto($('rd-from'), $('rd-here')); });
    $('rd-form').addEventListener('submit', function (e) { e.preventDefault(); search(); });
  }
  function search() {
    var msg = $('rd-msg'), list = $('rd-list');
    msg.textContent = 'Buscando quién pasa cerca de usted...'; list.innerHTML = '';
    var w = chipVal('rd-when', 'data-w'); lastWhen = w;
    var dates = w === 'today' ? [addDays(0)] : w === 'tomorrow' ? [addDays(1)] : [0, 1, 2, 3, 4, 5, 6].map(addDays);
    Promise.all([placeOf($('rd-from')), placeOf($('rd-to'))]).then(function (pp) {
      lastSearch = { from: pp[0], to: pp[1], dates: dates, radius: +chipVal('rd-radius', 'data-r') };
      return api('/search', lastSearch);
    }).then(function (j) {
      used('search'); rememberPlace(lastSearch.from); rememberPlace(lastSearch.to);
      lastMatches = j.matches;
      msg.textContent = j.matches.length ? 'Viajes que pasan cerca de usted (' + j.matches.length + ') :' : '';
      list.innerHTML = j.matches.length ? j.matches.map(matchHtml).join('') :
        '<p class="kh-empty">Todavía nadie pasa por aquí a esa hora. El proyecto crece gracias a personas como usted: envíe la página al grupo del barrio.</p>' + wantOfferHtml();
    }).catch(function (err) {
      msg.textContent = err.message === 'notfound' || err.message === 'empty' ? 'No encontré la dirección. Escriba la calle y la ciudad, y después elija de la lista.' : errText(err);
    });
  }
  function matchHtml(m, i) {
    var d = m.driver;
    var stars = d.rating ? ' · ★ ' + d.rating + ' (' + d.ratingN + ')' : '';
    var near = m.pickupKm < 0.1 ? 'muy cerca de usted' : m.pickupKm < 1 ? Math.round(m.pickupKm * 1000 / 50) * 50 + ' m de usted' : m.pickupKm + ' km de usted';
    var act;
    if (m.taxi) return taxiMatchHtml(m, i, near, stars);
    if (m.mine) act = '<span class="tp-st ' + m.mine.status + '">' + (m.mine.status === 'approved' ? '¡Aceptado! Vea la pestaña Solicitudes' : 'Solicitud enviada, esperando al conductor') + '</span>';
    else act = (m.price ? '<span class="tp-price">' + m.price + ' ₪</span><button type="button" class="go" data-req="' + i + '" data-mode="paid">Pedir con participación</button>' : '<span class="tp-price tp-free">Gratis</span>') +
      '<button type="button" data-req="' + i + '" data-mode="free">' + (m.price ? 'Pedir gratis' : 'Pedir sumarme') + '</button>';
    var said = (d.said || []).map(function (c) {
      return '<blockquote class="tp-said"><span class="tp-stars">' + starsOf(c.stars) + '</span> "' + esc(c.text) + '" <small>– ' + esc(c.by) + '</small>' +
        ' <button type="button" class="tp-flag" data-flag="' + esc(c.id) + '" title="Reportar un comentario ofensivo">Reportar</button></blockquote>';
    }).join('');
    return '<div class="kh-item tp-match" data-i="' + i + '">' +
      '<div class="top"><b>' + esc(d.name) + ' ' + badge(d.level, d.amb) + ' · pasa cerca de usted a las ' + esc(m.pass) + '</b><span>' + esc(dayLabel(m.date)) + ' · ' + (m.seatsLeft === 1 ? '1 lugar libre' : 'Falta ' + m.seatsLeft + ' lugares') + '</span></div>' +
      '<p>' + esc(m.from) + ' ← ' + esc(m.to) + (m.regular ? '<span class="tp-reg">Viaje fijo</span>' : '') + '</p>' +
      '<p class="lbl">' + near + ' · su viaje ' + m.segKm + ' km' + stars + '</p>' +
      (m.note ? '<p>' + esc(m.note) + '</p>' : '') + said +
      '<div class="acts">' + act + '</div></div>';
  }
  // כרטיס מונית: החלק המשוער של המבקש, וכמה הוא חוסך מול מונית לבד
  function taxiMatchHtml(m, i, near, stars) {
    var t = m.taxi, d = m.driver;
    var act = m.mine ? '<span class="tp-st ' + m.mine.status + '">' + (m.mine.status === 'approved' ? '¡Aceptado! Vea la pestaña Solicitudes' : 'Solicitud enviada, esperando aprobación') + '</span>' :
      '<span class="tp-price">aprox.' + m.price + ' ₪</span><button type="button" class="go" data-req="' + i + '" data-mode="paid">Pedir compartir el taxi</button>';
    return '<div class="kh-item tp-match tp-taxi" data-i="' + i + '">' +
      '<div class="top"><b><span class="tp-kind">🚕 Taxi</span> ' + esc(d.name) + ' · pasa cerca de usted a las ' + esc(m.pass) + '</b><span>' + esc(dayLabel(m.date)) + ' · ' + (m.seatsLeft === 1 ? '1 lugar' : 'Falta ' + m.seatsLeft + ' lugares') + '</span></div>' +
      '<p>' + esc(m.from) + ' ← ' + esc(m.to) + (m.regular ? '<span class="tp-reg">Viaje fijo</span>' : '') + '</p>' +
      '<p class="lbl">' + near + ' · su viaje ' + m.segKm + ' km' + stars + '</p>' +
      '<p class="tp-save">El taxi completo: aprox.' + t.fare + ' ₪. ' + (t.split === 'km' ? 'Reparto por kilómetro: ' : 'Reparto en partes iguales, ' + t.people + ' pasajeros: ') +
      'su parte: aprox. <b>' + m.price + ' ₪</b>' + (t.save ? ' en lugar de aprox.' + t.alone + ' ₪ solo en taxi. <b>Ahorra aprox.' + t.save + ' ₪.</b>' : '.') + '</p>' +
      (m.note ? '<p>' + esc(m.note) + '</p>' : '') +
      '<div class="acts">' + act + '</div></div>';
  }
  var lastMatches = [];
  function initRiderActions() {
    $('rd-list').addEventListener('click', function (e) {
      var wp = e.target.closest('#wt-part button');
      if (wp) { $('wt-part').querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === wp); }); return; }
      if (e.target.closest('#wt-save')) { saveWant(); return; }
      var f = e.target.closest('button[data-flag]');
      if (f) {
        var why = prompt('¿Cuál es el problema de este comentario? (Gilad Rachamim lo revisará)', 'comentario ofensivo');
        if (why === null) return;
        f.disabled = true;
        api('/report', { rating: f.getAttribute('data-flag'), text: (why || 'comentario ofensivo').slice(0, 600) })
          .then(function () { f.textContent = 'Reportado, gracias'; used('report'); }).catch(function () { f.disabled = false; alert('El reporte no se envió. Inténtelo de nuevo.'); });
        return;
      }
      var b = e.target.closest('button[data-req]'); if (!b) return;
      var card = b.closest('.tp-match');
      var m = lastMatches[+b.getAttribute('data-req')];
      if (!m) return;
      if (!loggedIn()) { needLogin('Para pedir sumarse, ingrese una vez con Google. Enseguida retomamos su solicitud.', function () { if (document.body.contains(b)) b.click(); }); return; }
      var note = prompt(m.taxi ? '¿Un mensaje para quien pide el taxi? (opcional)' : '¿Un mensaje para el conductor? (opcional)', '');
      if (note === null) return;
      b.disabled = true;
      api('/requests', { ride: m.ride, date: m.date, pickup: lastSearch.from, drop: lastSearch.to, mode: b.getAttribute('data-mode'), msg: note })
      .then(function () {
        used('request');
        card.querySelector('.acts').innerHTML = '<span class="tp-st pending">Solicitud enviada. ' + (m.taxi ? 'Quien pide el taxi' : 'El conductor') + ' la está recibiendo ahora, y usted verá su aprobación en la pestaña Solicitudes.</span>';
        acted(card);
      }).catch(function (err) { b.disabled = false; alert(errText(err)); });
    });
  }

  /* ---------- נהג ---------- */
  var drRoute = null;
  function initDriver() {
    autocomplete($('dr-from')); autocomplete($('dr-to'));
    chips('dr-kind'); chips('dr-days', true); chips('dr-mode'); chips('dr-split');
    $('dr-mode').addEventListener('change', function () {
      var tx = isTaxiMode();
      $('dr-car-f').hidden = tx; $('dr-taxi-f').hidden = !tx; $('dr-taxi-hint').hidden = !tx;
      $('dr-go').textContent = tx ? 'Calcular el precio del taxi y publicar' : 'Calcular la ruta y publicar';
      $('dr-note').placeholder = tx ? 'Se pide por Gett, se puede esperar 5 minutos' : 'Se recoge en la entrada del barrio, sin fumar';
      showRoute();
    });
    $('dr-split').addEventListener('change', function () {
      $('dr-split-hint').textContent = chipVal('dr-split', 'data-s') === 'km' ? 'Cada pasajero paga según su parte del camino: quien hace la mitad paga menos.' : 'Todos los pasajeros del taxi pagan lo mismo.';
      showRoute();
    });
    $('dr-tseats').addEventListener('change', showRoute);
    $('dr-date').value = addDays(0); $('dr-date').min = addDays(0); $('dr-date').max = addDays(30);
    $('dr-here').addEventListener('click', function () { hereInto($('dr-from'), $('dr-here')); });
    $('dr-kind').addEventListener('change', function () {
      var reg = chipVal('dr-kind', 'data-k') === 'regular';
      $('dr-days-f').hidden = !reg; $('dr-date-f').hidden = reg;
    });
    ['dr-from', 'dr-to'].forEach(function (id) { $(id).addEventListener('input', function () { drRoute = null; $('dr-route').innerHTML = ''; }); });
    $('dr-rate').addEventListener('change', showRoute);
    $('dr-form').addEventListener('submit', function (e) { e.preventDefault(); publish(); });
    $('dr-list').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-close]'); if (!b) return;
      if (!confirm('¿Cancelar el viaje? Las personas aceptadas verán que está cancelado.')) return;
      api('/rides/' + b.getAttribute('data-close') + '/close', {}).then(loadMyRides).catch(function (err) { alert(errText(err)); });
    });
    $('dr-cal').addEventListener('click', importCalendar);
  }
  var isTaxiMode = function () { return chipVal('dr-mode', 'data-m') === 'taxi'; };
  function showRoute() {
    if (!drRoute) return;
    var rate = +$('dr-rate').value, km = Math.round(drRoute.km * 10) / 10;
    if (isTaxiMode()) {
      var reg = chipVal('dr-kind', 'data-k') === 'regular';
      var fare = taxiFare(km, drRoute.min, reg ? addDays(0) : $('dr-date').value, $('dr-time').value);
      var n = +$('dr-tseats').value + 1;
      $('dr-route').innerHTML = '<b>' + km + ' km · aprox.' + Math.round(drRoute.min) + ' min · taxi aprox.' + fare + ' ₪.</b> ' +
        (chipVal('dr-split', 'data-s') === 'km' ? 'Cada pasajero paga según sus km, y el resto se reparte.' :
          'Si la cantidad de pasajeros adicionales es de ' + (n - 1) + ', cada uno paga aprox.' + Math.round(fare / n) + ' ₪, y usted ahorra aprox.' + (fare - Math.round(fare / n)) + ' ₪.') +
        ' Gana 10 puntos de ayuda mutua por pasajero.';
      return;
    }
    $('dr-route').innerHTML = '<b>' + km + ' km · aprox.' + Math.round(drRoute.min) + ' min.</b> ' +
      (rate ? 'Quien hace todo el camino participa con' + price(km, rate) + ' ₪; quien hace solo una parte paga según sus km (mínimo 5 ₪).' : 'Gratis. Gana puntos de ayuda mutua por cada pasajero.');
  }
  function publish() {
    var msg = $('dr-msg');
    if (!loggedIn()) { needLogin('Para publicar un viaje, ingrese una vez con Google. Lo que escribió se conserva, y el viaje se publicará enseguida.', publish); return; }
    var reg = chipVal('dr-kind', 'data-k') === 'regular';
    var days = [].map.call($('dr-days').querySelectorAll('button.on'), function (b) { return +b.getAttribute('data-d'); });
    if (reg && !days.length) { msg.textContent = 'Elija al menos un día.'; return; }
    msg.textContent = 'Calculando la ruta...';
    var from, to, sent;
    Promise.all([placeOf($('dr-from')), placeOf($('dr-to'))]).then(function (pp) {
      from = pp[0]; to = pp[1];
      return drRoute ? drRoute : routeOf(from, to);
    }).then(function (r) {
      drRoute = r; showRoute();
      msg.textContent = 'Publicando...';
      var data = { from: from, to: to, time: $('dr-time').value, seats: +$('dr-seats').value, rate: +$('dr-rate').value, km: r.km, min: r.min, route: r.pts, note: $('dr-note').value };
      if (isTaxiMode()) { data.kind = 'taxi'; data.split = chipVal('dr-split', 'data-s'); data.seats = +$('dr-tseats').value; data.rate = 0; }
      if (reg) data.days = days; else data.date = $('dr-date').value;
      sent = data;
      return api('/rides', data);
    }).then(function (j) {
      var tx = isTaxiMode();
      used(tx ? 'publish-taxi' : 'publish');
      var got = j && j.ride && j.ride.points;
      var when = reg ? 'los ' + days.map(function (d) { return LET[d]; }).join(' ') : dayLabel($('dr-date').value);
      var link = j && j.ride && j.ride.id ? PAGE + '?r=' + j.ride.id + '&utm_source=wa_ride' : PAGE;
      var share = tx ? 'Voy a tomar un taxi ' + when + ' a las ' + $('dr-time').value + ' desde ' + from.label + ' hacia ' + to.label + '. Quienes van por la ruta están invitados a sumarse, y se reparte el taxímetro. Para pedirlo, un clic: ' + link :
        'Voy a manejar ' + when + ' a las ' + $('dr-time').value + ' desde ' + from.label + ' hacia ' + to.label + ', y tengo lugar. Quienes van por la ruta están invitados a sumarse, se pide con un clic: ' + link;
      msg.innerHTML = '¡Viaje publicado! Todos los que van por la ruta lo verán.' + (got ? ' <b>+' + got + ' puntos de ayuda mutua</b>' + (reg ? ', y 15 más cuando quede activo.' : '.') : '') +
        '<div class="tp-share"><a class="btn btn-gold btn-sm" target="_blank" rel="noopener" id="dr-wa" href="https://wa.me/?text=' + encodeURIComponent(share) + '">📣 Enviar al grupo de WhatsApp del barrio</a>' +
        (navigator.share ? '<button type="button" class="btn btn-line btn-sm" id="dr-share">Compartir de otra forma</button>' : '') + '</div>';
      $('dr-wa').addEventListener('click', function () { used('share_ride'); });
      if ($('dr-share')) $('dr-share').addEventListener('click', function () { navigator.share({ text: share }).then(function () { used('share_ride'); }).catch(function () {}); });
      drRoute = null; $('dr-route').innerHTML = '';
      if (!sent.days) { $('dr-msg').insertAdjacentHTML('beforeend', afterOnce(sent)); wireAfter(sent); }
      rememberRide(sent); loadMyRides(); loadStats(); refreshMe(); loadOpen();
      acted(msg);
    }).catch(function (err) {
      msg.textContent = err.message === 'notfound' || err.message === 'empty' ? 'No encontré la dirección. Escriba la calle y la ciudad, y después elija de la lista.' : err.message === 'route' ? 'No fue posible calcular la ruta entre los dos puntos.' : errText(err);
    });
  }
  function loadMyRides() {
    if (!token || !me || !me.ready) return;
    api('/rides/mine').then(function (j) {
      $('dr-list').innerHTML = j.rides.length ? j.rides.map(function (r) {
        var when = r.days ? 'Fijo: ' + r.days.split(',').map(function (d) { return LET[+d]; }).join(' ') : dayLabel(r.date);
        var tx = r.kind === 'taxi';
        return '<div class="kh-item' + (tx ? ' tp-taxi' : '') + '"><div class="top"><b>' + (tx ? '<span class="tp-kind">🚕 Taxi</span> ' : '') + esc(when) + ' · ' + esc(r.time) + '</b><span>' + r.seats + ' lugares · ' +
          (tx ? 'aprox.' + r.fare + ' ₪, ' + (r.split === 'km' ? 'según los km' : 'en partes iguales') : r.rate ? r.rate + ' ₪ el km' : 'gratis') + '</span></div>' +
          '<p>' + esc(r.from_label) + ' ← ' + esc(r.to_label) + ' · ' + r.km + ' km</p>' +
          (r.pending ? '<p class="lbl">' + r.pending + ' personas piden sumarse – vea la pestaña Solicitudes</p>' : '') +
          (r.approved ? '<p class="lbl">Aceptados: ' + r.approved + '</p>' : '') +
          (r.days ? (r.active ? '<p class="tp-active">✓ Viaje activo · recibió 15 puntos</p>' :
            '<p class="lbl">Quedará activo (+15) en ' + Math.max(1, 14 - Math.floor((Date.now() - r.created) / 864e5)) + ' días, o en cuanto alguien se sume</p>') : '') +
          '<div class="acts"><button type="button" data-close="' + esc(r.id) + '">Cancelar el viaje</button></div></div>';
      }).join('') : '<p class="kh-empty">Todavía no ha publicado ningún viaje.</p>';
    }).catch(function () {});
  }

  /* ---------- יומן גוגל → טרמפים (מה ש-Waze מתכנן) ---------- */
  var calEvents = [];
  function importCalendar() {
    var box = $('dr-cal-list');
    if (!(window.google && google.accounts && google.accounts.oauth2) || CLIENT_ID === 'PENDING') { box.innerHTML = '<p class="kh-empty">La importación todavía no está disponible. Intente actualizar.</p>'; return; }
    var client = google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID, scope: CAL_SCOPE, prompt: '',
      callback: function (t) {
        if (!t || !t.access_token) { box.innerHTML = '<p class="kh-empty">No se autorizó el acceso al calendario.</p>'; return; }
        box.innerHTML = '<p class="kh-empty">Leyendo la próxima semana...</p>';
        var now = new Date(), end = new Date(Date.now() + 8 * 864e5);
        fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime&maxResults=50&timeMin=' + now.toISOString() + '&timeMax=' + end.toISOString(),
          { headers: { Authorization: 'Bearer ' + t.access_token } })
          .then(function (r) { return r.json(); }).then(function (j) {
            calEvents = (j.items || []).filter(function (ev) { return ev.location && ev.start && ev.start.dateTime; });
            used('calendar');
            box.innerHTML = calEvents.length ? '<div class="kh-sec"><h2>Viajes del calendario</h2>' + calEvents.map(function (ev, i) {
              var s = new Date(ev.start.dateTime);
              return '<div class="kh-item"><div class="top"><b>' + esc(ev.summary || 'Evento') + '</b><span>' + esc(dayLabel(ymd(s))) + ' · ' + String(s.getHours()).padStart(2, '0') + ':' + String(s.getMinutes()).padStart(2, '0') + '</span></div>' +
                '<p>' + esc(ev.location) + '</p><div class="acts"><button type="button" class="go" data-ev="' + i + '">Convertirlo en aventón</button></div></div>';
            }).join('') + '</div>' : '<p class="kh-empty">No hay eventos con dirección en la próxima semana. Un evento con dirección en el calendario = un viaje que Waze planificará.</p>';
            try { google.accounts.oauth2.revoke(t.access_token, function () {}); } catch (e) {}
          }).catch(function () { box.innerHTML = '<p class="kh-empty">No fue posible leer el calendario.</p>'; });
      },
    });
    client.requestAccessToken();
  }
  function initCalendarPick() {
    $('dr-cal-list').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-ev]'); if (!b) return;
      var ev = calEvents[+b.getAttribute('data-ev')]; if (!ev) return;
      var s = new Date(ev.start.dateTime);
      // יוצאים חצי שעה לפני האירוע (אפשר לשנות)
      var dep = new Date(s.getTime() - 30 * 60000);
      document.querySelector('#dr-kind [data-k="once"]').click();
      $('dr-date').value = ymd(dep);
      $('dr-time').value = String(dep.getHours()).padStart(2, '0') + ':' + String(dep.getMinutes()).padStart(2, '0');
      $('dr-to').value = ev.location; $('dr-to')._place = null; drRoute = null;
      $('dr-note').value = ev.summary ? 'En camino a' + ev.summary.slice(0, 60) : '';
      $('dr-msg').textContent = 'Lo completé desde el calendario. Revise «Salida desde...» y la hora, y publique.';
      $('dr-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ---------- בקשות ---------- */
  var inboxData = null;
  function loadInbox() {
    if (!token || !me || !me.ready) return;
    api('/inbox').then(function (j) {
      inboxData = j;
      var pend = j.asDriver.filter(function (x) { return x.status === 'pending'; }).length;
      var b = $('tp-badge'); b.hidden = !pend; b.textContent = pend;
      document.title = document.title.replace(/^\(\d+\) /, '');
      if (pend) document.title = '(' + pend + ') ' + document.title;
      $('ib-driver').innerHTML = j.asDriver.length ? j.asDriver.map(driverReqHtml).join('') : '<p class="kh-empty">Todavía no hay solicitudes. Cuando alguien pida sumarse a su viaje, aparecerá aquí.</p>';
      $('ib-rider').innerHTML = j.asRider.length ? j.asRider.map(riderReqHtml).join('') : '<p class="kh-empty">Todavía no ha enviado ninguna solicitud.</p>';
    }).catch(function () {});
  }
  var ST = { pending: 'Pendiente', approved: 'Aceptado', declined: 'Esta vez no', cancelled: 'Cancelado' };
  function rateBtn(x, who) {
    return x.canRate ? '<button type="button" class="go" data-rate="' + x.id + '" data-who="' + esc(who) + '">⭐ Calificar</button>' : '';
  }
  // טופס דירוג קטן בתוך הכרטיס
  function rateForm(b) {
    var card = b.closest('.tp-match'), id = b.getAttribute('data-rate');
    if (card.querySelector('.tp-rate')) return;
    var f = document.createElement('div'); f.className = 'tp-rate';
    f.innerHTML = '<p>¿Cómo le fue con ' + esc(b.getAttribute('data-who')) + '?</p><div class="tp-starpick" role="radiogroup">' +
      [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-s="' + n + '" aria-label="' + n + ' estrellas">★</button>'; }).join('') + '</div>' +
      '<textarea maxlength="200" placeholder="Unas palabras amables (opcional, máx. 200 caracteres). Un comentario cálido con 5 estrellas le da 5 puntos de ayuda mutua"></textarea>' +
      '<div class="acts"><button type="button" class="ok" data-send>Enviar calificación</button></div><p class="res" aria-live="polite"></p>';
    card.appendChild(f);
    var stars = 0;
    f.addEventListener('click', function (e) {
      var s = e.target.closest('[data-s]');
      if (s) { stars = +s.getAttribute('data-s'); [].forEach.call(f.querySelectorAll('[data-s]'), function (x) { x.classList.toggle('on', +x.getAttribute('data-s') <= stars); }); return; }
      if (!e.target.closest('[data-send]')) return;
      var res = f.querySelector('.res');
      if (!stars) { res.textContent = 'Elija la cantidad de estrellas.'; return; }
      e.target.disabled = true;
      api('/ratings', { request: id, stars: stars, text: f.querySelector('textarea').value })
        .then(function () { used('rate'); f.innerHTML = '<p class="tp-active">¡Gracias! La calificación quedó guardada.</p>'; b.remove(); })
        .catch(function (err) { e.target.disabled = false; res.textContent = errText(err); });
    });
  }
  function money(x) { return x.price ? x.price + ' ₪ de participación en la gasolina' : 'Gratis'; }
  function driverReqHtml(x) {
    var r = x.rider;
    var acts = '';
    if (x.status === 'pending') {
      acts = '<button type="button" class="ok" data-act="approve" data-id="' + x.id + '">' + (x.kind === 'taxi' ? 'Aceptar en el taxi' : 'Aceptar' + (x.mode === 'paid' && x.price ? ' (' + x.price + ' ₪)' : '')) + '</button>' +
        (x.mode === 'paid' && x.price && x.kind !== 'taxi' ? '<button type="button" data-act="approve-free" data-id="' + x.id + '">Aceptar gratis</button>' : '') +
        '<button type="button" class="no" data-act="decline" data-id="' + x.id + '">Esta vez no</button>';
    } else if (x.canRate) {
      acts = rateBtn(x, r.name.split(' ')[0]);
    } else if (x.status === 'approved' && x.kind === 'taxi') {
      var tt = 'Hola ' + r.name.split(' ')[0] + ', soy ' + me.name.split(' ')[0] + ' de los aventones. Nos vemos ' + dayLabel(x.date) + ' hacia las ' + x.pass + ' en ' + x.pickup.label +
        ', y estaré con el taxi. Su parte según el taxímetro: aprox.' + x.price + ' ₪, por Bit después del viaje.';
      acts = '<a href="' + waPhone(r.phone, tt) + '" target="_blank" rel="noopener">WhatsApp a ' + esc(r.name.split(' ')[0]) + '</a>' +
        '<a href="' + waze(x.pickup) + '" target="_blank" rel="noopener">Punto de encuentro:' + esc(x.pickup.label) + ' (Waze)</a>' +
        '<a href="' + calLink('Taxi compartido con ' + r.name, x.date, x.pass, 20, x.pickup.label, 'Teléfono: ' + r.phone + '\n' + PAGE) + '" target="_blank" rel="noopener">Calendario</a>' +
        '<button type="button" data-act="cancel" data-id="' + x.id + '">Cancelar</button>';
    } else if (x.status === 'approved') {
      var t = 'Hola ' + r.name.split(' ')[0] + ', soy ' + me.name.split(' ')[0] + ' de los aventones. Paso a recogerle ' + dayLabel(x.date) + ' hacia las ' + x.pass + ' en ' + x.pickup.label + '.';
      acts = '<a href="' + waPhone(r.phone, t) + '" target="_blank" rel="noopener">WhatsApp a ' + esc(r.name.split(' ')[0]) + '</a>' +
        '<a href="' + waze(x.pickup) + '" target="_blank" rel="noopener">Waze al punto de recogida</a>' +
        '<a href="' + calLink('Aventones: recoger a ' + r.name, x.date, x.pass, 20, x.pickup.label, 'Teléfono: ' + r.phone + '\n' + PAGE) + '" target="_blank" rel="noopener">Calendario (y Waze)</a>' +
        '<button type="button" data-act="cancel" data-id="' + x.id + '">Cancelar</button>';
    }
    var tx = x.kind === 'taxi';
    return '<div class="kh-item tp-match' + (tx ? ' tp-taxi' : '') + '"><div class="top"><b>' + (tx ? '<span class="tp-kind">🚕 Taxi</span> ' : '') + esc(r.name) + (r.rating ? ' · ★ ' + r.rating : '') + '</b><span class="tp-st ' + x.status + '">' + (x.canRate ? 'Viaje pasado' : ST[x.status]) + '</span></div>' +
      '<p>' + esc(dayLabel(x.date)) + ' · ' + (tx ? 'Taxi de las ' : 'Viaje de las ') + esc(x.time) + ' · ' + esc(x.from) + ' ← ' + esc(x.to) + '</p>' +
      '<p class="lbl">' + (tx ? 'Punto de encuentro:' : 'Recogida:') + esc(x.pickup.label) + ' hacia las ' + esc(x.pass) + ' · hasta las ' + esc(x.drop) + ' · ' + x.segKm + ' km · ' +
        (tx ? 'participa en el taxímetro con aprox.' + x.price + ' ₪ (taxi completo aprox.' + x.fare + ' ₪)' : x.mode === 'free' ? 'pide un viaje gratis' : money(x)) + '</p>' +
      (x.msg ? '<p>"' + esc(x.msg) + '"</p>' : '') + '<div class="acts">' + acts + '</div></div>';
  }
  function riderReqHtml(x) {
    var d = x.driver, acts = '', pay = '', tx = x.kind === 'taxi';
    if (x.canRate) {
      acts = rateBtn(x, d.name.split(' ')[0]);
    } else if (x.status === 'approved' && tx) {
      var tt = 'Hola ' + d.name.split(' ')[0] + ', soy ' + me.name.split(' ')[0] + ' de los aventones. ¡Gracias por sumarme al taxi! Nos vemos en ' + x.pickup.label + ' hacia las ' + x.pass + '.';
      acts = '<a href="' + waPhone(d.phone, tt) + '" target="_blank" rel="noopener">WhatsApp a ' + esc(d.name.split(' ')[0]) + '</a>' +
        '<a href="' + waze(x.pickup) + '" target="_blank" rel="noopener">Punto de encuentro:' + esc(x.pickup.label) + ' (Waze)</a>' +
        '<a href="' + calLink('Taxi compartido con ' + d.name, x.date, x.pass, 30, x.pickup.label, 'Teléfono: ' + d.phone + '\n' + PAGE) + '" target="_blank" rel="noopener">Calendario</a>' +
        '<button type="button" data-act="cancel" data-id="' + x.id + '">Cancelar</button>';
      pay = '<div class="tp-pay">Su parte según el taxímetro: <b>aprox.' + x.price + ' ₪</b> (taxi completo aprox.' + x.fare + ' ₪, ' + (x.split === 'km' ? 'según sus km' : 'en partes iguales') + '). ' +
        'El monto exacto depende del taxímetro al llegar. Pague a ' + esc(d.name.split(' ')[0]) + ' por Bit al número <b dir="ltr">' + esc(d.phone) + '</b> <button type="button" class="btn btn-line btn-sm" data-copy="' + esc(d.phone) + '">Copiar</button>' +
        (d.paybox ? ' o <a href="' + esc(/^https:/.test(d.paybox) ? d.paybox : '#') + '" target="_blank" rel="noopener">por PayBox</a>' : '') + '.</div>';
    } else if (x.status === 'approved') {
      var t = 'Hola ' + d.name.split(' ')[0] + ', soy ' + me.name.split(' ')[0] + ' de los aventones. ¡Gracias por aceptar! Le estaré esperando en ' + x.pickup.label + ' hacia las ' + x.pass + '.';
      acts = '<a href="' + waPhone(d.phone, t) + '" target="_blank" rel="noopener">WhatsApp a ' + esc(d.name.split(' ')[0]) + '</a>' +
        '<a href="' + waze(x.pickup) + '" target="_blank" rel="noopener">Waze al punto de recogida</a>' +
        '<a href="' + calLink('Viaje con ' + d.name, x.date, x.pass, 30, x.pickup.label, 'Teléfono: ' + d.phone + '\n' + PAGE) + '" target="_blank" rel="noopener">Calendario</a>' +
        '<button type="button" data-act="cancel" data-id="' + x.id + '">Cancelar</button>';
      if (x.price) pay = '<div class="tp-pay">Participación en la gasolina: <b>' + x.price + ' ₪</b>. Por Bit al número <b dir="ltr">' + esc(d.phone) + '</b> <button type="button" class="btn btn-line btn-sm" data-copy="' + esc(d.phone) + '">Copiar</button>' +
        (d.paybox ? ' o <a href="' + esc(/^https:/.test(d.paybox) ? d.paybox : '#') + '" target="_blank" rel="noopener">por PayBox</a>' : '') + '. Se paga después del viaje.</div>';
    } else if (x.status === 'pending') {
      acts = '<button type="button" data-act="cancel" data-id="' + x.id + '">Cancelar la solicitud</button>';
    }
    return '<div class="kh-item tp-match' + (tx ? ' tp-taxi' : '') + '"><div class="top"><b>' + (tx ? '<span class="tp-kind">🚕 Taxi</span> ' : '') + esc(d.name) + ' · ' + esc(dayLabel(x.date)) + ' a las ' + esc(x.pass) + '</b><span class="tp-st ' + x.status + '">' + (x.canRate ? 'Viaje pasado' : ST[x.status]) + '</span></div>' +
      '<p>' + (tx ? 'Punto de encuentro:' : 'Recogida:') + esc(x.pickup.label) + ' · hasta las ' + esc(x.drop) + ' · ' + (tx ? 'Su parte según el taxímetro: aprox.' + x.price + ' ₪' : money(x)) + '</p>' + pay + '<div class="acts">' + acts + '</div></div>';
  }
  function initInboxActions() {
    $('tp-main').addEventListener('click', function (e) {
      var c = e.target.closest('button[data-copy]');
      if (c) { (window.kelimCopy ? window.kelimCopy(c.getAttribute('data-copy')) : navigator.clipboard.writeText(c.getAttribute('data-copy'))); c.textContent = 'Copiado'; return; }
      var rb = e.target.closest('button[data-rate]');
      if (rb) { rateForm(rb); return; }
      var b = e.target.closest('button[data-act]'); if (!b) return;
      var act = b.getAttribute('data-act');
      if (act === 'cancel' && !confirm('¿Cancelar?')) return;
      var data = act === 'approve-free' ? { action: 'approve', free: true } : { action: act };
      b.disabled = true;
      api('/requests/' + b.getAttribute('data-id'), data).then(function () { used(act === 'cancel' ? 'cancel' : act === 'decline' ? 'decline' : 'approve'); loadInbox(); loadMyRides(); loadStats(); refreshMe(); })
        .catch(function (err) { b.disabled = false; alert(errText(err)); });
    });
  }

  // רענון הנקודות והדרגה אחרי פעולה
  function refreshMe() {
    if (!token) return;
    api('/me').then(function (j) { var ready = me && me.ready; me = j.user; if (ready) renderMe(); }).catch(function () {});
  }

  /* ---------- רעיונות ---------- */
  function initIdeas() {
    $('id-send').addEventListener('click', function () {
      var t = $('id-text').value.trim(); if (t.length < 3) return;
      api('/ideas', { text: t }).then(function () { $('id-msg').textContent = '¡Gracias! La idea llegó a Gilad Rachamim.'; $('id-text').value = ''; used('idea'); })
        .catch(function () { $('id-msg').textContent = 'No se envió. Inténtelo de nuevo.'; });
    });
  }

  /* ---------- מהיר לנהג: יוצא עכשיו, מקומות שמורים, שוב כמו בפעם הקודמת ---------- */
  var PLACES_KEY = 'trempim_places', AGAIN_KEY = 'trempim_again';
  var readJson = function (k, d) { try { var v = JSON.parse(lsGet(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
  var short = function (label) { var t = String(label || '').split(',')[0].trim(); return t.length > 20 ? t.slice(0, 19) + '…' : t; };
  var samePlace = function (a, b) { return !!(a && b && Math.abs(a.lat - b.lat) < 0.0015 && Math.abs(a.lng - b.lng) < 0.0015); };
  function rememberPlace(p) {
    if (!p || !p.lat) return;
    var list = readJson(PLACES_KEY, []).filter(function (x) { return !samePlace(x, p); });
    list.unshift({ label: p.label, lat: p.lat, lng: p.lng });
    lsSet(PLACES_KEY, JSON.stringify(list.slice(0, 8)));
    renderPlaces();
  }
  // הבית והמקומות מ"הלו"ז הקבוע שלי" קודם, אחר כך המקומות האחרונים
  function savedPlaces() {
    var out = [], luz = readJson('trempim_luz', null);
    var add = function (name, p) { if (p && p.lat && !out.some(function (x) { return samePlace(x.p, p); })) out.push({ name: name, p: p }); };
    if (luz && !luz.sample) {
      add('🏠 Casa', luz.home);
      (luz.items || []).forEach(function (it) { add('📍 ' + it.name, it.place); });
    }
    readJson(PLACES_KEY, []).forEach(function (p) { add(short(p.label), p); });
    return out.slice(0, 7);
  }
  function renderPlaces() {
    var list = savedPlaces();
    document.querySelectorAll('.tp-places').forEach(function (box) {
      box.innerHTML = list.map(function (x, i) { return '<button type="button" data-pl="' + i + '">' + esc(x.name) + '</button>'; }).join('');
      box.hidden = !list.length;
      box._list = list;
    });
  }
  function fillPlace(input, p) {
    input.value = p.label; input._place = { label: p.label, lat: p.lat, lng: p.lng };
    if (/^dr-/.test(input.id)) { drRoute = null; $('dr-route').innerHTML = ''; }
  }
  function nowPlus(mins) {
    var d = new Date(Date.now() + mins * 60000);
    d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0);
    return d;
  }
  var hhmm = function (d) { return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  var daysShort = function (ds) { return ds.map(function (d) { return LET[d]; }).join(' '); };
  function rememberRide(d) {
    if (!d) return;
    rememberPlace(d.from); rememberPlace(d.to);
    var t = { from: d.from, to: d.to, time: d.time, seats: d.seats, rate: d.rate, note: d.note || '', days: d.days || null, kind: d.kind || 'car', split: d.split || null };
    var list = readJson(AGAIN_KEY, []).filter(function (x) { return !(samePlace(x.from, t.from) && samePlace(x.to, t.to) && x.time === t.time && x.kind === t.kind); });
    list.unshift(t);
    lsSet(AGAIN_KEY, JSON.stringify(list.slice(0, 4)));
    renderAgain();
  }
  function renderAgain() {
    var list = readJson(AGAIN_KEY, []), box = $('dr-again');
    box.innerHTML = list.length ? '<span class="label">Como la última vez:</span><div class="tp-again">' + list.map(function (t, i) {
      var when = t.days ? daysShort(t.days) + ' · ' : '';
      return '<button type="button" data-again="' + i + '"><span>' + (t.kind === 'taxi' ? '🚕 ' : '↻ ') + esc(short(t.from.label)) + ' ← ' + esc(short(t.to.label)) + '</span><small>' + esc(when + t.time) + '</small></button>';
    }).join('') + '</div>' : '';
    box._list = list;
  }
  function setMode(kind) { var b = document.querySelector('#dr-mode [data-m="' + (kind === 'taxi' ? 'taxi' : 'car') + '"]'); if (b && !b.classList.contains('on')) b.click(); }
  function setOnce(date) {
    var b = document.querySelector('#dr-kind [data-k="once"]'); if (!b.classList.contains('on')) b.click();
    $('dr-date').value = date;
  }
  function useAgain(t) {
    setMode(t.kind);
    fillPlace($('dr-from'), t.from); fillPlace($('dr-to'), t.to);
    $('dr-time').value = t.time; $('dr-note').value = t.note || '';
    if (t.kind === 'taxi') {
      if (t.seats) $('dr-tseats').value = String(t.seats);
      var sb = t.split && document.querySelector('#dr-split [data-s="' + t.split + '"]'); if (sb && !sb.classList.contains('on')) sb.click();
    } else { $('dr-seats').value = String(t.seats || 3); $('dr-rate').value = String(t.rate); }
    if (t.days) {
      var rb = document.querySelector('#dr-kind [data-k="regular"]'); if (!rb.classList.contains('on')) rb.click();
      document.querySelectorAll('#dr-days button').forEach(function (b) { b.classList.toggle('on', t.days.indexOf(+b.getAttribute('data-d')) >= 0); });
    } else {
      // היום אם השעה עוד לא עברה, אחרת מחר
      setOnce(hhmm(new Date()) < t.time ? addDays(0) : addDays(1));
    }
    $('dr-msg').textContent = 'Lo completé como la última vez (' + (t.days ? 'viaje fijo' : dayLabel($('dr-date').value)) + ' a las ' + t.time + '). Revise y publique.';
    $('dr-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    used('fast-again');
  }
  function leaveNow() {
    var d = nowPlus(10);
    setOnce(ymd(d)); $('dr-time').value = hhmm(d);
    $('dr-msg').textContent = 'Salida a las ' + hhmm(d) + '. Elija el destino y publique.';
    $('dr-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (!$('dr-from')._place) {
      if (navigator.geolocation) hereInto($('dr-from'), $('dr-here'));
      else { var home = savedPlaces().filter(function (x) { return x.name === '🏠 Casa'; })[0]; if (home) fillPlace($('dr-from'), home.p); }
    }
    setTimeout(function () { $('dr-to').focus(); }, 400);
    used('fast-now');
  }
  function initFast() {
    ['dr-from', 'dr-to', 'rd-from', 'rd-to'].forEach(function (id) {
      var field = $(id).closest('.field'), box = document.createElement('div');
      box.className = 'kh-chips tp-places'; box.hidden = true;
      field.appendChild(box);
      box.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-pl]'); if (!b) return;
        var x = box._list[+b.getAttribute('data-pl')]; if (!x) return;
        fillPlace($(id), x.p); used('fast-place');
      });
    });
    $('dr-now').addEventListener('click', leaveNow);
    $('dr-again').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-again]'); if (!b) return;
      var t = $('dr-again')._list[+b.getAttribute('data-again')]; if (t) useAgain(t);
    });
    renderPlaces(); renderAgain(); initSay();
  }

  /* ---------- נסיעה במשפט אחד (קול או כתיבה) ---------- */
  // "מחר בשבע וחצי מקריית משה לתל אביב, שלושה מקומות" → { date, time, from, to, seats, days, free, taxi }
  var HNUM = { 'אחת עשרה': 11, 'אחד עשר': 11, 'שתים עשרה': 12, 'שתיים עשרה': 12, 'שנים עשר': 12, 'אחת': 1, 'אחד': 1, 'שתיים': 2, 'שתים': 2, 'שניים': 2, 'שתי': 2, 'שני': 2, 'שלוש': 3, 'שלושה': 3, 'ארבע': 4, 'ארבעה': 4, 'חמש': 5, 'חמישה': 5, 'שש': 6, 'שישה': 6, 'שבע': 7, 'שבעה': 7, 'שמונה': 8, 'תשע': 9, 'תשעה': 9, 'עשר': 10, 'עשרה': 10 };
  var HNUM_RE = 'אחת עשרה|אחד עשר|שתים עשרה|שתיים עשרה|שנים עשר|אחת|אחד|שתיים|שתים|שניים|שתי|שני|שלושה|שלוש|ארבעה|ארבע|חמישה|חמש|שישה|שש|שבעה|שבע|שמונה|תשעה|תשע|עשרה|עשר';
  var MINW = { 'וחצי': 30, 'ורבע': 15, 'ועשרה': 10, 'ועשר': 10, 'וחמישה': 5, 'וחמש': 5, 'ועשרים': 20, 'ועשרים וחמש': 25, 'וארבעים': 40, 'ושלושים': 30 };
  var DAYW = { 'ראשון': 0, 'שני': 1, 'שלישי': 2, 'רביעי': 3, 'חמישי': 4, 'שישי': 5 };
  function parseRide(text, now) {
    now = now || new Date();
    var t = ' ' + String(text || '').replace(/[״"]/g, '"').replace(/[.?!]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    var out = {};
    var cut = function (re) { t = t.replace(re, ' '); };
    var num = function (w) { return /^\d+$/.test(w) ? +w : HNUM[w]; };
    // מונית / בחינם
    if (/מונית/.test(t)) { out.taxi = true; cut(/\s(ב|עם\s)?מונית/g); }
    if (/בחינם|חינם|בלי תשלום|לשם מצווה/.test(t)) { out.free = true; cut(/\s(בחינם|חינם|בלי תשלום|לשם מצווה)/g); }
    // מקומות פנויים
    var m = t.match(new RegExp('\\s(?:יש\\s+(?:לי\\s+)?)?(\\d|' + HNUM_RE + ')\\s+(?:מקומות|מקום)(?:\\s+פנויים|\\s+פנוי)?'));
    if (m) { out.seats = num(m[1]); t = t.replace(m[0], ' '); }
    else if (/\sמקום\s+(אחד|פנוי)/.test(t)) { out.seats = 1; cut(/\s(?:יש\s+(?:לי\s+)?)?מקום\s+(אחד|פנוי)(\s+פנוי)?/); }
    // ימים: "כל יום", "כל יום ראשון ושלישי", "בימים א ג"
    var dm = t.match(/\s(?:כל|בכל)\s+(?:יום|בוקר|ערב)((?:\s+ו?(?:ראשון|שני|שלישי|רביעי|חמישי|שישי))*)/);
    if (dm) {
      var ds = (dm[1].match(/ראשון|שני|שלישי|רביעי|חמישי|שישי/g) || []).map(function (w) { return DAYW[w]; });
      out.days = ds.length ? ds : [0, 1, 2, 3, 4];
      if (/ערב/.test(dm[0])) out.pm = true;
      t = t.replace(dm[0], ' ');
    } else if (/\s(?:קבוע|נסיעה קבועה|כל שבוע)\s/.test(t)) {
      out.days = [0, 1, 2, 3, 4]; cut(/\s(נסיעה קבועה|קבוע|כל שבוע)/);
    }
    // תאריך
    var day0 = new Date(now); day0.setHours(12, 0, 0, 0);
    var dateIn = function (n) { var d = new Date(day0); d.setDate(d.getDate() + n); return ymd(d); };
    if (/\sמחרתיים\s/.test(t)) { out.date = dateIn(2); cut(/\sמחרתיים/); }
    else if (/\sמחר\s/.test(t)) { out.date = dateIn(1); cut(/\sמחר/); }
    else if (/\sהיום\s/.test(t)) { out.date = dateIn(0); cut(/\sהיום/); }
    var wd = !out.days && t.match(/\s(?:ב?יום\s+|ב)(ראשון|שני|שלישי|רביעי|חמישי|שישי)(?=\s)/);
    if (wd) { var k = (DAYW[wd[1]] - day0.getDay() + 7) % 7; out.date = dateIn(k); t = t.replace(wd[0], ' '); }
    // שעה
    var h = null, mi = 0, rel;
    if ((rel = t.match(/\s(?:עכשיו|מיד)\s/))) { out.now = 0; t = t.replace(rel[0], ' '); }
    if ((rel = t.match(/\sב?עוד\s+(רבע שעה|חצי שעה|שעה|(\d+|עשר|עשרים|חמש)\s+דקות)/))) {
      var r = rel[1]; out.now = r === 'רבע שעה' ? 15 : r === 'חצי שעה' ? 30 : r === 'שעה' ? 60 : /^\d+$/.test(rel[2]) ? +rel[2] : { 'עשר': 10, 'עשרים': 20, 'חמש': 5 }[rel[2]];
      t = t.replace(rel[0], ' ');
    }
    var tm = t.match(/\s(?:בשעה\s+|ב-?|בסביבות\s+|ב?בערך\s+)?(\d{1,2})[:.](\d{2})(?=\s)/);
    if (tm) { h = +tm[1]; mi = +tm[2]; t = t.replace(tm[0], ' '); }
    if (h == null && (tm = t.match(new RegExp('\\s(?:בשעה\\s+|ב-?)(?:(רבע|עשרה|עשרים)\\s+ל)?(\\d{1,2}|' + HNUM_RE + ')(?:\\s+(ועשרים וחמש|וחצי|ורבע|ועשרה|ועשר|וחמישה|וחמש|ועשרים|וארבעים|ושלושים))?(?=\\s)')))) {
      h = num(tm[2]); mi = tm[3] ? MINW[tm[3]] : 0;
      if (tm[1]) { h -= 1; mi = 60 - { 'רבע': 15, 'עשרה': 10, 'עשרים': 20 }[tm[1]]; }
      t = t.replace(tm[0], ' ');
    }
    var part = t.match(/\s(בבוקר|בצהריים|אחרי הצהריים|אחה"צ|בערב|בלילה)(?=\s)/);
    if (part) { t = t.replace(part[0], ' '); if (part[1] !== 'בבוקר') out.pm = true; else out.am = true; }
    if (h != null && h >= 0 && h <= 23) {
      if (h < 12 && (out.pm || (!out.am && h <= 6))) h += 12;
      if (h === 24) h = 12;
      out.time = String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0');
    }
    // מקומות: "מ<מוצא> ל<יעד>" / "ל<יעד>"
    t = t.replace(/\s(אני|אנחנו|נוסע|נוסעת|נוסעים|יוצא|יוצאת|יוצאים|מגיע|נסיעה|טרמפ|לטרמפ|ויש לי|יש לי|רוצה|לפרסם|בדרך)(?=\s)/g, ' ').replace(/\s*,\s*/g, ' ').replace(/\s+/g, ' ').trim();
    var pm = t.match(/^(?:מ-?|מן\s+)(.+?)\s+(?:ל-?|אל\s+|עד\s+)(\S.*)$/);
    if (pm) { out.from = pm[1].trim(); out.to = pm[2].trim(); }
    else if ((pm = t.match(/^(?:ל-?|אל\s+)(\S.*?)(?:\s+מ-?(\S.*))?$/))) { out.to = pm[1].trim(); if (pm[2]) out.from = pm[2].trim(); }
    else if (t) out.to = t;
    ['from', 'to'].forEach(function (k) { if (out[k]) out[k] = out[k].replace(/^(?:רחוב|רח')\s+/, ''); });
    return out;
  }
  function applySentence(text) {
    var p = parseRide(text), msg = $('dr-msg');
    if (!p.to && !p.from && !p.time && !p.date && !p.days) { msg.textContent = 'No entendí. Intente en hebreo, por ejemplo: "מחר בשבע וחצי מקריית משה לתל אביב" (mañana a las 7:30 de Kiryat Moshé a Tel Aviv).'; return; }
    setMode(p.taxi ? 'taxi' : 'car');
    var t;
    if (p.days) {
      var rb = document.querySelector('#dr-kind [data-k="regular"]'); if (!rb.classList.contains('on')) rb.click();
      document.querySelectorAll('#dr-days button').forEach(function (b) { b.classList.toggle('on', p.days.indexOf(+b.getAttribute('data-d')) >= 0); });
      if (p.time) $('dr-time').value = p.time;
    } else {
      var date = p.date || addDays(0), time = p.time;
      if (!time && p.now != null) { var d = nowPlus(Math.max(p.now, 5)); time = hhmm(d); date = ymd(d); }
      if (!time && !p.date) { var d2 = nowPlus(10); time = hhmm(d2); date = ymd(d2); }
      // שעה שכבר עברה היום, בלי שנאמר תאריך: כנראה מחר
      if (!p.date && p.now == null && date === addDays(0) && time && time < hhmm(new Date())) date = addDays(1);
      setOnce(date); if (time) $('dr-time').value = time;
    }
    if (p.seats) { var s = Math.min(Math.max(p.seats, 1), 4); if (p.taxi) $('dr-tseats').value = String(Math.min(s, 3)); else $('dr-seats').value = String(s); }
    if (p.free && !p.taxi) $('dr-rate').value = '0';
    var fill = function (input, q) {
      input.value = q; input._place = null; drRoute = null; $('dr-route').innerHTML = '';
      return placeOf(input).catch(function () { return null; });
    };
    var jobs = [];
    if (p.from) jobs.push(fill($('dr-from'), p.from));
    else if (!$('dr-from')._place) {
      var home = savedPlaces().filter(function (x) { return x.name === '🏠 Casa'; })[0];
      if (navigator.geolocation) hereInto($('dr-from'), $('dr-here')); else if (home) fillPlace($('dr-from'), home.p);
    }
    if (p.to) jobs.push(fill($('dr-to'), p.to));
    msg.textContent = 'Buscando los lugares...';
    Promise.all(jobs).then(function () {
      var when = p.days ? 'viaje fijo ' + daysShort(p.days) : dayLabel($('dr-date').value);
      var miss = sayMissing(sayCheck(text));
      msg.textContent = 'Entendí: ' + when + ' a las ' + $('dr-time').value + (p.to ? ', hacia ' + $('dr-to').value : '') + '. ' +
        (miss.length ? 'Falta: ' + miss.join(', ') + '. Complete el formulario o grabe de nuevo.' : 'Revise y publique.');
      $('dr-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    used('fast-say');
  }
  // מה לומר בהקלטה: כל פרט מקבל ✓ ברגע שהבנתי אותו
  function sayCheck(text) {
    var p = parseRide(text || ''), has = {
      when: !!(p.date || p.days || p.now != null), time: !!(p.time || p.now != null), from: !!p.from, to: !!p.to,
      seats: !!p.seats, free: !!(p.free || p.taxi),
    };
    $('dr-say-list').querySelectorAll('li').forEach(function (li) { li.classList.toggle('ok', has[li.getAttribute('data-k')]); });
    return has;
  }
  function sayMissing(has) {
    var need = [];
    if (!has.to) need.push('el destino');
    if (!has.time) need.push('la hora');
    if (!has.when) need.push('el día (hoy, mañana o todos los días)');
    return need;
  }
  var rec = null;
  function initSay() {
    var list = $('dr-say-list');
    $('dr-say').addEventListener('focus', function () { list.hidden = false; });
    $('dr-say').addEventListener('input', function () { list.hidden = false; sayCheck($('dr-say').value); });
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, mic = $('dr-mic');
    $('dr-say-go').addEventListener('click', function () { var v = $('dr-say').value.trim(); if (v) applySentence(v); });
    $('dr-say').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('dr-say-go').click(); } });
    if (!SR) { mic.hidden = true; return; }
    mic.addEventListener('click', function () {
      if (rec) { rec.stop(); return; }
      rec = new SR(); rec.lang = 'he-IL'; rec.interimResults = true; rec.maxAlternatives = 1; rec.continuous = false;
      var final = '';
      mic.classList.add('on'); mic.textContent = '🎙️ Escuchando... (toque para detener)'; list.hidden = false; sayCheck('');
      $('dr-msg').textContent = 'Diga por ejemplo, en hebreo: "מחר בשבע וחצי מקריית משה לתל אביב, שלושה מקומות" (mañana a las 7:30 de Kiryat Moshé a Tel Aviv, tres lugares).';
      rec.onresult = function (e) {
        var txt = '';
        for (var i = 0; i < e.results.length; i++) { txt += e.results[i][0].transcript; if (e.results[i].isFinal) final = txt; }
        $('dr-say').value = txt; sayCheck(txt);
      };
      rec.onerror = function (e) {
        $('dr-msg').textContent = e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'Micrófono no autorizado. Autorícelo en la configuración del navegador, o escriba una frase abajo.' : 'No escuché bien. Inténtelo de nuevo, o escriba una frase.';
      };
      rec.onend = function () {
        rec = null; mic.classList.remove('on'); mic.textContent = '🎙️ Dictar el viaje';
        var v = (final || $('dr-say').value).trim();
        if (v) applySentence(v);
      };
      try { rec.start(); } catch (err) { rec = null; mic.classList.remove('on'); mic.textContent = '🎙️ Dictar el viaje'; }
    });
  }

  /* ---------- אחרי פרסום חד-פעמי: להפוך לקבועה, או תזכורת ביומן ---------- */
  function afterOnce(sent) {
    if (!sent || sent.days) return '';
    var wd = new Date(sent.date + 'T12:00:00').getDay();
    var chipsHtml = [0, 1, 2, 3, 4, 5].map(function (d) { return '<button type="button" data-d="' + d + '"' + (d === wd ? ' class="on"' : '') + '>' + LET[d] + "</button>"; }).join('');
    return '<div class="tp-after" id="dr-after"><b>¿Hace este viaje también otros días?</b>' +
      '<div class="kh-chips" id="af-days">' + chipsHtml + '</div>' +
      '<div class="acts"><button type="button" class="btn btn-gold btn-sm" id="af-reg">Publicar como viaje fijo</button>' +
      '<a class="btn btn-line btn-sm" id="af-rem" href="#" target="_blank" rel="noopener">⏰ Solo un recordatorio en el calendario antes del viaje</a></div>' +
      '<p class="kh-hint">Fijo: se publica automáticamente cada semana, durante ocho semanas. Recordatorio: un cuarto de hora antes, el calendario le recuerda publicar, y un clic en el enlace completa todo.</p></div>';
  }
  function firstOn(days) {
    var d = new Date(); d.setHours(12, 0, 0, 0);
    for (var i = 0; i < 7; i++) { if (days.indexOf(d.getDay()) >= 0) return ymd(d); d.setDate(d.getDate() + 1); }
    return ymd(d);
  }
  function wireAfter(sent) {
    var box = $('dr-after'); if (!box) return;
    var days = function () { return [].map.call($('af-days').querySelectorAll('button.on'), function (b) { return +b.getAttribute('data-d'); }); };
    var remLink = function () {
      var ds = days(); if (!ds.length) return '#';
      var t = toTime15(sent.time), RR = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
      return calLink('🚗 Publicar un viaje: ' + short(sent.from.label) + ' ← ' + short(sent.to.label), firstOn(ds), t, 10, '',
        'Usted sale a las ' + sent.time + '? Un clic, y en la página de aventones el viaje ya está listo para publicar:\n' + PAGE + '#again') +
        '&recur=' + encodeURIComponent('RRULE:FREQ=WEEKLY;BYDAY=' + ds.map(function (d) { return RR[d]; }).join(','));
    };
    var upd = function () { $('af-rem').href = remLink(); };
    $('af-days').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { b.classList.toggle('on'); upd(); } });
    upd();
    $('af-rem').addEventListener('click', function (e) { if (!days().length) { e.preventDefault(); return; } used('fast-reminder'); });
    $('af-reg').addEventListener('click', function () {
      var ds = days(), b = $('af-reg');
      if (!ds.length) { b.textContent = 'Elija al menos un día'; return; }
      b.disabled = true; b.textContent = 'Publicando...';
      var data = Object.assign({}, sent); delete data.date; data.days = ds;
      api('/rides', data).then(function () {
        rememberRide(data); addToLuz(data);
        box.innerHTML = '<b>✓ Viaje fijo: ' + daysShort(ds) + ' a las ' + sent.time + '.</b> <span class="kh-hint">También se agregó a <a href="/kelim/kehila/trempim/luz/">mi horario fijo</a>, desde donde puede pasarlo al calendario y a Waze.</span>';
        used('fast-regular'); loadMyRides(); loadStats();
      }).catch(function (err) { b.disabled = false; b.textContent = 'Publicar como viaje fijo'; alert(errText(err)); });
    });
  }
  var toTime15 = function (t) { var p = t.split(':'), m = +p[0] * 60 + +p[1] - 15; m = (m + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  // נסיעה קבועה נכנסת גם לרשימה של "הלו"ז הקבוע שלי" (שעת הגעה = יציאה + זמן הנסיעה)
  function addToLuz(d) {
    if (d.kind === 'taxi') return;
    var luz = readJson('trempim_luz', null);
    if (!luz || luz.sample || !Array.isArray(luz.items)) luz = { sample: false, home: d.from, margin: 10, rate: d.rate ? 1 : 0, seats: d.seats || 3, items: [] };
    if (luz.items.some(function (x) { return samePlace(x.place, d.to); })) return;
    var p = d.time.split(':'), arr = +p[0] * 60 + +p[1] + Math.round(d.min || 0) + (luz.margin || 0);
    arr = Math.ceil(arr / 5) * 5 % 1440;
    luz.items.push({ id: Date.now().toString(36), name: short(d.to.label), place: d.to, days: d.days, arrive: String(Math.floor(arr / 60)).padStart(2, '0') + ':' + String(arr % 60).padStart(2, '0'), back: '' });
    if (!luz.home) luz.home = d.from;
    lsSet('trempim_luz', JSON.stringify(luz));
    renderPlaces();
  }

  /* ---------- "להודיע לי": מחפשים טרמפ ---------- */
  var PARTS = { morning: ['05:00', '11:59', 'por la mañana'], noon: ['12:00', '16:59', 'al mediodía'], evening: ['17:00', '23:59', 'por la noche'], all: ['00:00', '23:59', 'a cualquier hora'] };
  function partName(tf, tt) {
    for (var k in PARTS) if (PARTS[k][0] === tf && PARTS[k][1] === tt) return PARTS[k][2];
    return tf + '–' + tt;
  }
  function wantOfferHtml() {
    return '<div class="tp-want" id="wt-box"><b>🔔 Avísenme cuando alguien haga este viaje</b>' +
      '<p class="kh-hint">Guardamos la búsqueda y le enviamos una alerta en cuanto un conductor publique un viaje que pase cerca de usted. Los conductores verán que alguien busca en esta ruta, sin su nombre.</p>' +
      '<div class="kh-chips" id="wt-part"><button type="button" data-p="morning">Por la mañana</button><button type="button" data-p="noon">Al mediodía</button><button type="button" data-p="evening">Por la noche</button><button type="button" data-p="all" class="on">Todo el día</button></div>' +
      '<button type="button" class="btn btn-gold btn-sm" id="wt-save">Avísenme</button><p class="res" id="wt-msg" aria-live="polite"></p></div>';
  }
  function saveWant() {
    if (!lastSearch || !$('wt-box')) return;
    if (!loggedIn()) { needLogin('Para avisarle, hay que ingresar una vez con Google. La búsqueda se guardará enseguida.', saveWant); return; }
    var key = chipVal('wt-part', 'data-p') || 'all', p = PARTS[key], wk = lastWhen === 'week';
    var data = { from: lastSearch.from, to: lastSearch.to, radius: lastSearch.radius, time_from: p[0], time_to: p[1] };
    if (wk) data.days = [0, 1, 2, 3, 4, 5, 6]; else data.date = lastWhen === 'tomorrow' ? addDays(1) : addDays(0);
    var b = $('wt-save'), msg = $('wt-msg');
    b.disabled = true; msg.textContent = 'Guardando...';
    api('/wants', data).then(function () {
      used('want_save');
      var box = $('wt-box');
      box.innerHTML = '<b>✓ Guardado.</b> ' + (wk ? 'Todos los días, durante un mes,' : dayLabel(data.date)) + ' ' + p[2] + ': en cuanto alguien publique un viaje que pase cerca de usted, le avisaremos.';
      acted(box); loadWants(); loadOpen(); loadStats();
    }).catch(function (err) { b.disabled = false; msg.textContent = errText(err); });
  }
  function loadWants() {
    if (!loggedIn()) return;
    api('/wants/mine').then(function (j) {
      var box = $('rd-wants'), ws = j.wants || [];
      box.hidden = !ws.length;
      box.innerHTML = '<h2>🔔 Esperando un aventón</h2><p class="kh-hint">Le avisaremos cuando alguien publique un viaje que pase cerca de usted.</p>' + ws.map(function (w) {
        var when = w.days ? (w.days.length === 7 ? 'todos los días' : daysShort(w.days)) + ' · hasta el ' + w.expires.slice(8, 10) + '.' + w.expires.slice(5, 7) : dayLabel(w.date);
        return '<div class="kh-item tp-mywant"><p><b>' + esc(short(w.from.label)) + ' ← ' + esc(short(w.to.label)) + '</b></p>' +
          '<p class="lbl">' + esc(when) + ' · ' + esc(partName(w.timeFrom, w.timeTo)) + (w.notified ? ' · ya enviado: ' + (w.notified === 1 ? 'una alerta' : w.notified + ' alertas') : '') + '</p>' +
          '<div class="acts">' + (w.days ? '<button type="button" data-wrenew="' + esc(w.id) + '">Extender un mes</button>' : '') + '<button type="button" data-wdel="' + esc(w.id) + '">Eliminar</button></div></div>';
      }).join('');
    }).catch(function () {});
  }
  function initWants() {
    $('rd-wants').addEventListener('click', function (e) {
      var d = e.target.closest('button[data-wdel]'), r = e.target.closest('button[data-wrenew]');
      if (!d && !r) return;
      (d || r).disabled = true;
      api('/wants/' + (d ? d.getAttribute('data-wdel') : r.getAttribute('data-wrenew')), { action: d ? 'delete' : 'renew' })
        .then(function () { loadWants(); if (d) { loadOpen(); loadStats(); } }).catch(function (err) { (d || r).disabled = false; alert(errText(err)); });
    });
  }

  /* ---------- התראות בטלפון (Web Push) ---------- */
  var SCOPE = '/kelim/kehila/trempim/', swP = null, pushOn = false;
  var IOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var STANDALONE = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var pushSupported = function () { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; };
  function swReg() {
    if (!swP) swP = navigator.serviceWorker.register(SCOPE + 'sw.js', { scope: SCOPE }).then(function (reg) {
      if (reg.active) return reg;
      return new Promise(function (res) {
        var w = reg.installing || reg.waiting;
        if (!w) return res(reg);
        w.addEventListener('statechange', function () { if (w.state === 'activated') res(reg); });
      });
    });
    return swP;
  }
  function b64u(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    var b = atob(s), a = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return a;
  }
  function subscribe() {
    return swReg().then(function (reg) {
      return reg.pushManager.getSubscription().then(function (sub) {
        if (sub) return sub;
        return fetch(API + '/push/key').then(function (r) { return r.json(); }).then(function (k) {
          return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(k.key) });
        });
      });
    }).then(function (sub) { return api('/push/sub', sub.toJSON()).then(function () { pushOn = true; return sub; }); });
  }
  // כבר אישרו התראות במכשיר הזה: מוודאים שהמינוי רשום בשרת (גם אחרי כניסה מחדש)
  function pushSync() {
    if (!pushSupported() || Notification.permission !== 'granted' || !loggedIn()) return Promise.resolve();
    return subscribe().catch(function () {});
  }
  function pushOff(tok) {
    if (!pushSupported() || !tok) return;
    navigator.serviceWorker.getRegistration(SCOPE).then(function (reg) { return reg && reg.pushManager.getSubscription(); }).then(function (sub) {
      if (!sub) return;
      fetch(API + '/push/unsub', { method: 'POST', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(function () {});
      pushOn = false; return sub.unsubscribe();
    }).catch(function () {});
  }
  // אחרי פעולה ראשונה (בקשה, פרסום, "להודיע לי") – ורק אז – מציעים להדליק התראות
  function acted(box) { lsSet('trempim_acted', '1'); offerPush(box); }
  function offerPush(box) {
    if (!box || !loggedIn() || pushOn) return;
    var html;
    if (IOS && !STANDALONE) html = '<b>🔔 ¿Quiere que le avisen en cuanto le respondan?</b> En iPhone, las notificaciones funcionan después de agregar los aventones a la pantalla de inicio: <b>1.</b> el botón Compartir ⬆︎ abajo en Safari. <b>2.</b> «Agregar a pantalla de inicio». <b>3.</b> Abra «טרמפים» desde la pantalla y active las notificaciones.';
    else if (!pushSupported()) return;
    else if (Notification.permission === 'denied') html = 'Las notificaciones están bloqueadas en este navegador. Actívelas en la configuración del sitio (el candado junto a la dirección).';
    else html = '<b>🔔 ¿Quiere que le avisen en cuanto le respondan?</b> Enviamos una notificación al celular cuando alguien pide sumarse, cuando le aceptan, y cuando alguien pasa por una ruta que usted buscó. <button type="button" class="btn btn-gold btn-sm" data-push-on>Activar notificaciones</button>';
    document.querySelectorAll('.tp-push').forEach(function (x) { x.remove(); });
    box.insertAdjacentHTML('beforeend', '<div class="tp-push">' + html + '</div>');
  }
  function enablePush(btn) {
    var box = btn.closest('.tp-push');
    btn.disabled = true; btn.textContent = 'Un momento...';
    Promise.resolve(Notification.requestPermission()).then(function (p) {
      if (p !== 'granted') { box.innerHTML = 'Sin permiso en el navegador no es posible enviar notificaciones. Puede cambiarlo en la configuración del sitio.'; return; }
      return subscribe().then(function () { used('push_on'); box.innerHTML = '✓ <b>Notificaciones activadas.</b> Le avisaremos aquí, en el celular.'; });
    }).catch(function () { box.innerHTML = 'No fue posible activar las notificaciones en este navegador. Inténtelo más tarde.'; });
  }
  function initPush() {
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-push-on]'); if (b) enablePush(b);
      if (e.target.closest('[data-install]')) used('install');
    });
    if (!('serviceWorker' in navigator)) return;
    swReg().catch(function () {});
    navigator.serviceWorker.addEventListener('message', function (e) { if (e.data && e.data.tp === 'resub' && loggedIn()) subscribe().catch(function () {}); });
  }

  /* ---------- לוח פתוח: מי נוסע בקרוב, ומי מחפש ---------- */
  var openData = null, oneRide = null, openAll = false;
  function rideCardHtml(r, src, i) {
    var seats = r.seats === 1 ? '1 lugar libre' : r.seats ? 'Falta ' + r.seats + ' lugares' : 'complet';
    return '<div class="kh-item tp-oride">' +
      '<div class="top"><b>' + (r.kind === 'taxi' ? '🚕 ' : '🚗 ') + esc(r.driver) + ' · ' + esc(dayLabel(r.date)) + ' a las ' + esc(r.time) + '</b><span>' + seats + '</span></div>' +
      '<p>' + esc(r.from.area) + ' ← ' + esc(r.to.area) + (r.regular ? '<span class="tp-reg">Viaje fijo' + (r.days ? ': ' + daysShort(r.days) : '') + '</span>' : '') + '</p>' +
      (r.seats ? '<div class="acts"><button type="button" class="go" data-ask="' + src + ':' + i + '">' + (r.kind === 'taxi' ? 'Pedir compartir el taxi' : 'Pedir sumarme') + '</button></div>' : '') + '</div>';
  }
  function renderOpen() {
    var j = openData; if (!j) return;
    var rides = j.rides || [], wants = j.wants || [], max = openAll ? rides.length : 6;
    $('op-rides').innerHTML = rides.length ? rides.slice(0, max).map(function (r, i) { return rideCardHtml(r, 'open', i); }).join('') +
      (rides.length > max ? '<button type="button" class="btn btn-line btn-sm more" data-more>Ver los ' + rides.length + ' viajes</button>' : '') :
      '<p class="kh-empty">Todavía no hay viajes abiertos para los próximos días. ¿Va a manejar de todos modos? <button type="button" class="tp-link" data-go-drive>Publicar un viaje</button> toma un minuto.</p>';
    $('op-wants').innerHTML = wants.length ? '<h3>🙋 Buscan un aventón</h3>' + wants.map(function (w, i) {
      return '<div class="kh-item tp-owant"><p><b>' + (w.n === 1 ? 'Una persona busca' : w.n + ' personas buscan') + '</b> de ' + esc(w.from.area) + ' a ' + esc(w.to.area) + ' ' + esc({ 'בבוקר': 'por la mañana', 'בצהריים': 'al mediodía', 'בערב': 'por la noche', 'בכל שעה': 'a cualquier hora' }[w.part] || w.part) + '</p>' +
        '<button type="button" class="btn btn-gold btn-sm" data-drive="' + i + '">🚗 Yo voy</button></div>';
    }).join('') : '';
    $('tp-open').hidden = false;
  }
  function loadOpen() {
    fetch(API + '/board').then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.rides) return;
      openData = j; renderOpen();
    }).catch(function () {});
  }
  function setChip(id, attr, val) {
    var box = $(id), b = box.querySelector('[' + attr + '="' + val + '"]');
    if (b) box.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
  }
  // "לבקש" מהלוח או מקישור: ממלאים את החיפוש לפי הנסיעה ומחפשים, והבקשה עצמה מהתוצאה
  function askRide(r) {
    tab('ride');
    fillPlace($('rd-from'), { label: r.from.area, lat: r.from.lat, lng: r.from.lng });
    fillPlace($('rd-to'), { label: r.to.area, lat: r.to.lat, lng: r.to.lng });
    setChip('rd-when', 'data-w', r.date === addDays(0) ? 'today' : r.date === addDays(1) ? 'tomorrow' : 'week');
    if (chipVal('rd-radius', 'data-r') === '1') setChip('rd-radius', 'data-r', '2');
    $('rd-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    search(); used('board_ask');
  }
  // "אני נוסע לשם": ממלאים את טופס הנהג לפי מה שמחפשים
  function driveFor(w) {
    tab('drive'); setMode('car');
    fillPlace($('dr-from'), { label: w.from.area, lat: w.from.lat, lng: w.from.lng });
    fillPlace($('dr-to'), { label: w.to.area, lat: w.to.lat, lng: w.to.lng });
    var t = { 'בבוקר': '07:30', 'בצהריים': '13:00', 'בערב': '18:00' }[w.part];
    if (t) { $('dr-time').value = t; setOnce(hhmm(new Date()) < t ? addDays(0) : addDays(1)); }
    $('dr-msg').textContent = 'Completé el viaje que se busca. Revise la hora y publique: la persona que busca recibirá una alerta.';
    $('dr-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    used('want_drive');
  }
  function initOpen() {
    var click = function (e) {
      var a = e.target.closest('button[data-ask]');
      if (a) { var p = a.getAttribute('data-ask').split(':'), r = p[0] === 'one' ? oneRide : openData && openData.rides[+p[1]]; if (r) askRide(r); return; }
      var d = e.target.closest('button[data-drive]');
      if (d) { var w = openData && openData.wants[+d.getAttribute('data-drive')]; if (w) driveFor(w); return; }
      if (e.target.closest('[data-more]')) { openAll = true; renderOpen(); return; }
      if (e.target.closest('[data-go-drive]')) { tab('drive'); $('tp-main').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    };
    $('tp-open').addEventListener('click', click); $('tp-one').addEventListener('click', click);
    // נמדד פעם אחת, כשהלוח באמת נראה במסך
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; }) && openData) { used('board_view'); io.disconnect(); } });
      io.observe($('tp-open'));
    }
    loadOpen();
  }
  // קישור לנסיעה אחת (?r=) – מה שהנהג שולח לקבוצה
  function loadOne(id) {
    fetch(API + '/board?r=' + encodeURIComponent(id)).then(function (r) { return r.json(); }).then(function (j) {
      var box = $('tp-one');
      box.innerHTML = j && j.ride ? '<h2>🚗 Un viaje que le enviaron</h2>' + rideCardHtml(j.ride, 'one', 0) :
        '<p class="kh-empty">Este viaje ya no está abierto. Abajo puede ver quién más viaja pronto, o buscar un aventón.</p>';
      oneRide = j && j.ride; box.hidden = false;
      used('ride_link');
    }).catch(function () {});
  }

  /* ---------- שיתוף מ-Waze או מגוגל מפות: היעד נכנס לטופס הנהג ---------- */
  function geohash(h) {
    var B = '0123456789bcdefghjkmnpqrstuvwxyz', lat = [-90, 90], lng = [-180, 180], ev = true;
    for (var i = 0; i < h.length; i++) {
      var cd = B.indexOf(h[i]); if (cd < 0) return null;
      for (var m = 16; m; m >>= 1) { var r = ev ? lng : lat, mid = (r[0] + r[1]) / 2; if (cd & m) r[0] = mid; else r[1] = mid; ev = !ev; }
    }
    return { lat: (lat[0] + lat[1]) / 2, lng: (lng[0] + lng[1]) / 2 };
  }
  function coordsIn(s) {
    var m = s.match(/waze\.com\/ul\/h([0-9b-hjkmnp-z]{5,12})/i), p = m && geohash(m[1].toLowerCase());
    if (!p) {
      m = s.match(/[?&](?:ll|q|query|destination|daddr)=(-?\d{1,2}\.\d+)(?:,|%2C)\s*(-?\d{1,3}\.\d+)/i) || s.match(/@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/) || s.match(/(?:^|[^\d.])(3[0-3]\.\d{3,})\s*,\s*(3[4-5]\.\d{3,})/);
      if (m) p = { lat: +m[1], lng: +m[2] };
    }
    return p && p.lat > 29 && p.lat < 34 && p.lng > 34 && p.lng < 36.5 ? { lat: +p.lat.toFixed(5), lng: +p.lng.toFixed(5) } : null;
  }
  function sharedIn(q) {
    var all = [q.get('st') || '', q.get('sx') || '', q.get('su') || ''].join('\n');
    if (!all.trim()) return false;
    tab('drive'); setMode('car');
    var msg = $('dr-msg'), to = $('dr-to');
    var done = function (pl) {
      fillPlace(to, pl);
      msg.textContent = 'Recibí el destino desde lo compartido: ' + pl.label + '. Elija la hora y publique.';
      $('dr-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
      used('share_in');
    };
    var p = coordsIn(all);
    if (p) reverse(p.lat, p.lng).then(function (label) { done({ label: label === 'Mi ubicación' ? 'destino compartido' : label, lat: p.lat, lng: p.lng }); });
    else {
      var text = all.split('\n').map(function (s) { return s.replace(/https?:\/\/\S+/g, '').trim(); }).filter(Boolean)[0];
      if (text) { to.value = text.slice(0, 120); to._place = null; placeOf(to).then(done).catch(function () { msg.textContent = 'Recibí: "' + text.slice(0, 60) + '". Si no es el lugar correcto, corrija y elija de la lista.'; }); }
      else msg.textContent = 'No pude leer el lugar desde lo compartido. Escriba a dónde va.';
    }
    return true;
  }
  // קיצורי האפליקציה וקישורים: ?go=now, ?r=, שיתוף, #drive / #ride / #inbox
  function hashTab() {
    var h = location.hash.slice(1);
    if (h !== 'drive' && h !== 'ride' && h !== 'inbox') return;
    tab(h);
    if (h !== 'inbox' || loggedIn()) $('tp-main').scrollIntoView({ block: 'start' });
  }
  function initLinks() {
    var q = new URLSearchParams(location.search), r = q.get('r');
    if (r && /^[\w-]{1,40}$/.test(r)) loadOne(r);
    if (!sharedIn(q)) {
      if (q.get('go') === 'now') { tab('drive'); leaveNow(); }
      else hashTab();
    }
    if (q.get('st') || q.get('sx') || q.get('su') || q.get('go')) history.replaceState(null, '', location.pathname + (r ? '?r=' + r : '') + location.hash);
    window.addEventListener('hashchange', hashTab);
  }

  /* ---------- התחלה ---------- */
  function start() {
    loadStats(); loadBoard(); initCert(); initCalc(); initProfile(); initTabs(); initRider(); initRiderActions(); initDriver(); initFast(); initCalendarPick(); initInboxActions(); initIdeas();
    setGuest(); initWants(); initPush(); initOpen(); initLinks();
    if (token) {
      api('/me').then(function (j) { me = j.user; showApp(); }).catch(function () { initGoogle(); });
    }
    initGoogle();
    // בדיקת בקשות חדשות כל דקה כשהדף פתוח
    setInterval(function () { if (!document.hidden && me && me.ready) loadInbox(); }, 60000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && me && me.ready) loadInbox(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
