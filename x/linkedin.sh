#!/bin/bash
# Makes the LinkedIn launch post from the X launch cards (live-1-cover.html ... live-7-closer.html):
#   ./linkedin.sh            ->  ../linkedin/launch/macro-launch.mp4, macro-launch.pdf, cover.jpg
#   ./linkedin.sh stills     ->  just the PDF and the cover (no recording)
# A LinkedIn post takes one video (or up to 20 images, or one document), never several videos, so the
# seven cards play once each, in order, in one 4:5 video, with a 0.4 s crossfade from card to card
# (stitch.swift). Each card is recorded afresh as video.sh records it (60 fps at 1080 x 1350; the
# cover and the closer at 3x and scaled down), so the joined video is encoded once, from the frames.
# The PDF is the same seven cards as still pages, for a document (swipeable) post; LinkedIn shows
# documents as static pages. Needs Google Chrome, Node 22+ and Xcode's swiftc.
set -e
cd "$(dirname "$0")"
out=../linkedin/launch
mkdir -p "$out"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
pages=(live-1-cover live-2-drags live-3-voice live-4-roughly live-5-week live-6-privacy live-7-closer)
tmp=$(mktemp -d)
# the frames, even if a run fails (several GB), and the scratch file AVFoundation leaves by the video
trap 'rm -rf "$tmp" "$out"/macro-launch.mp4.sb-*' EXIT

if [ "$1" != stills ]; then
  fps=60
  fade=$(( fps * 2 / 5 ))   # 0.4 s
  [ .stitch -nt stitch.swift ] || swiftc -O stitch.swift -o .stitch
  dirs=()
  for p in "${pages[@]}"; do
    ss=$(grep -o 'name="x-supersample" content="[0-9]*"' "$p.html" | grep -o '[0-9]*"$' | tr -d '"' || true)
    node frames.mjs "$p.html" "$tmp/$p" "$fps" "$(echo "1.5 * ${ss:-1}" | bc)"
    dirs+=("$tmp/$p")
  done
  ./.stitch "$out/macro-launch.mp4" "$fps" 16000000 1080x1350 "$fade" "${dirs[@]}"
  rm -rf "${dirs[@]}"
fi

# The pages: the X stills where there are some (launch/), and cards 2 and 3 at the moment that says
# what they do: the finger dragging calories up to 580, and the wrap logged under the bubble
shoot() {  # page.html?t=..., out.png (720 x 900 at 2x, as render.sh)
  local profile=$(mktemp -d)
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=2 \
    --user-data-dir="$profile" --window-size=720,900 --virtual-time-budget=4000 \
    --default-background-color=ffffffff --screenshot="$2" "file://$PWD/$1" >/dev/null 2>&1
  rm -rf "$profile"
}
shoot 'live-2-drags.html?t=0.85' "$tmp/2.png"
shoot 'live-3-voice.html?t=6.5' "$tmp/3.png"
swift pdf.swift "$out/macro-launch.pdf" launch/1-cover.png "$tmp/2.png" "$tmp/3.png" launch/4-roughly-right.png \
  launch/5-week.png launch/6-privacy.png launch/7-closer.png

# The video's thumbnail (desktop only lets you set one): its first frame, as a JPEG under LinkedIn's 2 MB
sips -z 1350 1080 -s format jpeg -s formatOptions 90 launch/1-cover.png --out "$out/cover.jpg" >/dev/null
echo "cover.jpg: $(( $(stat -f %z "$out/cover.jpg") / 1024 )) KB"
