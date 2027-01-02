// Calculateur de grossesse (version francaise de herayon.js).
// Formules : dernieres regles + 280 + (cycle - 28) ; transfert J5 + 261, J3 + 263 (ACOG 700).
(function () {
  'use strict';
  var KEY = 'hr1', DAY = 864e5;
  function D(y, m, d) { return new Date(y, m, d, 12); }
  function parse(v) { var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return p ? D(+p[1], p[2] - 1, +p[3]) : null; }
  function add(d, n) { return D(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function diff(a, b) { return Math.round((b - a) / DAY); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function g(d) { return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); }
  function today() { var t = new Date(); return D(t.getFullYear(), t.getMonth(), t.getDate()); }
  var WD = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

  // date hebraique (calendrier hebreu du navigateur, noms de mois en francais)
  var fmt; try { fmt = new Intl.DateTimeFormat('fr-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) {}
  function heb(d) { return fmt ? fmt.format(d).replace(/^1 /, '1er ').replace(/\s*A\.\s*M\.$/, '') : ''; }

  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  // dernieres regles effectives : terme = elles + 280
  function base(st) {
    var d = parse(st.d); if (!d) return null;
    if (st.m === 'edd') return add(d, -280);
    if (st.m === 'ivf') return add(d, (+st.e === 3 ? 263 : 261) - 280);
    var c = +st.c || 28; return add(d, c - 28);
  }
  function tri(w) { return w < 13 ? 'premier trimestre' : w < 28 ? 'deuxième trimestre' : 'troisième trimestre'; }
  function wd(w, d) { return w + (d ? '+' + d : ''); }

  var form = document.getElementById('hr-form');
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  var mode = 'lmp';
  var LBL = { lmp: 'Premier jour des dernières règles', edd: 'Date d\'accouchement prévue donnée par le médecin', ivf: 'Date du transfert d\'embryon' };
  function setMode(m) {
    mode = m;
    [].forEach.call($('hr-mode').querySelectorAll('button'), function (b) { b.setAttribute('aria-selected', b.getAttribute('data-m') === m ? 'true' : 'false'); });
    $('hr-date-l').textContent = LBL[m];
    [].forEach.call(form.querySelectorAll('[data-for]'), function (el) { el.hidden = el.getAttribute('data-for') !== m; });
  }
  $('hr-mode').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setMode(b.getAttribute('data-m')); });

  var MILES = [
    ['Clarté nucale et dépistage du premier trimestre', 77, 97],
    ['Fin du premier trimestre', 91],
    ['Échographie morphologique précoce', 84, 118],
    ['Triple test', 112, 139],
    ['Échographie morphologique tardive', 140, 174],
    ['Test de charge en glucose', 168, 202],
    ['Début du troisième trimestre', 196],
    ['Prélèvement du streptocoque B (GBS)', 252, 265],
    ['Semaine 37 : à partir d\'ici, la naissance est à terme', 259],
    ['Date d\'accouchement prévue (semaine 40)', 280],
    ['Semaine 42 : l\'équipe médicale vous parlera de la suite', 294]
  ];
  MILES.sort(function (a, b) { return a[1] - b[1]; });

  // ---- agenda : rappel de prise de rendez-vous 21 jours avant, puis la periode ; preparatifs
  var BOOK = 21;
  var TESTS = [
    ['Clarté nucale et dépistage du premier trimestre', 77, 97],
    ['Échographie morphologique précoce', 84, 118],
    ['Triple test', 112, 139],
    ['Échographie morphologique tardive', 140, 174],
    ['Test de charge en glucose', 168, 202],
    ['Prélèvement du streptocoque B (GBS)', 252, 265]
  ];
  var PREP = [
    ['Demander au médecin pour les compléments et vos traitements habituels', 42, 'Pendant la grossesse, le ministère israélien de la Santé recommande des compléments comme l\'acide folique, le fer, la vitamine D et l\'iode : la dose et ce qui vous convient sont décidés par le médecin. N\'arrêtez jamais seule un traitement habituel.'],
    ['Choisir la maternité', 182, 'Mieux vaut choisir tôt : vérifiez la distance depuis la maison et, sur le site de l\'hôpital, comment s\'inscrire à la visite de la salle de naissance.'],
    ['S\'inscrire à la visite de la salle de naissance', 210, 'Certaines maternités demandent de s\'inscrire environ 6 à 8 semaines avant l\'accouchement. Les visites sont généralement gratuites.'],
    ['Acheter un siège auto et l\'installer dans la voiture', 224, 'Jusqu\'à un an, un bébé voyage uniquement dans un siège dos à la route, et la maternité ne laisse pas sortir un bébé sans siège. Installez-le à l\'avance selon la notice du fabricant.'],
    ['Préparer la valise de maternité', 238, 'Les cartes d\'identité des deux parents, la carte de la caisse maladie, la carte de suivi de grossesse et le classeur des examens, et des vêtements pour la sortie du bébé.']
  ];
  function events(L, t) {
    var out = [];
    function put(title, a, b, d) { if (diff(b || a, t) <= 0) out.push({ t: title, a: diff(a, t) > 0 ? t : a, b: b || a, d: d }); }
    TESTS.forEach(function (x) {
      var a = add(L, x[1]), b = add(L, x[2]);
      put('Demander l\'ordonnance et prendre rendez-vous : ' + x[0], add(a, -BOOK), null, 'L\'examen se fait entre le ' + g(a) + ' et le ' + g(b) + '. Demandez l\'ordonnance au médecin et prenez rendez-vous au lieu et à l\'heure qui vous conviennent.');
      put(x[0] + ' : la bonne période', a, b, 'La date exacte de l\'examen se fixe avec le médecin ou l\'infirmière.');
    });
    PREP.forEach(function (x) { put(x[0], add(L, x[1]), null, x[2]); });
    put('Date d\'accouchement prévue : mazal tov !', add(L, 280), null, 'La plupart des naissances ont lieu entre la semaine 37 et la semaine 42.');
    out.sort(function (x, y) { return x.a - y.a; });
    return out;
  }
  function ymd(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function gcal(e) {
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.t)
      + '&dates=' + ymd(e.a) + '/' + ymd(add(e.b, 1)) + '&details=' + encodeURIComponent(e.d + '\nCalcul grossesse : https://hakelim.com/kelim/herayon/fr/');
  }
  function esc(x) { return String(x).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
  function ics(ev) {
    var now = new Date(), st = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + 'T' + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + '00Z';
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//herayon//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    ev.forEach(function (e, i) {
      L.push('BEGIN:VEVENT', 'UID:hr-' + ymd(e.a) + '-' + i + '-' + now.getTime() + '@hakelim.com', 'DTSTAMP:' + st,
        'DTSTART;VALUE=DATE:' + ymd(e.a), 'DTEND;VALUE=DATE:' + ymd(add(e.b, 1)),
        'SUMMARY:' + esc(e.t), 'DESCRIPTION:' + esc(e.d + '\nCalcul grossesse : https://hakelim.com/kelim/herayon/fr/'), 'TRANSP:TRANSPARENT',
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(e.t), 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.join('\r\n') + '\r\n';
  }

  function render(st) {
    var L = base(st), err = $('hr-err'), res = $('hr-res');
    err.textContent = '';
    if (!L) { err.textContent = 'Choisissez une date.'; res.hidden = true; return; }
    if (st.m === 'lmp' && (+st.c < 21 || +st.c > 40)) { err.textContent = 'La durée du cycle doit être comprise entre 21 et 40 jours.'; res.hidden = true; return; }
    var t = today(), ga = diff(L, t), edd = add(L, 280);
    if (st.m !== 'edd' && parse(st.d) > t) { err.textContent = 'La date choisie n\'est pas encore arrivée. Vérifiez-la.'; res.hidden = true; return; }
    if (ga > 300) { err.textContent = 'D\'après cette date, la grossesse est déjà terminée. Vérifiez la date.'; res.hidden = true; return; }
    var w = Math.floor(ga / 7), d = ga % 7, h = [];
    h.push('<div class="hr-big"><span class="lbl">Date d\'accouchement prévue</span><strong>' + g(edd) + '</strong><span class="hd">' + WD[edd.getDay()] + ' · ' + heb(edd) + '</span></div>');
    if (ga >= 0) {
      var pct = Math.min(100, Math.round(ga / 280 * 100)), r = 280 - ga;
      h.push('<p class="hr-now">Vous êtes à la semaine <b>' + w + '</b>' + (d === 1 ? ' et 1 jour' : d ? ' et <b>' + d + '</b> jours' : '') + ' · ' + tri(w) + '</p>');
      h.push('<div class="hr-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>');
      h.push('<p class="hr-left">' + (r > 0 ? 'Encore environ ' + Math.floor(r / 7) + ' semaines' + (r % 7 === 1 ? ' et 1 jour' : r % 7 ? ' et ' + (r % 7) + ' jours' : '') + ' avant la date prévue.' : r === 0 ? 'C\'est aujourd\'hui la date prévue. Mazal tov !' : (-r) + ' jours ont passé depuis la date prévue. L\'équipe médicale vous suit de près.') + '</p>');
    } else {
      h.push('<p class="hr-now">D\'après le calcul, la grossesse commencera dans ' + (-ga) + ' jours.</p>');
    }
    var wk = Math.max(4, Math.min(42, w));
    h.push('<a class="hr-week" href="/kelim/herayon/shavua-' + wk + '/"><span class="lbl">Votre semaine</span><b>Semaine ' + wk + ' de grossesse</b><span>' + (w < 4 ? 'Les pages hebdomadaires commencent à la semaine 4 : voici la première' : 'Le bébé, vos sensations, un conseil, un mot gentil et une pensée de Torah') + ' (en hébreu) →</span></a>');
    h.push('<h3 class="hr-h3">Les dates importantes</h3><ul class="hr-miles">');
    MILES.forEach(function (m) {
      var a = add(L, m[1]), b = m[2] ? add(L, m[2]) : null, past = diff(b || a, t) > 0;
      var wlab = 'semaine ' + wd(Math.floor(m[1] / 7), m[1] % 7) + (m[2] ? '–' + wd(Math.floor(m[2] / 7), m[2] % 7) : '');
      h.push('<li' + (past ? ' class="past"' : '') + '><b>' + m[0] + '</b><span>' + (b ? g(a) + ' – ' + g(b) : g(a) + ' · ' + heb(a)) + '</span><small>' + wlab + '</small></li>');
    });
    h.push('</ul><p class="note">Les dates des examens se fixent avec le médecin ou l\'infirmière. Les périodes suivent le ministère israélien de la Santé.</p>');
    var ev = events(L, t);
    if (ev.length) {
      h.push('<div class="hr-cal"><h3 class="hr-h3">Tout mettre dans l\'agenda, en une fois</h3>'
        + '<p>Tous les examens et préparatifs entrent dans votre agenda avec un rappel. Trois semaines avant chaque examen, un rappel vous invite à demander l\'ordonnance et à prendre rendez-vous : vous avez le temps de choisir le lieu et l\'heure.</p>'
        + '<button type="button" class="btn btn-gold btn-block" id="hr-ics"><svg class="ic"><use href="#cal"/></svg> Ajouter les rappels à l\'agenda (' + ev.length + ')</button>'
        + '<p class="opt">Compatible iPhone, Samsung, Outlook et Google Agenda sur ordinateur. Le fichier est créé sur votre téléphone.</p>'
        + '<details class="hr-gl"><summary>Ou les ajouter une par une à Google Agenda</summary><ul>');
      ev.forEach(function (e) {
        h.push('<li><span>' + e.t + '<small>' + g(e.a) + '</small></span><a target="_blank" rel="noopener" href="' + gcal(e) + '">+ agenda</a></li>');
      });
      h.push('</ul></details></div>');
    }
    var txt = (ga >= 0 && w >= 1 ? 'Nous en sommes à la semaine ' + w + ' de grossesse ! ' : '') + 'Date d\'accouchement prévue : ' + g(edd) + ' (' + heb(edd) + '). Calcul grossesse gratuit : https://hakelim.com/kelim/herayon/fr/';
    h.push('<div class="share-row"><a class="btn btn-gold btn-sm" id="hr-wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(txt) + '"><svg class="ic"><use href="#wa"/></svg> Partager sur WhatsApp</a></div>');
    h.push($('hr-mohel-tpl') ? $('hr-mohel-tpl').innerHTML : '');
    h.push('<p class="disclaimer">La date est une estimation. La plupart des naissances ont lieu entre la semaine 37 et la semaine 42, et c\'est le médecin qui détermine la date exacte, généralement d\'après l\'échographie.</p>');
    res.innerHTML = h.join('');
    res.hidden = false;
    var wa = $('hr-wa'); if (wa) wa.addEventListener('click', function () { if (window.toolUsed) window.toolUsed('herayon_fr', { how: 'wa' }); });
    var ib = $('hr-ics');
    if (ib) ib.addEventListener('click', function () {
      var url = URL.createObjectURL(new Blob([ics(ev)], { type: 'text/calendar;charset=utf-8' }));
      if (/iP(hone|ad|od)/.test(navigator.userAgent)) { location.href = url; }
      else { var a = document.createElement('a'); a.href = url; a.download = 'herayon-yoman.ics'; document.body.appendChild(a); a.click(); a.remove(); }
      if (window.toolUsed) window.toolUsed('herayon_fr', { how: 'ics', n: ev.length });
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var st = { m: mode, d: $('hr-date').value, c: $('hr-cycle').value || 28, e: $('hr-emb').value };
    save(st); render(st);
    $('hr-res').scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (window.toolUsed) window.toolUsed('herayon_fr', { how: 'calc', mode: mode });
  });

  var sv0 = load();
  if (sv0 && sv0.d) {
    setMode(sv0.m || 'lmp'); $('hr-date').value = sv0.d; $('hr-cycle').value = sv0.c || 28; $('hr-emb').value = sv0.e || 5;
    render(sv0);
  } else setMode('lmp');
  window.hrCalc = { base: base, add: add, g: g, heb: heb, events: events, ics: ics };
})();
