// "Tefillin time in <City>" pages in English: src/pages/kodesh/tefillin/en/<city>/index.html (adapted copy of tools/tefillin_city_pages_fr.js).
// Head and scripts are taken from the main page /kodesh/tefillin/en/, which is not modified.
// Run: node tools/tefillin_city_pages_en.js
'use strict';
process.env.TZ = 'Asia/Jerusalem';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const H = vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'assets/vendor/hebcal-bundle/hebcal-core-6.14.7.min.js'), 'utf8') + ';hebcal');
const S = require(path.join(ROOT, 'assets/kodesh-shabat-en.js'));
const LOCAL = require('./shabat_local_en.js');
const CITIES = S.CITIES, HOME = '/kodesh/tefillin/en/', ZM = '/kodesh/zmanim/', SHABAT = S.HOME;
const OUT = path.join(ROOT, 'src/pages/kodesh/tefillin/en');
const NOW = new Date(); NOW.setHours(12, 0, 0, 0);

// ---- tool and style taken from the English main page
const MAIN = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8').split(String.fromCharCode(13)).join('');
const MAIN_META = JSON.parse(MAIN.match(/<!--meta\s*(\{[\s\S]*?\})\s*-->/)[1]);
const HEAD = MAIN_META.head.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
const FOOT = MAIN_META.foot;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const TABLE_CSS = '<style>.tf-tbl-wrap{overflow-x:auto}.tf-tbl{width:100%;border-collapse:collapse;font-size:.88rem;text-align:center}.tf-tbl th,.tf-tbl td{padding:.35rem .2rem;border-bottom:1px solid rgba(212,176,98,.25)}.tf-tbl th{color:var(--gold)}.tf-tbl caption{caption-side:bottom;padding-top:.5rem;font-size:.85rem}</style>';
function tool(c) {
  return `<div class="tool tf-card" id="tf" data-place="${c[3]},${c[4]}" data-name="${c[1]}">
  <div class="tf-status" id="tf-status" aria-live="polite"><b>Calculating sunset ${c[2]}…</b></div>
  <div class="tf-times" id="tf-times"></div>
  <button type="button" class="tf-done" id="tf-done">I put on tefillin ✓</button>
  <button type="button" class="tf-ptur" id="tf-ptur">I was exempt today</button>
  <p class="tf-toast" id="tf-toast" aria-live="polite" hidden></p>
  <div class="tf-week" id="tf-week" aria-label="The past week. Tap a past day: put on / exempt"></div>
  <p class="tf-streak" id="tf-streak"></p>
  <div class="tf-game" id="tf-game">
    <div class="tf-lvl"><span class="tf-pts" id="tf-pts">0</span><span>points</span><b id="tf-lvl">First step</b></div>
    <div class="tf-bar" aria-hidden="true"><i id="tf-bar"></i></div>
    <p class="tf-next" id="tf-next"></p>
    <p class="tf-cheer" id="tf-cheer"></p>
  </div>
  <div class="tf-place">
    <label for="tf-city">Location:</label>
    <select id="tf-city"></select>
    <button type="button" class="btn btn-sm btn-line" id="tf-gps">📍 My location</button>
  </div>
  <p class="tf-msg" id="tf-gps-msg"></p>
  <div class="tf-row"><label for="tf-before">Reminder before sunset ${c[2]}</label>
    <select id="tf-before"><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">1 hour</option><option value="90">1.5 hours</option></select></div>
  <div class="tf-btns">
    <button type="button" class="btn btn-gold" id="tf-ics">📅 Six-month calendar</button>
    <button type="button" class="btn btn-line" id="tf-notif">🔔 Turn on notifications</button>
  </div>
  <p class="tf-msg" id="tf-ics-msg"></p>
</div>`;
}

// ---- calculations (same as the engine: hebcal misheyakir, and 66 proportional minutes before netz)
const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jerusalem' });
const t = d => fmt.format(d);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const hdm = d => d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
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
  return '<section class="k-sec seo-faq" aria-labelledby="seo-faq-h">\n  <h2 id="seo-faq-h">Questions and answers</h2>\n' +
    qa.map(([q, a]) => `  <details><summary>${q}</summary><p>${a}</p></details>`).join('\n') + '\n</section>';
}
function chips(cur) {
  return '<nav class="sb-chips" aria-label="Tefillin times in other cities">' + CITIES.map(c => `<a href="${HOME}${c[0]}/"${c[0] === cur ? ' aria-current="page"' : ''}>${c[1]}</a>`).join('') + '</nav>';
}
function write(dir, meta, body) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), '<!--meta ' + JSON.stringify(meta, null, 2) + ' -->\n' + body, 'utf8');
}
function dist(a, b) { const r = Math.PI / 180, x = (b[4] - a[4]) * r * Math.cos((a[3] + b[3]) / 2 * r), y = (b[3] - a[3]) * r; return Math.sqrt(x * x + y * y) * 6371; }

const mins = n => n === 1 ? 'one minute' : n + ' minutes';
const hours = ms => { const m = Math.round(ms / 60000), h = Math.floor(m / 60), r = m % 60; return h + ' hours' + (r ? ' and ' + mins(r) : ''); };
// one year: the 1st and 15th of each month
function table(c) {
  const rows = [];
  for (let m = 0; m < 12; m++) for (const dd of [1, 15]) {
    const d = new Date(NOW.getFullYear(), NOW.getMonth() + 1 + m, dd, 12), x = day(c, d);
    rows.push(`<tr><th scope="row">${dd} ${MONTHS[d.getMonth()]}</th><td>${t(x.msh66)}</td><td>${t(x.msh)}</td><td>${t(x.sr)}</td><td>${t(x.ss)}</td><td>${t(x.tz)}</td></tr>`);
  }
  const a = new Date(NOW.getFullYear(), NOW.getMonth() + 1, 1), b = new Date(NOW.getFullYear(), NOW.getMonth() + 12, 15);
  return `<div class="tf-tbl-wrap" tabindex="0" role="region" aria-label="Table of tefillin times ${c[2]}"><table class="tf-tbl">
  <caption>Tefillin times ${c[2]}, from ${MONTHS[a.getMonth()]} ${a.getFullYear()} to ${MONTHS[b.getMonth()]} ${b.getFullYear()}, in Israel time (daylight saving time included).</caption>
  <thead><tr><th scope="col">Date</th><th scope="col">Early*</th><th scope="col">Misheyakir</th><th scope="col">Netz</th><th scope="col">Sunset</th><th scope="col">Stars</th></tr></thead>
  <tbody>
${rows.join('\n')}
  </tbody></table></div>`;
}
// shortest and longest days, from misheyakir to sunset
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
  if (!L) throw new Error('Missing local facts for ' + name);
  const X = day(c, NOW), Y = year(c), S2 = span(c), date = hdm(NOW);
  const msh = t(X.msh), m66 = t(X.msh66), rise = t(X.sr), set = t(X.ss);
  const near = CITIES.filter(o => o[0] !== c[0]).map(o => [o, dist(c, o)]).sort((a, b) => a[1] - b[1]).slice(0, 4);
  const nearHtml = near.map(x => { const n = day(x[0], NOW); return `<li><a href="${HOME}${x[0][0]}/">Tefillin ${x[0][2]}</a>: about ${Math.max(1, Math.round(x[1]))} km from ${name}, misheyakir <bdi>${t(n.msh)}</bdi> and sunset <bdi>${t(n.ss)}</bdi></li>`; }).join('\n    ');
  const ref = c[0] === JER[0] ? CITIES[1] : JER;
  // difference from the reference city, summer and winter
  const cmp = d => {
    const a = day(c, d), b = day(ref, d);
    const w = (x, y) => Math.abs(gap(x, y)) < 1 ? 'at almost the same minute as ' + ref[2] : mins(Math.abs(gap(x, y))) + (x < y ? ' earlier than ' : ' later than ') + ref[2];
    return `misheyakir ${loc} falls ${w(a.msh, b.msh)}, and sunset ${w(a.ss, b.ss)}`;
  };
  const Y0 = NOW.getFullYear() + 1, june = cmp(new Date(Y0, 5, 21, 12)), dec = cmp(new Date(NOW.getFullYear(), 11, 21, 12));
  const geo = L.geo.replace(/\s*[^.]*end of Shabbat[^.]*\./g, '').trim();
  const L1 = `${hours(S2.lo.len)} (on ${hdm(S2.lo.x.d)}, from ${t(S2.lo.x.msh)} to ${t(S2.lo.x.ss)})`;
  const L2 = `${hours(S2.hi.len)} (on ${hdm(S2.hi.x.d)}, from ${t(S2.hi.x.msh)} to ${t(S2.hi.x.ss)})`;

  const qa = [
    [`From what time can I put on tefillin ${loc} today?`, `On ${date}, tefillin may be put on ${loc} from misheyakir, at ${msh}, and according to some contemporary halachic authorities from ${m66}. For another day, see the table on this page.`],
    [`Until what time can I put on tefillin ${loc}?`, `Until sunset ${loc}: on ${date} at ${set}, and over the year between ${t(Y.setE.ss)} and ${t(Y.setL.ss)}.`],
    [`When is misheyakir earliest and latest ${loc}?`, `Earliest ${loc}: on ${hdm(Y.mshE.d)}, at ${t(Y.mshE.msh)}. Latest: on ${hdm(Y.mshL.d)}, at ${t(Y.mshL.msh)}.`],
    [`How long do I have to put on tefillin ${loc} on a winter day?`, `Between misheyakir and sunset ${loc}, you have ${L1} on the shortest day of the year, and ${L2} on the longest.`],
    [`How do tefillin times ${loc} differ from those ${ref[2]}?`, `In late June, ${june}. In late December, ${dec}.`],
    [`How can I get a tefillin reminder ${loc}?`, `In the tool, tap “Six-month calendar” and open the file on your phone. Each reminder is calculated from that day’s sunset ${loc}, free and with no sign-up.`]
  ];
  let title = `Tefillin time in ${name} today`;
  if (title.length > 65) title = `Tefillin time in ${name}`;
  let description = `Tefillin time in ${name}: today’s misheyakir and sunset, a one-year table and a calendar reminder. Free, with no sign-up.`;
  if (description.length > 160) description = `Tefillin time in ${name}: misheyakir, sunset, a one-year table and a reminder. Free.`;
  if (title.length > 65 || description.length < 110 || description.length > 160) throw new Error('Meta length: ' + name);
  const meta = {
    site: 'kodesh', nav: 'rabanim', lang: 'en', crumb_root: 'Jewish tools', tool: 'tefillin_ir_en',
    title, description,
    og_title: `Tefillin time in ${name}`,
    priority: '0.6',
    crumbs: [['Tefillin times', HOME], [name, null]],
    head: HEAD + TABLE_CSS + faqLd(qa), foot: FOOT
  };
  if (MAIN_META.og_image) meta.og_image = MAIN_META.og_image;
  const body = `<header class="k-hero">
  <h1>Tefillin time in ${name}: from when and until when</h1>
  <p class="sub">Today’s misheyakir and sunset ${loc}, time remaining, a reminder and a one-year table. Free, with no sign-up and no ads.</p>
</header>
${tool(c)}
<!--seo-txt-->
<section class="k-sec seo-txt" aria-labelledby="seo-h">
  <h2 id="seo-h">Tefillin times ${loc} today, ${date}</h2>
  <p>${cap(loc)}, tefillin are put on today from <bdi>${msh}</bdi> (misheyakir) until <bdi>${set}</bdi> (sunset), and netz (sunrise) is at <bdi>${rise}</bdi>. According to some contemporary halachic authorities (66 proportional minutes before netz), the time begins ${loc} at <bdi>${m66}</bdi>; anyone wishing to rely on this opinion should ask his rabbi.</p>
  <h3>One-year table of tefillin times ${loc}</h3>
  ${table(c)}
  <p class="note">* Early: according to some contemporary halachic authorities. The table for ${name} is calculated at sea level.</p>
  <h3>How the times change ${loc} over the year</h3>
  <p>Misheyakir ${loc} ranges from <bdi>${t(Y.mshE.msh)}</bdi> (${hdm(Y.mshE.d)}) to <bdi>${t(Y.mshL.msh)}</bdi> (${hdm(Y.mshL.d)}). The earliest sunset ${loc} is at <bdi>${t(Y.setE.ss)}</bdi> (${hdm(Y.setE.d)}), and the latest at <bdi>${t(Y.setL.ss)}</bdi> (${hdm(Y.setL.d)}). On the shortest day you have ${L1} ${loc}, and on the longest day ${L2}.</p>
  <p>Netz ${loc} changes too: the earliest is at <bdi>${t(S2.rl.x.sr)}</bdi> (${hdm(S2.rl.x.d)}) and the latest at <bdi>${t(S2.rh.x.sr)}</bdi> (${hdm(S2.rh.x.d)}). Someone who prays vatikin ${loc} puts on tefillin before netz, from misheyakir, and can find both times for each period in the table.</p>
  <p>Nightfall (stars out) ${loc} today, ${date}, is at <bdi>${t(X.tz)}</bdi>. The times ${loc} update every day in the tool at the top of the page, where you can also choose another place or your own location.</p>
  <h3>${name}: location and sunset</h3>
  <p>${geo}</p>
  <h3>${name} compared with ${ref[1]}</h3>
  <p>In summer, on 21 June ${Y0}, ${june}. In winter, on 21 December ${NOW.getFullYear()}, ${dec}.</p>
  <h3>Cities near ${name}</h3>
  <ul>
    ${nearHtml}
  </ul>
  <p><a href="${HOME}">The full order of putting on tefillin</a> · <a href="${ZM}${c[0]}/en/">Zmanim ${loc}</a> · <a href="${SHABAT}${c[0]}/en/">Shabbat times ${loc}</a></p>
</section>
${faqHtml(qa)}
<!--/seo-txt-->
<section class="k-sec" aria-labelledby="tf-other-h">
  <h2 id="tf-other-h">Tefillin times in other cities</h2>
  ${chips(c[0])}
</section>
`;
  write(path.join(OUT, c[0]), meta, body);
});
console.log(CITIES.length, 'pages written to', path.relative(ROOT, OUT));
