/* דפי צביעה לפי נושא. הנתונים: window.TZ = [[מזהה, שם, תוכן SVG או פונקציה(רמה) שמחזירה תוכן]], viewBox 400x520 */
(function () {
  var box = document.getElementById('dz-svg'), pick = document.getElementById('dz-pick'), ttl = document.getElementById('dz-ttl'), set = window.TZ;
  if (!box || !pick || !set) return;
  var S = 'fill="none" stroke="#000" stroke-linejoin="round" stroke-linecap="round"', cur = 0, det = 2;
  var row = document.getElementById('dz-mrow');
  function body(i) { var p = set[i][2]; return typeof p === 'function' ? p(det) : p; }
  function svg(inner, w, label) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 520" ' + (label ? 'role="img" aria-label="' + label + '"' : 'aria-hidden="true"') + '><g ' + S + ' stroke-width="' + w + '">' + inner + '</g></svg>'; }
  pick.textContent = '';  // מוחק את שומרי המקום שמונעים קפיצת עמוד
  set.forEach(function (p, i) { var b = document.createElement('button'); b.type = 'button'; b.dataset.i = i; b.innerHTML = svg(body(i), 8) + '<span>' + p[1] + '</span>'; pick.appendChild(b); });
  function draw() {
    [].forEach.call(pick.children, function (b, i) { b.setAttribute('aria-pressed', i === cur); });
    if (row) row.hidden = typeof set[cur][2] !== 'function';
    box.innerHTML = svg(body(cur), 4, 'Página para colorir: ' + set[cur][1]); ttl.textContent = set[cur][1];
  }
  pick.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { cur = +b.dataset.i; draw(); box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } });
  [].forEach.call(document.querySelectorAll('#dz-det button'), function (b) { b.addEventListener('click', function () { det = +b.dataset.v; [].forEach.call(document.querySelectorAll('#dz-det button'), function (o) { o.setAttribute('aria-pressed', o === b); }); draw(); }); });
  var n = document.getElementById('dz-new'); if (n) n.addEventListener('click', draw);
  document.getElementById('dz-print').addEventListener('click', function () { window.print(); });
  draw();
})();
