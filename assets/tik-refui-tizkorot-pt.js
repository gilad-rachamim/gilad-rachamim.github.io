// התיק הרפואי: תזכורות לתרופות. "התרופות של היום", שעות לכל תרופה, קובץ יומן, יומן גוגל ותזכורת כשהדף פתוח.
// הכול נשאר בטלפון. שום דבר לא נשלח מעצמו; שם תרופה יוצא רק כשהמשתמש בוחר להכניס אותו ליומן.
(function () {
  'use strict';
  var TR = window.TR, C = TR && TR.core;
  if (!C) return;
  var M = TR.m, DB = TR.db, acts = TR.acts, esc = C.esc, btn = C.btn;
  var PAGE = 'https://hakelim.com/kelim/briut/tik-refui/';
  var WEEK = ['Primeiro', 'segunda-feira', 'Terceiro', 'quarta-feira', 'quinta-feira', 'Sexto', 'Shabat'];
  var LATE = 30; // כמה דקות אחרי השעה עוד מזכירים

  function st() { return TR.state; }
  function today() { return C.today(); }
  function noName() { return !!st().profile.calNoName; }
  function ltr(t) { return '<b dir="ltr">' + esc(t) + '</b>'; }
  function when(date) { return 'Dia ' + C.weekday(date) + ' ' + M.he(date); }
  function persist() { if (!st().demo) DB.save(st()).catch(function () { C.toast('Não consegui salvar no seu celular.'); }); }

  // ---------- התרופות של היום ----------
  function takenKeys() {
    var t = st().profile.took;
    return t && t.date === today() && Array.isArray(t.keys) ? t.keys : [];
  }
  function setTaken(key, on) {
    var keys = takenKeys().filter(function (k) { return k !== key; });
    if (on) keys.push(key);
    st().profile.took = { date: today(), keys: keys };
  }
  TR.homeMeds = function () {
    var list = M.dueToday(st(), today()), taken = takenKeys();
    if (!st().meds.some(function (m) { return !m.stop; })) return '';
    var h = '<div class="tr-card"><h3>Medicamentos de hoje</h3>';
    if (!list.length) return h + '<p class="tr-mute">Nenhum horário de tomada para hoje. Defina-os na aba "Medicamentos", com o botão "Lembretes e calendário".</p></div>';
    h += '<ul class="tr-list">' + list.map(function (x) {
      var on = taken.indexOf(x.key) >= 0;
      return '<li><label class="tr-check' + (on ? ' tr-taken' : '') + '"><input type="checkbox" data-chg="took" data-id="' + esc(x.key) + '"' + (on ? ' checked' : '') + '> <span>' + ltr(x.time) + ' · ' + esc(x.med.name) + (x.med.dose ? ' <small>' + esc(x.med.dose) + '</small>' : '') + '</span></label></li>';
    }).join('') + '</ul><p class="tr-mute">As marcações são zeradas todos os dias. Enquanto a página estiver aberta, um lembrete aparecerá aqui na hora certa. Quando ela estiver fechada, só o calendário toca.</p>';
    return h + '<div class="tr-row">' + btn('cal_all', 'Lembretes de medicamentos para o calendário', '', 'tr-main') + btn('tab', 'Todos os lembretes', 'reminders') + notifyBtn() + '</div></div>';
  };
  acts.took = function (key, el) { setTaken(key, el.checked); C.used('took'); C.save(); };

  // ---------- קובץ יומן ----------
  var HONEST = 'Uma página da web não consegue escrever no seu calendário sozinha: um arquivo é baixado, você o abre e confirma "Adicionar ao calendário". Após uma alteração, adicione-o novamente. Alguns calendários (inclusive a importação de arquivo no Google Agenda) não atualizam nem apagam com base no arquivo, ou ignoram o alerta – vale conferir seu calendário depois de adicionar.';
  function nameCheck() {
    return '<label class="tr-check"><input type="checkbox" data-chg="noname"' + (noName() ? ' checked' : '') + '> <span>Título discreto no calendário</span></label>' +
      '<p class="tr-mute">Um calendário sincronizado (Google, Apple, Samsung) fica armazenado no provedor do calendário. Quando marcado, aparecerá apenas "Lembrete pessoal".</p>';
  }
  acts.noname = function (_, el) { st().profile.calNoName = el.checked; persist(); };
  TR.calCard = function () {
    return '<div class="tr-card"><h3>⏰ Lembretes do calendário</h3><p>Tome cada medicamento no seu horário e renove a receita antes que acabe.</p>' + nameCheck() +
      '<div class="tr-row">' + btn('cal_all', 'Lembretes de medicamentos para o calendário', '', 'tr-main') + btn('tab', 'Todos os lembretes', 'reminders') + notifyBtn() + '</div><p class="tr-mute">' + HONEST + '</p></div>';
  };
  // מוריד את הקובץ וזוכר מה נכנס, כדי שבפעם הבאה אפשר יהיה לבטל שעות שהוסרו
  function exportCal(meds, only) {
    var r = M.medsIcs(meds, { today: today(), noName: noName(), only: only, url: PAGE });
    if (!r.take && !r.renew && !r.cancelled) { C.toast('Nada para adicionar ainda: defina horários ou registre quantos comprimidos você tem.'); return null; }
    C.download('trufot.ics', new Blob([r.text], { type: 'text/calendar;charset=utf-8' }));
    r.meds.forEach(function (x) {
      var m = C.med(x.id);
      if (m) { m.calTimes = x.times; m.calRx = x.rx; if (TR.merkaz) m.calSig = TR.merkaz.medSig(m, today(), noName()); }
    });
    persist();
    C.used('med_ics');
    return r;
  }
  function done(r) {
    var parts = [];
    if (r.take) parts.push(r.take + ' lembretes de tomada');
    if (r.renew) parts.push(r.renew + ' datas de receita');
    C.sheet('Arquivo do calendário baixado', '<p><b>Agora abra o arquivo trufot.ics e confirme a adição ao seu calendário.</b></p>' + (parts.length ? '<p>No arquivo: ' + parts.join(', ') + '.</p>' : '') +
      (r.cancelled ? '<p class="tr-soft">Suspensos ou com horários alterados: ' + esc(r.stopped.join(', ')) + '. O arquivo os marca como cancelados, mas nem todo calendário os apaga. Se o lembrete antigo ainda estiver lá, apague-o no seu calendário ("Todos os eventos da série").</p>' : '') +
      '<p class="tr-mute">' + HONEST + '</p><div class="tr-row">' + btn('close', 'Fechar', '', 'tr-main') + '</div>');
  }
  acts.cal_all = function () { var r = exportCal(st().meds); if (r) done(r); };
  acts.cal_one = function (id) { var r = exportCal(st().meds, id); if (r) done(r); };

  // ---------- שעות לתרופה אחת ----------
  function timeRow(t) { return '<div><input type="time" aria-label="Horário" value="' + esc(t) + '"><button type="button" class="tr-b tr-sm" data-act="time_del">Remover</button></div>'; }
  function box() { return document.querySelector('.tr-sheet'); }
  function readTimes() { return M.cleanTimes([].map.call(box().querySelectorAll('.tr-times input'), function (i) { return i.value.slice(0, 5); })); }
  function draft() {
    var m = C.med(box().querySelector('[data-med]').getAttribute('data-med'));
    var copy = Object.assign({}, m);
    copy.times = readTimes();
    copy.days = [].map.call(box().querySelectorAll('[name=day]:checked'), function (c) { return +c.value; });
    copy.remind = box().querySelector('[name=remind]').checked;
    return copy;
  }
  function googleRow() {
    var d = draft(), h = M.remindTimes(d).map(function (t) { return btn('gcal_time', 'Google Agenda <span dir="ltr">' + t + '</span>', t, 'tr-sm'); }).join('');
    if (M.renewal(d, today())) h += btn('gcal_time', 'Google Agenda – renovação de receita', 'rx', 'tr-sm');
    box().querySelector('.tr-gcal').innerHTML = h || '<span class="tr-mute">Primeiro escolha um horário.</span>';
  }
  acts.rem = function (id) {
    var m = C.med(id);
    if (!m) return;
    var times = M.medTimes(m), days = m.days || [], rn = M.renewal(m, today());
    var s = C.sheet('Lembretes – ' + m.name,
      '<div data-med="' + esc(m.id) + '">' + (m.stop ? '<p class="tr-soft">O medicamento está marcado como interrompido, então não tem lembretes.</p>' : '') +
      (!Array.isArray(m.times) && times.length ? '<p class="tr-mute">Os horários foram sugeridos com base em "' + esc(m.when) + '". Você pode alterá-los.</p>' : '') +
      '<div class="tr-row">' + M.QUICK.map(function (q, i) { return btn('time_quick', q[0], String(i), 'tr-sm'); }).join('') + '</div>' +
      '<fieldset class="tr-f"><legend>Horários</legend><div class="tr-times">' + times.map(timeRow).join('') + '</div><div class="tr-row">' + btn('time_add', '+ Outro horário', '', 'tr-sm') + '</div></fieldset>' +
      '<fieldset class="tr-f"><legend>Em quais dias (nenhum marcado = todos os dias)</legend><div class="tr-chips">' + WEEK.map(function (d, i) { return '<label class="tr-chip"><input type="checkbox" name="day" value="' + i + '"' + (days.indexOf(i) >= 0 ? ' checked' : '') + '><span>' + d + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<label class="tr-check"><input type="checkbox" name="remind"' + (m.remind === false ? '' : ' checked') + '> <span>Lembretes ativados</span></label>' +
      (rn ? '<p>Renove a receita até <b>' + when(rn.askBy) + '</b> · acaba em ' + when(rn.out) + '</p>' : m.kind === 'treatment' ? '' : '<p class="tr-mute">Para obter a data de renovação da receita, informe em "Editar" quantos comprimidos você toma por dia e quantos tem.</p>') +
      nameCheck() +
      '<div class="tr-row">' + btn('rem_cal', 'Salvar e adicionar ao calendário', m.id, 'tr-main') + btn('rem_save', 'Apenas salvar', m.id) + '</div>' +
      '<p class="tr-mute">' + HONEST + '</p><p><b>Ou direto para o Google Agenda</b> <small>(o texto do lembrete é enviado ao Google)</small></p><div class="tr-row tr-gcal"></div></div>');
    s.addEventListener('change', function (e) {
      if (e.target.getAttribute('data-chg') === 'noname') acts.noname('', e.target);
      else googleRow();
    });
    googleRow();
  };
  acts.time_quick = function (i) {
    var set = M.QUICK[+i][1], now = readTimes();
    var all = set.every(function (t) { return now.indexOf(t) >= 0; });
    var next = all ? now.filter(function (t) { return set.indexOf(t) < 0; }) : M.cleanTimes(now.concat(set));
    box().querySelector('.tr-times').innerHTML = next.map(timeRow).join('');
    googleRow();
  };
  acts.time_add = function () {
    var list = box().querySelector('.tr-times');
    list.insertAdjacentHTML('beforeend', timeRow(''));
    list.lastElementChild.querySelector('input').focus();
  };
  acts.time_del = function (_, el) { el.parentNode.remove(); googleRow(); };
  function keep(id) {
    var d = draft(), m = C.med(id);
    m.times = d.times; m.days = d.days; m.remind = d.remind;
    C.used('med_times');
    return m;
  }
  acts.rem_save = function (id) { keep(id); C.closeSheet(); C.save('Lembretes salvos ✓'); };
  acts.rem_cal = function (id) {
    keep(id); C.save();
    var r = exportCal(st().meds, id);
    if (r) done(r); else C.closeSheet();
  };
  acts.gcal_time = function (t) {
    var url = M.gcalUrl(draft(), t === 'rx' ? '' : t, { today: today(), noName: noName() });
    if (!url) return;
    C.used('med_gcal');
    window.open(url, '_blank', 'noopener');
  };

  // ---------- הצעה אוטומטית אחרי שינוי בתרופה ----------
  TR.remSig = function (m) {
    var r = M.renewal(m, today());
    return JSON.stringify([m.name, m.dose, m.when, m.stop || '', M.remindTimes(m), r && r.out]);
  };
  TR.offerRem = function (m, before) {
    if (!m || TR.remSig(m) === before) return;
    var times = M.remindTimes(m), rn = M.renewal(m, today()), inCal = (m.calTimes || []).length || m.calRx;
    if (m.stop) {
      if (!inCal) return;
      C.sheet('Remover os lembretes do seu calendário?', '<p>' + esc(m.name) + ' foi interrompido. Os lembretes que você adicionou ao calendário não desaparecem sozinhos.</p><div class="tr-row">' + btn('cal_one', 'Arquivo que os cancela', m.id, 'tr-main') + btn('close', 'Agora não') + '</div><p class="tr-mute">Nem todo calendário apaga com base em um arquivo. Se restarem alguns – apague-os no seu calendário.</p>');
      return;
    }
    C.sheet(inCal ? 'Atualizar os lembretes no seu calendário?' : 'Adicionar lembretes?',
      '<p><b>' + esc(m.name) + '</b></p><p>' + (times.length ? 'Tomar às ' + ltr(times.join(' · ')) : 'Nenhum horário de tomada definido ainda.') + '</p>' + (rn ? '<p>Renove a receita até <b>' + when(rn.askBy) + '</b></p>' : '') +
      (times.length || rn || inCal ? nameCheck() : '') +
      '<div class="tr-row">' + (times.length || rn || inCal ? btn('cal_one', inCal ? 'Atualizar no calendário' : 'Adicionar ao calendário', m.id, 'tr-main') : '') + btn('rem', times.length ? 'Alterar horários' : 'Escolher horários', m.id, times.length || rn ? '' : 'tr-main') + btn('close', 'Agora não') + '</div>');
    var s = box();
    s.addEventListener('change', function (e) { if (e.target.getAttribute('data-chg') === 'noname') acts.noname('', e.target); });
  };
  // תרופה שנמחקת: אם כבר נכנסה ליומן, מציעים קובץ ביטול (אחרי שהטופס נסגר)
  TR.offerCancel = function (m) {
    if (!(m.calTimes || []).length && !m.calRx) return;
    var gone = { id: m.id, name: m.name, dose: m.dose, calTimes: m.calTimes, calRx: m.calRx, times: [], stop: today() };
    var demo = st().demo;
    setTimeout(function () {
      TR.gone = gone;
      C.sheet('Remover os lembretes do seu calendário?', '<p>' + esc(gone.name) + ' foi apagado do arquivo' + (demo ? ' (exemplo)' : '') + ', mas os lembretes do calendário não são apagados sozinhos.</p><div class="tr-row">' + btn('cal_gone', 'Arquivo que os cancela', '', 'tr-main') + btn('close', 'Agora não') + '</div><p class="tr-mute">Nem todo calendário apaga com base em um arquivo. Se restarem alguns – apague-os no seu calendário.</p>');
    }, 0);
  };
  acts.cal_gone = function () { var r = exportCal([TR.gone]); if (r) done(r); };

  // ---------- תזכורת כשהדף פתוח ----------
  function canNotify() { return 'Notification' in window; }
  function notifyOn() { return canNotify() && !!st().profile.notify && Notification.permission === 'granted'; }
  function notifyBtn() {
    return canNotify() ? btn('notify', notifyOn() ? '🔔 Alertas do navegador ativados – desativar' : '🔔 Ativar alertas (enquanto a página estiver aberta)', '', 'tr-sm') : '';
  }
  acts.notify = function () {
    if (notifyOn()) { st().profile.notify = false; C.used('notify_off'); C.save('Alertas desativados'); return; }
    Promise.resolve(Notification.requestPermission()).then(function (p) {
      if (p !== 'granted') { C.toast('O navegador não permitiu alertas. Você pode usar o calendário no lugar.'); return; }
      st().profile.notify = true; C.used('notify_on'); C.save('Alertas ativados, somente enquanto a página estiver aberta');
    });
  };
  function notify(text) {
    if (!notifyOn()) return;
    var fail = function () { C.toast('Este navegador não oferece suporte a alertas de página. Use seu calendário.'); };
    try { new Notification('Hora do seu medicamento', { body: text, tag: 'tr-med', lang: 'he', dir: 'rtl' }); } catch (e) {
      // באנדרואיד אפשר רק דרך service worker, אם כבר קיים באתר
      if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(function (reg) { if (reg) reg.showNotification('Hora do seu medicamento', { body: text, tag: 'tr-med' }); else fail(); }, fail);
      else fail();
    }
  }
  var rung = {}, ring = null, seenDay = '';
  function closeRing() { if (ring) { ring.remove(); ring = null; } }
  function minutes(t) { return +t.slice(0, 2) * 60 + +t.slice(3); }
  TR.tick = function (date) {
    var app = document.getElementById('tr-app');
    if (!TR.state || !app || app.classList.contains('locked')) { closeRing(); return; }
    var now = date || new Date(), day = M.iso(now), mins = now.getHours() * 60 + now.getMinutes();
    // יום חדש כשהדף פתוח: הסימונים מתאפסים
    if (seenDay && seenDay !== day && TR.ui.tab === 'home') C.render();
    seenDay = day;
    if (st().demo) return;
    var taken = takenKeys();
    var due = M.dueToday(st(), day).filter(function (x) {
      var late = mins - minutes(x.time);
      return late >= 0 && late <= LATE && taken.indexOf(x.key) < 0 && !rung[day + x.key];
    });
    if (!due.length) return;
    due.forEach(function (x) { rung[day + x.key] = 1; });
    closeRing();
    ring = document.createElement('div');
    ring.id = 'tr-ring'; ring.setAttribute('role', 'alert'); ring.setAttribute('data-noread', '');
    ring.innerHTML = '<p>⏰ Está na hora: ' + due.map(function (x) { return esc(x.med.name) + ' ' + ltr(x.time); }).join(', ') + '</p><div class="tr-row"><button type="button" class="tr-b tr-main" data-ring="took">Tomei</button><button type="button" class="tr-b" data-ring="later">Fechar</button></div>';
    ring.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ring]');
      if (!b) return;
      if (b.getAttribute('data-ring') === 'took') {
        due.forEach(function (x) { setTaken(x.key, true); });
        C.used('took');
        // לא מציירים מחדש לשונית אחרת, כדי לא למחוק רישום באמצע
        if (TR.ui.tab === 'home') C.save(); else persist();
      }
      closeRing();
    });
    document.body.appendChild(ring);
    notify(due.map(function (x) { return (noName() ? 'Lembrete pessoal' : x.med.name) + ' ' + x.time; }).join(', '));
  };
  setInterval(function () { TR.tick(); }, 20000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) TR.tick(); });
  setTimeout(function () { TR.tick(); }, 1500);
})();
