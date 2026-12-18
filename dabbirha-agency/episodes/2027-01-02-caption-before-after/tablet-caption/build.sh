#!/bin/sh
# يبني الفيديو كامل: الصفحة ← الأحداث ← الصور ← الميكس ← الدمج. الصوت موجود في voice/ (ElevenLabs، يتولد مرة وحدة).
set -e
P=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-/root/lemo-opuscar}; D=$LIB/styles/ipad-sketch/demo/index.html
cd "$LIB"
for k in H S1 S2 S3 S4 S5; do [ -f "$P/voice/$k.wav" ] || ffmpeg -v error -y -i "$P/voice/$k.mp3" -ar 44100 -ac 1 "$P/voice/$k.wav"; done
{ cat "$P/src/head.html"; sed -n 36,222p "$D"; sed -n 292,304p "$D"; cat "$P/src/page.js"; sed -n 651,702p "$D"; sed -n 722,762p "$D"; cat "$P/src/tail.js"; } > "$P/index.html"
node core/render/events.mjs "$P" --size 1080x1920
node core/render/video.mjs "$P" --fps 24 --workers 4 --size 1080x1920 --out "$P/out/video.mp4"
.venv/bin/python "$P/mix.py"
sh core/render/mux.sh "$P/out/video.mp4" "$P/out/mix.wav" "$P/../video-vertical.mp4" 24 1
