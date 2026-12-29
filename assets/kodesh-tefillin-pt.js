// SPDX-License-Identifier: GPL-3.0-or-later
// סדר הנחת תפילין + תזכורת לפני השקיעה (כלי קודש, /kodesh/tefillin/).
// הכול בטלפון: המיקום, השעות ומה שסימנתם נשמרים ב-localStorage ולא נשלחים לשום מקום.
// השקיעה ומשיכיר מ-@hebcal/core (אותו קובץ כמו /kodesh/zmanim/).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var root = $('tf');
  if (!root) return;
  var H = window.hebcal, KEY = 'kodesh-tefillin', TZ = 'Asia/Jerusalem';
  var CITIES = [['31.778,35.235', 'Jerusalém'], ['32.08,34.78', 'Tel Aviv'], ['32.79,34.99', 'Haifa'], ['31.25,34.79', 'Beer Sheva'], ['32.09,34.88', 'Petah Tikva'], ['31.97,34.79', 'Rishon LeZion'], ['32.32,34.85', 'Netanya'], ['31.8,34.65', 'Ashdod'], ['31.67,34.57', 'Ashkelon'], ['32.08,34.83', 'Bnei Brak'], ['31.9,35.0', 'Modiin'], ['31.71,35.0', 'Beit Shemesh'], ['31.89,34.81', 'Rechovot'], ['32.17,34.84', 'Herzliya'], ['32.965,35.496', 'Safed'], ['32.79,35.53', 'Tiberíades'], ['29.557,34.952', 'Eilat'], ['31.53,35.1', 'Hebron e Kiryat Arba'], ['32.3,35.2', 'Samaria'], ['33.2,35.57', 'Kiryat Shmona'], ['32.6,35.29', 'Afula'], ['19.433,-99.133', 'Cidade do México'], ['20.66,-103.35', 'Guadalajara'], ['-34.604,-58.382', 'Buenos Aires'], ['-31.417,-64.183', 'Córdoba (Argentina)'], ['-32.944,-60.65', 'Rosario'], ['-34.901,-56.165', 'Montevideo'], ['-33.449,-70.669', 'Santiago de Chile'], ['-12.046,-77.043', 'Lima'], ['4.711,-74.072', 'Bogotá'], ['10.488,-66.879', 'Caracas'], ['8.983,-79.52', 'Cidade do Panamá'], ['25.762,-80.192', 'Miami'], ['40.713,-74.006', 'Nova York'], ['34.052,-118.244', 'Los Angeles'], ['40.417,-3.704', 'Madrid'], ['41.388,2.17', 'Barcelona']];
  var st = { place: '31.778,35.235', name: 'Jerusalém', done: {}, ptur: {}, minhag: '', morningOn: true, morning: '07:30', noonOn: false, noon: '13:00', before: 30, lock: false, checked: '' };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) Object.keys(sv).forEach(function (k) { st[k] = sv[k]; }); } catch (e) {}
  if (!st.ptur || typeof st.ptur !== 'object') st.ptur = {};
  // דף עיר (/kodesh/tefillin/<עיר>/): נפתח עם העיר של הדף, בלי לדרוס את מה ששמור בטלפון עד שמשנים
  var dp = root.getAttribute('data-place');
  if (dp) { st.place = dp; st.name = root.getAttribute('data-name') || st.name; if (!CITIES.some(function (c) { return c[0] === dp; })) CITIES.push([dp, st.name]); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function used(how) { try { if (window.toolUsed) window.toolUsed('tefillin', { how: how }); } catch (e) {} }

  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function add(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function noon(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); }
  var tf = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  function t(d) { return d && !isNaN(d) ? tf.format(d) : '—'; }
  function hm(s, d) { var p = String(s || '').split(':'); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), +p[0] || 0, +p[1] || 0); }
  function left(ms) { var m = Math.max(0, Math.round(ms / 60000)), h = Math.floor(m / 60); m = m % 60; return (h ? h + ' h' + (m ? ' e ' : '') : '') + (m || !h ? m + ' min' : ''); }
  function ll() { var a = String(st.place).split(',').map(Number); return (a.length === 2 && !isNaN(a[0]) && !isNaN(a[1])) ? a : [31.778, 35.235]; }
  function zm(d) { var a = ll(); return new H.Zmanim(new H.GeoLocation(st.name || '', a[0], a[1], 0, TZ), noon(d), false); }
  function he(s) { try { return H.Locale.gettext(s, 'he-x-NoNikud'); } catch (e) { return s; } }

  // יום בלי תפילין: שבת ויום טוב. חול המועד – לפי המנהג (בארץ רוב הנוהגים לא מניחים). תשעה באב – רק במנחה.
  function dayKind(d) {
    if (d.getDay() === 6) return { off: true, why: 'Shabat' };
    try {
      var ev = H.HebrewCalendar.getHolidaysOnDate(new H.HDate(noon(d)), true) || [];
      for (var i = 0; i < ev.length; i++) {
        var f = ev[i].getFlags();
        if (f & H.flags.CHAG) return { off: true, why: (({'Pesach':'Pessach','Sukkot':'Sucot','Shavuot':'Shavuot','Rosh Hashana':'Rosh Hashaná','Yom Kippur':'Yom Kipur','Shmini Atzeret':'Shemini Atseret','Simchat Torah':'Simchat Torá'})[ev[i].basename()] || ev[i].basename()) };
        if (f & H.flags.CHOL_HAMOED) return { off: false, moed: true, why: 'Chol HaMoed ' + (({'Pesach':'Pessach','Sukkot':'Sucot','Shavuot':'Shavuot','Rosh Hashana':'Rosh Hashaná','Yom Kippur':'Yom Kipur','Shmini Atzeret':'Shemini Atseret','Simchat Torah':'Simchat Torá'})[ev[i].basename()] || ev[i].basename()) };
        if (/^Tish'a B'Av/.test(ev[i].getDesc())) return { off: false, av: true, why: 'Tishá BeAv' };
      }
    } catch (e) {}
    return { off: false };
  }
  function streak() {
    var n = 0, d = new Date(), k = 0;
    if (!st.done[iso(d)] && !st.ptur[iso(d)]) d = add(d, -1);
    while (k++ < 400) {
      if (dayKind(d).off || st.ptur[iso(d)]) { d = add(d, -1); continue; }
      if (!st.done[iso(d)]) break;
      n++; d = add(d, -1);
    }
    return n;
  }

  // ---- משחק הנקודות: הכול מחושב מההיסטוריה, אף פעם לא מורידים נקודות ----
  var MILES = [[3, 15], [7, 40], [18, 100], [40, 250], [100, 700]];
  var LEVELS = [[0, 'Primeiro passo'], [100, 'Em andamento'], [300, 'Constante'], [700, 'Pilar'], [1500, 'Sinal no braço'], [3000, 'Herói dos tefilin']];
  function score() {
    var keys = Object.keys(st.done).concat(Object.keys(st.ptur)).sort(), r = { pts: 0, run: 0, back: false, missed: false, today: [] };
    if (!keys.length) return r;
    var p0 = keys[0].split('-'), d = new Date(+p0[0], +p0[1] - 1, +p0[2]), end = iso(new Date()), guard = 0;
    while (guard++ < 4000) {
      var k = iso(d), ev = [];
      if (st.done[k]) {
        r.pts += 10; ev.push('+10');
        if (r.run === 0 && r.missed) { r.back = true; r.pts += 30; ev.push('+30 de bônus de retorno 💪'); }
        r.run++;
        MILES.forEach(function (m) { if (r.run === m[0]) { var b = m[1] * (r.back ? 2 : 1); r.pts += b; ev.push('+' + b + ' bônus por sequência de ' + m[0] + (r.back ? ' (em dobro, depois de voltar)' : '')); } });
        r.missed = false;
      } else if (!(st.ptur[k] || dayKind(d).off) && k !== end) {
        r.missed = true; r.run = 0; r.back = false;
      }
      if (k >= end) { r.today = ev; break; }
      d = add(d, 1);
    }
    return r;
  }
  function level(p) { var i = 0; while (i + 1 < LEVELS.length && p >= LEVELS[i + 1][0]) i++; return i; }
  function toast(msg) { var o = $('tf-toast'); if (!o) return; o.textContent = msg; o.hidden = !msg; clearTimeout(toast.t); if (msg) toast.t = setTimeout(function () { o.hidden = true; }, 9000); }
  function drawGame() {
    var r = score(), i = level(r.pts), nx = LEVELS[i + 1];
    $('tf-pts').textContent = r.pts; $('tf-lvl').textContent = 'Nível ' + (i + 1) + ': ' + LEVELS[i][1];
    $('tf-bar').style.width = (nx ? Math.round(100 * (r.pts - LEVELS[i][0]) / (nx[0] - LEVELS[i][0])) : 100) + '%';
    $('tf-next').textContent = nx ? 'Faltam ' + (nx[0] - r.pts) + ' pontos para o nível "' + nx[1] + '"' : 'Você chegou ao nível mais alto. Muito bem!';
    var c = '', x = today();
    if (!x.done && !x.k.off && !x.ptur && r.missed) c = 'Não conseguiu nos últimos dias? Acontece com todos. Hashem ama você exatamente com o mesmo amor. Hoje você volta, com um bônus de retorno de +30, e todos os próximos bônus de sequência valem o dobro 💪';
    else if (r.back && r.run > 0) c = 'Você voltou e sua sequência é de ' + r.run + '. Isso é verdadeira coragem: agora seus bônus valem o dobro.';
    $('tf-cheer').textContent = c;
    var sh = document.querySelector('[data-share-tool="wa"]');
    if (sh) { var s0 = streak(); sh.setAttribute('data-text', s0 > 1 ? 'Estou com uma sequência de ' + s0 + ' dias de tefilin 💪 Vamos ser parceiros e lembrar um ao outro. Lembrete antes do pôr do sol, grátis:' : 'Vamos ser parceiros de tefilin e lembrar um ao outro todos os dias. Lembrete antes do pôr do sol conforme a localização, grátis:'); }
    return r;
  }

  // ---- המקום ----
  var sel = $('tf-city');
  sel.innerHTML = CITIES.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + '</option>'; }).join('') + '<option value="gps" hidden>Minha localização</option>';
  function syncSel() { sel.value = CITIES.some(function (c) { return c[0] === st.place; }) ? st.place : 'gps'; }
  sel.addEventListener('change', function () {
    var c = CITIES.filter(function (x) { return x[0] === sel.value; })[0];
    if (c) { st.place = c[0]; st.name = c[1]; save(); draw(); plan(); }
  });
  $('tf-gps').addEventListener('click', function () {
    var s = $('tf-gps-msg');
    if (!navigator.geolocation) { s.textContent = 'Este navegador não fornece a localização. Escolha uma cidade na lista.'; return; }
    s.textContent = 'Buscando a localização…';
    navigator.geolocation.getCurrentPosition(function (p) {
      st.place = p.coords.latitude.toFixed(3) + ',' + p.coords.longitude.toFixed(3); st.name = 'Minha localização';
      save(); syncSel(); s.textContent = 'Localização salva só neste celular ✓'; draw(); plan(); used('gps');
    }, function () { s.textContent = 'Não foi possível obter a localização. Permita a localização no navegador ou escolha uma cidade na lista.'; }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
  });

  // ---- המצב של היום ----
  function today() {
    var d = new Date(), z = zm(d), k = dayKind(d);
    var sr = z.sunrise(), ss = z.sunset(), sz = (ss - sr) / 720;
    return { d: d, k: k, ss: ss, msh: z.misheyakir(), msh2: new Date(sr.getTime() - 66 * sz), tz: z.tzeit(), done: st.done[iso(d)], ptur: st.ptur[iso(d)] };
  }
  function draw() {
    if (!H) return;
    var x = today(), now = new Date(), box = $('tf-status'), tm = $('tf-times'), btn = $('tf-done');
    box.className = 'tf-status';
    if (x.k.off) {
      box.classList.add('off'); box.innerHTML = '<b>Hoje: ' + x.k.why + '</b><span>Não se colocam tefilin. Shabat shalom e boas festas.</span>';
      btn.hidden = true;
    } else if (x.ptur) {
      box.classList.add('off'); box.innerHTML = '<b>Hoje você está isento, e está tudo bem</b><span>Quem está isento também cumpre a vontade de Hashem. Sua sequência é mantida. Amanhã, com a ajuda de Deus, continuamos.</span>';
      btn.hidden = false; btn.textContent = 'Coloquei mesmo assim ✓'; btn.classList.remove('ghost');
    } else if (x.done) {
      box.classList.add('ok'); box.innerHTML = '<b>✓ Tefilin colocados hoje</b><span>Marcado: ' + x.done + '. Muito bem!</span>';
      btn.hidden = false; btn.textContent = 'Remover a marcação'; btn.classList.add('ghost');
    } else if (now > x.ss) {
      box.classList.add('late'); box.innerHTML = now < x.tz
        ? '<b>O sol já se pôs (' + t(x.ss) + ')</b><span>Quem realmente ainda não conseguiu pode colocá-los até o aparecimento das estrelas (<bdi>' + t(x.tz) + '</bdi>), mas sem berachá.</span>'
        : '<b>O dia já passou</b><span>Amanhã de manhã se recomeça, sem se culpar. Hashem ama você.</span>';
      btn.hidden = false; btn.textContent = 'Feito hoje ✓'; btn.classList.remove('ghost');
    } else {
      var m = x.ss - now;
      box.classList.add(m < 3600000 ? 'urgent' : 'todo');
      box.innerHTML = '<b>Você ainda não colocou tefilin hoje</b><span>Tempo até o pôr do sol: <strong>' + left(m) + '</strong></span>' +
        (x.k.av ? '<span>Em Tishá BeAv os tefilin são colocados em Minchá, não pela manhã.</span>' : '') +
        (x.k.moed ? '<span>' + x.k.why + ': em Israel, a maioria não os coloca. Cada um segundo seu costume.</span>' : '');
      btn.hidden = false; btn.textContent = 'Coloquei os tefilin ✓'; btn.classList.remove('ghost');
    }
    tm.innerHTML = '<span>' + (st.name || 'Local') + '</span><span>A partir de (misheyakir): <bdi>' + t(x.msh) + '</bdi></span><span>Pôr do sol: <bdi>' + t(x.ss) + '</bdi></span><span>Aparecimento das estrelas: <bdi>' + t(x.tz) + '</bdi></span><span class="tf-alt">Misheyakir segundo algumas autoridades haláchicas atuais (66 min proporcionais antes do amanhecer): <bdi>' + t(x.msh2) + '</bdi></span>';
    // שבוע אחרון
    var w = '', d0 = add(new Date(), -6), names = ['D', '2ª', '3ª', '4ª', '5ª', '6ª', 'S'];
    for (var i = 0; i < 7; i++) {
      var d = add(d0, i), off = dayKind(d).off, ok = st.done[iso(d)], pt = st.ptur[iso(d)], isT = i === 6, tag = off || isT ? 'span' : 'button';
      w += '<' + tag + (tag === 'button' ? ' type="button" data-day="' + iso(d) + '" aria-label="Dia ' + names[d.getDay()] + ': ' + (ok ? 'feito' : pt ? 'isento' : 'sem marcação') + '. Toque para mudar"' : '') + ' class="tf-d' + (off ? ' off' : ok ? ' ok' : pt ? ' pt' : isT ? ' now' : ' miss') + '" title="' + iso(d) + '"><i>' + names[d.getDay()] + '</i>' + (off ? '–' : ok ? '✓' : pt ? '🤍' : isT ? '•' : '') + '</' + tag + '>';
    }
    $('tf-week').innerHTML = w;
    drawGame();
    $('tf-ptur').hidden = !!(x.k.off || x.done || x.ptur);
    if ($('tf-quick')) $('tf-quick').hidden = !!(x.k.off || x.done || new Date() > x.tz);
    var s = streak();
    $('tf-streak').textContent = s ? 'Sequência: ' + s + (s === 1 ? ' dia' : ' dias') + ' (Shabat, as festas e as isenções não quebram a sequência)' : 'Cada dia marcado conta para a sequência. Shabat, as festas e as isenções não a quebram.';
    lockCheck();
  }
  // מדידה: מי שקורא את הסדר עצמו (15 שניות על המסך) משתמש בכלי, גם בלי ללחוץ על שום כפתור
  (function () {
    var sec = $('tefillin'); if (!sec || !window.IntersectionObserver) return;
    var tm = 0, ob = new IntersectionObserver(function (es) {
      clearTimeout(tm);
      if (es[es.length - 1].isIntersecting) tm = setTimeout(function () { ob.disconnect(); used('read'); }, 15000);
    }, { rootMargin: '0px 0px -30% 0px' });
    ob.observe(sec);
  })();
  $('tf-done').addEventListener('click', function () {
    var k = iso(new Date());
    if (st.done[k]) { delete st.done[k]; toast(''); } else { st.done[k] = t(new Date()); delete st.ptur[k]; used('done'); }
    save(); draw(); unlock();
    if (st.done[k]) toast('Muito bem! ' + score().today.join(' · ') + ' ✨');
  });

  $('tf-ptur').addEventListener('click', function () {
    var k = iso(new Date()); st.ptur[k] = 1; delete st.done[k]; save(); used('ptur'); draw(); unlock();
    toast('Sequência mantida 🤍 Quem está isento, está isento com amor. Amanhã continuamos.');
  });
  $('tf-week').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-day]') : null; if (!b) return;
    var k = b.getAttribute('data-day');
    if (st.done[k]) { delete st.done[k]; st.ptur[k] = 1; } else if (st.ptur[k]) { delete st.ptur[k]; } else { st.done[k] = 'Marcado depois'; }
    save(); draw();
  });

  // ---- הגדרות התזכורת ----
  var F = { morningOn: 'tf-m-on', morning: 'tf-m', noonOn: 'tf-n-on', noon: 'tf-n', before: 'tf-before', lock: 'tf-lock-on', checked: 'tf-checked' };
  Object.keys(F).forEach(function (k) {
    var el = $(F[k]); if (!el) return;
    if (el.type === 'checkbox') el.checked = !!st[k]; else el.value = st[k];
    el.addEventListener('change', function () {
      st[k] = el.type === 'checkbox' ? el.checked : (k === 'before' ? +el.value : el.value);
      save(); plan(); drawCheck(); if (k === 'lock') { if (el.checked) used('lock'); lockCheck(); }
    });
  });
  function drawCheck() {
    var o = $('tf-check-msg'); if (!o) return;
    if (!st.checked) { o.textContent = ''; return; }
    var p = st.checked.split('-'), due = new Date(+p[0], +p[1] - 1 + 42, 1);
    o.textContent = 'Próxima revisão (duas vezes a cada sete anos): por volta de ' + (due.getMonth() + 1) + '/' + due.getFullYear() + (due < new Date() ? ' – já está na hora ✋' : '');
  }

  // ---- יומן: קובץ ics לחצי שנה, לפי השקיעה במקום שבחרתם ----
  function z2(d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  function esc(s) { return String(s).replace(/([,;\\])/g, '\\$1'); }
  function ev(uid, start, mins, title, note) {
    return ['BEGIN:VEVENT', 'UID:' + uid + '@hakelim.com', 'DTSTAMP:' + z2(new Date()), 'DTSTART:' + z2(start), 'DTEND:' + z2(new Date(start.getTime() + mins * 60000)),
      'SUMMARY:' + esc(title), 'DESCRIPTION:' + esc(note) + '\\n' + esc('Ordem completa: https://hakelim.com/kodesh/tefillin/'), 'URL:https://hakelim.com/kodesh/tefillin/', 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(title), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'].join('\r\n');
  }
  function ics() {
    var out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//tefillin//PT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Lembrete de tefilin'], d = new Date(), n = 0;
    for (var i = 0; i < 183; i++) {
      var day = add(d, i), k = dayKind(day);
      if (k.off) continue;
      var ss = zm(day).sunset(), id = iso(day).replace(/-/g, '');
      if (st.morningOn && !k.av) { var m = hm(st.morning, day); if (m > d) { out.push(ev('tf-m-' + id, m, 10, 'Tefilin 🙏', 'Bom dia! Já colocou os tefilin? Hoje o sol se põe às ' + t(ss))); n++; } }
      if (st.noonOn) { var nn = hm(st.noon, day); if (nn > d && nn < ss) { out.push(ev('tf-n-' + id, nn, 10, 'Tefilin – lembrete do meio-dia', 'Se ainda não colocou, você tem até às ' + t(ss))); n++; } }
      var b = new Date(ss.getTime() - (+st.before || 30) * 60000);
      if (b > d) { out.push(ev('tf-s-' + id, b, 15, 'Tefilin – ' + (+st.before || 30) + ' min antes do pôr do sol (' + t(ss) + ')', 'Ainda não? Esta é a hora. O sol se põe às ' + t(ss))); n++; }
    }
    var end = hm('20:00', add(d, 180));
    out.push(ev('tf-renew-' + iso(end), end, 10, 'Renovar o lembrete de tefilin', 'Os seis meses passaram. Volte à página e toque novamente em “Adicionar à agenda”.'));
    out.push('END:VCALENDAR');
    return { text: out.join('\r\n'), n: n };
  }
  $('tf-ics').addEventListener('click', function () {
    var r = ics(), blob = new Blob([r.text], { type: 'text/calendar;charset=utf-8' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'lembrete-tefilin.ics'; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    $('tf-ics-msg').textContent = 'Foram criados ' + r.n + ' lembretes para seis meses, conforme o pôr do sol em ' + (st.name || 'o local escolhido') + '. Abra o arquivo baixado e escolha “Adicionar tudo” para incluir na agenda.';
    used('ics');
  });

  // ---- התראות בזמן שהדף פתוח (או מותקן במסך הבית) ----
  var timers = [];
  function notify(title, body) {
    var opt = { body: body, icon: '/assets/apple-touch-icon.png', tag: 'tefillin', renotify: true, data: { url: '/kodesh/tefillin/' } };
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.showNotification(title, opt); else new Notification(title, opt); }).catch(function () { try { new Notification(title, opt); } catch (e) {} });
      else new Notification(title, opt);
    } catch (e) {}
  }
  function plan() {
    timers.forEach(clearTimeout); timers = [];
    if (!H || !('Notification' in window) || Notification.permission !== 'granted') return;
    var x = today(); if (x.k.off) return;
    var now = Date.now(), list = [];
    if (st.morningOn) list.push([hm(st.morning, x.d), 'Bom dia! Já colocou os tefilin?']);
    if (st.noonOn) list.push([hm(st.noon, x.d), 'Lembrete do meio-dia: tefilin']);
    list.push([new Date(x.ss.getTime() - (+st.before || 30) * 60000), 'Faltam ' + (+st.before || 30) + ' min para o pôr do sol – tefilin']);
    list.forEach(function (it) {
      var ms = it[0] - now; if (ms <= 0 || ms > 86400000) return;
      timers.push(setTimeout(function () { if (!st.done[iso(new Date())] && !st.ptur[iso(new Date())]) { notify(it[1], 'Hoje o sol se põe às ' + t(x.ss) + '. A ordem completa está na página.'); lockCheck(); } draw(); }, ms));
    });
  }
  var nb = $('tf-notif');
  if (!('Notification' in window)) { nb.hidden = true; } else {
    function nbUi() { nb.textContent = Notification.permission === 'granted' ? '🔔 Notificações ativadas ✓' : '🔔 Ativar notificações'; }
    nbUi();
    nb.addEventListener('click', function () {
      Notification.requestPermission().then(function (p) { nbUi(); plan(); if (p === 'granted') { used('notif'); notify('Lembrete de tefilin ativado ✓', 'Quando o site estiver aberto ou instalado na tela inicial, você receberá uma notificação aqui.'); } else $('tf-ics-msg').textContent = 'As notificações estão bloqueadas no navegador. Você pode usar a agenda: ela sempre funciona.'; });
    });
  }

  // ---- מסך "נעילה": כשנכנסים לדף/לאפליקציה בזמן שבחרתם ועוד לא הנחתם ----
  var lk = $('tf-lock'), snoozeUntil = 0;
  function lockWanted() {
    if (!st.lock || !H) return false;
    var x = today(), now = new Date();
    if (x.k.off || x.done || x.ptur || now > x.ss || now < snoozeUntil) return false;
    var from = st.morningOn ? hm(st.morning, x.d) : x.msh;
    return now >= from;
  }
  function lockCheck() {
    if (!lk || quick) return;
    var on = lockWanted();
    if (on && lk.hidden) {
      var x = today();
      $('tf-lock-ss').textContent = 'Hoje o sol se põe às ' + t(x.ss) + ' · faltam ' + left(x.ss - new Date());
      lk.hidden = false; document.documentElement.classList.add('tf-locked');
      setTimeout(function () { var b = $('tf-lock-done'); if (b) b.focus(); }, 50);
    } else if (!on && !lk.hidden) unlock();
  }
  var quick = false;
  function unlock() { if (!lk) return; lk.hidden = true; document.documentElement.classList.remove('tf-locked'); if (quick) { quick = false; lk.classList.remove('quick'); $('tf-lock-h').textContent = 'Você ainda não colocou tefilin hoje'; $('tf-lock-read').textContent = 'Abrir a ordem completa'; } }
  function openQuick() {
    if (!lk) return; quick = true; lk.classList.add('quick');
    $('tf-lock-h').textContent = 'Versão curta, para quando você não estiver se sentindo bem';
    $('tf-lock-ss').textContent = 'Coloque-os, diga a berachá e o Shemá Israel, e depois pode tirá-los. É uma mitzvá completa.';
    $('tf-lock-read').textContent = 'Fechar';
    lk.hidden = false; document.documentElement.classList.add('tf-locked'); used('quick');
    setTimeout(function () { var b = $('tf-lock-done'); if (b) b.focus(); }, 50);
  }
  if ($('tf-quick')) $('tf-quick').addEventListener('click', openQuick);
  if (lk) {
    $('tf-lock-done').addEventListener('click', function () { var k = iso(new Date()); st.done[k] = t(new Date()); delete st.ptur[k]; save(); used('done'); unlock(); draw(); toast('Muito bem! ' + score().today.join(' · ') + ' ✨'); });
    $('tf-lock-read').addEventListener('click', function () { if (quick) { unlock(); return; } unlock(); snoozeUntil = Date.now() + 20 * 60000; var s = $('tefillin'); if (s) s.scrollIntoView({ behavior: 'instant', block: 'start' }); });
    // "לא עכשיו": צריך להחזיק 3 שניות – כדי שזה יהיה החלטה, לא לחיצה בטעות
    var hold = $('tf-lock-later'), ht = null;
    function hStart(e) { e.preventDefault(); hold.classList.add('holding'); ht = setTimeout(function () { snoozeUntil = Date.now() + 30 * 60000; hold.classList.remove('holding'); unlock(); used('snooze'); }, 3000); }
    function hEnd() { clearTimeout(ht); hold.classList.remove('holding'); }
    hold.addEventListener('pointerdown', hStart); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { hold.addEventListener(n, hEnd); });
    hold.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { snoozeUntil = Date.now() + 30 * 60000; unlock(); } });
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { draw(); plan(); } });
  setInterval(draw, 60000);

  // ---- נוסח, גודל אות ומסך שלא נכבה (כמו בדף הבוקר) ----
  var paper = $('bk-paper'), nst = { n: 'ash', fs: 1.3 };
  try { var bk = JSON.parse(localStorage.getItem('kodesh-boker') || 'null'); if (bk && bk.n) nst.n = bk.n; if (bk && bk.fs) nst.fs = bk.fs; } catch (e) {}
  var seg = [].slice.call(document.querySelectorAll('[data-set-m]'));
  if (!/^(ash|sf|em)$/.test(st.minhag)) st.minhag = nst.n === 'em' ? 'em' : 'ash';
  function napply() { nst.n = st.minhag === 'ash' ? 'ash' : 'em'; paper.setAttribute('data-nusach', nst.n); paper.setAttribute('data-minhag', st.minhag); paper.style.setProperty('--fs', nst.fs + 'rem'); seg.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-set-m') === st.minhag ? 'true' : 'false'); }); [].slice.call(document.querySelectorAll('[data-sid]')).forEach(function (a) { a.hidden = a.getAttribute('data-sid') !== nst.n && a.getAttribute('data-sid') !== 'all'; }); }
  function nsave() { try { var bk = JSON.parse(localStorage.getItem('kodesh-boker') || '{}') || {}; bk.n = nst.n; bk.fs = nst.fs; localStorage.setItem('kodesh-boker', JSON.stringify(bk)); } catch (e) {} }
  if (paper) { // בדפי העיר אין את הסדר עצמו
    seg.forEach(function (b) { b.addEventListener('click', function () { st.minhag = b.getAttribute('data-set-m'); napply(); nsave(); save(); used('minhag-' + st.minhag); }); });
    $('bk-plus').addEventListener('click', function () { nst.fs = Math.min(2.4, +(nst.fs + 0.15).toFixed(2)); napply(); nsave(); });
    $('bk-minus').addEventListener('click', function () { nst.fs = Math.max(1, +(nst.fs - 0.15).toFixed(2)); napply(); nsave(); });
    $('bk-dark').addEventListener('click', function () { var on = !paper.classList.contains('dark'); paper.classList.toggle('dark', on); this.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    napply();
  }
  var wakeBtn = $('bk-wake');
  if ('wakeLock' in navigator && wakeBtn) {
    var wl = null, want = false; wakeBtn.hidden = false;
    function wUi() { wakeBtn.setAttribute('aria-pressed', wl ? 'true' : 'false'); wakeBtn.textContent = wl ? '✓ Tela ligada' : 'Manter a tela ligada'; }
    function req() { navigator.wakeLock.request('screen').then(function (l) { wl = l; wUi(); l.addEventListener('release', function () { wl = null; wUi(); }); }).catch(function () { wl = null; wUi(); }); }
    wakeBtn.addEventListener('click', function () { want = !want; if (want) req(); else if (wl) wl.release(); });
    document.addEventListener('visibilitychange', function () { if (want && !wl && document.visibilityState === 'visible') req(); });
  }

  function start() { H = window.hebcal; syncSel(); draw(); plan(); drawCheck(); }
  if (H) start(); else { var sc = document.querySelector('script[data-hebcal]'); if (sc) sc.addEventListener('load', start); }
  // לבדיקות ב-node / בדף בדיקה
  window.__tf = { ics: ics, dayKind: function (d) { return dayKind(d); }, st: st, score: score, today: today, draw: draw };
})();
