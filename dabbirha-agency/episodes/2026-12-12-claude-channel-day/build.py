"""«يوم في قناة يديرها Claude» — map-and-clock promo (idea from the stc spec ad the owner shared), built with EffectCraft.

    python3 build.py && $EC run --commands steps.json      # builds claude-day.ecproj + cues.json
    $EC render --comp Main --out silent.mp4 --format h264 --bitrate 20000 claude-day.ecproj
    python3 audio.py && ffmpeg -i silent.mp4 -i audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -shortest video-vertical.mp4

No voiceover: text + motion + SFX + the approved calm music bed (like the reference). A clock runs from 5:59 am to
9 pm, a light line sweeps the Saudi map (Natural Earth outline, public domain) and each agent's task drops in as a
notification card; after publishing, the video spreads city by city; a wall of finished tasks; logo end card.
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
FPS, W, H = 30, 1080, 1920
DUR = 34.0
MAP = json.load(open(HERE / "assets/ksa-map.png.json"))

AR_BOLD = ("IBM Plex Sans Arabic", "Bold")
AR_MED = ("IBM Plex Sans Arabic Medium", "Regular")
NUM = ("Inter Display", "SemiBold")
LAT = ("Inter Display", "Medium")
MONO = ("JetBrains Mono", "Medium")
WHITE, GRAY = "#F5F5F7", "#8E8E93"
CORAL_H, PURPLE_H = "#FF7A59", "#9B7BFF"
CORAL, PURPLE = [1.0, 0.478, 0.349, 1], [0.608, 0.482, 1.0, 1]
GREEN = [0.19, 0.82, 0.35, 1]

HELP = ("function cl(x){return Math.min(Math.max(x,0),1);}"
        "function eo(x){x=cl(x);return x>=1?1:1-Math.pow(2,-10*x);}"
        "function eio(x){x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;}"
        "function ei(x){x=cl(x);return x*x*x;}"
        "function bk(x){x=cl(x);var c=1.6;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);}")

steps, cues = [], []


def cmd(c, **p):
    steps.append({"command": c, "params": p})


def expr(path, body):
    cmd("prop.setExpression", path=path, expression=HELP + body)


def sfx(t, name, g):
    cues.append([round(t, 3), name, g])


# ------------------------------------------------------------------ scenes / transitions
CUR = {}


def scene(name, a, b, kind_in="zoom", kind_out="zoom", s=True):
    """A null that holds the scene and performs its transitions (all children are parented to it)."""
    CUR.update(name=name, a=a, b=b, kin=kind_in, kout=kind_out)
    cmd("layer.newNull", name=name)
    expr("transform/anchor", "[0,0,0]")
    ti, to = 0.55, 0.42
    pin = {"zoom": "[540,960,0]", "whip": f"[540+1300*(1-eo((time-{a})/{ti})),960,0]",
           "rise": f"[540,960+700*(1-eo((time-{a})/{ti})),0]", "cut": "[540,960,0]"}[kind_in]
    pout = {"zoom": "[0,0,0]", "whip": f"[-1300*ei((time-{b - to})/{to}),0,0]",
            "rise": f"[0,-700*ei((time-{b - to})/{to}),0]", "cut": "[0,0,0]"}[kind_out]
    expr("transform/position", f"var p={pin},q={pout};[p[0]+q[0],p[1]+q[1],0]")
    sin = {"zoom": f"62+38*eo((time-{a})/{ti+0.15})", "whip": "100", "rise": "100", "cut": "100"}[kind_in]
    sout = {"zoom": f"(1+1.4*ei((time-{b - to})/{to}))", "whip": "1", "rise": "1", "cut": "1"}[kind_out]
    expr("transform/scale", f"var k=({sin})*{sout};[k,k,100]")
    trim(a, b)
    if s and kind_in != "cut":
        sfx(a, {"zoom": "whoosh", "whip": "swish", "rise": "swish"}[kind_in], 0.45)


def env():
    """Scene opacity envelope (children multiply their own opacity by this)."""
    a, b = CUR["a"], CUR["b"]
    fi = 0.25 if CUR["kin"] != "cut" else 0.01
    fo = 0.38 if CUR["kout"] != "cut" else 0.01
    return f"(cl((time-{a})/{fi})*(1-cl((time-{b - fo})/{fo})))"


def trim(a, b):
    cmd("layer.timing", **{"in": max(a - 0.02, 0), "out": min(b + 0.02, DUR)})


def attach(threeD=False, mb=True):
    if threeD:
        cmd("layer.setSwitch", switch="threeD", value=True)
    if mb:
        cmd("layer.setSwitch", switch="motionBlur", value=True)
    cmd("layer.setParent", parent=CUR["name"], compensate=False)
    trim(CUR["a"], CUR["b"])


def P(x, y):
    return x - 540, y - 960


# ------------------------------------------------------------------ building blocks
def cascade(t0, dur=0.9, words=True, dy=110, blur=34, sc=150, rtl_order=True):
    """Per-word (or per-char) reveal: each unit flies up from below, de-blurs and settles."""
    cmd("layer.addTextAnimator", properties=["position", "opacity", "blur", "scale"])
    base = "text/animators/animator/"
    cmd("prop.set", path=base + "properties/position", value=[0, dy, 0])
    cmd("prop.set", path=base + "properties/opacity", value=0)
    cmd("prop.set", path=base + "properties/blur", value=[blur, blur])
    cmd("prop.set", path=base + "properties/scale", value=[sc, sc, 100])
    cmd("prop.set", path=base + "selectors/rangeSelector/advanced/basedOn", value=2 if words else 0)
    cmd("prop.set", path=base + "selectors/rangeSelector/advanced/shape", value=1)
    cmd("prop.set", path=base + "selectors/rangeSelector/advanced/easeLow", value=70)
    expr(base + "selectors/rangeSelector/offset", f"-100+200*eo((time-{t0})/{dur})")


def text(s, t0, x=540, y=960, font=AR_BOLD, size=110, fill=WHITE, justify="center", rtl=True, words=True,
         dur=0.9, dy=110, blur=34, sc=150, name=None, op=100):
    p = dict(text=s, position=list(P(x, y)), size=size, font=font[0], style=font[1], fill=fill, justify=justify)
    if name:
        p["name"] = name
    if rtl:
        p["direction"] = "rtl"
    cmd("layer.newText", **p)
    attach()
    expr("transform/position", f"[{P(x, y)[0]},{P(x, y)[1]},0]")
    cascade(t0, dur=dur, words=words, dy=dy, blur=blur, sc=sc)
    expr("transform/opacity", f"{op}*{env()}")


GRAD_N = [0]


def gradient(matte, x0=120, x1=960):
    GRAD_N[0] += 1
    nm = f"grad{GRAD_N[0]}"
    cmd("layer.newSolid", name=nm, color="#ffffff", width=W, height=H)
    cmd("effect.apply", effect="ec.generate.gradientramp")
    cmd("prop.set", path="effects/#1/start", value=[x1, 0])
    cmd("prop.set", path="effects/#1/end", value=[x0, 0])
    cmd("prop.set", path="effects/#1/startColor", value=CORAL)
    cmd("prop.set", path="effects/#1/endColor", value=PURPLE)
    # sweep the ramp slowly so the gradient breathes
    expr("effects/#1/start", f"[{x1}+120*Math.sin(time*1.3),0]")
    cmd("layer.setTrackMatte", layer=nm, matte=matte, kind="alpha")
    attach(mb=False)
    expr("transform/position", "[0,0,0]")


def counter(n, t0, y, size=380, dur=0.9, name=None):
    nm = name or f"cnt{len(steps)}"
    cmd("layer.newText", name=nm, text=str(n), position=list(P(540, y)), size=size, font=NUM[0], style=NUM[1],
        fill=WHITE, justify="center")
    attach()
    cmd("prop.setExpression", path="text/sourceText", expression=HELP + f"String(Math.round({n}*eo((time-{t0})/{dur})))")
    expr("transform/position", f"[0,{P(0, y)[1]}+90*(1-eo((time-{t0})/0.8)),0]")
    expr("transform/scale", f"var k=100+40*(1-eo((time-{t0})/0.9));[k,k,100]")
    expr("transform/opacity", f"100*eo((time-{t0})/0.35)*{env()}")
    cmd("effect.apply", effect="ec.blur.gaussian")
    expr("effects/#1/blurriness", f"40*(1-eo((time-{t0})/0.7))")
    gradient(nm)
    sfx(t0, "pop", 0.4)


def shape(kind, size, x, y, fill=None, stroke=None, sw=0, r=None, name=None):
    p = dict(kind=kind, size=size, position=list(P(x, y)))
    if name:
        p["name"] = name
    if fill:
        p["fill"] = fill
    else:
        p["fillOpacity"] = 0
    if stroke:
        p.update(stroke=stroke, strokeWidth=sw)
    cmd("layer.newShape", **p)
    if r is not None:
        cmd("prop.set", path="contents/group/contents/rect/roundness", value=r)


IMPORTED = set()


def image(file, x, y, px, t0, threeD=False, tint=None, name=None, op=100, pop=True):
    """Footage layer (icon/page/cover) scaled to `px` wide, popping in with overshoot."""
    if file not in IMPORTED:
        cmd("file.import", paths=[f"assets/{file}"])
        IMPORTED.add(file)
    cmd("layer.addItem", item=file, position=list(P(x, y)))
    attach(threeD=threeD)
    return px


def icon(name, x, y, px, t0, color=None, ring=None):
    """Lucide icon (white PNG) with optional colour fill and a glass circle behind it."""
    if ring:
        shape("ellipse", [px * 1.9, px * 1.9], x, y, fill="#1C1C1E", stroke="#3A3A3C", sw=2)
        attach()
        expr("transform/position", f"[{P(x, y)[0]},{P(x, y)[1]},0]")
        expr("transform/scale", f"var k=100*bk((time-{t0})/0.55);[k,k,100]")
        expr("transform/opacity", f"100*cl((time-{t0})/0.15)*{env()}")
    image(f"i-{name}.png", x, y, px, t0)
    k = px / 256 * 100
    expr("transform/position", f"[{P(x, y)[0]},{P(x, y)[1]},0]")
    expr("transform/scale", f"var k={k}*bk((time-{t0 + 0.06})/0.55);[k,k,100]")
    expr("transform/rotation", f"-25*(1-eo((time-{t0 + 0.06})/0.7))")
    expr("transform/opacity", f"100*cl((time-{t0 + 0.06})/0.15)*{env()}")
    if color:
        cmd("effect.apply", effect="ec.generate.fill")
        cmd("prop.set", path="effects/#1/color", value=color)


def card(x, y, wpx, hpx, t0, flip=True, fill="#141416", stroke="#2C2C2E", r=34, glow=False):
    """Glass card that flips in on Y (3D) with overshoot."""
    shape("rounded", [wpx, hpx], x, y, fill=fill, stroke=stroke, sw=2, r=r)
    attach(threeD=True)
    expr("transform/position", f"[{P(x, y)[0]},{P(x, y)[1]}+60*(1-eo((time-{t0})/0.7)),0]")
    if flip:
        expr("transform/rotationY", f"80*(1-eo((time-{t0})/0.8))")
    expr("transform/scale", f"var k=100*(0.85+0.15*bk((time-{t0})/0.6));[k,k,100]")
    expr("transform/opacity", f"100*cl((time-{t0})/0.2)*{env()}")


def aura(cx, cy, colors, t0, t1, size=640, amp=140, op=55):
    for k, col in enumerate(colors):
        shape("ellipse", [size, size], cx, cy, fill=col)
        cmd("layer.timing", **{"in": t0, "out": t1})
        ph = k * 3.1
        expr("transform/position", f"[{cx}+{amp}*Math.cos(time*0.7+{ph}),{cy}+{amp * 0.7}*Math.sin(time*0.7+{ph}),0]")
        expr("transform/scale", f"var k=30+70*eo((time-{t0})/1.4);[k,k,100]")
        expr("transform/opacity", f"{op}*cl((time-{t0})/0.6)*(1-cl((time-{t1 - 0.5})/0.5))")
        cmd("effect.apply", effect="ec.blur.gaussian")
        cmd("prop.set", path="effects/#1/blurriness", value=190)


def group(name, a, b, pos, parent=None, threeD=False):
    """A plain null used as a sub-group (its children use local coordinates)."""
    cmd("layer.newNull", name=name)
    expr("transform/anchor", "[0,0,0]")
    if threeD:
        cmd("layer.setSwitch", switch="threeD", value=True)
    if parent:
        cmd("layer.setParent", parent=parent, compensate=False)
    expr("transform/position", pos)
    trim(a, b)


def under(name, fn):
    """Build children inside `fn` parented to `name` (keeps the scene's envelope)."""
    keep = CUR["name"]
    CUR["name"] = name
    fn()
    CUR["name"] = keep


# ================================================================== build
cmd("file.newProject")
cmd("comp.new", name="Main", width=W, height=H, frameRate=FPS, duration=DUR, background="#07060B", open=True,
    shutterAngle=200, motionBlurSamples=12)

T_HOOK, T_DAY, T_PUB, T_WALL, T_END = 0.0, 3.4, 17.2, 25.0, 29.6
STEPS = [3.7, 6.3, 8.9, 11.5, 14.1]

# soft purple ambience behind everything
aura(540, 760, [PURPLE_H, "#3B2A7A"], 0, T_WALL + 0.3, size=900, amp=120, op=30)

# ---- the map (persistent 0 → wall) ----------------------------------------
MAPW, MCY = 760, 700
SC = MAPW / MAP["w"]
CUR.update(name="mapG", a=0, b=T_WALL + 0.45, kin="cut", kout="zoom")
group("mapG", 0, T_WALL + 0.45, "[0,0,0]")
# position/scale: faint in the hook, full in the day, push-in when the video spreads, zoom-through at the wall
expr("transform/position", f"var z=eio((time-{T_PUB})/1.2);[540,{MCY}+20*z,0]")
expr("transform/scale", f"var z=1+0.2*eio((time-{T_PUB})/1.2);var o=1+1.6*ei((time-{T_WALL - 0.1})/0.55);"
                        f"var k=100*z*o*(0.92+0.08*eo(time/2.5));[k,k,100]")
cmd("file.import", paths=["assets/ksa-map.png"])
cmd("layer.addItem", item="ksa-map.png", position=[0, 0])
cmd("layer.setParent", parent="mapG", compensate=False)
trim(0, T_WALL + 0.45)
k = SC / 1.5 * 100
expr("transform/position", "[0,0,0]")
expr("transform/scale", f"[{k},{k},100]")
expr("transform/opacity", f"(30+70*eio((time-{T_DAY - 0.4})/0.8))*(1-cl((time-{T_WALL})/0.4))")


def city(n):
    x, y = MAP["cities"][n]
    return (x - MAP["w"] / 2) * SC, (y - MAP["h"] / 2) * SC


def dot(n, t0, col=CORAL_H, size=18, ring=True, label=None, t_end=T_WALL + 0.45):
    cx, cy = city(n)
    def build():
        if ring:  # expanding pulse
            for j in range(2):
                shape("ellipse", [size * 6, size * 6], 0, 0, stroke=col, sw=3)
                cmd("layer.setParent", parent="mapG", compensate=False)
                trim(t0, min(t0 + 1.4, t_end))
                tt = t0 + 0.25 * j
                expr("transform/position", f"[{cx},{cy},0]")
                expr("transform/scale", f"var k=15+85*eo((time-{tt})/1.1);[k,k,100]")
                expr("transform/opacity", f"90*cl((time-{tt})/0.05)*(1-eo((time-{tt})/1.1))")
        shape("ellipse", [size * 2.6, size * 2.6], 0, 0, fill=col)  # glow
        cmd("layer.setParent", parent="mapG", compensate=False)
        trim(t0, t_end)
        expr("transform/position", f"[{cx},{cy},0]")
        expr("transform/scale", f"var k=100*bk((time-{t0})/0.5);[k,k,100]")
        expr("transform/opacity", f"45*cl((time-{t0})/0.1)*(1-cl((time-{T_WALL})/0.4))")
        cmd("effect.apply", effect="ec.blur.gaussian")
        cmd("prop.set", path="effects/#1/blurriness", value=18)
        shape("ellipse", [size, size], 0, 0, fill=col)
        cmd("layer.setParent", parent="mapG", compensate=False)
        trim(t0, t_end)
        expr("transform/position", f"[{cx},{cy},0]")
        expr("transform/scale", f"var k=100*bk((time-{t0})/0.5);[k,k,100]")
        expr("transform/opacity", f"100*cl((time-{t0})/0.1)*(1-cl((time-{T_WALL})/0.4))")
    build()


# Riyadh: the "studio" — a steady dot from the start of the day
dot("الرياض", 0.6, col=CORAL_H, size=16)

# ---- the clock (persistent 0 → wall) ----------------------------------------
# minutes of the day at key times: 5:59 → 6:00, then jump to each task, then a continuous run after publishing
KEYS = [(0, 359), (0.55, 360), (STEPS[1] - 0.8, 360), (STEPS[1], 540), (STEPS[2] - 0.8, 540), (STEPS[2], 690),
        (STEPS[3] - 0.8, 690), (STEPS[3], 840), (STEPS[4] - 0.8, 840), (STEPS[4], 1110), (T_PUB + 0.6, 1110),
        (T_PUB + 6.5, 1260)]
KJS = "[" + ",".join(f"[{a},{b}]" for a, b in KEYS) + "]"
MIN = (f"var K={KJS};var m=K[0][1];for(var i=1;i<K.length;i++){{if(time>=K[i-1][0]){{var u=cl((time-K[i-1][0])/(K[i][0]-K[i-1][0]));"
       f"m=K[i-1][1]+(K[i][1]-K[i-1][1])*eio(u);}}}}m=Math.floor(m);")
CUR.update(name="clockG", a=0, b=T_WALL + 0.3, kin="cut", kout="zoom")
group("clockG", 0, T_WALL + 0.3, f"[540,0,0]")
expr("transform/scale", f"var o=1-0.15*ei((time-{T_WALL - 0.2})/0.5);[100*o,100*o,100]")
cmd("layer.newText", name="clock", text="5:59", position=[60, 250], size=150, font=NUM[0], style=NUM[1],
    fill=WHITE, justify="center")
cmd("layer.setParent", parent="clockG", compensate=False)
trim(0, T_WALL + 0.3)
cmd("prop.setExpression", path="text/sourceText", expression=HELP + MIN +
    "var h=Math.floor(m/60)%12;if(h==0)h=12;var mm=m%60;h+':'+(mm<10?'0':'')+mm")
expr("transform/position", "[-40,250,0]")
# a little kick every time the clock jumps
bumps = "+".join(f"12*Math.sin(Math.PI*cl((time-{t - 0.8})/0.8))" for t in STEPS[1:])
expr("transform/scale", f"var k=100+{bumps};[k,k,100]")
expr("transform/opacity", f"100*cl(time/0.15)*(1-cl((time-{T_WALL - 0.1})/0.35))")
cmd("layer.newText", name="ampm", text="ص", position=[0, 0], size=64, font=AR_MED[0], style=AR_MED[1],
    fill=GRAY, justify="center", direction="rtl")
cmd("layer.setParent", parent="clockG", compensate=False)
trim(0, T_WALL + 0.3)
cmd("prop.setExpression", path="text/sourceText", expression=HELP + MIN + "m<720?'ص':'م'")
expr("transform/position", "[205,250,0]")
expr("transform/opacity", f"100*cl(time/0.15)*(1-cl((time-{T_WALL - 0.1})/0.35))")
cmd("layer.newText", name="cityLbl", text="الرياض", position=[0, 0], size=44, font=AR_MED[0], style=AR_MED[1],
    fill=GRAY, justify="center", direction="rtl")
cmd("layer.setParent", parent="clockG", compensate=False)
trim(0, T_WALL + 0.3)
expr("transform/position", "[0,325,0]")
expr("transform/opacity", f"100*cl((time-0.3)/0.3)*(1-cl((time-{T_WALL - 0.1})/0.35))")
sfx(0.55, "tick", 0.5)
for t in STEPS[1:]:
    sfx(t - 0.8, "tick", 0.25), sfx(t - 0.4, "tick", 0.25), sfx(t - 0.05, "tick", 0.35)

# ---- HOOK: «you're asleep… and your channel started its day» ----------------
scene("SH", T_HOOK, T_DAY, "cut", "zoom")
text("أنت نايم…", 0.12, y=640, size=118, fill="#D2D2D7", dur=0.6)
text("وقناتك بدت يومها.", 1.15, y=800, size=118, name="hook2", dur=0.7)
gradient("hook2")
sfx(0.12, "impact", 0.55)
sfx(1.15, "sparkle", 0.45)

# ---- DAY: the light line crosses the map, each agent's task drops in --------
scene("SD", T_DAY, T_PUB, "zoom", "whip", s=False)
for wdt, op, bl in ((70, 28, 40), (8, 95, 0)):
    shape("rect", [wdt, 1500], 540, 700, fill=CORAL_H)
    attach(mb=False)
    expr("transform/position", f"[{P(1010, 0)[0]}-{940}*eio((time-{T_DAY})/{STEPS[4] + 1.2 - T_DAY}),{P(0, 700)[1]},0]")
    expr("transform/rotation", "18")
    expr("transform/opacity", f"{op}*{env()}")
    if bl:
        cmd("effect.apply", effect="ec.blur.gaussian")
        cmd("prop.set", path="effects/#1/blurriness", value=bl)

TASKS = [("trending-up", "المسوّق", "جاب أفكار اليوم من الترند", "06:00", CORAL),
         ("pen-line", "الكاتب", "كتب السكربت بلهجتك", "09:00", PURPLE),
         ("mic", "الصوت", "سجّل التعليق الصوتي", "11:30", CORAL),
         ("clapperboard", "المصمم", "حرّك المشاهد ورندر الفيديو", "14:00", PURPLE),
         ("calendar-clock", "الناشر", "جدوله على تيك توك ويوتيوب", "18:30", CORAL)]
Y0, GAP = 1120, 118
for i, (ic, ttl, sub, hh, col) in enumerate(TASKS):
    t0 = STEPS[i]
    push = "+".join(f"eo((time-{STEPS[j]})/0.5)" for j in range(i + 1, 5)) or "0"
    nm = f"task{i}"
    cmd("layer.newNull", name=nm)
    cmd("layer.setSwitch", switch="threeD", value=True)
    cmd("layer.setParent", parent="SD", compensate=False)
    trim(t0, T_PUB)
    expr("transform/anchor", "[0,0,0]")
    expr("transform/position", f"var p={push};[0,{Y0 - 960}+{GAP}*p-70*(1-eo((time-{t0})/0.6)),0]")
    expr("transform/rotationX", f"-70*(1-eo((time-{t0})/0.7))")
    expr("transform/scale", f"var p={push};var k=100-4*p;[k,k,100]")
    fade = f"(1-cl(({push})-1.4))"

    def build(i=i, ic=ic, ttl=ttl, sub=sub, hh=hh, col=col, t0=t0, fade=fade):
        shape("rounded", [820, 102], 500, 960, fill="#14121C", stroke="#3A3352", sw=2, r=30)
        attach(mb=False)
        expr("transform/position", f"[{P(500, 0)[0]},0,0]")
        expr("transform/opacity", f"100*cl((time-{t0})/0.2)*{fade}*{env()}")
        shape("ellipse", [76, 76], 862, 960, fill="#1C1C1E", stroke="#3A3A3C", sw=2)
        attach()
        expr("transform/position", f"[{P(862, 0)[0]},0,0]")
        expr("transform/scale", f"var k=100*bk((time-{t0 + 0.05})/0.55);[k,k,100]")
        expr("transform/opacity", f"100*cl((time-{t0 + 0.05})/0.15)*{fade}*{env()}")
        icon(ic, 862, 960, 40, t0 + 0.05, color=col)
        expr("transform/opacity", f"100*cl((time-{t0 + 0.06})/0.15)*{fade}*{env()}")
        text(ttl, t0 + 0.06, x=805, y=954, size=40, justify="right", dy=30, sc=115, dur=0.5)
        expr("transform/opacity", f"100*{fade}*{env()}")
        text(sub, t0 + 0.14, x=805, y=1000, font=AR_MED, size=31, fill="#A9A3BC", justify="right", dy=24, sc=110,
             dur=0.6)
        expr("transform/opacity", f"100*{fade}*{env()}")
        text(hh, t0 + 0.1, x=200, y=992, font=MONO, size=30, fill="#7A7290", justify="left", rtl=False,
             words=False, dy=20, sc=110, dur=0.5)
        expr("transform/opacity", f"100*{fade}*{env()}")
        icon("check", 148, 960, 30, t0 + 0.75, color=GREEN)
        expr("transform/opacity", f"100*cl((time-{t0 + 0.81})/0.12)*{fade}*{env()}")

    under(nm, build)
    sfx(t0, "pop", 0.45)
    sfx(t0 + 0.75, "check", 0.35)
    dot("الرياض", t0, col=CORAL_H if i % 2 == 0 else PURPLE_H, size=16)  # the studio pulses on every task

# ---- PUBLISHED: the video spreads city by city -------------------------------
scene("SP", T_PUB, T_WALL, "cut", "zoom", s=False)
text("نزل الفيديو…", T_PUB + 0.3, y=1250, size=96, fill="#D2D2D7", dur=0.6)
text("وبدأ يوصل للناس.", T_PUB + 1.6, y=1390, size=104, name="pub2", dur=0.7)
gradient("pub2")
sfx(T_PUB + 0.3, "ding", 0.55)
ORDER = ["بريدة", "الدمام", "حائل", "المدينة", "جدة", "الأحساء", "مكة", "الطائف", "أبها", "تبوك", "نجران", "جازان",
         "سكاكا"]
CHIPS = {"جدة": "متابع جديد", "الدمام": "حفظ الفيديو", "أبها": "تعليق جديد", "تبوك": "مشاركة", "نجران": "مشاهدة جديدة"}
rx, ry = city("الرياض")
CUR.update(name="mapG")
for k, n in enumerate(ORDER):
    t0 = T_PUB + 1.0 + 0.36 * k
    cx, cy = city(n)
    dx, dy = cx - rx, cy - ry
    import math
    L, ang = math.hypot(dx, dy), math.degrees(math.atan2(dy, dx))
    # a beam from Riyadh that draws itself to the city
    shape("rect", [L, 3], 0, 0, fill=PURPLE_H)
    cmd("layer.setParent", parent="mapG", compensate=False)
    trim(t0 - 0.35, T_WALL + 0.45)
    cmd("prop.set", path="transform/anchor", value=[-L / 2, 0, 0])
    expr("transform/position", f"[{rx},{ry},0]")
    expr("transform/rotation", f"{ang}")
    expr("transform/scale", f"[100*eio((time-{t0 - 0.35})/0.35),100,100]")
    expr("transform/opacity", f"(80-55*cl((time-{t0})/0.8))*(1-cl((time-{T_WALL})/0.4))")
    dot(n, t0, col=PURPLE_H if k % 2 else CORAL_H, size=13)
    sfx(t0, "tick" if n not in CHIPS else "pop", 0.22)
    if n in CHIPS:
        lbl = f"{CHIPS[n]} · {n}"
        wpx = 34 * len(lbl) * 0.55 + 70
        ox = cx + (wpx / 2 + 26 if cx < 0 else -(wpx / 2 + 26))
        oy = cy + (46 if n == "نجران" else -34)
        shape("rounded", [wpx, 60], 0, 0, fill="#1B1628", stroke="#9B7BFF", sw=2, r=30)
        cmd("layer.setParent", parent="mapG", compensate=False)
        trim(t0, T_WALL + 0.45)
        expr("transform/position", f"[{ox},{oy}-20*(1-eo((time-{t0})/0.5)),0]")
        expr("transform/scale", f"var k=100*bk((time-{t0})/0.5);[k,k,100]")
        expr("transform/opacity", f"100*cl((time-{t0})/0.15)*(1-cl((time-{T_WALL})/0.4))")
        cmd("layer.newText", text=lbl, position=[0, 0], size=30, font=AR_MED[0], style=AR_MED[1], fill=WHITE,
            justify="center", direction="rtl")
        cmd("layer.setParent", parent="mapG", compensate=False)
        trim(t0, T_WALL + 0.45)
        expr("transform/position", f"[{ox},{oy + 10}-20*(1-eo((time-{t0})/0.5)),0]")
        expr("transform/scale", f"var k=100*bk((time-{t0})/0.5);[k,k,100]")
        expr("transform/opacity", f"100*cl((time-{t0 + 0.05})/0.15)*(1-cl((time-{T_WALL})/0.4))")
sfx(T_WALL - 1.2, "riser", 0.45)

# ---- WALL: everything the team finished, the line lands -----------------------
scene("SW", T_WALL, T_END, "zoom", "zoom")
cmd("file.import", paths=["assets/wall.png"])
cmd("layer.addItem", item="wall.png", position=[0, 0])
attach(threeD=True, mb=False)
expr("transform/position", f"[0,{160}-140*(time-{T_WALL}),200]")
expr("transform/rotation", "-12")
expr("transform/rotationX", "14")
expr("transform/scale", "[78,78,78]")
expr("transform/opacity", f"55*{env()}")
cmd("effect.apply", effect="ec.blur.gaussian")
cmd("prop.set", path="effects/#1/blurriness", value=3)
shape("ellipse", [1500, 1100], 540, 900, fill="#07060B")  # dark pool so the words read
attach(mb=False)
expr("transform/position", f"[0,{P(0, 900)[1]},0]")
expr("transform/opacity", f"88*{env()}")
cmd("effect.apply", effect="ec.blur.gaussian")
cmd("prop.set", path="effects/#1/blurriness", value=160)
text("قناة كاملة…", T_WALL + 0.25, y=820, size=120, dur=0.6)
text("تشتغل وأنت نايم.", T_WALL + 1.0, y=980, size=120, name="wall2", dur=0.7)
gradient("wall2")
text("Claude + ٤ وكلاء ذكاء اصطناعي", T_WALL + 2.0, y=1110, font=AR_MED, size=50, fill=GRAY, words=True, dur=0.6)
sfx(T_WALL + 0.25, "impact", 0.6)
sfx(T_WALL + 1.0, "sparkle", 0.4)
sfx(T_WALL + 2.0, "pop", 0.3)

# ---- END: logo + offer -------------------------------------------------------
aura(540, 760, [CORAL_H, PURPLE_H], T_END, DUR, size=620, op=40)
scene("SE", T_END, DUR, "zoom", "cut")
image("logo-white.png", 540, 700, 520, T_END)
expr("transform/position", f"[0,{P(0, 700)[1]},0]")
expr("transform/scale", f"var k=(520/750*100)*(0.9+0.1*bk((time-{T_END})/0.8));[k,k,100]")
expr("transform/opacity", f"100*cl((time-{T_END})/0.4)*(1-cl((time-{DUR - 0.5})/0.5))")
cmd("effect.apply", effect="ec.blur.gaussian")
expr("effects/#1/blurriness", f"40*(1-eo((time-{T_END})/0.8))")
text("فريق ذكاء اصطناعي… لقناتك.", T_END + 0.5, y=1060, size=78, name="endT", dur=0.7)
gradient("endT")
text("نجهّزه لك من الصفر", T_END + 1.3, y=1150, font=AR_MED, size=50, fill="#D2D2D7", dur=0.6)
icon("link", 770, 1275, 44, T_END + 2.0, color=CORAL)
text("الرابط في البايو", T_END + 2.0, x=715, y=1290, font=AR_MED, size=50, justify="right", dy=30, sc=120)
icon("shopping-bag", 770, 1370, 44, T_END + 2.4, color=PURPLE)
text("متجر دبّرها", T_END + 2.4, x=715, y=1385, font=AR_MED, size=50, fill="#D2D2D7", justify="right", dy=30,
     sc=120)
sfx(T_END, "impact", 0.6)
sfx(T_END + 0.5, "sparkle", 0.35)
sfx(T_END + 2.0, "pop", 0.3)
sfx(T_END + 2.4, "pop", 0.3)

cmd("file.saveAs", path="claude-day.ecproj")
json.dump(steps, open(HERE / "steps.json", "w"), ensure_ascii=False, indent=1)
json.dump({"duration": DUR, "cues": sorted(cues)}, open(HERE / "cues.json", "w"), ensure_ascii=False, indent=1)
print(len(steps), "steps,", len(cues), "sfx cues,", DUR, "s")
