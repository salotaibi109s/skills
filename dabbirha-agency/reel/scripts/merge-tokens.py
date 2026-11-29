"""Merge split Latin tokens in a timeline (e.g. «GTA» + «6؟» -> «GTA 6؟») so captions read correctly in RTL."""
import json, sys
for p in sys.argv[1:]:
    tl = json.load(open(p))
    for s in tl["scenes"]:
        out = []
        for w in s["words"]:
            if out and out[-1]["text"] == "GTA" and w["text"].startswith("6"):
                out[-1] = {**out[-1], "text": "GTA 6", "raw": "GTA " + w.get("raw", w["text"]), "end": w["end"]}
            else:
                out.append(w)
        s["words"] = out
    json.dump(tl, open(p, "w"), ensure_ascii=False, indent=2)
    print("merged", p)
