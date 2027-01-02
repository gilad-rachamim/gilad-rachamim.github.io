// מחולל מערך שיעור – /limudim/maarach-shiur/
// 1) שלד מיידי בדפדפן (בלי רשת): חלוקת זמנים, מטרות, שלבים לפי קהל וסוג למידה.
// 2) "למלא תוכן מלא" – השרת limudim-poter (/maarach) כותב תוכן אמיתי.
// 3) דוגמאות מלאות מוכנות (assets/limudim-maarach-ex.json), ?ex=<מפתח> פותח דוגמה.
(function () {
  'use strict';
  var API = 'https://limudim-poter.gilad4049.workers.dev/maarach';
  var $ = function (id) { return document.getElementById(id); };
  var AUD = { adults: 'Adultos / equipe profissional', kids: 'Alunos do ensino fundamental', teens: 'Ensino médio', gan: 'Educação infantil e primeira infância', students: 'Estudantes universitários' };
  var KIND = { know: 'Conhecimento e compreensão', skill: 'Habilidade prática', soft: 'Habilidades interpessoais', mix: 'Combinado' };
  var EX = null, cur = null, busy = false;

  function used(how, x) { try { if (window.toolUsed) { var d = { how: how }; for (var k in x || {}) d[k] = x[k]; window.toolUsed('maarach_shiur', d); } } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function input() {
    return {
      topic: $('ms-topic').value.trim(), aud: $('ms-aud').value, audText: $('ms-audtext').value.trim(),
      kind: $('ms-kind').value, minutes: +$('ms-min').value || 45, count: +$('ms-count').value || 1, notes: $('ms-notes').value.trim()
    };
  }
  function setInput(i) {
    $('ms-topic').value = i.topic || ''; $('ms-aud').value = i.aud || 'kids'; $('ms-audtext').value = i.audText || '';
    $('ms-kind').value = i.kind || 'know'; $('ms-min').value = String(i.minutes || 45); $('ms-count').value = String(i.count || 1);
    $('ms-notes').value = i.notes || '';
  }

  // ---------- שלד מקומי ----------
  function split(total, parts) { // parts: [[name, weight], ...] -> דקות שלמות שסכומן total
    var w = parts.reduce(function (a, p) { return a + p[1]; }, 0), out = [], used = 0;
    parts.forEach(function (p, i) { var m = i === parts.length - 1 ? total - used : Math.max(2, Math.round(total * p[1] / w)); used += m; out.push([p[0], m, p[2]]); });
    return out;
  }
  function stepsFor(i, n, last) {
    var t = i.topic || 'o tema', adult = i.aud === 'adults' || i.aud === 'students', young = i.aud === 'gan';
    var P = {
      know: [['Abertura', 1, adult ? 'Uma pergunta sobre a experiência dos participantes com: ' + t + '. Onde já se depararam com isso? As respostas são anotadas no quadro.' : 'Abertura que desperte a curiosidade: uma imagem, um objeto ou uma pergunta surpreendente sobre: ' + t + '.'],
             ['Explicação', 2.2, 'Explicação breve e clara: ' + t + ', com um exemplo completo. Uma pergunta de verificação depois de cada ideia.'],
             ['Prática', 2.4, adult ? 'Trabalho em duplas sobre um caso real retirado do trabalho e, em seguida, uma apresentação breve.' : 'Exercício em duplas ou em grupos, do mais fácil ao mais difícil. O professor ou a professora circula entre os grupos.'],
             ['Discussão e socialização', 1.2, 'O que descobrimos? Em que erramos e por quê? Que regra podemos formular?'],
             ['Encerramento e verificação', 1, 'Três pontos de resumo e uma pergunta que cada um responde por conta própria (bilhete de saída).']],
      skill: [['Abertura e segurança', 1, 'O que aprendemos hoje e por que é importante na prática. Breve conversa sobre segurança conforme os procedimentos da organização.'],
              ['Demonstração', 1.6, 'O instrutor ou a instrutora mostra: ' + t + ', passo a passo, uma vez em ritmo normal e outra vez devagar, explicando.'],
              ['Prática orientada', 2.4, 'Cada um executa com acompanhamento próximo. Pare e corrija imediatamente.'],
              ['Prática autônoma', 2, 'Treino individual ou em equipe, em uma situação próxima da realidade.'],
              ['Retorno final', 1.3, 'O que aconteceu? Por quê? O que funcionou e o que faremos melhor da próxima vez?'],
              ['Encerramento', 0.7, 'Os pontos importantes e o que será praticado antes da próxima sessão.']],
      soft: [['Abertura', 1, 'Pergunta pessoal: conte uma situação relacionada com «' + t + '» que tenha dado certo ou não.'],
             ['Ideia central', 1.4, 'Um modelo breve e simples (3 ou 4 princípios) com um exemplo.'],
             ['Situação / jogo de papéis', 2.6, 'Em trios: um age, outro responde e o terceiro observa e dá retorno. Os papéis são trocados.'],
             ['Socialização', 1.6, 'O que foi difícil? O que funcionou? O que faria de outra maneira?'],
             ['Encerramento e aplicação', 1, 'Cada participante escreve uma coisa que fará nesta mesma semana.']],
      mix: [['Abertura', 1, young ? 'Roda: uma canção, um objeto misterioso ou uma imagem sobre: ' + t + '.' : 'Uma pergunta que desperte a curiosidade sobre: ' + t + '.'],
            ['Explicação e ilustração', 1.6, young ? 'Uma história ou uma ilustração com objetos reais.' : 'Explicação breve com um exemplo e uma ilustração.'],
            ['Atividade', 2.4, young ? 'Atividade de movimento, de criação ou jogo por estações.' : 'Atividade em grupos: uma tarefa prática breve.'],
            ['Conversa', 1, 'O que fizemos? O que aprendemos? O que mais gostamos?'],
            ['Encerramento', 0.8, young ? 'Uma canção ou uma frase final que todos repetem juntos.' : 'Resumo em três pontos e uma breve verificação do que foi aprendido.']]
    };
    var p = (P[i.kind] || P.know).slice();
    if (n > 1 && last) p[p.length - 1] = ['Encerramento de todo o tema', 1.2, 'Revisão de todas as sessões e, em seguida, uma tarefa breve que avalia o tema inteiro.'];
    if (n > 1 && !last && i.kind !== 'skill') p[0] = [p[0][0], p[0][1], (p[0][2] + ' Sessão' + (n === 1 ? '' : ' em curso') + ' – parte de um percurso de várias sessões.').replace('  ', ' ')];
    return split(i.minutes, p).map(function (x) { return { name: x[0], minutes: x[1], what: x[2] }; });
  }
  function skeleton(i) {
    var t = i.topic || 'o tema', S = [];
    for (var n = 1; n <= i.count; n++) {
      var goals = i.kind === 'skill' ? ['O participante saberá realizar: ' + t + ' na ordem correta', 'O participante identificará os erros frequentes e os corrigirá', 'O participante explicará por que cada passo é importante']
        : i.kind === 'soft' ? ['O participante identificará o que funciona e o que não funciona em: ' + t, 'O participante praticará a habilidade em uma situação simulada', 'O participante escolherá uma ação para colocar em prática']
        : ['O aluno explicará com as próprias palavras: ' + t, 'O aluno dará um exemplo pessoal', 'O aluno resolverá sozinho uma tarefa breve sobre o tema'];
      S.push({ title: i.count > 1 ? 'Sessão ' + n + ' de ' + i.count + ': ' + t : t, goals: goals, check: 'Uma pergunta de resumo que cada um responde por conta própria, ou uma tarefa breve no final.', steps: stepsFor(i, i.count, n === i.count) });
    }
    return { title: 'Plano de aula: ' + t, audience: (AUD[i.aud] || '') + (i.audText ? ' – ' + i.audText : ''), notes: ['Este é um esboço rápido. Clique em «✨ Completar o conteúdo» para obter exemplos, perguntas e exercícios sobre o tema (em hebraico).'], summary: [], sessions: S, skeleton: true, input: i };
  }

  // ---------- תצוגה ----------
  function render(d) {
    cur = d; var i = d.input || input();
    var h = '<div class="ms-doc" id="ms-doc"><h2 class="ms-title">' + esc(d.title) + '</h2>';
    h += '<p class="ms-meta">Público: ' + esc(d.audience || AUD[i.aud]) + ' · Tipo: ' + esc(KIND[i.kind] || '') + ' · ' + i.count + ' ' + (i.count > 1 ? 'sesiones' : 'sessão') + ' de ' + i.minutes + ' minutos</p>';
    d.sessions.forEach(function (s) {
      h += '<section class="ms-ses"><h3>' + esc(s.title) + '</h3>';
      if (s.goals.length) h += '<p class="ms-lbl">Objetivos</p><ul>' + s.goals.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul>';
      h += '<table class="ms-tbl"><thead><tr><th scope="col">Tempo</th><th scope="col">Etapa</th><th scope="col">O que se faz</th></tr></thead><tbody>';
      var t = 0;
      s.steps.forEach(function (x) {
        h += '<tr><td class="ms-time">' + t + '–' + (t + x.minutes) + '<br><small>' + x.minutes + ' min</small></td><td class="ms-step">' + esc(x.name) + '</td><td>' + esc(x.what);
        if (x.questions && x.questions.length) h += '<ul class="ms-q">' + x.questions.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul>';
        if (x.materials) h += '<p class="ms-mat">Materiais: ' + esc(x.materials) + '</p>';
        h += '</td></tr>'; t += x.minutes;
      });
      h += '</tbody></table>';
      if (s.check) h += '<p class="ms-check"><b>Verificação do aprendizado: </b>' + esc(s.check) + '</p>';
      h += '</section>';
    });
    if (d.summary && d.summary.length) h += '<section class="ms-ses ms-sum"><h3>Folha de resumo para os participantes</h3><ul>' + d.summary.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>';
    if (d.notes && d.notes.length) h += '<div class="ms-notes"><b>Notas para quem conduz: </b><ul>' + d.notes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    h += '<p class="ms-foot">Criado de graça em hakelim.com/limudim/maarach-shiur/pt/</p></div>';
    $('ms-out').innerHTML = h; $('ms-res').hidden = false;
    $('ms-ai').hidden = !d.skeleton;
  }

  function claudePrompt(i) {
    return 'Sou ' + (i.aud === 'adults' ? 'instrutor/a deste público: ' : 'professor/a deste público: ') + (AUD[i.aud] || '') + (i.audText ? ' (' + i.audText + ')' : '') + '.\n' +
      'Prepare para mim um plano ' + (i.count > 1 ? 'de ' + i.count + ' sessões, cada uma de ' : 'de aula de ') + i.minutes + ' minutos, sobre o tema: ' + (i.topic || '[tema]') + '.\n' +
      'Tipo de aprendizagem: ' + KIND[i.kind] + '.\n' +
      'Para cada sessão: de 2 a 4 objetivos, uma tabela com horários (abertura, explicação ou demonstração, prática, discussão, encerramento), o que faz quem conduz e o que fazem os participantes, perguntas de discussão e uma verificação do aprendizado no final.\n' +
      'No final: uma folha de resumo de 5 pontos para os participantes.' + (i.notes ? '\nObservações: ' + i.notes : '') + '\nEscreva em português simples.';
  }

  function docHtml() {
    var css = 'body{font-family:Arial,sans-serif;direction:ltr}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:6px;vertical-align:top;text-align:left}h2{color:#1d3557}';
    return '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><style>' + css + '</style></head><body dir="ltr">' + $('ms-doc').innerHTML + '</body></html>';
  }
  function download(name, html) {
    var b = new Blob(['﻿' + html], { type: 'application/msword' }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function templateHtml() {
    var rows = ['Abertura', 'Explicação / demonstração', 'Prática / atividade', 'Discussão e socialização', 'Encerramento e verificação'].map(function (r) { return '<tr><td style="width:15%">&nbsp;</td><td style="width:20%">' + r + '</td><td>&nbsp;<br>&nbsp;<br>&nbsp;</td><td style="width:18%">&nbsp;</td></tr>'; }).join('');
    return '<html><head><meta charset="utf-8"><style>body{font-family:Arial;direction:ltr}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:8px;text-align:left;vertical-align:top}</style></head><body dir="ltr">' +
      '<h2>Modelo de plano de aula</h2><p>Tema: ____________________ &nbsp; Público: ______________ &nbsp; Duração: ______ minutos &nbsp; Data: ________</p>' +
      '<p><b>Objetivos</b> (o participante saberá...):</p><p>1. ________________________________</p><p>2. ________________________________</p><p>3. ________________________________</p>' +
      '<p><b>Materiais e recursos:</b> ________________________________</p>' +
      '<table><tr><th>Tempo</th><th>Etapa</th><th>O que se faz (quem conduz e os participantes)</th><th>Materiais</th></tr>' + rows + '</table>' +
      '<p><b>Verificação do aprendizado:</b> ________________________________</p><p><b>Balanço após a aula:</b> o que funcionou? O que melhorar?</p>' +
      '<p style="color:#777;font-size:11px">Modelo de hakelim.com/limudim/maarach-shiur/pt/ – de graça, sem cadastro</p></body></html>';
  }

  // ---------- תוכן מלא מהשרת ----------
  function fill() {
    if (busy) return; var i = input();
    if (i.topic.length < 3) { $('ms-st').textContent = 'Primeiro digite um tema.'; $('ms-topic').focus(); return; }
    busy = true; $('ms-ai-go').disabled = true; $('ms-go').disabled = true;
    var t0 = Date.now(), tick = setInterval(function () { $('ms-st').textContent = '✨ Redigindo o plano completo... ' + Math.round((Date.now() - t0) / 1000) + ' segundos (normalmente até um minuto e meio)'; }, 1000);
    $('ms-st').textContent = '✨ Redigindo o plano completo...';
    used('ai', { kind: i.kind, aud: i.aud, count: i.count });
    var ctl = window.AbortController ? new AbortController() : null; var to = setTimeout(function () { if (ctl) ctl.abort(); }, 200000);
    fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(i), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.text(); }).then(function (t) {
        var d = JSON.parse(t.trim());
        if (d.error === 'quota') throw new Error('O limite diário foi atingido. O esboço fica aqui e você poderá completá-lo amanhã.');
        if (d.error || !d.sessions || !d.sessions.length) throw new Error('O servidor está muito ocupado. Tente de novo em um minuto ou copie a solicitação para o Claude.');
        d.input = i; render(d); $('ms-st').textContent = '✓ O plano completo está pronto (em hebraico). Você pode baixá-lo em Word ou imprimi-lo.';
        used('ai_ok', { cached: !!d.cached });
      }).catch(function (e) { $('ms-st').textContent = (e && e.name === 'AbortError') ? 'A solicitação demorou demais. Tente de novo.' : (e && e.message && /[áéíóú]/.test(e.message) ? e.message : 'Ocorreu um problema. Tente de novo em um minuto.'); })
      .then(function () { clearInterval(tick); clearTimeout(to); busy = false; $('ms-ai-go').disabled = false; $('ms-go').disabled = false; });
  }

  function loadEx(k, scroll) {
    var go = function () {
      var d = EX && EX[k]; if (!d) return;
      d = JSON.parse(JSON.stringify(d)); setInput(d.input); render(d);
      [].forEach.call(document.querySelectorAll('.ms-chip'), function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-ex') === k ? 'true' : 'false'); });
      $('ms-st').textContent = 'Este é um exemplo completo (em hebraico). Troque o tema e clique em «Criar o plano».';
      if (scroll) $('ms-res').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (EX) go(); else fetch('/assets/limudim-maarach-ex-es.json?v=1').then(function (r) { return r.json(); }).then(function (j) { EX = j; go(); }).catch(function () {});
  }

  function init() {
    if (!$('ms-form')) return;
    $('ms-form').addEventListener('submit', function (e) {
      e.preventDefault(); var i = input();
      if (i.topic.length < 3) { $('ms-st').textContent = 'Digite um tema para a aula.'; $('ms-topic').focus(); return; }
      render(skeleton(i)); $('ms-st').textContent = 'O esboço está pronto. Quer o conteúdo completo (em hebraico)? «✨ Completar o conteúdo».';
      used('build', { kind: i.kind, aud: i.aud, count: i.count, min: i.minutes });
      [].forEach.call(document.querySelectorAll('.ms-chip'), function (c) { c.setAttribute('aria-pressed', 'false'); });
      $('ms-res').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('ms-ai-go').addEventListener('click', fill);
    $('ms-word').addEventListener('click', function () { download('Plano de aula.doc', docHtml()); used('word'); });
    $('ms-print').addEventListener('click', function () { used('print'); window.print(); });
    $('ms-tpl').addEventListener('click', function () { download('Modelo de plano de aula.doc', templateHtml()); used('template'); });
    $('ms-claude').addEventListener('click', function () {
      var t = claudePrompt(input()), b = this;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = '✓ Copiado – cole no Claude'; }, function () { window.prompt('Para copiar:', t); });
      used('claude');
    });
    [].forEach.call(document.querySelectorAll('.ms-chip'), function (c) { c.addEventListener('click', function () { loadEx(c.getAttribute('data-ex'), true); used('example', { ex: c.getAttribute('data-ex') }); }); });
    var q = (location.search.match(/[?&]ex=([a-z]+)/) || [])[1];
    loadEx(q || 'shvarim', !!q);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
