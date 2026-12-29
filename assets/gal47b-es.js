/* גל 47, קבוצה b: ברכה לשנה טובה, החלמה מהירה, ברכה למורה. כל הנוסחים מקוריים.
   [זכר|נקבה|רבים] ו-~x מתחלפים לפי הפנייה שנבחרה. */
(function () {
  'use strict';

  var MACRO = {
    l: 'usted', o: 'usted', sh: 'su', el: 'usted',
    im: 'usted', al: 'usted', a: 'usted', z: '[pueda|pueda|puedan]',
    h: '[sea|sea|sean]', r: '[vea|vea|vean]', y: '[querido|querida|queridos]'
  };
  var ORDER = ['sh', 'el', 'im', 'al', 'l', 'o', 'a', 'z', 'h', 'r', 'y'];
  var IDX = { m: 0, f: 1, p: 2 };

  function fill(text, g) {
    ORDER.forEach(function (k) { text = text.split('~' + k).join(MACRO[k]); });
    return text.replace(/\[([^\]|]*)\|([^\]|]*)\|([^\]|]*)\]/g, function (all, m, f, p) {
      return [m, f, p][IDX[g]];
    });
  }

  /* כל קטגוריה: [מפתח, שם, פנייה ברשימה, נוסחים] */
  var DATA = {
    shana: [
      ['ktzara', 'Cortos', 'm', [
        '¡Feliz y dulce año! Que todo marche bien en su casa, en su corazón y en su camino.',
        'Shaná tová, que [quede inscrito y sellado|quede inscrita y sellada|queden inscritos y sellados] para un buen año, con salud y alegría cada día.',
        'Que sea para [usted|usted|ustedes] un año de luz, serenidad y buenas noticias.',
        '¡Shaná tová! Menos preocupaciones, más sonrisas y mucha ayuda del Cielo.',
        'Ketivá vajatimá tová. Que se cumplan todos sus deseos para bien.',
        'Miel en la manzana, alegría en los rostros y un dulce año para [usted|usted|ustedes].',
        'Un año nuevo, una página en blanco. Que solo se llene de buenas noticias para [usted|usted|ustedes].',
        '¡Feliz Rosh Hashaná! Que solo escuchemos cosas buenas unos de otros.'
      ]],
      ['mishpacha', 'Para la familia', 'p', [
        '¡Shaná tová! Que en su casa suenen las risas, huela a jalá y haya paz entre todos.',
        'Al comenzar el año, les deseo una mesa bien servida, invitados alegres e hijos que crezcan tranquilos.',
        'Que el Santo, bendito sea, proteja a cada miembro del hogar, al salir y al volver.',
        'Shaná tová, que [quede inscrito|quede inscrita|queden inscritos] para un buen año. Que no falten fuerzas para criar, paciencia para escuchar y tiempo para estar juntos.',
        'Que [tenga|tenga|tengan] un año en el que cada fiesta sea en familia y cada Shabat un verdadero descanso.',
        'Les deseamos de corazón un sustento amplio, salud firme y pronto alegrías en casa.',
        'Que este año les dé mil motivos para brindar y agradecer.'
      ]],
      ['horim', 'Para los padres', 'p', [
        'Queridos papá y mamá, shaná tová. Todo lo que sabemos sobre dar lo aprendimos de ustedes: benditos sean.',
        'Que sea para [usted|usted|ustedes] un año de descanso después de tanto esfuerzo, y de alegría junto a todos los hijos y nietos.',
        'Un año bueno y dulce para nuestros padres: salud, larga vida y días hermosos.',
        'Gracias por el año que pasó. Rezamos para que el próximo sea aún más dulce y alegre.',
        'Que la casa donde crecimos siga siendo un lugar cálido al que todos queremos volver.',
        'Que [vea|vea|vean] bendición en todo lo que [emprenda|emprenda|emprendan] y no [le|le|les] falte nada.',
        'Abuelo y abuela, un año dulce como los caramelos que siempre guardan para nosotros.'
      ]],
      ['chaverim', 'Para los amigos', 'm', [
        'Un buen amigo es un regalo. Shaná tová, y sigamos hablando aunque falte el tiempo.',
        'Que el año [le|le|les] abra puertas que ni siquiera [imaginaba|imaginaba|imaginaban] que existían. ¡Shaná tová!',
        '[Le|Le|Les] deseamos de corazón que [encuentre|encuentre|encuentren] tiempo para sí, y no solo para los demás.',
        'Un año de éxito en los estudios, en el trabajo y en todo lo que [se proponga|se proponga|se propongan].',
        'Mañanas tranquilas, buenos vecinos y embotellamientos cortos. ¡Shaná tová!',
        'Gracias por ser alguien con quien se puede contar. Que el año sea tan bueno con [usted|usted|ustedes] como [usted es|usted es|ustedes son] con los demás.',
        '¡Shaná tová! Que celebremos juntos al menos una gran alegría.'
      ]],
      ['avoda', 'Trabajo y clientes', 'p', [
        'A todo el equipo, shaná tová. Sigamos trabajando con respeto, paciencia y buen humor.',
        'Gracias por un año de colaboración. Que sea para [usted|usted|ustedes] un año de crecimiento y prosperidad.',
        'A nuestros queridos clientes: un año bueno y bendecido, y gracias por su confianza.',
        'Que el año traiga nuevas oportunidades, decisiones acertadas y paz interior.',
        'Shaná tová a los colegas: menos reuniones, más logros.',
        'Un año de bendición para la empresa y para la casa, y un buen equilibrio entre ambas.',
        'Ketivá vajatimá tová a [usted y a su|usted y a su|ustedes y a sus] familia, de parte de todos nosotros.'
      ]],
      ['tefila', 'Estilo de oración', 'm', [
        'Que termine el año con sus maldiciones y comience el año con sus bendiciones. Que [quede inscrito|quede inscrita|queden inscritos] para un buen año.',
        'Que sea la voluntad divina renovar para [usted|usted|ustedes] un año bueno y dulce, de principio a fin.',
        '«עִטַּרְתָּ שְׁנַת טוֹבָתֶךָ» (Salmos 65). Que su año quede coronado de todo lo bueno.',
        '«יְבָרֶכְךָ יי וְיִשְׁמְרֶךָ» (Números 6). Bendición y protección para [usted y su|usted y su|ustedes y su] hogar todo el año.',
        'Que se abran para [usted|usted|ustedes] las puertas de la luz, de la bendición y del sustento.',
        'Que su oración sea aceptada y su nombre quede inscrito en el libro de la buena vida y de la paz.',
        'Que todos merezcamos un año de redención, de paz en la tierra y de protección para nuestros soldados.'
      ]]
    ],
    hachlama: [
      ['ktzara', 'Cortos', 'm', [
        '¡Pronta recuperación! Tenemos muchas ganas de volver a [verlo|verla|verlos] en pie.',
        'Refuá shlemá, y pronto. ¡Ánimo!',
        '[Le|Le|Les] enviamos un abrazo y fuerzas. Que esto pase rápido.',
        'Que [se levante|se levante|se levanten] de la cama [descansado|descansada|descansados] y no [vuelva|vuelva|vuelvan] a saber de dolores.',
        'Rezamos por su curación y esperamos buenas noticias.',
        '[Tómese|Tómese|Tómense] tiempo para descansar. Todo lo demás puede esperar.',
        '¡La salud ante todo! Si [necesita|necesita|necesitan] cualquier cosa, mi teléfono está abierto.',
        'Cada día un poco mejor. ¡Refuá shlemá!'
      ]],
      ['chaver', 'Para un amigo o una amiga', 'm', [
        'Me enteré de que no [está|está|están] bien, y me impactó en pleno día. Refuá shlemá.',
        'Sin [usted|usted|ustedes], los descansos son demasiado silenciosos. [Vuelva|Vuelva|Vuelvan] pronto.',
        'No hace falta responder. Solo [sepa|sepa|sepan] que pensamos en [usted|usted|ustedes] y [le|le|les] deseamos una recuperación fácil.',
        'Cuando [se sienta listo|se sienta lista|se sientan listos], iremos con un pastel y todas las novedades que [se perdió|se perdió|se perdieron].',
        'Que sus noches sean tranquilas, sus médicos buenos y la paciencia [lo|la|los] acompañe.',
        '[Descanse|Descanse|Descansen] sin culpa. El mundo se las arreglará unos días sin [usted|usted|ustedes].',
        'Los verdaderos amigos llevan sopa. La mía va en camino, con mis deseos de pronta recuperación.'
      ]],
      ['horim', 'Papá, mamá, abuelos', 'f', [
        'Mamá, usted siempre fue la primera en cuidar a todos. Ahora nos toca a nosotros. Refuá shlemá.',
        'Querido papá, haga caso a los médicos esta vez. Lo necesitamos con buena salud.',
        'Querida abuela, los nietos preguntan cuándo volverá a contar cuentos. Que sea pronto.',
        'Que el cuerpo descanse, que el dolor pase y la sonrisa vuelva al rostro.',
        'Toda la familia reza. Déjenos ocuparnos de la casa, y usted solo recupere fuerzas.',
        'Que [se levante|se levante|se levanten] con salud y [tenga|tenga|tengan] todavía largos años de alegría con todos nosotros.',
        '[Lo|La|Los] queremos mucho. Una curación completa venida del Cielo.'
      ]],
      ['yeled', 'Para los niños', 'm', [
        '[Pequeño héroe|Pequeña heroína|Pequeños héroes], nos contaron que [fue muy valiente|fue muy valiente|fueron muy valientes] con el doctor. ¡Bravo!',
        'La clase [lo|la|los] espera. [Vuelva|Vuelva|Vuelvan] pronto a jugar en el patio.',
        'Una calcomanía, un cuento y una notita de cariño: todo lo necesario para sanar.',
        'Que baje la fiebre, vuelva el apetito y regresen los juegos.',
        'Se vale pedir otra taza de té y otro capítulo. Refuá shlemá, [querido|querida|queridos].',
        '[Le|Le|Les] enviamos mil abrazos. Cuando [esté sano|esté sana|estén sanos], [cuente|cuente|cuenten] si llegaron todos.',
        'Unos días en pijama y luego de vuelta a la bicicleta. ¡Pronta recuperación!'
      ]],
      ['nituach', 'Después de una operación', 'm', [
        'Baruj Hashem, ya quedó atrás. Ahora toca la recuperación, que sea suave y sin contratiempos.',
        'Que cicatricen los puntos, disminuyan los dolores y cada examen traiga buenas noticias.',
        'Un pasito hoy, otro mañana. No hay prisa, lo importante es avanzar.',
        'Que la fisioterapia sea menos dura de lo que dicen y el resultado [lo|la|los] alegre.',
        'Después de esta etapa [le|le|les] espera un verdadero descanso. Que la recuperación sea completa.',
        'Que [lo|la|los] acompañen un equipo dedicado, seres queridos y mucha paciencia.',
        'Que [vuelva|vuelva|vuelvan] a caminar, trabajar y reír como antes, e incluso mejor.'
      ]],
      ['avoda', 'Para un colega', 'm', [
        'Todo el equipo [le|le|les] desea una pronta recuperación. Las tareas quedan con nosotros, no [se preocupe|se preocupe|se preocupen].',
        'Primero la salud. Los correos pueden esperar.',
        '[Se le|Se la|Se les] extraña por las mañanas junto a la máquina de café. Refuá shlemá.',
        'De parte de todos: [descanse|descanse|descansen] bien y [vuelva|vuelva|vuelvan] solo cuando de verdad [se sienta listo|se sienta lista|se sientan listos].',
        'Nos repartimos el trabajo. Usted solo tiene que sanar.',
        'Cálidos deseos de recuperación de parte de todo el departamento.',
        'Esperamos saber pronto que todo está bien. La puerta está abierta y su silla [lo|la|los] espera.'
      ]],
      ['tefila', 'Oraciones y versículos', 'm', [
        'Que Dios [lo|la|los] tenga en misericordia entre los enfermos de Israel y [le|le|les] envíe una curación completa.',
        '«רְפָאֵנִי יי וְאֵרָפֵא, הוֹשִׁיעֵנִי וְאִוָּשֵׁעָה» (Jeremías 17). Amén.',
        '«יי יִסְעָדֶנּוּ עַל עֶרֶשׂ דְּוָי» (Salmos 41). Que Él [lo|la|los] sostenga a toda hora.',
        '«כִּי אַעֲלֶה אֲרֻכָה לָךְ וּמִמַּכּוֹתַיִךְ אֶרְפָּאֵךְ נְאֻם יי» (Jeremías 30).',
        '«וְקוֵֹי יי יַחֲלִיפוּ כֹחַ» (Isaías 40). Que se renueven sus fuerzas.',
        '«יי יִשְׁמָרְךָ מִכָּל רָע, יִשְׁמֹר אֶת נַפְשֶׁךָ» (Salmos 121).',
        '«כִּי אֲנִי יי רֹפְאֶךָ» (Éxodo 15). Curación del alma y del cuerpo.'
      ]]
    ],
    mora: [
      ['sof', 'Fin de año', 'f', [
        'Todo un año abrió la puerta a los niños, y luego su corazón. Gracias y muy felices vacaciones.',
        'El año termina, pero lo que enseñó permanece. Gracias por cada lección.',
        'Vimos llegar a una niña indecisa y salir segura de sí misma. En gran parte es gracias a [usted|usted|ustedes].',
        '[Usted merece|Usted merece|Ustedes merecen] unas vacaciones largas, tranquilas y sin cuadernos que corregir.',
        'Gracias por la paciencia en las mañanas difíciles y la sonrisa en los días buenos.',
        'Que el verano [lo|la|los] llene de fuerzas, para que otra clase tenga la suerte de [conocerlo|conocerla|conocerlos].',
        'Al terminar el año, solo queríamos [decirle|decirle|decirles]: lo vimos, lo notamos y lo valoramos.'
      ]],
      ['ktzara', 'Cortos', 'f', [
        'Gracias por un año con el corazón abierto.',
        'A una buena maestra se le recuerda toda la vida. ¡Gracias!',
        'Nos enseñó a hacer preguntas, no solo a responder.',
        'Gracias por creer en nosotros, incluso cuando era difícil.',
        'Por cada buena palabra dicha en el momento justo: gracias.',
        'Que sus alumnos [le|le|les] den muchas satisfacciones durante largos años.',
        'Gracias a [usted|usted|ustedes], aprender fue un placer.'
      ]],
      ['horim', 'De los padres', 'f', [
        'Como padres, nos cuesta saber lo que pasa en el aula. Pero sí vimos el rostro de nuestra hija al terminar el día. Gracias.',
        '[Le|Le|Les] confiamos lo más preciado que tenemos, y lo cuidó con amor.',
        'Gracias por aquella conversación, que cambió la forma en que vemos a nuestro hijo.',
        '[Usted educa|Usted educa|Ustedes educan], no solo [enseña|enseña|enseñan], y notamos la diferencia.',
        'Por su disponibilidad, su franqueza y su tacto: gracias de todo corazón.',
        'Que [vea|vea|vean] bendición en su trabajo y alegría en su hogar.',
        'Nuestro hijo volvió a casa lleno de curiosidad. No hay regalo más hermoso.'
      ]],
      ['talmid', 'De un alumno', 'f', [
        'Maestra, gracias por explicar otra vez, incluso por tercera vez.',
        'A veces yo no escuchaba. Aun así, no se [rindió|rindió|rindieron]. Gracias.',
        'Sus clases son las que yo contaba en casa.',
        'Gracias por dejarme equivocarme sin sentir vergüenza.',
        'Cuando sea grande, recordaré quién me enseñó a creer en mí.',
        'Perdón por el ruido y gracias por todo lo demás.',
        '[Usted es un maestro que escucha|Usted es una maestra que escucha|Ustedes son maestros que escuchan], y eso fue lo que más me ayudó.'
      ]],
      ['gan', 'En el preescolar', 'f', [
        'Gracias por los cordones atados, las narices limpias y las canciones que aún suenan en casa.',
        'Los recibió llorando en la puerta, y ahora les cuesta despedirse. Seguro hizo algo maravilloso.',
        'A nuestra maestra tan dedicada: manos cálidas, voz serena y ojos que todo lo ven.',
        'Cada dibujo que llegaba a casa hablaba de un lugar seguro y alegre.',
        'Gracias a [usted|usted|ustedes] y a las asistentes por largas jornadas llenas siempre de dulzura.',
        'Con [usted|usted|ustedes] aprendieron a compartir, a esperar su turno y a perdonar. Son bases para toda la vida.',
        'Siga criando generaciones de niños felices, sanos y llenos de fuerza.'
      ]],
      ['prati', 'Rabino o profesor particular', 'm', [
        'Gracias por este estudio sereno, tema tras tema, sin atajos y sin escatimar explicaciones.',
        '«וְהַמַּשְׂכִּלִים יַזְהִרוּ כְּזֹהַר הָרָקִיעַ» (Daniel 12). Dichosa es su porción.',
        'Una clase a la semana y una influencia en todos los días de la semana. Gracias.',
        'Gracias a su paciencia, lo que parecía oscuro quedó claro.',
        '«תֵּן לְחָכָם וְיֶחְכַּם עוֹד» (Proverbios 9). Siga transmitiendo e inspirando.',
        'Gracias por adaptar el estudio al ritmo del alumno, y no al revés.',
        'Que [forme|forme|formen] muchos alumnos, con salud y alegría.'
      ]],
      ['preda', 'Despedida y regreso a clases', 'f', [
        'Una nueva clase [lo|la|los] espera, y todavía no saben la suerte que tienen.',
        'Nos despedimos, pero no olvidamos. Que lo que viene sea hermoso y feliz.',
        'Para el regreso a clases: un grupo atento, padres comprensivos y un año sereno.',
        '[Deja|Deja|Dejan] la escuela, y su huella queda en los pasillos.',
        'Para el nuevo año escolar: fuerza, creatividad y muchas satisfacciones.',
        'Que [tenga|tenga|tengan] éxito en el nuevo camino, como nosotros lo tuvimos a su lado.',
        '«פִּיהָ פָּתְחָה בְחָכְמָה» (Proverbios 31). Gracias por su sabiduría y su enseñanza llena de bondad.'
      ]]
    ]
  };

  var DEF = {
    shana: { style: 'mishpacha', g: 'p', name: 'Familia Cohen', from: 'la familia Levy' },
    hachlama: { style: 'chaver', g: 'm', name: 'David', from: '' },
    mora: { style: 'sof', g: 'f', name: 'Michal', from: 'los padres de Noa' }
  };

  function cat(kind, key) { return DATA[kind].filter(function (c) { return c[0] === key; })[0]; }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

  function opening(kind, name, g) {
    name = clean(name);
    if (!name) return '';
    if (kind === 'mora') return fill('[Querido|Querida|Queridos] ' + name + ',', g);
    return name + ',';
  }

  function compose(kind, o) {
    var list = cat(kind, o.style)[3];
    var i = ((o.i || 0) % list.length + list.length) % list.length;
    var out = [];
    var head = opening(kind, o.name, o.g);
    if (head) out.push(head);
    out.push(fill(list[i], o.g));
    if (clean(o.from)) out.push((kind === 'mora' ? 'Con gratitud, ' : 'Con cariño, ') + clean(o.from));
    return out.join('\n');
  }

  function names(text) {
    return String(text || '').split(/[\n,]+/).map(clean).filter(Boolean).slice(0, 40);
  }

  /* רשימת שמות: ברכה אחרת לכל אחד */
  function many(o, text) {
    return names(text).map(function (n, i) {
      var fam = /^(Familia|familia|Papá y mamá|Mamá y papá|Abuelo y abuela|Abuelos)/.test(n);
      return compose('shana', { style: 'ktzara', g: fam ? 'p' : o.g, name: n, from: o.from, i: i });
    });
  }

  function prayer(name, mother, female) {
    name = clean(name); mother = clean(mother);
    if (!name) return '';
    var who = name + (mother ? (female ? ' hija de ' : ' hijo de ') + mother : '');
    return 'Por favor rece por ' + who + ', para una curación completa entre todos los enfermos de Israel.';
  }

  function classCard(o) {
    var kids = names(o.kids);
    var out = compose('mora', { style: o.style, g: o.g, name: o.name, i: o.i });
    var sign = 'Con cariño, ' + (clean(o.klass) ? 'la clase ' + clean(o.klass) : 'toda la clase');
    return out + '\n' + sign + (kids.length ? ':\n' + kids.join(', ') : '');
  }

  var api = { DATA: DATA, DEF: DEF, fill: fill, compose: compose, many: many, prayer: prayer, classCard: classCard, names: names };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  function wa(t) { return 'https://wa.me/?text=' + encodeURIComponent(t); }
  function copy(t, btn) { if (window.kelimCopy) window.kelimCopy(t, btn, 'Copiado ✓'); else navigator.clipboard.writeText(t); }

  Array.prototype.forEach.call(document.querySelectorAll('[data-g47="shana"],[data-g47="hachlama"],[data-g47="mora"]'), function (root) {
    var kind = root.getAttribute('data-g47');
    var q = function (s) { return root.querySelector('[data-g47-' + s + ']'); };
    var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll('[data-g47-' + s + ']')); };
    var d = DEF[kind];
    var st = { style: d.style, g: d.g, i: 0 };

    function opts() { return { style: st.style, g: st.g, i: st.i, name: q('name').value, from: q('from').value }; }
    function press(attr, val) {
      all(attr).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-g47-' + attr) === val ? 'true' : 'false'); });
    }
    function out(el, text) {
      var box = q(el);
      box.textContent = text;
      var send = q(el + '-wa');
      if (send) send.href = wa(text);
    }
    function render() { press('style', st.style); press('g', st.g); out('out', compose(kind, opts())); extra(); }

    function extra() {
      if (kind === 'hachlama') {
        out('pray', prayer(q('sick').value, q('mother').value, q('female').checked) || 'Escriba el nombre del enfermo');
      } else if (kind === 'mora') {
        var o = opts(); o.kids = q('kids').value; o.klass = q('klass').value;
        out('class', classCard(o));
      }
    }

    function list() {
      var box = q('list');
      box.textContent = '';
      var items = many(opts(), q('names').value);
      if (!items.length) { box.textContent = 'Escriba al menos un nombre.'; return; }
      items.forEach(function (t) {
        var div = document.createElement('div');
        div.setAttribute('data-g47-item', '');
        div.style.cssText = 'border:1px solid #7f96c9;border-radius:12px;padding:8px 10px;margin:8px 0';
        var para = document.createElement('p');
        para.style.cssText = 'margin:0;white-space:pre-line';
        para.setAttribute('data-g47-text', '');
        para.textContent = t;
        var bar = document.createElement('div');
        bar.className = 'g47-btns';
        bar.innerHTML = '<button type="button" class="g47-b" data-g47-copy>Copiar</button><a class="g47-b" target="_blank" rel="noopener">WhatsApp</a>';
        bar.lastChild.href = wa(t);
        div.appendChild(para); div.appendChild(bar); box.appendChild(div);
      });
    }

    root.addEventListener('input', function () { extra(); out('out', compose(kind, opts())); });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g47-style')) {
        st.style = b.getAttribute('data-g47-style'); st.i = 0; if (!st.picked) st.g = cat(kind, st.style)[2]; render();
      } else if (b.hasAttribute('data-g47-g')) { st.g = b.getAttribute('data-g47-g'); st.picked = true; render(); }
      else if (b.hasAttribute('data-g47-next')) { st.i++; render(); }
      else if (b.hasAttribute('data-g47-make')) { list(); }
      else if (b.hasAttribute('data-g47-copy')) {
        var from = b.getAttribute('data-g47-copy');
        var item = b.closest('[data-g47-item]');
        copy(from ? q(from).textContent : item.querySelector('[data-g47-text]').textContent, b);
      }
    });

    /* כפתורים ברשימות שמתחת לכלי */
    Array.prototype.forEach.call(document.querySelectorAll('[data-g47-ready]'), function (item) {
      item.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        if (b.hasAttribute('data-g47-copy')) { copy(item.querySelector('[data-g47-text]').textContent, b); return; }
        var p = item.getAttribute('data-g47-ready').split(':');
        st.style = p[0]; st.i = +p[1]; if (!st.picked) st.g = cat(kind, p[0])[2]; render();
        root.scrollIntoView({ behavior: 'smooth' });
      });
    });
    render();
  });
})();
