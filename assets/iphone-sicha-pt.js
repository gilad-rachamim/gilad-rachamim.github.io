/* Call recording page: method picker + on-device summary and calendar reminders from a transcript.
   The transcript itself comes from the shared tamlul engine (/assets/tamlul.js). Summary and dates
   are computed here, in the browser; nothing from this file is sent to any server. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var IOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  var done = {};
  function used(a) { if (done[a]) return; done[a] = 1; try { if (window.toolUsed) window.toolUsed('iphone_hakltat_sichot', { how: a }); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- 1. method picker ---------- */
  var M = {
    ios18: '<h3>📱 iPhone com iOS 18.1 ou posterior: gravação integrada</h3><ol class="ip-steps">' +
      '<li>Durante a chamada, toque em <b>Mais</b> e depois em <b>Gravar chamada</b>.</li>' +
      '<li>As duas pessoas ouvem um aviso de voz informando que a chamada está sendo gravada. A Apple projetou assim e o aviso não pode ser desativado.</li>' +
      '<li>Para parar: <b>Parar</b>, ou simplesmente encerre a chamada. A gravação fica salva em <b>Notas</b>, na pasta <b>Gravações de chamadas</b>.</li>' +
      '<li>Para transcrever em hebraico: abra a nota, toque na gravação e, no menu dela, salve o áudio em <b>Arquivos</b>. Depois, aqui embaixo: <b>escolher um arquivo</b>.</li></ol>' +
      '<p class="ip-why">A transcrição e o resumo da Apple só funcionam em alguns idiomas, e o hebraico não é um deles. Por isso, envie o arquivo aqui. Os nomes dos menus podem variar um pouco conforme a versão.</p>',
    iosold: '<h3>📱 iPhone com iOS anterior ao 18.1: não tem botão para gravar</h3><ol class="ip-steps">' +
      '<li>Se puder, atualize: <b>Ajustes</b> ← <b>Geral</b> ← <b>Atualização de software</b>. A gravação vem integrada a partir do iOS 18.1.</li>' +
      '<li>Não consegue atualizar? Grave com um segundo aparelho, pelo método «Não tenho gravador» (botão acima).</li>' +
      '<li>Os aplicativos de «gravador de chamadas» da loja geralmente usam uma chamada em conferência com o servidor deles, e a maioria é paga. Aqui é grátis.</li></ol>',
    samsung: '<h3>🤖 Samsung Galaxy: gravação no aplicativo Telefone</h3><ol class="ip-steps">' +
      '<li>Durante a chamada, toque em <b>⋮</b> (três pontos) e escolha <b>Gravar chamada</b>.</li>' +
      '<li>Para gravar automaticamente cada chamada: aplicativo <b>Telefone</b> ← <b>⋮</b> ← <b>Configurações</b> ← <b>Gravação de chamadas</b>.</li>' +
      '<li>As gravações ficam no aplicativo <b>Meus Arquivos</b>, na pasta de gravações. Escolha o arquivo aqui embaixo.</li></ol>' +
      '<p class="ip-why">Os nomes podem variar um pouco conforme o modelo e a versão.</p>',
    android: '<h3>🤖 Outro Android (Xiaomi, Pixel, Huawei etc.)</h3><ol class="ip-steps">' +
      '<li>Durante uma chamada, procure um botão <b>Gravar</b> ou, nas configurações do aplicativo Telefone, <b>Gravação de chamadas</b>.</li>' +
      '<li>No aplicativo Telefone do Google, a gravação existe só em alguns países, e a outra pessoa ouve um aviso.</li>' +
      '<li>Não há botão? Grave com um segundo aparelho, pelo método «Não tenho gravador».</li></ol>',
    none: '<h3>🎙 Não tenho gravador de chamadas: grave aqui, com um segundo aparelho</h3><ol class="ip-steps">' +
      '<li>Abra esta página em <b>outro</b> aparelho: computador, tablet ou o celular de um familiar.</li>' +
      '<li>No telefone com o qual você fala, ative o <b>viva-voz</b> e coloque-o perto do segundo aparelho.</li>' +
      '<li>No segundo aparelho, toque embaixo em <b>Gravar agora</b>. Ao terminar a chamada, pare a gravação: a transcrição começa sozinha.</li></ol>' +
      '<p class="ip-why">Por que um segundo aparelho? Durante uma chamada, nem o iPhone nem o Android permitem que um site ou outro aplicativo use o microfone. É uma proteção do sistema. E, claro: avise a outra pessoa que está gravando.</p>'
  };
  var pick = $('ip-pick'), out = $('ip-how');
  if (pick && out) {
    pick.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]'); if (!b) return;
      pick.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      out.innerHTML = M[b.getAttribute('data-k')]; out.hidden = false; used('pick_' + b.getAttribute('data-k'));
    });
    var guess = IOS ? (/OS (1[89]|[2-9]\d)_/.test(navigator.userAgent) ? 'ios18' : 'iosold') : /SM-|Samsung/i.test(navigator.userAgent) ? 'samsung' : /android/i.test(navigator.userAgent) ? 'android' : '';
    if (guess) { var g = pick.querySelector('[data-k="' + guess + '"]'); if (g) { g.setAttribute('aria-pressed', 'true'); out.innerHTML = M[guess]; out.hidden = false; } }
  }

  /* ---------- 2–4. summary, dates, calendar: shared in /assets/sicha-core.js ---------- */
  var C = window.SichaCore;
  if (!C) return;
  var summarize = C.summarize, findDates = C.findDates, gcal = C.gcal;
  var CAL = { prodid: 'iphone-sicha', desc: 'Trecho de uma chamada gravada. hakelim.com/kelim/iphone/hakltat-sichot/' };
  function ics(items) { return C.ics(items, CAL); }
  function download(items) { C.download(items, CAL); }
  var ymd = C.ymd;

  /* ---------- 5. wiring ---------- */
  var box = $('ip-sum'), src = $('ip-paste'), reminders = [];
  if (!box) return;
  function rowHtml(it, i) {
    return '<li data-i="' + i + '"><div style="flex:1"><div class="ip-field"><label for="ipr-t' + i + '">Para não esquecer</label><input id="ipr-t' + i + '" data-f="title" value="' + esc(it.title) + '"></div>' +
      '<div style="display:flex;gap:.5rem;flex-wrap:wrap"><div class="ip-field"><label for="ipr-d' + i + '">Data</label><input type="date" id="ipr-d' + i + '" data-f="date" value="' + it.date + '"></div>' +
      '<div class="ip-field"><label for="ipr-h' + i + '">Hora</label><input type="time" id="ipr-h' + i + '" data-f="time" value="' + it.time + '"></div></div>' +
      '<div class="actions" style="margin-top:.3rem"><button class="btn btn-line btn-sm" type="button" data-one>📅 Calendário do celular</button><a class="btn btn-line btn-sm" data-g href="#" target="_blank" rel="noopener">Google Calendar</a><button class="btn btn-line btn-sm" type="button" data-del aria-label="Excluir o lembrete">🗑</button></div></div></li>';
  }
  function drawRem() {
    var ul = $('ip-rem'); ul.innerHTML = reminders.map(rowHtml).join('');
    $('ip-rem-none').hidden = reminders.length > 0; $('ip-rem-all').hidden = reminders.length < 2;
  }
  function analyze(t) {
    t = (t || '').trim(); if (t.length < 40) return;
    var sum = summarize(t);
    $('ip-sum-list').innerHTML = sum.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') || '<li>A gravação é curta demais para resumir.</li>';
    reminders = findDates(t); drawRem(); box.hidden = false; used('summary');
  }
  var tx = $('tl-text');
  if (tx && window.MutationObserver) {
    var tm; new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(function () { analyze(tx.innerText); }, 400); }).observe(tx, { childList: true, subtree: true, characterData: true });
  }
  $('ip-paste-go').addEventListener('click', function () { analyze(src.value); if (!box.hidden) box.scrollIntoView({ behavior: 'smooth', block: 'start' }); used('paste'); });
  $('ip-rem').addEventListener('input', function (e) {
    var li = e.target.closest('li[data-i]'), f = e.target.getAttribute('data-f'); if (li && f) reminders[+li.getAttribute('data-i')][f] = e.target.value;
  });
  $('ip-rem').addEventListener('click', function (e) {
    var li = e.target.closest('li[data-i]'); if (!li) return; var i = +li.getAttribute('data-i');
    if (e.target.closest('[data-one]')) { download([reminders[i]]); used('ics'); }
    else if (e.target.closest('[data-g]')) { e.target.closest('[data-g]').href = gcal(reminders[i]); used('gcal'); }
    else if (e.target.closest('[data-del]')) { reminders.splice(i, 1); drawRem(); }
  });
  $('ip-rem-add').addEventListener('click', function () {
    var d = new Date(); d.setDate(d.getDate() + 1); reminders.push({ title: '', date: ymd(d), time: '09:00' }); drawRem();
    var last = $('ipr-t' + (reminders.length - 1)); if (last) last.focus();
  });
  $('ip-rem-all').addEventListener('click', function () { download(reminders); used('ics_all'); });
  function sumText() { return 'Resumo da conversa:\n' + Array.prototype.map.call($('ip-sum-list').querySelectorAll('li'), function (li) { return '• ' + li.textContent; }).join('\n'); }
  $('ip-sum-copy').addEventListener('click', function () {
    var b = this; (navigator.clipboard ? navigator.clipboard.writeText(sumText()) : Promise.reject()).then(function () { b.textContent = '✓ Copiado'; setTimeout(function () { b.textContent = 'Copiar o resumo'; }, 1800); }).catch(function () {});
    used('copy');
  });
  $('ip-sum-wa').addEventListener('click', function () { this.href = 'https://wa.me/?text=' + encodeURIComponent(sumText()); used('wa'); });
  window.__ipSicha = { summarize: summarize, findDates: findDates, ics: ics };
})();
