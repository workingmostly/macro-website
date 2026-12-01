# App Store screenshots

Six screenshots in two sizes, ready to upload in App Store Connect. They're
opaque PNGs, in upload order:

- `6.9/`: 1320 × 2868, for "iPhone 6.9-inch display"
- `6.3/`: 1206 × 2622, for "iPhone 6.3-inch display"

Like `instagram/`, this folder sits outside `public/`, so it never ships with
the site.

## How they're made

Each image is a headline and a line of copy over a soft tint, with a real
screen from the app in a simple iPhone outline below.

- **`slides.json`:** the copy, tint and accent colour for each image, and
  which capture it shows. The voice image adds a speech bubble with what was
  said, pointing at the listening bar.
- **`captures/`:** unedited screenshots from the iOS Simulator (iPhone 18 Pro
  Max for 6.9-inch, iPhone 18 Pro for 6.3-inch), taken from a debug build of
  the app. The build was launched with `-demoWeek YES`, which fills in a
  believable week of meals. Voice was captured with `-demoVoice "<sentence>"`,
  which plays a made-up voice because the Simulator can't recognise speech.
  Both flags only exist in debug builds.
- **`compose.swift`:** draws the images with the site's own fonts (Inter
  Tight for headlines, Inter for the rest). It takes the fonts from
  `node_modules`, so run `npm install` first.

To remake them after changing the copy or the captures:

```bash
mkdir -p .fonts
cp ../node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2 \
   ../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2 .fonts/
swiftc -O compose.swift -o /tmp/compose
/tmp/compose slides.json captures/6.9 .fonts 6.9 1320 2868
/tmp/compose slides.json captures/6.3 .fonts 6.3 1206 2622
```
