"""Sound for «قبل وبعد: الكابشن» (Tablet Sketch Explainer): Saudi female narration (ElevenLabs) + pencil on glass + a light nylon-guitar score.
Adapted from the ipad-sketch demo mix. Foley is driven by the page's events.json. One near-silence before the re-registration (S3).
Run from the library root:  .venv/bin/python <this>/mix.py
"""
import json, os, sys, subprocess
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
LIB = os.environ.get('LIB') or '/root/lemo-opuscar'
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit, click, whoosh, thump, ding

HERE = os.path.dirname(os.path.abspath(__file__))
FROM, TO = 0.0, 1e9
D = json.load(open(os.path.join(HERE, 'events.json')))
DUR = float(D['dur']); EV = D['ev']; N = int(round(DUR * SR)); FULL = DUR
tt = np.arange(N) / SR
rng = np.random.default_rng(7)
CU = json.load(open(os.path.join(HERE, 'voice', 'cues.json'))); VT = CU['VT']
VO = {'start': CU['start']}

# ---------------- pencil foley ----------------
def activity(kinds):
    a = np.zeros(N); pw = np.zeros(N)
    for e in EV:
        if e['type'] not in kinds: continue
        i0 = int(e['t'] * SR); i1 = min(N, int((e['t'] + max(e['d'], 0.035)) * SR))
        if i1 <= i0: continue
        n = i1 - i0; env = np.ones(n)
        r = min(n // 3, int(0.01 * SR))
        if r > 0: env[:r] = np.linspace(0, 1, r); env[-r:] = np.linspace(1, 0, r)
        a[i0:i1] += env; pw[i0:i1] += env * e.get('pan', 0)
    pan = np.where(a > 1e-6, pw / np.maximum(a, 1e-6), 0)
    level = 1 - np.exp(-a * 1.1)
    k = int(0.015 * SR); ker = np.ones(k) / k
    return np.convolve(level, ker, 'same'), np.convolve(pan, ker, 'same')


def tooth_noise(lo, hi, grain_hz, depth, seed):
    r = np.random.default_rng(seed)
    x = bp(r.standard_normal(N), lo, hi, 2)
    g = lp(np.abs(r.standard_normal(N)), grain_hz, 1); g = g / (np.percentile(g, 95) + 1e-9)
    return x * ((1 - depth) + depth * np.clip(g, 0, 2.5))


def hand(rate, seed, sharp=1.0):
    r = np.random.default_rng(seed)
    ph = np.cumsum(rate * (1 + 2.5 * lp(r.standard_normal(N), 3, 1)) / SR) * 2 * np.pi
    return (0.5 + 0.5 * np.abs(np.sin(ph))) ** sharp


def pan_st(x, pan):
    th = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(th), x * np.sin(th)], 1)


fol = np.zeros((N, 2))
lv, pn = activity(['pencil']); fol += pan_st(tooth_noise(700, 4200, 380, 0.9, 1) * hand(5, 2) * lv, pn * 0.55) * 0.28
lv, pn = activity(['light']); fol += pan_st(tooth_noise(1400, 5200, 500, 0.9, 3) * hand(7, 4) * lv, pn * 0.55) * 0.11
lv, pn = activity(['write']); fol += pan_st(tooth_noise(900, 4800, 450, 0.92, 5) * hand(10, 6, 1.6) * lv, pn * 0.55) * 0.27
lv, pn = activity(['color']); fol += pan_st(tooth_noise(320, 2600, 220, 0.75, 7) * hand(13, 8, 2.0) * lv, pn * 0.55) * 0.23
lv, pn = activity(['erase']); fol += pan_st(tooth_noise(250, 1800, 160, 0.7, 9) * hand(9, 10, 1.4) * lv, pn * 0.55) * 0.2
for e in EV:
    t, d, p = e['t'], e['d'], e.get('pan', 0)
    if e['type'] == 'tap':
        add(fol, hp(click(pitch=0.7 + rng.random() * 0.25, v=1.0), 1800) * 0.035, t, 1.0, p * 0.5)
    elif e['type'] in ('gesture', 'punch'):
        n = int(d * SR); x = lp(hp(rng.standard_normal(n), 150), 1300, 2)
        u = np.linspace(0, 1, n); env = np.sin(np.pi * u) ** 1.5
        g = np.stack([x * env, np.roll(x, 211) * env], 1) * (0.05 if e['type'] == 'gesture' else 0.08)
        i0 = int(t * SR); i1 = min(N, i0 + n); fol[i0:i1] += g[:i1 - i0]
        if e['type'] == 'punch': add(fol, thump(0.7, 70) * 0.12, t + d, 1.0, 0)
    elif e['type'] == 'done':
        add(fol, ding(0.6) * 0.05, t, 1.0, 0.1)
room = lp(rng.standard_normal(N), 420, 2) * 0.003
fol += np.stack([room, np.roll(room, 1013)], 1)

# ---------------- score: 96 bpm, D major, nylon guitar + upright bass + shaker + vibraphone ----------------
BEAT = 60 / 96; BAR = 4 * BEAT
CH = {'Dmaj7': ([50, 57, 61, 66], 38, 45), 'Bm7': ([47, 54, 57, 62], 35, 42), 'Gmaj7': ([55, 59, 62, 66], 31, 38),
      'A7sus': ([57, 62, 64, 67], 33, 40), 'Em7': ([52, 55, 59, 62], 40, 47), 'Dmaj9': ([54, 57, 61, 64], 38, 45)}
CHART = ['Dmaj7', 'Bm7', 'Gmaj7', 'A7sus'] * 5
QUIET = [(VT[3] - 0.25, VT[3] + 0.7)]            # the hush before «بعد»
quiet = lambda t: any(a <= t < b for a, b in QUIET)
ev = []
gpat = [[1, 3, 4, 6], [1, 3, 5, 6]]
for b, name in enumerate(CHART):
    t0 = b * BAR
    if t0 >= FULL - 1.5: break
    vo, root, fifth = CH[name]
    sparse = b < 2
    if not sparse:
        for beat, pp in ((0, root), (2, fifth)):
            t = t0 + beat * BEAT
            if not quiet(t) and t < FULL - 2: ev.append((t, 'jazz_bass', pp, BEAT * 1.6, 0.55, -0.05, 0.95))
    for k in gpat[b % 2]:
        t = t0 + k / 2 * BEAT
        if t < 0.4 or quiet(t) or t >= FULL - 2 or (sparse and k not in (1, 4)): continue
        for j, pp in enumerate(vo): ev.append((t + j * 0.011, 'guitar_nylon', pp, 0.32, 0.32 + 0.06 * (k % 2), -0.18 + j * 0.06, 0.62))
for T, chord, bass in [(VT[3] + 0.7, 'Gmaj7', 31), (VT[6] - 2.0, 'Dmaj9', 38)]:   # the mustard lands; the title arrives
    for j, pp in enumerate(CH[chord][0] + [CH[chord][0][1] + 12]): ev.append((T + j * 0.03, 'guitar_nylon', pp, 1.8, 0.48, -0.25 + j * 0.08, 0.7))
    ev.append((T, 'jazz_bass', bass, 1.6, 0.65, 0, 1.0))
for i in range(int(FULL / (BEAT / 2))):
    t = i * BEAT / 2
    if t < 2 * BAR or quiet(t) or t > FULL - 2: continue
    ev.append((t, 'world_perc', 'egg_shaker_soft', 0.2, 0.18 + 0.1 * (i % 2), 0.3, 0.45))
for t, pp, v in [(VT[1], 74, 0.3), (VT[2], 76, 0.3), (VT[3] + 0.7, 81, 0.4), (VT[3] + 0.72, 78, 0.32), (VT[4], 79, 0.3), (VT[5] + 1.2, 78, 0.4), (VT[5] + 1.22, 81, 0.34)]:
    ev.append((t, 'vibraphone', pp, 1.4, v, 0.25, 0.55))
S.seed(11)
music = S.render(ev, dur=FULL + 2.5, master=False)
music = S.room(music, size=0.3, mix=0.16)[:N]
if len(music) < N: music = np.vstack([music, np.zeros((N - len(music), 2))])
music *= np.clip((FULL - tt) / 1.6, 0, 1)[:, None] ** 1.3

# ---------------- narration ----------------
voice = np.zeros((N, 2)); speak = np.zeros(N)
for vid, st in VO['start'].items():
    x, sr = sf.read(os.path.join(HERE, 'voice', vid + '.wav'))  # converted from the ElevenLabs mp3 by build.sh
    if x.ndim > 1: x = x.mean(1)
    x = resample_poly(x, SR, sr)
    x = hp(x, 80)
    x = compress(x / (np.abs(x).max() + 1e-9) * 0.6, thr=0.18, ratio=3.0)
    s = int(round((st - FROM) * SR))
    if s >= N or s + len(x) <= 0: continue
    a, b = max(0, s), min(N, s + len(x))
    voice[a:b] += np.stack([x[a - s:b - s]] * 2, 1)
    speak[max(0, s - int(0.15 * SR)):min(N, s + len(x) + int(0.25 * SR))] = 1
k = int(0.12 * SR); speak = np.convolve(speak, np.ones(k) / k, 'same')
# music gives way while someone speaks: a dip in 300 Hz-4 kHz and a general duck
mid = np.stack([bp(music[:, c], 300, 4000, 2) for c in (0, 1)], 1)
music = music - mid * (0.55 * speak)[:, None]
music *= (1 - 0.45 * speak)[:, None]
rms = lambda x, m: np.sqrt(np.mean(x[m] ** 2) + 1e-12)
on = speak > 0.5
vg = 10 ** (10 / 20) * rms(music.mean(1), on) / rms(voice.mean(1), voice.mean(1) != 0)
voice *= vg
fol_duck = (1 - 0.6 * speak)[:, None]
fol = np.stack([lp(fol[:, 0], 3000, 2), lp(fol[:, 1], 3000, 2)], 1)   # softer: no scratchy highs
mix = voice + music + fol * fol_duck * 0.22

mix = np.stack([compress(mix[:, 0], thr=0.35, ratio=2.2), compress(mix[:, 1], thr=0.35, ratio=2.2)], 1)
if TO < FULL:
    f = np.clip((DUR - tt) / 0.35, 0, 1) ** 1.5; mix *= f[:, None]
mix = np.stack([limit(mix[:, 0]), limit(mix[:, 1])], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print('mix', mix.shape, 'peak', round(float(np.abs(mix).max()), 3), '| voice vs music (speaking) dB', round(db(voice.mean(1)[on]) - db(music.mean(1)[on]), 1))
cr = S.credits(['guitar_nylon', 'jazz_bass', 'world_perc', 'vibraphone'])
open(os.path.join(HERE, 'out', 'instruments.txt'), 'w').write('\n'.join(cr) if isinstance(cr, list) else str(cr))
