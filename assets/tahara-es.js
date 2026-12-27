// SPDX-License-Identifier: GPL-3.0-or-later
/* ממשק כלי טהרת המשפחה (/kodesh/tahara/...). הרעיון באדיבות אהרן גרינברג.
   החישוב כולו ב-assets/tahara-core.js (עם מקורות ב-docs/tahara-rules.md). כאן רק ממשק, שמירה ושיתוף.
   הנתונים נשמרים רק בטלפון (localStorage, ואפשר בהצפנה עם קוד). לא נשלח שום נתון אישי לשרת או לאנליטיקס.
   מצבים: <div data-th-app="vestot|tevila|luach|full">. */
(function () {
  'use strict';
  var KEY = 'kelim-tahara-v1';
  var C, H;
  var CITIES = [
    ['yerushalaim', 'Jerusalén', 31.778, 35.235], ['tel-aviv', 'Tel-Aviv', 32.08, 34.78], ['haifa', 'Haifa', 32.79, 34.99],
    ['beer-sheva', 'Beer-Sheva', 31.25, 34.79], ['bnei-brak', 'Bnei Brak', 32.084, 34.834], ['beit-shemesh', 'Beit Shemesh', 31.747, 34.988],
    ['netanya', 'Netanya', 32.32, 34.85], ['ashdod', 'Ashdod', 31.8, 34.65], ['modiin-ilit', 'Modiin Illit', 31.932, 35.044],
    ['elad', 'Elad', 32.052, 34.951], ['tveria', 'Tiberíades', 32.79, 35.53], ['tzfat', 'Safed', 32.965, 35.496],
    ['kiryat-shmona', 'Kiryat Shmona', 33.2, 35.57], ['eilat', 'Eilat', 29.557, 34.952]
  ];
  var DESC = {
    sephardi_ovadia: 'Oná beinonit el día 30, en la misma oná que el período, sin Or Zarúa. Hefsek tahará el cuarto día.',
    morocco: 'Como los sefardíes en el cálculo de las onot; hefsek tahará a partir del quinto día. Las cuestiones sin fuente documentada se marcan «consulte al rabino».',
    ben_ish_chai: 'Oná beinonit el día 30, Or Zarúa «conviene ser estricto». Hefsek el quinto día – verifíquelo con el rabino.',
    ashkenaz: 'Día 30 y también veset hajódesh (Jojmat Adam), con Or Zarúa. Hefsek tahará el quinto día (Remá).',
    chabad: 'Oná beinonit de 24 horas: la noche y el día del día 30. La haflagá se cuenta desde el fin del período.'
  };
  var SRC = {
    beinonit: 'Shulján Aruj, Yoré Deá 189:1; Jojmat Adam 112:5', beinonit_24h: 'Shulján Aruj HaRav, cap. 189',
    chodesh: 'Shulján Aruj, Yoré Deá 189:2 y 6; Jojmat Adam 112:6',
    haflaga: 'Shulján Aruj, Yoré Deá 189:2; Jojmat Adam 112:7', old_haflaga: 'Remá, Yoré Deá 189:13; Jojmat Adam 112:20',
    kavua: 'Shulján Aruj, Yoré Deá 189:2 y 6; anulación: 189:2', or_zarua: 'Shaj, Yoré Deá 184, s.k. 7'
  };
  var ALERT = {
    hefsek_yom_tov: 'El día del hefsek es Yom Tov. No hay fuente verificada para este cálculo: consulte a un rabino.',
    hefsek_shabbat: 'El día del hefsek es Shabat: conviene ver de antemano con el rabino qué preparar antes de Shabat.',
    leil_shabbat: 'La noche de mikve es un viernes por la noche. Según el Remá, la inmersión está permitida cuando no pudo hacerse antes; si habría podido, en algunos lugares se acostumbra prohibirla (Remá, Yoré Deá 197:2). Verifíquelo con el rabino y con la mikve.',
    motzei_shabbat: 'La noche de mikve es a la salida de Shabat. Según el Remá, donde se acostumbra ser estricto el viernes por la noche (cuando la inmersión habría podido hacerse antes), tampoco se sumergen a la salida de Shabat (Remá, Yoré Deá 197:2). Verifíquelo con el rabino, así como los preparativos.',
    yom_tov: 'La noche de mikve es una noche de Yom Tov. No hay fuente verificada: consulte a un rabino.',
    postponed_yom_kippur: 'La noche prevista es la de Yom Kipur: la inmersión está prohibida (Shulján Aruj, Óraj Jaim 613:12). Se pospone a la noche siguiente.',
    postponed_tisha_bav: 'La noche prevista es la de Tishá BeAv: no se hace la inmersión (Shulján Aruj, Óraj Jaim 554:8). La inmersión se pospone a la noche siguiente.'
  };
  var EXTRA_RAV = {
    guf: 'Veset haguf (señales corporales) o veset ligado a un alimento o a un esfuerzo: la herramienta no lo calcula',
    tashmish: 'Sangrado a causa de las relaciones: consulte a un rabino de inmediato'
  };

  /* ---------- כלים קטנים ---------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function gd(d) { return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  function bd(d) { return '<bdi dir="ltr">' + gd(d) + '</bdi>'; }
  function hm(d) { return '<bdi dir="ltr">' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + '</bdi>'; }
  function todayYmd() { return C.ymd(new Date()); }
  function absToday() { return C.absFromYmd(todayYmd()); }
  function city(id) { for (var i = 0; i < CITIES.length; i++) if (CITIES[i][0] === id) return CITIES[i]; return CITIES[0]; }
  function geo() { var c = city(S.city); return { lat: c[2], lng: c[3], elev: 0, tz: 'Asia/Jerusalem' }; }
  function zm(date) { var g = geo(); return new H.Zmanim(new H.GeoLocation('', g.lat, g.lng, 0, g.tz), date, false); }
  function when(abs, onah) {
    var d = C.describe(abs, onah);
    if (onah === 'day') return 'el ' + C.DOW[d.dow] + ', ' + esc(d.hebrew) + ' (' + bd(d.greg) + ') – <b>de día</b>, desde la salida hasta la puesta del sol';
    return '<b>Noche del</b> ' + esc(d.hebrew) + ' – desde la puesta del sol del ' + C.DOW[d.dowEve] + ' ' + bd(d.gregEve) + ' hasta el amanecer';
  }
  function heb(abs) { return esc(C.describe(abs, 'day').hebrew); }
  function dayLine(abs) { var d = C.describe(abs, 'day'); return 'el ' + C.DOW[d.dow] + ', ' + esc(d.hebrew) + ' (' + bd(d.greg) + ')'; }
  function monthOf(hebrew) { var a = hebrew.split(' '); return a.slice(1, -1).join(' '); }

  /* ---------- סיכום: בינונית → חודש → הפלגה (לפי סדר העדיפות) ---------- */
  function sumHtml(r, p, title) {
    if (!r) return '';
    var ch = r.chodesh, h = '<div class="th-sum"><p class="th-k">' + title + '</p><p class="th-sum-from">' + when(r.last.abs, r.last.onah) + '</p><ol class="th-sumlist">';
    h += '<li><span class="th-n">1</span><div><b>Oná beinonit</b> – día 30 desde el período (el día del período es el día 1)<span class="th-when">' + when(r.beinonit.abs, r.beinonit.onah) + '</span></div></li>';
    var mName = monthOf(r.last.hebrew), chTxt;
    if (ch.edge) chTxt = 'El período comenzó el 30 y el mes siguiente solo tiene 29 días: no hay fecha correspondiente. Los dos días se muestran como duda; consulte a un rabino.';
    else if (r.sameDay) chTxt = 'El mes de ' + esc(mName) + ' solo tiene 29 días: la oná del mes cae entonces <b>al mismo tiempo que la oná beinonit</b>.';
    else chTxt = 'El mes de ' + esc(mName) + ' tiene 30 días: la oná del mes cae entonces <b>un día después</b> de la oná beinonit (día 31 desde el período).';
    h += '<li><span class="th-n">2</span><div><b>Oná del mes</b> – la misma fecha hebrea en el mes siguiente, en la misma oná' +
      ch.list.map(function (o) { return '<span class="th-when">' + when(o.abs, o.onah) + '</span>'; }).join('') + '<small>' + chTxt + '</small></div></li>';
    if (r.haflaga) h += '<li><span class="th-n">3</span><div><b>Oná de la haflagá</b> – ' + r.haflaga.len + ' días, como del ' + heb(r.haflaga.from.abs) + ' al ' + heb(r.last.abs) +
      (p && p.haflagaFrom === 'end' ? ' (en este método: desde el fin del período)' : ' (se cuentan los dos días de período)') + '<span class="th-when">' + when(r.haflaga.abs, r.haflaga.onah) + '</span></div></li>';
    else h += '<li><span class="th-n">3</span><div><b>Oná de la haflagá</b> – <span class="th-sm">también se necesita el período anterior para conocer el intervalo. Agréguelo.</span></div></li>';
    h += '</ol>';
    var notes = [];
    if (!p || p.beinonit !== '24h') notes.push('<b>Kreti uPleti</b> (Tiféret Israel) – para la oná beinonit, se observa todo el día 30, es decir también: ' + when(r.notes.hakarti.abs, r.notes.hakarti.onah) +
      '. El Baj y el Sidrei Tahará opinan distinto: solo la oná del período. La calculadora no la agrega.');
    if (!p || !p.orZarua) notes.push('<b>Or Zarúa</b> – separación también durante la oná anterior (24 horas en total): ' + when(r.notes.orZarua.abs, r.notes.orZarua.onah) +
      '. Marán, en el Beit Yosef: «rigor excesivo»; el Shaj lo toma en cuenta. En el método elegido, la calculadora no la agrega.');
    else notes.push('<b>Or Zarúa</b> – en el método elegido, la calculadora agrega también la oná anterior (en la lista completa).');
    h += '<details class="th-sumnotes"><summary>Notas: Kreti uPleti y Or Zarúa</summary>' + notes.map(function (n) { return '<p>' + n + '</p>'; }).join('') + '</details>';
    h += '<p class="th-note"><b>Examen durante la oná de separación:</b> basta con examinarse una vez durante la oná. Algunas acostumbran, según el Rav Mordejái Eliahu, examinarse al comienzo y al final de la oná. Si, a posteriori, no se examinó, las relaciones están prohibidas mientras no lo haga. Y si se desean relaciones después de la oná, simplemente se examina antes, y está totalmente permitido.</p>';
    h += '<p class="th-note">Estas son las separaciones comúnmente aceptadas. Algunos escribieron que, según Marán, para una mujer sin veset fijo basta solo la oná beinonit, pero la mayoría de los poskim actuales toman en cuenta también la oná del mes y la haflagá. Ante cualquier duda, consulte a un rabino.</p></div>';
    return h;
  }
  function draftList(r) {
    var di = C.idxOf(r.abs, r.onah);
    var l = S.sightings.filter(function (q) { return !q.missed && C.idxOf(q.abs, q.onah) < di; });
    l.push({ abs: r.abs, onah: r.onah });
    return l;
  }
  function b64e(str) { return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function b64d(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); }
  function bytes2b64(u) { var s = ''; u = new Uint8Array(u); for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  function b642bytes(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function download(name, text, type) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type }));
    a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* ---------- שמירה: ממשק אחד (גם לאפליקציה בהמשך) ---------- */
  var Store = {
    key: null, salt: null,
    raw: function () { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } },
    write: function (o) { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; } },
    encrypted: function () { var r = this.raw(); return !!(r && r.enc); },
    derive: function (code, salt) {
      var enc = new TextEncoder();
      return crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']).then(function (base) {
        return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: 200000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
      });
    },
    load: function () { var r = this.raw(); return r && !r.enc ? r : null; },
    unlock: function (code) {
      var r = this.raw(), self = this, salt = b642bytes(r.salt);
      return this.derive(code, salt).then(function (key) {
        return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b642bytes(r.iv) }, key, b642bytes(r.data)).then(function (buf) {
          self.key = key; self.salt = salt; return JSON.parse(new TextDecoder().decode(buf));
        });
      }).catch(function () { return null; });
    },
    save: function (st) {
      if (!this.key) return Promise.resolve(this.write(st));
      var self = this, iv = crypto.getRandomValues(new Uint8Array(12));
      return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, this.key, new TextEncoder().encode(JSON.stringify(st))).then(function (ct) {
        return self.write({ enc: 1, v: 1, salt: bytes2b64(self.salt), iv: bytes2b64(iv), data: bytes2b64(ct) });
      });
    },
    setLock: function (code, st) {
      var self = this; this.salt = crypto.getRandomValues(new Uint8Array(16));
      return this.derive(code, this.salt).then(function (k) { self.key = k; return self.save(st); });
    },
    removeLock: function (st) { this.key = null; this.salt = null; return this.save(st); },
    clear: function () { try { localStorage.removeItem(KEY); } catch (e) {} this.key = null; this.salt = null; }
  };
  window.TaharaStore = Store;

  /* ---------- מצב ---------- */
  function blank() { return { v: 1, preset: null, custom: null, city: 'yerushalaim', sightings: [], status: {}, cycle: { start: null, hefsek: null } }; }
  var S = blank(), VIEW = false, MODE = 'full', ROOT = null, calY, calM;
  function preset() {
    if (!S.preset) return null;
    if (S.preset === 'custom') return C.customPreset((S.custom || {}).base || 'sephardi_ovadia', (S.custom || {}).over || {});
    return C.PRESETS[S.preset] || null;
  }
  function persist() { if (!VIEW) Store.save(S); }
  function sanitize(o) {
    var st = blank();
    if (!o || typeof o !== 'object') return st;
    if (o.preset === 'custom' || C.PRESETS[o.preset]) st.preset = o.preset;
    if (o.custom && typeof o.custom === 'object') st.custom = { base: C.PRESETS[o.custom.base] ? o.custom.base : 'sephardi_ovadia', over: o.custom.over || {} };
    if (city(o.city)[0] === o.city) st.city = o.city;
    (Array.isArray(o.sightings) ? o.sightings : []).forEach(function (q) {
      if (!q || typeof q.abs !== 'number' || (q.onah !== 'day' && q.onah !== 'night')) return;
      var x = { abs: Math.round(q.abs), onah: q.onah };
      if (q.doubt) x.doubt = true; if (q.missed) x.missed = true;
      if (typeof q.endAbs === 'number') x.endAbs = Math.round(q.endAbs);
      if (q.afterNetzMin > 0) x.afterNetzMin = Math.min(720, Math.round(q.afterNetzMin));
      st.sightings.push(x);
    });
    if (o.status && typeof o.status === 'object') ['pregnant', 'nursing', 'menopause', 'pill', 'guf', 'tashmish'].forEach(function (k) { if (o.status[k]) st.status[k] = true; });
    if (o.cycle) { if (typeof o.cycle.start === 'number') st.cycle.start = o.cycle.start; if (typeof o.cycle.hefsek === 'number') st.cycle.hefsek = o.cycle.hefsek; }
    return st;
  }
  function has(m) { return MODE === 'full' || m.indexOf(MODE) >= 0; }

  /* ---------- בניית הממשק ---------- */
  function shell() {
    var h = '';
    if (VIEW) h += '<div class="th-view" role="status"><b>Este es un calendario compartido con usted mediante un enlace.</b> No está guardado en su dispositivo. <button type="button" class="btn btn-line btn-sm" id="th-keep">Guardarlo en mi dispositivo</button> <button type="button" class="btn btn-line btn-sm" id="th-leave">Volver a mi calendario</button></div>';
    h += '<section class="th-box" id="th-method" aria-labelledby="th-method-h"><h2 class="th-h" id="th-method-h">¿Según qué método?</h2>' +
      '<p class="th-note">La herramienta no elige por usted. Elija su costumbre, y si su rabino le indicó otra cosa: «Mi rabino me indicó otra cosa».</p><div class="th-presets" role="radiogroup" aria-label="Método">';
    Object.keys(C.PRESETS).forEach(function (id) {
      h += '<label class="th-p"><input type="radio" name="th-preset" value="' + id + '"><span><b>' + esc(C.PRESETS[id].name) + '</b><small>' + esc(DESC[id] || '') + '</small></span></label>';
    });
    h += '<label class="th-p"><input type="radio" name="th-preset" value="custom"><span><b>Mi rabino me indicó otra cosa</b><small>Se parte de un método y se modifica según lo que dijo el rabino.</small></span></label></div>' +
      '<div id="th-custom" class="k-form" hidden><div class="th-grid">' +
      sel('th-c-base', 'Sobre la base de', Object.keys(C.PRESETS).map(function (k) { return [k, C.PRESETS[k].name]; })) +
      sel('th-c-bein', 'Oná beinonit', [['onah', 'Día 30 – la oná del período'], ['24h', 'Día 30 – noche y día'], ['31', 'Día 30 y también veset hajódesh']]) +
      sel('th-c-oz', 'Or Zarúa', [['false', 'No'], ['recommended', 'Conviene ser estricto'], ['true', 'Sí']]) +
      sel('th-c-min', 'Días hasta el hefsek tahará (incluido el día del período)', [['4', '4 días'], ['5', '5 días'], ['6', '6 días'], ['7', '7 días']]) +
      sel('th-c-old', 'Haflagot anteriores no anuladas', [['true', 'Las tomo en cuenta'], ['ask', 'Mostradas por rigor, para consultar'], ['false', 'No las tomo en cuenta']]) +
      sel('th-c-from', 'Cómo se cuenta la haflagá', [['start', 'Desde el comienzo del período'], ['end', 'Desde el fin del período']]) +
      '</div></div><div id="th-pinfo" class="th-pinfo" aria-live="polite"></div></section>';
    h += '<div id="th-body">';
    if (has(['vestot', 'luach'])) h += entryHtml();
    if (has(['vestot', 'luach'])) h += '<section class="th-box" id="th-res" aria-labelledby="th-res-h"><h2 class="th-h" id="th-res-h">Las onot de separación</h2><div id="th-res-in" aria-live="polite"></div></section>';
    if (has(['luach'])) h += '<section class="th-box" id="th-cal" aria-labelledby="th-cal-h"><h2 class="th-h" id="th-cal-h">El calendario mensual</h2><div id="th-cal-in"></div></section>';
    if (has(['tevila', 'luach'])) h += tevHtml();
    h += dataHtml() + '</div>';
    h += '<p class="disclaimer th-disc">La herramienta calcula según el método elegido y las fuentes indicadas en la página. No dictamina halajá ni reemplaza a un rabino. En caso de duda, y en todo lugar donde diga «consulte a un rabino», consulte a un rabino. Idea ofrecida con la amable autorización de Aharon Greenberg.</p>';
    return h;
  }
  function sel(id, label, opts) {
    return '<div class="field"><label for="' + id + '">' + label + '</label><select id="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '">' + esc(o[1]) + '</option>'; }).join('') + '</select></div>';
  }
  function entryHtml() {
    return '<section class="th-box" id="th-entry" aria-labelledby="th-entry-h"><h2 class="th-h" id="th-entry-h">Agregar un período</h2><form class="k-form" id="th-form" novalidate onsubmit="return false">' +
      '<div class="th-grid">' + sel('th-city', 'Ciudad (para la hora de la puesta del sol)', CITIES.map(function (c) { return [c[0], c[1]]; })) +
      '<div class="field"><label for="th-date">Fecha del período</label><input id="th-date" type="date"></div>' +
      '<div class="field"><label for="th-time">Hora <span class="opt">(si no la recuerda, déjela vacía)</span></label><input id="th-time" type="time"></div></div>' +
      '<div class="field" id="th-notime"><span class="label">¿En qué momento, aproximadamente?</span><div class="radios">' +
      '<label><input type="radio" name="th-nt" value="day" checked> De día (entre la salida y la puesta del sol)</label>' +
      '<label><input type="radio" name="th-nt" value="eve"> Al anochecer o de noche, después de la puesta del sol</label>' +
      '<label><input type="radio" name="th-nt" value="dawn"> Antes del alba, antes de la salida del sol</label></div></div>' +
      '<div class="field" id="th-near" hidden><span class="label" id="th-near-l"></span><div class="radios" id="th-near-r"></div></div>' +
      '<div class="field" id="th-endf" hidden><label for="th-end">¿Cuándo terminó el sangrado? <span class="opt">(en Jabad, la haflagá se cuenta desde el fin del período)</span></label><input id="th-end" type="date"></div>' +
      '<details class="th-more"><summary>¿El sangrado continuó después de la salida del sol?</summary><div class="field"><label for="th-netz">Cuántos minutos después de la salida <span class="opt">(solo para un período que comenzó de noche)</span></label><input id="th-netz" type="number" min="0" max="720" inputmode="numeric"></div></details>' +
      '<p class="th-prev" id="th-prev" aria-live="polite"></p><div id="th-quick" aria-live="polite"></div>' +
      '<div class="share-row"><button class="btn btn-gold" type="button" id="th-add">Agregar el período</button></div></form>' +
      '<h3 class="th-h3">Los períodos guardados</h3><ul class="th-list" id="th-list"></ul>' +
      '<details class="th-more" id="th-status"><summary>Situación especial (embarazo, lactancia, etc.)</summary><div class="radios th-checks">' +
      chk('pregnant', 'Embarazo ya reconocido') + chk('nursing', 'Lactancia (hasta 24 meses después del parto)') + chk('menopause', 'Menopausia / tres meses sin período') +
      chk('pill', 'Píldora o tratamiento hormonal') + chk('guf', 'Veset haguf (señales corporales antes del período)') + chk('tashmish', 'Sangrado a causa de las relaciones') +
      '</div><p class="th-note">En estas situaciones, la ley cambia. La herramienta no calcula sola: muestra «consulte a un rabino».</p></details></section>';
  }
  function chk(k, t) { return '<label class="check"><input type="checkbox" data-st="' + k + '"> <span>' + t + '</span></label>'; }
  function tevHtml() {
    return '<section class="th-box" id="th-tev" aria-labelledby="th-tev-h"><h2 class="th-h" id="th-tev-h">Calculadora de la noche de mikve</h2><form class="k-form" novalidate onsubmit="return false"><div class="th-grid">' +
      '<div class="field"><label for="th-tstart">Primer día del período</label><input id="th-tstart" type="date"></div>' +
      '<div class="field"><label for="th-thef">Día real del hefsek <span class="opt">(si se hizo más tarde; si no, vacío)</span></label><input id="th-thef" type="date"></div>' +
      (MODE === 'tevila' ? sel('th-tcity', 'Ciudad (para la salida de las estrellas)', CITIES.map(function (c) { return [c[0], c[1]]; })) : '') +
      '</div></form><div id="th-tev-in" aria-live="polite"></div></section>';
  }
  function dataHtml() {
    return '<section class="th-box th-data" id="th-data" aria-labelledby="th-data-h"><h2 class="th-h" id="th-data-h">Sus datos</h2>' +
      '<p class="th-note">Todo se guarda únicamente en este teléfono. No se envía ningún dato a un servidor ni a las estadísticas del sitio (que solo cuentan las visitas a la página).</p>' +
      '<div class="share-row">' +
      '<button class="btn btn-line btn-sm" type="button" id="th-ics">A la agenda (archivo ‎.ics)</button>' +
      (inApp() ? '<button class="btn btn-line btn-sm" type="button" id="th-remind-on">Activar recordatorios en el teléfono</button><button class="btn btn-line btn-sm" type="button" id="th-remind-off">Desactivar recordatorios</button>' : '') +
      '<button class="btn btn-line btn-sm" type="button" id="th-print">Imprimir</button>' +
      '<button class="btn btn-line btn-sm" type="button" id="th-share">Enlace para el cónyuge</button>' +
      '<button class="btn btn-line btn-sm" type="button" id="th-lockb">Código de bloqueo</button>' +
      '<button class="btn btn-line btn-sm" type="button" id="th-backup">Guardar en un archivo</button>' +
      '<label class="btn btn-line btn-sm th-file">Restaurar una copia<input type="file" id="th-restore" accept=".json,application/json"></label>' +
      '<button class="btn btn-line btn-sm th-danger" type="button" id="th-wipe">Borrar todo</button></div>' +
      '<div id="th-share-box" class="th-warn" hidden><p><b>Atención:</b> quien tenga el enlace ve todos los períodos y las fechas. Envíelo solo a su cónyuge, nunca a un grupo.</p>' +
      '<div class="share-row"><a class="btn btn-gold btn-sm" id="th-share-wa" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> Enviar por WhatsApp</a><button class="btn btn-line btn-sm" type="button" id="th-share-copy">Copiar el enlace</button></div></div>' +
      '<form id="th-lock-box" class="k-form th-warn" hidden novalidate onsubmit="return false"><div class="field"><label for="th-code" id="th-code-l">Nuevo código de bloqueo (4 cifras o más)</label><input id="th-code" type="password" inputmode="numeric" autocomplete="new-password" minlength="4"></div>' +
      '<p class="th-note">Sin el código, los datos no se pueden abrir, y no tenemos forma de recuperarlo. Si lo olvida, hay que borrar todo y empezar de nuevo.</p>' +
      '<div class="share-row"><button class="btn btn-gold btn-sm" type="button" id="th-code-ok">Guardar el código</button><button class="btn btn-line btn-sm" type="button" id="th-code-off" hidden>Quitar el código</button></div></form>' +
      '<p class="th-msg" id="th-msg" role="status"></p></section>';
  }

  /* ---------- שיטה ---------- */
  function syncMethod() {
    var radios = ROOT.querySelectorAll('input[name="th-preset"]');
    radios.forEach(function (r) { r.checked = r.value === S.preset; r.disabled = VIEW; });
    var cu = $('th-custom'); cu.hidden = S.preset !== 'custom';
    if (S.preset === 'custom') {
      var c = S.custom || { base: 'sephardi_ovadia', over: {} }, p = preset();
      $('th-c-base').value = c.base; $('th-c-bein').value = p.beinonit; $('th-c-oz').value = String(p.orZarua);
      $('th-c-min').value = String(p.minDays); $('th-c-old').value = String(p.oldHaflagot); $('th-c-from').value = p.haflagaFrom;
    }
    $('th-body').hidden = !S.preset;
    var p2 = preset(), info = '';
    if (!p2) info = '<p class="th-pick">Elija un método y aparecerá la calculadora.</p>';
    else {
      info = '<p>Método: <b>' + esc(p2.name) + '</b>. Días hasta el hefsek tahará: ' + p2.minDays + ' (incluido el día del período).</p>';
      if (p2.sources) info += '<details><summary>Las fuentes de este método</summary><ul>' + Object.keys(p2.sources).map(function (k) { return '<li>' + esc(p2.sources[k]) + '</li>'; }).join('') + '</ul></details>';
      if (p2.id === 'morocco') info += '<p class="th-alert">' + esc(p2.dochak) + '</p>';
      (p2.notes || []).forEach(function (n) { info += '<p class="th-note">' + esc(n) + '</p>'; });
      if ((p2.unverified || []).length) info += '<div class="th-unv"><b>Lo que no se verificó para este método</b> (se muestra por rigor, consulte a un rabino):<ul>' + p2.unverified.map(function (k) { return '<li>' + esc(C.RAV[k] || k) + '</li>'; }).join('') + '</ul></div>';
    }
    $('th-pinfo').innerHTML = info;
  }
  function readCustom() {
    var base = $('th-c-base').value, bp = C.PRESETS[base], over = {};
    var v = { beinonit: $('th-c-bein').value, orZarua: { 'false': false, 'true': true, recommended: 'recommended' }[$('th-c-oz').value],
      minDays: +$('th-c-min').value, oldHaflagot: { 'false': false, 'true': true, ask: 'ask' }[$('th-c-old').value], haflagaFrom: $('th-c-from').value };
    Object.keys(v).forEach(function (k) { if (v[k] !== bp[k]) over[k] = v[k]; });
    return { base: base, over: over };
  }

  /* ---------- הזנת ראייה ---------- */
  var nearPick = null, touched = false;
  function draft() {
    var ds = $('th-date').value; if (!ds) return null;
    var a = ds.split('-').map(Number), t = $('th-time').value, r;
    if (t) {
      r = C.onahFromClock(a[0], a[1], a[2], t, geo());
      if (r.near && nearPick) {
        var base = C.absFromYmd(ds);
        if (nearPick === 'before') { r.onah = r.near === 'sunset' ? 'day' : 'night'; r.abs = base; }
        else if (nearPick === 'after') { r.onah = r.near === 'sunset' ? 'night' : 'day'; r.abs = r.near === 'sunset' ? base + 1 : base; }
        else r.doubt = true;
      }
    } else {
      var nt = (ROOT.querySelector('input[name="th-nt"]:checked') || {}).value || 'day', ab = C.absFromYmd(ds);
      r = nt === 'day' ? { abs: ab, onah: 'day' } : nt === 'eve' ? { abs: ab + 1, onah: 'night' } : { abs: ab, onah: 'night' };
    }
    return r;
  }
  function onEntry(ev) {
    if (ev && (ev.target.id === 'th-date' || ev.target.id === 'th-time' || ev.target.id === 'th-city')) nearPick = null;
    if (ev && ev.target && (ev.target.id === 'th-date' || ev.target.id === 'th-time' || ev.target.name === 'th-nt')) touched = true;
    var t = $('th-time').value; $('th-notime').hidden = !!t;
    var r = draft(), near = $('th-near'), p;
    if (r && r.near && t) {
      near.hidden = false;
      var ss = r.near === 'sunset';
      $('th-near-l').innerHTML = ss ? 'La hora está cerca de la puesta del sol (' + hm(r.sunset) + ', salida de las estrellas ' + hm(r.tzeit) + '). ¿En qué momento fue?' : 'La hora está cerca de la salida del sol (' + hm(r.sunrise) + '). ¿En qué momento fue?';
      var opts = ss ? [['before', 'Antes de la puesta del sol'], ['after', 'Después de la salida de las estrellas'], ['between', 'Entre ambos / no estoy segura']] : [['before', 'Antes de la salida del sol'], ['after', 'Después de la salida del sol'], ['between', 'No estoy segura']];
      $('th-near-r').innerHTML = opts.map(function (o) { return '<label><input type="radio" name="th-np" value="' + o[0] + '"' + (nearPick === o[0] ? ' checked' : '') + '> ' + o[1] + '</label>'; }).join('');
    } else near.hidden = true;
    p = preset(); $('th-endf').hidden = !(p && p.haflagaFrom === 'end');
    $('th-prev').innerHTML = !r ? '' : (r.near && t && !nearPick) ? 'Precise arriba el momento exacto.' :
      'Se anotará: ' + when(r.abs, r.onah) + (r.doubt ? ' <span class="th-tag">Duda – consulte a un rabino</span>' : '');
    var qk = $('th-quick'), ok = touched && r && !(r.near && t && !nearPick) && !r.doubt && p;
    qk.innerHTML = ok ? sumHtml(C.summary(draftList(r), p), p, 'Lo que se desprende de este período, incluso antes de guardarlo') : '';
  }
  function addSighting() {
    var r = draft(), msg = $('th-prev');
    if (!r) { msg.textContent = 'Elija una fecha.'; $('th-date').focus(); return; }
    if (r.near && $('th-time').value && !nearPick) { msg.textContent = 'Indique si fue antes o después.'; return; }
    if (r.abs > absToday() + 1) { msg.textContent = 'La fecha está en el futuro.'; return; }
    var q = { abs: r.abs, onah: r.onah };
    if (r.doubt) q.doubt = true;
    var e = $('th-end').value; if (e && !$('th-endf').hidden) q.endAbs = Math.max(C.absFromYmd(e), r.abs);
    var nz = +$('th-netz').value; if (nz > 0 && r.onah === 'night') q.afterNetzMin = Math.min(720, Math.round(nz));
    if (S.sightings.some(function (x) { return x.abs === q.abs && x.onah === q.onah && !x.missed; })) { msg.textContent = 'Este período ya está guardado.'; return; }
    S.sightings.push(q); S.sightings.sort(function (a, b) { return C.idxOf(a.abs, a.onah) - C.idxOf(b.abs, b.onah); });
    S.cycle = { start: q.abs, hefsek: null };
    $('th-time').value = ''; $('th-end').value = ''; $('th-netz').value = ''; nearPick = null; touched = false;
    persist(); renderAll(); msg.innerHTML = 'Agregado. Los resultados de abajo están actualizados.';
  }
  function renderList() {
    var ul = $('th-list'); if (!ul) return;
    if (!S.sightings.length) { ul.innerHTML = '<li class="th-empty">No hay ningún período guardado. Agregue el último y, si es posible, también los dos o tres anteriores.</li>'; return; }
    var prevSeen = null, pr = preset();
    ul.innerHTML = S.sightings.map(function (q, i) {
      var gap = '';
      if (!q.missed) { if (prevSeen) gap = ' <span class="th-gap">Haflagá: ' + C.haflagaLen(prevSeen, q, pr) + ' días</span>'; prevSeen = q; }
      return '<li' + (q.missed ? ' class="th-missed"' : '') + '><span>' + (q.missed ? 'Pasó sin período: ' : '') + when(q.abs, q.onah) +
        (q.doubt ? ' <span class="th-tag">Duda sobre la hora</span>' : '') + (q.endAbs != null ? ' · terminó el ' + bd(C.describe(q.endAbs, 'day').greg) : '') +
        (q.afterNetzMin ? ' · se prolongó ' + q.afterNetzMin + ' min después de la salida del sol' : '') + gap + '</span>' +
        (VIEW ? '' : '<button type="button" class="th-x" data-del="' + i + '" aria-label="Eliminar la entrada">✕</button>') + '</li>';
    }).reverse().join('');
  }

  /* ---------- תוצאות ---------- */
  var RES = null;
  function compute() {
    var p = preset(); if (!p) return null;
    RES = C.compute(S.sightings, p, S.status);
    ['guf', 'tashmish'].forEach(function (k) { if (S.status[k] && RES.needRav.indexOf(k) < 0) RES.needRav.push(k); });
    return RES;
  }
  function checkNote(o, p) {
    var t = 'Examen obligatorio durante esta oná. Si no se examinó, las relaciones están prohibidas mientras no lo haga; si se desean relaciones después de la oná, se examina antes, y está totalmente permitido.';
    if (o.type === 'beinonit' || o.alsoBeinonit || o.rule === 'kavua') return t + ' (Shulján Aruj, Yoré Deá 189:4; Remá 184:9)';
    return t;
  }
  function renderRes() {
    var box = $('th-res-in'); if (!box) return;
    var p = preset(), r = RES;
    if (!S.sightings.filter(function (q) { return !q.missed; }).length && !S.status.pregnant) { box.innerHTML = '<p class="th-empty">Agregue un período y las onot aparecerán aquí.</p>'; return; }
    var h = '', today = absToday();
    if (r.needRav.length) h += '<div class="th-rav"><b>Consulte a un rabino:</b><ul>' + r.needRav.map(function (k) { return '<li>' + esc(C.RAV[k] || EXTRA_RAV[k] || k) + '</li>'; }).join('') + '</ul></div>';
    if (r.fixed) h += '<p class="th-fixed">Detectado: <b>' + esc(C.LABEL[r.fixed.kind === 'chodesh' ? 'chodesh_kavua' : 'haflaga_kavua']) + '</b>. Un veset fijo solo se anula después de pasar tres veces sin período.</p>';
    if (!r.fixed && !S.status.pregnant) h += sumHtml(C.summary(S.sightings, p), p, 'Lo esencial, a partir del último período');
    if (r.onot.length) h += '<h3 class="th-h3">Todas las onot en orden</h3>';
    if (!r.onot.length) h += '<p class="th-empty">' + (S.status.pregnant ? 'En caso de embarazo reconocido, la herramienta no calcula onot: consulte a un rabino.' : 'Por ahora no hay ninguna oná para calcular.') + '</p>';
    else {
      h += '<ol class="th-onot">';
      C.merge(r.onot).forEach(function (o) {
        var past = o.abs < today, oz = o.parts.every(function (x) { return x.type === 'or_zarua'; });
        var lbl = o.parts.map(function (x) { return (C.LABEL[x.type] || x.type) + (x.alsoBeinonit ? ' (también oná beinonit)' : '') + (x.recommended ? ' – conviene ser estricto' : ''); })
          .filter(function (v, i, a) { return a.indexOf(v) === i; }).join(' + ');
        var why = o.parts.map(function (x) { return '<p>' + esc(x.why) + '. <span class="th-src">Fuente: ' + esc(SRC[x.rule] || 'ver la tabla de fuentes en la página') + '</span></p>'; }).join('');
        var cn = o.parts.map(function (x) { return checkNote(x, p); }).sort(function (a, b) { return b.length - a.length; })[0];
        h += '<li class="th-on' + (o.doubt ? ' th-doubt' : '') + (past ? ' th-past' : '') + (oz ? ' th-oz' : '') + '">' +
          '<span class="th-lbl">' + esc(lbl) + (o.doubt ? ' <span class="th-tag">Duda – consulte a un rabino</span>' : '') + '</span>' +
          '<span class="th-when">' + when(o.abs, o.onah) + (o.type === 'chodesh_partial' ? ' – solo hasta ' + o.untilNetzPlusMin + ' min después de la salida del sol' : '') + '</span>' +
          '<details><summary>¿Por qué?</summary>' + why + '<p>' + cn + '</p></details>' +
          (past && !VIEW && !oz ? '<button type="button" class="btn btn-line btn-sm th-miss" data-miss="' + o.abs + ':' + o.onah + '">La oná pasó sin período</button>' : '') + '</li>';
      });
      h += '</ol>';
      if (r.onot.some(function (o) { return o.doubt; })) h += '<p class="th-note">En caso de duda, la herramienta presenta las dos posibilidades sin decidir entre ellas.</p>';
    }
    h += '<div class="share-row"><a class="btn btn-gold btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(C.ravText(S.sightings, p, r)) + '"><svg class="ic"><use href="#wa"/></svg> Enviar una consulta al rabino</a></div>' +
      '<p class="th-note">El mensaje al rabino contiene únicamente las fechas hebreas y el método, sin nombre ni teléfono. Puede leerlo antes de enviarlo.</p>';
    box.innerHTML = h;
  }

  /* ---------- ליל טבילה ---------- */
  var TEV = null;
  function renderTev() {
    var box = $('th-tev-in'); if (!box) return;
    var p = preset(); TEV = null;
    var s = $('th-tstart'), hf = $('th-thef');
    if (S.cycle.start != null) s.value = C.describe(S.cycle.start, 'day').ymd; else if (!s.value) s.value = '';
    hf.value = S.cycle.hefsek != null ? C.describe(S.cycle.hefsek, 'day').ymd : '';
    if (S.cycle.start == null) { box.innerHTML = '<p class="th-empty">Elija el primer día del período.</p>'; return; }
    var m = TEV = C.mikveh(S.cycle.start, p, S.cycle.hefsek);
    var zH = zm(m.hefsek.greg), zT = zm(m.tevila.gregEve);
    var h = (p.id === 'morocco' ? '<p class="th-alert">' + esc(p.dochak) + '</p>' : '') + '<div class="res th-tres"><p class="th-k">Noche de mikve</p><p class="th-big">Noche del ' + esc(m.tevila.hebrew) + '</p>' +
      '<p class="th-sub">Al finalizar el ' + C.DOW[m.tevila.dowEve] + ', ' + bd(m.tevila.gregEve) + ', después de la salida de las estrellas (hacia las ' + hm(zT.tzeit()) + ' en ' + esc(city(S.city)[1]) + ')</p></div>' +
      '<ol class="th-steps">' +
      '<li><b>Hefsek tahará:</b> ' + C.DOW[m.hefsek.dow] + ', ' + esc(m.hefsek.hebrew) + ' (' + bd(m.hefsek.greg) + '), antes de la puesta del sol (' + hm(zH.sunset()) + ') y preferiblemente antes del rezo de Arvit de la comunidad.' +
      (m.hefsekLate ? ' <span class="th-tag">Según el día ingresado</span>' : ' <span class="th-sm">(día ' + m.minDays + ', incluido el día del período)</span>') + '</li>' +
      '<li><b>Siete días limpios:</b> comienzo ' + dayLine(m.cleanFirst.abs) + '; fin ' + dayLine(m.cleanLast.abs) + '. En principio, se examina dos veces al día, por la mañana y poco antes de la puesta del sol.</li>' +
      '<li><b>Inmersión:</b> la noche que sigue al séptimo día, después de la salida de las estrellas. No se hace la inmersión el séptimo día.</li></ol>';
    if (m.postponedFrom) h += '<p class="th-alert">La noche prevista originalmente era la del ' + esc(m.postponedFrom.hebrew) + '.</p>';
    m.alerts.forEach(function (a) { if (ALERT[a]) h += '<p class="th-alert">' + esc(ALERT[a]) + '</p>'; });
    h += '<details><summary>¿Por qué?</summary><p>Días de espera antes del hefsek: entre los ashkenazíes, 5 días, incluido el día del período (Remá, Yoré Deá 196:11). Entre los sefardíes, 4 días, incluido el día del período, según Taharat HaBayit (fuente de segunda mano). Costumbre marroquí: 5 días a priori (Rav Shaúl Azriel); en caso de dificultad, se puede ser indulgente como Marán. Para un método no verificado: 5 por rigor, verifíquelo con un rabino. Los siete días limpios comienzan al día siguiente del hefsek (Shulján Aruj 196:1), y la inmersión se hace la noche que sigue al séptimo (Shulján Aruj 197:3).</p>' +
      '<p>Sangre vista durante los siete días, incluso al final del séptimo: se vuelve a comenzar desde un hefsek tahará (Shulján Aruj 196:10). Ingrese la nueva fecha arriba.</p></details>';
    box.innerHTML = h;
  }

  /* ---------- לוח חודשי ---------- */
  function marks() {
    var M = {};
    function put(ymd, cls, t) { (M[ymd] = M[ymd] || []).push([cls, t]); }
    function key(abs, onah) { var d = C.describe(abs, onah); return onah === 'night' ? d.ymdEve : d.ymd; }
    S.sightings.forEach(function (q) { if (!q.missed) put(key(q.abs, q.onah), 'see', 'Período' + (q.onah === 'night' ? ' de noche' : '')); });
    if (RES) C.merge(RES.onot).forEach(function (o) { put(key(o.abs, o.onah), o.doubt ? 'on dbt' : 'on', (o.type === 'or_zarua' ? 'Or Zarúa' : 'Oná') + (o.onah === 'night' ? ' – desde el anochecer' : ' – de día')); });
    if (TEV) {
      put(TEV.hefsek.ymd, 'hef', 'Hefsek tahará');
      for (var i = 0; i < 7; i++) put(C.describe(TEV.cleanFirst.abs + i, 'day').ymd, 'clean', 'Limpio ' + (i + 1));
      put(TEV.tevila.ymdEve, 'tev', 'Noche de mikve – desde el anochecer');
    }
    return M;
  }
  function renderCal() {
    var box = $('th-cal-in'); if (!box) return;
    if (calY == null) { var n = new Date(); calY = n.getFullYear(); calM = n.getMonth(); }
    var M = marks(), first = new Date(calY, calM, 1), days = new Date(calY, calM + 1, 0).getDate(), td = todayYmd();
    var GM = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    var h1 = new H.HDate(first), h2 = new H.HDate(new Date(calY, calM, days));
    var h = '<div class="th-calbar"><button type="button" class="th-nav" id="th-prevm" aria-label="Mes anterior">‹</button><p><b>' + GM[calM] + ' ' + calY + '</b><small>' +
      esc(({'Nisan':'Nisán','Iyyar':'Iyar','Sivan':'Siván','Tamuz':'Tamuz','Av':'Av','Elul':'Elul','Tishrei':'Tishrei','Cheshvan':'Jeshván','Kislev':'Kislev','Tevet':'Tevet','Sh\'vat':'Shevat','Adar':'Adar','Adar I':'Adar I','Adar II':'Adar II'})[h1.getMonthName()] + ' ' + h1.getFullYear()) + ' – ' + esc(({'Nisan':'Nisán','Iyyar':'Iyar','Sivan':'Siván','Tamuz':'Tamuz','Av':'Av','Elul':'Elul','Tishrei':'Tishrei','Cheshvan':'Jeshván','Kislev':'Kislev','Tevet':'Tevet','Sh\'vat':'Shevat','Adar':'Adar','Adar I':'Adar I','Adar II':'Adar II'})[h2.getMonthName()] + ' ' + h2.getFullYear()) + '</small></p><button type="button" class="th-nav" id="th-nextm" aria-label="Mes siguiente">›</button></div>' +
      '<table class="th-caltab"><caption class="sr-only">Calendario de tahará de ' + GM[calM] + ' ' + calY + '</caption><thead><tr>' + ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(function (d) { return '<th scope="col">' + d + '</th>'; }).join('') + '</tr></thead><tbody><tr>';
    for (var i = 0; i < first.getDay(); i++) h += '<td></td>';
    for (var d = 1; d <= days; d++) {
      var g = new Date(calY, calM, d, 12), y = C.ymd(g), hd = new H.HDate(g), mk = M[y] || [], di = C.dayInfo(hd.abs());
      var cls = [y === td ? 'th-today' : '', di.shabbat ? 'th-shab' : '', di.chag ? 'th-chag' : ''].filter(Boolean).join(' ');
      var hdTxt = hd.getDate() === 1 || d === 1 ? hd.getDate() + ' ' + ({'Nisan':'Nisán','Iyyar':'Iyar','Sivan':'Siván','Tamuz':'Tamuz','Av':'Av','Elul':'Elul','Tishrei':'Tishrei','Cheshvan':'Jeshván','Kislev':'Kislev','Tevet':'Tevet','Sh\'vat':'Shevat','Adar':'Adar','Adar I':'Adar I','Adar II':'Adar II'})[hd.getMonthName()] : String(hd.getDate());
      var hol = (di.shabbat && !di.chag ? ['Shabat'] : []).concat(di.names);
      h += '<td class="' + cls + '"><span class="th-dn">' + d + '</span><span class="th-hd">' + esc(hdTxt) + '</span>' +
        (hol.length ? '<span class="th-hol">' + esc(hol.join(' · ')) + '</span>' : '') +
        mk.map(function (x) { return '<span class="th-mk th-' + x[0].split(' ').join(' th-') + '">' + esc(x[1]) + '</span>'; }).join('') + '</td>';
      if (g.getDay() === 6 && d < days) h += '</tr><tr>';
    }
    var end = new Date(calY, calM, days).getDay(); for (var j = end; j < 6; j++) h += '<td></td>';
    h += '</tr></tbody></table><p class="th-legend"><span class="th-mk th-see">Período</span><span class="th-mk th-on">Oná de separación</span><span class="th-mk th-on th-dbt">Duda</span><span class="th-mk th-hef">Hefsek</span><span class="th-mk th-clean">Limpio</span><span class="th-mk th-tev">Inmersión</span><span class="th-lg-shab">Shabat</span><span class="th-lg-chag">Yom Tov</span></p>' +
      '<p class="th-note">Una oná nocturna se marca en el día al anochecer del cual comienza («desde el anochecer»). Junto a cada fecha civil figura la fecha hebrea; las festividades siguen la tierra de Israel.</p>';
    box.innerHTML = h;
  }

  /* ---------- יומן, שיתוף, גיבוי, נעילה ---------- */
  function ics() {
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim//tahara//HE', 'CALSCALE:GREGORIAN'], now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    function ev(ymd, title, desc) {
      var d = ymd.replace(/-/g, ''), a = ymd.split('-').map(Number), nx = C.ymd(new Date(a[0], a[1] - 1, a[2] + 1, 12)).replace(/-/g, '');
      L.push('BEGIN:VEVENT', 'UID:' + d + '-' + Math.random().toString(36).slice(2) + '@hakelim.com', 'DTSTAMP:' + now, 'DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + nx, 'SUMMARY:' + title, 'DESCRIPTION:' + desc, 'END:VEVENT');
    }
    var n = 0, today = absToday();
    if (RES) C.merge(RES.onot).forEach(function (o) { if (o.abs < today) return; var d = C.describe(o.abs, o.onah); ev(o.onah === 'night' ? d.ymdEve : d.ymd, o.onah === 'night' ? 'Oná – desde el anochecer' : 'Oná – de día', (C.LABEL[o.type] || '') + (o.doubt ? ' (duda)' : '') + ' – ' + d.hebrew); n++; });
    if (TEV && TEV.tevila.abs >= today) { ev(TEV.hefsek.ymd, 'Hefsek', 'Antes de la puesta del sol – ' + TEV.hefsek.hebrew); ev(TEV.tevila.ymdEve, 'Noche de mikve', 'Después de la salida de las estrellas – noche del ' + TEV.tevila.hebrew); n += 2; }
    L.push('END:VCALENDAR');
    if (!n) { msg('No hay ninguna fecha próxima para exportar.'); return; }
    download('tahara.ics', L.join('\r\n'), 'text/calendar;charset=utf-8'); msg('Archivo de agenda creado con ' + n + ' fechas. Los títulos en la agenda son discretos.');
  }
  // תזכורות מקומיות – רק באפליקציית Google Play. הדף שולח לאפליקציה רק רשימת זמנים (מילישניות)
  // דרך קישור פנימי; האפליקציה שומרת ומתזמנת בטלפון, בלי שרת. נוסח ההתראה דיסקרטי.
  function inApp() { return document.documentElement.classList.contains('in-app'); }
  function remind(on) {
    var times = [];
    function at(ymd, h) { var a = ymd.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2], h, 0).getTime(); }
    var today = absToday();
    if (on) {
      if (RES) C.merge(RES.onot).forEach(function (o) { if (o.abs < today) return; var d = C.describe(o.abs, o.onah); times.push(o.onah === 'night' ? at(d.ymdEve, 19) : at(d.ymd, 7)); });
      if (TEV && TEV.tevila.abs >= today) { times.push(at(TEV.hefsek.ymd, 14)); times.push(at(TEV.tevila.ymdEve, 18)); }
      times = times.filter(function (t) { return t > Date.now(); });
      if (!times.length) { msg('No hay ninguna fecha próxima para un recordatorio.'); return; }
    }
    msg(on ? 'Activando los recordatorios…' : 'Desactivando los recordatorios…');
    location.href = 'hakelim-tahara://remind?t=' + times.join(',');
  }
  function shareUrl() { return location.origin + '/kodesh/tahara/luach-tahara/#s=' + b64e(JSON.stringify({ preset: S.preset, custom: S.custom, city: S.city, sightings: S.sightings, status: S.status, cycle: S.cycle })); }
  function msg(t) { var m = $('th-msg'); if (m) m.textContent = t; }
  function wire() {
    ROOT.addEventListener('change', function (e) {
      var t = e.target;
      if (t.name === 'th-preset') {
        S.preset = t.value;
        if (t.value === 'custom' && !S.custom) S.custom = { base: 'sephardi_ovadia', over: {} };
        persist(); renderAll(); return;
      }
      if (/^th-c-/.test(t.id)) {
        if (t.id === 'th-c-base') S.custom = { base: t.value, over: {} }; else S.custom = readCustom();
        persist(); renderAll(); return;
      }
      if (t.id === 'th-city' || t.id === 'th-tcity') { S.city = t.value; persist(); onEntryIf(e); renderAll(); return; }
      if (t.name === 'th-np') { nearPick = t.value; onEntry(); return; }
      if (t.dataset && t.dataset.st) { if (t.checked) S.status[t.dataset.st] = true; else delete S.status[t.dataset.st]; persist(); renderAll(); return; }
      if (t.id === 'th-tstart') { S.cycle.start = t.value ? C.absFromYmd(t.value) : null; S.cycle.hefsek = null; persist(); renderAll(); return; }
      if (t.id === 'th-thef') { S.cycle.hefsek = t.value ? C.absFromYmd(t.value) : null; persist(); renderAll(); return; }
      if (t.id === 'th-restore' && t.files && t.files[0]) {
        var fr = new FileReader();
        fr.onload = function () {
          try { var o = JSON.parse(fr.result); if (!o || o.app !== 'kelim-tahara') throw 0; S = sanitize(o.data); persist(); renderAll(); msg('Copia restaurada.'); }
          catch (er) { msg('Este archivo no es una copia del calendario de tahará.'); }
          t.value = '';
        };
        fr.readAsText(t.files[0]);
      }
    });
    ROOT.addEventListener('input', function (e) { onEntryIf(e); });
    ROOT.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      var id = t.id;
      if (id === 'th-add') return addSighting();
      if (t.dataset.del != null) {
        var i = +t.dataset.del; if (!confirm('¿Eliminar la entrada?')) return;
        S.sightings.splice(i, 1); persist(); renderAll(); return;
      }
      if (t.dataset.miss) { var p = t.dataset.miss.split(':'); S.sightings.push({ abs: +p[0], onah: p[1], missed: true }); persist(); renderAll(); return; }
      if (id === 'th-prevm' || id === 'th-nextm') { calM += id === 'th-prevm' ? -1 : 1; if (calM < 0) { calM = 11; calY--; } if (calM > 11) { calM = 0; calY++; } renderCal(); return; }
      if (id === 'th-ics') return ics();
      if (id === 'th-remind-on') return remind(true);
      if (id === 'th-remind-off') return remind(false);
      if (id === 'th-print') return window.print();
      if (id === 'th-share') {
        var b = $('th-share-box'); b.hidden = !b.hidden; if (b.hidden) return;
        $('th-share-wa').href = 'https://wa.me/?text=' + encodeURIComponent('Nuestro calendario (se abre solo para quienes tienen el enlace):\n' + shareUrl()); return;
      }
      if (id === 'th-share-copy') { navigator.clipboard.writeText(shareUrl()).then(function () { msg('Enlace copiado. Envíelo solo a su cónyuge.'); }, function () { msg('No se pudo copiar.'); }); return; }
      if (id === 'th-lockb') { var lb = $('th-lock-box'); lb.hidden = !lb.hidden; $('th-code-off').hidden = !Store.key; $('th-code-l').textContent = Store.key ? 'Nuevo código en lugar del actual' : 'Nuevo código de bloqueo (4 cifras o más)'; return; }
      if (id === 'th-code-ok') {
        var c = $('th-code').value; if (c.length < 4) { msg('Código demasiado corto: al menos 4 cifras.'); return; }
        Store.setLock(c, S).then(function () { $('th-code').value = ''; $('th-lock-box').hidden = true; msg('Guardado. Los datos quedan cifrados y el código se pedirá en la próxima visita.'); }); return;
      }
      if (id === 'th-code-off') { Store.removeLock(S).then(function () { $('th-lock-box').hidden = true; msg('Código quitado.'); }); return; }
      if (id === 'th-backup') {
        download('tahara-gibui-' + todayYmd() + '.json', JSON.stringify({ app: 'kelim-tahara', v: 1, saved: todayYmd(), data: S }, null, 1), 'application/json');
        msg('Archivo de copia creado. No está cifrado: consérvelo en un lugar privado.'); return;
      }
      if (id === 'th-wipe') {
        if (!confirm('¿Borrar todos los datos de este teléfono? Acción irreversible.')) return;
        Store.clear(); S = blank(); mount(ROOT); msg('Todo se borró.'); return;
      }
      if (id === 'th-keep') { if (!confirm('¿Guardar este calendario en su dispositivo? Reemplazará el que tiene actualmente.')) return; VIEW = false; history.replaceState(null, '', location.pathname); persist(); mount(ROOT); return; }
      if (id === 'th-leave') { VIEW = false; history.replaceState(null, '', location.pathname); start(ROOT); return; }
    });
  }
  function onEntryIf(e) { if ($('th-date') && e && e.target && (/^th-(date|time|city|end|netz)$/.test(e.target.id) || e.target.name === 'th-nt')) onEntry(e); }

  function renderAll() {
    syncMethod();
    if (!preset()) return;
    if ($('th-city')) $('th-city').value = S.city;
    if ($('th-tcity')) $('th-tcity').value = S.city;
    ROOT.querySelectorAll('[data-st]').forEach(function (c) { c.checked = !!S.status[c.dataset.st]; c.disabled = VIEW; });
    compute();
    renderList();
    if ($('th-date')) { $('th-date').max = todayYmd(); if (!$('th-date').value) $('th-date').value = todayYmd(); onEntry(); }
    renderRes(); renderTev(); renderCal();
    if (VIEW) ROOT.querySelectorAll('#th-entry form, #th-tev form, #th-data .share-row button:not(#th-ics):not(#th-print)').forEach(function (x) { x.hidden = true; });
  }
  function mount(root) { ROOT = root; root.innerHTML = shell(); renderAll(); }
  function start(root) {
    ROOT = root;
    var hs = location.hash.match(/^#s=([\w-]+)/);
    if (hs) { try { S = sanitize(JSON.parse(b64d(hs[1]))); VIEW = true; mount(root); return; } catch (e) {} }
    if (Store.encrypted() && !Store.key) {
      root.innerHTML = '<form class="k-form th-box th-lock" novalidate onsubmit="return false"><h2 class="th-h">Calendario bloqueado</h2><div class="field"><label for="th-un">Código de bloqueo</label><input id="th-un" type="password" inputmode="numeric" autocomplete="current-password"></div>' +
        '<div class="share-row"><button class="btn btn-gold" type="submit" id="th-un-ok">Abrir</button><button class="btn btn-line btn-sm th-danger" type="button" id="th-un-wipe">Olvidé el código: borrar todo</button></div><p class="th-msg" id="th-un-msg" role="status"></p></form>';
      $('th-un-ok').onclick = function () {
        Store.unlock($('th-un').value).then(function (d) { if (!d) { $('th-un-msg').textContent = 'Código incorrecto.'; return; } S = sanitize(d); mount(root); });
      };
      $('th-un-wipe').onclick = function () { if (confirm('¿Borrar todos los datos? Acción irreversible.')) { Store.clear(); S = blank(); mount(root); } };
      return;
    }
    S = sanitize(Store.load()); mount(root);
  }
  function init() {
    H = window.hebcal; C = window.TaharaCore;
    var roots = document.querySelectorAll('[data-th-app]');
    if (!roots.length) return;
    if (!H || !C) { roots.forEach(function (r) { r.innerHTML = '<p class="th-empty">La calculadora no se cargó. Actualice la página.</p>'; }); return; }
    Object.keys(EXTRA_RAV).forEach(function (k) { if (!C.RAV[k]) C.RAV[k] = EXTRA_RAV[k]; });
    MODE = roots[0].getAttribute('data-th-app') || 'full';
    wire.call(null, ROOT = roots[0]);
    start(roots[0]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
}());
