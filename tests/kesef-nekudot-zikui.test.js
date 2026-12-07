// node tests/kesef-nekudot-zikui.test.js
const assert = require('assert');
const m = require('../assets/kesef-nekudot-zikui.js');
let n = 0;
function near(a, b, tol, name) { n++; assert.ok(Math.abs(a - b) <= tol, `${name}: ${a} != ${b} (±${tol})`); }
// בסיס: גבר 2.25, אישה 2.75, שווי נקודה 2,904 לשנה ו-242 לחודש
let r = m.calc({});
near(r.total, 2.25, 1e-9, 'man base'); near(r.perYear, 2.25 * 2904, 1e-6, 'man year'); near(r.perMonth, 2.25 * 242, 1e-6, 'man month');
near(m.calc({ woman: true }).total, 2.75, 1e-9, 'woman base');
// טבלת ילדים (כל-זכות / דע זכויותיך): גיל = 2026 פחות שנת לידה
const col1 = [2.5, 4.5, 4.5, 3.5, 2.5, 2.5, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0.5, 0];
const col2 = [2.5, 4.5, 4.5, 3.5, 2.5, 2.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0];
col1.forEach((v, a) => near(m.childPoints(a, true), v, 0, 'col1 age ' + a));
col2.forEach((v, a) => near(m.childPoints(a, false), v, 0, 'col2 age ' + a));
near(m.childPoints(-1, true), 0, 0, 'not born yet');
// אמא עם ילדים נולדו 2025 (גיל 1: 4.5) ו-2018 (גיל 8: 2)
r = m.calc({ woman: true, kids: [2025, 2018] });
near(r.total, 2.75 + 4.5 + 2, 1e-9, 'mother kids');
// אבא, אותם ילדים
near(m.calc({ col1: false, kids: [2025, 2018] }).total, 2.25 + 4.5 + 1, 1e-9, 'father kids');
// הורה יחיד
near(m.calc({ single: true }).total, 3.25, 1e-9, 'single parent');
// עולה חדש (עלייה מ-2022: 54 חודשים, 12 ראשונים 1/12, 18 הבאים 1/4, 12 הבאים 1/6, 12 אחרונים 1/12)
near(m.olehPoints({ y: 2024, m: 3 }, 2026), 8 / 4 + 4 / 6, 1e-9, 'oleh 2024-03 in 2026');
near(m.olehPoints({ y: 2023, m: 1 }, 2026), 6 / 6 + 6 / 12, 1e-9, 'oleh 2023-01 in 2026');
near(m.olehPoints({ y: 2026, m: 4 }, 2026), 9 / 12, 1e-9, 'oleh 2026-04 in 2026');
near(m.olehPoints({ y: 2022, m: 1 }, 2022) + m.olehPoints({ y: 2022, m: 1 }, 2023) + m.olehPoints({ y: 2022, m: 1 }, 2024) + m.olehPoints({ y: 2022, m: 1 }, 2025) + m.olehPoints({ y: 2022, m: 1 }, 2026), 1 + 4.5 + 2 + 1, 1e-9, 'oleh total 8.5');
near(m.olehPoints({ y: 2021, m: 1 }, 2021) + m.olehPoints({ y: 2021, m: 1 }, 2022) + m.olehPoints({ y: 2021, m: 1 }, 2023) + m.olehPoints({ y: 2021, m: 1 }, 2024), 4.5 + 2 + 1, 1e-9, 'oleh before 2022 total 7.5');
near(m.olehPoints({ y: 2020, m: 9 }, 2026), 0, 0, 'oleh expired');
near(m.olehPoints(null, 2026), 0, 0, 'no oleh');
// חייל משוחרר: 36 חודשים מהחודש שאחרי השחרור
near(m.soldierPoints({ y: 2025, m: 7, months: 24 }, false, 2026), 12 / 6, 1e-9, 'soldier full');
near(m.soldierPoints({ y: 2025, m: 7, months: 22 }, true, 2026), 12 / 6, 1e-9, 'soldier woman 22');
near(m.soldierPoints({ y: 2025, m: 7, months: 22 }, false, 2026), 12 / 12, 1e-9, 'soldier man 22 = short');
near(m.soldierPoints({ y: 2023, m: 3, months: 24 }, false, 2026), 3 / 6, 1e-9, 'soldier tail');
near(m.soldierPoints({ y: 2025, m: 7, months: 20 }, false, 2026), 1, 1e-9, 'soldier short');
// תואר
near(m.degreePoints({ type: 'ba', y: 2024 }, 2026), 1, 0, 'ba 2024'); near(m.degreePoints({ type: 'ba', y: 2026 }, 2026), 0, 0, 'ba 2026');
near(m.degreePoints({ type: 'ba', y: 2022 }, 2026), 0, 0, 'ba 2022'); near(m.degreePoints({ type: 'ma', y: 2025 }, 2026), 0.5, 0, 'ma 2025');
near(m.degreePoints({ type: 'ma', y: 2023 }, 2026), 0, 0, 'ma 2023'); near(m.degreePoints({ type: 'ma', y: 2024 }, 2026), 0.5, 0, 'ma 2024');
// מילואים (הודעת רשות המסים 18.12.2025)
[[29, 0], [30, .5], [39, .5], [40, .75], [49, .75], [50, 1], [54, 1], [55, 1.25], [100, 3.5], [109, 3.75], [110, 4], [200, 4]].forEach(([d, v]) => near(m.miluimPoints(d), v, 0, 'miluim ' + d));
// חישוב משולב: אישה, ילד שנולד 2025, הורה יחיד, מילואים 60 ימים
r = m.calc({ woman: true, kids: [2025], single: true, miluim: 60 });
near(r.total, 2.75 + 4.5 + 1 + 1.5, 1e-9, 'combined');
assert.deepStrictEqual(r.items.map(x => x.id), ['resident', 'woman', 'kids', 'single', 'miluim']); n++;
near(r.perYear, r.total * 2904, 1e-6, 'combined year');
console.log('kesef-nekudot-zikui: ' + n + ' בדיקות עברו');
