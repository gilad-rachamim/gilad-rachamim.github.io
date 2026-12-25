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
    if (!ans.dev || !ans.app || !ans.quiet || !ans.what) { msg.textContent = 'Один вопрос остался без ответа. Ответьте на все четыре вопроса и нажмите ещё раз.'; return; }
    msg.textContent = '';
    var h = [], ip = ans.dev === 'ip';
    if (ip) {
      h.push(li('Откройте «Настройки» → «Уведомления» и прокрутите до самого низа до раздела «Экстренные оповещения»', 'Убедитесь, что оповещения там включены. На iPhone они включены по умолчанию, но проверить стоит.'));
      if (ans.quiet !== 'no' || ans.what === 'silent')
        h.push(li('Зайдите в «Экстренные оповещения» и включите «Всегда воспроизводить звук»', 'Так экстренное оповещение прозвучит, даже когда iPhone в беззвучном режиме.'));
      h.push(li('На том же экране: включите также «Местное оповещение», если оно есть', 'По данным Apple, в некоторых районах это повышает точность части оповещений.'));
      if (ans.quiet !== 'no')
        h.push(li('Проверьте режимы «Фокусирование» («Не беспокоить», «Сон»)', 'В «Настройки» → «Фокусирование» выберите режим, который включён ночью, и проверьте, каким приложениям разрешено уведомлять. Добавьте приложение Командования тыла (Пикуд а-Ореф).'));
    } else {
      h.push(li('Откройте настройки и введите в строке поиска «Экстренные оповещения»', 'Название и расположение различаются у Samsung, Xiaomi, Pixel и других, поэтому поиск – самый надёжный путь. Убедитесь, что оповещения включены.'));
      if (ans.quiet !== 'no' || ans.what === 'silent')
        h.push(li('Проверьте «Не беспокоить» и режим сна', 'Убедитесь, что приложению Командования тыла разрешено уведомлять и в этом режиме, а громкость оповещений не на нуле.'));
      h.push(li('Проверьте, что экономия батареи не закрывает приложение', 'В настройках батареи для приложения выберите, чтобы его не ограничивали в фоне.'));
    }
    if (ans.app === 'no')
      h.push(li('Установите официальное приложение Командования тыла', 'С официального сайта oref.org.il, где есть ссылка на нужный магазин. Не ставьте приложения с похожим названием из других источников, не проверив, кто за ними стоит.'));
    else
      h.push(li('Откройте приложение Командования тыла и проверьте зоны оповещения', 'Убедитесь, что ваша зона задана, уведомления приложения разрешены в настройках телефона и приложение обновлено.'));
    if (ans.what === 'none' || ans.what === 'late')
      h.push(li('Проверьте связь и интернет там, где вы спите', 'Оповещению из приложения нужна связь. Там, где сигнал слабый, желательно иметь и Wi-Fi и ещё один канал: радио, телевизор или сирену на улице.'));
    h.push(li('Не полагайтесь на один канал', 'Телефон – это ещё один канал, а не замена сирене. Всегда следуйте указаниям Командования тыла.'));
    head.textContent = ip ? 'Что проверить сейчас на iPhone, по порядку' : 'Что проверить сейчас на Android, по порядку';
    list.innerHTML = h.join('');
    out.hidden = false;
    try { out.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {}
    if (window.toolUsed) window.toolUsed('iphone_hatraot_cherum', { dev: ans.dev, what: ans.what });
  });
})();
