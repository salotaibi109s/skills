"""Sound for «يوم في قناة يديرها Claude»: no voice — the calm bed the owner approved + an effect on every move.

    python3 audio.py      # writes audio.wav (loudness -14 LUFS, true peak -1 dBTP)
Music sits under the effects (~9 dB below their peaks), fades in over 0.6 s and out over the last 1.5 s.
"""
import json
import subprocess
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
REEL = HERE.parents[1] / "reel"
SR = 44100
cues = json.load(open(HERE / "cues.json"))
N = int(SR * cues["duration"])


def load(path, trim=None):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def rms(x):
    x = x[np.abs(x) > 1e-4]
    return np.sqrt(np.mean(x ** 2)) if len(x) else 1e-9


mus = load(REEL / "public/audio/kitapple/music/calm.mp3")[:N]
mus = np.pad(mus, (0, N - len(mus)))
mus *= 0.10 / rms(mus)
fade = np.ones(N)
fi, fo = int(0.6 * SR), int(1.5 * SR)
fade[:fi] = np.linspace(0, 1, fi)
fade[-fo:] = np.linspace(1, 0, fo)
mus *= fade

fx = np.zeros(N)
cache = {}
for t, name, g in cues["cues"]:
    if name not in cache:
        x = load(REEL / f"public/audio/kitapple/sfx/{name}.mp3")
        cache[name] = x / max(1e-9, np.abs(x).max())
    i = int(t * SR)
    s = cache[name][: max(0, N - i)]
    fx[i:i + len(s)] += g * s
fx *= 0.10 * 2.8 * 10 ** (1 / 20)

mix = mus + fx
mix /= np.abs(mix).max() / 0.95
pcm = (np.stack([mix, mix], 1) * 32767).astype(np.int16)
raw = HERE / "audio-raw.wav"
with wave.open(str(raw), "wb") as w:
    w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR), w.writeframes(pcm.tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", "loudnorm=I=-14:TP=-1:LRA=9", "-ar", str(SR),
                str(HERE / "audio.wav")], check=True)
raw.unlink()
print("audio.wav", round(N / SR, 2), "s")
