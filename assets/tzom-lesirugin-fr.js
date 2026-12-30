// טיימר צום לסירוגין (/kelim/briut/tzom-lesirugin/). הכול נשמר במכשיר בלבד; שום ערך של המשתמש לא נשלח למדידה.
(function () {
  'use strict';
  var KEY = 'hk-tzom', H = 3600000, DAY = 86400000, MAX_H = 24;
  var $ = function (id) { return document.getElementById(id); };
  var app = $('tz-app');
  if (!app) return;

  var blank = function () {
    return { v: 1, gate: false, hours: 16, start: null, target: 16, history: [], water: {}, weights: [], rest: {}, shabbat: false };
  };
  var st = blank(), canSave = true, announced = false;

  function num(x) { return typeof x === 'number' && isFinite(x); }
  // ניקוי נתונים שנקראו מהאחסון או מקובץ גיבוי – רק צורה מוכרת נכנסת
  function clean(d) {
    var o = blank();
    if (!d || typeof d !== 'object') return o;
    o.gate = d.gate === true;
    if (num(d.hours) && d.hours >= 1 && d.hours <= MAX_H) o.hours = d.hours;
    if (num(d.start) && d.start > 0 && d.start <= Date.now() + 60000) o.start = d.start;
    if (num(d.target) && d.target >= 1 && d.target <= MAX_H) o.target = d.target;
    o.shabbat = d.shabbat === true;
    if (Array.isArray(d.history)) {
      o.history = d.history.filter(function (r) {
        return r && num(r.s) && num(r.e) && r.e > r.s && num(r.t) && /^(done|partial|unwell)$/.test(r.st);
      }).map(function (r) { return { s: r.s, e: r.e, t: r.t, st: r.st }; }).slice(-1000);
    }
    if (Array.isArray(d.weights)) {
      o.weights = d.weights.filter(function (w) {
        return w && /^\d{4}-\d\d-\d\d$/.test(w.d) && num(w.kg) && w.kg >= 30 && w.kg <= 300;
      }).map(function (w) { return { d: w.d, kg: w.kg }; }).slice(-1000);
    }
    ['water', 'rest'].forEach(function (k) {
      if (d[k] && typeof d[k] === 'object') Object.keys(d[k]).forEach(function (day) {
        if (/^\d{4}-\d\d-\d\d$/.test(day) && num(d[k][day])) o[k][day] = d[k][day];
      });
    });
    return o;
  }
  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) st = clean(JSON.parse(raw)); } catch (e) { canSave = false; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(st)); canSave = true; }
    catch (e) { canSave = false; say('Le navigateur ne permet pas l\'enregistrement (peut-être en navigation privée). Les données seront supprimées à la fermeture.'); }
  }
  function used(how) { try { if (window.toolUsed) window.toolUsed('tzom_lesirugin', { how: how }); } catch (e) {} }
  function say(t) { $('tz-msg').textContent = t; }
  function el(tag, text, cls) {
    var n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function key(ms) { var d = new Date(ms); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function hm(ms) { var d = new Date(ms); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function when(ms) {
    return new Date(ms).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'numeric' }) + ' ' + hm(ms);
  }
  function dur(ms, sec) {
    var s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
    return h + ':' + pad(m) + (sec ? ':' + pad(s % 60) : '');
  }
  function planName(h) { return (h === Math.round(h) ? h + ':' + (24 - h) : h + ' heures de jeûne'); }
  function noonAfter(ms, days) { var d = new Date(ms); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + days); return d.getTime(); }

  /* ---------- תעניות ציבור לפי הלוח העברי של הדפדפן ---------- */
  var hebFmt = null;
  try { hebFmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long' }); } catch (e) {}
  function heb(ms) {
    var o = {};
    hebFmt.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = p.value; });
    return { d: parseInt(o.day, 10), m: o.month };
  }
  function fastName(ms) {
    if (!hebFmt) return '';
    var h = heb(ms), w = new Date(ms).getDay(), d = h.d, m = h.m;
    if (m === 'Tishri' && d === 10) return 'Yom Kippour';
    if (m === 'Tevet' && d === 10) return 'Jeûne de 10 Tevet';
    if (w !== 6) {
      if (m === 'Tishri' && d === 3) return 'Jeûne de Guedalia';
      if (m === 'Tamuz' && d === 17) return 'Jeûne du 17 Tammouz';
      if (m === 'Av' && d === 9) return 'Tisha B\'Av';
      if ((m === 'Adar' || m === 'Adar II') && d === 13) return 'Jeûne d\'Esther';
    }
    if (w === 0) {
      if (m === 'Tishri' && d === 4) return 'Jeûne de Guedalia (reporté)';
      if (m === 'Tamuz' && d === 18) return 'Jeûne du 17 Tammouz (reporté)';
      if (m === 'Av' && d === 10) return 'Tisha B\'Av (reporté)';
    }
    if (w === 4 && (m === 'Adar' || m === 'Adar II') && d === 11) return 'Jeûne d\'Esther (avancé)';
    return '';
  }

  /* ---------- רצף סלחני ---------- */
  function streak() {
    var done = {}, rest = {};
    st.history.forEach(function (r) {
      if (r.st === 'done') done[key(r.e)] = 1;
      if (r.st === 'unwell') rest[key(r.e)] = 1;
    });
    var n = 0, miss = 0, now = Date.now();
    for (var i = 0; i < 730; i++) {
      var t = noonAfter(now, -i), k = key(t);
      if (done[k]) { n++; miss = 0; continue; }
      if (i === 0 || rest[k] || st.rest[k] || (st.shabbat && (new Date(t).getDay() === 6 || fastName(t)))) continue;
      if (++miss > 1) break;
    }
    return n;
  }

  /* ---------- תצוגה ---------- */
  function isDemo() { return !st.gate && !st.history.length && !st.start; }

  function paintClock() {
    var now = Date.now(), elapsed = 0, target = st.hours, label, sub, extra = '';
    if (st.start) {
      elapsed = now - st.start; target = st.target;
      var end = st.start + target * H;
      if (elapsed >= target * H) {
        label = 'Objectif atteint';
        sub = 'Vous avez dépassé votre objectif de ' + dur(elapsed - target * H) + '. Vous pouvez manger et mettre fin au jeûne.';
        if (!announced) { announced = true; say('Vous avez atteint votre objectif de jeûne.'); }
      } else {
        label = 'Jeûne en cours';
        sub = 'Temps restant : ' + dur(end - now) + '. La fenêtre d\'alimentation s\'ouvre à ' + when(end) + '.';
      }
      if (elapsed >= MAX_H * H) extra = 'Plus de 24 heures se sont écoulées. Mettez fin au jeûne et mangez. Si vous avez simplement oublié le minuteur, corrigez l\'heure de fin ci-dessous.';
    } else if (isDemo()) {
      elapsed = 11.5 * H; target = 16;
      label = 'Exemple : un jeûne 16:8 à mi-parcours';
      sub = 'Dernier repas à 20 h 00, il est maintenant 7 h 30, et la fenêtre de repas s\'ouvre à 12 h 00. Démo uniquement.';
    } else {
      label = 'Dans la fenêtre d\'alimentation';
      var last = st.history[st.history.length - 1];
      sub = last ? 'Temps écoulé depuis la fin de votre dernier jeûne : ' + dur(now - last.e) + ' heures.' : 'Appuyez sur « J\'ai commencé à jeûner » après votre dernier repas.';
    }
    var pct = Math.min(100, elapsed / (target * H) * 100);
    $('tz-label').textContent = label;
    $('tz-time').textContent = dur(elapsed, !!st.start || isDemo());
    $('tz-of').textContent = 'Sur ' + target + ' heures';
    $('tz-sub').textContent = sub;
    $('tz-over').textContent = extra;
    $('tz-over').hidden = !extra;
    $('tz-fill').style.width = pct + '%';
    $('tz-bar').setAttribute('aria-valuenow', Math.round(pct));
  }

  function paintToday() {
    var now = Date.now(), t = fastName(now), note = '';
    if (t) note = 'Aujourd\'hui, c\'est ' + t + '. N\'ajoutez pas de jeûne intermittent en plus, et aujourd\'hui n\'interrompra pas votre série en mode Chabbat et jours de jeûne.';
    else if (fastName(noonAfter(now, 1))) note = 'Demain, c\'est ' + fastName(noonAfter(now, 1)) + '. Mieux vaut ne pas commencer un long jeûne aujourd\'hui, avant celui-ci.';
    else if (st.shabbat && (new Date(now).getDay() === 5 || new Date(now).getDay() === 6))
      note = 'Mode Chabbat : les repas de Chabbat passent avant le minuteur. Vous pourrez saisir les horaires après la sortie de Chabbat, et Chabbat n\'interrompt pas votre série.';
    var next = '';
    for (var i = 1; i < 200 && hebFmt; i++) {
      var d = noonAfter(now, i), n = fastName(d);
      if (n) { next = 'Prochain jour de jeûne au calendrier : ' + n + ', ' + new Date(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + '.'; break; }
    }
    $('tz-heb').textContent = (note ? note + ' ' : '') + next;
  }

  function paintHistory() {
    var demo = isDemo(), list = $('tz-hist');
    list.textContent = '';
    var rows = st.history.slice(-14).reverse();
    if (demo) {
      var base = new Date(); base.setHours(12, 0, 0, 0);
      rows = [1, 2, 3].map(function (i) {
        var e = base.getTime() - i * DAY, h = i === 2 ? 14.5 : 16;
        return { s: e - h * H, e: e, t: 16, st: i === 2 ? 'partial' : 'done', demo: true };
      });
    }
    rows.forEach(function (r) {
      var li = el('li');
      var mark = r.st === 'done' ? '✅ Terminé' : r.st === 'unwell' ? '🩺 Arrêté : je ne me sentais pas bien' : '◐ Partiel';
      li.appendChild(el('span', (r.demo ? 'Exemple · ' : '') + when(r.s) + ' à ' + hm(r.e) + ' · ' + dur(r.e - r.s) + ' sur ' + r.t + ' · ' + mark));
      if (!r.demo) {
        var b = el('button', '✕', 'tz-del');
        b.type = 'button';
        b.setAttribute('aria-label', 'Supprimer le jeûne du ' + when(r.s));
        b.addEventListener('click', function () {
          if (!window.confirm('Supprimer cette entrée ?')) return;
          st.history.splice(st.history.indexOf(r), 1); save(); paint();
        });
        li.appendChild(b);
      }
      list.appendChild(li);
    });
    if (!rows.length) list.appendChild(el('li', 'Aucun jeûne enregistré pour le moment.'));
    var done = st.history.filter(function (r) { return r.st === 'done'; }).length;
    $('tz-stats').textContent = demo ? 'Exemple : une série de 2 jours. Votre historique apparaîtra ici.'
      : 'Série : ' + streak() + ' jours · Jeûnes terminés : ' + done + ' sur ' + st.history.length;
  }

  function paintWeights() {
    var list = $('tz-wlist');
    list.textContent = '';
    st.weights.slice(-10).reverse().forEach(function (w) {
      var li = el('li');
      li.appendChild(el('span', w.d.split('-').reverse().join('.') + ' · ' + w.kg + ' kg'));
      var b = el('button', '✕', 'tz-del');
      b.type = 'button';
      b.setAttribute('aria-label', 'Supprimer la pesée du ' + w.d);
      b.addEventListener('click', function () { st.weights.splice(st.weights.indexOf(w), 1); save(); paintWeights(); });
      li.appendChild(b);
      list.appendChild(li);
    });
  }

  function paint() {
    var fixed = [12, 14, 16, 18].indexOf(st.hours) >= 0;
    Array.prototype.forEach.call(app.querySelectorAll('input[name="tz-plan"]'), function (r) {
      r.checked = r.value === (fixed ? String(st.hours) : 'custom');
    });
    $('tz-custom-wrap').hidden = fixed && !$('tz-plan-custom').checked;
    if (!fixed) $('tz-custom').value = st.hours;
    $('tz-gate').hidden = st.gate;
    $('tz-start').hidden = !st.gate || !!st.start;
    $('tz-end').hidden = !st.start;
    $('tz-unwell').hidden = !st.start;
    $('tz-cancel').hidden = !st.start;
    $('tz-when-wrap').hidden = !st.gate;
    $('tz-when-label').textContent = st.start ? 'Heure de fin, si ce n\'est pas maintenant' : 'Heure de début, si ce n\'est pas maintenant';
    $('tz-rest').hidden = !st.gate;
    $('tz-rest').textContent = st.rest[key(Date.now())] ? 'Annuler le jour de repos d\'aujourd\'hui' : 'Jour de congé / je suis malade aujourd\'hui';
    $('tz-shabbat').checked = st.shabbat;
    $('tz-water').textContent = (st.water[key(Date.now())] || 0) + ' tasses aujourd\'hui';
    paintClock(); paintToday(); paintHistory(); paintWeights(); paintEvent();
  }

  /* ---------- שער בטיחות ---------- */
  var risks = app.querySelectorAll('input[name="tz-risk"]');
  function gateState() {
    var any = Array.prototype.some.call(risks, function (c) { return c.checked; });
    $('tz-stop').hidden = !any;
    $('tz-pass').disabled = any || !$('tz-none').checked;
  }
  Array.prototype.forEach.call(risks, function (c) { c.addEventListener('change', gateState); });
  $('tz-none').addEventListener('change', gateState);
  $('tz-pass').addEventListener('click', function () {
    if ($('tz-pass').disabled) return;
    st.gate = true; save(); paint(); used('gate');
    say('Merci. Vous pouvez maintenant commencer un jeûne.');
    $('tz-start').focus();
  });

  /* ---------- תוכנית, התחלה וסיום ---------- */
  function setHours(h) {
    if (!(h >= 1 && h <= MAX_H)) { say('Vous pouvez choisir entre 1 et 24 heures.'); return; }
    st.hours = h;
    if (st.start) st.target = h;
    announced = false; save(); paint();
  }
  Array.prototype.forEach.call(app.querySelectorAll('input[name="tz-plan"]'), function (r) {
    r.addEventListener('change', function () {
      if (r.value === 'custom') { $('tz-custom-wrap').hidden = false; $('tz-custom').focus(); return; }
      setHours(Number(r.value)); $('tz-custom-wrap').hidden = true;
    });
  });
  $('tz-custom').addEventListener('change', function () {
    var h = Math.round(Number(this.value) * 2) / 2;
    if (h > MAX_H) { h = MAX_H; this.value = h; say('Le maximum ici est de 24 heures.'); }
    setHours(h);
  });
  function chosenTime() {
    var v = $('tz-when').value;
    if (!v) return Date.now();
    var t = new Date(v).getTime();
    return isNaN(t) ? Date.now() : t;
  }
  $('tz-start').addEventListener('click', function () {
    var t = chosenTime();
    if (t > Date.now() + 60000 || t < Date.now() - MAX_H * H) { say('L\'heure de début doit se situer dans les 24 dernières heures.'); return; }
    st.start = t; st.target = st.hours; announced = false; $('tz-when').value = '';
    save(); paint(); used('start');
    say('Le jeûne a commencé. Vous pouvez fermer la page : le temps est compté depuis l\'heure de début.');
    persist();
  });
  function finish(status) {
    var t = chosenTime();
    if (t <= st.start || t > Date.now() + 60000) { say('L\'heure de fin doit être après le début et ne pas être dans le futur.'); return false; }
    st.history.push({ s: st.start, e: t, t: st.target, st: status || (t - st.start >= st.target * H ? 'done' : 'partial') });
    st.start = null; $('tz-when').value = ''; save(); paint();
    return true;
  }
  $('tz-end').addEventListener('click', function () { if (finish()) { used('end'); say('Le jeûne a été enregistré dans votre historique.'); } });
  $('tz-unwell').addEventListener('click', function () {
    $('tz-when').value = '';
    if (finish('unwell')) { $('tz-help').hidden = false; $('tz-help').focus(); used('unwell'); }
  });
  $('tz-cancel').addEventListener('click', function () {
    if (!window.confirm('Annuler le jeûne en cours sans l\'enregistrer ?')) return;
    st.start = null; save(); paint();
  });
  $('tz-rest').addEventListener('click', function () {
    var k = key(Date.now());
    if (st.rest[k]) delete st.rest[k]; else st.rest[k] = 1;
    save(); paint(); used('rest');
    say(st.rest[k] ? 'Marqué comme jour de repos. Votre série n\'est pas affectée.' : 'Jour de repos annulé.');
  });
  $('tz-shabbat').addEventListener('change', function () { st.shabbat = this.checked; save(); paint(); used('shabbat'); });

  /* ---------- אירוע בערב ---------- */
  function eventPlan() {
    var v = $('tz-event').value;
    if (!/^\d\d:\d\d$/.test(v)) return null;
    var p = v.split(':'), d = new Date();
    d.setHours(Number(p[0]), Number(p[1]), 0, 0);
    if (Number(p[0]) < 5) d.setDate(d.getDate() + 1);
    var h = st.start ? st.target : st.hours;
    return { s: d.getTime(), e: d.getTime() + h * H, h: h };
  }
  function paintEvent() {
    var p = eventPlan();
    $('tz-event-out').textContent = p ? 'Finissez de manger à ' + when(p.s) + ', et le prochain jeûne (' + p.h + ' heures) se termine à ' + when(p.e) + '.'
      + (st.start && st.start + st.target * H > p.s ? ' Si vous mangez lors d\'un événement avant d\'atteindre votre objectif, le jeûne en cours sera enregistré comme partiel, et c\'est normal.' : '') : '';
    $('tz-event-ics').disabled = !p;
  }
  $('tz-event').addEventListener('input', function () { paintEvent(); });
  $('tz-event').addEventListener('change', function () { paintEvent(); used('event'); });

  /* ---------- קבצים ---------- */
  function download(name, type, body) {
    var a = document.createElement('a'), url = URL.createObjectURL(new Blob([body], { type: type }));
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }
  function stamp(ms) { return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  function ics(events) {
    var out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//tzom//HE'];
    events.forEach(function (ev, i) {
      out.push('BEGIN:VEVENT', 'UID:tzom-' + ev.t + '-' + i + '@hakelim.com', 'DTSTAMP:' + stamp(Date.now()),
        'DTSTART:' + stamp(ev.t), 'DTEND:' + stamp(ev.t + 600000), 'SUMMARY:' + ev.title,
        'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:' + ev.title, 'END:VALARM', 'END:VEVENT');
    });
    out.push('END:VCALENDAR');
    download('tzom-lesirugin.ics', 'text/calendar', out.join('\r\n') + '\r\n');
    used('ics');
    say('Le fichier de rappel a été téléchargé. Ouvrez-le et ajoutez-le à votre calendrier.');
  }
  $('tz-ics').addEventListener('click', function () {
    var s = st.start || Date.now(), e = s + (st.start ? st.target : st.hours) * H;
    var list = [{ t: e, title: 'Vous pouvez manger : fin du jeûne' }];
    if (!st.start) list.unshift({ t: s + 600000, title: 'Début du jeûne intermittent' });
    ics(list);
  });
  $('tz-event-ics').addEventListener('click', function () {
    var p = eventPlan();
    if (p) ics([{ t: p.s, title: 'Fin de la fenêtre d\'alimentation : début du jeûne' }, { t: p.e, title: 'Vous pouvez manger : fin du jeûne' }]);
  });

  $('tz-wplus').addEventListener('click', function () { water(1); });
  $('tz-wminus').addEventListener('click', function () { water(-1); });
  function water(d) {
    var k = key(Date.now());
    st.water[k] = Math.max(0, Math.min(40, (st.water[k] || 0) + d));
    save(); paint(); used('water');
  }
  $('tz-wadd').addEventListener('click', function () {
    var kg = Math.round(Number($('tz-kg').value) * 10) / 10;
    if (!(kg >= 30 && kg <= 300)) { say('Saisissez un poids en kg, entre 30 et 300.'); return; }
    var k = key(Date.now());
    st.weights = st.weights.filter(function (w) { return w.d !== k; });
    st.weights.push({ d: k, kg: kg });
    $('tz-kg').value = ''; save(); paintWeights(); used('weight'); say('Le poids est enregistré sur cet appareil.');
  });

  function persist() {
    try {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    } catch (e) {}
  }
  $('tz-export').addEventListener('click', function () {
    download('tzom-lesirugin-' + key(Date.now()) + '.json', 'application/json', JSON.stringify(st, null, 1));
    persist(); used('export'); say('Le fichier de sauvegarde a été téléchargé. Conservez-le en lieu sûr.');
  });
  $('tz-import').addEventListener('change', function () {
    var input = this, f = input.files && input.files[0];
    if (!f) return;
    if (f.size > 1000000) { say('Ce fichier est trop volumineux pour être une sauvegarde de cet outil.'); input.value = ''; return; }
    var rd = new FileReader();
    rd.onload = function () {
      var d;
      try { d = JSON.parse(rd.result); } catch (e) { d = null; }
      input.value = '';
      if (!d || d.v !== 1 || !Array.isArray(d.history)) { say('Ce fichier n\'est pas une sauvegarde de cet outil.'); return; }
      if (!window.confirm('Les données du fichier remplaceront celles enregistrées ici. Continuer ?')) return;
      var gate = st.gate;
      st = clean(d); st.gate = gate;  // שער הבטיחות לא עובר בקובץ
      save(); paint(); used('import'); say('Sauvegarde chargée.');
    };
    rd.readAsText(f);
  });
  $('tz-wipe').addEventListener('click', function () {
    if (!window.confirm('Supprimer toutes les données de jeûne de cet appareil ? Elles ne pourront pas être restaurées sans sauvegarde.')) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    st = blank();
    Array.prototype.forEach.call(risks, function (c) { c.checked = false; });
    $('tz-none').checked = false; gateState(); paint(); say('Données supprimées.');
  });

  /* ---------- דף סיכום לרופא ---------- */
  function table(head, rows) {
    var t = el('table'), tr = el('tr');
    head.forEach(function (h) { var th = el('th', h); th.scope = 'col'; tr.appendChild(th); });
    t.appendChild(tr);
    rows.forEach(function (r) { var line = el('tr'); r.forEach(function (c) { line.appendChild(el('td', String(c))); }); t.appendChild(line); });
    return t;
  }
  $('tz-print-btn').addEventListener('click', function () {
    if (!st.history.length && !st.weights.length) { say('Aucune donnée à résumer pour l\'instant. Commencez un jeûne ou ajoutez une pesée.'); return; }
    var old = $('tz-print');
    if (old) old.remove();
    var box = el('div'); box.id = 'tz-print';
    var from = Date.now() - 30 * DAY;
    box.appendChild(el('h2', 'Jeûne intermittent – résumé des 30 derniers jours'));
    box.appendChild(el('p', 'Généré le ' + new Date().toLocaleDateString('fr-FR') + ' sur cet appareil uniquement, à partir de données saisies manuellement. Ce n\'est pas un document médical.'));
    box.appendChild(table(['Début', 'Fin', 'Heures de jeûne', 'Objectif', 'Mode'], st.history.filter(function (r) { return r.e >= from; }).map(function (r) {
      return [when(r.s), when(r.e), dur(r.e - r.s), r.t, r.st === 'done' ? 'Terminé' : r.st === 'unwell' ? 'Arrêté – malaise' : 'Partiel'];
    })));
    var w = Object.keys(st.water).filter(function (d) { return d >= key(from); }).sort();
    if (w.length) box.appendChild(table(['Date', 'Verres d\'eau'], w.map(function (d) { return [d.split('-').reverse().join('.'), st.water[d]]; })));
    var kg = st.weights.filter(function (x) { return x.d >= key(from); });
    if (kg.length) box.appendChild(table(['Date', 'Poids (kg)'], kg.map(function (x) { return [x.d.split('-').reverse().join('.'), x.kg]; })));
    box.appendChild(el('p', 'Questions pour le médecin ou le diététicien : ______________________________________'));
    document.body.appendChild(box);
    document.body.classList.add('tz-printing');
    used('print');
    window.print();
  });
  window.addEventListener('afterprint', function () {
    document.body.classList.remove('tz-printing');
    var p = $('tz-print'); if (p) p.remove();
  });

  load();
  gateState();
  paint();
  if (!canSave) say('Le navigateur bloque l\'enregistrement. Le minuteur ne fonctionnera que tant que la page reste ouverte.');
  setInterval(paintClock, 1000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) paint(); });
  window.addEventListener('storage', function (e) { if (e.key === KEY) { st = blank(); load(); paint(); } });
})();
