// הזמנה להפרשת חלה – מיזם הכלים (/kelim/eruim/hazmana/hafrashat-challah/). הכול בדפדפן, הפרטים נשמרים רק במכשיר.
// העיטורים (חלה קלועה, שיבולים, פרחים) מצוירים כאן על canvas ‏1080×1350.
(function () {
  'use strict';
  var W = 1080, H = 1350, STORE = 'eruim-hafrashat-challah';
  var SERIF = '"Frank Ruhl Libre", "David Libre", serif', SANS = '"Assistant", Arial, sans-serif';
  var DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Shabat'];
  var MONTHS = { tishri: 'Tishrei', tishrei: 'Tishrei', heshvan: 'Cheshvan', cheshvan: 'Cheshvan', kislev: 'Kislev', tevet: 'Tevet', shevat: 'shevet (tribu)', 'adar i': 'Adar I', 'adar ii': 'Adar II', adar: 'Adar', nisan: 'Nisan', iyar: 'Iyar', sivan: 'Sivan', tamuz: 'Tammuz', tammuz: 'Tammuz', av: 'Padre', elul: 'Elul' };

  // ---------- תאריך עברי ----------
  function gem(n) {
    var ones = ['', 'U', 'En el ', 'C', 'D', 'Un ', 'y', 'Z', 'C', 'Tet'], tens = ['', 'Y', 'Kaf', 'L', 'M', 'N', 'Sámej', 'A', 'Pe', 'N'], hunds = ['', 'K', 'Resh', 'S', 'T'];
    var s = '';
    while (n >= 400) { s += 'T'; n -= 400; }
    s += hunds[Math.floor(n / 100)]; n %= 100;
    if (n === 15) s += '15'; else if (n === 16) s += '16'; else { s += tens[Math.floor(n / 10)]; s += ones[n % 10]; }
    return s.length === 1 ? s + '׳' : s.slice(0, -1) + '״' + s.slice(-1);
  }
  function hebrew(d) {
    var o = {};
    new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
    var mon = MONTHS[(o.month || '').toLowerCase()] || o.month;
    return gem(parseInt(o.day, 10)) + ' de ' + mon + ' ' + gem(parseInt(o.year, 10) % 1000);
  }
  function parseDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null;
  }
  // שורות התאריך: היום בשבוע והלועזי, והעברי. night = אחרי השקיעה, ואז היום העברי הוא של מחר ("אור ל…").
  function dateLines(s, night) {
    var d = parseDate(s);
    if (!d) return [];
    var h = d;
    if (night) h = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 12);
    return ['Día ' + DAYS[d.getDay()] + (night ? ' por la noche' : '') + ', ' + d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(),
      (night ? 'Víspera de ' : '') + hebrew(h)];
  }

  var KINDS = {
    kala: { label: 'Para la novia', title: 'Hafrashat Jalá', intro: 'Con alegría y emoción\nlo invitamos a una velada de Hafrashat Jalá\nen honor de la novia', name: 'Shira', end: 'Venga a rezar, bendecir y alegrarse con ella', hosts: 'Lo esperan: mamá y las hermanas' },
    bat: { label: 'Para una bat mitzvá', title: 'Separación de jalá', intro: 'Celebro mi bat mitzvá\ny tengo el privilegio de la mitzvá de separar jalá', name: 'Tamar', end: 'Me encantaría que viniera a celebrar conmigo', hosts: 'Padres: La familia Levi' },
    hina: { label: 'Para una henná', title: 'Alheña y Hafrashat Jalá', intro: 'Una velada de raíces, canto y bendición\nantes de la boda de', name: 'Ortal', end: 'Venga con vestimenta tradicional y con un corazón alegre', hosts: 'Las familias Ohayon y Dahan' },
    refua: { label: 'Por sanación', title: 'Hafrashat Jalá', intro: 'Mujeres reunidas para separar jalá y rezar\npor una recuperación completa', name: 'Miriam bat Sarah', end: 'Cada plegaria suma. Lo esperamos', hosts: 'Organizan: los vecinos del edificio' },
    nashim: { label: 'Velada de mujeres', title: 'Velada de separación de jalá', intro: 'Una velada de mujeres de masa, bendición y oración\nen la casa de', name: 'La familia Cohen', end: 'Puede traer a una amiga', hosts: '' }
  };
  var THEMES = {
    zahav: { name: 'Trigo y oro', bg: ['#fdf6e3', '#f3e2b8'], ink: '#4a3410', accent: '#8a5a00', orn: 'wheat' },
    vared: { name: 'Rosa floral', bg: ['#fdeef2', '#f8d3de'], ink: '#5b1f35', accent: '#a62b58', orn: 'flowers' },
    zait: { name: 'Verde oliva', bg: ['#f3f4e8', '#dde2c4'], ink: '#2f3a17', accent: '#55661d', orn: 'leaves' },
    laila: { name: 'Noche y oro', bg: ['#1b2347', '#0b0f24'], ink: '#fbf3dd', accent: '#e8c46a', orn: 'stars' },
    tchelet: { name: 'Celeste', bg: ['#eef7fc', '#cfe6f5'], ink: '#10354f', accent: '#14618f', orn: 'arch' },
    lavan: { name: 'Blanco imprimible', bg: ['#ffffff', '#ffffff'], ink: '#1c1c1c', accent: '#6b4a00', orn: 'line' }
  };

  // ---------- עיטורים ----------
  function oval(c, x, y, rx, ry, rot, fill, stroke, lw) {
    c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 3; c.stroke(); }
  }
  function challah(c, x, y, s) {
    var i, p;
    oval(c, x, y + 8 * s, 150 * s, 40 * s, 0, '#a9661c');
    for (i = 0; i < 6; i++) {
      p = (i - 2.5) / 2.5;
      var rx = (34 - Math.abs(p) * 10) * s, ry = (56 - Math.abs(p) * 20) * s;
      oval(c, x + p * 118 * s, y - 6 * s, rx, ry, (i % 2 ? -1 : 1) * .75, '#d9942f', '#8a4f10', 3 * s);
      oval(c, x + p * 118 * s - 6 * s, y - 22 * s, rx * .4, ry * .22, (i % 2 ? -1 : 1) * .75, '#efb95a');
    }
  }
  function wheat(c, x, y, ang, color) {
    c.save(); c.translate(x, y); c.rotate(ang);
    c.strokeStyle = color; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(14, -110, 0, -230); c.stroke();
    for (var i = 0; i < 6; i++) { oval(c, -14, -120 - i * 22, 8, 20, -.6, color); oval(c, 18, -120 - i * 22, 8, 20, .6, color); }
    oval(c, 1, -252, 8, 22, 0, color); c.restore();
  }
  function flower(c, x, y, r, color) {
    for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; oval(c, x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7, r * .62, r * .36, a, color); }
    oval(c, x, y, r * .32, r * .32, 0, '#f4c95d');
  }
  function ornaments(c, t) {
    var a = t.accent, i;
    c.strokeStyle = a; c.lineWidth = 6; c.strokeRect(34, 34, W - 68, H - 68);
    c.lineWidth = 2; c.strokeRect(50, 50, W - 100, H - 100);
    var corners = [[110, 110], [W - 110, 110], [110, H - 110], [W - 110, H - 110]];
    if (t.orn === 'wheat') { wheat(c, 105, 350, .15, a); wheat(c, 155, 340, .55, a); wheat(c, W - 105, 350, -.15, a); wheat(c, W - 155, 340, -.55, a); }
    else if (t.orn === 'flowers') corners.forEach(function (p, k) { flower(c, p[0], p[1], 52, '#d9618a'); flower(c, p[0] + (k % 2 ? -78 : 78), p[1] - (k > 1 ? -6 : 6), 28, '#eb97b2'); flower(c, p[0], p[1] + (k > 1 ? -78 : 78), 28, '#eb97b2'); });
    else if (t.orn === 'leaves') corners.forEach(function (p, k) {
      var sx = k % 2 ? -1 : 1, sy = k > 1 ? -1 : 1;
      for (i = 0; i < 5; i++) { oval(c, p[0] + sx * i * 42, p[1] - sy * 14, 28, 11, sx * sy * .7, a); oval(c, p[0] - sx * 14, p[1] + sy * i * 42, 11, 28, -sx * sy * .7, a); }
    });
    else if (t.orn === 'stars') {
      c.fillStyle = a;
      for (i = 0; i < 46; i++) { var px = 80 + (i * 389) % (W - 160), py = i % 2 ? 80 + (i * 47) % 210 : H - 80 - (i * 31) % 90; c.beginPath(); c.arc(px, py, 2 + i % 4, 0, 7); c.fill(); }
    } else if (t.orn === 'arch') { c.lineWidth = 8; c.beginPath(); c.moveTo(90, H - 90); c.lineTo(90, 440); c.bezierCurveTo(90, -10, W - 90, -10, W - 90, 440); c.lineTo(W - 90, H - 90); c.stroke(); }
  }

  // ---------- ציור ההזמנה ----------
  function wrap(c, text, max) {
    var out = [];
    String(text || '').split('\n').forEach(function (par) {
      var cur = '';
      par.split(/\s+/).filter(Boolean).forEach(function (w) {
        var t = cur ? cur + ' ' + w : w;
        if (!cur || c.measureText(t).width <= max) cur = t; else { out.push(cur); cur = w; }
      });
      if (cur) out.push(cur);
    });
    return out;
  }
  function blocks(d, t) {
    var b = [];
    function add(text, size, weight, fam, color, gap) { if (String(text || '').trim()) b.push({ text: text, size: size, weight: weight, fam: fam, color: color, gap: gap }); }
    add(d.title, 88, 700, SERIF, t.accent, 10);
    add(d.intro, 42, 500, SANS, t.ink, 30);
    add(d.name, 96, 700, SERIF, t.accent, 6);
    var dl = dateLines(d.date, d.night);
    add(dl.join('\n'), 46, 700, SANS, t.ink, 30);
    add(d.time ? 'A las ' + d.time.replace(/^0(\d)/, '$1') : '', 46, 700, SANS, t.ink, 4);
    add(d.place, 42, 500, SANS, t.ink, 14);
    add(d.end, 42, 500, SERIF, t.ink, 30);
    add(d.hosts, 34, 500, SANS, t.ink, 20);
    add(d.rsvp ? 'RSVP: ' + d.rsvp : '', 34, 700, SANS, t.accent, 14);
    return b;
  }
  function draw(canvas, d) {
    var c = canvas.getContext('2d'), t = THEMES[d.theme] || THEMES.zahav;
    canvas.width = W; canvas.height = H;
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, t.bg[0]); g.addColorStop(1, t.bg[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    ornaments(c, t);
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'top';
    c.font = '500 28px ' + SANS; c.fillStyle = t.ink; c.fillText('BS"D', W - 130, 66);
    challah(c, W / 2, 168, 1);
    var top = 262, room = H - 90 - top, k = 1, list = blocks(d, t), total;
    // מקטינים את האותיות עד שהכול נכנס, כדי שטקסט ארוך לא ייחתך
    for (;;) {
      total = 0;
      list.forEach(function (b) { c.font = b.weight + ' ' + Math.round(b.size * k) + 'px ' + b.fam; b.lines = wrap(c, b.text, W - 240); total += b.lines.length * b.size * k * 1.26 + b.gap * k; });
      if (total <= room || k < .45) break;
      k -= .04;
    }
    var y = top + Math.max(0, (room - total) / 2);
    list.forEach(function (b) {
      y += b.gap * k;
      c.font = b.weight + ' ' + Math.round(b.size * k) + 'px ' + b.fam; c.fillStyle = b.color;
      b.lines.forEach(function (l) { c.fillText(l, W / 2, y, W - 200); y += b.size * k * 1.26; });
    });
  }
  function waText(d) {
    var dl = dateLines(d.date, d.night);
    return [d.title, d.intro, d.name, '', dl.join(' · '), d.time ? 'A las ' + d.time : '', d.place, '', d.end, d.hosts, d.rsvp ? 'RSVP: ' + d.rsvp : '']
      .filter(function (x, i, a) { return x || (x === '' && a[i - 1]); }).join('\n').trim();
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { gem: gem, hebrew: hebrew, dateLines: dateLines, waText: waText, KINDS: KINDS }; return; }

  var canvas = document.getElementById('ch-canvas');
  if (!canvas) return;
  function $(id) { return document.getElementById(id); }
  var FIELDS = ['title', 'intro', 'name', 'date', 'time', 'place', 'end', 'hosts', 'rsvp'];
  // דוגמה מלאה בכניסה: יום חמישי בעוד כשלושה שבועות
  function sample(kind) {
    var d = new Date(); d.setDate(d.getDate() + 18); while (d.getDay() !== 4) d.setDate(d.getDate() + 1);
    var iso = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    var k = KINDS[kind];
    return { kind: kind, theme: 'zahav', night: false, title: k.title, intro: k.intro, name: k.name, date: iso, time: '19:30', place: 'En la casa de la familia Levi, calle HaZayit 8, Modiin', end: k.end, hosts: k.hosts, rsvp: '' };
  }
  var S = sample('kala'), touched = false;
  try {
    var sv = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (sv && KINDS[sv.kind]) { for (var key in S) if (typeof sv[key] === typeof S[key]) S[key] = sv[key]; touched = true; }
  } catch (e) {}
  function save() { touched = true; try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} }
  function used(how) { try { if (window.toolUsed) window.toolUsed('eruim_hazmana_challah', { how: how }); } catch (e) {} }
  function say(t) { $('ch-msg').textContent = t; }
  function render() {
    draw(canvas, S);
    canvas.setAttribute('aria-label', 'Vista previa de la invitación: ' + waText(S).replace(/\n+/g, ', '));
  }
  function sync() {
    FIELDS.forEach(function (f) { $('ch-' + f).value = S[f]; });
    $('ch-night').checked = S.night;
    [].forEach.call(document.querySelectorAll('[data-kind]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-kind') === S.kind)); });
    [].forEach.call(document.querySelectorAll('[data-theme-id]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-id') === S.theme)); });
  }
  FIELDS.forEach(function (f) { $('ch-' + f).addEventListener('input', function () { S[f] = this.value; save(); render(); }); });
  $('ch-night').addEventListener('change', function () { S.night = this.checked; save(); render(); });
  function chip(box, attr, id, label, on) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute(attr, id); b.textContent = label;
    b.addEventListener('click', on); $(box).appendChild(b);
  }
  Object.keys(KINDS).forEach(function (id) {
    chip('ch-kinds', 'data-kind', id, KINDS[id].label, function () {
      // מחליפים רק את הנוסח; מה שכבר הוקלד (תאריך, מקום, טלפון, ושם שהוחלף) נשאר
      var old = KINDS[S.kind], k = KINDS[id];
      ['title', 'intro', 'end'].forEach(function (f) { S[f] = k[f]; });
      ['name', 'hosts'].forEach(function (f) { if (!touched || S[f] === old[f]) S[f] = k[f]; });
      S.kind = id; sync(); save(); render();
    });
  });
  Object.keys(THEMES).forEach(function (id) {
    chip('ch-themes', 'data-theme-id', id, THEMES[id].name, function () { S.theme = id; sync(); save(); render(); });
  });
  function blob(cb) { draw(canvas, S); canvas.toBlob(function (b) { if (b) cb(b); else say('No pudimos crear la imagen. Intente de nuevo.'); }, 'image/png'); }
  function download(b) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'hazmana-hafrashat-challah.png';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 30000);
  }
  $('ch-share').addEventListener('click', function () {
    blob(function (b) {
      var f = null; try { f = new File([b], 'hazmana.png', { type: 'image/png' }); } catch (e) {}
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).then(function () { used('wa'); }).catch(function () {});
      else { download(b); say('La imagen se descargó en su dispositivo. Adjúntela en WhatsApp como cualquier foto.'); used('download'); }
    });
  });
  $('ch-down').addEventListener('click', function () { blob(function (b) { download(b); say('La invitación se descargó en su dispositivo ✓'); used('download'); }); });
  $('ch-print').addEventListener('click', function () {
    draw(canvas, S);
    var im = $('ch-printimg');
    im.onload = function () { used('print'); window.print(); };
    im.src = canvas.toDataURL('image/png');
  });
  $('ch-watext').addEventListener('click', function () { this.href = 'https://wa.me/?text=' + encodeURIComponent(waText(S)); used('wa'); });
  $('ch-reset').addEventListener('click', function () {
    var th = S.theme; S = sample(S.kind); S.theme = th; touched = false;
    try { localStorage.removeItem(STORE); } catch (e) {}
    sync(); render(); say('Volver al ejemplo.');
  });
  // העתקת נוסח מוכן
  [].forEach.call(document.querySelectorAll('[data-nusach]'), function (b) {
    b.addEventListener('click', function () {
      var t = b.parentNode.querySelector('.ch-ntext').textContent.trim();
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = 'Copiado ✓'; used('copy'); }, function () { b.textContent = 'No se copió. Seleccione el texto y cópielo'; });
      setTimeout(function () { b.textContent = 'Copiar el texto'; }, 3000);
    });
  });
  sync(); render();
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('700 80px "Frank Ruhl Libre"', 'ABC'), document.fonts.load('500 40px "Assistant"', 'ABC')]).then(render, function () {});
})();
