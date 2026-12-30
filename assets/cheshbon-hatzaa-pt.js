// הצעת מחיר ללקוח של רואה חשבון (/kelim/cheshbon/hatzaa/ + הבונה בחדר של רואה החשבון).
// ההצעה מגיעה ללקוח בקישור: עם קוד המשרד בגוגל (גרסה 5) היא נשמרת בגיליון של המשרד, והאישור נרשם שם ונשלח במייל.
// בלי חיבור – כל ההצעה בתוך הקישור עצמו (אחרי #, לא נשלח לשום שרת), והאישור נשלח בווטסאפ למשרד.
(function () {
  'use strict';
  var CH = window.CH; if (!CH) return;
  var $ = CH.$, esc = CH.esc;
  var HZ = window.HZ = {};
  var VAT = 0.18;
  var U = { m: 'Por mês', y: 'Por ano', '1': 'Único', h: 'Por hora' };
  var COLORS = ['#c9a24d', '#5fbfa6', '#7aa7e0', '#e08a72', '#b48ad6', '#e0c35a'];

  HZ.nis = function (n) { return Math.round(n).toLocaleString('pt-BR') + ' ₪'; };
  function lines(s) { return String(s || '').replace(/\r/g, '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function dPlus(iso, days) { var d = CH.date(iso) || new Date(); d.setDate(d.getDate() + (+days || 0)); return d; }
  function phoneWa(p) { p = String(p || '').replace(/\D/g, ''); if (/^0\d{8,9}$/.test(p)) p = '972' + p.slice(1); return /^\d{10,15}$/.test(p) ? p : ''; }
  function initials(o) { var w = String(o || '').replace(/["'״׳]/g, '').split(/[\s·\-–,]+/).filter(Boolean); return (w[0] ? w[0][0] : '') + (w[1] ? '·' + w[1][0] : ''); }

  // ---- סכומים ----
  HZ.totals = function (q) {
    var m = 0, y = 0, one = 0, h = 0;
    (q.it || []).forEach(function (i) { var p = +i.p || 0; if (i.u === 'm') m += p; else if (i.u === 'y') y += p; else if (i.u === '1') one += p; else if (i.u === 'h' && p) h++; });
    return { m: m, year: m * 12 + y, y: y, one: one, h: h };
  };
  HZ.summary = function (q) {
    var t = HZ.totals(q), s = [];
    if (t.m) s.push(HZ.nis(t.m) + ' por mês (' + HZ.nis(t.year) + ' por ano)');
    else if (t.year) s.push(HZ.nis(t.year) + ' por ano');
    if (t.one) s.push((s.length ? 'Mais ' : '') + HZ.nis(t.one) + ' único');
    return s.join(', ') + (s.length && q.vat === 'plus' ? ' + impostos' : '');
  };

  // ---- ההצעה עצמה: אותו עיצוב בתצוגה המקדימה, בדף הלקוח וב-PDF ----
  HZ.render = function (q, brand) {
    brand = brand || {};
    var color = COLORS.indexOf(brand.color || q.c) >= 0 ? (brand.color || q.c) : COLORS[0];
    var t = HZ.totals(q), office = q.o || 'O escritório';
    var logo = brand.logo ? '<img class="hz-logo" src="' + esc(brand.logo) + '" alt="' + esc(office) + '">' : '<span class="hz-mono" aria-hidden="true">' + esc(initials(office)) + '</span>';
    var contact = [q.ph ? '<span dir="ltr">' + esc(q.ph) + '</span>' : '', q.em ? '<span dir="ltr">' + esc(q.em) + '</span>' : ''].filter(Boolean).join(' · ');
    var dt = CH.date(q.dt) || new Date();
    var s = '<article class="hz-doc" style="--hz:' + color + '">';
    s += '<header class="hz-top"><div class="hz-brand">' + logo + '<div class="hz-o">' + (brand.logo ? '' : '<b>' + esc(office) + '</b>') + (contact ? '<span>' + contact + '</span>' : '') + '</div></div>' +
      '<div class="hz-meta"><h2>Orçamento</h2>' + (q.no ? '<span>Nº ' + esc(q.no) + '</span>' : '') + '<span>' + CH.heDate(dt) + (q.vd ? ' · Válido até ' + CH.heDate(dPlus(q.dt, q.vd)) : '') + '</span></div></header>';
    if (q.cl) s += '<p class="hz-to">Para: <b>' + esc(q.cl) + '</b></p>';
    if (q.intro) s += '<p class="hz-intro">' + esc(q.intro).replace(/\n/g, '<br>') + '</p>';
    s += '<h3 class="hz-h">O que você recebe</h3><ul class="hz-items">' + (q.it || []).map(function (i) {
      var p = +i.p || 0, price = p ? HZ.nis(p) + ' <small>' + (U[i.u] || '') + '</small>' : '<span class="hz-inc">Incluído</span>';
      var d = lines(i.d);
      return '<li><div class="hz-ih"><b>' + esc(i.n) + '</b><span class="hz-p">' + price + '</span></div>' + (d.length ? '<ul class="hz-d">' + d.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</li>';
    }).join('') + '</ul>';
    if (q.portal) {
      s += '<section class="hz-portal"><h3>Portal pessoal de documentos, incluído no serviço</h3><p class="hz-pl">Em vez de procurar comprovantes no fim do ano e enviar fotos pelo WhatsApp, você recebe um link pessoal do escritório que funciona no celular:</p><ul>' +
        '<li><b>Fotografe e envie assim que o documento chegar.</b> Um comprovante, Formulário 106, extrato anual ou nota fiscal vai direto para o seu arquivo no escritório.</li>' +
        '<li><b>Nada se perde.</b> Cada documento é organizado por ano e tipo, e você vê a qualquer momento o que já foi enviado e o que ainda falta.</li>' +
        '<li><b>Tudo entregue no prazo.</b> O escritório acompanha sua pasta e envia um lembrete quando algo estiver faltando, para que cada declaração seja entregue dentro do prazo.</li>' +
        '<li><b>Sem aplicativo e sem senha.</b> Sem idas ao escritório e sem correr atrás de papelada.</li></ul></section>';
    }
    s += '<div class="hz-total">';
    if (t.m) s += '<div class="hz-big">' + HZ.nis(t.m) + ' <small>por mês</small></div><div class="hz-sub">Total ' + HZ.nis(t.year) + ' por ano</div>';
    else if (t.year) s += '<div class="hz-big">' + HZ.nis(t.year) + ' <small>por ano</small></div>';
    if (t.one) s += '<div class="hz-sub">' + (t.year ? 'Mais, ' : '') + 'Pagamento único: ' + HZ.nis(t.one) + '</div>';
    if (!t.m && !t.year && !t.one) s += '<div class="hz-sub">O preço depende das horas trabalhadas, conforme detalhado acima</div>';
    if (q.vat === 'inc') s += '<div class="hz-vat">Preços com IVA incluído</div>';
    else if (q.vat === 'plus') s += '<div class="hz-vat">Preços sem IVA (' + Math.round(VAT * 100) + '%)' + (t.m ? '. Por mês com IVA: ' + HZ.nis(t.m * (1 + VAT)) : t.year ? '. Por ano com IVA: ' + HZ.nis(t.year * (1 + VAT)) : '') + '</div>';
    s += '</div>';
    var tr = lines(q.terms);
    if (tr.length) s += '<h3 class="hz-h">Condições</h3><ul class="hz-terms">' + tr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    s += '<footer class="hz-sign"><div>Atenciosamente,<br><b>' + esc(q.sig || office) + '</b></div><div class="hz-ok-line" id="hz-ok-line"><span>Aprovação do cliente</span><i></i><span>Data</span><i></i></div></footer>';
    return s + '</article>';
  };

  // ---- קידוד ההצעה לקישור (UTF-8 → base64url) ----
  HZ.pack = function (q) {
    var b = new TextEncoder().encode(JSON.stringify(q)), s = '';
    for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  HZ.unpack = function (s) {
    try {
      s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
      var r = atob(s), b = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) b[i] = r.charCodeAt(i);
      var q = JSON.parse(new TextDecoder().decode(b)); return q && q.it ? q : null;
    } catch (e) { return null; }
  };
  HZ.PAGE = 'https://hakelim.com/kelim/cheshbon/hatzaa/';

  // ---- דוגמה כללית (#demo) ----
  HZ.DEMO = {
    v: 1, no: '2026-001', dt: CH.iso(new Date()), vd: 30, o: 'Sample Firm · Consultoria Tributária', sig: 'Sample Firm · Consultoria Tributária', ph: '', em: '', c: '#c9a24d', cl: 'Israel Israeli', vat: 'inc', portal: 1,
    intro: 'Ficamos felizes em oferecer um acompanhamento profissional e sem preocupações o ano inteiro. Veja exatamente o que está incluído e quanto custa.',
    it: [
      { n: 'Acompanhamento contínuo o ano inteiro', p: 150, u: 'm', d: 'Escrituração contábil contínua\nDeclarações de IVA e antecipações do imposto de renda\nRelatórios ao Bituach Leumi (Seguro Nacional)\nRespostas a qualquer dúvida durante o ano, por telefone e WhatsApp' },
      { n: 'Declaração anual do imposto de renda', p: 0, u: 'y', d: 'Preparação e entrega da declaração anual\nConferência de todos os créditos e deduções a que você tem direito' }
    ],
    terms: 'Pagamento no início de cada mês, por transferência bancária ou débito automático\nO contrato é de um ano e pode ser encerrado com aviso prévio de 30 dias\nNão incluído: representação em fiscalização ou audiência, declarações de anos anteriores e folha de pagamento de funcionários. Esses serviços são combinados com antecedência'
  };

  // =================== דף הלקוח ===================
  var page = $('hz-page');
  if (page) (function () {
    var h = window.__hzH || location.hash || '';
    try { if (h) sessionStorage.setItem('hz-h', h); else h = sessionStorage.getItem('hz-h') || ''; } catch (e) {}
    var p = new URLSearchParams(h.replace(/^#/, '')), T = window.TIK;
    var q = null, brand = {}, conn = null;
    var box = $('hz-view'), msg = $('hz-msg');

    function draw(approved, by) {
      box.innerHTML = HZ.render(q, brand); $('hz-act').hidden = false;
      var ph = phoneWa(q.ph);
      $('hz-ask').hidden = !ph;
      if (ph) $('hz-ask').href = 'https://wa.me/' + ph + '?text=' + encodeURIComponent('Olá, tenho uma dúvida sobre o orçamento' + (q.no ? ' Nº. ' + q.no : '') + ':\n');
      if (approved) done(approved, by);
      if (p.get('p') === '1') setTimeout(function () { window.print(); }, 400);
    }
    function done(at, by) {
      $('hz-form').hidden = true;
      var d = CH.date(String(at).slice(0, 10)) || new Date();
      $('hz-done').hidden = false;
      $('hz-done').innerHTML = '✓ O orçamento foi aprovado' + (by ? ' por <b>' + esc(by) + '</b>' : '') + ' em ' + CH.heDate(d) + '. ' + (conn ? 'A aprovação foi registrada no escritório.' : '');
      var ol = $('hz-ok-line'); if (ol) ol.innerHTML = '<span>Aprovado por ' + esc(by || '') + ', ' + CH.heDate(d) + '</span>';
    }

    if (p.get('d')) q = HZ.unpack(p.get('d'));
    else if (/^#?demo/.test(h)) q = JSON.parse(JSON.stringify(HZ.DEMO));
    if (q) { draw(); CH.used('cheshbon_hatzaa', 'view'); }
    else if (T && p.get('u') && p.get('q') && T.okUrl(p.get('u'))) {
      conn = { u: p.get('u'), q: p.get('q') };
      msg.textContent = 'Carregando o orçamento…';
      T.call(conn.u, { a: 'qGet', q: conn.q }).then(function (r) {
        if (!r.ok) { msg.textContent = r.err === 'quote' ? 'O orçamento não foi encontrado. Peça um novo link ao escritório.' : T.err(r.err); return; }
        q = JSON.parse(r.data); brand = r.brand || {}; msg.textContent = ''; draw(r.approved, r.by); CH.used('cheshbon_hatzaa', 'view');
      }).catch(function () { msg.textContent = 'Não foi possível conectar ao escritório agora. Tente novamente em um minuto.'; });
    } else { msg.textContent = 'O orçamento que você recebeu do seu contador abre aqui. O link recebido está incompleto: abra-o novamente pela mensagem.'; $('hz-empty').hidden = false; }

    $('hz-print').addEventListener('click', function () { CH.used('cheshbon_hatzaa', 'print'); window.print(); });
    $('hz-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('hz-name').value.trim(), m = $('hz-fmsg');
      if (!name) { m.textContent = 'Digite seu nome completo para que o escritório saiba quem aprovou.'; $('hz-name').focus(); return; }
      var text = 'Olá, aqui é ' + name + ' e aprovo o orçamento' + (q.no ? ' Nº. ' + q.no : '') + (q.cl && q.cl !== name ? ' (' + q.cl + ')' : '') + ': ' + HZ.summary(q) + '.';
      if (conn) {
        m.textContent = 'Enviando a aprovação…';
        T.call(conn.u, { a: 'qOk', q: conn.q, name: name }).then(function (r) {
          if (!r.ok) { m.textContent = T.err(r.err); return; }
          m.textContent = ''; done(r.approved, r.by); CH.used('cheshbon_hatzaa', 'approve');
        }).catch(function () { m.textContent = 'A aprovação não foi enviada. Tente novamente em um minuto.'; });
        return;
      }
      if (/^#?demo/.test(h)) { done(new Date().toISOString(), name); m.textContent = 'Este é um exemplo, então nada foi enviado.'; return; }
      var ph = phoneWa(q.ph); CH.used('cheshbon_hatzaa', 'approve_wa');
      done(new Date().toISOString(), name);
      if (ph) location.href = 'https://wa.me/' + ph + '?text=' + encodeURIComponent(text);
      else { CH.copy(text, m); m.textContent = 'A aprovação foi copiada. Envie-a ao escritório em uma mensagem.'; }
    });
  })();

  // =================== הבונה, בחדר של רואה החשבון ===================
  var bld = $('hz-build');
  if (!bld) return;
  var SKEY = 'hatzaa-set';
  var CAT = [
    { k: 'livui', n: 'Acompanhamento contínuo para osek murshe (contribuinte autorizado)', u: 'm', d: 'Escrituração contábil contínua\nDeclarações de IVA e antecipações do imposto de renda\nRelatórios ao Bituach Leumi (Seguro Nacional)\nRespostas a dúvidas durante o ano' },
    { k: 'patur', n: 'Acompanhamento contínuo para osek patur (contribuinte isento)', u: 'm', d: 'Antecipações do imposto de renda e Bituach Leumi (Seguro Nacional)\nDeclaração anual de faturamento para o IVA\nRespostas a dúvidas durante o ano' },
    { k: 'doch', n: 'Declaração anual do imposto de renda (empresário)', u: 'y', d: 'Preparação e entrega da declaração anual\nDemonstração de lucros e perdas\nConferência de todos os créditos e deduções' },
    { k: 'sachir', n: 'Declaração anual ou restituição de imposto para funcionários', u: 'y', d: 'Verificação de elegibilidade para restituição de imposto\nPreparação e entrega da declaração\nAcompanhamento até a restituição ser recebida' },
    { k: 'hon', n: 'Declaração de capital', u: '1', d: 'Preparação e entrega da declaração de capital\nAuxílio no contato com o fiscal tributário' },
    { k: 'ptiha', n: 'Abertura de cadastro tributário de empresa', u: '1', d: 'Cadastro no IVA, imposto de renda e Bituach Leumi (Seguro Nacional)\nOrientação breve sobre emissão de notas fiscais' },
    { k: 'sachar', n: 'Holerites dos funcionários', u: 'm', d: 'Holerite mensal\nRelatório formulário 102 ao Bituach Leumi e ao imposto de renda\nFormulário 106 no fim do ano' },
    { k: 'sgira', n: 'Encerramento de cadastro de empresa', u: '1', d: 'Encerramento do cadastro no IVA, imposto de renda e Bituach Leumi (Seguro Nacional)\nRelatório de encerramento' },
    { k: 'shaa', n: 'Consultoria ou representação perante as autoridades', u: 'h', d: 'Uma reunião, ligação ou representação perante o fiscal tributário' }
  ];
  var DEF = { o: '', sig: '', ph: '', em: '', c: '', vat: 'inc', vd: 30, n: 0, intro: HZ.DEMO.intro, terms: HZ.DEMO.terms, portal: 1, cat: CAT.map(function (c) { return { k: c.k, n: c.n, u: c.u, d: c.d, p: '', on: 0 }; }) };
  var st = CH.load(SKEY, null) || JSON.parse(JSON.stringify(DEF));
  var room = CH.load('tik-cheder', null), ver = 0, brand = {}, last = { h: '', link: '' };
  if (!st.o && room && room.office) st.o = room.office;
  if (!st.sig) st.sig = st.o;

  function isPartner() { try { return /^\d{3}-?\d{5}$/.test((localStorage.getItem('kelim-partner') || '').replace(/\s/g, '')); } catch (e) { return false; } }
  function save() { CH.save(SKEY, st); }
  function no() { return new Date().getFullYear() + '-' + ('00' + ((st.n || 0) + 1)).slice(-3); }
  function quote() {
    return { v: 1, no: $('hz-no').value.trim() || no(), dt: CH.iso(new Date()), vd: +st.vd || 0, o: st.o, sig: st.sig, ph: st.ph, em: st.em, c: brand.color || st.c || '', cl: $('hz-cl').value.trim(), vat: st.vat, portal: st.portal ? 1 : 0, intro: st.intro, terms: st.terms,
      it: st.cat.filter(function (c) { return c.on && c.n; }).map(function (c) { return { n: c.n, p: +String(c.p).replace(/[^\d.]/g, '') || 0, u: c.u, d: c.d }; }) };
  }

  function rows() {
    $('hz-cat').innerHTML = st.cat.map(function (c, i) {
      return '<div class="hz-row' + (c.on ? ' is-on' : '') + '"><label class="hz-on"><input type="checkbox" data-i="' + i + '" data-f="on"' + (c.on ? ' checked' : '') + '><span class="sr">Incluir</span></label>' +
        '<input class="hz-n" type="text" maxlength="70" data-i="' + i + '" data-f="n" value="' + esc(c.n) + '" aria-label="Nome do serviço">' +
        '<input class="hz-pr" type="text" inputmode="decimal" dir="ltr" maxlength="8" data-i="' + i + '" data-f="p" value="' + esc(c.p) + '" placeholder="0 = incluído" aria-label="Preço em shekels">' +
        '<select data-i="' + i + '" data-f="u" aria-label="Por">' + Object.keys(U).map(function (k) { return '<option value="' + k + '"' + (c.u === k ? ' selected' : '') + '>' + U[k] + '</option>'; }).join('') + '</select>' +
        '<details class="hz-more"' + (c.on ? '' : '') + '><summary>O que está incluído</summary><textarea data-i="' + i + '" data-f="d" rows="4" aria-label="O que está incluído, uma linha por item">' + esc(c.d) + '</textarea>' +
        '<button class="btn btn-line btn-sm" type="button" data-del="' + i + '">Excluir o serviço</button></details></div>';
    }).join('');
  }
  function preview() { $('hz-prev').innerHTML = HZ.render(quote(), brand); $('hz-sum').textContent = HZ.summary(quote()) || 'Escolha pelo menos um serviço'; }
  function fill() {
    ['o', 'sig', 'ph', 'em', 'intro', 'terms', 'vd'].forEach(function (k) { $('hz-' + k).value = st[k] == null ? '' : st[k]; });
    $('hz-vat').value = st.vat; $('hz-portal').checked = !!st.portal; $('hz-no').placeholder = no();
    rows(); preview();
  }

  bld.addEventListener('input', function (e) {
    var el = e.target, i = el.getAttribute('data-i');
    if (i != null) { var c = st.cat[+i], f = el.getAttribute('data-f'); c[f] = el.type === 'checkbox' ? (el.checked ? 1 : 0) : el.value; if (f === 'on') el.closest('.hz-row').classList.toggle('is-on', !!c.on); }
    else if (el.id && /^hz-(o|sig|ph|em|intro|terms|vd)$/.test(el.id)) st[el.id.slice(3)] = el.value;
    else if (el.id === 'hz-vat') st.vat = el.value;
    else if (el.id === 'hz-portal') st.portal = el.checked ? 1 : 0;
    save(); preview();
  });
  bld.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-del')) { st.cat.splice(+b.getAttribute('data-del'), 1); save(); rows(); preview(); }
    else if (b.id === 'hz-addrow') { st.cat.push({ k: 'x' + Date.now(), n: '', u: 'm', d: '', p: '', on: 1 }); save(); rows(); var ins = $('hz-cat').querySelectorAll('.hz-n'); ins[ins.length - 1].focus(); }
    else if (b.id === 'hz-reset') { if (confirm('Restaurar a lista de serviços ao padrão? Os preços que você digitou serão apagados.')) { st.cat = JSON.parse(JSON.stringify(DEF.cat)); save(); rows(); preview(); } }
    else if (b.id === 'hz-wa') send('wa');
    else if (b.id === 'hz-copy') send('copy');
    else if (b.id === 'hz-pdf') send('pdf');
    else if (b.id === 'hz-list-r') list();
  });

  // יצירת הקישור: בגיליון של המשרד (גרסה 5) או כולו בתוך הקישור
  function link(q) {
    var h = JSON.stringify(q);
    if (last.h === h) return Promise.resolve(last.link);
    if (room && ver >= 5 && window.TIK) {
      return window.TIK.call(room.u, { a: 'mQuote', key: room.key, data: h, no: q.no, client: q.cl, month: HZ.totals(q).m, year: HZ.totals(q).year }).then(function (r) {
        if (!r.ok) throw new Error(r.err);
        last = { h: h, link: HZ.PAGE + '#u=' + encodeURIComponent(room.u) + '&q=' + r.q }; return last.link;
      });
    }
    last = { h: h, link: HZ.PAGE + '#d=' + HZ.pack(q) }; return Promise.resolve(last.link);
  }
  function copyRaw(text) { var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); }
  function send(how) {
    var q = quote(), m = $('hz-smsg');
    if (!q.it.length) { m.textContent = 'Escolha pelo menos um serviço.'; return; }
    if (!q.cl) { m.textContent = 'Digite o nome do cliente.'; $('hz-cl').focus(); return; }
    m.textContent = 'Preparando o link…';
    link(q).then(function (L) {
      if (!$('hz-no').value.trim()) { st.n = (st.n || 0) + 1; save(); $('hz-no').value = q.no; }
      CH.used('cheshbon_hatzaa', 'send_' + how);
      if (how === 'pdf') { m.textContent = ''; window.open(L.replace('#', '#p=1&'), '_blank', 'noopener'); return; }
      var text = 'Olá ' + q.cl + ',\nSegue o orçamento' + (q.no ? ' Nº. ' + q.no : '') + ' de ' + (q.o || 'O escritório') + ': ' + HZ.summary(q) + '.\n\nTodos os detalhes e aprovação com um clique:\n' + L + '\n\n' + (q.sig || q.o || '');
      if (how === 'wa') { m.textContent = ''; location.href = 'https://wa.me/?text=' + encodeURIComponent(text); }
      else { copyRaw(text); m.textContent = 'A mensagem com o link foi copiada ✓ Você pode colá-la em um e-mail ou no WhatsApp.'; }
      setTimeout(list, 1500);
    }).catch(function () { m.textContent = 'Não foi possível salvar o orçamento na planilha. Tente novamente em um minuto.'; });
  }

  function list() {
    var box = $('hz-list');
    if (!room || ver < 5) { box.innerHTML = ''; return; }
    window.TIK.call(room.u, { a: 'mQuotes', key: room.key }).then(function (r) {
      if (!r.ok || !r.quotes.length) { box.innerHTML = ''; return; }
      box.innerHTML = '<h3>Orçamentos enviados</h3><div class="tbl-wrap"><table><thead><tr><th>Cliente</th><th>Número</th><th>Por mês</th><th>Por ano</th><th>Status</th></tr></thead><tbody>' + r.quotes.slice(0, 50).map(function (x) {
        var stt = x.approved ? '<b class="hz-yes">✓ Aprovado' + (x.by ? ' (' + esc(x.by) + ')' : '') + '</b>' : x.seen ? 'Visualizado ' + CH.heDate(new Date(x.seen)) : 'Enviado';
        return '<tr><td>' + esc(x.client) + '</td><td>' + esc(x.no) + '</td><td class="n">' + (x.month ? HZ.nis(x.month) : '') + '</td><td class="n">' + (x.year ? HZ.nis(x.year) : '') + '</td><td>' + stt + '</td></tr>';
      }).join('') + '</tbody></table></div><button class="btn btn-line btn-sm" type="button" id="hz-list-r">Atualizar</button>';
    }).catch(function () {});
  }

  function gate() {
    var on = isPartner();
    $('hz-tool').hidden = !on; $('hz-teaser').hidden = on;
    if (!on) return;
    room = CH.load('tik-cheder', null);
    $('hz-mode').textContent = room ? 'Conectado à sala: ao criar um link, o orçamento é salvo na planilha do escritório, e a aprovação do cliente é registrada ali e enviada por e-mail.' : 'Sem uma sala conectada, todo o orçamento fica contido no link, e o cliente aprova pelo WhatsApp do telefone do escritório.';
    if (room && window.TIK) window.TIK.call(room.u, { a: 'mInfo', key: room.key }).then(function (r) {
      if (!r.ok) return;
      ver = r.ver || 1; brand = r.brand || {};
      if (!st.o && r.office) { st.o = st.sig = r.office; save(); fill(); } else preview();
      $('hz-mode').textContent = ver >= 5 ? 'Conectado à sala ✓ Cada orçamento é salvo na planilha "Orçamentos" no Drive do escritório. Aqui você vê quando o cliente abriu e quando aprovou, e recebe um e-mail na aprovação.' : 'Para que as aprovações sejam registradas na planilha, atualize o código no Google para a versão 5 (instruções na sala acima). Até lá, o cliente aprova pelo WhatsApp.';
      list();
    }).catch(function () {});
  }
  var pc = $('cd-pcode'); if (pc) pc.addEventListener('input', function () { setTimeout(gate, 50); });
  fill(); gate();
})();
