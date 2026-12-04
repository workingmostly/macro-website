#!/bin/zsh
# Mocks a carousel post in the X iPhone app at true size, to judge cards as people will see them.
# Usage: ./preview.sh <prefix>      e.g. ./preview.sh cA-   (uses png/<prefix>1.png .. png/<prefix>N.png)
# Writes png/preview-<prefix>feed.png (the post as it first appears in the feed, dark mode, 402pt
# wide iPhone at 2x) and png/preview-<prefix>strip.png (every card in a row at feed size).
# Card size is from a measured screenshot: the first card starts 63pt in, is ~197pt wide, cards
# are ~4.4pt apart and every card shares one height (4:5 -> 197 x 246pt).
set -e
cd "${0:A:h}"
P=$1; CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
cards=(png/${P}[0-9].png); n=${#cards}
tmp=$(mktemp -d); html=$tmp/feed.html
imgs=""; for c in $cards; do imgs+="<img src=\"file://$PWD/$c\">"; done
cat > $html <<HTML
<!doctype html><html><head><style>
body{margin:0;background:#000;color:#e7e9ea;font:15px/1.3 -apple-system,system-ui,sans-serif;width:402px;overflow:hidden}
.post{position:relative;padding:12px 0 14px 63px}
.av{position:absolute;left:10px;top:12px;width:44px;height:44px;border-radius:50%;background:#333}
.nm{font-weight:700}.nm span{color:#71767b;font-weight:400}
.tx{margin:2px 16px 10px 0}
.row{display:flex;gap:4.4px;width:max-content}
.row img{height:246px;width:auto;border-radius:14px;display:block}
.bar{display:flex;justify-content:space-between;color:#71767b;margin:10px 16px 0 0;font-size:13px}
.strip{padding:16px;display:flex;gap:4.4px;width:max-content;background:#000}
.strip img{height:246px;border-radius:14px}
</style></head><body>
<div class="post"><div class="av"></div><div class="nm">Macro <span>@macro · 1m</span></div>
<div class="tx">I've spent the last few months building Macro, and I've just submitted it to the App Store for review.</div>
<div class="row">$imgs</div><div class="bar"><span>○</span><span>⟲</span><span>♡</span><span>▥</span><span>⌂</span></div></div>
</body></html>
HTML
sed -e 's#<div class="post">.*#<div class="strip">'"$imgs"'</div>#' -e '/<div class="row">/d;/<div class="tx">/d;/class="bar"/d' $html > $tmp/strip.html
shoot(){ local pr=$(mktemp -d); "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=2 --user-data-dir=$pr --allow-file-access-from-files --window-size=$2,$3 --virtual-time-budget=3000 --default-background-color=000000ff --screenshot=$4 file://$1 >/dev/null 2>&1; rm -rf $pr; }
shoot $html 402 400 png/preview-${P}feed.png
shoot $tmp/strip.html $(( 32 + n*197 + (n-1)*5 )) 278 png/preview-${P}strip.png
rm -rf $tmp; echo "wrote png/preview-${P}feed.png and png/preview-${P}strip.png ($n cards)"
