/* סידור מיילים בג'ימייל – בונה ההגדרות, תצוגת מייל הסיכום והעתקת הקוד
   הכול בדפדפן. הקוד שנוצר רץ בחשבון הגוגל של המשתמש בלבד. */
(function () {
  'use strict';
  var KEY = 'sk-set-v1';
  var SRC_URL = '/assets/machshev-sikum-script.txt';
  var $ = function (id) { return document.getElementById(id); };
  var src = '';
  var api = null;

  var CAT_KEYS = ['sales', 'reply', 'important', 'money', 'follow', 'ship', 'promo'];
  var DEF = {
    freq: 'daily', hour: 7, weekday: 'SUNDAY', everyDays: 3, to: '',
    labels: true, tasks: false, archivePromo: false, skipEmpty: false, followDays: 3,
    first: 'sales',
    on: { sales: true, reply: true, important: true, money: true, follow: true, ship: true, promo: true },
    vip: '', salesWords: '', rules: ''
  };

  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    var o = JSON.parse(JSON.stringify(DEF));
    if (s && typeof s === 'object') {
      Object.keys(DEF).forEach(function (k) { if (s[k] !== undefined) o[k] = s[k]; });
      o.on = Object.assign({}, DEF.on, s.on || {});
    }
    return o;
  }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }

  function lines(t) {
    return String(t || '').split(/\n|,/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 200);
  }

  /* ---------- טופס ⇄ הגדרות ---------- */
  function readForm() {
    var o = load();
    var fr = document.querySelector('input[name="sk-freq"]:checked');
    o.freq = fr ? fr.value : 'daily';
    o.hour = Number($('sk-hour').value);
    o.weekday = $('sk-weekday').value;
    o.everyDays = Math.max(2, Math.min(30, Number($('sk-every').value) || 3));
    o.first = $('sk-first').value;
    CAT_KEYS.forEach(function (k) { var c = $('sk-on-' + k); if (c) o.on[k] = c.checked; });
    o.vip = $('sk-vip').value;
    o.salesWords = $('sk-sales').value;
    o.rules = $('sk-rules').value;
    o.to = $('sk-to').value.trim();
    o.labels = $('sk-labels').checked;
    o.tasks = $('sk-tasks').checked;
    o.archivePromo = $('sk-archive').checked;
    o.skipEmpty = $('sk-skip').checked;
    o.followDays = Number($('sk-follow').value) || 3;
    return o;
  }
  function fillForm(o) {
    var r = document.querySelector('input[name="sk-freq"][value="' + o.freq + '"]');
    if (r) r.checked = true;
    $('sk-hour').value = String(o.hour);
    $('sk-weekday').value = o.weekday;
    $('sk-every').value = o.everyDays;
    $('sk-first').value = o.first;
    CAT_KEYS.forEach(function (k) { var c = $('sk-on-' + k); if (c) c.checked = !!o.on[k]; });
    $('sk-vip').value = o.vip;
    $('sk-sales').value = o.salesWords;
    $('sk-rules').value = o.rules;
    $('sk-to').value = o.to;
    $('sk-labels').checked = !!o.labels;
    $('sk-tasks').checked = !!o.tasks;
    $('sk-archive').checked = !!o.archivePromo;
    $('sk-skip').checked = !!o.skipEmpty;
    $('sk-follow').value = String(o.followDays);
    showFreq();
  }
  function showFreq() {
    var fr = document.querySelector('input[name="sk-freq"]:checked');
    var v = fr ? fr.value : 'daily';
    $('sk-weekday-f').hidden = v !== 'weekly';
    $('sk-every-f').hidden = v !== 'every';
    $('sk-tasks-help').hidden = !$('sk-tasks').checked;
  }

  /* ---------- הגדרות ← CONFIG של הסקריפט ---------- */
  function toConfig(o, base) {
    var c = JSON.parse(JSON.stringify(base));
    c.freq = o.freq; c.hour = o.hour; c.weekday = o.weekday; c.everyDays = o.everyDays;
    c.to = o.to; c.labels = o.labels; c.tasks = o.tasks; c.archivePromo = o.archivePromo; c.skipEmpty = o.skipEmpty;
    c.followDays = o.followDays;
    c.on = Object.assign({}, o.on);
    var order = c.order.slice();
    if (o.first === 'reply') order = ['reply', 'sales'].concat(order.filter(function (k) { return k !== 'reply' && k !== 'sales'; }));
    else order = ['sales', 'reply'].concat(order.filter(function (k) { return k !== 'reply' && k !== 'sales'; }));
    c.order = order;
    c.vip = lines(o.vip);
    var extra = lines(o.salesWords);
    extra.forEach(function (w) { if (c.salesWords.indexOf(w) < 0) c.salesWords.push(w); });
    c.rules = String(o.rules || '').split('\n').map(function (l) {
      var m = l.split(/\s*(?:=|->|→|⟵|←)\s*/);
      if (m.length < 2 || !m[0].trim() || !m[1].trim()) return null;
      return { match: m[0].trim(), label: m[1].trim().replace(/\//g, '-').slice(0, 40) };
    }).filter(Boolean).slice(0, 50);
    return c;
  }

  function baseConfig() {
    var m = src.match(/\/\*__CONFIG__\*\/([\s\S]*?)\/\*__END__\*\//);
    return m ? JSON.parse(m[1]) : null;
  }
  function buildCode(o) {
    var base = baseConfig();
    if (!base) return src;
    var cfg = toConfig(o, base);
    return src.replace(/\/\*__CONFIG__\*\/[\s\S]*?\/\*__END__\*\//, '/*__CONFIG__*/' + JSON.stringify(cfg, null, 2) + '/*__END__*/');
  }

  /* ---------- תצוגה: אותה פונקציה בדיוק שבונה את המייל האמיתי ---------- */
  function loadApi() {
    if (api) return api;
    try {
      var tz = 'Asia/Jerusalem';
      var Utilities = { formatDate: function (d, z, f) {
        var p = function (n) { return (n < 10 ? '0' : '') + n; };
        if (f === 'dd.MM') return p(d.getDate()) + '.' + p(d.getMonth() + 1);
        return p(d.getDate()) + '.' + p(d.getMonth() + 1) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
      } };
      var Session = { getScriptTimeZone: function () { return tz; } };
      var f = new Function('Utilities', 'Session', src + '\n;return {CONFIG:CONFIG, CATS:CATS, renderHtml_:renderHtml_, subject_:subject_};');
      api = f(Utilities, Session);
    } catch (e) { api = null; }
    return api;
  }

  function sample(now) {
    var h = 36e5;
    var D = function (hrs) { return new Date(now.getTime() - hrs * h); };
    var it = function (subj, who, snip, hrs, why) { return { id: 'demo', subj: subj, who: who, snip: snip, date: D(hrs), why: why || '' }; };
    return {
      total: 47, promoCount: 21,
      promoSenders: { 'Shufersal': 6, 'AliExpress': 5, 'Isracard': 4, 'Amazon': 3, 'ynet': 3 },
      sales: [
        it('Question sur un devis pour un événement le 20.12', 'Dana Cohen', 'Bonjour, je souhaite un devis pour un événement d’environ 80 personnes. Peut-on se parler demain matin ?', 3, 'devis'),
        it('Demande depuis le site : formulaire de contact', 'Site de l’entreprise', 'Nom : Moché Lévy · Téléphone : 050-0000000 · Message : je voulais demander combien coûte...', 9, 'formulaire de contact')
      ],
      reply: [
        it('Re: le contrat à signer', 'Me Ronit Avraham', 'Je vous ai envoyé la version corrigée. Pouvez-vous confirmer la réception ?', 52, 'pas encore de réponse'),
        it('Réunion mardi ?', 'Yossi du travail', 'Salut, on peut fixer à 10 h ou à 12 h ?', 5, 'on vous a posé une question')
      ],
      important: [
        Object.assign(it('Action required: verify your account', 'Service de stockage', 'If you do not verify your account by 30.11, it will be suspended.', 6, 'alerte : action required'), { alert: true }),
        it('Urgent – les documents pour la banque', 'Papa', 'Il me faut le formulaire signé avant jeudi.', 1, 'urgent')
      ],
      money: [
        it('Facture du mois de novembre', 'Cellcom', 'Votre facture mensuelle est prête. Montant à payer : 89,90 ₪.', 8, 'facture'),
        it('Reçu de paiement de l’arnona', 'La mairie', 'Merci, le paiement a bien été reçu.', 20, 'reçu')
      ],
      vendors: [{ who: 'Cellcom', n: 1, sums: { '₪': 89.9 } }, { who: 'La mairie', n: 1, sums: { '₪': 412 } }],
      follow: [it('Demande de remboursement d’un double prélèvement', 'Service client de la banque', 'Merci de vérifier le double prélèvement du 3.11.', 100, 'envoyé il y a 4 jours')],
      ship: [it('Votre commande a été expédiée', 'AliExpress', 'Numéro de suivi : LP00123456789', 10, 'expédié')]
    };
  }

  function preview() {
    var a = loadApi();
    var box = $('sk-preview');
    if (!a || !box) return;
    var o = readForm();
    var cfg = toConfig(o, baseConfig());
    Object.keys(cfg).forEach(function (k) { a.CONFIG[k] = cfg[k]; });
    var now = new Date();
    var d = sample(now);
    var since = new Date(now.getTime() - (o.freq === 'weekly' ? 7 : o.freq === 'every' ? o.everyDays : 1) * 864e5);
    var html = a.renderHtml_(d, since, now).replace(/https:\/\/mail\.google\.com\/mail\/u\/0\/#all\/demo/g, '#sk-preview');
    box.innerHTML = '<div class="sk-mailhead"><b>' + esc(a.subject_(d, now)) + '</b><span>De : Résumé de mes mails · À : ' + esc(o.to || 'vous-même') + '</span></div>' + html;
    // קישורי הדוגמה לא יוצאים מהדף
    Array.prototype.forEach.call(box.querySelectorAll('a[href="#sk-preview"]'), function (x) {
      x.addEventListener('click', function (e) { e.preventDefault(); });
    });
  }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function freqLine(o) {
    var days = { SUNDAY: 'dimanche', MONDAY: 'lundi', TUESDAY: 'mardi', WEDNESDAY: 'mercredi', THURSDAY: 'jeudi', FRIDAY: 'vendredi', SATURDAY: 'samedi' };
    var hh = (o.hour < 10 ? '0' : '') + o.hour + ':00';
    if (o.freq === 'weekly') return 'Une fois par semaine, le ' + days[o.weekday] + ' vers ' + hh;
    if (o.freq === 'every') return 'Tous les ' + o.everyDays + ' jours, vers ' + hh;
    return 'Chaque jour vers ' + hh;
  }

  function onChange() {
    showFreq();
    var o = readForm();
    save(o);
    $('sk-summary').textContent = 'Le résumé arrivera ' + freqLine(o) + (o.to ? ', à ' + o.to : ', sur votre adresse') + '.';
    preview();
  }

  var usedOnce = {};
  function used(how) {
    if (usedOnce[how] && Date.now() - usedOnce[how] < 30000) return;
    usedOnce[how] = Date.now();
    try { window.toolUsed && window.toolUsed('sidur_mailim', { how: how }); } catch (e) {}
  }

  function copyCode() {
    var code = buildCode(readForm());
    var ta = $('sk-code');
    ta.value = code;
    var ok = function () { $('sk-copy-msg').textContent = '✓ Code copié. Collez-le maintenant dans l’éditeur (étape 2).'; used('copy'); };
    var fail = function () {
      ta.hidden = false; ta.focus(); ta.select();
      try { document.execCommand('copy'); ok(); } catch (e) { $('sk-copy-msg').textContent = 'Sélectionnez le code dans la zone (Ctrl+A) et copiez-le (Ctrl+C).'; }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(ok, fail); else fail();
  }
  function download() {
    var code = buildCode(readForm());
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([code], { type: 'text/plain;charset=utf-8' }));
    a.download = 'sidur-mailim.gs';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    used('download');
  }
  function showCode() {
    var ta = $('sk-code');
    ta.value = buildCode(readForm());
    ta.hidden = !ta.hidden;
    $('sk-show').setAttribute('aria-pressed', String(!ta.hidden));
    $('sk-show').textContent = ta.hidden ? '👁 Voir le code avant de le copier' : 'Masquer le code';
  }

  function init() {
    var form = $('sk-form');
    if (!form) return;
    fillForm(load());
    form.addEventListener('input', onChange);
    form.addEventListener('change', onChange);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    $('sk-copy').addEventListener('click', copyCode);
    $('sk-copy2').addEventListener('click', copyCode);
    $('sk-dl').addEventListener('click', download);
    $('sk-show').addEventListener('click', showCode);
    $('sk-reset').addEventListener('click', function () {
      try { localStorage.removeItem(KEY); } catch (e) {}
      fillForm(load()); onChange();
    });
    fetch(SRC_URL, { cache: 'no-cache' }).then(function (r) { return r.text(); }).then(function (t) {
      src = t;
      onChange();
      $('sk-copy').disabled = false; $('sk-copy2').disabled = false;
    }).catch(function () {
      $('sk-copy-msg').textContent = 'Le code n’a pas été chargé. Vérifiez la connexion et actualisez la page.';
    });
    onChange();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.SK = { buildCode: function () { return buildCode(readForm()); }, toConfig: toConfig };
})();
