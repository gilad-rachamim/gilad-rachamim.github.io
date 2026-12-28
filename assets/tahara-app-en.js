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
    ['yerushalaim', 'Jerusalem', 31.778, 35.235], ['tel-aviv', 'Tel Aviv', 32.08, 34.78], ['haifa', 'Haifa', 32.79, 34.99],
    ['beer-sheva', 'Beersheba', 31.25, 34.79], ['bnei-brak', 'Bnei Brak', 32.084, 34.834], ['beit-shemesh', 'Beit Shemesh', 31.747, 34.988],
    ['netanya', 'Netanya', 32.32, 34.85], ['ashdod', 'Ashdod', 31.8, 34.65], ['modiin-ilit', 'Modiin Illit', 31.932, 35.044],
    ['elad', 'Elad', 32.052, 34.951], ['tveria', 'Tiberias', 32.79, 35.53], ['tzfat', 'Safed', 32.965, 35.496],
    ['kiryat-shmona', 'Kiryat Shmona', 33.2, 35.57], ['eilat', 'Eilat', 29.557, 34.952]
  ];
  var DESC = {
    sephardi_ovadia: 'Onah beinonit on day 30, in the onah of the sighting, without or zarua. Hefsek tahara on the 4th day.',
    morocco: 'Onot as for Sephardim; hefsek tahara from the 5th day. Points with no documented source are marked “ask a rabbi”.',
    ben_ish_chai: 'Onah beinonit on day 30, or zarua “it is proper to be stringent”. Hefsek on the 5th day – confirm with a rabbi.',
    ashkenaz: 'Day 30 and also the veset hachodesh (Chochmat Adam), with or zarua. Hefsek tahara on the 5th day (Rema).',
    chabad: 'Onah beinonit for a full 24 hours – the night and day of day 30. The haflagah is counted from the end of the bleeding.'
  };
  var SRC = {
    beinonit: 'Shulchan Aruch YD 189:1; Chochmat Adam 112:5', beinonit_24h: 'Shulchan Aruch HaRav, siman 189',
    chodesh: 'Shulchan Aruch YD 189:2, 6; Chochmat Adam 112:6',
    haflaga: 'Shulchan Aruch YD 189:2; Chochmat Adam 112:7', old_haflaga: 'Rema YD 189:13; Chochmat Adam 112:20',
    kavua: 'Shulchan Aruch YD 189:2, 6; uprooting – 189:2', or_zarua: 'Shach YD 184, s.k. 7'
  };
  var ALERT = {
    hefsek_yom_tov: 'The hefsek day is a Yom Tov. No checked source was found for this calculation – ask a rabbi.',
    hefsek_shabbat: 'The hefsek day is Shabbat – ask a rabbi in advance what to prepare before Shabbat.',
    leil_shabbat: 'The mikvah night is Friday night. According to the Rema it is permitted when she could not immerse earlier; if she could have, some places have the custom to forbid it (Rema YD 197:2). Check with a rabbi and with the mikvah.',
    motzei_shabbat: 'The mikvah night is Saturday night. According to the Rema, where the custom is to be stringent on Friday night (when she could have immersed earlier), she also does not immerse on Saturday night (Rema YD 197:2). Ask a rabbi, and check the preparations.',
    yom_tov: 'The mikvah night is the night of a Yom Tov. No checked source was found – ask a rabbi.',
    postponed_yom_kippur: 'The original night is the night of Yom Kippur – immersion is forbidden (Shulchan Aruch OC 613:12). It moves to the following night.',
    postponed_tisha_bav: 'The original night is the night of Tisha B’Av – one does not immerse (Shulchan Aruch OC 554:8). It moves to the following night.'
  };
  var EXTRA_RAV = {
    guf: 'A physical veset (bodily signs) or a veset triggered by eating or exertion – the tool does not calculate these',
    tashmish: 'Bleeding caused by relations (dam machmat tashmish) – ask a rabbi immediately'
  };

  /* ---------- כלים קטנים ---------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function gd(d) { return d.getDate() + ' ' + 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[d.getMonth()] + ' ' + d.getFullYear(); }
  function bd(d) { return '<bdi dir="ltr">' + gd(d) + '</bdi>'; }
  function hm(d) { return '<bdi dir="ltr">' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + '</bdi>'; }
  function todayYmd() { return C.ymd(new Date()); }
  function absToday() { return C.absFromYmd(todayYmd()); }
  function city(id) { for (var i = 0; i < CITIES.length; i++) if (CITIES[i][0] === id) return CITIES[i]; return CITIES[0]; }
  function geo() { var c = city(S.city); return { lat: c[2], lng: c[3], elev: 0, tz: 'Asia/Jerusalem' }; }
  function zm(date) { var g = geo(); return new H.Zmanim(new H.GeoLocation('', g.lat, g.lng, 0, g.tz), date, false); }
  function when(abs, onah) {
    var d = C.describe(abs, onah);
    if (onah === 'day') return ' ' + C.DOW[d.dow] + ', ' + esc(d.hebrew) + ' (' + bd(d.greg) + ') – <b>by day</b>, from sunrise to sunset';
    return '<b>Night of</b> ' + esc(d.hebrew) + ' – from sunset on ' + C.DOW[d.dowEve] + ' ' + bd(d.gregEve) + ' until sunrise';
  }
  function heb(abs) { return esc(C.describe(abs, 'day').hebrew); }
  function dayLine(abs) { var d = C.describe(abs, 'day'); return ' ' + C.DOW[d.dow] + ', ' + esc(d.hebrew) + ' (' + bd(d.greg) + ')'; }
  function monthOf(hebrew) { var a = hebrew.split(' '); return a.slice(1, -1).join(' '); }

  /* ---------- סיכום: בינונית → חודש → הפלגה (לפי סדר העדיפות) ---------- */
  function sumHtml(r, p, title) {
    if (!r) return '';
    var ch = r.chodesh, h = '<div class="th-sum"><p class="th-k">' + title + '</p><p class="th-sum-from">' + when(r.last.abs, r.last.onah) + '</p><ol class="th-sumlist">';
    h += '<li><span class="th-n">1</span><div><b>Onah beinonit</b> – day 30 from the sighting (the day of the sighting is day 1)<span class="th-when">' + when(r.beinonit.abs, r.beinonit.onah) + '</span></div></li>';
    var mName = monthOf(r.last.hebrew), chTxt;
    if (ch.edge) chTxt = 'The sighting was on the 30th and the next month has only 29 days – there is no matching date. Both days are shown as doubtful; ask a rabbi.';
    else if (r.sameDay) chTxt = 'The month of ' + esc(mName) + ' is short (29 days), so the veset hachodesh falls <b>together with the onah beinonit</b>.';
    else chTxt = 'The month of ' + esc(mName) + ' is full (30 days), so the veset hachodesh is <b>one day after</b> the onah beinonit (day 31 from the sighting).';
    h += '<li><span class="th-n">2</span><div><b>Veset hachodesh</b> – the same Hebrew date in the next month, in the same onah' +
      ch.list.map(function (o) { return '<span class="th-when">' + when(o.abs, o.onah) + '</span>'; }).join('') + '<small>' + chTxt + '</small></div></li>';
    if (r.haflaga) h += '<li><span class="th-n">3</span><div><b>Veset haflagah</b> – ' + r.haflaga.len + ' days, as from ' + heb(r.haflaga.from.abs) + ' to ' + heb(r.last.abs) +
      (p && p.haflagaFrom === 'end' ? ' (in this custom – from the end of the bleeding)' : ' (counting both sighting days)') + '<span class="th-when">' + when(r.haflaga.abs, r.haflaga.onah) + '</span></div></li>';
    else h += '<li><span class="th-n">3</span><div><b>Veset haflagah</b> – <span class="th-sm">The previous sighting is also needed to know the interval. Add it.</span></div></li>';
    h += '</ol>';
    var notes = [];
    if (!p || p.beinonit !== '24h') notes.push('<b>Kreti uPleti</b> (Tiferet Yisrael) – for the onah beinonit she is concerned for all of day 30, that is also: ' + when(r.notes.hakarti.abs, r.notes.hakarti.onah) +
      '. The Bach and the Sidrei Taharah disagree and hold that only the onah of the sighting. The calculator does not add it.');
    if (!p || !p.orZarua) notes.push('<b>Or zarua</b> – abstaining also in the preceding onah (24 hours in all): ' + when(r.notes.orZarua.abs, r.notes.orZarua.onah) +
      '. Maran in Beit Yosef: “an extra stringency”; the Shach is concerned for it. In the custom you chose the calculator does not add it.');
    else notes.push('<b>Or zarua</b> – In the custom you chose the calculator also adds the preceding onah (in the full list).');
    h += '<details class="th-sumnotes"><summary>Notes: Kreti uPleti and or zarua</summary>' + notes.map(function (n) { return '<p>' + n + '</p>'; }).join('') + '</details>';
    h += '<p class="th-note"><b>Checking during the onah of abstention:</b> It is enough to check once during the onah. Some, following Rabbi Mordechai Eliyahu, check at the start and at the end. If she did not check, she may not have relations until she checks. To have relations after the onah she simply checks first, and is permitted.</p>';
    h += '<p class="th-note">These are the accepted days of abstention. Some wrote that according to Maran, for a woman with no fixed veset the onah beinonit alone is enough – but most authorities today are also concerned for the veset hachodesh and the haflagah. In any question, ask a rabbi.</p></div>';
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
    if (VIEW) h += '<div class="th-view" role="status"><b>This calendar was shared with you by a link.</b> It is not saved on your device. <button type="button" class="btn btn-line btn-sm" id="th-keep">Save it here</button> <button type="button" class="btn btn-line btn-sm" id="th-leave">Back to my calendar</button></div>';
    h += '<section class="th-box" id="th-method" aria-labelledby="th-method-h"><h2 class="th-h" id="th-method-h">Which custom?</h2>' +
      '<p class="th-note">The tool does not choose for you. Choose your custom, and if your rabbi ruled otherwise – “My rabbi ruled otherwise”.</p><div class="th-presets" role="radiogroup" aria-label="Custom">';
    Object.keys(C.PRESETS).forEach(function (id) {
      h += '<label class="th-p"><input type="radio" name="th-preset" value="' + id + '"><span><b>' + esc(C.PRESETS[id].name) + '</b><small>' + esc(DESC[id] || '') + '</small></span></label>';
    });
    h += '<label class="th-p"><input type="radio" name="th-preset" value="custom"><span><b>My rabbi ruled otherwise</b><small>Start from one custom and change it according to what the rabbi said.</small></span></label></div>' +
      '<div id="th-custom" class="k-form" hidden><div class="th-grid">' +
      sel('th-c-base', 'Based on', Object.keys(C.PRESETS).map(function (k) { return [k, C.PRESETS[k].name]; })) +
      sel('th-c-bein', 'Onah beinonit', [['onah', 'Day 30 – the onah of the sighting'], ['24h', 'Day 30 – night and day'], ['31', 'Day 30 and also the veset hachodesh']]) +
      sel('th-c-oz', 'Or zarua', [['false', 'No'], ['recommended', 'Proper to be stringent'], ['true', 'Yes']]) +
      sel('th-c-min', 'Days until the hefsek tahara (including the day of the sighting)', [['4', '4 days'], ['5', '5 days'], ['6', '6 days'], ['7', '7 days']]) +
      sel('th-c-old', 'Earlier haflagot that were not uprooted', [['true', 'Concerned for them'], ['ask', 'Show stringently and ask'], ['false', 'Not concerned']]) +
      sel('th-c-from', 'Counting the haflagah', [['start', 'From the start of the bleeding'], ['end', 'From the end of the bleeding']]) +
      '</div></div><div id="th-pinfo" class="th-pinfo" aria-live="polite"></div></section>';
    h += '<div id="th-body">';
    if (has(['vestot', 'luach'])) h += entryHtml();
    if (has(['vestot', 'luach'])) h += '<section class="th-box" id="th-res" aria-labelledby="th-res-h"><h2 class="th-h" id="th-res-h">Onot of abstention</h2><div id="th-res-in" aria-live="polite"></div></section>';
    if (has(['luach'])) h += '<section class="th-box" id="th-cal" aria-labelledby="th-cal-h"><h2 class="th-h" id="th-cal-h">Monthly calendar</h2><div id="th-cal-in"></div></section>';
    if (has(['tevila', 'luach'])) h += tevHtml();
    h += dataHtml() + '</div>';
    h += '<p class="disclaimer th-disc">The tool calculates by the custom you chose and by the sources written on the page. It does not issue rulings and does not replace a rabbi. In any doubt, and wherever it says “ask a rabbi”, ask a rabbi. The idea is courtesy of Aharon Greenberg.</p>';
    return h;
  }
  function sel(id, label, opts) {
    return '<div class="field"><label for="' + id + '">' + label + '</label><select id="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '">' + esc(o[1]) + '</option>'; }).join('') + '</select></div>';
  }
  function entryHtml() {
    return '<section class="th-box" id="th-entry" aria-labelledby="th-entry-h"><h2 class="th-h" id="th-entry-h">Add a sighting</h2><form class="k-form" id="th-form" novalidate onsubmit="return false">' +
      '<div class="th-grid">' + sel('th-city', 'City (for the sunset time)', CITIES.map(function (c) { return [c[0], c[1]]; })) +
      '<div class="field"><label for="th-date">Date of the sighting</label><input id="th-date" type="date"></div>' +
      '<div class="field"><label for="th-time">Time <span class="opt">(if you do not remember, leave it empty)</span></label><input id="th-time" type="time"></div></div>' +
      '<div class="field" id="th-notime"><span class="label">Roughly when?</span><div class="radios">' +
      '<label><input type="radio" name="th-nt" value="day" checked> By day (between sunrise and sunset)</label>' +
      '<label><input type="radio" name="th-nt" value="eve"> In the evening or night, after sunset</label>' +
      '<label><input type="radio" name="th-nt" value="dawn"> Before dawn, before sunrise</label></div></div>' +
      '<div class="field" id="th-near" hidden><span class="label" id="th-near-l"></span><div class="radios" id="th-near-r"></div></div>' +
      '<div class="field" id="th-endf" hidden><label for="th-end">When did the bleeding end? <span class="opt">(in the Chabad custom the haflagah is counted from the end of the bleeding)</span></label><input id="th-end" type="date"></div>' +
      '<details class="th-more"><summary>Did the bleeding continue past sunrise?</summary><div class="field"><label for="th-netz">How many minutes after sunrise <span class="opt">(only for a sighting that began at night)</span></label><input id="th-netz" type="number" min="0" max="720" inputmode="numeric"></div></details>' +
      '<p class="th-prev" id="th-prev" aria-live="polite"></p><div id="th-quick" aria-live="polite"></div>' +
      '<div class="share-row"><button class="btn btn-gold" type="button" id="th-add">Add sighting</button></div></form>' +
      '<h3 class="th-h3">Saved sightings</h3><ul class="th-list" id="th-list"></ul>' +
      '<details class="th-more" id="th-status"><summary>Special situation (pregnancy, nursing and more)</summary><div class="radios th-checks">' +
      chk('pregnant', 'A recognized pregnancy') + chk('nursing', 'Nursing (up to 24 months from birth)') + chk('menopause', 'Menopause / three months without a sighting') +
      chk('pill', 'Pills or hormonal treatment') + chk('guf', 'A physical veset (bodily signs before the sighting)') + chk('tashmish', 'Blood caused by relations') +
      '</div><p class="th-note">In these situations the rules change. The tool does not calculate on its own – it shows “ask a rabbi”.</p></details></section>';
  }
  function chk(k, t) { return '<label class="check"><input type="checkbox" data-st="' + k + '"> <span>' + t + '</span></label>'; }
  function tevHtml() {
    return '<section class="th-box" id="th-tev" aria-labelledby="th-tev-h"><h2 class="th-h" id="th-tev-h">Mikvah night calculator</h2><form class="k-form" novalidate onsubmit="return false"><div class="th-grid">' +
      '<div class="field"><label for="th-tstart">First day of the bleeding</label><input id="th-tstart" type="date"></div>' +
      '<div class="field"><label for="th-thef">Actual hefsek day <span class="opt">(if it was later; otherwise leave empty)</span></label><input id="th-thef" type="date"></div>' +
      (MODE === 'tevila' ? sel('th-tcity', 'City (for nightfall)', CITIES.map(function (c) { return [c[0], c[1]]; })) : '') +
      '</div></form><div id="th-tev-in" aria-live="polite"></div></section>';
  }
  function dataHtml() {
    return '<section class="th-box th-data" id="th-data" aria-labelledby="th-data-h"><h2 class="th-h" id="th-data-h">Your data</h2>' +
      '<p class="th-note">Everything is saved only on this device. No data is sent to a server, nor to the site statistics (which count only page visits).</p>' +
      '<div class="share-row">' +
      '<button class="btn btn-line btn-sm" type="button" id="th-ics">Add to calendar (.ics file)</button>' +
      (inApp() ? '<button class="btn btn-line btn-sm" type="button" id="th-remind-on">Turn on phone reminders</button><button class="btn btn-line btn-sm" type="button" id="th-remind-off">Turn off reminders</button>' : '') +
      '<button class="btn btn-line btn-sm" type="button" id="th-print">Print</button>' +
      '<button class="btn btn-line btn-sm" type="button" id="th-share">Link for your spouse</button>' +
      '<button class="btn btn-line btn-sm" type="button" id="th-lockb">Lock code</button>' +
      '<button class="btn btn-line btn-sm" type="button" id="th-backup">Back up to file</button>' +
      '<label class="btn btn-line btn-sm th-file">Restore from backup<input type="file" id="th-restore" accept=".json,application/json"></label>' +
      '<button class="btn btn-line btn-sm th-danger" type="button" id="th-wipe">Delete everything</button></div>' +
      '<div id="th-share-box" class="th-warn" hidden><p><b>Caution:</b> Whoever has the link sees all the sightings and dates. Send it only to your spouse, and not in a group.</p>' +
      '<div class="share-row"><a class="btn btn-gold btn-sm" id="th-share-wa" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> Send on WhatsApp</a><button class="btn btn-line btn-sm" type="button" id="th-share-copy">Copy the link</button></div></div>' +
      '<form id="th-lock-box" class="k-form th-warn" hidden novalidate onsubmit="return false"><div class="field"><label for="th-code" id="th-code-l">New lock code (4 digits or more)</label><input id="th-code" type="password" inputmode="numeric" autocomplete="new-password" minlength="4"></div>' +
      '<p class="th-note">Without the code the data cannot be opened, and we have no way to recover the code either. If you forget it, you can only delete and start over.</p>' +
      '<div class="share-row"><button class="btn btn-gold btn-sm" type="button" id="th-code-ok">Save code</button><button class="btn btn-line btn-sm" type="button" id="th-code-off" hidden>Remove the code</button></div></form>' +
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
    if (!p2) info = '<p class="th-pick">Choose a custom, and the calculator appears.</p>';
    else {
      info = '<p>Custom: <b>' + esc(p2.name) + '</b>. Days until the hefsek tahara: ' + p2.minDays + ' (including the day of the sighting).</p>';
      if (p2.sources) info += '<details><summary>Sources for this custom</summary><ul>' + Object.keys(p2.sources).map(function (k) { return '<li>' + esc(p2.sources[k]) + '</li>'; }).join('') + '</ul></details>';
      if (p2.id === 'morocco') info += '<p class="th-alert">' + esc(p2.dochak) + '</p>';
      (p2.notes || []).forEach(function (n) { info += '<p class="th-note">' + esc(n) + '</p>'; });
      if ((p2.unverified || []).length) info += '<div class="th-unv"><b>What was not verified for this custom</b> (shown stringently; ask a rabbi):<ul>' + p2.unverified.map(function (k) { return '<li>' + esc(C.RAV[k] || k) + '</li>'; }).join('') + '</ul></div>';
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
      $('th-near-l').innerHTML = ss ? 'The time is close to sunset (' + hm(r.sunset) + ', nightfall ' + hm(r.tzeit) + '). When was it?' : 'The time is close to sunrise (' + hm(r.sunrise) + '). When was it?';
      var opts = ss ? [['before', 'Before sunset'], ['after', 'After nightfall'], ['between', 'In between / not sure']] : [['before', 'Before sunrise'], ['after', 'After sunrise'], ['between', 'Not sure']];
      $('th-near-r').innerHTML = opts.map(function (o) { return '<label><input type="radio" name="th-np" value="' + o[0] + '"' + (nearPick === o[0] ? ' checked' : '') + '> ' + o[1] + '</label>'; }).join('');
    } else near.hidden = true;
    p = preset(); $('th-endf').hidden = !(p && p.haflagaFrom === 'end');
    $('th-prev').innerHTML = !r ? '' : (r.near && t && !nearPick) ? 'Choose above exactly when.' :
      'Recorded as: ' + when(r.abs, r.onah) + (r.doubt ? ' <span class="th-tag">Doubt – ask a rabbi</span>' : '');
    var qk = $('th-quick'), ok = touched && r && !(r.near && t && !nearPick) && !r.doubt && p;
    qk.innerHTML = ok ? sumHtml(C.summary(draftList(r), p), p, 'What follows from this sighting – even before saving') : '';
  }
  function addSighting() {
    var r = draft(), msg = $('th-prev');
    if (!r) { msg.textContent = 'Choose a date.'; $('th-date').focus(); return; }
    if (r.near && $('th-time').value && !nearPick) { msg.textContent = 'Choose whether it was before or after.'; return; }
    if (r.abs > absToday() + 1) { msg.textContent = 'The date is in the future.'; return; }
    var q = { abs: r.abs, onah: r.onah };
    if (r.doubt) q.doubt = true;
    var e = $('th-end').value; if (e && !$('th-endf').hidden) q.endAbs = Math.max(C.absFromYmd(e), r.abs);
    var nz = +$('th-netz').value; if (nz > 0 && r.onah === 'night') q.afterNetzMin = Math.min(720, Math.round(nz));
    if (S.sightings.some(function (x) { return x.abs === q.abs && x.onah === q.onah && !x.missed; })) { msg.textContent = 'This sighting is already recorded.'; return; }
    S.sightings.push(q); S.sightings.sort(function (a, b) { return C.idxOf(a.abs, a.onah) - C.idxOf(b.abs, b.onah); });
    S.cycle = { start: q.abs, hefsek: null };
    $('th-time').value = ''; $('th-end').value = ''; $('th-netz').value = ''; nearPick = null; touched = false;
    persist(); renderAll(); msg.innerHTML = 'Added. The results below were updated.';
  }
  function renderList() {
    var ul = $('th-list'); if (!ul) return;
    if (!S.sightings.length) { ul.innerHTML = '<li class="th-empty">No sightings yet. Add the last one, and if possible also the two or three before it.</li>'; return; }
    var prevSeen = null, pr = preset();
    ul.innerHTML = S.sightings.map(function (q, i) {
      var gap = '';
      if (!q.missed) { if (prevSeen) gap = ' <span class="th-gap">Haflagah: ' + C.haflagaLen(prevSeen, q, pr) + ' days</span>'; prevSeen = q; }
      return '<li' + (q.missed ? ' class="th-missed"' : '') + '><span>' + (q.missed ? 'Passed without a sighting: ' : '') + when(q.abs, q.onah) +
        (q.doubt ? ' <span class="th-tag">Doubt about the time</span>' : '') + (q.endAbs != null ? ' · ended ' + bd(C.describe(q.endAbs, 'day').greg) : '') +
        (q.afterNetzMin ? ' · continued ' + q.afterNetzMin + ' min after sunrise' : '') + gap + '</span>' +
        (VIEW ? '' : '<button type="button" class="th-x" data-del="' + i + '" aria-label="Delete the entry">✕</button>') + '</li>';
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
    var t = 'Checking is required during this onah. If she did not check, she may not have relations until she checks; to have relations after it, she checks first and is permitted.';
    if (o.type === 'beinonit' || o.alsoBeinonit || o.rule === 'kavua') return t + ' (Shulchan Aruch YD 189:4; Rema 184:9)';
    return t;
  }
  function renderRes() {
    var box = $('th-res-in'); if (!box) return;
    var p = preset(), r = RES;
    if (!S.sightings.filter(function (q) { return !q.missed; }).length && !S.status.pregnant) { box.innerHTML = '<p class="th-empty">Add a sighting, and the onot will appear here.</p>'; return; }
    var h = '', today = absToday();
    if (r.needRav.length) h += '<div class="th-rav"><b>Ask a rabbi:</b><ul>' + r.needRav.map(function (k) { return '<li>' + esc(C.RAV[k] || EXTRA_RAV[k] || k) + '</li>'; }).join('') + '</ul></div>';
    if (r.fixed) h += '<p class="th-fixed">Identified: <b>' + esc(C.LABEL[r.fixed.kind === 'chodesh' ? 'chodesh_kavua' : 'haflaga_kavua']) + '</b>. A fixed veset is uprooted only after it has passed three times without a sighting.</p>';
    if (!r.fixed && !S.status.pregnant) h += sumHtml(C.summary(S.sightings, p), p, 'The main one – from the last sighting');
    if (r.onot.length) h += '<h3 class="th-h3">All the onot in order</h3>';
    if (!r.onot.length) h += '<p class="th-empty">' + (S.status.pregnant ? 'In a recognized pregnancy the tool does not calculate onot – ask a rabbi.' : 'There are no onot to calculate at the moment.') + '</p>';
    else {
      h += '<ol class="th-onot">';
      C.merge(r.onot).forEach(function (o) {
        var past = o.abs < today, oz = o.parts.every(function (x) { return x.type === 'or_zarua'; });
        var lbl = o.parts.map(function (x) { return (C.LABEL[x.type] || x.type) + (x.alsoBeinonit ? ' (and also onah beinonit)' : '') + (x.recommended ? ' – proper to be stringent' : ''); })
          .filter(function (v, i, a) { return a.indexOf(v) === i; }).join(' + ');
        var why = o.parts.map(function (x) { return '<p>' + esc(x.why) + '. <span class="th-src">Source: ' + esc(SRC[x.rule] || 'See the source table on the page') + '</span></p>'; }).join('');
        var cn = o.parts.map(function (x) { return checkNote(x, p); }).sort(function (a, b) { return b.length - a.length; })[0];
        h += '<li class="th-on' + (o.doubt ? ' th-doubt' : '') + (past ? ' th-past' : '') + (oz ? ' th-oz' : '') + '">' +
          '<span class="th-lbl">' + esc(lbl) + (o.doubt ? ' <span class="th-tag">Doubt – ask a rabbi</span>' : '') + '</span>' +
          '<span class="th-when">' + when(o.abs, o.onah) + (o.type === 'chodesh_partial' ? ' – Only until ' + o.untilNetzPlusMin + ' minutes after sunrise' : '') + '</span>' +
          '<details><summary>Why?</summary>' + why + '<p>' + cn + '</p></details>' +
          (past && !VIEW && !oz ? '<button type="button" class="btn btn-line btn-sm th-miss" data-miss="' + o.abs + ':' + o.onah + '">The onah passed without a sighting</button>' : '') + '</li>';
      });
      h += '</ol>';
      if (r.onot.some(function (o) { return o.doubt; })) h += '<p class="th-note">Where there is doubt, the tool shows both possibilities and does not choose between them.</p>';
    }
    h += '<div class="share-row"><a class="btn btn-gold btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(C.ravText(S.sightings, p, r)) + '"><svg class="ic"><use href="#wa"/></svg> Send a question to a rabbi</a></div>' +
      '<p class="th-note">The message to the rabbi includes only Hebrew dates and the custom – no name and no phone number. You can read it before sending.</p>';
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
    if (S.cycle.start == null) { box.innerHTML = '<p class="th-empty">Choose the first day of the bleeding.</p>'; return; }
    var m = TEV = C.mikveh(S.cycle.start, p, S.cycle.hefsek);
    var zH = zm(m.hefsek.greg), zT = zm(m.tevila.gregEve);
    var h = (p.id === 'morocco' ? '<p class="th-alert">' + esc(p.dochak) + '</p>' : '') + '<div class="res th-tres"><p class="th-k">Mikvah night</p><p class="th-big">Night of ' + esc(m.tevila.hebrew) + '</p>' +
      '<p class="th-sub">' + C.DOW[m.tevila.dowEve] + ' evening, ' + bd(m.tevila.gregEve) + ', after nightfall (about ' + hm(zT.tzeit()) + ' in ' + esc(city(S.city)[1]) + ')</p></div>' +
      '<ol class="th-steps">' +
      '<li><b>Hefsek tahara:</b>  ' + C.DOW[m.hefsek.dow] + ', ' + esc(m.hefsek.hebrew) + ' (' + bd(m.hefsek.greg) + '), before sunset (' + hm(zH.sunset()) + ') and preferably before the congregation’s Maariv.' +
      (m.hefsekLate ? ' <span class="th-tag">by the day you entered</span>' : ' <span class="th-sm">(day ' + m.minDays + ' including the day of the sighting)</span>') + '</li>' +
      '<li><b>Seven clean days:</b> from ' + dayLine(m.cleanFirst.abs) + ' to ' + dayLine(m.cleanLast.abs) + '. Preferably check twice a day, in the morning and close to sunset.</li>' +
      '<li><b>Immersion:</b> On the night after the seventh day, after nightfall. One does not immerse on the seventh day.</li></ol>';
    if (m.postponedFrom) h += '<p class="th-alert">The original night was the night of ' + esc(m.postponedFrom.hebrew) + '.</p>';
    m.alerts.forEach(function (a) { if (ALERT[a]) h += '<p class="th-alert">' + esc(ALERT[a]) + '</p>'; });
    h += '<details><summary>Why?</summary><p>Waiting days before the hefsek: for Ashkenazim 5 days including the day of the sighting (Rema YD 196:11). For Sephardim 4 days including the day of the sighting, according to Taharat HaBayit (secondary source). In the Moroccan custom 5 days preferably (Rabbi Shaul Azriel), and in pressing need there is room to be lenient like Maran. In an unverified custom – stringently 5; confirm with a rabbi. The seven clean days start the day after the hefsek (Shulchan Aruch 196:1), and immersion is on the night after the seventh (Shulchan Aruch 197:3).</p>' +
      '<p>If you saw blood during the seven days, even at the end of the seventh, start again from a new hefsek tahara (Shulchan Aruch YD 196:10). Enter the new date above.</p></details>';
    box.innerHTML = h;
  }

  /* ---------- לוח חודשי ---------- */
  function marks() {
    var M = {};
    function put(ymd, cls, t) { (M[ymd] = M[ymd] || []).push([cls, t]); }
    function key(abs, onah) { var d = C.describe(abs, onah); return onah === 'night' ? d.ymdEve : d.ymd; }
    S.sightings.forEach(function (q) { if (!q.missed) put(key(q.abs, q.onah), 'see', 'Sighting' + (q.onah === 'night' ? ' at night' : '')); });
    if (RES) C.merge(RES.onot).forEach(function (o) { put(key(o.abs, o.onah), o.doubt ? 'on dbt' : 'on', (o.type === 'or_zarua' ? 'Or zarua' : 'Onah') + (o.onah === 'night' ? ' – from the evening' : ' – by day')); });
    if (TEV) {
      put(TEV.hefsek.ymd, 'hef', 'Hefsek tahara');
      for (var i = 0; i < 7; i++) put(C.describe(TEV.cleanFirst.abs + i, 'day').ymd, 'clean', 'Clean ' + (i + 1));
      put(TEV.tevila.ymdEve, 'tev', 'Mikvah night – from the evening');
    }
    return M;
  }
  function renderCal() {
    var box = $('th-cal-in'); if (!box) return;
    if (calY == null) { var n = new Date(); calY = n.getFullYear(); calM = n.getMonth(); }
    var M = marks(), first = new Date(calY, calM, 1), days = new Date(calY, calM + 1, 0).getDate(), td = todayYmd();
    var GM = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var h1 = new H.HDate(first), h2 = new H.HDate(new Date(calY, calM, days));
    var h = '<div class="th-calbar"><button type="button" class="th-nav" id="th-prevm" aria-label="Previous month">‹</button><p><b>' + GM[calM] + ' ' + calY + '</b><small>' +
      esc(h1.getMonthName() + ' ' + h1.getFullYear()) + ' – ' + esc(h2.getMonthName() + ' ' + h2.getFullYear()) + '</small></p><button type="button" class="th-nav" id="th-nextm" aria-label="Next month">›</button></div>' +
      '<table class="th-caltab"><caption class="sr-only">Purity calendar for ' + GM[calM] + ' ' + calY + '</caption><thead><tr>' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (d) { return '<th scope="col">' + d + '</th>'; }).join('') + '</tr></thead><tbody><tr>';
    for (var i = 0; i < first.getDay(); i++) h += '<td></td>';
    for (var d = 1; d <= days; d++) {
      var g = new Date(calY, calM, d, 12), y = C.ymd(g), hd = new H.HDate(g), mk = M[y] || [], di = C.dayInfo(hd.abs());
      var cls = [y === td ? 'th-today' : '', di.shabbat ? 'th-shab' : '', di.chag ? 'th-chag' : ''].filter(Boolean).join(' ');
      var hdTxt = hd.getDate() === 1 || d === 1 ? hd.getDate() + ' ' + hd.getMonthName() : String(hd.getDate());
      var hol = (di.shabbat && !di.chag ? ['Shabbat'] : []).concat(di.names);
      h += '<td class="' + cls + '"><span class="th-dn">' + d + '</span><span class="th-hd">' + esc(hdTxt) + '</span>' +
        (hol.length ? '<span class="th-hol">' + esc(hol.join(' · ')) + '</span>' : '') +
        mk.map(function (x) { return '<span class="th-mk th-' + x[0].split(' ').join(' th-') + '">' + esc(x[1]) + '</span>'; }).join('') + '</td>';
      if (g.getDay() === 6 && d < days) h += '</tr><tr>';
    }
    var end = new Date(calY, calM, days).getDay(); for (var j = end; j < 6; j++) h += '<td></td>';
    h += '</tr></tbody></table><p class="th-legend"><span class="th-mk th-see">Sighting</span><span class="th-mk th-on">Onah of abstention</span><span class="th-mk th-on th-dbt">Doubt</span><span class="th-mk th-hef">Hefsek</span><span class="th-mk th-clean">Clean</span><span class="th-mk th-tev">Immersion</span><span class="th-lg-shab">Shabbat</span><span class="th-lg-chag">Yom Tov</span></p>' +
      '<p class="th-note">A night onah is marked on the day whose evening it begins (“from the evening”). Next to each civil date is the Hebrew date; holidays follow the Land of Israel.</p>';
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
    if (RES) C.merge(RES.onot).forEach(function (o) { if (o.abs < today) return; var d = C.describe(o.abs, o.onah); ev(o.onah === 'night' ? d.ymdEve : d.ymd, o.onah === 'night' ? 'Onah – from the evening' : 'Onah – by day', (C.LABEL[o.type] || '') + (o.doubt ? ' (doubt)' : '') + ' – ' + d.hebrew); n++; });
    if (TEV && TEV.tevila.abs >= today) { ev(TEV.hefsek.ymd, 'Hefsek', 'Before sunset – ' + TEV.hefsek.hebrew); ev(TEV.tevila.ymdEve, 'T. night', 'After nightfall – night of ' + TEV.tevila.hebrew); n += 2; }
    L.push('END:VCALENDAR');
    if (!n) { msg('There are no upcoming dates to export.'); return; }
    download('tahara.ics', L.join('\r\n'), 'text/calendar;charset=utf-8'); msg('A calendar file was created with ' + n + ' dates. The calendar titles are discreet.');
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
      if (!times.length) { msg('There are no upcoming dates for reminders.'); return; }
    }
    msg(on ? 'Turning on reminders…' : 'Turning off reminders…');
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
          try { var o = JSON.parse(fr.result); if (!o || o.app !== 'kelim-tahara') throw 0; S = sanitize(o.data); persist(); renderAll(); msg('Backup restored.'); }
          catch (er) { msg('This file is not a purity calendar backup.'); }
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
        var i = +t.dataset.del; if (!confirm('Delete the entry?')) return;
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
        $('th-share-wa').href = 'https://wa.me/?text=' + encodeURIComponent('Our calendar (opens only for whoever has the link):\n' + shareUrl()); return;
      }
      if (id === 'th-share-copy') { navigator.clipboard.writeText(shareUrl()).then(function () { msg('The link was copied. Send it only to your spouse.'); }, function () { msg('Could not copy.'); }); return; }
      if (id === 'th-lockb') { var lb = $('th-lock-box'); lb.hidden = !lb.hidden; $('th-code-off').hidden = !Store.key; $('th-code-l').textContent = Store.key ? 'New code instead of the current one' : 'New lock code (4 digits or more)'; return; }
      if (id === 'th-code-ok') {
        var c = $('th-code').value; if (c.length < 4) { msg('The code is too short – at least 4 digits.'); return; }
        Store.setLock(c, S).then(function () { $('th-code').value = ''; $('th-lock-box').hidden = true; msg('Saved. From now on the data is encrypted, and you will be asked for the code next time.'); }); return;
      }
      if (id === 'th-code-off') { Store.removeLock(S).then(function () { $('th-lock-box').hidden = true; msg('The code was removed.'); }); return; }
      if (id === 'th-backup') {
        download('tahara-backup-' + todayYmd() + '.json', JSON.stringify({ app: 'kelim-tahara', v: 1, saved: todayYmd(), data: S }, null, 1), 'application/json');
        msg('A backup file was created. It is not encrypted – keep it in a private place.'); return;
      }
      if (id === 'th-wipe') {
        if (!confirm('Delete all data from this device? This cannot be undone.')) return;
        Store.clear(); S = blank(); mount(ROOT); msg('Everything was deleted.'); return;
      }
      if (id === 'th-keep') { if (!confirm('Save this calendar on your device? It will replace what you have saved now.')) return; VIEW = false; history.replaceState(null, '', location.pathname); persist(); mount(ROOT); return; }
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
      root.innerHTML = '<form class="k-form th-box th-lock" novalidate onsubmit="return false"><h2 class="th-h">The calendar is locked</h2><div class="field"><label for="th-un">Lock code</label><input id="th-un" type="password" inputmode="numeric" autocomplete="current-password"></div>' +
        '<div class="share-row"><button class="btn btn-gold" type="submit" id="th-un-ok">Open</button><button class="btn btn-line btn-sm th-danger" type="button" id="th-un-wipe">I forgot – delete everything</button></div><p class="th-msg" id="th-un-msg" role="status"></p></form>';
      $('th-un-ok').onclick = function () {
        Store.unlock($('th-un').value).then(function (d) { if (!d) { $('th-un-msg').textContent = 'Wrong code.'; return; } S = sanitize(d); mount(root); });
      };
      $('th-un-wipe').onclick = function () { if (confirm('Delete all data? This cannot be undone.')) { Store.clear(); S = blank(); mount(root); } };
      return;
    }
    S = sanitize(Store.load()); mount(root);
  }
  function init() {
    H = window.hebcal; C = window.TaharaCore;
    var roots = document.querySelectorAll('[data-th-app]');
    if (!roots.length) return;
    if (!H || !C) { roots.forEach(function (r) { r.innerHTML = '<p class="th-empty">The calculator did not load. Refresh the page.</p>'; }); return; }
    Object.keys(EXTRA_RAV).forEach(function (k) { if (!C.RAV[k]) C.RAV[k] = EXTRA_RAV[k]; });
    MODE = roots[0].getAttribute('data-th-app') || 'full';
    wire.call(null, ROOT = roots[0]);
    start(roots[0]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
}());
