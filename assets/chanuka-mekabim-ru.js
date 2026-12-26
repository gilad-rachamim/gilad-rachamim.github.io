/* חידון קטן על ספר המקבים א': משוב מיידי, בלי הרשמה */
(function () {
  var Q = [
    ['Как звали коэна, начавшего восстание в Модиине?', ['Матитьягу', 'Йеуда', 'Шимон'], 0],
    ['Кого прозвали «Маккавей» и кто командовал армией после Матитьягу?', ['Йонатан', 'Йеуда', 'Эльазар'], 1],
    ['В какой день по еврейскому календарю заново освятили жертвенник?', ['25 кислева', '15 швата', '14 адара'], 0],
    ['Сколько дней длилось освящение жертвенника согласно книге?', ['Семь дней', 'Восемь дней', 'Десять дней'], 1],
    ['С какой державой Йеуда заключил союз в главе 8?', ['Египет', 'Рим', 'Вавилон'], 1],
    ['Кто погиб под слоном в битве при Бейт-Зехарии?', ['Эльазар, брат Йеуды', 'Матитьягу', 'Шимон'], 0],
    ['Кто стал первосвященником и правителем после Йонатана и добился освобождения от налога?', ['Шимон', 'Йоханан', 'Йонатан'], 0],
    ['Входит ли Первая книга Маккавеев в Танах?', ['Да, в раздел «Пророки»', 'Нет, это внешняя книга', 'Да, в раздел «Писания»'], 1]
  ];
  var box = document.getElementById('mk-quiz'); if (!box) return;
  var score = 0, i = 0, done = false;
  function show() {
    if (i >= Q.length) {
      box.innerHTML = '<p class="cg-st"><b>Вы закончили: ' + score + ' из ' + Q.length + '.</b> ' + (score >= 6 ? 'Молодцы, вы знаете эту историю!' : 'Можно ещё раз прочитать главы выше и попробовать снова.') + '</p><button type="button" class="btn btn-gold" id="mk-again">Ещё раз</button>';
      document.getElementById('mk-again').onclick = function () { i = 0; score = 0; show(); };
      if (!done && window.toolUsed) { try { window.toolUsed('chanuka_mekabim', { score: score }); } catch (e) {} }
      done = true; return;
    }
    var q = Q[i];
    box.innerHTML = '<p class="cg-st">Вопрос ' + (i + 1) + ' из ' + Q.length + '</p><p><b>' + q[0] + '</b></p><div class="cg-bar" id="mk-opts"></div><p class="cg-st" id="mk-fb" aria-live="polite"></p>';
    var o = document.getElementById('mk-opts');
    q[1].forEach(function (t, k) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-line'; b.textContent = t;
      b.onclick = function () {
        if (o.getAttribute('data-d')) return; o.setAttribute('data-d', 1);
        var ok = k === q[2]; if (ok) score++;
        document.getElementById('mk-fb').innerHTML = (ok ? 'Верно! ' : 'Почти. Ответ: ' + q[1][q[2]] + '. ') + '<button type="button" class="btn btn-gold" id="mk-next">Далее</button>';
        document.getElementById('mk-next').onclick = function () { i++; show(); };
      };
      o.appendChild(b);
    });
  }
  show();
})();
