// חנוכייה משותפת בקישור: פותחים חנוכייה (לעילוי נשמה, לרפואה, של קהילה...), שולחים קישור,
// וכל מי שנכנס מדליק נר עם הקדשה. השרת: tools/chanuka-worker (Cloudflare, נמחק לבד אחרי 90 יום).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('chk-app')) return;
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = LOCAL ? 'http://127.0.0.1:8789' : 'https://kodesh-chanuka.gilad4049.workers.dev';
  var VER = 1;   // גרסת השרת: הבקשות מופיעות רק משרת v2 ומעלה
  // בקשות מתחת לחנוכייה: [עם שם, בלי שם]
  var KIND = {
    refua: ['Pela cura de', 'Por uma cura completa'], zivug: ['Por um bom casamento de', 'Por um bom casamento'], parnasa: ['Pelo bom sustento de', 'Por um bom sustento'],
    banim: ['Pela descendência de', 'Por descendência'], shalom: ['Pela paz do lar de', 'Pela paz do lar'], yeshua: ['Pela salvação de', 'Pela salvação'],
    hatzlacha: ['Pelo sucesso de', 'Pelo sucesso'], other: ['Pedido por', 'Pedido']
  };
  // שם ה' נכתב ה׳; מילים פוגעניות ופרטי קשר נחסמים (אותה רשימה כמו בשרת)
  function holyName(s) { return s.replace(/י[\s'"׳״-]*ה[\s'"׳״-]*ו[\s'"׳״-]*ה/g, 'ה׳').replace(/אלוהים/g, 'אלוקים'); }
  var BAD_SUB = ['שרמוט', 'זונה', 'כוסאמ', 'כוס אמ', 'כוסעמ', 'מניאק', 'קוקסינ', 'בןזונה', 'ימח שמ', 'מוות ל', 'שימות', 'שתמות', 'נאצי', 'fuck', 'shit', 'bitch', 'cunt', 'porn', 'dick', 'whore', 'slut', 'nigg', 'פורנו', 'סקס'];
  var BAD_WORD = /(^|[^א-ת])[והשלבכמ]?(זין|חרא|זבל|דפוק|מפגר|אידיוט|טמבל|כלב|חזיר|לעזאזל|תמות)([^א-ת]|$)/;
  function badWords(s) { var t = s.toLowerCase(); return BAD_SUB.some(function (w) { return t.indexOf(w) >= 0; }) || BAD_WORD.test(t); }
  function contactInfo(s) { return /\d[\d\s-]{6,}\d/.test(s) || /https?:|www\.|\.com|\.co\.il|@/i.test(s); }
  function reqTitle(k, who) { var a = KIND[k] || KIND.other; return who ? (/(^|\s)ל$/.test(a[0]) ? a[0] + who : a[0] + ' ' + who) : a[1]; }
  var PHR = { niftar: 'em memória de', refua: 'pela cura de', hatzlacha: 'pelo sucesso de', zivug: 'por um bom casamento para', zchut: 'pelo mérito de' };
  var store = {
    get: function (k) { try { return localStorage.getItem('chk-' + k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('chk-' + k, v); } catch (e) {} }
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tok() { var t = store.get('t'); if (!t) { t = Math.random().toString(36).slice(2) + Date.now().toString(36); store.set('t', t); } return t; }
  function api(path, body) {
    return fetch(API + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || 'Erro'); return d; }); });
  }
  function ded(p, pt, who) {
    if (!who) return '';
    var ph = p === 'other' ? pt : PHR[p] || '';
    return ph ? (/(^|\s)ל$/.test(ph) ? ph + who : ph + ' ' + who) : who;
  }
  function title(m) {
    if (m.p === 'kehila') return m.n;
    return 'Chanukiá ' + ded(m.p, m.pt, m.n + (m.par ? (m.bb === 'בת' ? ' filha de ' : ' filho de ') + m.par : ''));
  }
  function menorah(n) {
    var lit = Math.min(8, n), h = '<div class="cn-menorah" aria-hidden="true">';
    for (var i = 1; i <= 8; i++) h += '<span class="c' + (i <= lit ? ' lit' : '') + '"></span>' + (i === 4 ? '<span class="c sh lit"></span>' : '');
    return h + '</div>';
  }
  function purposeFields(pre) {
    return '<div class="field"><label for="' + pre + '-p">A dedicatória</label><select id="' + pre + '-p">' +
      (pre === 'nw' ? '<option value="kehila">Chanukiá de uma comunidade / família / grupo</option>' : '<option value="">Sem dedicatória, apenas acender</option>') +
      '<option value="niftar">Em memória de</option><option value="refua">Pela cura de</option><option value="hatzlacha">Pelo sucesso de</option><option value="zivug">Por um bom casamento de</option><option value="zchut">Pelo mérito de</option><option value="other">Outro (escreva)</option></select></div>' +
      '<div class="field" id="' + pre + '-pt-w" hidden><label for="' + pre + '-pt">Texto da dedicatória</label><input id="' + pre + '-pt" maxlength="30" placeholder="pela paz dos soldados e de"></div>' +
      '<div class="chk-row" id="' + pre + '-who"><div class="field"><label for="' + pre + '-n" id="' + pre + '-n-l">Nome</label><input id="' + pre + '-n" maxlength="50"></div>' +
      '<div class="field chk-bb" id="' + pre + '-bb-w"><label for="' + pre + '-bb">Filho / filha</label><select id="' + pre + '-bb"><option value="בן">filho de</option><option value="בת">filha de</option></select></div>' +
      '<div class="field" id="' + pre + '-par-w"><label for="' + pre + '-par">Nome da mãe ou do pai <span class="opt">(opcional)</span></label><input id="' + pre + '-par" maxlength="40"></div></div>';
  }
  function wirePurpose(pre) {
    function upd() {
      var p = $(pre + '-p').value;
      $(pre + '-pt-w').hidden = p !== 'other';
      $(pre + '-who').hidden = pre !== 'nw' && !p;
      var kehila = p === 'kehila';
      $(pre + '-bb-w').hidden = kehila; $(pre + '-par-w').hidden = kehila;
      $(pre + '-n-l').textContent = kehila ? 'Nome da chanukiá' : 'Nome';
      $(pre + '-n').placeholder = kehila ? 'A chanukiá da sinagoga Ohel Moshé' : '';
    }
    $(pre + '-p').onchange = upd; upd();
  }

  // ---------- פתיחת חנוכייה ----------
  function newForm() {
    var mine = []; try { mine = JSON.parse(store.get('mine') || '[]'); } catch (e) {}
    $('chk-app').innerHTML = '<div class="cn-box">' + menorah(3) + '<h2>Abrir uma chanukiá compartilhada</h2><p class="cn-sm">Preencha os dados, receba um link e envie para a família e os amigos. Cada visitante acende uma vela.</p></div>' +
      '<form class="k-form chk-form" id="nw" novalidate>' + purposeFields('nw') +
      '<div class="field"><label for="nw-x">Algumas palavras <span class="opt">(opcional)</span></label><textarea id="nw-x" rows="2" maxlength="200" placeholder="Ao papai adorava Chanucá. Acendamos juntos em sua memória."></textarea></div>' +
      '<div class="field"><label for="nw-cr">Aberta por <span class="opt">(opcional)</span></label><input id="nw-cr" maxlength="40" placeholder="Familia Cohen"></div>' +
      '<button class="btn btn-gold" type="submit">Abrir a chanukiá</button><p class="chk-err" id="nw-err" role="alert"></p></form>' +
      '<p class="cn-note">Quer apenas acender uma vela? <a href="?h=kn7cgpdj">Acenda-a na chanukiá de Kodesh, aberta a todos</a>.</p>' +
      (mine.length ? '<h3 class="chk-h3">As chanukiot abertas neste celular</h3><ul class="chk-mine">' + mine.map(function (x) { return '<li><a href="?h=' + esc(x[0]) + '">' + esc(x[1]) + '</a></li>'; }).join('') + '</ul>' : '');
    wirePurpose('nw');
    $('nw').onsubmit = function (e) {
      e.preventDefault();
      var m = { p: $('nw-p').value, pt: $('nw-pt').value, n: $('nw-n').value.trim(), bb: $('nw-bb').value, par: $('nw-par').value, x: $('nw-x').value, cr: $('nw-cr').value };
      if (!m.n) { $('nw-err').textContent = m.p === 'kehila' ? 'Dê um nome à chanukiá.' : 'Digite o nome.'; return; }
      $('nw-err').textContent = 'Abrindo…';
      api('/h', { m: m }).then(function (d) {
        store.set('a-' + d.id, d.a);
        mine.unshift([d.id, title(m)]); store.set('mine', JSON.stringify(mine.slice(0, 20)));
        if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'add' });
        location.href = '?h=' + d.id + '&new=1';
      }).catch(function (er) { $('nw-err').textContent = er.message; });
    };
  }

  // ---------- חנוכייה פתוחה ----------
  var H = null, ADMIN = null;
  function show(id) {
    // קישור ניהול (#a=...) – שומר את המפתח בטלפון הזה ומוחק אותו מהכתובת
    var ha = /#a=([a-z0-9]{14})$/.exec(location.hash);
    if (ha) { store.set('a-' + id, ha[1]); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
    ADMIN = store.get('a-' + id);
    $('chk-app').innerHTML = '<p class="cn-sm">Carregando a chanukiá…</p>';
    api('/h/' + id).then(function (s) { H = s; draw(); }).catch(function (er) {
      $('chk-app').innerHTML = '<div class="cn-box"><p>' + esc(er.message) + '</p><a class="btn btn-gold" href="./">Abrir uma chanukiá nova</a></div>';
    });
  }
  function shareUrl() { return (LOCAL ? location.origin + location.pathname + '?h=' : API + '/j/') + H.id; }
  function draw() {
    var m = H.m, isNew = /[?&]new=1/.test(location.search);
    var f = m.bb === 'בת', TO = { niftar: f ? ' pela elevação da sua alma' : ' pela elevação da sua alma', refua: f ? ' pela sua cura' : ' pela sua cura', hatzlacha: f ? ' pelo seu sucesso' : ' pelo seu sucesso', zchut: f ? ' pelo seu mérito' : ' pelo seu mérito' };
    var wa = title(m) + ' 🕎\n' + (m.x ? m.x + '\n' : '') + 'Entre e acenda uma vela' + (TO[m.p] || '') + '. Cada vela soma luz:\n' + shareUrl();
    $('chk-app').innerHTML = '<div class="cn-box">' + menorah(H.n) +
      '<h2>' + esc(title(m)) + '</h2>' + (m.x ? '<p class="cn-sm">' + esc(m.x) + '</p>' : '') +
      '<p class="chk-cnt"><b>' + H.n + '</b> ' + (H.n === 1 ? 'vela acesa' : 'velas acesas') + '</p>' + (m.cr ? '<p class="cn-sm">Aberta por: ' + esc(m.cr) + '</p>' : '') + '</div>' +
      (isNew ? '<p class="cn-note">A chanukiá está aberta! Envie agora o link para a família e os amigos.' + (ADMIN ? ' A chanukiá só pode ser administrada deste celular.' : '') + '</p>' : '') +
      '<div class="actions"><a class="btn btn-gold" id="chk-wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(wa) + '"><svg class="ic"><use href="#wa"/></svg> Enviar o link</a>' +
      '<button class="btn btn-line" type="button" id="chk-copy">Copiar o link</button></div>' +
      '<form class="k-form chk-form" id="lt" novalidate><h3 class="chk-h3">Acender uma vela</h3>' +
      '<div class="field"><label for="lt-w">Seu nome <span class="opt">(opcional)</span></label><input id="lt-w" maxlength="40" value="' + esc(store.get('w') || '') + '"></div>' +
      purposeFields('lt') +
      '<div class="field"><label for="lt-x">Um desejo breve <span class="opt">(opcional)</span></label><input id="lt-x" maxlength="100" placeholder="Que a luz seja grande"></div>' +
      '<button class="btn btn-gold" type="submit">🕯️ Acender uma vela</button><p class="chk-err" id="lt-err" role="alert"></p></form>' +
      (VER >= 2 ? bakashot() : '') +
      '<h3 class="chk-h3">As velas acesas</h3><div class="chk-wall" id="chk-wall">' + wall() + '</div>' +
      (ADMIN ? '<details class="cn-d chk-adm"><summary>Administração (só neste celular)</summary><p class="cn-sm">Ao tocar em «Ocultar» ao lado de uma vela, ela é removida da lista. A chanukiá é apagada automaticamente após 90 dias.</p><p class="cn-sm">Para administrar também de outro celular: <button type="button" class="chk-hide" id="chk-alink">Copiar o link de administração</button> (não compartilhe!)</p><button class="btn btn-line btn-sm" type="button" id="chk-del">Excluir a chanukiá agora</button></details>' : '') +
      '<p class="note"><a href="./">Abrir uma chanukiá nova</a></p>';
    wirePurpose('lt');
    $('chk-copy').onclick = function () {
      var b = this; (navigator.clipboard ? navigator.clipboard.writeText(shareUrl()) : Promise.reject()).then(function () { b.textContent = 'Copiado ✓'; }).catch(function () { prompt('O link:', shareUrl()); });
    };
    $('chk-wa').onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'wa' }); };
    $('lt').onsubmit = function (e) {
      e.preventDefault();
      var p = $('lt-p').value, b = { t: tok(), w: $('lt-w').value, p: p, pt: $('lt-pt').value, n: p ? $('lt-n').value.trim() : '', bb: $('lt-bb').value, par: $('lt-par').value, x: $('lt-x').value };
      if (p && !b.n) { $('lt-err').textContent = 'Digite o nome para a dedicatória ou escolha «Sem dedicatória».'; return; }
      store.set('w', b.w);
      $('lt-err').textContent = 'Acendendo…';
      api('/h/' + H.id + '/light', b).then(function (d) {
        H = d.s; draw();
        var w = $('chk-wall'); if (w) w.scrollIntoView({ block: 'start' });
        if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'light' });
      }).catch(function (er) { $('lt-err').textContent = er.message; });
    };
    if (VER >= 2) wireBakashot();
    if (ADMIN) {
      [].forEach.call(document.querySelectorAll('[data-hide-r]'), function (x) {
        x.onclick = function () { api('/h/' + H.id + '/admin', { a: ADMIN, op: 'hideR', k: +x.getAttribute('data-hide-r') }).then(function (d) { H = d.s; draw(); }); };
      });
      [].forEach.call(document.querySelectorAll('[data-hide]'), function (x) {
        x.onclick = function () { api('/h/' + H.id + '/admin', { a: ADMIN, op: 'hide', k: +x.getAttribute('data-hide') }).then(function (d) { H = d.s; draw(); }); };
      });
      $('chk-alink').onclick = function () {
        var u = location.origin + location.pathname + '?h=' + H.id + '#a=' + ADMIN, b = this;
        (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = 'Copiado ✓'; }).catch(function () { prompt('Link de administração:', u); });
      };
      $('chk-del').onclick = function () {
        if (!confirm('Excluir a chanukiá e todas as velas? Esta ação não pode ser desfeita.')) return;
        api('/h/' + H.id + '/admin', { a: ADMIN, op: 'delete' }).then(function () { location.href = './'; });
      };
    }
  }
  // ---------- בקשות מתחת לחנוכייה ----------
  function bakashot() {
    var r = H.r || [];
    return '<section class="chk-bq" aria-labelledby="bq-h"><h3 class="chk-h3" id="bq-h">Pedidos sob a chanukiá</h3>' +
      '<p class="cn-sm">Deixe um breve pedido sob a chanukiá: cura, casamento, sustento. Cada visitante pode responder amém.</p>' +
      '<details class="cn-d" id="bq-d"' + (r.length ? '' : ' open') + '><summary>Deixar um pedido</summary>' +
      '<form class="k-form" id="bq" novalidate>' +
      '<div class="field"><label for="bq-k">Motivo do pedido</label><select id="bq-k">' +
      '<option value="refua">Cura</option><option value="zivug">Um bom casamento</option><option value="parnasa">Bom sustento</option>' +
      '<option value="banim">Descendência</option><option value="shalom">Paz do lar</option><option value="yeshua">Salvação</option>' +
      '<option value="hatzlacha">Sucesso</option><option value="other">Outro pedido</option></select></div>' +
      '<div class="chk-row"><div class="field"><label for="bq-n">Nome <span class="opt">(opcional)</span></label><input id="bq-n" maxlength="30" autocomplete="off"></div>' +
      '<div class="field"><label for="bq-bb">Filho / filha</label><select id="bq-bb"><option value="בן">filho de</option><option value="בת">filha de</option></select></div>' +
      '<div class="field"><label for="bq-par">Nome da mãe <span class="opt">(opcional)</span></label><input id="bq-par" maxlength="30" autocomplete="off"></div></div>' +
      '<div class="field"><label for="bq-x" id="bq-x-l">Com suas palavras <span class="opt">(opcional, máximo 80 caracteres)</span></label><input id="bq-x" maxlength="80" placeholder="Que volte para casa com boa saúde"></div>' +
      '<p class="cn-sm chk-priv">Sem sobrenome, telefone nem endereço. Bastam o nome e o da mãe.</p>' +
      '<button class="btn btn-gold" type="submit">Deixar o pedido</button><p class="chk-err" id="bq-err" role="alert"></p></form></details>' +
      '<div class="chk-wall" id="bq-wall">' + reqWall() + '</div></section>';
  }
  function reqWall() {
    var r = H.r || [];
    if (!r.length) return '<p class="cn-sm">Ainda não há pedidos. Seja o primeiro.</p>';
    return (H.nr > r.length ? '<p class="cn-sm">' + H.nr + ' pedidos. Exibem-se os mais recentes.</p>' : '') + r.map(function (x) {
      // [k, סוג, שם, טקסט, זמן, אמן]
      var said = store.get('am-' + H.id + '-' + x[0]);
      return '<div class="chk-c chk-r"><div><b>' + esc(reqTitle(x[1], x[2])) + '</b>' + (x[3] ? '<span class="bl">' + esc(x[3]) + '</span>' : '') + '</div>' +
        '<div class="chk-am"><button type="button" class="btn btn-line btn-sm" data-amen="' + x[0] + '"' + (said ? ' disabled' : '') + '>' + (said ? '✓ Disse amém' : 'Amém') + '</button>' +
        (x[5] ? '<small>Disseram amém: ' + x[5] + '</small>' : '') +
        (ADMIN ? '<button type="button" class="chk-hide" data-hide-r="' + x[0] + '">Ocultar</button>' : '') + '</div></div>';
    }).join('');
  }
  function wireBakashot() {
    function upd() {
      var o = $('bq-k').value === 'other';
      $('bq-x-l').innerHTML = o ? 'O pedido em poucas palavras <span class="opt">(máximo 80 caracteres)</span>' : 'Com suas palavras <span class="opt">(opcional, máximo 80 caracteres)</span>';
    }
    $('bq-k').onchange = upd; upd();
    $('bq').onsubmit = function (e) {
      e.preventDefault();
      var b = { t: tok(), k: $('bq-k').value, n: holyName($('bq-n').value.trim()), bb: $('bq-bb').value, par: holyName($('bq-par').value.trim()), x: holyName($('bq-x').value.trim()) };
      var all = b.n + ' ' + b.par + ' ' + b.x;
      if (b.k === 'other' && !b.x) { $('bq-err').textContent = 'Digite o pedido em poucas palavras.'; return; }
      if (badWords(all)) { $('bq-err').textContent = 'Por favor, escreva com linguagem respeitosa. É um pedido sob a chanukiá.'; return; }
      if (contactInfo(all)) { $('bq-err').textContent = 'Sem telefone nem links: apenas o nome e o da mãe.'; return; }
      $('bq-err').textContent = 'Salvando…';
      api('/h/' + H.id + '/ask', b).then(function (d) {
        H = d.s; draw();
        var w = $('bq-h'); if (w) w.scrollIntoView({ block: 'start' });
        if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'bakasha' });
      }).catch(function (er) { $('bq-err').textContent = er.message; });
    };
    wireAmen();
  }
  function wireAmen() {
    [].forEach.call(document.querySelectorAll('[data-amen]'), function (x) {
      x.onclick = function () {
        var k = +x.getAttribute('data-amen');
        x.disabled = true;
        api('/h/' + H.id + '/amen', { t: tok(), k: k }).then(function (d) {
          store.set('am-' + H.id + '-' + k, '1');
          H = d.s;
          $('bq-wall').innerHTML = reqWall(); wireAmen(); wireHideR();
          if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'amen' });
        }).catch(function (er) { x.disabled = false; x.textContent = er.message; });
      };
    });
  }
  function wireHideR() {
    if (!ADMIN) return;
    [].forEach.call(document.querySelectorAll('[data-hide-r]'), function (x) {
      x.onclick = function () { api('/h/' + H.id + '/admin', { a: ADMIN, op: 'hideR', k: +x.getAttribute('data-hide-r') }).then(function (d) { H = d.s; draw(); }); };
    });
  }
  function wall() {
    if (!H.c.length) return '<p class="cn-sm">Ainda não há velas acesas. Acenda a primeira!</p>';
    return H.c.map(function (x) {
      // [k, מי, מטרה, ניסוח, שם, ברכה, זמן]
      var d = ded(x[2], x[3], x[4]);
      return '<div class="chk-c"><span class="fl" aria-hidden="true"></span><div><b>' + esc(x[1] || 'Uma vela') + '</b>' +
        (d ? '<span>' + esc(d) + '</span>' : '') + (x[5] ? '<span class="bl">' + esc(x[5]) + '</span>' : '') + '</div>' +
        (ADMIN ? '<button type="button" class="chk-hide" data-hide="' + x[0] + '">Ocultar</button>' : '') + '</div>';
    }).join('');
  }

  // קודם בודקים שהשרת חי. אם לא – הודעה רגועה במקום שגיאה.
  var m = /[?&]h=([a-z0-9]{6,12})/.exec(location.search);
  var ctl = window.AbortController ? new AbortController() : null;
  if (ctl) setTimeout(function () { ctl.abort(); }, 8000);
  fetch(API + '/ping', ctl ? { signal: ctl.signal } : {}).then(function (r) { return r.json(); }).then(function (d) {
    if (!d || !d.ok) throw new Error('x');
    VER = +d.v || 1;
    if (m) show(m[1]); else newForm();
  }).catch(function () {
    $('chk-app').innerHTML = '<div class="cn-box">' + menorah(1) + '<h2>A chanukiá compartilhada abrirá em breve</h2><p class="cn-sm">Estamos preparando-a para a festa. Enquanto isso, use o painel das oito velas.</p></div>';
  });
})();
