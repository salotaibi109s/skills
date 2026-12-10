"""Sound for the Apple-style kit promo: original synth music (no samples, no licence) + SFX on every move.

    python3 audio.py        # writes audio.wav (60 s, 44.1 kHz stereo)

Music is 120 BPM (one bar = 2 s), so the scene cuts in build.py land on downbeats.
SFX come from reel/public/audio/kitpromo/sfx (rights-free, generated earlier).
"""
import subprocess
from pathlib import Path

import numpy as np

SR, DUR, BPM = 44100, 60.0, 120
BEAT = 60 / BPM
N = int(SR * DUR)
SFX = Path(__file__).resolve().parents[2] / "reel/public/audio/kitpromo/sfx"
rng = np.random.default_rng(7)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def tone(f, dur, kind="sine", detune=0.0):
    t = np.arange(int(SR * dur)) / SR
    if kind == "saw":
        out = sum(((t * f * (1 + d)) % 1.0) * 2 - 1 for d in (-detune, 0, detune)) / 3
    else:
        out = np.sin(2 * np.pi * f * t)
    return out


def env(n, a, r):
    e = np.ones(n)
    na, nr = int(SR * a), int(SR * r)
    e[:na] = np.linspace(0, 1, na) if na else 1
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return y


mus = np.zeros(N)


def add(buf, t0, sig, g=1.0):
    i = int(t0 * SR)
    if i >= len(buf):
        return
    sig = sig[: len(buf) - i]
    buf[i:i + len(sig)] += g * sig


# chords per bar (2 s): Am9 – Fmaj7 – C(add9) – G6, voiced low-mid
CH = [[57, 60, 64, 67, 71], [53, 57, 60, 64, 69], [48, 55, 60, 62, 64], [55, 59, 62, 64, 67]]
ROOT = [45, 41, 48, 43]

sections = {  # (start, end): layers
    "intro": (0, 12), "main1": (12, 34), "demo": (34, 42), "main2": (42, 52), "break": (52, 56), "end": (56, 60),
}

# pad (whole track, swells)
pad = np.zeros(N)
for bar in range(30):
    t0 = bar * 2.0
    notes = CH[bar % 4]
    seg = sum(tone(hz(m), 2.2, "saw", 0.004) for m in notes) / len(notes)
    seg = lowpass(seg * env(len(seg), 0.5, 0.6), 1400 if 12 <= t0 < 52 else 900)
    add(pad, t0, seg)
# sidechain-ish pump on the pad where the kick plays
pump = np.ones(N)
for b in np.arange(12, 52, BEAT):
    i = int(b * SR)
    n = int(0.35 * SR)
    pump[i:i + n] = np.minimum(pump[i:i + n], 0.35 + 0.65 * np.linspace(0, 1, n) ** 0.6)
mus += 0.22 * pad * pump

# kick: 4-on-the-floor in main sections
k = np.arange(int(0.4 * SR)) / SR
kick = np.sin(2 * np.pi * (45 * k + 90 * (1 - np.exp(-k * 30)) / 30)) * np.exp(-k * 9)
for lo, hi in ((12, 34), (36, 52), (56, 57)):
    for b in np.arange(lo, hi, BEAT):
        add(mus, b, kick, 0.55)

# hats: off-beats
hat = rng.standard_normal(int(0.06 * SR))
hat = (hat - lowpass(hat, 6000)) * np.exp(-np.arange(len(hat)) / SR * 70)
for lo, hi in ((12, 34), (42, 52)):
    for b in np.arange(lo + BEAT / 2, hi, BEAT):
        add(mus, b, hat, 0.12)

# sub bass: root on 8ths in main sections
for lo, hi in ((12, 34), (34, 42), (42, 52)):
    for b in np.arange(lo, hi, BEAT / 2):
        r = ROOT[int(b // 2) % 4]
        s = tone(hz(r - 12), BEAT / 2 * 0.9) * env(int(SR * BEAT / 2 * 0.9), 0.005, 0.05)
        add(mus, b, s, 0.20 if lo != 34 else 0.12)

# pluck arpeggio (16ths) from 4 s, brighter after the drop
arp_order = [0, 2, 4, 3, 1, 3, 4, 2]
for i, b in enumerate(np.arange(4, 56, BEAT / 2)):
    notes = CH[int(b // 2) % 4]
    m = notes[arp_order[i % 8] % len(notes)] + 12
    s = tone(hz(m), 0.35, "saw", 0.002)
    s = lowpass(s, 2600 if b >= 12 else 1600) * np.exp(-np.arange(len(s)) / SR * 11)
    add(mus, b, s, 0.10 if b >= 12 else 0.06)

# final chord at the logo
fin = sum(tone(hz(m), 4.0, "saw", 0.004) for m in CH[0] + [69, 76]) / 7
fin = lowpass(fin * env(len(fin), 0.02, 3.2), 1800)
add(mus, 56.0, fin, 0.35)

# master fade out
fade = np.ones(N)
fade[int(58.2 * SR):] = np.linspace(1, 0, N - int(58.2 * SR))
mus *= fade


# ---- SFX ------------------------------------------------------------------
def load(name, trim=None):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(SFX / f"{name}.mp3"), "-f", "f32le", "-ac", "1",
                          "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    if trim:
        x = x[: int(trim * SR)] * env(int(trim * SR), 0.0, 0.08)
    return x


cues = [(0.3, "swish", .35), (1.6, "whoosh", .55), (8.2, "swish", .35), (9.6, "whoosh", .6),
        (10.8, "riser", .7), (12.0, "impact", .9), (12.3, "sparkle", .45),
        (34.2, "swish", .35), (35.7, "pop", .5), (40.9, "ding", .5), (48.2, "swish", .3),
        (56.0, "impact", .7), (56.2, "sparkle", .4)]
cues += [(4.2 + 0.8 * i, "tick", .6) for i in range(4)]
for t in (18.2, 24.2, 28.2, 42.2):
    cues += [(t, "whoosh", .5), (t + 0.05, "pop", .35)]
cues += [(18.9 + 0.32 * i, "tick", .35) for i in range(4)]
cues += [(24.8 + 0.32 * i, "tick", .35) for i in range(3)]
cues += [(28.9 + 0.32 * i, "tick", .35) for i in range(3)]
cues += [(42.8 + 0.22 * i, "tick", .22) for i in range(8)]
cues += [(48.6 + 0.4 * i, "pop", .35) for i in range(3)]
cues += [(37.0 + 0.95 * i, "check", .5) for i in range(4)]
cues += [(52.2 + 0.7 * i, "thud", .6) for i in range(3)]

sfx = np.zeros(N)
cache = {}
for t, name, g in cues:
    cache.setdefault(name, load(name))
    add(sfx, t, cache[name], g)
add(sfx, 34.7, load("type", trim=0.95), 0.7)

mix = 0.8 * mus + 0.75 * sfx
mix /= max(1e-9, np.abs(mix).max()) / 0.89
st = np.stack([mix, mix], axis=1)
pcm = (st * 32767).astype(np.int16)
import wave

with wave.open("audio.wav", "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("audio.wav", len(cues) + 1, "sfx cues")
