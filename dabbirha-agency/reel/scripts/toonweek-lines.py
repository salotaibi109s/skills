"""Build src/data/toonweek-lines.json: per-line timing for the ToonWeek edit.

Uses the real voice clips in public/audio/toonweek/vo/<id>.mp3 when present,
otherwise estimates the length from the word count (so the edit can be built before the voice exists).
    python3 scripts/toonweek-lines.py
"""
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
script = json.loads((ROOT / "src/data/toonweek-script.json").read_text())
FPS = 30
GAP = 0.18  # breath between lines

# who, clip, overlay, key word (gets the orange highlight)
META = {
    "L1": ("me", "intro", None, "مسافر"),
    "L2": ("bot", "botTalk", "stamp", "حليت"),
    "L3": ("me", "guyTalk", "question", "مشكلة"),
    "L4": ("bot", "botTalk", "postcard", "البحر"),
    "L5": ("me", "guyRemember", "bubble", "آيسكريم"),
    "L6": ("bot", "botPanel", "grid", "أربعتعشر"),
    "L7": ("me", "guyShock", None, "أربعتعشر"),
    "L8": ("bot", "botHappy", "checklist", "مراجعتك"),
    "L9": ("bot", "botTalk", "calendar", "الأحد"),
    "L10": ("me", "guyShades", None, "أسوي"),
    "L11": ("bot", "botTalk", "publish", "وتنشر"),
    "L12": ("bot", "botHappy", None, "موافقتك"),
    "L13": ("me", "twoShot", None, "يلا"),
}
CAPTION = {"L6": "جهزت لك ١٤ فيديو.", "L7": "١٤؟!"}


def dur(p: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)], capture_output=True, text=True)
    return float(out.stdout.strip())


lines, t = [], 0.4
for s in script["scenes"]:
    mp3 = ROOT / "public/audio/toonweek/vo" / f"{s['id']}.mp3"
    real = mp3.exists()
    d = dur(mp3) if real else 0.45 + len(s["tts"].split()) / 2.6
    who, clip, overlay, keyw = META[s["id"]]
    lines.append({
        "id": s["id"], "who": who, "clip": clip, "overlay": overlay, "key": keyw,
        "text": CAPTION.get(s["id"], s["tts"]), "audio": real,
        "from": round(t * FPS), "dur": round(d * FPS),
    })
    t += d + GAP
total = round((t + 2.6) * FPS)  # + end card
(ROOT / "src/data/toonweek-lines.json").write_text(json.dumps({"total": total, "lines": lines}, ensure_ascii=False, indent=2))
print(f"{len(lines)} lines, {total / FPS:.1f}s, real audio: {sum(l['audio'] for l in lines)}")
