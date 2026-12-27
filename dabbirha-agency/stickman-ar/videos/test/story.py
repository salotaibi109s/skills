STORY = {
    "size": (1080, 1920), "font": "../../fonts/NotoSansArabic_700Bold.ttf",
    "characters": {"fahad": {"color": "#F4F1EA", "accent": "#2E9E5B", "accessories": ["scarf"]}},
    "scenes": [{
        "dur": 5.0, "bg": "dark",
        "actors": {"fahad": {"x": -80,
            "actions": [(0, "walk", {"to": 540}), (2.8, "wave"), (3.9, "cheer")],
            "faces": [(0, "happy"), (3.9, "laugh")],
            "says": [(2.8, 3.9, "هلا والله!")]}},
        "captions": [(0.3, 2.2, "تجربة استوديو الستيكمان")],
        "sfx": [(3.9, "ding")],
    }],
}
