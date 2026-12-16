/* "My Body Is Mine": a body-safety game about unsafe touch. Text is written as "ไทย|English".
   It runs on the Brave to Tell engine (safe/js/app.js) and reuses its helplines, characters and screen text.
   Works in the browser (replaces window.SAFE_CONTENT) and in Node (tests).

   Writing rules for anyone who edits this file:
   - Never describe or draw a child being touched. Stories stop at the moment of choice, and risky people are not drawn.
   - Plain, calm words only. No frightening detail, and nothing a young child could not hear in a classroom.
   - It is never the child's fault: not if they took a gift, did not say no, froze, or told late.
   - People who do this are usually known to the child, so no line may suggest only strangers are a risk.
   - No promise that telling always works first time. The message is: keep telling until someone helps.
   - A "think" option is never called wrong. It gets a kind explanation and the child chooses again. */
(function (root) {
  'use strict';
  var base = root.SAFE_CONTENT || require('../../safe/js/content.js');
  var T = base.T, M = base.make, who = M.who, story = M.story, fact = M.fact, good = M.good, think = M.think, choice = M.choice;

  var CAST = {};
  Object.keys(base.CAST).forEach(function (k) { CAST[k] = base.CAST[k]; });
  CAST.mum = { look: { hair: 'bob', hairColor: '#2b1d16', shirt: '#f783ac', bottom: '#5a3a8a', long: true }, name: T('แม่|Mum') };

  var SAFE = T('ปลอดภัย|Safe'), UNSAFE = T('ไม่ปลอดภัย|Not safe');

  var CHAPTERS = [
    {
      id: 'mine', title: T('ร่างกายของหนูเป็นของหนู|My body belongs to me'),
      steps: [
        fact('ร่างกายของหนูเป็นของหนูคนเดียว หนูมีสิทธิ์บอกว่า "ไม่" กับการสัมผัสที่หนูไม่ชอบ แม้แต่การกอดหรือหอมแก้มจากคนในครอบครัว|Your body belongs to you alone. You are allowed to say "no" to a touch you do not like, even a hug or a kiss on the cheek from someone in your family.'),
        choice('home', [who('fah'), who('aunt')], 'ป้ามาเยี่ยมและอยากกอดฟ้า แต่วันนี้ฟ้าไม่อยากให้ใครกอด ฟ้าทำอะไรได้|Auntie is visiting and wants to hug Fah. Today Fah does not want a hug. What can she do?', [
          good('ยิ้มแล้วบอกว่า "วันนี้หนูขอไหว้แทนนะคะ"|Smile and say, "Today I would like to wai instead."',
            'ใช่ ฟ้าเลือกวิธีทักทายเองได้ เช่น ไหว้ โบกมือ หรือยิ้ม การบอกว่าไม่อยากกอดไม่ใช่การเสียมารยาท|Yes. Fah can choose how to greet: a wai, a wave, or a smile. Saying she does not want a hug is not rude.'),
          think('ต้องยอมให้กอด เพราะป้าเป็นผู้ใหญ่|She has to let Auntie hug her, because Auntie is an adult.',
            'เด็กมักถูกสอนให้เชื่อฟังผู้ใหญ่ แต่เรื่องร่างกาย หนูเป็นคนตัดสินใจเอง แม้กับคนที่รักหนู ฟ้าเลือกทักทายแบบอื่นได้|Children are taught to obey adults. But about your own body, you decide, even with people who love you. Fah can choose another way to say hello.')
        ]),
        fact('ร่างกายมี "ส่วนตัว" คือส่วนที่ชุดว่ายน้ำหรือชุดชั้นในปิดไว้ และปากของหนู ไม่มีใครควรจับ ดู หรือถ่ายรูปส่วนเหล่านี้ และไม่มีใครควรขอให้หนูจับหรือดูส่วนตัวของเขา|Your body has private parts: the parts a swimsuit or underwear covers, and your mouth. Nobody should touch, look at, or take pictures of these parts. And nobody should ask you to touch or look at theirs.'),
        { t: 'pick', bg: 'school', cast: [who('kru')],
          text: T('แตะส่วนของร่างกายที่เป็น "ส่วนตัว" ให้ครบ|Tap every part of the body that is private.'),
          items: [
            { text: T('มือ|Hands'), right: false }, { text: T('หน้าอก|Chest'), right: true }, { text: T('ไหล่|Shoulders'), right: false },
            { text: T('ก้น|Bottom'), right: true }, { text: T('ศีรษะ|Head'), right: false }, { text: T('ระหว่างขา|Between the legs'), right: true },
            { text: T('เท้า|Feet'), right: false }, { text: T('ปาก|Mouth'), right: true }
          ],
          other: T('ส่วนนี้ไม่ได้อยู่ใต้ชุดว่ายน้ำ แต่จำไว้ว่า ถ้าใครแตะส่วนไหนของหนูแล้วหนูไม่ชอบ หนูก็บอกว่า "ไม่" ได้เหมือนกัน|This part is not under a swimsuit. Remember, though: if anyone touches any part of you and you do not like it, you can still say "no".'),
          reply: T('ถูกต้องทั้งหมด หน้าอก ก้น ระหว่างขา และปาก เป็นส่วนตัวของหนู ทั้งเด็กผู้หญิงและเด็กผู้ชาย|All correct. Chest, bottom, between the legs, and mouth are private. This is true for girls and for boys.') },
        fact('มีบางเวลาที่ผู้ใหญ่ต้องช่วยดูแลร่างกายของเด็ก เช่น พ่อแม่ช่วยอาบน้ำให้เด็กเล็ก หรือหมอและพยาบาลตรวจร่างกายเมื่อไม่สบาย โดยมีผู้ใหญ่ที่หนูไว้ใจอยู่ด้วย การช่วยแบบนี้ทำเพื่อให้หนูสะอาดและแข็งแรง และไม่เคยต้องเก็บเป็นความลับ|Sometimes an adult has to help look after a child\'s body. A parent may help a small child wash. A doctor or nurse may check your body when you are ill, with an adult you trust beside you. This help keeps you clean and well, and it never has to be a secret.'),
        choice('school', [who('ton'), who('nurse'), who('mum')], 'ต้นไม่สบาย พยาบาลที่อนามัยต้องตรวจร่างกาย โดยมีแม่อยู่ด้วย แบบนี้ปลอดภัยไหม|Ton is ill. The nurse at the health station needs to check his body, and Mum is with him. Is this safe?', [
          good('ปลอดภัย เพราะตรวจเพื่อรักษา และมีแม่อยู่ด้วย|Safe. It is to make him well, and Mum is there.',
            'ใช่ พยาบาลจะบอกก่อนว่าจะตรวจอะไร และถ้าต้นสงสัยหรือไม่สบายใจ ต้นถามหรือบอกแม่ได้ทุกเมื่อ|Yes. The nurse says first what she will check. If Ton is unsure or uneasy, he can ask or tell Mum at any time.'),
          think('ไม่ปลอดภัย ไม่มีใครตรวจร่างกายได้เลย|Not safe. Nobody may ever check his body.',
            'ต้นคิดถึงกฎส่วนตัวได้ดีมาก แต่การตรวจรักษาโดยหมอหรือพยาบาล ที่มีผู้ใหญ่ที่ไว้ใจอยู่ด้วย และไม่ต้องเก็บเป็นความลับ เป็นการดูแลที่ปลอดภัย|Ton is right to think of the private-parts rule. But a check by a doctor or nurse, with a trusted adult there and no secret kept, is safe care.')
        ])
      ]
    },
    {
      id: 'touch', title: T('สัมผัสแบบไหนปลอดภัย|Which touches are safe?'),
      steps: [
        fact('สัมผัสที่ปลอดภัยทำให้หนูรู้สึกอบอุ่นและสบายใจ เช่น ยายจูงมือข้ามถนน เพื่อนตีมือกันตอนดีใจ หรือครูแตะไหล่ชมว่าเก่ง|A safe touch feels warm and comfortable: Grandma holding your hand to cross the road, a friend\'s high five, a teacher\'s pat on the shoulder for good work.'),
        fact('สัมผัสที่ไม่ปลอดภัย คือการจับส่วนตัวของร่างกาย หรือสัมผัสที่ทำให้หนูเจ็บ กลัว หรืออึดอัด บางครั้งสัมผัสทำให้สับสน ไม่แน่ใจว่าดีหรือไม่ดี ถ้าไม่แน่ใจ ให้ถามผู้ใหญ่ที่ไว้ใจ|An unsafe touch is a touch on your private parts, or any touch that hurts, frightens or bothers you. Some touches are confusing and you cannot tell. If you are not sure, ask an adult you trust.'),
        choice('village', [who('fah'), who('grandma')], 'ยายจูงมือฟ้าข้ามถนน|Grandma holds Fah\'s hand to cross the road.', [
          good(SAFE, 'ใช่ ยายช่วยให้ฟ้าปลอดภัย และฟ้ารู้สึกสบายใจ|Yes. Grandma is keeping Fah safe, and Fah feels comfortable.'),
          think(UNSAFE, 'การจูงมือข้ามถนนช่วยให้ปลอดภัย และไม่ได้จับส่วนตัวของร่างกาย แต่ถ้าฟ้าไม่ชอบ ฟ้าก็บอกยายได้เสมอ|Holding hands to cross keeps her safe, and it is not a private part. But if Fah does not like it, she can always tell Grandma.')
        ]),
        choice('home', [who('ton', 'scared')], 'ผู้ใหญ่คนหนึ่งขอจับส่วนที่ชุดว่ายน้ำปิดของต้น และบอกว่า "เป็นแค่เกม"|An adult asks to touch the part of Ton that a swimsuit covers, and says, "It is only a game."', [
          good(UNSAFE, 'ใช่ ไม่มีเกมไหนที่ต้องจับส่วนตัวของร่างกาย แม้เขาจะพูดดี ๆ หรือบอกว่าเป็นเรื่องสนุก ก็ไม่ปลอดภัย|Yes. No game needs anyone to touch private parts. Even if they speak kindly or say it is fun, it is not safe.'),
          think(SAFE, 'คำว่า "เกม" ทำให้ฟังดูไม่เป็นไร แต่เกมจริง ๆ ไม่มีการจับส่วนตัวของร่างกาย ลองเลือกใหม่นะ|The word "game" makes it sound all right. But real games never involve touching private parts. Try again.')
        ]),
        choice('home', [who('fah', 'scared')], 'เด็กที่โตกว่าเอารูปคนไม่ใส่เสื้อผ้าในโทรศัพท์ให้ฟ้าดู|An older child shows Fah pictures on a phone of people with no clothes on.', [
          good(UNSAFE, 'ใช่ ไม่มีใครควรเอารูปหรือวิดีโอแบบนี้ให้เด็กดู ฟ้าเดินออกมาและบอกผู้ใหญ่ที่ไว้ใจได้|Yes. Nobody should show a child pictures or videos like this. Fah can walk away and tell an adult she trusts.'),
          think(SAFE, 'การดูรูปอาจดูเหมือนไม่มีใครถูกจับตัว แต่การเอารูปแบบนี้ให้เด็กดูก็ไม่ปลอดภัยเช่นกัน ลองเลือกใหม่นะ|Looking at pictures may seem like nobody is being touched. But showing a child pictures like this is not safe either. Try again.')
        ]),
        fact('เมื่อมีบางอย่างไม่ปลอดภัย ร่างกายมักส่งสัญญาณเตือน เช่น ใจเต้นแรง ท้องปั่นป่วน ตัวแข็ง หรืออยากหนี หนูเชื่อสัญญาณนี้ได้|When something is not safe, your body often gives warning signs: a fast heartbeat, a funny tummy, a stiff body, or wanting to run. You can trust those signs.'),
        fact('คนที่ทำสิ่งไม่ปลอดภัยกับเด็ก อาจเป็นคนแปลกหน้า แต่บ่อยครั้งเป็นคนที่เด็กรู้จัก เช่น ญาติ เพื่อนบ้าน หรือเด็กที่โตกว่า แม้จะเป็นคนที่ใจดีกับหนูหรือคนที่หนูรัก เขาก็ไม่มีสิทธิ์ทำ|A person who does unsafe things to a child may be a stranger. But often it is someone the child knows: a relative, a neighbour, an older child. Even if they are kind to you, even if you love them, they have no right to do it.')
      ]
    },
    {
      id: 'nogo', title: T('ไม่ ไป บอก|No, Go, Tell'),
      steps: [
        fact('ถ้ามีใครทำหรือขอให้ทำสิ่งที่ไม่ปลอดภัย จำ 3 คำนี้: "ไม่" พูดเสียงดังว่าไม่ "ไป" ออกไปจากตรงนั้น ไปหาคนอื่น "บอก" บอกผู้ใหญ่ที่ไว้ใจ|If anyone does or asks for something unsafe, remember three words. NO: say no in a loud voice. GO: get away, to where other people are. TELL: tell an adult you trust.'),
        choice('village', [who('fah', 'scared')], 'เพื่อนบ้านชวนฟ้าเข้าไปในบ้านคนเดียว บอกว่าจะให้ขนมถ้าฟ้ายอมให้จับตัว และห้ามบอกใคร ฟ้าควรทำอย่างไร|A neighbour invites Fah into the house alone. The neighbour says Fah will get sweets if she lets herself be touched, and must not tell anyone. What should Fah do?', [
          good('พูดว่า "ไม่!" แล้วรีบเดินกลับบ้านไปบอกยาย|Say "No!", walk straight home, and tell Grandma.',
            'ใช่ ไม่ ไป บอก ครบทั้งสามอย่าง ฟ้าทำได้ดีมาก|Yes. No, Go, Tell: all three. Fah did very well.'),
          think('เข้าไป เพราะอยากได้ขนม|Go in, because she would like the sweets.',
            'ใคร ๆ ก็ชอบขนม แต่ขนม ของขวัญ หรือเงิน ที่แลกกับการจับตัว เป็นสัญญาณเตือนว่าไม่ปลอดภัย และถ้าเด็กคนไหนเคยรับของไปแล้ว ก็ยังไม่ใช่ความผิดของเด็กเลย|Everybody likes sweets. But sweets, presents or money in return for touching are a warning sign. And if a child has already taken a gift, it is still not the child\'s fault at all.'),
          think('ไม่เข้าไป แต่ไม่บอกใคร|Not go in, but tell nobody.',
            'ฟ้าทำถูกแล้วที่ไม่เข้าไป แต่ถ้าไม่มีผู้ใหญ่รู้ เพื่อนบ้านคนนี้อาจลองอีกครั้ง หรือไปทำกับเด็กคนอื่น การบอกช่วยให้ทุกคนปลอดภัย|Fah was right not to go in. But if no adult knows, the neighbour may try again, or try with another child. Telling keeps everyone safe.')
        ]),
        choice('school', [who('ton'), who('kru')], 'มาฝึกพูดกัน ถ้ามีคนจะจับส่วนตัวของต้น ต้นพูดว่าอย่างไรดี|Let us practise. If someone tries to touch Ton\'s private parts, what could he say?', [
          good('"ไม่! ผมไม่ชอบ หยุดนะ!" เสียงดัง ๆ|"No! I do not like it. Stop!" in a loud voice.',
            'ดีมาก พูดสั้น ๆ เสียงดัง แล้วเดินไปหาคนอื่นทันที เรื่องร่างกายของหนู หนูพูดว่า "ไม่" กับใครก็ได้ แม้แต่กับผู้ใหญ่|Very good. Short, loud, then go straight to other people. About your own body you may say "no" to anyone, even an adult.'),
          think('"ครับ... ก็ได้" เพราะกลัวเขาโกรธ|"All right..." because he is afraid the person will be angry.',
            'การปฏิเสธผู้ใหญ่เป็นเรื่องยากมาก และเด็กหลายคนพูดไม่ออก แต่ต้นมีสิทธิ์พูดว่า "ไม่" เสมอ ลองฝึกพูดดัง ๆ ดูอีกครั้งนะ|Saying no to an adult is very hard, and many children cannot get the words out. But Ton always has the right to say "no". Let us practise the loud one.')
        ]),
        fact('บางครั้งเด็กกลัวมากจนตัวแข็ง พูดไม่ออก หรือหนีไม่ได้ ร่างกายของคนเราเป็นแบบนี้ได้ และไม่ใช่ความผิดของเด็ก ถึงตอนนั้นจะพูดว่า "ไม่" ไม่ได้ ก็ยังบอกผู้ใหญ่ทีหลังได้เสมอ|Sometimes a child is so afraid that their body freezes, and they cannot speak or run. Bodies do this. It is not the child\'s fault. Even if they could not say "no" then, they can always tell an adult afterwards.'),
        choice('home', [who('ton', 'scared')], 'คนที่ต้นรู้จักในเกมออนไลน์ ขอให้ต้นส่งรูปที่ไม่ใส่เสื้อผ้า และบอกว่าจะให้ของในเกม ต้นควรทำอย่างไร|Someone Ton knows from an online game asks him to send a picture of himself with no clothes on, and offers game items in return. What should Ton do?', [
          good('ไม่ส่ง ปิดแชต แล้วบอกผู้ใหญ่ที่ไว้ใจ|Not send it, close the chat, and tell an adult he trusts.',
            'ใช่ ไม่ ไป บอก ใช้ได้ในอินเทอร์เน็ตด้วย ไม่มีใครควรขอรูปแบบนี้จากเด็ก และถ้าเด็กคนไหนเคยส่งไปแล้ว ก็ยังบอกผู้ใหญ่ได้ และไม่ใช่ความผิดของเด็ก|Yes. No, Go, Tell works online too. Nobody should ask a child for a picture like this. And if a child has already sent one, they can still tell an adult, and it is not the child\'s fault.'),
          think('ส่งรูป เพราะเขาเป็นเพื่อนในเกม|Send it, because the person is a friend from the game.',
            'ในเกมออนไลน์ เราไม่รู้ว่าอีกฝ่ายเป็นใครจริง ๆ เพื่อนที่ดีจะไม่ขอรูปแบบนี้ และรูปที่ส่งไปแล้วเอาคืนไม่ได้ ลองเลือกใหม่นะ|In an online game we cannot know who the other person really is. A real friend would never ask for a picture like this, and a picture that has been sent cannot be taken back. Try again.')
        ])
      ]
    },
    {
      id: 'secret', title: T('ความลับ ของขวัญ และคำขู่|Secrets, gifts and threats'),
      steps: [
        fact('"เซอร์ไพรส์" เช่น ของขวัญวันเกิด ทำให้เรามีความสุข และอีกไม่นานทุกคนก็จะได้รู้ แต่ "ความลับ" เรื่องการจับตัวหรือเรื่องร่างกาย ไม่ต้องเก็บเลย ไม่ว่าใครจะเป็นคนขอ|A surprise, like a birthday present, makes us happy, and soon everyone knows. But a secret about touching or about bodies never has to be kept, no matter who asks.'),
        choice('home', [who('ton', 'scared')], 'ผู้ใหญ่คนหนึ่งให้เงินต้นและพูดว่า "อย่าบอกใครว่าลุงจับตัวหนู ไม่อย่างนั้นพ่อแม่จะโกรธหนู" ต้นควรทำอย่างไร|An adult gives Ton money and says, "Do not tell anyone I touched you, or your parents will be angry with you." What should Ton do?', [
          good('บอกผู้ใหญ่ที่ไว้ใจ|Tell an adult he trusts.',
            'ใช่ คำพูดแบบนี้มีไว้เพื่อให้เด็กกลัวและเงียบ ผู้ใหญ่ที่ทำผิดคือคนที่จับตัวต้น ไม่ใช่ต้น ผู้ใหญ่ที่ไว้ใจได้จะอยากช่วย|Yes. Words like these are meant to scare a child into silence. The one who did wrong is the adult who touched Ton, not Ton. A trusted adult will want to help.'),
          think('เก็บเงินไว้และไม่บอกใคร เพราะกลัวพ่อแม่โกรธ|Keep the money and tell nobody, because he is afraid his parents will be angry.',
            'ต้นกลัวก็เข้าใจได้ คนที่ทำแบบนี้มักพูดให้เด็กกลัว แต่สิ่งที่เขาพูดไม่จริง การรับเงินไม่ได้ทำให้ต้นผิด ต้นบอกผู้ใหญ่ที่ไว้ใจได้|It is understandable that Ton is afraid. People who do this often say things to scare a child. What they say is not true. Taking the money does not make it Ton\'s fault. He can tell an adult he trusts.')
        ]),
        choice('home', [who('fah', 'sad')], 'คนที่ทำไม่ดีกับฟ้าบอกว่า "ถ้าหนูบอก ก็ไม่มีใครเชื่อหนูหรอก" ฟ้าควรทำอย่างไร|The person who did something bad to Fah says, "If you tell, nobody will believe you." What should Fah do?', [
          good('บอกผู้ใหญ่ที่ไว้ใจ และถ้าคนแรกไม่ช่วย ก็บอกคนต่อไป|Tell an adult she trusts, and if the first one does not help, tell the next.',
            'ใช่ มีผู้ใหญ่หลายคนที่จะเชื่อและช่วยฟ้า บอกต่อไปจนกว่าจะมีคนช่วย|Yes. There are adults who will believe Fah and help. Keep telling until someone does.'),
          think('ไม่บอก เพราะเชื่อว่าไม่มีใครเชื่อจริง ๆ|Not tell, because she believes nobody would.',
            'คำพูดนี้ทำให้ฟ้ารู้สึกโดดเดี่ยว แต่ไม่จริง ครู พยาบาล และพี่ ๆ ที่สายเด็ก 1387 มีหน้าที่ฟังและช่วยเด็ก ลองเลือกใหม่นะ|Those words make Fah feel alone, but they are not true. Teachers, nurses and the people at Childline 1387 are there to listen to children and help. Try again.')
        ]),
        choice('school', [who('fah', 'sad'), who('kru')], 'ฟ้าคิดว่า "เป็นความผิดของฉันเอง เพราะฉันรับขนม และตอนนั้นฉันไม่ได้พูดว่าไม่" ความคิดนี้จริงไหม|Fah thinks, "It was my own fault, because I took the sweets and I did not say no." Is that true?', [
          good('ไม่จริง ความผิดเป็นของคนที่ทำเสมอ|Not true. The fault always belongs to the person who did it.',
            'ถูกต้อง ไม่ว่าเด็กจะรับของ ไม่ได้ปฏิเสธ ตัวแข็ง หรือเพิ่งมาบอกทีหลัง ก็ไม่ใช่ความผิดของเด็กเลย ผู้ใหญ่และเด็กโตรู้ดีว่าสิ่งนี้ผิด|Right. Whether a child took a gift, did not say no, froze, or only told later, it is never the child\'s fault. Adults and older children know this is wrong.'),
          think('จริง ฟ้าควรปฏิเสธตั้งแต่แรก|True. Fah should have said no at the start.',
            'เด็กหลายคนโทษตัวเองแบบนี้ แต่ไม่จริงเลย คนที่ทำรู้ว่าสิ่งนี้ผิด และเขาใช้ขนมหลอก ความผิดเป็นของเขาคนเดียว|Many children blame themselves like this. It is not true. The person knew it was wrong and used sweets as a trick. The fault is theirs alone.')
        ]),
        fact('ไม่ว่าเรื่องจะเกิดขึ้นนานแค่ไหนแล้ว จะเมื่อวานหรือหลายปีก่อน หนูก็บอกได้เสมอ ไม่มีคำว่าสายเกินไป|However long ago something happened, yesterday or years ago, you can always tell. It is never too late.')
      ]
    },
    {
      id: 'help', title: T('บอกและขอความช่วยเหลือ|Tell and get help'),
      steps: [
        { t: 'hand', bg: 'village',
          text: T('ฟ้ากำลังคิดว่าจะบอกใครได้บ้าง ช่วยฟ้าเลือกผู้ใหญ่ที่ไว้ใจได้ เลือกได้ถึง 5 คน เหมือนนิ้วมือ 5 นิ้ว|Fah is thinking about who she could tell. Help her choose adults she can trust. Pick up to 5, like the five fingers of a hand.'),
          people: ['mum', 'grandma', 'kru', 'nurse', 'volunteer', 'monk', 'headman', 'aunt', 'police'],
          reply: T('นี่คือ "มือช่วยเหลือ" ของฟ้า หนูเองก็มีมือช่วยเหลือของหนูได้ ลองนึกในใจว่ามีใครบ้าง|This is Fah\'s "helping hand". You can have one too. Think quietly about who would be on yours.') },
        choice('school', [who('fah', 'scared'), who('kru')], 'ฟ้าตัดสินใจบอกครูแก้ว เธอจะเริ่มพูดอย่างไรดี|Fah decides to tell Teacher Kaew. How could she begin?', [
          good('"ครูคะ มีคนจับตัวหนูในแบบที่หนูไม่ชอบ หนูกลัวค่ะ"|"Teacher, someone touched me in a way I do not like. I am scared."',
            'ดีมาก พูดเท่านี้ก็พอแล้ว ไม่ต้องเล่าทุกอย่างในครั้งเดียว ครูแก้วตอบว่า "ขอบใจที่บอกครูนะ ไม่ใช่ความผิดของฟ้าเลย ครูจะช่วย"|Very good. That is enough to start. She does not have to tell everything at once. Teacher Kaew says, "Thank you for telling me. It is not your fault. I will help."'),
          think('"ไม่มีอะไรค่ะ" แล้วเดินกลับไป|"It is nothing," and walk away.',
            'เรื่องแบบนี้พูดยากมาก ถ้าครั้งนี้ยังพูดไม่ออกก็ไม่เป็นไร ฟ้าลองใหม่ได้ หรือจะเขียนหรือวาดรูปให้ครูดูก็ได้ ลองดูอีกข้อนะ|This is very hard to say. If the words will not come this time, that is all right. Fah can try again, or write it down or draw it for the teacher. Look at the other choice.')
        ]),
        choice('village', [who('ton', 'sad'), who('aunt')], 'ต้นเล่าให้ป้าฟัง แต่ป้าพูดว่า "อย่าพูดเรื่องแบบนี้ เขาเป็นคนดี" ต้นควรทำอย่างไร|Ton tells his aunt, but she says, "Do not say such things. He is a good man." What should Ton do?', [
          good('บอกผู้ใหญ่คนอื่นต่อ จนกว่าจะมีคนช่วย|Tell another adult, and keep telling until someone helps.',
            'ใช่ ผู้ใหญ่บางคนตกใจหรือไม่อยากเชื่อ ไม่ได้แปลว่าต้นโกหกหรือทำผิด ให้บอกคนต่อไปใน "มือช่วยเหลือ" หรือโทร 1387|Yes. Some adults are shocked or do not want to believe it. That does not mean Ton lied or did wrong. Tell the next person on the helping hand, or call 1387.'),
          think('เลิกพูดเรื่องนี้ เพราะป้าไม่เชื่อ|Stop talking about it, because Auntie does not believe him.',
            'เจ็บปวดมากเมื่อคนที่เราบอกไม่เชื่อ แต่ยังมีผู้ใหญ่คนอื่นที่จะฟังและช่วย เรื่องของต้นสำคัญ อย่าเพิ่งเลิกบอกนะ|It hurts a great deal when the person you tell does not believe you. But there are other adults who will listen and help. Ton\'s story matters. Do not give up telling.')
        ]),
        choice('school', [who('fah'), who('ton', 'sad')], 'ต้นกระซิบบอกฟ้าว่ามีคนจับตัวเขาในแบบที่ไม่ปลอดภัย และขอให้ฟ้าอย่าบอกใคร ฟ้าช่วยเพื่อนได้อย่างไร|Ton whispers to Fah that someone touches him in an unsafe way, and asks her not to tell. How can Fah help her friend?', [
          good('บอกต้นว่าไม่ใช่ความผิดของเขา แล้วชวนกันไปบอกครู|Tell Ton it is not his fault, and offer to go to the teacher together.',
            'ฟ้าเป็นเพื่อนที่ดีมาก เรื่องแบบนี้ใหญ่เกินกว่าเด็กจะแก้เอง การไปบอกผู้ใหญ่ด้วยกันคือการช่วยเพื่อนที่ดีที่สุด|Fah is a very good friend. This is too big for children to fix alone. Going to an adult together is the best help.'),
          think('สัญญาว่าจะไม่บอกใครเลย|Promise never to tell anyone.',
            'ฟ้าอยากรักษาสัญญากับเพื่อน แต่ถ้าไม่มีผู้ใหญ่รู้ ต้นก็จะยังไม่ปลอดภัย การบอกผู้ใหญ่ที่ไว้ใจไม่ใช่การฟ้อง แต่เป็นการช่วยเพื่อน|Fah wants to keep her promise. But if no adult knows, Ton stays unsafe. Telling a trusted adult is not telling tales. It is helping a friend.')
        ]),
        fact('ถ้าไม่มีผู้ใหญ่ที่ไว้ใจอยู่ใกล้ ๆ หนูโทรศัพท์ขอความช่วยเหลือได้ คนที่รับสายคุยเรื่องแบบนี้กับเด็กทุกวัน หนูไม่ต้องอาย|If no trusted adult is near, you can telephone for help. The people who answer talk with children about this every day. You do not need to feel shy.'),
        { t: 'numbers', bg: 'school', cast: [who('kru')], text: T('เบอร์เหล่านี้ช่วยเด็กได้ แตะแต่ละเบอร์เพื่ออ่าน|These numbers can help children. Tap each one to read about it.') },
        { t: 'dial', bg: 'school', cast: [who('kru')], number: '1387',
          text: T('มาฝึกกดเบอร์สายเด็กกัน กด 1 3 8 7 (นี่เป็นการฝึก ไม่ได้โทรออกจริง)|Let us practise dialling Childline. Press 1 3 8 7. (This is practice. It does not make a real call.)'),
          reply: T('เก่งมาก เมื่อมีคนรับสาย หนูพูดได้ว่า "มีคนจับตัวหนูในแบบที่หนูไม่ชอบ" แค่นี้เขาก็เข้าใจและจะช่วยหนู|Well done. When someone answers, you can say, "Someone touched me in a way I do not like." That is enough for them to understand and help.') }
      ]
    }
  ];

  // Screen text: the shared text from Brave to Tell, with this game's own title and messages.
  var UI = {};
  Object.keys(base.UI).forEach(function (k) { UI[k] = base.UI[k]; });
  var own = {
    title: 'ร่างกายของหนู|My Body Is Mine',
    sub: 'สัมผัสแบบไหนปลอดภัย แบบไหนไม่ปลอดภัย และหนูทำอะไรได้บ้าง|Which touches are safe, which are not, and what you can do',
    r1: 'ร่างกายของหนูเป็นของหนู และไม่ใช่ความผิดของหนูเลย|Your body belongs to you, and it is never your fault',
    r2: 'ไม่ ไป บอก และบอกต่อไปจนกว่าจะมีคนช่วย|No, Go, Tell, and keep telling until someone helps',
    helpLead: 'ถ้ามีคนจับตัวหนูในแบบที่ไม่ปลอดภัย หรือขอให้หนูทำสิ่งที่หนูไม่สบายใจ หนูไม่ได้อยู่คนเดียว แตะเบอร์เพื่อโทร|If someone touches you in a way that is not safe, or asks you to do something that bothers you, you are not alone. Tap a number to call.',
    helpSay: 'เมื่อมีคนรับสาย หนูพูดได้ว่า "มีคนจับตัวหนูในแบบที่หนูไม่ชอบ" แล้วบอกชื่อและที่อยู่ของหนู|When someone answers, you can say, "Someone touched me in a way I do not like," then give your name and where you are.'
  };
  Object.keys(own).forEach(function (k) { UI[k] = T(own[k]); });
  UI.adultsBody = [
    'เกมนี้สอนเด็กเรื่องความปลอดภัยของร่างกาย: ส่วนตัวของร่างกาย สัมผัสที่ปลอดภัยและไม่ปลอดภัย การปฏิเสธ และการบอกผู้ใหญ่ที่ไว้ใจ ควรให้เด็กเล่นโดยมีผู้ใหญ่ที่ไว้ใจได้อยู่ด้วย และพูดคุยกันหลังเล่น|This game teaches children body safety: private parts, safe and unsafe touch, saying no, and telling a trusted adult. It is best played with a trusted adult present, with time to talk afterwards.',
    'ถ้าเด็กเล่าว่าถูกล่วงละเมิด: ฟังอย่างสงบ เชื่อเด็ก และบอกว่า "ขอบใจที่บอก ไม่ใช่ความผิดของหนู" อย่าแสดงอาการตกใจหรือโกรธต่อหน้าเด็ก อย่าซักถามรายละเอียดหรือถามนำ และอย่าสัญญาว่าจะเก็บเป็นความลับ|If a child tells you they have been abused: listen calmly, believe them, and say "Thank you for telling me. It is not your fault." Try not to show shock or anger in front of the child. Do not press for details or ask leading questions, and do not promise to keep it secret.',
    'อย่าไปเผชิญหน้ากับผู้ที่ถูกกล่าวถึงด้วยตนเอง ให้โทร 1300 หรือ 1387 เพื่อขอคำแนะนำ หรือโทร 191 หากเด็กอยู่ในอันตราย โรงพยาบาลของรัฐมีศูนย์พึ่งได้ (OSCC) ที่ดูแลเด็กซึ่งถูกทำร้ายหรือถูกล่วงละเมิด|Do not confront the person named yourself. Call 1300 or 1387 for advice, or 191 if the child is in danger. Public hospitals have a One Stop Crisis Centre (OSCC, ศูนย์พึ่งได้) that cares for children who have been hurt or abused.',
    'ผู้ที่ล่วงละเมิดเด็กส่วนใหญ่เป็นคนที่เด็กรู้จัก ไม่ใช่คนแปลกหน้า เด็กผู้ชายถูกล่วงละเมิดได้เช่นเดียวกับเด็กผู้หญิง และเด็กจำนวนมากใช้เวลานานกว่าจะกล้าบอก|Most people who abuse children are known to the child, not strangers. Boys are abused as well as girls. Many children take a long time before they are able to tell.',
    'เนื้อหานี้ยังไม่ได้รับการตรวจโดยผู้เชี่ยวชาญด้านคุ้มครองเด็ก โปรดให้ผู้เชี่ยวชาญตรวจก่อนนำไปใช้กับเด็ก|This content has not yet been reviewed by a child-protection specialist. Please have one review it before using it with children.'
  ].map(T);

  var api = { T: T, HELP: base.HELP, CAST: CAST, CHAPTERS: CHAPTERS, UI: UI, make: M };
  root.SAFE_CONTENT = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : globalThis);
