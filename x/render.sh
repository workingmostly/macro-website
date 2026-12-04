#!/bin/zsh
# Renders each page (*.html) to png/<name>.png at 2x. A page sets its design size with
#   <meta name="x-size" content="WxH">   (default 1600x900, 16:9)
# Sizes used: 1600x900 (16:9: a single image, or a right-hand image of three),
#             700x800 (7:8: the left-hand image of a three-image post),
#             1500x500 (profile header; also written as a JPEG under X's 2 MB header limit).
# Usage: ./render.sh             all
#        ./render.sh p1-drag     one (name without .html)
set -e
cd "${0:A:h}"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
mkdir -p png

size_of() { local s=$(grep -o 'name="x-size" content="[0-9]*x[0-9]*"' "$1" | grep -o '[0-9][0-9]*x[0-9][0-9]*'); echo ${s:-1600x900}; }

shoot() {  # html, out.png, width, height
  local profile=$(mktemp -d)
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=2 \
    --user-data-dir="$profile" --window-size=$3,$4 --virtual-time-budget=4000 \
    --default-background-color=ffffffff \
    --screenshot="$2" "file://$PWD/$1" >/dev/null 2>&1
  rm -rf "$profile"
}

if [[ -n "$1" ]]; then pages=("$1.html"); else pages=(*.html); fi
for f in $pages; do
  n=${f:r}; s=$(size_of $f); w=${s%x*}; h=${s#*x}
  shoot "$f" "png/$n.png" $w $h
  [[ $n == 00-header ]] && sips -s format jpeg -s formatOptions 90 "png/$n.png" --out "png/$n.jpg" >/dev/null
  echo "rendered $n ($((w*2)) x $((h*2)))"
done

# Check: exactly 2x the design size, opaque, and under X's limits (5 MB an image, 2 MB the header JPEG)
bad=0
for f in *.html; do
  n=${f:r}; p=png/$n.png; [[ -e $p ]] || continue
  s=$(size_of $f); want="$((${s%x*}*2)) $((${s#*x}*2)) no "
  info=$(sips -g pixelWidth -g pixelHeight -g hasAlpha "$p" | awk 'NR>1{print $2}' | tr '\n' ' ')
  [[ "$info" != "$want" ]] && { echo "BAD $p: $info (want $want)"; bad=1; }
  (( $(stat -f %z "$p") > 5000000 )) && { echo "TOO BIG $p"; bad=1; }
done
for j in png/00-header.jpg(N); do (( $(stat -f %z "$j") > 2000000 )) && { echo "TOO BIG $j"; bad=1; }; done
[[ $bad == 0 ]] && echo "all images are the right size, opaque and under X's limits"
