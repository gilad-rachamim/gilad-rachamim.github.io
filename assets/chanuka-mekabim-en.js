/* חידון קטן על ספר המקבים א': משוב מיידי, בלי הרשמה */
(function () {
  var Q = [
    ['Which priest started the revolt in Modiin?', ['Mattathias', 'Judah', 'Simon'], 0],
    ['Who was called "the Maccabee" and commanded the army after Mattathias?', ['Jonathan', 'Judah', 'Eleazar'], 1],
    ['On which Hebrew date was the altar rededicated?', ['25 Kislev', '15 Shevat', '14 Adar'], 0],
    ['How many days did the dedication of the altar last, according to the book?', ['Seven days', 'Eight days', 'Ten days'], 1],
    ['Which power did Judah make a treaty with in chapter 8?', ['Egypt', 'Rome', 'Babylon'], 1],
    ['Who was killed beneath an elephant in the battle of Beit Zechariah?', ['Judah\'s brother Eleazar', 'Mattathias', 'Simon'], 0],
    ['Who became High Priest and ruler after Jonathan and won freedom from the tax?', ['Simon', 'John', 'Jonathan'], 0],
    ['Is 1 Maccabees part of the Tanakh?', ['Yes, in the Prophets', 'No, it is an apocryphal book', 'Yes, in the Writings'], 1]
  ];
  var box = document.getElementById('mk-quiz'); if (!box) return;
  var score = 0, i = 0, done = false;
  function show() {
    if (i >= Q.length) {
      box.innerHTML = '<p class="cg-st"><b>You\'re done: ' + score + ' out of ' + Q.length + '.</b> ' + (score >= 6 ? 'Well done, you know the story!' : 'You can reread the chapters above and try again.') + '</p><button type="button" class="btn btn-gold" id="mk-again">Play again</button>';
      document.getElementById('mk-again').onclick = function () { i = 0; score = 0; show(); };
      if (!done && window.toolUsed) { try { window.toolUsed('chanuka_mekabim', { score: score }); } catch (e) {} }
      done = true; return;
    }
    var q = Q[i];
    box.innerHTML = '<p class="cg-st">Question ' + (i + 1) + ' out of ' + Q.length + '</p><p><b>' + q[0] + '</b></p><div class="cg-bar" id="mk-opts"></div><p class="cg-st" id="mk-fb" aria-live="polite"></p>';
    var o = document.getElementById('mk-opts');
    q[1].forEach(function (t, k) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-line'; b.textContent = t;
      b.onclick = function () {
        if (o.getAttribute('data-d')) return; o.setAttribute('data-d', 1);
        var ok = k === q[2]; if (ok) score++;
        document.getElementById('mk-fb').innerHTML = (ok ? 'Correct! ' : 'Almost. The answer: ' + q[1][q[2]] + '. ') + '<button type="button" class="btn btn-gold" id="mk-next">Next</button>';
        document.getElementById('mk-next').onclick = function () { i++; show(); };
      };
      o.appendChild(b);
    });
  }
  show();
})();
