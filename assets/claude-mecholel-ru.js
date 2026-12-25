// מחולל SKILL.md ו-CLAUDE.md: טופס בעברית, תוצאה חיה, העתקה והורדה. הכול בדפדפן.
(function () {
  var L10N = function (d) { return d[(document.documentElement.getAttribute('lang') || 'he').slice(0, 2)] || d.he; };
  var C = window.CLAUDE, TOOL = L10N({ he: 'claude_mecholel', fr: 'claude_mecholel_fr' }), $ = function (id) { return document.getElementById(id); };
  var KEY = L10N({ he: 'claude_mecholel', fr: 'claude_mecholel-fr' }), st = C.load(KEY, null);
  var EX = {
    mode: 'skill', name: L10N({ he: 'резюме-встречи', fr: 'resume-de-reunion' }), desc: L10N({ he: 'Резюмирует встречу в пункты, решения и задачи', fr: 'Résume une réunion en points, décisions et tâches' }), trig: L10N({ he: 'сделай резюме встречи, резюме встречи, что решили', fr: 'résume la réunion, compte rendu de réunion, qu\'a-t-on décidé' }),
    steps: L10N({ he: 'Прочитать расшифровку или заметки до конца\nНаписать одно предложение о теме встречи\nЗаписать решения и задачи с именем ответственного и сроком\nСпросить, если что-то непонятно, прежде чем дополнять информацию', fr: 'Lire la transcription ou les notes jusqu\'au bout\nÉcrire une phrase sur le sujet de la réunion\nNoter les décisions et les tâches avec un responsable et une date\nDemander avant de compléter une information peu claire' }),
    no: L10N({ he: 'Не выдумывать решения, которых не было\nНе писать больше полстраницы', fr: 'Ne pas inventer de décisions qui n\'ont pas été prises\nNe pas dépasser une demi-page' }),
    proj: L10N({ he: 'Небольшой сайт магазина', fr: 'Petit site de boutique' }), lang: L10N({ he: 'русский', fr: 'français' }), cmds: 'npm run dev\nnpm test', rules: L10N({ he: 'Делать небольшие изменения\nОбъяснять простым русским языком', fr: 'Faire de petites modifications\nExpliquer en français simple' }), avoid: L10N({ he: 'Не удалять файлы без вопроса\nНе трогать файлы env', fr: 'Ne pas supprimer de fichiers sans demander\nNe pas toucher aux fichiers env' })
  };
  if (!st) st = EX;
  var F = ['name', 'desc', 'trig', 'steps', 'no', 'proj', 'lang', 'cmds', 'rules', 'avoid'];
  function lines(s) { return (s || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function slug(s) {
    var m = L10N({ he: (s || ''), fr: (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '') }).toLowerCase().replace(/[^a-z0-9֐-׿\s-]/g, '').trim().replace(/\s+/g, '-');
    return m || 'my-skill';
  }
  function skill() {
    var n = slug(st.name), L = [];
    var d = (st.desc || '').trim().replace(/"/g, "'").replace(/\n/g, ' ');
    var t = lines(st.trig.replace(/,/g, '\n')).map(function (x) { return "'" + x.replace(/'/g, '') + "'"; }).join(', ');
    L.push('---', 'name: ' + n, 'description: "' + d + (t ? L10N({ he: ". TRIGGER on Hebrew: ", fr: ". TRIGGER on French: " }) + t + '.' : '') + '"', '---', '');
    L.push('# ' + (st.name || n), '', L10N({ he: '## Когда запускать', fr: '## Quand l\'utiliser' }), st.when || (t ? L10N({ he: 'Когда пользователь говорит: ', fr: 'Quand l\'utilisateur dit : ' }) + t.replace(/'/g, '') : L10N({ he: 'когда об этом просят.', fr: 'Quand on le demande.' })), '');
    var s = lines(st.steps); if (s.length) { L.push(L10N({ he: '## Шаги', fr: '## Étapes' })); s.forEach(function (x, i) { L.push((i + 1) + '. ' + x); }); L.push(''); }
    var no = lines(st.no); if (no.length) { L.push(L10N({ he: '## Что запрещено', fr: '## Interdits' })); no.forEach(function (x) { L.push('- ' + x); }); L.push(''); }
    return L.join('\n');
  }
  function claudemd() {
    var L = ['# ' + (st.proj || L10N({ he: 'Проект', fr: 'Le projet' })), '', L10N({ he: '## Язык', fr: '## Langue' }), L10N({ he: 'Говорить со мной на языке: ', fr: 'Me répondre en ' }) + (st.lang || L10N({ he: 'русский', fr: 'français' })) + L10N({ he: ', коротко и просто.', fr: ', brièvement et simplement.' }), ''];
    var c = lines(st.cmds); if (c.length) { L.push(L10N({ he: '## Важные команды', fr: '## Commandes importantes' })); c.forEach(function (x) { L.push('- `' + x + '`'); }); L.push(''); }
    var r = lines(st.rules); if (r.length) { L.push(L10N({ he: '## Правила работы', fr: '## Règles de travail' })); r.forEach(function (x) { L.push('- ' + x); }); L.push(''); }
    var a = lines(st.avoid); if (a.length) { L.push(L10N({ he: '## Что запрещено', fr: '## Interdits' })); a.forEach(function (x) { L.push('- ' + x); }); L.push(''); }
    return L.join('\n');
  }
  function out() { return st.mode === 'skill' ? skill() : claudemd(); }
  function paint() {
    document.querySelectorAll('.mc-tab').forEach(function (b) { var on = b.getAttribute('data-m') === st.mode; b.setAttribute('aria-selected', on); b.classList.toggle('on', on); });
    $('mc-skill').hidden = st.mode !== 'skill'; $('mc-md').hidden = st.mode !== 'md';
    $('mc-out').textContent = out();
    $('mc-file').textContent = st.mode === 'skill' ? 'SKILL.md' : 'CLAUDE.md';
    var dir = slug(st.name) + '/SKILL.md</bdi>';  // slug() keeps only letters, digits and dashes
    $('mc-where').innerHTML = st.mode === 'skill'
      ? L10N({ he: 'Сохраните в папке с названием скилла: <bdi dir="ltr">~/.claude/skills/', fr: 'À enregistrer dans un dossier au nom du skill : <bdi dir="ltr">~/.claude/skills/' }) + dir + L10N({ he: ' (для всех проектов) или <bdi dir="ltr">.claude/skills/', fr: ' (tous les projets) ou <bdi dir="ltr">.claude/skills/' }) + dir + L10N({ he: ' (для одного проекта). В claude.ai: загрузите zip в настройках.', fr: ' (un seul projet). Sur claude.ai : importez le zip dans les réglages.' })
      : L10N({ he: 'Сохраните в корне проекта под именем CLAUDE.md. Claude Code читает его в начале каждого разговора в этой папке.', fr: 'À enregistrer à la racine du projet sous le nom CLAUDE.md. Claude Code le lit au début de chaque conversation dans le dossier.' });
    $('mc-zip').hidden = st.mode !== 'skill';
    C.wa($('mc-wa'), (st.mode === 'skill' ? L10N({ he: 'Генератор скиллов для Claude, бесплатно:', fr: 'Générateur de skill pour Claude, gratuit :' }) : L10N({ he: 'Генератор файла CLAUDE.md, бесплатно:', fr: 'Générateur de CLAUDE.md, gratuit :' })) + L10N({ he: '\nhttps://hakelim.com/kelim/claude/mecholel/', fr: '\nhttps://hakelim.com/kelim/claude/mecholel/fr/' }));
    C.save(KEY, st);
  }
  F.forEach(function (f) {
    var el = $('mc-' + f); if (!el) return; el.value = st[f] || '';
    el.addEventListener('input', function () { st[f] = el.value; paint(); });
  });
  document.querySelectorAll('.mc-tab').forEach(function (b) { b.addEventListener('click', function () { st.mode = b.getAttribute('data-m'); paint(); C.used(TOOL, 'tab_' + st.mode); }); });
  $('mc-copy').addEventListener('click', function () { C.copy(out(), $('mc-copy')); C.used(TOOL, 'copy_' + st.mode); });
  $('mc-dl').addEventListener('click', function () { C.download(st.mode === 'skill' ? 'SKILL.md' : 'CLAUDE.md', out()); C.used(TOOL, 'download_' + st.mode); });
  $('mc-zip').addEventListener('click', function () { var n = slug(st.name); C.download(n + '.zip', C.zip([{ name: n + '/SKILL.md', text: skill() }]), 'application/zip'); C.used(TOOL, 'zip'); });
  $('mc-reset').addEventListener('click', function () { st = JSON.parse(JSON.stringify(EX)); F.forEach(function (f) { var el = $('mc-' + f); if (el) el.value = st[f]; }); paint(); });
  $('mc-wa').addEventListener('click', function () { C.used(TOOL, 'wa'); });
  paint();
})();
