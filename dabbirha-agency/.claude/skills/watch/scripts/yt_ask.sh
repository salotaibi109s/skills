#!/usr/bin/env bash
# Fallback when the agentic Gemini models are busy (503/429): plain generateContent with the YouTube URL.
# usage: yt_ask.sh <youtube-url> "<question>" [model]   — the key is injected by the network proxy (x-goog-api-key).
set -euo pipefail
url="$1"; q="$2"; model="${3:-gemini-3.5-flash-lite}"
body=$(python3 -c 'import json,sys;print(json.dumps({"contents":[{"parts":[{"fileData":{"fileUri":sys.argv[1]}},{"text":sys.argv[2]}]}],"generationConfig":{"mediaResolution":"MEDIA_RESOLUTION_LOW"}},ensure_ascii=False))' "$url" "$q")
curl -s -m 600 "https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent" \
  -H "x-goog-api-key: ${GEMINI_API_KEY:-proxy-injected}" -H "Content-Type: application/json" --data-binary "$body" |
python3 -c 'import json,sys;d=json.load(sys.stdin);print(d["candidates"][0]["content"]["parts"][0]["text"] if "candidates" in d else "ERROR %s: %s"%(d["error"]["code"],d["error"]["message"]))'
