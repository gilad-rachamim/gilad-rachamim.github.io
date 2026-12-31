/* מחשבון פיצויי פיטורין: חישוב לפי חוק פיצויי פיטורים (1963) וחוק הודעה מוקדמת (2001).
   הליבה (core) נבדקת ב-tools/test_pitzuyim.js. הממשק מתחבר רק אם יש בדף #pz. */
(function (root) {
  'use strict';
  var L = (typeof document !== 'undefined' && document.documentElement.getAttribute('lang') || 'he').slice(0, 2);
  function T(d) { var s = d[L] || d.he; return L === 'fr' ? s.replace(/ :/g, '\u00a0:').replace(/ ([?!;%])/g, '\u202f$1') : s; }
  function N(x) { return L === 'fr' ? String(x).replace('.', ',') : x; }

  // קבועים (נכון ל-2026). לעדכן רק כאן.
  var CONST = {
    TAX_EXEMPT_CEILING: 13750,   // תקרת פטור ממס לכל שנת עבודה (הערכה)
    SEC14_FULL: 8.33,            // אחוז הפרשה שמחליף פיצויים במלואם
    SEC14_MANDATORY: 6,          // הפרשה לפיצויים לפי צו ההרחבה לפנסיית חובה
    MIN_MONTHS: 12               // זכאות לפיצויים: שנת עבודה רצופה אצל אותו מעסיק
  };

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function parseDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    if (!m) return null;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    if (d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) return null;
    return d;
  }
  function daysInMonth(y, m) { return new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); }

  /* תקופת ההעסקה כולל יום הסיום: שנים, חודשים וימים מלאים */
  function period(startStr, endStr) {
    var s = parseDate(startStr), e = parseDate(endStr);
    if (!s || !e) return { error: T({ he: 'Date manquante', es: 'Falta la fecha', fr: 'Date manquante' }) };
    if (e < s) return { error: T({ he: 'La date de fin est antérieure à la date de début', es: 'La fecha de fin es anterior a la fecha de inicio', fr: 'La date de fin précède la date de début' }) };
    var e1 = new Date(e.getTime() + 86400000); // סיום כולל
    var y = e1.getUTCFullYear() - s.getUTCFullYear();
    var m = e1.getUTCMonth() - s.getUTCMonth();
    var d = e1.getUTCDate() - s.getUTCDate();
    if (d < 0) {
      m--;
      var pm = e1.getUTCMonth() - 1, py = e1.getUTCFullYear();
      if (pm < 0) { pm = 11; py--; }
      d += daysInMonth(py, pm);
    }
    if (m < 0) { y--; m += 12; }
    var dimBase = (function () {
      var pm = e1.getUTCMonth() - 1, py = e1.getUTCFullYear();
      if (pm < 0) { pm = 11; py--; }
      return daysInMonth(py, pm);
    })();
    var years = y + (m + d / dimBase) / 12;
    return { y: y, m: m, d: d, months: y * 12 + m, years: years, totalDays: Math.round((e1 - s) / 86400000) };
  }

  /* הודעה מוקדמת בימים קלנדריים לפי חוק הודעה מוקדמת לפיטורים ולהתפטרות, התשס"א-2001 */
  function noticeDays(fullMonths, monthlyPaid) {
    var m = Math.max(0, fullMonths);
    if (monthlyPaid) {
      if (m >= 12) return 30;
      if (m <= 6) return m;
      return 6 + 2.5 * (m - 6);
    }
    if (m < 12) return m;            // עד שנה: יום לכל חודש
    if (m < 24) return 14 + Math.floor((m - 12) / 2);
    if (m < 36) return 21 + Math.floor((m - 24) / 2);
    return 30;
  }

  function avg(list) {
    var v = list.filter(function (x) { return typeof x === 'number' && isFinite(x) && x > 0; });
    if (!v.length) return 0;
    return v.reduce(function (a, b) { return a + b; }, 0) / v.length;
  }
  function r2(x) { return Math.round(x * 100) / 100; }
  function nis(x) { if (L === 'es') return '₪' + Number(r2(x)).toLocaleString('es-419', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); if (L === 'fr') return Number(r2(x)).toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + '\u00a0₪'; return '₪' + Number(r2(x)).toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function num(x, d) { return String(N(Number(Number(x).toFixed(d === undefined ? 2 : d)).toString())); }

  /* in: {reason:'fired'|'resign_equiv'|'resign', start, end, payType:'monthly'|'hourly'|'variable',
          salary, hourlyRate, hoursPerMonth, months:[..12], scopeChanged, scopeAvg, scopeLast,
          sec14:'none'|'full'|'six', sec14Start, noticeGiven} */
  function calc(inp) {
    var steps = [], out = { ok: false, steps: steps, notes: [] };
    var p = period(inp.start, inp.end);
    if (p.error) { out.error = p.error; return out; }
    out.period = p;

    // שלב 1: שכר בסיס
    var base = 0;
    if (inp.payType === 'hourly') {
      base = (+inp.hourlyRate || 0) * (+inp.hoursPerMonth || 0);
      steps.push(T({ he: 'Salaire mensuel moyen : ' + nis(+inp.hourlyRate || 0) + ' par heure × ' + num(+inp.hoursPerMonth || 0, 1) + ' heures par mois = ' + nis(base), es: 'Sueldo mensual promedio: ' + nis(+inp.hourlyRate || 0) + ' por hora × ' + num(+inp.hoursPerMonth || 0, 1) + ' horas al mes = ' + nis(base), fr: 'Salaire mensuel moyen : ' + nis(+inp.hourlyRate || 0) + ' de l’heure × ' + num(+inp.hoursPerMonth || 0, 1) + ' heures par mois = ' + nis(base) }));
    } else if (inp.payType === 'variable') {
      var list = (inp.months || []).map(Number);
      base = avg(list);
      var cnt = list.filter(function (x) { return x > 0; }).length;
      steps.push(T({ he: 'Salaire mensuel moyen : moyenne de ' + cnt + ' mois avec salaire saisi = ' + nis(base), es: 'Sueldo mensual promedio: promedio de los ' + cnt + ' meses ingresados = ' + nis(base), fr: 'Salaire mensuel moyen : moyenne des ' + cnt + ' mois saisis = ' + nis(base) }));
    } else {
      base = +inp.salary || 0;
      steps.push(T({ he: 'Dernier salaire mensuel : ' + nis(base), es: 'Último sueldo mensual: ' + nis(base), fr: 'Dernier salaire mensuel : ' + nis(base) }));
    }
    if (!(base > 0)) { out.error = T({ he: 'Salaire manquant', es: 'Falta el sueldo', fr: 'Salaire manquant' }); return out; }

    // היקף משרה
    var scopeFactor = 1;
    if (inp.scopeChanged) {
      var sa = +inp.scopeAvg || 0, sl = +inp.scopeLast || 0;
      if (sa > 0 && sl > 0) {
        scopeFactor = sa / sl;
        steps.push(T({ he: 'Le pourcentage de poste a changé : moyenne de ' + num(sa, 1) + '% contre ' + num(sl, 1) + '% le dernier mois, donc on multiplie par ' + num(scopeFactor, 3), es: 'El porcentaje de jornada cambió: ' + num(sa, 1) + '% en promedio frente a ' + num(sl, 1) + '% en el último mes, por eso se multiplica por ' + num(scopeFactor, 3), fr: 'Le taux d’emploi a changé : ' + num(sa, 1) + ' % en moyenne contre ' + num(sl, 1) + ' % le dernier mois, on multiplie donc par ' + num(scopeFactor, 3) }));
      }
    }
    var basis = base * scopeFactor;
    out.basis = r2(basis);

    // שלב 2: שנות ותק
    steps.push(T({ he: 'Période d\'emploi : ' + p.y + ' ans, ' + p.m + ' mois et ' + p.d + ' jours (dernier jour inclus) = ' + num(p.years, 4) + ' années de travail', es: 'Período de empleo: ' + p.y + ' años, ' + p.m + ' meses y ' + p.d + ' días (incluido el último día) = ' + num(p.years, 4) + ' años de trabajo', fr: 'Durée d’emploi : ' + p.y + ' ans, ' + p.m + ' mois et ' + p.d + ' jours (dernier jour inclus) = ' + num(p.years, 4) + ' années de travail' }));

    // שלב 3: זכאות
    var eligibleReason = inp.reason === 'fired' || inp.reason === 'resign_equiv';
    var eligible = eligibleReason && p.months >= CONST.MIN_MONTHS;
    out.eligible = eligible;
    var full = 0;
    if (!eligibleReason) {
      steps.push(T({ he: 'Démission ordinaire : selon la loi sur l\'indemnité de licenciement, il n\'y a pas de droit à indemnité, sauf disposition contraire du contrat, d\'une convention collective ou du régime de retraite.', es: 'Renuncia común: según la ley de indemnización por despido no hay derecho a indemnización, salvo que el contrato, un convenio colectivo o el plan de pensión dispongan otra cosa.', fr: 'Démission ordinaire : d’après la loi sur les indemnités de licenciement, il n’y a pas de droit aux indemnités, sauf disposition contraire du contrat, d’une convention collective ou du dispositif de retraite.' }));
    } else if (!eligible) {
      steps.push(T({ he: 'Moins d\'un an de travail continu chez le même employeur : en général, pas de droit à l\'indemnité de licenciement (il existe des exceptions, comme les travailleurs saisonniers et la grossesse).', es: 'Menos de un año de trabajo continuo con el mismo empleador: por lo general no hay derecho a indemnización por despido (hay excepciones, como el trabajo de temporada y el embarazo).', fr: 'Moins d’une année de travail continue chez le même employeur : en général pas de droit aux indemnités de licenciement (il y a des exceptions, comme le travail saisonnier et la grossesse).' }));
    } else {
      full = basis * p.years;
      steps.push(T({ he: 'Indemnité de licenciement complète : ' + nis(basis) + ' × ' + num(p.years, 4) + ' ans = ' + nis(full), es: 'Indemnización completa: ' + nis(basis) + ' × ' + num(p.years, 4) + ' años = ' + nis(full), fr: 'Indemnités complètes : ' + nis(basis) + ' × ' + num(p.years, 4) + ' ans = ' + nis(full) }));
    }
    out.full = r2(full);

    // שלב 4: סעיף 14
    var payable = full, deposited = 0;
    if (eligible && inp.sec14 && inp.sec14 !== 'none') {
      var ds = parseDate(inp.sec14Start) ? inp.sec14Start : inp.start;
      var dp = period(ds, inp.end);
      var depYears = dp.error ? 0 : Math.min(p.years, dp.years);
      var rate = inp.sec14 === 'full' ? 1 : CONST.SEC14_MANDATORY / CONST.SEC14_FULL;
      var coveredPart = basis * depYears * rate;
      deposited = coveredPart;
      payable = Math.max(0, full - coveredPart);
      steps.push(inp.sec14 === 'full'
        ? T({ he: 'Article 14 : cotisations de ' + CONST.SEC14_FULL + '% convenues au titre de l\'article 14 couvrent l\'indemnité de licenciement pour ' + num(depYears, 2) + ' ans (' + nis(coveredPart) + ')', es: 'Artículo 14: los aportes de ' + CONST.SEC14_FULL + '% acordados según el artículo 14 cubren la indemnización de ' + num(depYears, 2) + ' años (' + nis(coveredPart) + ')', fr: 'Article 14 : les versements de ' + N(CONST.SEC14_FULL) + ' % convenus au titre de l’article 14 couvrent les indemnités sur ' + num(depYears, 2) + ' ans (' + nis(coveredPart) + ')' })
        : T({ he: 'Article 14 : cotisations de ' + CONST.SEC14_MANDATORY + '% couvrent environ 72 % de l\'indemnité de licenciement pour ' + num(depYears, 2) + ' ans (' + nis(coveredPart) + '), et l\'employeur verse le reste (environ 28 %)', es: 'Artículo 14: los aportes de ' + CONST.SEC14_MANDATORY + '% cubren alrededor del 72% de la indemnización de ' + num(depYears, 2) + ' años (' + nis(coveredPart) + '), y el empleador completa el resto (alrededor del 28%)', fr: 'Article 14 : les versements de ' + CONST.SEC14_MANDATORY + ' % couvrent environ 72 % des indemnités sur ' + num(depYears, 2) + ' ans (' + nis(coveredPart) + '), et l’employeur complète le reste (environ 28 %)' }));
      steps.push(T({ he: 'Reste à verser par l\'employeur (en plus de la somme accumulée dans le fonds) : ' + nis(payable), es: 'Resta por pagar por el empleador (además del dinero acumulado en el fondo): ' + nis(payable), fr: 'Reste à payer par l’employeur (en plus des sommes accumulées dans la caisse) : ' + nis(payable) }));
    } else if (eligible) {
      steps.push(T({ he: 'Il n\'y a pas de cotisations au titre de l\'article 14, donc l\'employeur verse la totalité du montant.', es: 'No hay aportes según el artículo 14, por lo que el empleador paga todo el monto.', fr: 'Pas de versements au titre de l’article 14 : la totalité de la somme est payée par l’employeur.' }));
    }
    out.payable = r2(payable);
    out.deposited = r2(deposited);

    // שלב 5: פטור ממס (הערכה)
    var exempt = 0;
    if (eligible) {
      exempt = Math.min(full, Math.min(base, CONST.TAX_EXEMPT_CEILING) * p.years);
      out.taxExempt = r2(exempt);
      out.taxable = r2(Math.max(0, full - exempt));
      steps.push(T({ he: 'Exonéré d\'impôt (estimation) : le plus bas entre le dernier salaire et le plafond (' + nis(CONST.TAX_EXEMPT_CEILING) + ') × années de travail = ' + nis(exempt), es: 'Exención de impuesto (estimación): el menor entre el último sueldo y el tope (' + nis(CONST.TAX_EXEMPT_CEILING) + ') × los años de trabajo = ' + nis(exempt), fr: 'Exonération d’impôt (estimation) : le plus bas entre le dernier salaire et le plafond (' + nis(CONST.TAX_EXEMPT_CEILING) + ') × les années de travail = ' + nis(exempt) }));
    }

    // הודעה מוקדמת
    var monthlyPaid = inp.payType !== 'hourly';
    var nd = noticeDays(p.months, monthlyPaid);
    out.noticeDays = nd;
    var given = Math.max(0, +inp.noticeGiven || 0);
    var missing = Math.max(0, nd - given);
    out.noticeMissingDays = missing;
    out.noticePay = r2(base * missing / 30);
    steps.push(T({ he: 'Préavis : ' + num(p.months, 0) + ' mois complets d\'ancienneté, ' + (monthlyPaid ? 'Salaire mensuel' : 'Salaire horaire ou journalier') + ' = ' + num(nd, 1) + ' jours calendaires', es: 'Preaviso: ' + num(p.months, 0) + ' meses completos de antigüedad, ' + (monthlyPaid ? 'sueldo mensual' : 'sueldo por hora o por día') + ' = ' + num(nd, 1) + ' días calendario', fr: 'Préavis : ' + num(p.months, 0) + ' mois d’ancienneté complets, ' + (monthlyPaid ? 'salaire mensuel' : 'salaire horaire ou journalier') + ' = ' + num(nd, 1) + ' jours calendaires' }));
    if (missing > 0) steps.push(T({ he: 'Préavis non donné intégralement : manquant ' + num(missing, 1) + ' jours × (' + nis(base) + ' ÷ 30) = ' + nis(out.noticePay), es: 'No se dio el preaviso completo: faltan ' + num(missing, 1) + ' días × (' + nis(base) + ' ÷ 30) = ' + nis(out.noticePay), fr: 'Préavis incomplet : il manque ' + num(missing, 1) + ' jours × (' + nis(base) + ' ÷ 30) = ' + nis(out.noticePay) }));

    out.ok = true;
    return out;
  }

  var api = { calc: calc, period: period, noticeDays: noticeDays, CONST: CONST, nis: nis };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.PZ = api;

  // ---------- ממשק ----------
  if (typeof document === 'undefined') return;
  var $ = function (i) { return document.getElementById(i); };
  if (!$('pz')) return;
  var PZE = document.getElementById('pz');
  var KEY = (PZE && PZE.getAttribute('data-key')) || 'kelim_pitzuyim';
  var DT = (PZE && PZE.getAttribute('data-type')) || 'monthly';
  var ids = ['pz-reason', 'pz-start', 'pz-end', 'pz-type', 'pz-salary', 'pz-rate', 'pz-hours', 'pz-scope', 'pz-sa', 'pz-sl', 'pz-s14', 'pz-s14d', 'pz-ng'];

  var mbox = $('pz-months');
  for (var i = 1; i <= 12; i++) {
    var l = document.createElement('label');
    l.innerHTML = (i === 1 ? T({ he: 'Dernier mois', es: 'Último mes', fr: 'Dernier mois' }) : T({ he: '' + (i - 1) + ' mois plus tôt', es: 'Hace ' + (i - 1) + (i === 2 ? ' mes' : ' meses'), fr: 'Il y a ' + (i - 1) + ' mois' })) + '<input type="number" class="pz-m" inputmode="decimal" min="0" step="1" dir="ltr">';
    mbox.appendChild(l);
  }

  function val(id) { return $(id).type === 'checkbox' ? $(id).checked : $(id).value; }
  function toggles() {
    var t = $('pz-type').value;
    $('pz-w-monthly').hidden = t !== 'monthly';
    $('pz-w-hourly').hidden = t !== 'hourly';
    $('pz-w-var').hidden = t !== 'variable';
    $('pz-w-scope').hidden = !$('pz-scope').checked;
    $('pz-w-s14').hidden = $('pz-s14').value === 'none';
  }
  function row(a, b, strong) { return '<tr' + (strong ? ' class="pz-strong"' : '') + '><td>' + a + '</td><td>' + b + '</td></tr>'; }
  function render(r) {
    var res = $('pz-res');
    if (r.error) { res.innerHTML = '<p class="pz-hint">' + (r.error === T({ he: 'Date manquante', es: 'Falta la fecha', fr: 'Date manquante' }) || r.error === T({ he: 'Salaire manquant', es: 'Falta el sueldo', fr: 'Salaire manquant' }) ? T({ he: 'Renseignez les dates et le salaire pour voir le résultat.', es: 'Complete las fechas y el sueldo para ver el resultado.', fr: 'Indiquez les dates et le salaire pour voir le résultat.' }) : r.error) + '</p>'; return; }
    var h = '';
    if (r.eligible) {
      h += T({ he: '<span>Vous avez droit à une indemnité de licenciement de</span><br><b class="pz-big">' + nis(r.full) + '</b>', es: '<span>Le corresponde una indemnización por despido de</span><br><b class="pz-big">' + nis(r.full) + '</b>', fr: '<span>Vos indemnités de licenciement</span><br><b class="pz-big">' + nis(r.full) + '</b>' });
      if (r.deposited > 0) h += T({ he: '<small>Dont ' + nis(r.deposited) + ' a déjà été cotisé dans le fonds (article 14). Reste à verser par l\'employeur : ' + nis(r.payable) + '</small>', es: '<small>De ese monto, ' + nis(r.deposited) + ' ya se aportaron al fondo (artículo 14). Resta por pagar por el empleador: ' + nis(r.payable) + '</small>', fr: '<small>Dont ' + nis(r.deposited) + ' déjà versés à la caisse (article 14). Reste à payer par l’employeur : ' + nis(r.payable) + '</small>' });
    } else {
      h += T({ he: '<span>D\'après les données, il n\'y a pas de droit à indemnité de licenciement</span><br><b class="pz-big">₪0</b>', es: '<span>Según los datos, no hay derecho a indemnización por despido</span><br><b class="pz-big">₪0</b>', fr: '<span>D’après ces données, pas de droit aux indemnités de licenciement</span><br><b class="pz-big">0 ₪</b>' });
    }
    h += '<table class="ns-tbl"><tbody>';
    h += row(T({ he: 'Période d\'emploi', es: 'Período de empleo', fr: 'Durée d’emploi' }), T({ he: r.period.y + ' ans, ' + r.period.m + ' mois, ' + r.period.d + ' jours', es: r.period.y + ' años, ' + r.period.m + ' meses, ' + r.period.d + ' días', fr: r.period.y + ' ans, ' + r.period.m + ' mois, ' + r.period.d + ' jours' }));
    h += row(T({ he: 'Salaire de base pour l\'indemnité', es: 'Sueldo base para la indemnización', fr: 'Salaire de base des indemnités' }), nis(r.basis));
    if (r.eligible) {
      h += row(T({ he: 'Indemnité de licenciement complète', es: 'Indemnización completa', fr: 'Indemnités complètes' }), nis(r.full), true);
      h += row(T({ he: 'Part exonérée d\'impôt (estimation)', es: 'Parte exenta de impuesto (estimación)', fr: 'Part exonérée d’impôt (estimation)' }), nis(r.taxExempt));
      h += row(T({ he: 'Part imposable (estimation)', es: 'Parte gravada (estimación)', fr: 'Part imposable (estimation)' }), nis(r.taxable));
    }
    h += row(T({ he: 'Préavis dû', es: 'Preaviso que corresponde', fr: 'Préavis dû' }), T({ he: num(r.noticeDays, 1) + ' jours', es: num(r.noticeDays, 1) + ' días', fr: num(r.noticeDays, 1) + ' jours' }));
    if (r.noticeMissingDays > 0) h += row(T({ he: 'Indemnité pour préavis non donné', es: 'Pago por el preaviso que no se dio', fr: 'Paiement du préavis non donné' }), nis(r.noticePay), true);
    h += '</tbody></table>';
    h += T({ he: '<details class="pz-steps" open><summary>Mode de calcul, étape par étape</summary><ol>', es: '<details class="pz-steps" open><summary>Cómo lo calculamos, paso a paso</summary><ol>', fr: '<details class="pz-steps" open><summary>Le calcul, étape par étape</summary><ol>' }) + r.steps.map(function (s) { return '<li>' + s.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</li>'; }).join('') + '</ol></details>';
    h += T({ he: '<p class="pz-hint">Il s\'agit d\'une estimation générale et non d\'un avis juridique. Une convention collective, un contrat personnel ou un arrêté d\'extension peut modifier le résultat.</p>', es: '<p class="pz-hint">Es una estimación general y no es asesoría legal. Un convenio colectivo, un contrato personal o una orden de extensión pueden cambiar el resultado.</p>', fr: '<p class="pz-hint">Estimation générale, ce n’est pas un conseil juridique. Une convention collective, un contrat individuel ou un ordre d’extension peuvent changer le résultat.</p>' });
    res.innerHTML = h;
  }
  function run() {
    toggles();
    var months = [].map.call(document.querySelectorAll('.pz-m'), function (x) { return parseFloat(x.value) || 0; });
    var r = calc({
      reason: $('pz-reason').value, start: $('pz-start').value, end: $('pz-end').value, payType: $('pz-type').value,
      salary: parseFloat($('pz-salary').value), hourlyRate: parseFloat($('pz-rate').value), hoursPerMonth: parseFloat($('pz-hours').value),
      months: months, scopeChanged: $('pz-scope').checked, scopeAvg: parseFloat($('pz-sa').value), scopeLast: parseFloat($('pz-sl').value),
      sec14: $('pz-s14').value, sec14Start: $('pz-s14d').value, noticeGiven: parseFloat($('pz-ng').value) || 0
    });
    render(r);
    try {
      var st = {}; ids.forEach(function (id) { st[id] = val(id); });
      st.m = [].map.call(document.querySelectorAll('.pz-m'), function (x) { return x.value; });
      localStorage.setItem(KEY, JSON.stringify(st));
      if (window.gtag && r.ok && !run.sent) { run.sent = 1; window.gtag('event', 'calc_result', { tool: L === 'fr' ? 'pitzuyim_fr' : L === 'es' ? 'pitzuyim_es' : 'pitzuyim' }); }
    } catch (e) {}
  }
  try {
    $('pz-type').value = DT;
    var sv = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (sv) {
      ids.forEach(function (id) { if (sv[id] !== undefined) { if ($(id).type === 'checkbox') $(id).checked = !!sv[id]; else $(id).value = sv[id]; } });
      (sv.m || []).forEach(function (v, j) { var x = document.querySelectorAll('.pz-m')[j]; if (x) x.value = v; });
    }
  } catch (e) {}
  $('pz').addEventListener('input', run);
  $('pz').addEventListener('change', run);
  $('pz-clear').addEventListener('click', function () {
    [].forEach.call($('pz').querySelectorAll('input'), function (x) { if (x.type === 'checkbox') x.checked = false; else x.value = ''; });
    $('pz-type').value = DT; $('pz-reason').value = 'fired'; $('pz-s14').value = 'none';
    run();
  });
  run();
})(typeof window !== 'undefined' ? window : globalThis);
