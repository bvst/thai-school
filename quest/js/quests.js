/* Quests and their questions. Works in the browser (window.QG_QUESTS) and in Node (tests).
   Text is written as "ไทย|English". Level 1 suits ป.3–4, level 2 suits ป.5–6. */
(function (root) {
  'use strict';

  // ---------- helpers ----------
  function T(s) {
    if (s && typeof s === 'object') return s;
    var p = String(s).split('|');
    return { th: p[0], en: p.length > 1 ? p[1] : p[0] };
  }
  function ri(a, b, r) { return a + Math.floor(r() * (b - a + 1)); }
  function pick(a, r) { return a[Math.floor(r() * a.length)]; }
  function shuffle(a, r) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }

  /** A multiple-choice question. The first choice given is the right one; choices are then shuffled. */
  function mc(r, q, right, wrong, why, extra) {
    var seen = {}, list = [];
    [right].concat(wrong).forEach(function (c) {
      c = T(c);
      if (!seen[c.th]) { seen[c.th] = true; list.push(c); }
    });
    var rightT = list[0];
    list = shuffle(list.slice(0, 4), r);
    var out = { q: T(q), choices: list, answer: list.indexOf(rightT), why: why ? T(why) : null };
    if (extra) Object.keys(extra).forEach(function (k) { out[k] = extra[k]; });
    return out;
  }

  /** A question whose answer is a number. unit is "บาท|baht"; expr lets the tests re-check the sum. */
  function num(r, q, ans, unit, why, expr) {
    var step = ans >= 200 ? [10, -10, 20, -20, 100, -100, 50, -50] : ans >= 30 ? [1, -1, 2, -2, 10, -10, 5, -5] : [1, -1, 2, -2, 3, -3, 4, 5];
    var wrong = [];
    shuffle(step, r).forEach(function (d) { if (ans + d > 0 && wrong.length < 3) wrong.push(ans + d); });
    var u = T(unit || '');
    function lab(n) { return { th: n + (u.th ? ' ' + u.th : ''), en: n + (u.en ? ' ' + u.en : '') }; }
    return mc(r, q, lab(ans), wrong.map(lab), why, { expr: expr, value: ans });
  }

  // A pooled question: P(level, question, right, [wrong...], why)
  function P(lv, q, right, wrong, why) { return { lv: lv, q: q, right: right, wrong: wrong, why: why }; }
  function fromPool(pool, n, level, r) {
    var ok = pool.filter(function (p) { return p.lv <= level; });
    // On the harder level, make sure at least half the questions are the harder ones.
    var hard = shuffle(ok.filter(function (p) { return p.lv === 2; }), r);
    var easy = shuffle(ok.filter(function (p) { return p.lv === 1; }), r);
    var chosen = level === 2 ? hard.slice(0, Math.ceil(n / 2)) : [];
    chosen = shuffle(chosen.concat(easy.slice(0, n - chosen.length)), r);
    return chosen.map(function (p) { return mc(r, p.q, p.right, p.wrong, p.why); });
  }

  // ---------- step builders ----------
  function say(who, text) { return { t: 'say', who: who, text: T(text) }; }
  function ask(who, question) { return { t: 'ask', who: who, question: question }; }
  function go(to, hint) { return { t: 'go', to: to, hint: T(hint) }; }
  function collect(ids, hint) { return { t: 'collect', ids: ids, hint: T(hint) }; }
  function set(flag) { return { t: 'set', flag: flag }; }
  function asks(who, questions) { return questions.map(function (q) { return ask(who, q); }); }

  // ---------- question pools ----------
  var PLANTS = [
    P(1, 'พืชต้องการสิ่งใดในการเจริญเติบโต|What do plants need to grow?', 'น้ำ แสงแดด และอากาศ|Water, sunlight and air',
      ['น้ำตาลและเกลือ|Sugar and salt', 'ความมืดและความเย็น|Darkness and cold', 'ทรายและก้อนหิน|Sand and stones'],
      'พืชใช้น้ำ แสงแดด และอากาศในการสร้างอาหาร|Plants use water, sunlight and air to make their food.'),
    P(1, 'ส่วนใดของพืชดูดน้ำและแร่ธาตุจากดิน|Which part of a plant takes in water and minerals from the soil?', 'ราก|Roots',
      ['ใบ|Leaves', 'ดอก|Flowers', 'ผล|Fruit'], 'รากอยู่ในดิน ทำหน้าที่ดูดน้ำและแร่ธาตุ|Roots are in the soil and take in water and minerals.'),
    P(1, 'ส่วนใดของพืชทำหน้าที่สร้างอาหาร|Which part of a plant makes its food?', 'ใบ|Leaves',
      ['ราก|Roots', 'ดอก|Flowers', 'เมล็ด|Seeds'], 'ใบมีสีเขียว ใช้แสงแดดสร้างอาหาร|Green leaves use sunlight to make food.'),
    P(1, 'ข้าวที่เรากินคือส่วนใดของต้นข้าว|Which part of the rice plant do we eat?', 'เมล็ด|The seeds',
      ['ราก|The roots', 'ใบ|The leaves', 'ลำต้น|The stem'], 'เมล็ดข้าวเมื่อสีเปลือกออกแล้วก็คือข้าวสาร|Rice grains are the seeds of the rice plant.'),
    P(1, 'ชาวนาส่วนใหญ่เริ่มปลูกข้าวในฤดูใด|In which season do most farmers plant rice?', 'ฤดูฝน|The rainy season',
      ['ฤดูหนาว|The cool season', 'ฤดูร้อน|The hot season'], 'ต้นข้าวต้องการน้ำมาก จึงปลูกในฤดูฝน|Rice needs a lot of water, so it is planted in the rainy season.'),
    P(1, 'สมัยก่อน สัตว์ชนิดใดช่วยชาวนาไถนา|In the past, which animal helped farmers plough the fields?', 'ควาย|The buffalo',
      ['แมว|The cat', 'ไก่|The chicken', 'ลิง|The monkey'], 'ควายแข็งแรง ชาวนาใช้ไถนามาตั้งแต่สมัยโบราณ|Buffaloes are strong and have pulled ploughs for centuries.'),
    P(1, 'ผึ้งช่วยต้นไม้ได้อย่างไร|How do bees help plants?', 'ช่วยผสมเกสรดอกไม้|They pollinate the flowers',
      ['ช่วยรดน้ำ|They water them', 'ช่วยพรวนดิน|They dig the soil', 'ช่วยกินใบ|They eat the leaves'],
      'ผึ้งพาเกสรจากดอกหนึ่งไปอีกดอกหนึ่ง ทำให้พืชติดผล|Bees carry pollen from flower to flower so plants can make fruit.'),
    P(1, 'ไส้เดือนดินมีประโยชน์ต่อดินอย่างไร|How do earthworms help the soil?', 'ทำให้ดินร่วนซุย|They loosen the soil',
      ['ทำให้ดินแข็ง|They make it hard', 'ทำให้ดินเค็ม|They make it salty', 'ทำให้ดินร้อน|They make it hot'],
      'ไส้เดือนชอนไชดิน ทำให้อากาศและน้ำซึมลงดินได้ดี|Worms tunnel through soil so air and water can get in.'),
    P(2, 'กระบวนการที่พืชใช้แสงสร้างอาหารเรียกว่าอะไร|What is the process called when plants use light to make food?', 'การสังเคราะห์ด้วยแสง|Photosynthesis',
      ['การหายใจ|Respiration', 'การคายน้ำ|Transpiration', 'การย่อยอาหาร|Digestion'],
      'พืชใช้แสง น้ำ และแก๊สคาร์บอนไดออกไซด์สร้างน้ำตาล|Plants use light, water and carbon dioxide to make sugar.'),
    P(2, 'ขณะสังเคราะห์ด้วยแสง พืชปล่อยแก๊สใดออกมา|Which gas do plants give out during photosynthesis?', 'ออกซิเจน|Oxygen',
      ['คาร์บอนไดออกไซด์|Carbon dioxide', 'ไนโตรเจน|Nitrogen', 'ไฮโดรเจน|Hydrogen'],
      'พืชรับคาร์บอนไดออกไซด์และปล่อยออกซิเจนที่เราใช้หายใจ|Plants take in carbon dioxide and give out the oxygen we breathe.'),
    P(2, 'สารสีเขียวในใบพืชที่ช่วยดูดกลืนแสงเรียกว่าอะไร|What is the green substance in leaves that absorbs light?', 'คลอโรฟิลล์|Chlorophyll',
      ['ฮีโมโกลบิน|Haemoglobin', 'แคลเซียม|Calcium', 'แป้ง|Starch'], 'คลอโรฟิลล์ทำให้ใบไม้มีสีเขียว|Chlorophyll gives leaves their green colour.')
  ];

  var WATER = [
    P(1, 'ปลาหายใจด้วยอวัยวะใด|What do fish breathe with?', 'เหงือก|Gills', ['ปอด|Lungs', 'จมูก|A nose', 'ผิวหนัง|Skin'],
      'เหงือกดึงออกซิเจนที่ละลายอยู่ในน้ำ|Gills take oxygen out of the water.'),
    P(1, 'ลูกกบที่เพิ่งออกจากไข่เรียกว่าอะไร|What is a baby frog called?', 'ลูกอ๊อด|A tadpole', ['ลูกน้ำ|A mosquito larva', 'ลูกปลา|A baby fish', 'ลูกเจี๊ยบ|A chick'],
      'ลูกอ๊อดมีหาง อาศัยในน้ำ โตแล้วจึงกลายเป็นกบ|Tadpoles have tails and live in water before they become frogs.'),
    P(1, 'น้ำแข็งเมื่อละลายจะกลายเป็นอะไร|What does ice turn into when it melts?', 'น้ำ|Water', ['ไอน้ำ|Steam', 'หิน|Stone', 'เกลือ|Salt'],
      'น้ำแข็งเป็นของแข็ง เมื่อได้รับความร้อนจะละลายเป็นของเหลว|Ice is solid water; heat melts it into liquid.'),
    P(1, 'เมื่อต้มน้ำจนเดือด น้ำจะกลายเป็นอะไร|When water boils, what does it turn into?', 'ไอน้ำ|Steam', ['น้ำแข็ง|Ice', 'ควันไฟ|Smoke', 'น้ำมัน|Oil'],
      'ความร้อนทำให้น้ำระเหยกลายเป็นไอ|Heat makes water evaporate into steam.'),
    P(1, 'สัตว์ชนิดใดเป็นสัตว์สะเทินน้ำสะเทินบก|Which of these is an amphibian?', 'กบ|A frog', ['ปลา|A fish', 'นก|A bird', 'แมว|A cat'],
      'กบวางไข่ในน้ำ ตอนเล็กอยู่ในน้ำ โตแล้วขึ้นมาอยู่บนบก|Frogs start life in water and later live on land.'),
    P(1, 'สิ่งใดลอยน้ำได้|Which of these floats on water?', 'ท่อนไม้|A wooden log', ['ก้อนหิน|A stone', 'ตะปูเหล็ก|An iron nail', 'เหรียญบาท|A baht coin'],
      'ไม้เบากว่าน้ำจึงลอย ส่วนหินและเหล็กจม|Wood is lighter than water, so it floats.'),
    P(1, 'การทิ้งขยะลงแม่น้ำทำให้เกิดอะไร|What happens when people throw rubbish into the river?', 'น้ำเน่าเสีย สัตว์น้ำตาย|The water goes bad and river animals die',
      ['ปลาโตเร็วขึ้น|Fish grow faster', 'น้ำใสขึ้น|The water gets clearer', 'ฝนตกมากขึ้น|It rains more'],
      'เราจึงควรทิ้งขยะลงถัง ไม่ทิ้งลงแม่น้ำ|That is why rubbish belongs in a bin, not the river.'),
    P(1, 'ฝนเกิดจากอะไร|Where does rain come from?', 'หยดน้ำในเมฆรวมตัวกันแล้วตกลงมา|Water drops in clouds join together and fall',
      ['น้ำทะเลกระเด็นขึ้นฟ้า|Sea water splashing up', 'ลมพัดน้ำจากแม่น้ำ|Wind blowing river water', 'ดวงจันทร์ปล่อยน้ำลงมา|The moon dropping water'],
      'ไอน้ำลอยขึ้นไปเย็นตัวเป็นเมฆ แล้วตกลงมาเป็นฝน|Water vapour rises, cools into clouds, and falls as rain.'),
    P(2, 'น้ำบริสุทธิ์เดือดที่อุณหภูมิกี่องศาเซลเซียส|At what temperature does pure water boil?', '100 องศาเซลเซียส|100 °C', ['0 องศาเซลเซียส|0 °C', '37 องศาเซลเซียส|37 °C', '50 องศาเซลเซียส|50 °C'],
      'น้ำกลายเป็นน้ำแข็งที่ 0 องศา และเดือดที่ 100 องศาเซลเซียส|Water freezes at 0 °C and boils at 100 °C.'),
    P(2, 'น้ำมีได้กี่สถานะ|How many states can water be in?', '3 สถานะ|3 states', ['1 สถานะ|1 state', '2 สถานะ|2 states', '5 สถานะ|5 states'],
      'ของแข็ง (น้ำแข็ง) ของเหลว (น้ำ) และแก๊ส (ไอน้ำ)|Solid (ice), liquid (water) and gas (steam).'),
    P(2, 'ในห่วงโซ่อาหาร พืชน้ำ → ปลาเล็ก → ปลาใหญ่ สิ่งใดเป็นผู้ผลิต|In the food chain water plants → small fish → big fish, which is the producer?', 'พืชน้ำ|The water plants',
      ['ปลาเล็ก|The small fish', 'ปลาใหญ่|The big fish', 'ชาวประมง|The fisher'], 'พืชสร้างอาหารเองได้ จึงเป็นผู้ผลิต|Plants make their own food, so they are producers.'),
    P(2, 'การที่น้ำกลายเป็นไอลอยขึ้นสู่อากาศเรียกว่าอะไร|What is it called when water turns into vapour and rises into the air?', 'การระเหย|Evaporation',
      ['การควบแน่น|Condensation', 'การแข็งตัว|Freezing', 'การหลอมเหลว|Melting'], 'การระเหยเป็นส่วนหนึ่งของวัฏจักรน้ำ|Evaporation is one part of the water cycle.')
  ];

  var HEALTH = [
    P(1, 'อวัยวะใดสูบฉีดเลือดไปทั่วร่างกาย|Which organ pumps blood around the body?', 'หัวใจ|The heart', ['ปอด|The lungs', 'กระเพาะอาหาร|The stomach', 'สมอง|The brain'],
      'หัวใจเต้นตลอดเวลาเพื่อส่งเลือดไปเลี้ยงร่างกาย|The heart beats all the time to send blood around the body.'),
    P(1, 'เราหายใจด้วยอวัยวะใด|Which organ do we breathe with?', 'ปอด|The lungs', ['หัวใจ|The heart', 'ตับ|The liver', 'ไต|The kidneys'],
      'ปอดรับออกซิเจนจากอากาศเข้าสู่ร่างกาย|The lungs take oxygen from the air into the body.'),
    P(1, 'ควรแปรงฟันอย่างน้อยวันละกี่ครั้ง|How many times a day should you brush your teeth, at least?', '2 ครั้ง|2 times', ['1 ครั้ง|Once', 'ไม่ต้องแปรง|Never', 'สัปดาห์ละครั้ง|Once a week'],
      'แปรงฟันตอนเช้าและก่อนนอนทุกวัน|Brush in the morning and before bed every day.'),
    P(1, 'ก่อนกินอาหารควรทำอะไร|What should you do before eating?', 'ล้างมือด้วยสบู่|Wash your hands with soap', ['วิ่งเล่น|Run around', 'นอนหลับ|Go to sleep', 'ดูโทรทัศน์|Watch television'],
      'การล้างมือช่วยกำจัดเชื้อโรค|Washing hands gets rid of germs.'),
    P(1, 'อาหารหลักมีกี่หมู่|How many main food groups are taught in Thai schools?', '5 หมู่|5 groups', ['3 หมู่|3 groups', '4 หมู่|4 groups', '7 หมู่|7 groups'],
      'เราควรกินอาหารให้ครบ 5 หมู่ทุกวัน|We should eat from all 5 groups every day.'),
    P(1, 'ผักและผลไม้ให้สารอาหารใดมาก|What do vegetables and fruit give us plenty of?', 'วิตามินและแร่ธาตุ|Vitamins and minerals', ['ไขมัน|Fat', 'น้ำตาลทราย|Table sugar', 'เกลือ|Salt'],
      'วิตามินและแร่ธาตุช่วยให้ร่างกายแข็งแรง|Vitamins and minerals keep the body healthy.'),
    P(1, 'อวัยวะใดทำหน้าที่ย่อยอาหาร|Which organ digests food?', 'กระเพาะอาหาร|The stomach', ['หัวใจ|The heart', 'ปอด|The lungs', 'กระดูก|The bones'],
      'กระเพาะอาหารบีบตัวและมีน้ำย่อยช่วยย่อยอาหาร|The stomach squeezes food and mixes it with digestive juices.'),
    P(2, 'ข้าวและแป้งให้สารอาหารประเภทใดเป็นหลัก|What nutrient do rice and flour mainly give us?', 'คาร์โบไฮเดรต|Carbohydrate', ['โปรตีน|Protein', 'วิตามิน|Vitamins', 'ไขมัน|Fat'],
      'คาร์โบไฮเดรตให้พลังงานแก่ร่างกาย|Carbohydrates give the body energy.'),
    P(2, 'เนื้อสัตว์ ไข่ นม และถั่ว ให้สารอาหารประเภทใดเป็นหลัก|What nutrient do meat, eggs, milk and beans mainly give us?', 'โปรตีน|Protein', ['คาร์โบไฮเดรต|Carbohydrate', 'ไขมัน|Fat', 'น้ำ|Water'],
      'โปรตีนช่วยให้ร่างกายเจริญเติบโตและซ่อมแซมส่วนที่สึกหรอ|Protein helps the body grow and repair itself.'),
    P(2, 'กระดูกทำหน้าที่อะไร|What do bones do?', 'เป็นโครงร่างค้ำจุนร่างกาย|They hold the body up as its frame', ['ย่อยอาหาร|Digest food', 'สูบฉีดเลือด|Pump blood', 'รับกลิ่น|Smell things'],
      'กระดูกยังช่วยป้องกันอวัยวะภายในด้วย|Bones also protect the organs inside.')
  ];
  var DENGUE = [
    P(1, 'โรคไข้เลือดออกมีสัตว์ชนิดใดเป็นพาหะ|Which animal spreads dengue fever?', 'ยุงลาย|The Aedes (striped) mosquito', ['แมลงวัน|The housefly', 'หนู|The rat', 'นกพิราบ|The pigeon'],
      'ยุงลายกัดคนป่วยแล้วไปกัดคนอื่น ทำให้โรคแพร่ต่อ|The mosquito bites a sick person, then passes the disease to the next.'),
    P(1, 'ยุงลายชอบวางไข่ที่ใด|Where do these mosquitoes like to lay eggs?', 'น้ำนิ่งที่ขังอยู่ในภาชนะ|Still water left in containers', ['ในทราย|In sand', 'บนใบไม้แห้ง|On dry leaves', 'ในกองไฟ|In a fire'],
      'เราจึงต้องคว่ำภาชนะที่มีน้ำขัง หรือปิดฝาให้มิดชิด|So we tip out or cover any container that holds water.')
  ];

  var THAILAND = [
    P(1, 'เมืองหลวงของประเทศไทยคือที่ใด|What is the capital of Thailand?', 'กรุงเทพมหานคร|Bangkok', ['เชียงใหม่|Chiang Mai', 'ภูเก็ต|Phuket', 'ขอนแก่น|Khon Kaen'], null),
    P(1, 'ธงชาติไทยมีสีอะไรบ้าง|What colours are on the Thai flag?', 'แดง ขาว น้ำเงิน|Red, white and blue', ['แดง เหลือง เขียว|Red, yellow and green', 'ขาว ดำ|White and black', 'ฟ้า ชมพู|Light blue and pink'],
      'ธงชาติไทยมี 5 แถบ 3 สี|The flag has five stripes in three colours.'),
    P(1, 'ธงชาติไทยมีชื่อเรียกว่าอะไร|What is the Thai flag called?', 'ธงไตรรงค์|Thong Trairong (the tricolour)', ['ธงช้างเผือก|The white elephant flag', 'ธงสามเหลี่ยม|The triangle flag', 'ธงทอง|The gold flag'],
      '"ไตรรงค์" แปลว่า สามสี|"Trairong" means three colours.'),
    P(1, 'สัตว์ประจำชาติไทยคือสัตว์ชนิดใด|What is the national animal of Thailand?', 'ช้าง|The elephant', ['เสือ|The tiger', 'ลิง|The monkey', 'ควาย|The buffalo'],
      'ช้างไทยเป็นสัตว์ประจำชาติ วันช้างไทยคือวันที่ 13 มีนาคม|The Thai elephant is the national animal; Thai Elephant Day is 13 March.'),
    P(1, 'ดอกไม้ประจำชาติไทยคือดอกอะไร|What is the national flower of Thailand?', 'ดอกราชพฤกษ์ (ดอกคูน)|Ratchaphruek (golden shower)', ['ดอกกุหลาบ|The rose', 'ดอกทานตะวัน|The sunflower', 'ดอกมะลิ|Jasmine'],
      'ดอกราชพฤกษ์มีสีเหลืองทอง บานในฤดูร้อน|Its golden-yellow flowers bloom in the hot season.'),
    P(1, 'จังหวัดเชียงใหม่อยู่ในภาคใด|Which region is Chiang Mai in?', 'ภาคเหนือ|The North', ['ภาคใต้|The South', 'ภาคกลาง|The Central region', 'ภาคตะวันออก|The East'], null),
    P(1, 'จังหวัดภูเก็ตอยู่ในภาคใด|Which region is Phuket in?', 'ภาคใต้|The South', ['ภาคเหนือ|The North', 'ภาคตะวันออกเฉียงเหนือ|The Northeast', 'ภาคกลาง|The Central region'], null),
    P(1, 'จังหวัดขอนแก่นอยู่ในภาคใด|Which region is Khon Kaen in?', 'ภาคตะวันออกเฉียงเหนือ (อีสาน)|The Northeast (Isan)', ['ภาคใต้|The South', 'ภาคเหนือ|The North', 'ภาคตะวันตก|The West'], null),
    P(1, 'เงินของประเทศไทยเรียกว่าอะไร|What is the money of Thailand called?', 'บาท|Baht', ['ดอลลาร์|Dollar', 'เยน|Yen', 'ริงกิต|Ringgit'], '1 บาท เท่ากับ 100 สตางค์|One baht is 100 satang.'),
    P(1, 'ประเทศใดมีพรมแดนติดกับประเทศไทย|Which country shares a border with Thailand?', 'ลาว|Laos', ['ญี่ปุ่น|Japan', 'อินเดีย|India', 'ออสเตรเลีย|Australia'],
      'ไทยมีพรมแดนติดกับเมียนมา ลาว กัมพูชา และมาเลเซีย|Thailand borders Myanmar, Laos, Cambodia and Malaysia.'),
    P(2, 'ยอดเขาที่สูงที่สุดในประเทศไทยคือที่ใด|What is the highest mountain in Thailand?', 'ดอยอินทนนท์|Doi Inthanon', ['ดอยสุเทพ|Doi Suthep', 'ภูกระดึง|Phu Kradueng', 'เขาใหญ่|Khao Yai'],
      'ดอยอินทนนท์อยู่ในจังหวัดเชียงใหม่ สูงประมาณ 2,565 เมตร|Doi Inthanon is in Chiang Mai and is about 2,565 metres high.'),
    P(2, 'ประเทศเพื่อนบ้านที่อยู่ทางทิศใต้ของไทยคือประเทศใด|Which neighbouring country lies to the south of Thailand?', 'มาเลเซีย|Malaysia', ['ลาว|Laos', 'เมียนมา|Myanmar', 'กัมพูชา|Cambodia'], null),
    P(2, 'แม่น้ำสายใดไหลผ่านกรุงเทพมหานคร|Which river flows through Bangkok?', 'แม่น้ำเจ้าพระยา|The Chao Phraya', ['แม่น้ำโขง|The Mekong', 'แม่น้ำมูล|The Mun', 'แม่น้ำปิง|The Ping'],
      'แม่น้ำเจ้าพระยาไหลลงสู่อ่าวไทย|The Chao Phraya flows into the Gulf of Thailand.'),
    P(2, 'ทะเลทางฝั่งตะวันตกของภาคใต้คือทะเลอะไร|Which sea lies on the west coast of southern Thailand?', 'ทะเลอันดามัน|The Andaman Sea', ['อ่าวไทย|The Gulf of Thailand', 'ทะเลจีนใต้|The South China Sea', 'ทะเลญี่ปุ่น|The Sea of Japan'], null),
    P(2, 'แม่น้ำสายใดเป็นพรมแดนระหว่างไทยกับลาวเป็นระยะทางยาว|Which river forms a long stretch of the border between Thailand and Laos?', 'แม่น้ำโขง|The Mekong', ['แม่น้ำเจ้าพระยา|The Chao Phraya', 'แม่น้ำแม่กลอง|The Mae Klong', 'แม่น้ำตาปี|The Tapi'], null)
  ];

  var CULTURE = [
    P(1, 'วันสงกรานต์ตรงกับเดือนใด|In which month is Songkran?', 'เมษายน|April', ['มกราคม|January', 'สิงหาคม|August', 'พฤศจิกายน|November'],
      'วันสงกรานต์คือวันที่ 13–15 เมษายน|Songkran is on 13–15 April.'),
    P(1, 'วันสงกรานต์เป็นวันอะไรของไทย|What is Songkran?', 'วันขึ้นปีใหม่ไทย|The traditional Thai New Year', ['วันเด็ก|Children\'s Day', 'วันครู|Teachers\' Day', 'วันลอยกระทง|Loy Krathong'],
      'คนไทยรดน้ำดำหัวผู้ใหญ่และเล่นน้ำกัน|People pour water on elders\' hands for blessings and splash water for fun.'),
    P(1, 'ในวันลอยกระทง เราทำอะไร|What do people do on Loy Krathong?', 'ลอยกระทงในแม่น้ำ|Float a krathong on the water', ['จุดพลุในบ้าน|Set off fireworks indoors', 'ปลูกข้าว|Plant rice', 'เล่นว่าว|Fly kites'],
      'เป็นการขอบคุณและขอขมาต่อสายน้ำ|It is a way to thank the water and say sorry to it.'),
    P(1, 'คนไทยทักทายกันด้วยวิธีใด|How do Thai people greet each other?', 'การไหว้|With a wai', ['การจับมือ|By shaking hands', 'การโบกมือ|By waving', 'การกอด|With a hug'],
      'เราพนมมือและก้มศีรษะ พร้อมกล่าวว่า "สวัสดี"|We press our palms together, bow the head and say "sawasdee".'),
    P(1, 'วันแม่แห่งชาติตรงกับวันใด|When is Mother\'s Day in Thailand?', '12 สิงหาคม|12 August', ['5 ธันวาคม|5 December', '13 เมษายน|13 April', '1 มกราคม|1 January'], null),
    P(1, 'วันพ่อแห่งชาติตรงกับวันใด|When is Father\'s Day in Thailand?', '5 ธันวาคม|5 December', ['12 สิงหาคม|12 August', '16 มกราคม|16 January', '1 พฤษภาคม|1 May'], null),
    P(1, 'วันครูตรงกับวันใด|When is Teachers\' Day in Thailand?', '16 มกราคม|16 January', ['12 สิงหาคม|12 August', '13 เมษายน|13 April', '25 ธันวาคม|25 December'], null),
    P(1, 'วันเด็กแห่งชาติตรงกับวันใด|When is Children\'s Day in Thailand?', 'วันเสาร์ที่สองของเดือนมกราคม|The second Saturday of January',
      ['วันที่ 1 มกราคม|1 January', 'วันอาทิตย์แรกของเดือนเมษายน|The first Sunday of April', 'วันที่ 12 สิงหาคม|12 August'], null),
    P(1, 'ดอกไม้ชนิดใดนิยมใช้ไหว้พระ|Which flower is often offered at the temple?', 'ดอกบัว|The lotus', ['ดอกทานตะวัน|The sunflower', 'ดอกกล้วยไม้|The orchid', 'ดอกเข็ม|The ixora'],
      'ดอกบัวเป็นสัญลักษณ์ของความบริสุทธิ์|The lotus is a symbol of purity.'),
    P(2, 'วันลอยกระทงตรงกับวันเพ็ญเดือนใดตามจันทรคติ|Loy Krathong is on the full moon of which lunar month?', 'เดือน 12|The 12th month', ['เดือน 1|The 1st month', 'เดือน 5|The 5th month', 'เดือน 8|The 8th month'],
      'มักตรงกับเดือนพฤศจิกายน|It usually falls in November.'),
    P(2, 'วันเข้าพรรษาอยู่ในฤดูใด|In which season does Buddhist Lent (Khao Phansa) begin?', 'ฤดูฝน|The rainy season', ['ฤดูหนาว|The cool season', 'ฤดูร้อน|The hot season'],
      'พระสงฆ์จะอยู่ประจำวัดตลอด 3 เดือนในฤดูฝน|Monks stay at their temple for three months of the rains.'),
    P(2, 'ปีพุทธศักราช (พ.ศ.) มากกว่าปีคริสต์ศักราช (ค.ศ.) กี่ปี|How many years is the Buddhist Era (B.E.) ahead of the Common Era (C.E.)?', '543 ปี|543 years', ['453 ปี|453 years', '500 ปี|500 years', '2,500 ปี|2,500 years'],
      'เช่น ค.ศ. 2026 ตรงกับ พ.ศ. 2569|For example, 2026 C.E. is 2569 B.E.')
  ];

  // ---------- maths generators ----------
  var FRUIT = [T('มะม่วง|mangoes'), T('ส้ม|oranges'), T('เงาะ|rambutans'), T('มังคุด|mangosteens'), T('ลำไย|longans')];

  function marketQuestions(level, r) {
    var f = pick(FRUIT, r), out = [];
    var kg = ri(2, level === 1 ? 5 : 9, r), price = pick(level === 1 ? [20, 25, 30, 40] : [35, 45, 55, 65], r);
    out.push(num(r, f.th + 'กิโลกรัมละ ' + price + ' บาท ลูกค้าซื้อ ' + kg + ' กิโลกรัม ต้องจ่ายกี่บาท|' + cap(f.en) + ' cost ' + price + ' baht a kilogram. A customer buys ' + kg + ' kilograms. How much is that?',
      kg * price, 'บาท|baht', kg + ' × ' + price + ' = ' + (kg * price), kg + '*' + price));
    if (level === 1) {
      var half = r() < 0.5;
      out.push(num(r, half ? 'ครึ่งกิโลกรัมเท่ากับกี่กรัม|How many grams are in half a kilogram?' : '2 กิโลกรัมเท่ากับกี่กรัม|How many grams are in 2 kilograms?',
        half ? 500 : 2000, 'กรัม|grams', '1 กิโลกรัม = 1,000 กรัม|1 kilogram = 1,000 grams', half ? '1000/2' : '2*1000'));
    } else {
      var g = pick([1500, 2500, 3500], r);
      out.push(mc(r, g.toLocaleString('en') + ' กรัม เท่ากับกี่กิโลกรัม|How many kilograms is ' + g.toLocaleString('en') + ' grams?',
        (g / 1000) + ' กิโลกรัม|' + (g / 1000) + ' kg', [(g / 100) + ' กิโลกรัม|' + (g / 100) + ' kg', (g / 1000 + 1) + ' กิโลกรัม|' + (g / 1000 + 1) + ' kg', (g / 500) + ' กิโลกรัม|' + (g / 500) + ' kg'],
        '1,000 กรัม = 1 กิโลกรัม|1,000 grams = 1 kilogram', { expr: g + '/1000', value: g / 1000 }));
    }
    var per = pick([4, 5, 6, 8], r), bags = ri(3, level === 1 ? 6 : 12, r);
    out.push(num(r, 'มีส้ม ' + (per * bags) + ' ผล แบ่งใส่ถุง ถุงละ ' + per + ' ผล จะได้กี่ถุง|There are ' + (per * bags) + ' oranges. With ' + per + ' in each bag, how many bags is that?',
      bags, 'ถุง|bags', (per * bags) + ' ÷ ' + per + ' = ' + bags, (per * bags) + '/' + per));
    if (level === 1) {
      var a = ri(12, 45, r), b = ri(12, 45, r);
      out.push(num(r, 'ลูกค้าซื้อกล้วย ' + a + ' บาท และมะพร้าว ' + b + ' บาท รวมเป็นเงินกี่บาท|A customer buys bananas for ' + a + ' baht and a coconut for ' + b + ' baht. How much altogether?',
        a + b, 'บาท|baht', a + ' + ' + b + ' = ' + (a + b), a + '+' + b));
    } else {
      var full = pick([200, 300, 400, 500], r), pct = pick([10, 20, 25, 50], r);
      out.push(num(r, 'ตะกร้าผลไม้ราคา ' + full + ' บาท ลดราคา ' + pct + '% ลดไปกี่บาท|A fruit basket costs ' + full + ' baht and is ' + pct + '% off. How many baht is the discount?',
        full * pct / 100, 'บาท|baht', pct + '% ของ ' + full + ' = ' + (full * pct / 100) + '|' + pct + '% of ' + full + ' = ' + (full * pct / 100), full + '*' + pct + '/100'));
      var den = pick([2, 4, 5], r), numr = den === 2 ? 1 : ri(1, den - 1, r), total = den * ri(3, 8, r);
      out.push(num(r, 'มีแตงโม ' + total + ' ลูก ขายไป ' + numr + '/' + den + ' ของทั้งหมด ขายไปกี่ลูก|There are ' + total + ' watermelons. ' + numr + '/' + den + ' of them are sold. How many is that?',
        total * numr / den, 'ลูก|watermelons', total + ' ÷ ' + den + ' × ' + numr + ' = ' + (total * numr / den), total + '*' + numr + '/' + den));
    }
    return out;
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function stageQuestions(level, r) {
    var w = ri(3, level === 1 ? 6 : 9, r), l = w + ri(1, 4, r), out = [];
    out.push(num(r, 'เวทีเป็นรูปสี่เหลี่ยมผืนผ้า กว้าง ' + w + ' เมตร ยาว ' + l + ' เมตร ต้องใช้ผ้าล้อมรอบเวทียาวกี่เมตร|The stage is a rectangle ' + w + ' metres wide and ' + l + ' metres long. How many metres of cloth go all the way round it?',
      2 * (w + l), 'เมตร|metres', 'ความยาวรอบรูป = 2 × (กว้าง + ยาว) = 2 × ' + (w + l) + '|Perimeter = 2 × (width + length) = 2 × ' + (w + l), '2*(' + w + '+' + l + ')'));
    out.push(num(r, 'เวทีกว้าง ' + w + ' เมตร ยาว ' + l + ' เมตร มีพื้นที่กี่ตารางเมตร|The stage is ' + w + ' metres wide and ' + l + ' metres long. What is its area in square metres?',
      w * l, 'ตารางเมตร|square metres', 'พื้นที่ = กว้าง × ยาว = ' + w + ' × ' + l + '|Area = width × length = ' + w + ' × ' + l, w + '*' + l));
    if (level === 1) {
      var m = ri(2, 9, r);
      out.push(num(r, 'ไม้ยาว ' + m + ' เมตร เท่ากับกี่เซนติเมตร|A plank is ' + m + ' metres long. How many centimetres is that?', m * 100, 'เซนติเมตร|cm',
        '1 เมตร = 100 เซนติเมตร|1 metre = 100 centimetres', m + '*100'));
    } else {
      var piece = pick([1.5, 2.5], r), count = ri(4, 8, r), len = piece * count;
      out.push(num(r, 'ไม้ยาว ' + len + ' เมตร ตัดเป็นท่อน ท่อนละ ' + piece + ' เมตร ได้กี่ท่อน|A ' + len + '-metre plank is cut into pieces ' + piece + ' metres long. How many pieces is that?',
        count, 'ท่อน|pieces', len + ' ÷ ' + piece + ' = ' + count, len + '/' + piece));
    }
    var hours = ri(1, 3, r), half = r() < 0.5, nowH = 18 - hours - (half ? 1 : 0);
    var left = { th: hours + ' ชั่วโมง' + (half ? ' 30 นาที' : ''), en: hours + (hours === 1 ? ' hour' : ' hours') + (half ? ' 30 minutes' : '') };
    function span(h, hf) { return { th: h + ' ชั่วโมง' + (hf ? ' 30 นาที' : ''), en: h + (h === 1 ? ' hour' : ' hours') + (hf ? ' 30 minutes' : '') }; }
    out.push(mc(r, 'งานวัดเริ่มเวลา 18:00 น. ตอนนี้เวลา ' + nowH + ':' + (half ? '30' : '00') + ' น. เหลือเวลาอีกเท่าไร|The fair starts at 18:00. It is now ' + nowH + ':' + (half ? '30' : '00') + '. How much time is left?',
      left, [span(hours + 1, half), span(hours, !half), span(hours + 1, !half)], null,
      { expr: '(18*60-(' + nowH + '*60+' + (half ? 30 : 0) + '))', value: hours * 60 + (half ? 30 : 0) }));
    return out;
  }

  // ---------- English ----------
  // [what Anna says, Thai meaning, right reply, wrong replies, Thai meaning of the right reply, level]
  function englishQuestions(level, r, hero) {
    var name = hero === 'boy' ? 'Ton' : 'Fah';
    var list = [
      ['What is your name?', 'เธอชื่ออะไร', 'My name is ' + name + '.', ['I am fine, thank you.', 'It is a buffalo.', 'I am from Thailand.'], 'ฉันชื่อ' + (hero === 'boy' ? 'ต้น' : 'ฟ้า'), 1],
      ['How are you?', 'สบายดีไหม', 'I am fine, thank you.', ['I am nine years old.', 'My name is ' + name + '.', 'Yes, follow me!'], 'ฉันสบายดี ขอบคุณ', 1],
      ['How old are you?', 'เธออายุเท่าไร', 'I am nine years old.', ['I am fine, thank you.', 'I am from Thailand.', 'At the market.'], 'ฉันอายุเก้าขวบ', 1],
      ['Where are you from?', 'เธอมาจากที่ไหน', 'I am from Thailand.', ['I am nine years old.', 'It is a buffalo.', 'You are welcome.'], 'ฉันมาจากประเทศไทย', 1],
      ['What is this animal?', 'สัตว์ตัวนี้คืออะไร', 'It is a buffalo.', ['It is a temple.', 'I am from Thailand.', 'At six o\'clock.'], 'มันคือควาย', 1],
      ['I am hungry. Where can I buy food?', 'ฉันหิว ซื้ออาหารได้ที่ไหน', 'At the market.', ['At six o\'clock.', 'It is a buffalo.', 'I am nine years old.'], 'ที่ตลาด', 2],
      ['What time does the fair start?', 'งานวัดเริ่มกี่โมง', 'At six o\'clock.', ['At the market.', 'I am fine, thank you.', 'I like mangoes.'], 'ตอนหกโมง', 2],
      ['What fruit do you like?', 'เธอชอบผลไม้อะไร', 'I like mangoes.', ['I am from Thailand.', 'At the market.', 'It is a buffalo.'], 'ฉันชอบมะม่วง', 2]
    ];
    var easy = shuffle(list.filter(function (x) { return x[5] === 1; }), r);
    var hard = shuffle(list.filter(function (x) { return x[5] === 2; }), r);
    var chosen = level === 1 ? easy.slice(0, 4) : easy.slice(0, 2).concat(hard.slice(0, 3));
    // "What is your name?" always comes first when it is in the set, as in a real conversation.
    chosen.sort(function (a, b) { return (b[0] === list[0][0]) - (a[0] === list[0][0]); });
    return chosen.map(function (x) { return english(r, x[0], x[1], x[2], x[3], x[4]); });
  }
  function english(r, line, lineTh, right, wrong, rightTh) {
    return mc(r, { th: line, en: line }, { th: right, en: right }, wrong.map(function (w) { return { th: w, en: w }; }),
      { th: '"' + right + '" แปลว่า ' + rightTh, en: '"' + right + '" means: ' + rightTh },
      { english: true, gloss: lineTh, say: line, sayRight: right });
  }

  // ---------- quests ----------
  // giver: the villager who gives the quest. lantern: finishing it for the first time earns a lantern.
  var QUESTS = [
    {
      id: 'thui', giver: 'grandma', lantern: false, subject: 'start', name: T('ตามหาเจ้าทุย|Find Thui'),
      build: function () {
        return [
          say('grandma', 'ตื่นแล้วหรือลูก คืนนี้หมู่บ้านเรามีงานวัดนะ ทุกคนกำลังช่วยกันเตรียมงาน|Good morning, dear. Our village has a temple fair tonight, and everyone is busy getting ready.'),
          say('grandma', 'แต่เจ้าทุย ควายของเรา หายไปไหนก็ไม่รู้ ลองข้ามสะพานไปดูที่ทุ่งนาฝั่งโน้นทีนะ|But Thui, our buffalo, has wandered off. Cross the bridge and look for him by the rice fields.'),
          go('thui', 'ข้ามสะพานไปทางขวา ตามหาเจ้าทุยที่ทุ่งนา|Cross the bridge to the east and find Thui by the rice fields'),
          say('thui', 'มอออ! (เจ้าทุยดีใจที่เจอเธอ ต่อไปนี้มันจะเดินตามเธอไปทุกที่)|Mooo! (Thui is happy to see you. From now on he will follow you everywhere.)'),
          set('buffalo'),
          go('grandma', 'พาเจ้าทุยกลับไปหายายที่บ้าน|Take Thui back to Grandma at home'),
          say('grandma', 'เก่งมากลูก! ทีนี้ไปช่วยชาวบ้านเตรียมงานกันนะ ช่วยใครเสร็จจะได้โคมหนึ่งดวง|Well done! Now go and help the villagers get ready. Each time you finish helping someone, you earn a lantern.'),
          say('grandma', 'เก็บโคมให้ครบ 9 ดวง งานวัดจึงจะเริ่มได้ มองหาคนที่มีเครื่องหมาย ! นะ ยายเองก็มีงานให้ช่วยเหมือนกัน|Collect all 9 lanterns and the fair can begin. Look for people with a ! mark. I have a job for you too.')
        ];
      }
    },
    {
      id: 'eggs', giver: 'grandma', lantern: true, subject: 'math', name: T('ซื้อไข่ให้ยาย|Eggs for Grandma'),
      build: function (level, r) {
        var n = ri(level === 1 ? 3 : 6, level === 1 ? 9 : 12, r), p = ri(level === 1 ? 3 : 4, level === 1 ? 6 : 9, r);
        var total = n * p, note = total < 20 ? 20 : total < 50 ? 50 : total < 100 ? 100 : 500;
        var per = pick([3, 4, 6], r), plates = ri(3, level === 1 ? 5 : 9, r);
        var steps = [
          say('grandma', 'ยายจะทำขนมไปงานวัด ต้องใช้ไข่ ' + n + ' ฟอง ช่วยไปซื้อที่ตลาดให้หน่อยนะลูก|I am making sweets for the fair and need ' + n + ' eggs. Please buy them at the market for me.'),
          go('vendor', 'ไปซื้อไข่ ' + n + ' ฟองกับป้าที่ตลาด|Buy ' + n + ' eggs from Auntie at the market'),
          say('vendor', 'ไข่สด ๆ ฟองละ ' + p + ' บาทจ้ะ เอากี่ฟองดีจ๊ะ|Fresh eggs, ' + p + ' baht each. How many would you like?'),
          ask('vendor', num(r, 'ไข่ ' + n + ' ฟอง ฟองละ ' + p + ' บาท ต้องจ่ายเงินทั้งหมดกี่บาท|' + n + ' eggs at ' + p + ' baht each. How much do you pay?', total, 'บาท|baht', n + ' × ' + p + ' = ' + total, n + '*' + p)),
          ask('vendor', num(r, 'เธอจ่ายธนบัตร ' + note + ' บาท ต้องได้เงินทอนกี่บาท|You pay with a ' + note + '-baht note. How much change do you get?', note - total, 'บาท|baht', note + ' − ' + total + ' = ' + (note - total), note + '-' + total))
        ];
        if (level === 2) {
          steps.push(ask('vendor', num(r, 'ไข่ 1 แผงมี 30 ฟอง ถ้าป้ามีไข่ 2 แผง แล้วขายให้เธอ ' + n + ' ฟอง ป้าจะเหลือไข่กี่ฟอง|A tray holds 30 eggs. Auntie has 2 trays and sells you ' + n + ' eggs. How many eggs does she have left?',
            60 - n, 'ฟอง|eggs', '2 × 30 − ' + n + ' = ' + (60 - n), '2*30-' + n)));
        }
        steps.push(go('grandma', 'นำไข่กลับไปให้ยายที่บ้าน|Take the eggs back to Grandma'));
        steps.push(say('grandma', 'ขอบใจมากลูก ไข่ครบพอดีเลย ยายทำขนมได้ ' + (per * plates) + ' ชิ้นแน่ะ|Thank you, dear. Just the right number. I can make ' + (per * plates) + ' sweets with these.'));
        if (level === 1) {
          var used = ri(1, n - 1, r);
          steps.push(ask('grandma', num(r, 'ยายมีไข่ ' + n + ' ฟอง ใช้ทำขนมไป ' + used + ' ฟอง จะเหลือไข่กี่ฟอง|Grandma has ' + n + ' eggs and uses ' + used + ' for the sweets. How many eggs are left?',
            n - used, 'ฟอง|eggs', n + ' − ' + used + ' = ' + (n - used), n + '-' + used)));
        }
        steps.push(ask('grandma', num(r, 'ขนม ' + (per * plates) + ' ชิ้น แบ่งใส่จาน ' + plates + ' จานเท่า ๆ กัน จะได้จานละกี่ชิ้น|' + (per * plates) + ' sweets are shared equally onto ' + plates + ' plates. How many on each plate?',
          per, 'ชิ้น|sweets', (per * plates) + ' ÷ ' + plates + ' = ' + per, (per * plates) + '/' + plates)));
        return steps;
      }
    },
    {
      id: 'market', giver: 'vendor', lantern: true, subject: 'math', name: T('ช่วยป้าขายของ|Help at the market'),
      build: function (level, r) {
        return [say('vendor', 'วันนี้คนมาซื้อของไปงานวัดกันเยอะ ป้าคิดเงินไม่ทันเลย ช่วยป้าหน่อยนะจ๊ะ|So many people are shopping for the fair today that I cannot keep up. Will you help me with the sums?')]
          .concat(asks('vendor', marketQuestions(level, r)))
          .concat([say('vendor', 'คิดเลขเก่งจริง ๆ ขอบใจมากนะจ๊ะ|You are quick with numbers. Thank you so much!')]);
      }
    },
    {
      id: 'stage', giver: 'carpenter', lantern: true, subject: 'math', name: T('สร้างเวทีรำวง|Build the stage'),
      build: function (level, r) {
        return [say('carpenter', 'ลุงกำลังสร้างเวทีรำวงสำหรับคืนนี้ ช่วยลุงวัดและคำนวณหน่อยได้ไหม|I am building the dance stage for tonight. Can you help me measure and work things out?')]
          .concat(asks('carpenter', stageQuestions(level, r)))
          .concat([say('carpenter', 'เยี่ยมมาก! เวทีเสร็จทันเวลาแน่นอน|Excellent! The stage will be ready in time.')]);
      }
    },
    {
      id: 'rice', giver: 'farmer', lantern: true, subject: 'science', name: T('ดูแลต้นกล้า|Care for the seedlings'),
      build: function (level, r) {
        var qs = fromPool(PLANTS, 4, level, r);
        return [say('farmer', 'ลุงจะเอาข้าวใหม่ไปถวายวัดคืนนี้ แต่ต้นกล้าแปลงนี้ดูเหี่ยว ๆ มาช่วยลุงดูหน่อย|I am taking new rice to the temple tonight, but these seedlings look droopy. Come and help me look after them.')]
          .concat(asks('farmer', qs.slice(0, 2)))
          .concat([
            say('farmer', 'ใช่แล้ว ต้นกล้าต้องการน้ำ ช่วยไปตักน้ำที่บ่อน้ำข้างตลาดมาให้ลุงหน่อยนะ|That is right, they need water. Please fetch some from the well beside the market.'),
            go('well', 'ไปตักน้ำที่บ่อน้ำข้างตลาด|Fetch water from the well beside the market'),
            say(null, 'เธอตักน้ำใส่ถังจนเต็ม|You fill the bucket with water.'),
            go('farmer', 'นำน้ำกลับไปให้ลุงชาวนา|Take the water back to the farmer'),
            say('farmer', 'ขอบใจมาก รดน้ำแล้วต้นกล้าสดชื่นขึ้นเลย ลุงขอถามอีกหน่อยนะ|Thank you! The seedlings look fresher already. Let me ask you a little more.')
          ])
          .concat(asks('farmer', qs.slice(2)));
      }
    },
    {
      id: 'river', giver: 'fisher', lantern: true, subject: 'science', name: T('เรื่องของสายน้ำ|The river'),
      build: function (level, r) {
        return [say('fisher', 'คืนนี้ชาวบ้านจะมาลอยโคมที่ริมน้ำ ลุงอยากให้เด็ก ๆ รู้จักแม่น้ำของเรา ตอบคำถามลุงได้ไหม|Tonight people will float lanterns by the river. I want children to know our river well. Can you answer my questions?')]
          .concat(asks('fisher', fromPool(WATER, 4, level, r)))
          .concat([say('fisher', 'เก่งมาก ช่วยกันรักษาแม่น้ำให้สะอาดนะ|Very good. Let us all keep the river clean.')]);
      }
    },
    {
      id: 'health', giver: 'nurse', lantern: true, subject: 'science', name: T('ปราบยุงลาย|Stop the mosquitoes'),
      build: function (level, r) {
        return [say('nurse', 'ช่วงนี้มีคนป่วยเป็นไข้เลือดออก พี่อยากให้ทุกคนมางานวัดอย่างปลอดภัย ช่วยพี่หน่อยนะ|Some people have dengue fever at the moment. I want everyone to be safe at the fair. Please help me.')]
          .concat(asks('nurse', fromPool(DENGUE, 2, 1, r)))
          .concat([
            say('nurse', 'ในหมู่บ้านมีโอ่งที่มีน้ำขังอยู่ 3 ใบ ช่วยไปคว่ำให้หมดทีนะ|There are 3 jars of standing water in the village. Please tip them all out.'),
            collect(['jar1', 'jar2', 'jar3'], 'คว่ำโอ่งน้ำขังให้ครบ 3 ใบ|Tip out all 3 jars of standing water'),
            go('nurse', 'กลับไปบอกพี่พยาบาลที่อนามัย|Go back to the nurse at the health station'),
            say('nurse', 'เยี่ยมเลย ยุงลายไม่มีที่วางไข่แล้ว มาทบทวนเรื่องสุขภาพกันอีกนิด|Wonderful, the mosquitoes have nowhere to lay eggs now. Let us go over a little more about health.')
          ])
          .concat(asks('nurse', fromPool(HEALTH, 3, level, r)));
      }
    },
    {
      id: 'flag', giver: 'teacher', lantern: true, subject: 'thailand', name: T('ธงชาติของเรา|Our flag'),
      build: function (level, r) {
        var qs = fromPool(THAILAND, 5, level, r);
        return [say('teacher', 'สวัสดีจ้ะ คืนนี้โรงเรียนจะจัดซุ้มเรื่องประเทศไทยในงานวัด ช่วยครูทบทวนหน่อยนะ|Hello! The school has a stall about Thailand at the fair tonight. Help me go over a few things.')]
          .concat(asks('teacher', qs.slice(0, 2)))
          .concat([
            say('teacher', 'เก่งมาก ช่วยไปชักธงชาติขึ้นที่เสาธงหน้าโรงเรียนให้ครูทีนะ|Very good. Now please raise the flag on the pole in front of the school.'),
            go('flag', 'ไปชักธงชาติที่เสาธงหน้าโรงเรียน|Raise the flag at the pole in front of the school'),
            set('flag'),
            say(null, 'เธอชักธงไตรรงค์ขึ้นสู่ยอดเสา ธงโบกสะบัดสวยงาม|You raise the Thai flag to the top of the pole. It flies beautifully.'),
            go('teacher', 'กลับไปหาคุณครู|Go back to the teacher')
          ])
          .concat(asks('teacher', qs.slice(2)));
      }
    },
    {
      id: 'lotus', giver: 'monk', lantern: true, subject: 'thailand', name: T('ดอกบัวถวายพระ|Lotus for the temple'),
      build: function (level, r) {
        var qs = fromPool(CULTURE, 5, level, r);
        return [say('monk', 'เจริญพร คืนนี้วัดเรามีงานบุญ หลวงตาขอถามเรื่องประเพณีไทยสักหน่อย|Blessings, child. Our temple holds its fair tonight. Let me ask you about Thai traditions.')]
          .concat(asks('monk', qs.slice(0, 2)))
          .concat([
            say('monk', 'ดีมาก ช่วยไปเก็บดอกบัวที่สระข้างวัดมาบูชาพระทีนะ|Very good. Please pick a lotus from the pond beside the temple for the altar.'),
            go('pond', 'ไปเก็บดอกบัวที่สระบัวข้างวัด|Pick a lotus from the pond beside the temple'),
            say(null, 'เธอเก็บดอกบัวสีชมพูมาหนึ่งดอก|You pick one pink lotus.'),
            go('monk', 'นำดอกบัวไปถวายหลวงตา|Take the lotus to the monk'),
            say('monk', 'อนุโมทนา ดอกบัวงามมาก หลวงตาขอถามต่ออีกนิด|Thank you. A lovely lotus. Let me ask a little more.')
          ])
          .concat(asks('monk', qs.slice(2)));
      }
    },
    {
      id: 'visitor', giver: 'tourist', lantern: true, subject: 'english', name: T('นักท่องเที่ยวหลงทาง|The lost visitor'),
      build: function (level, r, hero) {
        var E = function (en, th) { return { t: 'say', who: 'tourist', text: { th: en, en: en }, english: true, gloss: th, say: en }; };
        return [E('Hello! I am Anna. I am from Norway.', 'สวัสดี ฉันชื่อแอนนา ฉันมาจากประเทศนอร์เวย์')]
          .concat(asks('tourist', englishQuestions(level, r, hero)))
          .concat([
            ask('tourist', english(r, 'Can you take me to the temple?', 'พาฉันไปที่วัดได้ไหม', 'Yes, follow me!', ['No, thank you.', 'I am nine years old.', 'It is a buffalo.'], 'ได้สิ ตามฉันมา')),
            set('escort'),
            go('monk', 'พาแอนนาเดินไปที่วัด แล้วไปหาหลวงตา|Walk Anna to the temple and go to the monk'),
            set('arrived'),
            E('The temple is beautiful. Thank you very much!', 'วัดสวยมาก ขอบคุณมากนะ'),
            ask('tourist', english(r, 'Thank you very much!', 'ขอบคุณมาก', 'You are welcome.', ['I am fine, thank you.', 'At the market.', 'My name is Anna.'], 'ด้วยความยินดี')),
            E('See you at the fair tonight!', 'แล้วเจอกันที่งานวัดคืนนี้นะ')
          ]);
      }
    }
  ];

  var byId = {};
  QUESTS.forEach(function (q) { byId[q.id] = q; });
  var LANTERNS = QUESTS.filter(function (q) { return q.lantern; }).length;

  /** Every English line the game says aloud, for the voice builder and the tests. */
  function allSpeech() {
    var seen = {}, out = [];
    function fixed() { return 0.5; }
    ['girl', 'boy'].forEach(function (hero) {
      // Build with many seeds so every pooled line appears at least once.
      for (var seed = 0; seed < 40; seed++) {
        var s = seed * 7919 + 1;
        var r = seed === 0 ? fixed : function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
        [1, 2].forEach(function (level) {
          byId.visitor.build(level, r, hero).forEach(function (st) {
            var lines = [];
            if (st.say) lines.push(st.say);
            if (st.question) { lines.push(st.question.say); lines.push(st.question.sayRight); }
            lines.forEach(function (l) { if (l && !seen[l]) { seen[l] = true; out.push(l); } });
          });
        });
      }
    });
    return out;
  }

  var api = { QUESTS: QUESTS, byId: byId, LANTERNS: LANTERNS, T: T, allSpeech: allSpeech };
  root.QG_QUESTS = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : globalThis);
