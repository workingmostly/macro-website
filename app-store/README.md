# Macro App Store screenshots

Upload `6.9/` to "iPhone 6.9-inch display" and `6.3/` to "iPhone 6.3-inch display" in App Store Connect, in file order. Like `instagram/`, this folder sits outside `public/`, so it never ships with the site.

Eight slides, dark "premium" system: near-black canvas, one feature-coloured glow per slide,
frameless rim-lit iPhone screens, real-pixel callouts and giant thin numerals.

| # | File | Chip | Headline |
|---|------|------|----------|
| 1 | `01-today.html` | Macro (icon) | Food tracking, without the fixation. |
| 2 | `02-drag.html` | Logging | Log a meal in two drags. |
| 3 | `03-voice.html` | Voice · needs iOS 26 | Just say what you ate. |
| 4 | `04-week.html` | Summary | Your week, ticked off. |
| 5 | `05-goals.html` | Goal calculator | Know what to aim for. |
| 6 | `06-widgets.html` | Macro+ · Widgets | What's left, at a glance. |
| 7 | `07-icons.html` | Macro+ · App icons | Make it yours. |
| 8 | `08-privacy.html` | Privacy | Your food is your business. |

## Render

```sh
./render.sh            # all slides
./render.sh 03-voice   # one slide
```

Needs Google Chrome in /Applications. Writes:

- `6.9/NN-name.png` at 1320 x 2868 (6.9" display)
- `6.3/NN-name.png` at 1206 x 2622 (6.3" display, the same design scaled by `base.js` via `?size=63`)

It finishes by checking every PNG's size and that it has no alpha channel.

## Edit copy

Each slide's text lives in its own HTML file, inside `<div class="head">`:

- `.chip` / `.brand`: the label at the top
- `h1`: the headline. Wrap one word in `<span class="g">` (green), `"b"` (blue) or `"gb"` (green-to-blue) to colour it. Use `&nbsp;` to keep words together on one line.
- `.sub`: the line underneath (lines are balanced automatically)

Keep headlines to about six words so they still read at search-result size. Copy rules: British English,
no prices, don't say "free", say "needs iOS 26" wherever voice is the subject, and say "Macro+" on the
widgets and app-icons slides.

## How the pieces work

- `base.css`: the shared system (type scale, 100px gutters, glows, chips, screen frame, callouts, numerals, step pills, touch hint).
- `base.js`: sizes the callouts and handles the 6.3" scale.
- A screen: `<div class="screen" style="left; top; width"><img src="assets/screens/x.png"></div>`. Height and the 12.5% corner radius follow from the width. Add `light` for light-mode captures.
- A callout (real pixels cropped from a capture):
  `<div class="crop" data-src="assets/screens/x.png" data-box="x y w h" data-s="1" data-r="92" style="left; top">`.
  `data-box` is in the capture's own 1320 x 2868 pixels, `data-s` is the display scale (keep it at 1.5 or below so it stays sharp) and `data-r` is the corner radius in capture pixels (999 = pill).

## Assets

`assets/` holds copies of everything used: app captures (`screens/`, `voice/h07.png`), the six 1024px app icons (`icons/`) and the Inter / Inter Tight variable fonts (`fonts/`). To refresh a capture, replace the file with a new 1320 x 2868 capture of the same screen and re-render. If the layout of that screen changed, update the `data-box` values of its callouts as well.

## Recapturing the app

The captures come from a debug build of the app in the iOS Simulator (iPhone 18 Pro Max), launched with
`-demoWeek YES` (a believable week of meals) and, for voice, `-demoVoice "<sentence>"` (a made-up voice, since
the Simulator can't recognise speech). Both flags only exist in debug builds. The week slide shows the current
week, so recapture `dark-summary.png` on a Saturday or Sunday for a fuller week.
