/* מאגר שאלות למחולל החידונים (limudim/kahoot). שורה = נושא|רמה|שאלה|תשובה נכונה|שגויה|שגויה|שגויה
   רמה: 1 קל, 2 בינוני, 3 מאתגר. שאלה עד 95 תווים, תשובה עד 60 (מגבלות Kahoot). */
window.KAHOOT_TOPICS = [
  { g: 'Fiestas y fechas', items: [
    ['rh', 'Rosh Hashaná', '🍎'], ['yk', 'Yom Kipur', '🕊'], ['sukkot', 'Sucot y Simjat Torá', '🌿'],
    ['chanuka', 'Janucá', '🕎'], ['tubishvat', 'Tu BiShvat', '🌳'], ['purim', 'Purim', '🎭'],
    ['pesach', 'Pésaj', '🍷'], ['omer', 'La cuenta del Ómer y Lag BaOmer', '🔥'], ['shavuot', 'Shavuot', '⛰'],
    ['tzomot', 'Tishá BeAv y los ayunos', '🕯'], ['shabbat', 'Shabat', '🕯']
  ] },
  { g: 'La tierra de Israel', items: [
    ['eretz', 'La tierra de Israel', '🗺'], ['yerushalayim', 'Jerusalén', '🏛'], ['atzmaut', 'Día de la Independencia y sionismo', '✡']
  ] },
  { g: 'Torá y Tanaj', items: [
    ['bereshit', 'El libro de Génesis', '📜'], ['shemot', 'Moisés y la salida de Egipto', '🌊'], ['navi', 'Profetas y reyes', '👑']
  ] },
  { g: 'Preceptos', items: [
    ['brachot', 'Bendiciones y preceptos', '🙏']
  ] }
];

window.KAHOOT_BANK = ``;
