// "קשר לחיים" – דף המאגר (/kelim/shiduchim/maagar/): מצבי הכניסה, רשת הכרטיסים, גיליון כרטיס, סינון, הצעות.
// אף כרטיס לא נמצא ב-HTML: הכול מגיע מהשרת אחרי כניסה. הקוד האישי ('sh-me') נשלח רק בגוף POST.
(function () {
  'use strict';
  var api = window.shApi, app = document.getElementById('mg-app'), demo = window.shDemo; // demo: מצב הבודק
  if (!api || !app) return;
  var API = 'https://shiduchim.gilad4049.workers.dev';
  try { var o = localStorage.getItem('sh-api'); if (o && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) API = o; } catch (e) {}

  function $(id) { return document.getElementById(id); }
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function btn(cls, text, on) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', on); return b; }
  function link(cls, text, href) { var a = el('a', cls, text); a.href = href; return a; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); return n; }
  function say(node, text, bad) { node.textContent = text; node.className = 'sh-msg' + (bad ? ' err' : ''); }
  function ga(name) { try { if (window.gtag && !demo) gtag('event', name); } catch (e) {} }

  var OFFLINE = 'No momento não há conexão com o servidor. Tente novamente em alguns minutos.';
  var ERR = {
    contact: 'Para propor uma conversa, acrescente ao seu cartão uma forma de contato (telefone, e-mail, um pai ou um shadchan) e envie novamente.',
    'pending-limit': '10 solicitações já aguardam resposta. Vamos esperar as respostas e depois você poderá propor outras.',
    'talks-limit': 'Você já tem 3 conversas abertas. Para abrir outra, encerre uma com delicadeza.',
    limit: 'Você atingiu o limite do dia. Amanhã será possível de novo.',
    exists: 'Já existe uma solicitação entre vocês. Ela aparece em «Minhas propostas e conversas».',
    incoming: 'Já há uma solicitação desta pessoa esperando por você. Responda em «Minhas propostas e conversas».',
    paused: 'Por enquanto não é possível aprovar. Tente novamente em alguns dias.',
    notfound: 'Este cartão não está mais disponível.',
    taken: 'Você indicou que está em um relacionamento. Para propor uma conversa, primeiro volte à base.'
  };
  function errText(j) { return ERR[j.error] || 'A ação não foi concluída. Tente novamente em alguns minutos.'; }
  var REL = { sent: 'Você enviou uma solicitação', incoming: 'Aguarda sua resposta', open: 'Conversa aberta', done: 'Desta vez não avançou' };
  var SAFE = 'Primeiro encontro: em um lugar público, e avise alguém próximo aonde você vai.';

  var token = demo ? 'demo' : get('sh-me');
  var msg = $('mg-msg'), box = $('mg-state'), main = $('mg-main'), grid = $('mg-grid'), moreBtn = $('mg-more'), sheet = $('mg-sheet');
  var viewerCode = '', page = 0, filters = {};

  function post(path, data) {
    data = data || {}; data.t = token;
    return api(path, data).then(function (j) {
      if (j.error === 'token') { set('sh-me', ''); token = ''; out(); throw new Error('token'); }
      return j;
    });
  }
  function fail(node) { return function (e) { if (e && e.message === 'token') return; say(node || msg, OFFLINE, true); }; }

  // ---------- בלי כניסה ----------
  function out() { app.hidden = true; $('mg-out').hidden = false; }

  // ---------- שורה אחת וכפתור אחד לכל מצב ----------
  function state(title, text, action) {
    clear(box); box.hidden = false;
    box.appendChild(el('b', '', title));
    if (text) box.appendChild(el('p', '', text));
    if (action) { var r = el('div', 'sh-row'); r.appendChild(action); box.appendChild(r); }
  }
  function card(text) { return link('sh-big', text, '/kelim/shiduchim/kartis/#maagar'); }
  function sendLogin() {
    var f = $('mg-out');
    f.hidden = false; app.hidden = false;
    f.scrollIntoView({ behavior: 'smooth', block: 'center' });
    var i = f.querySelector('input[type="email"]'); if (i) i.focus();
  }
  function backFree() {
    api('/status', { t: token, status: 'free' }).then(function (j) { if (j.ok) location.reload(); else say(msg, errText(j), true); }).catch(fail());
  }
  // כמה כרטיסים מהמין השני מחכים, קודם בגילאים קרובים
  function teaser(j) {
    var n = j.near || j.waiting;
    return (n === 1 ? 'Já há um cartão esperando por você aqui' : 'Já há ' + n + ' cartões esperando por você aqui') + (j.near ? ', de idades próximas à sua 💛' : ' 💛');
  }
  function showState(j) {
    var s = j.state;
    if (s === 'nocard') state(j.waiting ? teaser(j) : 'Você ainda não tem cartão na base.', 'Os cartões dos outros só aparecem quando o seu já estiver na base.', card('Criar e enviar um cartão'));
    else if (s === 'pending') state('O cartão foi recebido e aguarda sua aprovação.', 'Você receberá um e-mail assim que for aprovado.', card('Ver meu cartão'));
    else if (s === 'fix') state('É preciso uma pequena correção antes da aprovação.', j.note || '', card('Corrigir o cartão'));
    else if (s === 'mail') state('O cartão está aprovado ✓ Falta verificar seu e-mail.', 'Um link de acesso será enviado por e-mail; abra-o neste celular.', btn('sh-big', 'Enviem-me um link de acesso', sendLogin));
    else if (s === 'closed') state('Seu cartão está pronto ✓', 'A base abre! Os cartões serão exibidos hoje à noite a partir das 20:00.', link('sh-big', 'Convidar amigos e aproximar a abertura', '/kelim/shiduchim/sheli/'));
    else if (s === 'taken') state('Seu cartão está oculto porque você indicou que está em um relacionamento.', '', btn('sh-big', 'Voltar à base', backFree));
    else if (s === 'hidden') state('Seu cartão está oculto por enquanto enquanto é revisado.', 'Você pode nos escrever em caso de dúvida.', link('sh-big', 'Ir para minha página pessoal', '/kelim/shiduchim/sheli/'));
    else box.hidden = true;
  }

  // ---------- תמונה: מצוירת על canvas עם קוד הצופה, בלי כתובת ציבורית ----------
  function drawPhoto(holder, id, size) {
    if (demo) { demo.photo(holder); return; }
    fetch(API + '/photo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: token, id: id, size: size }) })
      .then(function (r) { if (!r.ok) throw new Error('photo'); return r.blob(); })
      .then(function (blob) {
        var url = URL.createObjectURL(blob), im = new Image();
        im.onload = function () {
          var c = el('canvas'), x = c.getContext('2d');
          c.width = im.width; c.height = im.height;
          x.drawImage(im, 0, 0);
          var fs = Math.max(11, Math.round(c.width / 18));
          x.font = fs + 'px sans-serif'; x.textBaseline = 'bottom'; x.direction = 'ltr'; x.textAlign = 'left';
          x.fillStyle = 'rgba(255,255,255,.45)';
          x.fillText(viewerCode, fs / 2, c.height - fs / 2);
          x.fillStyle = 'rgba(0,0,0,.3)';
          x.fillText(viewerCode, fs / 2, c.height / 2);
          c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Foto de perfil');
          clear(holder).appendChild(c);
          URL.revokeObjectURL(url);
        };
        im.src = url;
      }).catch(function () { holder.textContent = 'A foto não carregou'; });
  }
  var lazy = 'IntersectionObserver' in window ? new IntersectionObserver(function (list) {
    list.forEach(function (en) {
      if (!en.isIntersecting) return;
      lazy.unobserve(en.target);
      drawPhoto(en.target, Number(en.target.dataset.id), 'thumb');
    });
  }, { rootMargin: '200px' }) : null;
  function photoBox(item, id, size) {
    var h = el('div', 'mg-ph');
    if (item.photo === 'yes') {
      h.dataset.id = id;
      if (size === 'thumb' && lazy) lazy.observe(h); else drawPhoto(h, id, size);
    } else h.textContent = item.photo === 'mutual' ? 'Foto após aprovação mútua' : 'Sem foto';
    return h;
  }
  function line(c) { return [c.age, c.city || c.area].filter(Boolean).join(' · '); }

  // ---------- הרשת ----------
  function tile(it) {
    var b = btn('mg-tile', '', function () { openSheet({ id: it.id, card: it.card, photo: it.photo, rel: it.rel }); });
    var c = it.card;
    b.appendChild(photoBox(it, it.id, 'thumb'));
    var t = el('span', 'mg-tx');
    t.appendChild(el('b', '', c.name));
    t.appendChild(el('span', '', line(c)));
    t.appendChild(el('span', '', [c.life, c.status].filter(Boolean).join(' · ')));
    if (it.active) t.appendChild(el('span', 'mg-tag', 'Ativo esta semana'));
    if (it.rel) t.appendChild(el('span', 'mg-tag', REL[it.rel]));
    b.appendChild(t);
    return b;
  }
  function load(reset) {
    if (reset) { page = 0; clear(grid); }
    var q = { page: page };
    Object.keys(filters).forEach(function (k) { q[k] = filters[k]; });
    say(msg, 'Carregando…'); moreBtn.hidden = true;
    return post('/browse', q).then(function (j) {
      if (!j.ok) { say(msg, errText(j), true); return; }
      say(msg, '');
      if (j.state !== 'open') {
        showState(j);
        // תפוס/ה ועדיין חבר/ה: ההצעות והשיחות נשארות זמינות
        if (j.state === 'taken') { main.hidden = false; tab('offers'); }
        return;
      }
      viewerCode = j.viewer;
      box.hidden = true; main.hidden = false;
      if (j.noContact) state('Ao cartão falta uma forma de contato.', 'Sem isso não é possível enviar nem receber uma solicitação de conversa. Acrescente «Com quem entrar em contato» e envie novamente.', card('Acrescentar agora'));
      var small = $('mg-small');
      small.hidden = true;
      j.cards.forEach(function (it) { grid.appendChild(tile(it)); });
      var empty = $('mg-empty');
      empty.hidden = !!grid.firstChild;
      var filtered = Object.keys(filters).length > 0;
      $('mg-empty-t').textContent = j.limit ? 'Você já viu tudo o que pode ser visto em um dia. Amanhã continua.' : filtered ? 'Por enquanto não há cartões com estes filtros.' : 'Por enquanto não há cartões para exibir.';
      $('mg-empty-clear').hidden = !filtered || j.limit;
      moreBtn.hidden = !j.more || j.limit;
      if (j.limit && grid.firstChild) say(msg, 'Você atingiu a quantidade de cartões do dia. Amanhã continua.');
    }).catch(fail());
  }
  moreBtn.addEventListener('click', function () { page++; load(false); });

  // ---------- סינון ----------
  var ff = $('mg-filter');
  function pressed(group) {
    return Array.prototype.map.call(ff.querySelectorAll('[data-f="' + group + '"] [aria-pressed="true"]'), function (b) { return b.value; });
  }
  ff.addEventListener('click', function (e) {
    var b = e.target.closest('[data-f] button'); if (!b) return;
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
  });
  ff.addEventListener('submit', function (e) {
    e.preventDefault();
    filters = {};
    var min = Number(ff.elements.ageMin.value), max = Number(ff.elements.ageMax.value);
    if (min) filters.ageMin = min;
    if (max) filters.ageMax = max;
    var areas = pressed('areas'), marital = [];
    pressed('marital').forEach(function (v) { marital = marital.concat(v.split(',')); });
    if (areas.length) filters.areas = areas;
    if (marital.length) filters.marital = marital;
    $('mg-filterbox').open = false;
    load(true);
  });
  function clearFilter() {
    ff.reset(); filters = {};
    Array.prototype.forEach.call(ff.querySelectorAll('[aria-pressed]'), function (b) { b.setAttribute('aria-pressed', 'false'); });
    load(true);
  }
  $('mg-clear').addEventListener('click', clearFilter);
  $('mg-empty-clear').addEventListener('click', clearFilter);

  // ---------- גיליון הכרטיס ----------
  var FIELDS = [['height', 'Altura'], ['status', 'Estado civil'], ['life', 'Estilo de vida'], ['work', 'Ocupação e estudos'], ['family', 'Família'], ['about', 'Um pouco sobre mim'], ['want', 'O que procuro'], ['ages', 'Faixa etária']];
  function close() { if (sheet.close) sheet.close(); else sheet.removeAttribute('open'); }
  sheet.addEventListener('click', function (e) { if (e.target === sheet) close(); });
  // it: { id (של האדם), card, photo, rel, pid (מזהה ההצעה), contact, paused }
  function openSheet(it) {
    var b = clear($('mg-sheet-body')), c = it.card, note = el('p', 'sh-msg');
    note.setAttribute('role', 'status');
    var x = btn('mg-x', '✕', close); x.setAttribute('aria-label', 'Fechar'); b.appendChild(x);
    b.appendChild(photoBox(it, it.id, ''));
    var h = el('h2', '', c.name); h.id = 'mg-sheet-h'; b.appendChild(h);
    b.appendChild(el('p', 'mg-sub', [c.age, c.city, c.area].filter(Boolean).join(' · ')));
    var dl = el('dl', 'mg-dl');
    FIELDS.forEach(function (f) {
      if (!c[f[0]]) return;
      dl.appendChild(el('dt', '', f[1]));
      dl.appendChild(el('dd', '', String(c[f[0]])));
    });
    b.appendChild(dl);
    if (it.rel === 'open') {
      var n = el('div', 'sh-note');
      n.appendChild(el('b', '', 'Ambos disseram sim. Contato:'));
      n.appendChild(el('p', 'mg-contact', it.contact || 'Aparece em «Minhas propostas e conversas»'));
      n.appendChild(el('p', '', SAFE));
      n.appendChild(el('p', '', '☕ Vão se encontrar? Eu pago 50 ₪ para o café do primeiro encontro, e um presente pessoal para cada um. Escrevam-me.'));
      n.appendChild(link('gold', 'Ajuda para a primeira mensagem', '/kelim/shiduchim/hodaa-rishona/'));
      n.appendChild(link('gold', 'Perguntas e acompanhamento para o encontro', '/kelim/shiduchim/livui/'));
      b.appendChild(n);
    }
    var row = el('div', 'sh-row');
    function act(path, data, done) {
      return function () {
        Array.prototype.forEach.call(row.querySelectorAll('button'), function (x) { x.disabled = true; });
        post(path, data).then(function (j) {
          if (!j.ok) { say(note, errText(j), true); Array.prototype.forEach.call(row.querySelectorAll('button'), function (x) { x.disabled = false; }); return; }
          clear(row); say(note, done);
          refresh();
        }).catch(fail(note));
      };
    }
    if (it.rel === 'incoming') {
      var yes = act('/answer', { id: it.pid, yes: true }, 'Excelente! O contato já aparece em «Minhas propostas e conversas». ' + SAFE);
      row.appendChild(btn('sh-big', 'Gostaria de conversar', function () { ga('sh_answer_yes'); yes(); }));
      row.appendChild(btn('btn btn-line', 'Agora não', act('/answer', { id: it.pid, yes: false }, 'Sem problema. Nenhuma mensagem é enviada.')));
      if (!it.pid) { clear(row); row.appendChild(btn('sh-big', 'Responder à solicitação', function () { close(); tab('offers'); })); }
    } else if (!it.rel) {
      var go = act('/propose', { id: it.id }, 'Solicitação enviada 💚 Se a resposta for sim, você receberá um e-mail.');
      row.appendChild(btn('sh-big', 'Gostaria de conversar', function () { ga('sh_propose'); go(); }));
      row.appendChild(btn('btn btn-line', 'Agora não', close));
    } else if (it.pid && (it.rel === 'sent' || it.rel === 'open')) {
      var text = it.rel === 'open' ? 'Encerrar com delicadeza' : 'Cancelar a solicitação';
      var end = act('/close', { id: it.pid }, 'Foi encerrado.');
      row.appendChild(btn('btn btn-line', text, function () { if (window.confirm('¿' + text + '?')) end(); }));
    } else row.appendChild(el('p', 'sh-msg', REL[it.rel] || ''));
    b.appendChild(row);
    b.appendChild(note);
    b.appendChild(moreMenu(it.id, note));
    b.appendChild(btn('sh-link', 'Fechar', close));
    if (!sheet.open) { if (sheet.showModal) sheet.showModal(); else sheet.setAttribute('open', ''); }
    sheet.scrollTop = 0;
  }

  // ---------- לדווח / לחסום ----------
  function moreMenu(id, note) {
    var d = el('details', 'mg-menu');
    d.appendChild(el('summary', '', '⋯ Denunciar / bloquear'));
    var l = el('label', 'sh-f', 'Motivo da denúncia'), s = el('select');
    [['fake', 'Os dados parecem falsos'], ['photo', 'Foto inadequada ou que não é da pessoa'], ['notfree', 'Não está disponível'], ['conduct', 'Conduta inadequada'], ['other', 'Outro']].forEach(function (r) {
      var o = el('option', '', r[1]); o.value = r[0]; s.appendChild(o);
    });
    l.appendChild(s);
    var l2 = el('label', 'sh-f', 'Detalhes (opcional)'), t = el('textarea'); t.maxLength = 300; l2.appendChild(t);
    d.appendChild(l); d.appendChild(l2);
    var r = el('div', 'sh-row');
    r.appendChild(btn('btn btn-line', 'Enviar a denúncia', function () {
      post('/report', { id: id, reason: s.value, text: t.value }).then(function (j) {
        say(note, j.ok ? 'Denúncia recebida, vamos analisá-la. Obrigado.' : errText(j), !j.ok);
        d.open = false;
      }).catch(fail(note));
    }));
    r.appendChild(btn('btn btn-line', 'Bloquear', function () {
      if (!window.confirm('Bloquear? Vocês não se verão mais.')) return;
      post('/block', { id: id }).then(function (j) {
        if (!j.ok) { say(note, errText(j), true); return; }
        close(); if (!$('mg-p-offers').hidden) offers(); load(true).then(function () { say(msg, 'Bloqueado. Vocês não se verão mais.'); });
      }).catch(fail(note));
    }));
    d.appendChild(r);
    return d;
  }

  // ---------- ההצעות והשיחות שלי ----------
  function offers() {
    var list = clear($('mg-offers'));
    list.appendChild(el('p', 'sh-msg', 'Carregando…'));
    post('/mine').then(function (j) {
      clear(list);
      if (!j.ok) { list.appendChild(el('p', 'sh-msg err', errText(j))); return; }
      viewerCode = j.viewer || viewerCode;
      if (!j.items.length) { list.appendChild(el('p', 'sh-note', 'Ainda não há solicitações. Escolha um cartão na base e toque em «Gostaria de conversar».')); return; }
      var order = { incoming: 0, open: 1, sent: 2, done: 3 };
      j.items.sort(function (a, b) { return order[a.rel] - order[b.rel]; }).forEach(function (p) {
        var name = p.card ? p.card.name : p.name;
        var row = el('div', 'mg-offer');
        row.appendChild(el('b', '', name));
        row.appendChild(el('span', '', REL[p.rel] + (p.paused && p.rel !== 'done' ? ' · atualmente em um relacionamento' : '')));
        if (p.contact) row.appendChild(el('span', 'mg-contact', p.contact));
        if (p.card) row.appendChild(btn('btn btn-line', p.rel === 'incoming' ? 'Ver e responder' : 'Ver', function () {
          openSheet({ id: p.who, card: p.card, photo: p.photo, rel: p.rel, pid: p.id, contact: p.contact });
        }));
        list.appendChild(row);
      });
    }).catch(fail());
  }

  // ---------- לשוניות ----------
  var tabs = $('mg-tabs');
  function tab(name) {
    Array.prototype.forEach.call(tabs.querySelectorAll('button'), function (b) { b.setAttribute('aria-selected', b.value === name ? 'true' : 'false'); });
    ['grid', 'offers', 'card'].forEach(function (n) { $('mg-p-' + n).hidden = n !== name; });
    if (name === 'offers') offers();
  }
  tabs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) tab(b.value); });
  function refresh() { if (!$('mg-p-offers').hidden) offers(); else load(true); }
  $('mg-taken').addEventListener('click', function () {
    api('/status', { t: token, status: 'taken' }).then(function (j) { if (j.ok) location.reload(); else say(msg, errText(j), true); }).catch(fail());
  });

  // אחרי קישור כניסה חוזרים לכאן
  var lf = $('ma-login');
  if (lf) lf.addEventListener('submit', function () { set('sh-back', 'maagar'); });
  var tj = $('mg-join');
  if (tj) tj.addEventListener('click', function () { set('sh-back', 'kartis'); });

  if (demo) { demo.start = function () { app.hidden = false; load(true); }; return; }
  if (!token) { out(); return; }
  app.hidden = false;
  $('mg-out').hidden = true;
  load(true);
})();
