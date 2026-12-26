// מידת טבעת (/bait/midat-tabaat/): מדידה על המסך בגודל אמיתי (כיול עם כרטיס אשראי – משותף עם הסרגל, מפתח kelim-machshev-sargel)
// או לפי היקף אצבע. מידה ישראלית/אירופית = היקף פנימי במ"מ (ISO 8653). אמריקאית: קוטר = 11.63 + 0.8128 × מידה (מ"מ).
// בריטית: אות A = היקף 37.8 מ"מ, כל אות +1.25 מ"מ (בקירוב). הכול בדפדפן, שום דבר לא נשלח.
(function () {
  'use strict';
  function f1(x) { return x.toFixed(1).replace('.', ','); }
  var $ = function (id) { return document.getElementById(id); };
  if (!$('rt-ring')) return;
  var KEY = 'kelim-machshev-sargel', CARD_W = 85.6;
  var coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  var GUESS = coarse ? 160 / 25.4 : 96 / 25.4, calPx = null, done = {};
  function used(x) { if (done[x]) return; done[x] = 1; try { if (window.toolUsed) window.toolUsed('bait_tabaat', { action: x }); else if (window.gtag) gtag('event', 'tool_action', { tool: 'bait_tabaat', action: x }); } catch (e) {} }
  function sig() { return screen.width + 'x' + screen.height + '@' + (window.devicePixelRatio || 1); }
  function store() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function saved() { var v = store()[sig()]; return v && v > 1 && v < 30 ? v : null; }
  function pxmm() { return calPx || saved() || GUESS; }
  var UK = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function sizes(circ) {
    var d = circ / Math.PI, us = (d - 11.63) / 0.8128, uk = (circ - 37.8) / 1.25;
    var usR = Math.round(us * 2) / 2, ukI = Math.round(uk * 2) / 2;
    var ukS = ukI < 0 ? '–' : ukI > 25.5 ? 'Z+' : UK[Math.floor(ukI)] + (ukI % 1 ? '½' : '');
    return { il: Math.round(circ), d: d, us: usR < 0 ? '–' : String(usR).replace('.5', '½'), uk: ukS };
  }
  var dia = 17.3; // קוטר פנימי במ"מ (דוגמה: מידה 54 / US 7)
  function show() {
    var px = dia * pxmm(), r = $('rt-ring');
    r.style.width = r.style.height = px.toFixed(1) + 'px';
    var s = sizes(dia * Math.PI);
    $('rt-dia').textContent = f1(dia);
    $('rt-out').innerHTML = '💍 Размер <b>' + s.il + '</b> (Израиль и Европа) · US <b>' + s.us + '</b> · UK <b>' + s.uk + '</b><br><span class="kd-safe">Внутренний диаметр ' + f1(dia) + ' мм · обхват ' + f1(dia * Math.PI) + ' мм</span>';
    $('rt-range').value = dia;
    var st = $('rt-status');
    if (saved() || calPx) { st.textContent = '✅ Экран откалиброван – круг настоящего размера.'; st.className = 'sr-status ok'; }
    else { st.textContent = '⚠️ Экран ещё не откалиброван: круг приблизительный. Калибровка занимает 10 секунд с банковской картой.'; st.className = 'sr-status warn'; }
  }
  function step(dmm) { dia = Math.min(25, Math.max(12, Math.round((dia + dmm) * 10) / 10)); show(); used('measure'); }
  $('rt-range').addEventListener('input', function () { dia = +this.value; show(); used('measure'); });
  $('rt-minus').addEventListener('click', function () { step(-0.1); });
  $('rt-plus').addEventListener('click', function () { step(0.1); });
  // כיול
  var card = $('rt-card'), cr = $('rt-calrange');
  function cardShow() { card.style.width = (CARD_W * +cr.value).toFixed(1) + 'px'; card.style.height = (53.98 * +cr.value).toFixed(1) + 'px'; }
  $('rt-cal').addEventListener('click', function () { var b = $('rt-calbox'); b.hidden = !b.hidden; cr.value = pxmm(); cardShow(); if (!b.hidden) b.scrollIntoView({ block: 'nearest' }); });
  cr.addEventListener('input', cardShow);
  $('rt-cmin').addEventListener('click', function () { cr.value = +cr.value - 0.01; cardShow(); });
  $('rt-cplus').addEventListener('click', function () { cr.value = +cr.value + 0.01; cardShow(); });
  $('rt-csave').addEventListener('click', function () {
    calPx = +cr.value; var s = store(); s[sig()] = calPx; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    $('rt-calbox').hidden = true; show(); used('calibrate');
  });
  // לפי היקף אצבע
  $('rt-circ').addEventListener('input', function () {
    var c = parseFloat(String(this.value).replace(',', '.')), o = $('rt-circout');
    if (!(c > 35 && c < 80)) { o.textContent = 'Введите обхват в миллиметрах от 40 до 75 (например, 54).'; return; }
    var s = sizes(c); o.innerHTML = 'Обхват ' + String(c).replace('.', ',') + ' мм = размер <b>' + s.il + '</b> · US <b>' + s.us + '</b> · UK <b>' + s.uk + '</b>';
    used('circ');
  });
  // טבלה
  var rows = '';
  for (var il = 44; il <= 70; il++) { var s = sizes(il); rows += '<tr><td>' + il + '</td><td>' + f1(s.d) + '</td><td>' + s.us + '</td><td>' + s.uk + '</td></tr>'; }
  $('rt-table').innerHTML = rows;
  show();
})();
