"""ToonWeek2 film: one continuous Blender timeline synced to the dialogue.

Builds the set and characters from toon_test.py (everything before its animation block), then animates
from reel/src/data/toonweek2-lines.json: lip flap on the real word timings, expressions per line,
and a cinematic camera per shot (tracking, crash zooms, orbits, crane, dolly zoom, over-the-shoulder).

    python toon_film.py OUT_DIR [--res 540] [--samples 10] [--start F] [--end F] [--preview F[,F...]]
"""
import json
import math
import random
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
args = sys.argv[1:]
PREVIEWS = [int(x) for x in args[args.index("--preview") + 1].split(",")] if "--preview" in args else []
# toon_test.py parses --preview as a single int; hide ours from it
sys.argv = [sys.argv[0]] + [a for i, a in enumerate(args) if a != "--preview" and (i == 0 or args[i - 1] != "--preview")]
src = (HERE / "toon_test.py").read_text()
exec(compile(src[: src.index("# ---------------------------------------------------------------- animation")], "toon_test.py", "exec"))

import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

DATA = json.loads((HERE.parent / "reel/src/data/toonweek2-lines.json").read_text())
LINES = {l["id"]: l for l in DATA["lines"]}
R = math.radians
FILM_END = int(round(DATA["total"] * FPS)) + 1
START_F = int(args[args.index("--start") + 1]) if "--start" in args else 1
END_F = int(args[args.index("--end") + 1]) if "--end" in args else FILM_END
S.frame_start, S.frame_end = START_F, END_F


def F(sec):
    return int(round(sec * FPS)) + 1


def L(i):
    l = LINES[f"L{i}"]
    return l["from"], l["from"] + l["dur"]


def W(i, k):
    return LINES[f"L{i}"]["words"][k]["s"]


def hold(obj, path, rest, val, t0, t1, ein=0.15, eout=0.22, interp="BEZIER"):
    """rest before t0 -> val from t0 to t1 -> rest after."""
    key(obj, path, F(t0 - ein), rest)
    key(obj, path, F(t0), val, interp)
    key(obj, path, F(t1), val)
    key(obj, path, F(t1 + eout), rest)


shR, foR = arms["R"]
shL, foL = arms["L"]
ARM_REST = (R(55), 0, 0)
EYE_W = [(eg, ir, br, br.location.copy(), ir.location.copy()) for eg, ir, br in eyes]

# ---------------------------------------------------------------- base pose at frame 1
key(guy, "rotation_euler", 1, (0, 0, R(14)))
for sh in (shR, shL):
    key(sh, "rotation_euler", 1, ARM_REST)
key(body, "location", 1, (0, 0, 0))
key(head, "rotation_euler", 1, (0, 0, 0))
key(mouth, "scale", 1, (0.1, 0.025, 0.03))
key(bmouth, "scale", 1, (0.07, 0.02, 0.025))
key(bbody, "location", 1, (0, 0, 0))
key(bbody, "rotation_euler", 1, (0, 0, 0))
key(bhead, "rotation_euler", 1, (0, 0, 0))
for s in ("L", "R"):
    key(barms[s], "rotation_euler", 1, (0, 0, 0))

# ---------------------------------------------------------------- lip flap on the real words + talking head bob
for l in DATA["lines"]:
    m, base, amp, hd = (mouth, (0.1, 0.025, 0.03), 0.075, head) if l["who"] == "me" else (bmouth, (0.07, 0.02, 0.025), 0.06, bhead)
    for k, w in enumerate(l["words"]):
        s, e = w["s"], w["e"]
        d = max(0.08, e - s)
        key(m, "scale", F(s) - 1, base)
        key(m, "scale", F(s + min(0.09, d / 2)), (base[0] * 1.08, base[1], base[2] + amp * (0.75 + 0.25 * (k % 2))))
        if d > 0.32:
            key(m, "scale", F(s + d * 0.55), (base[0], base[1], base[2] + amp * 0.35))
            key(m, "scale", F(s + d * 0.8), (base[0] * 1.08, base[1], base[2] + amp * 0.8))
        key(m, "scale", F(e), base)
    # head bob on every other word
    for k, w in enumerate(l["words"][::2]):
        sgn = 1 if k % 2 else -1
        key(hd, "rotation_euler", F(w["s"]), (R(2 * sgn), R(1.5 * sgn), R(3 * sgn)))
    key(hd, "rotation_euler", F(l["from"] + l["dur"] + 0.15), (0, 0, 0))

# ---------------------------------------------------------------- blinks
rnd = random.Random(4)
t = 1.4
while t < DATA["total"]:
    for eg, *_ in EYE_W:
        key(eg, "scale", F(t), (1, 1, 1))
        key(eg, "scale", F(t) + 2, (1, 1, 0.08))
        key(eg, "scale", F(t) + 4, (1, 1, 1))
    t += 2.6 + rnd.random() * 1.8
t = 2.1
while t < DATA["total"]:
    for e in beyes:
        key(e, "scale", F(t), (0.075, 0.02, 0.1))
        key(e, "scale", F(t) + 2, (0.075, 0.02, 0.012))
        key(e, "scale", F(t) + 4, (0.075, 0.02, 0.1))
    t += 3.1 + rnd.random() * 1.6

# ---------------------------------------------------------------- props
SUIT = mat("suit", "#2f8fa0", 0.35, coat=0.6)
suit = empty("suitcase", (-2.15, -0.35, 0))
rbox("suit_body", (0, 0, 0.45), (0.62, 0.3, 0.8), SUIT, 0.08, parent=suit)
rbox("suit_handle", (0, 0, 0.92), (0.26, 0.05, 0.12), CHAIR, 0.03, parent=suit)
for z in (0.25, 0.65):
    rbox(f"suit_band{z}", (0, -0.155, z), (0.64, 0.02, 0.06), CREAM, 0.01, parent=suit)
suit.rotation_euler = (0, 0, R(-12))
key(suit, "location", 1, (-2.15, -0.35, 3.2), "BACK")
key(suit, "location", F(0.55), (-2.15, -0.35, 0))

CONE = mat("cone", "#d9a25f", 0.6)
SCOOP1 = mat("scoop1", "#f6c8d4", 0.4, coat=0.5)
SCOOP2 = mat("scoop2", "#f4efe4", 0.4, coat=0.5)
ice = empty("icecream", (0.32, -0.55, 1.45))
bpy.ops.mesh.primitive_cone_add(radius1=0.11, depth=0.32, location=(0, 0, -0.16), rotation=(math.pi, 0, 0))
cone = bpy.context.object
cone.data.materials.append(CONE)
for c in list(cone.users_collection):
    c.objects.unlink(cone)
link(cone, ice)
sphere("scoop_a", (0, 0, 0.04), 0.12, SCOOP1, ice)
sphere("scoop_b", (0, 0, 0.19), 0.1, SCOOP2, ice)

# ---------------------------------------------------------------- the story, line by line
# L1: the guy is back from the beach, shades on, worried
key(shades, "location", 1, (0, -0.6, 0.5))
key(guy, "rotation_euler", 1, (0, 0, R(-75)), "BACK")
key(guy, "rotation_euler", F(0.7), (0, 0, R(14)))
a, b = L(1)
key(shR, "rotation_euler", F(a + 0.3), ARM_REST)
key(shR, "rotation_euler", F(a + 0.7), (R(140), 0, R(-25)))
key(shR, "rotation_euler", F(a + 1.6), (R(140), 0, R(-25)))
key(shR, "rotation_euler", F(a + 2.0), ARM_REST)
for eg, ir, br, l0, i0 in EYE_W:
    hold(br, "rotation_euler", br.rotation_euler.copy(), (0, -br.rotation_euler.y * 2.5, 0), W(1, 6), b)

# L2: robot pops up happy (it starts hidden behind the desk)
key(bot, "location", 1, (1.0, 0.45, -1.7), "CONSTANT")
key(bot, "scale", 1, (0.001, 0.001, 0.001), "CONSTANT")
a, b = L(2)
key(bot, "location", F(a - 0.35), (1.0, 0.45, -1.7), "BACK")
key(bot, "scale", F(a - 0.35), (0.001, 0.001, 0.001), "BACK")
key(bot, "location", F(a + 0.1), (1.0, 0.45, 0))
key(bot, "scale", F(a + 0.05), (1, 1, 1))
for e in beyes:
    hold(e, "scale", (0.075, 0.02, 0.1), (0.09, 0.02, 0.03), W(2, 3), b, 0.1, 0.2)
for s in ("L", "R"):
    hold(barms[s], "rotation_euler", (0, 0, 0), (R(150), 0, R(30 if s == "R" else -30)), W(2, 3), b, 0.15, 0.25, "BACK")

# L3: "جاهز؟!" shock, pushes the shades up (they stay on his head until L17)
a, b = L(3)
key(shades, "location", F(a), (0, -0.6, 0.5), "BACK")
key(shades, "location", F(a + 0.35), (0, -0.5, 0.95))
key(shR, "rotation_euler", F(a - 0.1), ARM_REST)
key(shR, "rotation_euler", F(a + 0.25), (R(160), 0, R(-10)))
key(shR, "rotation_euler", F(a + 0.7), (R(160), 0, R(-10)))
key(shR, "rotation_euler", F(a + 1.1), ARM_REST)
for eg, ir, br, l0, i0 in EYE_W:
    hold(eg, "scale", (1, 1, 1), (1.3, 1.2, 1.35), a + 0.15, b - 0.3, 0.1)
    hold(br, "location", l0, l0 + Vector((0, 0, 0.08)), a + 0.15, b - 0.3, 0.1)
hold(body, "location", (0, 0, 0), (0, 0.12, 0), a + 0.1, b - 0.4, 0.1, 0.3, "BACK")

# L4: robot explains, gestures
a, b = L(4)
hold(barms["L"], "rotation_euler", (0, 0, 0), (R(75), 0, R(-35)), a + 0.3, b - 0.3, 0.25, 0.3)

# L5: face palm, eyes closed
a, b = L(5)
hold(shL, "rotation_euler", ARM_REST, (R(165), 0, R(35)), a + 0.05, b, 0.25, 0.3)
for eg, *_ in EYE_W:
    hold(eg, "scale", (1, 1, 1), (1, 1, 0.1), a + 0.2, b - 0.2, 0.1)
hold(head, "rotation_euler", (0, 0, 0), (R(12), 0, R(-6)), a + 0.1, b - 0.1, 0.2, 0.3)

# L6: robot counts on its hand
a, b = L(6)
hold(barms["R"], "rotation_euler", (0, 0, 0), (R(80), 0, R(30)), a + 0.2, b - 0.2)
hold(bhead, "rotation_euler", (0, 0, 0), (R(-6), 0, R(-8)), a + 0.4, b - 0.4)

# L7: guy leans in, curious
a, b = L(7)
hold(body, "location", (0, 0, 0), (0, -0.16, -0.04), a - 0.1, b + 0.3, 0.2, 0.3)
hold(head, "rotation_euler", (0, 0, 0), (R(-4), R(8), R(10)), a - 0.1, b + 0.3, 0.2, 0.3)

# L8: robot presents the holo panel; tiles pop one by one
a, b = L(8)
key(panel, "scale", 1, (0, 0, 0), "CONSTANT")
key(panel, "scale", F(a + 1.2), (0, 0, 0), "BACK")
key(panel, "scale", F(a + 1.6), (1, 1, 1))
for i, tl in enumerate(tiles):
    key(tl, "scale", 1, (0, 0, 0), "CONSTANT")
    key(tl, "scale", F(W(8, 6)) + i * 2, (0, 0, 0), "BACK")
    key(tl, "scale", F(W(8, 6)) + i * 2 + 5, (1, 1, 1))
key(badge, "scale", 1, (0, 0, 0), "CONSTANT")
hold(barms["R"], "rotation_euler", (0, 0, 0), (R(70), 0, R(40)), a + 1.0, b + 0.2)

# L9: "١٤؟!" big shock
a, b = L(9)
for eg, ir, br, l0, i0 in EYE_W:
    hold(eg, "scale", (1, 1, 1), (1.45, 1.3, 1.5), a, b + 0.2, 0.08, 0.25, "BACK")
    hold(br, "location", l0, l0 + Vector((0, 0, 0.1)), a, b + 0.2, 0.08, 0.25)
hold(mouth, "scale", (0.1, 0.025, 0.03), (0.12, 0.025, 0.14), a + 0.05, b + 0.15, 0.06, 0.2)
hold(head, "rotation_euler", (0, 0, 0), (R(-12), 0, R(5)), a, b + 0.15, 0.08, 0.25)

# L10: robot happy bounce while listing
a, b = L(10)
for k, w in enumerate(LINES["L10"]["words"][3:]):
    key(bbody, "location", F(w["s"]) - 1, (0, 0, 0))
    key(bbody, "location", F(w["s"]) + 2, (0, 0, 0.1))
    key(bbody, "location", F(w["s"]) + 5, (0, 0, 0))
for e in beyes:
    hold(e, "scale", (0.075, 0.02, 0.1), (0.09, 0.02, 0.03), b - 1.0, b + 0.1)

# L11: guy jumps out of the chair, arms out
a, b = L(11)
hold(body, "location", (0, 0, 0), (0, -0.05, 0.38), a + 0.05, b + 0.2, 0.2, 0.35, "BACK")
hold(shR, "rotation_euler", ARM_REST, (R(100), 0, R(-55)), a + 0.1, b + 0.1, 0.2, 0.35)
hold(shL, "rotation_euler", ARM_REST, (R(100), 0, R(55)), a + 0.1, b + 0.1, 0.2, 0.35)
for eg, ir, br, l0, i0 in EYE_W:
    hold(eg, "scale", (1, 1, 1), (1.2, 1.15, 1.25), a + 0.1, b, 0.1)

# L12: robot shakes its head on "لا", then calm
a, b = L(12)
for k, ang in enumerate((0, 12, -12, 10, -8, 0)):
    key(bhead, "rotation_euler", F(a) + k * 3, (0, 0, R(ang)))
hold(barms["L"], "rotation_euler", (0, 0, 0), (R(60), 0, R(-25)), a + 1.6, b - 0.4)

# L13: guy tilts his head
a, b = L(13)
hold(head, "rotation_euler", (0, 0, 0), (R(4), R(-8), R(-12)), a, b + 0.2)

# L14: robot points forward
a, b = L(14)
hold(barms["R"], "rotation_euler", (0, 0, 0), (R(95), 0, R(15)), a + 0.3, b - 0.2)

# L15: annoyed: heavy lids, brows down, flat mouth
a, b = L(15)
for eg, ir, br, l0, i0 in EYE_W:
    hold(eg, "scale", (1, 1, 1), (1, 1, 0.5), a + 0.05, b + 0.3)
    hold(br, "location", l0, l0 - Vector((0, 0, 0.05)), a + 0.05, b + 0.3)
hold(head, "rotation_euler", (0, 0, 0), (R(6), 0, R(-8)), a, b + 0.3)

# L16: robot offers ice cream to the guy
a, b = L(16)
key(ice, "scale", 1, (0, 0, 0), "CONSTANT")
key(ice, "scale", F(W(16, 4)), (0, 0, 0), "BACK")
key(ice, "scale", F(W(16, 4)) + 8, (1, 1, 1))
key(ice, "location", F(W(16, 4)), (0.32, -0.55, 1.45))
key(ice, "location", F(b + 0.6), (-0.15, -0.6, 1.5))
hold(barms["L"], "rotation_euler", (0, 0, 0), (R(85), 0, R(-40)), W(16, 4) - 0.1, DATA["total"])
hold(bbody, "rotation_euler", (0, 0, 0), (0, 0, R(-18)), W(16, 4), DATA["total"])
for eg, ir, br, l0, i0 in EYE_W:
    hold(eg, "scale", (1, 1, 1), (1.15, 1.1, 1.2), b - 0.3, DATA["total"])

# L17: "يلا" smile, shades back down
a, b = L(17)
key(shades, "location", F(a), (0, -0.5, 0.95), "BACK")
key(shades, "location", F(a + 0.4), (0, -0.6, 0.5))
key(shR, "rotation_euler", F(a - 0.2), ARM_REST)
key(shR, "rotation_euler", F(a + 0.15), (R(160), 0, R(-10)))
key(shR, "rotation_euler", F(a + 0.5), (R(160), 0, R(-10)))
key(shR, "rotation_euler", F(a + 0.9), ARM_REST)
key(mouth, "scale", F(b + 0.1), (0.15, 0.025, 0.035))

# ---------------------------------------------------------------- cameras
def camera(name, lens, focus, fstop):
    c = bpy.data.cameras.new(name)
    c.lens = lens
    c.dof.use_dof = True
    c.dof.focus_object = focus
    c.dof.aperture_fstop = fstop
    return link(bpy.data.objects.new(name, c))


GUYH = Vector((-1.0, 0.5, 2.15))
BOTH = Vector((1.0, 0.45, 2.0))
MID = Vector((0.05, 0.4, 1.8))
shots = []


def shot(t0, t1, p0, p1, aim0, aim1=None, lens=(40, 40), focus=None, fstop=1.0, shake=0.0, ease="BEZIER", fast=None):
    """One camera from t0 to t1. fast = seconds for a whip/crash move, then a slow settle."""
    i = len(shots)
    cam = camera(f"cam{i:02d}", lens[0], focus, fstop)
    tgt = empty(f"aim{i:02d}", tuple(aim0))
    tr = cam.constraints.new("TRACK_TO")
    tr.target = tgt
    tr.track_axis = "TRACK_NEGATIVE_Z"
    tr.up_axis = "UP_Y"
    f0, f1 = F(t0), F(t1)
    p0, p1 = Vector(p0), Vector(p1)
    if fast:
        mid = p0.lerp(p1, 0.85)
        key(cam, "location", f0, p0, "EXPO")
        key(cam, "location", F(t0 + fast), mid)
        key(cam, "location", f1, p1)
    else:
        key(cam, "location", f0, p0, ease)
        key(cam, "location", f1, p1)
    if aim1 is not None:
        key(tgt, "location", f0, tuple(aim0))
        key(tgt, "location", f1, tuple(aim1))
    key(cam.data, "lens", f0, lens[0])
    key(cam.data, "lens", f1, lens[1])
    if shake:
        n = 0
        for f in range(F(t0 + (fast or 0)), f1, 2):
            k = shake * max(0.0, 1 - n / 14)
            if k <= 0.001:
                break
            j = Vector((rnd.uniform(-k, k), rnd.uniform(-k, k) * 0.4, rnd.uniform(-k, k)))
            key(cam, "location", f, p0.lerp(p1, (f - f0) / max(1, f1 - f0)) + j)
            n += 1
    shots.append((f0, cam))
    return cam


def orbit(t0, t1, center, radius, ang0, ang1, h0, h1, lens, focus, fstop=0.9):
    """Orbit around center; angle 0 = straight in front (-Y)."""
    def pos(a, h):
        return (center.x + radius * math.sin(R(a)), center.y - radius * math.cos(R(a)), h)
    cam = shot(t0, t1, pos(ang0, h0), pos(ang1, h1), center, lens=lens, focus=focus, fstop=fstop)
    n = 8
    for k in range(n + 1):
        u = k / n
        key(cam, "location", F(t0 + (t1 - t0) * u), pos(ang0 + (ang1 - ang0) * u, h0 + (h1 - h0) * u))


l1a, l1b = L(1)
shot(0, 2.3, (-3.6, -7.5, 0.9), (-2.3, -5.3, 1.3), (-1.0, 0.5, 1.5), lens=(24, 28), focus=head, fstop=1.8)
shot(2.3, l1b + 0.1, (-0.85, -4.2, 2.25), (-0.95, -2.55, 2.25), GUYH, lens=(45, 45), focus=head, fstop=0.8, shake=0.05, fast=0.35)
a, b = L(2)
orbit(a - 0.4, b + 0.1, BOTH, 3.5, -55, -5, 1.9, 2.3, (38, 40), bhead)
a, b = L(3)
shot(a - 0.12, b + 0.1, (-0.55, -4.8, 2.45), (-0.92, -2.3, 2.3), GUYH, lens=(45, 45), focus=head, fstop=0.8, shake=0.06, fast=0.3)
a, b = L(4)
shot(a - 0.12, b + 0.1, (1.35, -4.3, 2.1), (1.15, -3.5, 2.05), BOTH, lens=(45, 58), focus=bhead, fstop=0.8)
a, b = L(5)
shot(a - 0.12, b + 0.1, (-3.3, -2.9, 2.3), (-3.0, -2.5, 2.2), GUYH, lens=(50, 50), focus=head, fstop=0.8)
a, b = L(6)
shot(a - 0.12, b + 0.1, (-0.4, -4.0, 2.1), (2.3, -3.8, 2.0), (0.5, 0.45, 1.9), (1.4, 0.45, 1.95), lens=(35, 35), focus=bhead, fstop=1.0)
a, b = L(7)
shot(a - 0.12, b + 0.1, (2.3, -1.5, 2.6), (2.2, -1.35, 2.55), GUYH, lens=(45, 45), focus=head, fstop=0.7)
a, b = L(8)
shot(a - 0.12, b + 0.1, (1.7, -4.7, 1.0), (1.55, -4.3, 2.9), (1.5, 0.3, 1.95), lens=(30, 30), focus=panel, fstop=1.4)
a, b = L(9)
# dolly zoom (vertigo): pull back while zooming in
shot(a - 0.12, b + 0.25, (-0.95, -2.4, 2.25), (-0.95, -5.4, 2.25), GUYH, lens=(30, 62), focus=head, fstop=1.0)
a, b = L(10)
orbit(a - 0.12, b + 0.1, BOTH, 3.6, 40, -10, 2.3, 2.0, (40, 40), bhead)
a, b = L(11)
shot(a - 0.12, b + 0.1, (-0.6, -3.7, 1.1), (-0.85, -2.8, 1.45), (-1.0, 0.5, 2.3), lens=(30, 32), focus=head, fstop=0.9, shake=0.05, fast=0.3)
a, b = L(12)
shot(a - 0.12, a + 3.2, (0.9, -4.0, 2.1), (1.0, -3.6, 2.05), BOTH, lens=(42, 42), focus=bhead, fstop=0.8)
shot(a + 3.2, b + 0.1, (0.25, -7.4, 2.7), (0.1, -6.0, 2.4), MID, lens=(32, 32), focus=bhead, fstop=2.0)
a, b = L(13)
shot(a - 0.12, b + 0.1, (-1.9, -6.1, 2.0), (1.6, -6.1, 2.0), MID, lens=(35, 35), focus=head, fstop=2.0)
a, b = L(14)
shot(a - 0.12, b + 0.1, (1.0, -5.0, 2.2), (1.05, -3.4, 2.05), BOTH, lens=(35, 45), focus=bhead, fstop=0.9)
a, b = L(15)
shot(a - 0.12, b + 0.1, (-0.8, -2.9, 1.7), (-0.85, -2.6, 1.8), GUYH, lens=(55, 55), focus=head, fstop=0.8, shake=0.012)
a, b = L(16)
shot(a - 0.12, b - 1.2, (1.5, -3.9, 1.9), (1.3, -3.6, 1.95), BOTH, lens=(40, 40), focus=bhead, fstop=0.9)
shot(b - 1.2, b + 0.1, (-0.25, -3.2, 1.7), (-0.4, -2.9, 1.75), (-0.4, -0.3, 1.75), lens=(40, 45), focus=ice, fstop=1.0)
a, b = L(17)
shot(a - 0.12, DATA["total"], (0.0, -4.4, 2.2), (0.0, -9.6, 5.2), MID, lens=(32, 32), focus=head, fstop=2.5)

for f0, cam in shots:
    m = S.timeline_markers.new(cam.name, frame=f0)
    m.camera = cam
S.camera = shots[0][1]

# ---------------------------------------------------------------- render
r = S.render
r.engine = "CYCLES"
S.cycles.device = "CPU"
S.cycles.samples = SAMPLES
S.cycles.use_adaptive_sampling = True
S.cycles.use_denoising = True
S.cycles.max_bounces = 4
S.cycles.diffuse_bounces = 2
S.cycles.glossy_bounces = 2
S.cycles.transmission_bounces = 2
r.use_persistent_data = True
r.use_motion_blur = True
r.motion_blur_shutter = 0.6
r.resolution_x = RES
r.resolution_y = int(RES * 16 / 9)
r.resolution_percentage = 100
S.view_settings.view_transform = "AgX"
S.view_settings.look = "AgX - Medium High Contrast"
r.image_settings.file_format = "PNG"

if PREVIEWS:
    for pf in PREVIEWS:
        S.frame_set(pf)
        for mk in sorted(S.timeline_markers, key=lambda m: m.frame):
            if mk.frame <= pf:
                S.camera = mk.camera
        r.filepath = str(OUT / f"p_{pf:04d}.png")
        bpy.ops.render.render(write_still=True)
else:
    r.filepath = str(OUT / "f_")
    bpy.ops.render.render(animation=True)
print("FILM_END", FILM_END)
