/* גל 112: שלד רפלקציה, מילים רנדומליות, תשובות לאות בארץ עיר */
(function () {
  function q(r, s) { return r.querySelector(s); }
  function copy(text, st) {
    var ok = function () { st.textContent = 'Copiado.'; }, no = function () { st.textContent = 'Copiar no funcionó. Seleccione el texto y cópielo manualmente.'; };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, no); else no();
  }

  function ref(r) {
    var ids = ['what', 'feel', 'learn', 'next'], out = q(r, '[data-out]'), st = q(r, '[data-status]');
    var EX = ['Di una clase de fracciones y, después de quince minutos, el grupo empezó a conversar', 'Me estresé y levanté la voz', 'Hablé solo durante demasiado tiempo, y el ruido era señal de que habían perdido el hilo', 'Dividiré la explicación en dos partes y agregaré un ejercicio en parejas'];
    function end(t) { return /[.!?]$/.test(t) ? t : t + '.'; }
    function make() {
      var v = ids.map(function (i) { return q(r, '#g112-' + i).value.trim(); });
      if (!v[0]) { st.textContent = 'Escriba al menos lo que sucedió.'; return; }
      var kind = q(r, '#g112-kind').value;
      out.value = 'Reflexión: ' + kind + '\n\n' +
        'Descripción\nEl momento en el que decidí enfocarme: ' + end(v[0]) + '\n\n' +
        'Reacción\nEn ese momento: ' + end(v[1] || '(lo que sentí y lo que pensé)') + '\n\n' +
        'Análisis\nMirando hacia atrás, entiendo' + (v[2] ? ': ' + end(v[2]) : ' que... (¿Por qué pasó? ¿Qué me enseña sobre mí mismo?)') + '\n\n' +
        'Próximos pasos\nLa próxima vez: ' + end(v[3] || '(una decisión que puedo llevar a cabo)');
      st.textContent = 'El esquema está listo. Edítelo con sus propias palabras y amplíe el análisis.';
    }
    q(r, '[data-make]').addEventListener('click', make);
    q(r, '[data-example]').addEventListener('click', function () { ids.forEach(function (i, n) { q(r, '#g112-' + i).value = EX[n]; }); make(); });
    q(r, '[data-g112-copy]').addEventListener('click', function () { if (out.value) copy(out.value, st); else st.textContent = 'Primero arme un esquema.'; });
  }

  var W = {
    chai: 'perro,gato,elefante,jirafa,león,tigre,lobo,zorro,oso,mono,tortuga,conejo,caballo,burro,vaca,oveja,cabra,gallo,pato,búho,loro,paloma,águila,pingüino,delfín,ballena,tiburón,cocodrilo,rana,serpiente,mariposa,abeja,hormiga,erizo,ardilla,canguro,cebra,camello',
    chefetz: 'silla,mesa,cama,lámpara,llave,escalera,paraguas,reloj,libro,cuaderno,lápiz,tijeras,martillo,clavo,pincel,toalla,taza,plato,tenedor,cuchara,olla,sartén,bolsa,sombrero,zapato,lentes,globo,pelota,guitarra,tambor,espejo,ventana,puerta,alfombra,almohada,manta,balde,soga',
    ochel: 'pan,pita,arroz,sopa,ensalada,huevo,queso,yogur,pastel,galleta,chocolate,helado,sandía,melón,manzana,plátano,naranja,uvas,fresa,granada,higo,dátil,pepino,tomate,zanahoria,cebolla,maíz,falafel,hummus,tahini,mermelada,miel,pasta,panqueque',
    makom: 'escuela,biblioteca,mercado,almacén,patio de juegos,sinagoga,hospital,estación de tren,aeropuerto,playa,bosque,desierto,montaña,río,lago,cueva,museo,zoológico,piscina,panadería,juguetería,correo,banco,granja,faro,palacio,puente,parque,cocina,altillo',
    miktzoa: 'maestra,médico,enfermera,carpintero,panadero,chef,piloto,conductor de autobús,bombero,policía,granjero,jardinero,pintor,fotógrafo,cantante,ingeniero,arquitecto,electricista,plomero,barbero,costurera,pescador,marinero,veterinario,bibliotecario,cartero,constructor,relojero,farmacéutico,salvavidas',
    peula: 'correr, saltar, nadar, bailar, cantar, dibujar, cocinar, hornear, dormir, despertarse, reírse, llorar, silbar, aplaudir, trepar, gatear, recortar, pegar, lavar, barrer, leer, escribir, tomar una foto, tocar música, pescar, plantar, regar, pelar, inflar, vestirse, empujar, jalar',
    tchuna: 'paciente, valiente, generoso, trabajador, honesto, modesto, feliz, tranquilo, curioso, cuidadoso, organizado, creativo, cortés, leal, sabio, rápido, gentil, responsable, buen oyente, optimista, tímido, terco, gracioso, serio, osado, considerado, agradecido, tranquilo de carácter'
  };
  function words(r) {
    var decks = {}, last = [], list = q(r, '[data-list]'), st = q(r, '[data-status]');
    function pool(c) { return c === 'all' ? Object.keys(W).map(function (k) { return W[k]; }).join(',').split(',') : W[c].split(','); }
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    q(r, '[data-gen]').addEventListener('click', function () {
      var c = q(r, '#g112-cat').value, n = +q(r, '#g112-n').value;
      last = [];
      while (last.length < n) {
        if (!decks[c] || !decks[c].length) decks[c] = shuffle(pool(c).filter(function (w) { return last.indexOf(w) < 0; }));
        last.push(decks[c].pop());
      }
      list.textContent = '';
      last.forEach(function (w) { var li = document.createElement('li'); li.textContent = w; list.appendChild(li); });
      st.textContent = 'Palabras sacadas: ' + last.length + '. Quedan en esta ronda: ' + decks[c].length + '.';
    });
    q(r, '[data-g112-copy]').addEventListener('click', function () { copy([].map.call(list.children, function (li) { return li.textContent; }).join(', '), st); });
    q(r, '[data-g112-print]').addEventListener('click', function () { window.print(); });
  }

  function eretz(r) {
    var box = q(r, '[data-ansbox]'), shown = '';
    new MutationObserver(function () { if (q(r, '[data-letter]').textContent !== shown) box.textContent = ''; }).observe(q(r, '[data-letter]'), { childList: true, characterData: true, subtree: true });
    q(r, '[data-ans]').addEventListener('click', function () {
      var l = q(r, '[data-letter]').textContent.trim();
      shown = l;
      if (l === '?') { box.textContent = 'Primero saque una letra.'; return; }
      box.textContent = 'Cargando...';
      fetch('/kelim/chashiva/eretz-ir/tshuvot/').then(function (x) { return x.text(); }).then(function (t) {
        var row = new DOMParser().parseFromString(t, 'text/html').querySelector('[data-row="' + l + '"]');
        if (!row) throw 0;
        box.innerHTML = row.innerHTML;
      }).catch(function () { box.textContent = 'No pudimos cargarlo. Las respuestas están en la página de respuestas del juego Eretz Ir (categorías).'; });
    });
  }

  function start() {
    [].forEach.call(document.querySelectorAll('[data-g112="ref"]'), ref);
    [].forEach.call(document.querySelectorAll('[data-g112="words"]'), words);
    [].forEach.call(document.querySelectorAll('[data-g5="eretz"]'), eretz);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
