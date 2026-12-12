#!/usr/bin/env python3
"""Records every word and sentence the app can say, so speech works offline.

English: Piper (open source, runs on this computer) with the en_US "libritts_r" voice (CC BY 4.0).
Thai:    Google Translate's free text-to-speech service, through the gTTS package (needs internet).

Setup:   pip install piper-tts gTTS      (ffmpeg and node must be installed)
         download en_US-libritts_r-medium.onnx and .onnx.json from huggingface.co/rhasspy/piper-voices
Run:     python tools/build-audio.py path/to/en_US-libritts_r-medium.onnx
Clips that already exist are kept, so after adding content only the new ones are recorded.
"""
import hashlib, json, os, re, subprocess, sys, tempfile, time, wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'audio')

def speech_list():
    # The lessons and the dance share clips: a number is recorded once.
    js = "console.log(JSON.stringify(require('./js/questions.js').allSpeech().concat(require('./js/dance.js').allSpeech())))"
    return json.loads(subprocess.check_output(['node', '-e', js], cwd=ROOT))

def to_mp3(src, dst):
    # Trim silence at both ends, leave a short lead-in, bring the peak to the same level, small mono MP3.
    probe = subprocess.run(['ffmpeg', '-i', src, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    peak = float(re.search(r'max_volume: (-?[\d.]+) dB', probe).group(1))
    trim = 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08'
    af = f'volume={-2.0 - peak:.1f}dB,{trim},areverse,{trim},areverse,adelay=60,apad=pad_dur=0.15'
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', af, '-ac', '1', '-ar', '24000',
                           '-codec:a', 'libmp3lame', '-b:a', '40k', dst])

def main():
    items = speech_list()
    voice = cfg = None
    manifest, made = {}, 0
    for it in items:
        lang, text, tts = it['lang'], it['text'], it['tts']
        name = hashlib.sha1((lang + '|v2|' + tts).encode('utf-8')).hexdigest()[:12] + '.mp3'
        rel = f'audio/{lang}/{name}'
        dst = os.path.join(ROOT, rel)
        manifest[lang + '|' + text] = rel
        if os.path.exists(dst):
            continue
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        with tempfile.TemporaryDirectory() as tmp:
            if lang == 'en':
                if voice is None:
                    from piper import PiperVoice, SynthesisConfig
                    voice = PiperVoice.load(sys.argv[1])
                    cfg = SynthesisConfig(length_scale=1.25)  # a little slower, for learners
                raw = os.path.join(tmp, 'a.wav')
                # The voice is only reliable on single words when they look like a sentence: "Egg."
                spoken = tts[0].upper() + tts[1:] + ('' if tts[-1] in '.?!' else '.')
                with wave.open(raw, 'wb') as w:
                    voice.synthesize_wav(spoken, w, syn_config=cfg)
            else:
                from gtts import gTTS
                raw = os.path.join(tmp, 'a.mp3')
                for attempt in range(4):
                    try:
                        gTTS(tts, lang='th').save(raw)
                        break
                    except Exception as e:  # the free service sometimes refuses; wait and retry
                        if attempt == 3:
                            raise
                        time.sleep(3 * (attempt + 1))
                time.sleep(0.4)
            to_mp3(raw, dst)
        made += 1
        print(f'{made:4d} {lang} {text}', flush=True)

    # Remove clips that are no longer used.
    keep = set(manifest.values())
    for lang in ('en', 'th'):
        d = os.path.join(OUT, lang)
        for f in os.listdir(d) if os.path.isdir(d) else []:
            if f'audio/{lang}/{f}' not in keep:
                os.remove(os.path.join(d, f))

    with open(os.path.join(ROOT, 'js', 'audio.js'), 'w', encoding='utf-8') as f:
        f.write('/* Made by tools/build-audio.py. Recorded voice clips: "language|text" -> file. */\n')
        f.write('(function (root) {\n  root.TS_AUDIO = ')
        f.write(json.dumps(manifest, ensure_ascii=False, indent=1, sort_keys=True).replace('\n', '\n  '))
        f.write(';\n  if (typeof module !== \'undefined\' && module.exports) module.exports = root.TS_AUDIO;\n')
        f.write('})(typeof self !== \'undefined\' ? self : globalThis);\n')
    print(f'{len(manifest)} clips listed, {made} recorded')

if __name__ == '__main__':
    main()
