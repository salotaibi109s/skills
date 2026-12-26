"""«خيط»: assemble the full film (picture, titles, narration, ambience).

usage: python3 assemble.py wide|vertical [out.mp4]
Run from the episode folder. Reads clips/, clips/px/, edit/titles/, audio/.
"""
import subprocess, sys, os

MODE = sys.argv[1] if len(sys.argv) > 1 else "wide"
OUT = sys.argv[2] if len(sys.argv) > 2 else f"edit/khait-{MODE}.mp4"
W, H = (1920, 1080) if MODE == "wide" else (1080, 1920)
LOGO = "../../reel/public/brand/logo-white.png"

# (file, trim start, trim end, crossfade into next, vertical crop centre x)
SEG = [
    ("clips/shot01.mp4", 0, 2.8, .6, .5), ("clips/shot02.mp4", 0, 5.0, .6, .5), ("clips/shot03.mp4", 0, 5.0, .7, .5),
    ("clips/shot04-fx.mp4", 0, 4.0, .6, .45), ("clips/shot05.mp4", 0, 2.6, .5, .5), ("clips/shot06-fx.mp4", 0, 3.0, .8, .6),
    ("clips/shot07-fx.mp4", 0, 5.0, 1.2, .35), ("clips/shot08-fx.mp4", 0, 5.0, .7, .35),
]
VCX = {12: .55, 13: .55, 15: .72, 16: .72, 17: .55, 18: .45, 22: .55, 24: .6, 26: .45, 30: .45, 31: .45, 32: .55, 33: .45,
       34: .35, 35: .5, 36: .6, 37: .7, 39: .5}
dur = lambda f: float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]))
for s in range(9, 42):
    d = round(dur(f"clips/px/shot{s}.mp4") - 0.05, 2)
    SEG.append((f"clips/px/shot{s}.mp4", 0, d, 1.0 if s in (12, 20, 28, 36) else .6, VCX.get(s, .5)))
SEG.append(("LOGO", 0, 4.5, 0, .5))
SEG[-2] = SEG[-2][:3] + (1.2,) + SEG[-2][4:]

# shot start times on the timeline
start, t = [], 0.0
for i, (_, a, b, f, _) in enumerate(SEG):
    start.append(t); t += (b - a) - f
TOTAL = start[-1] + (SEG[-1][2] - SEG[-1][1])
S = lambda shot: start[shot - 1]

# narration: (file, target shot, delay)
VO = [(1, 1, .9), (2, 2, .4), (3, 3, .6), (4, 7, .5), (5, 9, .6), (6, 12, .6), (7, 14, .6), (8, 17, .5), (9, 19, .5), (10, 21, .6),
      (11, 23, .7), (12, 28, .8), (13, 31, .6), (14, 34, .6), (15, 37, .7), (16, 39, .6), (17, 41, 1.6)]
vo_at, last = [], 0.0
for n, shot, dl in VO:
    f = f"audio/vo/vo{n:02d}.mp3"
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]))
    at = max(S(shot) + dl, last + 0.45); vo_at.append((f, at)); last = at + d

# titles: (png, start, duration)
tdir = "edit/titles" if MODE == "wide" else "edit/titles-v"
TIT = [("main", S(4) + 0.6, 3.2), ("ch1", S(5) + 0.6, 3.0), ("ch2", S(13) + 0.6, 3.0), ("ch3", S(21) + 0.6, 3.0),
       ("ch4", S(29) + 0.6, 3.0), ("ch5", S(37) + 0.6, 3.0), ("end", S(41) + 4.2, 4.0)]

# ambience: (file, from, to, volume)
AMB = [("loom", 0, S(3), .45), ("wind", S(3), S(9) + .5, .40), ("fire", S(9), S(12) + .5, .45), ("wind", S(12), S(14), .22),
       ("wind", S(14), S(17), .12), ("coffee", S(17) + .3, S(17) + 6.3, .55), ("mountain", S(19), S(23), .38),
       ("waves", S(23), S(25), .42), ("water", S(25), S(28) + .5, .38), ("city", S(28), S(34), .30), ("wind", S(34), S(38), .30),
       ("loom", S(38), S(41), .30), ("wind", S(41), TOTAL, .30)]
HITS = [("wings", S(35) + .6, .55), ("wings", S(36) + 1.0, .45)] + [("whoosh", S(s) - .6, .30) for s in (5, 13, 21, 29, 37)]


def build_picture(tmp):
    args, fc = ["ffmpeg", "-v", "error", "-y"], []
    for i, (f, a, b, fade, cx) in enumerate(SEG):
        d = b - a
        if f == "LOGO":
            args += ["-f", "lavfi", "-t", str(d), "-i", f"color=black:s={W}x{H}:r=24"]
        else:
            args += ["-ss", str(a), "-t", str(d), "-i", f]
        if MODE == "wide":
            geo = f"scale={W}:{H}:flags=lanczos"
        else:  # crop a 9:16 window out of the 16:9 frame around the subject
            geo = f"scale=-2:1920:flags=lanczos,crop=1080:1920:'min(max(0,iw*{cx}-540),iw-1080)':0"
        grain = ",noise=alls=6:allf=t,vignette=PI/5" if f.startswith("clips/shot0") else ""
        fc.append(f"[{i}:v]fps=24,{geo if f != 'LOGO' else 'null'}{grain},setsar=1,format=yuv420p,trim=duration={d},setpts=PTS-STARTPTS[s{i}]")
    cur = "s0"
    for i in range(1, len(SEG)):
        fade = SEG[i - 1][3]
        fc.append(f"[{cur}][s{i}]xfade=transition=fade:duration={fade}:offset={start[i]:.3f}[x{i}]"); cur = f"x{i}"
    n = len(SEG)
    for j, (name, at, d) in enumerate(TIT):
        args += ["-loop", "1", "-t", str(d), "-i", f"{tdir}/{name}.png"]
        fc.append(f"[{n + j}:v]format=rgba,fade=in:st=0:d=0.9:alpha=1,fade=out:st={d - 0.9}:d=0.9:alpha=1,setpts=PTS+{at:.3f}/TB[t{j}]")
        fc.append(f"[{cur}][t{j}]overlay=0:0:enable='between(t,{at:.3f},{at + d:.3f})':eof_action=pass[o{j}]"); cur = f"o{j}"
    # logo end card
    lw = 760 if MODE == "wide" else 720
    args += ["-loop", "1", "-t", "4.5", "-i", LOGO]
    la = start[-1] + 0.4
    fc.append(f"[{n + len(TIT)}:v]scale={lw}:-1,format=rgba,fade=in:st=0:d=1:alpha=1,setpts=PTS+{la:.3f}/TB[lg]")
    fc.append(f"[{cur}][lg]overlay=(W-w)/2:(H-h)/2:enable='gte(t,{la:.3f})':eof_action=pass,fade=in:st=0:d=1,fade=out:st={TOTAL - 1.2:.3f}:d=1.2,eq=contrast=1.03[vout]")
    args += ["-filter_complex", ";".join(fc), "-map", "[vout]", "-t", f"{TOTAL:.3f}", "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", tmp]
    subprocess.run(args, check=True)


def build_audio(wav):
    args, fc, k = ["ffmpeg", "-v", "error", "-y"], [], 0
    labels = []
    for f, at in vo_at:
        args += ["-i", f]; fc.append(f"[{k}:a]aresample=48000,aformat=channel_layouts=stereo,volume=1.0,adelay={int(at * 1000)}:all=1[a{k}]"); labels.append(f"a{k}"); k += 1
    vo_n = k
    for name, a, b, vol in AMB:
        d = b - a
        args += ["-stream_loop", "-1", "-t", f"{d:.3f}", "-i", f"audio/sfx/{name}.mp3"]
        fc.append(f"[{k}:a]aresample=48000,aformat=channel_layouts=stereo,afade=in:d=1.2,afade=out:st={max(0, d - 1.5):.3f}:d=1.5,volume={vol},adelay={int(a * 1000)}:all=1[a{k}]")
        labels.append(f"a{k}"); k += 1
    for name, at, vol in HITS:
        args += ["-i", f"audio/sfx/{name}.mp3"]
        fc.append(f"[{k}:a]aresample=48000,aformat=channel_layouts=stereo,volume={vol},adelay={int(max(0, at) * 1000)}:all=1[a{k}]"); labels.append(f"a{k}"); k += 1
    vo_mix = "".join(f"[{l}]" for l in labels[:vo_n]); fx_mix = "".join(f"[{l}]" for l in labels[vo_n:])
    fc.append(f"{vo_mix}amix=inputs={vo_n}:normalize=0,asplit[vo][vosc]")
    fc.append(f"{fx_mix}amix=inputs={len(labels) - vo_n}:normalize=0[fx]")
    fc.append("[fx][vosc]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=400[fxd]")  # duck ambience under the voice
    fc.append(f"[vo][fxd]amix=inputs=2:normalize=0,apad,atrim=0:{TOTAL:.3f},loudnorm=I=-16:TP=-1.5:LRA=11[aout]")
    args += ["-filter_complex", ";".join(fc), "-map", "[aout]", "-ar", "48000", wav]
    subprocess.run(args, check=True)


if __name__ == "__main__":
    os.makedirs("edit", exist_ok=True)
    print(f"total {TOTAL:.1f}s, narration ends {last:.1f}s")
    if "--plan" in sys.argv:
        for i, s in enumerate(start): print(i + 1, round(s, 2), SEG[i][0])
        for f, at in vo_at: print(f, round(at, 2))
        sys.exit()
    tmp = OUT.replace(".mp4", ".picture.mp4"); wav = OUT.replace(".mp4", ".wav")
    build_audio(wav); build_picture(tmp)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", OUT], check=True)
    os.remove(tmp); os.remove(wav); print("wrote", OUT)
