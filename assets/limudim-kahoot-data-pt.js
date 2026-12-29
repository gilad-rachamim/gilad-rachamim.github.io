/* מאגר שאלות למחולל החידונים (limudim/kahoot). שורה = נושא|רמה|שאלה|תשובה נכונה|שגויה|שגויה|שגויה
   רמה: 1 קל, 2 בינוני, 3 מאתגר. שאלה עד 95 תווים, תשובה עד 60 (מגבלות Kahoot). */
window.KAHOOT_TOPICS = [
  { g: 'Festas e datas', items: [
    ['rh', 'Rosh Hashaná', '🍎'], ['yk', 'Yom Kipur', '🕊'], ['sukkot', 'Sucot e Simchat Torá', '🌿'],
    ['chanuka', 'Chanucá', '🕎'], ['tubishvat', 'Tu BiShvat', '🌳'], ['purim', 'Purim', '🎭'],
    ['pesach', 'Pessach', '🍷'], ['omer', 'A contagem do Ômer e Lag BaÔmer', '🔥'], ['shavuot', 'Shavuot', '⛰'],
    ['tzomot', 'Tishá BeAv e os jejuns', '🕯'], ['shabbat', 'Shabat', '🕯']
  ] },
  { g: 'A terra de Israel', items: [
    ['eretz', 'A terra de Israel', '🗺'], ['yerushalayim', 'Jerusalém', '🏛'], ['atzmaut', 'Dia da Independência e sionismo', '✡']
  ] },
  { g: 'Torá e Tanach', items: [
    ['bereshit', 'O livro de Gênesis', '📜'], ['shemot', 'Moisés e a saída do Egito', '🌊'], ['navi', 'Profetas e reis', '👑']
  ] },
  { g: 'Preceitos', items: [
    ['brachot', 'Bênçãos e preceitos', '🙏']
  ] }
];

window.KAHOOT_BANK = ``;
