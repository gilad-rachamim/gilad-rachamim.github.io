/* מוצאים קבוצה – שאלון התאמה לקבוצות ווטסאפ. הרעיון באדיבות אהרן גרינברג.
   ההתאמה מחושבת כאן בדפדפן: התשובות לשאלון לא נשלחות לשום שרת. לשרת נשלחת רק בקשה לקישור של קבוצה אחת. */
(function (root) {
  'use strict';
  var API = 'https://kelim-kvutzot.gilad4049.workers.dev';
  var OPPOSITE = { 'Femmes uniquement': 'Hommes uniquement', 'Hommes uniquement': 'Femmes uniquement' };
  var KINDS = ['Calme – messages importants seulement', 'Conversation tranquille', 'Conversation animée'];
  var SAVE_KEY = 'kv-saved-v1', NEW_DAYS = 21;
  function isNew(g, now) { return !!g.since && ((now || Date.now()) - Date.parse(g.since)) / 864e5 <= NEW_DAYS; }
  /* חיפוש שמור: קבוצות מתאימות שעוד לא הוצגו בטלפון הזה */
  function fresh(saved, groups) {
    if (!saved || !saved.a) return [];
    var seen = saved.seen || [];
    return top(saved.a, groups, 50).filter(function (x) { return seen.indexOf(x.g.id) < 0; });
  }

  /* ניקוד: תחום עניין 30 (עד 60), אזור 25 (קבוצה ארצית 15), גיל 15 (קבוצה לכל הגילאים 10), כל "חשוב לי" 20.
     בלי אף תחום משותף ובלי אף "חשוב לי" משותף – לא מתאים. */
  function score(a, g) {
    var why = [], s = 0, i;
    var ints = (g.interests || []).filter(function (x) { return (a.interests || []).indexOf(x) >= 0; });
    var tags = (g.tags || []).filter(function (x) { return (a.tags || []).indexOf(x) >= 0; });
    for (i = 0; i < (a.tags || []).length; i++) if (OPPOSITE[a.tags[i]] && (g.tags || []).indexOf(OPPOSITE[a.tags[i]]) >= 0) return { score: 0, why: [] };
    if (!ints.length && !tags.length) return { score: 0, why: [] };
    if (ints.length) { s += Math.min(60, ints.length * 30); why.push('Intérêt commun : ' + ints.join(', ')); }
    if (tags.length) { s += tags.length * 20; why.push('Groupe de ' + tags.join(', ')); }
    if (a.region && g.region === a.region && a.region !== 'כל הארץ') { s += 25; why.push('Dans votre région : ' + g.region); }
    else if (g.region === 'כל הארץ') { s += 15; why.push('Groupe national – ouvert à toutes les régions'); }
    else if (a.region === 'כל הארץ') { s += 10; }
    if (a.age && (g.ages || []).indexOf(a.age) >= 0) { s += 15; why.push('Convient à l’âge ' + a.age); }
    else if (!(g.ages || []).length) { s += 10; why.push('Pour tous les âges'); }
    else if (a.age) s -= 10;
    if (a.kind && g.kind) {   // סגנון: שקטה / רגועה / ערה. מי שמבקש שקט לא מקבל קבוצה ערה למעלה
      var K = KINDS.indexOf(a.kind), G2 = KINDS.indexOf(g.kind);
      if (K >= 0 && G2 >= 0) { if (K === G2) { s += 12; why.push('Dans le style demandé : ' + g.kind); } else s -= 8 * Math.abs(K - G2); }
    }
    if (g.ver) { s += VER_BONUS; why.push('Groupe vérifié de ' + g.ver); }   // בונוס קטן: לא עוקף התאמה טובה יותר
    return { score: Math.max(1, s), why: why };
  }
  var VER_BONUS = 8;
  /* ארגונים שותפים: מכל הקבוצות המאומתות, ארגון אחד בשורה עם מספר הקבוצות שלו */
  function partners(groups) {
    var m = {}, out = [];
    (groups || []).forEach(function (g) {
      if (!g.ver) return;
      if (!m[g.ver]) { m[g.ver] = { org: g.ver, url: g.verUrl || '', n: 0 }; out.push(m[g.ver]); }
      m[g.ver].n++; if (!m[g.ver].url && g.verUrl) m[g.ver].url = g.verUrl;
    });
    return out.sort(function (a, b) { return b.n - a.n || (a.org < b.org ? -1 : 1); });
  }
  function top(a, groups, n) {
    return groups.map(function (g) { var r = score(a, g); return { g: g, score: r.score, why: r.why }; })
      .filter(function (x) { return x.score > 0; })
      .sort(function (x, y) { return y.score - x.score || (x.g.name < y.g.name ? -1 : 1); })
      .slice(0, n || 3);
  }
  root.KvutzotMatch = { score: score, top: top, fresh: fresh, isNew: isNew, partners: partners, KINDS: KINDS, VER_BONUS: VER_BONUS };
  if (typeof module === 'object' && module.exports) { module.exports = root.KvutzotMatch; return; }
  if (typeof document === 'undefined') return;

  /* ---------- ממשק ---------- */
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };
  function used(how) { if (window.toolUsed) window.toolUsed('kehila_kvutzot', { how: how }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function post(path, data) {
    return fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().then(function (j) { j._s = r.status; return j; }); });
  }
  var META = null, GROUPS = null;
  function load() {
    if (GROUPS) return Promise.resolve();
    return Promise.all([
      fetch(API + '/meta').then(function (r) { return r.json(); }),
      fetch(API + '/groups').then(function (r) { return r.json(); })
    ]).then(function (x) { META = x[0]; GROUPS = x[1].items || []; });
  }
  function chips(box, list, name) {
    box.innerHTML = list.map(function (v, i) {
      return '<label class="kv-chip"><input type="checkbox" name="' + name + '" value="' + esc(v) + '"><span>' + esc(v) + '</span></label>';
    }).join('');
  }
  function opts(sel, list, first) {
    sel.innerHTML = (first ? '<option value="">' + first + '</option>' : '') + list.map(function (v) { return '<option>' + esc(v) + '</option>'; }).join('');
  }
  function vals(form, name) { return $$('input[name="' + name + '"]:checked', form).map(function (x) { return x.value; }); }

  function answers(f) { return { interests: vals(f, 'int'), tags: vals(f, 'tag'), region: f.region.value, age: f.age.value, kind: f.kind ? f.kind.value : '' }; }
  function lsGet() { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { return null; } }
  function lsSet(v) { try { if (v) localStorage.setItem(SAVE_KEY, JSON.stringify(v)); else localStorage.removeItem(SAVE_KEY); return true; } catch (e) { return false; } }
  function ids(a) { return top(a, GROUPS, 50).map(function (x) { return x.g.id; }); }
  function setForm(f, a) {
    $$('input[name="int"],input[name="tag"]', f).forEach(function (x) { x.checked = (a[x.name === 'int' ? 'interests' : 'tags'] || []).indexOf(x.value) >= 0; });
    f.region.value = a.region || ''; f.age.value = a.age || ''; if (f.kind) f.kind.value = a.kind || '';
  }
  var PAGE_URL = 'https://hakelim.com/kelim/kehila/kvutzot-whatsapp/';
  function card(x, note) {
    var g = x.g;
    var share = 'J’ai trouvé un groupe WhatsApp qui pourrait vous convenir : "' + g.name + '"\n' + PAGE_URL + '#g=' + g.id;
    return '<article class="kv-card" data-id="' + esc(g.id) + '">' + (note ? '<p class="kv-note">' + esc(note) + '</p>' : '') +
      '<h3>' + esc(g.name) + (isNew(g) ? ' <span class="kv-new">Nouveau</span>' : '') + '</h3>' +
      (g.ver ? '<p class="kv-ver"><span class="kv-ver-tag">✓ Groupe vérifié</span> de ' + esc(g.ver) + '</p>' : '') +
      '<p class="kv-desc">' + esc(g.desc) + '</p>' +
      (g.kind ? '<p class="kv-kind">Style : ' + esc(g.kind) + '</p>' : '') +
      (x.why && x.why.length ? '<p class="kv-why"><b>Pourquoi il vous convient :</b> ' + esc(x.why.join(' · ')) + '</p>' : '') +
      '<div class="kv-act"><button class="btn btn-gold" type="button" data-kv-link>Recevoir le lien pour rejoindre</button>' +
      '<a class="kv-share" href="https://wa.me/?text=' + encodeURIComponent(share) + '" target="_blank" rel="noopener" data-kv-share>Envoyer à un ami</a>' +
      '<button class="kv-rep" type="button" data-kv-rep>Signaler le groupe</button></div><p class="kv-msg" role="status"></p></article>';
  }
  function speakable() { return 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'; }
  var SPEAK_LBL = '🔊 Me lire les résultats';
  function readAloud(btn) {
    var ss = window.speechSynthesis;
    if (ss.speaking) { ss.cancel(); btn.textContent = SPEAK_LBL; return; }
    var txt = $$('[data-kv-res] .kv-count, [data-kv-res] .kv-card h3, [data-kv-res] .kv-desc, [data-kv-res] .kv-why').map(function (el) { return el.textContent; }).join('. ');
    var u = new SpeechSynthesisUtterance(txt); u.lang = 'fr-FR'; u.rate = 0.9;
    var he = ss.getVoices().filter(function (v) { return /^(he|iw)/i.test(v.lang); })[0]; if (he) u.voice = he;
    u.onend = function () { btn.textContent = SPEAK_LBL; };
    ss.speak(u); btn.textContent = '⏹ Arrêter la lecture'; used('speak');
  }

  function render(a) {
    var out = $('[data-kv-res]'), list = top(a, GROUPS, 3);
    if (!list.length) {
      out.innerHTML = '<div class="kv-empty"><p><b>Aucun groupe ne correspond exactement pour l’instant.</b> La base ne fait que démarrer, et chaque groupe est vérifié avant d’être mis en ligne.</p>' +
        '<p>Vous pouvez nous signaler que vous cherchez un tel groupe. Sans nom ni téléphone : nous comptons seulement combien de personnes le souhaitent. Quand assez de personnes le demandent, nous chercherons un groupe ou nous en ouvrirons un.</p>' +
        '<button class="btn btn-gold" type="button" data-kv-want>Je veux un groupe comme celui-ci</button><p class="kv-msg" data-kv-want-msg role="status"></p></div>';
      return;
    }
    out.innerHTML = '<p class="kv-count">' + (list.length === 1 ? 'Nous avons trouvé un groupe qui vous correspond :' : (list.length === 2 ? 'Les deux' : 'Les trois') + ' groupes qui vous correspondent le mieux :') + '</p>' +
      (speakable() ? '<p class="kv-tts"><button class="kv-link" type="button" data-kv-speak>' + SPEAK_LBL + '</button></p>' : '') +
      list.map(function (x) { return card(x); }).join('') +
      '<p class="kv-more">Ce n’est pas ce que vous cherchiez ? <button class="kv-link" type="button" data-kv-want>Dites-nous que vous cherchez un autre groupe</button></p><p class="kv-msg" data-kv-want-msg role="status"></p>';
  }

  function drawPartners() {
    var box = $('[data-kv-partners]'); if (!box) return;
    var list = partners(GROUPS);
    box.innerHTML = list.length
      ? '<ul class="kv-partners">' + list.map(function (p) {
          var name = p.url ? '<a href="' + esc(p.url) + '" target="_blank" rel="noopener nofollow">' + esc(p.org) + '</a>' : esc(p.org);
          return '<li><span class="kv-ver-tag">✓</span> ' + name + ' <small>· ' + (p.n === 1 ? 'un seul groupe' : p.n + ' groupes') + '</small></li>';
        }).join('') + '</ul>'
      : '<p class="kv-hint">Pas encore d’organisations partenaires. Les premières à nous rejoindre apparaîtront ici.</p>';
  }
  function bars(weeks) {
    var max = Math.max.apply(null, weeks.map(function (w) { return w.n; }).concat([1]));
    return '<ul class="kv-bars">' + weeks.map(function (w, i) {
      var d = w.w.split('-');
      return '<li><span>' + (i === weeks.length - 1 ? 'Cette semaine' : +d[2] + '.' + +d[1]) + '</span><i style="width:' + Math.round(w.n / max * 100) + '%"></i><b>' + w.n + '</b></li>';
    }).join('') + '</ul>';
  }

  function init() {
    var f = $('[data-kv-form]'); if (!f) return;
    var reg = $('[data-kv-add]');
    load().then(function () {
      chips($('[data-kv-int]'), META.interests, 'int'); chips($('[data-kv-tag]'), META.tags, 'tag');
      opts(f.region, META.regions, 'Toutes les régions'); opts(f.age, META.ages, 'Peu importe');
      if (reg) {
        chips($('[data-kv-aint]'), META.interests, 'aint'); chips($('[data-kv-atag]'), META.tags, 'atag'); chips($('[data-kv-aage]'), META.ages, 'aage');
        opts(reg.region, META.regions);
      }
      drawPartners();
      if (f.kind) opts(f.kind, META.kinds || KINDS, 'Peu importe');
      if (reg && reg.kind) opts(reg.kind, META.kinds || KINDS, 'Inconnu');
      var out = $('[data-kv-res]'), hm = /[#&]g=([a-z0-9]{4,20})/.exec(location.hash), saved = lsGet();
      var shared = hm && GROUPS.filter(function (g) { return g.id === hm[1]; })[0];
      if (shared) {   // חבר שלח קבוצה
        out.innerHTML = card({ g: shared, why: [] }, 'Un ami vous a envoyé ce groupe. Vous voulez en voir d’autres ? Répondez au questionnaire.');
        used('shared_open');
        setTimeout(function () { out.scrollIntoView({ block: 'start' }); }, 50);
      } else if (hm) {
        out.innerHTML = '<p class="kv-err">Le groupe qu’on vous a envoyé n’est plus dans la base. Vous pouvez en chercher un autre avec le questionnaire.</p>';
      } else if (saved && saved.a) {   // חיפוש שמור בטלפון הזה
        setForm(f, saved.a); if (f.save) f.save.checked = true;
        var nw = fresh(saved, GROUPS);
        render(saved.a);
        var forget = ' <button class="kv-link" type="button" data-kv-forget>Effacer la recherche enregistrée</button>';
        out.insertAdjacentHTML('afterbegin', nw.length
          ? '<p class="kv-saved-msg"><b>🔔 ' + (nw.length === 1 ? 'Un nouveau groupe correspond' : 'Ajout de ' + nw.length + ' nouveaux groupes correspondant') + ' à votre recherche enregistrée.</b>' + forget + '</p>'
          : '<p class="kv-demo">Voici les résultats de la recherche enregistrée sur ce téléphone. Aucun nouveau groupe depuis votre dernière visite.' + forget + '</p>');
        saved.seen = ids(saved.a); lsSet(saved);
        if (nw.length) used('saved_new');
      } else {
        // דוגמה מלאה בכניסה הראשונה
        var ex = $('input[name="int"][value="ספורט והליכה"]', f); if (ex) ex.checked = true;
        f.region.value = 'Jérusalem et environs';
        render(answers(f));
        out.insertAdjacentHTML('afterbegin', '<p class="kv-demo">Ceci est un exemple : nous avons choisi « Sport et marche » et la région de Jérusalem. Modifiez les choix et cliquez à nouveau.</p>');
      }
    }).catch(function () {
      $('[data-kv-res]').innerHTML = '<p class="kv-err">Impossible de charger la liste des groupes. Vérifiez votre connexion Internet et actualisez la page.</p>';
    });

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var a = answers(f);
      if (!a.interests.length && !a.tags.length) { $('[data-kv-res]').innerHTML = '<p class="kv-err">Choisissez au moins un centre d’intérêt.</p>'; return; }
      render(a); used('match');
      if (f.save) {
        if (f.save.checked) { if (lsSet({ a: a, seen: ids(a), at: Date.now() })) used('save'); }
        else lsSet(null);
      }
      $('[data-kv-res]').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    document.addEventListener('click', function (e) {
      var t = e.target, card = t.closest && t.closest('.kv-card');
      if (t.matches('[data-kv-link]') && card) {
        t.disabled = true;
        post('/link', { id: card.getAttribute('data-id') }).then(function (j) {
          var m = $('.kv-msg', card);
          if (j.link) {
            t.outerHTML = '<a class="btn btn-gold" href="' + esc(j.link) + '" target="_blank" rel="noopener nofollow">Rejoindre sur WhatsApp</a>';
            m.innerHTML = 'Avant d’entrer : lisez les règles de sécurité ci-dessous. Si quelque chose ne va pas dans le groupe, quittez-le et signalez-le.' +
              ' <button class="kv-link" type="button" data-kv-broken>Le lien ne fonctionne pas ?</button>';
            used('link');
          } else { m.textContent = j.error || 'Un problème est survenu. Réessayez.'; t.disabled = false; }
        }).catch(function () { $('.kv-msg', card).textContent = 'Pas de connexion. Réessayez.'; t.disabled = false; });
      }
      if (t.matches('[data-kv-broken]') && card) {
        t.disabled = true;
        post('/broken', { id: card.getAttribute('data-id') }).then(function () {
          t.outerHTML = '<span class="kv-ok">Merci. Nous demanderons un nouveau lien à l’administrateur. En attendant, vous pouvez essayer un autre groupe.</span>'; used('broken');
        }).catch(function () { t.disabled = false; });
      }
      if (t.matches('[data-kv-speak]')) readAloud(t);
      if (t.matches('[data-kv-share]')) used('share');
      if (t.matches('[data-kv-forget]')) { lsSet(null); if (f.save) f.save.checked = false; t.parentNode.textContent = 'La recherche enregistrée a été effacée du téléphone.'; }
      if (t.matches('[data-kv-rep]') && card) {
        var why = window.prompt('Qu’est-ce qui ne va pas dans ce groupe ? (facultatif)') ;
        if (why === null) return;
        post('/report', { id: card.getAttribute('data-id'), why: why }).then(function () {
          $('.kv-msg', card).textContent = 'Merci. Le signalement a bien été reçu. Un groupe signalé deux fois est retiré jusqu’à vérification.'; t.disabled = true; used('report');
        });
      }
      if (t.matches('[data-kv-want]')) {
        var a = answers(f), msg = $('[data-kv-want-msg]');
        if (!a.interests.length && !a.tags.length) { msg.textContent = 'Choisissez d’abord un centre d’intérêt dans le questionnaire.'; return; }
        t.disabled = true;
        var wl = a.interests.length ? a.interests.slice(0, 3) : [''];
        Promise.all(wl.map(function (it) { return post('/want', { interest: it, region: a.region, age: a.age, tag: a.tags[0] || '' }); })).then(function (all) {
          var j = all.filter(function (x) { return x.n; }).sort(function (x, y) { return y.n - x.n; })[0] || all[0];
          msg.textContent = j.error ? j.error : 'C’est noté. Merci ! ' + (j.n > 1 ? 'Nombre d’autres personnes ayant demandé un tel groupe : ' + (j.n - 1) + '.' : 'Vous êtes la première personne à demander un tel groupe.');
          used('want');
        }).catch(function () { msg.textContent = 'Pas de connexion. Réessayez.'; t.disabled = false; });
      }
    });

    if (reg) reg.addEventListener('submit', function (e) {
      e.preventDefault();
      var r = $('.res', reg);
      var data = { name: reg.gname.value, desc: reg.gdesc.value, link: reg.glink.value.trim(), region: reg.region.value,
        interests: vals(reg, 'aint'), ages: vals(reg, 'aage'), tags: vals(reg, 'atag'), kind: reg.kind ? reg.kind.value : '', ok18: reg.ok18.checked, hp: reg._honey.value };
      r.textContent = 'Envoi...';
      post('/add', data).then(function (j) {
        if (j.error) { r.textContent = j.error; return; }
        reg.reset();
        r.innerHTML = '<b>Le groupe a été enregistré et attend d’être approuvé.</b> Après vérification, il apparaîtra dans les correspondances.<br>Conservez le code de gestion : il vous permet de retirer le groupe quand vous le souhaitez :<br><code class="kv-code" dir="ltr">' + esc(j.id) + ' / ' + esc(j.key) + '</code>';
        used('add');
      }).catch(function () { r.textContent = 'Pas de connexion. Réessayez.'; });
    });

    var rl = $('[data-kv-relink]');
    if (rl) rl.addEventListener('submit', function (e) {
      e.preventDefault();
      var parts = rl.code.value.split('/').map(function (s) { return s.trim(); }), r = $('.res', rl);
      r.textContent = 'Envoi...';
      post('/relink', { id: parts[0], key: parts[1], link: rl.nlink.value.trim() }).then(function (j) {
        r.textContent = j.ok ? (j.st === 'live' ? 'Le lien a été remplacé et le groupe réapparaît dans les correspondances.' : 'Le lien a été remplacé.') : (j.error || 'Échec de l’opération.');
        if (j.ok) used('relink');
      }).catch(function () { r.textContent = 'Pas de connexion. Réessayez.'; });
    });
    var stt = $('[data-kv-stats]');
    if (stt) stt.addEventListener('submit', function (e) {
      e.preventDefault();
      var parts = stt.code.value.split('/').map(function (s) { return s.trim(); }), r = $('.res', stt);
      r.textContent = 'Vérification...';
      post('/stats', { id: parts[0], key: parts[1] }).then(function (j) {
        if (j.error) { r.textContent = j.error; return; }
        var ST = { live: 'Affiché dans les correspondances', pending: 'En attente de vérification', hidden: 'Masqué pour le moment', rejected: 'Non approuvé' };
        r.innerHTML = '<b>' + esc(j.name) + '</b> · ' + (ST[j.st] || '') + (j.ver ? ' · ✓ vérifié' : '') + '<br>' +
          'Demandes de lien pour rejoindre cette semaine : <b>' + j.week + '</b> · la semaine dernière : <b>' + j.prev + '</b> · ces huit dernières semaines : <b>' + j.total + '</b>' +
          bars(j.weeks) + '<span class="kv-hint">Chaque personne n’est comptée qu’une fois par jour. Nous ne savons pas qui a demandé, ni si elle a fini par rejoindre le groupe.</span>';
        used('stats');
      }).catch(function () { r.textContent = 'Pas de connexion. Réessayez.'; });
    });
    var rm = $('[data-kv-rm]');
    if (rm) rm.addEventListener('submit', function (e) {
      e.preventDefault();
      var parts = rm.code.value.split('/').map(function (s) { return s.trim(); }), r = $('.res', rm);
      post('/remove', { id: parts[0], key: parts[1] }).then(function (j) { r.textContent = j.ok ? 'Le groupe a été retiré.' : (j.error || 'Échec de l’opération.'); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
}(typeof window !== 'undefined' ? window : globalThis));
