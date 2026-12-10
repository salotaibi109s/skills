"""Light, bright music bed for the kit promo — synthesized from scratch (no samples, no licence needed).

    python3 music2.py [seconds]     # writes music2.wav

C major, I–V–vi–IV (C G Am F), 112 BPM: FM bell plucks, warm pad, soft kick, claps, shaker, sub bass,
with a small convolution reverb so it sounds open and alive rather than dry.
"""
import sys
import wave

import numpy as np

SR = 44100
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 75.0
BPM = 112
BEAT = 60 / BPM
BAR = 4 * BEAT
N = int(SR * DUR)
rng = np.random.default_rng(3)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def t_(d):
    return np.arange(int(SR * d)) / SR


def add(buf, t0, sig, g=1.0):
    i = int(t0 * SR)
    if i >= len(buf):
        return
    sig = sig[: len(buf) - i]
    buf[i:i + len(sig)] += g * sig


def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    from scipy.signal import lfilter  # noqa: E402
    return lfilter([1 - a], [1, -a], x)


def reverb(x, secs=1.6, mix=0.28):
    ir = rng.standard_normal(int(SR * secs)) * np.exp(-np.arange(int(SR * secs)) / SR * 4.2)
    ir = lp(ir, 5000)
    ir /= np.abs(ir).sum() / 6
    from scipy.signal import fftconvolve
    wet = fftconvolve(x, ir)[: len(x)]
    return (1 - mix) * x + mix * wet


CH = [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]]
ROOT = [36, 43, 45, 41]

bells, pad, drums, bass = (np.zeros(N) for _ in range(4))


def bell(m, d=0.9):
    t = t_(d)
    mod = np.sin(2 * np.pi * hz(m) * 3.5 * t) * 2.2 * np.exp(-t * 7)
    return np.sin(2 * np.pi * hz(m) * t + mod) * np.exp(-t * 5.5)


# arrangement
def section(t):
    if t < 8 * BEAT * 2:      # ~8.6 s intro
        return "intro"
    if 50 <= t < 54.3:
        return "break"
    return "full"


nbars = int(DUR / BAR) + 1
pattern = [0, 2, 1, 3, 2, 1, 3, 2]  # chord-tone order for the 8th-note arp
for b in range(nbars):
    t0 = b * BAR
    ch = CH[b % 4]
    # pad
    seg = sum(np.sin(2 * np.pi * hz(m) * t_(BAR + 0.4) + 0.3 * np.sin(2 * np.pi * 0.25 * t_(BAR + 0.4)))
              + 0.4 * np.sin(2 * np.pi * hz(m + 12) * t_(BAR + 0.4)) for m in ch) / 6
    e = np.minimum(1, t_(BAR + 0.4) / 0.35) * np.minimum(1, (BAR + 0.4 - t_(BAR + 0.4)) / 0.4)
    add(pad, t0, seg * e)
    for k in range(8):
        tt = t0 + k * BEAT / 2
        s = section(tt)
        if tt >= DUR:
            break
        m = ch[pattern[k] % 4] + 12
        g = 0.55 if s == "full" else 0.35
        if s == "break" and k % 2:
            continue
        add(bells, tt, bell(m), g)
        # bass pulses on 8ths in full sections
        if s == "full":
            add(bass, tt, np.sin(2 * np.pi * hz(ROOT[b % 4]) * t_(BEAT / 2 * 0.85))
                * np.exp(-t_(BEAT / 2 * 0.85) * 3), 0.5)
    # drums
    for k in range(4):
        tt = t0 + k * BEAT
        if tt >= DUR or section(tt) != "full":
            continue
        if k in (0, 2):
            kt = t_(0.35)
            add(drums, tt, np.sin(2 * np.pi * (50 * kt + 70 * (1 - np.exp(-kt * 35)) / 35)) * np.exp(-kt * 10), 0.8)
        else:
            n = rng.standard_normal(int(0.25 * SR))
            clap = (n - lp(n, 900)) * np.exp(-t_(0.25) * 18)
            for off in (0, 0.011, 0.023):
                add(drums, tt + off, clap, 0.22)
    for k in range(16):
        tt = t0 + k * BEAT / 4
        if tt >= DUR or section(tt) != "full":
            continue
        n = rng.standard_normal(int(0.05 * SR))
        sh = (n - lp(n, 7000)) * np.exp(-t_(0.05) * 60)
        add(drums, tt, sh, 0.05 if k % 2 else 0.08)

# final chord
fin = sum(bell(m, 3.5) for m in [60, 64, 67, 72, 76]) / 3
add(bells, DUR - 4.2, fin, 0.7)

mix = 0.5 * reverb(bells, 1.8, 0.35) + 0.16 * lp(pad, 2200) + 0.55 * reverb(drums, 0.9, 0.18) + 0.45 * lp(bass, 400)
# gentle fade in/out
mix[: int(SR * 0.8)] *= np.linspace(0, 1, int(SR * 0.8))
mix[-int(SR * 2.5):] *= np.linspace(1, 0, int(SR * 2.5))
mix /= np.abs(mix).max() / 0.9
pcm = (np.stack([mix, mix], 1) * 32767).astype(np.int16)
with wave.open("music2.wav", "wb") as w:
    w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR), w.writeframes(pcm.tobytes())
print("music2.wav", DUR, "s")
