/* חידון וטריוויה (/kelim/chashiva/chidon/) – שאלות ידע כללי מקוריות, רק עובדות בדוקות ומוסכמות.
   בנוסף נטען מאגר החגים, התנ"ך וארץ ישראל של מחולל ה-Kahoot (limudim-kahoot-data.js), ושאלות "חשבון בראש" שמחושבות בקוד.
   שורה = נושא|שאלה|תשובה נכונה|שגויה|שגויה|שגויה */
(function () {
  window.CHIDON_CATS = [['all', 'All mixed'], ['kodesh', 'Holidays, Tanakh and Israel'], ['mada', 'Science and nature'], ['guf', 'The human body'], ['geo', 'Countries and places'], ['klali', 'Hebrew, history and general knowledge'], ['cheshbon', 'Math and shapes']];
  var B = `
mada|How many legs does a spider have?|8|6|10|4
mada|What is the chemical formula of water?|H₂O|CO₂|O₂|NaCl
mada|Which planet is closest to the Sun?|Mercury|Venus|Mars|Jupiter
mada|What is the largest planet in the solar system?|Jupiter|Saturn|Earth|Neptune
mada|How many planets are in the solar system?|8|9|7|10
mada|At what temperature does water boil at sea level?|100 degrees Celsius|90 degrees Celsius|50 degrees Celsius|120 degrees Celsius
mada|Which gas do plants take from the air to make food?|Carbon dioxide|Oxygen|Nitrogen|Helium
mada|Which gas is most plentiful in the air?|Nitrogen|Oxygen|Carbon dioxide|Hydrogen
mada|Which of these animals is a mammal?|Dolphin|Shark|Octopus|Sea turtle
mada|How long does the Earth take to orbit the Sun?|About a year|About a day|About a month|About ten years
mada|How long does the Earth take to spin once on its axis?|About 24 hours|About a week|About a year|About 12 hours
mada|What is the Moon?|A natural satellite of Earth|A star that makes its own light|A planet|A comet
mada|Which color do you get by mixing blue and yellow?|Green|Purple|Orange|Brown
mada|What is the chemical symbol for gold?|Au|Ag|Go|Zn
mada|What is the process by which plants make food using sunlight called?|Photosynthesis|Digestion|Condensation|Evaporation
mada|What is the unit of electric current?|Ampere|Volt|Watt|Kilogram
mada|Who formulated the laws of motion and gravitation?|Isaac Newton|Albert Einstein|Charles Darwin|Louis Pasteur
mada|Which metal is attracted to a magnet?|Iron|Copper|Aluminum|Gold
mada|In which state of matter is ice?|Solid|Liquid|Gas|Vapor
mada|What is the fastest land animal?|Cheetah|Lion|Horse|Gazelle
mada|What is the largest animal in the world?|Blue whale|African elephant|Giraffe|Great white shark
mada|What is called the "Red Planet"?|Mars|Venus|Jupiter|Saturn
mada|Which planet is famous for its big rings?|Saturn|Mars|Mercury|Venus
mada|What forms when water vapor cools and condenses in the air?|Clouds|Wind|A rainbow|Lightning
guf|How many teeth does an adult usually have, including wisdom teeth?|32|28|20|40
guf|What is the longest bone in the human body?|Thigh bone|Upper arm bone|Collarbone|Rib
guf|Which organ pumps blood around the body?|Heart|Liver|Lungs|Kidneys
guf|In which organ does the blood get oxygen from the air?|Lungs|Heart|Stomach|Liver
guf|Which vitamin does the body make with the help of sunlight?|Vitamin D|Vitamin C|Vitamin A|Vitamin K
guf|What is the main job of red blood cells?|Carrying oxygen around the body|Fighting bacteria|Digesting food|Building bones
guf|What is the largest organ of the human body?|Skin|Liver|Brain|Lungs
guf|Which organ controls the whole body and sends it instructions?|Brain|Heart|Stomach|Liver
guf|What protects the brain?|The skull|The ribs|The spine|The pelvis
guf|In which organs is food digested after we swallow it?|Stomach and intestines|Lungs|Heart|Kidneys
geo|What is the largest ocean?|Pacific|Atlantic|Indian|Arctic
geo|What is the largest continent?|Asia|Africa|Europe|Australia
geo|What is the largest country in the world by area?|Russia|Canada|China|United States
geo|What is the capital of France?|Paris|Lyon|Marseille|Nice
geo|What is the capital of Italy?|Rome|Milan|Venice|Naples
geo|What is the capital of Japan?|Tokyo|Kyoto|Osaka|Yokohama
geo|What is the capital of Spain?|Madrid|Barcelona|Seville|Valencia
geo|What is the capital of the United States?|Washington|New York|Los Angeles|Chicago
geo|What is the capital of the United Kingdom?|London|Manchester|Liverpool|Edinburgh
geo|What is the highest mountain in the world above sea level?|Everest|Kilimanjaro|Mont Blanc|Mount Hermon
geo|Where is the lowest point on land in the world?|The Dead Sea|The Sea of Galilee|The Ramon Crater|Eilat
geo|On the shore of which sea is the city of Eilat?|Red Sea|Mediterranean|Dead Sea|Black Sea
geo|What is the largest freshwater lake in Israel?|The Sea of Galilee|The Dead Sea|Lake Hula|Ram Pool
geo|What is the most populous city in Israel?|Jerusalem|Tel Aviv-Yafo|Haifa|Rishon LeZion
geo|What is the largest crater (makhtesh) in Israel?|Ramon Crater|The Large Crater|The Small Crater|Jezreel Valley
geo|In which country is the Eiffel Tower?|France|Italy|Germany|Belgium
geo|In which country are the pyramids of Giza?|Egypt|Mexico|Greece|Jordan
geo|On which continent is Brazil?|South America|Africa|Asia|North America
klali|How many letters are in the Hebrew alphabet, not counting final forms?|22|26|24|27
klali|How many final-form letters does Hebrew have?|5|4|6|3
klali|What is the plural of the Hebrew word "sefer" (book)?|Sefarim|Sifrut|Sifronim|Sofrim
klali|Which of these Hebrew words is a verb?|Halachnu (we walked)|Shulchan (table)|Yafeh (pretty)|Machar (tomorrow)
klali|What is the opposite of "early"?|Late|Fast|Now|Soon
klali|Who wrote the words of "Hatikvah"?|Naftali Herz Imber|Chaim Nachman Bialik|Theodor Herzl|Shaul Tchernichovsky
klali|Who is considered the reviver of spoken Hebrew?|Eliezer Ben-Yehuda|Theodor Herzl|David Ben-Gurion|Chaim Weizmann
klali|Who was the first prime minister of the State of Israel?|David Ben-Gurion|Golda Meir|Levi Eshkol|Moshe Sharett
klali|Who was the first president of the State of Israel?|Chaim Weizmann|David Ben-Gurion|Yitzhak Ben-Zvi|Zalman Shazar
klali|Who convened the First Zionist Congress in Basel?|Theodor Herzl|David Ben-Gurion|Eliezer Ben-Yehuda|Menachem Begin
klali|Who painted the "Mona Lisa"?|Leonardo da Vinci|Michelangelo|Pablo Picasso|Vincent van Gogh
klali|How many players does each soccer team have on the pitch?|11|10|9|12
klali|How many players does each basketball team have on the court?|5|6|7|4
klali|How many days are in a leap year in the civil calendar?|366|365|364|360
klali|Which civil month has 28 or 29 days?|February|January|April|November
cheshbon|How many seconds are in one hour?|3,600|360|600|6,000
cheshbon|How many centimeters are in a meter?|100|10|1,000|60
cheshbon|How many grams are in a kilogram?|1,000|100|10|500
cheshbon|What is the smallest prime number?|2|1|3|0
cheshbon|How many sides does a hexagon have?|6|5|7|8
cheshbon|What is the sum of the angles of a triangle, in degrees?|180|90|360|270
cheshbon|How many vertices does a cube have?|8|6|12|4
cheshbon|How many edges does a cube have?|12|8|6|24
cheshbon|How many faces does a cube have?|6|4|8|12
cheshbon|How many degrees are in a right angle?|90|180|45|100
cheshbon|How many minutes are in an hour and a half?|90|150|80|130
`; var B_dup = ` \nmada|How many legs does a spider have?|8|6|10|4 \nmada|What is the chemical formula of water?|H₂O|CO₂|O₂|NaCl \nmada|Which planet is closest to the Sun?|Mercury|Venus|Mars|Jupiter \nmada|What is the largest planet in the solar system?|Jupiter|Saturn|Earth|Neptune \nmada|How many planets are in the solar system?|8|9|7|10 \nmada|At what temperature does water boil at sea level?|100 degrees Celsius|90 degrees Celsius|50 degrees Celsius|120 degrees Celsius \nmada|Which gas do plants take in from the air to make food?|Carbon dioxide|Oxygen|Nitrogen|Helium \nmada|Which gas is found in the air in the largest amount?|Nitrogen|Oxygen|Carbon dioxide|Hydrogen \nmada|Which of these animals is a mammal?|Dolphin|Shark|Octopus|Sea turtle \nmada|How long does it take the Earth to orbit the Sun?|About a year|About a day|About a month|About ten years \nmada|How long does it take the Earth to spin once on its axis?|About 24 hours|About a week|About a year|About 12 hours \nmada|What is the Moon?|A natural satellite of the Earth|A star that shines on its own|A planet|A comet \nmada|What color do you get when you mix blue and yellow paint?|Green|Purple|Orange|Brown \nmada|What is the chemical symbol for gold?|Au|Ag|Go|Zn \nmada|What is the process by which plants make food using sunlight called?|Photosynthesis|Digestion|Condensation|Evaporation \nmada|What is the unit of measurement for electric current?|Ampere|Volt|Watt|Kilogram \nmada|Who formulated the laws of motion and the law of gravity?|Isaac Newton|Albert Einstein|Charles Darwin|Louis Pasteur \nmada|Which metal is attracted to a magnet?|Iron|Copper|Aluminum|Gold \nmada|What state of matter is ice?|Solid|Liquid|Gas|Vapor \nmada|What is the fastest land animal?|Cheetah|Lion|Horse|Gazelle \nmada|What is the largest animal in the world?|The blue whale|The African elephant|The giraffe|The great white shark \nmada|Which is called the "Red Planet"?|Mars|Venus|Jupiter|Saturn \nmada|Which planet is famous for its large rings?|Saturn|Mars|Mercury|Venus \nmada|What forms when water vapor cools in the air and condenses?|Clouds|Wind|A rainbow|Lightning \nguf|How many teeth does an adult usually have, including wisdom teeth?|32|28|20|40 \nguf|What is the longest bone in the human body?|The thigh bone|The upper arm bone|The collarbone|A rib \nguf|Which organ pumps blood around the body?|The heart|The liver|The lungs|The kidneys \nguf|In which organ does the blood get oxygen from the air?|The lungs|The heart|The stomach|The liver \nguf|Which vitamin does the body make with the help of sunlight?|Vitamin D|Vitamin C|Vitamin A|Vitamin K \nguf|What is the main job of red blood cells?|To carry oxygen around the body|To fight germs|To digest food|To build bones \nguf|What is the largest organ in the human body?|The skin|The liver|The brain|The lungs \nguf|Which organ controls the whole body and sends it instructions?|The brain|The heart|The stomach|The liver \nguf|What protects the brain?|The skull|The ribs|The spine|The pelvis \nguf|Where is food digested after we swallow it?|In the stomach and intestines|In the lungs|In the heart|In the kidneys \ngeo|What is the largest ocean?|The Pacific Ocean|The Atlantic Ocean|The Indian Ocean|The Arctic Ocean \ngeo|What is the largest continent?|Asia|Africa|Europe|Australia \ngeo|What is the largest country in the world by area?|Russia|Canada|China|The United States \ngeo|What is the capital of France?|Paris|Lyon|Marseille|Nice \ngeo|What is the capital of Italy?|Rome|Milan|Venice|Naples \ngeo|What is the capital of Japan?|Tokyo|Kyoto|Osaka|Yokohama \ngeo|What is the capital of Spain?|Madrid|Barcelona|Seville|Valencia \ngeo|What is the capital of the United States?|Washington|New York|Los Angeles|Chicago \ngeo|What is the capital of the United Kingdom?|London|Manchester|Liverpool|Edinburgh \ngeo|What is the highest mountain in the world above sea level?|Everest|Kilimanjaro|Mont Blanc|Mount Hermon \ngeo|Where is the lowest point on land in the world?|At the Dead Sea|At the Sea of Galilee|In the Ramon Crater|In Eilat \ngeo|On the shore of which sea is the city of Eilat?|The Red Sea|The Mediterranean Sea|The Dead Sea|The Black Sea \ngeo|What is the largest freshwater lake in Israel?|The Sea of Galilee|The Dead Sea|The Hula Lake|Ram Pool \ngeo|What is the largest city in Israel by population?|Jerusalem|Tel Aviv-Yafo|Haifa|Rishon LeZion \ngeo|What is the largest makhtesh (erosion crater) in Israel?|The Ramon Crater|HaMakhtesh HaGadol|HaMakhtesh HaKatan|The Jezreel Valley \ngeo|In which country is the Eiffel Tower?|France|Italy|Germany|Belgium \ngeo|In which country are the pyramids of Giza?|Egypt|Mexico|Greece|Jordan \ngeo|On which continent is Brazil?|South America|Africa|Asia|North America \nklali|How many letters are in the Hebrew alphabet, not counting the final forms?|22|26|24|27 \nklali|How many final letter forms are there in Hebrew?|5|4|6|3 \nklali|What is the plural of the Hebrew word "ספר" (book)?|ספרים|ספרות|ספרונים|סופרים \nklali|Which of these Hebrew words is a verb?|הלכנו|שולחן|יפה|מחר \nklali|What is the opposite of "early"?|Late|Fast|Now|Soon \nklali|Who wrote the words of "Hatikvah"?|Naftali Herz Imber|Chaim Nachman Bialik|Theodor Herzl|Shaul Tchernichovsky \nklali|Who is considered the reviver of spoken Hebrew?|Eliezer Ben-Yehuda|Theodor Herzl|David Ben-Gurion|Chaim Weizmann \nklali|Who was the first Prime Minister of the State of Israel?|David Ben-Gurion|Golda Meir|Levi Eshkol|Moshe Sharett \nklali|Who was the first President of the State of Israel?|Chaim Weizmann|David Ben-Gurion|Yitzhak Ben-Zvi|Zalman Shazar \nklali|Who convened the First Zionist Congress in Basel?|Theodor Herzl|David Ben-Gurion|Eliezer Ben-Yehuda|Menachem Begin \nklali|Who painted the "Mona Lisa"?|Leonardo da Vinci|Michelangelo|Pablo Picasso|Vincent van Gogh \nklali|How many players does each team have on the soccer field?|11|10|9|12 \nklali|How many players does each team have on the basketball court?|5|6|7|4 \nklali|How many days are in a leap year in the Gregorian calendar?|366|365|364|360 \nklali|Which month has 28 or 29 days?|February|January|April|November \ncheshbon|How many seconds are in one hour?|3,600|360|600|6,000 \ncheshbon|How many centimeters are in a meter?|100|10|1,000|60 \ncheshbon|How many grams are in a kilogram?|1,000|100|10|500 \ncheshbon|What is the smallest prime number?|2|1|3|0 \ncheshbon|How many sides does a hexagon have?|6|5|7|8 \ncheshbon|How many degrees do the angles of a triangle add up to?|180|90|360|270 \ncheshbon|How many vertices does a cube have?|8|6|12|4 \ncheshbon|How many edges does a cube have?|12|8|6|24 \ncheshbon|How many faces does a cube have?|6|4|8|12 \ncheshbon|How many degrees are in a right angle?|90|180|45|100 \ncheshbon|How many minutes are in an hour and a half?|90|150|80|130 \n`;
  var out = [];
  B.trim().split('\n').forEach(function (l) { var p = l.split('|'); if (p.length >= 6) out.push({ c: p[0], q: p[1], a: p[2], w: [p[3], p[4], p[5]] }); });
  window.CHIDON_BANK = out;
})();
