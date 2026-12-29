// הכנה לגיבוש – שלושה כלים קטנים שמשלימים את התוכנית היומית (miluim-gibush.js):
// 1. בדיקת מוכנות מנטלית (#gx-check): 10 משפטים על חמשת הדברים שמפילים בגיבוש, ציון לכל תחום והמלצה לימים בתוכנית.
// 2. נשימה להרגעה (#gx-breath): נשימת קופסה 4-4-4-4 או נשיפה ארוכה 4-6, עם עיגול, טיימר ורטט.
// 3. מה לקחת לגיבוש (#gx-pack): רשימה לסמן בטלפון, פריטים משלכם, הדפסה ושליחה.
// כל כלי נדלק רק אם יש לו מקום בדף. הכול נשמר רק בטלפון (localStorage).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var used = {};
  function track(tool, how, extra) { var k = tool + how; if (used[k]) return; used[k] = 1; if (window.toolUsed) window.toolUsed(tool, Object.assign({ how: how }, extra || {})); }
  var PLAN = '/kelim/miluim/gibush/';
  function wa(text) { return 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text); }

  // ================= 1. בדיקת מוכנות מנטלית =================
  var AREAS = [
    { id: 'lama', n: 'Meu «para quê»', days: [2, 32], f: 1, tip: 'Construa um «para quê» pessoal: pergunte cinco vezes «por quê?» até chegar à rocha, escreva em uma frase e pendure junto à cama.' },
    { id: 'yeda', n: 'Saber o que o espera', days: [8, 9], f: 2, tip: 'Informar-se sobre o guibush: no site «Mitgaisim» do Tzáhal (em hebraico), com alguém que já passou por isso, com um treinador sério. O que não surpreende não quebra.' },
    { id: 'hergel', n: 'Hábito diário', days: [1, 10, 14], f: 3, tip: 'Escolha um único hábito e marque cada dia. Não acrescente um segundo antes de o primeiro estar firme.' },
    { id: 'nefila', n: 'Levantar-se depois de uma queda', days: [22, 24, 12], f: 4, tip: 'Decida de antemão: nunca dois dias seguidos. E no guibush: só a próxima missão, não o guibush inteiro.' },
    { id: 'zrizut', n: 'Presteza e sono', days: [4, 15, 18], f: 5, tip: 'Levantar-se sem negociar com o colchão, mover-se primeiro e dormir de 7 a 8 horas. O corpo treina a mente.' }
  ];
  var QS = [
    ['lama', 'Consigo dizer em uma frase por que quero este guibush: por mim, não para impressionar ninguém.'],
    ['lama', 'Meu «para quê» está escrito e pendurado em um lugar que vejo todos os dias.'],
    ['yeda', 'Sei quanto dura meu guibush, mais ou menos quanto se dorme ali e o que é avaliado.'],
    ['yeda', 'Conversei com alguém que passou por este guibush e perguntei o que foi mais difícil.'],
    ['hergel', 'Tenho um hábito que cumpro todos os dias há pelo menos duas semanas.'],
    ['hergel', 'Mesmo em uma semana cheia (provas, um evento, inverno), não falho mais de um dia.'],
    ['nefila', 'Quando perco um treino ou um dia, retomo no dia seguinte sem abandonar todo o plano.'],
    ['nefila', 'Tenho uma frase pronta para me dizer quando vier a vontade de desistir.'],
    ['zrizut', 'Levanto de manhã sem adiar o despertador.'],
    ['zrizut', 'Durmo de 7 a 8 horas na maioria das noites.']
  ];
  var ANS = [['Não', 0], ['Em parte', 1], ['Sim', 2]];
  function check() {
    var box = $('gx-check'); if (!box) return;
    var KEY = 'kelim-gibush-check', a = {};
    try { a = JSON.parse(get(KEY) || '{}') || {}; } catch (e) {}
    box.innerHTML = '<ol class="gx-qs">' + QS.map(function (q, i) {
      return '<li><p id="gx-q' + i + '">' + esc(q[1]) + '</p><div class="gx-opts" role="radiogroup" aria-labelledby="gx-q' + i + '">' +
        ANS.map(function (o) { return '<label><input type="radio" name="gx' + i + '" value="' + o[1] + '"' + (a[i] === o[1] ? ' checked' : '') + '><span>' + o[0] + '</span></label>'; }).join('') + '</div></li>';
    }).join('') + '</ol><p class="gx-left" id="gx-left" aria-live="polite"></p><div class="gx-res" id="gx-res" aria-live="polite" hidden></div>';
    box.addEventListener('change', function (e) {
      if (!e.target.name) return;
      a[+e.target.name.slice(2)] = +e.target.value; set(KEY, JSON.stringify(a));
      show(true);
    });
    function show(fresh) {
      var n = Object.keys(a).length, res = $('gx-res');
      $('gx-left').textContent = n < QS.length ? 'Respondeu a ' + n + ' de ' + QS.length + '. O resultado aparecerá quando terminar.' : '';
      if (n < QS.length) { res.hidden = true; return; }
      var sc = {}, tot = 0;
      AREAS.forEach(function (ar) { sc[ar.id] = 0; });
      QS.forEach(function (q, i) { sc[q[0]] += a[i]; tot += a[i]; });
      var pct = Math.round(100 * tot / (QS.length * 2));
      var sorted = AREAS.slice().sort(function (x, y) { return sc[x.id] - sc[y.id]; });
      var weak = sorted[0], strong = sorted[sorted.length - 1];
      var level = pct >= 80 ? 'Nível de preparação alto. Falta manter o que construiu até o guibush.' : pct >= 55 ? 'Boa base. Há uma ou duas áreas para reforçar nas próximas semanas.' : 'Há trabalho a fazer, e este é justamente o momento. A preparação mental se constrói dia após dia, e pode começar hoje.';
      res.hidden = false;
      res.innerHTML = '<div class="gx-score"><b>' + pct + '%</b><span>preparação mental</span></div><p class="gx-level">' + level + '</p>' +
        '<ul class="gx-bars">' + AREAS.map(function (ar) {
          var p = Math.round(100 * sc[ar.id] / 4);
          return '<li' + (ar === weak && sc[weak.id] < 4 ? ' class="weak"' : '') + '><span>' + ar.n + '</span><i aria-hidden="true"><em style="width:' + p + '%"></em></i><b>' + p + '%</b></li>';
        }).join('') + '</ul>' +
        (sc[weak.id] < 4 ? '<div class="gx-focus"><p><b>Para reforçar primeiro: ' + weak.n + '.</b> ' + weak.tip + '</p><p>No plano diário, veja: ' + weak.days.map(function (d) { return 'dia ' + d; }).join(', ') + ' · <a class="gold" href="' + PLAN + '#gb-f' + weak.f + '">No guia: como não cair nisso</a></p></div>' : '') +
        (sc[strong.id] >= 3 && strong !== weak ? '<p class="gx-strong">Seu ponto forte: ' + strong.n + '. Apoie-se nele no dia difícil.</p>' : '') +
        '<div class="actions"><a class="btn btn-gold btn-sm" href="' + PLAN + '#gb-form">Criar um plano diário até o guibush</a>' +
        '<a class="btn btn-line btn-sm" target="_blank" rel="noopener" href="' + wa('Fiz o teste de preparação mental para o guibush: ' + pct + '%. Meu ponto mais forte: ' + strong.n + '. Para reforçar: ' + weak.n + '. Teste também:\n' + location.origin + PLAN + '#gx-check') + '"><svg class="ic"><use href="#wa"/></svg> Enviar o resultado</a>' +
        '<button class="btn btn-line btn-sm" type="button" id="gx-again">Repetir o teste</button></div>' +
        '<p class="note">O teste ajuda a ver onde reforçar. Não é um teste psicológico e não prevê seu sucesso.</p>';
      $('gx-again').addEventListener('click', function () { a = {}; set(KEY, null); check(); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      if (fresh) { track('miluim_gibush', 'check', { pct: pct, weak: weak.id }); res.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    }
    show(false);
  }

  // ================= 2. נשימה להרגעה =================
  var MODES = {
    box: { n: 'Respiração quadrada 4-4-4-4', ph: [['Inspire pelo nariz', 4, 1], ['Segure', 4, 1], ['Expire lentamente pela boca', 4, 0], ['Segure', 4, 0]] },
    long: { n: 'Expiração longa 4-6', ph: [['Inspire pelo nariz', 4, 1], ['Expire devagar e longo', 6, 0]] }
  };
  function breath() {
    var box = $('gx-breath'); if (!box) return;
    var mode = 'box', mins = 2, timer = null, endAt = 0, pi = 0, left = 0;
    box.innerHTML = '<div class="gx-bmode" role="radiogroup" aria-label="Tipo de respiração">' +
      Object.keys(MODES).map(function (k) { return '<label><input type="radio" name="gxm" value="' + k + '"' + (k === mode ? ' checked' : '') + '><span>' + MODES[k].n + '</span></label>'; }).join('') + '</div>' +
      '<div class="gx-bmode" role="radiogroup" aria-label="Duração">' + [1, 2, 4].map(function (m) { return '<label><input type="radio" name="gxt" value="' + m + '"' + (m === mins ? ' checked' : '') + '><span>' + m + (m === 1 ? ' minuto' : ' minutos') + '</span></label>'; }).join('') + '</div>' +
      '<div class="gx-orb-wrap"><div class="gx-orb" id="gx-orb"><b id="gx-ph">Pronto?</b><span id="gx-cnt"></span></div></div>' +
      '<p class="gx-btime" id="gx-btime" aria-live="off"></p>' +
      '<button class="btn btn-gold btn-block" type="button" id="gx-bgo">Começar a respirar</button>' +
      '<p class="gx-sr" id="gx-blive" aria-live="assertive"></p>';
    var orb = $('gx-orb');
    box.addEventListener('change', function (e) {
      if (e.target.name === 'gxm') mode = e.target.value;
      if (e.target.name === 'gxt') mins = +e.target.value;
      if (timer) stop();
    });
    function stop(done) {
      clearInterval(timer); timer = null;
      orb.className = 'gx-orb'; orb.style.transitionDuration = '';
      $('gx-ph').textContent = done ? 'Muito bem! ❤' : 'Pronto?'; $('gx-cnt').textContent = '';
      $('gx-btime').textContent = done ? 'Agora, só a próxima missão.' : '';
      $('gx-bgo').textContent = done ? 'Mais uma série' : 'Começar a respirar';
    }
    function phase() {
      var ph = MODES[mode].ph[pi % MODES[mode].ph.length];
      left = ph[1];
      $('gx-ph').textContent = ph[0]; $('gx-cnt').textContent = left;
      $('gx-blive').textContent = ph[0];
      orb.style.transitionDuration = ph[1] + 's';
      orb.className = 'gx-orb on ' + (ph[2] ? 'big' : 'small');
      if (navigator.vibrate) try { navigator.vibrate(ph[2] ? 40 : [20, 60, 20]); } catch (e) {}
    }
    $('gx-bgo').addEventListener('click', function () {
      if (timer) { stop(); return; }
      endAt = Date.now() + mins * 60000; pi = 0; phase();
      $('gx-bgo').textContent = 'Parar';
      track(box.getAttribute('data-tool') || 'miluim_gibush', 'breath', { mode: mode, mins: mins });
      timer = setInterval(function () {
        var rest = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
        $('gx-btime').textContent = 'Tempo restante: ' + Math.floor(rest / 60) + ':' + ('0' + rest % 60).slice(-2);
        left--;
        if (left > 0) { $('gx-cnt').textContent = left; return; }
        pi++;
        if (Date.now() >= endAt && pi % MODES[mode].ph.length === 0) { stop(true); return; }
        phase();
      }, 1000);
    });
    // המשפט לרגע הקשה
    var m = $('gx-mishpat');
    if (m) {
      m.value = get('kelim-gibush-mishpat');
      m.addEventListener('input', function () { set('kelim-gibush-mishpat', m.value); });
      var big = $('gx-big');
      $('gx-show').addEventListener('click', function () {
        if (!m.value.trim()) { m.focus(); return; }
        big.querySelector('p').textContent = m.value.trim(); big.hidden = false; big.focus();
        track('miluim_gibush_pachad', 'mishpat');
      });
      big.addEventListener('click', function () { big.hidden = true; });
      big.addEventListener('keydown', function (e) { if (e.key === 'Escape' || e.key === 'Enter') big.hidden = true; });
    }
  }

  // ================= 3. מה לקחת לגיבוש =================
  var PACK = [
    ['Documentos', ['Documento de identidade', 'Convocação ao guibush (impressa ou no celular)', 'Atestados médicos, se a convocação os exigir', 'Lista de medicamentos de uso habitual, se houver']],
    ['Calçado e roupa', ['Tênis de corrida já usados (não novos!)', 'Um segundo par de calçado reserva', 'Vários pares de meias', 'Roupa esportiva reserva', 'Roupa quente para a noite', 'Boné']],
    ['Para o corpo', ['Garrafa grande de água', 'Protetor solar', 'Medicamentos de uso habitual, se houver', 'Curativos para bolhas', 'Algo para comer no caminho']],
    ['Noite e higiene', ['Itens de higiene e toalha', 'Sacos plásticos para a roupa molhada e suja', 'Carregador de celular']],
    ['Para a mente', ['Minha ficha do «para quê», dobrada na bolsa', 'Minha frase para o momento difícil', 'O telefone dos pais anotado em um papel']]
  ];
  function pack() {
    var box = $('gx-pack'); if (!box) return;
    var KEY = 'kelim-gibush-pack', s = { c: {}, mine: [] };
    try { s = JSON.parse(get(KEY) || 'null') || s; } catch (e) {}
    s.c = s.c || {}; s.mine = s.mine || [];
    function save() { set(KEY, JSON.stringify(s)); }
    function all() { return PACK.concat(s.mine.length ? [['Acrescentados por mim', s.mine]] : []); }
    function draw() {
      var tot = 0, got = 0;
      box.innerHTML = '<div class="gx-pprog"><b id="gx-pn"></b><i aria-hidden="true"><em id="gx-pbar"></em></i></div>' +
        all().map(function (g, gi) {
          return '<fieldset class="gx-pg"><legend>' + esc(g[0]) + '</legend>' + g[1].map(function (it) {
            var k = it, on = !!s.c[k]; tot++; if (on) got++;
            return '<label class="gx-pi' + (on ? ' on' : '') + '"><input type="checkbox" data-k="' + esc(k) + '"' + (on ? ' checked' : '') + '><span>' + esc(it) + '</span>' +
              (g[0] === 'Acrescentados por mim' ? '<button type="button" class="gx-del" data-del="' + esc(k) + '" aria-label="Excluir ' + esc(it) + '">✕</button>' : '') + '</label>';
          }).join('') + '</fieldset>';
        }).join('') +
        '<form class="gx-add" id="gx-add"><label for="gx-new" class="gx-sr">Acrescentar um item</label><input id="gx-new" type="text" maxlength="60" placeholder="Acrescentar um item (ex.: óculos)"><button class="btn btn-line btn-sm" type="submit">Acrescentar</button></form>' +
        '<div class="actions"><button class="btn btn-gold btn-sm" type="button" id="gx-pprint">🖨 Imprimir a lista</button>' +
        '<a class="btn btn-line btn-sm" id="gx-pwa" target="_blank" rel="noopener" href="#"><svg class="ic"><use href="#wa"/></svg> Enviar a lista</a>' +
        '<button class="btn btn-line btn-sm" type="button" id="gx-pclear">Apagar as marcas</button></div>';
      $('gx-pn').textContent = got === tot ? '✓ Tudo está na bolsa. Boa sorte ❤' : 'Na bolsa: ' + got + ' de ' + tot;
      $('gx-pbar').style.width = Math.round(100 * got / tot) + '%';
      var txt = 'O que levar para o guibush – minha lista:\n' + all().map(function (g) { return '\n' + g[0] + ':\n' + g[1].map(function (it) { return (s.c[it] ? '✅ ' : '⬜ ') + it; }).join('\n'); }).join('\n') + '\n\nO que está escrito na convocação é o que vale. A lista é de: ' + location.origin + '/kelim/miluim/gibush/ma-lakachat/';
      $('gx-pwa').href = wa(txt);
      $('gx-add').addEventListener('submit', function (e) {
        e.preventDefault(); var v = $('gx-new').value.trim(); if (!v) return;
        if (s.mine.indexOf(v) < 0) s.mine.push(v); save(); draw(); $('gx-new').focus(); track('miluim_gibush_pack', 'add_item');
      });
      $('gx-pprint').addEventListener('click', function () { track('miluim_gibush_pack', 'print'); window.print(); });
      $('gx-pclear').addEventListener('click', function () { s.c = {}; save(); draw(); });
      $('gx-pwa').addEventListener('click', function () { track('miluim_gibush_pack', 'share'); });
    }
    box.addEventListener('change', function (e) {
      var k = e.target.getAttribute('data-k'); if (k == null) return;
      if (e.target.checked) s.c[k] = 1; else delete s.c[k];
      save(); track('miluim_gibush_pack', 'check');
      var y = window.scrollY; draw(); window.scrollTo(0, y);
      var el = box.querySelector('input[data-k="' + k.replace(/"/g, '\\"') + '"]'); if (el) el.focus();
    });
    box.addEventListener('click', function (e) {
      var d = e.target.getAttribute('data-del'); if (d == null) return;
      e.preventDefault(); s.mine = s.mine.filter(function (x) { return x !== d; }); delete s.c[d]; save(); draw();
    });
    draw();
  }

  check(); breath(); pack();
})();
