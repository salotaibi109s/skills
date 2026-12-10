"""Balanced mix for the kit promo: Mansour's voiceover on top, light music bed, SFX on every move.

    python3 music2.py 74 && python3 audio2.py      # writes audio3.wav

Balance (owner's note 2026-12-10: voice, music and SFX must sit together):
  - voice is the anchor (levelled per line to the same loudness);
  - music sits ~16 dB under the voice while he speaks and rises to ~10 dB under in the gaps
    (smooth side-chain: 60 ms attack, 450 ms release);
  - SFX sit ~8 dB under the voice, ducked a further 4 dB while he speaks, so they punctuate without masking words;
  - the final mix is loudness-normalised with ffmpeg loudnorm to -14 LUFS, true peak -1 dBTP (TikTok/Shorts level).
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
import sys
MUSIC = sys.argv[1] if len(sys.argv) > 1 else "music2.wav"


def load(path, trim=None):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    if trim:
        n = int(trim * SR)
        x = x[:n] * np.r_[np.ones(n - int(0.08 * SR)), np.linspace(1, 0, int(0.08 * SR))]
    return x


def add(buf, t0, sig, g=1.0):
    i = int(t0 * SR)
    sig = sig[: max(0, len(buf) - i)]
    buf[i:i + len(sig)] += g * sig


def rms(x):
    x = x[np.abs(x) > 1e-4]
    return np.sqrt(np.mean(x ** 2)) if len(x) else 1e-9


def db(v):
    return 10 ** (v / 20)


# ---- voice: each line levelled to the same RMS -------------------------------
vo = np.zeros(N)
for s in TL["scenes"]:
    x = load(REEL / f"public/audio/kitapple/vo/{s['id']}.mp3")
    add(vo, (s["from"] + s["voFrom"]) / 30, x * (0.12 / rms(x)))
V = 0.12  # voice reference RMS

# speech activity envelope (0..1), smoothed: fast attack, slow release
win = int(0.03 * SR)
lev = np.sqrt(np.convolve(vo ** 2, np.ones(win) / win, mode="same"))
act = np.clip(lev / (V * 0.35), 0, 1)
env = np.empty_like(act)
a_att, a_rel = np.exp(-1 / (0.06 * SR)), np.exp(-1 / (0.45 * SR))
acc = 0.0
for i, v in enumerate(act):
    acc = (a_att if v > acc else a_rel) * acc + (1 - (a_att if v > acc else a_rel)) * v
    env[i] = acc

# ---- music bed ------------------------------------------------------------
mus = load(HERE / MUSIC)[:N]
mus = np.pad(mus, (0, N - len(mus)))
mus *= V / rms(mus)
mus_gain = db(-10) + (db(-16) - db(-10)) * env
mus *= mus_gain

# ---- SFX -------------------------------------------------------------------
fx = np.zeros(N)
cache = {}
for t, name, g in cues["cues"]:
    if name not in cache:
        x = load(REEL / f"public/audio/kitapple/sfx/{name}.mp3", trim=0.75 if name == "type" else None)
        cache[name] = x / max(1e-9, np.abs(x).max())  # peak-normalise every effect, then use the cue gain
    add(fx, t, cache[name], g)
fx *= (V * 2.6) * db(-8)  # cue gain 1.0 ≈ 8 dB under the voice's peaks
fx *= 1 - (1 - db(-4)) * env

mix = vo + mus + fx
mix /= np.abs(mix).max() / 0.95
pcm = (np.stack([mix, mix], 1) * 32767).astype(np.int16)
raw = HERE / "audio3-raw.wav"
with wave.open(str(raw), "wb") as w:
    w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR), w.writeframes(pcm.tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", "loudnorm=I=-14:TP=-1:LRA=9",
                "-ar", str(SR), str(HERE / "audio3.wav")], check=True)
raw.unlink()


def report(name, x):
    print(f"{name:6s} RMS {20 * np.log10(rms(x) + 1e-12):6.1f} dBFS (pre-normalisation)")


for n, x in (("voice", vo), ("music", mus), ("sfx", fx)):
    report(n, x)
print("audio3.wav", round(N / SR, 2), "s")
