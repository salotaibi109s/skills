"""Dabbirha 3D test scene (Blender 5.2, Cycles CPU).

Two original characters: a young guy in a hoodie, and a Claude robot in the Duet palette
(cream #FAFAF8, orange #D97757, ink #141413). Night office, city window, string lights.
Three shots with camera action (whip push-in, orbit, crash zoom + shake), motion blur and DOF.

    python toon_test.py OUT_DIR [--preview FRAME] [--res 720]
Renders a PNG sequence to OUT_DIR (assemble with ffmpeg) or one preview frame.
"""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

args = sys.argv[1:]
OUT = Path(args[0])
PREVIEW = int(args[args.index("--preview") + 1]) if "--preview" in args else None
RES = int(args[args.index("--res") + 1]) if "--res" in args else 720
SAMPLES = int(args[args.index("--samples") + 1]) if "--samples" in args else 32
FPS = 24
END = int(args[args.index('--end') + 1]) if '--end' in args else 444

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.fps = FPS
START = int(args[args.index('--start') + 1]) if '--start' in args else 1
S.frame_start, S.frame_end = START, END
PREFS = bpy.context.preferences.edit

# ---------------------------------------------------------------- helpers
def hexrgb(h, a=1.0):
    h = h.lstrip("#")
    srgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [(c / 12.92) if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb]
    return (*lin, a)


def mat(name, color, rough=0.5, emit=None, strength=0.0, coat=0.0, metal=0.0, image=None):
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = hexrgb(color)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    p.inputs["Coat Weight"].default_value = coat
    if emit:
        p.inputs["Emission Color"].default_value = hexrgb(emit)
        p.inputs["Emission Strength"].default_value = strength
    if image is not None:
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = image
        nt.links.new(tex.outputs["Color"], p.inputs["Base Color"])
        nt.links.new(tex.outputs["Color"], p.inputs["Emission Color"])
        p.inputs["Emission Strength"].default_value = strength
    return m


def link(obj, parent=None):
    if obj.name not in S.collection.objects:
        S.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def empty(name, loc=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None)
    e.location = loc
    return link(e, parent)


def smooth(obj, subdiv=0):
    for poly in obj.data.polygons:
        poly.use_smooth = True
    if subdiv:
        mod = obj.modifiers.new("sub", "SUBSURF")
        mod.levels = mod.render_levels = subdiv
    return obj


def sphere(name, loc, scale, m, parent=None, seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=1, location=(0, 0, 0))
    o = bpy.context.object
    o.name = name
    for c in list(o.users_collection):
        c.objects.unlink(o)
    link(o, parent)
    o.location = loc
    o.scale = scale if isinstance(scale, (tuple, list)) else (scale,) * 3
    o.data.materials.append(m)
    return smooth(o)


def rbox(name, loc, size, m, bevel=0.1, parent=None, seg=5):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
    o = bpy.context.object
    o.name = name
    for c in list(o.users_collection):
        c.objects.unlink(o)
    link(o, parent)
    o.location = loc
    o.scale = size
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new("bevel", "BEVEL")
    b.width = bevel
    b.segments = seg
    b.limit_method = "NONE"
    o.data.materials.append(m)
    return smooth(o)


def cyl(name, loc, r, depth, m, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=r, depth=depth)
    o = bpy.context.object
    o.name = name
    for c in list(o.users_collection):
        c.objects.unlink(o)
    link(o, parent)
    o.location = loc
    o.rotation_euler = rot
    o.data.materials.append(m)
    return smooth(o)


def key(obj, path, frame, value, interp="BEZIER"):
    PREFS.keyframe_new_interpolation_type = interp
    setattr(obj, path, value)
    obj.keyframe_insert(path, frame=frame)


# ---------------------------------------------------------------- palette / materials
SKIN = mat("skin", "#e0aa84", 0.55)
SKIN_D = mat("skin_d", "#c78a63", 0.6)
HAIR = mat("hair", "#24170f", 0.6, coat=0.2)
HAIR_FADE = mat("hair_fade", "#4a3628", 0.8)
HOODIE = mat("hoodie", "#2f6f73", 0.8)          # teal-green hoodie
HOODIE_D = mat("hoodie_d", "#22575a", 0.85)
STRING = mat("string", "#f2efe8", 0.6)
WHITE = mat("eyewhite", "#f7f7f5", 0.2)
IRIS = mat("iris", "#3a2414", 0.15, coat=1.0)
SHINE = mat("shine", "#ffffff", 0.1, emit="#ffffff", strength=6)
BROW = mat("brow", "#1d130c", 0.7)
MOUTH = mat("mouth", "#2a0c0c", 0.6)
GLASS = mat("glass", "#0c0c10", 0.05, coat=1.0, metal=0.3)

CREAM = mat("cream", "#f4efe4", 0.35, coat=0.6)  # Duet cream (slightly warm so it reads in night light)
ORANGE = mat("orange", "#d97757", 0.4, coat=0.4)
INK = mat("ink", "#141413", 0.25, coat=1.0)
GLOW = mat("glow", "#d97757", 0.3, emit="#ff4d12", strength=1.5)  # lower strength keeps the orange saturated under AgX
GLOW_SOFT = mat("glow_soft", "#d97757", 0.3, emit="#e8501f", strength=0.6)

WOOD = mat("wood", "#6e4a31", 0.45, coat=0.3)
WOOD_D = mat("wood_d", "#3f2a1c", 0.6)
CHAIR = mat("chair", "#1c1d24", 0.5)
ALU = mat("alu", "#c8ccd4", 0.25, metal=0.8)
SCREEN = mat("screen", "#1d6b78", 0.3, emit="#3fd0d0", strength=1.6)
FLOOR = mat("floor", "#16121f", 0.6)
BULB = mat("bulb", "#ffd59a", 0.3, emit="#ffc777", strength=18)

# ---------------------------------------------------------------- city backdrop image
def city_image(path):
    from PIL import Image, ImageDraw, ImageFilter
    import random
    rnd = random.Random(11)
    W, H = 2048, 1400
    im = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(im)
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=(int(10 + 40 * t), int(16 + 22 * t), int(46 + 40 * t)))
    for layer in range(3):
        x = -20
        while x < W:
            bw = rnd.randint(70, 190)
            bh = int(H * (0.35 + rnd.random() * 0.5) * (1 - layer * 0.16))
            top = H - bh
            d.rectangle([x, top, x + bw, H], fill=[(16, 22, 48), (20, 27, 58), (26, 32, 66)][layer])
            for wy in range(top + 14, H - 8, 24):
                for wx in range(x + 8, x + bw - 12, 18):
                    if rnd.random() < 0.5:
                        warm = rnd.random() < 0.72
                        c = (255, rnd.randint(185, 235), rnd.randint(110, 170)) if warm else (150, 205, 255)
                        d.rectangle([wx, wy, wx + 9, wy + 13], fill=c)
            x += bw + rnd.randint(4, 14)
    im.save(path)
    return path


OUT.mkdir(parents=True, exist_ok=True)
city_path = city_image(str(OUT / "_city.png"))
CITY = mat("city", "#ffffff", 1.0, image=bpy.data.images.load(city_path), strength=1.1)

# ---------------------------------------------------------------- environment
world = bpy.data.worlds.new("w")
S.world = world
world.node_tree.nodes["Background"].inputs["Color"].default_value = hexrgb("#0b1022")
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.4

bpy.ops.mesh.primitive_plane_add(size=1)
win = bpy.context.object
win.name = "city"
win.scale = (16, 10, 1)
win.rotation_euler = (math.radians(90), 0, 0)
win.location = (0, 7, 3.2)
win.data.materials.append(CITY)
for x in (-4.2, 0.0, 4.2):
    rbox(f"mullion{x}", (x, 6.8, 3.2), (0.14, 0.1, 10), CHAIR, 0.02)
rbox("floor", (0, 2, -0.02), (20, 16, 0.04), FLOOR, 0.0)
for i in range(22):
    x = -6.3 + i * 0.6
    z = 4.3 - math.sin(i / 21 * math.pi) * 0.55
    sphere(f"bulb{i}", (x, 4.2, z), 0.07, BULB, seg=12)

# lights
def area(name, loc, rot, size, energy, color):
    l = bpy.data.lights.new(name, "AREA")
    l.size = size
    l.energy = energy
    l.color = hexrgb(color)[:3]
    o = bpy.data.objects.new(name, l)
    o.location = loc
    o.rotation_euler = [math.radians(a) for a in rot]
    return link(o)

area("key", (-2.5, -3.5, 4.0), (55, 0, -35), 3.0, 900, "#ffd9b8")
area("rim", (2.8, 3.0, 3.2), (-60, 0, 150), 2.5, 700, "#7fd6ff")
area("rim2", (-3.0, 3.0, 2.8), (-60, 0, -150), 2.0, 450, "#b49cff")
area("fill", (0, -4.0, 1.4), (85, 0, 0), 4.0, 160, "#9fb2ff")

# ---------------------------------------------------------------- desk + props
rbox("desk", (0, 0, 0.72), (3.8, 1.3, 0.1), WOOD, 0.03)
rbox("desk_front", (0, -0.6, 0.36), (3.7, 0.06, 0.7), WOOD_D, 0.02)
lap = empty("laptop", (-0.55, -0.1, 0.78))
lap.rotation_euler = (0, 0, math.radians(18))
rbox("lap_base", (0, 0, 0.01), (0.62, 0.42, 0.025), ALU, 0.01, parent=lap)
lid = rbox("lap_lid", (0, 0.2, 0.2), (0.62, 0.02, 0.4), ALU, 0.01, parent=lap)
lid.rotation_euler = (math.radians(-12), 0, 0)
rbox("lap_screen", (0, 0.188, 0.2), (0.56, 0.005, 0.34), SCREEN, 0.0, parent=lap).rotation_euler = (math.radians(-12), 0, 0)
cyl("mug", (-1.45, -0.25, 0.88), 0.09, 0.2, ORANGE)

# holo panel with video tiles (appears in shot 2)
panel = empty("panel", (2.25, 0.2, 1.85))
panel.rotation_euler = (0, 0, math.radians(-32))
PANEL_M = mat("panel", "#0f1726", 0.3, emit="#132237", strength=0.6)
rbox("panel_bg", (0, 0, 0), (1.1, 0.03, 1.35), PANEL_M, 0.05, parent=panel)
tile_cols = ["#d97757", "#3fb8b0", "#6d7cff", "#f2b84b", "#e06d8a", "#5fcf7a"]
tiles = []
for r in range(4):
    for c in range(3):
        col = tile_cols[(r * 3 + c) % len(tile_cols)]
        tm = mat(f"tile{r}{c}", col, 0.4, emit=col, strength=1.4)
        t = rbox(f"tile{r}{c}", (-0.33 + c * 0.33, -0.03, 0.45 - r * 0.3), (0.26, 0.02, 0.24), tm, 0.03, parent=panel)
        tiles.append(t)
CHECK = mat("check", "#5fcf7a", 0.3, emit="#7dff9e", strength=4)
badge = sphere("badge", (0.5, -0.08, 0.68), (0.13, 0.05, 0.13), CHECK, parent=panel)

# ---------------------------------------------------------------- the guy
guy = empty("guy", (-1.0, 0.55, 0))
chair = empty("chair", (0, 0, 0), guy)
rbox("chair_back", (0, 0.45, 1.25), (0.95, 0.16, 1.0), CHAIR, 0.12, parent=chair)
rbox("chair_seat", (0, 0.1, 0.55), (0.9, 0.8, 0.14), CHAIR, 0.06, parent=chair)
cyl("chair_post", (0, 0.1, 0.25), 0.05, 0.5, ALU, parent=chair)

body = empty("guy_body", (0, 0, 0), guy)
sphere("torso", (0, 0, 1.05), (0.56, 0.42, 0.55), HOODIE, body)
sphere("belly", (0, -0.06, 0.82), (0.5, 0.38, 0.32), HOODIE, body)
hood = bpy.ops.mesh.primitive_torus_add(major_radius=0.3, minor_radius=0.09, location=(0, 0.02, 1.52))
hood = bpy.context.object
hood.data.materials.append(HOODIE_D)
smooth(hood)
for c in list(hood.users_collection):
    c.objects.unlink(hood)
link(hood, body)
for s in (-1, 1):
    cyl(f"string{s}", (s * 0.1, -0.4, 1.32), 0.018, 0.28, STRING, parent=body)
cyl("neck", (0, 0, 1.55), 0.13, 0.2, SKIN, parent=body)

# arms: shoulder pivots
arms = {}
for s, nm in ((-1, "L"), (1, "R")):
    sh = empty(f"shoulder{nm}", (s * 0.5, 0, 1.3), body)
    sphere(f"upper{nm}", (0, -0.12, -0.22), (0.15, 0.15, 0.3), HOODIE, sh)
    fore = empty(f"elbow{nm}", (0, -0.2, -0.45), sh)
    sphere(f"fore{nm}", (0, -0.22, 0), (0.13, 0.28, 0.13), HOODIE, fore)
    sphere(f"hand{nm}", (0, -0.5, 0.02), 0.11, SKIN, fore)
    arms[nm] = (sh, fore)

head = empty("guy_head", (0, 0, 1.62), body)
sphere("head", (0, 0, 0.5), (0.56, 0.53, 0.58), SKIN, head, seg=48)
for s in (-1, 1):
    sphere(f"ear{s}", (s * 0.56, 0.02, 0.48), (0.07, 0.11, 0.14), SKIN, head)
# hair: young modern cut, smooth swept fringe + short faded sides (no beard)
sphere("hair_cap", (0, 0.08, 0.68), (0.59, 0.57, 0.45), HAIR, head, seg=48)
fr = sphere("fringe", (0.06, -0.3, 0.9), (0.5, 0.26, 0.17), HAIR, head, seg=48)
fr.rotation_euler = (math.radians(-18), 0, math.radians(-8))
tip = sphere("fringe_tip", (0.3, -0.42, 0.86), (0.2, 0.12, 0.1), HAIR, head)
tip.rotation_euler = (0, math.radians(20), 0)
for s in (-1, 1):
    sphere(f"side{s}", (s * 0.53, 0.06, 0.6), (0.06, 0.32, 0.16), HAIR_FADE, head)

eyes = []
for s in (-1, 1):
    eg = empty(f"eye{s}", (s * 0.2, -0.47, 0.55), head)
    sphere(f"white{s}", (0, 0, 0), (0.135, 0.1, 0.15), WHITE, eg)
    ir = sphere(f"iris{s}", (0, -0.085, -0.01), (0.075, 0.04, 0.085), IRIS, eg)
    sphere(f"shine{s}", (0.03, -0.12, 0.04), 0.018, SHINE, eg)
    br = rbox(f"brow{s}", (s * 0.2, -0.5, 0.78), (0.2, 0.05, 0.05), BROW, 0.02, parent=head)
    br.rotation_euler = (0, s * math.radians(-8), 0)
    eyes.append((eg, ir, br))
sphere("nose", (0, -0.56, 0.43), (0.055, 0.055, 0.065), SKIN_D, head)
mouth = sphere("mouth", (0, -0.5, 0.26), (0.1, 0.025, 0.03), MOUTH, head)

# sunglasses (start on the face)
shades = empty("shades", (0, -0.58, 0.57), head)
for s in (-1, 1):
    rbox(f"lens{s}", (s * 0.19, 0, 0), (0.27, 0.04, 0.17), GLASS, 0.06, parent=shades)
rbox("bridge", (0, 0, 0.04), (0.14, 0.03, 0.03), GLASS, 0.01, parent=shades)
for s in (-1, 1):
    rbox(f"temple{s}", (s * 0.33, 0.22, 0.02), (0.03, 0.45, 0.03), GLASS, 0.01, parent=shades)

# ---------------------------------------------------------------- the Claude robot (Duet palette)
bot = empty("bot", (1.0, 0.45, 0))
bbody = empty("bot_body", (0, 0, 0), bot)
sphere("bot_torso", (0, 0, 1.0), (0.5, 0.42, 0.55), ORANGE, bbody)
for i, z in enumerate((1.18, 0.98)):
    sphere(f"button{i}", (0, -0.41, z), 0.045, CREAM, bbody)
barms = {}
for s, nm in ((-1, "L"), (1, "R")):
    sh = empty(f"b_sh{nm}", (s * 0.48, 0, 1.25), bbody)
    sphere(f"b_arm{nm}", (s * 0.08, -0.05, -0.25), (0.12, 0.12, 0.3), ORANGE, sh)
    sphere(f"b_hand{nm}", (s * 0.12, -0.08, -0.55), 0.12, CREAM, sh)
    barms[nm] = sh

bhead = empty("bot_head", (0, 0, 1.5), bbody)
rbox("bot_skull", (0, 0, 0.5), (1.2, 0.95, 0.95), CREAM, 0.26, parent=bhead, seg=8)
rbox("bot_face", (0, -0.45, 0.5), (0.92, 0.06, 0.68), INK, 0.16, parent=bhead, seg=6)
for s in (-1, 1):
    cyl(f"bot_ear{s}", (s * 0.62, 0, 0.5), 0.17, 0.1, ORANGE, rot=(0, math.radians(90), 0), parent=bhead)
beyes = []
for s in (-1, 1):
    e = sphere(f"bot_eye{s}", (s * 0.2, -0.49, 0.58), (0.075, 0.02, 0.1), GLOW, bhead)
    beyes.append(e)
for s in (-1, 1):
    sphere(f"bot_cheek{s}", (s * 0.33, -0.49, 0.42), (0.06, 0.01, 0.04), GLOW_SOFT, bhead)
bmouth = sphere("bot_mouth", (0, -0.49, 0.36), (0.07, 0.02, 0.025), GLOW, bhead)

# antenna: Duet hand-drawn loop in ink, orange blob at the tip
cu = bpy.data.curves.new("loop", "CURVE")
cu.dimensions = "3D"
cu.bevel_depth = 0.022
cu.bevel_resolution = 4
sp = cu.splines.new("BEZIER")
pts = [(0, 0, 0.98), (0.05, 0, 1.12), (-0.08, 0, 1.2), (0.0, 0, 1.08), (0.12, 0, 1.18), (0.06, 0, 1.36)]
sp.bezier_points.add(len(pts) - 1)
for bp, p in zip(sp.bezier_points, pts):
    bp.co = p
    bp.handle_left_type = bp.handle_right_type = "AUTO"
ant = bpy.data.objects.new("antenna", cu)
ant.data.materials.append(INK)
link(ant, bhead)
sphere("blob", (0.06, 0, 1.42), (0.11, 0.1, 0.09), ORANGE, bhead)

# ---------------------------------------------------------------- animation
# shot 1 (1-34): whip push-in; the guy spins his chair in, waves; the robot pops up behind the desk
key(guy, "rotation_euler", 1, (0, 0, math.radians(-70)), "BACK")
key(guy, "rotation_euler", 16, (0, 0, math.radians(14)))
key(bot, "location", 1, (1.0, 0.45, -1.6), "CONSTANT")
key(bot, "scale", 1, (0.001, 0.001, 0.001), "CONSTANT")
key(bot, "scale", 12, (0.001, 0.001, 0.001), "BACK")
key(bot, "scale", 22, (1, 1, 1))  # hidden until the pop
key(bot, "location", 12, (1.0, 0.45, -1.6), "BACK")
key(bot, "location", 24, (1.0, 0.45, 0.0))
shR, foR = arms["R"]
shL, foL = arms["L"]
for sh in (shR, shL):
    key(sh, "rotation_euler", 1, (math.radians(55), 0, 0))
key(shR, "rotation_euler", 16, (math.radians(55), 0, 0), "BACK")
key(shR, "rotation_euler", 22, (math.radians(150), 0, math.radians(-25)))
for f, z in ((22, -20), (26, 15), (30, -20), (34, 10)):
    key(foR, "rotation_euler", f, (0, math.radians(z), 0))
key(shR, "rotation_euler", 36, (math.radians(150), 0, math.radians(-25)))
key(shR, "rotation_euler", 44, (math.radians(55), 0, 0))
key(shL, "rotation_euler", 44, (math.radians(55), 0, 0))

# robot talks + panel tiles pop (shot 2: 35-80)
key(bhead, "rotation_euler", 30, (0, 0, 0))
for f in range(36, 76, 4):
    key(bmouth, "scale", f, (0.07, 0.02, 0.025))
    key(bmouth, "scale", f + 2, (0.08, 0.02, 0.07 + 0.03 * ((f // 4) % 2)))
key(bmouth, "scale", 78, (0.09, 0.02, 0.035))
for f, r in ((36, 0), (46, 6), (56, -5), (66, 4), (76, 0)):
    key(bhead, "rotation_euler", f, (0, math.radians(r * 0.5), math.radians(r)))
key(barms["R"], "rotation_euler", 40, (0, 0, 0), "BACK")
key(barms["R"], "rotation_euler", 48, (math.radians(70), 0, math.radians(30)))
key(barms["R"], "rotation_euler", 76, (math.radians(70), 0, math.radians(30)))
for e in beyes:
    for f in (60, 63):
        key(e, "scale", f, (0.075, 0.02, 0.1 if f == 60 else 0.012))
    key(e, "scale", 66, (0.075, 0.02, 0.1))
key(panel, "scale", 1, (0, 0, 0))
key(panel, "scale", 40, (0, 0, 0), "BACK")
key(panel, "scale", 50, (1, 1, 1))
for i, t in enumerate(tiles):
    key(t, "scale", 1, (0, 0, 0))
    key(t, "scale", 48 + i * 2, (0, 0, 0), "BACK")
    key(t, "scale", 54 + i * 2, (1, 1, 1))
key(badge, "scale", 1, (0, 0, 0))
key(badge, "scale", 74, (0, 0, 0), "BACK")
key(badge, "scale", 80, (0.13, 0.05, 0.13))

# guy blinks; shot 3 (81-120): pushes the shades up, eyes go wide, jaw drops
for eg, ir, br in eyes:
    key(eg, "scale", 1, (1, 1, 1))
    for f in (26, 29):
        key(eg, "scale", f, (1, 1, 1 if f == 26 else 0.1))
    key(eg, "scale", 32, (1, 1, 1))
    key(eg, "scale", 92, (1, 1, 1), "BACK")
    key(eg, "scale", 100, (1.3, 1.2, 1.35))
    key(br, "location", 92, br.location.copy(), "BACK")
    key(br, "location", 100, br.location + Vector((0, 0, 0.08)))
key(shades, "location", 82, (0, -0.58, 0.57), "BACK")
key(shades, "location", 90, (0, -0.5, 0.95))
key(shR, "rotation_euler", 80, (math.radians(55), 0, 0))
key(shR, "rotation_euler", 86, (math.radians(160), 0, math.radians(-10)))
key(shR, "rotation_euler", 96, (math.radians(160), 0, math.radians(-10)))
key(shR, "rotation_euler", 104, (math.radians(55), 0, 0))
key(mouth, "scale", 92, (0.1, 0.025, 0.03), "BACK")
key(mouth, "scale", 100, (0.1, 0.025, 0.12))
key(head, "rotation_euler", 92, (0, 0, 0), "BACK")
key(head, "rotation_euler", 100, (math.radians(-10), 0, math.radians(4)))
key(body, "location", 92, (0, 0, 0), "BACK")
key(body, "location", 100, (0, 0.12, 0))

# ---------------------------------------------------------------- cameras (cut with markers)
def camera(name, lens, focus_obj, fstop):
    c = bpy.data.cameras.new(name)
    c.lens = lens
    c.dof.use_dof = True
    c.dof.focus_object = focus_obj
    c.dof.aperture_fstop = fstop
    o = bpy.data.objects.new(name, c)
    return link(o)


def aim(cam, target):
    tr = cam.constraints.new("TRACK_TO")
    tr.target = target
    tr.track_axis = "TRACK_NEGATIVE_Z"
    tr.up_axis = "UP_Y"


t1 = empty("t1", (0, 0.4, 1.55))
t2 = empty("t2", (1.45, 0.3, 1.95))
t3 = empty("t3", (-1.0, 0.4, 2.2))
cam1 = camera("cam1", 32, t1, 0.9)
aim(cam1, t1)
key(cam1, "location", 1, (-1.2, -9.5, 3.6), "BEZIER")
key(cam1, "location", 18, (-0.2, -5.4, 2.1))
key(cam1, "location", 34, (0.05, -5.0, 2.0))
cam2 = camera("cam2", 40, bhead, 0.7)
aim(cam2, t2)
key(cam2, "location", 35, (0.7, -4.3, 2.2))
key(cam2, "location", 80, (1.2, -3.9, 2.1))
cam3 = camera("cam3", 45, head, 0.7)
aim(cam3, t3)
key(cam3, "location", 81, (-0.6, -4.2, 2.3))
key(cam3, "location", 92, (-0.75, -3.4, 2.3), "BEZIER")
# crash zoom + shake on the reaction
key(cam3, "location", 98, (-0.9, -2.6, 2.35))
for i, f in enumerate(range(100, 121, 2)):
    j = 0.03 * (1 if i % 2 else -1) * (1 - i / 11)
    key(cam3, "location", f, (-0.9 + j, -2.5, 2.35 + j * 0.6))
for f, c in ((1, cam1), (35, cam2), (81, cam3)):
    m = S.timeline_markers.new(c.name, frame=f)
    m.camera = c
S.camera = cam1

# ---------------------------------------------------------------- extra clips for the edit (121-444)
# Each clip is a short loop-able shot; Remotion cuts between them on the dialogue.
#   121-180 guy talks      181-228 robot happy    229-276 guy remembers
#   277-336 guy in shades  337-384 two-shot "yalla" 385-444 robot talks (panel out of frame)
R = math.radians
E0 = [(eg.scale.copy(), br.location.copy()) for eg, ir, br in eyes]


def reset_guy(f, shades_on):
    for (eg, ir, br), (s0, l0) in zip(eyes, E0):
        key(eg, "scale", f, (1, 1, 1), "CONSTANT")
        key(br, "location", f, l0, "CONSTANT")
    key(mouth, "scale", f, (0.1, 0.025, 0.03), "CONSTANT")
    key(head, "rotation_euler", f, (0, 0, 0), "CONSTANT")
    key(body, "location", f, (0, 0, 0), "CONSTANT")
    key(shades, "location", f, (0, -0.6, 0.5) if shades_on else (0, -0.5, 0.95), "CONSTANT")
    key(shR, "rotation_euler", f, (R(55), 0, 0), "CONSTANT")
    key(shL, "rotation_euler", f, (R(55), 0, 0), "CONSTANT")
    key(guy, "rotation_euler", f, (0, 0, R(14)), "CONSTANT")


def talk(m, f0, f1, base, amp, step=4):
    for f in range(f0, f1 - 2, step):
        key(m, "scale", f, base)
        key(m, "scale", f + step // 2, (base[0] * 1.1, base[1], base[2] + amp * (0.7 + 0.3 * ((f // step) % 2))))
    key(m, "scale", f1, base)


# guy talks (121-180)
reset_guy(121, False)
talk(mouth, 124, 176, (0.1, 0.025, 0.03), 0.07)
for f, a, b in ((121, 0, 0), (134, -4, 5), (148, 3, -4), (162, -3, 3), (176, 0, 0)):
    key(head, "rotation_euler", f, (R(a * 0.5), R(b * 0.4), R(b)))
key(shL, "rotation_euler", 130, (R(55), 0, 0), "BACK")
key(shL, "rotation_euler", 140, (R(95), 0, R(25)))
key(shL, "rotation_euler", 170, (R(95), 0, R(25)))

# robot happy: eyes squint into smiles, bounce, both arms up (181-228)
for e in beyes:
    key(e, "scale", 181, (0.075, 0.02, 0.1), "BACK")
    key(e, "scale", 188, (0.09, 0.02, 0.03))
    key(e, "scale", 224, (0.09, 0.02, 0.03))
key(bmouth, "scale", 181, (0.07, 0.02, 0.025), "BACK")
key(bmouth, "scale", 188, (0.12, 0.02, 0.05))
for f, z in ((181, 0), (186, 0.18), (192, 0), (197, 0.12), (203, 0)):
    key(bbody, "location", f, (0, 0, z))
for s in ("L", "R"):
    key(barms[s], "rotation_euler", 181, (0, 0, 0), "BACK")
    key(barms[s], "rotation_euler", 189, (R(150), 0, R(30 if s == "R" else -30)))
    key(barms[s], "rotation_euler", 224, (R(150), 0, R(30 if s == "R" else -30)))
for e in beyes:
    key(e, "scale", 229, (0.075, 0.02, 0.1), "CONSTANT")
key(bmouth, "scale", 229, (0.07, 0.02, 0.025), "CONSTANT")
for s in ("L", "R"):
    key(barms[s], "rotation_euler", 229, (0, 0, 0), "CONSTANT")

# guy remembers: looks up, eyes half closed, small smile, chin on hand (229-276)
reset_guy(229, False)
key(head, "rotation_euler", 230, (0, 0, 0), "BEZIER")
key(head, "rotation_euler", 242, (R(-14), 0, R(-10)))
for eg, ir, br in eyes:
    key(eg, "scale", 230, (1, 1, 1))
    key(eg, "scale", 242, (1, 1, 0.35))
    key(ir, "location", 230, ir.location.copy())
    key(ir, "location", 242, ir.location + Vector((0.02, 0, 0.05)))
key(mouth, "scale", 242, (0.13, 0.025, 0.025))
key(shR, "rotation_euler", 230, (R(55), 0, 0))
key(shR, "rotation_euler", 244, (R(120), 0, R(-20)))
talk(mouth, 248, 272, (0.13, 0.025, 0.025), 0.05)

# guy in shades talks (277-336)
reset_guy(277, True)
for eg, ir, br in eyes:
    key(ir, "location", 277, ir.location.copy() - Vector((0.02, 0, 0.05)), "CONSTANT")
key(guy, "rotation_euler", 277, (0, 0, R(14)))
key(guy, "rotation_euler", 300, (0, 0, R(24)))
key(guy, "rotation_euler", 336, (0, 0, R(18)))
talk(mouth, 282, 330, (0.1, 0.025, 0.03), 0.06)
key(shR, "rotation_euler", 286, (R(55), 0, 0), "BACK")
key(shR, "rotation_euler", 296, (R(100), 0, R(-30)))
key(shR, "rotation_euler", 330, (R(100), 0, R(-30)))

# two-shot: guy nods + thumbs up, robot nods (337-384)
reset_guy(337, False)
key(shR, "rotation_euler", 340, (R(55), 0, 0), "BACK")
key(shR, "rotation_euler", 350, (R(150), 0, R(-25)))
key(shR, "rotation_euler", 384, (R(150), 0, R(-25)))
for f, a in ((340, 0), (346, 12), (352, 0), (358, 8), (364, 0)):
    key(head, "rotation_euler", f, (R(a), 0, 0))
    key(bhead, "rotation_euler", f + 2, (R(a), 0, 0))
key(mouth, "scale", 344, (0.1, 0.025, 0.03))
key(mouth, "scale", 348, (0.12, 0.025, 0.08))
key(mouth, "scale", 356, (0.13, 0.025, 0.03))
for e in beyes:
    key(e, "scale", 346, (0.075, 0.02, 0.1))
    key(e, "scale", 352, (0.09, 0.02, 0.03))

# robot talks, panel turned away (385-444)
key(panel, "scale", 385, (0, 0, 0), "CONSTANT")
for e in beyes:
    key(e, "scale", 385, (0.075, 0.02, 0.1), "CONSTANT")
key(bhead, "rotation_euler", 385, (0, 0, 0), "CONSTANT")
talk(bmouth, 388, 440, (0.07, 0.02, 0.025), 0.06)
for f, r in ((388, 0), (400, -6), (414, 5), (428, -4), (440, 0)):
    key(bhead, "rotation_euler", f, (0, R(r * 0.5), R(r)))
key(barms["L"], "rotation_euler", 392, (0, 0, 0), "BACK")
key(barms["L"], "rotation_euler", 400, (R(70), 0, R(-30)))
key(barms["L"], "rotation_euler", 436, (R(70), 0, R(-30)))
for e in beyes:
    for f in (420, 423):
        key(e, "scale", f, (0.075, 0.02, 0.1 if f == 420 else 0.012))
    key(e, "scale", 426, (0.075, 0.02, 0.1))

t4 = empty("t4", (-1.0, 0.4, 2.1))
cam4 = camera("cam4", 42, head, 0.8)
aim(cam4, t4)
key(cam4, "location", 121, (-0.3, -3.9, 2.3))
key(cam4, "location", 180, (-0.45, -3.5, 2.25))
cam5 = camera("cam5", 38, bhead, 0.8)
aim(cam5, t2)
key(cam5, "location", 181, (1.6, -4.6, 1.7))
key(cam5, "location", 228, (1.4, -4.0, 1.8))
cam6 = camera("cam6", 50, head, 0.7)
aim(cam6, t3)
key(cam6, "location", 229, (-1.6, -3.4, 2.0))
key(cam6, "location", 276, (-1.4, -3.0, 2.1))
cam7 = camera("cam7", 45, head, 0.7)
aim(cam7, t4)
key(cam7, "location", 277, (-0.2, -3.3, 2.0))
key(cam7, "location", 336, (-0.35, -2.9, 2.05))
t8 = empty("t8", (0.05, 0.4, 1.9))
cam8 = camera("cam8", 32, t8, 1.4)
aim(cam8, t8)
key(cam8, "location", 337, (0.0, -6.4, 2.4))
key(cam8, "location", 384, (0.05, -5.6, 2.3))
cam9 = camera("cam9", 40, bhead, 0.7)
aim(cam9, t2)
key(cam9, "location", 385, (0.3, -4.2, 2.1))
key(cam9, "location", 444, (0.55, -3.8, 2.05))
for f, c in ((121, cam4), (181, cam5), (229, cam6), (277, cam7), (337, cam8), (385, cam9)):
    m = S.timeline_markers.new(c.name, frame=f)
    m.camera = c

# Each shot is cut separately in the edit: never interpolate across a shot boundary.
BOUNDS = [35, 81, 121, 181, 229, 277, 337, 385]
for act in bpy.data.actions:
    for layer in act.layers:
        for strip in layer.strips:
            for cb in strip.channelbags:
                for fc in cb.fcurves:
                    kps = sorted(fc.keyframe_points, key=lambda k: k.co.x)
                    for k, nxt in zip(kps, kps[1:]):
                        if any(k.co.x < b <= nxt.co.x for b in BOUNDS):
                            k.interpolation = "CONSTANT"

# ---------------------------------------------------------------- render settings
r = S.render
r.engine = "CYCLES"
S.cycles.device = "CPU"
S.cycles.samples = SAMPLES
S.cycles.use_denoising = True
S.cycles.max_bounces = 4
S.cycles.diffuse_bounces = 2
S.cycles.glossy_bounces = 2
S.cycles.transmission_bounces = 2
r.use_motion_blur = True
r.motion_blur_shutter = 0.6
r.resolution_x = RES
r.resolution_y = int(RES * 16 / 9)
r.resolution_percentage = 100
S.view_settings.view_transform = "AgX"
S.view_settings.look = "AgX - Medium High Contrast"
r.image_settings.file_format = "PNG"

if PREVIEW:
    S.frame_set(PREVIEW)
    for mk in sorted(S.timeline_markers, key=lambda m: m.frame):
        if mk.frame <= PREVIEW:
            S.camera = mk.camera
    r.filepath = str(OUT / f"preview_{PREVIEW:03d}.png")
    bpy.ops.render.render(write_still=True)
else:
    r.filepath = str(OUT / "f_")
    bpy.ops.render.render(animation=True)
