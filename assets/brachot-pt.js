// SPDX-License-Identifier: GPL-3.0-or-later
// ברכות מכל הלב (כלי קודש): ברכות מוכנות עם מילוי שם וסינון סגנון, מחולל ברכה אישית,
// ותזכורת שנתית ביומן (לועזי, עברי או שניהם) עם קישור שפותח את הברכה מוכנה. הכול בטלפון, בלי שרת.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function ev(name, p) { if (window.gtag) window.gtag('event', name, p || {}); }

  // ---------- העתקה ווטסאפ לכל ברכה ----------
  function flash(btn, msg) { var old = btn.innerHTML; btn.textContent = msg; setTimeout(function () { btn.innerHTML = old; }, 1800); }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('[data-copy],[data-wa]');
    if (!btn) return;
    var box = btn.closest('.nusach'), pre = box && box.querySelector('pre'), t = pre ? pre.textContent.trim() : '';
    if (!t) return;
    var id = box.id || '';
    if (btn.hasAttribute('data-wa')) { ev('nusach_whatsapp', { id: id, page: location.pathname }); window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener'); return; }
    ev('nusach_copy', { id: id, page: location.pathname });
    var done = function () { flash(btn, 'Copiado ✓'); };
    var fb = function () { var ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.top = '-999px'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (x) {} ta.remove(); done(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fb); else fb();
  });

  // ---------- ברכות מוכנות: השם נכנס לבד, וסינון לפי סגנון ----------
  var pres = [].slice.call(document.querySelectorAll('pre[data-orig]'));
  pres.forEach(function (p) { p._o = p.textContent; });
  var nameIn = $('br-name'), curSt = '';
  function fillNames() {
    var n = nameIn.value.trim();
    pres.forEach(function (p) { p.textContent = n ? p._o.replace(/\[Nomes?\]/g, n) : p._o; });
    try { localStorage.setItem('kodesh-br-name', n); } catch (x) {}
  }
  function filter() {
    document.querySelectorAll('#ready .nusach').forEach(function (b) { b.hidden = !!curSt && b.getAttribute('data-st') !== curSt; });
    document.querySelectorAll('#ready .grp').forEach(function (g) { g.hidden = !g.querySelector('.nusach:not([hidden])'); });
  }
  if (nameIn) {
    try { nameIn.value = localStorage.getItem('kodesh-br-name') || ''; } catch (x) {}
    nameIn.addEventListener('input', fillNames); fillNames();
    document.querySelectorAll('#br-st [data-style]').forEach(function (b) {
      b.addEventListener('click', function () {
        curSt = b.getAttribute('data-style');
        document.querySelectorAll('#br-st .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
        filter(); ev('brachot_style', { style: curSt || 'all' });
      });
    });
  }

  // ---------- מחולל ברכה אישית ----------
  var form = $('mk-form');
  if (!form) return;
  var F = form.elements;
  var REL = {
    ishti: { g: 'f', call: 'Minha querida esposa', kind: 'spouse' }, baali: { g: 'm', call: 'Meu querido marido', kind: 'spouse' },
    bni: { g: 'm', call: 'Meu querido filho', kind: 'child' }, biti: { g: 'f', call: 'Minha querida filha', kind: 'child' },
    ima: { g: 'f', call: 'Querida mãe', kind: 'parent' }, aba: { g: 'm', call: 'Querido pai', kind: 'parent' },
    savta: { g: 'f', call: 'Querida vovó', kind: 'parent' }, saba: { g: 'm', call: 'Querido vovô', kind: 'parent' },
    chaver: { g: 'm', call: 'Querido amigo', kind: 'friend' }, chavera: { g: 'f', call: 'Querida amiga', kind: 'friend' }
  };
  var st = 'lev', variant = 0;
  function list(a) { if (a.length < 2) return a[0] || ''; var z = a[a.length - 1]; return a.slice(0, -1).join(', ') + ' e ' + z; }
  function vals(name) { return [].slice.call(form.querySelectorAll('input[name=' + name + ']:checked')).map(function (i) { return i.value; }); }
  function S() {
    var r = REL[F.rel.value] || REL.ishti;
    return { r: r, occ: F.occ.value, name: F.name.value.trim(), me: F.me.value, num: F.num.value.trim(), q: vals('q').slice(0, 3), w: vals('w'), mem: F.mem.value.trim() };
  }
  function write(s, v) {
    var G = function (m, f) { return s.r.g === 'f' ? f : m; }, W = function (m, f) { return s.me === 'f' ? f : m; };
    var k = s.r.kind, spouse = k === 'spouse', open = (s.name ? s.name + ', ' : '') + s.r.call + ',';
    var wishes = s.w.length ? list(s.w) : 'saúde, alegria e amor';
    var sign = spouse ? W('Amo você, hoje e sempre ❤️', 'Amo você, hoje e sempre ❤️') : k === 'child' ? 'Com todo o meu amor, ' + W('Papai', 'Mamãe') : k === 'parent' ? 'Com amor, ' + W('seu filho', 'sua filha') : 'Com todo o meu carinho';
    var L = [];
    var occLine = '';
    if (s.occ === 'bday') occLine = s.num ? 'Hoje você faz ' + s.num + ' anos, e só melhora.' : 'Hoje é o seu aniversário, e quero parar um instante para dizer o quanto você significa para mim.';
    else if (s.occ === 'anniv') occLine = spouse ? (s.num ? 'Hoje faz ' + s.num + ' anos que estivemos juntos sob a chupá.' : 'Hoje é o nosso aniversário de casamento.') : (s.num ? 'Hoje vocês completam ' + s.num + ' anos de casamento.' : 'Hoje é o aniversário de casamento de vocês.');
    else occLine = 'Hoje não há nenhum motivo especial. Só queria que você soubesse o quanto é ' + G('amado', 'amada') + '.';
    var thanks = {
      spouse: s.occ === 'anniv' ? ['A cada ano com você descubro um novo motivo para amar você.', 'O lar que construímos juntos é o presente mais bonito que já recebi.'] : ['Agradeço por você fazer parte da minha vida. Cada dia com você é um presente.', 'Você é o meu lar, o lugar mais seguro que tenho.'],
      child: ['Desde o dia em que você nasceu, você enche a nossa casa de luz.', 'Todo dia olho para você e agradeço a Hashem por esse presente.'],
      parent: ['Agradeço por tudo o que você me deu, por cada noite e cada abraço. Se sou quem sou, é graças a você.', 'Tudo de bom que há em mim aprendi com você.'],
      friend: ['Agradeço por você estar sempre presente, nas alegrias e nos dias difíceis.', 'Uma pessoa como você é um presente raro.']
    }[k];
    var qLine = s.q.length ? ['Adoro ' + list(s.q) + '.', 'Com ' + list(s.q.map(function (x) { return x.replace(/^ה/, ''); })) + ', você ilumina todos ao seu redor.'][v % 2] : '';
    var memLine = s.mem ? ['Sempre vou me lembrar deste momento: ' + s.mem.replace(/^את /, '') + '.', 'Meu coração ainda sorri quando penso neste momento: ' + s.mem.replace(/^(את |ב)/, '') + '.'][v % 2] : '';
    var wishLine = 'Desejo a você ' + wishes + '.';
    if (st === 'lev') {
      L = [open, occLine, thanks[v % 2], qLine, memLine, wishLine + (s.occ === 'bday' ? ' Até os 120!' : ''), sign];
    } else if (st === 'katzar') {
      var head = s.occ === 'bday' ? 'Feliz aniversário' : s.occ === 'anniv' ? 'Feliz aniversário de casamento' : G('Você é muito querido', 'Você é muito querida') + ' ❤️';
      L = [(s.name ? s.name + ', ' : '') + head + '! ' + wishLine, sign];
      if (v % 2) L = [(s.name ? s.name + ' ' : '') + '❤️ ' + head + '! ' + (s.q[0] ? 'Agradeço por ' + s.q[0] + '. ' : '') + wishLine];
    } else if (st === 'pasuk') {
      var P = s.occ === 'anniv' ? [['מים רבים לא יוכלו לכבות את האהבה', 'Cântico dos Cânticos 8:7'], ['זכרתי לך חסד נעורייך, אהבת כלולותייך', 'Jeremias 2:2']]
        : s.r.g === 'f' && spouse ? [['רבות בנות עשו חיל, ואת עלית על כולנה', 'Provérbios 31:29'], ['אשת חיל מי ימצא, ורחוק מפנינים מכרה', 'Provérbios 31:10']]
        : spouse ? [['מצא אישה מצא טוב', 'Provérbios 18:22'], ['אשרי איש ירא את ה\'', 'Salmos 112:1']]
        : s.occ === 'bday' ? [['כי בי ירבו ימיך, ויוסיפו לך שנות חיים', 'Provérbios 9:11'], ['יברכך ה\' וישמרך', 'Números 6:24']]
        : [['יברכך ה\' וישמרך', 'Números 6:24'], ['ה\' ישמור צאתך ובואך, מעתה ועד עולם', 'Salmos 121:8']];
      var p = P[v % 2];
      L = ['"' + p[0] + '" (' + p[1] + ').', open, occLine, qLine, wishLine, sign];
    } else {
      var K = s.occ === 'bday' ? [(s.name || 'Mazal tov') + '! Passou mais um ano e você só melhora, como um bom vinho 🍷', 'Feliz aniversário' + (s.name ? ', ' + s.name : '') + '! Não se contam os anos, contam-se os sorrisos. E você tem muitos 😄']
        : s.occ === 'anniv' ? (spouse ? ['Mais um ano me aguentando 😄 e me amando. Valeu' + (s.name ? ', ' + s.name : '') + '!', (s.name ? s.name + ', ' : '') + (s.num ? s.num + ' anos' : 'Mais um ano') + ' e para mim você continua sendo ' + G('o mais divertido', 'a mais divertida') + ' ❤️'] : ['Feliz aniversário de casamento! O segredo de vocês funciona, continuem assim 😄', 'Mais um ano de amor. Deixem um pouco para nós!'])
        : ['Só uma mensagem no meio do dia: você é ' + G('maravilhoso', 'maravilhosa') + ' ❤️', 'Lembrete do dia: ' + G('gosto muito de você', 'gosto muito de você') + '. Pronto, pode continuar o seu dia 😄'];
      L = [K[v % 2], s.w.length ? wishLine : '', sign];
    }
    return L.filter(Boolean).join('\n');
  }
  function draw() {
    var s = S();
    $('mk-res').querySelector('pre').textContent = write(s, variant);
    $('mk-numl').textContent = s.occ === 'anniv' ? 'Quantidade de anos' : 'Idade';
    form.querySelector('[data-num]').hidden = s.occ === 'todah';
    $('mk-cal').hidden = s.occ === 'todah';
    $('mk-datel').textContent = s.occ === 'anniv' ? 'Data do casamento' : 'Data de nascimento';
    // יום נישואים רק לבן או בת הזוג, או להורים ("שלכם")
    try { localStorage.setItem('kodesh-mk', JSON.stringify(state())); } catch (x) {}
    cal();
  }
  function state() { return { rel: F.rel.value, occ: F.occ.value, name: F.name.value.trim(), me: F.me.value, date: F.date.value, heb: F.heb.value, q: vals('q'), w: vals('w') }; }
  function load(o) {
    if (!o) return;
    ['rel', 'occ', 'name', 'me', 'date', 'heb'].forEach(function (k) { if (o[k] && F[k]) F[k].value = o[k]; });
    form.querySelectorAll('input[name=q],input[name=w]').forEach(function (i) { i.checked = (o[i.name] || []).indexOf(i.value) > -1; });
  }
  // עד שלוש תכונות
  form.addEventListener('change', function (e) {
    if (e.target.name === 'q' && vals('q').length > 3) e.target.checked = false;
    if (e.target.name === 'date') autoNum();
    variant = 0; draw();
  });
  form.addEventListener('input', function (e) { if (e.target.type !== 'checkbox') draw(); });
  document.querySelectorAll('#mk-st [data-mst]').forEach(function (b) {
    b.addEventListener('click', function () {
      st = b.getAttribute('data-mst'); variant = 0;
      document.querySelectorAll('#mk-st .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
      draw();
    });
  });
  $('mk-more').addEventListener('click', function () {
    variant++;
    if (variant % 2 === 0) { var order = ['lev', 'katzar', 'pasuk', 'kalil']; st = order[(order.indexOf(st) + 1) % 4]; document.querySelectorAll('#mk-st .chip').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-mst') === st); }); }
    draw(); ev('bracha_more', { style: st });
  });

  // ---------- יומן: תזכורת כל שנה ----------
  function pad(n) { return ('0' + n).slice(-2); }
  function ymd(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function parseD(v) { var p = (v || '').split('-').map(Number); return p.length === 3 && p[0] ? new Date(p[0], p[1] - 1, p[2]) : null; }
  function today() { var t = new Date(); t.setHours(0, 0, 0, 0); return t; }
  function nextG(d) { var t = today(), n = new Date(t.getFullYear(), d.getMonth(), d.getDate()); if (n < t) n.setFullYear(n.getFullYear() + 1); return n; }
  function hebOn(d, hy) { var H = window.hebcal; if (!H) return null; var x = H.HebrewCalendar.getBirthdayOrAnniversary(hy, d); return x ? x.greg() : null; }
  function nextH(d) {
    var H = window.hebcal; if (!H) return null;
    var hy = new H.HDate(today()).getFullYear();
    for (var i = 0; i < 3; i++) { var g = hebOn(d, hy + i); if (g && g >= today()) return g; }
    return null;
  }
  function autoNum() {
    var d = parseD(F.date.value); if (!d) return;
    var n = nextG(d).getFullYear() - d.getFullYear();
    if (n > 0 && n < 121) F.num.value = n;
  }
  function days(d) { return Math.round((d - today()) / 864e5); }
  function heRender(d) { var H = window.hebcal; if (!H) return ''; var x = new H.HDate(d); return x.getDate() + ' ' + x.getMonthName(); }
  function enc(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  // הקישור ביומן כולל את התאריך, כדי שהגיל ומספר השנים יתעדכנו לבד בכל שנה (אחרי #, לא נשלח לשום שרת)
  function backLink() { var o = state(); return location.origin + location.pathname + '#mk=' + enc(o); }
  function title(h) {
    var s = S(), who = s.name || (s.r.call.replace(/^(Meu querido |Minha querida |Querid[oa] )/, '').split(' ')[0]);
    return (s.occ === 'anniv' ? '💍 Aniversário de casamento' + (s.r.kind === 'spouse' ? '' : ' de ' + who) : '🎂 Aniversário de ' + who) + (h ? ' (data hebraica)' : '');
  }
  function cal() {
    var d = parseD(F.date.value), box = $('mk-next'), H = window.hebcal, heb = F.heb.value;
    if (!d) { box.innerHTML = ''; $('mk-gcal').removeAttribute('href'); return; }
    var g = nextG(d), h = nextH(d), parts = [];
    if (heb !== 'h') parts.push('<p>Próxima data civil: <b>' + g.getDate() + '/' + (g.getMonth() + 1) + '/' + g.getFullYear() + '</b> (' + (days(g) === 0 ? 'é hoje! 🎉' : 'em ' + days(g) + ' dias') + ')</p>');
    if (heb !== 'g' && H) parts.push('<p>Data hebraica: <b>' + heRender(d) + '</b>' + (h ? ' · este ano: <b>' + h.getDate() + '/' + (h.getMonth() + 1) + '/' + h.getFullYear() + '</b> (' + (days(h) === 0 ? 'é hoje! 🎉' : 'em ' + days(h) + ' dias') + ')' : '') + '</p>');
    box.innerHTML = parts.join('');
    // יומן גוגל: לועזי = אירוע חוזר כל שנה. עברי = האירוע הקרוב (לעשר שנים קדימה: הכפתור השני)
    var useH = heb === 'h', when = useH ? h : g;
    if (!when) { $('mk-gcal').removeAttribute('href'); return; }
    var end = new Date(when); end.setDate(end.getDate() + 1);
    $('mk-gcal').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title(useH)) +
      '&dates=' + ymd(when) + '/' + ymd(end) + (useH ? '' : '&recur=' + encodeURIComponent('RRULE:FREQ=YEARLY')) +
      '&details=' + encodeURIComponent('Suas felicitações prontas, com um clique:\n' + backLink());
  }
  function ics() {
    var d = parseD(F.date.value); if (!d) { F.date.focus(); return; }
    var heb = F.heb.value, link = backLink(), stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//kelim//brachot//HE', 'CALSCALE:GREGORIAN'];
    function vev(start, rrule, h, i) {
      var end = new Date(start); end.setDate(end.getDate() + 1);
      L.push('BEGIN:VEVENT', 'UID:' + ymd(start) + '-' + (h ? 'h' : 'g') + i + '-' + Math.random().toString(36).slice(2) + '@hakelim.com', 'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + ymd(start), 'DTEND;VALUE=DATE:' + ymd(end));
      if (rrule) L.push('RRULE:FREQ=YEARLY');
      L.push('SUMMARY:' + title(h), 'DESCRIPTION:Suas felicitações prontas\\, com um clique: ' + link, 'URL:' + link,
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + title(h), 'TRIGGER:-PT15H', 'END:VALARM', 'END:VEVENT');
    }
    if (heb !== 'h') vev(nextG(d), true, false, 0);
    if (heb !== 'g' && window.hebcal) {
      var hy = new window.hebcal.HDate(today()).getFullYear();
      for (var i = 0; i < 10; i++) { var g = hebOn(d, hy + i); if (g && g >= today()) vev(g, false, true, i); }
    }
    L.push('END:VCALENDAR');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([L.join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
    a.download = (F.name.value.trim() || 'lembrete') + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    ev('bracha_calendar', { kind: 'ics', heb: heb });
  }
  $('mk-ics').addEventListener('click', ics);
  $('mk-gcal').addEventListener('click', function () { ev('bracha_calendar', { kind: 'google', heb: F.heb.value }); });

  // הגיעו מתזכורת ביומן (#mk=...) או חוזרים לדף: ממלאים הכול
  var m = location.hash.match(/#mk=([\w-]+)/), saved = null;
  try { saved = JSON.parse(localStorage.getItem('kodesh-mk') || 'null'); } catch (x) {}
  if (m) { try { var o = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, '+').replace(/_/g, '/'))))); if (saved && saved.date && saved.name === o.name) o.date = saved.date; load(o); setTimeout(function () { $('mk').scrollIntoView(); }, 50); ev('bracha_from_calendar', {}); } catch (x) { load(saved); } }
  else load(saved);
  autoNum();
  draw();
  var sc = document.querySelector('script[data-hebcal]');
  if (!window.hebcal && sc) sc.addEventListener('load', cal);
})();
