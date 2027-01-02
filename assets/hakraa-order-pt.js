/* הזמנת הקראה בקולו של גילעד רחמים. המחיר כאן הוא הערכה – רק החישוב בשרת קובע. */
(function () {
  'use strict';
  var root = document.getElementById('ho');
  if (!root) return;
  var API = window.HAKRAA_ORDER_API || 'https://kelim-hakraa-order.gilad4049.workers.dev';
  var BIT = '0584049049', KEY = 'kelim-hakraa-order-code';
  var CFG = { pageWords: 250, trialPages: 2, page: 5, pagePartner: 3, pack: 180, packPartner: 90, packPages: 120, turnstile: '' };
  var $ = function (id) { return document.getElementById(id); };
  var form = $('ho-form'), text = $('ho-text'), res = $('ho-res'), me = null, widget = null;

  function store(v) { try { if (v === undefined) return localStorage.getItem(KEY) || ''; localStorage.setItem(KEY, v); } catch (e) { return ''; } }
  function countWords(t) {
    var clean = String(t || '').replace(/[֑-ֽֿ-ׇ]/g, '').replace(/־/g, ' ');
    return clean.split(/\s+/).reduce(function (n, w) { return /[\p{L}\p{N}]/u.test(w) ? n + Math.ceil(w.length / 15) : n; }, 0);
  }
  function kind() { return (form.querySelector('input[name=kind]:checked') || {}).value || 'page'; }

  function quote() {
    var w = countWords(text.value), p = Math.ceil(w / CFG.pageWords), k = kind(), partner = $('ho-partner').checked || (me && me.partner);
    var main, note = '';
    if (k === 'package') {
      main = (partner ? CFG.packPartner : CFG.pack) + ' ₪';
      note = 'Um pacote de ' + CFG.packPages + ' páginas por ano.' + (p ? ' Este texto: ' + p + ' de ' + CFG.packPages + '.' : '');
    } else if (k === 'balance') {
      main = '0 ₪';
      note = p + ' páginas serão descontadas do pacote (restantes: ' + (me ? me.balance : 0) + ').';
    } else {
      var rate = partner ? CFG.pagePartner : CFG.page;
      main = (me ? p : Math.max(0, p - CFG.trialPages)) * rate + ' ₪';
      if (p && !me) note = 'Após as ' + CFG.trialPages + ' páginas grátis do mês. Se você já as usou: ' + p * rate + ' ₪.';
    }
    $('ho-words').textContent = w.toLocaleString('pt-BR');
    $('ho-pages').textContent = p;
    $('ho-price').textContent = main;
    $('ho-note').textContent = note;
    $('ho-send').textContent = k === 'package' ? 'Enviar o pedido · ' + main : 'Enviar o pedido';
  }

  // גם דף חסימה של סינון אינטרנט (תשובה שאינה JSON) מגיע לכאן
  function offline() { throw new Error('Não foi possível conectar ao servidor de pedidos. Verifique sua conexão ou filtro da web e tente novamente, ou envie uma mensagem para mim no WhatsApp.'); }
  function call(path, body) {
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 20000);
    return fetch(API + path, { method: body ? 'POST' : 'GET', body: body ? JSON.stringify(body) : undefined, signal: ctl.signal })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'Erro do servidor'); return j; }, offline); }, offline)
      .finally(function () { clearTimeout(t); });
  }

  function turnstile() {
    if (!CFG.turnstile) return;
    window.hoTurnstile = function () { widget = window.turnstile.render('#ho-ts', { sitekey: CFG.turnstile, language: 'he', theme: 'auto' }); };
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=hoTurnstile';
    s.async = true;
    s.onerror = function () { say('A verificação de segurança não carregou (possivelmente por causa de um filtro da web). Envie uma mensagem para mim no WhatsApp e resolveremos o seu pedido.', true); };
    document.head.appendChild(s);
  }

  // הודעת שגיאה צמודה לשדה שבו הבעיה; בלי שדה – מעל כפתור השליחה
  function say(msg, err, at) {
    if (at) { at.closest('.field, .ho-check').after(res); at.focus(); } else $('ho-send').before(res);
    res.textContent = msg; res.classList.toggle('err', !!err);
  }
  function el(tag, txt, cls) { var e = document.createElement(tag); if (txt) e.textContent = txt; if (cls) e.className = cls; return e; }

  var LABEL = { new: 'Aguardando minha revisão', approved: 'Aprovado, em produção', done: 'Pronto', rejected: 'Não aprovado' };
  function card(o) {
    var c = el('li', '', 'ho-order');
    c.appendChild(el('b', 'Pedido ' + o.no + (o.title ? ' – ' + o.title : '')));
    var pack = o.kind === 'package';
    c.appendChild(el('span', (pack && o.status === 'done' && !o.pages ? 'Pacote está ativo' : LABEL[o.status] || o.status) + ' · ' + o.pages + ' páginas' +
      (o.price ? ' · ' + o.price + ' ₪' + (o.paid ? ' (pago)' : '') : ' · grátis')));
    if (o.reason) c.appendChild(el('span', 'Motivo: ' + o.reason));
    if (!o.paid && o.price > 0 && o.status !== 'rejected' && (pack || o.status !== 'new'))
      c.appendChild(el('span', 'A pagar: ' + o.price + ' ₪ via Bit para o número ' + BIT + ', e na observação: Pedido ' + o.no + '.', 'ho-pay'));
    if (o.srt && /^https:\/\//.test(o.srt)) {
      var s = el('a', '⬇ Arquivo de legendas (SRT)', 'btn btn-line btn-block');
      s.href = o.srt; s.target = '_blank'; s.rel = 'noopener';
      c.appendChild(s);
    }
    if (o.url && /^https:\/\//.test(o.url)) {
      var a = el('a', '⬇ Baixar a gravação', 'btn btn-gold btn-block');
      a.href = o.embed ? o.url + '?dl=1' : o.url; a.target = '_blank'; a.rel = 'noopener';
      c.appendChild(a);
    }
    if (o.video && /^https:\/\//.test(o.video)) {
      var v = el('a', '⬇ Baixar o vídeo (MP4)', 'btn btn-gold btn-block');
      v.href = o.video + '?dl=1'; v.target = '_blank'; v.rel = 'noopener';
      c.appendChild(v);
    }
    if (o.embed && /^https:\/\//.test(o.embed)) embedBox(c, o);
    if (o.status === 'done' && o.pages) fixBox(c, o);
    return c;
  }

  function fixBox(c, o) {
    var d = el('details'), area = el('textarea', '', 'ho-code-box'), b = el('button', 'Enviar correções', 'btn btn-line'), out = el('p');
    d.appendChild(el('summary', '✏️ Encontrou algum erro na narração?'));
    d.appendChild(el('p', 'Em cada linha escreva: a palavra = como pronunciá-la. Eu envio os arquivos corrigidos no mesmo link, sem custo.'));
    area.rows = 4; area.placeholder = 'ספר = סֵפֶר'; area.setAttribute('aria-label', 'Correções de pronúncia');
    b.type = 'button'; out.setAttribute('role', 'status');
    b.addEventListener('click', function () {
      b.disabled = true;
      call('/fix', { code: $('ho-code').value, no: o.no, fixes: area.value })
        .then(function (j) { out.textContent = 'Recebi ' + j.count + ' correções. Os arquivos serão atualizados aqui.'; area.value = ''; }, function (e) { out.textContent = e.message; })
        .finally(function () { b.disabled = false; });
    });
    d.appendChild(area); d.appendChild(b); d.appendChild(out);
    c.appendChild(d);
  }

  function embedBox(c, o) {
    var code = '<iframe src="' + o.embed + '" title="Narração" loading="lazy" style="width:100%;height:320px;border:1px solid #ddd;border-radius:12px"></iframe>';
    var d = el('details'), area = el('textarea', '', 'ho-code-box'), b = el('button', 'Copiar o código de incorporação', 'btn btn-line');
    d.appendChild(el('summary', '🔊 Coloque no seu site'));
    var open = el('a', 'Abrir o player (link para compartilhar)'); open.href = o.embed; open.target = '_blank'; open.rel = 'noopener';
    area.readOnly = true; area.dir = 'ltr'; area.rows = 3; area.value = code; area.setAttribute('aria-label', 'Código de incorporação');
    b.type = 'button';
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(code).then(function () { b.textContent = '✓ Código copiado'; }, function () { area.select(); });
    });
    d.appendChild(el('p', 'Cole o código na sua página (no WordPress: um bloco de HTML).'));
    d.appendChild(area); d.appendChild(b); d.appendChild(open);
    c.appendChild(d);
  }

  function loadStatus(code, quiet) {
    var box = $('ho-status');
    if (!quiet) box.textContent = 'Verificando…';
    return call('/status', { code: code }).then(function (j) {
      me = j; store(code);
      $('ho-code').value = code;
      box.textContent = '';
      if (j.balance) box.appendChild(el('p', 'Seu pacote tem ' + j.balance + ' páginas restantes, até ' + new Date(j.expires).toLocaleDateString('pt-BR') + '.'));
      var ul = el('ul', '', 'ho-orders');
      j.orders.forEach(function (o) { ul.appendChild(card(o)); });
      box.appendChild(ul);
      $('ho-bal-row').hidden = !j.balance;
      if (!j.balance && kind() === 'balance') form.querySelector('input[value=page]').checked = true;
      quote();
    }).catch(function (e) { me = null; if (!quiet) box.textContent = e.message; quote(); });
  }

  form.addEventListener('input', quote);
  form.addEventListener('change', quote);
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var k = kind(), btn = $('ho-send');
    if (k !== 'package' && !countWords(text.value)) { say('Cole o texto a ser narrado.', true, text); return; }
    if (!$('ho-name').value.trim()) { say('Digite um nome.', true, $('ho-name')); return; }
    if ($('ho-phone').value.replace(/\D/g, '').length < 9) { say('Digite um número de telefone válido.', true, $('ho-phone')); return; }
    if (!$('ho-agree').checked) { say('Você precisa aceitar os termos de uso.', true, $('ho-agree')); return; }
    var ts = widget !== null && window.turnstile ? window.turnstile.getResponse(widget) : '';
    if (CFG.turnstile && !ts) { say('Aguarde a verificação de segurança terminar e tente novamente.', true); return; }
    btn.disabled = true; say('Enviando…');
    call('/order', {
      kind: k, title: $('ho-title').value, text: text.value, name: $('ho-name').value, phone: $('ho-phone').value,
      use: $('ho-use').value, partner: $('ho-partner').checked, coupon: $('ho-coupon').checked, video: $('ho-video').checked,
      code: me ? $('ho-code').value : '', agree: true, ts: ts
    }).then(function (j) {
      say('');
      $('ho-done').hidden = false;
      $('ho-done-no').textContent = j.no;
      $('ho-done-code').textContent = j.code;
      $('ho-done-sum').textContent = j.kind === 'package' ? 'Para pagar agora: ' + j.price + ' ₪ via Bit para o número ' + BIT + ', e na observação: Pedido ' + j.no + '.'
        : j.pages + ' páginas' + (j.free ? ', dos quais ' + j.free + ' grátis' : '') + '. ' + (j.price ? 'A pagar: ' + j.price + ' ₪ via Bit (os detalhes aparecem abaixo assim que o texto for aprovado).' : 'Nenhum pagamento necessário. A gravação aparecerá abaixo quando estiver pronta.');
      text.value = ''; $('ho-title').value = '';
      loadStatus(j.code, true);
      $('ho-done').focus();
      if (window.toolUsed) window.toolUsed('tochen_hakraa_order', { how: 'add' });
    }).catch(function (e) { say(e.message, true); })
      .finally(function () { btn.disabled = false; if (widget !== null && window.turnstile) window.turnstile.reset(widget); });
  });

  function apiKey(body) {
    var out = $('ho-key-out');
    if (!me) { out.textContent = 'Primeiro, veja o status do seu pedido com o seu código.'; $('ho-code').focus(); return; }
    body.code = $('ho-code').value;
    call('/apikey', body).then(function (j) {
      out.textContent = j.key ? 'A chave (mostrada somente agora, então guarde-a): ' + j.key : 'Todas as chaves foram revogadas.';
    }).catch(function (e) { out.textContent = e.message; });
  }
  $('ho-key').addEventListener('click', function () { apiKey({ cap: $('ho-cap').value }); });
  $('ho-revoke').addEventListener('click', function () { apiKey({ revoke: true }); });
  $('ho-check').addEventListener('click', function () {
    var c = $('ho-code').value.trim();
    if (c) loadStatus(c); else { $('ho-status').textContent = 'Cole o código que você recebeu.'; $('ho-code').focus(); }
  });
  $('ho-copy').addEventListener('click', function () {
    var b = this;
    navigator.clipboard.writeText($('ho-done-code').textContent).then(function () { b.textContent = '✓ Código copiado'; }, function () { b.textContent = 'Selecione e copie manualmente'; });
  });

  quote();
  var saved = store();
  if (saved) loadStatus(saved, true);
  call('/config').then(function (j) { CFG = j; quote(); turnstile(); }).catch(function () { });
})();
