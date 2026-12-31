(function () {
  'use strict';
  var root = document.querySelector('[data-gal94b]');
  if (!root) return;
  var kind = root.getAttribute('data-gal94b');
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var el = function (n) { return $('[data-gal94b-' + n + ']'); };
  var on = function (n, ev, f) { $$('[data-gal94b-' + n + ']').forEach(function (e) { e.addEventListener(ev, f); }); };
  var say = function (t) { var e = el('msg'); if (e) e.textContent = t; };
  var copy = function (text) {
    var fail = function () { say('Não foi possível copiar. Selecione o texto e copie manualmente.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { say('Copiado.'); }, fail);
  };
  var printOnly = function (node) {
    node.classList.add('g94-printme');
    document.body.classList.add('g94-printing');
    window.print();
    document.body.classList.remove('g94-printing');
    node.classList.remove('g94-printme');
  };
  var val = function (n) { return Math.max(0, parseFloat(el(n).value) || 0); };
  var fmt = function (v, d) { return v.toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };

  if (kind === 'btl') {
    var LOW = 7703, TOP = 51910, text = '';
    var calc = function () {
      var g = val('gross'), a = Math.min(g, LOW), c = Math.max(0, Math.min(g, TOP) - LOW);
      var ni = a * 0.0104 + c * 0.07, health = a * 0.0323 + c * 0.0517, emp = a * 0.0451 + c * 0.076;
      var total = a * 0.0427 + c * 0.1217;
      el('out').innerHTML = '<p class="g94-big">Desconto do empregado: ' + fmt(total, 2) + ' ₪ por mês</p>' +
        '<table><tr><th>Faixa</th><th>Valor</th><th>Desconto do empregado</th></tr>' +
        '<tr><td>Até 7.703 (4,27%)</td><td>' + fmt(a) + ' ₪</td><td>' + fmt(a * 0.0427, 2) + ' ₪</td></tr>' +
        '<tr><td>Acima de 7.703 (12,17%)</td><td>' + fmt(c) + ' ₪</td><td>' + fmt(c * 0.1217, 2) + ' ₪</td></tr></table>' +
        '<p>Seguro Nacional: ' + fmt(ni, 2) + ' ₪. Plano de saúde: ' + fmt(health, 2) + ' ₪. Por ano para o empregado: ' + fmt(total * 12) + ' ₪.</p>' +
        '<p>Parte do empregador (Seguro Nacional): ' + fmt(emp, 2) + ' ₪.</p>' +
        (g > TOP ? '<p>Não são descontadas contribuições previdenciárias sobre o ' + fmt(g - TOP) + ' ₪ acima do teto não há desconto de contribuições do seguro.</p>' : '');
      text = 'Salário ' + fmt(g) + ' ₪: desconto do empregado para o Seguro Nacional e saúde ' + fmt(total, 2) + ' ₪ por mês (valores de 2026).';
    };
    on('gross', 'input', calc);
    calc();
    on('copy', 'click', function () { copy(text); });
    on('print', 'click', function () { printOnly(el('out')); });
  }

  if (kind === 'tax') {
    var BR = [[84120, 10], [120720, 14], [228000, 20], [301200, 31], [560280, 35], [721560, 47], [Infinity, 50]], POINT = 242, res = '';
    var tax = function (month, pts) {
      var y = month * 12, low = 0, t = 0;
      BR.forEach(function (b) { t += Math.max(0, Math.min(y, b[0]) - low) * b[1] / 100; low = b[0]; });
      return Math.max(0, t / 12 - pts * POINT);
    };
    var verdict = function () {
      var need = $$('[data-gal94b-need]').some(function (c) { return c.checked; });
      var special = $$('[data-gal94b-special]').some(function (c) { return c.checked; });
      el('verdict').textContent = special ? 'Não confie só na consulta online: entre em contato com o escritório do assessor tributário.'
        : need ? 'Sim, você provavelmente precisa fazer a coordenação tributária.' : 'Com base no que você marcou, não parece que você precisa. Se tiver outras fontes de renda, marque-as.';
    };
    var cmp = function () {
      var m = val('main'), s = val('second'), pts = val('points');
      var no = tax(m, pts) + s * 0.47, yes = tax(m + s, pts), d = no - yes;
      var head = d > 0.5 ? 'Estimativa de descontos a mais: ' + fmt(d) + ' ₪ por mês' : d < -0.5 ? 'Sem desconto a mais: na verdade, podem faltar cerca de ' + fmt(-d) + ' ₪ por mês' : 'Sem diferença significativa';
      el('out').innerHTML = '<p class="g94-big">' + head + '</p><p>Sem coordenação tributária: ' + fmt(no) + ' ₪ de imposto por mês (incluindo 47% sobre ' + fmt(s) + ' ₪). Com coordenação: cerca de ' + fmt(yes) + ' ₪ por mês.</p>';
      res = 'Salários de ' + fmt(m) + ' e ' + fmt(s) + ' ₪: imposto sem coordenação cerca de ' + fmt(no) + ' ₪, com coordenação cerca de ' + fmt(yes) + ' ₪ por mês (estimativa).';
    };
    on('need', 'change', verdict);
    on('special', 'change', verdict);
    ['main', 'second', 'points'].forEach(function (n) { on(n, 'input', cmp); });
    verdict();
    cmp();
    on('copy', 'click', function () { copy(res); });
    on('print', 'click', function () { printOnly(root); });
  }

  if (kind === 'mamon') {
    var CL = {
      pre: 'Os bens que cada parte tinha na véspera do casamento, inclusive o que os substituiu, continuarão sendo dela e não serão partilhados.',
      gift: 'Os bens que qualquer parte recebeu como presente ou herança durante o casamento continuarão sendo dela e não serão partilhados.',
      half: 'Os demais bens acumulados durante o casamento serão partilhados entre as partes em partes iguais.',
      debt: 'Uma dívida que uma parte contraiu sozinha e exclusivamente em benefício próprio será de responsabilidade apenas dela.',
      biz: 'Um negócio que uma parte possuía antes do casamento, inclusive seus lucros e valor, continuará sendo dela e não será partilhado.',
      pen: 'Os direitos de previdência e poupança acumulados durante o casamento serão partilhados em partes iguais.',
      chg: 'Qualquer alteração no acordo será feita por escrito e aprovada conforme exige a lei, como o próprio acordo.'
    };
    var lines = function (n) {
      var l = el(n).value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      return l.length ? l.map(function (s) { return '- ' + s; }).join('\n') : '- (nenhum listado)';
    };
    var build = function () {
      var a = el('a').value.trim() || '________', b = el('bb').value.trim() || '________';
      var before = el('when').value === 'before';
      var body = [];
      body.push('Minuta para discussão apenas: acordo pré-nupcial / de bens do casamento');
      body.push('Não é aconselhamento jurídico e não tem validade como acordo de bens do casamento perante a lei sem a aprovação adequada.\n');
      body.push('Feito e assinado em ________ em ________');
      body.push('Entre: ' + a + ', documento de identidade nº ________ (doravante: Parte A)');
      body.push('E: ' + b + ', documento de identidade nº ________ (doravante: Parte B)\n');
      body.push('Considerando que as partes ' + (before ? 'estão prestes a se casar' : 'são casadas entre si') + ' e desejam organizar entre elas as relações patrimoniais;');
      body.push('E considerando que cada uma delas teve a oportunidade de ler, compreender e buscar orientação;\n');
      body.push('Portanto, fica acordado:');
      var n = 1;
      body.push(n++ + '. O preâmbulo faz parte do acordo.');
      body.push(n++ + '. Bens que permanecem com a Parte A:\n' + lines('owna'));
      body.push(n++ + '. Bens que permanecem com a Parte B:\n' + lines('ownb'));
      $$('[data-gal94b-clause]').forEach(function (c) { if (c.checked) body.push(n++ + '. ' + CL[c.value]); });
      body.push(n++ + '. As partes declaram que assinaram por livre vontade e compreendem o sentido do acordo e suas consequências.');
      body.push(n++ + '. ' + (before ? 'O acordo será submetido à autenticação por um notário ou escrivão do casamento, ou à aprovação de um tribunal de família ou de um beit din (tribunal rabínico) competente.'
        : 'O acordo será submetido à aprovação de um tribunal de família ou de um tribunal religioso competente.'));
      body.push('\nAssinatura da Parte A: ____________      Assinatura da Parte B: ____________');
      el('draft').value = body.join('\n');
      say('');
    };
    ['a', 'bb', 'owna', 'ownb'].forEach(function (n) { on(n, 'input', build); });
    on('when', 'change', build);
    on('clause', 'change', build);
    on('rebuild', 'click', build);
    build();
    on('copy', 'click', function () { copy(el('draft').value); });
    on('print', 'click', function () {
      var pre = document.createElement('div');
      pre.textContent = el('draft').value;
      root.appendChild(pre);
      printOnly(pre);
      pre.remove();
    });
  }

  if (kind === 'eye') {
    var LINES = [60, 36, 24, 18, 12, 9, 6], DIRS = { right: 0, down: 90, left: 180, up: 270 };
    var names = Object.keys(DIRS), line = 0, shown = 0, ok = 0, dir = 'right', passed = null, running = false;
    var cal = el('cal'), ruler = el('ruler'), svg = el('e');
    var pxmm = function () { return +cal.value / 85.6; };
    var heightMm = function (d) { return 2 * (+el('dist').value) * 1000 * Math.tan(2.5 / 60 * Math.PI / 180) * d / 6; };
    var draw = function () {
      var mm = heightMm(LINES[line]), px = mm * pxmm();
      svg.setAttribute('width', px); svg.setAttribute('height', px);
      svg.style.transform = 'rotate(' + DIRS[dir] + 'deg)';
      var warn = px / 5 * (window.devicePixelRatio || 1) < 1 ? ' A tela não consegue exibir uma letra tão pequena com precisão: afaste-se mais.' : px > svg.parentNode.clientWidth ? ' A letra é mais larga que a tela: aproxime-se e escolha uma distância menor.' : '';
      el('line').textContent = 'Linha 6/' + LINES[line] + ': altura da letra ' + mm.toFixed(1) + ' mm.' + warn;
    };
    var next = function () {
      var d = dir;
      while (d === dir) d = names[Math.floor(Math.random() * names.length)];
      dir = d;
      draw();
    };
    var finish = function () {
      running = false;
      el('result').textContent = 'Olho: ' + el('eye').value + '. ' + (passed ? 'Menor linha que você leu: 6/' + passed + '.' : 'Você não conseguiu ler a linha grande (6/60). Verifique a calibração e a distância e, se persistir, procure um profissional.') + ' Este é apenas um autoteste, não um exame médico.';
    };
    var answer = function (a) {
      if (!running) { say('Primeiro toque em "Iniciar teste".'); return; }
      shown++;
      if (a === dir) ok++;
      var rest = 5 - shown;
      if (ok >= 3) {
        passed = LINES[line]; line++; shown = 0; ok = 0;
        if (line >= LINES.length) { line = LINES.length - 1; return finish(); }
      } else if (ok + rest < 3) return finish();
      next();
    };
    var size = function () { ruler.style.height = cal.value + 'px'; draw(); };
    cal.addEventListener('input', size);
    on('dist', 'change', function () { running = false; line = 0; draw(); });
    on('start', 'click', function () {
      line = 0; shown = 0; ok = 0; passed = null; running = true; el('result').textContent = ''; say('');
      next();
      svg.parentNode.scrollIntoView({ block: 'center' });
    });
    $$('[data-gal94b-dir]').forEach(function (btn) { btn.addEventListener('click', function () { answer(btn.getAttribute('data-gal94b-dir')); }); });
    document.addEventListener('keydown', function (e) {
      var k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
      if (running && k) { e.preventDefault(); answer(k); }
    });
    size();
  }

  if (kind === 'back') {
    var steps = [], at = 0, left = 0, timer = null, paused = false, audio = null;
    var chosen = function () { return $$('[data-gal94b-x]').filter(function (c) { return c.checked; }).map(function (c) { return c.getAttribute('data-gal94b-x'); }); };
    var mmss = function (s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
    var plan = function () {
      var lv = el('level').value.split(',').map(Number), names = chosen(), r = Math.min(4, Math.max(1, Math.round(val('rounds')) || 1));
      var out = [{ phase: 'Prepare-se', name: names[0] || '', sec: 5 }];
      for (var i = 0; i < r; i++) names.forEach(function (n, j) {
        out.push({ phase: 'Exercício', name: n, sec: lv[0] });
        if (i < r - 1 || j < names.length - 1) out.push({ phase: 'Descanso', name: 'Próximo: ' + names[(j + 1) % names.length], sec: lv[1] });
      });
      return { list: names.length ? out : [], count: names.length, rounds: r };
    };
    var beep = function () {
      if (!el('sound').checked || !audio) return;
      var o = audio.createOscillator(), g = audio.createGain();
      o.connect(g); g.connect(audio.destination); o.frequency.value = 880; g.gain.value = 0.2;
      o.start(); o.stop(audio.currentTime + 0.2);
    };
    var show = function () {
      var s = steps[at];
      if (!s) return;
      el('phase').textContent = s.phase;
      el('name').textContent = s.name;
      el('time').textContent = mmss(left);
    };
    var label = function (t) { el('start').textContent = t; };
    var stop = function () { clearInterval(timer); timer = null; };
    var reset = function () {
      stop(); paused = false;
      var p = plan(); steps = p.list; at = 0;
      var total = steps.reduce(function (a, s) { return a + s.sec; }, 0) - (steps.length ? 5 : 0);
      el('total').textContent = p.count ? p.count + ' exercícios, ' + (p.rounds === 1 ? 'uma rodada' : p.rounds + ' rodadas') + ', ' + mmss(total) + ' minutos' : 'Escolha pelo menos um exercício';
      el('phase').textContent = 'Pronto?';
      el('time').textContent = mmss(steps.length > 1 ? steps[1].sec : 0);
      el('name').textContent = p.count ? steps[0].name : '';
      label('Iniciar treino');
    };
    var advance = function () {
      at++;
      if (at >= steps.length) {
        stop(); beep();
        el('phase').textContent = 'Terminou!'; el('time').textContent = '0:00'; el('name').textContent = 'Muito bem';
        label('Iniciar treino'); at = 0;
        return;
      }
      left = steps[at].sec; beep(); show();
    };
    var run = function () {
      var end = Date.now() + left * 1000;
      timer = setInterval(function () {
        var now = Math.ceil((end - Date.now()) / 1000);
        if (now <= 0) { advance(); if (timer) { stop(); run(); } return; }
        if (now !== left) { left = now; show(); }
      }, 200);
      label('Pausar');
    };
    on('start', 'click', function () {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!audio && AC) audio = new AC();
      if (timer) { stop(); paused = true; label('Continuar'); return; }
      if (!paused) { reset(); if (!steps.length) return; left = steps[0].sec; show(); }
      paused = false;
      run();
    });
    on('skip', 'click', function () {
      if (!timer && !paused) return;
      var was = !!timer;
      stop(); advance();
      if (was && at) run();
      else if (!at) paused = false;
    });
    on('reset', 'click', reset);
    on('x', 'change', reset);
    on('rounds', 'input', reset);
    on('level', 'change', reset);
    reset();
  }
})();
