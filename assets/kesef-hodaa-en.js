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
  function heb(d) { return d.toLocaleDateString(L === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function parse(v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function run() {
    var PZ = window.PZ, out = $('hd-res');
    if (!PZ) { out.innerHTML = T({ he: '<p class="pz-hint">Loading…</p>', fr: '<p class="pz-hint">Chargement…</p>' }); return; }
    var s = parse($('hd-start').value), n = parse($('hd-notice').value);
    if (!s || !n) { out.innerHTML = T({ he: '<p class="pz-hint">Enter the start date of employment and the date notice was given.</p>', fr: '<p class="pz-hint">Indiquez la date d’embauche et la date de remise du préavis.</p>' }); return; }
    if (n < s) { out.innerHTML = T({ he: '<p class="pz-hint">The notice date is before the start of employment. Please check the dates.</p>', fr: '<p class="pz-hint">La date du préavis précède l’embauche. Vérifiez les dates.</p>' }); return; }
    var monthly = $('hd-type').value === 'monthly';
    var p = PZ.period(iso(s), iso(n));
    var days = PZ.noticeDays(p.months, monthly);
    var last = new Date(n.getTime()); last.setDate(last.getDate() + Math.ceil(days));
    var h = T({ he: '<p>Advance notice owed:</p><div class="pz-big">' + (Math.round(days * 10) / 10) + ' days</div>', fr: '<p>Votre préavis :</p><div class="pz-big">' + N(Math.round(days * 10) / 10) + ' jours</div>' });
    h += '<table class="ns-tbl"><tbody>';
    h += T({ he: '<tr><td>Seniority on the notice date</td><td>' + p.y + ' years, ' + p.m + ' months, ' + p.d + ' days</td></tr>', fr: '<tr><td>Ancienneté à la date du préavis</td><td>' + p.y + ' ans, ' + p.m + ' mois, ' + p.d + ' jours</td></tr>' });
    h += T({ he: '<tr><td>Full months</td><td>' + p.months + '</td></tr>', fr: '<tr><td>Mois complets</td><td>' + p.months + '</td></tr>' });
    h += T({ he: '<tr><td>Last working day (if notice is given today)</td><td>' + heb(last) + '</td></tr>', fr: '<tr><td>Dernier jour de travail (si le préavis est remis à cette date)</td><td>' + heb(last) + '</td></tr>' });
    var given = parseFloat($('hd-given').value), sal = parseFloat($('hd-sal').value);
    if (isFinite(given) && given >= 0 && given < days) {
      var miss = days - given;
      h += T({ he: '<tr><td>Missing days</td><td>' + (Math.round(miss * 10) / 10) + '</td></tr>', fr: '<tr><td>Jours manquants</td><td>' + N(Math.round(miss * 10) / 10) + '</td></tr>' });
      if (isFinite(sal) && sal > 0) {
        var pay = sal / 30 * miss;
        h += T({ he: '<tr class="pz-strong"><td>Payment for the missing days (estimate)</td><td>₪' + Math.round(pay).toLocaleString('en-US') + '</td></tr>', fr: '<tr class="pz-strong"><td>Paiement des jours manquants (estimation)</td><td>' + PZ.nis(Math.round(pay)) + '</td></tr>' });
      }
    } else if (isFinite(given) && given >= days) {
      h += T({ he: '<tr><td>Missing days</td><td>None, full notice was given</td></tr>', fr: '<tr><td>Jours manquants</td><td>Aucun, le préavis est complet</td></tr>' });
    }
    h += '</tbody></table>';
    h += T({ he: '<div class="pz-steps"><b>How we calculated:</b><ol><li>Seniority up to the notice date: ' + p.months + ' full months.</li><li>', fr: '<div class="pz-steps"><b>Comment nous avons calculé :</b><ol><li>Ancienneté jusqu’à la date du préavis : ' + p.months + ' mois complets.</li><li>' }) +
      (monthly ? T({ he: 'Monthly pay: one day per month for up to six months, 2.5 days per month after that, and a full month (30 days) from one year of seniority.', fr: 'Salaire mensuel : un jour par mois jusqu’à six mois, 2,5 jours par mois ensuite, un mois entier (30 jours) à partir d’un an d’ancienneté.' }) :
        T({ he: 'Daily or hourly pay: up to one year, one day per month; in the second year, 14 days plus one day for every two months; in the third year, 21 days plus one day for every two months; from three years, 30 days.', fr: 'Salaire journalier ou horaire : la première année, un jour par mois ; la deuxième, 14 jours plus un jour tous les deux mois ; la troisième, 21 jours plus un jour tous les deux mois ; à partir de trois ans, 30 jours.' })) +
      T({ he: '</li><li>Days are counted as calendar days, including Shabbat.</li></ol></div>', fr: '</li><li>Les jours sont comptés en jours calendaires, Chabbat compris.</li></ol></div>' });
    h += T({ he: '<p class="pz-hint">A general estimate, not legal advice.</p>', fr: '<p class="pz-hint">Estimation générale, ce n’est pas un conseil juridique.</p>' });
    out.innerHTML = h;
    if (window.gtag) try { gtag('event', 'calc_result', { tool: L === 'fr' ? 'hodaa_mukdemet_fr' : 'hodaa_mukdemet' }); } catch (e) {}
  }
  root.addEventListener('input', run); root.addEventListener('change', run);
  $('hd-today').addEventListener('click', function () { $('hd-notice').value = iso(new Date()); run(); });
  $('hd-clear').addEventListener('click', function () { ['hd-start', 'hd-notice', 'hd-given', 'hd-sal'].forEach(function (i) { $(i).value = ''; }); run(); });
  window.addEventListener('load', run);
})();
