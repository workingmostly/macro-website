#!/bin/bash
# Records an animated card as an MP4 for X: ./video.sh post-1  ->  png/post-1.mp4
# Frames come from headless Chrome (frames.mjs) at 1080 x 1350, 30 fps; encode.swift writes H.264
# with AVFoundation. Needs Google Chrome, Node 22+ and Xcode's swiftc.
set -e
cd "$(dirname "$0")"
name=${1:-post-1}
tmp=$(mktemp -d)
[ .encode -nt encode.swift ] || swiftc -O encode.swift -o .encode
node frames.mjs "$name.html" "$tmp" 30 1.5
./.encode "$tmp" 30 "png/$name.mp4" 10000000
rm -rf "$tmp"
