// בונה כרטיס שידוכים (/kelim/shiduchim/kartis/): שאלה אחת בכל מסך, תצוגה חיה על קנבס, הורדה כתמונה או PDF.
// הכול נשמר בטלפון (העלאה למאגר רק בבחירה מפורשת, shiduchim-maagar.js): 'sh-kartis' (שדות), 'sh-photo' (תמונה מוקטנת). מתנות: #matana=mitztaref / #matana=zahav.
(function () {
  'use strict';
  var KEY = 'sh-kartis', PKEY = 'sh-photo';
  function $(id) { return document.getElementById(id); }
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_kartis', { how: how }); }
  function g(m, f) { return data().gender === 'f' ? f : m; }

  var SAMPLE = { name: 'Noa', gender: 'f', age: '26', city: 'Modi’in', height: '1.65', status: 'Single', life: 'Religious Zionist', work: 'Occupational therapist, after a bachelor’s degree', family: 'Second of four children, a happy and open home',
    about: 'I’m a warm, cheerful person who loves people, trips and music. Growing and giving matter to me.', want: 'Looking for a partner with a good heart, honesty and joy of life, who wants to build a real home.', ages: '25–31', contact: 'Through the shadchanit (matchmaker), Rachel' };

  var THEMES = {
    koral: { name: 'Coral', bg: ['#ffe3dc', '#fff6f1'], main: '#d6453a', ink: '#33211f', box: '#ffffff', dot: '#ffb4a6' },
    tchelet: { name: 'Sky blue', bg: ['#d9ecff', '#f4faff'], main: '#1f63b5', ink: '#17253a', box: '#ffffff', dot: '#9cc8f5' },
    menta: { name: 'Mint', bg: ['#d7f3e6', '#f5fdf9'], main: '#127a5c', ink: '#143029', box: '#ffffff', dot: '#97dcc1' },
    lavender: { name: 'Lavender', bg: ['#e9e0ff', '#faf7ff'], main: '#6a44b8', ink: '#2a2140', box: '#ffffff', dot: '#c3aef5' },
    shemesh: { name: 'Sun', bg: ['#ffefbd', '#fffaea'], main: '#a35a00', ink: '#34270d', box: '#ffffff', dot: '#ffd46b' },
    mitztaref: { name: 'Joiners 🎁', gift: 'mitztaref', bg: ['#ff8e80', '#ffd9a8'], main: '#9c1f4d', ink: '#33141f', box: '#fffaf6', dot: '#ffffff', ribbon: 'On the way to the chuppah' },
    zahav: { name: 'Golden ✨', gift: 'zahav', bg: ['#f3d98b', '#fff6da'], main: '#7a5600', ink: '#2e2407', box: '#fffdf5', dot: '#e2b93b', ribbon: 'Project partners', frame: '#b8890f' }
  };

  var STEPS = [
    { k: 'gender', q: 'Who is the card for?', type: 'chips', opts: [['m', 'Man'], ['f', 'Woman']] },
    { k: 'name', q: 'What’s the first name?', ph: 'First name', max: 24 },
    { k: 'age', q: 'How old?', ph: '18 or older', type: 'number' },
    { k: 'city', q: 'Where do you live?', ph: 'City or town', max: 30 },
    { k: 'area', q: 'Which region?', type: 'chips', opts: ['צפון', 'חיפה והקריות', 'שרון', 'מרכז', 'ירושלים והסביבה', 'יהודה ושומרון', 'שפלה', 'דרום', 'חו"ל'] },
    { k: 'height', q: 'What’s the height? (optional)', ph: 'e.g. 1.70', max: 8 },
    { k: 'status', q: 'Marital status', type: 'chips', opts: function () { return g(['Single', 'Divorced', 'Widowed'], ['Single', 'Divorced', 'Widowed']); } },
    { k: 'life', q: 'How would you describe your religious lifestyle? (optional)', type: 'chips', free: true, opts: ['Religious Zionist', 'Haredi', 'Traditional', 'Secular', 'My own way'] },
    { k: 'work', q: 'What do you do or study?', ph: 'Work, studies, service', max: 80 },
    { k: 'family', q: 'A few words about the family (optional)', ph: 'Where from, how many siblings, what kind of home', max: 100, area: true },
    { k: 'about', q: 'A little about me', area: true, max: 240, tpl: function () { return [
      g('I’m a calm, warm person who loves family, nature and good conversation. I care about people and enjoy helping.', 'I’m a calm, warm person who loves family, nature and good conversation. I care about people and enjoy helping.'),
      g('Energetic and cheerful, with a lot of curiosity. I love to learn, travel and laugh, and I’m serious when I need to be.', 'Energetic and cheerful, with a lot of curiosity. I love to learn, travel and laugh, and I’m serious when I need to be.'),
      g('A person of depth and simplicity. Honesty, personal growth and a home with a good atmosphere matter to me.', 'A person of depth and simplicity. Honesty, personal growth and a home with a good atmosphere matter to me.')]; } },
    { k: 'want', q: 'Who are you looking for?', area: true, max: 240, tpl: function () { return [
      g('Looking for a partner with a good heart and joy of life, who wants to build a home of respect and love.', 'Looking for a partner with a good heart and joy of life, who wants to build a home of respect and love.'),
      g('Open communication, shared values and a genuine wish to get married matter to me.', 'Open communication, shared values and a genuine wish to get married matter to me.'),
      g('Looking for a partner for the journey: steady, warm, with a sense of humor.', 'Looking for a partner for the journey: steady, warm, with a sense of humor.')]; } },
    { k: 'ages', q: 'Age range (optional)', ph: 'e.g. 24–30', max: 12 },
    { k: 'contact', q: 'Where to reach you? (optional)', ph: 'Shadchan, family member or phone', max: 60 },
    { k: 'photo', q: 'Photo (optional)', type: 'photo' },
    { k: 'taken', q: 'Current status', type: 'chips', opts: [['', 'Available'], ['1', 'Taken for now – add a stamp']] }
  ];

  var saved = null;
  try { saved = JSON.parse(get(KEY) || 'null'); } catch (e) {}
  var mine = saved || {}, touched = !!saved && Object.keys(saved).some(function (k) { return k !== 'theme' && saved[k]; });
  var photo = null, step = 0;
  function data() { return touched ? mine : SAMPLE; }
  function themeKey() { return THEMES[mine.theme] ? mine.theme : 'koral'; }

  // ---------- מתנות ----------
  var m = location.hash.match(/matana=(mitztaref|zahav)/);
  if (m) { set('sh-' + m[1], '1'); mine.theme = m[1]; set(KEY, JSON.stringify(mine)); history.replaceState(null, '', location.pathname + location.search); }
  function unlocked(k) { var gift = THEMES[k].gift; return !gift || get('sh-' + gift) === '1' || (gift === 'mitztaref' && !!get('sh-me')); }

  // ---------- ציור ----------
  var cv = $('sk-canvas'), W = 1080;
  function lines(x, text, max) {
    var out = [];
    String(text).split('\n').forEach(function (par) {
      var line = '';
      par.split(/\s+/).forEach(function (w) {
        while (x.measureText(w).width > max) { var i = w.length - 1; while (i > 1 && x.measureText(w.slice(0, i)).width > max) i--; if (line) { out.push(line); line = ''; } out.push(w.slice(0, i)); w = w.slice(i); }
        var t = line ? line + ' ' + w : w;
        if (x.measureText(t).width > max && line) { out.push(line); line = w; } else line = t;
      });
      if (line) out.push(line);
    });
    return out;
  }
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function heart(x, cx, cy, s, color) {
    x.fillStyle = color; x.beginPath(); x.moveTo(cx, cy + s * .35);
    x.bezierCurveTo(cx - s, cy - s * .25, cx - s * .45, cy - s * .9, cx, cy - s * .35);
    x.bezierCurveTo(cx + s * .45, cy - s * .9, cx + s, cy - s * .25, cx, cy + s * .35); x.fill();
  }
  var F = 'Heebo, "Segoe UI", Arial, sans-serif';
  function paint(x, d, t, H, dry) {
    x.direction = 'ltr'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    if (!dry) {
      var gr = x.createLinearGradient(0, 0, W * .4, H); gr.addColorStop(0, t.bg[0]); gr.addColorStop(1, t.bg[1]);
      x.fillStyle = gr; x.fillRect(0, 0, W, H);
      x.globalAlpha = .55; heart(x, 110, 120, 70, t.dot); heart(x, 215, 215, 32, t.dot); heart(x, W - 90, H - 120, 55, t.dot); x.globalAlpha = 1;
      if (t.frame) { x.strokeStyle = t.frame; x.lineWidth = 10; rr(x, 22, 22, W - 44, H - 44, 40); x.stroke(); x.lineWidth = 3; rr(x, 42, 42, W - 84, H - 84, 28); x.stroke(); }
    }
    var y = 70;
    x.textAlign = 'center';
    if (t.ribbon) { if (!dry) { x.font = '700 30px ' + F; var rw = x.measureText(t.ribbon).width + 70; x.fillStyle = t.main; rr(x, W / 2 - rw / 2, y, rw, 56, 28); x.fill(); x.fillStyle = '#fff'; x.fillText(t.ribbon, W / 2, y + 38); } y += 84; }
    if (photo) {
      var r = 175, cx = W / 2, cy = y + r;
      if (!dry) {
        x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip();
        var s = Math.max(2 * r / photo.width, 2 * r / photo.height), pw = photo.width * s, ph = photo.height * s;
        x.drawImage(photo, cx - pw / 2, cy - ph * .45, pw, ph); x.restore();
        x.strokeStyle = '#fff'; x.lineWidth = 12; x.beginPath(); x.arc(cx, cy, r + 4, 0, 7); x.stroke();
      }
      y += 2 * r + 30;
    }
    x.font = '800 92px ' + F; if (!dry) { x.fillStyle = t.main; x.fillText((d.name || 'Your name') + (d.age ? ', ' + d.age : ''), W / 2, y + 80); } y += 105;
    var sub = [d.city || d.area, d.status, d.height ? 'Height ' + d.height : '', d.life].filter(Boolean).join('  •  ');
    if (sub) { x.font = '500 36px ' + F; lines(x, sub, W - 160).forEach(function (l) { if (!dry) { x.fillStyle = t.ink; x.fillText(l, W / 2, y + 40); } y += 48; }); }
    y += 36; x.textAlign = 'left';
    function box(title, text) {
      if (!text) return;
      x.font = '400 37px ' + F; var ls = lines(x, text, W - 220), h = 92 + ls.length * 52;
      if (!dry) {
        x.fillStyle = t.box; x.globalAlpha = .93; rr(x, 60, y, W - 120, h, 30); x.fill(); x.globalAlpha = 1;
        x.font = '800 34px ' + F; x.fillStyle = t.main; x.fillText(title, 110, y + 56);
        x.font = '400 37px ' + F; x.fillStyle = t.ink; ls.forEach(function (l, i) { x.fillText(l, 110, y + 112 + i * 52); });
      }
      y += h + 22;
    }
    box('A little about me', d.about);
    box(d.gender === 'f' ? 'Who I’m looking for' : 'Who I’m looking for', [d.want, d.ages ? 'Ages: ' + d.ages : ''].filter(Boolean).join('\n'));
    box(d.gender === 'f' ? 'Work / studies' : 'Work / studies', d.work);
    box('Family', d.family);
    box('Contact', d.contact);
    x.textAlign = 'center';
    if (!dry) { x.font = '600 28px ' + F; x.fillStyle = t.main; x.fillText('Built free on "Kesher LaChayim" · hakelim.com/kelim/shiduchim', W / 2, H - 52); }
    return y + 100;
  }
  function render() {
    var d = data(), t = THEMES[themeKey()], x = cv.getContext('2d');
    cv.width = W; cv.height = 10;
    var H = Math.max(1350, Math.ceil(paint(x, d, t, 1350, true)));
    cv.height = H; x = cv.getContext('2d'); paint(x, d, t, H, false);
    if (d.taken) {
      x.save(); x.translate(250, 330); x.rotate(-0.32); x.direction = 'ltr'; x.textAlign = 'center';
      x.fillStyle = 'rgba(255,255,255,.92)'; rr(x, -220, -62, 440, 112, 20); x.fill(); x.strokeStyle = '#c0261c'; x.lineWidth = 8; x.stroke();
      x.fillStyle = '#c0261c'; x.font = '800 54px ' + F; x.fillText('Taken for now', 0, 12); x.restore();
    }
    cv.setAttribute('aria-label', 'Shidduch resume' + (touched ? '' : ' sample') + ': ' + [d.name, d.age, d.city, d.about].filter(Boolean).join(', '));
    $('sk-demo').hidden = touched;
  }

  // ---------- שאלות ----------
  function save() { set(KEY, JSON.stringify(mine)); }
  function change(k, v) { if (!touched) { touched = true; } mine[k] = v; save(); render(); }
  function show() {
    var s = STEPS[step], box = $('sk-q'); box.textContent = '';
    $('sk-bar').style.width = Math.round((step + 1) / STEPS.length * 100) + '%';
    $('sk-n').textContent = 'Question ' + (step + 1) + ' of ' + STEPS.length;
    var h = document.createElement('h2'); h.className = 'sh-step-h'; h.id = 'sk-h'; h.textContent = s.q; box.appendChild(h);
    if (s.type === 'chips') {
      var wrap = document.createElement('div'); wrap.className = 'sh-chips';
      var opts = typeof s.opts === 'function' ? s.opts() : s.opts;
      opts.forEach(function (o) {
        var v = Array.isArray(o) ? o[0] : o, label = Array.isArray(o) ? o[1] : o, b = document.createElement('button');
        b.type = 'button'; b.textContent = ({'צפון': 'North (צפון)', 'חיפה והקריות': 'Haifa and the Krayot (חיפה והקריות)', 'שרון': 'Sharon (שרון)', 'מרכז': 'Center (מרכז)', 'ירושלים והסביבה': 'Jerusalem area (ירושלים והסביבה)', 'יהודה ושומרון': 'Judea and Samaria (יהודה ושומרון)', 'שפלה': 'Shfela (שפלה)', 'דרום': 'South (דרום)', 'חו"ל': 'Abroad (חו"ל)'})[label] || label; b.setAttribute('aria-pressed', (mine[s.k] || '') === v && (s.k !== 'taken' || touched) ? 'true' : 'false');
        b.onclick = function () { change(s.k, v); if (step < STEPS.length - 1) { step++; show(); } else finish(); };
        wrap.appendChild(b);
      });
      box.appendChild(wrap);
      if (s.free) box.appendChild(input(s, 'or in your own words', 30));
    } else if (s.type === 'photo') {
      var lab = document.createElement('label'); lab.className = 'sh-f'; lab.textContent = 'Choose a photo from your phone (it stays with you, unless you upload the card to the database)';
      var f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*';
      f.onchange = function () { takePhoto(f.files[0]); };
      lab.appendChild(f); box.appendChild(lab);
      var p = document.createElement('p'); p.className = 'sh-msg';
      var a = document.createElement('a'); a.className = 'gold'; a.href = '/kelim/shiduchim/tmuna/'; a.textContent = 'First improve the photo: cropping, light and background';
      p.appendChild(a); box.appendChild(p);
      if (photo) { var rm = document.createElement('button'); rm.type = 'button'; rm.className = 'sh-link'; rm.textContent = 'Remove the photo'; rm.onclick = function () { photo = null; set(PKEY, ''); render(); show(); }; box.appendChild(rm); }
    } else {
      box.appendChild(input(s, s.ph || '', s.max));
      if (s.tpl) {
        var tw = document.createElement('div'); tw.className = 'sh-chips';
        s.tpl().forEach(function (text, i) {
          var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Wording ' + (i + 1) + ': ' + text.slice(0, 26) + '…';
          b.onclick = function () { change(s.k, text); box.querySelector('textarea').value = text; };
          tw.appendChild(b);
        });
        box.appendChild(tw);
      }
    }
    $('sk-prev').disabled = step === 0;
    $('sk-next').textContent = step === STEPS.length - 1 ? 'Finish' : 'Next';
  }
  function input(s, ph, max) {
    var i = document.createElement(s.area ? 'textarea' : 'input'), w = document.createElement('div'); w.className = 'sh-f';
    if (!s.area) { i.type = s.type === 'number' ? 'number' : 'text'; if (s.type === 'number') { i.min = 18; i.max = 99; i.inputMode = 'numeric'; } }
    i.placeholder = ph; if (max) i.maxLength = max; i.value = mine[s.k] || ''; i.setAttribute('aria-labelledby', 'sk-h');
    i.oninput = function () { change(s.k, i.value); };
    i.onkeydown = function (e) { if (e.key === 'Enter' && !s.area) { e.preventDefault(); $('sk-next').click(); } };
    w.appendChild(i); return w;
  }
  function finish() { $('sk-done').scrollIntoView({ behavior: 'smooth', block: 'center' }); used('finish'); if (touched && window.shEv) window.shEv('card_built', true); }
  $('sk-prev').onclick = function () { if (step) { step--; show(); } };
  $('sk-next').onclick = function () {
    if (STEPS[step].k === 'age' && mine.age && +mine.age < 18) { $('sk-msg').textContent = 'The card and the database are for ages 18 and up.'; return; }
    $('sk-msg').textContent = '';
    if (step < STEPS.length - 1) { step++; show(); } else finish();
  };
  $('sk-reset').onclick = function () {
    if (!window.confirm('Delete the details and the photo from the phone and start over?')) return;
    mine = {}; touched = false; photo = null; step = 0; set(KEY, ''); set(PKEY, ''); themes(); show(); render();
  };

  // ---------- תמונה ----------
  function loadPhoto(url) { var im = new Image(); im.onload = function () { photo = im; render(); }; im.src = url; }
  function takePhoto(file) {
    if (!file) return;
    var u = URL.createObjectURL(file), im = new Image();
    im.onload = function () {
      var k = Math.min(1, 800 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      var d = c.toDataURL('image/jpeg', .88); URL.revokeObjectURL(u);
      if (!touched) { touched = true; save(); }
      set(PKEY, d); loadPhoto(d); used('photo'); show();
    };
    im.onerror = function () { $('sk-msg').textContent = 'I couldn’t read the photo. Try JPG or PNG.'; };
    im.src = u;
  }

  // ---------- עיצובים ----------
  function themes() {
    var w = $('sk-themes'); w.textContent = '';
    Object.keys(THEMES).forEach(function (k) {
      var t = THEMES[k], b = document.createElement('button'), i = document.createElement('i');
      b.type = 'button'; i.style.background = 'linear-gradient(135deg,' + t.main + ' 50%,' + t.bg[0] + ' 50%)'; b.appendChild(i);
      b.appendChild(document.createTextNode(t.name + (unlocked(k) ? '' : ' 🔒')));
      b.setAttribute('aria-pressed', themeKey() === k ? 'true' : 'false');
      b.onclick = function () {
        if (!unlocked(k)) { $('sk-lock').textContent = t.gift === 'zahav' ? 'The Golden card opens when two friends sign up through your link. No one to invite? Write to me on your personal page and I’ll try to prepare one for you.' : 'This design is a gift for those who join the opening list – free.'; return; }
        $('sk-lock').textContent = ''; mine.theme = k; save(); themes(); render(); used('theme');
      };
      w.appendChild(b);
    });
  }

  // ---------- הורדה ----------
  function name(ext) { return 'kartis-shiduchim.' + ext; }
  function dl(blob, n) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = n; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 30000); }
  function png() { return new Promise(function (r) { cv.toBlob(r, 'image/png'); }); }
  // PDF של עמוד אחד: תמונת JPEG בגודל העמוד
  function pdf(src) {
    var cv2 = src || cv, bin = atob(cv2.toDataURL('image/jpeg', .92).split(',')[1]), img = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) img[i] = bin.charCodeAt(i);
    var pw = 595, ph = Math.round(595 * cv2.height / cv2.width), enc = new TextEncoder(), parts = [], len = 0, off = [];
    function add(x) { var b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; }
    function obj(n, head, stream) { off[n] = len; add(n + ' 0 obj\n' + head + '\n'); if (stream) { add('stream\n'); add(stream); add('\nendstream\n'); } add('endobj\n'); }
    var content = 'q ' + pw + ' 0 0 ' + ph + ' 0 0 cm /I Do Q';
    add('%PDF-1.4\n');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pw + ' ' + ph + '] /Resources << /XObject << /I 4 0 R >> >> /Contents 5 0 R >>');
    obj(4, '<< /Type /XObject /Subtype /Image /Width ' + cv2.width + ' /Height ' + cv2.height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + img.length + ' >>', img);
    obj(5, '<< /Length ' + content.length + ' >>', content);
    var xref = len; add('xref\n0 6\n0000000000 65535 f \n');
    for (var n = 1; n <= 5; n++) add(('000000000' + off[n]).slice(-10) + ' 00000 n \n');
    add('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF');
    return new Blob(parts, { type: 'application/pdf' });
  }
  window.shKartisPdf = pdf;
  // כרטיס ריק להדפסה (A4): שורות למילוי ביד, בלי תלות בפרטים שנשמרו
  function blank() {
    var c = document.createElement('canvas'); c.width = W; c.height = 1527;
    var x = c.getContext('2d'), y = 230;
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, c.height);
    x.direction = 'ltr'; x.textAlign = 'center'; x.fillStyle = '#1f63b5'; x.font = '800 70px ' + F; x.fillText("Shidduch card", W / 2, 130);
    x.textAlign = 'left'; x.strokeStyle = '#9aa7b8'; x.lineWidth = 2;
    function line(at) { x.beginPath(); x.moveTo(80, at); x.lineTo(W - 80, at); x.stroke(); }
    [["First name", 1], ["Age", 1], ["Where you live", 1], ["Height", 1], ["Marital status", 1], ["Religious lifestyle / community", 1], ["Work or studies", 1], ["About the family", 2], ["A little about me", 4], ["Who I’m looking for", 4], ["Age range", 1], ["Contact", 1]].forEach(function (f) {
      x.fillStyle = '#17253a'; x.font = '700 30px ' + F; x.fillText(f[0] + ':', 80, y);
      if (f[1] === 1) { line(y + 12); y += 64; return; }
      for (var i = 0; i < f[1]; i++) { y += 46; line(y + 12); }
      y += 64;
    });
    x.textAlign = 'center'; x.fillStyle = '#5b6778'; x.font = '500 24px ' + F; x.fillText('hakelim.com/kelim/shiduchim/kartis/en', W / 2, c.height - 30);
    return c;
  }
  $('sk-blank').onclick = function () { dl(pdf(blank()), 'kartis-shiduchim-blank.pdf'); used('blank'); };
  function ready() { if (touched) return true; $('sk-msg2').textContent = 'This is the sample. First fill in your own name and details, and then your card will be ready to download.'; return false; }
  $('sk-png').onclick = function () { if (ready()) png().then(function (b) { dl(b, name('png')); used('png'); if (window.shEv) window.shEv('card_download', true); }); };
  $('sk-pdf').onclick = function () { if (ready()) { dl(pdf(), name('pdf')); used('pdf'); if (window.shEv) window.shEv('card_download', true); } };
  $('sk-share').onclick = function () {
    if (!ready()) return;
    png().then(function (b) {
      var f = new File([b], name('png'), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function () {}); used('share'); }
      else { dl(b, name('png')); $('sk-msg2').textContent = 'The image was downloaded to your device. Attach it on WhatsApp or by email.'; }
    });
  };

  // אחרי הכרטיס: הצטרפות (כפתור אחד גדול) ושיתוף לשניים-שלושה חברים עם קישור אישי + utm
  (function () {
    var j = $('sk-join'), f = $('sk-friends-wa');
    if (j) j.addEventListener('click', function () { if (window.shEv) window.shEv('join_click'); });
    if (f) {
      var text = 'I built a shidduch resume for free, with no sign-up, in 2 minutes – maybe it’s right for you too? ';
      f.addEventListener('click', function () { var u = window.shInvite ? window.shInvite('kartis') : 'https://hakelim.com/kelim/shiduchim/'; f.href = 'https://wa.me/?text=' + encodeURIComponent(text + u); if (window.shEv) window.shEv('share_click'); });
      f.href = 'https://wa.me/?text=' + encodeURIComponent(text + 'https://hakelim.com/kelim/shiduchim/');
    }
  })();

  var p = get(PKEY); if (p) loadPhoto(p);
  themes(); show(); render();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
})();
