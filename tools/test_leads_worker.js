// מפעיל המנות של dailyNurture ב-tools/leads-apps-script.gs. בלי רשת ובלי מיילים.
// הרצה: node tools/test_leads_worker.js
const assert = require('assert');
const vm = require('vm');
const { load } = require('./parasha_erka/test_parasha_gs.js');

const tests = [], test = (n, f) => tests.push([n, f]);

// שלבים מדומים: כל שלב נרשם ב-calls; plan[name] קובע מה קורה בו
function setup() {
  const t = load(), w = t.world;
  w.triggers = []; w.calls = [];
  t.ctx.ScriptApp = {
    getProjectTriggers: () => w.triggers.slice(),
    deleteTrigger: (x) => { w.triggers = w.triggers.filter((y) => y !== x); },
    newTrigger: (fn) => { const b = { timeBased: () => b, everyMinutes: () => b, after: () => b, create: () => w.triggers.push({ getHandlerFunction: () => fn }) }; return b; },
  };
  const fmt = t.ctx.Utilities.formatDate;
  t.ctx.Utilities.formatDate = (d, tz, f) => (f === 'HH:mm' ? '10:00' : fmt(d, tz, f));
  t.ctx.isShabbatOrHoliday = () => false;
  t.run = (c) => vm.runInContext(c, t.ctx);
  w.plan = {};
  t.ctx.__phase = (name) => { w.calls.push(name); const p = w.plan[name]; return p ? p() : []; };
  t.run('nurturePhase_ = function (n) { STOP_BY_TIME = false; return __phase(n); }');
  t.workers = () => w.triggers.filter((x) => x.getHandlerFunction() === 'nurtureWorker').length;
  t.job = () => JSON.parse(w.props['nurture-job'] || 'null');
  return t;
}
const stopByTime = (t) => () => { t.run('STOP_BY_TIME = true; SERIES_LEFT = 5'); return ['x']; };

test('ריצה קצרה: כל השלבים באותה ריצה, והטריגר נמחק', () => {
  const t = setup();
  t.run('nurtureSteps_(true)');
  assert.deepStrictEqual(t.world.calls, ['send', 'digest', 'replies', 'warm', 'contacts']);
  assert.strictEqual(t.job(), null);
  assert.strictEqual(t.workers(), 0);
});

test('שליחה נעצרה בזמן: ממשיכים מאותו שלב, טריגר אחד בלבד', () => {
  const t = setup();
  t.world.plan.send = stopByTime(t);
  t.run('nurtureSteps_(true)');
  t.run('nurtureWorker()');
  assert.deepStrictEqual(t.world.calls, ['send', 'send']);
  assert.strictEqual(t.workers(), 1);
  assert.strictEqual(t.job().sent, 2);
  delete t.world.plan.send;
  t.run('nurtureWorker()');
  assert.strictEqual(t.job(), null);
  assert.strictEqual(t.workers(), 0);
});

test('ריצה שנהרגה: המצב והטריגר כבר שמורים; אחרי 3 כשלים מדלגים על השלב', () => {
  const t = setup();
  let seen;
  t.world.plan.send = () => { seen = { job: t.job(), workers: t.workers() }; throw new Error('killed'); };
  t.run('nurtureSteps_(true)');
  assert.strictEqual(seen.job.tries, 1);
  assert.strictEqual(seen.workers, 1);
  t.run('nurtureWorker(); nurtureWorker()');
  assert.strictEqual(t.job().tries, 3);
  t.run('nurtureWorker()');
  assert.deepStrictEqual(t.world.calls, ['send', 'send', 'send', 'digest', 'replies', 'warm', 'contacts']);
  assert.strictEqual(t.workers(), 0);
});

test('עבודה מאתמול: נמחקת בלי לשלוח', () => {
  const t = setup();
  t.world.plan.send = stopByTime(t);
  t.run('nurtureSteps_(true)');
  t.world.now += 864e5 * 3;
  t.run('nurtureWorker()');
  assert.deepStrictEqual(t.world.calls, ['send']);
  assert.strictEqual(t.job(), null);
  assert.strictEqual(t.workers(), 0);
});

let ok = 0;
for (const [n, f] of tests) {
  try { f(); ok++; console.log('PASS ', n); } catch (e) { console.log('FAIL ', n, '\n ', e.message); process.exitCode = 1; }
}
console.log(`\n${ok}/${tests.length} passed`);
