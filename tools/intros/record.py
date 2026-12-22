"""Record the voices for the cartoon intros, and note when each line starts and ends.

Setup (once, outside this repository):
    python3 -m venv voices && voices/bin/pip install sherpa-onnx numpy
    Download and unpack two models from https://github.com/k2-fsa/sherpa-onnx/releases
    - the voices, under tts-models: sherpa-onnx-supertonic-tts-int8-2026-03-06.tar.bz2
    - a listener, under asr-models: sherpa-onnx-whisper-base.en.tar.bz2

Every reading comes out a little different. So each line is read several times, the listener writes down
what it hears, and the reading that is closest to the script is kept.

Run from the repository root (needs ffmpeg and Node 22.18 or newer):
    voices/bin/python tools/intros/record.py path/to/voices path/to/listener [A1 A2 ...]
"""

import difflib
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import sherpa_onnx

# Voice number and speed. The Guide is warm and unhurried, and the Assistant is quick and lively.
VOICES = {"guide": (4, 1.0), "assistant": (5, 1.06)}
STEPS = 24  # more steps give a smoother voice
TAKES = 6  # readings of a line before settling for the closest one
# The listener writes some numbers as digits. These bring them back to the words of the script.
SPOKEN = {"50%": "fifty percent", "50": "fifty", "70": "seventy", "86": "eighty-six", "100": "a hundred"}
LINE_GAP = 0.35  # seconds of quiet between lines
SCENE_GAP = 0.8  # and between scenes
LIMIT = 59.0  # every intro must stay under a minute
MOUTH_RATE = 25  # mouth shapes per second
TIMINGS = Path("content/intro-timings.json")
OUT = Path("public/intros")


def load(folder):
    f = {p.name.split(".")[0]: str(p) for p in Path(folder).iterdir()}
    model = sherpa_onnx.OfflineTtsSupertonicModelConfig(
        duration_predictor=f["duration_predictor"], text_encoder=f["text_encoder"],
        vector_estimator=f["vector_estimator"], vocoder=f["vocoder"], tts_json=f["tts"],
        unicode_indexer=f["unicode_indexer"], voice_style=f["voice"],
    )
    return sherpa_onnx.OfflineTts(
        sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(supertonic=model, num_threads=4))
    )


def load_listener(folder):
    f = Path(folder)
    return sherpa_onnx.OfflineRecognizer.from_whisper(
        encoder=str(next(f.glob("*encoder.int8.onnx"))), decoder=str(next(f.glob("*decoder.int8.onnx"))),
        tokens=str(next(f.glob("*tokens.txt"))), num_threads=4,
    )


def closeness(listener, audio, rate, text):
    """How much of the script the listener heard, from 0 to 1."""
    stream = listener.create_stream()
    stream.accept_waveform(rate, audio)
    listener.decode_stream(stream)
    words = stream.result.text
    for digits, spoken in SPOKEN.items():
        words = re.sub(rf"(?<!\d){digits}(?!\d)", spoken, words)
    script, heard = (re.sub(r"[^a-z0-9]", "", t.lower()) for t in (text, words))
    return difflib.SequenceMatcher(None, script, heard, autojunk=False).ratio(), stream.result.text


def best_take(tts, listener, who, text):
    best = (-1.0, "", None, 0)
    for _ in range(TAKES):
        audio, rate = speak(tts, who, text)
        score, heard = closeness(listener, audio, rate, text)
        if score > best[0]:
            best = (score, heard, audio, rate)
        if score > 0.995:
            break
    if best[0] <= 0.995:
        print(f"  Listen to this one ({best[0]:.2f}): {text}\n    heard: {best[1]}")
    return best[2], best[3]


def speak(tts, who, text):
    config = sherpa_onnx.GenerationConfig()
    config.sid, config.speed = VOICES[who]
    config.num_steps = STEPS
    config.extra = {"lang": "en"}
    out = tts.generate(text, config)
    audio = np.array(out.samples, dtype=np.float32)
    # Trim silence at both ends, so the gaps above are the real gaps. Then match loudness by one plain gain.
    loud = np.flatnonzero(np.abs(audio) > 0.01)
    pad = int(0.05 * out.sample_rate)
    audio = audio[max(0, loud[0] - pad) : loud[-1] + pad]
    fade = np.linspace(0, 1, pad // 2, dtype=np.float32)
    audio[: len(fade)] *= fade
    audio[-len(fade) :] *= fade[::-1]
    voiced = audio[np.abs(audio) > 0.02]
    audio *= min(0.13 / np.sqrt(np.mean(voiced**2)), 0.89 / np.abs(audio).max())
    return audio, out.sample_rate


def mouth(audio, rate):
    """How open the mouth is, as one digit from 0 to 9 for each moment."""
    size = rate // MOUTH_RATE
    level = np.array([np.sqrt(np.mean(audio[i : i + size] ** 2)) for i in range(0, len(audio), size)])
    return "".join(str(int(d)) for d in np.clip(level / np.percentile(level, 92) * 9, 0, 9))


def record(tts, listener, intro):
    pieces, lines, clock = [], [], 0.0
    for scene in intro["scenes"]:
        for i, line in enumerate(scene["lines"]):
            audio, rate = best_take(tts, listener, line["who"], line["text"])
            gap = SCENE_GAP if i == len(scene["lines"]) - 1 else LINE_GAP
            length = len(audio) / rate
            lines.append({"text": line["text"], "start": round(clock, 2), "end": round(clock + length, 2), "mouth": mouth(audio, rate)})
            pieces += [audio, np.zeros(int(gap * rate), dtype=np.float32)]
            clock += length + gap
    if clock > LIMIT:
        sys.exit(f"{intro['lesson']} lasts {clock:.1f} s. Shorten its words to stay under {LIMIT:.0f} s.")

    target = OUT / f"{intro['lesson'].lower()}.mp3"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-", "-b:a", "64k", str(target)],
        input=np.concatenate(pieces).tobytes(), check=True,
    )
    print(f"{intro['lesson']}: {clock:.1f} s, {target.stat().st_size // 1000} kB")
    return {"seconds": round(clock, 2), "lines": lines}


def main():
    voices, ears, *wanted = sys.argv[1:]
    script = "import('./content/intros.ts').then(m => console.log(JSON.stringify(m.intros)))"
    intros = json.loads(subprocess.run(["node", "-e", script], check=True, capture_output=True, text=True).stdout)
    timings = json.loads(TIMINGS.read_text()) if TIMINGS.exists() else {}
    OUT.mkdir(parents=True, exist_ok=True)
    tts, listener = load(voices), load_listener(ears)
    for intro in intros:
        if not wanted or intro["lesson"] in wanted:
            timings[intro["lesson"]] = record(tts, listener, intro)
    TIMINGS.write_text(json.dumps(timings, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
