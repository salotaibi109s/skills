# «ابنِ ذكاءك»: ثلاث شخصيات مقترحة للقناة
STORY = {
    "size": (1080, 1920), "font": "../../fonts/NotoSansArabic_700Bold.ttf",
    "characters": {
        "saud":  {"color": "#1F3A5F", "accent": "#F2A900", "ink": "#FFFFFF", "accessories": ["cap", "glasses"], "scale": 0.85},
        "noura": {"color": "#6B2D5C", "accent": "#2EC4B6", "ink": "#FFFFFF", "accessories": ["bow", "hair"], "scale": 0.82},
        "jad":   {"color": "#2E5E3A", "accent": "#E63946", "ink": "#FFFFFF", "accessories": ["scarf", "glasses"], "scale": 1.15},
    },
    "scenes": [{
        "dur": 6.0, "bg": "sky",
        "actors": {
            "saud":  {"x": 190, "actions": [(0, "idle"), (0.8, "think"), (2.4, "point"), (4.0, "cheer")],
                      "faces": [(0, "curious"), (2.4, "happy"), (4.0, "laugh")], "says": [(2.4, 3.8, "خلني أفكر!")]},
            "noura": {"x": 540, "actions": [(0, "idle"), (1.4, "wave"), (4.0, "cheer")],
                      "faces": [(0, "happy"), (4.0, "laugh")], "says": [(1.4, 2.8, "الصدق أول!")]},
            "jad":   {"x": 890, "facing": -1, "actions": [(0, "idle"), (3.0, "talk"), (4.0, "wave")],
                      "faces": [(0, "neutral"), (3.0, "happy")], "says": [(3.0, 4.6, "انتبهوا يا عيالي")]},
        },
        "props": [{"kind": "sun", "x": 880, "y": 330}, {"kind": "cloud", "x": 250, "y": 420}],
        "captions": [(0.3, 5.8, "ابنِ ذكاءك")],
        "sfx": [(1.4, "pop"), (2.4, "ding"), (4.0, "boing")],
    }],
}
