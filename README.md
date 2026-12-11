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
- Many pupils can share one device: each picks their own name and picture.
- Thai / English interface switch on every screen.
- Recorded voices for every Thai and English word, letter and sentence (365 clips, 3 MB) ship with the app, so speech works offline.
- English is spoken automatically when a question appears, so pupils always hear the word. Grammar sentences are spoken after answering, because hearing them first would give the answer away. The speaker button in the top bar turns this off.
- All pictures are our own drawings (`js/symbols.js`), not the device's emoji, so they look the same on every phone and PC.
- Teacher page: stars and rounds per pupil, and a CSV download for spreadsheets.
- All progress stays in the browser on that device (`localStorage`). Nothing is sent anywhere.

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
- `js/i18n.js` – interface text in Thai and English
- `js/store.js` – pupils and results
- `js/app.js` – screens
- `sw.js` – offline cache (change `CACHE` when you publish a new version)

## Voices

After adding words or sentences, run `python tools/build-audio.py path/to/en_GB-cori-high.onnx` (setup is described at the
top of that file). It records only the clips that are missing.

- **English:** [Piper](https://github.com/OHF-Voice/piper1-gpl), a free open-source speech engine that runs on your own
  computer, with the British English voice "cori" (trained on the Hi-Fi Multi-Speaker English TTS Dataset, NVIDIA, CC BY 4.0).
- **Thai:** Google Translate's free text-to-speech service, through the [gTTS](https://github.com/pndurette/gTTS) package.
  This is an unofficial use of that service with no stated licence for the recordings. For wider distribution, replace the
  Thai clips with a teacher's own recordings or a voice with a clear licence: put MP3 files in `audio/th/` under the names
  listed in `js/audio.js`.

If a clip is missing, the app falls back to the device's own voice when it has one.
