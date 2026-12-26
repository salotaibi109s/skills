"""«خيط»: 2.5D parallax + motion layers for still keyframes.

usage: python3 parallax-fx.py <shot> <keyframe> <depth.npy> <out.mp4> [seconds]
Depth map: MiDaS small (near = 1). Camera moves warp the still by depth, then FX layers
(haze, particles, sparks, steam, caustics, flicker, twinkle, ripple, light sweep) are added.
"""
import sys, subprocess, numpy as np, cv2

W, H, FPS = 1920, 1080, 24
rng = np.random.default_rng(11)
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
U, V = XX / W, YY / H


# ---------- helpers ----------
def noise(seed, scale, w=W, h=H, oct=3):
    r = np.random.default_rng(seed); acc = np.zeros((h, w), np.float32)
    for o in range(oct):
        f = 2 ** o
        acc += cv2.resize(r.random((max(2, int(h / scale * f)), max(2, int(w / scale * f)))).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC) / f
    acc -= acc.min(); return acc / acc.max()

def scroll(n, dx, dy):
    return np.roll(np.roll(n, int(dy) % n.shape[0], 0), int(dx) % n.shape[1], 1)

def rect(x0, y0, x1, y1, soft=0.08):
    return (np.clip((U - x0) / soft, 0, 1) * np.clip((x1 - U) / soft, 0, 1) * np.clip((V - y0) / soft, 0, 1) * np.clip((y1 - V) / soft, 0, 1))

def radial(cx, cy, r):
    return np.exp(-(((U - cx) * 16 / 9) ** 2 + (V - cy) ** 2) / (r * r))

def screen(a, b):
    return 1 - (1 - a) * (1 - np.clip(b, 0, 1))

def col(c):
    return np.array(c, np.float32)


class Particles:
    def __init__(s, n, spawn, vel, life, color, bright, gravity=0.0, sigma=1.5, flick=0.0):
        s.spawn, s.vel, s.life, s.color, s.bright, s.g, s.sigma, s.flick = spawn, vel, life, col(color), bright, gravity, sigma, flick
        s.p = np.zeros((0, 6), np.float32); s.add(n, True)
    def add(s, n, pre=False):
        if n <= 0: return
        x, y = s.spawn(n); vx, vy = s.vel(n); life = rng.uniform(*s.life, n)
        age = rng.uniform(0, life) if pre else np.zeros(n)
        if pre: x, y = x + vx * age, y + vy * age + 0.5 * s.g * age ** 2
        s.p = np.vstack([s.p, np.stack([x, y, vx, vy, age, life], 1).astype(np.float32)])
    def step(s, dt, rate):
        p = s.p; p[:, 4] += dt; p[:, 3] += s.g * dt; p[:, 0] += p[:, 2] * dt; p[:, 1] += p[:, 3] * dt
        s.p = p[p[:, 4] < p[:, 5]]; s.add(rng.poisson(rate * dt))
    def render(s):
        acc = np.zeros((H, W), np.float32); p = s.p
        a = np.sin(np.pi * p[:, 4] / p[:, 5]) * s.bright
        if s.flick: a = a * (1 - s.flick + s.flick * rng.random(len(a)))
        xi, yi = p[:, 0].astype(int), p[:, 1].astype(int); ok = (xi >= 0) & (xi < W) & (yi >= 0) & (yi < H)
        np.add.at(acc, (yi[ok], xi[ok]), a[ok])
        sx, sy = (s.sigma, s.sigma) if np.isscalar(s.sigma) else s.sigma
        return (cv2.GaussianBlur(acc, (0, 0), sigmaX=sx, sigmaY=sy) * sx * sy * 6)[:, :, None] * s.color


# ---------- FX factories: each returns f(img, t, k) ----------
def haze(region, color=(1, .85, .65), op=0.25, speed=(40, 0), scale=280, seed=1):
    n = noise(seed, scale); m = region
    def f(img, t, k):
        return screen(img, (scroll(n, speed[0] * t, speed[1] * t) * m * op)[:, :, None] * col(color))
    return f

def motes(region_box, n=150, color=(1, .9, .7), bright=.6, drift=(15, -5), size=2.0, rate=40):
    x0, y0, x1, y1 = region_box
    P = Particles(n, lambda c: (rng.uniform(x0 * W, x1 * W, c), rng.uniform(y0 * H, y1 * H, c)),
                  lambda c: (rng.normal(drift[0], 6, c), rng.normal(drift[1], 5, c)), (2.5, 5), color, bright, sigma=size)
    def f(img, t, k):
        P.step(1 / FPS, rate); return screen(img, P.render())
    return f

def sparks(cx, cy, spread=40, n=250, rate=160, up=(-260, -110), bright=1.2):
    P = Particles(n, lambda c: (rng.normal(cx * W, spread, c), rng.normal(cy * H, spread * 0.3, c)),
                  lambda c: (rng.normal(0, 35, c), rng.uniform(*up, c)), (0.8, 2.2), (1, .55, .2), bright, gravity=40, sigma=1.3, flick=0.6)
    def f(img, t, k):
        P.step(1 / FPS, rate); return screen(img, P.render())
    return f

def flicker(cx, cy, r, amt=0.18, color=(1, .7, .4), seed=3):
    ph = np.random.default_rng(seed).uniform(0, 6.28, 4); m = radial(cx, cy, r)[:, :, None] * col(color)
    def f(img, t, k):
        v = sum(np.sin(t * w + p) for w, p in zip((7.1, 11.3, 17.9, 3.3), ph)) / 4
        return np.clip(img * (1 + amt * v * m) + amt * 0.4 * (v + 1) * m * 0.5, 0, 1)
    return f

def glow(cx, cy, r, color=(1, .8, .5), base=.2, pulse=.06, freq=2.0):
    m = radial(cx, cy, r)[:, :, None] * col(color)
    def f(img, t, k):
        return screen(img, m * (base + pulse * np.sin(t * freq)))
    return f

def steam(region, op=0.35, speed=60, scale=140, seed=5, color=(1, .97, .92)):
    n = noise(seed, scale, oct=2); n2 = noise(seed + 1, scale * 0.6, oct=2)
    def f(img, t, k):
        a = scroll(n, np.sin(t * .7) * 30, -speed * t); b = scroll(n2, -np.sin(t * .5) * 20, -speed * 1.4 * t)
        s = np.clip((a * 0.6 + b * 0.4) - 0.45, 0, 1) * 2.2
        return screen(img, (s * region * op)[:, :, None] * col(color))
    return f

def caustics(region, op=0.25, speed=1.0, color=(.8, 1, .95), scale=90, seed=7):
    n1, n2 = noise(seed, scale, oct=2), noise(seed + 9, scale * 1.3, oct=2)
    def f(img, t, k):
        a = scroll(n1, 30 * t * speed, 18 * t * speed); b = scroll(n2, -22 * t * speed, 26 * t * speed)
        c = cv2.GaussianBlur(np.clip(1 - np.abs(a - b) * 7, 0, 1) ** 3, (0, 0), 2.2)
        lum = cv2.GaussianBlur(img.mean(2), (0, 0), 8)
        return screen(img, (c * region * op * 0.45 * (0.35 + lum))[:, :, None] * col(color))
    return f

def ripple(region, amp=6, freq=0.035, speed=2.0):
    def f(img, t, k):
        dx = amp * np.sin(YY * freq + t * speed) * np.sin(XX * freq * 0.7 + t * speed * 0.6) * region
        dy = amp * np.cos(XX * freq + t * speed * 1.2) * region
        return cv2.remap(img, XX + dx, YY + dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    return f

def wave_warp(region, amp=10, freq=0.012, speed=3.0):
    def f(img, t, k):
        dx = amp * np.sin(YY * freq * 1.5 + t * speed) * region
        dy = amp * 0.4 * np.sin(XX * freq + t * speed * 0.8) * region
        return cv2.remap(img, XX + dx, YY + dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    return f

def twinkle(region, thr=0.55, amt=0.6, seed=9):
    ph = np.random.default_rng(seed).uniform(0, 6.28, (H, W)).astype(np.float32)
    def f(img, t, k):
        lum = img.mean(2); m = (np.clip((lum - thr) / (1 - thr), 0, 1) * region)[:, :, None]
        tw = (0.5 + 0.5 * np.sin(t * 5 + ph))[:, :, None]
        return np.clip(img * (1 - m * amt * (1 - tw)), 0, 1)
    return f

def sweep(color=(1, .85, .6), op=0.22, width=0.18, angle=0.35, x0=-0.3, x1=1.3):
    def f(img, t, k):
        c = x0 + (x1 - x0) * k; d = (U + V * angle) - c
        return screen(img, (np.exp(-(d / width) ** 2) * op)[:, :, None] * col(color))
    return f

def shadows(region, amt=0.25, speed=(25, 8), scale=60, seed=13):
    n = noise(seed, scale, oct=2)
    def f(img, t, k):
        s = scroll(n, speed[0] * np.sin(t * 0.8) * 3, speed[1] * np.sin(t * 0.6) * 3)
        return img * (1 - (np.clip(s - 0.5, 0, 1) * 2 * region * amt)[:, :, None])
    return f

def streaks(y, x0, x1, n=60, speed=(500, 900), color=(1, .9, .75), bright=1.0, dy=0.0, rate=30, sig=(14, 1.2)):
    P = Particles(n, lambda c: (rng.uniform(x0 * W, x1 * W, c), rng.normal(y * H, 8, c)),
                  lambda c: (rng.uniform(*speed, c), np.full(c, dy)), (0.5, 1.5), color, bright, sigma=sig)
    def f(img, t, k):
        P.step(1 / FPS, rate); return screen(img, P.render())
    return f

def trail_pulse(p0, p1, color=(1, .25, .15), op=0.6, width=0.012, speed=0.5):
    (ax, ay), (bx, by) = p0, p1
    vx, vy = bx - ax, (by - ay) * 9 / 16; L2 = vx * vx + vy * vy
    s = np.clip(((U - ax) * vx + (V - ay) * 9 / 16 * vy) / L2, 0, 1)
    d = np.sqrt((U - (ax + s * vx)) ** 2 + ((V - ay) * 9 / 16 - s * vy) ** 2)
    line = np.exp(-(d / width) ** 2)
    def f(img, t, k):
        ph = (s * 4 - t * speed * 4) % 1.0
        pulse = np.exp(-((ph - 0.5) / 0.12) ** 2)
        return screen(img, (line * pulse * op)[:, :, None] * col(color))
    return f

def sand(cy0, cy1, op=0.35, speed=380):
    n = noise(21, 90)
    def f(img, t, k):
        s = cv2.GaussianBlur(scroll(n, speed * t, 0), (0, 0), sigmaX=22, sigmaY=2)
        m = rect(-1, cy0, 2, cy1, 0.1)
        return screen(img, (np.clip(s - 0.48, 0, 1) * m * op * 2)[:, :, None] * col((1, .85, .62)))
    return f

def fade_light(a=0.0, b=0.0):
    def f(img, t, k):
        return np.clip(img * (1 + a + (b - a) * k), 0, 1)
    return f


CUR = {"d": None}

def relight(amt=0.22, a0=-0.6, a1=0.6, elev=0.55, color=(1, .9, .75), soft=3.0):
    """Normal mapping from the depth map: a light that sweeps from angle a0 to a1."""
    def f(img, t, k):
        d = CUR["d"]
        if d is None: return img
        dd = cv2.GaussianBlur(d, (0, 0), soft)
        gx = cv2.Sobel(dd, cv2.CV_32F, 1, 0, ksize=3) * 60; gy = cv2.Sobel(dd, cv2.CV_32F, 0, 1, ksize=3) * 60
        n = np.dstack([-gx, -gy, np.ones_like(gx)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
        a = a0 + (a1 - a0) * k; L = np.array([np.cos(a) * (1 - elev), -0.25, elev], np.float32); L /= np.linalg.norm(L)
        s = (n @ L) - L[2]
        return np.clip(img * (1 + amt * s[:, :, None] * col(color)), 0, 1)
    return f

def bloom(thr=0.72, amt=0.55, radius=28, color=(1, .85, .65)):
    """Emissive + bloom: bright pixels bleed light around them."""
    def f(img, t, k):
        b = np.clip((img.max(2) - thr) / (1 - thr), 0, 1)
        b = cv2.GaussianBlur(b, (0, 0), radius) + cv2.GaussianBlur(b, (0, 0), radius / 4) * 0.5
        return screen(img, (b * amt)[:, :, None] * col(color))
    return f

def sky_grade(y1=0.45, c0=(1, .7, .4), c1=(.5, .6, 1), op=0.12):
    """Golden hour sky: a warm-to-cool gradient that drifts across the sky."""
    def f(img, t, k):
        m = np.clip(1 - V / y1, 0, 1) ** 1.5
        g = np.clip(U + 0.25 * k, 0, 1)[:, :, None]
        c = col(c0) * (1 - g) + col(c1) * g
        return screen(img, (m * op)[:, :, None] * c)
    return f


# ---------- camera ----------
def ease(k):
    return k * k * (3 - 2 * k) * 0.35 + k * 0.65

def render(shot, src, depth, out, dur=None):
    R = RECIPES[shot]; dur = dur or R.get("dur", 5.6); n = int(round(dur * FPS))
    im = cv2.imread(src, cv2.IMREAD_COLOR)[:, :, ::-1]
    im = cv2.resize(im, (W, H), interpolation=cv2.INTER_LANCZOS4).astype(np.float32) / 255
    d = cv2.resize(np.load(depth).astype(np.float32), (W, H))
    d = cv2.GaussianBlur(d, (0, 0), 12)
    fx = [f() for f in R.get("fx", [])]
    z0, z1 = R.get("z", (1.05, 1.12)); (px0, py0), (px1, py1) = R.get("pan", ((0, 0), (0, 0)))
    dolly = R.get("dolly", 0.04); par = R.get("par", 0.0); fx_c = R.get("c", (0.5, 0.5))
    vig = (1 - 0.42 * ((((XX - W / 2) / (W / 2)) ** 2 + ((YY - H / 2) / (H / 2)) ** 2) / 2) ** 1.1)[:, :, None]
    pw = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    cx, cy = fx_c
    for i in range(n):
        k = i / max(1, n - 1); e = ease(k); t = i / FPS
        z = z0 + (z1 - z0) * e
        zd = z * (1 + dolly * e * (d - 0.5) * 2)         # near pixels grow faster (dolly in)
        px = (px0 + (px1 - px0) * e) * W; py = (py0 + (py1 - py0) * e) * H
        sx = cx * W + (XX - cx * W) / zd - px * (1 + par * (d - 0.5) * 2)
        sy = cy * H + (YY - cy * H) / zd - py * (1 + par * (d - 0.5) * 2)
        img = cv2.remap(im, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        CUR["d"] = cv2.remap(d, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        for f in fx: img = f(img, t, k)
        img = np.clip(img * vig + rng.normal(0, 0.022, (H, W, 1)).astype(np.float32), 0, 1)
        pw.stdin.write((img * 255).astype(np.uint8).tobytes())
    pw.stdin.close(); pw.wait()


# ---------- recipes (shot N starts on keyframe K(N-1)) ----------
SKY = lambda y: rect(-1, -1, 2, y, 0.06)
RECIPES = {
 9:  dict(z=(1.04, 1.12), c=(.47, .78), dolly=.05, fx=[lambda: twinkle(SKY(.45), .35, .7), lambda: flicker(.47, .8, .08, .35),
        lambda: glow(.47, .8, .05, (1, .6, .3), .25, .1, 9), lambda: sparks(.47, .79, 12, 80, 60, (-140, -60), 1.0)]),
 10: dict(z=(1.06, 1.10), pan=((0, .03), (0, -.04)), c=(.5, .6), fx=[lambda: twinkle(SKY(.5), .35, .7), lambda: sparks(.5, .7, 60, 400, 280),
        lambda: flicker(.5, .8, .2, .3), lambda: glow(.5, .82, .12, (1, .55, .25), .2, .08, 8)]),
 11: dict(z=(1.04, 1.14), c=(.55, .45), fx=[lambda: twinkle(rect(-1, -1, 2, 2), .4, .75), lambda: sweep((1, .85, .5), .12, .25, .3)]),
 12: dict(z=(1.06, 1.06), pan=((.025, 0), (-.025, 0)), par=.8, fx=[lambda: sweep((.75, .85, 1), .16, .22, .5, -.2, 1.2), lambda: motes((0, 0, 1, 1), 60, (.8, .85, 1), .35)]),
 13: dict(z=(1.03, 1.13), c=(.55, .45), dolly=.06, fx=[lambda: haze(SKY(.6), (1, .9, .8), .18, (25, 0)), lambda: haze(rect(-1, .65, 2, 2), (1, .85, .65), .22, (60, 0), 200, 4),
        lambda: glow(.15, .5, .25, (1, .85, .6), .12, .04, 1.2)]),
 14: dict(z=(1.02, 1.16), c=(.6, .5), dolly=.10, fx=[lambda: motes((.0, .1, .7, .9), 260, (1, .88, .6), .7, (10, -4), 2.2, 70),
        lambda: flicker(.81, .38, .05, .3), lambda: sweep((1, .8, .5), .1, .3, .2)]),
 15: dict(z=(1.03, 1.12), c=(.73, .52), dolly=.05, fx=[lambda: shadows(rect(.45, .0, 1, .4), .3), lambda: motes((0, 0, 1, 1), 90), lambda: glow(.6, .1, .3, (1, .9, .6), .1, .04, 1.5)]),
 16: dict(z=(1.04, 1.04), pan=((.02, 0), (-.02, 0)), par=.4, fx=[lambda: sweep((1, .9, .6), .2, .2, .25)]),
 17: dict(z=(1.03, 1.10), c=(.42, .55), dolly=.05, fx=[lambda: steam(rect(.3, .1, .6, .7, .12), .35, 55), lambda: flicker(.1, .22, .12, .3),
        lambda: glow(.55, .35, .2, (1, .8, .45), .08, .04, 2.5)]),
 18: dict(z=(1.04, 1.10), pan=((0, .02), (0, -.03)), c=(.48, .55), fx=[lambda: steam(rect(.25, -.2, .8, .75, .15), .45, 70, 160, 6)]),
 19: dict(z=(1.03, 1.22), fx=[lambda: steam(rect(-1, -1, 2, 2), .35, 30, 260, 8), lambda: haze(rect(-1, -1, 2, 2), (1, .97, .92), .25, (35, -10), 320, 9)]),
 20: dict(z=(1.03, 1.15), c=(.5, .6), dolly=.06, fx=[lambda: haze(rect(-1, .28, 2, 1.2, .12), (1, .97, .92), .5, (45, 0), 260, 10),
        lambda: glow(.12, .1, .2, (1, .9, .65), .2, .05, 1.5)]),
 21: dict(z=(1.05, 1.05), pan=((0, .03), (0, -.03)), par=.7, fx=[lambda: haze(rect(-1, .1, 2, 1.1, .15), (1, .97, .92), .4, (40, 0), 240, 11)]),
 22: dict(z=(1.03, 1.07), c=(.6, .4), fx=[lambda: wave_warp(rect(.33, -.1, .78, .75, .06), 9, .012, 3.5), lambda: shadows(rect(-1, -1, .34, 2, .05), .35, (30, 10), 50)]),
 23: dict(z=(1.04, 1.04), pan=((.02, 0), (-.02, 0)), fx=[lambda: ripple(rect(-1, -1, 2, 2), 4, .03, 2), lambda: caustics(rect(-1, -1, 2, 2), .18)]),
 24: dict(z=(1.04, 1.09), pan=((0, .006), (0, -.006)), fx=[lambda: ripple(rect(-1, -1, 2, .44, .03), 5, .03, 2.5), lambda: caustics(rect(-1, .45, 2, 2, .05), .22),
        lambda: glow(.15, .4, .2, (1, .85, .6), .12, .05, 2)]),
 25: dict(z=(1.03, 1.12), c=(.4, .6), dolly=.06, fx=[lambda: caustics(rect(-1, -1, 2, 2), .2, 1.2), lambda: glow(.4, .05, .35, (1, .95, .8), .15, .08, 1.5),
        lambda: motes((0, .2, 1, 1), 160, (.8, 1, .95), .45, (8, -10), 1.6)]),
 26: dict(z=(1.05, 1.05), pan=((-.025, 0), (.03, 0)), par=.9, fx=[lambda: caustics(rect(-1, -1, 2, .8), .22, 1.0), lambda: glow(.5, .02, .35, (1, .95, .8), .14, .07, 1.3),
        lambda: motes((0, 0, 1, 1), 120, (.8, 1, .95), .4, (6, -8), 1.4)]),
 27: dict(z=(1.04, 1.14), c=(.5, .3), fx=[lambda: ripple(rect(-1, -1, 2, 2), 7, .02, 1.6), lambda: caustics(rect(-1, -1, 2, 2), .28, 1.4, (1, .95, .8))]),
 28: dict(z=(1.03, 1.16), c=(.6, .3), dolly=.05, fx=[lambda: twinkle(rect(-1, -1, 2, 2), .45, .6), lambda: haze(SKY(.25), (1, .8, .6), .12, (30, 0))]),
 29: dict(z=(1.04, 1.12), c=(.55, .5), dolly=.05, fx=[lambda: twinkle(rect(-1, -1, 2, .78), .55, .5), lambda: trail_pulse((.5, .98), (.98, .62)),
        lambda: trail_pulse((.62, .99), (.99, .70), (1, .95, .85), .45, .009, .7)]),
 30: dict(z=(1.05, 1.05), pan=((.02, 0), (-.02, 0)), par=.6, fx=[lambda: twinkle(rect(-1, -1, 2, .8), .55, .5), lambda: streaks(.86, -.2, .5, 50, (700, 1100), (1, .9, .75), .8, 0, 35),
        lambda: streaks(.93, -.2, .5, 40, (600, 900), (1, .3, .2), .7, 0, 30)]),
 31: dict(z=(1.03, 1.10), c=(.5, .45), dolly=.06, fx=[lambda: glow(.62, .45, .18, (1, .55, .4), .12, .06, 1.7), lambda: flicker(.16, .45, .07, .2),
        lambda: motes((0, 0, 1, 1), 70, (1, .85, .7), .3)]),
 32: dict(z=(1.03, 1.11), c=(.62, .55), dolly=.06, fx=[lambda: glow(.75, .2, .25, (.5, .85, 1), .12, .06, 2.3), lambda: glow(.25, .1, .1, (1, .85, .5), .1, .04, 1.1)]),
 33: dict(z=(1.03, 1.10), c=(.4, .5), dolly=.06, fx=[lambda: glow(.88, .38, .22, (1, .7, .4), .2, .06, 1.6), lambda: motes((.3, 0, 1, .8), 200, (1, .88, .65), .55, (-8, -4), 2.2, 50)]),
 34: dict(z=(1.05, 1.05), pan=((.035, 0), (-.03, 0)), par=1.2, fx=[lambda: haze(rect(-1, .2, 2, .55, .1), (1, .85, .65), .18, (20, 0))]),
 35: dict(z=(1.04, 1.07), pan=((.03, .01), (-.03, -.01)), par=1.3, fx=[lambda: haze(rect(-1, .2, 2, .55, .1), (1, .85, .65), .15, (20, 0)), lambda: motes((0, 0, 1, 1), 60)]),
 36: dict(z=(1.03, 1.11), c=(.45, .4), dolly=.07, fx=[lambda: sand(.6, 1.1, .3, 300), lambda: glow(.95, .2, .3, (1, .85, .6), .15, .05, 1.4)]),
 37: dict(z=(1.03, 1.14), c=(.3, .55), dolly=.05, fx=[lambda: sand(.55, 1.1, .3, 320), lambda: glow(.95, .1, .3, (1, .85, .6), .14, .05, 1.4)]),
 38: dict(z=(1.05, 1.05), pan=((.03, 0), (-.03, 0)), par=.3, fx=[lambda: glow(.1, .1, .35, (1, .75, .4), .18, .08, 1.2), lambda: motes((0, 0, 1, 1), 50, (1, .7, .5), .35, (6, -2), 3.0, 12)]),
 39: dict(z=(1.03, 1.09), c=(.42, .45), dolly=.04, fx=[lambda: flicker(.78, .22, .12, .35), lambda: glow(.78, .2, .1, (1, .7, .35), .2, .08, 7), lambda: motes((0, 0, 1, 1), 40, (1, .75, .5), .3, (4, -6), 2.5, 10)]),
 40: dict(z=(1.12, 1.03), c=(.5, .5), fx=[lambda: sweep((1, .85, .6), .14, .28, .3)]),
 41: dict(dur=10.0, z=(1.03, 1.12), c=(.5, .5), dolly=.05, fx=[lambda: sand(.35, 1.1, .2, 260), lambda: glow(.47, .03, .25, (1, .8, .45), .22, .06, 1.2), lambda: fade_light(0, -.05)]),
}

# light layers added on top of each recipe (bloom = emissive glow, relight = normal mapping, sky_grade = golden hour)
EXTRA = {
 9: lambda: bloom(.7, .6, 30, (1, .6, .3)), 10: lambda: bloom(.7, .6, 30, (1, .6, .3)), 11: lambda: bloom(.75, .4, 18, (1, .9, .6)),
 12: lambda: relight(.25, -.7, .5, .5, (.85, .9, 1)), 13: lambda: relight(.22, .8, -.4), 14: lambda: bloom(.8, .35, 30),
 15: lambda: relight(.2, -.5, .5), 16: lambda: relight(.28, -.6, .6), 17: lambda: bloom(.75, .45, 26), 18: lambda: bloom(.8, .35, 26),
 20: lambda: sky_grade(.35), 21: lambda: sky_grade(.3), 22: lambda: relight(.22, -.4, .4),
 28: lambda: bloom(.7, .55, 24), 29: lambda: bloom(.7, .6, 22, (1, .75, .6)), 30: lambda: bloom(.72, .5, 22, (1, .8, .65)),
 31: lambda: bloom(.75, .45, 26, (1, .7, .5)), 32: lambda: bloom(.75, .4, 26, (.6, .85, 1)), 33: lambda: bloom(.8, .4, 30),
 34: lambda: sky_grade(.4), 35: lambda: sky_grade(.4), 36: lambda: sky_grade(.35),
 38: lambda: bloom(.7, .5, 26, (1, .5, .35)), 39: lambda: bloom(.7, .55, 30, (1, .7, .4)), 40: lambda: relight(.25, -.5, .5), 41: lambda: sky_grade(.3),
}
for _s, _f in EXTRA.items(): RECIPES[_s]["fx"] = RECIPES[_s].get("fx", []) + [_f]

if __name__ == "__main__":
    shot = int(sys.argv[1]); dur = float(sys.argv[5]) if len(sys.argv) > 5 else None
    render(shot, sys.argv[2], sys.argv[3], sys.argv[4], dur)
