"""v2 sound: Nasser's voiceover + SFX on every move (no music, per the owner's note).

    python3 audio2.py      # writes audio2.wav from cues2.json + reel/public/audio/kitapple/vo
"""
import json
import subprocess
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
REEL = HERE.parents[1] / "reel"
SR = 44100
cues = json.load(open(HERE / "cues3.json"))
TL = json.load(open(REEL / "src/data/kitapple-timeline3.json"))
N = int(SR * cues["duration"])


def load(path, trim=None):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    if trim:
        n = int(trim * SR)
        x = x[:n] * np.r_[np.ones(n - int(0.08 * SR)), np.linspace(1, 0, int(0.08 * SR))]
    return x


def add(buf, t0, sig, g):
    i = int(t0 * SR)
    sig = sig[: max(0, len(buf) - i)]
    buf[i:i + len(sig)] += g * sig


vo, fx = np.zeros(N), np.zeros(N)
for s in TL["scenes"]:
    add(vo, (s["from"] + s["voFrom"]) / 30, load(REEL / f"public/audio/kitapple/vo/{s['id']}.mp3"), 1.0)
cache = {}
for t, name, g in cues["cues"]:
    if name not in cache:
        cache[name] = load(REEL / f"public/audio/kitapple/sfx/{name}.mp3", trim=0.75 if name == "type" else None)
    add(fx, t, cache[name], g)

# duck the SFX a little under the voice
envv = np.convolve(np.abs(vo), np.ones(2205) / 2205, mode="same")
duck = 1 - 0.45 * np.clip(envv / (envv.max() * 0.25), 0, 1)
mix = vo + 0.8 * fx * duck
mix /= np.abs(mix).max() / 0.89
pcm = (np.stack([mix, mix], 1) * 32767).astype(np.int16)
with wave.open(str(HERE / "audio3.wav"), "wb") as w:
    w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR), w.writeframes(pcm.tobytes())
print("audio3.wav", round(N / SR, 2), "s")
