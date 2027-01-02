// רשימת ההכנה – הסימונים נשמרים בטלפון של ההורה (localStorage), בלי שרת.
(function () {
  var KEY = 'mohel-checklist';
  var L = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2);
  var T = function (d) { return d[L] || d.he; };
  var boxes = Array.prototype.slice.call(document.querySelectorAll('.ck input[type=checkbox]'));
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  boxes.forEach(function (b) { if (saved[b.value]) b.checked = true; });

  var bar = document.getElementById('ck-bar'), txt = document.getElementById('ck-txt');
  function update() {
    var done = boxes.filter(function (b) { return b.checked; }).length;
    var pct = Math.round(done * 100 / boxes.length);
    bar.style.width = pct + '%';
    txt.textContent = done + T({ he: ' de ', ru: ' из ', en: ' of ', fr: ' sur ' }) + boxes.length + T({ he: ' pronto', ru: ' готово', en: ' ready', fr: ' prêts' }) + (pct === 100 ? T({ he: ' – Mazal tov, você está pronto!', ru: ' – мазаль тов, вы готовы!', en: ' – mazal tov, you are ready!', fr: ' – mazal tov, vous êtes prêts !' }) : '');
    var o = {}; boxes.forEach(function (b) { if (b.checked) o[b.value] = 1; });
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
    document.querySelectorAll('.ck-group').forEach(function (g) {
      var gb = g.querySelectorAll('input[type=checkbox]'), gd = g.querySelectorAll('input:checked');
      g.querySelector('.ck-count').textContent = gd.length + '/' + gb.length;
    });
    var wa = T({ he: 'Oi Gilad Rachamim 🙂 Estou me preparando para a brit milá com a lista de verificação do seu site, e concluí ', ru: 'Здравствуйте, Гилад Рахамим 🙂 Готовлюсь к брит-миле по списку на вашем сайте, готово ', en: 'Hi Gilad Rachamim 🙂 I am getting ready for the brit with the checklist on your site, I have done ', fr: 'Bonjour Gilad Rachamim 🙂 Je prépare la brit avec la liste de votre site, j’ai fait ' }) + done + T({ he: ' de ', ru: ' из ', en: ' of ', fr: ' sur ' }) + boxes.length + T({ he: '. Tenho algumas perguntas.', ru: '. У меня есть несколько вопросов.', en: '. I have a few questions.', fr: '. J’ai quelques questions.' });
    document.querySelectorAll('a[data-wa-ck]').forEach(function (a) { a.href = 'https://wa.me/972584049049?text=' + encodeURIComponent(wa); });
  }
  boxes.forEach(function (b) { b.addEventListener('change', update); });
  update();

  var share = document.getElementById('ck-share');
  if (share) share.addEventListener('click', function () {
    var data = { title: T({ he: 'Checklist de preparação para o brit', ru: 'Брит мила: список подготовки', en: 'Brit Milah Checklist', fr: 'Liste brit mila' }), text: T({ he: 'Lista de preparação para a brit milá, por Gilad Rachamim, mohel', ru: 'Список подготовки к брит-миле от моэля Гилада Рахамима', en: 'Brit milah checklist by Gilad Rachamim, a certified mohel', fr: 'Liste de préparation à la brit mila de Gilad Rachamim, mohel certifié' }), url: location.href.split('#')[0] };
    if (navigator.share) navigator.share(data).catch(function () {});
    else (window.kelimShort ? window.kelimShort.go('https://wa.me/?text=' + encodeURIComponent(data.text + ' ' + data.url)) : (location.href = 'https://wa.me/?text=' + encodeURIComponent(data.text + ' ' + data.url)));
  });
  var reset = document.getElementById('ck-reset');
  if (reset) reset.addEventListener('click', function () { boxes.forEach(function (b) { b.checked = false; }); update(); });
})();
