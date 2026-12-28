/* אימות זהות לעיוורים באפליקציות: אשף בחירה ומכתב. הכול בדפדפן, שום דבר לא נשלח ולא נשמר. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var out = $('ni-out');
  if (!out) return;

  /* כל פריט כאן נבדק מול דף רשמי של השירות ב-23.11.2026. מה שלא נמצא במקור לא נכתב. */
  var DATA = {
    bank: {
      title: 'Bancos: Hapoalim y Leumi',
      items: [
        '<b>Banco Hapoalim.</b> Según su declaración de accesibilidad, el sitio y la app cumplen la norma israelí 5568 en nivel AA, y el banco recomienda la versión más reciente de NVDA. Actualmente tres operaciones de la app están exentas de accesibilidad: abrir una cuenta, depositar un cheque y escanear el documento de identidad en bit. Alternativas según el banco: apertura de cuenta cuando un representante del banco lo visita en casa (se coordina por el buzón del responsable de accesibilidad), depósito de cheques en los cajeros de la sucursal o ante un representante, y para el documento de identidad en bit: llame al *6428 para coordinar una visita.',
        '<b>Responsable de accesibilidad en Hapoalim.</b> mailbox.negishut@poalim.co.il (respuesta en 2 días hábiles según el banco), teléfono *2407 o 03-6532407. El formato accesible se entrega gratis a las personas con discapacidad.',
        '<b>Banco Leumi.</b> Según la declaración de accesibilidad (actualizada el 30.03.2025), el sitio está adaptado a lectores de pantalla y probado con NVDA y JAWS. El depósito de cheques en la app y la firma gráfica están exentos de accesibilidad. Para firmar: llame al *5522 o al 03-9545522 y un representante le ayuda.',
        '<b>Responsable de accesibilidad en Leumi.</b> Negishut.Leumi@BankLeumi.co.il, para reportes y solicitudes de información en formato accesible.',
        '<b>Lo que no encontramos.</b> Ninguno de los dos bancos detalla en su declaración de accesibilidad una alternativa no visual al código de un solo uso o a la verificación en la app. Si queda bloqueado, envíe al responsable de accesibilidad la carta de abajo y pida una alternativa.'
      ],
      src: [
        ['Declaración de accesibilidad del banco Hapoalim (en hebreo)', 'https://www.bankhapoalim.co.il/he/accessibility'],
        ['Declaración de accesibilidad del banco Leumi (en hebreo)', 'https://www.leumi.co.il/he/Articles/10221']
      ]
    },
    hmo: {
      title: 'Mutuales de salud: Leumit y Maccabi',
      items: [
        '<b>Leumit.</b> El código de ingreso de un solo uso se envía por SMS al celular registrado en Leumit. Escriba el documento de identidad y el celular, y luego el código. Según Leumit, el código vale por un tiempo limitado (no se precisa). Sin celular registrado: llame al *507 o vaya a una sucursal. Quienes no tienen celular registrado pueden por ahora ingresar con contraseña. Soporte: 1-700-550-800 (domingo a jueves de 7:00 a 19:30, viernes y vísperas de fiesta de 7:00 a 12:30). Si el código no llega, Leumit aconseja revisar la señal del celular y la conexión a la red.',
        '<b>Maccabi.</b> Desde el 10.02.2025 ya no se necesita contraseña personal. Se ingresa con el documento de identidad, eligiendo el ingreso con código de un solo uso y luego SMS o mensaje de voz. El código vale 5 minutos. Se puede elegir otro número registrado en Maccabi. En la app también es posible el ingreso rápido con huella digital o reconocimiento facial. La línea de atención «Maccabi sin interrupción» es el *3555 (la página no indica que gestione el código de un solo uso).',
        '<b>Responsable de accesibilidad en Maccabi.</b> negishut@mac.org.il; Maccabi indica que responde en 14 días y pide el nombre completo y el número de documento de identidad. Según Maccabi, los puestos de voz «Maccabi Li» tienen entrada para audífonos para las personas ciegas, la línea telefónica tiene un menú de voz y la app cumple el nivel AA, pero todavía no todas las pantallas y archivos son accesibles. Declaración actualizada el 13.02.2023.',
        '<b>Responsable de accesibilidad en Leumit.</b> Según la declaración de accesibilidad, se contacta mediante el formulario del sitio o el centro de llamadas *507. Allí no figuran datos de contacto directos de un responsable.',
        '<b>Clalit.</b> No encontramos una página oficial adecuada, por eso no escribimos nada aquí sobre ella.'
      ],
      src: [
        ['Leumit: ingreso con código de un solo uso (en hebreo)', 'https://www.leumit.co.il/en/leumit-for-you/otp'],
        ['Leumit: declaración de accesibilidad (en hebreo)', 'https://www.leumit.co.il/en/accessability/regarding-accessability/'],
        ['Maccabi: ingreso con código de un solo uso (en hebreo)', 'https://www.maccabi4u.co.il/31276/digital-services/join_service/'],
        ['Maccabi: declaración de accesibilidad (en hebreo)', 'https://www.maccabi4u.co.il/31276/23554/accessibility/access_services/']
      ]
    },
    gov: {
      title: 'gov.il e identificación nacional',
      items: [
        'Según una guía publicada en gov.il (guía de ingreso al servicio de licencia de conducir deportiva, y no la página de ayuda general), el sistema nacional de identificación ofrece dos formas de ingreso: número de documento de identidad y código corto por SMS, o número de documento de identidad y contraseña permanente elegida al inscribirse. Si recuerda la contraseña, puede ingresar sin esperar ningún mensaje.',
        'Si el código SMS no llega, la página de ingreso tiene un botón de «Ayuda». Abre un formulario: nombre, teléfono, correo y una breve descripción del problema, y luego un representante se comunica con usted.',
        '<b>Lo que no pudimos verificar.</b> La declaración de accesibilidad de gov.il bloqueó nuestra lectura automática y los números de soporte no se verificaron en una página oficial; por eso no aparecen aquí. Si necesita un número, búsquelo en la propia página de ingreso.'
      ],
      src: [
        ['Guía de ingreso en gov.il (PDF, en hebreo)', 'https://www.gov.il/BlobFolder/service/sport_driving_license_renewal_application/he/identification_system_guide.pdf']
      ]
    },
    sms: {
      title: 'Código SMS que no llega o es difícil de escribir',
      items: [
        '<b>En iPhone.</b> Según Apple, cuando llega un código por mensaje, aparece encima del teclado y basta tocarlo para usarlo. Esto funciona solo en «ciertos sitios y apps», que Apple no precisa. Así se evita dictar o escribir el código en voz alta.',
        '<b>En Leumit.</b> Si el código no llega, revise la señal del celular y la conexión a la red; sin número registrado, llame al *507.',
        '<b>En Maccabi.</b> Puede elegir un mensaje de voz en lugar del SMS; el código vale 5 minutos. También puede elegir otro número registrado con ellos.',
        '<b>Identificación nacional.</b> Si el código no llega, el botón de «Ayuda» de la página de ingreso abre un formulario.',
        '<b>En Android.</b> No encontramos un documento oficial actualizado sobre el autocompletado de códigos SMS, por eso no escribimos nada al respecto.',
        'Nunca entregue el código a alguien que lo llama para pedirlo, aunque hable como un representante del banco o de la mutual de salud. El código es solo para usted.'
      ],
      src: [
        ['Apple: autocompletado de un código recibido por mensaje', 'https://support.apple.com/guide/iphone/iphc89a3a3af/ios'],
        ['Leumit: código de un solo uso (en hebreo)', 'https://www.leumit.co.il/en/leumit-for-you/otp'],
        ['Maccabi: ingreso con código de un solo uso (en hebreo)', 'https://www.maccabi4u.co.il/31276/digital-services/join_service/']
      ]
    },
    twostep: {
      title: 'Verificación en dos pasos (cuenta de Google)',
      items: [
        'Según Google, el segundo paso puede ser uno de estos métodos: aviso de Google en el dispositivo, llave de acceso (passkey) o llave de seguridad, una app de códigos como Google Authenticator, código por SMS o llamada de voz, código QR y códigos de respaldo. Así puede elegir el que funcione con su lector de pantalla.',
        '<b>Códigos de respaldo.</b> Puede crear en cualquier momento un nuevo juego de 10 códigos de 8 dígitos. Cada código deja de funcionar después de un uso, y la verificación en dos pasos debe estar activada. Créelos en Cuenta de Google, Seguridad, Verificación en dos pasos, Códigos de respaldo. Guárdelos en un lugar seguro.',
        '<b>Llave de seguridad.</b> Según Google, una llave FIDO1 o FIDO2 sirve como segundo paso. Si no puede usar una llave, genere un código en g.co/sc desde un dispositivo que ya tenga la sesión iniciada en la cuenta.',
        'La página no determina cuál método es «el más accesible», porque Google no lo dice. Pruebe los métodos con su lector de pantalla cuando tenga la sesión iniciada y sin apuro.'
      ],
      src: [
        ['Google: verificación en dos pasos', 'https://support.google.com/accounts/answer/185839'],
        ['Google: códigos de respaldo', 'https://support.google.com/accounts/answer/1187538'],
        ['Google: llave de seguridad', 'https://support.google.com/accounts/answer/6103523']
      ]
    },
    face: {
      title: 'Reconocimiento facial en iPhone (Face ID)',
      items: [
        'Según Apple, un ajuste del iPhone quita la obligación de mirar el dispositivo con los ojos abiertos: Configuración, Accesibilidad (Accessibility), Face ID y atención (Face ID & Attention), y luego desactive «Requerir atención para Face ID» (Require Attention for Face ID). Apple aclara que estos ajustes están desactivados de forma predeterminada si usted activó VoiceOver al configurar el iPhone por primera vez.',
        'Importante: este ajuste es distinto de las «Funciones que detectan la atención» (Attention Aware), que están en Configuración, Face ID y código.',
        '<b>En Maccabi.</b> El ingreso con reconocimiento facial o huella en la app es una opción cómoda, no una obligación. Puede usar un código de un solo uso en su lugar.',
        '<b>Lo que no encontramos.</b> Nada en las páginas de Apple indica que el código del dispositivo reemplace a Face ID en esta función, por eso no lo escribimos. En las apps bancarias no hay ninguna explicación oficial sobre una alternativa al reconocimiento facial o a la foto de un documento. Si una app exige un escaneo o una foto del rostro y no es posible, contacte al responsable de accesibilidad y pida una operación por teléfono o una visita.'
      ],
      src: [
        ['Apple: Face ID y accesibilidad en iPhone', 'https://support.apple.com/guide/iphone/iph646624222/ios'],
        ['Apple: funciones que detectan la atención', 'https://support.apple.com/en-us/102216']
      ]
    }
  };

  function show(key, move) {
    var d = DATA[key];
    if (!d) return;
    var h = '<h3>' + d.title + '</h3><ul>';
    for (var i = 0; i < d.items.length; i++) h += '<li>' + d.items[i] + '</li>';
    h += '</ul><p class="nr-hint">Fuentes oficiales (revisadas el 23.11.2026): ';
    for (var j = 0; j < d.src.length; j++) {
      h += (j ? ', ' : '') + '<a href="' + d.src[j][1] + '" rel="noopener">' + d.src[j][0] + '</a>';
    }
    h += '.</p>';
    out.innerHTML = h;
    if (move) out.focus();
  }
  var radios = document.querySelectorAll('input[name=ni-svc]');
  for (var r = 0; r < radios.length; r++) {
    radios[r].addEventListener('change', function () { show(this.value, false); });
  }

  /* ---------- מכתב ---------- */
  var TO = {
    poalim: { n: 'Banco Hapoalim', m: 'mailbox.negishut@poalim.co.il' },
    leumi: { n: 'Banco Leumi', m: 'Negishut.Leumi@BankLeumi.co.il' },
    maccabi: { n: 'Maccabi Servicios de Salud', m: 'negishut@mac.org.il' },
    leumit: { n: 'Leumit Servicios de Salud', m: '' },
    other: { n: '', m: '' }
  };
  var WHAT = {
    otp: 'Estoy bloqueado en la verificación con código de un solo uso y no hay ninguna alternativa que se pueda usar con un lector de pantalla',
    face: 'La aplicación exige reconocimiento facial o una foto, algo imposible sin la vista',
    id: 'La aplicación exige escanear o fotografiar un documento de identidad o un cheque, algo imposible sin la vista',
    screen: 'El lector de pantalla lee mal algunas pantallas de la aplicación y no logro completar la verificación'
  };
  function letter() {
    var who = $('ni-who').value;
    var site = $('ni-site').value.trim() || TO[who].n || '[Nombre del servicio]';
    var name = $('ni-name').value.trim();
    var t = 'Buenos días:\n\n' +
      'Soy una persona ciega y uso un lector de pantalla. Intenté usar el servicio digital de «' + site + '» y me encontré con un problema: ' + WHAT[$('ni-what').value] + '.\n\n' +
      'Por ello no puedo completar la operación de forma autónoma.\n\n' +
      'Solicito:\n' +
      '1. Una solución de verificación accesible, que se pueda usar con un lector de pantalla.\n' +
      '2. Mientras tanto, una vía atendida por una persona para completar la operación, por ejemplo por teléfono o en una visita.\n' +
      '3. Un acuse de recibo y una fecha de corrección.\n\n' +
      'No pido saltarme la verificación, sino realizarla de manera accesible. Un servicio destinado al público debe ser accesible según la norma israelí 5568, por eso me dirijo a ustedes.\n\n' +
      'Muchas gracias de antemano por atenderlo,\n' + (name || '[Nombre]');
    $('ni-letter').value = t;
    links(t);
    var hint = $('ni-to');
    if (TO[who].m) {
      hint.textContent = 'Correo del responsable, según la declaración de accesibilidad del servicio: ' + TO[who].m + '. ' + (who === 'maccabi' ? 'Maccabi pide el nombre completo y el número de documento de identidad. Agréguelos usted mismo antes de enviar; nosotros no los guardamos.' : '');
    } else if (who === 'leumit') {
      hint.textContent = 'Leumit: use el formulario de la declaración de accesibilidad del sitio o el centro de llamadas *507. Allí no figuran datos de contacto directos de un responsable.';
    } else {
      hint.textContent = 'Los datos del responsable suelen figurar en la declaración de accesibilidad del servicio.';
    }
  }
  function links(t) {
    var enc = encodeURIComponent(t), who = $('ni-who').value;
    $('ni-mail').href = 'mailto:' + (TO[who].m || '') + '?subject=' + encodeURIComponent('Solicitud de una solución de verificación accesible') + '&body=' + enc;
    $('ni-wa').href = 'https://wa.me/?text=' + enc;
  }
  var fields = ['ni-who', 'ni-site', 'ni-what', 'ni-name'];
  for (var f = 0; f < fields.length; f++) {
    $(fields[f]).addEventListener('input', letter);
    $(fields[f]).addEventListener('change', letter);
  }
  $('ni-letter').addEventListener('input', function () { links(this.value); });
  $('ni-copy').addEventListener('click', function () {
    var m = $('ni-lt-msg'), ta = $('ni-letter');
    function ok() { m.className = 'nr-msg ok'; m.textContent = 'Se copió la carta.'; }
    function bad() { ta.focus(); ta.select(); m.className = 'nr-msg bad'; m.textContent = 'La copia automática no funcionó. El texto está seleccionado; presione Ctrl+C.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ta.value).then(ok, bad);
    } else { bad(); }
  });
  letter();
})();
