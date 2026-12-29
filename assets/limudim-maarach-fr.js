// מחולל מערך שיעור – /limudim/maarach-shiur/
// 1) שלד מיידי בדפדפן (בלי רשת): חלוקת זמנים, מטרות, שלבים לפי קהל וסוג למידה.
// 2) "למלא תוכן מלא" – השרת limudim-poter (/maarach) כותב תוכן אמיתי.
// 3) דוגמאות מלאות מוכנות (assets/limudim-maarach-ex.json), ?ex=<מפתח> פותח דוגמה.
(function () {
  'use strict';
  var API = 'https://limudim-poter.gilad4049.workers.dev/maarach';
  var $ = function (id) { return document.getElementById(id); };
  var AUD = { adults: 'Adultes / équipe professionnelle', kids: 'Élèves du primaire', teens: 'Adolescents / collège et lycée', gan: 'Petite enfance / maternelle', students: 'Étudiants' };
  var KIND = { know: 'Savoirs et compréhension', skill: 'Savoir-faire pratique', soft: 'Compétences relationnelles', mix: 'Mixte' };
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
    var t = i.topic || 'le sujet', adult = i.aud === 'adults' || i.aud === 'students', young = i.aud === 'gan';
    var P = {
      know: [['Ouverture', 1, adult ? 'Une question sur l’expérience des participants à propos de :' + t + '. Où l’avez-vous rencontré ? On note les réponses au tableau.' : 'Ouverture qui éveille la curiosité : une image, un objet ou une question surprenante sur :' + t + '.'],
             ['Apport', 2.2, 'Explication courte et claire :' + t + ', avec un exemple complet. Une question de vérification après chaque idée.'],
             ['Exercice', 2.4, adult ? 'Travail en binômes sur un cas réel tiré du travail, puis courte présentation.' : 'Exercice en binômes ou en groupes, du plus facile au plus difficile. L’enseignant(e) circule entre les groupes.'],
             ['Discussion et exploitation', 1.2, 'Qu’avons-nous découvert ? Où nous sommes-nous trompés et pourquoi ? Quelle règle peut-on formuler ?'],
             ['Synthèse et vérification', 1, 'Trois points de synthèse, et une question à laquelle chacun répond seul (billet de sortie).']],
      skill: [['Ouverture et sécurité', 1, 'Ce qu’on apprend aujourd’hui et pourquoi c’est important sur le terrain. Court briefing de sécurité selon les procédures de l’organisation.'],
              ['Démonstration', 1.6, 'Le/la formateur/trice montre :' + t + ', étape par étape, une fois au rythme normal et une fois lentement en expliquant.'],
              ['Pratique guidée', 2.4, 'Chacun exécute avec un accompagnement rapproché. On arrête et on corrige aussitôt.'],
              ['Pratique autonome', 2, 'Entraînement seul ou en équipe, dans un scénario proche de la réalité.'],
              ['Débriefing', 1.3, 'Que s’est-il passé ? Pourquoi ? Qu’est-ce qui a marché et que fait-on mieux la prochaine fois ?'],
              ['Synthèse', 0.7, 'Les points importants, et ce qu’on s’exerce à faire avant la prochaine séance.']],
      soft: [['Ouverture', 1, 'Question personnelle : racontez une situation liée à «' + t + ' » qui vous a réussi ou non.'],
             ['Idée centrale', 1.4, 'Un modèle court et simple (3 à 4 principes) avec un exemple.'],
             ['Scénario / jeu de rôle', 2.6, 'Par trois : un joue, un réagit, un observe et donne un retour. On échange les rôles.'],
             ['Exploitation', 1.6, 'Qu’est-ce qui était difficile ? Qu’est-ce qui a marché ? Que feriez-vous autrement ?'],
             ['Synthèse et mise en pratique', 1, 'Chaque participant écrit une chose qu’il fera dès cette semaine.']],
      mix: [['Ouverture', 1, young ? 'Rassemblement en cercle : une chanson, un objet mystère ou une image sur :' + t + '.' : 'Une question qui éveille la curiosité sur :' + t + '.'],
            ['Explication et illustration', 1.6, young ? 'Une histoire ou une illustration avec de vrais objets.' : 'Courte explication avec un exemple et une illustration.'],
            ['Activité', 2.4, young ? 'Activité de mouvement, de création ou jeu en ateliers.' : 'Activité en groupes : une courte tâche pratique.'],
            ['Échange', 1, 'Qu’avons-nous fait ? Qu’avons-nous appris ? Qu’avons-nous préféré ?'],
            ['Synthèse', 0.8, young ? 'Une chanson ou une phrase de conclusion que tous répètent ensemble.' : 'Synthèse en trois points et courte vérification des acquis.']]
    };
    var p = (P[i.kind] || P.know).slice();
    if (n > 1 && last) p[p.length - 1] = ['Synthèse de tout le sujet', 1.2, 'Révision de toutes les séances, puis une courte tâche qui vérifie l’ensemble du sujet.'];
    if (n > 1 && !last && i.kind !== 'skill') p[0] = [p[0][0], p[0][1], (p[0][2] + ' Séance' + (n === 1 ? '' : 'en cours') + ' – partie d’un parcours de plusieurs séances.').replace('  ', ' ')];
    return split(i.minutes, p).map(function (x) { return { name: x[0], minutes: x[1], what: x[2] }; });
  }
  function skeleton(i) {
    var t = i.topic || 'le sujet', S = [];
    for (var n = 1; n <= i.count; n++) {
      var goals = i.kind === 'skill' ? ['L’apprenant saura réaliser :' + t + ' dans le bon ordre', 'L’apprenant repérera les erreurs fréquentes et les corrigera', 'L’apprenant expliquera pourquoi chaque étape est importante']
        : i.kind === 'soft' ? ['L’apprenant repérera ce qui marche ou non dans :' + t, 'L’apprenant exercera la compétence dans un scénario', 'L’apprenant choisira une action à mettre en œuvre']
        : ['L’apprenant expliquera avec ses propres mots :' + t, 'L’apprenant donnera un exemple personnel', 'L’apprenant résoudra seul une courte tâche sur le sujet'];
      S.push({ title: i.count > 1 ? 'Séance' + n + ' sur' + i.count + ': ' + t : t, goals: goals, check: 'Une question de synthèse à laquelle chacun répond seul, ou une courte tâche à la fin.', steps: stepsFor(i, i.count, n === i.count) });
    }
    return { title: 'Plan de cours :' + t, audience: (AUD[i.aud] || '') + (i.audText ? ' – ' + i.audText : ''), notes: ['Ceci est une ossature rapide. Cliquez sur « ✨ Rédiger tout le contenu » pour obtenir des exemples, des questions et des exercices sur le sujet (en hébreu).'], summary: [], sessions: S, skeleton: true, input: i };
  }

  // ---------- תצוגה ----------
  function render(d) {
    cur = d; var i = d.input || input();
    var h = '<div class="ms-doc" id="ms-doc"><h2 class="ms-title">' + esc(d.title) + '</h2>';
    h += '<p class="ms-meta">Public :' + esc(d.audience || AUD[i.aud]) + ' · Type :' + esc(KIND[i.kind] || '') + ' · ' + i.count + ' ' + (i.count > 1 ? 'séances' : 'séance') + ' de' + i.minutes + ' minutes</p>';
    d.sessions.forEach(function (s) {
      h += '<section class="ms-ses"><h3>' + esc(s.title) + '</h3>';
      if (s.goals.length) h += '<p class="ms-lbl">Objectifs opérationnels</p><ul>' + s.goals.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul>';
      h += '<table class="ms-tbl"><thead><tr><th scope="col">Temps</th><th scope="col">Étape</th><th scope="col">Ce que l’on fait</th></tr></thead><tbody>';
      var t = 0;
      s.steps.forEach(function (x) {
        h += '<tr><td class="ms-time">' + t + '–' + (t + x.minutes) + '<br><small>' + x.minutes + ' min</small></td><td class="ms-step">' + esc(x.name) + '</td><td>' + esc(x.what);
        if (x.questions && x.questions.length) h += '<ul class="ms-q">' + x.questions.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul>';
        if (x.materials) h += '<p class="ms-mat">Matériel :' + esc(x.materials) + '</p>';
        h += '</td></tr>'; t += x.minutes;
      });
      h += '</tbody></table>';
      if (s.check) h += '<p class="ms-check"><b>Vérification des acquis :</b>' + esc(s.check) + '</p>';
      h += '</section>';
    });
    if (d.summary && d.summary.length) h += '<section class="ms-ses ms-sum"><h3>Fiche de synthèse pour les apprenants</h3><ul>' + d.summary.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>';
    if (d.notes && d.notes.length) h += '<div class="ms-notes"><b>Notes pour l’animateur :</b><ul>' + d.notes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    h += '<p class="ms-foot">Créé gratuitement sur hakelim.com/limudim/maarach-shiur</p></div>';
    $('ms-out').innerHTML = h; $('ms-res').hidden = false;
    $('ms-ai').hidden = !d.skeleton;
  }

  function claudePrompt(i) {
    return 'Je suis' + (i.aud === 'adults' ? 'formateur/trice auprès de ce public :' : 'enseignant(e) auprès de ce public :') + (AUD[i.aud] || '') + (i.audText ? ' (' + i.audText + ')' : '') + '.\n' +
      'Prépare-moi un plan' + (i.count > 1 ? 'en' + i.count + ' séances, chacune de' : 'de cours de') + i.minutes + ' minutes, sur le sujet :' + (i.topic || '[sujet]') + '.\n' +
      'Type d’apprentissage :' + KIND[i.kind] + '.\n' +
      'Pour chaque séance : 2 à 4 objectifs opérationnels, un tableau horaire (ouverture, apport ou démonstration, exercice, discussion, synthèse), ce que fait l’animateur et ce que font les apprenants, des questions de discussion et une vérification des acquis à la fin.\n' +
      'À la fin : une fiche de synthèse de 5 points pour les apprenants.' + (i.notes ? '\nRemarques :' + i.notes : '') + '\nRédige en français simple.';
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
    var rows = ['Ouverture', 'Apport / démonstration', 'Exercice / activité', 'Discussion et exploitation', 'Synthèse et vérification'].map(function (r) { return '<tr><td style="width:15%">&nbsp;</td><td style="width:20%">' + r + '</td><td>&nbsp;<br>&nbsp;<br>&nbsp;</td><td style="width:18%">&nbsp;</td></tr>'; }).join('');
    return '<html><head><meta charset="utf-8"><style>body{font-family:Arial;direction:ltr}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:8px;text-align:left;vertical-align:top}</style></head><body dir="ltr">' +
      '<h2>Modèle de plan de cours</h2><p>Sujet : ____________________ &nbsp; Public : ______________ &nbsp; Durée : ______ minutes &nbsp; Date : ________</p>' +
      '<p><b>Objectifs opérationnels</b> (l’apprenant saura...) :</p><p>1. ________________________________</p><p>2. ________________________________</p><p>3. ________________________________</p>' +
      '<p><b>Matériel et supports :</b> ________________________________</p>' +
      '<table><tr><th>Temps</th><th>Étape</th><th>Ce que l’on fait (animateur et apprenants)</th><th>Matériel</th></tr>' + rows + '</table>' +
      '<p><b>Vérification des acquis :</b> ________________________________</p><p><b>Bilan après le cours :</b> qu’est-ce qui a marché ? Qu’améliorer ?</p>' +
      '<p style="color:#777;font-size:11px">Modèle de hakelim.com/limudim/maarach-shiur – gratuit, sans inscription</p></body></html>';
  }

  // ---------- תוכן מלא מהשרת ----------
  function fill() {
    if (busy) return; var i = input();
    if (i.topic.length < 3) { $('ms-st').textContent = 'Indiquez d’abord un sujet.'; $('ms-topic').focus(); return; }
    busy = true; $('ms-ai-go').disabled = true; $('ms-go').disabled = true;
    var t0 = Date.now(), tick = setInterval(function () { $('ms-st').textContent = '✨ Rédaction du plan complet...' + Math.round((Date.now() - t0) / 1000) + ' secondes (généralement jusqu’à une minute et demie)'; }, 1000);
    $('ms-st').textContent = '✨ Rédaction du plan complet...';
    used('ai', { kind: i.kind, aud: i.aud, count: i.count });
    var ctl = window.AbortController ? new AbortController() : null; var to = setTimeout(function () { if (ctl) ctl.abort(); }, 200000);
    fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(i), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.text(); }).then(function (t) {
        var d = JSON.parse(t.trim());
        if (d.error === 'quota') throw new Error('La limite quotidienne est atteinte. L’ossature reste ici, et vous pourrez la compléter demain.');
        if (d.error || !d.sessions || !d.sessions.length) throw new Error('Le serveur est très occupé. Réessayez dans une minute, ou copiez la demande pour Claude.');
        d.input = i; render(d); $('ms-st').textContent = '✓ Le plan complet est prêt (en hébreu). Vous pouvez le télécharger en Word ou l’imprimer.';
        used('ai_ok', { cached: !!d.cached });
      }).catch(function (e) { $('ms-st').textContent = (e && e.name === 'AbortError') ? 'La demande a pris trop de temps. Réessayez.' : (e && e.message && /[éè]/.test(e.message) ? e.message : 'Un problème est survenu. Réessayez dans une minute.'); })
      .then(function () { clearInterval(tick); clearTimeout(to); busy = false; $('ms-ai-go').disabled = false; $('ms-go').disabled = false; });
  }

  function loadEx(k, scroll) {
    var go = function () {
      var d = EX && EX[k]; if (!d) return;
      d = JSON.parse(JSON.stringify(d)); setInput(d.input); render(d);
      [].forEach.call(document.querySelectorAll('.ms-chip'), function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-ex') === k ? 'true' : 'false'); });
      $('ms-st').textContent = 'Voici un exemple complet (en hébreu). Changez le sujet et cliquez sur « Construire le plan ».';
      if (scroll) $('ms-res').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (EX) go(); else fetch('/assets/limudim-maarach-ex-fr.json?v=1').then(function (r) { return r.json(); }).then(function (j) { EX = j; go(); }).catch(function () {});
  }

  function init() {
    if (!$('ms-form')) return;
    $('ms-form').addEventListener('submit', function (e) {
      e.preventDefault(); var i = input();
      if (i.topic.length < 3) { $('ms-st').textContent = 'Indiquez un sujet pour le cours.'; $('ms-topic').focus(); return; }
      render(skeleton(i)); $('ms-st').textContent = 'L’ossature est prête. Vous voulez le contenu complet (en hébreu) ? « ✨ Rédiger tout le contenu ».';
      used('build', { kind: i.kind, aud: i.aud, count: i.count, min: i.minutes });
      [].forEach.call(document.querySelectorAll('.ms-chip'), function (c) { c.setAttribute('aria-pressed', 'false'); });
      $('ms-res').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('ms-ai-go').addEventListener('click', fill);
    $('ms-word').addEventListener('click', function () { download('Plan de cours.doc', docHtml()); used('word'); });
    $('ms-print').addEventListener('click', function () { used('print'); window.print(); });
    $('ms-tpl').addEventListener('click', function () { download('Modèle de plan de cours.doc', templateHtml()); used('template'); });
    $('ms-claude').addEventListener('click', function () {
      var t = claudePrompt(input()), b = this;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = '✓ Copié – collez dans Claude'; }, function () { window.prompt('À copier :', t); });
      used('claude');
    });
    [].forEach.call(document.querySelectorAll('.ms-chip'), function (c) { c.addEventListener('click', function () { loadEx(c.getAttribute('data-ex'), true); used('example', { ex: c.getAttribute('data-ex') }); }); });
    var q = (location.search.match(/[?&]ex=([a-z]+)/) || [])[1];
    loadEx(q || 'shvarim', !!q);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
