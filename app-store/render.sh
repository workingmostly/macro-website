#!/bin/zsh
# Renders every slide (NN-name.html in this folder) to:
#   6.9/NN-name.png  1320 x 2868  (6.9" iPhone)
#   6.3/NN-name.png  1206 x 2622  (6.3" iPhone; the 6.9" render scaled down, see below)
# Usage: ./render.sh            all slides
#        ./render.sh 03-voice   one slide (name without .html)
set -e
cd "${0:A:h}"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
mkdir -p 6.9 6.3

shoot() {  # html, out.png, width, height, query
  local profile=$(mktemp -d)
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --user-data-dir="$profile" --window-size=$3,$4 --virtual-time-budget=4000 \
    --default-background-color=ffffffff \
    --screenshot="$2" "file://$PWD/$1$5" >/dev/null 2>&1
  rm -rf "$profile"
}

if [[ -n "$1" ]]; then slides=("$1.html"); else slides=([0-9][0-9]-*.html); fi
for f in $slides; do
  n=${f:r}
  shoot "$f" "6.9/$n.png" 1320 2868 ""
  # The 6.3" size is the 6.9" render scaled by height to 2622 (1207 wide) with the extra pixel cut
  # off the right, which is what base.js's ?size=63 does. Rendering ?size=63 in Chrome instead
  # sometimes left a white tile in a card's corner (seen on 08-privacy).
  sips --resampleHeight 2622 "6.9/$n.png" --out "6.3/$n.png" >/dev/null
  sips -c 2622 1206 --cropOffset 0 0 "6.3/$n.png" >/dev/null
  echo "rendered $n"
done

# Check every PNG: exact size and no alpha channel
bad=0
for p in 6.9/*.png 6.3/*.png; do
  info=$(sips -g pixelWidth -g pixelHeight -g hasAlpha "$p" | awk 'NR>1{print $2}' | tr '\n' ' ')
  case "$p" in 6.9/*) want="1320 2868 no " ;; *) want="1206 2622 no " ;; esac
  if [[ "$info" != "$want" ]]; then echo "BAD $p: $info"; bad=1; fi
done
[[ $bad == 0 ]] && echo "all PNGs are the right size and opaque"
