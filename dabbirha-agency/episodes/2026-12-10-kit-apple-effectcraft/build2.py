"""v2 — Apple-style promo for the Content Agency Kit, synced to Nasser's voiceover. Built with EffectCraft.

    python3 build2.py                     # writes steps2.json + cues2.json (SFX cue sheet for audio2.py)
    $EC run --commands steps2.json        # builds kit-apple2.ecproj
    $EC render --comp Main --out silent2.mp4 --format h264 --bitrate 22000 kit-apple2.ecproj

Every scene lives under its own null: the null carries the transition (zoom-through, whip, rise) with motion
blur, and each layer reveals on the exact word Nasser says it (word times from reel/src/data/kitapple-timeline.json).
Text uses per-word cascades (range selector: position + blur + scale + opacity), cards flip in 3D,
the roles play over a 3D wall of real video covers, the guides are real pages of the kit fanned like a deck.
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
TL = json.load(open(HERE.parents[1] / "reel/src/data/kitapple-timeline3.json"))
FPS, W, H = 30, 1080, 1920
DUR = TL["durationInFrames"] / FPS
SC = {s["id"]: s for s in TL["scenes"]}

AR_BOLD = ("IBM Plex Sans Arabic", "Bold")
AR_MED = ("IBM Plex Sans Arabic Medium", "Regular")
NUM = ("Inter Display", "SemiBold")
LAT = ("Inter Display", "Medium")
MONO = ("JetBrains Mono", "Medium")
WHITE, GRAY = "#F5F5F7", "#8E8E93"
CORAL_H, PURPLE_H = "#FF7A59", "#9B7BFF"
CORAL, PURPLE = [1.0, 0.478, 0.349, 1], [0.608, 0.482, 1.0, 1]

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


def scene_t(sid):
    s = SC[sid]
    return s["from"] / FPS, (s["from"] + s["durationInFrames"]) / FPS


def w(sid, i):
    """Absolute time (s) Nasser starts word i of scene sid."""
    s = SC[sid]
    return (s["from"] + s["words"][i]["start"]) / FPS


# ------------------------------------------------------------------ scenes / transitions
CUR = {}


def scene(sid, kind_in="zoom", kind_out="zoom"):
    """A null that holds the scene and performs its transitions (all children are parented to it)."""
    a, b = scene_t(sid)
    CUR.update(name=f"N{sid}", a=a, b=b, kin=kind_in, kout=kind_out)
    cmd("layer.newNull", name=CUR["name"])
    expr("transform/anchor", "[0,0,0]")
    ti, to = 0.55, 0.42
    pin = {"zoom": f"[540,960,0]", "whip": f"[540+1300*(1-eo((time-{a})/{ti})),960,0]",
           "rise": f"[540,960+700*(1-eo((time-{a})/{ti})),0]", "cut": "[540,960,0]"}[kind_in]
    pout = {"zoom": "[0,0,0]", "whip": f"[-1300*ei((time-{b - to})/{to}),0,0]",
            "rise": f"[0,-700*ei((time-{b - to})/{to}),0]", "cut": "[0,0,0]"}[kind_out]
    expr("transform/position", f"var p={pin},q={pout};[p[0]+q[0],p[1]+q[1],0]")
    sin = {"zoom": f"62+38*eo((time-{a})/{ti+0.15})", "whip": "100", "rise": "100", "cut": "100"}[kind_in]
    sout = {"zoom": f"(1+1.4*ei((time-{b - to})/{to}))", "whip": "1", "rise": "1", "cut": "1"}[kind_out]
    expr("transform/scale", f"var k=({sin})*{sout};[k,k,100]")
    trim(a, b)
    # transition SFX
    sfx(a, {"zoom": "whoosh", "whip": "swish", "rise": "swish", "cut": "thud"}[kind_in], 0.45)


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


# ================================================================== build
cmd("file.newProject")
cmd("comp.new", name="Main", width=W, height=H, frameRate=FPS, duration=DUR, background="#000000", open=True,
    shutterAngle=200, motionBlurSamples=12)

# ---- A1 hook: «this ad wasn't designed by anyone» -------------------
a1, b1 = scene_t("A1")
aura(540, 900, [CORAL_H, PURPLE_H], w("A1", 6) - 0.3, b1 + 0.2, size=620, op=38)
scene("A1", kind_in="cut", kind_out="zoom")
text("هذا الإعلان…", w("A1", 0), y=760, size=132, dur=0.7)
icon("user-x", 540, 470, 150, w("A1", 2), color=CORAL)
text("ما صمّمه ولا شخص.", w("A1", 2), y=930, size=104, fill="#D2D2D7", dur=0.7)
text("سوّاه فريق ذكاء اصطناعي.", w("A1", 6), y=1130, size=86, name="hookTeam", dur=0.7)
gradient("hookTeam")
for k, ic in enumerate(["pen-line", "clapperboard", "megaphone", "calendar-clock"]):
    icon(ic, 300 + 160 * k, 1330, 56, w("A1", 7) + 0.12 * k, color=CORAL if k % 2 == 0 else PURPLE, ring=True)
    sfx(w("A1", 7) + 0.12 * k, "pop", 0.3)
sfx(w("A1", 0), "impact", 0.5)
sfx(w("A1", 2), "thud", 0.55)
sfx(w("A1", 6), "sparkle", 0.4)

# ---- A2 the four roles: 2×2 cards that flip in on each word -------------
scene("A2", "zoom", "zoom")
# real covers of the account drift behind the cards (the work this team already made)
for i, v in enumerate(["v0", "v1", "v2", "v3", "v4", "v5", "dB", "dC", "v1"]):
    cx, cy = 540 + (i % 3 - 1) * 330, 960 + (i // 3 - 1) * 560
    image(f"thumb-{v}.jpg", cx, cy, 300, CUR["a"], threeD=True)
    cmd("layer.addMask", shape="rounded", fitToLayer=True, roundness=36)
    expr("transform/position", f"[{P(cx, cy)[0]},{P(cx, cy)[1]}+40*Math.sin(time*0.8+{i})-60*(time-{CUR['a']}),{350 + 140 * (i % 2)}]")
    expr("transform/rotationX", "18")
    expr("transform/rotationY", f"-14+6*Math.sin(time*0.5+{i})")
    expr("transform/scale", f"var k={300 / 540 * 100};[k,k,k]")
    expr("transform/opacity", f"26*{env()}")
roles = [(0, "كاتب", "يكتب الهوك", "pen-line"), (3, "مصمم", "يحرّك كل كلمة", "clapperboard"),
         (7, "مسوّق", "يدوّر الفكرة", "megaphone"), (10, "ناشر", "يختار الوقت", "calendar-clock")]
for k, (wi, ttl, sub, ic) in enumerate(roles):
    t0 = w("A2", wi)
    cx, cy = (770 if k % 2 == 0 else 310), (760 if k < 2 else 1240)
    card(cx, cy, 420, 440, t0)
    icon(ic, cx, cy - 70, 110, t0 + 0.05, color=CORAL if k % 2 == 0 else PURPLE)
    text(ttl, t0 + 0.08, x=cx, y=cy + 80, size=72, dy=60, sc=130)
    text(sub, t0 + 0.2, x=cx, y=cy + 150, font=AR_MED, size=40, fill=GRAY, dy=40, sc=120)
    sfx(t0, "pop", 0.45)

# ---- A3 the turn ------------------------------------------------------
scene("A3", "rise", "zoom")
text("والفريق نفسه…", w("A3", 0), y=880, font=AR_MED, size=78, fill=GRAY)
text("صار في ملف واحد.", w("A3", 2), y=1060, size=132, name="a3t")
gradient("a3t")
# small agent icons converge into one point (the file)
for k, ic in enumerate(["pen-line", "clapperboard", "megaphone", "calendar-clock"]):
    sx, sy = [(200, 1350), (880, 1350), (200, 500), (880, 500)][k]
    t0 = w("A3", 0)
    image(f"i-{ic}.png", sx, sy, 90, t0)
    tc = w("A3", 4)
    expr("transform/position", f"var m=eio((time-{tc})/0.7);[{P(sx, sy)[0]}*(1-m)+0*m,{P(sx, sy)[1]}*(1-m)+{P(0, 1260)[1]}*m,0]")
    expr("transform/scale", f"var k=35*eo((time-{t0})/0.6)*(1-0.6*eio((time-{tc})/0.7));[k,k,100]")
    expr("transform/rotation", f"360*eio((time-{tc})/0.7)")
    expr("transform/opacity", f"100*cl((time-{t0})/0.3)*{env()}")
sfx(w("A3", 2), "riser", 0.5)

# ---- A4 hero: the zip, light sweep, title cascade -------------------
a4, b4 = scene_t("A4")
aura(540, 760, [CORAL_H, PURPLE_H], a4, b4 + 0.3, size=680)
scene("A4", "zoom", "whip")
cmd("layer.newNull", name="hero")
cmd("layer.setSwitch", switch="threeD", value=True)
cmd("layer.setParent", parent="NA4", compensate=False)
trim(a4, b4)
expr("transform/anchor", "[0,0,0]")
expr("transform/position", f"[0,{P(0, 760)[1]},0]")
expr("transform/rotationY", f"-50*(1-eo((time-{a4})/1.6))+5*Math.sin((time-{a4})*1.2)")
expr("transform/rotationX", f"14*(1-eo((time-{a4})/1.6))")
expr("transform/scale", f"var k=55+45*bk((time-{a4})/0.9);[k,k,k]")
parts = []
shape("rounded", [440, 560], 540, 960, fill="#1C1C1E", stroke="#5A5A5E", sw=3, r=56, name="zcard")
parts.append(("zcard", 0, 0))
for j in range(8):
    shape("rounded", [34, 18], 540, 960, fill="#8E8E93", r=5, name=f"z{j}")
    parts.append((f"z{j}", 15 if j % 2 else -15, -230 + 26 * j))
shape("rounded", [50, 70], 540, 960, fill="#C7C7CC", r=12, name="ztab")
parts.append(("ztab", 0, -10))
cmd("layer.newText", name="zext", text=".zip", position=[0, 0], size=70, font=LAT[0], style=LAT[1], fill=GRAY,
    justify="center")
parts.append(("zext", 0, 200))
# light sweep: a soft white bar that crosses the card, clipped by a copy of the card's shape
shape("rounded", [440, 560], 540, 960, fill="#ffffff", r=56, name="zmatte")
parts.append(("zmatte", 0, 0))
cmd("layer.newSolid", name="sweep", color="#ffffff", width=160, height=900)
parts.append(("sweep", 0, 0))
for nm, dx, dy in parts:
    cmd("layer.select", layers=[nm])
    cmd("layer.setSwitch", switch="threeD", value=True)
    cmd("layer.setParent", parent="hero", compensate=False)
    trim(a4, b4)
    if nm == "sweep":
        expr("transform/position", f"[-500+1000*eio((time-{a4 + 0.7})/1.1),0,-1]")
        expr("transform/rotation", "20")
        expr("transform/opacity", f"45*{env()}")
        cmd("effect.apply", effect="ec.blur.gaussian")
        cmd("prop.set", path="effects/#1/blurriness", value=60)
        cmd("layer.setTrackMatte", layer="sweep", matte="zmatte", kind="alpha")
    else:
        expr("transform/position", f"[{dx},{dy},0]")
        expr("transform/opacity", f"100*{env()}")
text("حزمة وكالة المحتوى", w("A4", 1), y=1240, size=108, name="heroTitle")
gradient("heroTitle")
text("Content Agency Kit", w("A4", 2), y=1325, font=LAT, size=48, fill=GRAY, rtl=False, words=False, dur=0.7)
sfx(a4, "impact", 0.8)
sfx(a4 + 0.3, "sparkle", 0.45)

# ---- A5 agents: number + 4 rows sliding in on each role word ------------
scene("A5", "whip", "zoom")
counter(4, w("A5", 0), y=520, size=280, dur=0.4)
text("وكلاء ذكاء اصطناعي", w("A5", 1), y=650, size=80)
agents = [(4, "المسوّق", "يحلل الأداء ويدوّر الأفكار", "trending-up"),
          (6, "كاتب المحتوى", "يكتب الهوك والسكربت بلهجتك", "pen-line"),
          (9, "مصمم الموشن", "يحوّل السكربت لفيديو", "clapperboard"),
          (11, "مسؤول النشر", "يجدول على تيك توك ويوتيوب", "calendar-clock")]
for k, (wi, ttl, sub, ic) in enumerate(agents):
    t0 = w("A5", wi)
    y = 820 + 160 * k
    card(540, y, 940, 136, t0, flip=False)
    expr("transform/position", f"[0,{P(0, y)[1]},0]")
    expr("transform/rotationY", "0")
    expr("transform/position", f"[700*(1-eo((time-{t0})/0.6)),{P(0, y)[1]},0]")
    icon(ic, 930, y, 54, t0 + 0.05, color=CORAL if k % 2 == 0 else PURPLE, ring=True)
    text(ttl, t0 + 0.08, x=860, y=y - 2, size=52, justify="right", dy=50, sc=120)
    text(sub, t0 + 0.16, x=860, y=y + 44, font=AR_MED, size=36, fill=GRAY, justify="right", dy=30, sc=110)
    sfx(t0, "swish", 0.3)

# ---- A6 commands: big terminal types /produce ----------------------
scene("A6", "zoom", "rise")
counter(3, w("A6", 0), y=470, size=240, dur=0.4)
text("أوامر جاهزة", w("A6", 1), y=590, size=80)
card(540, 860, 940, 300, w("A6", 1), flip=True, fill="#0E0E10", stroke="#2C2C2E")
for i, col in enumerate(["#FF5F57", "#FEBC2E", "#28C840"]):
    shape("ellipse", [22, 22], 120 + 34 * i, 750, fill=col)
    attach()
    expr("transform/position", f"[{P(120 + 34 * i, 750)[0]},{P(0, 750)[1]},0]")
    expr("transform/opacity", f"100*cl((time-{w('A6', 1) + 0.3})/0.2)*{env()}")
tt = w("A6", 4) - 0.25
cmd("layer.newText", name="typed2", text="> /produce", position=list(P(110, 880)), size=70, font=MONO[0],
    style=MONO[1], fill=WHITE, justify="left")
attach()
cmd("prop.setExpression", path="text/sourceText", expression=HELP + (
    f"var s='/produce';var n=Math.floor(cl((time-{tt})/0.6)*s.length);"
    f"var c=(Math.floor(time*2.6)%2==0)?'▍':' ';'> '+s.substr(0,n)+c"))
expr("transform/opacity", f"100*cl((time-{w('A6', 1) + 0.3})/0.2)*{env()}")
sfx(tt, "type", 0.6)
text("«فكرتك»", w("A6", 6), x=560, y=880, font=AR_MED, size=70, fill=CORAL_H, justify="left", dy=40, sc=160)
sfx(w("A6", 6), "pop", 0.45)
chips = [("/produce", "فيديو كامل"), ("/week", "دفعة الأسبوع"), ("/report", "تقرير الأداء")]
for i, (c, d) in enumerate(chips):
    t0 = w("A6", 7) + 0.12 * i
    y = 1120 + 120 * i
    card(540, y, 940, 100, t0, flip=False, fill="#111113")
    text(c, t0 + 0.05, x=110, y=y + 14, font=MONO, size=42, fill=CORAL_H, justify="left", rtl=False, words=False,
         dy=30, sc=110, dur=0.5)
    text(d, t0 + 0.1, x=960, y=y + 14, font=AR_MED, size=42, justify="right", dy=30, sc=110)
    sfx(t0, "tick", 0.35)

# ---- A7 skills: 22 with orbiting chips ------------------------------
scene("A7", "rise", "whip")
counter(22, w("A7", 0), y=900, size=430, dur=1.0)
text("مهارة", w("A7", 2), y=1080, size=100)
skills = [(3, "هوكات", "zap", 300, 430), (4, "سكربتات", "file-text", 790, 470),
          (5, "موشن", "wand-sparkles", 290, 1300), (6, "كابشن", "captions", 800, 1340)]
for k, (wi, ttl, ic, x, y) in enumerate(skills):
    t0 = w("A7", wi)
    card(x, y, 330, 120, t0, flip=True, fill="#161618", r=60)
    expr("transform/position", f"[{P(x, y)[0]}+12*Math.sin(time*1.4+{k}),{P(x, y)[1]}+10*Math.cos(time*1.2+{k})"
                               f"+60*(1-eo((time-{t0})/0.7)),0]")
    icon(ic, x + 105, y, 44, t0 + 0.05, color=CORAL if k % 2 == 0 else PURPLE)
    text(ttl, t0 + 0.08, x=x - 30, y=y + 16, size=46, dy=30, sc=120)
    sfx(t0, "pop", 0.4)

# ---- A8 pipeline: nodes connected by a drawing line ------------------
scene("A8", "whip", "zoom")
nodes = [(1, "الفكرة", "lightbulb"), (2, "السكربت والصوت", "mic"), (4, "الموشن", "film"), (8, "جاهز للنشر", "check")]
ys = [560, 800, 1040, 1280]
# connector line (grows downwards as Nasser walks through the steps)
shape("rect", [6, 720], 540, 920, fill="#3A3A3C")
attach(mb=False)
expr("transform/position", f"[{P(870, 920)[0]},{P(0, 920)[1]},0]")
expr("transform/opacity", f"100*{env()}")
shape("rect", [6, 720], 540, 560, fill=CORAL_H)
attach(mb=False)
cmd("prop.set", path="transform/anchor", value=[0, -360, 0])
t_first, t_last = w("A8", 1), w("A8", 8)
expr("transform/position", f"[{P(870, 0)[0]},{P(0, 560)[1]},0]")
expr("transform/scale", f"var k=100*eio((time-{t_first})/{t_last - t_first + 0.2});[100,k,100]")
expr("transform/opacity", f"100*{env()}")
for k, (wi, ttl, ic) in enumerate(nodes):
    t0 = w("A8", wi)
    y = ys[k]
    shape("ellipse", [120, 120], 870, y, fill="#1C1C1E", stroke="#3A3A3C", sw=3)
    attach()
    expr("transform/position", f"[{P(870, y)[0]},{P(870, y)[1]},0]")
    expr("transform/opacity", f"100*cl((time-{CUR['a'] + 0.1 * k})/0.3)*{env()}")
    shape("ellipse", [120, 120], 870, y, fill=CORAL_H if k < 3 else "#30D158")
    attach()
    expr("transform/position", f"[{P(870, y)[0]},{P(870, y)[1]},0]")
    expr("transform/scale", f"var k=100*bk((time-{t0})/0.5);[k,k,100]")
    expr("transform/opacity", f"100*cl((time-{t0})/0.1)*{env()}")
    icon(ic, 870, y, 60, t0 + 0.05, color=[0, 0, 0, 1])
    text(ttl, CUR["a"] + 0.1 * k, x=780, y=y + 18, font=AR_MED, size=58, fill="#636366", justify="right",
         dy=30, sc=110)
    text(ttl, t0, x=780, y=y + 18, size=58, justify="right", dy=30, sc=120)
    sfx(t0, "check" if k < 3 else "ding", 0.5)

# ---- A9 guides: real pages fanned like a deck ------------------------
scene("A9", "zoom", "rise")
counter(14, w("A9", 1), y=440, size=230, dur=0.7)
text("دليل بالعربي", w("A9", 2), y=570, size=84)
pages = 8
for i in range(pages):
    t0 = w("A9", 0) + 0.12 * i
    image(f"guide{i}.png", 540, 1130, 420, t0, threeD=True)
    cmd("layer.addMask", shape="rounded", fitToLayer=True, roundness=22)
    k = 420 / 600 * 100
    spread = i - (pages - 1) / 2
    tflip = w("A9", 6) + 0.18 * i  # «خطوة بخطوة»: pages riffle one by one
    expr("transform/position", f"var f=eo((time-{t0})/0.9);[{spread * 60}*f+0*(1-f),{P(0, 1130)[1]}+{abs(spread) * 18}*f"
                               f"+700*(1-f),{-abs(spread) * 30}]")
    expr("transform/rotation", f"{spread * 6}*eo((time-{t0})/0.9)")
    expr("transform/rotationY", f"-30*(1-eo((time-{t0})/0.9))+(-25*Math.sin(Math.PI*cl((time-{tflip})/0.5)))")
    expr("transform/scale", f"var k={k};[k,k,k]")
    expr("transform/opacity", f"100*cl((time-{t0})/0.2)*{env()}")
    sfx(t0, "tick", 0.2)

# ---- A10 extras: three cards ----------------------------------------
scene("A10", "rise", "zoom")
text("ومعها:", w("A10", 0), y=560, font=AR_MED, size=64, fill=GRAY)
extras = [(0, "قالب فيديو جاهز", "مع ٣ صور مصغرة تعدّلها", "video"),
          (3, "سكربتات الصوت والموسيقى", "توليد الصوت والكابشن والتايم لاين", "music"),
          (6, "برومت التأسيس", "يبني لك الوكالة كاملة من الصفر", "terminal")]
for k, (wi, ttl, sub, ic) in enumerate(extras):
    t0 = w("A10", wi) + 0.1
    y = 760 + 220 * k
    card(540, y, 940, 180, t0, flip=True)
    icon(ic, 910, y, 64, t0 + 0.05, color=CORAL if k != 1 else PURPLE, ring=True)
    text(ttl, t0 + 0.08, x=820, y=y, size=54, justify="right", dy=40, sc=120)
    text(sub, t0 + 0.16, x=820, y=y + 50, font=AR_MED, size=38, fill=GRAY, justify="right", dy=30, sc=110)
    sfx(t0, "swish", 0.3)

# ---- A11 without: three hard-cut beats with icons -------------------
for k, (wi, word, ic) in enumerate([(0, "بدون تصوير.", "camera-off"), (2, "بدون مونتاج.", "scissors"),
                                    (4, "بدون توظيف.", "user-x")]):
    a11, b11 = scene_t("A11")
    t0 = w("A11", wi)
    t1 = w("A11", wi + 2) if k < 2 else b11
    CUR.update(name=f"NA11_{k}", a=t0, b=t1, kin="cut", kout="cut" if k < 2 else "zoom")
    cmd("layer.newNull", name=CUR["name"])
    expr("transform/anchor", "[0,0,0]")
    expr("transform/position", "[540,960,0]")
    expr("transform/scale", f"var k=112-12*eo((time-{t0})/0.5);[k,k,100]" if k < 2 else
         f"var k=(112-12*eo((time-{t0})/0.5))*(1+1.4*ei((time-{t1 - 0.42})/0.42));[k,k,100]")
    trim(t0, t1)
    icon(ic, 540, 760, 200, t0, color=CORAL if k == 2 else [0.9, 0.9, 0.92, 1])
    text(word, t0, y=1080, size=130, fill=WHITE if k == 2 else "#D2D2D7", dur=0.5)
    sfx(t0, "thud", 0.6)

# ---- A12 end: logo, link, store ------------------------------------
a12, b12 = scene_t("A12")
aura(540, 820, [CORAL_H, PURPLE_H], a12, DUR, size=600, op=40)
scene("A12", "zoom", "cut")
image("logo-white.png", 540, 800, 560, a12)
expr("transform/position", f"[0,{P(0, 800)[1]},0]")
expr("transform/scale", f"var k=(560/750*100)*(0.9+0.1*bk((time-{a12})/0.8));[k,k,100]")
expr("transform/opacity", f"100*cl((time-{a12})/0.4)*(1-cl((time-{DUR - 0.6})/0.6))")
cmd("effect.apply", effect="ec.blur.gaussian")
expr("effects/#1/blurriness", f"40*(1-eo((time-{a12})/0.8))")
text("حزمة وكالة المحتوى", w("A12", 0), y=1180, size=76, name="endTitle")
gradient("endTitle")
icon("link", 760, 1290, 46, w("A12", 3), color=CORAL)
text("الرابط في البايو", w("A12", 3), x=700, y=1305, font=AR_MED, size=52, justify="right", dy=30, sc=120)
icon("shopping-bag", 760, 1390, 46, w("A12", 6), color=PURPLE)
text("متجر دبّرها", w("A12", 6), x=700, y=1405, font=AR_MED, size=52, fill="#D2D2D7", justify="right", dy=30,
     sc=120)
sfx(a12, "impact", 0.6)
sfx(a12 + 0.2, "sparkle", 0.4)

cmd("file.saveAs", path="kit-apple3.ecproj")
json.dump(steps, open(HERE / "steps3.json", "w"), ensure_ascii=False, indent=1)
json.dump({"duration": DUR, "cues": cues}, open(HERE / "cues3.json", "w"), ensure_ascii=False, indent=1)
print(len(steps), "steps,", len(cues), "sfx cues,", round(DUR, 2), "s")
