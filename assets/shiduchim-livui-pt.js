// מלווה הקשר (/kelim/shiduchim/livui/): סולם שלבים, יומן פגישות, נוסחים מוכנים ודיווח אנונימי.
// כל היומן נשמר רק בטלפון: 'sh-livui' = { stage, log:[{d,h,n}] }. לשרת נשלח רק סוג אירוע (meet_first / meet_continue / engaged).
(function () {
  'use strict';
  var KEY = 'sh-livui', GAP_DAYS = 5;
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_livui', { how: how }); }

  var STAGES = [
    { k: 'hatzaa', n: 'A proposta', do: 'Antes de dizer que sim, peça referências de duas ou três pessoas que o conheçam de verdade, e pergunte sobre o caráter, não só sobre os dados.',
      qs: ['Em qual base comum é importante para mim que estejamos?', 'O que eu já sei e o que me falta para aceitar um encontro?', 'Com quem posso conversar com total franqueza?'],
      bad: 'Decidir só por uma foto e um currículo, ou pela quantidade de linhas escritas sobre a pessoa.', cheer: 'Estou aqui, um pouco mais adiante no caminho. Boas referências agora evitam muitas dores depois.' },
    { k: 'sicha', n: 'Primer contacto', do: 'Uma ligação ou mensagens curtas: apresentar-se e marcar um encontro, sem tentar decidir nada.',
      qs: ['Como quero ser percebido: caloroso, direto e sem pressão?', 'Quais são as duas perguntas simples que vou fazer?', 'Quando e onde fica bom para nós dois nos vermos?'],
      bad: 'Conversas muito longas antes do encontro, que criam expectativas e imaginação em vez de um conhecimento real.', cheer: 'Basta um contato breve e caloroso. O encontro é o lugar de verdade.' },
    { k: 'pgisha1', n: 'Cita 1', do: 'Um lugar agradável e tranquilo, uma ou duas horas, uma conversa leve com perguntas abertas. Escuta-se mais do que se fala.',
      qs: ['Foi agradável estar com essa pessoa?', 'Senti que podia ser eu?', 'Sinto vontade de conhecer mais?'],
      bad: 'Fazer um interrogatório, ou decidir nos primeiros cinco minutos. Às vezes os nervos turvam a impressão.', cheer: 'Um primeiro encontro é só um começo. Basta que tenha sido agradável.' },
    { k: 'pgisha23', n: 'Citas 2–3', do: 'Passa-se a perguntas mais profundas: como é um bom lar, o que importa no dia a dia, como se enfrentam as dificuldades.',
      qs: ['Como é para nós um lindo Shabat?', 'Do que não abro mão e em que sou flexível?', 'Como essa pessoa reage quando algo dá errado?'],
      bad: 'Evitar um tema importante por medo de que tudo seja cancelado. É melhor verificar cedo, com delicadeza.', cheer: 'Uma franqueza suave hoje constrói confiança para anos.' },
    { k: 'ramaim', n: 'Seguimos a sério', do: 'Diga em voz alta o que sente. Consulte alguém próximo e confirme que a direção é realmente comum.',
      qs: ['Sinto paz ao seu lado?', 'Há algum grande assunto sobre o qual ainda não falamos?', 'O que vê de fora a pessoa próxima que me aconselha?'],
      bad: 'Seguir por costume ou por medo de magoar, sem se perguntar se é de fato a pessoa indicada.', cheer: 'Chegar até aqui não é pouca coisa. Continuem no ritmo de vocês.' },
    { k: 'mishpachot', n: 'Encontro das famílias', do: 'Organizem um encontro descontraído, combinem quem conta o quê e sigam conversando também entre vocês.',
      qs: ['O que é importante para mim que minha família entenda sobre essa pessoa?', 'Como cuidamos do nosso vínculo durante esta etapa?', 'Quem da família pode nos dar tranquilidade?'],
      bad: 'Transformar o encontro em um exame das famílias, em vez de uma festa do casal.', cheer: 'É uma etapa emocionante. Respirem fundo e sorriam.' },
    { k: 'erusin', n: 'Compromiso', do: 'Começam a preparar a celebração, dividem tarefas e reservam tempo de qualidade fora dos preparativos.',
      qs: ['O que nos importa aos dois na celebração?', 'Como dividimos os gastos e as tarefas?', 'Como manter a calma quando a pressão aumenta?'],
      bad: 'Deixar que a organização engula a própria relação.', cheer: 'Mazal tov! Que alegria ter sido uma pequena parte do caminho.' },
    { k: 'chatuna', n: 'Boda', do: 'Terminam os preparativos, convidam, recebem as confirmações de presença e não esqueçam de aproveitar o dia.',
      qs: ['O que queremos viver sem falta naquele dia?', 'Quem nos ajudará no mesmo dia?', 'Como reservar para nós um momento de calma?'],
      bad: 'Ocupar-se dos pequenos detalhes até perder a alegria.', cheer: 'Até o chupá, e depois. Estou aqui, um pouco mais adiante no caminho.' }
  ];

  var TPL = [
    { t: 'Seguir depois de um bom encontro', x: 'Olá [nome], obrigado pelo encontro, eu gostei muito. Gostaria de continuar nos conhecendo. Quando seria bom para você nos vermos de novo?' },
    { t: 'Encerrar com respeito', x: 'Olá [nome], muito obrigado pelo tempo e pelo momento agradável. Depois de pensar, não sinto que haja afinidade entre nós e quis dizer isso com sinceridade. Desejo muito sucesso e que você encontre a pessoa certa.' },
    { t: 'Pedir referências a um amigo ou empregador', x: 'Olá [nome], neste momento estou conhecendo [apelido] para um shidúch, e você conhece essa pessoa. Poderia me falar com franqueza sobre o caráter dela, o jeito de se relacionar com as pessoas e a sua impressão? Tudo ficará entre nós, e agradeço desde já.' },
    { t: 'Pedir informações ao shadchan', x: 'Olá [nome do shadchan], obrigado pela proposta. Antes de decidir, gostaria de saber um pouco mais: o estilo de vida, o caráter e o que busca. Podemos conversar no momento que for melhor para você?' },
    { t: 'Agradecer al shadján o al amigo que propuso', x: 'Olá [nome], quis agradecer de coração pela proposta e pela atenção. Significou muito para nós. Obrigado por pensar em nós, e que você também viva grandes alegrias.' }
  ];

  function load() { try { var j = JSON.parse(get(KEY) || 'null'); if (j && j.log) return j; } catch (e) {} return { stage: 'hatzaa', log: [] }; }
  var st = load();
  function save() { set(KEY, JSON.stringify(st)); }
  function copy(text, btn) {
    var old = btn.textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () {
      btn.textContent = 'Copiado ✓'; setTimeout(function () { btn.textContent = old; }, 2500);
    }).catch(function () { window.prompt('Para copiar:', text); });
  }

  // ---------- סולם שלבים ----------
  function stageBtns() {
    var box = $('lv-stages'); box.textContent = '';
    STAGES.forEach(function (s) {
      var b = el('button', '', s.n); b.type = 'button'; b.setAttribute('aria-pressed', s.k === st.stage ? 'true' : 'false');
      b.onclick = function () { st.stage = s.k; save(); stageBtns(); card(); used('stage'); };
      box.appendChild(b);
    });
  }
  function card() {
    var s = STAGES.filter(function (x) { return x.k === st.stage; })[0], c = $('lv-card'); c.textContent = '';
    c.appendChild(el('h3', '', s.n));
    c.appendChild(el('p', '', 'O que fazer agora: ' + s.do));
    c.appendChild(el('p', '', '3 preguntas para hacerse:'));
    var ul = el('ul', 'sh-q'); s.qs.forEach(function (q) { ul.appendChild(el('li', '', q)); }); c.appendChild(ul);
    c.appendChild(el('p', '', 'Error común: ' + s.bad));
    c.appendChild(el('p', '', s.cheer));
  }

  // ---------- יומן ----------
  function dayDiff(iso) { var a = new Date(iso + 'T00:00:00'), b = new Date(); b.setHours(0, 0, 0, 0); return Math.round((b - a) / 86400000); }
  function nudge() {
    var n = $('lv-nudge'); n.textContent = ''; n.hidden = true;
    if (!st.log.length) return;
    var last = st.log[0];
    if (last.h === 'No es para mí' || !last.d) return;
    var gap = dayDiff(last.d);
    if (gap >= GAP_DAYS) {
      n.hidden = false;
      n.appendChild(el('b', '', 'Ya pasaron ' + gap + ' dias desde o último encontro. Seguir ou encerrar com respeito?'));
      var row = el('div', 'sh-row'); row.style.marginTop = '.6rem';
      [[0, 'Copiar uma mensagem para seguir'], [1, 'Copiar uma mensagem para encerrar com respeito']].forEach(function (p) {
        var b = el('button', 'btn btn-line btn-sm', p[1]); b.type = 'button'; b.onclick = function () { copy(TPL[p[0]].x, b); used('nudge_copy'); }; row.appendChild(b);
      });
      n.appendChild(row);
    }
  }
  function list() {
    var ol = $('lv-list'); ol.textContent = '';
    st.log.forEach(function (e, i) {
      var li = el('li'); li.appendChild(el('b', '', (e.d || '') + (e.h ? ' · ' + e.h : '')));
      li.appendChild(document.createTextNode(e.n || ''));
      var del = el('button', 'sh-link', 'Apagar'); del.type = 'button'; del.onclick = function () { st.log.splice(i, 1); save(); list(); nudge(); };
      li.appendChild(del); ol.appendChild(li);
    });
  }
  var form = $('lv-form');
  form.elements.date.value = new Date().toISOString().slice(0, 10);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = form.elements.date.value, h = form.elements.how.value, n = form.elements.note.value.trim();
    if (!d || (!h && !n)) { $('lv-msg').textContent = 'Escolha uma data e pelo menos «Como foi?» ou algumas palavras.'; $('lv-msg').className = 'sh-msg err'; return; }
    st.log.unshift({ d: d, h: h, n: n }); st.log.sort(function (a, b) { return a.d < b.d ? 1 : -1; }); save(); list(); nudge();
    form.elements.note.value = ''; form.elements.how.value = '';
    $('lv-msg').textContent = 'Salvo no seu telefone.'; $('lv-msg').className = 'sh-msg'; used('log');
  });

  // ---------- נוסחים ----------
  var tpl = $('lv-tpl');
  TPL.forEach(function (t) {
    var c = el('div', 'sh-msgcard'); c.style.marginBottom = '.7rem';
    c.appendChild(el('h3', '', t.t)); c.appendChild(el('p', '', t.x));
    var b = el('button', 'btn btn-line btn-sm', 'Copiar'); b.type = 'button'; b.onclick = function () { copy(t.x, b); used('tpl'); };
    c.appendChild(b); tpl.appendChild(c);
  });

  // ---------- דיווח אנונימי ----------
  var reps = document.querySelectorAll('[data-rep]');
  Array.prototype.forEach.call(reps, function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-rep');
      if (window.shEv) window.shEv(t, true);
      $('lv-rep-msg').textContent = 'Obrigado! Foi registrado sem nome e sem detalhes.';
      if (t === 'engaged') { $('lv-mazal').hidden = false; set('sh-engaged', '1'); $('lv-mazal').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      used('report_' + t);
    });
  });
  if (get('sh-engaged')) $('lv-mazal').hidden = false;

  // ---------- פנייה במייל: משתמשים בקישור המייל שכבר קיים בתחתית האתר ----------
  var m = document.querySelector('footer a[href^="mailto:"]') || document.querySelector('a[href^="mailto:"]');
  if (m) $('lv-mail').href = m.getAttribute('href').split('?')[0] + '?subject=' + encodeURIComponent('Acompanhamento do relacionamento – Kesher LaChayim');

  stageBtns(); card(); list(); nudge();
})();
