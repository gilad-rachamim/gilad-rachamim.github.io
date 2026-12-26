/* חידון קטן על ספר המקבים א': משוב מיידי, בלי הרשמה */
(function () {
  var Q = [
    ['¿Qué cohén inició la rebelión en Modiín?', ['Matatías', 'Yehudá', 'Shimón'], 0],
    ['¿Quién era apodado «el Macabeo» y dirigió el ejército después de Matatías?', ['Yonatán', 'Yehudá', 'Elazar'], 1],
    ['¿En qué fecha hebrea se inauguró de nuevo el altar?', ['25 de Kislev', '15 de Shevat', '14 de Adar'], 0],
    ['Según el libro, ¿cuántos días duró la inauguración del altar?', ['Siete días', 'Ocho días', 'Diez días'], 1],
    ['¿Con qué potencia hace una alianza Yehudá en el capítulo 8?', ['Egipto', 'Roma', 'Babilonia'], 1],
    ['¿Quién murió debajo de un elefante en la batalla de Bet Zejariá?', ['Elazar, hermano de Yehudá', 'Matatías', 'Shimón'], 0],
    ['¿Quién llegó a ser sumo sacerdote y líder después de Yonatán y obtuvo la exención de impuestos?', ['Shimón', 'Yojanán', 'Yehonatán'], 0],
    ['¿El primer libro de los Macabeos forma parte del Tanaj?', ['Sí, en los Profetas', 'No, es un libro extrabíblico', 'Sí, en los Escritos (Ketuvim)'], 1]
  ];
  var box = document.getElementById('mk-quiz'); if (!box) return;
  var score = 0, i = 0, done = false;
  function show() {
    if (i >= Q.length) {
      box.innerHTML = '<p class="cg-st"><b>Usted terminó: ' + score + ' de ' + Q.length + '.</b> ' + (score >= 6 ? '¡Muy bien, usted conoce la historia!' : 'Puede volver a leer los capítulos de arriba e intentarlo otra vez.') + '</p><button type="button" class="btn btn-gold" id="mk-again">Empezar de nuevo</button>';
      document.getElementById('mk-again').onclick = function () { i = 0; score = 0; show(); };
      if (!done && window.toolUsed) { try { window.toolUsed('chanuka_mekabim', { score: score }); } catch (e) {} }
      done = true; return;
    }
    var q = Q[i];
    box.innerHTML = '<p class="cg-st">Pregunta ' + (i + 1) + ' de ' + Q.length + '</p><p><b>' + q[0] + '</b></p><div class="cg-bar" id="mk-opts"></div><p class="cg-st" id="mk-fb" aria-live="polite"></p>';
    var o = document.getElementById('mk-opts');
    q[1].forEach(function (t, k) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-line'; b.textContent = t;
      b.onclick = function () {
        if (o.getAttribute('data-d')) return; o.setAttribute('data-d', 1);
        var ok = k === q[2]; if (ok) score++;
        document.getElementById('mk-fb').innerHTML = (ok ? '¡Correcto! ' : 'Casi. La respuesta es: ' + q[1][q[2]] + '. ') + '<button type="button" class="btn btn-gold" id="mk-next">Siguiente</button>';
        document.getElementById('mk-next').onclick = function () { i++; show(); };
      };
      o.appendChild(b);
    });
  }
  show();
})();
