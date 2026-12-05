#!/bin/bash
# Records an animated card as an MP4: ./video.sh post-1 [fps]  ->  png/post-1.mp4
# Frames come from headless Chrome (frames.mjs) at 1.5x the page's x-size (1080 x 1350 for X,
# 1080 x 1440 for Instagram); encode.swift writes H.264 with AVFoundation. The launch carousels (ig-*, live-*)
# default to 60 fps, the older X cards to 30. A page with <meta name="x-supersample" content="2"> is recorded
# at twice that and scaled down (Core Graphics resampling): a phone capture that moves by fractions of
# a pixel aliases at 1.5x (its hairlines flicker and jump a row at a time) and moves smoothly this way.
# Needs Google Chrome, Node 22+ and Xcode's swiftc.
set -e
cd "$(dirname "$0")"
name=${1:-post-1}
tmp=$(mktemp -d)
# the frames, even if a run fails (at 3x they run to hundreds of MB), and the scratch file AVFoundation leaves by the video
trap 'rm -rf "$tmp" png/"$name".mp4.sb-*' EXIT
[ .encode -nt encode.swift ] || swiftc -O encode.swift -o .encode
case $name in ig-*|live-*) fps=${2:-60} ;; *) fps=${2:-30} ;; esac
bitrate=$(( fps > 30 ? 16000000 : 10000000 ))
ss=$(grep -o 'name="x-supersample" content="[0-9]*"' "$name.html" | grep -o '[0-9]*"$' | tr -d '"' || true)
if [ -n "$ss" ]; then
  size=$(grep -o 'name="x-size" content="[0-9]*x[0-9]*"' "$name.html" | grep -o '[0-9][0-9]*x[0-9][0-9]*' || true)
  size=${size:-720x900}   # frames.mjs's default
  node frames.mjs "$name.html" "$tmp" "$fps" "$(echo "1.5 * $ss" | bc)"
  ./.encode "$tmp" "$fps" "png/$name.mp4" "$bitrate" "$(( ${size%x*} * 3 / 2 ))x$(( ${size#*x} * 3 / 2 ))"
else
  node frames.mjs "$name.html" "$tmp" "$fps" 1.5
  ./.encode "$tmp" "$fps" "png/$name.mp4" "$bitrate"
fi
