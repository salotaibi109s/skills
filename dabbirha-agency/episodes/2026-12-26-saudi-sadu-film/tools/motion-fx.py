"""Motion layers over still keyframes: push-in camera, drifting haze, particles, flares, stars."""
import sys, subprocess, numpy as np, cv2

W, H, FPS = 1920, 1080, 24
CAM = dict(z=1.0, cx=0.5, cy=0.5)
rng = np.random.default_rng(7)


def load(path, zmax):
    im = cv2.imread(path, cv2.IMREAD_COLOR)[:, :, ::-1].astype(np.float32) / 255
    # render background large enough for the push-in
    return cv2.resize(im, (int(W * 1.6), int(H * 1.6)), interpolation=cv2.INTER_LANCZOS4)


def camera(bg, z, cx, cy, shake=(0, 0)):
    h, w = bg.shape[:2]
    cw, ch = w / z / 1.6 * 1.0, h / z / 1.6
    cw, ch = w / (1.6 * z) * 1.6 / 1.6 * 1.6 / 1.6, h / (1.6 * z) * 1.6 / 1.6 * 1.6 / 1.6
    cw, ch = w / z, h / z
    x0 = np.clip(cx * w - cw / 2 + shake[0], 0, w - cw)
    y0 = np.clip(cy * h - ch / 2 + shake[1], 0, h - ch)
    M = np.float32([[W / cw, 0, -x0 * W / cw], [0, H / ch, -y0 * H / ch]])
    return cv2.warpAffine(bg, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


def noise_field(seed, scale, w=W * 2, h=H):
    r = np.random.default_rng(seed)
    acc = np.zeros((h, w), np.float32)
    for o, amp in [(1, 1.0), (2, 0.5), (4, 0.25)]:
        sw, sh = max(2, int(w / scale * o)), max(2, int(h / scale * o))
        acc += amp * cv2.resize(r.random((sh, sw)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
    acc -= acc.min(); acc /= acc.max()
    return acc


def band(y0, y1, soft):
    y = np.linspace(0, 1, H)[:, None]
    m = np.clip((y - y0) / soft, 0, 1) * np.clip((y1 - y) / soft, 0, 1)
    return np.repeat(m, W, 1).astype(np.float32)


class Particles:
    def __init__(s, n, spawn, vel, size, life, color, bright, gravity=0.0, sigma=1.2):
        s.spawn, s.vel, s.size, s.life, s.color, s.bright, s.g, s.sigma = spawn, vel, size, life, np.array(color, np.float32), bright, gravity, sigma
        s.p = np.zeros((0, 6), np.float32)  # x y vx vy age life
        s.add(n, prewarm=True)

    def add(s, n, prewarm=False):
        if n <= 0: return
        x, y = s.spawn(n)
        vx, vy = s.vel(n)
        life = rng.uniform(*s.life, n)
        age = rng.uniform(0, life) if prewarm else np.zeros(n)
        if prewarm: x, y = x + vx * age, y + vy * age + 0.5 * s.g * age ** 2
        s.p = np.vstack([s.p, np.stack([x, y, vx, vy, age, life], 1).astype(np.float32)])

    def step(s, dt, rate):
        p = s.p
        p[:, 4] += dt; p[:, 3] += s.g * dt
        p[:, 0] += p[:, 2] * dt; p[:, 1] += p[:, 3] * dt
        s.p = p[p[:, 4] < p[:, 5]]
        s.add(rng.poisson(rate * dt))

    def render(s):
        acc = np.zeros((H, W), np.float32)
        p = s.p
        a = p[:, 4] / p[:, 5]
        alpha = np.sin(np.pi * a) * s.bright
        xi, yi = p[:, 0].astype(int), p[:, 1].astype(int)
        ok = (xi >= 0) & (xi < W) & (yi >= 0) & (yi < H)
        np.add.at(acc, (yi[ok], xi[ok]), alpha[ok] * rng.uniform(0.5, 1.5, ok.sum()))
        sx, sy = (s.sigma, s.sigma) if np.isscalar(s.sigma) else s.sigma
        acc = cv2.GaussianBlur(acc, (0, 0), sigmaX=sx, sigmaY=sy) * (sx * sy) * 6
        return acc[:, :, None] * s.color


def flare(cx, cy, r, color, strength):
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.sqrt((x - cx * W) ** 2 + (y - cy * H) ** 2) / (r * W)
    g = np.exp(-d ** 2) * strength
    return g[:, :, None] * np.array(color, np.float32)


def screen(a, b):
    return 1 - (1 - a) * (1 - np.clip(b, 0, 1))


def finish(img, t, dur, vignette, grain=0.025):
    img = img * vignette
    img = img + rng.normal(0, grain, (H, W, 1)).astype(np.float32)
    return np.clip(img, 0, 1)


def make_vignette(strength=0.45):
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.sqrt(((x - W / 2) / (W / 2)) ** 2 + ((y - H / 2) / (H / 2)) ** 2) / 1.414
    return (1 - strength * d ** 2.2)[:, :, None]


def writer(out):
    return subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                             "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)


def run(shot, src, out):
    cfg = SHOTS[shot]
    dur = cfg["dur"]; n = int(dur * FPS)
    bg = load(src, cfg["z"][1])
    vig = make_vignette()
    st = cfg["setup"]()
    pw = writer(out)
    for f in range(n):
        t = f / FPS; k = f / (n - 1)
        z = cfg["z"][0] + (cfg["z"][1] - cfg["z"][0]) * (k * k * (3 - 2 * k) * 0.3 + k * 0.7)
        shake = (np.sin(t * 1.3) * 3 + np.sin(t * 3.1) * 1.5, np.cos(t * 1.1) * 2.5) if cfg.get("shake") else (0, 0)
        CAM.update(z=z, cx=float(np.clip(cfg['cx'], 0.5 / z, 1 - 0.5 / z)), cy=float(np.clip(cfg['cy'], 0.5 / z, 1 - 0.5 / z)))
        img = camera(bg, z, cfg["cx"], cfg["cy"], shake)
        img = cfg["frame"](img, t, k, st)
        img = finish(img, t, dur, vig)
        pw.stdin.write((img * 255).astype(np.uint8).tobytes())
    pw.stdin.close(); pw.wait()


# ---------------- per-shot recipes ----------------

def s4_setup():
    # sand blown off the glowing crest: emit along crest polyline, drift right and slightly up
    crest = np.array([[0.611,0.2],[0.573,0.24],[0.577,0.28],[0.594,0.32],[0.606,0.36],[0.574,0.4],[0.536,0.44],[0.509,0.48],[0.501,0.52],[0.513,0.56],[0.518,0.6],[0.507,0.64],[0.498,0.68],[0.48,0.72],[0.463,0.76],[0.45,0.8],[0.441,0.84],[0.436,0.88],[0.434,0.92],[0.429,0.96]])
    def spawn(n):
        i = rng.integers(0, len(crest) - 1, n); u = rng.random(n)
        p = crest[i] * (1 - u[:, None]) + crest[i + 1] * u[:, None]
        sx = ((p[:, 0] - CAM['cx']) * CAM['z'] + 0.5) * W; sy = ((p[:, 1] - CAM['cy']) * CAM['z'] + 0.5) * H
        return sx + rng.normal(-4, 3, n), sy + rng.normal(0, 3, n)
    blow = Particles(2500, spawn, lambda n: (rng.uniform(25, 85, n), rng.uniform(-40, -12, n)), 1, (0.35, 0.9), (1.0, 0.6, 0.32), 0.16, sigma=(8.0, 1.6))
    haze = noise_field(4, 260)
    return dict(blow=blow, haze=haze)

def s4_frame(img, t, k, st):
    st["blow"].step(1 / FPS, 3200)
    off = int(t * 60) % W
    h = st["haze"][:, off:off + W][:, :W]
    m = band(0.08, 0.36, 0.08)
    img = screen(img, (h * m * 0.22)[:, :, None] * np.array([1.0, 0.7, 0.45]))
    pulse = 0.18 + 0.05 * np.sin(t * 2.2)
    img = screen(img, flare(0.24, 0.12, 0.18, (1.0, 0.75, 0.4), pulse))
    return screen(img, st["blow"].render())


def s6_setup():
    def burst_spawn(n):
        return rng.normal(0.645 * W, 28, n), rng.normal(0.66 * H, 14, n)
    spray = Particles(700, burst_spawn, lambda n: (rng.normal(-30, 45, n), rng.uniform(-60, 20, n)), 1, (0.6, 1.4), (1.0, 0.78, 0.5), 0.35, gravity=420, sigma=(1.2, 3.0))
    motes = Particles(120, lambda n: (rng.uniform(0, W, n), rng.uniform(0, 0.45 * H, n)), lambda n: (rng.normal(25, 10, n), rng.normal(-6, 6, n)), 1, (2.0, 4.0), (1.0, 0.9, 0.7), 0.7, sigma=2.2)
    streak = noise_field(9, 120)
    return dict(spray=spray, motes=motes, streak=streak)

def s6_frame(img, t, k, st):
    st["spray"].step(1 / FPS, 520); st["motes"].step(1 / FPS, 30)
    off = int(t * 420) % W
    s = st["streak"][:, off:off + W][:, :W]
    s = cv2.GaussianBlur(s, (0, 0), sigmaX=25, sigmaY=2)
    m = band(0.55, 1.05, 0.15)
    img = screen(img, (np.clip(s - 0.45, 0, 1) * m * 0.55)[:, :, None] * np.array([1.0, 0.82, 0.58]))
    img = screen(img, flare(0.47, 0.12, 0.22, (1.0, 0.9, 0.7), 0.22 + 0.06 * np.sin(t * 2.6)))
    img = screen(img, st["motes"].render())
    return screen(img, st["spray"].render())


def s7_setup():
    motes = Particles(160, lambda n: (rng.uniform(0, W, n), rng.uniform(0.1 * H, 0.9 * H, n)), lambda n: (rng.normal(14, 6, n), rng.normal(-4, 4, n)), 1, (3, 5), (1.0, 0.85, 0.6), 0.55, sigma=2.0)
    return dict(haze=noise_field(11, 300), cloud=noise_field(12, 380), motes=motes)

def s7_frame(img, t, k, st):
    st["motes"].step(1 / FPS, 35)
    off = int(t * 45) % W
    h = st["haze"][:, off:off + W][:, :W]
    m = band(0.36, 0.95, 0.12) * np.clip((np.linspace(0, 1, W)[None, :] - 0.40) / 0.12, 0, 1)
    img = screen(img, (h * m * 0.28)[:, :, None] * np.array([1.0, 0.72, 0.45]))
    c = st["cloud"][:, int(t * 25) % W:][:, :W]
    if c.shape[1] < W: c = np.hstack([c, st["cloud"][:, :W - c.shape[1]]])
    img = screen(img, (np.clip(c - 0.5, 0, 1) * band(-0.1, 0.30, 0.1) * 0.35)[:, :, None] * np.array([1.0, 0.8, 0.55]))
    img = screen(img, flare(0.84, 0.32, 0.12, (1.0, 0.75, 0.4), 0.25 + 0.07 * np.sin(t * 3.0) - 0.08 * k))
    img = img * (1 - 0.08 * k)
    return screen(img, st["motes"].render())


def s8_setup():
    n = 420
    sx, sy = rng.uniform(0, W, n), (rng.random(n) ** 1.6) * 0.30 * H
    keep = ~((np.abs(sx - 0.35 * W) < 60) & (sy > 0.2 * H))
    return dict(sx=sx[keep], sy=sy[keep], sb=rng.uniform(0.2, 1.0, keep.sum()), ph=rng.uniform(0, 6.28, keep.sum()),
                appear=rng.uniform(0.0, 0.85, keep.sum()), haze=noise_field(15, 300))

def s8_frame(img, t, k, st):
    acc = np.zeros((H, W), np.float32)
    vis = np.clip((k - st["appear"]) / 0.15, 0, 1)
    b = st["sb"] * vis * (0.65 + 0.35 * np.sin(t * 4 + st["ph"]))
    np.add.at(acc, (st["sy"].astype(int), st["sx"].astype(int)), b)
    acc = cv2.GaussianBlur(acc, (0, 0), 1.1) * 9
    img = screen(img, acc[:, :, None] * np.array([0.85, 0.9, 1.0]))
    off = int(t * 35) % W
    h = st["haze"][:, off:off + W][:, :W]
    m = band(0.36, 0.95, 0.12) * np.clip((np.linspace(0, 1, W)[None, :] - 0.40) / 0.12, 0, 1)
    img = screen(img, (h * m * 0.16)[:, :, None] * np.array([0.55, 0.65, 0.9]))
    img = img * (1 - 0.12 * k)
    img = screen(img, flare(0.9, 0.38, 0.35, (1.0, 0.55, 0.3), 0.10 * (1 - k)))
    return img


SHOTS = {
    "04": dict(dur=4.0, z=(1.0, 1.10), cx=0.45, cy=0.45, setup=s4_setup, frame=s4_frame),
    "06": dict(dur=3.0, z=(1.0, 1.08), cx=0.47, cy=0.6, shake=True, setup=s6_setup, frame=s6_frame),
    "07": dict(dur=5.0, z=(1.0, 1.10), cx=0.35, cy=0.37, setup=s7_setup, frame=s7_frame),
    "08": dict(dur=5.0, z=(1.10, 1.20), cx=0.35, cy=0.37, setup=s8_setup, frame=s8_frame),
}

if __name__ == "__main__":
    run(sys.argv[1], sys.argv[2], sys.argv[3])
