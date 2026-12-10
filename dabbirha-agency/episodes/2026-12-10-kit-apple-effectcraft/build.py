"""Apple-style 60s promo for the Content Agency Kit, built with EffectCraft (CLI).

    python3 build.py            # writes steps.json
    $EC run --commands steps.json            # builds kit-apple.ecproj
    $EC render --comp Main --out silent.mp4 --format h264 kit-apple.ecproj

Timing is on a 120 BPM grid (one bar = 2 s) so cuts land on the music (see audio.py).
No voiceover: the story is told by on-screen type, motion and sound design.
"""
import json

W, H, FPS, DUR = 1080, 1920, 30, 60
AR_BOLD = ("IBM Plex Sans Arabic", "Bold")
AR_MED = ("IBM Plex Sans Arabic Medium", "Regular")
NUM = ("Inter Display", "SemiBold")
LAT = ("Inter Display", "Medium")
MONO = ("JetBrains Mono", "Medium")
WHITE, GRAY, DIM = "#F5F5F7", "#86868B", "#3A3A3C"
CORAL, PURPLE = [1.0, 0.478, 0.349, 1], [0.608, 0.482, 1.0, 1]

HELP = (
    "function cl(x){return Math.min(Math.max(x,0),1);}"
    "function eo(x){x=cl(x);return x>=1?1:1-Math.pow(2,-10*x);}"
    "function ei(x){x=cl(x);return x*x*x;}"
)

steps = []


def cmd(c, **p):
    steps.append({"command": c, "params": p})


def expr(path, body):
    cmd("prop.setExpression", path=path, expression=HELP + body)


def trim(a, b):
    cmd("layer.timing", **{"in": max(a - 0.05, 0), "out": min(b + 0.05, DUR)})


def reveal(a, b, x, y, rise=46, blur=26, s0=106, exit_=0.35):
    """Apple-style entrance: fade + de-blur + settle up + slight scale-down; soft exit."""
    out = f"(1-ei((time-{b - exit_})/{exit_}))"
    expr("transform/opacity", f"100*eo((time-{a})/0.7)*{out}")
    expr("transform/position", f"[{x},{y}+{rise}*(1-eo((time-{a})/0.9)),0]")
    expr("transform/scale", f"var k={s0}-({s0}-100)*eo((time-{a})/1.0); [k,k,100]")
    cmd("effect.apply", effect="ec.blur.gaussian")
    expr("effects/#1/blurriness", f"{blur}*(1-eo((time-{a})/0.8))+{blur}*ei((time-{b - exit_})/{exit_})")
    trim(a, b)


def text(name, s, a, b, x=540, y=960, font=AR_BOLD, size=110, fill=WHITE, justify="center", rtl=True, **kw):
    p = dict(name=name, text=s, position=[x, y], size=size, font=font[0], style=font[1], fill=fill, justify=justify)
    if rtl:
        p["direction"] = "rtl"
    cmd("layer.newText", **p)
    reveal(a, b, x, y, **kw)


def gradient_over(name, matte, a, b, x0=200, x1=880):
    """A coral→purple ramp shown only through the text layer `matte` (Apple 'Intelligence' look)."""
    cmd("layer.newSolid", name=name, color="#ffffff", width=W, height=H)
    cmd("effect.apply", effect="ec.generate.gradientramp")
    cmd("prop.set", path="effects/#1/start", value=[x1, 0])
    cmd("prop.set", path="effects/#1/end", value=[x0, 0])
    cmd("prop.set", path="effects/#1/startColor", value=CORAL)
    cmd("prop.set", path="effects/#1/endColor", value=PURPLE)
    cmd("layer.setTrackMatte", layer=name, matte=matte, kind="alpha")
    trim(a, b)


def counter(name, target, a, b, y, dur=1.2, size=400):
    cmd("layer.newText", name=name, text=f"{target:,}", position=[540, y], size=size,
        font=NUM[0], style=NUM[1], fill=WHITE, justify="center")
    cmd("prop.setExpression", path="text/sourceText", expression=HELP + (
        f"var n=Math.round({target}*eo((time-{a})/{dur}));"
        "var s=String(n),o='';for(var i=0;i<s.length;i++){if(i>0&&(s.length-i)%3==0)o+=',';o+=s[i];}o"))
    reveal(a, b, 540, y, rise=60, blur=30, s0=112)
    gradient_over(name + "-g", name, a, b)


def shape(name, kind, size, pos, fill=None, stroke=None, sw=0, **kw):
    p = dict(kind=kind, name=name, size=size, position=pos)
    if fill:
        p["fill"] = fill
    else:
        p["fillOpacity"] = 0
    if stroke:
        p.update(stroke=stroke, strokeWidth=sw)
    r = kw.pop("roundness", None)
    cmd("layer.newShape", **p)
    if r is not None:
        cmd("prop.set", path="contents/group/contents/rect/roundness", value=r)


cmd("file.newProject")
cmd("comp.new", name="Main", width=W, height=H, frameRate=FPS, duration=DUR, background="#000000", open=True)

# ---- S1 0–4  hook --------------------------------------------------------
text("s1a", "كل فيديو ناجح…", 0.3, 4.0, y=880, font=AR_MED, size=72, fill=GRAY)
text("s1b", "وراه فريق.", 1.6, 4.0, y=1030, size=128)

# ---- S2 4–8  the roles ---------------------------------------------------
for i, w in enumerate(["كاتب.", "مصمم.", "مسوّق.", "ناشر."]):
    t = 4.2 + 0.8 * i
    text(f"s2{i}", w, t, 8.0, y=720 + 150 * i, size=124, fill=WHITE if i == 3 else "#D2D2D7")

# ---- S3 8–12  the turn ---------------------------------------------------
text("s3a", "وش لو كان الفريق كله…", 8.2, 12.0, y=880, font=AR_MED, size=72, fill=GRAY)
text("s3b", "في ملف واحد.", 9.6, 12.0, y=1050, size=150)
gradient_over("s3b-g", "s3b", 9.6, 12.0)

# ---- S4 12–18  hero reveal ----------------------------------------------
for nm, col, ph in (("auraA", "#FF7A59", 0.0), ("auraB", "#9B7BFF", 3.1)):
    shape(nm, "ellipse", [620, 620], [540, 820], fill=col)
    expr("transform/position", f"[540+150*Math.cos(time*0.6+{ph}),820+110*Math.sin(time*0.6+{ph}),0]")
    expr("transform/scale", "var k=20+100*eo((time-12.0)/1.6); [k,k,100]")
    expr("transform/opacity", "70*eo((time-12.0)/1.2)*(1-ei((time-17.6)/0.4))")
    cmd("effect.apply", effect="ec.blur.gaussian")
    cmd("prop.set", path="effects/#1/blurriness", value=170)
    trim(12.0, 18.0)

cmd("layer.newNull", name="hero")
cmd("layer.setSwitch", switch="threeD", value=True)
expr("transform/position", "[540,820,0]")
expr("transform/rotationY", "-38*(1-eo((time-12.0)/1.8))+4*Math.sin((time-12)*0.9)")
expr("transform/scale", "var k=62+38*eo((time-12.0)/1.6); [k,k,k]")
trim(12.0, 18.0)

hero_parts = []
shape("card", "rounded", [420, 540], [540, 820], fill="#1C1C1E", stroke="#48484A", sw=3, roundness=48)
hero_parts.append("card")
for j in range(7):
    nm = f"zip{j}"
    shape(nm, "rounded", [30, 16], [540 + (13 if j % 2 else -13), 590 + 24 * j], fill="#8E8E93", roundness=4)
    hero_parts.append(nm)
shape("zipTab", "rounded", [44, 60], [540, 790], fill="#AEAEB2", roundness=10)
hero_parts.append("zipTab")
cmd("layer.newText", name="ext", text=".zip", position=[540, 1010], size=64, font=LAT[0], style=LAT[1],
    fill=GRAY, justify="center")
hero_parts.append("ext")
for nm in hero_parts:
    cmd("layer.select", layers=[nm])
    cmd("layer.setSwitch", switch="threeD", value=True)
    cmd("layer.setParent", parent="hero", compensate=True)
    expr("transform/opacity", "100*eo((time-12.0)/0.6)*(1-ei((time-17.6)/0.4))")
    trim(12.0, 18.0)

text("s4t", "حزمة وكالة المحتوى", 13.4, 18.0, y=1300, size=104)
gradient_over("s4t-g", "s4t", 13.4, 18.0, x0=120, x1=960)
text("s4s", "Content Agency Kit", 14.2, 18.0, y=1385, font=LAT, size=50, fill=GRAY, rtl=False)

# ---- S5–S8 18–34  what's inside, in detail ----------------------------
def header(tag, n, label, a, b):
    counter(f"h{tag}", n, a, b, y=500, dur=0.5 if n < 10 else 0.9, size=230)
    text(f"hl{tag}", label, a + 0.3, b, y=630, size=86)


def row_card(name, y, a, b):
    shape(name, "rounded", [930, 128], [540, y], fill="#111113", stroke="#232326", sw=2, roundness=30)
    reveal(a, b, 540, y, rise=36, blur=14, s0=100)


def detail_rows(tag, rows, a0, b, y0=800, step=150, gap=0.32):
    for i, (title, sub) in enumerate(rows):
        a, y = a0 + gap * i, y0 + step * i
        row_card(f"c{tag}{i}", y, a, b)
        text(f"t{tag}{i}", title, a + 0.06, b, x=950, y=y - 4, size=52, justify="right", rise=36, blur=14, s0=100)
        text(f"s{tag}{i}", sub, a + 0.12, b, x=950, y=y + 42, font=AR_MED, size=36, fill=GRAY, justify="right",
             rise=36, blur=14, s0=100)


# agents 18–24
header("A", 4, "وكلاء يشتغلون كفريق", 18.2, 24.0)
detail_rows("A", [
    ("المسوّق", "يدوّر الأفكار ويحلل أداء كل فيديو"),
    ("كاتب المحتوى", "يكتب الهوك والسكربت بلهجتك"),
    ("مصمم الموشن", "يحوّل السكربت لفيديو بصوت وكابشن"),
    ("مسؤول النشر", "يجدول على تيك توك ويوتيوب"),
], 18.9, 24.0)

# commands 24–28
header("C", 3, "أوامر جاهزة", 24.2, 28.0)
for i, (c, d) in enumerate([("/produce", "فيديو كامل من فكرة"), ("/week", "دفعة الأسبوع"),
                            ("/report", "تقرير أداء أسبوعي")]):
    a, y = 24.8 + 0.32 * i, 800 + 150 * i
    row_card(f"cC{i}", y, a, 28.0)
    text(f"mC{i}", c, a + 0.06, 28.0, x=110, y=y + 16, font=MONO, size=46, fill="#FF7A59", justify="left",
         rtl=False, rise=36, blur=14, s0=100)
    text(f"dC{i}", d, a + 0.12, 28.0, x=950, y=y + 16, font=AR_MED, size=46, justify="right",
         rise=36, blur=14, s0=100)

# skills 28–34
header("S", 22, "مهارة", 28.2, 34.0)
detail_rows("S", [
    ("٧ مهارات محتوى فايرل", "هوكات · سكربتات تيك توك وريلز وشورتس · كابشن"),
    ("١٣ مهارة موشن", "قوالب وحركة وكابشن ورندر"),
    ("مهارتين مساعدة", "منها تحليل أي فيديو وتفكيك ليش نجح"),
], 28.9, 34.0, y0=820, step=170)

# ---- S9 34–42  how it works ---------------------------------------------
shape("term", "rounded", [900, 250], [540, 640], fill="#111113", stroke="#2C2C2E", sw=2, roundness=28)
expr("transform/opacity", "100*eo((time-34.2)/0.6)*(1-ei((time-41.65)/0.35))")
expr("transform/position", "[540,640+40*(1-eo((time-34.2)/0.9)),0]")
trim(34.2, 42.0)
for i, col in enumerate(["#FF5F57", "#FEBC2E", "#28C840"]):
    shape(f"dot{i}", "ellipse", [20, 20], [130 + 32 * i, 560], fill=col)
    expr("transform/opacity", "100*eo((time-34.2)/0.6)*(1-ei((time-41.65)/0.35))")
    expr("transform/position", f"[{130 + 32 * i},560+40*(1-eo((time-34.2)/0.9)),0]")
    trim(34.2, 42.0)
cmd("layer.newText", name="typed", text="> /produce", position=[130, 665], size=58, font=MONO[0], style=MONO[1],
    fill=WHITE, justify="left")
cmd("prop.setExpression", path="text/sourceText", expression=HELP + (
    "var s='/produce';var n=Math.floor(cl((time-34.7)/0.85)*s.length);"
    "var c=(time<35.7&&Math.floor(time*2.5)%2==0)?'▍':'';'> '+s.substr(0,n)+c"))
expr("transform/opacity", "100*eo((time-34.2)/0.6)*(1-ei((time-41.65)/0.35))")
trim(34.2, 42.0)
cmd("layer.newText", name="idea", text="«فكرتك»", position=[560, 665], size=58, font=AR_MED[0], style=AR_MED[1],
    fill="#FF7A59", justify="left", direction="rtl")
reveal(35.7, 42.0, 560, 665, rise=0, blur=14, s0=120)

rows = ["الفكرة", "السكربت والصوت", "الموشن", "الجدولة والنشر"]
for i, r in enumerate(rows):
    y = 990 + 130 * i
    on = 37.0 + 0.95 * i
    shape(f"ring{i}", "ellipse", [58, 58], [905, y - 18], stroke="#48484A", sw=3)
    reveal(36.2 + 0.12 * i, 42.0, 905, y - 18, rise=24, blur=10, s0=100)
    shape(f"fill{i}", "ellipse", [58, 58], [905, y - 18], fill="#FF7A59")
    expr("transform/scale", f"var k=100*eo((time-{on})/0.45); [k,k,100]")
    expr("transform/opacity", "100*(1-ei((time-41.65)/0.35))")
    trim(on, 42.0)
    cmd("layer.newText", name=f"chk{i}", text="✓", position=[905, y - 2], size=40, font="DejaVu Sans",
        style="Bold", fill="#000000", justify="center")
    expr("transform/opacity", f"100*eo((time-{on + 0.15})/0.3)*(1-ei((time-41.65)/0.35))")
    trim(on, 42.0)
    text(f"rg{i}", r, 36.2 + 0.12 * i, 42.0, x=850, y=y, font=AR_MED, size=60, fill=GRAY, justify="right",
         rise=24, blur=10, s0=100)
    cmd("layer.newText", name=f"rw{i}", text=r, position=[850, y], size=60, font=AR_MED[0], style=AR_MED[1],
        fill=WHITE, justify="right", direction="rtl")
    expr("transform/opacity", f"100*eo((time-{on})/0.4)*(1-ei((time-41.65)/0.35))")
    trim(on, 42.0)
text("s9done", "فيديو جاهز للنشر.", 40.9, 42.0, y=1560, size=92, exit_=0.3)
gradient_over("s9done-g", "s9done", 40.9, 42.0)

# ---- S10 42–48  the 14 guides ------------------------------------------
header("G", 14, "دليل بالعربي", 42.2, 48.0)
guides = ["الحسابات والتكاليف", "برومت التأسيس من الصفر", "المهارات وطريقة تركيبها", "كتابة الهوك والسكربت",
          "خط إنتاج الفيديو خطوة بخطوة", "الاستايلات والصور المصغرة", "النشر وقراءة التحليلات",
          "الأخطاء وحلولها"]
for i, g in enumerate(guides):
    a, y = 42.8 + 0.22 * i, 790 + 92 * i
    text(f"gn{i}", f"{i + 1:02d}", a, 48.0, x=965, y=y, font=MONO, size=34, fill="#FF7A59", justify="right",
         rtl=False, rise=28, blur=12, s0=100)
    text(f"gt{i}", g, a + 0.05, 48.0, x=900, y=y, font=AR_MED, size=48, justify="right", rise=28, blur=12, s0=100)
text("gmore", "+ ٦ أدلة ثانية", 44.8, 48.0, x=900, y=790 + 92 * 8 + 10, font=AR_MED, size=42, fill=GRAY,
     justify="right", rise=28, blur=12, s0=100)

# ---- S11 48–52  and also -------------------------------------------------
text("x0", "ومعها:", 48.2, 52.0, y=720, font=AR_MED, size=60, fill=GRAY)
for i, (title, sub) in enumerate([("قالب فيديو جاهز", "مع ٣ صور مصغرة تعدّلها"),
                                  ("سكربتات الإنتاج", "الصوت · الكابشن · الموسيقى بدون حقوق"),
                                  ("برومت التأسيس", "يبني لك الوكالة كاملة من الصفر")]):
    a, y = 48.6 + 0.4 * i, 880 + 170 * i
    row_card(f"cx{i}", y, a, 52.0)
    text(f"px{i}", "+", a + 0.06, 52.0, x=140, y=y + 18, font=NUM, size=64, fill="#FF7A59", justify="center",
         rtl=False, rise=36, blur=14, s0=100)
    text(f"tx{i}", title, a + 0.06, 52.0, x=950, y=y - 4, size=52, justify="right", rise=36, blur=14, s0=100)
    text(f"sx{i}", sub, a + 0.12, 52.0, x=950, y=y + 42, font=AR_MED, size=36, fill=GRAY, justify="right",
         rise=36, blur=14, s0=100)

# ---- S12 52–56  without --------------------------------------------------
for i, w in enumerate(["بدون تصوير.", "بدون مونتاج.", "بدون توظيف."]):
    text(f"w{i}", w, 52.2 + 0.7 * i, 56.0, y=820 + 150 * i, size=112, fill=WHITE if i == 2 else GRAY)

# ---- S13 56–60  logo ----------------------------------------------------
for nm, col, ph in (("endA", "#FF7A59", 1.0), ("endB", "#9B7BFF", 4.0)):
    shape(nm, "ellipse", [560, 560], [540, 900], fill=col)
    expr("transform/position", f"[540+120*Math.cos(time*0.6+{ph}),900+90*Math.sin(time*0.6+{ph}),0]")
    expr("transform/opacity", "38*eo((time-56.0)/1.4)*(1-ei((time-59.3)/0.7))")
    cmd("effect.apply", effect="ec.blur.gaussian")
    cmd("prop.set", path="effects/#1/blurriness", value=180)
    trim(56.0, 60.0)
cmd("file.import", paths=["logo-white.png"])
cmd("layer.addItem", item="logo-white.png", position=[540, 900])
expr("transform/opacity", "100*eo((time-56.1)/0.8)*(1-ei((time-59.3)/0.7))")
expr("transform/scale", "var k=88-6*eo((time-56.1)/1.6); [k,k,100]")
cmd("effect.apply", effect="ec.blur.gaussian")
expr("effects/#1/blurriness", "30*(1-eo((time-56.1)/0.9))")
trim(56.0, 60.0)
text("end", "حزمة وكالة المحتوى", 56.8, 60.0, y=1250, size=64, exit_=0.7)
text("end2", "الرابط في البايو · متجر دبّرها", 57.4, 60.0, y=1335, font=AR_MED, size=44, fill=GRAY, exit_=0.7)

cmd("file.saveAs", path="kit-apple.ecproj")
json.dump(steps, open("steps.json", "w"), ensure_ascii=False, indent=1)
print(len(steps), "steps")
