"""Record the voices for the cartoon intros, and note when each line starts and ends.

Setup (once, outside this repository):
    python3 -m venv voices && voices/bin/pip install kokoro-onnx soundfile
    Download kokoro-v1.0.onnx and voices-v1.0.bin from
    https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0

Run from the repository root (needs ffmpeg and Node 22.18 or newer):
    voices/bin/python tools/intros/record.py kokoro-v1.0.onnx voices-v1.0.bin [A1 A2 ...]
"""

import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

VOICES = {"guide": ("af_heart", 1.0), "assistant": ("am_puck", 1.08)}
LINE_GAP = 0.28  # seconds of quiet between lines
SCENE_GAP = 0.6  # and between scenes
LIMIT = 59.0  # every intro must stay under a minute
TIMINGS = Path("content/intro-timings.json")
OUT = Path("public/intros")


def trim(audio, rate):
    """Remove silence at both ends, so the gaps above are the real gaps."""
    loud = np.flatnonzero(np.abs(audio) > 0.01)
    pad = int(0.04 * rate)
    return audio[max(0, loud[0] - pad) : loud[-1] + pad]


def record(kokoro, intro):
    pieces, lines, clock = [], [], 0.0
    for scene in intro["scenes"]:
        for i, line in enumerate(scene["lines"]):
            voice, speed = VOICES[line["who"]]
            audio, rate = kokoro.create(line["text"], voice=voice, speed=speed, lang="en-us")
            audio = trim(audio, rate)
            gap = SCENE_GAP if i == len(scene["lines"]) - 1 else LINE_GAP
            length = len(audio) / rate
            lines.append({"text": line["text"], "start": round(clock, 2), "end": round(clock + length, 2)})
            pieces += [audio, np.zeros(int(gap * rate), dtype=audio.dtype)]
            clock += length + gap
    if clock > LIMIT:
        sys.exit(f"{intro['lesson']} lasts {clock:.1f} s. Shorten its words to stay under {LIMIT:.0f} s.")

    with tempfile.NamedTemporaryFile(suffix=".wav") as wav:
        sf.write(wav.name, np.concatenate(pieces), rate)
        target = OUT / f"{intro['lesson'].lower()}.mp3"
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", wav.name, "-af", "loudnorm=I=-17:TP=-1.5",
             "-ar", "24000", "-ac", "1", "-b:a", "48k", str(target)],
            check=True,
        )
    print(f"{intro['lesson']}: {clock:.1f} s, {target.stat().st_size // 1000} kB")
    return {"seconds": round(clock, 2), "lines": lines}


def main():
    model, voices, *wanted = sys.argv[1:]
    script = "import('./content/intros.ts').then(m => console.log(JSON.stringify(m.intros)))"
    intros = json.loads(subprocess.run(["node", "-e", script], check=True, capture_output=True, text=True).stdout)
    timings = json.loads(TIMINGS.read_text()) if TIMINGS.exists() else {}
    OUT.mkdir(parents=True, exist_ok=True)
    kokoro = Kokoro(model, voices)
    for intro in intros:
        if not wanted or intro["lesson"] in wanted:
            timings[intro["lesson"]] = record(kokoro, intro)
    TIMINGS.write_text(json.dumps(timings, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
