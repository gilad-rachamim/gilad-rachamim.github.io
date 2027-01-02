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
    ['yerushalaim', 'Jérusalem', 31.778, 35.235], ['tel-aviv', 'Tel-Aviv', 32.08, 34.78], ['haifa', 'Haïfa', 32.79, 34.99],
    ['beer-sheva', 'Beer-Sheva', 31.25, 34.79], ['bnei-brak', 'Bné Brak', 32.084, 34.834], ['beit-shemesh', 'Beit Shemesh', 31.747, 34.988],
    ['netanya', 'Netanya', 32.32, 34.85], ['ashdod', 'Ashdod', 31.8, 34.65], ['modiin-ilit', 'Modiin Illit', 31.932, 35.044],
    ['elad', 'Elad', 32.052, 34.951], ['tveria', 'Tibériade', 32.79, 35.53], ['tzfat', 'Safed', 32.965, 35.496],
    ['kiryat-shmona', 'Kiryat Shmona', 33.2, 35.57], ['eilat', 'Eilat', 29.557, 34.952]
  ];
  var DESC = {
    sephardi_ovadia: 'Onah beinonit le 30e jour, dans la même onah que les règles, sans Or Zaroua. Hefsek tahara le quatrième jour.',
    morocco: 'Comme les Séfarades pour le calcul des onot ; hefsek tahara à partir du cinquième jour. Les questions sans source documentée sont signalées « demandez au rav ».',
    ben_ish_chai: 'Onah beinonit le 30e jour, Or Zaroua « il convient d’être strict ». Hefsek le cinquième jour – à vérifier avec le rav.',
    ashkenaz: '30e jour et aussi veset ha’hodech (‘Hokhmat Adam), avec Or Zaroua. Hefsek tahara le cinquième jour (Rama).',
    chabad: 'Onah beinonit de 24 heures : la nuit et le jour du 30e jour. La haflaga se compte depuis la fin des règles.'
  };
  var SRC = {
    beinonit: 'Choul’han Aroukh, Yoré Déa 189:1 ; ‘Hokhmat Adam 112:5', beinonit_24h: 'Choul’han Aroukh HaRav, chap. 189',
    chodesh: 'Choul’han Aroukh, Yoré Déa 189:2 et 6 ; ‘Hokhmat Adam 112:6',
    haflaga: 'Choul’han Aroukh, Yoré Déa 189:2 ; ‘Hokhmat Adam 112:7', old_haflaga: 'Rama, Yoré Déa 189:13 ; ‘Hokhmat Adam 112:20',
    kavua: 'Choul’han Aroukh, Yoré Déa 189:2 et 6 ; annulation : 189:2', or_zarua: 'Chakh, Yoré Déa 184, s.k. 7'
  };
  var ALERT = {
    hefsek_yom_tov: 'Le jour du hefsek est un Yom Tov. Aucune source vérifiée pour ce calcul : demandez à un rav.',
    hefsek_shabbat: 'Le jour du hefsek est un Chabbat : mieux vaut voir à l’avance avec le rav quoi préparer avant Chabbat.',
    leil_shabbat: 'Le soir du mikvé est un vendredi soir. Selon le Rama, l’immersion est permise lorsqu’elle n’a pas pu avoir lieu plus tôt ; si elle l’aurait pu, certains endroits ont l’usage de l’interdire (Rama, Yoré Déa 197:2). Vérifiez avec le rav et avec le mikvé.',
    motzei_shabbat: 'Le soir du mikvé est à la sortie de Chabbat. Selon le Rama, là où l’on a l’usage d’être strict le vendredi soir (quand l’immersion aurait pu avoir lieu plus tôt), on ne s’immerge pas non plus à la sortie de Chabbat (Rama, Yoré Déa 197:2). Vérifiez avec le rav, ainsi que les préparatifs.',
    yom_tov: 'Le soir du mikvé est un soir de Yom Tov. Aucune source vérifiée : demandez à un rav.',
    postponed_yom_kippur: 'La nuit prévue est celle de Yom Kippour : l’immersion y est interdite (Choul’han Aroukh, Ora’h ‘Haïm 613:12). Elle est repoussée à la nuit suivante.',
    postponed_tisha_bav: 'La nuit prévue est celle de Ticha Béav : on ne s’immerge pas (Choul’han Aroukh, Ora’h ‘Haïm 554:8). L’immersion est repoussée à la nuit suivante.'
  };
  var EXTRA_RAV = {
    guf: 'Veset hagouf (signes corporels) ou veset lié à un aliment ou à un effort : l’outil ne le calcule pas',
    tashmish: 'Saignement dû aux rapports : demandez immédiatement à un rav'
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
    if (onah === 'day') return 'le ' + C.DOW[d.dow] + ', ' + esc(d.hebrew) + ' (' + bd(d.greg) + ') – <b>de jour</b>, du lever au coucher du soleil';
    return '<b>Nuit du</b> ' + esc(d.hebrew) + ' – du coucher du soleil le ' + C.DOW[d.dowEve] + ' ' + bd(d.gregEve) + ' jusqu’au lever';
  }
  function heb(abs) { return esc(C.describe(abs, 'day').hebrew); }
  function dayLine(abs) { var d = C.describe(abs, 'day'); return 'le ' + C.DOW[d.dow] + ', ' + esc(d.hebrew) + ' (' + bd(d.greg) + ')'; }
  function monthOf(hebrew) { var a = hebrew.split(' '); return a.slice(1, -1).join(' '); }

  /* ---------- סיכום: בינונית → חודש → הפלגה (לפי סדר העדיפות) ---------- */
  function sumHtml(r, p, title) {
    if (!r) return '';
    var ch = r.chodesh, h = '<div class="th-sum"><p class="th-k">' + title + '</p><p class="th-sum-from">' + when(r.last.abs, r.last.onah) + '</p><ol class="th-sumlist">';
    h += '<li><span class="th-n">1</span><div><b>Onah beinonit</b> – 30e jour après les règles (le jour des règles est le jour 1)<span class="th-when">' + when(r.beinonit.abs, r.beinonit.onah) + '</span></div></li>';
    var mName = monthOf(r.last.hebrew), chTxt;
    if (ch.edge) chTxt = 'Les règles sont survenues le 30 et le mois suivant n’a que 29 jours : pas de date correspondante. Les deux jours sont affichés comme un doute ; demandez à un rav.';
    else if (r.sameDay) chTxt = 'Le mois de ' + esc(mName) + ' n’a que 29 jours : l’onah du mois tombe donc <b>en même temps que l’onah beinonit</b>.';
    else chTxt = 'Le mois de ' + esc(mName) + ' compte 30 jours : l’onah du mois tombe donc <b>un jour après</b> l’onah beinonit (31e jour après les règles).';
    h += '<li><span class="th-n">2</span><div><b>Onah du mois</b> – même date hébraïque le mois suivant, dans la même onah' +
      ch.list.map(function (o) { return '<span class="th-when">' + when(o.abs, o.onah) + '</span>'; }).join('') + '<small>' + chTxt + '</small></div></li>';
    if (r.haflaga) h += '<li><span class="th-n">3</span><div><b>Onah de la haflaga</b> – ' + r.haflaga.len + ' jours, comme du ' + heb(r.haflaga.from.abs) + ' au ' + heb(r.last.abs) +
      (p && p.haflagaFrom === 'end' ? ' (dans cette méthode : depuis la fin des règles)' : ' (les deux jours de règles sont comptés)') + '<span class="th-when">' + when(r.haflaga.abs, r.haflaga.onah) + '</span></div></li>';
    else h += '<li><span class="th-n">3</span><div><b>Onah de la haflaga</b> – <span class="th-sm">il faut aussi les règles précédentes pour connaître l’intervalle. Ajoutez-les.</span></div></li>';
    h += '</ol>';
    var notes = [];
    if (!p || p.beinonit !== '24h') notes.push('<b>Kreti ouPleti</b> (Tiferet Israël) – pour l’onah beinonit, on observe tout le 30e jour, c’est-à-dire aussi : ' + when(r.notes.hakarti.abs, r.notes.hakarti.onah) +
      '. Le Ba’h et le Sidré Tahara sont d’un autre avis : seulement l’onah des règles. Le calculateur ne l’ajoute pas.');
    if (!p || !p.orZarua) notes.push('<b>Or Zaroua</b> – séparation aussi pendant l’onah précédente (24 heures au total) : ' + when(r.notes.orZarua.abs, r.notes.orZarua.onah) +
      '. Maran, dans le Beit Yossef : « rigueur excessive » ; le Chakh en tient compte. Dans la méthode choisie, le calculateur ne l’ajoute pas.');
    else notes.push('<b>Or Zaroua</b> – dans la méthode choisie, le calculateur ajoute aussi l’onah précédente (dans la liste complète).');
    h += '<details class="th-sumnotes"><summary>Remarques : Kreti ouPleti et Or Zaroua</summary>' + notes.map(function (n) { return '<p>' + n + '</p>'; }).join('') + '</details>';
    h += '<p class="th-note"><b>Examen pendant l’onah de séparation :</b> il suffit de s’examiner une fois pendant l’onah. Certaines ont l’usage, selon le Rav Mordekhaï Eliahou, de s’examiner au début et à la fin de l’onah. Si, a posteriori, elle ne s’est pas examinée, les rapports sont interdits tant qu’elle ne l’a pas fait. Et si l’on souhaite des rapports après l’onah, elle s’examine simplement avant, et cela est tout à fait permis.</p>';
    h += '<p class="th-note">Ce sont les séparations couramment admises. Certains ont écrit que, selon Maran, pour une femme sans veset fixe l’onah beinonit suffit à elle seule, mais la plupart des décisionnaires actuels tiennent compte aussi de l’onah du mois et de la haflaga. Pour toute question, demandez à un rav.</p></div>';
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
    if (VIEW) h += '<div class="th-view" role="status"><b>Ceci est un calendrier partagé avec vous par un lien.</b> Il n’est pas enregistré chez vous. <button type="button" class="btn btn-line btn-sm" id="th-keep">L’enregistrer chez moi</button> <button type="button" class="btn btn-line btn-sm" id="th-leave">Revenir à mon calendrier</button></div>';
    h += '<section class="th-box" id="th-method" aria-labelledby="th-method-h"><h2 class="th-h" id="th-method-h">Selon quelle méthode ?</h2>' +
      '<p class="th-note">L’outil ne choisit pas à votre place. Choisissez votre coutume, et si votre rav vous a dit autre chose : « Mon rav m’a dit autrement ».</p><div class="th-presets" role="radiogroup" aria-label="Méthode">';
    Object.keys(C.PRESETS).forEach(function (id) {
      h += '<label class="th-p"><input type="radio" name="th-preset" value="' + id + '"><span><b>' + esc(C.PRESETS[id].name) + '</b><small>' + esc(DESC[id] || '') + '</small></span></label>';
    });
    h += '<label class="th-p"><input type="radio" name="th-preset" value="custom"><span><b>Mon rav m’a dit autrement</b><small>On part d’une méthode et on modifie selon ce que le rav a dit.</small></span></label></div>' +
      '<div id="th-custom" class="k-form" hidden><div class="th-grid">' +
      sel('th-c-base', 'Sur la base de', Object.keys(C.PRESETS).map(function (k) { return [k, C.PRESETS[k].name]; })) +
      sel('th-c-bein', 'Onah beinonit', [['onah', '30e jour – l’onah des règles'], ['24h', '30e jour – nuit et jour'], ['31', '30e jour et aussi veset ha’hodech']]) +
      sel('th-c-oz', 'Or Zaroua', [['false', 'Non'], ['recommended', 'Il convient d’être strict'], ['true', 'Oui']]) +
      sel('th-c-min', 'Jours jusqu’au hefsek tahara (jour des règles compris)', [['4', '4 jours'], ['5', '5 jours'], ['6', '6 jours'], ['7', '7 jours']]) +
      sel('th-c-old', 'Haflagot précédentes non annulées', [['true', 'J’en tiens compte'], ['ask', 'Affichées par rigueur, à demander'], ['false', 'Je n’en tiens pas compte']]) +
      sel('th-c-from', 'Compte de la haflaga', [['start', 'Depuis le début des règles'], ['end', 'Depuis la fin des règles']]) +
      '</div></div><div id="th-pinfo" class="th-pinfo" aria-live="polite"></div></section>';
    h += '<div id="th-body">';
    if (has(['vestot', 'luach'])) h += entryHtml();
    if (has(['vestot', 'luach'])) h += '<section class="th-box" id="th-res" aria-labelledby="th-res-h"><h2 class="th-h" id="th-res-h">Les onot de séparation</h2><div id="th-res-in" aria-live="polite"></div></section>';
    if (has(['luach'])) h += '<section class="th-box" id="th-cal" aria-labelledby="th-cal-h"><h2 class="th-h" id="th-cal-h">Le calendrier mensuel</h2><div id="th-cal-in"></div></section>';
    if (has(['tevila', 'luach'])) h += tevHtml();
    h += dataHtml() + '</div>';
    h += '<p class="disclaimer th-disc">L’outil calcule selon la méthode choisie et les sources indiquées sur la page. Il ne tranche pas et ne remplace pas un rav. En cas de doute, et partout où il est écrit « demandez à un rav », demandez à un rav. Idée proposée avec l’aimable autorisation d’Aharon Greenberg.</p>';
    return h;
  }
  function sel(id, label, opts) {
    return '<div class="field"><label for="' + id + '">' + label + '</label><select id="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '">' + esc(o[1]) + '</option>'; }).join('') + '</select></div>';
  }
  function entryHtml() {
    return '<section class="th-box" id="th-entry" aria-labelledby="th-entry-h"><h2 class="th-h" id="th-entry-h">Ajouter des règles</h2><form class="k-form" id="th-form" novalidate onsubmit="return false">' +
      '<div class="th-grid">' + sel('th-city', 'Ville (pour l’heure du coucher du soleil)', CITIES.map(function (c) { return [c[0], c[1]]; })) +
      '<div class="field"><label for="th-date">Date des règles</label><input id="th-date" type="date"></div>' +
      '<div class="field"><label for="th-time">Heure <span class="opt">(si vous ne vous en souvenez pas, laissez vide)</span></label><input id="th-time" type="time"></div></div>' +
      '<div class="field" id="th-notime"><span class="label">Vers quel moment ?</span><div class="radios">' +
      '<label><input type="radio" name="th-nt" value="day" checked> De jour (entre le lever et le coucher du soleil)</label>' +
      '<label><input type="radio" name="th-nt" value="eve"> Le soir ou la nuit, après le coucher du soleil</label>' +
      '<label><input type="radio" name="th-nt" value="dawn"> Avant l’aube, avant le lever du soleil</label></div></div>' +
      '<div class="field" id="th-near" hidden><span class="label" id="th-near-l"></span><div class="radios" id="th-near-r"></div></div>' +
      '<div class="field" id="th-endf" hidden><label for="th-end">Quand les règles se sont-elles terminées ? <span class="opt">(chez ‘Habad, la haflaga se compte depuis la fin des règles)</span></label><input id="th-end" type="date"></div>' +
      '<details class="th-more"><summary>Les règles ont duré après le lever du soleil ?</summary><div class="field"><label for="th-netz">Combien de minutes après le lever <span class="opt">(seulement pour des règles commencées la nuit)</span></label><input id="th-netz" type="number" min="0" max="720" inputmode="numeric"></div></details>' +
      '<p class="th-prev" id="th-prev" aria-live="polite"></p><div id="th-quick" aria-live="polite"></div>' +
      '<div class="share-row"><button class="btn btn-gold" type="button" id="th-add">Ajouter les règles</button></div></form>' +
      '<h3 class="th-h3">Les règles enregistrées</h3><ul class="th-list" id="th-list"></ul>' +
      '<details class="th-more" id="th-status"><summary>Situation particulière (grossesse, allaitement, etc.)</summary><div class="radios th-checks">' +
      chk('pregnant', 'Grossesse déjà reconnue') + chk('nursing', 'Allaitement (jusqu’à 24 mois après l’accouchement)') + chk('menopause', 'Ménopause / trois mois sans règles') +
      chk('pill', 'Pilule ou traitement hormonal') + chk('guf', 'Veset hagouf (signes corporels avant les règles)') + chk('tashmish', 'Saignement dû aux rapports') +
      '</div><p class="th-note">Dans ces situations, la règle change. L’outil ne calcule pas seul : il affiche « demandez à un rav ».</p></details></section>';
  }
  function chk(k, t) { return '<label class="check"><input type="checkbox" data-st="' + k + '"> <span>' + t + '</span></label>'; }
  function tevHtml() {
    return '<section class="th-box" id="th-tev" aria-labelledby="th-tev-h"><h2 class="th-h" id="th-tev-h">Calculateur du soir du mikvé</h2><form class="k-form" novalidate onsubmit="return false"><div class="th-grid">' +
      '<div class="field"><label for="th-tstart">Premier jour des règles</label><input id="th-tstart" type="date"></div>' +
      '<div class="field"><label for="th-thef">Jour réel du hefsek <span class="opt">(s’il a eu lieu plus tard ; sinon vide)</span></label><input id="th-thef" type="date"></div>' +
      (MODE === 'tevila' ? sel('th-tcity', 'Ville (pour la sortie des étoiles)', CITIES.map(function (c) { return [c[0], c[1]]; })) : '') +
      '</div></form><div id="th-tev-in" aria-live="polite"></div></section>';
  }
  function dataHtml() {
    return '<section class="th-box th-data" id="th-data" aria-labelledby="th-data-h"><h2 class="th-h" id="th-data-h">Vos données</h2>' +
      '<p class="th-note">Tout est enregistré uniquement sur ce téléphone. Aucune donnée n’est envoyée à un serveur ni aux statistiques du site (qui ne comptent que les visites de la page).</p>' +
      '<div class="share-row">' +
      '<button class="btn btn-line btn-sm" type="button" id="th-ics">Vers l’agenda (fichier ‎.ics)</button>' +
      (inApp() ? '<button class="btn btn-line btn-sm" type="button" id="th-remind-on">Activer les rappels sur le téléphone</button><button class="btn btn-line btn-sm" type="button" id="th-remind-off">Désactiver les rappels</button>' : '') +
      '<button class="btn btn-line btn-sm" type="button" id="th-print">Imprimer</button>' +
      '<button class="btn btn-line btn-sm" type="button" id="th-share">Lien pour le conjoint</button>' +
      '<button class="btn btn-line btn-sm" type="button" id="th-lockb">Code de verrouillage</button>' +
      '<button class="btn btn-line btn-sm" type="button" id="th-backup">Sauvegarder dans un fichier</button>' +
      '<label class="btn btn-line btn-sm th-file">Restaurer une sauvegarde<input type="file" id="th-restore" accept=".json,application/json"></label>' +
      '<button class="btn btn-line btn-sm th-danger" type="button" id="th-wipe">Tout effacer</button></div>' +
      '<div id="th-share-box" class="th-warn" hidden><p><b>Attention :</b> la personne qui détient le lien voit toutes les règles et les dates. Envoyez-le seulement à votre conjoint, jamais dans un groupe.</p>' +
      '<div class="share-row"><a class="btn btn-gold btn-sm" id="th-share-wa" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> Envoyer par WhatsApp</a><button class="btn btn-line btn-sm" type="button" id="th-share-copy">Copier le lien</button></div></div>' +
      '<form id="th-lock-box" class="k-form th-warn" hidden novalidate onsubmit="return false"><div class="field"><label for="th-code" id="th-code-l">Nouveau code de verrouillage (4 chiffres ou plus)</label><input id="th-code" type="password" inputmode="numeric" autocomplete="new-password" minlength="4"></div>' +
      '<p class="th-note">Sans le code, les données ne peuvent pas être ouvertes, et nous n’avons aucun moyen de le retrouver. En cas d’oubli, il faut tout effacer et recommencer.</p>' +
      '<div class="share-row"><button class="btn btn-gold btn-sm" type="button" id="th-code-ok">Enregistrer le code</button><button class="btn btn-line btn-sm" type="button" id="th-code-off" hidden>Supprimer le code</button></div></form>' +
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
    if (!p2) info = '<p class="th-pick">Choisissez une méthode et le calculateur apparaîtra.</p>';
    else {
      info = '<p>Méthode : <b>' + esc(p2.name) + '</b>. Jours jusqu’au hefsek tahara : ' + p2.minDays + ' (jour des règles compris).</p>';
      if (p2.sources) info += '<details><summary>Les sources de cette méthode</summary><ul>' + Object.keys(p2.sources).map(function (k) { return '<li>' + esc(p2.sources[k]) + '</li>'; }).join('') + '</ul></details>';
      if (p2.id === 'morocco') info += '<p class="th-alert">' + esc(p2.dochak) + '</p>';
      (p2.notes || []).forEach(function (n) { info += '<p class="th-note">' + esc(n) + '</p>'; });
      if ((p2.unverified || []).length) info += '<div class="th-unv"><b>Ce qui n’a pas été vérifié pour cette méthode</b> (affiché par rigueur, demandez à un rav) :<ul>' + p2.unverified.map(function (k) { return '<li>' + esc(C.RAV[k] || k) + '</li>'; }).join('') + '</ul></div>';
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
      $('th-near-l').innerHTML = ss ? 'L’heure est proche du coucher du soleil (' + hm(r.sunset) + ', sortie des étoiles ' + hm(r.tzeit) + '). C’était à quel moment ?' : 'L’heure est proche du lever du soleil (' + hm(r.sunrise) + '). C’était à quel moment ?';
      var opts = ss ? [['before', 'Avant le coucher du soleil'], ['after', 'Après la sortie des étoiles'], ['between', 'Entre les deux / pas sûre']] : [['before', 'Avant le lever du soleil'], ['after', 'Après le lever du soleil'], ['between', 'Pas sûre']];
      $('th-near-r').innerHTML = opts.map(function (o) { return '<label><input type="radio" name="th-np" value="' + o[0] + '"' + (nearPick === o[0] ? ' checked' : '') + '> ' + o[1] + '</label>'; }).join('');
    } else near.hidden = true;
    p = preset(); $('th-endf').hidden = !(p && p.haflagaFrom === 'end');
    $('th-prev').innerHTML = !r ? '' : (r.near && t && !nearPick) ? 'Précisez ci-dessus le moment exact.' :
      'Sera noté : ' + when(r.abs, r.onah) + (r.doubt ? ' <span class="th-tag">Doute – demandez à un rav</span>' : '');
    var qk = $('th-quick'), ok = touched && r && !(r.near && t && !nearPick) && !r.doubt && p;
    qk.innerHTML = ok ? sumHtml(C.summary(draftList(r), p), p, 'Ce qui découle de ces règles, avant même de les enregistrer') : '';
  }
  function addSighting() {
    var r = draft(), msg = $('th-prev');
    if (!r) { msg.textContent = 'Choisissez une date.'; $('th-date').focus(); return; }
    if (r.near && $('th-time').value && !nearPick) { msg.textContent = 'Indiquez si c’était avant ou après.'; return; }
    if (r.abs > absToday() + 1) { msg.textContent = 'La date est dans le futur.'; return; }
    var q = { abs: r.abs, onah: r.onah };
    if (r.doubt) q.doubt = true;
    var e = $('th-end').value; if (e && !$('th-endf').hidden) q.endAbs = Math.max(C.absFromYmd(e), r.abs);
    var nz = +$('th-netz').value; if (nz > 0 && r.onah === 'night') q.afterNetzMin = Math.min(720, Math.round(nz));
    if (S.sightings.some(function (x) { return x.abs === q.abs && x.onah === q.onah && !x.missed; })) { msg.textContent = 'Ces règles sont déjà enregistrées.'; return; }
    S.sightings.push(q); S.sightings.sort(function (a, b) { return C.idxOf(a.abs, a.onah) - C.idxOf(b.abs, b.onah); });
    S.cycle = { start: q.abs, hefsek: null };
    $('th-time').value = ''; $('th-end').value = ''; $('th-netz').value = ''; nearPick = null; touched = false;
    persist(); renderAll(); msg.innerHTML = 'Ajouté. Les résultats ci-dessous sont à jour.';
  }
  function renderList() {
    var ul = $('th-list'); if (!ul) return;
    if (!S.sightings.length) { ul.innerHTML = '<li class="th-empty">Aucune règle enregistrée. Ajoutez les dernières, et si possible aussi les deux ou trois précédentes.</li>'; return; }
    var prevSeen = null, pr = preset();
    ul.innerHTML = S.sightings.map(function (q, i) {
      var gap = '';
      if (!q.missed) { if (prevSeen) gap = ' <span class="th-gap">Haflaga : ' + C.haflagaLen(prevSeen, q, pr) + ' jours</span>'; prevSeen = q; }
      return '<li' + (q.missed ? ' class="th-missed"' : '') + '><span>' + (q.missed ? 'Passée sans règles : ' : '') + when(q.abs, q.onah) +
        (q.doubt ? ' <span class="th-tag">Doute sur l’heure</span>' : '') + (q.endAbs != null ? ' · terminées le ' + bd(C.describe(q.endAbs, 'day').greg) : '') +
        (q.afterNetzMin ? ' · prolongées de ' + q.afterNetzMin + ' min après le lever du soleil' : '') + gap + '</span>' +
        (VIEW ? '' : '<button type="button" class="th-x" data-del="' + i + '" aria-label="Supprimer l’entrée">✕</button>') + '</li>';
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
    var t = 'Examen obligatoire pendant cette onah. Si elle ne s’est pas examinée, les rapports sont interdits tant qu’elle ne l’a pas fait ; si l’on souhaite des rapports après l’onah, elle s’examine avant, et cela est tout à fait permis.';
    if (o.type === 'beinonit' || o.alsoBeinonit || o.rule === 'kavua') return t + ' (Choul’han Aroukh, Yoré Déa 189:4 ; Rama 184:9)';
    return t;
  }
  function renderRes() {
    var box = $('th-res-in'); if (!box) return;
    var p = preset(), r = RES;
    if (!S.sightings.filter(function (q) { return !q.missed; }).length && !S.status.pregnant) { box.innerHTML = '<p class="th-empty">Ajoutez des règles et les onot apparaîtront ici.</p>'; return; }
    var h = '', today = absToday();
    if (r.needRav.length) h += '<div class="th-rav"><b>Demandez à un rav :</b><ul>' + r.needRav.map(function (k) { return '<li>' + esc(C.RAV[k] || EXTRA_RAV[k] || k) + '</li>'; }).join('') + '</ul></div>';
    if (r.fixed) h += '<p class="th-fixed">Détecté : <b>' + esc(C.LABEL[r.fixed.kind === 'chodesh' ? 'chodesh_kavua' : 'haflaga_kavua']) + '</b>. Un veset fixe n’est annulé qu’après trois fois sans règles.</p>';
    if (!r.fixed && !S.status.pregnant) h += sumHtml(C.summary(S.sightings, p), p, 'L’essentiel, à partir des dernières règles');
    if (r.onot.length) h += '<h3 class="th-h3">Toutes les onot dans l’ordre</h3>';
    if (!r.onot.length) h += '<p class="th-empty">' + (S.status.pregnant ? 'En cas de grossesse reconnue, l’outil ne calcule pas d’onot : demandez à un rav.' : 'Aucune onah à calculer pour le moment.') + '</p>';
    else {
      h += '<ol class="th-onot">';
      C.merge(r.onot).forEach(function (o) {
        var past = o.abs < today, oz = o.parts.every(function (x) { return x.type === 'or_zarua'; });
        var lbl = o.parts.map(function (x) { return (C.LABEL[x.type] || x.type) + (x.alsoBeinonit ? ' (aussi onah beinonit)' : '') + (x.recommended ? ' – il convient d’être strict' : ''); })
          .filter(function (v, i, a) { return a.indexOf(v) === i; }).join(' + ');
        var why = o.parts.map(function (x) { return '<p>' + esc(x.why) + '. <span class="th-src">Source : ' + esc(SRC[x.rule] || 'voir le tableau des sources sur la page') + '</span></p>'; }).join('');
        var cn = o.parts.map(function (x) { return checkNote(x, p); }).sort(function (a, b) { return b.length - a.length; })[0];
        h += '<li class="th-on' + (o.doubt ? ' th-doubt' : '') + (past ? ' th-past' : '') + (oz ? ' th-oz' : '') + '">' +
          '<span class="th-lbl">' + esc(lbl) + (o.doubt ? ' <span class="th-tag">Doute – demandez à un rav</span>' : '') + '</span>' +
          '<span class="th-when">' + when(o.abs, o.onah) + (o.type === 'chodesh_partial' ? ' – seulement jusqu’à ' + o.untilNetzPlusMin + ' min après le lever du soleil' : '') + '</span>' +
          '<details><summary>Pourquoi ?</summary>' + why + '<p>' + cn + '</p></details>' +
          (past && !VIEW && !oz ? '<button type="button" class="btn btn-line btn-sm th-miss" data-miss="' + o.abs + ':' + o.onah + '">L’onah est passée sans règles</button>' : '') + '</li>';
      });
      h += '</ol>';
      if (r.onot.some(function (o) { return o.doubt; })) h += '<p class="th-note">En cas de doute, l’outil présente les deux possibilités sans trancher entre elles.</p>';
    }
    h += '<div class="share-row"><a class="btn btn-gold btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(C.ravText(S.sightings, p, r)) + '"><svg class="ic"><use href="#wa"/></svg> Envoyer une question au rav</a></div>' +
      '<p class="th-note">Le message au rav contient uniquement les dates hébraïques et la méthode, sans nom ni téléphone. Vous pouvez le lire avant de l’envoyer.</p>';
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
    if (S.cycle.start == null) { box.innerHTML = '<p class="th-empty">Choisissez le premier jour des règles.</p>'; return; }
    var m = TEV = C.mikveh(S.cycle.start, p, S.cycle.hefsek);
    var zH = zm(m.hefsek.greg), zT = zm(m.tevila.gregEve);
    var h = (p.id === 'morocco' ? '<p class="th-alert">' + esc(p.dochak) + '</p>' : '') + '<div class="res th-tres"><p class="th-k">Soir du mikvé</p><p class="th-big">Nuit du ' + esc(m.tevila.hebrew) + '</p>' +
      '<p class="th-sub">À l’issue du ' + C.DOW[m.tevila.dowEve] + ', ' + bd(m.tevila.gregEve) + ', après la sortie des étoiles (vers ' + hm(zT.tzeit()) + ' à ' + esc(city(S.city)[1]) + ')</p></div>' +
      '<ol class="th-steps">' +
      '<li><b>Hefsek tahara :</b> ' + C.DOW[m.hefsek.dow] + ', ' + esc(m.hefsek.hebrew) + ' (' + bd(m.hefsek.greg) + '), avant le coucher du soleil (' + hm(zH.sunset()) + ') et de préférence avant l’office d’Arvit de la communauté.' +
      (m.hefsekLate ? ' <span class="th-tag">Selon le jour saisi</span>' : ' <span class="th-sm">(jour ' + m.minDays + ', jour des règles compris)</span>') + '</li>' +
      '<li><b>Sept jours propres :</b> début ' + dayLine(m.cleanFirst.abs) + ' ; fin ' + dayLine(m.cleanLast.abs) + '. En principe, on s’examine deux fois par jour, le matin et peu avant le coucher du soleil.</li>' +
      '<li><b>Immersion :</b> la nuit qui suit le septième jour, après la sortie des étoiles. On ne s’immerge pas le septième jour.</li></ol>';
    if (m.postponedFrom) h += '<p class="th-alert">La nuit prévue à l’origine était celle du ' + esc(m.postponedFrom.hebrew) + '.</p>';
    m.alerts.forEach(function (a) { if (ALERT[a]) h += '<p class="th-alert">' + esc(ALERT[a]) + '</p>'; });
    h += '<details><summary>Pourquoi ?</summary><p>Jours d’attente avant le hefsek : chez les Ashkénazes, 5 jours, jour des règles compris (Rama, Yoré Déa 196:11). Chez les Séfarades, 4 jours, jour des règles compris, selon Taharat HaBayit (source de seconde main). Coutume marocaine : 5 jours a priori (Rav Chaoul Azriel) ; en cas de difficulté, on peut être indulgent comme Maran. Pour une méthode non vérifiée : 5 par rigueur, à vérifier avec un rav. Les sept jours propres commencent le lendemain du hefsek (Choul’han Aroukh 196:1), et l’immersion a lieu la nuit qui suit le septième (Choul’han Aroukh 197:3).</p>' +
      '<p>Du sang vu pendant les sept jours, même à la fin du septième : on recommence à partir d’un hefsek tahara (Choul’han Aroukh 196:10). Saisissez la nouvelle date ci-dessus.</p></details>';
    box.innerHTML = h;
  }

  /* ---------- לוח חודשי ---------- */
  function marks() {
    var M = {};
    function put(ymd, cls, t) { (M[ymd] = M[ymd] || []).push([cls, t]); }
    function key(abs, onah) { var d = C.describe(abs, onah); return onah === 'night' ? d.ymdEve : d.ymd; }
    S.sightings.forEach(function (q) { if (!q.missed) put(key(q.abs, q.onah), 'see', 'Règles' + (q.onah === 'night' ? ' de nuit' : '')); });
    if (RES) C.merge(RES.onot).forEach(function (o) { put(key(o.abs, o.onah), o.doubt ? 'on dbt' : 'on', (o.type === 'or_zarua' ? 'Or Zaroua' : 'Onah') + (o.onah === 'night' ? ' – dès le soir' : ' – de jour')); });
    if (TEV) {
      put(TEV.hefsek.ymd, 'hef', 'Hefsek tahara');
      for (var i = 0; i < 7; i++) put(C.describe(TEV.cleanFirst.abs + i, 'day').ymd, 'clean', 'Propre ' + (i + 1));
      put(TEV.tevila.ymdEve, 'tev', 'Soir du mikvé – dès le soir');
    }
    return M;
  }
  function renderCal() {
    var box = $('th-cal-in'); if (!box) return;
    if (calY == null) { var n = new Date(); calY = n.getFullYear(); calM = n.getMonth(); }
    var M = marks(), first = new Date(calY, calM, 1), days = new Date(calY, calM + 1, 0).getDate(), td = todayYmd();
    var GM = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    var h1 = new H.HDate(first), h2 = new H.HDate(new Date(calY, calM, days));
    var h = '<div class="th-calbar"><button type="button" class="th-nav" id="th-prevm" aria-label="Mois précédent">‹</button><p><b>' + GM[calM] + ' ' + calY + '</b><small>' +
      esc(({'Nisan':'Nissan','Iyyar':'Iyar','Sivan':'Sivan','Tamuz':'Tamouz','Av':'Av','Elul':'Eloul','Tishrei':'Tichri','Cheshvan':'‘Hechvan','Kislev':'Kislev','Tevet':'Tévet','Sh\'vat':'Chevat','Adar':'Adar','Adar I':'Adar I','Adar II':'Adar II'})[h1.getMonthName()] + ' ' + h1.getFullYear()) + ' – ' + esc(({'Nisan':'Nissan','Iyyar':'Iyar','Sivan':'Sivan','Tamuz':'Tamouz','Av':'Av','Elul':'Eloul','Tishrei':'Tichri','Cheshvan':'‘Hechvan','Kislev':'Kislev','Tevet':'Tévet','Sh\'vat':'Chevat','Adar':'Adar','Adar I':'Adar I','Adar II':'Adar II'})[h2.getMonthName()] + ' ' + h2.getFullYear()) + '</small></p><button type="button" class="th-nav" id="th-nextm" aria-label="Mois suivant">›</button></div>' +
      '<table class="th-caltab"><caption class="sr-only">Calendrier de tahara de ' + GM[calM] + ' ' + calY + '</caption><thead><tr>' + ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'].map(function (d) { return '<th scope="col">' + d + '</th>'; }).join('') + '</tr></thead><tbody><tr>';
    for (var i = 0; i < first.getDay(); i++) h += '<td></td>';
    for (var d = 1; d <= days; d++) {
      var g = new Date(calY, calM, d, 12), y = C.ymd(g), hd = new H.HDate(g), mk = M[y] || [], di = C.dayInfo(hd.abs());
      var cls = [y === td ? 'th-today' : '', di.shabbat ? 'th-shab' : '', di.chag ? 'th-chag' : ''].filter(Boolean).join(' ');
      var hdTxt = hd.getDate() === 1 || d === 1 ? hd.getDate() + ' ' + ({'Nisan':'Nissan','Iyyar':'Iyar','Sivan':'Sivan','Tamuz':'Tamouz','Av':'Av','Elul':'Eloul','Tishrei':'Tichri','Cheshvan':'‘Hechvan','Kislev':'Kislev','Tevet':'Tévet','Sh\'vat':'Chevat','Adar':'Adar','Adar I':'Adar I','Adar II':'Adar II'})[hd.getMonthName()] : String(hd.getDate());
      var hol = (di.shabbat && !di.chag ? ['Chabbat'] : []).concat(di.names);
      h += '<td class="' + cls + '"><span class="th-dn">' + d + '</span><span class="th-hd">' + esc(hdTxt) + '</span>' +
        (hol.length ? '<span class="th-hol">' + esc(hol.join(' · ')) + '</span>' : '') +
        mk.map(function (x) { return '<span class="th-mk th-' + x[0].split(' ').join(' th-') + '">' + esc(x[1]) + '</span>'; }).join('') + '</td>';
      if (g.getDay() === 6 && d < days) h += '</tr><tr>';
    }
    var end = new Date(calY, calM, days).getDay(); for (var j = end; j < 6; j++) h += '<td></td>';
    h += '</tr></tbody></table><p class="th-legend"><span class="th-mk th-see">Règles</span><span class="th-mk th-on">Onah de séparation</span><span class="th-mk th-on th-dbt">Doute</span><span class="th-mk th-hef">Hefsek</span><span class="th-mk th-clean">Propre</span><span class="th-mk th-tev">Immersion</span><span class="th-lg-shab">Chabbat</span><span class="th-lg-chag">Yom Tov</span></p>' +
      '<p class="th-note">Une onah de nuit est marquée sur le jour au soir duquel elle commence (« dès le soir »). À côté de chaque date civile figure la date hébraïque ; les fêtes suivent la terre d’Israël.</p>';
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
    if (RES) C.merge(RES.onot).forEach(function (o) { if (o.abs < today) return; var d = C.describe(o.abs, o.onah); ev(o.onah === 'night' ? d.ymdEve : d.ymd, o.onah === 'night' ? 'Onah – dès le soir' : 'Onah – de jour', (C.LABEL[o.type] || '') + (o.doubt ? ' (doute)' : '') + ' – ' + d.hebrew); n++; });
    if (TEV && TEV.tevila.abs >= today) { ev(TEV.hefsek.ymd, 'Hefsek', 'Avant le coucher du soleil – ' + TEV.hefsek.hebrew); ev(TEV.tevila.ymdEve, 'Soir du mikvé', 'Après la sortie des étoiles – nuit du ' + TEV.tevila.hebrew); n += 2; }
    L.push('END:VCALENDAR');
    if (!n) { msg('Aucune date prochaine à exporter.'); return; }
    download('tahara.ics', L.join('\r\n'), 'text/calendar;charset=utf-8'); msg('Fichier d’agenda créé avec ' + n + ' dates. Les titres dans l’agenda sont discrets.');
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
      if (!times.length) { msg('Aucune date prochaine pour un rappel.'); return; }
    }
    msg(on ? 'Activation des rappels…' : 'Désactivation des rappels…');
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
          try { var o = JSON.parse(fr.result); if (!o || o.app !== 'kelim-tahara') throw 0; S = sanitize(o.data); persist(); renderAll(); msg('Sauvegarde restaurée.'); }
          catch (er) { msg('Ce fichier n’est pas une sauvegarde du calendrier de tahara.'); }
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
        var i = +t.dataset.del; if (!confirm('Supprimer l’entrée ?')) return;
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
        $('th-share-wa').href = 'https://wa.me/?text=' + encodeURIComponent('Notre calendrier (ouvert uniquement à ceux qui ont le lien) :\n' + shareUrl()); return;
      }
      if (id === 'th-share-copy') { navigator.clipboard.writeText(shareUrl()).then(function () { msg('Lien copié. Envoyez-le seulement à votre conjoint.'); }, function () { msg('Impossible de copier.'); }); return; }
      if (id === 'th-lockb') { var lb = $('th-lock-box'); lb.hidden = !lb.hidden; $('th-code-off').hidden = !Store.key; $('th-code-l').textContent = Store.key ? 'Nouveau code à la place de l’actuel' : 'Nouveau code de verrouillage (4 chiffres ou plus)'; return; }
      if (id === 'th-code-ok') {
        var c = $('th-code').value; if (c.length < 4) { msg('Code trop court : au moins 4 chiffres.'); return; }
        Store.setLock(c, S).then(function () { $('th-code').value = ''; $('th-lock-box').hidden = true; msg('Enregistré. Les données sont désormais chiffrées, et le code sera demandé à la prochaine visite.'); }); return;
      }
      if (id === 'th-code-off') { Store.removeLock(S).then(function () { $('th-lock-box').hidden = true; msg('Code supprimé.'); }); return; }
      if (id === 'th-backup') {
        download('tahara-gibui-' + todayYmd() + '.json', JSON.stringify({ app: 'kelim-tahara', v: 1, saved: todayYmd(), data: S }, null, 1), 'application/json');
        msg('Fichier de sauvegarde créé. Il n’est pas chiffré : conservez-le dans un endroit privé.'); return;
      }
      if (id === 'th-wipe') {
        if (!confirm('Effacer toutes les données de ce téléphone ? Action irréversible.')) return;
        Store.clear(); S = blank(); mount(ROOT); msg('Tout a été effacé.'); return;
      }
      if (id === 'th-keep') { if (!confirm('Enregistrer ce calendrier chez vous ? Il remplacera celui que vous avez actuellement.')) return; VIEW = false; history.replaceState(null, '', location.pathname); persist(); mount(ROOT); return; }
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
      root.innerHTML = '<form class="k-form th-box th-lock" novalidate onsubmit="return false"><h2 class="th-h">Calendrier verrouillé</h2><div class="field"><label for="th-un">Code de verrouillage</label><input id="th-un" type="password" inputmode="numeric" autocomplete="current-password"></div>' +
        '<div class="share-row"><button class="btn btn-gold" type="submit" id="th-un-ok">Ouvrir</button><button class="btn btn-line btn-sm th-danger" type="button" id="th-un-wipe">Code oublié : tout effacer</button></div><p class="th-msg" id="th-un-msg" role="status"></p></form>';
      $('th-un-ok').onclick = function () {
        Store.unlock($('th-un').value).then(function (d) { if (!d) { $('th-un-msg').textContent = 'Code incorrect.'; return; } S = sanitize(d); mount(root); });
      };
      $('th-un-wipe').onclick = function () { if (confirm('Effacer toutes les données ? Action irréversible.')) { Store.clear(); S = blank(); mount(root); } };
      return;
    }
    S = sanitize(Store.load()); mount(root);
  }
  function init() {
    H = window.hebcal; C = window.TaharaCore;
    var roots = document.querySelectorAll('[data-th-app]');
    if (!roots.length) return;
    if (!H || !C) { roots.forEach(function (r) { r.innerHTML = '<p class="th-empty">Le calculateur ne s’est pas chargé. Actualisez la page.</p>'; }); return; }
    Object.keys(EXTRA_RAV).forEach(function (k) { if (!C.RAV[k]) C.RAV[k] = EXTRA_RAV[k]; });
    MODE = roots[0].getAttribute('data-th-app') || 'full';
    wire.call(null, ROOT = roots[0]);
    start(roots[0]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
}());
