// Pages "Heure de mettre les téfilines à <Ville>" en français : src/pages/kodesh/tefillin/fr/<ville>/index.html (copie adaptée de tools/tefillin_city_pages.js).
// Head et scripts repris de la page principale /kodesh/tefillin/fr/, qui n'est pas modifiée.
// Lancement : node tools/tefillin_city_pages_fr.js
'use strict';
process.env.TZ = 'Asia/Jerusalem';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const H = vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'assets/vendor/hebcal-bundle/hebcal-core-6.14.7.min.js'), 'utf8') + ';hebcal');
const S = require(path.join(ROOT, 'assets/kodesh-shabat-fr.js'));
const LOCAL = require('./shabat_local_fr.js');
const CITIES = S.CITIES, HOME = '/kodesh/tefillin/fr/', ZM = '/kodesh/zmanim/', SHABAT = S.HOME;
const OUT = path.join(ROOT, 'src/pages/kodesh/tefillin/fr');
const NOW = new Date(); NOW.setHours(12, 0, 0, 0);

// ---- outil et style repris de la page principale en français
const MAIN = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8').split(String.fromCharCode(13)).join('');
const MAIN_META = JSON.parse(MAIN.match(/<!--meta\s*(\{[\s\S]*?\})\s*-->/)[1]);
const HEAD = MAIN_META.head.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
const FOOT = MAIN_META.foot;
const de = n => /^([AEIOUÉ]|Hébron)/.test(n) ? 'd’' + n : 'de ' + n;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const TABLE_CSS = '<style>.tf-tbl-wrap{overflow-x:auto}.tf-tbl{width:100%;border-collapse:collapse;font-size:.88rem;text-align:center}.tf-tbl th,.tf-tbl td{padding:.35rem .2rem;border-bottom:1px solid rgba(212,176,98,.25)}.tf-tbl th{color:var(--gold)}.tf-tbl caption{caption-side:bottom;padding-top:.5rem;font-size:.85rem}</style>';
function tool(c) {
  return `<div class="tool tf-card" id="tf" data-place="${c[3]},${c[4]}" data-name="${c[1]}">
  <div class="tf-status" id="tf-status" aria-live="polite"><b>Calcul du coucher du soleil ${c[2]}…</b></div>
  <div class="tf-times" id="tf-times"></div>
  <button type="button" class="tf-done" id="tf-done">J’ai mis les téfilines ✓</button>
  <button type="button" class="tf-ptur" id="tf-ptur">J’étais dispensé aujourd’hui</button>
  <p class="tf-toast" id="tf-toast" aria-live="polite" hidden></p>
  <div class="tf-week" id="tf-week" aria-label="La semaine écoulée. Touchez un jour passé : mis / dispensé"></div>
  <p class="tf-streak" id="tf-streak"></p>
  <div class="tf-game" id="tf-game">
    <div class="tf-lvl"><span class="tf-pts" id="tf-pts">0</span><span>points</span><b id="tf-lvl">Premier pas</b></div>
    <div class="tf-bar" aria-hidden="true"><i id="tf-bar"></i></div>
    <p class="tf-next" id="tf-next"></p>
    <p class="tf-cheer" id="tf-cheer"></p>
  </div>
  <div class="tf-place">
    <label for="tf-city">Lieu :</label>
    <select id="tf-city"></select>
    <button type="button" class="btn btn-sm btn-line" id="tf-gps">📍 Ma position</button>
  </div>
  <p class="tf-msg" id="tf-gps-msg"></p>
  <div class="tf-row"><label for="tf-before">Rappel avant le coucher du soleil ${c[2]}</label>
    <select id="tf-before"><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">1 heure</option><option value="90">1 h 30</option></select></div>
  <div class="tf-btns">
    <button type="button" class="btn btn-gold" id="tf-ics">📅 Agenda de six mois</button>
    <button type="button" class="btn btn-line" id="tf-notif">🔔 Activer les notifications</button>
  </div>
  <p class="tf-msg" id="tf-ics-msg"></p>
</div>`;
}

// ---- calculs (comme le moteur : machikir de hebcal, et 66 minutes proportionnelles avant le netz)
const fmt = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jerusalem' });
const t = d => fmt.format(d);
const hdm = d => d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear();
const gl = c => new H.GeoLocation(c[1], c[3], c[4], 0, 'Asia/Jerusalem');
const Z = (c, d) => new H.Zmanim(gl(c), d, false);
const tod = d => d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
function day(c, d) {
  const z = Z(c, d), sr = z.sunrise(), ss = z.sunset(), sz = (ss - sr) / 720;
  return { d, sr, ss, msh: z.misheyakir(), msh66: new Date(sr.getTime() - 66 * sz), tz: z.tzeit(8.5), mz: sz / 60000 };
}
function year(c) {
  const out = [];
  for (let i = 0; i < 365; i++) { const d = new Date(NOW); d.setDate(d.getDate() + i); out.push(day(c, d)); }
  const by = (k, f) => out.reduce((a, b) => f(tod(b[k]), tod(a[k])) ? b : a);
  return { mshE: by('msh', (x, y) => x < y), mshL: by('msh', (x, y) => x > y), m66E: by('msh66', (x, y) => x < y), m66L: by('msh66', (x, y) => x > y),
    setE: by('ss', (x, y) => x < y), setL: by('ss', (x, y) => x > y) };
}
const gap = (a, b) => Math.round((a - b) / 60000);

function faqLd(qa) {
  return '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) }) + '</script>';
}
function faqHtml(qa) {
  return '<section class="k-sec seo-faq" aria-labelledby="seo-faq-h">\n  <h2 id="seo-faq-h">Questions et réponses</h2>\n' +
    qa.map(([q, a]) => `  <details><summary>${q}</summary><p>${a}</p></details>`).join('\n') + '\n</section>';
}
function chips(cur) {
  return '<nav class="sb-chips" aria-label="Heure des téfilines dans d’autres villes">' + CITIES.map(c => `<a href="${HOME}${c[0]}/"${c[0] === cur ? ' aria-current="page"' : ''}>${c[1]}</a>`).join('') + '</nav>';
}
function write(dir, meta, body) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), '<!--meta ' + JSON.stringify(meta, null, 2) + ' -->\n' + body, 'utf8');
}
function dist(a, b) { const r = Math.PI / 180, x = (b[4] - a[4]) * r * Math.cos((a[3] + b[3]) / 2 * r), y = (b[3] - a[3]) * r; return Math.sqrt(x * x + y * y) * 6371; }

const mins = n => n === 1 ? 'une minute' : n + ' minutes';
const hours = ms => { const m = Math.round(ms / 60000), h = Math.floor(m / 60), r = m % 60; return h + ' heures' + (r ? ' et ' + mins(r) : ''); };
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
// sur un an : le 1er et le 15 de chaque mois
function table(c) {
  const rows = [];
  for (let m = 0; m < 12; m++) for (const dd of [1, 15]) {
    const d = new Date(NOW.getFullYear(), NOW.getMonth() + 1 + m, dd, 12), x = day(c, d);
    rows.push(`<tr><th scope="row">${dd === 1 ? '1er' : dd} ${MONTHS[d.getMonth()]}</th><td>${t(x.msh66)}</td><td>${t(x.msh)}</td><td>${t(x.sr)}</td><td>${t(x.ss)}</td><td>${t(x.tz)}</td></tr>`);
  }
  const a = new Date(NOW.getFullYear(), NOW.getMonth() + 1, 1), b = new Date(NOW.getFullYear(), NOW.getMonth() + 12, 15);
  return `<div class="tf-tbl-wrap" tabindex="0" role="region" aria-label="Tableau des horaires des téfilines ${c[2]}"><table class="tf-tbl">
  <caption>Horaires des téfilines ${c[2]}, de ${MONTHS[a.getMonth()]} ${a.getFullYear()} à ${MONTHS[b.getMonth()]} ${b.getFullYear()}, à l’heure d’Israël (heure d’été comprise).</caption>
  <thead><tr><th scope="col">Date</th><th scope="col">Tôt*</th><th scope="col">Machikir</th><th scope="col">Netz</th><th scope="col">Coucher</th><th scope="col">Étoiles</th></tr></thead>
  <tbody>
${rows.join('\n')}
  </tbody></table></div>`;
}
// jours le plus court et le plus long, du machikir au coucher du soleil
function span(c) {
  let lo = null, hi = null, rl = null, rh = null;
  for (let i = 0; i < 365; i++) {
    const d = new Date(NOW); d.setDate(d.getDate() + i);
    const x = day(c, d), len = x.ss - x.msh;
    if (!lo || len < lo.len) lo = { len, x };
    if (!hi || len > hi.len) hi = { len, x };
    const m = x.sr.getHours() * 60 + x.sr.getMinutes();
    if (!rl || m < rl.m) rl = { m, x };
    if (!rh || m > rh.m) rh = { m, x };
  }
  return { lo, hi, rl, rh };
}

const JER = CITIES[0];
CITIES.forEach(function (c) {
  const name = c[1], loc = c[2], L = LOCAL[c[0]];
  if (!L) throw new Error('Faits locaux manquants pour ' + name);
  const X = day(c, NOW), Y = year(c), S2 = span(c), date = hdm(NOW);
  const msh = t(X.msh), m66 = t(X.msh66), rise = t(X.sr), set = t(X.ss);
  const near = CITIES.filter(o => o[0] !== c[0]).map(o => [o, dist(c, o)]).sort((a, b) => a[1] - b[1]).slice(0, 4);
  const nearHtml = near.map(x => { const n = day(x[0], NOW); return `<li><a href="${HOME}${x[0][0]}/">Téfilines ${x[0][2]}</a> : à environ ${Math.max(1, Math.round(x[1]))} km ${de(name)}, machikir <bdi>${t(n.msh)}</bdi> et coucher du soleil <bdi>${t(n.ss)}</bdi></li>`; }).join('\n    ');
  const ref = c[0] === JER[0] ? CITIES[1] : JER;
  // écart avec la ville de référence, en été et en hiver
  const cmp = d => {
    const a = day(c, d), b = day(ref, d);
    const w = (x, y) => Math.abs(gap(x, y)) < 1 ? 'presque à la même minute qu’' + ref[2] : mins(Math.abs(gap(x, y))) + (x < y ? ' plus tôt qu’' : ' plus tard qu’') + ref[2];
    return `le machikir ${loc} tombe ${w(a.msh, b.msh)}, et le coucher du soleil ${w(a.ss, b.ss)}`;
  };
  const Y0 = NOW.getFullYear() + 1, june = cmp(new Date(Y0, 5, 21, 12)), dec = cmp(new Date(NOW.getFullYear(), 11, 21, 12));
  const geo = L.geo.replace(/\s*[^.]*sortie de Chabbat[^.]*\./g, '').trim();
  const L1 = `${hours(S2.lo.len)} (le ${hdm(S2.lo.x.d)}, de ${t(S2.lo.x.msh)} à ${t(S2.lo.x.ss)})`;
  const L2 = `${hours(S2.hi.len)} (le ${hdm(S2.hi.x.d)}, de ${t(S2.hi.x.msh)} à ${t(S2.hi.x.ss)})`;

  const qa = [
    [`À partir de quelle heure mettre les téfilines ${loc} aujourd’hui ?`, `Le ${date}, on peut les mettre ${loc} à partir du machikir, à ${msh}, et selon certains décisionnaires de notre époque à partir de ${m66}. Pour un autre jour, la page contient un tableau.`],
    [`Jusqu’à quelle heure mettre les téfilines ${loc} ?`, `Jusqu’au coucher du soleil ${loc} : le ${date} à ${set}, et au cours de l’année entre ${t(Y.setE.ss)} et ${t(Y.setL.ss)}.`],
    [`Quand le machikir est-il le plus tôt et le plus tard ${loc} ?`, `Le plus tôt ${loc} : le ${hdm(Y.mshE.d)}, à ${t(Y.mshE.msh)}. Le plus tard : le ${hdm(Y.mshL.d)}, à ${t(Y.mshL.msh)}.`],
    [`Combien de temps a-t-on ${loc} pour mettre les téfilines un jour d’hiver ?`, `Entre le machikir et le coucher du soleil ${loc}, on dispose le jour le plus court de l’année de ${L1}, et le jour le plus long de ${L2}.`],
    [`En quoi les horaires des téfilines ${loc} diffèrent-ils de ceux ${de(ref[1])} ?`, `Fin juin, ${june}. Fin décembre, ${dec}.`],
    [`Comment recevoir un rappel des téfilines ${loc} ?`, `Dans l’outil, appuyez sur « Agenda de six mois » et ouvrez le fichier sur le téléphone. Chaque rappel est calculé d’après le coucher du soleil ${loc} du jour même, gratuitement et sans inscription.`]
  ];
  let title = `Heure de mettre les téfilines ${loc} aujourd’hui`;
  if (title.length > 65) title = `Heure de mettre les téfilines ${loc}`;
  let description = `Heure de mettre les téfilines ${loc} : machikir et coucher du soleil du jour, tableau sur un an et rappel dans l’agenda. Gratuit, sans inscription.`;
  if (description.length > 160) description = `Heure de mettre les téfilines ${loc} : machikir, coucher du soleil, tableau sur un an et rappel. Gratuit.`;
  if (title.length > 65 || description.length < 110 || description.length > 160) throw new Error('Longueur meta : ' + name);
  const meta = {
    site: 'kodesh', nav: 'rabanim', lang: 'fr', crumb_root: 'Outils juifs', tool: 'tefillin_ir_fr',
    title, description,
    og_title: `Heure de mettre les téfilines ${loc}`,
    priority: '0.6',
    crumbs: [['Heure des téfilines', HOME], [name, null]],
    head: HEAD + TABLE_CSS + faqLd(qa), foot: FOOT
  };
  if (MAIN_META.og_image) meta.og_image = MAIN_META.og_image;
  const body = `<header class="k-hero">
  <h1>Heure de mettre les téfilines ${loc} : à partir de quand et jusqu’à quand</h1>
  <p class="sub">Machikir et coucher du soleil ${loc} aujourd’hui, temps restant, rappel et tableau sur un an. Gratuit, sans inscription et sans publicité.</p>
</header>
${tool(c)}
<!--seo-txt-->
<section class="k-sec seo-txt" aria-labelledby="seo-h">
  <h2 id="seo-h">Horaires des téfilines ${loc} aujourd’hui, ${date}</h2>
  <p>${cap(loc)}, on met aujourd’hui les téfilines de <bdi>${msh}</bdi> (machikir) à <bdi>${set}</bdi> (coucher du soleil), et le netz (lever du soleil) est à <bdi>${rise}</bdi>. Selon certains décisionnaires de notre époque (66 minutes proportionnelles avant le netz), le temps commence ${loc} à <bdi>${m66}</bdi> ; qui souhaite s’appuyer sur cet avis demandera à son rav.</p>
  <h3>Tableau des horaires des téfilines ${loc} sur un an</h3>
  ${table(c)}
  <p class="note">* Tôt : selon certains décisionnaires de notre époque. Le tableau ${de(name)} est calculé au niveau de la mer.</p>
  <h3>Comment les horaires changent ${loc} au fil de l’année</h3>
  <p>Le machikir ${loc} varie entre <bdi>${t(Y.mshE.msh)}</bdi> (${hdm(Y.mshE.d)}) et <bdi>${t(Y.mshL.msh)}</bdi> (${hdm(Y.mshL.d)}). Le coucher du soleil le plus précoce ${loc} est à <bdi>${t(Y.setE.ss)}</bdi> (${hdm(Y.setE.d)}), et le plus tardif à <bdi>${t(Y.setL.ss)}</bdi> (${hdm(Y.setL.d)}). Le jour le plus court, on dispose ${loc} de ${L1}, et le jour le plus long de ${L2}.</p>
  <p>Le netz ${loc} change lui aussi : le plus tôt est à <bdi>${t(S2.rl.x.sr)}</bdi> (${hdm(S2.rl.x.d)}) et le plus tard à <bdi>${t(S2.rh.x.sr)}</bdi> (${hdm(S2.rh.x.d)}). Celui qui prie vatikin ${loc} met les téfilines avant le netz, à partir du machikir, et trouve les deux heures de chaque période dans le tableau.</p>
  <p>La sortie des étoiles ${loc} aujourd’hui, ${date}, est à <bdi>${t(X.tz)}</bdi>. Les horaires ${loc} se mettent à jour chaque jour dans l’outil en haut de la page, où vous pouvez aussi choisir un autre lieu ou votre position.</p>
  <h3>${name} : le lieu et le coucher du soleil</h3>
  <p>${geo}</p>
  <h3>${name} comparée à ${ref[1]}</h3>
  <p>En été, le 21.6.${Y0}, ${june}. En hiver, le 21.12.${NOW.getFullYear()}, ${dec}.</p>
  <h3>Les villes proches ${de(name)}</h3>
  <ul>
    ${nearHtml}
  </ul>
  <p><a href="${HOME}">L’ordre complet de la pose des téfilines</a> · <a href="${ZM}${c[0]}/fr/">Zmanim ${loc}</a> · <a href="${SHABAT}${c[0]}/fr/">Horaire Chabbat ${loc}</a></p>
</section>
${faqHtml(qa)}
<!--/seo-txt-->
<section class="k-sec" aria-labelledby="tf-other-h">
  <h2 id="tf-other-h">Heure des téfilines dans d’autres villes</h2>
  ${chips(c[0])}
</section>
`;
  write(path.join(OUT, c[0]), meta, body);
});
console.log(CITIES.length, 'pages écrites dans', path.relative(ROOT, OUT));
