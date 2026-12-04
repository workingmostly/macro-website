import AppKit
// Makes onboarding-goals-buttons-up.png for 05-goals.html. Run from this folder:
//   swift onboarding-goals-buttons-up.swift onboarding-goals.png onboarding-goals-buttons-up.png
// Moves the band x 40..<1280, rows 2536..<2730 (back button, Start tracking, their shadow) up to row
// 2326 and covers where it was with an empty strip of the same sheet (rows 2135..<2329), so the
// fill is pixel for pixel the sheet's own colour. Rows are counted from the top.
let a = CommandLine.arguments
let src = NSBitmapImageRep(data: try! Data(contentsOf: URL(fileURLWithPath: a[1])))!.cgImage!
let W = src.width, H = src.height
let ctx = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: 0,
                    space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
ctx.interpolationQuality = .none
ctx.draw(src, in: CGRect(x: 0, y: 0, width: W, height: H))
let x0 = 40, bw = 1240, top = 2536, bh = 194, newTop = 2326
func r(_ yTop: Int, _ h: Int) -> CGRect { CGRect(x: x0, y: H - yTop - h, width: bw, height: h) }
let band = src.cropping(to: CGRect(x: x0, y: top, width: bw, height: bh))!
let empty = src.cropping(to: CGRect(x: x0, y: 2135, width: bw, height: bh))!
ctx.draw(empty, in: r(top, bh))
ctx.draw(band, in: r(newTop, bh))
let out = NSBitmapImageRep(cgImage: ctx.makeImage()!)
try! out.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: a[2]))
