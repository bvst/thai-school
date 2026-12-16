# เรียนสนุก · Rian Sanuk

แอปฝึกทักษะสำหรับนักเรียนประถม ป.1–ป.6 ในโรงเรียนชนบท: ภาษาไทย คณิตศาสตร์ และภาษาอังกฤษ
ใช้ได้โดยไม่ต้องมีอินเทอร์เน็ต บนโทรศัพท์ แท็บเล็ต หรือคอมพิวเตอร์เครื่องเก่า

A practice app for rural Thai primary schools (grades P.1–P.6): Thai, maths and English.
It needs no internet, no accounts and no installation, and runs on phones, tablets and old PCs.

## What is in it

| Subject | Activities |
|---|---|
| ภาษาไทย Thai | พยัญชนะ ก–ฮ, อ่านคำ, เลขไทย, เติมคำในประโยค, คำที่เขียนถูก |
| คณิตศาสตร์ Maths | counting, addition, subtraction, times tables, division, greater/less (whole numbers, decimals, fractions), money in baht |
| ภาษาอังกฤษ English | letters A–Z, vocabulary, numbers, spelling, sentences |

- 17 activities, 49 levels; each level is marked with the grades it suits and the one that fits the pupil is highlighted.
- Rounds of 10 questions, up to 3 stars per level.
- Open and play: the first visit goes straight to the subjects, with no name or sign-up. The pupil can tap their grade at the top.
- Many pupils can still share one device: "Add or switch pupil" lets each have their own name, picture and stars.
- The two protective games (Brave to Tell and My Body Is Mine) are not cards on the home screen. A quiet "Staying safe" link
  at the bottom of the home screen opens a page listing both, and the "For teachers" page lists them too.
- Install help: on Android the home screen shows an "Install the app" button; on iPhone and iPad it shows the Safari steps.
  One visit to the main app also downloads the quest game, so both work offline afterwards.
- Thai / English interface switch on every screen.
- Recorded voices for every Thai and English word, letter and sentence (467 clips, 4 MB) ship with the app, so speech works offline.
- English is spoken automatically when a question appears, so pupils always hear the word. Grammar sentences are spoken after answering, because hearing them first would give the answer away. The speaker button in the top bar turns this off.
- All pictures are our own drawings (`js/symbols.js`), not the device's emoji, so they look the same on every phone and PC.
- Teacher page: stars and rounds per pupil, and a CSV download for spreadsheets.
- **Dance** for the whole class on one screen: see "Dance" below.
- All progress stays in the browser on that device (`localStorage`). Nothing is sent anywhere.

## Dance · เต้นกันเถอะ

A dance-along for the whole class, opened from the purple button on the first screen (no pupil needs to be picked).
Put the device where everyone can see it, or on a projector, and press Start.

| Dance | What happens |
|---|---|
| เต้นตามพี่ Follow the dancer | Three drawn children do one move at a time on the beat. The move's name is shown and spoken in English, and in Thai the first time it comes up. |
| เพลงหยุด ต้องนิ่ง Freeze dance | The music stops at moments nobody can guess and everyone freezes, sometimes in a called pose ("Touch your nose"). |
| นับไป เต้นไป Count and dance | "Jump 5 times", or a whole times table: one move for each number, counted aloud in English or Thai. |

- 13 moves, 5 freeze poses, 3 songs, three speeds, and 1, 2 or 3 minutes.
- The music is made by the device itself (`js/dance-stage.js`), so there are no music files, nothing to download and no adverts.
- The app cannot see the children: the teacher decides who froze and who did not. Dances earn no stars.
- Space bar pauses. The screen is asked to stay awake during a dance where the browser allows it.

To add a move, give it a name in both languages in `MOVES` and a pose function in `POSE` (both in `js/dance.js`), then record its
voice clips (see "Voices"). A song is a few lines of drum, bass and melody patterns in `SONGS`.

## How to use it in a school

**No internet at all:** copy this folder to the computer or a USB stick and open `index.html` in a browser.

**Phones and tablets:** put the folder on any web server (GitHub Pages works, or a school PC running
`python3 -m http.server 8000`), open the address once while connected, and choose "Add to Home screen".
After that first visit the app works offline.

Progress is stored per browser, so pupils should keep using the same device and browser.

## For developers

No build step and no dependencies: plain HTML, CSS and JavaScript.

```
npm start   # serve on http://localhost:8000
npm test    # check every activity and level produces valid questions, pictures and voice clips
npm run review   # rebuild review.html, a one-page checklist of all content for a teacher to check
```

- `js/data.js` – words, letters, sentences (add content here)
- `js/symbols.js` – every picture, drawn as SVG; a new picture word needs a drawing here with the English word as its id
- `audio/` and `js/audio.js` – recorded voice clips and their index, made by `tools/build-audio.py`
- `js/questions.js` – question generators and the list of activities and levels
- `js/dance.js` – dance moves, words, songs and the plan of each dance; `js/dance-stage.js` – the dancers, music and timing
- `js/i18n.js` – interface text in Thai and English
- `js/store.js` – pupils and results
- `js/app.js` – screens
- `sw.js` – offline cache (change `CACHE` when you publish a new version)

## Voices

After adding words or sentences, run `python tools/build-audio.py path/to/en_US-libritts_r-medium.onnx` (setup is described at the
top of that file). It records only the clips that are missing.

- **English:** [Piper](https://github.com/OHF-Voice/piper1-gpl), a free open-source speech engine that runs on your own
  computer, with the American English voice "libritts_r" (trained on the LibriTTS-R dataset, CC BY 4.0).
- **Thai:** Google Translate's free text-to-speech service, through the [gTTS](https://github.com/pndurette/gTTS) package.
  This is an unofficial use of that service with no stated licence for the recordings. For wider distribution, replace the
  Thai clips with a teacher's own recordings or a voice with a clear licence: put MP3 files in `audio/th/` under the names
  listed in `js/audio.js`.

If a clip is missing, the app falls back to the device's own voice when it has one.

## Quest game: เจ้าทุยกับงานวัด (Thui and the Temple Fair)

A second, separate game in the `quest/` folder, for pupils aged 8 and up (ป.3–ป.6). Open `quest/index.html`.

The player walks around a Thai village as a pupil in school uniform, with Thui the water buffalo following along.
The temple fair is tonight, and the villagers need help getting ready. Each finished quest earns a lantern; twelve
lanterns start the fair.

| Villager | Quest | Subject |
|---|---|---|
| ยาย Grandma | Find Thui (how to play), then buy eggs at the market | Maths: multiplying, change, sharing |
| ป้าแม่ค้า Market vendor | Help with the sums at the stall | Maths: prices, weights, percentages and fractions on the harder level |
| ลุงช่างไม้ Carpenter | Build the dance stage | Maths: perimeter, area, units, time |
| ลุงชาวนา Farmer | Fetch water for the seedlings | Science: plants |
| ลุงชาวประมง Fisher | Questions by the river | Science: water, animals, the water cycle |
| พี่พยาบาล Nurse | Tip out three jars of standing water | Science: the body, health, dengue |
| คุณครู Teacher | Raise the flag | Thailand: regions, symbols, neighbours |
| หลวงตา Monk | Pick a lotus for the altar | Thailand: festivals and traditions |
| แอนนา Anna, a visitor | Talk to her and walk her to the temple | English conversation, spoken aloud |
| ลุงชาวประมง Fisher (second quest) | Set up a rescue point with floating jugs | Water safety: "ตะโกน โยน ยื่น" (Shout, Throw, Reach), never jump in |
| ลุงตำรวจ Police officer | Fetch your helmet and show it | Road safety: helmets, crossing, walking facing traffic |
| ป้า อสม. Health volunteer, with her dog Dang | Practise washing a bite, then see the nurse | Animal bites and rabies: "ล้างแผล ใส่ยา กักหมา หาหมอ", safe behaviour around dogs and snakes |

- The three safety quests were added later. A saved game that already finished the fair shows 9 / 12 lanterns and offers them.
- Two levels: ป.3–4 and ป.5–6. Questions are drawn at random, so a quest can be replayed for practice and more stars.
- A wrong answer costs a star but never blocks: the pupil tries again, then sees a short explanation.
- Tap the ground to walk and tap a person to talk; arrow keys also work. A red arrow points to the next place to go.
- Thai / English interface. Works offline like the main app; progress is saved on the device.
- Everything on screen is drawn in code (`quest/js/art.js`); the characters are our own designs.
- Music and sound effects are made by the device itself (`quest/js/sound.js`), so there are no sound files: a slow flute
  tune in the village, drums and shakers joining in during a quest, a quick festive tune once the fair starts, birds by
  day and crickets at night, plus footsteps, Thui's bell and moo, splashes, a gong, fireworks and jingles for right
  answers and finished quests. The Quests menu has separate switches for sound and music.
- Anna's lines and the right replies are recorded with the same open-source English voice
  (`python quest/tools/build-audio.py path/to/en_US-libritts_r-medium.onnx`). The Thai text is not spoken.

Files: `quest/js/quests.js` (quests and question pools), `quest/js/world.js` (the map), `quest/js/art.js` (drawings),
`quest/js/sound.js` (music and sound effects), `quest/js/game.js` (the game itself).

## กล้าบอก (Brave to Tell)

A third, separate game in the `safe/` folder. Open `safe/index.html`. It helps a child understand why some adults and
other children hit, that it is never the child's fault, and what they can do about it.

Five short chapters follow two children, Ton and Fah, so no child is asked about their own life:

1. **It is not your fault** – what hurting is, and that Thai law has protected children from violent punishment since 2025.
2. **Why do adults hit?** – anger, stress, alcohol, old beliefs. These explain it; they never make it right.
3. **Your feelings** – every feeling is normal; a slow-breathing exercise.
4. **Tell an adult you trust** – choosing a "helping hand" of five adults, how to begin, telling again if the first adult
   does not help, and secrets that do not have to be kept.
5. **When you do not feel safe** – going to a safe place, the helplines, practising dialling, and being hit by other children.

Design choices, made on purpose:

- **Nothing is saved or sent.** No name, no answers, no progress. Reloading the page clears everything.
- **No sound**, so it can be used quietly.
- **"Leave quickly" button** on every screen switches straight to the practice app, and the Back button does not return.
- **"Get help" button** on every screen lists the helplines as tap-to-call links.
- **No wrong answers.** A less safe choice gets a kind explanation and another try. Nothing tells a child to fight back,
  confront an adult or keep a hurtful secret.
- A page for adults explains how to respond when a child tells them something.

Helplines used (checked December 2026; they live in one place, `HELP` in `safe/js/content.js`): Childline 1387,
Social Help Centre 1300, police 191, ambulance 1669.

**Before giving this to children:** the content was written with care but has not been reviewed by a child-protection
specialist or a Thai teacher. Please have it reviewed first, for example by Childline Thailand or a school counsellor.

## ร่างกายของหนู (My Body Is Mine)

A fourth, separate game in the `body/` folder. Open `body/index.html`. It teaches body safety, so that a child can
recognise unsafe touch and sexual abuse and knows how to get help. It runs on the Brave to Tell engine
(`safe/js/app.js`) and supplies only its own stories in `body/js/content.js`.

1. **My body belongs to me** – you may say no to any touch; private parts are those a swimsuit covers, and the mouth;
   safe care from a parent, doctor or nurse is never a secret.
2. **Which touches are safe?** – safe, unsafe and confusing touch; "it is only a game"; being shown pictures; the body's
   warning signs; the person is usually someone the child knows.
3. **No, Go, Tell** – practising a loud "no", leaving, telling; freezing is normal; requests for pictures online.
4. **Secrets, gifts and threats** – surprises versus secrets; bribes and "nobody will believe you"; it is never the
   child's fault, and it is never too late to tell.
5. **Tell and get help** – the helping hand of five adults, how to begin, telling again, helping a friend, the helplines.

The same safeguards as Brave to Tell apply (nothing saved, no sound, "Leave quickly" and "Get help" on every screen,
no wrong answers), plus two of its own:

- **Nothing is shown or described.** No scene draws a child with a person who is a risk, and every story stops at the
  moment of choice. The tests enforce this.
- **Classroom-level words only**, with no frightening detail.

It follows widely used body-safety teaching (privates are private, your body belongs to you, no means no, talk about
secrets that upset you, speak up). **It has not been reviewed by a child-protection specialist or a Thai teacher, and
it should be before children use it.** This topic is best introduced by an adult the child trusts, not found alone.
