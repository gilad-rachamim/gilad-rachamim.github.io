/* אני לא רובוט: תוכן הצעדים לפי מכשיר ומצב, במקום אחד. משמש את הדף (assets/negishut-robot.js)
   ואת קו הטלפון (tools/phone-worker). כל עובדה כאן נבדקה מול דפי העזרה הרשמיים של גוגל, אפל, hCaptcha ו-Cloudflare
   (ראו הסימון "נבדק לאחרונה" בדף /kelim/negishut/ani-lo-robot/). לא נוגעים בנוסח בלי לבדוק מחדש מול המקור.
   עובד בדפדפן (window.NegishutRobotCore) וב-node (module.exports). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NegishutRobotCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var DEV = {
    win: 'computadora Windows', mac: 'computadora Mac', ios: 'iPhone o iPad', and: 'celular Android'
  };
  var SR = {
    win: 'en su lector de pantalla (NVDA o JAWS)',
    mac: 'en VoiceOver',
    ios: 'en VoiceOver',
    and: 'en TalkBack'
  };
  var MOVE = {
    win: 'Llegue a ella con la tecla Tab y márquela con la barra espaciadora',
    mac: 'Llegue a ella con Tab (o con VO+flecha derecha) y márquela con VO+Espacio',
    ios: 'Deslice hacia la derecha hasta que se anuncie y toque dos veces',
    and: 'Deslice hacia la derecha hasta que se anuncie y toque dos veces'
  };
  var TAP = {
    win: 'pulse Enter o la barra espaciadora',
    mac: 'pulse VO+Espacio',
    ios: 'toque dos veces',
    and: 'toque dos veces'
  };

  var APPLE = {
    ios: 'En iPhone o iPad: Ajustes, su nombre al principio de la lista, Inicio de sesión y seguridad, Verificación automática (Automatic Verification). Está activada de forma predeterminada. Si se desactiva en un dispositivo, también se desactiva en los demás.',
    mac: 'En Mac: menú Apple, Ajustes del Sistema, su nombre, Inicio de sesión y seguridad, Verificación automática (Automatic Verification). Está activada de forma predeterminada. Si se desactiva en un dispositivo, también se desactiva en los demás.'
  };

  function steps(dev, sit) {
    var t = '', list = [];
    if (sit === 'box') {
      t = 'La casilla «No soy un robot»';
      list = [
        'Busque la casilla ' + SR[dev] + ': ' + MOVE[dev] + '.',
        'Márquela: ' + TAP[dev] + '. Si oyó «You are verified» o la casilla está marcada, ha terminado.',
        'Si se abrió un reto: vea los pasos de «reto de imágenes». Cambie la respuesta de la segunda pregunta.',
        'Si el lector de pantalla no entra en los campos, active manualmente su modo de formularios (Google señala que esto ayuda).',
        'Cuando la verificación caduca («Verification expired»), vuelva a marcar la casilla. Es mejor hacer la verificación al final, antes de pulsar enviar.'
      ];
    } else if (sit === 'img') {
      t = 'Reto de imágenes: cambie al reto de audio';
      list = [
        'En el reto, busque un botón con un icono de auriculares; el lector de pantalla lo anuncia como «audio» o «get an audio challenge». ' + (dev === 'win' || dev === 'mac' ? 'Puede pasar de un botón a otro con Tab.' : 'Deslice hacia la derecha hasta que se anuncie.') + ' Selecciónelo.',
        'Pulse Play y escuche los dígitos.',
        'Escriba los dígitos en el campo de texto que sigue al botón. Si el foco no está allí, ' + (dev === 'win' || dev === 'mac' ? 'pulse Tab.' : 'deslice hasta el campo.'),
        'Dentro del campo, pulse R para escuchar de nuevo desde el principio (funciona con teclado). También hay un botón para pedir otro reto de audio.',
        'Pulse Enter o «Verify». Una respuesta incorrecta trae un reto nuevo y una correcta marca la casilla.',
        'Si el audio no suena, puede descargar el archivo con el enlace que aparece en el reto.',
        '¿No hay ningún botón de audio? No insista. Pase a las tres últimas vías: la ayuda de una persona, la línea telefónica de la entidad o la carta lista que está más abajo en la página.'
      ];
    } else if (sit === 'blk') {
      t = 'Aviso de «tráfico inusual» o «consultas automáticas»';
      list = [
        'No es culpa suya. Según Google, el aviso aparece cuando la red parece estar enviando tráfico automático, aunque usted sea una persona de verdad.',
        'Si hay una VPN o un proxy activo, desconéctelo y vuelva a intentarlo.',
        'El aviso es frecuente en redes compartidas (escuela, empresa, instituto). Pruebe otra red, por ejemplo los datos móviles.',
        'Compruebe que el navegador esté actualizado y que JavaScript esté activado.',
        'El aviso suele incluir una verificación, y al resolverla desaparece. Si aparece, vea «reto de imágenes».',
        'Si se repite una y otra vez: puede deberse al proveedor o a un programa malicioso. Pida a un técnico que lo revise o contacte con su proveedor de internet.'
      ];
    } else if (sit === 'hc') {
      t = 'hCaptcha: existe una opción oficial de accesibilidad';
      list = [
        'En lugar del reto de imágenes, los sitios que la han activado ofrecen en el menú del widget la opción «Accessibility Challenge», basada en texto.',
        'Segunda opción: regístrese para accesibilidad en hCaptcha, en su página oficial de accesibilidad (hcaptcha.com/accessibility). Recibirá una cookie cifrada que permite pasar varias veces al día sin reto visual y que se renueva de vez en cuando al iniciar sesión.',
        'El registro se hace en la página de hCaptcha, no en la nuestra, y también puede escribirles a support@hcaptcha.com.'
      ];
    } else if (sit === 'cf') {
      t = 'Cloudflare: «Verificando que es usted humano»';
      list = [
        'Normalmente no hay nada que resolver. Según Cloudflare, el widget (Turnstile) puede ser una casilla, no interactivo o invisible.',
        'Si aparece una casilla, ' + MOVE[dev] + '.',
        'Cloudflare declara que el widget cumple el nivel AA de las WCAG 2.2.',
        'Si se atasca en un sitio concreto, use la carta lista y contacte con el coordinador de accesibilidad de ese sitio.'
      ];
    } else {
      t = 'Arrastrar una pieza, girar una imagen o un reto sin audio';
      list = [
        'No tenemos una forma autónoma de resolver un reto así, y no recomendamos extensiones ni servicios que resuelvan la verificación en su lugar.',
        'Pida a una persona cercana que le ayude solo en el momento de la verificación.',
        'Llame a la línea de atención de la entidad (banco, caja de salud, oficina) y pida completar el trámite por teléfono.',
        'Envíe al coordinador de accesibilidad del sitio la carta lista que está más abajo en la página. Un sitio abierto al público en Israel debe ser accesible y, según Kol Zchut, quien es avisado de un incumplimiento debe corregirlo en 60 días.'
      ];
    }
    var extra = '';
    if (APPLE[dev]) {
      extra = APPLE[dev] + ' Si aun así aparecen verificaciones, compruebe que ha iniciado sesión en su Apple Account y que el dispositivo está actualizado. Puede que el sitio no admita la función.';
    }
    return { title: t, device: DEV[dev], items: list, extra: extra };
  }

  return {
    DEV: DEV,
    DEV_KEYS: ['win', 'mac', 'ios', 'and'],
    SIT_KEYS: ['box', 'img', 'blk', 'hc', 'cf', 'stk'],
    steps: steps
  };
}));
