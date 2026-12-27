# «الهروب المستحيل» الحلقة ١: الغرفة التي لا باب لها (الرسوم فقط؛ الصوت والكتابة في Remotion)
import math

W, H, G = 1080, 1920, 1306


def hx(c):
    return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))


def mixc(a, b, u):
    a, b = hx(a), hx(b)
    u = max(0.0, min(1.0, u))
    return "#%02X%02X%02X" % tuple(int(x + (y - x) * u) for x, y in zip(a, b))


BLACK = "#020408"
WALL = "#2F4C6E"
SEAM = "#284262"
PANEL = "#3B5C82"
CYAN = "#57D4F0"
RED = "#FF3B3B"


def glow(pen, x, y, rx, ry, base, col, strength, n=9, lit=1.0):
    return  # flat style (owner: no glow, gradients or shadows)
    for i in range(n):
        u = i / n
        pen.ellipse(x, y, rx * (1 - u * 0.85), ry * (1 - u * 0.85), mixc(base, col, strength * (u ** 1.4) * lit))


def kv(v, t):
    return v(t) if callable(v) else key(v, t) if isinstance(v, list) else v


# ---------- the room ----------
def room(lit=1.0, ring=(), keyflash=(), red=(), saud_x=540, flutter=1.0, door=0.0, tracer=None, freeze_at=None):
    """lit: 0..1 (or keys). ring: [(a,b)] Sada speaking. keyflash: [(t, 'ok'|'err')]. red: [(a,b)] alarm.
    saud_x: number/keys (rim light). door: 0..1 open (keys). tracer: (a,b) finger trace along the scratch."""

    def draw(pen, t, g):
        tt = freeze_at if freeze_at is not None else t
        L = kv(lit, t)
        c = lambda col: mixc(BLACK, col, L)
        # wall
        pen.rect(-W, -H, 2 * W, g + 8, c(WALL))
        for x in range(-60, W + 120, 180):
            pen.rect(x, 150, x + 6, g, c(SEAM))
        pen.rect(-W, 690, 2 * W, 700, c(SEAM))
        pen.rect(-W, 1120, 2 * W, 1128, c(SEAM))
        # ceiling light strip
        pen.rect(-W, 140, 2 * W, 150, c(mixc(WALL, CYAN, 0.55)))
        for x in range(30, W, 140):
            glow(pen, x + 40, 160, 90, 40, c(WALL), CYAN, 0.35, 6, L)
        # alarm wash
        al = 0.0
        for a, b in red:
            if a <= t < b:
                al = 0.55 * (0.5 + 0.5 * math.sin((t - a) * 2 * math.pi * 1.6))
        if al > 0:
            glow(pen, 540, 260, 700, 300, c(WALL), RED, al, 8, L)
            pen.rect(500, 175, 580, 195, mixc(c("#40141A"), RED, al * 1.6), 8)
        else:
            pen.rect(500, 175, 580, 195, c("#40141A"), 8)
        # Sada screen
        sp = 0.0
        for a, b in ring:
            if a <= tt < b:
                sp = 0.5 + 0.5 * abs(math.sin((tt - a) * 7.5))
        pen.rect(320, 360, 760, 650, c("#1D3550"), 18)
        pen.rect(334, 374, 746, 636, mixc(c("#04080E"), "#16384D", sp * 0.8), 12)
        if sp > 0:
            glow(pen, 540, 505, 170 + 30 * sp, 120 + 20 * sp, "#04080E", "#BFF3FF", 0.45 * sp, 7)
            pen.circle(540, 505, 62 + 10 * sp, None, "#FFFFFF", 9)
        else:
            pen.circle(540, 505, 62, None, c("#21384C"), 6)
        # keypad (left)
        pen.rect(70, 760, 270, 1040, c("#1B2C44"), 16)
        pen.rect(84, 774, 256, 1026, c("#0A1424"), 10)
        flash = None
        for ft, kind in keyflash:
            if ft <= tt < ft + 0.28:
                flash = kind
        for r_ in range(4):
            for c_ in range(3):
                bx, by = 112 + c_ * 52, 806 + r_ * 54
                col = "#6FB6D6"
                if flash == "err":
                    col = RED
                elif flash == "ok" and (r_ * 3 + c_) % 5 == int(tt * 9) % 5:
                    col = "#FFFFFF"
                pen.rect(bx - 19, by - 19, bx + 19, by + 19, c(mixc("#0A1424", col, 0.85)), 7)
        if flash == "err":
            glow(pen, 170, 900, 210, 230, c(WALL), RED, 0.35, 6, L)
        # door panel (right) with light leak; opens by shrinking toward the room
        o = kv(door, t)
        x0, x1, y0 = 820, 1040, 640
        if o > 0:
            pen.rect(x0, y0, x1, g, "#F4FBFF")
            glow(pen, 930, 980, 330, 520, mixc(WALL, "#F4FBFF", 0.2), "#FFFFFF", 0.6 * o, 8)
            pen.rect(x0, y0, x1, g, "#F8FDFF")
        w = (x1 - x0) * (1 - o)
        if w > 4:
            pen.rect(x0, y0, x0 + w, g, c(PANEL), min(6, w / 2 - 1))
        if w > 30:
            pen.rect(x0 + 10, y0 + 14, x0 + w - 10, y0 + 22, c(SEAM))
            pen.rect(x0 + 10, g - 120, x0 + w - 10, g - 112, c(SEAM))
        if o < 0.05:
            leak = mixc(WALL, CYAN, 0.85)
            pen.rect(x0 - 5, y0, x0, g, c(leak))
            pen.rect(x0, y0 - 5, x1, y0, c(leak))
            glow(pen, x0, (y0 + g) / 2, 60, 360, c(WALL), CYAN, 0.35, 6, L)
        # rim light behind Saud
        sx = kv(saud_x, t)
        glow(pen, sx, 1060, 230, 330, c(WALL), CYAN, 0.30, 9, L)
        # floor + scratch (quarter circle in front of the door, hinge at x1)
        fl = c("#1B3049")
        pen.rect(-W, g + 8, 2 * W, 2 * H, fl)
        pts = []
        for i in range(15):
            a = math.pi / 2 * i / 14
            pts.append((x1 - 220 * math.cos(a), g + 16 + 120 * math.sin(a) * 0.55))
        pen.line(pts, 7, c("#7FA6C8"))
        pen.line(pts[2:9], 3, c("#D9F1FF"))
        if tracer:
            a_, b_ = tracer
            if a_ <= tt:
                u = min(1.0, (tt - a_) / (b_ - a_))
                n = max(2, int(2 + u * 13))
                pen.line(pts[:n], 7, CYAN)
                px, py = pts[n - 1]
                glow(pen, px, py, 40, 26, fl, "#FFFFFF", 0.8, 5)
        # red thread at the door base, fluttering in the draft
        f = flutter * (1 if o < 0.05 else 3)
        wob = math.sin(tt * 13) * 10 * f + math.sin(tt * 7.3) * 6 * f
        pen.curve((840, g + 12), (890, g - 8 - abs(wob) * 0.7), (950 + wob * 0.5, g + 4 + wob * 1.2), 9, c("#E8283F"))

    return draw


# ---------- the elevator ----------
def elevator(ring=()):
    def draw(pen, t, g):
        pen.rect(-W, -H, 2 * W, g + 8, "#0A1626")
        for x in (120, 300, 780, 960):
            pen.rect(x, 0, x + 10, g, "#132A44")
        for i in range(8):
            y = ((i * 260 + t * 520) % 2080) - 160
            for x in (60, 1010):
                pen.rect(x, y, x + 14, y + 120, mixc("#0A1626", CYAN, 0.75))
        pen.rect(390, 230, 690, 470, "#1D3550", 16)
        pen.rect(404, 244, 676, 456, "#04080E", 10)
        sp = 0.0
        for a, b in ring:
            if a <= t < b:
                sp = 0.5 + 0.5 * abs(math.sin((t - a) * 7.5))
        pen.rect(110, 900, 250, 1060, "#1D3550", 12)
        pen.rect(120, 910, 240, 1050, mixc("#04080E", "#16384D", sp), 8)
        if sp > 0:
            glow(pen, 180, 980, 150, 150, "#0A1626", "#BFF3FF", 0.4 * sp, 6)
            pen.rect(120, 910, 240, 1050, mixc("#04080E", "#16384D", sp), 8)
            pen.circle(180, 980, 34 + 6 * sp, None, "#FFFFFF", 6)
        else:
            pen.circle(180, 980, 34, None, "#21384C", 4)
        glow(pen, 560, 1060, 230, 330, "#0A1626", CYAN, 0.28, 8)
        pen.rect(-W, g + 8, 2 * W, 2 * H, "#13243A")

    return draw


def black(pen, t, g):
    pen.rect(-W, -H, 2 * W, 2 * H, BLACK)


BG = ("#2F4C6E", "#1B3049")
SAUD = "saud"

STORY = {
    "size": (W, H),
    "fps": 30,
    "footsteps": False,
    "font": "../../fonts/NotoSansArabic_700Bold.ttf",
    "characters": {
        SAUD: {"color": "#1F3A5F", "accent": "#F2A900", "ink": "#FFFFFF", "accessories": ["cap", "glasses"]},
    },
    "scenes": [
        # 1 · 0.0–3.2 eyes open in the dark
        {"dur": 3.2, "bg": BG,
         "props": [{"draw": room(lit=[(0, 0.04), (3.2, 0.12)], saud_x=540)}],
         "actors": {SAUD: {"x": 540, "actions": [(0, "crouch"), (1.4, "idle")],
                           "faces": [(0, "sleepy"), (1.1, "surprised")]}},
         "camera": [(0, 3.0, 540, 1050), (3.2, 2.7, 540, 1060)]},
        # 2 · 3.2–5.9 the room, no door
        {"dur": 2.7, "bg": BG,
         "props": [{"draw": room(lit=[(0, 0.15), (1.2, 1.0)], saud_x=540)}],
         "actors": {SAUD: {"x": 540, "actions": [(0, "idle"), (0.5, "turn"), (1.4, "turn"), (2.1, "shrug")],
                           "faces": [(0, "scared"), (1.4, "curious")]}},
         "camera": [(0, 1.0, 540, 960), (2.7, 1.04, 540, 960)]},
        # 3 · 5.9–14.3 Sada speaks
        {"dur": 8.4, "bg": BG,
         "props": [{"draw": room(ring=[(0.0, 5.85), (6.0, 8.5)], saud_x=540)}],
         "actors": {SAUD: {"x": 540, "facing": -1, "actions": [(0, "idle"), (0.6, "surprised"), (2.0, "idle"), (6.6, "scared"), (8.0, "idle")],
                           "faces": [(0, "surprised"), (2.0, "curious"), (6.4, "scared")]}},
         "camera": [(0, 1.15, 540, 760), (8.4, 1.32, 540, 720)]},
        # 4 · 14.3–18.3 runs to the keypad
        {"dur": 4.0, "bg": BG,
         "props": [{"draw": room(saud_x=[(0, 540), (1.0, 300)], red=[(0, 4.0)])}],
         "actors": {SAUD: {"x": 540, "actions": [(0.1, "run", {"to": 300, "facing": -1}), (1.0, "idle", {"facing": -1}), (1.6, "reach", {"facing": -1})],
                           "faces": [(0, "happy"), (1.0, "curious")]}},
         "camera": [(0, 1.2, 520, 1000), (1.2, 1.35, 300, 960), (4.0, 1.45, 270, 940)]},
        # 5 · 18.3–22.6 random presses (close on the keypad)
        {"dur": 4.3, "bg": BG,
         "props": [{"draw": room(saud_x=300, keyflash=[(0.9, "ok"), (1.25, "ok"), (1.6, "ok"), (2.0, "err"), (2.7, "ok"), (3.1, "err")])}],
         "actors": {SAUD: {"x": 300, "facing": -1, "actions": [(0, "reach", {"facing": -1}), (1.0, "point", {"facing": -1}), (1.6, "reach", {"facing": -1}), (2.6, "point", {"facing": -1})],
                           "faces": [(0, "curious"), (2.0, "angry")]}},
         "camera": [(0, 2.4, 200, 900), (4.3, 2.6, 190, 900)]},
        # 6 · 22.6–28.7 faster, slaps the panel
        {"dur": 6.1, "bg": BG,
         "props": [{"draw": room(saud_x=300, keyflash=[(0.7, "ok"), (1.0, "ok"), (1.3, "ok"), (1.6, "ok"), (2.0, "err"), (3.6, "err"), (5.0, "err")], red=[(2.0, 6.1)])}],
         "actors": {SAUD: {"x": 300, "facing": -1, "actions": [(0, "talk", {"facing": -1}), (0.6, "reach", {"facing": -1}), (2.1, "angry", {"facing": -1}), (3.4, "reach", {"facing": -1}), (4.9, "angry", {"facing": -1})],
                           "faces": [(0, "curious"), (2.0, "angry")]}},
         "camera": [(0, 1.6, 330, 1010), (6.1, 1.8, 320, 1010)]},
        # 7 · 28.7–31.5 the clock is eating his time
        {"dur": 2.8, "bg": BG,
         "props": [{"draw": room(saud_x=300, red=[(0, 2.8)])}],
         "camera": [(0, 2.0, 540, 520), (2.8, 2.15, 540, 500)]},
        # 8 · 31.5–37.0 gives up, sits; the thread flutters by the door
        {"dur": 5.5, "bg": BG,
         "props": [{"draw": room(saud_x=360, flutter=1.6)}],
         "actors": {SAUD: {"x": 300, "facing": 1, "actions": [(0, "walk", {"to": 360, "facing": 1}), (0.4, "crouch"), (1.2, "sad")],
                           "faces": [(0, "sad"), (2.0, "sleepy")]}},
         "camera": [(0, 1.05, 600, 1060), (5.5, 1.08, 610, 1070)]},
        # 9 · 37.0–43.0 freeze frame (Remotion dims it and draws the two rings)
        {"dur": 6.0, "bg": BG,
         "props": [{"draw": room(saud_x=360, flutter=1.6, freeze_at=5.4)}],
         "actors": {SAUD: {"x": 360, "facing": 1, "actions": [(0, "sad")], "faces": [(0, "sleepy")]}},
         "camera": [(0, 1.08, 610, 1070), (6.0, 1.11, 620, 1080)]},
        # 10 · 43.0–48.4 notices the thread, walks to it
        {"dur": 5.4, "bg": BG,
         "props": [{"draw": room(saud_x=[(0, 360), (1.6, 360), (4.4, 700)], flutter=1.8)}],
         "actors": {SAUD: {"x": 360, "facing": 1, "actions": [(0, "sad"), (0.6, "surprised"), (1.5, "idle"), (1.7, "walk", {"to": 700, "dur": 2.6}), (4.4, "think")],
                           "faces": [(0, "sleepy"), (0.6, "surprised"), (1.6, "curious")]}},
         "camera": [(0, 1.25, 460, 1060), (1.6, 1.3, 480, 1060), (4.6, 1.45, 760, 1080), (5.4, 1.5, 770, 1080)]},
        # 11 · 48.4–54.6 the scratch: a quarter circle
        {"dur": 6.2, "bg": BG,
         "props": [{"draw": room(saud_x=690, tracer=(1.4, 4.6), flutter=1.4)}],
         "actors": {SAUD: {"x": 690, "facing": 1, "actions": [(0, "crouch"), (1.0, "reach")],
                           "faces": [(0, "curious"), (4.6, "surprised")]}},
         "camera": [(0, 1.9, 800, 1240), (6.2, 2.05, 810, 1250)]},
        # 12 · 54.6–58.4 the numbers were a trap: the door is here!
        {"dur": 3.8, "bg": BG,
         "props": [{"draw": room(saud_x=740)}],
         "actors": {SAUD: {"x": 740, "facing": -1, "actions": [(0, "idle", {"facing": -1}), (1.2, "turn"), (1.5, "idle", {"facing": 1}), (2.0, "point", {"facing": 1})],
                           "faces": [(0, "surprised"), (1.4, "happy")]}},
         "camera": [(0, 1.6, 200, 980), (0.45, 1.75, 740, 1040), (3.8, 1.9, 760, 1030)]},
        # 13 · 58.4–65.6 push… push harder… click, it swings open
        {"dur": 7.2, "bg": BG,
         "props": [{"draw": room(saud_x=760, red=[(1.5, 7.0)], door=[(0, 0), (7.0, 0), (7.2, 0.45)])}],
         "actors": {SAUD: {"x": 760, "facing": 1, "actions": [(0, "idle", {"facing": 1}), (0.4, "reach", {"facing": 1}), (1.8, "idle", {"facing": 1}), (2.2, "reach", {"facing": 1}), (4.2, "angry", {"facing": 1}), (4.6, "reach", {"facing": 1}), (7.05, "surprised", {"facing": 1})],
                           "faces": [(0, "curious"), (1.8, "angry"), (7.0, "surprised")]}},
         "camera": [(0, 1.5, 820, 1040), (7.0, 1.75, 840, 1040), (7.2, 1.7, 840, 1040)]},
        # 14 · 65.6–70.4 light on his face
        {"dur": 4.8, "bg": BG,
         "props": [{"draw": room(saud_x=700, door=[(0, 0.5), (1.2, 1.0)])}],
         "actors": {SAUD: {"x": 700, "facing": 1, "actions": [(0, "surprised", {"facing": 1}), (1.4, "idle", {"facing": 1}), (2.6, "cheer", {"facing": 1})],
                           "faces": [(0, "surprised"), (1.3, "happy"), (2.6, "laugh")]}},
         "camera": [(0, 2.4, 720, 1010), (4.8, 2.7, 720, 1000)]},
        # 15 · 70.4–74.6 the elevator: floor 10 → 9, «نواة»
        {"dur": 4.2, "bg": ("#0A1626", "#13243A"),
         "props": [{"draw": elevator()}],
         "actors": {SAUD: {"x": 560, "actions": [(0, "idle"), (1.2, "surprised"), (2.4, "think")],
                           "faces": [(0, "curious"), (1.2, "surprised"), (2.4, "curious")]}},
         "camera": [(0, 1.0, 540, 900), (4.2, 1.12, 540, 860)]},
        # 16 · 74.6–79.4 «أحسنت… يا سعود.» — he never said his name
        {"dur": 4.8, "bg": ("#0A1626", "#13243A"),
         "props": [{"draw": elevator(ring=[(0.4, 2.6)])}],
         "actors": {SAUD: {"x": 560, "actions": [(0, "idle"), (1.2, "turn"), (1.5, "idle", {"facing": -1}), (2.9, "scared", {"facing": -1})],
                           "faces": [(0, "happy"), (1.1, "surprised"), (2.9, "scared")]}},
         "camera": [(0, 1.7, 470, 1010), (4.8, 1.95, 480, 1010)]},
        # 17 · 79.4–82.0 black (end card is drawn in Remotion)
        {"dur": 2.6, "bg": (BLACK, BLACK), "props": [{"draw": black}]},
    ],
}
