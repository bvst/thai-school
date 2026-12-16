/* Everything the game says. Text is written as "ไทย|English".
   Works in the browser (window.SAFE_CONTENT) and in Node (tests).

   Writing rules for anyone who edits this file:
   - Being hit is never the child's fault. No line may suggest otherwise.
   - Stories are about Ton and Fah, never about "you", so no child is pushed to tell their own story.
   - No option tells a child to fight back, confront an adult, or keep a hurtful secret.
   - A "think" option is never called wrong. It gets a kind explanation and the child chooses again.
   - Helpline numbers are in HELP below, in one place. Check them before every release. */
(function (root) {
  'use strict';
  function T(s) {
    if (s && typeof s === 'object') return s;
    var p = String(s).split('|');
    return { th: p[0], en: p.length > 1 ? p[1] : p[0] };
  }

  // Helplines in Thailand. Last checked: December 2026.
  var HELP = [
    { number: '1387', name: T('สายเด็ก 1387|Childline 1387'),
      what: T('สำหรับเด็กและเยาวชนโดยเฉพาะ มีพี่ ๆ ใจดีรับฟังตลอด 24 ชั่วโมง|Just for children and young people. Kind people listen 24 hours a day.') },
    { number: '1300', name: T('ศูนย์ช่วยเหลือสังคม 1300|Social Help Centre 1300'),
      what: T('โทรฟรีตลอด 24 ชั่วโมง ช่วยเด็กและครอบครัวที่ถูกทำร้าย|Free to call, 24 hours a day. Helps children and families who are being hurt.') },
    { number: '191', name: T('ตำรวจ 191|Police 191'),
      what: T('เมื่อมีอันตรายเดี๋ยวนี้ มีคนกำลังถูกทำร้าย|When there is danger right now and someone is being hurt.') },
    { number: '1669', name: T('รถพยาบาลฉุกเฉิน 1669|Ambulance 1669'),
      what: T('เมื่อมีคนบาดเจ็บมากและต้องไปโรงพยาบาล|When someone is badly hurt and needs a hospital.') }
  ];

  // People in the stories. Looks use the same drawing code as the quest game.
  var CAST = {
    ton: { look: 'boy', name: T('ต้น|Ton') },
    fah: { look: 'girl', name: T('ฟ้า|Fah') },
    kru: { look: { hair: 'bun', hairColor: '#2b1d16', shirt: '#c2a878', bottom: '#c2a878', long: true }, name: T('ครูแก้ว|Teacher Kaew') },
    grandma: { look: 'grandma', name: T('ยาย|Grandma') },
    nurse: { look: 'nurse', name: T('พี่พยาบาล|The nurse') },
    monk: { look: 'monk', name: T('หลวงตา|The monk') },
    dad: { look: { hair: 'short', hairColor: '#2b1d16', shirt: '#868e96', bottom: '#343a40', skin: '#d9a273' }, name: T('พ่อ|Dad') },
    aunt: { look: { hair: 'bun', hairColor: '#2b1d16', shirt: '#74c0fc', bottom: '#5a3a8a', long: true }, name: T('ป้า|Auntie') },
    volunteer: { look: { hair: 'bob', hairColor: '#2b1d16', shirt: '#4c6ef5', bottom: '#343a40', long: true }, name: T('อสม.|Village health volunteer') },
    headman: { look: { hair: 'short', hairColor: '#555', shirt: '#c2a878', bottom: '#8c7a4f', skin: '#d9a273' }, name: T('ผู้ใหญ่บ้าน|Village head') },
    police: { look: { hair: 'short', hairColor: '#2b1d16', hat: 'cap', shirt: '#8c6d46', bottom: '#5c4630' }, name: T('ตำรวจ|Police officer') },
    neighbour: { look: 'vendor', name: T('ป้าข้างบ้าน|The neighbour') },
    big: { look: { hair: 'short', hairColor: '#2b1d16', shirt: '#ffffff', bottom: '#343a40', skin: '#d9a273' }, name: T('รุ่นพี่|An older pupil') }
  };

  // ---------- step builders ----------
  function who(id, mood) { return { id: id, mood: mood || null }; }
  function story(bg, cast, text) { return { t: 'story', bg: bg, cast: cast, text: T(text) }; }
  function fact(text) { return { t: 'story', bg: 'school', cast: [who('kru')], text: T(text), fact: true }; }
  function good(text, reply) { return { kind: 'good', text: T(text), reply: T(reply) }; }
  function think(text, reply) { return { kind: 'think', text: T(text), reply: T(reply) }; }
  function choice(bg, cast, text, options) { return { t: 'choice', bg: bg, cast: cast, text: T(text), options: options }; }

  var CHAPTERS = [
    {
      id: 'fault', title: T('ไม่ใช่ความผิดของหนู|It is not your fault'),
      steps: [
        story('home', [who('ton', 'scared'), who('dad', 'angry')], 'ต้นทำแก้วน้ำหล่นแตก พ่อโกรธมากและตีต้นอย่างแรง|Ton dropped a glass and it broke. His dad got very angry and hit him hard.'),
        story('home', [who('ton', 'sad')], 'ต้นเจ็บ เสียใจ และกลัว เขาคิดในใจว่า "เป็นเพราะเราไม่ดีหรือเปล่า"|Ton is hurt, sad and afraid. He wonders, "Is it because I am bad?"'),
        choice('home', [who('ton', 'sad')], 'หนูคิดว่าเป็นความผิดของต้นไหม ที่ถูกตี|Do you think it is Ton\'s fault that he was hit?', [
          good('ไม่ใช่ ทุกคนทำของแตกได้ ไม่มีเด็กคนไหนควรถูกตี|No. Anyone can break a glass. No child should be hit.',
            'ใช่แล้ว เด็กทุกคนทำพลาดได้ ผู้ใหญ่สอนได้โดยไม่ต้องตี การถูกตีไม่ใช่ความผิดของเด็ก|That is right. Every child makes mistakes. Adults can teach without hitting. Being hit is never the child\'s fault.'),
          think('ใช่ เพราะต้นซุ่มซ่าม|Yes, because Ton was clumsy.',
            'ต้นทำแก้วแตกก็จริง แต่นั่นเป็นอุบัติเหตุ ผู้ใหญ่บอกให้ระวังหรือช่วยกันเก็บได้ การตีไม่ใช่วิธีสอน และไม่ใช่ความผิดของต้น|Ton did break the glass, but it was an accident. An adult can say "be careful" or help clean up. Hitting is not teaching, and it is not Ton\'s fault.')
        ]),
        fact('ร่างกายของหนูเป็นของหนู ไม่มีใครมีสิทธิ์ทำร้ายหนู ไม่ว่าจะเป็นพ่อแม่ ญาติ ครู หรือเด็กคนอื่น|Your body belongs to you. Nobody has the right to hurt you: not parents, not relatives, not teachers, not other children.'),
        choice('school', [who('kru')], 'ข้อไหนเป็นการทำร้าย ที่ไม่ควรเกิดขึ้นกับเด็ก|Which of these is hurting, and should not happen to a child?', [
          good('ลุงโมโหแล้วตบหัวหลานแรง ๆ|An uncle gets angry and slaps a child hard on the head.',
            'ใช่ การตี ตบ เตะ หยิก หรือขว้างของใส่ เป็นการทำร้าย คำพูดที่ขู่หรือด่าให้กลัวก็ทำร้ายจิตใจเช่นกัน|Yes. Hitting, slapping, kicking, pinching or throwing things at someone is hurting. Words that threaten or frighten hurt too.'),
          think('แม่บอกให้เก็บของเล่นก่อนกินข้าว|Mum says to tidy the toys before dinner.',
            'การบอกให้ทำงานบ้านหรือเก็บของ เป็นการสอนตามปกติ ไม่ใช่การทำร้าย ลองดูข้ออื่นนะ|Being told to tidy up or do chores is ordinary teaching. It is not hurting. Have a look at the others.'),
          think('ครูบอกให้ทำการบ้านให้เสร็จ|A teacher says to finish the homework.',
            'ครูขอให้ทำการบ้านเพื่อให้หนูเก่งขึ้น ไม่ใช่การทำร้าย ลองดูข้ออื่นนะ|A teacher asks for homework so you can learn. It is not hurting. Have a look at the others.')
        ]),
        fact('กฎหมายไทยคุ้มครองเด็ก ตั้งแต่ปี พ.ศ. 2568 ผู้ใหญ่ไม่มีสิทธิ์ลงโทษเด็กด้วยการตีหรือทำร้าย ทั้งที่บ้านและที่โรงเรียน|Thai law protects children. Since 2025, adults are not allowed to punish a child by hitting or hurting them, at home or at school.')
      ]
    },
    {
      id: 'why', title: T('ทำไมผู้ใหญ่ถึงตี|Why do adults hit?'),
      steps: [
        story('school', [who('fah', 'sad'), who('kru')], 'ฟ้าถามครูแก้วว่า "ครูคะ ทำไมผู้ใหญ่บางคนถึงตีเด็ก"|Fah asks Teacher Kaew, "Teacher, why do some adults hit children?"'),
        fact('บางคนโกรธหรือเครียดมาก เช่น เรื่องงานหรือเรื่องเงิน แล้วควบคุมตัวเองไม่ได้|Some adults are very angry or worried, about work or money, and lose control of themselves.'),
        fact('บางคนดื่มเหล้า ซึ่งทำให้โมโหง่ายและทำสิ่งที่ไม่ควรทำ|Some drink alcohol, which makes them lose their temper and do things they should not.'),
        fact('บางคนเคยถูกตีตอนเป็นเด็ก จึงเชื่อว่าการตีคือการสอน เหมือนคำโบราณว่า "รักวัวให้ผูก รักลูกให้ตี" แต่วันนี้เรารู้แล้วว่าการตีไม่ได้ทำให้เด็กดีขึ้น และมีวิธีสอนที่ดีกว่า|Some were hit when they were children, so they believe hitting is teaching, like the old saying "If you love your child, beat them." Today we know hitting does not make children better, and there are better ways to teach.'),
        fact('เหตุผลเหล่านี้บอกเราว่า "ทำไม" แต่ไม่ได้ทำให้การตีเป็นเรื่องถูกต้อง และไม่ใช่ความผิดของเด็กเลย|These reasons tell us "why". They do not make hitting right. And none of them is the child\'s fault.'),
        choice('school', [who('fah', 'sad'), who('kru')], 'ฟ้าคิดว่า "ถ้าฉันเป็นเด็กดีกว่านี้ เขาคงเลิกตี" ความคิดนี้จริงไหม|Fah thinks, "If I were a better child, they would stop hitting me." Is that true?', [
          good('ไม่จริง การตีเกิดจากปัญหาของผู้ใหญ่ ไม่ได้เกิดจากเด็ก|Not true. Hitting comes from the adult\'s problem, not from the child.',
            'ถูกต้อง เด็กแก้ปัญหาของผู้ใหญ่ไม่ได้ และไม่จำเป็นต้องแก้ แต่เด็กขอความช่วยเหลือได้|Right. A child cannot fix an adult\'s problem and does not have to. But a child can ask for help.'),
          think('จริง ฟ้าต้องพยายามเป็นเด็กดีมากขึ้น|True. Fah has to try harder to be good.',
            'เด็กหลายคนคิดแบบนี้ แต่ไม่จริงเลย แม้แต่เด็กที่ดีมากก็ยังถูกตีได้ เพราะการตีมาจากความโกรธหรือปัญหาของผู้ใหญ่ ไม่ใช่เพราะฟ้าไม่ดี|Many children think this, but it is not true. Even very good children get hit, because the hitting comes from the adult\'s anger or problems, not because Fah is bad.')
        ]),
        choice('school', [who('fah'), who('kru')], 'ฟ้าถามว่า "คนที่ตีหนู แปลว่าเขาไม่รักหนูใช่ไหมคะ"|Fah asks, "If someone hits me, does that mean they do not love me?"', [
          good('ไม่เสมอไป บางคนรักเด็กแต่ทำสิ่งที่ผิด|Not always. Some people love a child and still do something wrong.',
            'ใช่ ความรักกับการทำร้ายเป็นคนละเรื่องกัน หนูรักเขาได้ และยังอยากให้เขาหยุดตีได้ ทั้งสองอย่างเป็นไปพร้อมกันได้|Yes. Love and hurting are two different things. You can love someone and still want them to stop hitting. Both can be true together.'),
          think('ใช่ เขาไม่รักแน่นอน|Yes, they certainly do not love me.',
            'เราไม่รู้ว่าในใจเขาคิดอย่างไร ผู้ใหญ่บางคนรักลูกแต่ไม่รู้วิธีจัดการความโกรธ สิ่งที่แน่นอนคือ การตีเป็นสิ่งที่ผิด และหนูมีค่าเสมอ|We cannot see inside someone\'s heart. Some adults love their children but do not know how to handle anger. What is certain: hitting is wrong, and you always matter.')
        ])
      ]
    },
    {
      id: 'feel', title: T('ความรู้สึกของหนู|Your feelings'),
      steps: [
        story('home', [who('ton', 'sad')], 'หลังจากถูกตี ต้นนั่งอยู่คนเดียว ในใจมีความรู้สึกหลายอย่างปนกัน|After being hit, Ton sits alone. Many feelings are mixed up inside him.'),
        { t: 'feelings', bg: 'home', cast: [who('ton', 'sad')],
          text: T('ต้นอาจรู้สึกอย่างไรบ้าง แตะได้หลายข้อ|How might Ton feel? Tap as many as you like.'),
          feelings: ['กลัว|Afraid', 'เศร้า|Sad', 'โกรธ|Angry', 'อาย|Ashamed', 'สับสน|Confused', 'เจ็บ|In pain', 'เหงา|Lonely', 'ไม่รู้สึกอะไรเลย|Nothing at all'].map(T),
          reply: T('ทุกความรู้สึกเป็นเรื่องปกติ ไม่มีความรู้สึกไหนผิด แม้แต่การไม่รู้สึกอะไรเลยก็เกิดขึ้นได้|Every one of these is normal. No feeling is wrong. Even feeling nothing at all can happen.') },
        fact('เมื่อความรู้สึกแรงมาก การหายใจช้า ๆ ช่วยให้ใจสงบลงได้ มาลองด้วยกันนะ|When feelings are very strong, slow breathing helps the heart calm down. Let us try it together.'),
        { t: 'breathe', bg: 'school', cast: [who('kru')],
          text: T('หายใจเข้าเมื่อวงกลมใหญ่ขึ้น หายใจออกเมื่อวงกลมเล็กลง|Breathe in as the circle grows. Breathe out as it shrinks.'),
          inText: T('หายใจเข้า|Breathe in'), outText: T('หายใจออก|Breathe out'),
          reply: T('เก่งมาก หนูทำแบบนี้ได้ทุกเมื่อที่รู้สึกกลัวหรือโกรธ|Well done. You can do this any time you feel afraid or angry.') },
        choice('home', [who('fah', 'angry')], 'ฟ้ารู้สึกโกรธมากหลังถูกตี ฟ้าทำอะไรได้บ้าง|Fah feels very angry after being hit. What can she do?', [
          good('เล่าความรู้สึกให้คนที่ไว้ใจฟัง|Tell someone she trusts how she feels.',
            'ใช่ การได้เล่าให้ใครสักคนฟัง ทำให้ใจเบาขึ้น และเขาอาจช่วยได้|Yes. Telling someone makes the heart lighter, and they may be able to help.'),
          good('วาดรูป วิ่งเล่น หรือกอดสัตว์เลี้ยง|Draw, run about, or hug a pet.',
            'ดีมาก การทำสิ่งที่ชอบช่วยให้ความโกรธค่อย ๆ ลดลง|Good. Doing something you like lets the anger slowly go down.'),
          think('ไปตีน้องหรือเพื่อน|Hit her little brother or a friend.',
            'ความโกรธเป็นเรื่องปกติ แต่การทำร้ายคนอื่นต่อจะทำให้มีคนเจ็บเพิ่มขึ้น และฟ้าเองก็ไม่ได้รู้สึกดีขึ้น ลองเลือกวิธีอื่นนะ|Anger is normal. But hurting someone else only means one more person is hurt, and Fah will not feel better. Try another way.'),
          think('เก็บไว้คนเดียว ไม่บอกใครเลย|Keep it to herself and tell nobody.',
            'การเก็บไว้คนเดียวนาน ๆ ทำให้ใจหนักขึ้น ฟ้าไม่ต้องแบกเรื่องนี้คนเดียว ลองเลือกวิธีอื่นนะ|Keeping it inside for a long time makes the heart heavier. Fah does not have to carry this alone. Try another way.')
        ])
      ]
    },
    {
      id: 'tell', title: T('บอกผู้ใหญ่ที่ไว้ใจ|Tell an adult you trust'),
      steps: [
        fact('ผู้ใหญ่ที่ไว้ใจได้ คือคนที่ฟังหนู เชื่อหนู และทำให้หนูรู้สึกปลอดภัย|An adult you can trust is someone who listens to you, believes you, and makes you feel safe.'),
        { t: 'hand', bg: 'village',
          text: T('ต้นกำลังคิดว่าจะบอกใครได้บ้าง ช่วยต้นเลือกผู้ใหญ่ที่ไว้ใจได้ เลือกได้ถึง 5 คน เหมือนนิ้วมือ 5 นิ้ว|Ton is thinking about who he could tell. Help him choose adults he can trust. Pick up to 5, like the five fingers of a hand.'),
          people: ['grandma', 'kru', 'nurse', 'volunteer', 'monk', 'headman', 'aunt', 'neighbour', 'police'],
          reply: T('นี่คือ "มือช่วยเหลือ" ของต้น หนูเองก็มีมือช่วยเหลือของหนูได้ ลองนึกในใจว่ามีใครบ้าง|This is Ton\'s "helping hand". You can have one too. Think quietly about who would be on yours.') },
        choice('school', [who('ton', 'scared'), who('kru')], 'ต้นตัดสินใจบอกครูแก้ว เขาจะเริ่มพูดอย่างไรดี|Ton decides to tell Teacher Kaew. How could he begin?', [
          good('"ครูครับ ผมมีเรื่องสำคัญจะบอก มีคนตีผม ผมกลัว"|"Teacher, I have something important to tell you. Someone hits me. I am scared."',
            'ดีมาก พูดสั้น ๆ ตรง ๆ ก็พอ ไม่ต้องเล่าทุกอย่างในครั้งเดียว ครูแก้วตอบว่า "ขอบใจที่บอกครูนะ ไม่ใช่ความผิดของต้นเลย ครูจะช่วย"|Very good. Short and plain is enough. He does not have to tell everything at once. Teacher Kaew says, "Thank you for telling me. It is not your fault. I will help."'),
          think('"ไม่มีอะไรครับ" แล้วเดินกลับไป|"It is nothing," and walk away.',
            'การเริ่มพูดเป็นเรื่องยากมาก ถ้าครั้งนี้ยังพูดไม่ออกก็ไม่เป็นไร ต้นลองใหม่ได้ หรือจะเขียนใส่กระดาษให้ครูก็ได้ ลองดูอีกข้อนะ|Starting to speak is very hard. If the words will not come this time, that is all right. Ton can try again, or write it on paper for the teacher. Look at the other choice.')
        ]),
        choice('village', [who('ton', 'sad'), who('aunt')], 'อีกวันหนึ่ง ต้นเล่าให้ป้าฟัง แต่ป้าบอกว่า "ไม่เป็นไรหรอก เดี๋ยวก็หาย" ต้นควรทำอย่างไร|Another day Ton tells his aunt, but she says, "Never mind, it will pass." What should Ton do?', [
          good('บอกผู้ใหญ่คนอื่นต่อ จนกว่าจะมีคนช่วย|Tell another adult, and keep telling until someone helps.',
            'ใช่ ผู้ใหญ่บางคนอาจไม่ฟังหรือไม่รู้ว่าต้องทำอย่างไร ไม่ได้แปลว่าต้นผิด ให้บอกคนต่อไปใน "มือช่วยเหลือ" จนกว่าจะมีคนช่วย|Yes. Some adults do not listen or do not know what to do. That does not mean Ton was wrong. Tell the next person on the helping hand, until someone helps.'),
          think('เลิกบอก เพราะคงไม่มีใครเชื่อ|Stop telling, because nobody will believe him.',
            'เข้าใจได้ที่ต้นรู้สึกท้อ แต่ยังมีผู้ใหญ่อีกหลายคนที่พร้อมฟังและช่วย เรื่องของต้นสำคัญ อย่าเพิ่งเลิกบอกนะ|It makes sense that Ton feels let down. But there are other adults ready to listen and help. His story matters. Do not give up telling.')
        ]),
        choice('home', [who('fah', 'scared'), who('dad', 'angry')], 'ผู้ใหญ่คนหนึ่งบอกฟ้าว่า "ห้ามบอกใครนะ นี่เป็นความลับของเรา" ฟ้าควรทำอย่างไร|An adult tells Fah, "Do not tell anyone. This is our secret." What should Fah do?', [
          good('บอกผู้ใหญ่ที่ไว้ใจได้ เพราะความลับที่ทำให้เจ็บหรือกลัว ไม่ต้องเก็บ|Tell an adult she trusts. A secret that hurts or frightens does not have to be kept.',
            'ถูกต้อง ความลับดี ๆ เช่น ของขวัญวันเกิด ทำให้เรายิ้ม แต่ความลับที่ทำให้เจ็บ กลัว หรือไม่สบายใจ บอกผู้ใหญ่ที่ไว้ใจได้เสมอ การบอกไม่ใช่สิ่งที่ผิด|Right. A good secret, like a birthday present, makes us smile. A secret that makes you hurt, afraid or uneasy can always be told to an adult you trust. You are not doing wrong by telling.'),
          think('เก็บเป็นความลับ เพราะผู้ใหญ่สั่ง|Keep the secret, because an adult said so.',
            'เด็กมักถูกสอนให้เชื่อฟังผู้ใหญ่ แต่ไม่มีผู้ใหญ่คนไหนมีสิทธิ์สั่งให้เด็กเก็บความลับที่ทำให้เจ็บหรือกลัว ลองดูอีกข้อนะ|Children are taught to obey adults. But no adult has the right to make a child keep a secret that hurts or frightens. Look at the other choice.')
        ]),
        choice('school', [who('fah'), who('ton', 'sad')], 'ต้นกระซิบบอกฟ้าว่าเขาถูกตีที่บ้าน และขอให้ฟ้าอย่าบอกใคร ฟ้าช่วยเพื่อนได้อย่างไร|Ton whispers to Fah that he is hit at home, and asks her not to tell. How can Fah help her friend?', [
          good('บอกต้นว่าไม่ใช่ความผิดของเขา แล้วชวนกันไปบอกครู|Tell Ton it is not his fault, and offer to go to the teacher together.',
            'ฟ้าเป็นเพื่อนที่ดีมาก การรับฟังและไปบอกผู้ใหญ่ด้วยกัน คือการช่วยเพื่อนที่ดีที่สุด เรื่องแบบนี้ใหญ่เกินกว่าเด็กจะแก้เอง|Fah is a very good friend. Listening, and going to an adult together, is the best help. This is too big for children to fix alone.'),
          think('สัญญาว่าจะไม่บอกใครเลย|Promise never to tell anyone.',
            'ฟ้าอยากเป็นเพื่อนที่รักษาสัญญา แต่ถ้าไม่มีผู้ใหญ่รู้ ต้นก็จะยังถูกทำร้ายต่อไป การบอกผู้ใหญ่ที่ไว้ใจไม่ใช่การฟ้อง แต่เป็นการช่วยเพื่อน|Fah wants to be a friend who keeps promises. But if no adult knows, Ton will go on being hurt. Telling a trusted adult is not telling tales. It is helping a friend.')
        ])
      ]
    },
    {
      id: 'safe', title: T('เมื่อรู้สึกไม่ปลอดภัย|When you do not feel safe'),
      steps: [
        choice('night', [who('ton', 'scared'), who('dad', 'angry')], 'คืนหนึ่งพ่อของต้นดื่มเหล้าและเริ่มตะโกนเสียงดัง ต้นรู้สึกไม่ปลอดภัย ต้นทำอะไรได้|One night Ton\'s dad has been drinking and starts shouting. Ton does not feel safe. What can he do?', [
          good('เดินออกไปที่ปลอดภัย เช่น บ้านยาย หรือบ้านเพื่อนบ้านที่ไว้ใจ|Walk away to a safe place, like Grandma\'s house or a neighbour he trusts.',
            'ใช่ ความปลอดภัยของต้นสำคัญที่สุด การเดินออกไปหาที่ปลอดภัยไม่ใช่การหนีปัญหา และไม่ใช่การเป็นเด็กไม่ดี|Yes. Ton\'s safety matters most. Going to a safe place is not running from a problem, and it is not being a bad child.'),
          think('ตะโกนเถียงกลับ|Shout back.',
            'ต้นโกรธก็เข้าใจได้ แต่การเถียงกับผู้ใหญ่ที่กำลังเมาหรือโมโห อาจทำให้อันตรายมากขึ้น การไปอยู่ในที่ปลอดภัยก่อนดีกว่า|It is understandable that Ton is angry. But arguing with an adult who is drunk or furious can make things more dangerous. Getting to a safe place comes first.'),
          think('ยืนอยู่ตรงนั้นและรอให้พ่อหายโกรธ|Stay where he is and wait for Dad to calm down.',
            'การอยู่ใกล้คนที่กำลังโมโหมากอาจไม่ปลอดภัย ถ้าออกไปได้ ให้ไปอยู่กับผู้ใหญ่ที่ไว้ใจก่อน|Staying close to someone who is very angry may not be safe. If he can leave, he should go to an adult he trusts first.')
        ]),
        story('village', [who('ton'), who('grandma')], 'ต้นไปที่บ้านยาย ยายกอดต้นและบอกว่า "มาอยู่กับยายก่อนนะลูก ไม่เป็นไรแล้ว"|Ton goes to Grandma\'s house. She hugs him and says, "Stay with me for now, dear. You are all right."'),
        fact('ถ้าไม่มีผู้ใหญ่ที่ไว้ใจอยู่ใกล้ ๆ หรือหนูอยากคุยกับคนที่มีหน้าที่ช่วยเด็ก หนูโทรศัพท์ขอความช่วยเหลือได้|If there is no trusted adult nearby, or you want to talk to someone whose job is to help children, you can telephone for help.'),
        { t: 'numbers', bg: 'school', cast: [who('kru')], text: T('เบอร์เหล่านี้ช่วยเด็กได้ แตะแต่ละเบอร์เพื่ออ่าน|These numbers can help children. Tap each one to read about it.') },
        choice('school', [who('kru')], 'ฟ้าถูกทำร้ายบ่อย ๆ และอยากคุยกับคนที่ช่วยเด็กโดยเฉพาะ ฟ้าควรโทรเบอร์ไหน|Fah is often hurt and wants to talk to people who help children. Which number should she call?', [
          good('1387', 'ใช่ สายเด็ก 1387 มีไว้สำหรับเด็กโดยเฉพาะ โทรได้ตลอด 24 ชั่วโมง หรือโทร 1300 ก็ได้เช่นกัน|Yes. Childline 1387 is just for children, 24 hours a day. Calling 1300 is good too.'),
          good('1300', 'ใช่ 1300 โทรฟรีตลอด 24 ชั่วโมง ช่วยเด็กที่ถูกทำร้าย หรือโทรสายเด็ก 1387 ก็ได้เช่นกัน|Yes. 1300 is free, 24 hours a day, and helps children who are hurt. Childline 1387 is good too.'),
          think('1669', '1669 คือรถพยาบาลฉุกเฉิน ใช้เมื่อมีคนบาดเจ็บมาก ถ้าอยากคุยและขอความช่วยเหลือ ให้โทร 1387 หรือ 1300|1669 is the ambulance, for when someone is badly hurt. To talk and ask for help, call 1387 or 1300.')
        ]),
        choice('school', [who('kru')], 'ต้นเห็นเพื่อนบ้านกำลังถูกทำร้ายอย่างหนักอยู่ตอนนี้ ต้นควรโทรเบอร์ไหน|Ton sees a neighbour being badly hurt right now. Which number should he call?', [
          good('191', 'ถูกต้อง เมื่อมีอันตรายเดี๋ยวนี้ ให้โทรตำรวจ 191 และไปอยู่ในที่ปลอดภัย|Right. When there is danger right now, call the police on 191 and get to a safe place.'),
          think('1387', 'สายเด็ก 1387 ช่วยได้มาก แต่ถ้ามีคนกำลังถูกทำร้ายหนักอยู่ตอนนี้ ตำรวจ 191 มาถึงได้เร็วที่สุด|Childline 1387 helps a lot. But when someone is being badly hurt this minute, the police on 191 can come fastest.'),
          think('ไม่โทร เพราะไม่ใช่เรื่องของเรา|Do not call, because it is not his business.',
            'ความปลอดภัยของทุกคนเป็นเรื่องสำคัญ การโทรขอความช่วยเหลือให้คนอื่นเป็นสิ่งที่กล้าหาญและถูกต้อง|Everyone\'s safety matters. Calling for help for someone else is brave and right.')
        ]),
        { t: 'dial', bg: 'school', cast: [who('kru')], number: '1387',
          text: T('มาฝึกกดเบอร์สายเด็กกัน กด 1 3 8 7 (นี่เป็นการฝึก ไม่ได้โทรออกจริง)|Let us practise dialling Childline. Press 1 3 8 7. (This is practice. It does not make a real call.)'),
          reply: T('เก่งมาก เมื่อมีคนรับสาย หนูบอกได้ว่า หนูชื่ออะไร อยู่ที่ไหน และเกิดอะไรขึ้น พูดช้า ๆ ได้ ไม่ต้องรีบ|Well done. When someone answers, you can say your name, where you are, and what is happening. Speak slowly. There is no hurry.') },
        choice('school', [who('fah', 'scared'), who('big', 'angry')], 'ที่โรงเรียน รุ่นพี่ตีฟ้าและขู่เอาเงิน ฟ้าควรทำอย่างไร|At school an older pupil hits Fah and demands her money. What should Fah do?', [
          good('บอกครูหรือผู้ใหญ่ที่ไว้ใจ|Tell a teacher or an adult she trusts.',
            'ใช่ ไม่ว่าคนที่ทำร้ายจะเป็นผู้ใหญ่หรือเด็ก หนูมีสิทธิ์ปลอดภัยเสมอ และผู้ใหญ่มีหน้าที่ช่วย|Yes. Whether the person hurting you is an adult or a child, you have the right to be safe, and adults have a duty to help.'),
          think('สู้กลับ|Fight back.',
            'ฟ้าโกรธก็เข้าใจได้ แต่การสู้กลับอาจทำให้ฟ้าเจ็บมากขึ้น การบอกผู้ใหญ่ปลอดภัยกว่าและหยุดปัญหาได้จริง|It is understandable that Fah is angry. But fighting back may get her hurt more. Telling an adult is safer and can really stop it.'),
          think('ไม่ไปโรงเรียนอีก|Stop going to school.',
            'ฟ้าไม่ควรต้องเสียการเรียนเพราะคนอื่นทำผิด ถ้าบอกครู ครูช่วยให้โรงเรียนปลอดภัยสำหรับฟ้าได้|Fah should not lose her schooling because someone else does wrong. If she tells a teacher, the teacher can make school safe for her.')
        ])
      ]
    }
  ];

  var UI = {
    title: T('กล้าบอก|Brave to Tell'),
    sub: T('ทำไมบางคนถึงตีเด็ก และหนูทำอะไรได้บ้าง|Why some people hit children, and what you can do'),
    intro: T('เกมนี้เล่าเรื่องของต้นและฟ้า อ่านและเลือกคำตอบไปทีละขั้น ไม่มีคำตอบที่ทำให้เสียคะแนน|This game tells the stories of Ton and Fah. Read and choose one step at a time. No answer loses points.'),
    privacy: T('เกมนี้ไม่เก็บชื่อหรือคำตอบของหนู และไม่มีเสียง|This game does not save your name or your answers, and it makes no sound.'),
    help: T('ขอความช่วยเหลือ|Get help'), exit: T('ออกเร็ว|Leave quickly'),
    exitNote: T('ปุ่ม "ออกเร็ว" จะเปลี่ยนหน้าจอไปที่แอปฝึกเรียนทันที|"Leave quickly" switches the screen to the practice app straight away.'),
    chapters: T('เลือกบท|Choose a chapter'), next: T('ต่อไป|Next'), back: T('กลับ|Back'), done: T('จบบท|Finish chapter'),
    again: T('ลองเลือกอีกครั้งนะ|Have another try'), start: T('เริ่ม|Start'), replay: T('อ่านอีกครั้ง|Read again'),
    heart: T('หนูได้หัวใจกล้าหาญ 1 ดวง|You earned a brave heart'),
    all: T('หนูอ่านครบทุกบทแล้ว หนูกล้าหาญมาก|You have finished every chapter. You are very brave.'),
    remember: T('จำไว้ 3 ข้อ|Remember three things'),
    r1: T('ไม่ใช่ความผิดของหนู|It is not your fault'),
    r2: T('บอกผู้ใหญ่ที่ไว้ใจ และบอกต่อไปจนกว่าจะมีคนช่วย|Tell an adult you trust, and keep telling until someone helps'),
    r3: T('โทร 1387 หรือ 1300 ได้ตลอด 24 ชั่วโมง|Call 1387 or 1300, any time, day or night'),
    helpTitle: T('ขอความช่วยเหลือได้ที่นี่|Where to get help'),
    helpLead: T('ถ้ามีคนทำร้ายหนู หรือหนูรู้สึกไม่ปลอดภัย หนูไม่ได้อยู่คนเดียว แตะเบอร์เพื่อโทร|If someone is hurting you, or you do not feel safe, you are not alone. Tap a number to call.'),
    helpSay: T('เมื่อมีคนรับสาย บอกเขาว่า หนูชื่ออะไร อยู่ที่ไหน และเกิดอะไรขึ้น|When someone answers, tell them your name, where you are, and what is happening.'),
    helpAdult: T('หรือบอกผู้ใหญ่ที่ไว้ใจ เช่น ครู ยาย พยาบาล อสม. หรือผู้ใหญ่บ้าน|Or tell an adult you trust, such as a teacher, a grandparent, a nurse, the village health volunteer or the village head.'),
    picked: T('เลือกแล้ว {n} คน|{n} chosen'), pickOne: T('เลือกอย่างน้อย 1 คน|Choose at least one'),
    round: T('รอบที่ {n} จาก 3|Round {n} of 3'), dialHint: T('กดเบอร์|Press the number'), wrongKey: T('ลองกดใหม่นะ เบอร์คือ {n}|Try again. The number is {n}'),
    adults: T('สำหรับผู้ใหญ่|For adults'),
    adultsTitle: T('สำหรับครู ผู้ปกครอง และผู้ดูแลเด็ก|For teachers, parents and carers'),
    adultsBody: [
      T('เกมนี้ช่วยให้เด็กเข้าใจว่าการถูกทำร้ายไม่ใช่ความผิดของเด็ก และรู้วิธีขอความช่วยเหลือ ควรให้เด็กเล่นโดยมีผู้ใหญ่ที่ไว้ใจได้อยู่ใกล้ ๆ|This game helps children understand that being hurt is not their fault, and shows them how to ask for help. It is best used with a trusted adult nearby.'),
      T('ถ้าเด็กเล่าว่าถูกทำร้าย: ฟังอย่างสงบ เชื่อเด็ก บอกว่า "ขอบใจที่บอก ไม่ใช่ความผิดของหนู" อย่าซักถามรายละเอียดมาก และอย่าสัญญาว่าจะเก็บเป็นความลับ|If a child tells you they are being hurt: listen calmly, believe them, and say "Thank you for telling me. It is not your fault." Do not press for details, and do not promise to keep it secret.'),
      T('อย่าไปต่อว่าผู้ที่ทำร้ายต่อหน้าเด็ก เพราะอาจทำให้เด็กอันตรายมากขึ้น ให้โทร 1300 หรือ 1387 เพื่อขอคำแนะนำ หรือโทร 191 หากเด็กอยู่ในอันตราย|Do not confront the person who hurt the child in front of the child, as it can put the child in more danger. Call 1300 or 1387 for advice, or 191 if the child is in danger.'),
      T('ตั้งแต่ปี พ.ศ. 2568 กฎหมายไทยห้ามการลงโทษเด็กด้วยความรุนแรงทั้งทางกายและจิตใจ ในทุกสถานที่|Since 2025 Thai law prohibits violent punishment of children, physical or psychological, in every setting.'),
      T('เนื้อหานี้ยังไม่ได้รับการตรวจโดยผู้เชี่ยวชาญด้านคุ้มครองเด็ก โปรดให้ผู้เชี่ยวชาญตรวจก่อนนำไปใช้กับเด็กในวงกว้าง|This content has not yet been reviewed by a child-protection specialist. Please have one review it before using it widely with children.')
    ]
  };
  Object.keys(UI).forEach(function (k) { if (typeof UI[k] === 'string') UI[k] = T(UI[k]); });

  // make: the step builders, shared with the body-safety game (body/js/content.js).
  var api = { T: T, HELP: HELP, CAST: CAST, CHAPTERS: CHAPTERS, UI: UI,
    make: { who: who, story: story, fact: fact, good: good, think: think, choice: choice } };
  root.SAFE_CONTENT = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : globalThis);
