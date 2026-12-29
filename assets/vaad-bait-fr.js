// הודעה לדיירים / ועד בית: טופס → דף מעוצב להדפסה, מסך ללובי, תמונה וטקסט לווטסאפ. הכול בדפדפן; נשמר במכשיר (localStorage, מפתחות vaad-).
(function (root) {
  'use strict';
  // ---------- לוגיקה טהורה (נבדקת ב-node) ----------
  var MONTHS_HE = null;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function parseISO(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function tomorrow(now) { var d = new Date((now || new Date()).getTime()); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + 1); return iso(d); }
  function gem(n) {
    var ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], hund = ['', 'ק', 'ר', 'ש', 'ת'];
    var s = '';
    while (n >= 400) { s += 'ת'; n -= 400; }
    if (n >= 100) { s += hund[Math.floor(n / 100)]; n %= 100; }
    if (n === 15) s += 'טו'; else if (n === 16) s += 'טז'; else { s += tens[Math.floor(n / 10)] + ones[n % 10]; }
    if (s.length > 1) s = s.slice(0, -1) + '״' + s.slice(-1); else if (s.length === 1) s += '׳';
    return s;
  }
  function hebDate(d) {
    try {
      var parts = new Intl.DateTimeFormat('fr-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(d), o = {};
      parts.forEach(function (p) { o[p.type] = p.value; });
      var day = o.day === '1' ? '1er' : o.day;
      var yr = o.year;
      return day + ' ' + String(o.month).replace(/^ב/, '') + ' ' + yr;
    } catch (e) { return ''; }
  }
  function weekday(d) { try { return new Intl.DateTimeFormat('fr-FR', { weekday: 'long' }).format(d); } catch (e) { return ''; } }
  function dm(d) { return d.getDate() + '/' + (d.getMonth() + 1); }
  function fmtDate(s, heb) {
    var d = parseISO(s); if (!d) return '';
    var out = weekday(d) + ' ' + dm(d) + '/' + d.getFullYear();
    return out;
  }
  function fmtHeb(s) { var d = parseISO(s); return d ? hebDate(d) : ''; }
  function fmtRange(a, b) {
    var d1 = parseISO(a), d2 = parseISO(b);
    if (!d1) return '';
    if (!d2 || d2 <= d1) return fmtDate(a);
    return weekday(d1) + ' ' + dm(d1) + ' au ' + fmtDate(b);
  }
  function fmtTime(m) {
    if (m.allDay) return 'Toute la journée';
    if (m.from && m.to) return 'Horaires : ' + m.from + '–' + m.to;
    if (m.from) return 'À partir de ' + m.from;
    return '';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // *מילים* = אדום ומודגש
  function markup(s) { return esc(s).replace(/\*([^*\n]+)\*/g, '<b class="rd">$1</b>'); }
  function lines(t) { return String(t || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function paras(t) { return lines(t).map(function (x) { return '<p>' + markup(x) + '</p>'; }).join(''); }
  function parseFixed(t) {
    return lines(t).map(function (x) { var i = x.indexOf(':'); return i > 0 ? { l: x.slice(0, i).trim(), v: x.slice(i + 1).trim() } : { l: '', v: x }; });
  }
  function b64e(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function b64d(t) { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; return decodeURIComponent(escape(atob(t))); }
  function waText(m, p) {
    p = p || {};
    var o = [];
    if (p.name) o.push('🏢 ' + p.name + (p.address ? ', ' + p.address : ''));
    o.push('*' + (m.title || 'Message aux résidents') + '*');
    var when = [fmtRange(m.date, m.dateEnd), fmtTime(m)].filter(Boolean).join(', ');
    if (when) o.push('📅 ' + when);
    if (m.heb !== false && m.date) { var h = fmtHeb(m.date); if (h) o.push('(' + h + ')'); }
    if (m.place) o.push('📍 ' + m.place);
    var body = lines(m.body); if (body.length) { o.push(''); o.push(body.join('\n')); }
    var imp = lines(m.important); if (imp.length) { o.push(''); o.push('⚠️ *Important :*'); imp.forEach(function (x) { o.push('• *' + x.replace(/\*/g, '') + '*'); }); }
    var req = lines(m.requests); if (req.length) { o.push(''); o.push('*Demandes :*'); req.forEach(function (x) { o.push('• ' + x); }); }
    var ex = (parseFixed(p.fixedText)).concat(m.extras || []).filter(function (x) { return x && (x.l || x.v); });
    if (ex.length) { o.push(''); ex.forEach(function (x) { o.push((x.l ? x.l + ': ' : '') + x.v); }); }
    var sg = [p.sign || 'Le vaad bayit', m.phone || p.phone].filter(Boolean).join(' · ');
    o.push(''); o.push('— ' + sg);
    return o.join('\n');
  }
  // ---------- תבניות ----------
  var LK = {
    moda: { href: '/kelim/tochen/moda/', t: 'Vous organisez une fête d’immeuble ? Créez une affiche d’événement' },
    toranut: { href: '/bait/toranut/', t: 'Besoin d’une rotation du ménage ? Un tableau des tâches qui tourne tout seul' },
    yipui: { href: '/kelim/mismach/yipui-koach/', t: 'Vous avez convoqué une assemblée ? Une procuration pour le résident absent' },
    taktziv: { href: '/kesef/taktziv/', t: 'Vous gérez la caisse du vaad ? Tableau des recettes et dépenses' },
    tizkoret: { href: '/kelim/machshev/tizkoret/', t: 'À ne pas oublier : un rappel sur le téléphone avant la date' },
    hagrala: { href: '/kelim/chashiva/hagrala/', t: 'Places de parking ou tours à répartir ? Un tirage au sort équitable' },
    raash: { href: '/kelim/machshev/mad-raash/', t: 'Vous mesurez le bruit ? Un sonomètre sur le téléphone' },
    hazmana: { href: '/kelim/eruim/hazmana/', t: 'On fête ensemble ? Une invitation numérique soignée' },
    wa: { href: '/kelim/tochen/wa/', t: 'Envoi au groupe de l’immeuble ? Mise en forme de texte WhatsApp' }
  };
  var TEMPLATES = {
    maim: { n: 'Coupure d’eau', title: 'Coupure d’eau dans l’immeuble', body: 'En raison de travaux d’entretien sur le réseau, l’alimentation en eau de l’immeuble sera coupée.\nIl est conseillé de prévoir à l’avance de l’eau pour boire et se laver.', important: ['Pas d’eau courante pendant la coupure', 'Ne laissez pas de robinets ouverts : au retour de l’eau, elle risque de couler', 'Éteignez le chauffe-eau électrique avant la coupure'], requests: ['Remplissez des bouteilles d’eau à l’avance', 'Signalez au vaad toute fuite après le retour de l’eau'], place: 'Tout l’immeuble', from: '08:00', to: '14:00', link: 'tizkoret' },
    chashmal: { n: 'Coupure d’électricité', title: 'Coupure d’électricité dans l’immeuble', body: 'En raison de travaux sur le tableau électrique principal, l’électricité de l’immeuble sera coupée.\nL’ascenseur ne fonctionnera pas pendant la coupure.', important: ['Ascenseur hors service pendant toute la coupure', 'Débranchez les appareils sensibles (ordinateurs, vieux réfrigérateurs)'], requests: ['Si un proche malade ou dépendant est à la maison : prévenez le vaad à l’avance', 'Prévoyez une lampe de poche'], place: 'Tout l’immeuble', from: '09:00', to: '13:00', link: 'tizkoret' },
    maalit: { n: 'Ascenseur en réparation', title: 'Ascenseur en réparation', body: 'L’ascenseur est hors service pour réparation et contrôle.\nNous nous excusons pour la gêne et vous remercions de votre compréhension.', important: ['L’ascenseur ne fonctionnera pas', 'Résidents ayant du mal à monter les escaliers : contactez le vaad pour organiser de l’aide'], requests: ['Ne laissez pas d’objets lourds dans le hall', 'Anticipez les déménagements et les grosses courses'], place: 'Tout l’immeuble', from: '', to: '', allDay: true, link: 'wa' },
    asifa: { n: 'Assemblée des résidents', title: 'Convocation à l’assemblée des résidents', body: 'Le vaad bayit invite tous les résidents à l’assemblée.\nOrdre du jour :\n1. Approbation du budget annuel\n2. Réparation de la tuyauterie de la cage d’escalier\n3. Questions diverses', important: ['Il est important que tous les résidents viennent ou donnent procuration à un voisin'], requests: ['Pour ajouter un point à l’ordre du jour : prévenez le vaad à l’avance'], place: 'Hall de l’immeuble', from: '20:30', to: '', link: 'yipui' },
    tashlum: { n: 'Charges du vaad bayit', title: 'Rappel : charges du vaad bayit', body: 'Merci à tous ceux qui ont payé. Ceux qui n’ont pas encore réglé les charges du mois en cours sont priés de le faire.\nCet argent sert au ménage, à l’éclairage, aux réparations et à l’ascenseur.', important: ['Merci de régler avant la date indiquée'], requests: ['Paiement par virement, par Bit ou en espèces au trésorier'], extras: [{ l: 'Montant mensuel', v: '120 ₪' }, { l: 'Paiement par Bit', v: '050-0000000' }], place: '', from: '', to: '', allDay: true, link: 'taktziv' },
    nikayon: { n: 'Ménage et jardinage', title: 'Ménage de la cage d’escalier', body: 'La cage d’escalier et le hall sont nettoyés deux fois par semaine.\nLes jours de ménage, merci de ne rien laisser dans les escaliers.', important: ['Les jours de ménage, les marches sont mouillées : soyez prudents'], requests: ['Ne laissez pas de chaussures, de poussettes ni de vélos dans la cage d’escalier', 'Signalez au vaad toute saleté inhabituelle'], extras: [{ l: 'Jours de ménage', v: 'Lundi et jeudi' }], place: 'Cage d’escalier', from: '', to: '', allDay: true, link: 'toranut' },
    shaket: { n: 'Respect du calme', title: 'Respectons le calme dans l’immeuble', body: 'L’immeuble abrite des familles avec de jeunes enfants, des personnes âgées et des gens qui se lèvent tôt pour travailler.\nMerci de votre coopération.', important: ['Heures de silence : 14:00–16:00 et 23:00–06:00'], requests: ['Ne claquez pas les portes et ne mettez pas la musique fort', 'Travaux bruyants uniquement en journée', 'Une fête ? Prévenez les voisins à l’avance'], place: '', from: '', to: '', allDay: true, link: 'raash' },
    chnaya: { n: 'Parking', title: 'Règles du parking de l’immeuble', body: 'Pour que chacun soit à l’aise, merci de respecter les règles de stationnement.', important: ['Ne bloquez ni l’entrée ni la sortie du parking', 'Stationnement des invités uniquement aux places indiquées'], requests: ['Ne vous garez pas à la place d’un voisin', 'Laissez un numéro de téléphone sur le pare-brise, au cas où il faudrait déplacer la voiture'], place: 'Parking de l’immeuble', from: '', to: '', allDay: true, link: 'hagrala' },
    ashpa: { n: 'Poubelles et recyclage', title: 'Poubelles et recyclage', body: 'Pour garder un immeuble propre et agréable :', important: ['Ne laissez pas de sacs à côté des poubelles : uniquement dedans'], requests: ['Pliez les cartons avant de les mettre au recyclage', 'Bouteilles et canettes dans la poubelle orange', 'Encombrants (armoires, matelas) : organisez l’enlèvement avec la mairie'], place: 'Local à poubelles', from: '', to: '', allDay: true, link: 'toranut' },
    shiputz: { n: 'Travaux dans un appartement', title: 'Travaux de rénovation dans un appartement', body: 'Chers voisins, des travaux de rénovation auront lieu dans notre appartement.\nNous nous excusons d’avance pour le bruit et la poussière et faisons tout pour les réduire.', important: ['Travaux bruyants uniquement entre 08:00 et 17:00'], requests: ['Si le bruit vous gêne : parlez-nous et nous nous arrangerons', 'L’ascenseur sera utilisé par l’entrepreneur le matin'], extras: [{ l: 'Appartement', v: '12, 3e étage' }, { l: 'Durée des travaux', v: 'Environ trois semaines' }], place: 'Appartement 12', from: '08:00', to: '17:00', link: 'raash' },
    hadbara: { n: 'Désinsectisation', title: 'Désinsectisation dans l’immeuble', body: 'Le jour indiqué, une désinsectisation aura lieu dans la cage d’escalier, le local à poubelles et le parking.', important: ['Ne laissez pas de nourriture ni de vaisselle à découvert dans les parties communes', 'Animaux et jeunes enfants : éloignez-les de la zone pendant la pulvérisation'], requests: ['Pour un traitement aussi à l’intérieur de l’appartement : contactez le vaad à l’avance'], place: 'Parties communes', from: '10:00', to: '12:00', link: 'tizkoret' },
    bracha: { n: 'Vœux aux résidents', title: 'Bonnes fêtes à tous les résidents !', body: 'Le vaad bayit souhaite à tous les résidents une bonne fête, la santé et une année de bon voisinage.', important: [], requests: [], place: '', from: '', to: '', allDay: true, style: 'chag', link: 'hazmana' },
    chofshi: { n: 'Message libre', title: 'Message aux résidents', body: 'Écrivez le message ici.\nVous pouvez mettre des mots en rouge avec des astérisques : *comme ceci*.', important: [], requests: [], place: '', from: '', to: '', allDay: false, link: 'wa' }
  };
  var API = { fmtDate: fmtDate, fmtRange: fmtRange, fmtHeb: fmtHeb, fmtTime: fmtTime, hebDate: hebDate, gem: gem, markup: markup, lines: lines, parseFixed: parseFixed, waText: waText, b64e: b64e, b64d: b64d, tomorrow: tomorrow, TEMPLATES: TEMPLATES, LINKS: LK, esc: esc, iso: iso };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; }
  root.VaadLogic = API;
  if (typeof document === 'undefined' || !document.getElementById('vb-form')) return;

  // ---------- ממשק ----------
  var $ = function (id) { return document.getElementById(id); };
  var K = { profiles: 'vaad-profiles', active: 'vaad-active', draft: 'vaad-draft', msgs: 'vaad-msgs', lobby: 'vaad-lobby' };
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function uid() { return 'b' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
  var FORMATS = {
    a4p: { r: 210 / 297, w: 210, page: 'A4 portrait', copies: 1 },
    a4l: { r: 297 / 210, w: 297, page: 'A4 landscape', copies: 1 },
    a5x2: { r: 210 / 148.5, w: 210, page: 'A4 portrait', copies: 2 },
    a3p: { r: 210 / 297, w: 297, page: 'A3 portrait', copies: 1 }
  };
  var STYLES = ['formal', 'warm', 'urgent', 'chag', 'bw'];

  var profiles = load(K.profiles, null);
  if (!profiles || !profiles.length) profiles = [{ id: uid(), name: '12, rue Harimon', address: 'Beit Shemesh', entrance: '', committee: '', phone: '050-0000000', sign: 'Le vaad bayit', style: 'formal', fixedText: '', logo: '' }];
  var activeId = load(K.active, profiles[0].id);
  function prof() { return profiles.filter(function (p) { return p.id === activeId; })[0] || profiles[0]; }
  function defaultMsg() {
    var t = TEMPLATES.maim;
    return { id: '', tpl: 'maim', style: 'formal', fmt: 'a4p', size: 0, heb: true, credit: true, title: t.title, body: t.body, date: tomorrow(), dateEnd: '', allDay: false, from: t.from, to: t.to, place: t.place, important: t.important.join('\n'), requests: t.requests.join('\n'), extras: [], phone: '', qr: '', qrLabel: '' };
  }
  var m = load(K.draft, null) || defaultMsg();
  var d0 = defaultMsg(); Object.keys(d0).forEach(function (k) { if (m[k] === undefined) m[k] = d0[k]; });
  if (parseISO(m.date) && parseISO(m.date) < new Date(new Date().setHours(0, 0, 0, 0))) m.date = tomorrow();

  // קישור שיתוף: #s=...
  try {
    var hm = /[#&]s=([\w-]+)/.exec(location.hash);
    if (hm) {
      var sh = JSON.parse(b64d(hm[1]));
      if (sh.m) m = Object.assign(defaultMsg(), sh.m, { id: '' });
      if (sh.p) { var np = Object.assign({ logo: '' }, sh.p, { id: uid() }); profiles.push(np); activeId = np.id; }
      save(K.profiles, profiles); save(K.active, activeId);
      history.replaceState(null, '', location.pathname);
    }
  } catch (e) {}

  var form = $('vb-form'), view = $('vb-view'), sheet = $('vb-sheet'), pgStyle = $('vb-pg');
  document.body.appendChild(sheet);
  function persist() { save(K.draft, m); save(K.profiles, profiles); save(K.active, activeId); }
  function toolUsed(how) { if (window.toolUsed) window.toolUsed('vaad_bait', { how: how, tpl: m.tpl, style: m.style }); }

  // ---------- QR ----------
  var qrCache = {};
  function qrData(text) {
    if (!text || !window.QRCode) return '';
    if (qrCache[text]) return qrCache[text];
    try {
      var tmp = document.createElement('div');
      new window.QRCode(tmp, { text: text, width: 160, height: 160, correctLevel: window.QRCode.CorrectLevel.M });
      var c = tmp.querySelector('canvas'); if (c) { qrCache[text] = c.toDataURL('image/png'); return qrCache[text]; }
    } catch (e) {}
    return '';
  }

  // ---------- הדף המעוצב ----------
  function posterHTML(msg, p, now) {
    p = p || {};
    var date = fmtRange(msg.date, msg.dateEnd), heb = msg.heb !== false && msg.date ? fmtHeb(msg.date) : '', time = fmtTime(msg), imp = lines(msg.important), req = lines(msg.requests);
    var ex = parseFixed(p.fixedText).concat(msg.extras || []).filter(function (x) { return x && (x.l || x.v); });
    var bn = [p.name, p.address].filter(Boolean).join(' · '), bn2 = [p.entrance ? 'Entrée ' + p.entrance : '', p.committee ? 'Vaad : ' + p.committee : ''].filter(Boolean).join(' · ');
    var qr = msg.qr ? qrData(msg.qr) : '';
    var sign = [p.sign || 'Le vaad bayit', msg.phone || p.phone].filter(Boolean).map(esc).join(' · ');
    var pub = 'Publié le ' + dm(now) + '/' + now.getFullYear();
    var h = '<div class="vp-band">Message urgent</div>';
    if (bn || p.logo) h += '<div class="vp-hd">' + (p.logo ? '<img class="vp-logo" alt="" src="' + esc(p.logo) + '">' : '') + '<div class="vp-bn"><b>' + esc(bn) + '</b>' + (bn2 ? '<span>' + esc(bn2) + '</span>' : '') + '</div></div>';
    h += '<h1 class="vp-t">' + markup(msg.title || 'Message aux résidents') + '</h1>';
    if (date || time || msg.place) h += '<div class="vp-when">' + (date ? '<div class="vp-d">' + esc(date) + '</div>' : '') + (heb ? '<div class="vp-h">' + esc(heb) + '</div>' : '') + (time ? '<div class="vp-tm">' + esc(time) + '</div>' : '') + (msg.place ? '<div class="vp-pl">Lieu : ' + esc(msg.place) + '</div>' : '') + '</div>';
    h += '<div class="vp-cols' + (imp.length ? '' : ' one') + '"><div class="vp-c1">' + paras(msg.body);
    if (req.length) h += '<div class="vp-req"><h2>Demandes</h2><ul>' + req.map(function (x) { return '<li>' + markup(x) + '</li>'; }).join('') + '</ul></div>';
    if (ex.length) h += '<dl class="vp-ex">' + ex.map(function (x) { return (x.l ? '<dt>' + esc(x.l) + '</dt>' : '') + '<dd>' + esc(x.v) + '</dd>'; }).join('') + '</dl>';
    h += '</div>';
    if (imp.length) h += '<div class="vp-c2"><div class="vp-imp"><div class="vp-ih"><span aria-hidden="true">⚠</span> Important !</div><ul>' + imp.map(function (x) { return '<li>' + markup(x) + '</li>'; }).join('') + '</ul></div></div>';
    h += '</div><div class="vp-sign"><div class="vp-sg"><b>' + sign + '</b>' + (msg.qrLabel ? '<span>' + esc(msg.qrLabel) + '</span>' : '') + '</div>' + (qr ? '<img class="vp-qr" alt="Code QR" src="' + qr + '">' : '') + '</div>';
    h += '<div class="vp-ft">' + esc(pub) + (msg.credit !== false ? ' · Créé gratuitement sur hakelim.com' : '') + '</div>';
    return h;
  }
  function paras(t) { return lines(t).map(function (x) { return '<p>' + markup(x) + '</p>'; }).join(''); }
  function mount(el, msg, p, u, o) {
    o = o || {};
    var base = o.screen ? 9 / 16 : (o.r && o.r >= 1 ? 1 / o.r : 1);
    el.className = 'vp s-' + (STYLES.indexOf(msg.style) >= 0 ? msg.style : 'formal') + (base < 1 ? ' o-s' : '');
    el.style.setProperty('--u', u);
    el.innerHTML = posterHTML(msg, p, o.now || new Date());
    fit(el, base, msg.size || 0);
  }
  function fit(el, base, sz) {
    var hi = (base || 1) * 1.45 * Math.pow(1.12, sz || 0), lo = 0.2, k = hi;
    function over(x) { el.style.setProperty('--k', x); return el.scrollHeight > el.clientHeight + 1; }
    if (over(hi)) { for (var i = 0; i < 6; i++) { k = Math.sqrt(lo * hi); if (over(k)) hi = k; else lo = k; } k = lo; }
    k *= 0.97; el.style.setProperty('--k', k);
    return k;
  }
  var poster = document.createElement('div'); view.appendChild(poster);
  var scale = {};
  var draw = function () {
    var f = FORMATS[m.fmt] || FORMATS.a4p, w = view.clientWidth || 360, p = prof();
    var maxW = f.r >= 1 ? 760 : 520; w = Math.min(w, maxW);
    poster.style.width = w + 'px'; poster.style.height = Math.round(w / f.r) + 'px';
    mount(poster, m, p, (w / 100) + 'px', { r: f.r });
    // גיליון להדפסה (מוסתר על המסך)
    var u = (f.w / 100) + 'mm', html = '', i;
    for (i = 0; i < f.copies; i++) html += '<div class="vp-sh' + (f.copies > 1 && i === 0 ? ' cut' : '') + '" style="width:' + f.w + 'mm;height:' + Math.round(f.w / f.r * 100) / 100 + 'mm"><div class="vp s-' + m.style + (f.r >= 1 ? ' o-s' : '') + '" style="--u:' + u + ';--k:' + poster.style.getPropertyValue('--k') + '">' + poster.innerHTML + '</div></div>';
    sheet.innerHTML = html;
    pgStyle.textContent = '@page{size:' + f.page + ';margin:0}';
    renderCtx();
  }
  function renderCtx() {
    var t = TEMPLATES[m.tpl], l = t && LK[t.link];
    $('vb-ctx').innerHTML = l ? '<a class="vb-ctx-a" data-vb-rel="' + t.link + '" data-vb-from="context" href="' + l.href + '">💡 ' + esc(l.t) + ' ←</a>' : '';
  }

  // ---------- שדות ----------
  var FIELDS = ['title', 'body', 'date', 'dateEnd', 'from', 'to', 'place', 'important', 'requests', 'phone', 'qr', 'qrLabel'];
  var PF = ['name', 'address', 'entrance', 'committee', 'phone', 'sign', 'fixedText'];
  function fillForm() {
    FIELDS.forEach(function (k) { var e = form.elements['m-' + k]; if (e) e.value = m[k] || ''; });
    ['allDay', 'heb', 'credit'].forEach(function (k) { form.elements['m-' + k].checked = !!m[k]; });
    form.elements['m-style'].value = m.style; form.elements['m-fmt'].value = m.fmt; form.elements['m-size'].value = m.size || 0;
    var p = prof(); PF.forEach(function (k) { var e = form.elements['p-' + k]; if (e) e.value = p[k] || ''; });
    form.elements['p-style'].value = p.style || 'formal';
    $('vb-logo-st').textContent = p.logo ? 'Logo enregistré ✓' : 'Aucun logo';
    var sel = form.elements['p-pick']; sel.innerHTML = profiles.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === activeId ? ' selected' : '') + '>' + esc(x.name || 'Immeuble sans nom') + '</option>'; }).join('');
    $('vb-tpls').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-t') === m.tpl ? 'true' : 'false'); });
    drawExtras(); drawSaved(); updateTime();
  }
  function updateTime() { form.elements['m-from'].disabled = form.elements['m-to'].disabled = !!m.allDay; }
  function drawExtras() {
    $('vb-extras').innerHTML = (m.extras || []).map(function (x, i) { return '<div class="vb-ex-row"><input aria-label="Libellé de la ligne ' + (i + 1) + '" data-ex="l" data-i="' + i + '" value="' + esc(x.l) + '" maxlength="30" placeholder="Libellé (ex. : étage)"><input aria-label="Valeur de la ligne ' + (i + 1) + '" data-ex="v" data-i="' + i + '" value="' + esc(x.v) + '" maxlength="80" placeholder="Valeur"><button type="button" class="btn btn-line btn-sm" data-ex-del="' + i + '" aria-label="Supprimer la ligne ' + (i + 1) + '">✕</button></div>'; }).join('');
  }
  form.addEventListener('input', function (e) {
    var n = e.target.name || '';
    if (n.indexOf('m-') === 0) {
      var k = n.slice(2);
      if (e.target.type === 'checkbox') m[k] = e.target.checked; else if (k === 'size') m[k] = +e.target.value; else m[k] = e.target.value;
      if (k === 'allDay') updateTime();
    } else if (n.indexOf('p-') === 0 && n !== 'p-pick') {
      prof()[n.slice(2)] = e.target.value;
      if (n === 'p-name') form.elements['p-pick'].options[form.elements['p-pick'].selectedIndex].textContent = e.target.value || 'Immeuble sans nom';
    } else if (e.target.hasAttribute('data-ex')) {
      m.extras[+e.target.getAttribute('data-i')][e.target.getAttribute('data-ex')] = e.target.value;
    }
    persist(); draw();
  });
  form.addEventListener('change', function (e) {
    if (e.target.name === 'p-pick') { activeId = e.target.value; var p = prof(); if (p.style) m.style = p.style; persist(); fillForm(); draw(); }
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $('vb-extra-add').addEventListener('click', function () { m.extras = m.extras || []; m.extras.push({ l: '', v: '' }); drawExtras(); persist(); draw(); var r = $('vb-extras').querySelectorAll('.vb-ex-row'); if (r.length) r[r.length - 1].querySelector('input').focus(); });
  $('vb-extras').addEventListener('click', function (e) { var b = e.target.closest('[data-ex-del]'); if (!b) return; m.extras.splice(+b.getAttribute('data-ex-del'), 1); drawExtras(); persist(); draw(); });
  $('vb-tpls').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-t]'); if (!b) return;
    var t = TEMPLATES[b.getAttribute('data-t')]; if (!t) return;
    m.tpl = b.getAttribute('data-t'); m.title = t.title; m.body = t.body; m.important = t.important.join('\n'); m.requests = t.requests.join('\n'); m.place = t.place || '';
    m.allDay = !!t.allDay; m.from = t.from || ''; m.to = t.to || ''; m.extras = (t.extras || []).map(function (x) { return { l: x.l, v: x.v }; });
    if (t.style) m.style = t.style; else if (m.style === 'chag') m.style = prof().style || 'formal';
    m.id = ''; persist(); fillForm(); draw(); toolUsed('template');
  });
  $('vb-red').addEventListener('click', function () {
    var ta = form.elements['m-body'], a = ta.selectionStart, b = ta.selectionEnd;
    if (a === b) { ta.focus(); return; }
    var v = ta.value, sel = v.slice(a, b);
    ta.value = v.slice(0, a) + '*' + sel.replace(/\*/g, '') + '*' + v.slice(b); m.body = ta.value; persist(); draw(); ta.focus();
  });

  // ---------- פרופילי בניין ----------
  $('vb-p-new').addEventListener('click', function () { var p = { id: uid(), name: 'Nouvel immeuble', address: '', entrance: '', committee: '', phone: '', sign: 'Le vaad bayit', style: 'formal', fixedText: '', logo: '' }; profiles.push(p); activeId = p.id; persist(); fillForm(); draw(); form.elements['p-name'].focus(); form.elements['p-name'].select(); });
  $('vb-p-del').addEventListener('click', function () { if (profiles.length < 2) { $('vb-p-msg').textContent = 'Il doit rester au moins un immeuble.'; return; } if (!confirm('Supprimer l’immeuble "' + (prof().name || '') + '"?')) return; profiles = profiles.filter(function (x) { return x.id !== activeId; }); activeId = profiles[0].id; persist(); fillForm(); draw(); });
  $('vb-logo').addEventListener('change', function () {
    var f = this.files && this.files[0]; if (!f) return;
    var r = new FileReader(); r.onload = function () {
      var im = new Image(); im.onload = function () {
        var s = Math.min(1, 240 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); prof().logo = c.toDataURL('image/png'); persist(); fillForm(); draw();
      }; im.src = r.result;
    }; r.readAsDataURL(f);
  });
  $('vb-logo-rm').addEventListener('click', function () { prof().logo = ''; persist(); fillForm(); draw(); });

  // ---------- הודעות שמורות ----------
  function msgs() { return load(K.msgs, []); }
  function drawSaved() {
    var l = msgs(), el = $('vb-saved');
    if (!l.length) { el.innerHTML = '<p class="vb-hint">Aucun message enregistré pour l’instant. « Enregistrer le message » le garde sur l’appareil, pour le rouvrir ou faire défiler plusieurs messages sur l’écran du hall.</p>'; return; }
    el.innerHTML = '<ul class="vb-sv">' + l.map(function (x) { return '<li><label class="vb-chk"><input type="checkbox" data-lb="' + esc(x.id) + '"' + (x.lobby ? ' checked' : '') + '> <span>' + esc(x.m.title || 'Sans titre') + '</span></label><span class="vb-sv-b"><button type="button" class="btn btn-line btn-sm" data-sv="open" data-id="' + esc(x.id) + '">Ouvrir</button><button type="button" class="btn btn-line btn-sm" data-sv="dup" data-id="' + esc(x.id) + '">Dupliquer</button><button type="button" class="btn btn-line btn-sm" data-sv="del" data-id="' + esc(x.id) + '">Supprimer</button></span></li>'; }).join('') + '</ul><p class="vb-hint">Cochez les messages à afficher sur l’écran du hall (ils défilent tout seuls).</p>';
  }
  $('vb-save').addEventListener('click', function () {
    var l = msgs(), cur = JSON.parse(JSON.stringify(m)), ex = l.filter(function (x) { return x.id === m.id; })[0];
    if (ex) { ex.m = cur; ex.p = prof().id; } else { m.id = uid(); cur.id = m.id; l.unshift({ id: m.id, m: cur, p: prof().id, lobby: true }); }
    l = l.slice(0, 40);
    var ok = save(K.msgs, l); persist(); drawSaved(); $('vb-save-msg').textContent = ok ? 'Enregistré ✓' : 'Impossible d’enregistrer (plus de place dans le navigateur)'; setTimeout(function () { $('vb-save-msg').textContent = ''; }, 2500); toolUsed('save');
  });
  $('vb-saved').addEventListener('click', function (e) {
    var b = e.target.closest('[data-sv]'); if (!b) return; var id = b.getAttribute('data-id'), l = msgs(), x = l.filter(function (y) { return y.id === id; })[0]; if (!x) return;
    if (b.getAttribute('data-sv') === 'open') { m = Object.assign(defaultMsg(), JSON.parse(JSON.stringify(x.m)), { id: x.id }); if (profiles.some(function (p) { return p.id === x.p; })) activeId = x.p; persist(); fillForm(); draw(); window.scrollTo({ top: form.offsetTop, behavior: 'smooth' }); }
    else if (b.getAttribute('data-sv') === 'dup') { var c = JSON.parse(JSON.stringify(x)); c.id = uid(); c.m.id = c.id; c.m.title = (c.m.title || '') + ' (copie)'; l.unshift(c); save(K.msgs, l); drawSaved(); }
    else { save(K.msgs, l.filter(function (y) { return y.id !== id; })); if (m.id === id) m.id = ''; drawSaved(); }
  });
  $('vb-saved').addEventListener('change', function (e) { var id = e.target.getAttribute('data-lb'); if (!id) return; var l = msgs(); l.forEach(function (y) { if (y.id === id) y.lobby = e.target.checked; }); save(K.msgs, l); });

  // ---------- גיבוי ושיתוף ----------
  function download(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
  $('vb-export').addEventListener('click', function () { download(new Blob([JSON.stringify({ v: 1, profiles: profiles, msgs: msgs() })], { type: 'application/json' }), 'vaad-bait-gibui.json'); toolUsed('export'); });
  $('vb-import').addEventListener('change', function () {
    var f = this.files && this.files[0]; if (!f) return; var r = new FileReader();
    r.onload = function () { try { var d = JSON.parse(r.result); if (d.profiles && d.profiles.length) { d.profiles.forEach(function (p) { if (!profiles.some(function (q) { return q.id === p.id; })) profiles.push(p); }); } if (d.msgs) { var l = msgs(); d.msgs.forEach(function (x) { if (!l.some(function (y) { return y.id === x.id; })) l.push(x); }); save(K.msgs, l); } persist(); fillForm(); draw(); $('vb-p-msg').textContent = 'Sauvegarde chargée ✓'; } catch (e) { $('vb-p-msg').textContent = 'Ce fichier ne ressemble pas à une sauvegarde de l’outil.'; } };
    r.readAsText(f);
  });
  $('vb-link').addEventListener('click', function () {
    var p = JSON.parse(JSON.stringify(prof())); delete p.logo; delete p.id;
    var url = location.origin + location.pathname + '#s=' + b64e(JSON.stringify({ p: p, m: Object.assign({}, m, { id: '' }) }));
    var done = function () { $('vb-link-msg').textContent = 'Lien copié ✓ (tout est contenu dans le lien, sans serveur)'; setTimeout(function () { $('vb-link-msg').textContent = ''; }, 4000); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { prompt('À copier :', url); }); else prompt('À copier :', url);
    toolUsed('link'); after();
  });

  // ---------- פלטים ----------
  function after() { $('vb-after').hidden = false; }
  $('vb-print').addEventListener('click', function () { toolUsed('print'); after(); window.print(); });
  function blobOf(msg, p, w, screen) {
    return new Promise(function (res, rej) {
      if (!window.htmlToImage) { rej(new Error('lib')); return; }
      var f = FORMATS[msg.fmt] || FORMATS.a4p, h = screen ? Math.round(w * 9 / 16) : Math.round(w / f.r);
      var el = document.createElement('div'); el.style.cssText = 'position:relative;width:' + w + 'px;height:' + h + 'px';
      // html-to-image מעתיק את סגנון הצומת עצמו: ההזזה מחוץ למסך חייבת להיות על העוטף, אחרת התמונה יוצאת שקופה (שחורה בווטסאפ)
      var hold = document.createElement('div'); hold.style.cssText = 'position:fixed;left:-99999px;top:0'; hold.appendChild(el);
      document.body.appendChild(hold); mount(el, msg, p, (w / 100) + 'px', { screen: screen, r: f.r });
      var go = function () { window.htmlToImage.toBlob(el, { pixelRatio: 1, width: w, height: h }).then(function (b) { hold.remove(); res(b); }, function (e) { hold.remove(); rej(e); }); };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
    });
  }
  function btnBusy(b, t) { var o = b.innerHTML; b.textContent = t; b.disabled = true; return function (msg) { b.disabled = false; b.innerHTML = o; if (msg) { var s = $('vb-out-msg'); s.textContent = msg; setTimeout(function () { s.textContent = ''; }, 5000); } }; }
  $('vb-png').addEventListener('click', function () {
    var done = btnBusy(this, 'Préparation de l’image…');
    blobOf(m, prof(), 1080, false).then(function (b) {
      var name = (m.title || 'Message aux résidents') + '.png', f = new File([b], name, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function () {}); else download(b, name);
      toolUsed('image'); after(); done();
    }).catch(function () { done('Impossible de créer l’image. Vous pouvez imprimer et enregistrer en PDF.'); });
  });
  $('vb-png-hd').addEventListener('click', function () {
    var done = btnBusy(this, 'Préparation de l’image…');
    blobOf(m, prof(), 1920, true).then(function (b) { download(b, (m.title || 'Message aux résidents') + ' - écran 1920x1080.png'); toolUsed('image_hd'); after(); done('L’image est téléchargée. Vous pouvez la transférer à l’écran avec une clé USB.'); }).catch(function () { done('Impossible de créer l’image.'); });
  });
  $('vb-wa-text').addEventListener('click', function () {
    var t = waText(m, prof());
    var a = document.createElement('a'); a.href = 'https://wa.me/?text=' + encodeURIComponent(t); a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
    toolUsed('wa_text'); after();
  });
  $('vb-copy').addEventListener('click', function () {
    var t = waText(m, prof()), b = this, o = b.textContent;
    var ok = function () { b.textContent = 'Copié ✓'; setTimeout(function () { b.textContent = o; }, 2000); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { prompt('À copier :', t); }); else prompt('À copier :', t);
    toolUsed('copy'); after();
  });
  $('vb-wa-img').addEventListener('click', function () { $('vb-png').click(); });

  // ---------- מסך לובי ----------
  var lobby = null;
  function lobbyList() {
    var l = msgs().filter(function (x) { return x.lobby; }).map(function (x) { return { m: Object.assign(defaultMsg(), x.m), p: profiles.filter(function (p) { return p.id === x.p; })[0] || prof() }; });
    if (!l.length) l = [{ m: m, p: prof() }];
    return l;
  }
  function openLobby() {
    var list = lobbyList(), idx = 0, secs = Math.max(5, Math.min(120, +form.elements['vb-secs'].value || 12));
    var ov = document.createElement('div'); ov.className = 'vb-lobby'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Affichage sur l’écran du hall');
    ov.innerHTML = '<div class="vb-lb-stage"><div class="vp-box"></div></div><div class="vb-lb-clock" aria-hidden="true"></div><button type="button" class="vb-lb-x" aria-label="Quitter l’écran du hall">✕ Quitter (Échap)</button>';
    document.body.appendChild(ov);
    var stage = ov.querySelector('.vb-lb-stage'), box = ov.querySelector('.vp-box'), clock = ov.querySelector('.vb-lb-clock'), timer, ct;
    function size() { var w = Math.min(window.innerWidth, window.innerHeight * 16 / 9); stage.style.width = w + 'px'; stage.style.height = Math.round(w * 9 / 16) + 'px'; return w; }
    function show() { var w = size(); box.style.width = w + 'px'; box.style.height = Math.round(w * 9 / 16) + 'px'; var it = list[idx % list.length]; mount(box, it.m, it.p, (w / 100) + 'px', { screen: true }); }
    function tick() { var n = new Date(); clock.innerHTML = '<b>' + pad(n.getHours()) + ':' + pad(n.getMinutes()) + '</b><span>' + esc(fmtDate(iso(n))) + '</span>'; }
    function close() { clearInterval(timer); clearInterval(ct); document.removeEventListener('keydown', key); window.removeEventListener('resize', show); if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {}); ov.remove(); lobby = null; }
    function key(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', key); window.addEventListener('resize', show);
    ov.querySelector('.vb-lb-x').addEventListener('click', close);
    if (ov.requestFullscreen) ov.requestFullscreen().catch(function () {});
    show(); tick(); ct = setInterval(tick, 15000);
    if (list.length > 1) timer = setInterval(function () { idx++; show(); }, secs * 1000);
    lobby = { close: close, show: show }; ov.querySelector('.vb-lb-x').focus();
    toolUsed('lobby'); after();
  }
  $('vb-lobby').addEventListener('click', openLobby);
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && lobby) lobby.close(); });

  // ---------- מדידת קישורים לכלים נוספים ----------
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-vb-rel]'); if (!a) return;
    if (window.kelimEv) window.kelimEv('vaad_rel_click', { tool: a.getAttribute('data-vb-rel'), from: a.getAttribute('data-vb-from') || 'block' });
  });

  // ---------- פתיחה ----------
  $('vb-tpls').innerHTML = Object.keys(TEMPLATES).map(function (k) { return '<button type="button" class="vb-chip" data-t="' + k + '" aria-pressed="false">' + esc(TEMPLATES[k].n) + '</button>'; }).join('');
  var raf = 0, drawn = false, drawNow = function () { drawn = true; draw0(); };
  var draw0 = draw;
  draw = function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; drawNow(); }); };
  fillForm(); renderCtx();
  // התצוגה נמצאת מתחת לטופס: מציירים אותה רק כשמתקרבים אליה (חוסך עבודה בטעינה, במיוחד בטלפון)
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); if (!drawn) draw(); } }, { rootMargin: '700px 0px' });
    io.observe(view);
  } else drawNow();
  // גיבוי להדפסה בלי לגלול (Ctrl+P): מציירים גם אחרי כמה שניות של שקט
  setTimeout(function () { if (!drawn) draw(); }, 6000);
  window.addEventListener('resize', function () { if (drawn) draw(); });
  window.addEventListener('beforeprint', function () { if (!drawn) drawNow(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (drawn) draw(); });
  window.__vaad = { get m() { return m; }, get profiles() { return profiles; }, draw: draw, mount: mount, fit: fit };
})(typeof window !== 'undefined' ? window : globalThis);
