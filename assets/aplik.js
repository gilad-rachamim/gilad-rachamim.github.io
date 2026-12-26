/* בוחר קצר: איזו דרך לניהול תקציב מתאימה */
(function () {
  var out = document.getElementById('ax-answer');
  if (!out) return;
  var TOOL = '<a class="gold" href="/kesef/taktziv/?utm_source=landing_app">לפתוח את הכלי</a>';
  function pick() {
    var dev = document.querySelector('input[name="dev"]:checked').value;
    var need = document.querySelector('input[name="need"]:checked').value;
    if (need === 'paper') out.innerHTML = 'טבלה שמחשבת לבד ונדפסת על גיליון אחד. <a class="gold" href="/kesef/tavlat-hotzaot/">לטבלה</a>';
    else if (need === 'fast' && dev === 'android' && document.getElementById('android')) out.innerHTML = 'אפליקציית האנדרואיד: סכום, קטגוריה, וזהו. <a class="gold" href="#android">להורדה</a>';
    else if (dev === 'iphone') out.innerHTML = 'כלי התקציב, מותקן למסך הבית דרך ספארי. <a class="gold" href="#install">איך מתקינים</a>';
    else if (dev === 'pc') out.innerHTML = 'כלי התקציב בדפדפן, ואפשר להתקין אותו בחלון משלו. ' + TOOL;
    else out.innerHTML = 'כלי התקציב המלא: תזרים קדימה, ייבוא קבצים ויעדים. ' + TOOL;
  }
  document.querySelectorAll('input[name="dev"],input[name="need"]').forEach(function (i) { i.addEventListener('change', pick); });
})();
