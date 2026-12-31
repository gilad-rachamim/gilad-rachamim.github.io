(function () {
  'use strict';
  var $ = function (r, s) { return r.querySelector(s); };
  var all = function (r, s) { return Array.prototype.slice.call(r.querySelectorAll(s)); };
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

  var BN = ['Kal', 'Nif\'al', 'Pi\'el', 'Hif\'il', 'Hitpa\'el'];
  var VERBS = {
    'Kal': 'lishmor (cuidar) sh-m-r, likhtov (escribir) k-t-v, lilmod (aprender) l-m-d, likpotz (saltar) k-f-tz, le\'ekhol (comer) a-kh-l, lishtot (beber) sh-t-h, liknot (comprar) k-n-h, lakum (levantarse) k-v-m, lashir (cantar) sh-y-r, lashevet (sentarse) y-sh-v, lada\'at (saber) y-d-a, lakachat (tomar) l-k-ch, latet (dar) n-t-n',
    'Nif\'al': 'lehikanes (entrar) k-n-s, lehishaver (romperse) sh-v-r, lehizaher (tener cuidado) z-h-r, leheradem (quedarse dormido) r-d-m, lehipagesh (encontrarse) p-g-sh, lehilachem (pelear) l-ch-m, lehisha\'er (quedarse) sh-a-r',
    'Pi\'el': 'ledaber (hablar) d-b-r, lesaper (contar) s-p-r, leshalem (pagar) sh-l-m, levakesh (pedir) b-k-sh, levashel (cocinar) b-sh-l, lenagen (tocar música) n-g-n, letayel (caminar de excursión) t-y-l',
    'Hif\'il': 'lehargish (sentir) r-g-sh, lehadlik (encender) d-l-k, lehasbir (explicar) s-b-r, lehazmin (invitar) z-m-n, lehavi (traer) b-v-a, lehakhin (preparar) k-v-n, lehagia (llegar) n-g-a, lehakir (conocer a alguien) n-k-r',
    'Hitpa\'el': 'lehitlabesh (vestirse) l-b-sh, lehitpalel (rezar) p-l-l, lehitkasher (conectarse) k-sh-r, lehistakel (mirar) s-k-l, lehishtamesh (usar) sh-m-sh, lehitzta\'er (lamentar) tz-a-r, lehizdaken (envejecer) z-k-n'
  };
  var SHEM = [];
  BN.forEach(function (b) {
    VERBS[b].split(',').forEach(function (s) {
      var p = s.split(' ');
      SHEM.push({ q: p[0], a: b, o: BN, fixed: true, why: 'Binyán ' + b + ', raíz ' + p[1] });
    });
  });
  var Q = function (q, a, others, why) { return { q: q, a: a, o: [a].concat(others), why: why }; };
  var SMI = [
    Q('¿Cómo se vuelve definido "beit sefer" (escuela)?', 'beit ha-sefer (la escuela)', ['ha-beit sefer', 'ha-bayit ha-sefer'], 'El artículo determinado ha- se agrega solo al segundo sustantivo (semijá).'),
    Q('¿Cómo se vuelve definido "mekhonat kvisa" (lavadora)?', 'mejonat ha-kvisah (la lavadora)', ['ha-mejonat kvisah', 'ha-mekhonah kvisa'], 'El artículo determinado ha- se agrega al segundo sustantivo (semijá).'),
    Q('¿Cuál es el plural de "beit sefer" (escuela)?', 'batei sefer (escuelas)', ['batei sfarim', 'beit sfarim'], 'Solo el primer sustantivo (nismaj) pasa a plural.'),
    Q('¿Cuál es el plural de "gan yeladim" (jardín de infantes)?', 'ganei yeladim (jardines de infantes)', ['ganim yeladim', 'gan yaldut'], 'El primer sustantivo, "gan", se convierte en "ganei".'),
    Q('¿Cuál es el plural de "yom huledet" (cumpleaños)?', 'yemei huledet (cumpleaños)', ['yom huladot', 'yamim huledet'], '"Yom" es la palabra que se vuelve plural.'),
    Q('¿Cuál es el plural de "orekh din" (abogado)?', 'orchei din (abogados)', ['orekh dinim', 'orkhim din'], 'El primer sustantivo, "orekh", se convierte en "orkhei".'),
    Q('"Simlah" (vestido) + "Shabat" en forma de estado constructo (smijut):', 'simlat Shabat (vestido de Shabat)', ['simlah Shabat', 'simlah shel shabatit'], 'Una -ah final del primer sustantivo cambia a -at.'),
    Q('"Mishkafayim" (anteojos) + "shemesh" (sol) en forma de estado constructo:', 'mishkefei shemesh (gafas de sol)', ['mishkafayim shemesh', 'mishkafim shemesh'], 'La terminación "-ayim" cambia a "-ei".'),
    Q('¿Cuál es el segundo sustantivo (somej) en "jadar sheinah" (dormitorio)?', 'Dormir', ['cheder (cuarto)', 'No hay somej'], 'El somej es el segundo sustantivo.'),
    Q('¿Cuál es el primer sustantivo (nismaj) en "gag ha-bayit" (el techo de la casa)?', 'gag (techo)', ['Hogar', 'Inicio'], 'El nismaj es el primer sustantivo.'),
    Q('¿Qué tipo de estado constructo es "beito shel ha-nasi" (la casa del presidente)?', 'Doble', ['Regular', 'Separado'], 'Tiene un sufijo posesivo en el primer sustantivo y también "shel".'),
    Q('¿Qué tipo de estado constructo es "ha-bayit shel ha-nasi" (la casa del presidente)?', 'Separado', ['Doble', 'Regular'], 'Dos sustantivos con "shel" y sin sufijo posesivo.'),
    Q('¿Qué frase no se puede separar con "shel"?', 'beit cholim (hospital)', ['beit ha-talmid (la casa del estudiante)', 'kise hamelech (la silla del rey)'], '"Beit cholim" (hospital) es un compuesto fijo.'),
    Q('¿Cómo se vuelve definida la cadena "memale makom sgan nasi" (vicepresidente en funciones)?', 'memale makom sgan ha-nasi', ['ha-memale makom sgan nasi', 'memale ha-makom sgan nasi'], 'Solo la última palabra lleva el artículo determinado.')
  ];
  var FOTO = [
    Q('¿Qué entra en la fotosíntesis?', 'Agua, dióxido de carbono y luz', ['Oxígeno y azúcar', 'Nitrógeno y luz'], 'Los reactivos son agua y dióxido de carbono, y la energía proviene de la luz.'),
    Q('¿Qué sale de ella?', 'Azúcar y oxígeno', ['Dióxido de carbono y agua', 'Nitrógeno'], 'Los productos son glucosa y oxígeno.'),
    Q('¿Dónde ocurre en la célula vegetal?', 'En el cloroplasto', ['En el núcleo', 'En la pared celular'], 'Ahí es donde está la clorofila.'),
    Q('¿De dónde proviene el oxígeno liberado?', 'Del agua', ['Del dióxido de carbono', 'Del suelo'], 'El agua se divide en la fase luminosa.'),
    Q('¿Qué color absorbe apenas la clorofila?', 'Verde', ['Rojo', 'Azul'], 'Por eso las hojas se ven verdes.'),
    Q('¿Qué es el ciclo de Calvin?', 'Fijar carbono en azúcar', ['Dividir el agua', 'Respiración de la planta'], 'Aquí es donde se incorpora el dióxido de carbono.'),
    Q('¿Qué produce la fase luminosa para la siguiente etapa?', 'ATP y NADPH', ['Almidón', 'Nitrógeno'], 'Transportan energía para la fijación de carbono.'),
    Q('¿Qué permiten los estomas?', 'Que entre dióxido de carbono', ['Que entre solo luz', 'Que salga clorofila'], 'Por ellos entra el carbono a la hoja.')
  ];
  var BANK = { shem: SHEM, smichut: SMI, foto: FOTO };

  function quiz(root) {
    var bank = BANK[root.getAttribute('data-g105q')], order, i, ok, done, answered;
    var q = $(root, '[data-q]'), opts = $(root, '[data-opts]'), fb = $(root, '[data-msg]'), score = $(root, '[data-score]');
    function show() {
      if (i >= order.length) { order = shuffle(bank); i = 0; }
      var it = order[i];
      answered = false;
      q.textContent = it.q;
      fb.textContent = '';
      opts.textContent = '';
      (it.fixed ? it.o : shuffle(it.o)).forEach(function (o) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'g73-b'; b.textContent = o;
        b.addEventListener('click', function () {
          if (answered) return;
          answered = true; done++;
          var right = o === it.a;
          if (right) ok++;
          all(opts, 'button').forEach(function (x) { if (x.textContent === it.a) x.setAttribute('data-right', ''); });
          fb.textContent = (right ? '¡Correcto! ' : 'No del todo. La respuesta: ' + it.a + '. ') + it.why;
          score.textContent = 'Con puntos vocálicos: ' + ok + ' de ' + done;
        });
        opts.appendChild(b);
      });
    }
    function reset() { order = shuffle(bank); i = 0; ok = 0; done = 0; score.textContent = ''; show(); }
    $(root, '[data-next]').addEventListener('click', function () { i++; show(); });
    $(root, '[data-reset]').addEventListener('click', reset);
    reset();
  }

  var STAGE = {
    all: ['Agua, dióxido de carbono, luz', 'Cloroplasto', 'La energía lumínica se convierte en energía química en el azúcar.', 'Azúcar, oxígeno'],
    light: ['Agua, luz', 'Membrana tilacoidal', 'El agua se divide, y la energía de la luz se almacena en moléculas transportadoras de energía.', 'Oxígeno, ATP, NADPH'],
    calvin: ['Dióxido de carbono, ATP, NADPH', 'Ciclo de Calvin', 'El carbono se une con ayuda de la enzima RuBisCO, y se forma azúcar.', 'Azúcar']
  };
  function foto(root) {
    var f = ['[data-in]', '[data-where]', '[data-what]', '[data-out]'];
    all(root, '[data-stage]').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = STAGE[b.getAttribute('data-stage')];
        all(root, '[data-stage]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        f.forEach(function (sel, n) { $(root, sel).textContent = s[n]; });
      });
    });
    $(root, '[data-print]').addEventListener('click', function () { window.print(); });
  }

  all(document, '[data-g105q]').forEach(quiz);
  all(document, '[data-g105f]').forEach(foto);
})();
