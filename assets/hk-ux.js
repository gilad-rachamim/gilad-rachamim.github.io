/* hk-ux: חוויית שימוש לכלים.
   1. מדידה אחידה בכל דפי הכלים: ux_first_input, ux_first_result, ux_action, ux_error, ux_return.
      נשלחים רק שם הכלי וסוג הפעולה. שום ערך שהמשתמש הקליד לא יוצא מהמכשיר.
   2. תכונות אינטראקציה (זכירה עם ניקוי, דוגמה בלחיצה, גלילה לתוצאה, תוצאה חיה) – רק בדפים שברשימת PILOT,
      ורק מה שאין כבר בכלי עצמו. */
(function () {
  'use strict';
  var d = document, body = d.body;
  var tool = body && body.getAttribute('data-tool');
  if (!tool || window.__hkux) return;
  window.__hkux = 1;
  var path = location.pathname.replace(/index\.html$/, '');
  var sensitive = /^\/(nefesh|horim|mohel)\/|^\/kelim\/(shiduchim|briut|shikum|herayon|tipul-post-trauma)|^\/kodesh\/tahara\/|azkara|avel|shiva|levaya|kadish|rega|tmicha|nefesh/.test(path);

  /* ---------- מדידה ---------- */
  var once = {}, touched = false;
  function ev(name, how) {
    var p = { tool: tool };
    if (body.classList.contains('hk-focus')) p.layout = 'focus'; // להשוואה בין הפריסה החדשה לישנה
    if (how) p.how = how;
    try {
      if (window.kelimEv) window.kelimEv(name, p);
      else if (window.gtag) { p.page = location.pathname; window.gtag('event', name, p); }
    } catch (e) {}
  }
  function first(name, how) { if (once[name]) return; once[name] = 1; ev(name, how); }
  function inTool(el) { return el && el.closest && el.closest('main') && !el.closest('[data-fav],[data-share-tool],.hk-ux-row,.crumbs'); }
  function typed(e) { if (!e.isTrusted || !inTool(e.target)) return; touched = true; first('ux_first_input'); }
  d.addEventListener('input', typed, true);
  d.addEventListener('change', typed, true);

  function actionOf(el) {
    if (el.closest('[data-share-tool]')) return el.closest('[data-share-tool]').getAttribute('data-share-tool') === 'copy' ? 'copy' : 'share';
    if (el.closest('[data-copy],[data-copy-from],[data-copy-link]')) return 'copy';
    if (el.closest('[data-print]')) return 'print';
    if (el.closest('a[download]')) return 'download';
    var h = el.getAttribute('href') || '';
    if (/wa\.me\/\?|whatsapp\.com\/send\?/.test(h)) return 'share';
    var t = (el.textContent || '').slice(0, 60);
    if (/העתי?ק/.test(t)) return 'copy';
    if (/הדפ|להדפיס/.test(t)) return 'print';
    if (/הורד|להוריד/.test(t)) return 'download';
    if (/שתף|לשתף|ווטסאפ/.test(t)) return 'share';
    return '';
  }
  var lastAction = {};
  function action(how) {
    var now = Date.now();
    if (now - (lastAction[how] || 0) < 3000) return;
    lastAction[how] = now; ev('ux_action', how);
  }
  d.addEventListener('click', function (e) {
    if (!e.isTrusted) return;
    var el = e.target.closest && e.target.closest('button,a,[role="button"]');
    if (!el || el.closest('header,footer,nav,.hk-ux-row,[data-fav]')) return;
    if (el.tagName === 'BUTTON' && inTool(el)) { touched = true; first('ux_first_input'); }
    var how = actionOf(el);
    if (how) action(how);
  }, true);
  window.addEventListener('beforeprint', function () { action('print'); });

  var prev = window.toolUsed;
  window.toolUsed = function () {
    if (touched) first('ux_first_result');
    return prev && prev.apply(this, arguments);
  };

  var errors = 0;
  function error(how) { if (errors++ < 3) ev('ux_error', how); }
  window.addEventListener('error', function (e) { if (e.filename && e.filename.indexOf(location.origin) === 0) error('script'); });
  window.addEventListener('unhandledrejection', function () { error('promise'); });
  d.addEventListener('invalid', function () { error('form'); }, true);

  // חזרה לכלי: נשמר רק תאריך הביקור לפי נתיב, ולא בדפים רגישים
  if (!sensitive) {
    try {
      var seen = JSON.parse(localStorage.getItem('hkux-seen') || '{}'), today = new Date().toISOString().slice(0, 10);
      if (seen[path] && seen[path] !== today) ev('ux_return');
      if (seen[path] !== today) {
        seen[path] = today;
        var keys = Object.keys(seen);
        if (keys.length > 80) delete seen[keys[0]];
        localStorage.setItem('hkux-seen', JSON.stringify(seen));
      }
    } catch (e) {}
  }

  /* ---------- תכונות לדפי הפיילוט (עברית) ---------- */
  if ((d.documentElement.lang || 'he').slice(0, 2) !== 'he') return;
  function soon(days) { var x = new Date(Date.now() + days * 864e5); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  var HAKRAA = {
    remember: ['#hk-src'],
    example: { '#hk-src': 'שלום לכולם. זו דוגמה קצרה להקראה בעברית. לוחצים על כפתור ההקראה, ושומעים את הטקסט בקול.' },
    scroll: ['#hk-go', '#hk-player']
  };
  var PILOT = {
    '/kelim/tochen/hakraa/': HAKRAA,
    '/kelim/tochen/hakraa/tekst-ledibur/': HAKRAA,
    '/kelim/tochen/hakraa/kraynut/': HAKRAA,
    '/kelim/eruim/ishurim/': {
      remember: ['#f-ttl', '#f-dt', '#f-tm', '#f-pl'], onlyEmpty: true,
      example: { '#f-ttl': 'החתונה של נועה ואיתי', '#f-dt': soon(60), '#f-tm': '19:30', '#f-pl': 'אולמי הגן, ירושלים' }
    },
    '/kelim/cheshbon/shaar/dolar-leshekel/': { remember: ['#sh-amt', '#sd-amt'] },
    '/kelim/tochen/ktav-yad/': { box: '#ky-type', example: { '#ky-name': 'ישראל ישראלי' } },
    '/kelim/tochen/ktav-yad/digitalit/': { box: '#ky-type', example: { '#ky-name': 'ישראל ישראלי' } },
    '/kelim/briut/bmi/': { live: { go: '#bmi-go', fields: { '#bmi-h': [81, 249], '#bmi-w': [21, 349] } }, scroll: ['#bmi-go', '#bmi-res'], forget: { key: 'briut-bmi', fields: ['#bmi-h', '#bmi-w'] } },
    '/kodesh/tehillim/shem/': { scroll: ['#th-go', '#th-out'], forget: { key: 'kodesh-tehillim-shem', fields: ['#th-n', '#th-par'] } },
    '/kelim/rechev/bdika-lefi-mispar/': { scroll: ['[data-g43-go]', '[data-g43-result]'] }
  };
  var cfg = PILOT[path];
  if (!cfg) return;

  function $(s) { return d.querySelector(s); }
  function set(el, v) {
    el.value = v;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function row(anchor) {
    var r = $('.hk-ux-row');
    if (r) return r;
    var css = d.createElement('style');
    css.textContent = '.hk-ux-row{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin:.6rem 0}.hk-ux-row .btn{min-height:44px}.hk-ux-row [hidden]{display:none}.hk-ux-note{font-size:.88rem;color:var(--muted)}';
    d.head.appendChild(css);
    r = d.createElement('div'); r.className = 'hk-ux-row no-print';
    var box = (cfg.box && anchor.closest(cfg.box)) || anchor.closest('form,.k-form,.tool');
    if (box) box.appendChild(r); else anchor.parentNode.insertBefore(r, anchor.nextSibling);
    return r;
  }
  function button(anchor, text, fn) {
    var b = d.createElement('button');
    b.type = 'button'; b.className = 'btn btn-line btn-sm'; b.textContent = text;
    b.addEventListener('click', fn);
    row(anchor).appendChild(b);
    return b;
  }

  function examples() {
    var sel = Object.keys(cfg.example), anchor = $(sel[0]);
    if (!anchor) return;
    button(anchor, 'למלא דוגמה', function () {
      var full = sel.some(function (s) { var el = $(s); return el && el.value.trim() && el.value !== cfg.example[s]; });
      // לא דורסים את מה שכבר כתוב
      sel.forEach(function (s) { var el = $(s); if (el && (!full || !el.value.trim())) set(el, cfg.example[s]); });
      ev('ux_example');
    });
  }

  function memory() {
    var key = 'hkux:' + path, saved = {}, clear;
    var els = cfg.remember.map($).filter(Boolean);
    if (!els.length) return;
    try { saved = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) {}
    var fresh = !location.search && !location.hash;
    if (fresh) cfg.remember.forEach(function (s) {
      var el = $(s);
      if (el && saved[s] && !(cfg.onlyEmpty && el.value)) set(el, saved[s]);
    });
    clear = button(els[0], 'לנקות את מה שנשמר', function () {
      try { localStorage.removeItem(key); } catch (e) {}
      saved = {};
      els.forEach(function (el) { set(el, ''); });
      clear.hidden = note.hidden = true;
    });
    var note = d.createElement('span'); note.className = 'hk-ux-note'; note.textContent = 'נשמר רק במכשיר שלכם';
    row(els[0]).appendChild(note);
    clear.hidden = note.hidden = !Object.keys(saved).length;
    cfg.remember.forEach(function (s) {
      var el = $(s);
      if (!el) return;
      el.addEventListener('input', function (e) {
        if (!e.isTrusted && el.value !== (cfg.example || {})[s]) return;
        if (el.value && el.value !== (cfg.example || {})[s]) saved[s] = el.value.slice(0, 20000); else delete saved[s];
        try {
          if (Object.keys(saved).length) localStorage.setItem(key, JSON.stringify(saved)); else localStorage.removeItem(key);
        } catch (x) {}
        clear.hidden = note.hidden = !Object.keys(saved).length;
      });
    });
  }

  // ניקוי לזיכרון שהכלי עצמו כבר שומר
  function forget() {
    var f = cfg.forget, anchor = $(f.fields[0]), has = false;
    if (!anchor) return;
    try { has = !!localStorage.getItem(f.key); } catch (e) {}
    var b = button(anchor, 'לנקות את מה שנשמר', function () {
      try { localStorage.removeItem(f.key); } catch (e) {}
      f.fields.forEach(function (s) { var el = $(s); if (el) el.value = ''; });
      b.hidden = true;
    });
    b.hidden = !has;
    d.addEventListener('click', function () {
      setTimeout(function () { try { b.hidden = !localStorage.getItem(f.key); } catch (e) {} }, 300);
    });
  }

  function live() {
    var go = $(cfg.live.go), t;
    if (!go) return;
    Object.keys(cfg.live.fields).forEach(function (s) {
      var el = $(s);
      if (el) el.addEventListener('input', function (e) {
        clearTimeout(t);
        if (!e.isTrusted) return;
        t = setTimeout(function () {
          var ok = Object.keys(cfg.live.fields).every(function (k) {
            var v = parseFloat($(k).value), r = cfg.live.fields[k];
            return v >= r[0] && v <= r[1];
          });
          if (ok) go.click();
        }, 600);
      });
    });
  }

  // גלילה לתוצאה: רק אחרי לחיצה של המשתמש, רק כשהתוצאה מחוץ למסך, ורק אם לא גלל בעצמו בינתיים
  function scroller() {
    var goSel = cfg.scroll[0], outSel = cfg.scroll[1], timer;
    function stop() { clearInterval(timer); }
    ['wheel', 'touchmove'].forEach(function (n) { window.addEventListener(n, stop, { passive: true }); });
    d.addEventListener('click', function (e) {
      if (!e.isTrusted || !e.target.closest(goSel)) return;
      stop();
      var tries = 0;
      timer = setInterval(function () {
        if (++tries > 80) return stop();
        var out = $(outSel);
        if (!out || out.hidden || !out.offsetHeight) return;
        stop();
        var r = out.getBoundingClientRect();
        if (r.top < window.innerHeight - 80 && r.bottom > 80) return;
        var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
        out.scrollIntoView({ behavior: calm || d.documentElement.classList.contains('a-rm') ? 'auto' : 'smooth', block: 'start' });
      }, 250);
    });
  }

  function init() {
    if (cfg.example) examples();
    if (cfg.remember) memory();
    if (cfg.forget) forget();
    if (cfg.live) live();
    if (cfg.scroll) scroller();
  }
  if (d.readyState === 'complete') init(); else d.addEventListener('DOMContentLoaded', init);
})();
