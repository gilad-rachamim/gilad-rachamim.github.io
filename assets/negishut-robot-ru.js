/* אני לא רובוט: אשף, תרגול ומכתב. הכול בדפדפן, שום דבר לא נשלח ולא נשמר. */
(function () {
  'use strict';
  var LANG = typeof document !== 'undefined' && document.documentElement.lang === 'fr' ? 'fr' : 'he';
  function T(o) { return o[LANG] || o.he; }
  var $ = function (id) { return document.getElementById(id); };
  var out = $('nr-out');
  if (!out) return;

  /* ---------- א. אשף ---------- */
  var Core = window.NegishutRobotCore;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  var lastText = '';
  function steps(dev, sit) {
    var s = Core.steps(dev, sit);
    var h = '<h3>' + esc(s.title) + T({ he: '</h3><p>Устройство: ', fr: '</h3><p>Appareil : ' }) + esc(s.device) + '.</p><ol>';
    for (var i = 0; i < s.items.length; i++) h += '<li>' + esc(s.items[i]) + '</li>';
    h += '</ol>';
    if (s.extra) h += T({ he: '<h3>Совет для Apple, который избавляет от проверок</h3><p>', fr: '<h3>Astuce Apple pour éviter des vérifications</h3><p>' }) + esc(s.extra) + '</p>';
    h += T({ he: '<p><button type="button" class="btn btn-line" id="nr-say">Прочитать шаги вслух</button> <button type="button" class="btn btn-line" id="nr-stop" hidden>Остановить чтение</button></p>', fr: '<p><button type="button" class="btn btn-line" id="nr-say">Lire les étapes à voix haute</button> <button type="button" class="btn btn-line" id="nr-stop" hidden>Arrêter la lecture</button></p>' });
    lastText = s.title + '. ' + s.items.map(function (x, i) { return T({ he: 'Шаг ', fr: 'Étape ' }) + (i + 1) + '. ' + x; }).join(' ') + (s.extra ? ' ' + s.extra : '');
    return h;
  }

  function wiz(move) {
    var d = document.querySelector('input[name=nr-dev]:checked');
    var s = document.querySelector('input[name=nr-sit]:checked');
    if (!d || !s) return;
    out.innerHTML = steps(d.value, s.value);
    bindSay();
    if (move) out.focus();
  }
  /* הקראת הצעדים בקול המכשיר (עברית), עם כפתור עצירה. לקורא מסך יש את הרשימה כטקסט, וזה לשאר האנשים. */
  function bindSay() {
    var go = $('nr-say'), stop = $('nr-stop');
    if (!go) return;
    if (!('speechSynthesis' in window)) { go.hidden = true; return; }
    function end() { stop.hidden = true; go.hidden = false; }
    go.addEventListener('click', function () {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(lastText);
      u.lang = T({ he: 'ru-RU', fr: 'fr-FR' });
      u.onend = u.onerror = end;
      window.speechSynthesis.speak(u);
      go.hidden = true; stop.hidden = false; stop.focus();
    });
    stop.addEventListener('click', function () { window.speechSynthesis.cancel(); end(); go.focus(); });
  }
  var radios = document.querySelectorAll('input[name=nr-dev],input[name=nr-sit]');
  for (var r = 0; r < radios.length; r++) {
    radios[r].addEventListener('change', function () { wiz(false); });
  }

  /* ---------- ב. תרגול ---------- */
  var cb = $('nr-cb');
  function toggleCb() {
    var on = cb.getAttribute('aria-checked') === 'true';
    cb.setAttribute('aria-checked', on ? 'false' : 'true');
    $('nr-pr-msg').className = 'nr-msg ok';
    $('nr-pr-msg').textContent = on ? T({ he: 'Флажок не отмечен', fr: 'La case n\'est pas cochée' }) : T({ he: 'Флажок отмечен. Это только тренировка.', fr: 'La case est cochée. Ce n\'est qu\'un entraînement.' });
  }
  cb.addEventListener('click', toggleCb);
  cb.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') { e.preventDefault(); toggleCb(); }
  });

  var code = '';
  function newCode() {
    var a = new Uint32Array(4), s = '';
    (window.crypto || window.msCrypto).getRandomValues(a);
    for (var i = 0; i < 4; i++) s += (a[i] % 10);
    code = s;
    $('nr-show').textContent = s.split('').join(' ');
    $('nr-ans').value = '';
  }
  function speak() {
    var msg = $('nr-pr-msg');
    if (!('speechSynthesis' in window)) {
      msg.className = 'nr-msg bad';
      msg.textContent = T({ he: 'Этот браузер не озвучивает текст. Откройте раздел «У меня нет звука», и вы увидите цифры.', fr: 'Ce navigateur ne lit pas à voix haute. Ouvrez la rubrique « Je n\'ai pas de son » pour voir les chiffres.' });
      return;
    }
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(code.split('').join(', '));
    u.lang = T({ he: 'en-US', fr: 'fr-FR' });
    u.rate = 0.8;
    window.speechSynthesis.speak(u);
  }
  $('nr-play').addEventListener('click', speak);
  $('nr-new').addEventListener('click', function () {
    newCode();
    $('nr-pr-msg').className = 'nr-msg';
    $('nr-pr-msg').textContent = T({ he: 'Новое задание готово. Нажмите «Прослушать».', fr: 'Nouveau défi prêt. Appuyez sur Écouter.' });
    $('nr-ans').focus();
  });
  $('nr-ans').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); verify(); }
    if ((e.key === 'r' || e.key === 'R') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); speak(); }
  });
  $('nr-ans').addEventListener('input', function () {
    this.value = this.value.replace(/[^0-9]/g, '').slice(0, 4);
  });
  function verify() {
    var m = $('nr-pr-msg'), v = $('nr-ans').value;
    if (v === code) {
      m.className = 'nr-msg ok';
      m.textContent = T({ he: 'Верно. Тренировка пройдена. На настоящем сайте это отметило бы флажок.', fr: 'Correct. Vous avez réussi l\'entraînement. Sur un vrai site, la case serait cochée.' });
    } else {
      m.className = 'nr-msg bad';
      m.textContent = T({ he: 'Неверно. Ничего страшного, будет новое задание. Нажмите «Прослушать».', fr: 'Incorrect. Ce n\'est pas grave, voici un nouveau défi. Appuyez sur Écouter.' });
      newCode();
    }
  }
  $('nr-verify').addEventListener('click', verify);
  newCode();

  /* ---------- ג. מכתב ---------- */
  var WHAT = {
    img: T({ he: 'Сайт требует проверку с выбором изображений, и нет альтернативы, доступной для программы чтения экрана', fr: 'le site exige une vérification par sélection d\'images, sans solution de remplacement utilisable avec un lecteur d\'écran' }),
    aud: T({ he: 'Звуковое задание проверки заблокировано или не работает, и продолжить невозможно', fr: 'le défi audio de la vérification est bloqué ou ne fonctionne pas, et je ne peux pas continuer' }),
    slid: T({ he: 'Сайт требует перетащить деталь или повернуть картинку, что невозможно сделать без зрения', fr: 'le site exige de faire glisser une pièce ou de tourner une image, ce qui est impossible sans voir' }),
    loop: T({ he: 'Проверка повторяется снова и снова и не даёт мне продолжить', fr: 'la vérification revient sans cesse et m\'empêche de continuer' })
  };
  function letter() {
    var site = $('nr-site').value.trim() || T({ he: '[название сайта]', fr: '[nom du site]' });
    var name = $('nr-name').value.trim();
    var t = T({ he: 'Здравствуйте,\n\n', fr: 'Madame, Monsieur,\n\n' }) +
      T({ he: 'Я незрячий человек и пользуюсь программой чтения экрана. Я пытаюсь пользоваться сайтом «', fr: 'Je suis une personne aveugle et j\'utilise un lecteur d\'écran. J\'ai essayé d\'utiliser le site « ' }) + site + T({ he: '» и столкнулся с проблемой: ', fr: ' » et j\'ai rencontré le problème suivant : ' }) + WHAT[$('nr-what').value] + '.\n\n' +
      T({ he: 'Из-за этого я не могу выполнить действие самостоятельно.\n\n', fr: 'De ce fait, je ne peux pas terminer la démarche de manière autonome.\n\n' }) +
      T({ he: 'Прошу:\n', fr: 'Je demande :\n' }) +
      T({ he: '1. Доступную альтернативу проверке, например работающее звуковое задание или невизуальную проверку.\n', fr: '1. Une solution de remplacement accessible à la vérification, par exemple un défi audio qui fonctionne ou une vérification non visuelle.\n' }) +
      T({ he: '2. Пока альтернативы нет, способ выполнить действие с помощью человека, например по телефону.\n', fr: '2. En attendant, un moyen humain de terminer la démarche, par exemple par téléphone.\n' }) +
      T({ he: '3. Подтвердить получение и сообщить срок исправления.\n\n', fr: '3. Un accusé de réception et la date prévue de correction.\n\n' }) +
      T({ he: 'Сайт для широкой публики должен быть доступным по израильскому стандарту 5568, а заявление о доступности содержит контакты координатора, поэтому я обращаюсь к вам.\n\n', fr: 'Un site ouvert au public doit être accessible selon la norme israélienne 5568, et la déclaration d\'accessibilité indique les coordonnées du référent accessibilité ; c\'est pourquoi je vous écris.\n\n' }) +
      T({ he: 'Заранее спасибо,\n', fr: 'Merci d\'avance,\n' }) + (name || T({ he: '[имя]', fr: '[nom]' }));
    $('nr-letter').value = t;
    var enc = encodeURIComponent(t);
    $('nr-mail').href = 'mailto:?subject=' + encodeURIComponent(T({ he: 'Просьба о доступной альтернативе проверке на сайте', fr: 'Demande d\'une solution accessible à la vérification du site' })) + '&body=' + enc;
    $('nr-wa').href = 'https://wa.me/?text=' + enc;
  }
  var fields = ['nr-site', 'nr-what', 'nr-name'];
  for (var f = 0; f < fields.length; f++) {
    $(fields[f]).addEventListener('input', letter);
    $(fields[f]).addEventListener('change', letter);
  }
  $('nr-letter').addEventListener('input', function () {
    var enc = encodeURIComponent(this.value);
    $('nr-mail').href = 'mailto:?subject=' + encodeURIComponent(T({ he: 'Просьба о доступной альтернативе проверке на сайте', fr: 'Demande d\'une solution accessible à la vérification du site' })) + '&body=' + enc;
    $('nr-wa').href = 'https://wa.me/?text=' + enc;
  });
  $('nr-copy').addEventListener('click', function () {
    var m = $('nr-lt-msg'), ta = $('nr-letter');
    function ok() { m.className = 'nr-msg ok'; m.textContent = T({ he: 'Письмо скопировано.', fr: 'La lettre a été copiée.' }); }
    function bad() { ta.focus(); ta.select(); m.className = 'nr-msg bad'; m.textContent = T({ he: 'Автоматически скопировать не получилось. Текст выделен, нажмите Ctrl+C.', fr: 'La copie automatique n\'a pas fonctionné. Le texte est sélectionné, appuyez sur Ctrl+C.' }); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ta.value).then(ok, bad);
    } else { bad(); }
  });
  letter();
})();
