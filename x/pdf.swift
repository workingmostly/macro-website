// Puts PNG pages into one PDF, a page each, for a LinkedIn document post. Used by linkedin.sh.
//   swift pdf.swift <out.pdf> <page.png> <page.png> ...
// Pages are 1080 x 1350 pt (4:5, the shape LinkedIn's feed shows tallest), each image drawn to fill
// its page at full resolution (the 1440 x 1800 stills keep all their pixels).
import AppKit

let args = CommandLine.arguments
guard args.count >= 3 else { print("usage: pdf <out.pdf> <page.png>..."); exit(1) }
var box = CGRect(x: 0, y: 0, width: 1080, height: 1350)
let out = URL(fileURLWithPath: args[1])
guard let ctx = CGContext(out as CFURL, mediaBox: &box, [kCGPDFContextCreator: "Macro launch"] as CFDictionary) else { print("can't write \(out.path)"); exit(1) }
for path in args[2...] {
    guard let img = NSImage(contentsOfFile: path)?.cgImage(forProposedRect: nil, context: nil, hints: nil) else { print("can't read \(path)"); exit(1) }
    guard abs(Double(img.width) / Double(img.height) - 0.8) < 0.002 else { print("\(path) is \(img.width) x \(img.height), not 4:5"); exit(1) }
    ctx.beginPDFPage(nil)
    ctx.interpolationQuality = .high
    ctx.draw(img, in: box)
    ctx.endPDFPage()
}
ctx.closePDF()
let bytes = (try FileManager.default.attributesOfItem(atPath: out.path)[.size] as? Int) ?? 0
print("\(out.lastPathComponent): \(args.count - 2) pages, \(bytes / 1024) KB")
