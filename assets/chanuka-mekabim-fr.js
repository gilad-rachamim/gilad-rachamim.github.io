/* חידון קטן על ספר המקבים א': משוב מיידי, בלי הרשמה */
(function () {
  var Q = [
    ['Quel Cohen a lancé la révolte à Modiin ?', ['Mattathias', 'Yehouda', 'Shimon'], 0],
    ['Qui était surnommé « le Maccabée » et commandait l’armée après Mattathias ?', ['Yonathan', 'Yehouda', 'Éléazar'], 1],
    ['À quelle date hébraïque l’autel a-t-il été inauguré de nouveau ?', ['25 Kislev', '15 Chevat', '14 Adar'], 0],
    ['Selon le livre, combien de jours a duré l’inauguration de l’autel ?', ['Sept jours', 'Huit jours', 'Dix jours'], 1],
    ['Avec quelle puissance Yehouda conclut-il une alliance au chapitre 8 ?', ['L’Égypte', 'Rome', 'Babylone'], 1],
    ['Qui a été tué sous un éléphant à la bataille de Beth Zekharia ?', ['Éléazar, frère de Yehouda', 'Mattathias', 'Shimon'], 0],
    ['Qui est devenu grand prêtre et dirigeant après Yonathan et a obtenu l’exemption d’impôt ?', ['Shimon', 'Yohanan', 'Yehonathan'], 0],
    ['Le premier livre des Maccabées figure-t-il dans le Tanakh ?', ['Oui, dans les Prophètes', 'Non, c’est un livre extra-biblique', 'Oui, dans les Hagiographes'], 1]
  ];
  var box = document.getElementById('mk-quiz'); if (!box) return;
  var score = 0, i = 0, done = false;
  function show() {
    if (i >= Q.length) {
      box.innerHTML = '<p class="cg-st"><b>Vous avez terminé : ' + score + ' sur ' + Q.length + '.</b> ' + (score >= 6 ? 'Bravo, vous connaissez l’histoire !' : 'Vous pouvez relire les chapitres ci-dessus et réessayer.') + '</p><button type="button" class="btn btn-gold" id="mk-again">Recommencer</button>';
      document.getElementById('mk-again').onclick = function () { i = 0; score = 0; show(); };
      if (!done && window.toolUsed) { try { window.toolUsed('chanuka_mekabim', { score: score }); } catch (e) {} }
      done = true; return;
    }
    var q = Q[i];
    box.innerHTML = '<p class="cg-st">Question ' + (i + 1) + ' sur ' + Q.length + '</p><p><b>' + q[0] + '</b></p><div class="cg-bar" id="mk-opts"></div><p class="cg-st" id="mk-fb" aria-live="polite"></p>';
    var o = document.getElementById('mk-opts');
    q[1].forEach(function (t, k) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-line'; b.textContent = t;
      b.onclick = function () {
        if (o.getAttribute('data-d')) return; o.setAttribute('data-d', 1);
        var ok = k === q[2]; if (ok) score++;
        document.getElementById('mk-fb').innerHTML = (ok ? 'Exact ! ' : 'Presque. La réponse : ' + q[1][q[2]] + '. ') + '<button type="button" class="btn btn-gold" id="mk-next">Suivant</button>';
        document.getElementById('mk-next').onclick = function () { i++; show(); };
      };
      o.appendChild(b);
    });
  }
  show();
})();
