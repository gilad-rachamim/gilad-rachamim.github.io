// יארצייטים של הקהילה: שם + תאריך עברי של הפטירה -> מתי חל השנה, השבת שלפני, הודעה למשפחה, יומן ודף לתלייה.
// הלוח העברי מחושב בטלפון בעזרת Intl (בלי ספרייה ובלי שרת). הכול נשמר בטלפון (localStorage).
// לא מכריעים מנהג: בשנה מעוברת ובחודש בלי ל׳ – מציגים הערה "שואלים את הרב".
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('az-form');
  if (!form) return;
  var KEY = 'kelim-kehila-azkarot', TOOL = 'kehila_azkarot';
  var MK = ['Tishri', 'Heshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar', 'Adar I', 'Adar II', 'Nisan', 'Iyar', 'Sivan', 'Tamuz', 'Av', 'Elul'];
  var HM = { Tishri: 'Tichri', Heshvan: 'Hechvan', Kislev: 'Kislev', Tevet: 'Tévet', Shevat: 'Chevat', Adar: 'Adar', 'Adar I': 'Adar I', 'Adar II': 'Adar II', Nisan: 'Nissan', Iyar: 'Iyar', Sivan: 'Sivan', Tamuz: 'Tamouz', Av: 'Av', Elul: 'Éloul' };
  var WD = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  function gem(n) {
    var h = ['', '', '', '', '', '', '', '', '', ''], t = ['', '', '', '', '', '', '', '', '', ''], u = ['', '', '', '', '', '', '', '', '', ''];
    var o = h[Math.floor(n / 100)], r = n % 100;
    o += r === 15 ? '' : r === 16 ? '' : t[Math.floor(r / 10)] + u[r % 10];
    return o.length > 1 ? o.slice(0, -1) + '״' + o.slice(-1) : o + '׳';
  }
  function iso(d) { return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2); }
  function dm(s) { var p = s.split('-'); return +p[2] + '/' + +p[1]; }
  function addDays(s, n) { var p = s.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n)); return iso(d); }
  var HF;
  try { HF = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', timeZone: 'UTC' }); } catch (e) { HF = null; }
  function hparts(s) {
    var p = s.split('-'), o = {};
    HF.formatToParts(new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]))).forEach(function (x) { o[x.type] = x.value; });
    return { d: +o.day, m: o.month };
  }
  function hlabel(d, m) { return (d === 1 ? '1er' : d) + ' ' + HM[m]; }
  // טבלה של 390 הימים הבאים (שנה עברית ארוכה היא 385 ימים)
  var now = new Date(), T0 = iso(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))), TAB = [];
  if (HF) for (var i = 0; i < 390; i++) { var s = addDays(T0, i), hp = hparts(s); TAB.push({ s: s, d: hp.d, m: hp.m, wd: new Date(s + 'T12:00:00Z').getUTCDay() }); }
  function mm(stored, m) {
    if (stored === m) return true;
    if (stored === 'Adar') return m === 'Adar I' || m === 'Adar II';
    if (stored === 'Adar I' || stored === 'Adar II') return m === 'Adar';
    return false;
  }
  function occ(r) {
    var e = -1, f = -1;
    for (var i = 0; i < TAB.length; i++) {
      var x = TAB[i];
      if (mm(r.m, x.m) && x.d === r.d) { e = i; break; }
      if (r.d === 30 && f < 0 && mm(r.m, x.m) && x.d === 29 && TAB[i + 1] && TAB[i + 1].m !== x.m) f = i;
    }
    if (e < 0 && f < 0) return null;
    var o = { i: e, note: '' };
    if (f >= 0 && (e < 0 || f < e)) { o.i = f; o.note = 'Cette année, il n’y a pas de 30 ' + HM[r.m] + '. Demandez au rav quel jour retenir. Le 29 :'; }
    var x0 = TAB[o.i];
    o.s = x0.s; o.wd = x0.wd; o.hm = x0.m;
    if (r.m === 'Adar' && x0.m === 'Adar I') {
      for (var j = o.i + 1; j < TAB.length; j++) if (TAB[j].m === 'Adar II' && TAB[j].d === r.d) { o.s2 = TAB[j].s; break; }
    }
    if (r.m === 'Adar' && (x0.m === 'Adar I' || x0.m === 'Adar II')) o.note = 'Année embolismique : demandez au rav si c’est en Adar I ou en Adar II.';
    o.sat = x0.wd === 6 ? '' : addDays(x0.s, -(x0.wd + 1));
    return o;
  }
  function pick(i) { var x = TAB[Math.min(i, TAB.length - 1)]; return { d: x.d, m: x.m }; }
  // בכניסה הראשונה: דוגמה עם שמות בדויים, בתאריכים שנופלים השבוע, החודש ובהמשך השנה
  function demo() {
    var a = pick(3), b = pick(12), c = pick(26), d = pick(95), e = pick(210);
    return { demo: 1, shul: 'Synagogue Ohel Moshé', sig: 'Le gabbaï', theme: 'lavan', items: [
      { id: 'd1', name: 'Yaakov ben Sarah', d: a.d, m: a.m, fam: 'Le fils, Moshé', phone: '' },
      { id: 'd2', name: 'Mazal bat Ra’hel', d: b.d, m: b.m, fam: 'La fille, Orit', phone: '' },
      { id: 'd3', name: 'Avraham ben Messaouda', d: c.d, m: c.m, fam: 'Le petit-fils, Elia', phone: '' },
      { id: 'd4', name: 'Sim’ha bat Yakot', d: d.d, m: d.m, fam: '', phone: '' },
      { id: 'd5', name: '‘Haïm ben Esther', d: e.d, m: e.m, fam: 'Le frère, Chalom', phone: '' }
    ] };
  }
  var st = null;
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv && sv.items) st = sv; } catch (e) {}
  if (!st) st = HF ? demo() : { demo: 0, shul: '', sig: '', theme: 'lavan', items: [] };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how, theme: st.theme }); }
  function waNum(p) { var d = String(p || '').replace(/\D/g, ''); if (!d) return ''; if (d[0] === '0') d = '972' + d.slice(1); return d; }
  function when(o) { return '' + WD[o.wd] + ' ' + dm(o.s); }
  function msg(r, o) {
    var t = 'Chalom' + (r.fam ? ' ' + r.fam.replace(/^(le fils|la fille|le petit-fils|la petite-fille|le frère|la sœur|la femme|l[’']épouse|le mari|l[’']époux|le père|la mère),?\s*/i, '') : '') + ',\n' +
      'Le ' + when(o) + ' (' + hlabel(r.d, r.m) + ') tombera le yahrzeit de ' + r.name + ' z"l. Il commence la veille au soir, le ' + dm(addDays(o.s, -1)) + '.\n' +
      (st.shul || 'La synagogue') + ' aimerait vous honorer d’une montée à la Torah' + (o.sat && o.sat >= T0 ? ' le Chabbat précédent (' + dm(o.sat) + ')' : '') + ', et vous aider pour tout ce qu’il faut pour l’élévation de son âme.\nTenez-moi simplement au courant.' + (st.sig ? '\n' + st.sig : '');
    var n = waNum(r.phone);
    return (n ? 'https://wa.me/' + n : 'https://api.whatsapp.com/send') + '?text=' + encodeURIComponent(t);
  }
  function gcal(r, o) {
    var a = o.s.replace(/-/g, ''), b = addDays(o.s, 1).replace(/-/g, '');
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Yahrzeit : ' + r.name) + '&dates=' + a + '/' + b +
      '&details=' + encodeURIComponent(hlabel(r.d, r.m) + (r.fam ? '\nFamille : ' + r.fam + (r.phone ? ' ' + r.phone : '') : '') + '\nCommence la veille au soir.');
  }
  function card(x) {
    var r = x.r, o = x.o;
    if (!o) return '<div class="kh-item"><div class="top"><b>' + esc(r.name) + '</b><span>' + hlabel(r.d, r.m) + '</span></div><p class="warn">Date introuvable cette année. Vérifiez le jour et le mois.</p><div class="acts"><button type="button" data-del="' + r.id + '">Supprimer</button></div></div>';
    var days = o.i === 0 ? 'aujourd’hui' : o.i === 1 ? 'demain' : 'dans ' + o.i + ' jours';
    return '<div class="kh-item' + (o.i <= 7 ? ' soon' : '') + '"><div class="top"><b>' + esc(r.name) + '</b><span>' + hlabel(r.d, r.m) + ' · ' + days + '</span></div>' +
      (o.note ? '<p class="warn">' + o.note + '</p>' : '') +
      '<p><span class="lbl">Cette année :</span> ' + when(o) + (o.s2 ? ' ou ' + dm(o.s2) + ' (Adar II)' : '') + ' · commence le soir du ' + dm(addDays(o.s, -1)) + '</p>' +
      '<p><span class="lbl">Chabbat précédent :</span> ' + (o.sat ? dm(o.sat) + (o.sat < T0 ? ' (déjà passé)' : '') : 'Le yahrzeit tombe Chabbat') + (r.fam ? ' · <span class="lbl">Famille :</span> ' + esc(r.fam) : '') + '</p>' +
      '<div class="acts"><a href="' + msg(r, o) + '" target="_blank" rel="noopener" data-wa1="1">Message à la famille</a><a href="' + gcal(r, o) + '" target="_blank" rel="noopener" data-cal="1">Agenda</a><button type="button" data-del="' + r.id + '">Supprimer</button></div></div>';
  }
  function list() {
    return st.items.map(function (r) { return { r: r, o: HF ? occ(r) : null }; }).sort(function (a, b) { return (a.o ? a.o.i : 999) - (b.o ? b.o.i : 999); });
  }
  function draw() {
    $('az-demo').hidden = !st.demo;
    var L = list(), wk = L.filter(function (x) { return x.o && x.o.i <= 7; }), mo = L.filter(function (x) { return x.o && x.o.i > 7 && x.o.i <= 31; });
    $('az-week').innerHTML = wk.length ? wk.map(card).join('') : '<p class="kh-empty">Aucun yahrzeit dans la semaine qui vient.</p>';
    $('az-month').innerHTML = mo.length ? mo.map(card).join('') : '<p class="kh-empty">Pas d’autre yahrzeit dans le mois qui vient.</p>';
    $('az-all').innerHTML = L.length ? L.map(card).join('') : '<p class="kh-empty">Pas encore de noms. Inscrivez le premier ci-dessus.</p>';
    var th = st.theme || 'lavan';
    [].forEach.call($('az-theme').children, function (b) { b.classList.toggle('on', b.getAttribute('data-t') === th); });
    var c = $('az-card'); c.className = 'kh-card t-' + th;
    c.innerHTML = '<h3>Calendrier des yahrzeits' + (st.shul ? ' – ' + esc(st.shul) : '') + '</h3><p class="s2">Dans l’ordre à partir d’aujourd’hui, sur un an</p>' +
      '<table><thead><tr><th>Nom</th><th>Date hébraïque</th><th>Cette année</th><th>Chabbat avant</th></tr></thead><tbody>' +
      L.filter(function (x) { return x.o; }).map(function (x) { return '<tr><td class="rl">' + esc(x.r.name) + ' z"l</td><td>' + hlabel(x.r.d, x.r.m) + '</td><td>' + when(x.o) + (x.o.s2 ? ' / ' + dm(x.o.s2) : '') + '</td><td>' + (x.o.sat ? dm(x.o.sat) : 'Chabbat') + '</td></tr>'; }).join('') +
      '</tbody></table><p class="ft">Vous avez un yahrzeit et il ne figure pas ici ? Adressez-vous au gabbaï.</p>';
    var mt = 'Yahrzeits du mois qui vient' + (st.shul ? ' – ' + st.shul : '') + '\n\n' + wk.concat(mo).map(function (x) { return '• ' + x.r.name + ' z"l – ' + hlabel(x.r.d, x.r.m) + ' (' + when(x.o) + ')'; }).join('\n');
    $('az-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(mt);
  }
  // בחירת יום וחודש
  var ds = ''; for (var k = 1; k <= 30; k++) ds += '<option value="' + k + '">' + k + '</option>';
  $('az-d').innerHTML = ds;
  $('az-m').innerHTML = MK.map(function (m) { return '<option value="' + m + '">' + HM[m] + '</option>'; }).join('');
  if (HF) { var t0 = hparts(T0); $('az-d').value = String(t0.d); $('az-m').value = t0.m; }
  $('az-conv').addEventListener('click', function () {
    var v = $('az-greg').value, m = $('az-msg');
    if (!v || !HF) { m.textContent = 'Choisissez d’abord une date civile.'; return; }
    var h = hparts($('az-night').checked ? addDays(v, 1) : v);
    $('az-d').value = String(h.d); $('az-m').value = h.m;
    m.textContent = 'Date hébraïque : ' + hlabel(h.d, h.m) + ' ✓';
  });
  function fill() { $('az-shul').value = st.shul || ''; $('az-sig').value = st.sig || ''; }
  ['shul', 'sig'].forEach(function (k) { $('az-' + k).addEventListener('input', function () { st[k] = this.value.trim(); save(); draw(); }); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('az-name').value.trim(), m = $('az-msg');
    if (!name) { m.textContent = 'Il manque le nom du défunt.'; $('az-name').focus(); return; }
    if (st.demo) { st.items = []; st.demo = 0; }
    st.items.push({ id: 'z' + Date.now(), name: name, d: +$('az-d').value, m: $('az-m').value, fam: $('az-fam').value.trim(), phone: $('az-phone').value.trim() });
    save(); draw();
    m.textContent = 'Ajouté à la liste ✓';
    ['az-name', 'az-fam', 'az-phone', 'az-greg'].forEach(function (id) { $(id).value = ''; });
    used('add');
  });
  $('az-demo-x').addEventListener('click', function () { st.items = []; st.demo = 0; save(); draw(); });
  $('az-theme').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; st.theme = b.getAttribute('data-t'); save(); draw(); });
  document.querySelector('.tool').addEventListener('click', function (e) {
    var t = e.target.closest('[data-del],[data-wa1],[data-cal]'); if (!t) return;
    if (t.hasAttribute('data-wa1')) { used('wa'); return; }
    if (t.hasAttribute('data-cal')) { used('calendar'); return; }
    var id = t.getAttribute('data-del'), r = st.items.filter(function (x) { return x.id === id; })[0]; if (!r) return;
    if (!confirm('Supprimer ' + r.name + ' de la liste ?')) return;
    st.items = st.items.filter(function (x) { return x !== r; }); save(); draw();
  });
  $('az-print').addEventListener('click', function () { used('print'); window.print(); });
  $('az-wa').addEventListener('click', function () { used('wa'); });
  fill(); draw();
})();
