// מחשבון פיצוי על טיסה (/kelim/mismach/pitzui-tisa/) – זכאות, סכום ומכתב דרישה, למנוע assets/mismach.js.
// חוק שירותי תעופה (פיצוי וסיוע בשל ביטול טיסה או שינוי בתנאיה), תשע"ב-2012; תקנה אירופית 261/2004.
// נבדק 26.12.2026 (נבו, ספר החוקים, EUR-Lex). הסכומים מתעדכנים – לעדכן כאן בלבד. לא ייעוץ משפטי.
(function () {
  'use strict';
  var AMOUNT = { 1: 1530, 2: 2450, 3: 3670 };   // ₪ לנוסע, 2026
  var EUR = { 1: 250, 2: 400, 3: 600 };
  // [שם, קוד, רוחב, אורך, באיחוד האירופי (כולל איסלנד, נורווגיה, שווייץ)]
  var AP = [
    ['Tel-Aviv', 'TLV', 32.01, 34.87, 0], ['Eilat (Ramon)', 'ETM', 29.73, 35.01, 0],
    ['Athènes', 'ATH', 37.94, 23.94, 1], ['Amsterdam', 'AMS', 52.31, 4.76, 1], ['Istanbul', 'IST', 41.26, 28.74, 0],
    ['Budapest', 'BUD', 47.44, 19.26, 1], ['Bucarest', 'OTP', 44.57, 26.09, 1], ['Berlin', 'BER', 52.37, 13.50, 1],
    ['Barcelone', 'BCN', 41.30, 2.08, 1], ['Batoumi', 'BUS', 41.61, 41.60, 0], ['Bangkok', 'BKK', 13.69, 100.75, 0],
    ['Bruxelles', 'BRU', 50.90, 4.48, 1], ['Dubaï', 'DXB', 25.25, 55.36, 0], ['Vienne', 'VIE', 48.11, 16.57, 1],
    ['Varna', 'VAR', 43.23, 27.83, 1], ['Varsovie', 'WAW', 52.17, 20.97, 1], ['Venise', 'VCE', 45.51, 12.35, 1],
    ['Zanzibar', 'ZNZ', -6.22, 39.22, 0], ['Genève', 'GVA', 46.24, 6.11, 1], ['Tokyo', 'NRT', 35.77, 140.39, 0],
    ['Tbilissi', 'TBS', 41.67, 44.95, 0], ['Lisbonne', 'LIS', 38.77, -9.13, 1], ['Londres', 'LHR', 51.47, -0.45, 0],
    ['Larnaca', 'LCA', 34.88, 33.62, 1], ['Madrid', 'MAD', 40.47, -3.56, 1], ['Milan', 'MXP', 45.63, 8.72, 1],
    ['Munich', 'MUC', 48.35, 11.79, 1], ['Moscou', 'SVO', 55.97, 37.41, 0], ['New York', 'JFK', 40.64, -73.78, 0],
    ['Newark', 'EWR', 40.69, -74.17, 0], ['Miami', 'MIA', 25.79, -80.29, 0], ['Los Angeles', 'LAX', 33.94, -118.41, 0],
    ['Toronto', 'YYZ', 43.68, -79.63, 0], ['Sofia', 'SOF', 42.70, 23.41, 1], ['Paphos', 'PFO', 34.72, 32.49, 1],
    ['Prague', 'PRG', 50.10, 14.26, 1], ['Paris', 'CDG', 49.01, 2.55, 1], ['Francfort', 'FRA', 50.03, 8.57, 1],
    ['Podgorica', 'TGD', 42.36, 19.25, 0], ['Cracovie', 'KRK', 50.08, 19.79, 1], ['Rhodes', 'RHO', 36.41, 28.09, 1],
    ['Rome', 'FCO', 41.80, 12.25, 1], ['Crète (Héraklion)', 'HER', 35.34, 25.18, 1], ['Thessalonique', 'SKG', 40.52, 22.97, 1],
    ['Zurich', 'ZRH', 47.46, 8.55, 1], ['Chisinau', 'RMO', 46.93, 28.93, 0], ['Koh Samui', 'USM', 9.55, 100.06, 0],
    ['Hong Kong', 'HKG', 22.31, 113.91, 0], ['Delhi', 'DEL', 28.56, 77.10, 0], ['Addis-Abeba', 'ADD', 8.98, 38.80, 0],
    ['Naples', 'NAP', 40.88, 14.29, 1], ['Marseille', 'MRS', 43.44, 5.22, 1], ['Copenhague', 'CPH', 55.62, 12.66, 1]
  ];
  var WAR = [['2023-10-07', '2023-11-30'], ['2024-04-12', '2024-04-18'], ['2024-08-03', '2024-08-08'], ['2024-10-01', '2024-10-05']];
  var WAR3 = ['2023-12-01', '2024-02-29'];   // אין פיצוי אם ההודעה ניתנה 3 ימים מראש או יותר
  var $ = function (id) { return document.getElementById(id); };
  var f = $('md-form');
  if (!f) return;
  var from = f.elements.from, to = f.elements.to;
  AP.forEach(function (a, i) {
    from.add(new Option(a[0] + ' (' + a[1] + ')', i)); to.add(new Option(a[0] + ' (' + a[1] + ')', i));
  });
  from.value = '0'; to.value = '23';

  function km(a, b) {
    var r = Math.PI / 180, x = Math.sin((b[2] - a[2]) * r / 2), y = Math.sin((b[3] - a[3]) * r / 2);
    var h = x * x + Math.cos(a[2] * r) * Math.cos(b[2] * r) * y * y;
    return Math.round(12742 * Math.asin(Math.sqrt(h)));
  }
  function num(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }
  function money(n) { return Math.round(n).toLocaleString('fr-FR'); }
  function pd(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function fmt(d) { return d ? d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() : ''; }

  // מחזיר את כל מה שנגזר מהשאלון
  function calc(v) {
    var A = AP[+v.from] || AP[0], B = AP[+v.to] || AP[23];
    var d = km(A, B), band = d <= 2000 ? 1 : d <= 4500 ? 2 : 3;
    var kind = v.kind || 'delay', h = num(v.hours), notice = num(v.notice), alt = v.alt === 'yes';
    var arr = num(v.arr), early = num(v.early);
    var pax = Math.max(1, Math.min(20, Math.round(num(v.pax) || 1)));
    var comp = false, half = false, rights = [], why = [], warn = [];
    var assist = 'Services d\'assistance : restauration et boissons, deux appels téléphoniques et un e-mail ou une télécopie, et un hôtel avec transport lorsqu\'une nuit sur place est nécessaire';
    if (kind === 'delay') {
      if (h >= 2) rights.push(assist);
      if (h >= 5) rights.push('Le choix entre un remboursement intégral et un billet de vol alternatif');
      if (h >= 8) { comp = true; why.push('Un retard de 8 heures ou plus est juridiquement considéré comme une annulation de vol'); }
      else if (h >= 2) why.push('Pour un retard allant jusqu\'à 8 heures, il n\'existe pas d\'indemnisation financière fixe, mais vous avez d\'autres droits');
      else why.push('Un retard de moins de deux heures n\'ouvre aucun droit en vertu de la loi');
    } else if (kind === 'cancel') {
      rights.push(assist, 'Le choix entre un remboursement intégral et un billet de vol alternatif');
      comp = true;
      if (notice >= 14) { comp = false; why.push('Vous avez été prévenu 14 jours ou plus à l\'avance – aucune indemnisation financière'); }
      else if (alt && notice >= 7 && early <= 2 && arr <= 4) { comp = false; why.push('Préavis de 7 à 14 jours, avec un vol alternatif qui part jusqu\'à deux heures plus tôt et arrive jusqu\'à 4 heures plus tard – aucune indemnisation'); }
      else if (alt && notice < 7 && early <= 1 && arr <= 2) { comp = false; why.push('Préavis de moins de 7 jours, avec un vol alternatif qui part jusqu\'à une heure plus tôt et arrive jusqu\'à deux heures plus tard – aucune indemnisation'); }
      else why.push('Annulation avec un préavis de moins de 14 jours');
      if (comp && alt && arr <= [0, 2, 3, 4][band]) { half = true; why.push('Le vol alternatif est arrivé avec un retard de no plus de ' + [0, 2, 3, 4][band] + ' heures – l\'indemnisation peut être réduite de 50 %'); }
    } else if (kind === 'advance') {
      if (early >= 5) rights.push('Le choix entre un remboursement intégral et un billet de vol alternatif');
      if (early > 8) { comp = true; why.push('Avancer un vol de plus de 8 heures ouvre également droit à une indemnisation'); }
      else why.push(early >= 5 ? 'Avancer un vol de 5 à 8 heures ouvre droit à un remboursement ou à un vol alternatif, sans indemnisation' : 'Avancer un vol de moins de 5 heures n\'ouvre aucun droit en vertu de la loi');
    } else {
      rights.push(assist, 'Le choix entre un remboursement intégral et un billet de vol alternatif');
      comp = true; why.push('Refus d\'embarquement (par exemple, en raison d\'une surréservation) ouvre droit à une indemnisation');
    }
    var date = v.date || '', cancelLike = kind === 'cancel' || kind === 'advance';
    if (comp && cancelLike && date) {
      var hit = WAR.some(function (r) { return date >= r[0] && date <= r[1]; });
      if (hit) { comp = false; why.push('À cette date, la loi a supprimé l\'indemnisation financière en raison de la guerre (le remboursement ou le vol alternatif reste applicable)'); }
      else if (date >= WAR3[0] && date <= WAR3[1] && notice >= 3) { comp = false; why.push('Entre le 1er décembre 2023 et le 29 février 2024, il n\'y a pas d\'indemnisation si le préavis a été donné 3 jours ou plus à l\'avance'); }
    }
    var kelavi = date >= '2025-06-13' && date <= '2025-06-24';
    if (kelavi) warn.push('Aux dates de l\'opération Am Kelavi (Lion qui se lève), il peut ne pas y avoir d\'indemnisation financière : les compagnies aériennes ont demandé une exemption rétroactive, et la question a été portée devant la Haute Cour de justice. Vérifiez la situation actuelle avant de demander une indemnisation.');
    if (v.security) warn.push('Annulation due à des combats ou à la fermeture de l\'espace aérien (par exemple, l\'opération Am Kelavi (Lion qui se lève) en juin 2025 ou l\'opération Lion rugissant en 2026) : la compagnie invoquera probablement des circonstances exceptionnelles, et les tribunaux tranchent au cas par cas. Vous avez de toute façon droit à un remboursement ou à un vol alternatif.');
    if (v.special) warn.push('La compagnie invoque des circonstances exceptionnelles : elle doit prouver qu\'elles échappaient à son contrôle et qu\'elle ne pouvait pas empêcher l\'annulation. Une simple panne technique ne suffit généralement pas – demandez des précisions par écrit.');
    if (v.free) { comp = false; rights = []; why = ['Billet gratuit ou tarif non proposé au public – la loi ne s\'applique pas (les billets de fidélité sont couverts)']; }
    var each = comp ? AMOUNT[band] * (half ? 0.5 : 1) : 0;
    // אירופה: יציאה מנמל באיחוד, או נחיתה באיחוד בחברה אירופית
    var euOn = !v.free && (A[4] === 1 || (B[4] === 1 && !!v.eucarrier));
    var eb = d <= 1500 ? 1 : (d <= 3500 || (A[4] && B[4])) ? 2 : 3, euEach = 0;
    if (euOn && !v.special && !v.security) {
      if (kind === 'denied') euEach = EUR[eb];
      else if (kind === 'cancel' && notice < 14 && !(alt && notice >= 7 && early <= 2 && arr < 4) && !(alt && notice < 7 && early <= 1 && arr < 2)) euEach = EUR[eb] * (alt && arr <= [0, 2, 3, 4][eb] ? 0.5 : 1);
      else if (kind === 'delay') { var lh = num(v.arrdelay) || h; if (lh >= 3) euEach = EUR[eb] * (eb === 3 && lh < 4 ? 0.5 : 1); }
    }
    var dd = pd(date), limit = dd ? new Date(dd.getFullYear() + 4, dd.getMonth(), dd.getDate()) : null;
    return { A: A, B: B, km: d, band: band, comp: comp, half: half, each: each, total: each * pax, pax: pax, rights: rights, why: why, warn: warn, euOn: euOn, euEach: euEach, limit: limit, kind: kind };
  }

  var WHAT = { delay: 'Retard de vol', cancel: 'Annulation de vol', advance: 'Vol avancé', denied: 'Refus d\'embarquement' };
  var WHAT_EN = { delay: 'delay', cancel: 'cancellation', advance: 'early rescheduling', denied: 'denied boarding' };

  function result(r) {
    var box = $('pt-res');
    if (!box) return;
    var h = '<p class="pt-big">' + (r.total ? '₪' + money(r.total) : r.rights.length ? 'Aucune indemnisation financière, mais vous avez des droits' : 'Apparemment non éligible') + '</p>';
    if (r.total) h += '<p class="pt-sub">Selon ce que vous avez saisi : ₪' + money(r.each) + ' par passager × ' + r.pax + (r.half ? ' (après une réduction de 50 %)' : '') + '</p>';
    h += '<p class="pt-sub">Distance : ' + money(r.km) + ' km à vol d\'oiseau (' + r.A[0] + ' ← ' + r.B[0] + ')</p><ul>';
    r.why.concat(r.rights.map(function (x) { return '✔ ' + x; })).forEach(function (x) { h += '<li>' + x + '</li>'; });
    h += '</ul>';
    if (r.total) h += '<p class="pt-keep">Envoi par vous-même : vous gardez tout, ₪' + money(r.total) + '. Via une société de réclamation avec des honoraires de 25 % + TVA : environ ₪' + money(r.total * (1 - 0.25 * 1.18)) + '. Avec 35 % : environ ₪' + money(r.total * 0.65) + '.</p>';
    if (r.euOn) h += '<p class="pt-eu">🇪🇺 <b>Le droit européen (EU261) peut également s\'appliquer.</b> ' + (r.euEach ? 'En vertu de celui-ci, apparemment : ' + money(r.euEach) + ' euros par passager, ' + money(r.euEach * r.pax) + ' euros au total. ' : 'D\'après les détails, il n\'y a pas d\'indemnisation financière en vertu de ce droit. ') + 'Vous ne pouvez pas être indemnisé deux fois pour le même vol : choisissez la voie la plus avantageuse.</p>';
    if (r.limit) h += '<p class="pt-sub">Dernière date pour déposer une réclamation selon le droit israélien (4 ans) : ' + fmt(r.limit) + (r.limit < new Date() ? ' – dépassée' : '') + '</p>';
    r.warn.forEach(function (x) { h += '<p class="pt-warn">⚠️ ' + x + '</p>'; });
    box.innerHTML = h;
  }

  window.MD_TPL = {
    tool: 'mismach_pitzui_tisa', file: 'Demande d\'indemnisation pour vol',
    build: function (v) {
      var r = calc(v); result(r);
      var B = [], W = [];
      var names = v.or('name'), air = v.or('airline'), flight = v.or('flight'), date = fmt(pd(v.date)) || '_______';
      if (v.en) {
        var eur = r.euEach ? 'EUR ' + r.euEach + ' per passenger under Regulation (EC) 261/2004' : 'ILS ' + money(r.each) + ' per passenger under the Israeli Aviation Services Law, 2012';
        B.push({ p: 'To: ' + air + ', Customer Relations' });
        B.push({ p: 'From: ' + names });
        B.push({ p: 'Re: Flight ' + flight + ', ' + date + ', ' + r.A[1] + ' to ' + r.B[1] + ' – ' + WHAT_EN[r.kind] + (v.ref ? ', booking ' + v.ref : '') });
        B.push({ p: 'I held a confirmed reservation on the flight above, which was affected by ' + WHAT_EN[r.kind] + '.' });
        if (r.each || r.euEach) B.push({ p: 'I request compensation of ' + eur + ', for ' + r.pax + ' passenger(s).' });
        B.push({ p: 'I also request reimbursement of any reasonable expenses caused by the disruption (receipts available), and a written explanation of the cause.' });
        B.push({ p: 'Please reply and pay within ' + (r.euEach ? '30' : '45') + ' days. If I receive no satisfactory answer I will consider further action before the competent authority or court.' });
        B.push({ p: 'Sincerely,' }); B.push({ p: names });
      } else {
        B.push({ p: 'Date : ' + fmt(new Date()) });
        B.push({ p: 'À : ' + air + ', Service client' });
        B.push({ p: 'De : ' + names + (v.pid ? ', n° d\'identité ' + v.pid : '') });
        B.push({ p: 'Objet : ' + (v.second ? 'Rappel avant le dépôt d\'une réclamation – ' : 'Demande d\'indemnisation et de droits des passagers – ') + WHAT[r.kind] + ', vol ' + flight + ' le ' + date + (v.ref ? ', réservation ' + v.ref : ''), c: false });
        B.push({ p: 'J\'avais une réservation confirmée sur le vol ' + flight + ' de ' + r.A[0] + ' à ' + r.B[0] + ' le ' + date + '. ' + { delay: 'Le vol a décollé avec un retard d\'environ ' + num(v.hours) + ' heures.', cancel: 'Le vol a été annulé' + (num(v.notice) ? ', et j\'ai été informé ' + num(v.notice) + ' jours avant la date prévue.' : ', sans préavis.'), advance: 'Le vol a été avancé d\'environ ' + num(v.early) + ' heures.', denied: 'Je n\'ai pas été autorisé à embarquer dans le vol.' }[r.kind] });
        var log = readLog();
        if (v.withlog && log.length) { B.push({ h: 'Déroulement des faits, dans l\'ordre' }); log.forEach(function (x) { B.push({ sub: x.t + ' – ' + x.n }); }); }
        B.push({ p: 'En vertu de la loi israélienne sur les services aériens (indemnisation et assistance en cas d\'annulation de vol ou de modification des conditions), 5772-2012, je demande :' });
        if (r.total) B.push({ n: 'Une indemnisation financière de ₪' + money(r.each) + ' par passager, ₪' + money(r.total) + ' pour ' + r.pax + ' passagers.' });
        r.rights.forEach(function (x) { B.push({ n: x + ' (ou le remboursement des frais que j\'ai avancés à leur place, sur justificatifs).' }); });
        B.push({ n: 'Une explication écrite de la raison de la modification du vol.' });
        if (v.second) B.push({ p: 'Je vous ai déjà contacté et je n\'ai pas reçu de réponse complète. Si je ne reçois pas le paiement dans un délai de 14 jours, j\'envisagerai de déposer une réclamation, y compris une demande de dommages-intérêts punitifs au titre de l\'article 11 de la loi.' });
        else B.push({ p: 'En vertu de la loi, l\'indemnisation doit être versée dans les 45 jours suivant la demande écrite. Merci de confirmer la réception de cette lettre.' });
        B.push({ p: 'Cordialement,' }); B.push({ p: names + (v.phone ? ', ' + v.phone : '') });
      }
      if (!r.total && !r.euEach) W.push('D\'après ce que vous avez saisi, il ne semble pas y avoir d\'indemnisation financière. La lettre réclame néanmoins vos autres droits – vérifiez qu\'elle vous convient.');
      W.push('Cette lettre est votre propre brouillon et ne constitue pas un avis juridique. Conservez vos cartes d\'embarquement, messages et justificatifs.');
      return { title: v.en ? 'Flight compensation claim' : (v.second ? 'Rappel avant une réclamation' : 'Demande d\'indemnisation pour vol'), blocks: B, warn: W };
    }
  };

  // ---------- מצב שדה תעופה: שעון איחור ויומן ראיות (נשמר במכשיר בלבד) ----------
  var KEY = 'hk-pitzui-tisa';
  function store() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function readLog() { return store().log || []; }
  function paintLog() {
    var ul = $('pt-log'); if (!ul) return;
    ul.textContent = '';
    readLog().forEach(function (x, i) {
      var li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('button');
      s.textContent = x.t + ' – ' + x.n; b.type = 'button'; b.textContent = 'Supprimer'; b.className = 'pt-del';
      b.setAttribute('aria-label', 'Supprimer la ligne ' + x.t);
      b.onclick = function () { var o = store(); o.log.splice(i, 1); save(o); paintLog(); if (window.mdRender) window.mdRender(); };
      li.appendChild(s); li.appendChild(b); ul.appendChild(li);
    });
  }
  function tick() {
    var el = $('pt-clock'), start = $('pt-sched'); if (!el || !start) return;
    var t = start.value ? new Date(start.value) : null;
    if (!t || isNaN(t)) { el.textContent = 'Indiquez l\'heure de décollage prévue du vol, et le compteur démarrera.'; return; }
    var ms = Date.now() - t.getTime();
    if (ms < 0) { el.textContent = 'Le vol n\'était pas encore censé décoller.'; return; }
    var h = Math.floor(ms / 36e5), m = Math.floor(ms / 6e4) % 60;
    el.textContent = 'Retard : ' + h + ' heures et ' + m + ' minutes. ' + (h >= 8 ? '8 heures se sont écoulées : cela compte comme une annulation, et une indemnisation semble également due.' : h >= 5 ? '5 heures se sont écoulées : vous pouvez demander un remboursement ou un vol alternatif.' : h >= 2 ? '2 heures se sont écoulées : demandez au comptoir de la nourriture, des boissons et des services de communication.' : 'Un autre ' + (120 - Math.floor(ms / 6e4)) + ' minutes avant le début de vos droits.');
  }
  var sc = $('pt-sched');
  if (sc) { sc.value = store().sched || ''; sc.addEventListener('input', function () { var o = store(); o.sched = sc.value; save(o); tick(); }); }
  var add = $('pt-add');
  if (add) add.addEventListener('click', function () {
    var i = $('pt-note'), n = i.value.trim(); if (!n) { i.focus(); return; }
    var o = store(), d = new Date();
    o.log = (o.log || []).concat({ t: fmt(d) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2), n: n });
    save(o); i.value = ''; paintLog(); if (window.mdRender) window.mdRender();
    if (window.toolUsed) window.toolUsed('pitzui_tisa', { how: 'add' });
  });
  var ics = $('pt-ics');
  if (ics) ics.addEventListener('click', function () {
    var d = new Date(Date.now() + 45 * 864e5), p = function (n) { return ('0' + n).slice(-2); };
    var day = '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate());
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//pitzui-tisa//HE', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@hakelim.com', 'DTSTAMP:' + day + 'T090000', 'DTSTART;VALUE=DATE:' + day, 'SUMMARY:Indemnisation vol – 45 jours écoulés, vérifiez le paiement et envoyez un rappel', 'DESCRIPTION:https://hakelim.com/kelim/mismach/pitzui-tisa/', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'tizkoret-tisa.ics';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 3000);
    if (window.toolUsed) window.toolUsed('pitzui_tisa', { how: 'ics' });
  });
  function toggles() {
    var k = f.elements.kind.value;
    [].forEach.call(f.querySelectorAll('[data-k]'), function (el) { el.hidden = el.getAttribute('data-k').split(' ').indexOf(k) < 0; });
  }
  f.addEventListener('change', toggles); toggles(); paintLog(); tick(); setInterval(tick, 30000);
})();
