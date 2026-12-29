// מחולל SKILL.md ו-CLAUDE.md: טופס בעברית, תוצאה חיה, העתקה והורדה. הכול בדפדפן.
(function () {
  var L10N = function (d) { return d[(document.documentElement.getAttribute('lang') || 'he').slice(0, 2)] || d.he; };
  var C = window.CLAUDE, TOOL = L10N({ he: 'claude_mecholel', fr: 'claude_mecholel_fr', es: 'claude_mecholel_es' }), $ = function (id) { return document.getElementById(id); };
  var KEY = L10N({ he: 'claude_mecholel', fr: 'claude_mecholel-fr', es: 'claude_mecholel-es' }), st = C.load(KEY, null);
  var EX = {
    mode: 'skill', name: L10N({ he: 'סיכום-פגישה', fr: 'resume-de-reunion', es: 'resumen-de-reunion' }), desc: L10N({ he: 'מסכם פגישה לנקודות, החלטות ומשימות', fr: 'Résume une réunion en points, décisions et tâches', es: 'Resume una reunión en puntos, decisiones y tareas' }), trig: L10N({ he: 'תסכם פגישה, סיכום פגישה, מה הוחלט', fr: 'résume la réunion, compte rendu de réunion, qu\'a-t-on décidé', es: 'resume la reunión, resumen de reunión, qué se decidió' }),
    steps: L10N({ he: 'לקרוא את התמלול או ההערות עד הסוף\nלכתוב משפט אחד על נושא הפגישה\nלרשום החלטות ומשימות עם שם אחראי ותאריך\nלשאול אם משהו לא ברור לפני שמשלימים מידע', fr: 'Lire la transcription ou les notes jusqu\'au bout\nÉcrire une phrase sur le sujet de la réunion\nNoter les décisions et les tâches avec un responsable et une date\nDemander avant de compléter une information peu claire', es: 'Leer la transcripción o las notas hasta el final\nEscribir una frase sobre el tema de la reunión\nAnotar las decisiones y las tareas con un responsable y una fecha\nPreguntar antes de completar un dato poco claro' }),
    no: L10N({ he: 'לא להמציא החלטות שלא נאמרו\nלא לכתוב יותר מחצי עמוד', fr: 'Ne pas inventer de décisions qui n\'ont pas été prises\nNe pas dépasser une demi-page', es: 'No inventar decisiones que no se tomaron\nNo pasar de media página' }),
    proj: L10N({ he: 'אתר חנות קטן', fr: 'Petit site de boutique', es: 'Sitio pequeño de una tienda' }), lang: L10N({ he: 'עברית', fr: 'français', es: 'español' }), cmds: 'npm run dev\nnpm test', rules: L10N({ he: 'לשמור שינויים קטנים\nלהסביר בעברית פשוטה', fr: 'Faire de petites modifications\nExpliquer en français simple', es: 'Hacer cambios pequeños\nExplicar en español sencillo' }), avoid: L10N({ he: 'לא למחוק קבצים בלי לשאול\nלא לגעת בקובצי env', fr: 'Ne pas supprimer de fichiers sans demander\nNe pas toucher aux fichiers env', es: 'No borrar archivos sin preguntar\nNo tocar los archivos env' })
  };
  if (!st) st = EX;
  var F = ['name', 'desc', 'trig', 'steps', 'no', 'proj', 'lang', 'cmds', 'rules', 'avoid'];
  function lines(s) { return (s || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function slug(s) {
    var m = L10N({ he: (s || ''), fr: (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, ''), es: (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '') }).toLowerCase().replace(/[^a-z0-9֐-׿\s-]/g, '').trim().replace(/\s+/g, '-');
    return m || 'my-skill';
  }
  function skill() {
    var n = slug(st.name), L = [];
    var d = (st.desc || '').trim().replace(/"/g, "'").replace(/\n/g, ' ');
    var t = lines(st.trig.replace(/,/g, '\n')).map(function (x) { return "'" + x.replace(/'/g, '') + "'"; }).join(', ');
    L.push('---', 'name: ' + n, 'description: "' + d + (t ? L10N({ he: ". TRIGGER on Hebrew: ", fr: ". TRIGGER on French: ", es: ". TRIGGER on Spanish: " }) + t + '.' : '') + '"', '---', '');
    L.push('# ' + (st.name || n), '', L10N({ he: '## מתי להפעיל', fr: '## Quand l\'utiliser', es: '## Cuándo usarlo' }), st.when || (t ? L10N({ he: 'כשהמשתמש אומר: ', fr: 'Quand l\'utilisateur dit : ', es: 'Cuando el usuario dice: ' }) + t.replace(/'/g, '') : L10N({ he: 'כשמבקשים את זה.', fr: 'Quand on le demande.', es: 'Cuando se lo pidan.' })), '');
    var s = lines(st.steps); if (s.length) { L.push(L10N({ he: '## שלבים', fr: '## Étapes', es: '## Pasos' })); s.forEach(function (x, i) { L.push((i + 1) + '. ' + x); }); L.push(''); }
    var no = lines(st.no); if (no.length) { L.push(L10N({ he: '## מה אסור', fr: '## Interdits', es: '## Prohibido' })); no.forEach(function (x) { L.push('- ' + x); }); L.push(''); }
    return L.join('\n');
  }
  function claudemd() {
    var L = ['# ' + (st.proj || L10N({ he: 'הפרויקט', fr: 'Le projet', es: 'El proyecto' })), '', L10N({ he: '## שפה', fr: '## Langue', es: '## Idioma' }), L10N({ he: 'לדבר איתי ב', fr: 'Me répondre en ', es: 'Respóndame en ' }) + (st.lang || L10N({ he: 'עברית', fr: 'français', es: 'español' })) + L10N({ he: ', קצר ופשוט.', fr: ', brièvement et simplement.', es: ', de forma breve y sencilla.' }), ''];
    var c = lines(st.cmds); if (c.length) { L.push(L10N({ he: '## פקודות חשובות', fr: '## Commandes importantes', es: '## Comandos importantes' })); c.forEach(function (x) { L.push('- `' + x + '`'); }); L.push(''); }
    var r = lines(st.rules); if (r.length) { L.push(L10N({ he: '## כללי עבודה', fr: '## Règles de travail', es: '## Reglas de trabajo' })); r.forEach(function (x) { L.push('- ' + x); }); L.push(''); }
    var a = lines(st.avoid); if (a.length) { L.push(L10N({ he: '## מה אסור', fr: '## Interdits', es: '## Prohibido' })); a.forEach(function (x) { L.push('- ' + x); }); L.push(''); }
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
      ? L10N({ he: 'שומרים בתיקייה בשם הסקיל: <bdi dir="ltr">~/.claude/skills/', fr: 'À enregistrer dans un dossier au nom du skill : <bdi dir="ltr">~/.claude/skills/', es: 'Guárdelo en una carpeta con el nombre del skill: <bdi dir="ltr">~/.claude/skills/' }) + dir + L10N({ he: ' (לכל הפרויקטים) או <bdi dir="ltr">.claude/skills/', fr: ' (tous les projets) ou <bdi dir="ltr">.claude/skills/', es: ' (todos los proyectos) o <bdi dir="ltr">.claude/skills/' }) + dir + L10N({ he: ' (לפרויקט אחד). ב-claude.ai: מעלים זיפ בהגדרות.', fr: ' (un seul projet). Sur claude.ai : importez le zip dans les réglages.', es: ' (un solo proyecto). En claude.ai: suba el zip en los ajustes.' })
      : L10N({ he: 'שומרים בשורש הפרויקט בשם CLAUDE.md. קלוד קוד קורא אותו בתחילת כל שיחה בתיקייה.', fr: 'À enregistrer à la racine du projet sous le nom CLAUDE.md. Claude Code le lit au début de chaque conversation dans le dossier.', es: 'Guárdelo en la raíz del proyecto con el nombre CLAUDE.md. Claude Code lo lee al inicio de cada conversación en esa carpeta.' });
    $('mc-zip').hidden = st.mode !== 'skill';
    C.wa($('mc-wa'), (st.mode === 'skill' ? L10N({ he: 'מחולל סקיל לקלוד בעברית, בחינם:', fr: 'Générateur de skill pour Claude, gratuit :', es: 'Generador de skills para Claude, gratis:' }) : L10N({ he: 'מחולל CLAUDE.md בעברית, בחינם:', fr: 'Générateur de CLAUDE.md, gratuit :', es: 'Generador de CLAUDE.md, gratis:' })) + L10N({ he: '\nhttps://hakelim.com/kelim/claude/mecholel/', fr: '\nhttps://hakelim.com/kelim/claude/mecholel/fr/', es: '\nhttps://hakelim.com/kelim/claude/mecholel/es/' }));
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
