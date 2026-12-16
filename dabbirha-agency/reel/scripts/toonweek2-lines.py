"""Timing for the ToonWeek2 film: src/data/toonweek2-lines.json (seconds, absolute word times).
Blender (toon_film.py) and Remotion (ToonWeek2.tsx) both read this file, so mouths, cuts and captions line up.
    python3 scripts/toonweek2-lines.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
script = json.loads((ROOT / "src/data/toonweek2-script.json").read_text())
GAP, START, END_CARD = 0.22, 0.3, 2.8

# who, overlay, key word, on-screen text (digits where the voice says the number)
META = {
    "L1": ("me", None, "مات", None),
    "L2": ("bot", None, "جاهز", None),
    "L3": ("me", None, "البحر", None),
    "L4": ("bot", "postcard", "مهمة", None),
    "L5": ("me", None, "أتشكّى", None),
    "L6": ("bot", "comments", "تعليقات", None),
    "L7": ("me", None, "وش", None),
    "L8": ("bot", "grid", "أربعتعشر", "«كيف أبدأ قناتي من الصفر؟» فسويت منه ١٤ فكرة."),
    "L9": ("me", None, "١٤", "١٤؟!"),
    "L10": ("bot", "checklist", "وغلاف", None),
    "L11": ("me", None, "نزّلتها", None),
    "L12": ("bot", "calendar", "موافقتك", None),
    "L13": ("me", None, "دوري", None),
    "L14": ("bot", "publish", "نشر", None),
    "L15": ("me", None, "شغل", None),
    "L16": ("bot", None, "آيسكريمك", None),
    "L17": ("me", None, "يلا", None),
}

lines, t = [], START
for s in script["scenes"]:
    vo = json.loads((ROOT / "public/audio/toonweek2/vo" / f"{s['id']}.json").read_text())
    who, overlay, key, text = META[s["id"]]
    lines.append({
        "id": s["id"], "who": who, "overlay": overlay, "key": key,
        "text": text or s["tts"].replace("…", "… ").replace("  ", " "),
        "from": round(t, 3), "dur": round(vo["duration"], 3),
        "words": [{"t": w["text"], "s": round(t + w["start"], 3), "e": round(t + w["end"], 3)} for w in vo["words"]],
    })
    t += vo["duration"] + GAP
total = round(t + END_CARD, 2)
(ROOT / "src/data/toonweek2-lines.json").write_text(json.dumps({"total": total, "lines": lines}, ensure_ascii=False, indent=1))
print(f"{len(lines)} lines, total {total}s")
