// טיימר צום לסירוגין (/kelim/briut/tzom-lesirugin/). הכול נשמר במכשיר בלבד; שום ערך של המשתמש לא נשלח למדידה.
(function () {
  'use strict';
  var KEY = 'hk-tzom', H = 3600000, DAY = 86400000, MAX_H = 24;
  var $ = function (id) { return document.getElementById(id); };
  var app = $('tz-app');
  if (!app) return;

  var blank = function () {
    return { v: 1, gate: false, hours: 16, start: null, target: 16, history: [], water: {}, weights: [], rest: {}, shabbat: false };
  };
  var st = blank(), canSave = true, announced = false;

  function num(x) { return typeof x === 'number' && isFinite(x); }
  // ניקוי נתונים שנקראו מהאחסון או מקובץ גיבוי – רק צורה מוכרת נכנסת
  function clean(d) {
    var o = blank();
    if (!d || typeof d !== 'object') return o;
    o.gate = d.gate === true;
    if (num(d.hours) && d.hours >= 1 && d.hours <= MAX_H) o.hours = d.hours;
    if (num(d.start) && d.start > 0 && d.start <= Date.now() + 60000) o.start = d.start;
    if (num(d.target) && d.target >= 1 && d.target <= MAX_H) o.target = d.target;
    o.shabbat = d.shabbat === true;
    if (Array.isArray(d.history)) {
      o.history = d.history.filter(function (r) {
        return r && num(r.s) && num(r.e) && r.e > r.s && num(r.t) && /^(done|partial|unwell)$/.test(r.st);
      }).map(function (r) { return { s: r.s, e: r.e, t: r.t, st: r.st }; }).slice(-1000);
    }
    if (Array.isArray(d.weights)) {
      o.weights = d.weights.filter(function (w) {
        return w && /^\d{4}-\d\d-\d\d$/.test(w.d) && num(w.kg) && w.kg >= 30 && w.kg <= 300;
      }).map(function (w) { return { d: w.d, kg: w.kg }; }).slice(-1000);
    }
    ['water', 'rest'].forEach(function (k) {
      if (d[k] && typeof d[k] === 'object') Object.keys(d[k]).forEach(function (day) {
        if (/^\d{4}-\d\d-\d\d$/.test(day) && num(d[k][day])) o[k][day] = d[k][day];
      });
    });
    return o;
  }
  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) st = clean(JSON.parse(raw)); } catch (e) { canSave = false; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(st)); canSave = true; }
    catch (e) { canSave = false; say('O navegador não permite salvar (talvez esteja no modo privado). Os dados serão apagados quando você fechar a página.'); }
  }
  function used(how) { try { if (window.toolUsed) window.toolUsed('tzom_lesirugin', { how: how }); } catch (e) {} }
  function say(t) { $('tz-msg').textContent = t; }
  function el(tag, text, cls) {
    var n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function key(ms) { var d = new Date(ms); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function hm(ms) { var d = new Date(ms); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function when(ms) {
    return new Date(ms).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'numeric' }) + ' ' + hm(ms);
  }
  function dur(ms, sec) {
    var s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
    return h + ':' + pad(m) + (sec ? ':' + pad(s % 60) : '');
  }
  function planName(h) { return (h === Math.round(h) ? h + ':' + (24 - h) : h + ' horas de jejum'); }
  function noonAfter(ms, days) { var d = new Date(ms); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + days); return d.getTime(); }

  /* ---------- תעניות ציבור לפי הלוח העברי של הדפדפן ---------- */
  var hebFmt = null;
  try { hebFmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long' }); } catch (e) {}
  function heb(ms) {
    var o = {};
    hebFmt.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = p.value; });
    return { d: parseInt(o.day, 10), m: o.month };
  }
  function fastName(ms) {
    if (!hebFmt) return '';
    var h = heb(ms), w = new Date(ms).getDay(), d = h.d, m = h.m;
    if (m === 'Tishri' && d === 10) return 'Yom Kipur';
    if (m === 'Tevet' && d === 10) return 'Jejum do Décimo de Tevet';
    if (w !== 6) {
      if (m === 'Tishri' && d === 3) return 'Jejum de Guedalias';
      if (m === 'Tamuz' && d === 17) return 'Jejum do Dezessete de Tamuz';
      if (m === 'Av' && d === 9) return 'Tishá BeAv';
      if ((m === 'Adar' || m === 'Adar II') && d === 13) return 'Jejum de Ester';
    }
    if (w === 0) {
      if (m === 'Tishri' && d === 4) return 'Jejum de Guedalias (adiado)';
      if (m === 'Tamuz' && d === 18) return 'Jejum do Dezessete de Tamuz (adiado)';
      if (m === 'Av' && d === 10) return 'Tishá BeAv (adiado)';
    }
    if (w === 4 && (m === 'Adar' || m === 'Adar II') && d === 11) return 'Jejum de Ester (antecipado)';
    return '';
  }

  /* ---------- רצף סלחני ---------- */
  function streak() {
    var done = {}, rest = {};
    st.history.forEach(function (r) {
      if (r.st === 'done') done[key(r.e)] = 1;
      if (r.st === 'unwell') rest[key(r.e)] = 1;
    });
    var n = 0, miss = 0, now = Date.now();
    for (var i = 0; i < 730; i++) {
      var t = noonAfter(now, -i), k = key(t);
      if (done[k]) { n++; miss = 0; continue; }
      if (i === 0 || rest[k] || st.rest[k] || (st.shabbat && (new Date(t).getDay() === 6 || fastName(t)))) continue;
      if (++miss > 1) break;
    }
    return n;
  }

  /* ---------- תצוגה ---------- */
  function isDemo() { return !st.gate && !st.history.length && !st.start; }

  function paintClock() {
    var now = Date.now(), elapsed = 0, target = st.hours, label, sub, extra = '';
    if (st.start) {
      elapsed = now - st.start; target = st.target;
      var end = st.start + target * H;
      if (elapsed >= target * H) {
        label = 'Você atingiu sua meta';
        sub = 'Você está ' + dur(elapsed - target * H) + ' além da sua meta. Você pode comer e encerrar o jejum.';
        if (!announced) { announced = true; say('Você atingiu sua meta de jejum.'); }
      } else {
        label = 'Em jejum agora';
        sub = 'Tempo restante: ' + dur(end - now) + '. A janela para comer abre às ' + when(end) + '.';
      }
      if (elapsed >= MAX_H * H) extra = 'Já se passaram mais de 24 horas. Encerre o jejum e coma. Se você simplesmente esqueceu o cronômetro, corrija o horário de término abaixo.';
    } else if (isDemo()) {
      elapsed = 11.5 * H; target = 16;
      label = 'Exemplo: um jejum 16:8 na metade';
      sub = 'Última refeição às 20:00, agora são 07:30, e a janela de alimentação abre às 12:00. Esta é apenas uma demonstração.';
    } else {
      label = 'Na janela de alimentação';
      var last = st.history[st.history.length - 1];
      sub = last ? 'Tempo desde o fim do seu último jejum: ' + dur(now - last.e) + ' horas.' : 'Toque em "Comecei o jejum" depois da sua última refeição.';
    }
    var pct = Math.min(100, elapsed / (target * H) * 100);
    $('tz-label').textContent = label;
    $('tz-time').textContent = dur(elapsed, !!st.start || isDemo());
    $('tz-of').textContent = 'De ' + target + ' horas';
    $('tz-sub').textContent = sub;
    $('tz-over').textContent = extra;
    $('tz-over').hidden = !extra;
    $('tz-fill').style.width = pct + '%';
    $('tz-bar').setAttribute('aria-valuenow', Math.round(pct));
  }

  function paintToday() {
    var now = Date.now(), t = fastName(now), note = '';
    if (t) note = 'Hoje é ' + t + '. Não acrescente jejum intermitente por cima, e hoje não quebra sua sequência no modo Shabat e dias de jejum.';
    else if (fastName(noonAfter(now, 1))) note = 'Amanhã é ' + fastName(noonAfter(now, 1)) + '. O melhor é não começar um jejum longo hoje antes dele.';
    else if (st.shabbat && (new Date(now).getDay() === 5 || new Date(now).getDay() === 6))
      note = 'Modo Shabat: as refeições de Shabat vêm antes do cronômetro. Você pode digitar os horários depois que o Shabat terminar, e o Shabat não quebra sua sequência.';
    var next = '';
    for (var i = 1; i < 200 && hebFmt; i++) {
      var d = noonAfter(now, i), n = fastName(d);
      if (n) { next = 'Próximo dia de jejum no calendário: ' + n + ', ' + new Date(d).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }) + '.'; break; }
    }
    $('tz-heb').textContent = (note ? note + ' ' : '') + next;
  }

  function paintHistory() {
    var demo = isDemo(), list = $('tz-hist');
    list.textContent = '';
    var rows = st.history.slice(-14).reverse();
    if (demo) {
      var base = new Date(); base.setHours(12, 0, 0, 0);
      rows = [1, 2, 3].map(function (i) {
        var e = base.getTime() - i * DAY, h = i === 2 ? 14.5 : 16;
        return { s: e - h * H, e: e, t: 16, st: i === 2 ? 'partial' : 'done', demo: true };
      });
    }
    rows.forEach(function (r) {
      var li = el('li');
      var mark = r.st === 'done' ? '✅ Concluído' : r.st === 'unwell' ? '🩺 Interrompido – não me senti bem' : '◐ Parcial';
      li.appendChild(el('span', (r.demo ? 'Exemplo · ' : '') + when(r.s) + ' a ' + hm(r.e) + ' · ' + dur(r.e - r.s) + ' de ' + r.t + ' · ' + mark));
      if (!r.demo) {
        var b = el('button', '✕', 'tz-del');
        b.type = 'button';
        b.setAttribute('aria-label', 'Apagar o jejum de ' + when(r.s));
        b.addEventListener('click', function () {
          if (!window.confirm('Apagar este registro?')) return;
          st.history.splice(st.history.indexOf(r), 1); save(); paint();
        });
        li.appendChild(b);
      }
      list.appendChild(li);
    });
    if (!rows.length) list.appendChild(el('li', 'Nenhum jejum salvo ainda.'));
    var done = st.history.filter(function (r) { return r.st === 'done'; }).length;
    $('tz-stats').textContent = demo ? 'Exemplo: uma sequência de 2 dias. Seu histórico aparecerá aqui.'
      : 'Sequência: ' + streak() + ' dias · Jejuns concluídos: ' + done + ' de ' + st.history.length;
  }

  function paintWeights() {
    var list = $('tz-wlist');
    list.textContent = '';
    st.weights.slice(-10).reverse().forEach(function (w) {
      var li = el('li');
      li.appendChild(el('span', w.d.split('-').reverse().join('.') + ' · ' + w.kg + ' kg'));
      var b = el('button', '✕', 'tz-del');
      b.type = 'button';
      b.setAttribute('aria-label', 'Apagar a pesagem de ' + w.d);
      b.addEventListener('click', function () { st.weights.splice(st.weights.indexOf(w), 1); save(); paintWeights(); });
      li.appendChild(b);
      list.appendChild(li);
    });
  }

  function paint() {
    var fixed = [12, 14, 16, 18].indexOf(st.hours) >= 0;
    Array.prototype.forEach.call(app.querySelectorAll('input[name="tz-plan"]'), function (r) {
      r.checked = r.value === (fixed ? String(st.hours) : 'custom');
    });
    $('tz-custom-wrap').hidden = fixed && !$('tz-plan-custom').checked;
    if (!fixed) $('tz-custom').value = st.hours;
    $('tz-gate').hidden = st.gate;
    $('tz-start').hidden = !st.gate || !!st.start;
    $('tz-end').hidden = !st.start;
    $('tz-unwell').hidden = !st.start;
    $('tz-cancel').hidden = !st.start;
    $('tz-when-wrap').hidden = !st.gate;
    $('tz-when-label').textContent = st.start ? 'Horário de término, se não for agora' : 'Horário de início, se não for agora';
    $('tz-rest').hidden = !st.gate;
    $('tz-rest').textContent = st.rest[key(Date.now())] ? 'Cancelar a folga de hoje' : 'Folga / estou doente hoje';
    $('tz-shabbat').checked = st.shabbat;
    $('tz-water').textContent = (st.water[key(Date.now())] || 0) + ' xícaras hoje';
    paintClock(); paintToday(); paintHistory(); paintWeights(); paintEvent();
  }

  /* ---------- שער בטיחות ---------- */
  var risks = app.querySelectorAll('input[name="tz-risk"]');
  function gateState() {
    var any = Array.prototype.some.call(risks, function (c) { return c.checked; });
    $('tz-stop').hidden = !any;
    $('tz-pass').disabled = any || !$('tz-none').checked;
  }
  Array.prototype.forEach.call(risks, function (c) { c.addEventListener('change', gateState); });
  $('tz-none').addEventListener('change', gateState);
  $('tz-pass').addEventListener('click', function () {
    if ($('tz-pass').disabled) return;
    st.gate = true; save(); paint(); used('gate');
    say('Obrigado. Agora você pode iniciar um jejum.');
    $('tz-start').focus();
  });

  /* ---------- תוכנית, התחלה וסיום ---------- */
  function setHours(h) {
    if (!(h >= 1 && h <= MAX_H)) { say('Você pode escolher entre 1 e 24 horas.'); return; }
    st.hours = h;
    if (st.start) st.target = h;
    announced = false; save(); paint();
  }
  Array.prototype.forEach.call(app.querySelectorAll('input[name="tz-plan"]'), function (r) {
    r.addEventListener('change', function () {
      if (r.value === 'custom') { $('tz-custom-wrap').hidden = false; $('tz-custom').focus(); return; }
      setHours(Number(r.value)); $('tz-custom-wrap').hidden = true;
    });
  });
  $('tz-custom').addEventListener('change', function () {
    var h = Math.round(Number(this.value) * 2) / 2;
    if (h > MAX_H) { h = MAX_H; this.value = h; say('O máximo aqui é 24 horas.'); }
    setHours(h);
  });
  function chosenTime() {
    var v = $('tz-when').value;
    if (!v) return Date.now();
    var t = new Date(v).getTime();
    return isNaN(t) ? Date.now() : t;
  }
  $('tz-start').addEventListener('click', function () {
    var t = chosenTime();
    if (t > Date.now() + 60000 || t < Date.now() - MAX_H * H) { say('O horário de início precisa estar nas últimas 24 horas.'); return; }
    st.start = t; st.target = st.hours; announced = false; $('tz-when').value = '';
    save(); paint(); used('start');
    say('O jejum foi iniciado. Você pode fechar a página – o tempo é contado a partir do horário de início.');
    persist();
  });
  function finish(status) {
    var t = chosenTime();
    if (t <= st.start || t > Date.now() + 60000) { say('O horário de término precisa ser depois do início e não estar no futuro.'); return false; }
    st.history.push({ s: st.start, e: t, t: st.target, st: status || (t - st.start >= st.target * H ? 'done' : 'partial') });
    st.start = null; $('tz-when').value = ''; save(); paint();
    return true;
  }
  $('tz-end').addEventListener('click', function () { if (finish()) { used('end'); say('O jejum foi salvo no seu histórico.'); } });
  $('tz-unwell').addEventListener('click', function () {
    $('tz-when').value = '';
    if (finish('unwell')) { $('tz-help').hidden = false; $('tz-help').focus(); used('unwell'); }
  });
  $('tz-cancel').addEventListener('click', function () {
    if (!window.confirm('Cancelar o jejum atual sem salvar?')) return;
    st.start = null; save(); paint();
  });
  $('tz-rest').addEventListener('click', function () {
    var k = key(Date.now());
    if (st.rest[k]) delete st.rest[k]; else st.rest[k] = 1;
    save(); paint(); used('rest');
    say(st.rest[k] ? 'Marcado como folga. Sua sequência não é afetada.' : 'Folga cancelada.');
  });
  $('tz-shabbat').addEventListener('change', function () { st.shabbat = this.checked; save(); paint(); used('shabbat'); });

  /* ---------- אירוע בערב ---------- */
  function eventPlan() {
    var v = $('tz-event').value;
    if (!/^\d\d:\d\d$/.test(v)) return null;
    var p = v.split(':'), d = new Date();
    d.setHours(Number(p[0]), Number(p[1]), 0, 0);
    if (Number(p[0]) < 5) d.setDate(d.getDate() + 1);
    var h = st.start ? st.target : st.hours;
    return { s: d.getTime(), e: d.getTime() + h * H, h: h };
  }
  function paintEvent() {
    var p = eventPlan();
    $('tz-event-out').textContent = p ? 'Termine de comer às ' + when(p.s) + ', e o próximo jejum (' + p.h + ' horas) termina às ' + when(p.e) + '.'
      + (st.start && st.start + st.target * H > p.s ? ' Se você comer em um evento antes de atingir sua meta, o jejum atual será registrado como parcial, e tudo bem.' : '') : '';
    $('tz-event-ics').disabled = !p;
  }
  $('tz-event').addEventListener('input', function () { paintEvent(); });
  $('tz-event').addEventListener('change', function () { paintEvent(); used('event'); });

  /* ---------- קבצים ---------- */
  function download(name, type, body) {
    var a = document.createElement('a'), url = URL.createObjectURL(new Blob([body], { type: type }));
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }
  function stamp(ms) { return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  function ics(events) {
    var out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//tzom//HE'];
    events.forEach(function (ev, i) {
      out.push('BEGIN:VEVENT', 'UID:tzom-' + ev.t + '-' + i + '@hakelim.com', 'DTSTAMP:' + stamp(Date.now()),
        'DTSTART:' + stamp(ev.t), 'DTEND:' + stamp(ev.t + 600000), 'SUMMARY:' + ev.title,
        'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:' + ev.title, 'END:VALARM', 'END:VEVENT');
    });
    out.push('END:VCALENDAR');
    download('tzom-lesirugin.ics', 'text/calendar', out.join('\r\n') + '\r\n');
    used('ics');
    say('O arquivo de lembrete foi baixado. Abra-o e adicione ao seu calendário.');
  }
  $('tz-ics').addEventListener('click', function () {
    var s = st.start || Date.now(), e = s + (st.start ? st.target : st.hours) * H;
    var list = [{ t: e, title: 'Pode comer – fim do jejum' }];
    if (!st.start) list.unshift({ t: s + 600000, title: 'Início do jejum intermitente' });
    ics(list);
  });
  $('tz-event-ics').addEventListener('click', function () {
    var p = eventPlan();
    if (p) ics([{ t: p.s, title: 'Fim da alimentação – começa o jejum' }, { t: p.e, title: 'Pode comer – fim do jejum' }]);
  });

  $('tz-wplus').addEventListener('click', function () { water(1); });
  $('tz-wminus').addEventListener('click', function () { water(-1); });
  function water(d) {
    var k = key(Date.now());
    st.water[k] = Math.max(0, Math.min(40, (st.water[k] || 0) + d));
    save(); paint(); used('water');
  }
  $('tz-wadd').addEventListener('click', function () {
    var kg = Math.round(Number($('tz-kg').value) * 10) / 10;
    if (!(kg >= 30 && kg <= 300)) { say('Digite um peso em kg, entre 30 e 300.'); return; }
    var k = key(Date.now());
    st.weights = st.weights.filter(function (w) { return w.d !== k; });
    st.weights.push({ d: k, kg: kg });
    $('tz-kg').value = ''; save(); paintWeights(); used('weight'); say('O peso foi salvo neste dispositivo.');
  });

  function persist() {
    try {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    } catch (e) {}
  }
  $('tz-export').addEventListener('click', function () {
    download('tzom-lesirugin-' + key(Date.now()) + '.json', 'application/json', JSON.stringify(st, null, 1));
    persist(); used('export'); say('O arquivo de backup foi baixado. Guarde-o em um lugar seguro.');
  });
  $('tz-import').addEventListener('change', function () {
    var input = this, f = input.files && input.files[0];
    if (!f) return;
    if (f.size > 1000000) { say('O arquivo é grande demais para ser um backup desta ferramenta.'); input.value = ''; return; }
    var rd = new FileReader();
    rd.onload = function () {
      var d;
      try { d = JSON.parse(rd.result); } catch (e) { d = null; }
      input.value = '';
      if (!d || d.v !== 1 || !Array.isArray(d.history)) { say('Este não é um arquivo de backup desta ferramenta.'); return; }
      if (!window.confirm('Os dados do arquivo vão substituir o que está salvo aqui. Continuar?')) return;
      var gate = st.gate;
      st = clean(d); st.gate = gate;  // שער הבטיחות לא עובר בקובץ
      save(); paint(); used('import'); say('Backup carregado.');
    };
    rd.readAsText(f);
  });
  $('tz-wipe').addEventListener('click', function () {
    if (!window.confirm('Excluir todos os dados de jejum deste dispositivo? Não será possível restaurá-los sem um backup.')) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    st = blank();
    Array.prototype.forEach.call(risks, function (c) { c.checked = false; });
    $('tz-none').checked = false; gateState(); paint(); say('Dados excluídos.');
  });

  /* ---------- דף סיכום לרופא ---------- */
  function table(head, rows) {
    var t = el('table'), tr = el('tr');
    head.forEach(function (h) { var th = el('th', h); th.scope = 'col'; tr.appendChild(th); });
    t.appendChild(tr);
    rows.forEach(function (r) { var line = el('tr'); r.forEach(function (c) { line.appendChild(el('td', String(c))); }); t.appendChild(line); });
    return t;
  }
  $('tz-print-btn').addEventListener('click', function () {
    if (!st.history.length && !st.weights.length) { say('Ainda não há dados para resumir. Comece um jejum ou adicione uma pesagem.'); return; }
    var old = $('tz-print');
    if (old) old.remove();
    var box = el('div'); box.id = 'tz-print';
    var from = Date.now() - 30 * DAY;
    box.appendChild(el('h2', 'Resumo de jejum intermitente – últimos 30 dias'));
    box.appendChild(el('p', 'Gerado em ' + new Date().toLocaleDateString('pt-BR') + ' neste dispositivo apenas, a partir de dados inseridos manualmente. Não é um documento médico.'));
    box.appendChild(table(['Início', 'Fim', 'Horas de jejum', 'Meta', 'Modo'], st.history.filter(function (r) { return r.e >= from; }).map(function (r) {
      return [when(r.s), when(r.e), dur(r.e - r.s), r.t, r.st === 'done' ? 'Concluído' : r.st === 'unwell' ? 'Interrompido – sentiu-se mal' : 'Parcial'];
    })));
    var w = Object.keys(st.water).filter(function (d) { return d >= key(from); }).sort();
    if (w.length) box.appendChild(table(['Data', 'Copos de água'], w.map(function (d) { return [d.split('-').reverse().join('.'), st.water[d]]; })));
    var kg = st.weights.filter(function (x) { return x.d >= key(from); });
    if (kg.length) box.appendChild(table(['Data', 'Peso (kg)'], kg.map(function (x) { return [x.d.split('-').reverse().join('.'), x.kg]; })));
    box.appendChild(el('p', 'Perguntas para o médico ou nutricionista: ______________________________________'));
    document.body.appendChild(box);
    document.body.classList.add('tz-printing');
    used('print');
    window.print();
  });
  window.addEventListener('afterprint', function () {
    document.body.classList.remove('tz-printing');
    var p = $('tz-print'); if (p) p.remove();
  });

  load();
  gateState();
  paint();
  if (!canSave) say('O navegador está bloqueando o salvamento. O cronômetro funcionará apenas enquanto a página estiver aberta.');
  setInterval(paintClock, 1000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) paint(); });
  window.addEventListener('storage', function (e) { if (e.key === KEY) { st = blank(); load(); paint(); } });
})();
