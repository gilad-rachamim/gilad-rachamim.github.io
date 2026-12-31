/* הפותר – שאלות בגרות במתמטיקה עם דרך מלאה ובדיקה (/limudim/poter/)
   השרת: Cloudflare Worker limudim-poter (tools/poter-worker). כאן רק קלט, המתנה ותצוגה. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('pt-app')) return;

  var API = 'https://limudim-poter.gilad4049.workers.dev';
  try { // בדיקה מקומית: ?api=http://127.0.0.1:8899
    var qa = new URLSearchParams(location.search).get('api');
    if (qa && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(qa)) API = qa;
  } catch (_) {}

  var usedOnce = {};
  function used(action) { if (usedOnce[action]) return; usedOnce[action] = 1; if (window.toolUsed) window.toolUsed('poter', { action: action }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (_) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- רמה ----------
  var level = +(store('pt-lv') || 5);
  var lvBtns = document.querySelectorAll('#pt-app .cx-lv button');
  function setLv(n) {
    level = n; store('pt-lv', String(n));
    for (var i = 0; i < lvBtns.length; i++) { var on = +lvBtns[i].getAttribute('data-lv') === n; lvBtns[i].classList.toggle('on', on); lvBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false'); }
  }
  for (var i = 0; i < lvBtns.length; i++) lvBtns[i].addEventListener('click', function () { setLv(+this.getAttribute('data-lv')); });
  setLv(level);

  // ---------- דוגמאות לפי נושא (רק ממלאות את התיבה; שלוש הראשונות כבר נפתרו ונבדקו – מגיעות מהזיכרון מיד) ----------
  var EX = {
    rakevet: [3, 'Um trem saiu da cidade A em direção à cidade B a uma velocidade de 80 km/h. Uma hora depois, um segundo trem saiu da cidade A em direção à cidade B, pelo mesmo trajeto, a uma velocidade de 100 km/h.\na. Quantas horas depois que o segundo trem partir ele alcançará o primeiro trem?\nb. A que distância da cidade A isso acontecerá?\nc. A distância entre a cidade A e a cidade B é 600 km. Qual trem chegará primeiro à cidade B, e com quanto tempo de vantagem sobre o outro?'],
    ahuzim: [3, 'O preço de um produto subiu 20% e depois caiu 20%. Após essas mudanças, o preço é 480 shekels.\na. Qual era o preço original do produto?\nb. Em quanto por cento o preço mudou no total, e em que direção?\nc. Uma quantia foi depositada em um plano de poupança com juros compostos de 3% ao ano. Após quantos anos inteiros a quantia atinge pela primeira vez pelo menos 1,5 vez o valor original?'],
    mashik: [4, 'Dada a função f(x) = x^3 - 3x^2 + 4.\na. Encontre os pontos extremos da função e determine o tipo de cada um, assim como os intervalos de crescimento e de decrescimento.\nb. Encontre o ponto de inflexão da função.\nc. Encontre a equação da tangente ao gráfico da função no ponto de inflexão.\nd. Calcule a área delimitada pelo gráfico da função e pelo eixo x.'],
    shetach: [5, 'Dadas as funções f(x) = e^x e g(x) = e^(-x).\na. Encontre o ponto de interseção dos dois gráficos.\nb. Calcule a área delimitada pelos dois gráficos e pela reta x = 1.'],
    sidra: [4, 'Em uma progressão aritmética, o primeiro termo é 5 e a razão é 3.\na. Encontre o 20º termo da sequência.\nb. Encontre a soma dos primeiros 20 termos.\nc. Quantos termos devem ser somados desde o início da sequência para que a soma seja 440?'],
    hastabrut: [3, 'Uma urna contém 5 bolas vermelhas e 3 bolas azuis. Duas bolas são retiradas uma após a outra, sem reposição.\na. Qual é a probabilidade de que as duas bolas sejam vermelhas?\nb. Qual é a probabilidade de que as bolas sejam de cores diferentes?\nc. Sabe-se que a segunda bola é azul. Qual é a probabilidade de que a primeira bola seja vermelha?'],
    trigo: [4, 'No triângulo ABC, são dados AB = 8 cm, AC = 5 cm e o ângulo BAC igual a 60°.\na. Calcule o comprimento do lado BC.\nb. Calcule a área do triângulo.\nc. Calcule a medida do ângulo ABC.'],
    avoda: [3, 'Dois trabalhadores juntos terminam um serviço em 6 horas. O primeiro trabalhador, sozinho, termina o serviço em 5 horas a menos que o segundo, sozinho.\na. Quantas horas cada trabalhador precisa para terminar o serviço sozinho?\nb. O primeiro trabalhador trabalhou sozinho por 3 horas, e depois o segundo se juntou a ele. Quanto tempo eles trabalharam juntos até terminar?']
  };
  var exBtns = document.querySelectorAll('#pt-app .pt-topics button');
  for (var e = 0; e < exBtns.length; e++) exBtns[e].addEventListener('click', function () {
    var x = EX[this.getAttribute('data-ex')]; if (!x) return;
    setLv(x[0]); $('pt-q').value = x[1]; $('pt-q').focus(); used('example');
  });

  // ---------- צילום ----------
  var image = null; // {mime, data}
  function loadImage(file) {
    if (!file || !/^image\//.test(file.type)) return;
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var max = 1800, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
      var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
      var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      var d = c.toDataURL('image/jpeg', 0.88);
      image = { mime: 'image/jpeg', data: d.split(',')[1] };
      $('pt-imgp').src = d; $('pt-img').hidden = false;
      URL.revokeObjectURL(url); used('photo');
    };
    img.onerror = function () { showErr('Não consegui abrir a imagem. Você pode tentar outra foto ou digitar a pergunta.'); };
    img.src = url;
  }
  $('pt-file').addEventListener('change', function () { loadImage(this.files && this.files[0]); this.value = ''; });
  $('pt-imgx').addEventListener('click', function () { image = null; $('pt-img').hidden = true; $('pt-imgp').removeAttribute('src'); });
  $('pt-q').addEventListener('paste', function (e) {
    var items = (e.clipboardData && e.clipboardData.items) || [];
    for (var j = 0; j < items.length; j++) if (items[j].kind === 'file' && /^image\//.test(items[j].type)) { e.preventDefault(); loadImage(items[j].getAsFile()); return; }
  });

  // ---------- קול ----------
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, listening = false;
  var mic = $('pt-mic'), micNote = $('pt-mic-note');
  if (!SR) { mic.hidden = true; }
  mic.addEventListener('click', function () {
    if (listening) { rec && rec.stop(); return; }
    rec = new SR(); rec.lang = 'pt-BR'; rec.interimResults = false; rec.continuous = true;
    var ta = $('pt-q');
    rec.onresult = function (e) {
      for (var k = e.resultIndex; k < e.results.length; k++) if (e.results[k].isFinal) {
        var t = e.results[k][0].transcript.trim();
        ta.value = (ta.value ? ta.value.replace(/\s+$/, '') + ' ' : '') + t;
      }
    };
    rec.onend = function () { listening = false; mic.setAttribute('aria-pressed', 'false'); mic.textContent = '🎤 Diga em voz alta'; micNote.hidden = true; };
    rec.onerror = function (e) { if (e.error === 'not-allowed') { micNote.hidden = false; micNote.textContent = 'Você precisa permitir o acesso ao microfone no seu navegador.'; } };
    try { rec.start(); } catch (_) { return; }
    listening = true; mic.setAttribute('aria-pressed', 'true'); mic.textContent = '⏹ Parar gravação';
    micNote.hidden = false; micNote.textContent = 'Ouvindo… Diga a pergunta devagar, incluindo todas as partes. Por exemplo: "Dada a função f de x igual a x ao quadrado menos quatro".';
    used('voice');
  });

  // ---------- שליחה ----------
  var timers = [];
  function stage(n) {
    var lis = document.querySelectorAll('#pt-stages li');
    for (var k = 0; k < lis.length; k++) { var s = +lis[k].getAttribute('data-s'); lis[k].className = s < n ? 'done' : s === n ? 'now' : ''; }
    $('pt-stage').textContent = ['Lendo a questão…', 'Resolvendo parte por parte…', 'Substituindo e verificando na calculadora…', 'Um segundo verificador está resolvendo de novo e comparando…', 'Corrigindo e verificando novamente…'][n] || '';
  }
  function busy(on) {
    $('pt-wait').hidden = !on; $('pt-go').disabled = on;
    timers.forEach(clearTimeout); timers = [];
    if (on) {
      stage(0);
      [[5000, 1], [60000, 2], [70000, 3], [170000, 4]].forEach(function (t) { timers.push(setTimeout(function () { stage(t[1]); }, t[0])); });
    }
  }
  function showErr(msg) { var e = $('pt-err'); e.hidden = !msg; e.textContent = msg || ''; }

  $('pt-go').addEventListener('click', function () {
    var text = $('pt-q').value.trim();
    showErr('');
    if (!text && !image) { showErr('Digite uma pergunta, tire uma foto dela ou diga em voz alta.'); $('pt-q').focus(); return; }
    if (listening && rec) rec.stop();
    busy(true); $('pt-out').innerHTML = '';
    used('solve');
    var payload = JSON.stringify({ text: text, image: image, level: level });
    // השרת שולח רווחים בזמן העבודה ("סימן חיים") ואת התשובה בסוף. אם החיבור נקטע – מנסים שוב:
    // השרת ממשיך לפתור גם בלי הדפדפן, והניסיון הבא מקבל את הפתרון מהזיכרון.
    function attempt(n) {
      fetch(API + '/solve', { method: 'POST', headers: (function (h) { try { var c = localStorage.getItem('kelim-partner'); if (c) h['x-kelim-partner'] = c; } catch (e) {} return h; })({ 'content-type': 'application/json' }), body: payload })
        .then(function (r) { return r.text().then(function (t) { var j = {}; try { j = JSON.parse(t.trim() || '{}'); } catch (_) {} return { s: r.status, j: j }; }); })
        .then(function (x) {
          var j = x.j || {};
          if (x.s === 200 && !j.error && !j.parts && j.readable !== false && n < 3) return retry(n); // תשובה ריקה = נקטע באמצע
          busy(false);
          if (x.s === 429 || j.error === 'quota') return showErr('Você atingiu o limite de 12 perguntas de hoje. Pode continuar amanhã. É assim que o serviço continua grátis para todos.' + (document.documentElement.classList.contains('in-app') ? '' : ' Parceiros do projeto: ilimitado, com o código de parceiro acima.'));
          if (x.s !== 200 || j.error) return showErr(j.busy ? 'O resolvedor está ocupado agora, ou a cota gratuita de hoje acabou. Tente novamente em alguns minutos e, se continuar acontecendo, amanhã de manhã.' : 'Algo deu errado. Tente novamente em instantes.');
          render(j);
        })
        .catch(function () { if (n < 3) return retry(n); busy(false); showErr('Sem conexão com o servidor. Verifique sua internet e tente novamente.'); });
    }
    function retry(n) { $('pt-stage').textContent = 'A conexão caiu por um momento – ainda aguardando a solução…'; setTimeout(function () { attempt(n + 1); }, 4000); }
    attempt(0);
  });

  function demo(scroll) {
    showErr(''); used('demo');
    fetch('/assets/limudim-poter-demo.json').then(function (r) { return r.json(); }).then(function (j) { render(j, true, scroll); }).catch(function () { showErr('O exemplo não carregou.'); });
  }
  $('pt-demo').addEventListener('click', function () { demo(true); });
  if (/[?&]demo=1/.test(location.search)) demo(false); // קישור ישיר לדוגמה

  // ---------- תצוגה ----------
  function tex(el, s) {
    if (window.katex) { try { window.katex.render(String(s), el, { throwOnError: false, displayMode: false, output: 'html' }); return; } catch (_) {} }
    el.textContent = s;
  }
  function verdictHtml(v) {
    if (!v) return '';
    if (v.ok) return '<div class="pt-badge ok"><b>✓ Verificado</b><span>Um segundo verificador obteve as mesmas respostas' + (v.passed ? ', e ' + v.passed + ' verificações na calculadora deram certo' : '') + '.</span></div>';
    var why = [];
    if (v.disagree) why.push('O segundo verificador discordou em ' + (v.disagree === 1 ? 'uma parte' : v.disagree + ' partes'));
    if (v.failed) why.push((v.failed === 1 ? 'uma verificação' : v.failed + ' verificações') + ' falhou na calculadora');
    return '<div class="pt-badge warn"><b>⚠️ Vale conferir com seu professor</b><span>' + esc(why.join(', ') || 'Não conseguimos verificar todas as partes') + '. O problema exato está marcado ao lado da parte.</span></div>';
  }

  function render(d, demo, scroll) {
    var out = $('pt-out'); out.innerHTML = '';
    if (!d || d.readable === false) {
      showErr('Não consegui ler a pergunta. ' + (d && d.question_text ? d.question_text : 'Você pode tirar outra foto com boa luz, ou digitá-la.'));
      return;
    }
    var vparts = {}, checks = d.checks || [];
    ((d.verdict && d.verdict.parts) || []).forEach(function (p) { vparts[p.label] = p; });
    var sheet = document.createElement('article'); sheet.className = 'cx-sheet pt-sheet';
    var h = (demo ? '<p class="pt-demo-tag">Exemplo – 35482 Verão 2024, questão 5</p>' : '') + verdictHtml(d.verdict);
    if (d.topic) h += '<p class="pt-topic">' + esc(d.topic) + '</p>';
    h += '<details class="pt-qtext"' + (image ? '' : '') + '><summary>A pergunta como o resolvedor a entendeu</summary><p>' + esc(d.question_text).replace(/\n/g, '<br>') + '</p></details>';
    if ((d.given || []).length) h += '<h3>Dados</h3><ul class="pt-given">' + d.given.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul>';
    sheet.innerHTML = h;

    (d.parts || []).forEach(function (p) {
      var sec = document.createElement('section'); sec.className = 'pt-part';
      var vp = vparts[p.label];
      var mark = vp ? (vp.agree === false ? '<span class="pt-mk warn" title="O segundo verificador discordou">⚠️</span>' : (vp.checks_bad ? '<span class="pt-mk warn">⚠️</span>' : '<span class="pt-mk ok" title="Verificado">✓</span>')) : '';
      sec.innerHTML = '<h3>Parte ' + esc(p.label) + ' ' + mark + '</h3>' + (p.ask ? '<p class="pt-ask">' + esc(p.ask) + '</p>' : '');
      var ol = document.createElement('ol'); ol.className = 'cx-steps';
      (p.steps || []).forEach(function (s) {
        var li = document.createElement('li');
        li.appendChild(document.createTextNode(s.say || ''));
        if (s.math) { var m = document.createElement('div'); m.className = 'pt-math'; m.setAttribute('dir', 'ltr'); tex(m, s.math); li.appendChild(m); }
        ol.appendChild(li);
      });
      sec.appendChild(ol);
      var ans = document.createElement('div'); ans.className = 'cx-ans pt-ans';
      ans.innerHTML = '<span>Resposta:</span> <b dir="auto"></b>'; ans.querySelector('b').textContent = p.answer || '';
      sec.appendChild(ans);
      if (vp && vp.agree === false) {
        var w = document.createElement('p'); w.className = 'pt-dis';
        w.textContent = 'O segundo verificador obteve: ' + (vp.other || '—') + (vp.why ? '. ' + vp.why : '');
        sec.appendChild(w);
      }
      var mine = checks.filter(function (c) { return String(c.part) === String(p.label); });
      if (mine.length) {
        var ul = document.createElement('ul'); ul.className = 'pt-checks';
        mine.forEach(function (c) {
          var li = document.createElement('li');
          li.className = c.pass === true ? 'ok' : c.pass === false ? 'bad' : 'skip';
          li.textContent = (c.pass === true ? '✓ ' : c.pass === false ? '✗ ' : '– ') + (c.what || 'Verificação na calculadora') + (c.pass === false ? ' (não bateu)' : c.skip ? ' (não verificado)' : '');
          ul.appendChild(li);
        });
        var cap = document.createElement('p'); cap.className = 'pt-chcap'; cap.textContent = 'Verificações na calculadora:';
        sec.appendChild(cap); sec.appendChild(ul);
      }
      sheet.appendChild(sec);
    });
    if (d.tip) { var tp = document.createElement('p'); tp.className = 'note pt-tip'; tp.textContent = '💡 ' + d.tip; sheet.appendChild(tp); }
    out.appendChild(sheet);

    var act = document.createElement('div'); act.className = 'btns pt-act';
    act.innerHTML = '<button type="button" class="btn" id="pt-again">Nova pergunta</button><button type="button" class="btn" id="pt-print">Imprimir</button>';
    out.appendChild(act);
    $('pt-again').addEventListener('click', function () { $('pt-q').value = ''; $('pt-imgx').click(); out.innerHTML = ''; $('pt-q').focus(); window.scrollTo({ top: $('pt-in').offsetTop - 20, behavior: 'smooth' }); });
    $('pt-print').addEventListener('click', function () { used('print'); window.print(); });
    if (!demo) {
      var sp = document.createElement('div'); sp.className = 'mx-support no-print';
      sp.innerHTML = '<p>💛 O resolvedor é gratuito e exigiu muitas horas de trabalho para ser construído. Se ele ajudar você, pode ajudar a manter o projeto, mesmo com um valor pequeno.</p><a class="btn btn-line btn-sm" href="/kelim/#litmoch" data-support="1">Apoiar o projeto</a>';
      sp.querySelector('a').addEventListener('click', function () { used('support_click'); });
      out.appendChild(sp);
    }
    if (d.cached) { var cf = document.createElement('p'); cf.className = 'note'; cf.textContent = '⚡ Alguém já fez esta pergunta, então a solução verificada chegou na hora (e não contou para a sua cota).'; out.appendChild(cf); }
    if (typeof d.left === 'number') { var lf = document.createElement('p'); lf.className = 'note'; lf.textContent = 'Perguntas que você ainda tem hoje: ' + d.left + ' questões.'; out.appendChild(lf); }
    if (scroll !== false) sheet.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
})();
