// Joins several cards' PNG frames into one H.264 MP4, each card running once in order, with a short
// crossfade where one card hands over to the next (no ffmpeg needed). Used by linkedin.sh.
//   swiftc -O stitch.swift -o .stitch
//   ./.stitch <out.mp4> <fps> <bitrate> <WxH> <fade frames> <framesdir> <framesdir> ...
// Each framesdir holds 0000.png, 0001.png ... (frames.mjs). Frames recorded larger (supersampled) are
// scaled down to WxH, as encode.swift does. A fade overlaps the last <fade> frames of one card with the
// first <fade> of the next, so neither card loses its opening; the next card eases in over the last.
import AVFoundation
import AppKit

let args = CommandLine.arguments
guard args.count >= 7 else { print("usage: stitch <out.mp4> <fps> <bitrate> <WxH> <fade frames> <framesdir>..."); exit(1) }
let out = URL(fileURLWithPath: args[1])
let fps = Int32(args[2])!
let bitrate = Int(args[3])!
let size = args[4].split(separator: "x").map { Int($0)! }
let W = size[0], H = size[1]
let fade = Int(args[5])!
let dirs = args[6...].map { URL(fileURLWithPath: $0) }

let clips: [[URL]] = try dirs.map { d in
    let f = try FileManager.default.contentsOfDirectory(atPath: d.path).filter { $0.hasSuffix(".png") }.sorted()
    guard f.count > 2 * fade else { print("\(d.path): \(f.count) frames, too few for a \(fade)-frame fade"); exit(1) }
    return f.map { d.appendingPathComponent($0) }
}

// The output, frame by frame: a list of (frame, frame to fade in over it, its strength)
var plan: [(URL, URL?, Double)] = []
for (k, c) in clips.enumerated() {
    let head = k == 0 ? 0 : fade                       // the first `fade` frames were shown during the last fade
    let tail = k == clips.count - 1 ? 0 : fade
    for i in head..<(c.count - tail) { plan.append((c[i], nil, 0)) }
    if tail > 0 {
        let next = clips[k + 1]
        for j in 0..<fade {
            let x = Double(j + 1) / Double(fade + 1)
            plan.append((c[c.count - fade + j], next[j], x * x * (3 - 2 * x)))   // smoothstep
        }
    }
}

try? FileManager.default.removeItem(at: out)
let writer = try AVAssetWriter(outputURL: out, fileType: .mp4)
writer.shouldOptimizeForNetworkUse = true   // moov atom first (faststart)
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: W, AVVideoHeightKey: H,
    AVVideoColorPropertiesKey: [
        AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2,
        AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2,
        AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2
    ],
    AVVideoCompressionPropertiesKey: [
        AVVideoAverageBitRateKey: bitrate,
        AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
        AVVideoMaxKeyFrameIntervalKey: Int(fps),
        AVVideoAllowFrameReorderingKey: false
    ]
])
input.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
    kCVPixelBufferWidthKey as String: W, kCVPixelBufferHeightKey as String: H
])
writer.add(input)
writer.startWriting()
writer.startSession(atSourceTime: .zero)

let space = CGColorSpace(name: CGColorSpace.sRGB)!
func image(_ u: URL) -> CGImage {
    guard let i = NSImage(contentsOf: u)?.cgImage(forProposedRect: nil, context: nil, hints: nil) else { print("can't read \(u.path)"); exit(1) }
    return i
}
for (n, (a, b, x)) in plan.enumerated() {
    autoreleasepool {
        while !input.isReadyForMoreMediaData { Thread.sleep(forTimeInterval: 0.005) }
        var pb: CVPixelBuffer?
        CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &pb)
        guard let buf = pb else { print("no pixel buffer"); exit(1) }
        CVPixelBufferLockBaseAddress(buf, [])
        let ctx = CGContext(data: CVPixelBufferGetBaseAddress(buf), width: W, height: H, bitsPerComponent: 8,
                            bytesPerRow: CVPixelBufferGetBytesPerRow(buf), space: space,
                            bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
        ctx.interpolationQuality = .high
        let r = CGRect(x: 0, y: 0, width: W, height: H)
        ctx.draw(image(a), in: r)
        if let b = b { ctx.setAlpha(CGFloat(x)); ctx.draw(image(b), in: r) }
        CVPixelBufferUnlockBaseAddress(buf, [])
        adaptor.append(buf, withPresentationTime: CMTime(value: CMTimeValue(n), timescale: fps))
    }
}
input.markAsFinished()
let done = DispatchSemaphore(value: 0)
writer.finishWriting { done.signal() }
done.wait()
if writer.status != .completed { print("failed:", writer.error as Any); exit(1) }
let bytes = (try FileManager.default.attributesOfItem(atPath: out.path)[.size] as? Int) ?? 0
print("\(out.lastPathComponent): \(clips.count) cards, \(plan.count) frames (\(String(format: "%.2f", Double(plan.count) / Double(fps))) s), \(W) x \(H), \(fps) fps, \(bytes / 1024) KB")
