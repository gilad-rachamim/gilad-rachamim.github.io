/* Emergency-alerts checker: 4 questions, answers stay on the device, output = which settings to check.
   Menu names for iPhone come from support.apple.com/he-il (guide iph7c3d96bab). No promises: always follow the Home Front Command. */
(function () {
  var form = document.getElementById('ch-form'); if (!form) return;
  var out = document.getElementById('ch-out'), list = document.getElementById('ch-list'), head = document.getElementById('ch-head');
  var ans = {};
  [].forEach.call(form.querySelectorAll('.ip-chips'), function (g) {
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-v]'); if (!b) return;
      [].forEach.call(g.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      ans[g.getAttribute('data-q')] = b.getAttribute('data-v');
    });
  });
  function li(t, why) { return '<li><b>' + t + '</b>' + (why ? '<br><span class="ip-why">' + why + '</span>' : '') + '</li>'; }
  document.getElementById('ch-go').addEventListener('click', function () {
    var msg = document.getElementById('ch-msg');
    if (!ans.dev || !ans.app || !ans.quiet || !ans.what) { msg.textContent = 'Falta responder una pregunta. Responda las cuatro preguntas y vuelva a tocar el botón.'; return; }
    msg.textContent = '';
    var h = [], ip = ans.dev === 'ip';
    if (ip) {
      h.push(li('Abra Configuración → Notificaciones y deslice hasta abajo, hasta la sección «Alertas de emergencia»', 'Compruebe que las alertas estén activadas allí. En iPhone vienen activadas de forma predeterminada, pero conviene revisarlo.'));
      if (ans.quiet !== 'no' || ans.what === 'silent')
        h.push(li('Entre en «Alertas de emergencia» y active «Reproducir siempre sonido»', 'Así una alerta de emergencia suena incluso cuando el iPhone está en silencio.'));
      h.push(li('En la misma pantalla, active también «Detección local» si aparece la opción', 'Según Apple, en algunas regiones esto mejora la precisión de parte de las alertas.'));
      if (ans.quiet !== 'no')
        h.push(li('Revise el modo de enfoque (No molestar, Descanso)', 'En Configuración → Enfoque, elija el modo que está activo de noche y vea qué aplicaciones pueden avisarle. Agregue la aplicación de Pikud HaOref.'));
    } else {
      h.push(li('Abra la configuración y busque «alertas de emergencia» en la barra de búsqueda', 'El nombre y la ubicación cambian entre Samsung, Xiaomi, Pixel y otros, por eso la búsqueda es el camino más seguro. Compruebe que las alertas estén activadas.'));
      if (ans.quiet !== 'no' || ans.what === 'silent')
        h.push(li('Revise «No molestar» y el modo Descanso', 'Asegúrese de que la aplicación de Pikud HaOref pueda avisar también en ese modo y de que el volumen de las notificaciones no esté en cero.'));
      h.push(li('Compruebe que el ahorro de batería no cierre la aplicación', 'En los ajustes de batería de la aplicación, elija no restringirla en segundo plano.'));
    }
    if (ans.app === 'no')
      h.push(li('Instale la aplicación oficial de Pikud HaOref', 'Desde el sitio oficial oref.org.il, que tiene un enlace a la tienda correcta. No instale aplicaciones de nombre parecido de otra fuente sin revisar quién está detrás.'));
    else
      h.push(li('Abra la aplicación de Pikud HaOref y revise las zonas de alerta', 'Asegúrese de que su zona esté configurada, que las notificaciones de la aplicación estén permitidas en la configuración del celular y que la aplicación esté actualizada.'));
    if (ans.what === 'none' || ans.what === 'late')
      h.push(li('Revise la señal y el internet en el lugar donde duerme', 'Una alerta por aplicación necesita conexión. Donde la señal es débil, conviene tener también Wi-Fi y un canal adicional: radio, televisión o la sirena de la calle.'));
    h.push(li('No dependa de un solo canal', 'El celular es un canal más, no reemplaza la sirena. Siga siempre las instrucciones de Pikud HaOref.'));
    head.textContent = ip ? 'Qué revisar ahora en iPhone, en orden' : 'Qué revisar ahora en Android, en orden';
    list.innerHTML = h.join('');
    out.hidden = false;
    try { out.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {}
    if (window.toolUsed) window.toolUsed('iphone_hatraot_cherum', { dev: ans.dev, what: ans.what });
  });
})();
