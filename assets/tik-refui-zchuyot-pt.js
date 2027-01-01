// התיק הרפואי: "מה לבקש מהרופא" (מסמכים שרק המטפל נותן – בלי סכומים ובלי קביעת זכאות)
// ולשונית "עוד": פרטים, כרטיס חירום, סיכום חודשי, דפוסים, מלווה, נעילה, גיבוי.
(function () {
  'use strict';
  var TR = window.TR, M = TR.m, DB = TR.db, C = TR.core;
  if (!C) return;
  var views = TR.views, acts = TR.acts, ui = TR.ui, esc = C.esc, btn = C.btn;
  function S() { return TR.state; }

  var LETTER = 'Uma carta médica recente com diagnóstico e detalhes funcionais';
  var T_SUM = 'Resumo do tratamento feito pelo seu terapeuta (psicólogo, assistente social, fisioterapeuta)';
  var T_FUNC = 'Carta funcional do seu terapeuta';
  var TRACKS = [
    { id: 'btl', name: 'Bituach Leumi – deficiência geral', items: [LETTER, 'Resumo de acompanhamento (com que frequência você é atendido e o que já foi tentado)', 'Resumo de informações médicas e lista de medicamentos', T_SUM, T_FUNC] },
    { id: 'btl_s', name: 'Bituach Leumi – serviços especiais', items: [LETTER, 'Detalhes da ajuda diária necessária (banho, vestir-se, alimentar-se, locomover-se em casa, supervisão)', 'Recomendação de acompanhante, se o médico achar que é necessário'] },
    { id: 'btl_n', name: 'Bituach Leumi – mobilidade', items: ['Carta do especialista sobre sua condição de mobilidade', 'Detalhes da distância de caminhada e do uso de auxílios para locomoção', 'Exames de imagem e testes recentes, conforme orientação do médico'] },
    { id: 'shikum', name: 'Departamento de Reabilitação do Ministério da Defesa', items: [LETTER, 'Recomendação de tratamento ou reabilitação', 'Carta sobre uma piora, se houver', 'Formulário ou encaminhamento exigido pelo Departamento', T_SUM, T_FUNC] },
    { id: 'tax', name: 'Imposto de renda', items: [LETTER, 'O formulário médico designado para a comissão médica', 'Resumo de informações médicas'] },
    { id: 'kupa', name: 'Plano de saúde', items: ['Pedido de aprovação de medicamento fora da lista, com justificativa', 'Encaminhamento e compromisso de pagamento para um exame ou tratamento', 'Recomendação de tratamento de um especialista'] },
    { id: 'tav', name: 'Credencial de estacionamento para deficientes', items: ['Carta médica sobre limitação para caminhar', 'Resumo de informações médicas'] },
    { id: 'work', name: 'Trabalho ou estudos – adaptações', items: ['Carta recomendando adaptações (exatamente quais, e por quanto tempo)', 'Atestado para o período exigido', T_SUM, T_FUNC] },
    { id: 'siud', name: 'Cuidados de longo prazo', items: ['Uma carta médica recente com detalhes funcionais e cognitivos', 'Lista de medicamentos e diagnósticos'] },
    { id: 'vaada', name: 'Próxima comissão médica', items: [LETTER, 'Resumo de acompanhamento de cada terapeuta', 'Uma lista de todos os tratamentos já tentados (encontrada aqui: "Todas as linhas de tratamento que tentei")', 'Resultados de exames recentes', T_SUM, T_FUNC] }
  ];
  var WORDS = [[/PTSD|פוסט.?טראומ|דחק בתר/i, ['shikum', 'btl'], 'TEPT'], [/פיברומיאלגי|fibromyalgia/i, ['btl', 'kupa'], 'Fibromialgia'], [/ניידות|כיסא גלגלים|קביים|הליכון|מרחק הליכה/, ['btl_n', 'tav'], 'Mobilidade'], [/דמנציה|אלצהיימר|השגחה/, ['siud'], 'Necessidade de supervisão'], [/נכה צה|אגף השיקום|משרד הביטחון/, ['shikum'], 'Departamento de Reabilitação do Ministério da Defesa'], [/סרטן|אונקולוג|טרשת|Crohn|קרוהן|קוליטיס/i, ['btl', 'tax'], 'Doença prolongada'], [/ADHD|הפרעת קשב|לקות למידה/i, ['work'], 'Adaptações']];

  function suggestions() {
    var text = S().docs.filter(function (d) { return !d.draft; }).map(function (d) { return d.text; }).join('\n') + '\n' + (S().profile.diagnoses || ''), have = S().profile.tracks || [], out = [];
    WORDS.forEach(function (w) { if (w[0].test(text)) w[1].forEach(function (t) { if (have.indexOf(t) < 0 && !out.some(function (o) { return o.id === t; })) out.push({ id: t, why: w[2] }); }); });
    return out.slice(0, 4);
  }
  function request(track, item) {
    if (item === T_SUM) return 'Olá, para fins de ' + track.name + ' gostaria de um resumo do tratamento. Se possível, inclua: há quanto tempo o tratamento está em andamento, com que frequência, em que estamos trabalhando em termos gerais (apenas o que for adequado compartilhar) e como tem sido o progresso. Obrigado.';
    if (item === T_FUNC) return 'Olá, para fins de ' + track.name + ' gostaria de uma carta funcional. Se possível, inclua: como a dificuldade afeta a vida diária, o trabalho ou os estudos e os relacionamentos, com exemplos do que você observou no tratamento. Obrigado.';
    return 'Olá, para fins de ' + track.name + ' preciso de um documento que só um médico que me acompanha pode dar: ' + item + '. É importante que inclua: o diagnóstico, desde quando, como afeta o funcionamento diário e quais tratamentos já foram tentados. Obrigado.';
  }
  views.rights = function () {
    var have = S().profile.tracks || [];
    var h = '<p class="tr-soft">Nada aqui determina quem tem direito a quê. Esta é uma lista de documentos que vale a pena pedir ao seu médico, todos sujeitos a aprovações. Converse com o médico e com quem estiver cuidando do pedido.</p>';
    var sug = suggestions();
    if (sug.length) h += '<div class="tr-card"><h3>Possivelmente relevante para você (com base nos documentos)</h3><ul class="tr-list">' + sug.map(function (s) { return '<li><span>' + esc(M.byId(TRACKS, s.id).name) + ' <small>porque aparece: ' + esc(s.why) + '</small></span>' + btn('track', 'Selecionar', s.id, 'tr-sm') + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="tr-card"><h3>Quais trilhas são relevantes?</h3><div class="tr-chips">' + TRACKS.map(function (t) { return '<label class="tr-chip"><input type="checkbox" data-chg="track" data-id="' + t.id + '"' + (have.indexOf(t.id) >= 0 ? ' checked' : '') + '><span>' + t.name + '</span></label>'; }).join('') + '</div></div>';
    h += TRACKS.filter(function (t) { return have.indexOf(t.id) >= 0; }).map(function (t) {
      return '<div class="tr-card"><h3>' + t.name + '</h3><ul class="tr-list">' + t.items.map(function (item, i) {
        var r = S().requests.filter(function (z) { return z.track === t.id && z.item === item; })[0];
        return '<li><span>' + item + (r ? ' <small>' + (r.got ? '✔ Recebido' : 'Na folha de consultas de ' + esc(C.docName(r.doctorId))) + '</small>' : '') + '</span><span class="tr-row">' +
          btn('req_text', 'Nusach', t.id + ':' + i, 'tr-sm') + (r ? (r.got ? '' : btn('req_got', 'Recebido', r.id, 'tr-sm')) + btn('req_off', 'Remover', r.id, 'tr-sm') : btn('req_add', 'A solicitar', t.id + ':' + i, 'tr-sm')) + '</span></li>';
      }).join('') + '</ul></div>';
    }).join('');
    h += '<div class="tr-card"><h3>O que é importante incluir na carta</h3><ul><li>Diagnóstico e desde quando</li><li>Como afeta o funcionamento diário, com exemplos</li><li>Há quanto tempo dura e a perspectiva esperada</li><li>Quais tratamentos e medicamentos foram tentados e o que aconteceu com eles</li></ul><div class="tr-row">' + btn('lines', 'Imprimir todas as linhas de tratamento que tentei', '', 'tr-sm') + '</div></div>';
    h += '<p class="tr-mute">Mais ferramentas: <a href="/kelim/shikum/tik/">Arquivo para o Departamento de Reabilitação</a> · <a href="/kelim/shikum/vaada/">Preparação para uma comissão médica</a> · <a href="/kelim/shikum/yoman/">Diário de dor e funcionalidade</a></p>';
    return h;
  };
  acts.track = function (id, el) {
    var t = S().profile.tracks = S().profile.tracks || [], i = t.indexOf(id), on = el.type === 'checkbox' ? el.checked : true;
    if (on && i < 0) t.push(id); if (!on && i >= 0) t.splice(i, 1);
    C.used('track'); C.save();
  };
  function parse(id) { var p = id.split(':'), t = M.byId(TRACKS, p[0]); return { t: t, item: t.items[+p[1]] }; }
  acts.req_text = function (id) {
    var p = parse(id); TR.reqText = request(p.t, p.item);
    C.sheet('Modelo de pedido ao médico', '<p class="tr-q">' + esc(TR.reqText) + '</p><div class="tr-row">' + btn('req_copy', 'Copiar', '', 'tr-main') + btn('req_wa', 'WhatsApp') + '</div>');
  };
  acts.req_copy = function () { C.used('req_copy'); C.copy(TR.reqText); };
  acts.req_wa = function () { C.used('req_wa'); C.wa(TR.reqText); };
  acts.req_add = function (id) {
    var p = parse(id);
    if (!S().doctors.length) { C.toast('Primeiro adicione um médico na aba "Médicos".'); return; }
    var talk = S().doctors.filter(function (d) { return d.kind === 'talk'; })[0];
    C.form('A quem perguntar?', [{ k: 'doctorId', l: 'Médico ou terapeuta', t: 'select', o: C.docOptions(false), v: talk && (p.item === T_SUM || p.item === T_FUNC) ? talk.id : '' }], function (o) {
      S().requests.push({ id: DB.uid(), doctorId: o.doctorId, track: p.t.id, item: p.item, got: false });
      C.used('req_add'); C.save('Adicionado à folha de consultas ✓');
    }, { ok: 'Adicionar' });
  };
  acts.req_got = function (id) { M.byId(S().requests, id).got = true; C.save('Marcado: recebido'); };
  acts.req_off = function (id) { S().requests = S().requests.filter(function (r) { return r.id !== id; }); C.save(); };

  // ========== 9. עוד ==========
  function flag(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function put(k, v) { try { if (v === '') localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  // שורה רגועה במסך הבית: 10 רישומים ויותר בלי שום גיבוי חדש
  TR.homeBackup = function () {
    var last = flag('tr-backup');
    if (S().demo || S().logs.filter(function (l) { return !last || l.date > last; }).length < 10) return '';
    return '<p class="tr-soft">Vale a pena salvar uma cópia do seu arquivo – leva um minuto. ' + btn('backup', 'Salvar uma cópia', '', 'tr-sm') + '</p>';
  };
  // האם הדפדפן הבטיח לא למחוק, ומה עושים באייפון
  function storageLine() {
    if (S().demo) return '';
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    var home = navigator.standalone || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    return (TR.persisted === undefined ? '' : '<p class="tr-mute">' + (TR.persisted ? '✔ O armazenamento está protegido: o navegador não apagará seu arquivo sozinho.' : 'O armazenamento não está protegido: o navegador pode apagar seu arquivo quando o espaço acabar ou se você não o visitar por muito tempo.') + '</p>') +
      (ios && !home ? '<p class="tr-mute">No iPhone, é uma boa ideia "Adicionar à Tela de Início" (pelo botão Compartilhar). Salve um backup antes, porque seu arquivo pode abrir vazio por lá, e depois você o restaura.</p>' : '');
  }
  views.more = function () {
    var p = S().profile, ms = M.monthSummary(S(), C.today()), pats = M.patterns(S(), C.today());
    var last = flag('tr-backup'), stale = !S().demo && (!last || M.num(C.today()) - M.num(last) > 30);
    var tasks = S().tasks.filter(function (k) { return !k.done && (k.type === 'test' || k.type === 'referral'); });
    return '<div class="tr-card"><h3>Seu mês em uma linha</h3><p><b>' + ms.tally + '</b></p><ul>' + ms.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul><div class="tr-row">' + btn('month_wa', 'Compartilhar com um acompanhante', '', 'tr-sm') + '</div></div>' +
      '<div class="tr-card"><h3>Padrões recorrentes</h3>' + (pats.length ? '<ul>' + pats.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '<p class="tr-mute">Ainda não há um padrão claro. Quanto mais você registrar, mais fácil será identificá-lo.</p>') + '</div>' +
      '<div class="tr-card"><h3>Exames e encaminhamentos</h3><p>' + (tasks.length ? tasks.length + ' em aberto: ' + esc(tasks.map(function (k) { return k.text + (k.expires && M.num(k.expires) < M.num(C.today()) ? ' (vencido)' : k.waiting ? ' (aguardando resposta)' : ''); }).join(', ')) : 'Nenhum exame ou encaminhamento em aberto.') + '</p></div>' +
      '<div class="tr-card"><h3>Meus dados e cartão de emergência</h3><p class="tr-mute">Medicamentos, alergias, diagnósticos e uma pessoa de contato – para imprimir para sua carteira ou como imagem para a tela de bloqueio.</p><div class="tr-row">' + btn('profile', 'Meus dados', '', 'tr-sm') + btn('card_print', 'Imprimir cartão', '', 'tr-sm') + btn('card_img', 'Salvar como imagem', '', 'tr-sm') + '</div></div>' +
      '<div class="tr-card"><h3>Modo acompanhante</h3><label class="tr-check"><input type="checkbox" data-chg="companion"' + (p.companion ? ' checked' : '') + '> <span>Um parceiro ou pai agora está registrando "de fora" (será marcado como observação de um acompanhante)</span></label></div>' +
      '<div class="tr-card"><h3>Bloqueio por código</h3><p class="tr-mute">Para um celular compartilhado ou emprestado. O bloqueio oculta a tela; não criptografa os dados.</p><div class="tr-row">' + (flag('tr-pin') ? btn('pin_off', 'Remover bloqueio', '', 'tr-sm') + btn('lock_now', 'Bloquear agora', '', 'tr-sm') : btn('pin_on', 'Definir um código', '', 'tr-sm')) + '</div></div>' +
      '<div class="tr-card"><h3>Backup e mudança para outro celular</h3><p class="' + (stale ? 'tr-warn' : 'tr-mute') + '"><b>Limpar os dados do navegador ou trocar de celular apaga o arquivo.</b> ' + (last ? 'Último backup: ' + M.he(last) + '.' : 'Nenhum backup ainda.') + 'É uma boa ideia fazer um backup uma vez por mês.</p>' + storageLine() + '<div class="tr-row">' + btn('backup', 'Salvar um arquivo de backup', '', 'tr-main') + '<label class="tr-b tr-file">Restaurar a partir de um backup<input type="file" accept=".tik,application/octet-stream,text/plain" data-chg="restore"></label>' + (TR.undoAt ? btn('undo_restore', 'Desfazer a última restauração', '', 'tr-sm') : '') + btn('import_old', 'Importar de outras ferramentas do site', '', 'tr-sm') + btn('wipe', 'Excluir o arquivo inteiro', '', 'tr-sm') + '</div></div>';
  };
  acts.month_wa = function () { var ms = M.monthSummary(S(), C.today()); C.used('month'); C.wa('Meu mês: ' + ms.tally + '\n' + ms.lines.join('\n')); };
  acts.profile = function () {
    var p = S().profile;
    C.form('Meus dados', [{ k: 'name', l: 'Nome', v: p.name }, { k: 'age', l: 'Idade (opcional)', v: p.age }, { k: 'allergies', l: 'Alergias', v: p.allergies }, { k: 'diagnoses', l: 'Diagnósticos', t: 'area', v: p.diagnoses }, { k: 'contactName', l: 'Contato de emergência', v: p.contactName }, { k: 'contactPhone', l: 'Telefone dessa pessoa', t: 'tel', v: p.contactPhone }],
      function (o) { Object.assign(p, o); C.save('Salvo'); });
  };
  function cardLines() {
    var p = S().profile;
    return [['Nome', [p.name, p.age && 'Idade ' + p.age].filter(Boolean).join(', ')], ['Alergias', p.allergies || 'Não especificado'], ['Diagnósticos', p.diagnoses], ['Medicamentos', S().meds.filter(function (m) { return !m.stop && m.kind !== 'treatment'; }).map(function (m) { return m.name + (m.dose ? ' ' + m.dose : ''); }).join(', ')], ['Contato', [p.contactName, p.contactPhone].filter(Boolean).join(' ')]].filter(function (l) { return l[1]; });
  }
  acts.card_print = function () {
    TR.printable = '<div class="tr-wallet"><h2>🆘 Cartão médico de emergência</h2>' + cardLines().map(function (l) { return '<p><b>' + l[0] + ':</b> ' + esc(l[1]) + '</p>'; }).join('') + '</div>';
    acts.print();
  };
  acts.card_img = function () {
    var cv = document.createElement('canvas'), W = 1080, H = 2160; cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#b91c1c'; g.fillRect(0, 620, W, 150);
    g.direction = 'rtl'; g.textAlign = 'right';
    g.fillStyle = '#ffffff'; g.font = 'bold 66px sans-serif'; g.fillText('Cartão médico de emergência', W - 60, 720);
    var y = 860;
    cardLines().forEach(function (l) {
      g.fillStyle = '#b45309'; g.font = 'bold 44px sans-serif'; g.fillText(l[0], W - 60, y); y += 60;
      g.fillStyle = '#111111'; g.font = '42px sans-serif';
      var line = '';
      String(l[1]).split(/\s+/).forEach(function (w) {
        if (g.measureText(line + ' ' + w).width > W - 120 && line) { g.fillText(line, W - 60, y); y += 54; line = w; }
        else line = line ? line + ' ' + w : w;
      });
      g.fillText(line, W - 60, y); y += 90;
    });
    cv.toBlob(function (b) { C.used('card_img'); C.download('kartis-cherum.png', b); });
  };
  acts.companion = function (_, el) { S().profile.companion = el.checked; C.used('companion'); C.save(); };

  // ---------- נעילה ----------
  function hash(pin) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode('tik-refui:' + pin)).then(function (b) { return [].map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }
  acts.pin_on = function () {
    C.form('Código de bloqueio', [{ k: 'pin', l: 'Código de pelo menos 4 dígitos', t: 'password', req: true }, { k: 'again', l: 'Novamente', t: 'password', req: true }], function (o) {
      if (!/^\d{4,10}$/.test(o.pin)) return 'Somente dígitos, no mínimo 4.';
      if (o.pin !== o.again) return 'Os dois códigos não coincidem.';
      hash(o.pin).then(function (h) { put('tr-pin', h); C.used('pin'); C.render(); C.toast('Bloqueio ativado'); });
    }, { intro: '<p class="tr-mute">O bloqueio oculta a tela; ele não criptografa os dados. Esqueceu o código? Restaure a partir de um arquivo de backup ou exclua o arquivo após uma espera de 24 horas.</p>' });
  };
  acts.pin_off = function () { put('tr-pin', ''); C.render(); C.toast('Bloqueio removido'); };
  acts.lock_now = lock;
  // פעולות שמחכות עד שהתיק ייפתח (למשל סיכום שחזר מהמטפל)
  var waiting = [];
  TR.locked = function () { var a = document.getElementById('tr-app'); return a.classList.contains('locked'); };
  TR.whenUnlocked = function (fn) { if (TR.locked()) waiting.push(fn); else fn(); };
  function lock() {
    if (!flag('tr-pin') || document.querySelector('.tr-lock')) return;
    C.closeSheet();
    var app = document.getElementById('tr-app');
    app.classList.add('locked');
    var el = document.createElement('div');
    el.className = 'tr-lock tr-card';
    el.innerHTML = '<h3>🔒 O arquivo está bloqueado</h3><form data-unlock><label class="tr-f">Código <input type="password" data-pin inputmode="numeric" autocomplete="off"></label><p class="tr-err" data-pin-err aria-live="polite"></p><div class="tr-row"><button type="submit" class="tr-b tr-main">Abrir</button><button type="button" class="tr-b tr-sm" data-forgot>Esqueci o código</button></div></form>' +
      '<div data-lost hidden><h4>Restaurar a partir de um arquivo de backup</h4><p class="tr-mute">O arquivo será substituído pelo conteúdo do backup, e o bloqueio por código será removido.</p><label class="tr-f">Arquivo de backup <input type="file" data-bk accept=".tik,application/octet-stream,text/plain"></label><label class="tr-f">Senha do arquivo <input type="password" data-bk-pass autocomplete="off"></label><p class="tr-err" data-bk-err aria-live="polite"></p><div class="tr-row"><button type="button" class="tr-b tr-main" data-bk-go>Restaurar</button></div>' +
      '<h4>Sem backup? Exclua o arquivo</h4><p class="tr-mute" data-wipe-info aria-live="polite"></p><label class="tr-f">Para confirmar, digite "excluir" <input type="text" data-wipe-word autocomplete="off"></label><p class="tr-err" data-wipe-err aria-live="polite"></p><div class="tr-row"><button type="button" class="tr-b tr-sm" data-wipe-go></button></div></div>';
    app.insertBefore(el, app.firstChild);
    var q = function (sel) { return el.querySelector(sel); };
    q('[data-unlock]').addEventListener('submit', function (e) {
      e.preventDefault();
      hash(q('[data-pin]').value).then(function (h) {
        if (h !== flag('tr-pin')) { q('[data-pin-err]').textContent = 'Código incorreto.'; return; }
        put('tr-wipe-at', ''); el.remove(); app.classList.remove('locked'); waiting.splice(0).forEach(function (fn) { fn(); });
      });
    });
    q('[data-forgot]').addEventListener('click', function () { q('[data-lost]').hidden = false; wipeText(); });

    // שחזור: הקוד מתבטל רק אחרי שהקובץ נפתח בסיסמה ונשמר
    q('[data-bk-go]').addEventListener('click', function () {
      var f = q('[data-bk]').files && q('[data-bk]').files[0], pass = q('[data-bk-pass]').value.trim(), err = q('[data-bk-err]');
      if (!f || !pass) { err.textContent = 'Escolha um arquivo e digite a senha do arquivo.'; return; }
      err.textContent = 'Abrindo…';
      f.text().then(function (str) { return DB.importBackup(str, pass); }).then(function (s) {
        return DB.dropPrev().then(function () { return DB.save(s); }).then(function () { put('tr-pin', ''); put('tr-wipe-at', ''); C.used('restore'); location.reload(); }, function () { err.textContent = 'O arquivo foi aberto, mas não consegui salvá-lo. Atualize a página e tente novamente.'; });
      }, function (e) { err.textContent = restoreError(e); });
    });

    // מחיקה: קודם בקשה, ורק 24 שעות אחריה אפשר למחוק. פתיחה עם הקוד מבטלת
    function wipeText() {
      var at = Number(flag('tr-wipe-at')) || 0, left = at - Date.now();
      q('[data-wipe-info]').textContent = !at ? 'A exclusão só é possível 24 horas após o pedido, e não pode ser desfeita depois. Abrir com o código cancela o pedido.'
        : left > 0 ? 'Você pediu a exclusão. Ela será possível em ' + Math.ceil(left / 3600000) + ' horas. Abrir com o código a cancela.'
          : 'Passaram-se 24 horas. Você pode excluir agora, e não haverá como restaurar sem um arquivo de backup.';
      q('[data-wipe-go]').textContent = at && left <= 0 ? 'Excluir agora' : 'Pedir exclusão';
      q('[data-wipe-go]').disabled = left > 0;
    }
    q('[data-wipe-go]').addEventListener('click', function () {
      var at = Number(flag('tr-wipe-at')) || 0, err = q('[data-wipe-err]');
      if (at > Date.now()) return;
      if (q('[data-wipe-word]').value.trim() !== 'apagar') { err.textContent = 'Digite a palavra "excluir".'; return; }
      err.textContent = '';
      if (!at) { put('tr-wipe-at', String(Date.now() + 86400000)); q('[data-wipe-word]').value = ''; wipeText(); return; }
      DB.wipe().then(function () { put('tr-backup', ''); put('tr-pin', ''); put('tr-wipe-at', ''); location.reload(); }, function () { err.textContent = 'Não consegui excluir. Atualize a página e tente novamente.'; });
    });
  }

  // ---------- גיבוי ושחזור ----------
  var TOO_BIG = 'Os arquivos são grandes demais para um backup criptografado no navegador. O backup não foi salvo. Na aba Documentos, você pode "Baixar o arquivo inteiro" como arquivo não criptografado.';
  acts.backup = function () {
    if (S().demo) { C.toast('Este é um exemplo – não há nada para fazer backup.'); return; }
    DB.filesSize(S()).then(ask, function () { ask(0); });
  };
  function ask(size) {
    var mb = Math.round(size / 1048576);
    if (size > DB.BACKUP_MAX) { C.sheet('Backup criptografado', '<p class="tr-warn">' + C.esc(TOO_BIG) + '</p><p class="tr-mute">Arquivos: ' + mb + 'MB.</p>'); return; }
    C.form('Backup criptografado', [{ k: 'pass', l: 'Senha do arquivo (mínimo de 6 caracteres)', t: 'password', req: true }], function (o) {
      if (o.pass.length < 6) return 'Mínimo de 6 caracteres.';
      C.toast('Preparando o arquivo…');
      DB.exportBackup(S(), o.pass).then(function (str) {
        C.download('tik-refui-' + C.today() + '.tik', new Blob([str], { type: 'application/octet-stream' }));
        put('tr-backup', C.today()); C.used('backup'); C.render();
      }).catch(function (e) {
        C.sheet('O backup não foi salvo', '<p class="tr-warn">' + C.esc(e && e.message === 'too-big' ? TOO_BIG : 'Não consegui preparar o arquivo de backup, provavelmente porque os arquivos são grandes demais para este celular. Você pode tentar pelo computador ou usar "Baixar o arquivo inteiro" na aba Documentos (não criptografado).') + '</p>');
      });
    }, { ok: 'Salvar arquivo', intro: '<p class="tr-mute">Sem a senha, o arquivo não pode ser aberto. Guarde-a em um lugar seguro.</p>' + (size > DB.BACKUP_BIG ? '<p class="tr-warn">Os arquivos pesam ' + mb + 'MB. O backup pode falhar no celular. Se a página fechar ou nenhum arquivo for baixado, não haverá backup: tente pelo computador, ou use "Baixar o arquivo inteiro" na aba Documentos (não criptografado).</p>' : '') });
  }
  function restoreError(e) { return e && e.message === 'newer' ? 'O backup foi salvo em uma versão mais nova – atualize a página e tente novamente.' : 'A senha não confere, ou este não é um backup deste arquivo.'; }
  acts.restore = function (_, el) {
    var f = el.files && el.files[0];
    if (!f) return;
    f.text().then(function (str) {
      C.form('Restaurar a partir de backup', [{ k: 'pass', l: 'Senha do arquivo', t: 'password', req: true }], function (o) {
        var err = document.querySelector('.tr-sheet .tr-err');
        err.textContent = 'Abrindo…';
        DB.importBackup(str, o.pass).then(function (s) {
          DB.keepPrev().catch(function () { return 0; }).then(function (at) {
            TR.undoAt = at; C.closeSheet(); TR.setState(s); C.save('Arquivo restaurado ✓'); C.used('restore');
          });
        }, function (e) { err.textContent = restoreError(e); });
        return false;
      }, { ok: 'Restaurar', intro: '<p class="tr-warn">Restaurar substitui o que está no arquivo agora. Documentos aguardando aprovação permanecem. Você pode desfazer por uma semana após a restauração.</p>' });
    });
  };
  acts.undo_restore = function () {
    if (!window.confirm('Voltar o arquivo ao que era antes da restauração? Tudo o que for registrado desde a restauração será excluído.')) return;
    DB.undoRestore().then(function (s) { TR.undoAt = 0; TR.setState(s); C.toast('Voltou ao arquivo de antes da restauração ✓'); C.used('undo_restore'); },
      function () { C.toast('Não consegui desfazer. Atualize a página e tente novamente.'); });
  };
  acts.wipe = function () {
    if (S().demo) { C.toast('Este é um exemplo – não há nada para excluir.'); return; }
    if (window.confirm('Excluir todo o arquivo médico deste celular? Isso não pode ser desfeito.') && window.confirm('Tem certeza? Recomenda-se fazer um backup antes.')) DB.wipe().then(function () { put('tr-backup', ''); put('tr-pin', ''); put('tr-wipe-at', ''); location.reload(); });
  };

  var boot = TR.afterBoot;
  TR.afterBoot = function () { lock(); if (boot) boot(); };
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { TR.hiddenAt = Date.now(); } else if (TR.hiddenAt && Date.now() - TR.hiddenAt > 120000) lock();
  });
})();
