// מחולל מערך שיעור – /limudim/maarach-shiur/
// 1) שלד מיידי בדפדפן (בלי רשת): חלוקת זמנים, מטרות, שלבים לפי קהל וסוג למידה.
// 2) "למלא תוכן מלא" – השרת limudim-poter (/maarach) כותב תוכן אמיתי.
// 3) דוגמאות מלאות מוכנות (assets/limudim-maarach-ex.json), ?ex=<מפתח> פותח דוגמה.
(function () {
  'use strict';
  var API = 'https://limudim-poter.gilad4049.workers.dev/maarach';
  var $ = function (id) { return document.getElementById(id); };
  var AUD = { adults: 'Adultos / equipo profesional', kids: 'Alumnos de primaria', teens: 'Secundaria y preparatoria', gan: 'Preescolar y primera infancia', students: 'Estudiantes universitarios' };
  var KIND = { know: 'Conocimiento y comprensión', skill: 'Habilidad práctica', soft: 'Habilidades blandas', mix: 'Combinado' };
  var EX = null, cur = null, busy = false;

  function used(how, x) { try { if (window.toolUsed) { var d = { how: how }; for (var k in x || {}) d[k] = x[k]; window.toolUsed('maarach_shiur', d); } } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function input() {
    return {
      topic: $('ms-topic').value.trim(), aud: $('ms-aud').value, audText: $('ms-audtext').value.trim(),
      kind: $('ms-kind').value, minutes: +$('ms-min').value || 45, count: +$('ms-count').value || 1, notes: $('ms-notes').value.trim()
    };
  }
  function setInput(i) {
    $('ms-topic').value = i.topic || ''; $('ms-aud').value = i.aud || 'kids'; $('ms-audtext').value = i.audText || '';
    $('ms-kind').value = i.kind || 'know'; $('ms-min').value = String(i.minutes || 45); $('ms-count').value = String(i.count || 1);
    $('ms-notes').value = i.notes || '';
  }

  // ---------- שלד מקומי ----------
  function split(total, parts) { // parts: [[name, weight], ...] -> דקות שלמות שסכומן total
    var w = parts.reduce(function (a, p) { return a + p[1]; }, 0), out = [], used = 0;
    parts.forEach(function (p, i) { var m = i === parts.length - 1 ? total - used : Math.max(2, Math.round(total * p[1] / w)); used += m; out.push([p[0], m, p[2]]); });
    return out;
  }
  function stepsFor(i, n, last) {
    var t = i.topic || 'el tema', adult = i.aud === 'adults' || i.aud === 'students', young = i.aud === 'gan';
    var P = {
      know: [['Apertura', 1, adult ? 'Una pregunta sobre la experiencia de los participantes con: ' + t + '. ¿Dónde se han encontrado con esto? Se anotan las respuestas en el pizarrón.' : 'Apertura que despierte la curiosidad: una imagen, un objeto o una pregunta sorprendente sobre: ' + t + '.'],
             ['Explicación', 2.2, 'Explicación breve y clara: ' + t + ', con un ejemplo completo. Una pregunta de verificación después de cada idea.'],
             ['Práctica', 2.4, adult ? 'Trabajo en parejas sobre un caso real tomado del trabajo y luego una presentación breve.' : 'Ejercicio en parejas o en grupos, de lo más fácil a lo más difícil. El o la docente circula entre los grupos.'],
             ['Discusión y puesta en común', 1.2, '¿Qué descubrimos? ¿En qué nos equivocamos y por qué? ¿Qué regla podemos formular?'],
             ['Cierre y verificación', 1, 'Tres puntos de resumen y una pregunta que cada uno responde por su cuenta (boleto de salida).']],
      skill: [['Apertura y seguridad', 1, 'Qué aprendemos hoy y por qué es importante en la práctica. Breve charla de seguridad según los procedimientos de la organización.'],
              ['Demostración', 1.6, 'El instructor o la instructora muestra: ' + t + ', paso a paso, una vez a ritmo normal y otra vez despacio, explicando.'],
              ['Práctica guiada', 2.4, 'Cada uno lo ejecuta con acompañamiento cercano. Se detiene y se corrige de inmediato.'],
              ['Práctica autónoma', 2, 'Entrenamiento individual o en equipo, en una situación cercana a la realidad.'],
              ['Retroalimentación final', 1.3, '¿Qué pasó? ¿Por qué? ¿Qué funcionó y qué haremos mejor la próxima vez?'],
              ['Cierre', 0.7, 'Los puntos importantes y qué se va a practicar antes de la próxima sesión.']],
      soft: [['Apertura', 1, 'Pregunta personal: cuente una situación relacionada con «' + t + '» que le haya salido bien o no.'],
             ['Idea central', 1.4, 'Un modelo breve y sencillo (3 o 4 principios) con un ejemplo.'],
             ['Situación / juego de roles', 2.6, 'En tríos: uno actúa, otro responde y el tercero observa y da retroalimentación. Se intercambian los roles.'],
             ['Puesta en común', 1.6, '¿Qué fue difícil? ¿Qué funcionó? ¿Qué haría de otra manera?'],
             ['Cierre y aplicación', 1, 'Cada participante escribe una cosa que hará esta misma semana.']],
      mix: [['Apertura', 1, young ? 'Reunión en círculo: una canción, un objeto misterioso o una imagen sobre: ' + t + '.' : 'Una pregunta que despierte la curiosidad sobre: ' + t + '.'],
            ['Explicación e ilustración', 1.6, young ? 'Un cuento o una ilustración con objetos reales.' : 'Explicación breve con un ejemplo y una ilustración.'],
            ['Actividad', 2.4, young ? 'Actividad de movimiento, de creación o juego por estaciones.' : 'Actividad en grupos: una tarea práctica breve.'],
            ['Conversación', 1, '¿Qué hicimos? ¿Qué aprendimos? ¿Qué nos gustó más?'],
            ['Cierre', 0.8, young ? 'Una canción o una frase final que todos repiten juntos.' : 'Resumen en tres puntos y una breve verificación de lo aprendido.']]
    };
    var p = (P[i.kind] || P.know).slice();
    if (n > 1 && last) p[p.length - 1] = ['Cierre de todo el tema', 1.2, 'Repaso de todas las sesiones y luego una tarea breve que evalúa el tema completo.'];
    if (n > 1 && !last && i.kind !== 'skill') p[0] = [p[0][0], p[0][1], (p[0][2] + ' Sesión' + (n === 1 ? '' : ' en curso') + ' – parte de un recorrido de varias sesiones.').replace('  ', ' ')];
    return split(i.minutes, p).map(function (x) { return { name: x[0], minutes: x[1], what: x[2] }; });
  }
  function skeleton(i) {
    var t = i.topic || 'el tema', S = [];
    for (var n = 1; n <= i.count; n++) {
      var goals = i.kind === 'skill' ? ['El participante sabrá realizar: ' + t + ' en el orden correcto', 'El participante identificará los errores frecuentes y los corregirá', 'El participante explicará por qué cada paso es importante']
        : i.kind === 'soft' ? ['El participante identificará qué funciona y qué no en: ' + t, 'El participante practicará la habilidad en una situación simulada', 'El participante elegirá una acción para poner en práctica']
        : ['El alumno explicará con sus propias palabras: ' + t, 'El alumno dará un ejemplo personal', 'El alumno resolverá por sí solo una tarea breve sobre el tema'];
      S.push({ title: i.count > 1 ? 'Sesión ' + n + ' de ' + i.count + ': ' + t : t, goals: goals, check: 'Una pregunta de resumen que cada uno responde por su cuenta, o una tarea breve al final.', steps: stepsFor(i, i.count, n === i.count) });
    }
    return { title: 'Plan de clase: ' + t, audience: (AUD[i.aud] || '') + (i.audText ? ' – ' + i.audText : ''), notes: ['Este es un esquema rápido. Haga clic en «✨ Completar el contenido» para obtener ejemplos, preguntas y ejercicios sobre el tema (en hebreo).'], summary: [], sessions: S, skeleton: true, input: i };
  }

  // ---------- תצוגה ----------
  function render(d) {
    cur = d; var i = d.input || input();
    var h = '<div class="ms-doc" id="ms-doc"><h2 class="ms-title">' + esc(d.title) + '</h2>';
    h += '<p class="ms-meta">Público: ' + esc(d.audience || AUD[i.aud]) + ' · Tipo: ' + esc(KIND[i.kind] || '') + ' · ' + i.count + ' ' + (i.count > 1 ? 'sesiones' : 'sesión') + ' de ' + i.minutes + ' minutos</p>';
    d.sessions.forEach(function (s) {
      h += '<section class="ms-ses"><h3>' + esc(s.title) + '</h3>';
      if (s.goals.length) h += '<p class="ms-lbl">Objetivos</p><ul>' + s.goals.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul>';
      h += '<table class="ms-tbl"><thead><tr><th scope="col">Tiempo</th><th scope="col">Etapa</th><th scope="col">Qué se hace</th></tr></thead><tbody>';
      var t = 0;
      s.steps.forEach(function (x) {
        h += '<tr><td class="ms-time">' + t + '–' + (t + x.minutes) + '<br><small>' + x.minutes + ' min</small></td><td class="ms-step">' + esc(x.name) + '</td><td>' + esc(x.what);
        if (x.questions && x.questions.length) h += '<ul class="ms-q">' + x.questions.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul>';
        if (x.materials) h += '<p class="ms-mat">Materiales: ' + esc(x.materials) + '</p>';
        h += '</td></tr>'; t += x.minutes;
      });
      h += '</tbody></table>';
      if (s.check) h += '<p class="ms-check"><b>Verificación de lo aprendido: </b>' + esc(s.check) + '</p>';
      h += '</section>';
    });
    if (d.summary && d.summary.length) h += '<section class="ms-ses ms-sum"><h3>Hoja de resumen para los participantes</h3><ul>' + d.summary.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>';
    if (d.notes && d.notes.length) h += '<div class="ms-notes"><b>Notas para quien dirige: </b><ul>' + d.notes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    h += '<p class="ms-foot">Creado gratis en hakelim.com/limudim/maarach-shiur/es/</p></div>';
    $('ms-out').innerHTML = h; $('ms-res').hidden = false;
    $('ms-ai').hidden = !d.skeleton;
  }

  function claudePrompt(i) {
    return 'Soy ' + (i.aud === 'adults' ? 'instructor/a de este público: ' : 'docente de este público: ') + (AUD[i.aud] || '') + (i.audText ? ' (' + i.audText + ')' : '') + '.\n' +
      'Prepáreme un plan ' + (i.count > 1 ? 'de ' + i.count + ' sesiones, cada una de ' : 'de clase de ') + i.minutes + ' minutos, sobre el tema: ' + (i.topic || '[tema]') + '.\n' +
      'Tipo de aprendizaje: ' + KIND[i.kind] + '.\n' +
      'Para cada sesión: de 2 a 4 objetivos, una tabla con horarios (apertura, explicación o demostración, práctica, discusión, cierre), qué hace quien dirige y qué hacen los participantes, preguntas de discusión y una verificación de lo aprendido al final.\n' +
      'Al final: una hoja de resumen de 5 puntos para los participantes.' + (i.notes ? '\nObservaciones: ' + i.notes : '') + '\nRedacte en español sencillo.';
  }

  function docHtml() {
    var css = 'body{font-family:Arial,sans-serif;direction:ltr}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:6px;vertical-align:top;text-align:left}h2{color:#1d3557}';
    return '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><style>' + css + '</style></head><body dir="ltr">' + $('ms-doc').innerHTML + '</body></html>';
  }
  function download(name, html) {
    var b = new Blob(['﻿' + html], { type: 'application/msword' }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function templateHtml() {
    var rows = ['Apertura', 'Explicación / demostración', 'Práctica / actividad', 'Discusión y puesta en común', 'Cierre y verificación'].map(function (r) { return '<tr><td style="width:15%">&nbsp;</td><td style="width:20%">' + r + '</td><td>&nbsp;<br>&nbsp;<br>&nbsp;</td><td style="width:18%">&nbsp;</td></tr>'; }).join('');
    return '<html><head><meta charset="utf-8"><style>body{font-family:Arial;direction:ltr}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:8px;text-align:left;vertical-align:top}</style></head><body dir="ltr">' +
      '<h2>Plantilla de plan de clase</h2><p>Tema: ____________________ &nbsp; Público: ______________ &nbsp; Duración: ______ minutos &nbsp; Fecha: ________</p>' +
      '<p><b>Objetivos</b> (el participante sabrá...):</p><p>1. ________________________________</p><p>2. ________________________________</p><p>3. ________________________________</p>' +
      '<p><b>Materiales y recursos:</b> ________________________________</p>' +
      '<table><tr><th>Tiempo</th><th>Etapa</th><th>Qué se hace (quien dirige y los participantes)</th><th>Materiales</th></tr>' + rows + '</table>' +
      '<p><b>Verificación de lo aprendido:</b> ________________________________</p><p><b>Balance después de la clase:</b> ¿qué funcionó? ¿Qué mejorar?</p>' +
      '<p style="color:#777;font-size:11px">Plantilla de hakelim.com/limudim/maarach-shiur/es/ – gratis, sin registro</p></body></html>';
  }

  // ---------- תוכן מלא מהשרת ----------
  function fill() {
    if (busy) return; var i = input();
    if (i.topic.length < 3) { $('ms-st').textContent = 'Primero escriba un tema.'; $('ms-topic').focus(); return; }
    busy = true; $('ms-ai-go').disabled = true; $('ms-go').disabled = true;
    var t0 = Date.now(), tick = setInterval(function () { $('ms-st').textContent = '✨ Redactando el plan completo... ' + Math.round((Date.now() - t0) / 1000) + ' segundos (normalmente hasta un minuto y medio)'; }, 1000);
    $('ms-st').textContent = '✨ Redactando el plan completo...';
    used('ai', { kind: i.kind, aud: i.aud, count: i.count });
    var ctl = window.AbortController ? new AbortController() : null; var to = setTimeout(function () { if (ctl) ctl.abort(); }, 200000);
    fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(i), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.text(); }).then(function (t) {
        var d = JSON.parse(t.trim());
        if (d.error === 'quota') throw new Error('Se alcanzó el límite diario. El esquema queda aquí y podrá completarlo mañana.');
        if (d.error || !d.sessions || !d.sessions.length) throw new Error('El servidor está muy ocupado. Inténtelo de nuevo en un minuto o copie la solicitud para Claude.');
        d.input = i; render(d); $('ms-st').textContent = '✓ El plan completo está listo (en hebreo). Puede descargarlo en Word o imprimirlo.';
        used('ai_ok', { cached: !!d.cached });
      }).catch(function (e) { $('ms-st').textContent = (e && e.name === 'AbortError') ? 'La solicitud tardó demasiado. Inténtelo de nuevo.' : (e && e.message && /[áéíóú]/.test(e.message) ? e.message : 'Ocurrió un problema. Inténtelo de nuevo en un minuto.'); })
      .then(function () { clearInterval(tick); clearTimeout(to); busy = false; $('ms-ai-go').disabled = false; $('ms-go').disabled = false; });
  }

  function loadEx(k, scroll) {
    var go = function () {
      var d = EX && EX[k]; if (!d) return;
      d = JSON.parse(JSON.stringify(d)); setInput(d.input); render(d);
      [].forEach.call(document.querySelectorAll('.ms-chip'), function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-ex') === k ? 'true' : 'false'); });
      $('ms-st').textContent = 'Este es un ejemplo completo (en hebreo). Cambie el tema y haga clic en «Crear el plan».';
      if (scroll) $('ms-res').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (EX) go(); else fetch('/assets/limudim-maarach-ex-es.json?v=1').then(function (r) { return r.json(); }).then(function (j) { EX = j; go(); }).catch(function () {});
  }

  function init() {
    if (!$('ms-form')) return;
    $('ms-form').addEventListener('submit', function (e) {
      e.preventDefault(); var i = input();
      if (i.topic.length < 3) { $('ms-st').textContent = 'Escriba un tema para la clase.'; $('ms-topic').focus(); return; }
      render(skeleton(i)); $('ms-st').textContent = 'El esquema está listo. ¿Quiere el contenido completo (en hebreo)? «✨ Completar el contenido».';
      used('build', { kind: i.kind, aud: i.aud, count: i.count, min: i.minutes });
      [].forEach.call(document.querySelectorAll('.ms-chip'), function (c) { c.setAttribute('aria-pressed', 'false'); });
      $('ms-res').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('ms-ai-go').addEventListener('click', fill);
    $('ms-word').addEventListener('click', function () { download('Plan de clase.doc', docHtml()); used('word'); });
    $('ms-print').addEventListener('click', function () { used('print'); window.print(); });
    $('ms-tpl').addEventListener('click', function () { download('Plantilla de plan de clase.doc', templateHtml()); used('template'); });
    $('ms-claude').addEventListener('click', function () {
      var t = claudePrompt(input()), b = this;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = '✓ Copiado – péguelo en Claude'; }, function () { window.prompt('Para copiar:', t); });
      used('claude');
    });
    [].forEach.call(document.querySelectorAll('.ms-chip'), function (c) { c.addEventListener('click', function () { loadEx(c.getAttribute('data-ex'), true); used('example', { ex: c.getAttribute('data-ex') }); }); });
    var q = (location.search.match(/[?&]ex=([a-z]+)/) || [])[1];
    loadEx(q || 'shvarim', !!q);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
