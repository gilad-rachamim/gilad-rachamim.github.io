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
        it('Question about a quote for an event on Dec 20', 'Dana Cohen', 'Hello, I am interested in a quote for an event of about 80 people. Can we talk tomorrow morning?', 3, 'quote request'),
        it('Website inquiry: contact form', 'Business website', 'Name: Moshe Levi · Phone: 050-0000000 · Message: I wanted to ask how much it costs...', 9, 'contact form')
      ],
      reply: [
        it('Re: contract for signature', 'Ronit Avraham, Adv.', 'I sent you the revised version. Can you confirm you got it?', 52, 'you haven’t replied yet'),
        it('Meeting on Tuesday?', 'Yossi from work', 'Hi, can we meet at 10 or at 12?', 5, 'asked you something')
      ],
      important: [
        Object.assign(it('Action required: verify your account', 'Storage service', 'If you do not verify your account by 30.11, it will be suspended.', 6, 'warning: action required'), { alert: true }),
        it('Urgent – documents for the bank', 'Dad', 'I need the signed form by Thursday.', 1, 'urgent')
      ],
      money: [
        it('Tax invoice for November', 'Cellcom', 'Your monthly invoice is ready. Amount due: ₪89.90.', 8, 'invoice'),
        it('Receipt for municipal tax (arnona)', 'City Hall', 'Thank you, payment received.', 20, 'receipt')
      ],
      vendors: [{ who: 'Cellcom', n: 1, sums: { '₪': 89.9 } }, { who: 'City Hall', n: 1, sums: { '₪': 412 } }],
      follow: [it('Request to refund a double charge', 'Bank customer service', 'Please check the double charge of Nov 3.', 100, 'you sent this 4 days ago')],
      ship: [it('Your order has shipped', 'AliExpress', 'Tracking number: LP00123456789', 10, 'shipped')]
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
    box.innerHTML = '<div class="sk-mailhead"><b>' + esc(a.subject_(d, now)) + '</b><span>From: My email summary · To: ' + esc(o.to || 'yourself') + '</span></div>' + html;
    // קישורי הדוגמה לא יוצאים מהדף
    Array.prototype.forEach.call(box.querySelectorAll('a[href="#sk-preview"]'), function (x) {
      x.addEventListener('click', function (e) { e.preventDefault(); });
    });
  }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function freqLine(o) {
    var days = { SUNDAY: 'Sunday', MONDAY: 'Monday', TUESDAY: 'Tuesday', WEDNESDAY: 'Wednesday', THURSDAY: 'Thursday', FRIDAY: 'Friday', SATURDAY: 'Shabbat' };
    var hh = (o.hour < 10 ? '0' : '') + o.hour + ':00';
    if (o.freq === 'weekly') return 'once a week, on ' + days[o.weekday] + ' around ' + hh;
    if (o.freq === 'every') return 'every ' + o.everyDays + ' days around ' + hh;
    return 'every day around ' + hh;
  }

  function onChange() {
    showFreq();
    var o = readForm();
    save(o);
    $('sk-summary').textContent = 'The summary will arrive ' + freqLine(o) + (o.to ? ', to ' + o.to : ', to your email') + '.';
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
    var ok = function () { $('sk-copy-msg').textContent = '✓ Code copied. Now paste it in the editor (step 2).'; used('copy'); };
    var fail = function () {
      ta.hidden = false; ta.focus(); ta.select();
      try { document.execCommand('copy'); ok(); } catch (e) { $('sk-copy-msg').textContent = 'Select the code in the box (Ctrl+A) and copy it (Ctrl+C).'; }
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
    $('sk-show').textContent = ta.hidden ? '👁 View the code before copying' : 'Hide the code';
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
      $('sk-copy-msg').textContent = 'The code did not load. Check your connection and refresh the page.';
    });
    onChange();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.SK = { buildCode: function () { return buildCode(readForm()); }, toConfig: toConfig };
})();
