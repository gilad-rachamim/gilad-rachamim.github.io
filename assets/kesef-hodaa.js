/* מחשבון הודעה מוקדמת: משתמש בליבה של kesef-pitzuyim.js (window.PZ) */
(function () {
  'use strict';
  var L = (typeof document !== 'undefined' && document.documentElement.getAttribute('lang') || 'he').slice(0, 2);
  function T(d) { var s = d[L] || d.he; return L === 'fr' ? s.replace(/ :/g, '\u00a0:').replace(/ ([?!;%])/g, '\u202f$1') : s; }
  function N(x) { return L === 'fr' ? String(x).replace('.', ',') : x; }
  var root = document.getElementById('hd');
  if (!root) return;
  function $(id) { return document.getElementById(id); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function heb(d) { return d.toLocaleDateString(L === 'fr' ? 'fr-FR' : L === 'es' ? 'es-419' : 'he-IL', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function parse(v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function run() {
    var PZ = window.PZ, out = $('hd-res');
    if (!PZ) { out.innerHTML = T({ he: '<p class="pz-hint">טוען…</p>', es: '<p class="pz-hint">Cargando…</p>', fr: '<p class="pz-hint">Chargement…</p>' }); return; }
    var s = parse($('hd-start').value), n = parse($('hd-notice').value);
    if (!s || !n) { out.innerHTML = T({ he: '<p class="pz-hint">ממלאים תאריך תחילת עבודה ותאריך מסירת ההודעה.</p>', es: '<p class="pz-hint">Indique la fecha de ingreso al trabajo y la fecha de entrega del preaviso.</p>', fr: '<p class="pz-hint">Indiquez la date d’embauche et la date de remise du préavis.</p>' }); return; }
    if (n < s) { out.innerHTML = T({ he: '<p class="pz-hint">תאריך ההודעה לפני תחילת העבודה. כדאי לבדוק את התאריכים.</p>', es: '<p class="pz-hint">La fecha del preaviso es anterior al ingreso. Revise las fechas.</p>', fr: '<p class="pz-hint">La date du préavis précède l’embauche. Vérifiez les dates.</p>' }); return; }
    var monthly = $('hd-type').value === 'monthly';
    var p = PZ.period(iso(s), iso(n));
    var days = PZ.noticeDays(p.months, monthly);
    var last = new Date(n.getTime()); last.setDate(last.getDate() + Math.ceil(days));
    var h = T({ he: '<p>ההודעה המוקדמת שמגיעה:</p><div class="pz-big">' + (Math.round(days * 10) / 10) + ' ימים</div>', es: '<p>El preaviso que le corresponde:</p><div class="pz-big">' + N(Math.round(days * 10) / 10) + ' días</div>', fr: '<p>Votre préavis :</p><div class="pz-big">' + N(Math.round(days * 10) / 10) + ' jours</div>' });
    h += '<table class="ns-tbl"><tbody>';
    h += T({ he: '<tr><td>ותק במועד ההודעה</td><td>' + p.y + ' שנים, ' + p.m + ' חודשים, ' + p.d + ' ימים</td></tr>', es: '<tr><td>Antigüedad a la fecha del preaviso</td><td>' + p.y + ' años, ' + p.m + ' meses, ' + p.d + ' días</td></tr>', fr: '<tr><td>Ancienneté à la date du préavis</td><td>' + p.y + ' ans, ' + p.m + ' mois, ' + p.d + ' jours</td></tr>' });
    h += T({ he: '<tr><td>חודשים מלאים</td><td>' + p.months + '</td></tr>', es: '<tr><td>Meses completos</td><td>' + p.months + '</td></tr>', fr: '<tr><td>Mois complets</td><td>' + p.months + '</td></tr>' });
    h += T({ he: '<tr><td>יום העבודה האחרון (אם ההודעה נמסרת היום)</td><td>' + heb(last) + '</td></tr>', es: '<tr><td>Último día de trabajo (si el preaviso se entrega en esa fecha)</td><td>' + heb(last) + '</td></tr>', fr: '<tr><td>Dernier jour de travail (si le préavis est remis à cette date)</td><td>' + heb(last) + '</td></tr>' });
    var given = parseFloat($('hd-given').value), sal = parseFloat($('hd-sal').value);
    if (isFinite(given) && given >= 0 && given < days) {
      var miss = days - given;
      h += T({ he: '<tr><td>ימים חסרים</td><td>' + (Math.round(miss * 10) / 10) + '</td></tr>', es: '<tr><td>Días faltantes</td><td>' + N(Math.round(miss * 10) / 10) + '</td></tr>', fr: '<tr><td>Jours manquants</td><td>' + N(Math.round(miss * 10) / 10) + '</td></tr>' });
      if (isFinite(sal) && sal > 0) {
        var pay = sal / 30 * miss;
        h += T({ he: '<tr class="pz-strong"><td>תשלום עבור הימים החסרים (הערכה)</td><td>₪' + Math.round(pay).toLocaleString('he-IL') + '</td></tr>', es: '<tr class="pz-strong"><td>Pago por los días faltantes (estimación)</td><td>' + PZ.nis(Math.round(pay)) + '</td></tr>', fr: '<tr class="pz-strong"><td>Paiement des jours manquants (estimation)</td><td>' + PZ.nis(Math.round(pay)) + '</td></tr>' });
      }
    } else if (isFinite(given) && given >= days) {
      h += T({ he: '<tr><td>ימים חסרים</td><td>אין, ניתנה הודעה מלאה</td></tr>', es: '<tr><td>Días faltantes</td><td>Ninguno, el preaviso está completo</td></tr>', fr: '<tr><td>Jours manquants</td><td>Aucun, le préavis est complet</td></tr>' });
    }
    h += '</tbody></table>';
    h += T({ he: '<div class="pz-steps"><b>איך חישבנו:</b><ol><li>ותק עד יום ההודעה: ' + p.months + ' חודשים מלאים.</li><li>', es: '<div class="pz-steps"><b>Cómo lo calculamos:</b><ol><li>Antigüedad hasta la fecha del preaviso: ' + p.months + ' meses completos.</li><li>', fr: '<div class="pz-steps"><b>Comment nous avons calculé :</b><ol><li>Ancienneté jusqu’à la date du préavis : ' + p.months + ' mois complets.</li><li>' }) +
      (monthly ? T({ he: 'שכר חודשי: יום לכל חודש עד שישה חודשים, 2.5 ימים לכל חודש אחריהם, חודש שלם (30 יום) משנת ותק.', es: 'Sueldo mensual: un día por mes hasta los seis meses, 2.5 días por mes después, y un mes entero (30 días) a partir de un año de antigüedad.', fr: 'Salaire mensuel : un jour par mois jusqu’à six mois, 2,5 jours par mois ensuite, un mois entier (30 jours) à partir d’un an d’ancienneté.' }) :
        T({ he: 'שכר יומי או שעתי: עד שנה יום לכל חודש, בשנה השנייה 14 ימים ועוד יום לכל שני חודשים, בשנה השלישית 21 ימים ועוד יום לכל שני חודשים, משלוש שנים 30 יום.', es: 'Sueldo por día o por hora: el primer año, un día por mes; el segundo, 14 días más un día cada dos meses; el tercero, 21 días más un día cada dos meses; a partir de tres años, 30 días.', fr: 'Salaire journalier ou horaire : la première année, un jour par mois ; la deuxième, 14 jours plus un jour tous les deux mois ; la troisième, 21 jours plus un jour tous les deux mois ; à partir de trois ans, 30 jours.' })) +
      T({ he: '</li><li>הימים נספרים קלנדרית, כולל שבתות.</li></ol></div>', es: '</li><li>Los días se cuentan como días corridos, incluido Shabat.</li></ol></div>', fr: '</li><li>Les jours sont comptés en jours calendaires, Chabbat compris.</li></ol></div>' });
    h += T({ he: '<p class="pz-hint">הערכה כללית ואינה ייעוץ משפטי.</p>', es: '<p class="pz-hint">Estimación general según la ley de Israel; no es asesoría legal.</p>', fr: '<p class="pz-hint">Estimation générale, ce n’est pas un conseil juridique.</p>' });
    out.innerHTML = h;
    if (window.gtag) try { gtag('event', 'calc_result', { tool: L === 'fr' ? 'hodaa_mukdemet_fr' : L === 'es' ? 'hodaa_mukdemet_es' : 'hodaa_mukdemet' }); } catch (e) {}
  }
  root.addEventListener('input', run); root.addEventListener('change', run);
  $('hd-today').addEventListener('click', function () { $('hd-notice').value = iso(new Date()); run(); });
  $('hd-clear').addEventListener('click', function () { ['hd-start', 'hd-notice', 'hd-given', 'hd-sal'].forEach(function (i) { $(i).value = ''; }); run(); });
  window.addEventListener('load', run);
})();
