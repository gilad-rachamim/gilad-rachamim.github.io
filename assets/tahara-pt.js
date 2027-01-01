// SPDX-License-Identifier: GPL-3.0-or-later
/* ממשק כלי טהרת המשפחה (/kodesh/tahara/...). הרעיון באדיבות אהרן גרינברג.
   החישוב כולו ב-assets/tahara-core.js (עם מקורות ב-docs/tahara-rules.md). כאן רק ממשק, שמירה ושיתוף.
   הנתונים נשמרים רק בטלפון (localStorage, ואפשר בהצפנה עם קוד). לא נשלח שום נתון אישי לשרת או לאנליטיקס.
   מצבים: <div data-th-app="vestot|tevila|luach|full">. */
(function () {
  'use strict';
  function art(w) { return w % 6 ? 'a ' : 'o '; }
  var KEY = 'kelim-tahara-v1';
  var C, H;
  var CITIES = [
    ['yerushalaim', 'Jerusalém', 31.778, 35.235], ['tel-aviv', 'Tel-Aviv', 32.08, 34.78], ['haifa', 'Haifa', 32.79, 34.99],
    ['beer-sheva', 'Beer-Sheva', 31.25, 34.79], ['bnei-brak', 'Bnei Brak', 32.084, 34.834], ['beit-shemesh', 'Beit Shemesh', 31.747, 34.988],
    ['netanya', 'Netanya', 32.32, 34.85], ['ashdod', 'Ashdod', 31.8, 34.65], ['modiin-ilit', 'Modiin Illit', 31.932, 35.044],
    ['elad', 'Elad', 32.052, 34.951], ['tveria', 'Tiberíades', 32.79, 35.53], ['tzfat', 'Safed', 32.965, 35.496],
    ['kiryat-shmona', 'Kiryat Shmona', 33.2, 35.57], ['eilat', 'Eilat', 29.557, 34.952]
  ];
  var DESC = {
    sephardi_ovadia: 'Oná beinonit no dia 30, na mesma oná que o período, sem Or Zarúa. Hefsek tahará no quarto dia.',
    morocco: 'Como os sefarditas no cálculo das onot; hefsek tahará a partir do quinto dia. As questões sem fonte documentada são marcadas «consulte o rabino».',
    ben_ish_chai: 'Oná beinonit no dia 30, Or Zarúa «convém ser rigoroso». Hefsek no quinto dia – verifique com o rabino.',
    ashkenaz: 'Dia 30 e também veset hajódesh (Jojmat Adam), com Or Zarúa. Hefsek tahará no quinto dia (Remá).',
    chabad: 'Oná beinonit de 24 horas: a noite e o dia do dia 30. A haflagá se conta desde o fim do período.'
  };
  var SRC = {
    beinonit: 'Shulchan Aruch, Yoré Deá 189:1; Jojmat Adam 112:5', beinonit_24h: 'Shulchan Aruch HaRav, cap. 189',
    chodesh: 'Shulchan Aruch, Yoré Deá 189:2 e 6; Jojmat Adam 112:6',
    haflaga: 'Shulchan Aruch, Yoré Deá 189:2; Jojmat Adam 112:7', old_haflaga: 'Remá, Yoré Deá 189:13; Jojmat Adam 112:20',
    kavua: 'Shulchan Aruch, Yoré Deá 189:2 e 6; anulação: 189:2', or_zarua: 'Shach, Yoré Deá 184, s.k. 7'
  };
  var ALERT = {
    hefsek_yom_tov: 'O dia do hefsek é Yom Tov. Não há fonte verificada para este cálculo: consulte um rabino.',
    hefsek_shabbat: 'O dia do hefsek é Shabat: convém combinar antecipadamente com o rabino o que preparar antes de Shabat.',
    leil_shabbat: 'A noite de mikvê é uma sexta-feira à noite. Segundo o Remá, a imersão está permitida quando não pôde ser feita antes; se poderia ter sido feita, em alguns lugares costuma-se proibi-la (Remá, Yoré Deá 197:2). Verifique com o rabino e com a mikvê.',
    motzei_shabbat: 'A noite de mikvê é na saída de Shabat. Segundo o Remá, onde se costuma ser rigoroso na sexta-feira à noite (quando a imersão poderia ter sido feita antes), também não se imergem na saída de Shabat (Remá, Yoré Deá 197:2). Verifique com o rabino, assim como os preparativos.',
    yom_tov: 'A noite de mikvê é uma noite de Yom Tov. Não há fonte verificada: consulte um rabino.',
    postponed_yom_kippur: 'A noite prevista é a de Yom Kipur: a imersão é proibida (Shulchan Aruch, Óraj Chaim 613:12). Ela é adiada para a noite seguinte.',
    postponed_tisha_bav: 'A noite prevista é a de Tishá BeAv: não se faz a imersão (Shulchan Aruch, Óraj Chaim 554:8). A imersão é adiada para a noite seguinte.'
  };
  var EXTRA_RAV = {
    guf: 'Veset haguf (sinais corporais) ou veset ligado a um alimento ou a um esforço: a ferramenta não calcula isso',
    tashmish: 'Sangramento por causa das relações: consulte um rabino imediatamente'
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
    if (onah === 'day') return art(d.dow) + C.DOW[d.dow] + ', ' + esc(d.hebrew) + ' (' + bd(d.greg) + ') – <b>de dia</b>, desde o nascer até o pôr do sol';
    return '<b>Noite de</b> ' + esc(d.hebrew) + ' – desde o pôr do sol de ' + C.DOW[d.dowEve] + ' ' + bd(d.gregEve) + ' até o nascer do sol';
  }
  function heb(abs) { return esc(C.describe(abs, 'day').hebrew); }
  function dayLine(abs) { var d = C.describe(abs, 'day'); return art(d.dow) + C.DOW[d.dow] + ', ' + esc(d.hebrew) + ' (' + bd(d.greg) + ')'; }
  function monthOf(hebrew) { var a = hebrew.split(' '); return a.slice(1, -1).join(' '); }

  /* ---------- סיכום: בינונית → חודש → הפלגה (לפי סדר העדיפות) ---------- */
  function sumHtml(r, p, title) {
    if (!r) return '';
    var ch = r.chodesh, h = '<div class="th-sum"><p class="th-k">' + title + '</p><p class="th-sum-from">' + when(r.last.abs, r.last.onah) + '</p><ol class="th-sumlist">';
    h += '<li><span class="th-n">1</span><div><b>Oná beinonit</b> – dia 30 desde o período (o dia do período é o dia 1)<span class="th-when">' + when(r.beinonit.abs, r.beinonit.onah) + '</span></div></li>';
    var mName = monthOf(r.last.hebrew), chTxt;
    if (ch.edge) chTxt = 'O período começou no dia 30 e o mês seguinte só tem 29 dias: não há data correspondente. Os dois dias são mostrados como dúvida; consulte um rabino.';
    else if (r.sameDay) chTxt = 'O mês de ' + esc(mName) + ' só tem 29 dias: a oná do mês cai então <b>ao mesmo tempo que a oná beinonit</b>.';
    else chTxt = 'O mês de ' + esc(mName) + ' tem 30 dias: a oná do mês cai então <b>um dia depois</b> da oná beinonit (dia 31 desde o período).';
    h += '<li><span class="th-n">2</span><div><b>Oná do mês</b> – a mesma data hebraica no mês seguinte, na mesma oná' +
      ch.list.map(function (o) { return '<span class="th-when">' + when(o.abs, o.onah) + '</span>'; }).join('') + '<small>' + chTxt + '</small></div></li>';
    if (r.haflaga) h += '<li><span class="th-n">3</span><div><b>Oná da haflagá</b> – ' + r.haflaga.len + ' dias, como do ' + heb(r.haflaga.from.abs) + ' a ' + heb(r.last.abs) +
      (p && p.haflagaFrom === 'end' ? ' (neste método: desde o fim do período)' : ' (contam-se os dois dias de período)') + '<span class="th-when">' + when(r.haflaga.abs, r.haflaga.onah) + '</span></div></li>';
    else h += '<li><span class="th-n">3</span><div><b>Oná da haflagá</b> – <span class="th-sm">também é preciso o período anterior para conhecer o intervalo. Adicione-o.</span></div></li>';
    h += '</ol>';
    var notes = [];
    if (!p || p.beinonit !== '24h') notes.push('<b>Kreti uPleti</b> (Tiféret Israel) – para a oná beinonit, observa-se todo o dia 30, ou seja, também: ' + when(r.notes.hakarti.abs, r.notes.hakarti.onah) +
      '. O Baj e o Sidrei Tahará opinam de forma diferente: só a oná do período. A calculadora não a adiciona.');
    if (!p || !p.orZarua) notes.push('<b>Or Zarua</b> – separação também durante a oná anterior (24 horas no total): ' + when(r.notes.orZarua.abs, r.notes.orZarua.onah) +
      '. Marán, no Beit Yosef: «rigor excessivo»; o Shach o leva em conta. No método escolhido, a calculadora não a adiciona.');
    else notes.push('<b>Or Zarua</b> – no método escolhido, a calculadora adiciona também a oná anterior (na lista completa).');
    h += '<details class="th-sumnotes"><summary>Notas: Kreti uPleti e Or Zarua</summary>' + notes.map(function (n) { return '<p>' + n + '</p>'; }).join('') + '</details>';
    h += '<p class="th-note"><b>Exame durante a oná de separação:</b> basta examinar-se uma vez durante a oná. Algumas costumam, segundo o Rav Mordejai Eliahu, examinar-se no início e no fim da oná. Se, a posteriori, não se examinou, as relações estão proibidas até que o faça. E se desejam relações após a oná, basta examinar-se antes, e isso é totalmente permitido.</p>';
    h += '<p class="th-note">Estas são as separações comumente aceitas. Alguns escreveram que, segundo Marán, para uma mulher sem veset fixo basta só a oná beinonit, mas a maioria dos poskim atuais leva em conta também a oná do mês e a haflagá. Em caso de dúvida, consulte um rabino.</p></div>';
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
    if (VIEW) h += '<div class="th-view" role="status"><b>Este é um calendário compartilhado com você por meio de um link.</b> Ele não está salvo no seu dispositivo. <button type="button" class="btn btn-line btn-sm" id="th-keep">Salvá-lo no meu dispositivo</button> <button type="button" class="btn btn-line btn-sm" id="th-leave">Voltar ao meu calendário</button></div>';
    h += '<section class="th-box" id="th-method" aria-labelledby="th-method-h"><h2 class="th-h" id="th-method-h">Segundo qual método?</h2>' +
      '<p class="th-note">A ferramenta não escolhe por você. Escolha o seu costume e, se o seu rabino lhe indicou outra coisa: «Meu rabino me indicou outra coisa».</p><div class="th-presets" role="radiogroup" aria-label="Método">';
    Object.keys(C.PRESETS).forEach(function (id) {
      h += '<label class="th-p"><input type="radio" name="th-preset" value="' + id + '"><span><b>' + esc(C.PRESETS[id].name) + '</b><small>' + esc(DESC[id] || '') + '</small></span></label>';
    });
    h += '<label class="th-p"><input type="radio" name="th-preset" value="custom"><span><b>Meu rabino me indicou outra coisa</b><small>Parte-se de um método e se modifica conforme o que disse o rabino.</small></span></label></div>' +
      '<div id="th-custom" class="k-form" hidden><div class="th-grid">' +
      sel('th-c-base', 'Com base em', Object.keys(C.PRESETS).map(function (k) { return [k, C.PRESETS[k].name]; })) +
      sel('th-c-bein', 'Oná beinonit', [['onah', 'Dia 30 – a oná do período'], ['24h', 'Dia 30 – noite e dia'], ['31', 'Dia 30 e também veset hajódesh']]) +
      sel('th-c-oz', 'Or Zarua', [['false', 'Não'], ['recommended', 'Convém ser rigoroso'], ['true', 'Sim']]) +
      sel('th-c-min', 'Dias até o hefsek tahará (incluindo o dia do período)', [['4', '4 dias'], ['5', '5 dias'], ['6', '6 dias'], ['7', '7 dias']]) +
      sel('th-c-old', 'Haflagot anteriores não anuladas', [['true', 'Levo em conta'], ['ask', 'Mostradas por rigor, para consulta'], ['false', 'Não levo em conta']]) +
      sel('th-c-from', 'Como se conta a haflagá', [['start', 'Desde o início do período'], ['end', 'Desde o fim do período']]) +
      '</div></div><div id="th-pinfo" class="th-pinfo" aria-live="polite"></div></section>';
    h += '<div id="th-body">';
    if (has(['vestot', 'luach'])) h += entryHtml();
    if (has(['vestot', 'luach'])) h += '<section class="th-box" id="th-res" aria-labelledby="th-res-h"><h2 class="th-h" id="th-res-h">As onot de separação</h2><div id="th-res-in" aria-live="polite"></div></section>';
    if (has(['luach'])) h += '<section class="th-box" id="th-cal" aria-labelledby="th-cal-h"><h2 class="th-h" id="th-cal-h">O calendário mensal</h2><div id="th-cal-in"></div></section>';
    if (has(['tevila', 'luach'])) h += tevHtml();
    h += dataHtml() + '</div>';
    h += '<p class="disclaimer th-disc">A ferramenta calcula segundo o método escolhido e as fontes indicadas na página. Não dá veredito de halachá nem substitui um rabino. Em caso de dúvida, e em todo lugar onde diga «consulte um rabino», consulte um rabino. Ideia oferecida com a gentil autorização de Aharon Greenberg.</p>';
    return h;
  }
  function sel(id, label, opts) {
    return '<div class="field"><label for="' + id + '">' + label + '</label><select id="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '">' + esc(o[1]) + '</option>'; }).join('') + '</select></div>';
  }
  function entryHtml() {
    return '<section class="th-box" id="th-entry" aria-labelledby="th-entry-h"><h2 class="th-h" id="th-entry-h">Adicionar um período</h2><form class="k-form" id="th-form" novalidate onsubmit="return false">' +
      '<div class="th-grid">' + sel('th-city', 'Cidade (para o horário do pôr do sol)', CITIES.map(function (c) { return [c[0], c[1]]; })) +
      '<div class="field"><label for="th-date">Data do período</label><input id="th-date" type="date"></div>' +
      '<div class="field"><label for="th-time">Hora <span class="opt">(se não se lembrar, deixe em branco)</span></label><input id="th-time" type="time"></div></div>' +
      '<div class="field" id="th-notime"><span class="label">Em que momento, aproximadamente?</span><div class="radios">' +
      '<label><input type="radio" name="th-nt" value="day" checked> De dia (entre o nascer e o pôr do sol)</label>' +
      '<label><input type="radio" name="th-nt" value="eve"> Ao anoitecer ou de noite, depois do pôr do sol</label>' +
      '<label><input type="radio" name="th-nt" value="dawn"> Antes do alvorecer, antes do nascer do sol</label></div></div>' +
      '<div class="field" id="th-near" hidden><span class="label" id="th-near-l"></span><div class="radios" id="th-near-r"></div></div>' +
      '<div class="field" id="th-endf" hidden><label for="th-end">Quando terminou o sangramento? <span class="opt">(em Chabad, a haflagá se conta desde o fim do período)</span></label><input id="th-end" type="date"></div>' +
      '<details class="th-more"><summary>O sangramento continuou depois do nascer do sol?</summary><div class="field"><label for="th-netz">Quantos minutos depois do nascer <span class="opt">(só para um período que começou de noite)</span></label><input id="th-netz" type="number" min="0" max="720" inputmode="numeric"></div></details>' +
      '<p class="th-prev" id="th-prev" aria-live="polite"></p><div id="th-quick" aria-live="polite"></div>' +
      '<div class="share-row"><button class="btn btn-gold" type="button" id="th-add">Adicionar o período</button></div></form>' +
      '<h3 class="th-h3">Os períodos salvos</h3><ul class="th-list" id="th-list"></ul>' +
      '<details class="th-more" id="th-status"><summary>Situação especial (gravidez, amamentação, etc.)</summary><div class="radios th-checks">' +
      chk('pregnant', 'Gravidez já reconhecida') + chk('nursing', 'Amamentação (até 24 meses após o parto)') + chk('menopause', 'Menopausa / três meses sem período') +
      chk('pill', 'Pílula ou tratamento hormonal') + chk('guf', 'Veset haguf (sinais corporais antes do período)') + chk('tashmish', 'Sangramento por causa das relações') +
      '</div><p class="th-note">Nessas situações, a lei muda. A ferramenta não calcula sozinha: mostra «consulte um rabino».</p></details></section>';
  }
  function chk(k, t) { return '<label class="check"><input type="checkbox" data-st="' + k + '"> <span>' + t + '</span></label>'; }
  function tevHtml() {
    return '<section class="th-box" id="th-tev" aria-labelledby="th-tev-h"><h2 class="th-h" id="th-tev-h">Calculadora da noite de mikvê</h2><form class="k-form" novalidate onsubmit="return false"><div class="th-grid">' +
      '<div class="field"><label for="th-tstart">Primeiro dia do período</label><input id="th-tstart" type="date"></div>' +
      '<div class="field"><label for="th-thef">Dia real do hefsek <span class="opt">(se foi feito mais tarde; se não, deixe em branco)</span></label><input id="th-thef" type="date"></div>' +
      (MODE === 'tevila' ? sel('th-tcity', 'Cidade (para o horário do surgimento das estrelas)', CITIES.map(function (c) { return [c[0], c[1]]; })) : '') +
      '</div></form><div id="th-tev-in" aria-live="polite"></div></section>';
  }
  function dataHtml() {
    return '<section class="th-box th-data" id="th-data" aria-labelledby="th-data-h"><h2 class="th-h" id="th-data-h">Seus dados</h2>' +
      '<p class="th-note">Tudo é salvo somente neste telefone. Nenhum dado é enviado a um servidor nem às estatísticas do site (que só contam as visitas à página).</p>' +
      '<div class="share-row">' +
      '<button class="btn btn-line btn-sm" type="button" id="th-ics">Para a agenda (arquivo ‎.ics)</button>' +
      (inApp() ? '<button class="btn btn-line btn-sm" type="button" id="th-remind-on">Ativar lembretes no telefone</button><button class="btn btn-line btn-sm" type="button" id="th-remind-off">Desativar lembretes</button>' : '') +
      '<button class="btn btn-line btn-sm" type="button" id="th-print">Imprimir</button>' +
      '<button class="btn btn-line btn-sm" type="button" id="th-share">Link para o cônjuge</button>' +
      '<button class="btn btn-line btn-sm" type="button" id="th-lockb">Código de bloqueio</button>' +
      '<button class="btn btn-line btn-sm" type="button" id="th-backup">Salvar em um arquivo</button>' +
      '<label class="btn btn-line btn-sm th-file">Restaurar uma cópia<input type="file" id="th-restore" accept=".json,application/json"></label>' +
      '<button class="btn btn-line btn-sm th-danger" type="button" id="th-wipe">Apagar tudo</button></div>' +
      '<div id="th-share-box" class="th-warn" hidden><p><b>Atenção:</b> quem tiver o link vê todos os períodos e datas. Envie-o somente ao seu cônjuge, nunca a um grupo.</p>' +
      '<div class="share-row"><a class="btn btn-gold btn-sm" id="th-share-wa" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> Enviar pelo WhatsApp</a><button class="btn btn-line btn-sm" type="button" id="th-share-copy">Copiar o link</button></div></div>' +
      '<form id="th-lock-box" class="k-form th-warn" hidden novalidate onsubmit="return false"><div class="field"><label for="th-code" id="th-code-l">Novo código de bloqueio (4 dígitos ou mais)</label><input id="th-code" type="password" inputmode="numeric" autocomplete="new-password" minlength="4"></div>' +
      '<p class="th-note">Sem o código, os dados não podem ser abertos, e não temos como recuperá-lo. Se você o esquecer, será preciso apagar tudo e começar de novo.</p>' +
      '<div class="share-row"><button class="btn btn-gold btn-sm" type="button" id="th-code-ok">Salvar o código</button><button class="btn btn-line btn-sm" type="button" id="th-code-off" hidden>Remover o código</button></div></form>' +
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
    if (!p2) info = '<p class="th-pick">Escolha um método e a calculadora aparecerá.</p>';
    else {
      info = '<p>Método: <b>' + esc(p2.name) + '</b>. Dias até o hefsek tahará: ' + p2.minDays + ' (incluindo o dia do período).</p>';
      if (p2.sources) info += '<details><summary>As fontes deste método</summary><ul>' + Object.keys(p2.sources).map(function (k) { return '<li>' + esc(p2.sources[k]) + '</li>'; }).join('') + '</ul></details>';
      if (p2.id === 'morocco') info += '<p class="th-alert">' + esc(p2.dochak) + '</p>';
      (p2.notes || []).forEach(function (n) { info += '<p class="th-note">' + esc(n) + '</p>'; });
      if ((p2.unverified || []).length) info += '<div class="th-unv"><b>O que não foi verificado para este método</b> (mostrado por rigor, consulte um rabino):<ul>' + p2.unverified.map(function (k) { return '<li>' + esc(C.RAV[k] || k) + '</li>'; }).join('') + '</ul></div>';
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
      $('th-near-l').innerHTML = ss ? 'A hora está perto do pôr do sol (' + hm(r.sunset) + ', saída das estrelas ' + hm(r.tzeit) + '). Em que momento foi?' : 'A hora está perto do nascer do sol (' + hm(r.sunrise) + '). Em que momento foi?';
      var opts = ss ? [['before', 'Antes do pôr do sol'], ['after', 'Depois do surgimento das estrelas'], ['between', 'Entre um e outro / não tenho certeza']] : [['before', 'Antes do nascer do sol'], ['after', 'Depois do nascer do sol'], ['between', 'Não tenho certeza']];
      $('th-near-r').innerHTML = opts.map(function (o) { return '<label><input type="radio" name="th-np" value="' + o[0] + '"' + (nearPick === o[0] ? ' checked' : '') + '> ' + o[1] + '</label>'; }).join('');
    } else near.hidden = true;
    p = preset(); $('th-endf').hidden = !(p && p.haflagaFrom === 'end');
    $('th-prev').innerHTML = !r ? '' : (r.near && t && !nearPick) ? 'Indique acima o momento exato.' :
      'Será registrado: ' + when(r.abs, r.onah) + (r.doubt ? ' <span class="th-tag">Dúvida – consulte um rabino</span>' : '');
    var qk = $('th-quick'), ok = touched && r && !(r.near && t && !nearPick) && !r.doubt && p;
    qk.innerHTML = ok ? sumHtml(C.summary(draftList(r), p), p, 'O que se conclui deste período, mesmo antes de salvá-lo') : '';
  }
  function addSighting() {
    var r = draft(), msg = $('th-prev');
    if (!r) { msg.textContent = 'Escolha uma data.'; $('th-date').focus(); return; }
    if (r.near && $('th-time').value && !nearPick) { msg.textContent = 'Indique se foi antes ou depois.'; return; }
    if (r.abs > absToday() + 1) { msg.textContent = 'A data está no futuro.'; return; }
    var q = { abs: r.abs, onah: r.onah };
    if (r.doubt) q.doubt = true;
    var e = $('th-end').value; if (e && !$('th-endf').hidden) q.endAbs = Math.max(C.absFromYmd(e), r.abs);
    var nz = +$('th-netz').value; if (nz > 0 && r.onah === 'night') q.afterNetzMin = Math.min(720, Math.round(nz));
    if (S.sightings.some(function (x) { return x.abs === q.abs && x.onah === q.onah && !x.missed; })) { msg.textContent = 'Este período já está salvo.'; return; }
    S.sightings.push(q); S.sightings.sort(function (a, b) { return C.idxOf(a.abs, a.onah) - C.idxOf(b.abs, b.onah); });
    S.cycle = { start: q.abs, hefsek: null };
    $('th-time').value = ''; $('th-end').value = ''; $('th-netz').value = ''; nearPick = null; touched = false;
    persist(); renderAll(); msg.innerHTML = 'Adicionado. Os resultados abaixo estão atualizados.';
  }
  function renderList() {
    var ul = $('th-list'); if (!ul) return;
    if (!S.sightings.length) { ul.innerHTML = '<li class="th-empty">Nenhum período salvo. Adicione o último e, se possível, também os dois ou três anteriores.</li>'; return; }
    var prevSeen = null, pr = preset();
    ul.innerHTML = S.sightings.map(function (q, i) {
      var gap = '';
      if (!q.missed) { if (prevSeen) gap = ' <span class="th-gap">Haflagá: ' + C.haflagaLen(prevSeen, q, pr) + ' dias</span>'; prevSeen = q; }
      return '<li' + (q.missed ? ' class="th-missed"' : '') + '><span>' + (q.missed ? 'Passou sem período: ' : '') + when(q.abs, q.onah) +
        (q.doubt ? ' <span class="th-tag">Dúvida sobre a hora</span>' : '') + (q.endAbs != null ? ' · terminou em ' + bd(C.describe(q.endAbs, 'day').greg) : '') +
        (q.afterNetzMin ? ' · prolongou-se ' + q.afterNetzMin + ' min depois do nascer do sol' : '') + gap + '</span>' +
        (VIEW ? '' : '<button type="button" class="th-x" data-del="' + i + '" aria-label="Excluir o registro">✕</button>') + '</li>';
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
    var t = 'Exame obrigatório durante esta oná. Se não se examinou, as relações estão proibidas até que o faça; se desejar relações após a oná, examine-se antes, e isso é totalmente permitido.';
    if (o.type === 'beinonit' || o.alsoBeinonit || o.rule === 'kavua') return t + ' (Shulchan Aruch, Yoré Deá 189:4; Remá 184:9)';
    return t;
  }
  function renderRes() {
    var box = $('th-res-in'); if (!box) return;
    var p = preset(), r = RES;
    if (!S.sightings.filter(function (q) { return !q.missed; }).length && !S.status.pregnant) { box.innerHTML = '<p class="th-empty">Adicione um período e as onot aparecerão aqui.</p>'; return; }
    var h = '', today = absToday();
    if (r.needRav.length) h += '<div class="th-rav"><b>Consulte um rabino:</b><ul>' + r.needRav.map(function (k) { return '<li>' + esc(C.RAV[k] || EXTRA_RAV[k] || k) + '</li>'; }).join('') + '</ul></div>';
    if (r.fixed) h += '<p class="th-fixed">Detectado: <b>' + esc(C.LABEL[r.fixed.kind === 'chodesh' ? 'chodesh_kavua' : 'haflaga_kavua']) + '</b>. Um veset fixo só é anulado depois de passar três vezes sem período.</p>';
    if (!r.fixed && !S.status.pregnant) h += sumHtml(C.summary(S.sightings, p), p, 'O essencial, a partir do último período');
    if (r.onot.length) h += '<h3 class="th-h3">Todas as onot em ordem</h3>';
    if (!r.onot.length) h += '<p class="th-empty">' + (S.status.pregnant ? 'Em caso de gravidez reconhecida, a ferramenta não calcula onot: consulte um rabino.' : 'Por enquanto não há nenhuma oná para calcular.') + '</p>';
    else {
      h += '<ol class="th-onot">';
      C.merge(r.onot).forEach(function (o) {
        var past = o.abs < today, oz = o.parts.every(function (x) { return x.type === 'or_zarua'; });
        var lbl = o.parts.map(function (x) { return (C.LABEL[x.type] || x.type) + (x.alsoBeinonit ? ' (também oná beinonit)' : '') + (x.recommended ? ' – convém ser rigoroso' : ''); })
          .filter(function (v, i, a) { return a.indexOf(v) === i; }).join(' + ');
        var why = o.parts.map(function (x) { return '<p>' + esc(x.why) + '. <span class="th-src">Fonte: ' + esc(SRC[x.rule] || 'ver a tabela de fontes na página') + '</span></p>'; }).join('');
        var cn = o.parts.map(function (x) { return checkNote(x, p); }).sort(function (a, b) { return b.length - a.length; })[0];
        h += '<li class="th-on' + (o.doubt ? ' th-doubt' : '') + (past ? ' th-past' : '') + (oz ? ' th-oz' : '') + '">' +
          '<span class="th-lbl">' + esc(lbl) + (o.doubt ? ' <span class="th-tag">Dúvida – consulte um rabino</span>' : '') + '</span>' +
          '<span class="th-when">' + when(o.abs, o.onah) + (o.type === 'chodesh_partial' ? ' – somente até ' + o.untilNetzPlusMin + ' min depois do nascer do sol' : '') + '</span>' +
          '<details><summary>Por quê?</summary>' + why + '<p>' + cn + '</p></details>' +
          (past && !VIEW && !oz ? '<button type="button" class="btn btn-line btn-sm th-miss" data-miss="' + o.abs + ':' + o.onah + '">A oná passou sem período</button>' : '') + '</li>';
      });
      h += '</ol>';
      if (r.onot.some(function (o) { return o.doubt; })) h += '<p class="th-note">Em caso de dúvida, a ferramenta apresenta as duas possibilidades sem decidir entre elas.</p>';
    }
    h += '<div class="share-row"><a class="btn btn-gold btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(C.ravText(S.sightings, p, r)) + '"><svg class="ic"><use href="#wa"/></svg> Enviar uma consulta ao rabino</a></div>' +
      '<p class="th-note">A mensagem ao rabino contém somente as datas hebraicas e o método, sem nome nem telefone. Você pode lê-la antes de enviar.</p>';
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
    if (S.cycle.start == null) { box.innerHTML = '<p class="th-empty">Escolha o primeiro dia do período.</p>'; return; }
    var m = TEV = C.mikveh(S.cycle.start, p, S.cycle.hefsek);
    var zH = zm(m.hefsek.greg), zT = zm(m.tevila.gregEve);
    var h = (p.id === 'morocco' ? '<p class="th-alert">' + esc(p.dochak) + '</p>' : '') + '<div class="res th-tres"><p class="th-k">Noite de mikvê</p><p class="th-big">Noite de ' + esc(m.tevila.hebrew) + '</p>' +
      '<p class="th-sub">Ao terminar ' + art(m.tevila.dowEve) + C.DOW[m.tevila.dowEve] + ', ' + bd(m.tevila.gregEve) + ', depois do surgimento das estrelas (por volta das ' + hm(zT.tzeit()) + ' em ' + esc(city(S.city)[1]) + ')</p></div>' +
      '<ol class="th-steps">' +
      '<li><b>Hefsek tahará:</b> ' + C.DOW[m.hefsek.dow] + ', ' + esc(m.hefsek.hebrew) + ' (' + bd(m.hefsek.greg) + '), antes do pôr do sol (' + hm(zH.sunset()) + ') e, de preferência, antes da reza de Arvit da comunidade.' +
      (m.hefsekLate ? ' <span class="th-tag">Conforme a data inserida</span>' : ' <span class="th-sm">(dia ' + m.minDays + ', incluído o dia do período)</span>') + '</li>' +
      '<li><b>Sete dias limpos:</b> início ' + dayLine(m.cleanFirst.abs) + '; fim ' + dayLine(m.cleanLast.abs) + '. Em princípio, examina-se duas vezes ao dia, de manhã e pouco antes do pôr do sol.</li>' +
      '<li><b>Imersão:</b> a noite que segue o sétimo dia, depois da saída das estrelas. Não se faz a imersão no sétimo dia.</li></ol>';
    if (m.postponedFrom) h += '<p class="th-alert">A noite prevista originalmente era a de ' + esc(m.postponedFrom.hebrew) + '.</p>';
    m.alerts.forEach(function (a) { if (ALERT[a]) h += '<p class="th-alert">' + esc(ALERT[a]) + '</p>'; });
    h += '<details><summary>Por quê?</summary><p>Dias de espera antes do hefsek: entre os ashkenazim, 5 dias, incluído o dia do período (Remá, Yoré Deá 196:11). Entre os sefaraditas, 4 dias, incluído o dia do período, segundo Taharat HaBayit (fonte de segunda mão). Costume marroquino: 5 dias a priori (Rav Shaúl Azriel); em caso de dificuldade, pode-se ser indulgente como Marán. Para um método não verificado: 5 por rigor, verifique com um rabino. Os sete dias limpos começam no dia seguinte ao hefsek (Shulchan Aruch 196:1), e a imersão se faz na noite que segue o sétimo (Shulchan Aruch 197:3).</p>' +
      '<p>Sangue visto durante os sete dias, inclusive no fim do sétimo: recomeça-se desde um hefsek taharah (Shulchan Aruch 196:10). Insira a nova data acima.</p></details>';
    box.innerHTML = h;
  }

  /* ---------- לוח חודשי ---------- */
  function marks() {
    var M = {};
    function put(ymd, cls, t) { (M[ymd] = M[ymd] || []).push([cls, t]); }
    function key(abs, onah) { var d = C.describe(abs, onah); return onah === 'night' ? d.ymdEve : d.ymd; }
    S.sightings.forEach(function (q) { if (!q.missed) put(key(q.abs, q.onah), 'see', 'Período' + (q.onah === 'night' ? ' de noite' : '')); });
    if (RES) C.merge(RES.onot).forEach(function (o) { put(key(o.abs, o.onah), o.doubt ? 'on dbt' : 'on', (o.type === 'or_zarua' ? 'Or Zarua' : 'Oná') + (o.onah === 'night' ? ' – desde o anoitecer' : ' – de dia')); });
    if (TEV) {
      put(TEV.hefsek.ymd, 'hef', 'Hefsek taharah');
      for (var i = 0; i < 7; i++) put(C.describe(TEV.cleanFirst.abs + i, 'day').ymd, 'clean', 'Limpo ' + (i + 1));
      put(TEV.tevila.ymdEve, 'tev', 'Noite de mikvê – desde o anoitecer');
    }
    return M;
  }
  function renderCal() {
    var box = $('th-cal-in'); if (!box) return;
    if (calY == null) { var n = new Date(); calY = n.getFullYear(); calM = n.getMonth(); }
    var M = marks(), first = new Date(calY, calM, 1), days = new Date(calY, calM + 1, 0).getDate(), td = todayYmd();
    var GM = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    var h1 = new H.HDate(first), h2 = new H.HDate(new Date(calY, calM, days));
    var h = '<div class="th-calbar"><button type="button" class="th-nav" id="th-prevm" aria-label="Mês anterior">‹</button><p><b>' + GM[calM] + ' ' + calY + '</b><small>' +
      esc(({'Nisan':'Nissan','Iyyar':'Iyar','Sivan':'Sivan','Tamuz':'Tamuz','Av':'Av','Elul':'Elul','Tishrei':'Tishrei','Cheshvan':'Cheshvan','Kislev':'Kislev','Tevet':'Tevet','Sh\'vat':'Shevat','Adar':'Adar','Adar I':'Adar I','Adar II':'Adar II'})[h1.getMonthName()] + ' ' + h1.getFullYear()) + ' – ' + esc(({'Nisan':'Nissan','Iyyar':'Iyar','Sivan':'Sivan','Tamuz':'Tamuz','Av':'Av','Elul':'Elul','Tishrei':'Tishrei','Cheshvan':'Cheshvan','Kislev':'Kislev','Tevet':'Tevet','Sh\'vat':'Shevat','Adar':'Adar','Adar I':'Adar I','Adar II':'Adar II'})[h2.getMonthName()] + ' ' + h2.getFullYear()) + '</small></p><button type="button" class="th-nav" id="th-nextm" aria-label="Próximo mês">›</button></div>' +
      '<table class="th-caltab"><caption class="sr-only">Calendário de taharah de ' + GM[calM] + ' ' + calY + '</caption><thead><tr>' + ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(function (d) { return '<th scope="col">' + d + '</th>'; }).join('') + '</tr></thead><tbody><tr>';
    for (var i = 0; i < first.getDay(); i++) h += '<td></td>';
    for (var d = 1; d <= days; d++) {
      var g = new Date(calY, calM, d, 12), y = C.ymd(g), hd = new H.HDate(g), mk = M[y] || [], di = C.dayInfo(hd.abs());
      var cls = [y === td ? 'th-today' : '', di.shabbat ? 'th-shab' : '', di.chag ? 'th-chag' : ''].filter(Boolean).join(' ');
      var hdTxt = hd.getDate() === 1 || d === 1 ? hd.getDate() + ' ' + ({'Nisan':'Nissan','Iyyar':'Iyar','Sivan':'Sivan','Tamuz':'Tamuz','Av':'Av','Elul':'Elul','Tishrei':'Tishrei','Cheshvan':'Cheshvan','Kislev':'Kislev','Tevet':'Tevet','Sh\'vat':'Shevat','Adar':'Adar','Adar I':'Adar I','Adar II':'Adar II'})[hd.getMonthName()] : String(hd.getDate());
      var hol = (di.shabbat && !di.chag ? ['Shabat'] : []).concat(di.names);
      h += '<td class="' + cls + '"><span class="th-dn">' + d + '</span><span class="th-hd">' + esc(hdTxt) + '</span>' +
        (hol.length ? '<span class="th-hol">' + esc(hol.join(' · ')) + '</span>' : '') +
        mk.map(function (x) { return '<span class="th-mk th-' + x[0].split(' ').join(' th-') + '">' + esc(x[1]) + '</span>'; }).join('') + '</td>';
      if (g.getDay() === 6 && d < days) h += '</tr><tr>';
    }
    var end = new Date(calY, calM, days).getDay(); for (var j = end; j < 6; j++) h += '<td></td>';
    h += '</tr></tbody></table><p class="th-legend"><span class="th-mk th-see">Período</span><span class="th-mk th-on">Oná de separação</span><span class="th-mk th-on th-dbt">Dúvida</span><span class="th-mk th-hef">Hefsek</span><span class="th-mk th-clean">Limpo</span><span class="th-mk th-tev">Imersão</span><span class="th-lg-shab">Shabat</span><span class="th-lg-chag">Yom Tov</span></p>' +
      '<p class="th-note">Uma oná noturna é marcada no dia ao anoitecer do qual começa («desde o anoitecer»). Ao lado de cada data civil consta a data hebraica; as festas seguem a terra de Israel.</p>';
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
    if (RES) C.merge(RES.onot).forEach(function (o) { if (o.abs < today) return; var d = C.describe(o.abs, o.onah); ev(o.onah === 'night' ? d.ymdEve : d.ymd, o.onah === 'night' ? 'Oná – desde o anoitecer' : 'Oná – de dia', (C.LABEL[o.type] || '') + (o.doubt ? ' (dúvida)' : '') + ' – ' + d.hebrew); n++; });
    if (TEV && TEV.tevila.abs >= today) { ev(TEV.hefsek.ymd, 'Hefsek', 'Antes do pôr do sol – ' + TEV.hefsek.hebrew); ev(TEV.tevila.ymdEve, 'Noite de mikvê', 'Depois da saída das estrelas – noite do ' + TEV.tevila.hebrew); n += 2; }
    L.push('END:VCALENDAR');
    if (!n) { msg('Não há nenhuma data próxima para exportar.'); return; }
    download('tahara.ics', L.join('\r\n'), 'text/calendar;charset=utf-8'); msg('Arquivo de agenda criado com ' + n + ' datas. Os títulos na agenda são discretos.');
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
      if (!times.length) { msg('Não há nenhuma data próxima para um lembrete.'); return; }
    }
    msg(on ? 'Ativando os lembretes…' : 'Desativando os lembretes…');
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
          try { var o = JSON.parse(fr.result); if (!o || o.app !== 'kelim-tahara') throw 0; S = sanitize(o.data); persist(); renderAll(); msg('Cópia restaurada.'); }
          catch (er) { msg('Este arquivo não é uma cópia do calendário de taharah.'); }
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
        var i = +t.dataset.del; if (!confirm('Apagar a entrada?')) return;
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
        $('th-share-wa').href = 'https://wa.me/?text=' + encodeURIComponent('Nosso calendário (abre-se só para quem tem o link):\n' + shareUrl()); return;
      }
      if (id === 'th-share-copy') { navigator.clipboard.writeText(shareUrl()).then(function () { msg('Link copiado. Envie-o somente para seu cônjuge.'); }, function () { msg('Não foi possível copiar.'); }); return; }
      if (id === 'th-lockb') { var lb = $('th-lock-box'); lb.hidden = !lb.hidden; $('th-code-off').hidden = !Store.key; $('th-code-l').textContent = Store.key ? 'Novo código no lugar do atual' : 'Novo código de bloqueio (4 dígitos ou mais)'; return; }
      if (id === 'th-code-ok') {
        var c = $('th-code').value; if (c.length < 4) { msg('Código muito curto: no mínimo 4 dígitos.'); return; }
        Store.setLock(c, S).then(function () { $('th-code').value = ''; $('th-lock-box').hidden = true; msg('Salvo. Os dados ficam criptografados e o código será pedido na próxima visita.'); }); return;
      }
      if (id === 'th-code-off') { Store.removeLock(S).then(function () { $('th-lock-box').hidden = true; msg('Código removido.'); }); return; }
      if (id === 'th-backup') {
        download('tahara-gibui-' + todayYmd() + '.json', JSON.stringify({ app: 'kelim-tahara', v: 1, saved: todayYmd(), data: S }, null, 1), 'application/json');
        msg('Arquivo de cópia criado. Não está criptografado: guarde-o em um lugar privado.'); return;
      }
      if (id === 'th-wipe') {
        if (!confirm('Apagar todos os dados deste celular? Ação irreversível.')) return;
        Store.clear(); S = blank(); mount(ROOT); msg('Tudo foi apagado.'); return;
      }
      if (id === 'th-keep') { if (!confirm('Salvar este calendário no seu dispositivo? Ele substituirá o que você tem atualmente.')) return; VIEW = false; history.replaceState(null, '', location.pathname); persist(); mount(ROOT); return; }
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
      root.innerHTML = '<form class="k-form th-box th-lock" novalidate onsubmit="return false"><h2 class="th-h">Calendário bloqueado</h2><div class="field"><label for="th-un">Código de bloqueio</label><input id="th-un" type="password" inputmode="numeric" autocomplete="current-password"></div>' +
        '<div class="share-row"><button class="btn btn-gold" type="submit" id="th-un-ok">Abrir</button><button class="btn btn-line btn-sm th-danger" type="button" id="th-un-wipe">Esqueci o código: apagar tudo</button></div><p class="th-msg" id="th-un-msg" role="status"></p></form>';
      $('th-un-ok').onclick = function () {
        Store.unlock($('th-un').value).then(function (d) { if (!d) { $('th-un-msg').textContent = 'Código incorreto.'; return; } S = sanitize(d); mount(root); });
      };
      $('th-un-wipe').onclick = function () { if (confirm('Apagar todos os dados? Ação irreversível.')) { Store.clear(); S = blank(); mount(root); } };
      return;
    }
    S = sanitize(Store.load()); mount(root);
  }
  function init() {
    H = window.hebcal; C = window.TaharaCore;
    var roots = document.querySelectorAll('[data-th-app]');
    if (!roots.length) return;
    if (!H || !C) { roots.forEach(function (r) { r.innerHTML = '<p class="th-empty">A calculadora não carregou. Atualize a página.</p>'; }); return; }
    Object.keys(EXTRA_RAV).forEach(function (k) { if (!C.RAV[k]) C.RAV[k] = EXTRA_RAV[k]; });
    MODE = roots[0].getAttribute('data-th-app') || 'full';
    wire.call(null, ROOT = roots[0]);
    start(roots[0]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
}());
