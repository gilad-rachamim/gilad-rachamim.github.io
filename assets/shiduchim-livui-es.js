// מלווה הקשר (/kelim/shiduchim/livui/): סולם שלבים, יומן פגישות, נוסחים מוכנים ודיווח אנונימי.
// כל היומן נשמר רק בטלפון: 'sh-livui' = { stage, log:[{d,h,n}] }. לשרת נשלח רק סוג אירוע (meet_first / meet_continue / engaged).
(function () {
  'use strict';
  var KEY = 'sh-livui', GAP_DAYS = 5;
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_livui', { how: how }); }

  var STAGES = [
    { k: 'hatzaa', n: 'La propuesta', do: 'Antes de decir que sí: pida referencias a dos o tres personas que lo conozcan de verdad, y pregunte por el carácter, no solo por los datos.',
      qs: ['¿Sobre qué base común es importante para mí que estemos?', '¿Qué sé ya y qué me falta para aceptar una cita?', '¿A quién puedo preguntarle con total franqueza?'],
      bad: 'Decidir solo por una foto y un currículum, o por la cantidad de líneas escritas sobre la persona.', cheer: 'Aquí estoy, un poco más adelante en el camino. Unas buenas referencias ahora evitan muchas penas después.' },
    { k: 'sicha', n: 'Primer contacto', do: 'Una llamada o mensajes cortos: presentarse y fijar una cita, sin intentar decidir nada.',
      qs: ['¿Cómo quiero que me perciban: cálido, directo y sin presión?', '¿Cuáles son las dos preguntas sencillas que voy a hacer?', '¿Cuándo y dónde nos queda bien a los dos vernos?'],
      bad: 'Conversaciones muy largas antes de la cita, que crean expectativas e imaginación en lugar de un conocimiento real.', cheer: 'Basta un contacto breve y cálido. La cita es el lugar de verdad.' },
    { k: 'pgisha1', n: 'Cita 1', do: 'Un lugar agradable y tranquilo, una o dos horas, una conversación ligera con preguntas abiertas. Se escucha más de lo que se habla.',
      qs: ['¿Me resultó agradable estar con esta persona?', '¿Sentí que podía ser yo?', '¿Tengo ganas de saber más?'],
      bad: 'Hacer un interrogatorio, o decidir en los primeros cinco minutos. A veces los nervios nublan la impresión.', cheer: 'Una primera cita es solo un comienzo. Basta con que haya sido agradable.' },
    { k: 'pgisha23', n: 'Citas 2–3', do: 'Se pasa a preguntas más profundas: cómo es un buen hogar, qué importa en el día a día, cómo se enfrentan las dificultades.',
      qs: ['¿Cómo es para nosotros un lindo Shabat?', '¿A qué no renunciaré y en qué soy flexible?', '¿Cómo reacciona esta persona cuando algo sale mal?'],
      bad: 'Evitar un tema importante por miedo a que todo se cancele. Es mejor verificarlo temprano, con delicadeza.', cheer: 'Una franqueza suave hoy construye confianza para años.' },
    { k: 'ramaim', n: 'Seguimos en serio', do: 'Diga en voz alta lo que siente. Consulte a alguien cercano y compruebe que la dirección es realmente común.',
      qs: ['¿Me siento en paz a su lado?', '¿Hay algún tema grande del que todavía no hablamos?', '¿Qué ve desde afuera la persona cercana que me aconseja?'],
      bad: 'Seguir por costumbre o por miedo a herir, sin preguntarse si de verdad es la persona indicada.', cheer: 'Llegar hasta aquí no es poca cosa. Sigan a su ritmo.' },
    { k: 'mishpachot', n: 'Encuentro de las familias', do: 'Organicen un encuentro relajado, preparen quién cuenta qué y sigan conversando también entre ustedes.',
      qs: ['¿Qué es importante para mí que mi familia entienda sobre esta persona?', '¿Cómo cuidamos nuestro vínculo durante esta etapa?', '¿Quién de la familia puede darnos tranquilidad?'],
      bad: 'Convertir el encuentro en un examen de las familias en lugar de una fiesta de la pareja.', cheer: 'Es una etapa emocionante. Respiren hondo y sonrían.' },
    { k: 'erusin', n: 'Compromiso', do: 'Empiezan a preparar la celebración, reparten tareas y reservan tiempo de calidad fuera de los preparativos.',
      qs: ['¿Qué nos importa a los dos en la celebración?', '¿Cómo repartimos los gastos y las tareas?', '¿Cómo mantener la calma cuando sube la presión?'],
      bad: 'Dejar que la organización se trague la relación misma.', cheer: '¡Mazal tov! Qué alegría haber sido una pequeña parte del camino.' },
    { k: 'chatuna', n: 'Boda', do: 'Terminan los preparativos, invitan, reciben las confirmaciones de asistencia y no olviden disfrutar el día.',
      qs: ['¿Qué es lo que sin falta queremos vivir ese día?', '¿Quién nos ayudará el mismo día?', '¿Cómo reservarnos un momento de calma?'],
      bad: 'Ocuparse de los detalles pequeños hasta perderse la alegría.', cheer: 'Hasta la jupá, y después. Aquí estoy, un poco más adelante en el camino.' }
  ];

  var TPL = [
    { t: 'Seguir después de una buena cita', x: 'Hola [nombre], gracias por la cita, lo pasé muy bien. Me gustaría seguir conociéndonos. ¿Cuándo le quedaría bien que nos veamos de nuevo?' },
    { t: 'Terminar con respeto', x: 'Hola [nombre], muchas gracias por el tiempo y por el rato agradable. Después de pensarlo, no siento que haya afinidad entre nosotros y quería decirlo con sinceridad. Le deseo mucho éxito y que encuentre a la persona adecuada.' },
    { t: 'Pedir referencias a un amigo o empleador', x: 'Hola [nombre], en este momento estoy conociendo a [apodo] para un shiduj, y usted conoce a esta persona. ¿Podría hablarme con franqueza sobre su carácter, su manera de ser con la gente y su impresión? Todo quedará entre nosotros, y le agradezco de antemano.' },
    { t: 'Pedir información al shadján', x: 'Hola [nombre del shadján], gracias por la propuesta. Antes de decidir quisiera saber un poco más: su estilo de vida, su carácter y qué busca. ¿Podemos conversar en el momento que le convenga?' },
    { t: 'Agradecer al shadján o al amigo que propuso', x: 'Hola [nombre], quería agradecerle de corazón la propuesta y la atención. Significó mucho para nosotros. Gracias por pensar en nosotros, y que también usted viva grandes alegrías.' }
  ];

  function load() { try { var j = JSON.parse(get(KEY) || 'null'); if (j && j.log) return j; } catch (e) {} return { stage: 'hatzaa', log: [] }; }
  var st = load();
  function save() { set(KEY, JSON.stringify(st)); }
  function copy(text, btn) {
    var old = btn.textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () {
      btn.textContent = 'Copiado ✓'; setTimeout(function () { btn.textContent = old; }, 2500);
    }).catch(function () { window.prompt('Para copiar:', text); });
  }

  // ---------- סולם שלבים ----------
  function stageBtns() {
    var box = $('lv-stages'); box.textContent = '';
    STAGES.forEach(function (s) {
      var b = el('button', '', s.n); b.type = 'button'; b.setAttribute('aria-pressed', s.k === st.stage ? 'true' : 'false');
      b.onclick = function () { st.stage = s.k; save(); stageBtns(); card(); used('stage'); };
      box.appendChild(b);
    });
  }
  function card() {
    var s = STAGES.filter(function (x) { return x.k === st.stage; })[0], c = $('lv-card'); c.textContent = '';
    c.appendChild(el('h3', '', s.n));
    c.appendChild(el('p', '', 'Qué hacer ahora: ' + s.do));
    c.appendChild(el('p', '', '3 preguntas para hacerse:'));
    var ul = el('ul', 'sh-q'); s.qs.forEach(function (q) { ul.appendChild(el('li', '', q)); }); c.appendChild(ul);
    c.appendChild(el('p', '', 'Error común: ' + s.bad));
    c.appendChild(el('p', '', s.cheer));
  }

  // ---------- יומן ----------
  function dayDiff(iso) { var a = new Date(iso + 'T00:00:00'), b = new Date(); b.setHours(0, 0, 0, 0); return Math.round((b - a) / 86400000); }
  function nudge() {
    var n = $('lv-nudge'); n.textContent = ''; n.hidden = true;
    if (!st.log.length) return;
    var last = st.log[0];
    if (last.h === 'No es para mí' || !last.d) return;
    var gap = dayDiff(last.d);
    if (gap >= GAP_DAYS) {
      n.hidden = false;
      n.appendChild(el('b', '', 'Ya pasaron ' + gap + ' días desde la última cita. ¿Seguir o terminar con respeto?'));
      var row = el('div', 'sh-row'); row.style.marginTop = '.6rem';
      [[0, 'Copiar un mensaje para seguir'], [1, 'Copiar un mensaje para terminar con respeto']].forEach(function (p) {
        var b = el('button', 'btn btn-line btn-sm', p[1]); b.type = 'button'; b.onclick = function () { copy(TPL[p[0]].x, b); used('nudge_copy'); }; row.appendChild(b);
      });
      n.appendChild(row);
    }
  }
  function list() {
    var ol = $('lv-list'); ol.textContent = '';
    st.log.forEach(function (e, i) {
      var li = el('li'); li.appendChild(el('b', '', (e.d || '') + (e.h ? ' · ' + e.h : '')));
      li.appendChild(document.createTextNode(e.n || ''));
      var del = el('button', 'sh-link', 'Borrar'); del.type = 'button'; del.onclick = function () { st.log.splice(i, 1); save(); list(); nudge(); };
      li.appendChild(del); ol.appendChild(li);
    });
  }
  var form = $('lv-form');
  form.elements.date.value = new Date().toISOString().slice(0, 10);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = form.elements.date.value, h = form.elements.how.value, n = form.elements.note.value.trim();
    if (!d || (!h && !n)) { $('lv-msg').textContent = 'Elija una fecha y al menos «¿Cómo estuvo?» o unas palabras.'; $('lv-msg').className = 'sh-msg err'; return; }
    st.log.unshift({ d: d, h: h, n: n }); st.log.sort(function (a, b) { return a.d < b.d ? 1 : -1; }); save(); list(); nudge();
    form.elements.note.value = ''; form.elements.how.value = '';
    $('lv-msg').textContent = 'Guardado en su teléfono.'; $('lv-msg').className = 'sh-msg'; used('log');
  });

  // ---------- נוסחים ----------
  var tpl = $('lv-tpl');
  TPL.forEach(function (t) {
    var c = el('div', 'sh-msgcard'); c.style.marginBottom = '.7rem';
    c.appendChild(el('h3', '', t.t)); c.appendChild(el('p', '', t.x));
    var b = el('button', 'btn btn-line btn-sm', 'Copiar'); b.type = 'button'; b.onclick = function () { copy(t.x, b); used('tpl'); };
    c.appendChild(b); tpl.appendChild(c);
  });

  // ---------- דיווח אנונימי ----------
  var reps = document.querySelectorAll('[data-rep]');
  Array.prototype.forEach.call(reps, function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-rep');
      if (window.shEv) window.shEv(t, true);
      $('lv-rep-msg').textContent = '¡Gracias! Se contó sin nombre y sin detalles.';
      if (t === 'engaged') { $('lv-mazal').hidden = false; set('sh-engaged', '1'); $('lv-mazal').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      used('report_' + t);
    });
  });
  if (get('sh-engaged')) $('lv-mazal').hidden = false;

  // ---------- פנייה במייל: משתמשים בקישור המייל שכבר קיים בתחתית האתר ----------
  var m = document.querySelector('footer a[href^="mailto:"]') || document.querySelector('a[href^="mailto:"]');
  if (m) $('lv-mail').href = m.getAttribute('href').split('?')[0] + '?subject=' + encodeURIComponent('Acompañamiento de la relación – Kesher LaChayim');

  stageBtns(); card(); list(); nudge();
})();
