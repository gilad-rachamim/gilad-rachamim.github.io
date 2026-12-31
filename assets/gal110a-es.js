(function () {
  'use strict';
  var root = document.querySelector('[data-g110a]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };

  var count = $('.g110a-count');
  if (count) {
    var now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    var els = root.querySelectorAll('[data-d]');
    for (var i = 0; i < els.length; i++) {
      var a = els[i].getAttribute('data-d').split('-'), diff = Math.round((Date.UTC(+a[0], a[1] - 1, +a[2]) - today) / 864e5);
      if (diff < 0) continue;
      var when = els[i].textContent;
      count.textContent = diff === 0 ? '¡Hoy es Lag BaOmer! (' + when + ')'
        : diff === 1 ? 'Lag BaOmer es mañana (' + when + '). Esta noche es la noche de las fogatas.'
          : 'Tiempo restante: ' + diff + ' días para Lag BaOmer (' + when + '). Las fogatas se encienden la víspera.';
      break;
    }
  }

  var quiz = $('.g110a-quiz');
  if (quiz) {
    // התשובה הראשונה היא הנכונה; הסדר מעורבב בהצגה
    var Q = [
      ['¿En qué fecha hebrea cae Lag BaOmer?', '18 de Iyar', '15 de Iyar', '6 de Siván'],
      ['¿En qué día del conteo del Omer estamos?', 'El trigésimo tercero', 'El trigésimo', 'El cuadragésimo noveno'],
      ['¿De quiénes murieron los estudiantes durante los días del Omer?', 'Rabí Akiva', 'Rabí Meir', 'Hilel el Anciano'],
      ['¿Dónde se celebra la gran hilula de Rabí Shimón bar Yojái?', 'En Meron', 'En Tiberíades', 'En Hebrón'],
      ['Según la Guemará, ¿qué les faltaba a los estudiantes?', 'Respeto mutuo', 'Conocimiento de la Torá', 'Tiempo para estudiar'],
      ['¿Qué juego es costumbre en este día?', 'Arco y flecha', 'sevivon (trompo de Janucá)', 'ra\'ashan (matraca)']
    ];
    var n = 0, score = 0, qt = $('.g110a-qt'), opts = $('.g110a-opts'), res = $('.g110a-res'), next = $('.g110a-next');
    var show = function () {
      var q = Q[n], list = q.slice(1).sort(function () { return Math.random() - 0.5; });
      qt.textContent = (n + 1) + ' de ' + Q.length + ': ' + q[0];
      opts.textContent = ''; res.textContent = ''; next.hidden = true;
      list.forEach(function (t) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'g73-b'; b.textContent = t;
        b.onclick = function () {
          if (!next.hidden) return;
          var good = t === q[1];
          if (good) score++;
          b.classList.add(good ? 'ok' : 'no');
          res.textContent = good ? '¡Correcto!' : 'Nro. La respuesta: ' + q[1];
          if (n === Q.length - 1) res.textContent += ' Terminó: ' + score + ' de ' + Q.length + '.';
          next.textContent = n === Q.length - 1 ? 'Jugar otra vez' : 'Siguiente pregunta';
          next.hidden = false;
        };
        opts.appendChild(b);
      });
    };
    next.onclick = function () { n = (n + 1) % Q.length; if (!n) score = 0; show(); };
    show();
  }

  var cv = $('#g110a-cv');
  if (cv) {
    var G = /*G*/{"U": "M28 6V50M36 14L6 27L36 38", "En el ": "M28 8V46H9M28 8L12 19L28 29", "C": "M28 50V8L9 17", "D": "M26 8L8 48L33 43Z", "Un ": "M30 8V50M30 11H10M30 22H10M30 33H12", "y": "M8 8L20 26L32 8M20 26V50", "Z": "M8 10H32M8 46H32M20 10V46", "C": "M10 6V50M30 6V50M10 16H30M10 28H30M10 40H30", "Tet": "M20 12a16 16 0 1 0 .01 0M9 17L31 39M31 17L9 39", "Y": "M10 10H28V47H35M28 28H13", "Kaf": "M28 8V50M28 28L9 12M28 30L16 20M8 31L28 30", "L": "M13 6V46L32 37", "M": "M6 26L12 12L19 24L25 12L31 20M31 12V50", "N": "M10 26L17 12L29 22M29 8V50", "Sámej": "M20 6V50M8 14H32M8 24H32M8 34H32", "A": "M20 14a14 14 0 1 0 .01 0", "Pe": "M11 14C24 5 35 13 31 27C28 37 20 45 12 50", "N": "M11 8V50M11 22L22 13L25 24L35 17", "K": "M20 10a12 14 0 1 0 .01 0M20 4V52", "Resh": "M29 50V8L10 18L29 28", "S": "M5 12L13 46L20 22L27 46L35 12", "T": "M8 12L32 46M32 12L8 46"}/*/G*/;
    var ORDER = 'ABCDEFGHIJKLMNOPQRSTUV', FINAL = { 'ך': 'Kaf', 'ם': 'M', 'ן': 'N', 'ף': 'Pe', 'ץ': 'N' };
    var COL = { parch: ['#efe0b9', '#3a2410'], white: ['#ffffff', '#000000'], stone: ['#3f3a34', '#f2e9d8'] };
    var inp = $('#g110a-in'), dot = $('#g110a-dot'), bg = $('#g110a-bg'), msg = $('.g110a-msg');
    var words = function () {
      return inp.value.split(/\s+/).map(function (w) {
        return w.split('').map(function (c) { return FINAL[c] || c; }).filter(function (c) { return G[c]; }).join('');
      }).filter(Boolean);
    };
    var draw = function () {
      var W = 1080, pad = 40, ws = words(), sc = ws.join('').length > 40 ? 1.4 : 2.2, cw = 44 * sc, lh = 74 * sc, gap = (dot.checked ? 30 : 34) * sc;
      var lines = [[]], x = 0, max = W - pad * 2;
      ws.forEach(function (w) {
        var need = w.length * cw;
        if (x && x + gap + need > max) { lines.push([]); x = 0; }
        if (x) { lines[lines.length - 1].push(null); x += gap; }
        w.split('').forEach(function (c) {
          if (x + cw > max) { lines.push([]); x = 0; }
          lines[lines.length - 1].push(c); x += cw;
        });
      });
      cv.width = W; cv.height = Math.max(240, Math.ceil(lines.length * lh + pad * 2));
      var g = cv.getContext('2d'), col = COL[bg.value];
      g.fillStyle = col[0]; g.fillRect(0, 0, W, cv.height);
      var top = (cv.height - lines.length * lh) / 2;
      lines.forEach(function (ln, i) {
        var len = ln.reduce(function (s, c) { return s + (c ? cw : gap); }, 0), right = (W + len) / 2;
        ln.forEach(function (c) {
          right -= c ? cw : gap;
          g.save();
          g.translate(right, top + i * lh + 8 * sc);
          g.scale(sc, sc);
          if (c) {
            g.strokeStyle = col[1]; g.lineWidth = 3.5; g.lineCap = 'round'; g.lineJoin = 'round';
            g.translate(2, 0); g.stroke(new Path2D(G[c]));
          } else if (dot.checked) {
            g.fillStyle = col[1]; g.beginPath(); g.arc(gap / sc / 2, 28, 3.5, 0, 7); g.fill();
          }
          g.restore();
        });
      });
      msg.textContent = !ws.length ? 'Escriba letras en hebreo.' : /[^\sא-ת֑-ׇ]/.test(inp.value) ? 'Los caracteres que no son letras hebreas no se muestran.' : '';
    };
    inp.addEventListener('input', draw); dot.addEventListener('change', draw); bg.addEventListener('change', draw);
    $('.g110a-dl').onclick = function () {
      cv.toBlob(function (b) {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(b); a.download = 'ktav-tanachi.png';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      });
    };
    $('.g110a-cp').onclick = function () {
      var t = words().map(function (w) {
        return w.split('').map(function (c) { return String.fromCodePoint(0x10900 + ORDER.indexOf(c)); }).join('');
      }).join(dot.checked ? String.fromCodePoint(0x1091F) : ' ');
      var fail = function () { msg.textContent = 'No se pudo copiar. Descargue la imagen en su lugar.'; };
      if (!navigator.clipboard) return fail();
      navigator.clipboard.writeText(t).then(function () { msg.textContent = 'Copiado. Si ve cuadros, a su dispositivo le falta la fuente.'; }, fail);
    };
    draw();
  }
})();
