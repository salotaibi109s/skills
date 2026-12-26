#!/bin/bash
# renders shots 9-41 from keyframes with parallax-fx.py, 4 at a time
cd "$(dirname "$0")/.."
D=${DEPTH:-/tmp/claude-0/s/959868182450/scratchpad/depth/maps}
mkdir -p clips/px
for s in $(seq 9 41); do
  [ -f clips/px/shot$s.mp4 ] && continue
  n=$((s-1)); k=$(ls keyframes/K$n.* | head -1)
  echo "python3 -I tools/parallax-fx.py $s $k $D/K$n.npy clips/px/shot$s.mp4"
done | xargs -P 4 -I{} sh -c '{} && echo done: {}'
