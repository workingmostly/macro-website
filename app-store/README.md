# Macro App Store screenshots

Upload `6.9/` to "iPhone 6.9-inch display" and `6.3/` to "iPhone 6.3-inch display" in App Store Connect, in file order. Like `instagram/`, this folder sits outside `public/`, so it never ships with the site.

Eight slides in the website's visual language (`src/styles/global.css`, `src/components/sections/*.astro`),
on one shared layout so they line up side by side in the store:

- **Header**, the same on every slide: a centred coloured uppercase eyebrow and a two-line Inter Tight
  headline at 136px (the largest at which slide 1 still fits on two lines), top at 150px. No sub: what a sub would add goes in the eyebrow ("Voice · needs iOS 26",
  "Macro+ · Widgets").
- **Then one big thing from 620px down.** Phone slides use `.clip > .device.hero`: the site's iPhone frame at
  1200px wide (91% of the slide), ending exactly at the bottom edge. A phone that runs off the page has no
  bottom bezel (`.device.hero` / `.device.run`), and `.clip` is the slide's size, so headless Chrome has nothing
  to paint past the edge.
- **Soft colour washes** (`.blob`) behind, on a white page.

| # | File | Eyebrow | Headline | Below the header |
|---|------|---------|----------|------------------|
| 1 | `01-today.html` | Calories and protein | Food tracking, / without the fixation. | Today with the totals card opened (`today-expanded.png`); green and blue washes |
| 2 | `02-drag.html` | How it works | Log a meal / in two drags. | The calories step mid-drag (`entry-calories-mid.png`, 580 kcal, the fill about three-quarters up), with a fingertip on the fill's edge, the trail it left and an up arrow (`.drag` in base.css). The app's two-step bar at the top shows protein comes next |
| 3 | `03-voice.html` | Voice · needs iOS 26 | Just say / what you ate. | What was said, the real Listening bar and the logged banner stacked under the header, then Today with the meal added (`voice-logged.png`), lower and running off the bottom; nothing overlaps the phone |
| 4 | `04-week.html` | Summary | Your week, / at a glance. | The Summary tab |
| 5 | `05-goals.html` | Goals | Set your goals / in seconds. | The "Set your goals" page of onboarding, with its back and Start tracking buttons moved up so they show at the usual phone height (`onboarding-goals-buttons-up.png`, made from `onboarding-goals.png` by the `.swift` file beside it) |
| 6 | `06-widgets.html` | Macro+ · Widgets | What's left, / at a glance. | Four real widget previews at 1.15x (Lock Screen at 1.35x), no phone |
| 7 | `07-icons.html` | Macro+ · App icons | Make it / yours. | The in-app App Icon picker |
| 8 | `08-privacy.html` | Privacy | Your food is / your business. | The site's Privacy list in a blue card, then a dark sign-off card like Compare's Macro card |

## Render

```sh
./render.sh            # all slides
./render.sh 03-voice   # one slide
```

Needs Google Chrome in /Applications. Writes:

- `6.9/NN-name.png` at 1320 x 2868 (6.9" display)
- `6.3/NN-name.png` at 1206 x 2622 (6.3" display: the 6.9" render scaled down by height, with the spare pixel cut off the right. Rendering it in Chrome at `?size=63` sometimes left a white tile in a card corner)

It finishes by checking every PNG's size and that it has no alpha channel.

## Edit copy

Each slide's text lives in its own HTML file, inside `<div class="head">` (slide 8: inside the blue card):

- `.eyebrow`: the small coloured caps label (colour set inline with an iOS colour token)
- `h1`: the headline. Use `&nbsp;` to keep words together on one line, `<br>` to force a break.
  `<span class="m">` makes a word the site's grey (as in "vs.").
- `.sub`: the line underneath (lines are balanced automatically)

The header is pinned to the top (`.head { top: 170px }`), so eyebrows and headlines sit at the same
height on every slide. The card starts 110px under the sub: `--card-top` is 800px under a two-line sub
(03, 05, 06) and 738px under a one-line sub (02, 04, 07 set it on `#stage`). If a sub changes length,
change `--card-top` with it.

Keep headlines to about six words so they still read at search-result size. Copy rules: British English,
no prices, don't say "free", say "needs iOS 26" wherever voice is the subject, and say "Macro+" on the
widgets and app-icons slides.

## How the pieces work

- `base.css`: the shared system. Site tokens (`--ink`, `--muted`, `--surface`, the iOS colours and the
  green/blue/orange tints), the header type scale, `.card` (40px page margin, 100px radius, starts at
  y = 800 under a header; `.head` is anchored to the card, so the sub's last line always sits 110px above
  it whatever the line count), `.wash` (How it works radial wash), `.blob` (soft glow, blur baked into a
  gradient), `.device` (the site's iPhone frame), `.crop` (callouts), `.bubble`, `.badge`, numerals.
  The site is laid out for a ~440pt viewport and this canvas is 3x that, so site sizes are scaled ~3x.
- `base.js`: sizes the callouts. `?size=63` still previews the 6.3" size in a browser.
- A phone: `<div class="device" id="ph" style="--w:800px; left; top"><div class="scr"><img src="assets/screens/x.png"><div class="island"></div><div class="home"></div></div></div>`.
  This is the site's `.phone-device` (417 x 876pt, 12pt bezel, 68/56pt radii, Dynamic Island, light rings,
  soft shadow) at width `--w`. `.home` is the home indicator, for phones shown in full. `.touch` inside
  `.scr` is the site's ghost fingertip.
- A callout (real pixels cropped from a capture):
  `<div class="crop" data-src="assets/screens/x.png" data-box="x y w h" data-s="1" data-r="92" style="left; top">`.
  `data-box` is in the capture's own 1320 x 2868 pixels, `data-s` is the display scale (keep it at 1.5 or
  below so it stays sharp) and `data-r` is the corner radius in capture pixels (999 = pill). Or, to lift it
  straight out of a phone on the slide, drop `data-s` and the position and add `data-over="ph" data-lift="1.25"`:
  it is centred on its own spot in that phone, at 1.25x the size it shows there (`data-dx` / `data-dy` nudge it).

## Assets

`assets/` holds copies of everything used: light-mode app captures (`screens/`, `voice/h07.png`), the six
1024px app icons (`icons/`) and the Inter / Inter Tight variable fonts (`fonts/`). To refresh a capture,
replace the file with a new 1320 x 2868 capture of the same screen and re-render. If the layout of that
screen changed, update the `data-box` values of its callouts as well.

## Recapturing the app

The captures come from a debug build of the app in the iOS Simulator (iPhone 18 Pro Max), launched with
`-demoWeek YES` (a believable week of meals) and, for voice, `-demoVoice "<sentence>"` (a made-up voice, since
the Simulator can't recognise speech). Both flags only exist in debug builds. The week slide shows the current
week, so recapture `summary-after-dinner.png` on a Saturday or Sunday for a fuller week.

`onboarding-goals.png` is a real first launch: a fresh install (uninstall first, so there are no meals),
which opens on Summary's empty state with onboarding over it, and no `-demoWeek`. To land on the Set your
goals page it needs a capture-only flag, `-captureGoalsPage YES`, that isn't in the app: add it to a throwaway
copy (in `OnboardingView.init`, start on `pages.last` when it's set). An unsigned simulator build also needs
`-iCloudSyncEnabled NO`, or CloudKit setup crashes on launch. Then rerun
`swift onboarding-goals-buttons-up.swift onboarding-goals.png onboarding-goals-buttons-up.png` in
`assets/screens/` and `./render.sh 05-goals`.
