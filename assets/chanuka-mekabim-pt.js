/* חידון קטן על ספר המקבים א': משוב מיידי, בלי הרשמה */
(function () {
  var Q = [
    ['Que cohen iniciou a revolta em Modiin?', ['Matatias', 'Yehudá', 'Shimon'], 0],
    ['Quem era apelidado «o Macabeu» e dirigiu o exército depois de Matatias?', ['Yehonatan', 'Yehudá', 'Eleazar'], 1],
    ['Em que data hebraica o altar foi reinaugurado?', ['25 de Kislev', '15 de Shevat', '14 de Adar'], 0],
    ['Segundo o livro, quantos dias durou a inauguração do altar?', ['Sete dias', 'Oito dias', 'Dez dias'], 1],
    ['Com que potência Yehudá faz uma aliança no capítulo 8?', ['Egito', 'Roma', 'Babilônia'], 1],
    ['Quem morreu debaixo de um elefante na batalha de Bet Tzacharia?', ['Eleazar, irmão de Yehudá', 'Matatias', 'Shimon'], 0],
    ['Quem se tornou sumo sacerdote e líder depois de Yehonatan e obteve isenção de impostos?', ['Shimon', 'Yochanan', 'Yehonatan'], 0],
    ['O primeiro livro dos Macabeus faz parte do Tanakh?', ['Sim, nos Profetas', 'Não, é um livro extrabíblico', 'Sim, nos Escritos (Ketuvim)'], 1]
  ];
  var box = document.getElementById('mk-quiz'); if (!box) return;
  var score = 0, i = 0, done = false;
  function show() {
    if (i >= Q.length) {
      box.innerHTML = '<p class="cg-st"><b>Você terminou: ' + score + ' de ' + Q.length + '.</b> ' + (score >= 6 ? 'Muito bem, você conhece a história!' : 'Você pode reler os capítulos acima e tentar de novo.') + '</p><button type="button" class="btn btn-gold" id="mk-again">Começar de novo</button>';
      document.getElementById('mk-again').onclick = function () { i = 0; score = 0; show(); };
      if (!done && window.toolUsed) { try { window.toolUsed('chanuka_mekabim', { score: score }); } catch (e) {} }
      done = true; return;
    }
    var q = Q[i];
    box.innerHTML = '<p class="cg-st">Pergunta ' + (i + 1) + ' de ' + Q.length + '</p><p><b>' + q[0] + '</b></p><div class="cg-bar" id="mk-opts"></div><p class="cg-st" id="mk-fb" aria-live="polite"></p>';
    var o = document.getElementById('mk-opts');
    q[1].forEach(function (t, k) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-line'; b.textContent = t;
      b.onclick = function () {
        if (o.getAttribute('data-d')) return; o.setAttribute('data-d', 1);
        var ok = k === q[2]; if (ok) score++;
        document.getElementById('mk-fb').innerHTML = (ok ? 'Correto! ' : 'Quase. A resposta é: ' + q[1][q[2]] + '. ') + '<button type="button" class="btn btn-gold" id="mk-next">Próxima</button>';
        document.getElementById('mk-next').onclick = function () { i++; show(); };
      };
      o.appendChild(b);
    });
  }
  show();
})();
