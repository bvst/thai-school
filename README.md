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
- "Listen" button reads words aloud where the device has a Thai or English voice.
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
npm test    # check every activity and level produces valid questions
npm run review   # rebuild review.html, a one-page checklist of all content for a teacher to check
```

- `js/data.js` – words, letters, sentences (add content here)
- `js/questions.js` – question generators and the list of activities and levels
- `js/i18n.js` – interface text in Thai and English
- `js/store.js` – pupils and results
- `js/app.js` – screens
- `sw.js` – offline cache (change `CACHE` when you publish a new version)
