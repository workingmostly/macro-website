// Composes App Store screenshots: a headline and a line of copy over a
// soft tint, with a real screen in a simple iPhone outline below. Writes
// opaque PNGs (App Store Connect rejects alpha).
//
// usage: compose <slides.json> <captures dir> <fonts dir> <out dir> <width> <height>
import AppKit
import CoreText
import Foundation
import ImageIO
import UniformTypeIdentifiers

struct Bubble: Decodable {
    let text: String
    /// Where the bubble's tail points, as a fraction of the screen (0...1).
    let pointX: Double
    let pointY: Double
    var color: String? = nil
}

struct Slide: Decodable {
    let file: String
    let capture: String
    let eyebrow: String
    let headline: String
    let body: String
    let tint: String
    let accent: String
    let bubble: Bubble?
}

let args = CommandLine.arguments
guard args.count == 7, let width = Int(args[5]), let height = Int(args[6]) else {
    print("usage: compose <slides.json> <captures dir> <fonts dir> <out dir> <width> <height>")
    exit(1)
}
let slides = try JSONDecoder().decode([Slide].self, from: Data(contentsOf: URL(fileURLWithPath: args[1])))
let captures = URL(fileURLWithPath: args[2])
let fonts = URL(fileURLWithPath: args[3])
let out = URL(fileURLWithPath: args[4])
try FileManager.default.createDirectory(at: out, withIntermediateDirectories: true)

for name in try FileManager.default.contentsOfDirectory(atPath: fonts.path) where name.hasSuffix(".woff2") {
    CTFontManagerRegisterFontsForURL(fonts.appendingPathComponent(name) as CFURL, .process, nil)
}

func font(_ family: String, weight: Int, size: CGFloat) -> NSFont {
    // The variable fonts register one named instance per weight.
    let names = [100: "Thin", 200: "ExtraLight", 300: "Light", 500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold"]
    let name = weight == 400 ? "\(family)-Regular" : "\(family)-Regular_\(names[weight]!)"
    return NSFont(name: name, size: size) ?? .systemFont(ofSize: size, weight: .bold)
}

func color(_ hex: String) -> NSColor {
    var value: UInt64 = 0
    Scanner(string: hex.replacingOccurrences(of: "#", with: "")).scanHexInt64(&value)
    return NSColor(
        srgbRed: CGFloat((value >> 16) & 0xff) / 255,
        green: CGFloat((value >> 8) & 0xff) / 255,
        blue: CGFloat(value & 0xff) / 255,
        alpha: 1
    )
}

func paragraph(lineHeight: CGFloat, size: CGFloat) -> NSParagraphStyle {
    let style = NSMutableParagraphStyle()
    style.alignment = .center
    style.minimumLineHeight = size * lineHeight
    style.maximumLineHeight = size * lineHeight
    style.lineBreakStrategy = .standard
    return style
}

/// A centred block of copy, measured so the blocks can be laid out
/// before any is drawn.
struct Block {
    let text: NSAttributedString
    let maxWidth: CGFloat
    let height: CGFloat

    init(_ string: String, font: NSFont, color: NSColor, tracking: CGFloat, lineHeight: CGFloat, maxWidth: CGFloat) {
        text = NSAttributedString(string: string, attributes: [
            .font: font,
            .foregroundColor: color,
            .kern: tracking * font.pointSize,
            .paragraphStyle: paragraph(lineHeight: lineHeight, size: font.pointSize),
        ])
        self.maxWidth = maxWidth
        height = ceil(text.boundingRect(with: CGSize(width: maxWidth, height: 10_000),
                                        options: [.usesLineFragmentOrigin, .usesFontLeading]).height)
    }

    /// Draws centred across `canvasWidth` from `top`; returns the bottom.
    @discardableResult
    func draw(top: CGFloat, canvasWidth: CGFloat) -> CGFloat {
        let rect = CGRect(x: (canvasWidth - maxWidth) / 2, y: top, width: maxWidth, height: height)
        text.draw(with: rect, options: [.usesLineFragmentOrigin, .usesFontLeading])
        return rect.maxY
    }
}

let W = CGFloat(width), H = CGFloat(height)
let k = W / 1206

for slide in slides {
    guard let source = NSImage(contentsOf: captures.appendingPathComponent(slide.capture)),
          let screen = source.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
        print("missing capture \(slide.capture)"); exit(1)
    }

    let space = CGColorSpace(name: CGColorSpace.sRGB)!
    let context = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: 0,
                            space: space, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
    // Top-left origin, like the layout below.
    context.translateBy(x: 0, y: H)
    context.scaleBy(x: 1, y: -1)
    let ns = NSGraphicsContext(cgContext: context, flipped: true)
    NSGraphicsContext.current = ns

    // Background: the tint fading to the page grey.
    let gradient = CGGradient(colorsSpace: space, colors: [color(slide.tint).cgColor, color("#f7f7fa").cgColor] as CFArray,
                              locations: [0, 1])!
    context.drawLinearGradient(gradient, start: .zero, end: CGPoint(x: 0, y: H), options: [])

    // Copy, centred in the space above the phone. The phone is the same
    // size on every slide, so they line up side by side in the store.
    let eyebrow = Block(slide.eyebrow, font: font("Inter", weight: 600, size: 40 * k), color: color(slide.accent),
                        tracking: 0, lineHeight: 1.2, maxWidth: W - 160 * k)
    let headline = Block(slide.headline, font: font("InterTight", weight: 700, size: 104 * k), color: color("#0a0a0a"),
                         tracking: -0.025, lineHeight: 1.04, maxWidth: W - 150 * k)
    let body = Block(slide.body, font: font("Inter", weight: 500, size: 43 * k), color: color("#6e6e73"),
                     tracking: -0.01, lineHeight: 1.3, maxWidth: W - 210 * k)
    let gaps = (22 + 30) * k
    let copyHeight = eyebrow.height + headline.height + body.height + gaps
    // Top-aligned, so every slide's copy starts at the same height.
    var y = 150 * k
    let phoneTop = max(0.262 * H, y + copyHeight + 70 * k)
    y = eyebrow.draw(top: y, canvasWidth: W) + 22 * k
    y = headline.draw(top: y, canvasWidth: W) + 30 * k
    body.draw(top: y, canvasWidth: W)

    // The phone: the whole capture inside a thin dark outline, as large as
    // fits between the copy and the bottom edge.
    let aspect = CGFloat(screen.height) / CGFloat(screen.width)
    let phoneHeight = min(H - phoneTop - 96 * k, 0.80 * W * aspect)
    let phoneWidth = phoneHeight / aspect
    let screenRect = CGRect(x: (W - phoneWidth) / 2, y: phoneTop, width: phoneWidth, height: phoneHeight)
    let radius = 0.135 * phoneWidth
    let bezel = 0.02 * phoneWidth
    let frameRect = screenRect.insetBy(dx: -bezel, dy: -bezel)

    context.saveGState()
    context.setShadow(offset: CGSize(width: 0, height: 24 * k), blur: 60 * k,
                      color: NSColor(white: 0, alpha: 0.14).cgColor)
    context.addPath(CGPath(roundedRect: frameRect, cornerWidth: radius + bezel, cornerHeight: radius + bezel, transform: nil))
    context.setFillColor(color("#1c1c1e").cgColor)
    context.fillPath()
    context.restoreGState()

    context.saveGState()
    context.addPath(CGPath(roundedRect: screenRect, cornerWidth: radius, cornerHeight: radius, transform: nil))
    context.clip()
    // CGContext draws images bottom-up; flip just for the image.
    context.translateBy(x: 0, y: screenRect.maxY + screenRect.minY)
    context.scaleBy(x: 1, y: -1)
    context.interpolationQuality = .high
    context.draw(screen, in: screenRect)
    context.restoreGState()

    // A speech bubble saying what was described, pointing at the screen.
    if let bubble = slide.bubble {
        let size = 42 * k
        let text = NSAttributedString(string: bubble.text, attributes: [
            .font: font("Inter", weight: 600, size: size),
            .foregroundColor: NSColor.white,
            .kern: -0.01 * size,
            .paragraphStyle: paragraph(lineHeight: 1.25, size: size),
        ])
        let maxText = phoneWidth - 64 * k - 2 * 40 * k
        let textBounds = text.boundingRect(with: CGSize(width: maxText, height: 1000), options: [.usesLineFragmentOrigin])
        let padX = 40 * k, padY = 28 * k
        let bubbleSize = CGSize(width: ceil(textBounds.width) + 2 * padX, height: ceil(textBounds.height) + 2 * padY)
        let point = CGPoint(x: screenRect.minX + bubble.pointX * phoneWidth, y: screenRect.minY + bubble.pointY * phoneHeight)
        let tail = 30 * k
        let bubbleRect = CGRect(x: min(max(point.x - bubbleSize.width / 2, screenRect.minX + 32 * k),
                                       screenRect.maxX - 32 * k - bubbleSize.width),
                                y: point.y - tail - bubbleSize.height, width: bubbleSize.width, height: bubbleSize.height)
        let path = CGMutablePath()
        path.addRoundedRect(in: bubbleRect, cornerWidth: 40 * k, cornerHeight: 40 * k)
        path.move(to: CGPoint(x: point.x - 26 * k, y: bubbleRect.maxY - 1))
        path.addLine(to: CGPoint(x: point.x, y: point.y - 4 * k))
        path.addLine(to: CGPoint(x: point.x + 26 * k, y: bubbleRect.maxY - 1))
        path.closeSubpath()
        context.saveGState()
        context.setShadow(offset: CGSize(width: 0, height: 18 * k), blur: 50 * k, color: NSColor(white: 0, alpha: 0.2).cgColor)
        context.addPath(path)
        context.setFillColor(color(bubble.color ?? "#007aff").cgColor)
        context.fillPath()
        context.restoreGState()
        text.draw(with: bubbleRect.insetBy(dx: padX, dy: padY), options: [.usesLineFragmentOrigin])
    }

    NSGraphicsContext.current = nil
    let image = context.makeImage()!
    let url = out.appendingPathComponent(slide.file)
    let destination = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(destination, image, nil)
    CGImageDestinationFinalize(destination)
    print("wrote \(url.lastPathComponent)")
}
