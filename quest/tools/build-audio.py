#!/usr/bin/env python3
"""Records the English lines of the quest game (Anna the visitor and the right replies).

Uses Piper, a free open-source speech engine, with the en_US "libritts_r" voice (CC BY 4.0).
Setup: pip install piper-tts; ffmpeg and node installed; download en_US-libritts_r-medium.onnx
       and .onnx.json from huggingface.co/rhasspy/piper-voices
Run:   python quest/tools/build-audio.py path/to/en_US-libritts_r-medium.onnx
"""
import hashlib, json, os, re, subprocess, sys, tempfile, wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def to_mp3(src, dst):
    probe = subprocess.run(['ffmpeg', '-i', src, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    peak = float(re.search(r'max_volume: (-?[\d.]+) dB', probe).group(1))
    trim = 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08'
    af = f'volume={-2.0 - peak:.1f}dB,{trim},areverse,{trim},areverse,adelay=60,apad=pad_dur=0.15'
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', af, '-ac', '1', '-ar', '24000', '-codec:a', 'libmp3lame', '-b:a', '40k', dst])

def main():
    js = "console.log(JSON.stringify(require('./js/quests.js').allSpeech()))"
    lines = json.loads(subprocess.check_output(['node', '-e', js], cwd=ROOT))
    from piper import PiperVoice, SynthesisConfig
    voice = PiperVoice.load(sys.argv[1])
    cfg = SynthesisConfig(length_scale=1.25)  # a little slower, for learners
    os.makedirs(os.path.join(ROOT, 'audio'), exist_ok=True)
    manifest = {}
    for text in lines:
        rel = 'audio/' + hashlib.sha1(text.encode('utf-8')).hexdigest()[:12] + '.mp3'
        manifest[text] = rel
        dst = os.path.join(ROOT, rel)
        if os.path.exists(dst):
            continue
        with tempfile.TemporaryDirectory() as tmp:
            raw = os.path.join(tmp, 'a.wav')
            with wave.open(raw, 'wb') as w:
                voice.synthesize_wav(text, w, syn_config=cfg)
            to_mp3(raw, dst)
        print(text, flush=True)
    keep = set(manifest.values())
    for f in os.listdir(os.path.join(ROOT, 'audio')):
        if 'audio/' + f not in keep:
            os.remove(os.path.join(ROOT, 'audio', f))
    with open(os.path.join(ROOT, 'js', 'audio.js'), 'w', encoding='utf-8') as f:
        f.write('/* Made by tools/build-audio.py. Recorded English lines: text -> file. */\n(function (root) {\n  root.QG_AUDIO = ')
        f.write(json.dumps(manifest, ensure_ascii=False, indent=1, sort_keys=True).replace('\n', '\n  '))
        f.write(";\n  if (typeof module !== 'undefined' && module.exports) module.exports = root.QG_AUDIO;\n})(typeof self !== 'undefined' ? self : globalThis);\n")
    print(len(manifest), 'lines')

if __name__ == '__main__':
    main()
