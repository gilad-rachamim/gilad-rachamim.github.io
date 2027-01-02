// בנקי מילים לפי נושא – למחוללים (בינגו, תשבץ, תפזורת). כל שורה: "מילה|הגדרה|ציור".
// עובד בלי שרת. נושא שאין כאן -> עוזר המילים (kelim-machol), ואם אין – מציעים נושא קרוב.
// en:1 = המילים באנגלית וההגדרה בעברית (לתרגול אנגלית).
window.MC_BANKS = [
  { id: 'chanuka', name: 'Chanukah', em: '🕎', keys: ['חנוכה', 'chanukiah', 'hanukkiah', 'maccabees', 'dreidel', 'sufganiyot', 'kislev'], items: [
    'CHANUKIAH|Holds the candles we light on the holiday|🕎', 'DREIDEL|Spins and lands on nun, gimel, hey or pey|', 'SUFGANIYAH|A fried pastry, sometimes filled with jelly|🍩', 'LATKE|Fried from potatoes|',
    'MACCABEES|Nickname of the Hasmoneans, heroes of the holiday|', 'HASMONEANS|The family that rebelled against the Greeks|', 'MATTATHIAS|The father of Judah and his brothers|', 'JUDAH|The Maccabee, commander of the revolt|',
    'SHAMASH|The candle that lights all the others|', 'KISLEV|The month in which the holiday begins|', 'TEVET|The month in which the holiday ends|', 'GREEKS|The Hasmoneans fought against them|',
    'TEMPLE|There they lit the menorah, in Jerusalem|', 'MENORAH|It had seven branches in the Temple|', 'OIL|One pure jar of it was found|🫒', 'JAR|The small container that held the pure oil|',
    'WICK|Dip it in oil and light it|', 'CANDLES|We add one each night|🕯️', 'MIRACLE|"A great ___ happened there"|✨', 'LIGHT|The holiday is also called the Festival of ___|💡',
    'HALLEL|Said in prayer on every day of the holiday|', 'EIGHT|The number of days of the holiday|', 'MODIIN|The town of the Hasmonean family|', 'COURAGE|What the Maccabees showed against a big army|',
    'ANTIOCHUS|The Greek king who issued harsh decrees|👑', 'WINDOW|We light next to it to publicize the miracle|🪟', 'JELLY|It fills the sufganiyah|🍓', 'PURE|The oil that was found was ___|'
  ] },
  { id: 'purim', name: 'Purim', em: '🎭', keys: ['פורים', 'מגילה', 'esther', 'costume', 'adar', 'mishloach manot'], items: [
    'MEGILLAH|Read twice on the holiday|📜', 'ESTHER|The queen who saved the Jews|👸', 'MORDECHAI|Esther’s relative, who sat at the king’s gate|', 'HAMAN|The villain who wanted to destroy the Jews|',
    'AHASUERUS|The king who ruled from India to Ethiopia|🤴', 'VASHTI|The queen who would not come to the feast|', 'SHUSHAN|The capital city where the story took place|', 'GRAGGER|We make noise with it when we hear the villain’s name|',
    'COSTUME|We dress up in one on the holiday|🎭', 'MANOT|We send mishloach ___ to friends|🎁', 'GIFTS|___ to the poor, a mitzvah of the holiday|', 'FEAST|A festive meal on the day of the holiday|🍽️',
    'ADAR|The month of the holiday|', 'LOT|The word "Pur" means ___|🎲', 'BANQUET|A big party in the king’s palace|', 'RING|The king gave it to Haman and later to Mordechai|💍',
    'HORSE|Mordechai rode it through the city streets|🐴', 'FAST|Before the holiday we keep the "___ of Esther"|', 'CROWN|The queen put it on her head|👑', 'PALACE|The king’s home|🏰',
    'JOY|"When Adar begins, we increase our ___"|😊', 'MASK|It covers the face in a costume|', 'DECREE|Haman issued a ___ against the Jews|', 'JEWS|The people saved in the story|',
    'SCEPTER|The king held it out to Esther|', 'CLOWN|A funny costume with a red nose|🤡'
  ] },
  { id: 'pesach', name: 'Passover', em: '🍷', keys: ['Passover', 'seder night', 'seder', 'matzah', 'haggadah', 'exodus from egypt', 'nisan'], items: [
    'MATZAH|We eat it instead of bread|', 'HAGGADAH|We read it on Seder night|📖', 'SEDER|"___ night" – the first evening of the holiday|', 'CHAMETZ|We get rid of it before the holiday|🍞',
    'MAROR|A bitter herb that recalls the slavery|🥬', 'CHAROSET|A sweet spread that recalls the mortar|', 'KARPAS|A vegetable dipped in salt water|', 'AFIKOMAN|A piece of matzah that the children hide|',
    'CUP|We drink four of these on Seder night|🍷', 'ELIJAH|We open the door in his honor|', 'MOSES|He led the Israelites out of Egypt|', 'PHARAOH|The king of Egypt who did not want to let them go|',
    'EGYPT|The land the Israelites left|', 'PLAGUES|Ten ___ struck Egypt|', 'FROG|One of the plagues: it jumped everywhere|🐸', 'LOCUST|A plague in which insects ate the plants|',
    'DARKNESS|In this plague no one could see anything|🌑', 'SEA|It split in two before the Israelites|🌊', 'NISAN|The month of the holiday|', 'FREEDOM|The Festival of ___ – a name for Passover|',
    'PLATE|The Seder foods are arranged on it|', 'SHANKBONE|A bone on the Seder plate, a reminder of the sacrifice|', 'EGG|On the Seder plate, a reminder of the festival offering|🥚', 'QUESTIONS|The four ___ that the youngest child asks|',
    'SEARCH|The ___ for chametz at night by candlelight|🕯️', 'SLAVES|"We were ___ to Pharaoh in Egypt"|', 'DESERT|They walked in it for forty years|🏜️'
  ] },
  { id: 'tishrei', name: 'Rosh Hashanah and Yom Kippur', em: '🍎', keys: ['Rosh Hashanah', 'yom kippur', 'כיפור', 'tishrei', 'tishrei holidays', 'shofar', 'selichot', 'days of awe'], items: [
    'SHOFAR|We blow it on Rosh Hashanah|📯', 'APPLE|We dip it in honey|🍎', 'HONEY|We dip in it for a sweet year|🍯', 'POMEGRANATE|We ask for as many mitzvot as its seeds|',
    'TISHREI|The month of Rosh Hashanah|', 'SELICHOT|We say them before the holidays|', 'TEKIAH|A long blast of the shofar|', 'TERUAH|Nine short sounds of the shofar|',
    'SHEVARIM|Three sounds of the shofar|', 'TASHLICH|We go to the water and cast away our sins|', 'KIPPUR|The day of fasting and forgiveness|', 'FAST|We do not eat or drink|',
    'NEILAH|The last prayer of Yom Kippur|', 'FISH|We eat its head, "that we may be the head"|🐟', 'SIMANIM|Special foods at the holiday meal|', 'CHALLAH|A round bread for the holiday|🍞',
    'TESHUVA|Repentance: turning away from things that were not good|', 'YEAR|"A good and sweet ___"|', 'MACHZOR|The prayer book for the holidays|📖', 'BLESSING|We wish one to the whole family|',
    'CHATIMA|"Gmar ___ tova" – a good final sealing|✍️', 'DATE|One of the symbolic foods at the meal|', 'FORGIVENESS|We ask for it from those we have hurt|', 'INTENTION|We pray with ___, with all our heart|'
  ] },
  { id: 'sukot', name: 'Sukkot and Simchat Torah', em: '🌿', keys: ['סוכות', 'sukkah', 'simchat torah', 'four species', 'lulav', 'אתרוג'], items: [
    'SUKKAH|We sit in it for seven days|🛖', 'SCHACH|The roof of the sukkah, made of branches|🌿', 'LULAV|A palm branch that we shake|🌴', 'ETROG|A yellow, fragrant fruit|🍋',
    'MYRTLE|A branch with small leaves and a pleasant smell|', 'WILLOW|A branch that grows near water|', 'DECORATIONS|We hang them in the sukkah to make it pretty|✨', 'USHPIZIN|Special guests we invite to the sukkah|',
    'HOSHANA|On the seventh day – ___ Rabbah|', 'TORAH|On Simchat ___ we dance with the scrolls|📜', 'HAKAFOT|Dancing in circles with the Torah scroll|💃', 'INGATHERING|The Festival of ___ – when the crops are gathered in|',
    'RAIN|After the holiday we begin to pray for it|🌧️', 'WALLS|The sides of the sukkah|', 'DESERT|The sukkah recalls the days in the ___|🏜️', 'CLOUD|The ___ of Glory that accompanied the Israelites|☁️',
    'SEVEN|The number of days of the holiday in Israel|', 'TISHREI|The month of the holiday|', 'JOY|"The season of our ___" – a name for the holiday|😊', 'STARS|We can see them through the schach|⭐',
    'FRUIT|We hang it as a decoration in the sukkah|🍇', 'FOUR|The ___ Species|', 'CHAIN|A decoration made of colored paper|', 'FLAG|Children wave it on Simchat Torah|🚩'
  ] },
  { id: 'tubishvat', name: 'Tu BiShvat, Trees and Nature', em: '🌳', keys: ['tu bishvat', 'tu bshvat', 'tubishvat', 'trees', 'nature', 'plants', 'seven species', 'shevat'], items: [
    'TREE|Tu BiShvat is the New Year for ___s|🌳', 'SHEVAT|The month of the New Year for Trees|', 'ALMOND|The first tree to bloom in winter|🌸', 'FIG|A sweet fruit from the Seven Species|',
    'DATE|A sweet fruit that grows on the palm|', 'OLIVE|Oil is made from it|🫒', 'GRAPEVINE|Grapes grow on it|🍇', 'POMEGRANATE|A red fruit with many seeds|',
    'WHEAT|A grain from which we bake bread|🌾', 'BARLEY|A grain from the Seven Species|', 'PLANTING|Putting a young tree in the ground|🌱', 'ROOT|The part of the tree under the ground|',
    'TRUNK|The thick part of the tree|🪵', 'BRANCH|It grows out of the trunk and has leaves|', 'LEAF|Green, hanging on the branch|🍃', 'FLOWER|Pretty and fragrant, and fruit grows from it|🌼',
    'SEED|A new plant grows from it|', 'FOREST|Many trees together|🌲', 'CAROB|A tree whose fruit is brown and sweet|', 'NATURE|Trees, animals, rivers and mountains|🏞️',
    'SOIL|Where we plant|', 'WATER|The tree drinks it|💧', 'SUN|It gives the tree light and warmth|☀️', 'FRUITS|We eat them in the special order of the holiday|🍎'
  ] },
  { id: 'shavuot', name: 'Shavuot', em: '🌾', keys: ['Shavuot', 'giving of the torah', 'bikkurim', 'first fruits', 'book of ruth', 'sivan'], items: [
    'TORAH|We received it at Mount Sinai|📜', 'SINAI|The mountain where the Torah was given|⛰️', 'BIKKURIM|The first fruits brought to the Temple|🧺', 'DAIRY|On the holiday we eat ___ foods|🥛',
    'CHEESE|We eat ___cake on the holiday|🧀', 'RUTH|The scroll we read on the holiday|📖', 'NAOMI|Ruth’s mother-in-law|', 'BOAZ|He married Ruth|',
    'SIVAN|The month of the holiday|', 'OMER|We count fifty days from Passover – the Counting of the ___|', 'FIFTY|How many days we count until the holiday|', 'HARVEST|The Festival of ___ – the time of the wheat harvest|',
    'WHEAT|The grain harvested on the holiday|🌾', 'WREATH|Flowers worn on the head|💐', 'BASKET|It holds the first fruits|🧺', 'TABLETS|The two ___ of the covenant|',
    'COMMANDMENTS|The Ten ___|', 'MOSES|He went up the mountain and came down with the tablets|', 'TIKKUN|___ Leil Shavuot – we study all night|', 'FLOWERS|We decorate the house with them on the holiday|🌸',
    'THUNDER|"There was ___ and lightning"|', 'SEVEN|We count ___ weeks from Passover|', 'GREEN|The color of the holiday decorations|💚'
  ] },
  { id: 'shabat', name: 'Saturday', em: '🕯️', keys: ['Saturday', 'holy shabbat', 'קידוש', 'הבדלה', 'erev shabbat'], items: [
    'CANDLES|We light them before Shabbat|🕯️', 'KIDDUSH|The blessing over wine at the start of the meal|🍷', 'CHALLAH|A braided bread for Shabbat|🍞', 'HAVDALAH|It separates Shabbat from the weekdays|',
    'SPICES|We smell them at Havdalah|🌿', 'WINE|We recite Kiddush over it|🍇', 'REST|"A day of ___ and holiness"|😌', 'SHALOM|"Shabbat ___" – how we greet each other|',
    'ZEMIROT|Songs we sing around the table|🎶', 'EVE|Friday is the ___ of Shabbat|', 'PARASHA|We read it in the synagogue every week|', 'TORAH|We read from it in the synagogue|📜',
    'CHOLENT|A hot stew that cooks all night|🍲', 'QUEEN|"Shabbat ___" – a name for Shabbat|👑', 'BRIDE|"Come, my beloved, to greet the ___"|', 'MEAL|There are three of them on Shabbat|🍽️',
    'SEVENTH|Shabbat is the ___ day|', 'CREATION|God rested from the work of ___|', 'TABLECLOTH|We spread a white one on the table|', 'GUESTS|We invite them to the meal|',
    'WORK|We do not do ___ on Shabbat|', 'HOLINESS|"A day of rest and ___"|', 'FAMILY|We sit together around the table|👨‍👩‍👧'
  ] },
  { id: 'atzmaut', name: 'Independence Day and Israel', em: '✡️', keys: ['independence day', 'independence', 'state of israel', 'memorial day', 'flag', 'zionism'], items: [
    'FLAG|Blue and white, and we wave it|', 'INDEPENDENCE|The day the state was founded|🎉', 'HERZL|Visionary of the state: "If you will it, it is no dream"|', 'MENORAH|The state emblem, with seven branches|🕎',
    'KNESSET|The parliament of Israel|🏛️', 'HATIKVAH|The national anthem|🎵', 'FIREWORKS|They light up the sky on the evening of the holiday|🎆', 'BARBECUE|We grill meat on it on the holiday|🍖',
    'FLYOVER|Planes fly in formation over the country|✈️', 'TORCHES|We light them at the ceremony on Mount Herzl|🔥', 'CEREMONY|A festive event with speeches|', 'JERUSALEM|The capital of Israel|',
    'SOLDIERS|They guard the country|🪖', 'MEMORIAL|___ Day – the day before Independence Day|🕯️', 'SIREN|We hear it and stand in silence|', 'GOVERNMENT|It runs the country|',
    'PRESIDENT|The head of state, chosen by the Knesset|', 'IYAR|The month of Independence Day|', 'KIBBUTZ|A community where everyone shares everything|🚜', 'STATE|Israel was established as a ___ in 1948|',
    'ALIYAH|Jews coming to live in the land|✈️', 'BLUE|One of the two colors of the flag|💙', 'WHITE|The second color of the flag|🤍', 'MAGEN|The ___ David in the middle of the flag|✡️'
  ] },
  { id: 'chayot', name: 'Animals', em: '🦁', keys: ['animals', 'zoo animals', 'animal', 'wild animals', 'farm animals', 'pets', 'zoo', 'wildlife'], items: [
    'LION|King of the animals|🦁', 'ELEPHANT|It has a long trunk|🐘', 'ZEBRA|A horse with black and white stripes|🦓', 'TIGER|A big cat with stripes or spots|🐯',
    'MONKEY|It loves bananas and jumps between the trees|🐒', 'BEAR|It sleeps all winter and loves honey|🐻', 'WOLF|It lives in a pack and howls at the moon|🐺', 'FOX|A sly animal with a bushy tail|🦊',
    'RABBIT|It hops and has long ears|🐰', 'CAT|It says meow|🐱', 'DOG|It barks and guards the house|🐶', 'HORSE|We ride it|🐴',
    'COW|It gives us milk|🐄', 'SHEEP|It has wool|🐑', 'ROOSTER|It crows cock-a-doodle-doo in the morning|🐓', 'DUCK|It swims in the lake and says quack|🦆',
    'OWL|A bird of the night|🦉', 'EAGLE|A big bird that flies high|🦅', 'TURTLE|It walks slowly and its home is on its back|🐢', 'SNAKE|It crawls without legs|🐍',
    'CROCODILE|It lives in the river and has sharp teeth|🐊', 'DOLPHIN|A smart mammal that lives in the sea|🐬', 'WHALE|The biggest mammal in the sea|🐋', 'SHARK|A predator fish with a fin on its back|🦈',
    'PENGUIN|A bird that does not fly and lives in the cold|🐧', 'CAMEL|It lives in the desert and has a hump|🐪', 'BEE|It makes honey|🐝', 'BUTTERFLY|It used to be a caterpillar|🦋',
    'ANT|A small, hard-working insect|🐜', 'HEDGEHOG|It has spines on its back|🦔', 'SQUIRREL|It collects nuts for the winter|🐿️', 'FROG|It hops by the pond|🐸'
  ] },
  { id: 'peirot', name: 'Fruits and Vegetables', em: '🍎', keys: ['פירות', 'ירקות', 'fruits and vegetables', 'fruit', 'vegetable', 'Food', 'food', 'healthy food'], items: [
    'APPLE|A red or green fruit|🍎', 'BANANA|A long yellow fruit|🍌', 'ORANGE|An orange fruit we make juice from|🍊', 'GRAPES|They grow in bunches|🍇',
    'WATERMELON|Green outside and red inside|🍉', 'MELON|A round, sweet fruit of summer|🍈', 'PEAR|A green fruit shaped like a light bulb|🍐', 'PLUM|A purple fruit with a pit|',
    'PEACH|A skin as soft as velvet|🍑', 'CHERRY|A small red fruit with a pit|🍒', 'STRAWBERRY|A red fruit with seeds on the outside|🍓', 'LEMON|A yellow, sour fruit|🍋',
    'PINEAPPLE|A fruit with a crown of leaves|🍍', 'MANGO|A sweet, orange tropical fruit|🥭', 'KIWI|Brown and fuzzy outside, green inside|🥝', 'TOMATO|A red vegetable for salad|🍅',
    'CUCUMBER|A long green vegetable for salad|🥒', 'CARROT|An orange vegetable that rabbits love|🥕', 'ONION|A vegetable that makes us cry when we cut it|🧅', 'GARLIC|It adds a sharp taste to food|🧄',
    'CORN|A cob with yellow kernels|🌽', 'PEPPER|A red, yellow or green vegetable|🫑', 'LETTUCE|Green leaves for salad|🥬', 'BROCCOLI|A green vegetable that looks like a little tree|🥦',
    'EGGPLANT|A purple vegetable|🍆', 'PUMPKIN|A big orange vegetable|🎃', 'AVOCADO|We make a green spread from it|🥑', 'COCONUT|A big nut with water inside|🥥'
  ] },
  { id: 'guf', name: 'The Human Body', em: '🫀', keys: ['human body', 'body', 'organs', 'health', 'body systems', 'biology'], items: [
    'HEART|It pumps blood to the whole body|❤️', 'LUNGS|We breathe with them|🫁', 'BRAIN|We think with it|🧠', 'STOMACH|Where food is digested|',
    'LIVER|The largest internal organ|', 'KIDNEYS|They filter the blood|', 'BONES|The skeleton is made of them|🦴', 'MUSCLES|We move and lift with them|💪',
    'SKIN|It covers the whole body|', 'EYES|We see with them|👀', 'EARS|We hear with them|👂', 'NOSE|We smell with it|👃',
    'TONGUE|We taste with it|👅', 'TEETH|We chew with them and brush them twice a day|🦷', 'BLOOD|A red liquid that flows in the body|🩸', 'ARTERY|A tube that carries blood away from the heart|',
    'VEIN|A tube that brings blood back to the heart|', 'KNEE|The joint in the middle of the leg|🦵', 'ELBOW|The joint in the middle of the arm|', 'SHOULDER|It connects the arm to the body|',
    'RIBS|Bones that protect the heart and lungs|', 'SKULL|The bone that protects the brain|', 'NERVES|They carry messages from the brain to the body|', 'FINGER|There are five on each hand|☝️',
    'NAIL|It grows at the tip of the finger|💅', 'SKELETON|All the bones together|💀', 'PULSE|We feel it at the wrist|'
  ] },
  { id: 'chalal', name: 'Space', em: '🚀', keys: ['space', 'outer space', 'stars', 'solar system', 'planets', 'astronomy', 'universe'], items: [
    'SUN|The star at the center of the solar system|☀️', 'MOON|It shines at night and orbits the Earth|🌙', 'STAR|A point of light in the night sky|⭐', 'MARS|The red planet|🔴',
    'JUPITER|The biggest planet|', 'SATURN|A planet with rings|🪐', 'VENUS|The hottest planet|', 'URANUS|A greenish planet that spins on its side|',
    'NEPTUNE|The planet farthest from the Sun|', 'ASTRONAUT|Flies to space in a special suit|👩‍🚀', 'ROCKET|It launches spacecraft into space|🚀', 'SPACECRAFT|A vehicle that travels in space|',
    'SATELLITE|It orbits the Earth and transmits signals|🛰️', 'GALAXY|Billions of stars together|🌌', 'METEOR|A rock that burns up in the air and looks like a falling star|☄️', 'COMET|An icy body with a long tail|☄️',
    'TELESCOPE|We look at the stars through it|🔭', 'ORBIT|The path a planet takes around the Sun|', 'GRAVITY|The force that pulls us toward the ground|', 'ATMOSPHERE|The layer of air around the Earth|',
    'ECLIPSE|A solar ___ – the Moon hides the Sun|🌒', 'CRATER|A round pit on the surface of the Moon|', 'ASTEROID|A big rock that moves through space|', 'RAMON|Ilan ___ – the first Israeli astronaut|',
    'NEBULA|A cloud of gas and dust in space|'
  ] },
  { id: 'mada', name: 'Science', em: '🔬', keys: ['science', 'sciences', 'experiments', 'chemistry', 'physics', 'laboratory', 'science and technology'], items: [
    'ATOM|The tiny particle that everything is made of|⚛️', 'MOLECULE|Several atoms joined together|', 'OXYGEN|The gas we breathe|', 'HYDROGEN|The lightest gas|',
    'CARBON|An element found in every living thing|', 'MAGNET|It pulls iron toward it|🧲', 'ELECTRICITY|It flows through wires and lights the lamp|⚡', 'FORCE|A push or a pull|',
    'ENERGY|The ability to do work|🔋', 'LABORATORY|Where experiments are done|🥼', 'EXPERIMENT|It tests a hypothesis|🧪', 'HYPOTHESIS|A scientific guess that we test|',
    'MICROSCOPE|It magnifies very small things|🔬', 'CELL|The smallest unit of life|', 'BACTERIA|Tiny living things we can see only under a microscope|🦠', 'PLANT|It makes food from sunlight|🌱',
    'VAPOR|Water as a gas|', 'ICE|Water as a solid|🧊', 'BOILING|When water reaches one hundred degrees|', 'THERMOMETER|It measures temperature|🌡️',
    'MASS|How much matter is in an object|', 'VOLUME|How much space an object takes up|', 'LIGHT|It travels faster than anything|💡', 'SOUND|A wave that reaches the ears|🔊',
    'CONDUCTOR|A material that carries electricity|', 'TEST TUBE|A glass tube for experiments|🧪'
  ] },
  { id: 'aretz', name: 'The Land of Israel', em: '🗺️', keys: ['land of israel', 'israel', 'cities', 'cities in israel', 'places in israel', 'geography', 'geography of israel', 'homeland'], items: [
    'JERUSALEM|The capital of Israel|', 'HAIFA|A city on Mount Carmel with a port|⚓', 'EILAT|The southern city, on the shore of the Red Sea|🐠', 'TIBERIAS|A city on the shore of the Sea of Galilee|',
    'SAFED|The city of the kabbalists in the Galilee|', 'NEGEV|The desert in the south of the country|🏜️', 'GALILEE|The green region in the north|', 'KINNERET|The big freshwater lake|💧',
    'JORDAN|The river that flows to the Dead Sea|', 'HERMON|The high mountain, with snow in winter|🏔️', 'CARMEL|A mountain near Haifa|', 'MASADA|A fortress on a cliff near the Dead Sea|',
    'GOLAN|The ___ Heights in the northeast|', 'ARAVA|A dry valley between the Dead Sea and Eilat|', 'SHEFELA|The region between the mountains and the coast|', 'ACRE|An ancient city with a wall and a port|',
    'JAFFA|An ancient port city next to Tel Aviv|', 'HEBRON|The city of the Cave of the Patriarchs|', 'KOTEL|A remnant of the Temple in Jerusalem|', 'SAMARIA|A hilly region in the center of the country|',
    'TABOR|A round mountain in the Jezreel Valley|⛰️', 'NETANYA|A city on the coast in the Sharon|🏖️', 'RAMON|The big crater in the Negev|', 'MODIIN|A city between Jerusalem and Tel Aviv|',
    'SHILOH|Where the Tabernacle stood before Jerusalem|'
  ] },
  { id: 'tanach', name: 'Bible Characters', em: '📜', keys: ['tanakh', 'tanach', 'bible', 'bible characters', 'torah', 'chumash', 'patriarchs', 'prophets', 'genesis', 'Torah portion of the week', 'parashah'], items: [
    'ABRAHAM|Father of the nation, he left Haran|', 'SARAH|Abraham’s wife and Isaac’s mother|', 'ISAAC|Abraham’s son|', 'REBECCA|She gave water to Eliezer’s camels|🐪',
    'JACOB|Father of the twelve tribes|', 'RACHEL|Jacob’s beloved wife|', 'LEAH|Rachel’s older sister|', 'JOSEPH|He received a coat of many colors|🧥',
    'MOSES|He received the Torah on Mount Sinai|', 'AARON|The high priest, Moses’s brother|', 'MIRIAM|She went out with tambourines and dancing|🥁', 'JOSHUA|He brought the people into the land|',
    'DEBORAH|A judge and prophet who sat under a palm tree|', 'GIDEON|He won with three hundred warriors|', 'SAMSON|A hero whose strength was in his hair|💪', 'SAMUEL|The prophet who anointed Saul and David|',
    'SAUL|The first king of Israel|👑', 'DAVID|He defeated Goliath and became king|', 'SOLOMON|The wise king who built the Temple|', 'ELIJAH|The prophet who went up to heaven in a whirlwind|',
    'JONAH|He was swallowed in the belly of the fish|🐋', 'NOAH|He built an ark before the flood|🚢', 'ADAM|The first man|', 'EVE|The first woman|',
    'RUTH|The Moabite woman, an ancestor of King David|', 'ESTHER|The queen from the Purim story|', 'DANIEL|He was saved from the lions’ den|🦁', 'HANNAH|She prayed in Shiloh and was granted a son|'
  ] },
  { id: 'miktzoot', name: 'Professions', em: '👩‍⚕️', keys: ['professions', 'profession', 'עבודה', 'what i want to be when i grow up', 'jobs'], items: [
    'DOCTOR|Treats the sick|👨‍⚕️', 'NURSE|Cares for the sick and gives shots|💉', 'TEACHER|Teaches at school|👩‍🏫', 'KINDERGARTEN|The ___ teacher takes care of young children|',
    'POLICE OFFICER|Keeps the law|👮', 'FIREFIGHTER|Puts out fires|👨‍🚒', 'PILOT|Flies airplanes|👨‍✈️', 'DRIVER|Drives a bus or a taxi|🚌',
    'CHEF|Cooks in a restaurant|👨‍🍳', 'BAKER|Bakes bread and cakes|🥖', 'CARPENTER|Builds furniture from wood|🪚', 'ELECTRICIAN|Repairs electrical wiring|💡',
    'PLUMBER|Fixes pipes and faucets|🔧', 'BARBER|The person who gives us a haircut|💈', 'PHOTOGRAPHER|Takes pictures|📸', 'PAINTER|Paints pictures|🎨',
    'SINGER|Sings songs|🎤', 'FARMER|Grows fruits and vegetables|👨‍🌾', 'MAIL CARRIER|Brings letters and packages|📬', 'VETERINARIAN|A doctor for animals|🐕',
    'ENGINEER|Designs buildings and bridges|🏗️', 'PROGRAMMER|Writes software for a computer|👨‍💻', 'JUDGE|Decides cases in court|⚖️', 'ARCHITECT|Designs houses|📐',
    'PHARMACIST|Gives out medicines at the pharmacy|💊', 'LIBRARIAN|Works in the library|📚', 'MOHEL|Performs a brit milah for babies|', 'SOLDIER|Guards the country|🪖'
  ] },
  { id: 'sport', name: 'Sports', em: '⚽', keys: ['sports', 'soccer', 'ball games', 'olympics', 'physical education'], items: [
    'SOCCER|We kick the ball into the goal|⚽', 'BASKETBALL|We throw the ball into the basket|🏀', 'TENNIS|We hit the ball with a racket over a net|🎾', 'SWIMMING|A sport in the pool|🏊',
    'RUNNING|A sport of fast legs|🏃', 'BICYCLE|We ride it and pedal|🚴', 'VOLLEYBALL|We pass a ball by hand over a net|🏐', 'GYMNASTICS|Jumps, rolls and flexibility|🤸',
    'KARATE|A Japanese martial art|🥋', 'GOAL|The ball goes into it to score|🥅', 'REFEREE|Blows the whistle and keeps the rules|', 'COACH|Teaches the team|',
    'TEAM|The players who play together|', 'MEDAL|Given for first, second or third place|🏅', 'TROPHY|A prize for the winning team|🏆', 'OLYMPICS|A world competition every four years|',
    'FIELD|We play on it|', 'BALL|Round and bouncy|', 'MARATHON|A very long run|', 'CHESS|A thinking game with a king and a queen|♟️',
    'SKIING|Gliding over snow|⛷️', 'SURFING|On the waves with a surfboard|🏄', 'WHISTLE|The referee blows it|', 'STADIUM|A big field with lots of seats|🏟️',
    'FANS|They cheer on the team|📣', 'PLAYER|Plays on a team|'
  ] },
  { id: 'tachbura', name: 'Transportation', em: '🚗', keys: ['transportation', 'means of transportation', 'vehicles', 'transport', 'cars', 'road safety', 'traffic safety'], items: [
    'CAR|We ride in it on the road|🚗', 'BUS|It carries many passengers between stops|🚌', 'TRAIN|It runs on rails|🚆', 'AIRPLANE|It flies in the sky|✈️',
    'SHIP|It sails on the sea|🚢', 'BOAT|It sails on a lake with oars|🚣', 'MOTORCYCLE|Two wheels and an engine|🏍️', 'BICYCLE|We ride it and pedal|🚲',
    'TRUCK|It carries heavy goods|🚚', 'TAXI|We pay the driver to take us|🚕', 'AMBULANCE|It rushes to the hospital|🚑', 'HELICOPTER|It flies with blades above its head|🚁',
    'TRACTOR|The farmer’s strong vehicle|🚜', 'ROAD|We drive on it|🛣️', 'TRAFFIC LIGHT|Red, yellow and green|🚦', 'STEERING WHEEL|We turn it to change direction|',
    'WHEEL|Round and rolling|🛞', 'FUEL|We fill up with it at the station|⛽', 'STATION|We wait there for the bus|🚏', 'PORT|Ships anchor in it|⚓',
    'SCOOTER|We push it with a foot or ride it with an electric motor|🛴', 'CABLE CAR|A cabin that climbs a cable up to the mountain|🚡', 'SEAT BELT|We buckle it on every ride|', 'PASSENGER|Sits in the vehicle and does not drive|',
    'CROSSING|Pedestrian ___ – the white stripes|🚸', 'HELMET|We wear it on a bike|⛑️'
  ] },
  { id: 'choref', name: 'Winter and Weather', em: '🌧️', keys: ['winter', 'weather', 'the weather', 'seasons', 'seasons of the year', 'rain', 'autumn'], items: [
    'RAIN|Drops that fall from the clouds|🌧️', 'SNOW|White and cold, and we build a snowman from it|❄️', 'CLOUD|White or gray in the sky|☁️', 'LIGHTNING|A flash of light in a storm|⚡',
    'THUNDER|The noise that comes after the lightning|', 'RAINBOW|It appears after the rain, in seven colors|🌈', 'WIND|It blows and carries leaves away|💨', 'STORM|Heavy rain with wind|⛈️',
    'UMBRELLA|It protects us from the rain|☂️', 'BOOTS|Tall shoes for puddles|👢', 'PUDDLE|Water on the sidewalk after the rain|', 'COAT|We wear it in the cold|🧥',
    'GLOVES|They keep the hands warm|🧤', 'SCARF|We wrap it around the neck|🧣', 'HEATER|It warms the house|', 'HAIL|Balls of ice that fall from the sky|',
    'FOG|A low cloud that is hard to see through|🌫️', 'COLD|The opposite of heat|🥶', 'SOUP|Hot food for winter days|🍲', 'WINTER|The cold season|',
    'AUTUMN|The season when the leaves fall|🍂', 'SPRING|The season when the flowers bloom|🌷', 'SUMMER|The hot season|', 'DEGREES|We measure temperature in them|🌡️',
    'BLANKET|We cover ourselves with it at night|'
  ] },
  { id: 'kayitz', name: 'Summer and Vacation', em: '🏖️', keys: ['summer', 'Vacation', 'summer vacation', 'vacation', 'sea', 'summer camp', 'beach'], items: [
    'SEA|We go there to swim|🌊', 'SAND|We build castles from it at the beach|🏖️', 'SUN|Strong and hot in summer|☀️', 'ICE CREAM|A cold, tasty dessert|🍦',
    'WATERMELON|A red fruit of summer|🍉', 'HAT|It protects the head from the sun|👒', 'GLASSES|Sun___ protect the eyes|🕶️', 'TOWEL|We dry off with it after the sea|',
    'POOL|We swim in it|🏊', 'CREAM|Sun protection ___ goes on before the sun|🧴', 'FLOATIES|They help little ones float|', 'VACATION|The big summer ___ from school|',
    'CAMP|An activity for kids on vacation|', 'TRIP|We go on it with a bag and water|🎒', 'TENT|We sleep in it outdoors|⛺', 'JELLYFISH|A sea creature that stings|🪼',
    'SHELL|We find it on the beach|🐚', 'WAVES|They crash on the shore|', 'BUCKET|We fill it with sand and water|🪣', 'POPSICLE|Ice cream on a stick|',
    'FAN|It spins and cools|', 'AIR CONDITIONER|It cools the house|❄️', 'PICNIC|A meal outdoors on a blanket|🧺', 'LIFEGUARD|Watches over the swimmers at the beach|🛟'
  ] },
  { id: 'beitsefer', name: 'School', em: '🏫', keys: ['school', 'the school', 'back to school', 'classroom', 'studies', 'writing supplies', 'school supplies'], items: [
    'BACKPACK|A bag we carry on the back|🎒', 'NOTEBOOK|We write our homework in it|📓', 'PENCIL|We write with it and can erase|✏️', 'ERASER|It erases what we wrote in pencil|',
    'RULER|We draw a straight line with it|📏', 'SHARPENER|It sharpens the pencil|', 'PENCIL CASE|We keep pencils in it|', 'BOARD|The teacher writes on it|',
    'CLASSROOM|We learn there together|🏫', 'RECESS|Time to play between lessons|', 'BELL|It announces that recess is over|🔔', 'TEST|It checks how much we learned|📝',
    'GRADE|We get it on the test|', 'LESSON|A math ___, an English ___|', 'PRINCIPAL|In charge of the whole school|', 'YARD|We play in it at recess|',
    'LIBRARY|We borrow books there|📚', 'REPORT CARD|We get it at the end of the semester|📜', 'SCISSORS|We cut paper with them|✂️', 'GLUE|It sticks paper to paper|',
    'CRAYONS|We color pictures with them|🖍️', 'MATH|We learn addition and multiplication in it|➕', 'STUDENT|Learns at school|🧑‍🎓', 'COMPUTER|We write and search for information on it|💻',
    'COMPASS|We draw a circle with it|'
  ] },
  { id: 'muzika', name: 'Music and Instruments', em: '🎵', keys: ['music', 'Instrument', 'נגינה', 'songs', 'melodies'], items: [
    'GUITAR|An instrument with six strings|🎸', 'PIANO|Black and white keys|🎹', 'VIOLIN|We play it with a bow|🎻', 'DRUM|We hit it with sticks|🥁',
    'FLUTE|A wind instrument with holes|🪈', 'TRUMPET|A loud metal wind instrument|🎺', 'SAXOPHONE|A curved wind instrument made of brass|🎷', 'HARP|The instrument King David played|',
    'ORCHESTRA|Many musicians together|', 'CONDUCTOR|Stands in front of the orchestra with a baton|', 'CHOIR|A group of singers|', 'SINGER|Sings songs|🎤',
    'SONG|It has verses and a chorus|🎶', 'CHORUS|The part of the song that repeats|', 'MELODY|The tune of the song|', 'NOTES|We write music with them|🎼',
    'STRING|A taut wire on a guitar|', 'RHYTHM|The beat of the song|', 'MICROPHONE|It makes the voice louder|🎙️', 'ACCORDION|An instrument with bellows and keys|🪗',
    'TRIANGLE|A percussion instrument in the shape of three sides|🔺', 'CYMBALS|Two metal plates that we hit together|', 'CONCERT|The singer goes up on stage and sings|', 'STAGE|We stand on it at a concert|',
    'SHOFAR|A wind instrument made from a ram’s horn|📯'
  ] },
  { id: 'yomhuledet', name: 'Birthday and Party', em: '🎂', keys: ['Birthday', 'happy birthday', 'מסיבה', 'birthday party', 'Bar mitzvah', 'Bat mitzvah', 'Event'], items: [
    'CAKE|We put candles on it|🎂', 'CANDLES|We blow them out with a wish|🕯️', 'BALLOONS|We blow them up for decoration|🎈', 'GIFT|Wrapped in colorful paper|🎁',
    'SURPRISE|Something we did not expect|🎉', 'WISH|We make one when we blow out the candles|🌟', 'GREETING|We write it in a card|💌', 'HAT|A pointed party ___|🥳',
    'DANCE|We move to the music|💃', 'FRIENDS|We invite them to the party|👫', 'INVITATION|We send it before the party|✉️', 'CHOCOLATE|A brown, sweet treat|🍫',
    'CANDY|Colorful sweets|🍬', 'DECORATIONS|Garlands and colors on the wall|', 'CROWN|We put it on the birthday child|👑', 'PHOTO|We take one as a souvenir|📷',
    'SONGS|"Happy Birthday" and other ___|🎶', 'CHAIR|We lift the birthday child up on it|🪑', 'AGE|How many years we have completed|', 'GAMES|Group ___ at the party|',
    'PIZZA|Triangles with cheese|🍕', 'JOY|The feeling at a party|😊', 'FIREWORKS|Colorful lights in the sky|🎆', 'SWEETS|Chocolate, candy and chewing gum|🍭'
  ] },
  { id: 'en-chayot', name: 'ESL: Animals', em: '🐶', en: 1, keys: ['animals in english', 'esl animals', 'animals', 'english animals', 'animal vocabulary'], items: [
    'CAT|A small pet that says meow|🐱', 'DOG|A pet that barks|🐶', 'LION|The king of the animals|🦁', 'TIGER|A big cat with stripes|🐯', 'ELEPHANT|A huge animal with a long trunk|🐘', 'MONKEY|It climbs trees and eats bananas|🐒', 'HORSE|You can ride it|🐴', 'COW|It gives us milk|🐄',
    'SHEEP|It gives us wool|🐑', 'BIRD|It has wings and feathers|🐦', 'FISH|It lives in water|🐟', 'RABBIT|It has long ears and hops|🐰', 'BEAR|A big furry animal that loves honey|🐻', 'WOLF|A wild animal that howls|🐺', 'FOX|A wild animal with a bushy tail|🦊', 'ZEBRA|A horse-like animal with stripes|🦓',
    'GIRAFFE|The animal with the longest neck|🦒', 'MOUSE|A tiny animal that cats chase|🐭', 'DUCK|A bird that swims and says quack|🦆', 'FROG|A green animal that jumps|🐸', 'SNAKE|A long animal with no legs|🐍', 'TURTLE|A slow animal with a shell|🐢', 'BEE|An insect that makes honey|🐝', 'BUTTERFLY|An insect with colorful wings|🦋',
    'OWL|A bird that hunts at night|🦉', 'CAMEL|A desert animal with a hump|🐪', 'DOLPHIN|A smart animal that swims in the sea|🐬', 'SHARK|A big fish with sharp teeth|🦈', 'PENGUIN|A bird that cannot fly|🐧', 'CHICKEN|A bird that lays eggs|🐔'
  ] },
  { id: 'en-basic', name: 'ESL: First Words', em: '🔤', en: 1, keys: ['English', 'english', 'first english words', 'english vocabulary', 'colors in english', 'english for kids'], items: [
    'RED|The color of a tomato|🔴', 'BLUE|The color of the sky|🔵', 'GREEN|The color of grass|🟢', 'YELLOW|The color of a banana|🟡', 'BLACK|The color of the night|⚫', 'WHITE|The color of snow|⚪', 'ORANGE|The color of a carrot|🟠', 'PINK|A light red color|🩷',
    'PURPLE|The color of grapes|🟣', 'BROWN|The color of chocolate|🟤', 'BOOK|You read it|📕', 'PENCIL|You write with it|✏️', 'SCHOOL|Where children learn|🏫', 'TEACHER|A person who teaches|👩‍🏫', 'FRIEND|Someone you like and play with|🤝', 'MOTHER|Mom|👩',
    'FATHER|Dad|👨', 'SISTER|A girl with the same parents as you|👧', 'BROTHER|A boy with the same parents as you|👦', 'HOUSE|Where a family lives|🏠', 'WATER|You drink it|💧', 'APPLE|A red or green fruit|🍎', 'BREAD|You make a sandwich with it|🍞', 'HAPPY|Feeling joy|😊',
    'BIG|The opposite of small|', 'SMALL|The opposite of big|', 'SUN|It shines in the day|☀️', 'MOON|It shines at night|🌙', 'TABLE|You eat on it|', 'CHAIR|You sit on it|🪑', 'BALL|You kick it or throw it|⚽', 'TREE|It has a trunk and leaves|🌳'
  ] }
];
