# Instagram launch carousel

Seven slides announcing that Macro is on the App Store, for the design account. Every slide is **3:4
(1080 × 1440)**. Instagram shows that ratio uncropped in the feed, and it is exactly the profile
grid's tile, so the cover is the tile. Post in this order:

| # | File | Kind | Says |
| - | ---- | ---- | ---- |
| 1 | `1-cover.mp4` | video, 6 s loop | The icon, "Macro", "Food tracking, without the fixation.", Apple's "Download on the App Store" badge, and an iPhone on Today with carbs and fat estimated. The green and blue glows behind it drift and breathe, slowly, twice as far as on the other slides, the phone sinks a few px and comes back up, and a faint light passes over the icon once. Its first frame is the cover and matches `1-cover.png` (which you can post instead) |
| 2 | `2-two-drags.mp4` | video, 6.7 s | How it works. Two drags and you're done. Calories from 360 to 580 (already dragging on the first frame), protein to 50, the suggested emoji, then the Log page (quicker than the X video's). The glows drift behind it and take the step's colour: green for calories, fading to blue when the tap moves on to protein, then green and blue on the Log page, which shows both, and all green again as the loop comes back to the calorie step |
| 3 | `3-voice.mp4` | video, 8.6 s | Voice · needs iOS 26. Or just say what you ate. Hold Add, "Double chicken wrap from Nando's", let go, and it's logged as Nando's Double Chicken Wrap, 740 kcal · 74g (the banner truncates the name, as the app does) |
| 4 | `4-roughly-right.mp4` | video, 5.1 s | Why it works. Roughly right every day beats perfectly right for a week. The site's two lines of handwriting write themselves (done by 2.7 s), hold for 2 s, then fade so the loop starts again from the blank page. `4-roughly-right.png` is the finished frame, if you'd rather post a still |
| 5 | `5-week.mp4` | video, 5.4 s | Summary. Your week, at a glance (the website's heading for it). The Summary tab builds up a day at a time, from an empty week (0 of 0 days, nothing logged yet) to the capture (`summary-1735.png`): 3 of 4 days on track, with Friday, the day slide 2 logs dinner on, still under its goal. Monday is a light day, under on calories, so its marker and its bar are both amber. The app's blue "today" ring (the marker, its letter, the bar's outline and its label) jumps to each day as it lands, as the app's would (it never slides), and the glows turn amber or green with that day, ending on Friday as captured. `5-week.png` is its last frame, if you'd rather post a still |
| 6 | `6-privacy.mp4` | video, 6 s loop | Privacy. Your food is your business. Estimates run on your iPhone, not in a data centre. Ticked: no server, no account; no ads, trackers or analytics; meals kept on your iPhone; synced only to your own iCloud. White, like the X card and the site's Privacy section. A quiet loop: the glows drift and the ticks swell a little in turn, once. Its first frame matches `6-privacy.png` (which you can post instead) |
| 7 | `7-closer.mp4` | video, 6 s loop | The closer, after the site's final call to action: the icon over its green and blue glow, "Track your food without the fixation.", Apple's badge with usemacro.app under it, then three phones rising from the bottom (the calorie step, Today, and the week, all the same day as slide 2), dark like the site's section. A quiet loop: the glow behind the icon breathes and the phones float a few px, out of step. Its first frame matches `7-closer.png` (which you can post instead) |

For six slides, drop 5. The name appears only on the cover, and the icon on the cover and the closer.
The App Store badge is on the first and last slides only.

## The App Store badge

`x/assets/app-store-badge.svg` is Apple's own black "Download on the App Store" badge (US/UK), from
https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg. Apple's rules
(https://developer.apple.com/app-store/marketing/guidelines/): use it unaltered; one per layout;
secondary to the main message; at least 40 px tall on screen (it is 105 px on the cover and 114 px on
the closer, at 1080 wide); clear space of a quarter of its height. Credit Apple once per post, so end
the caption with:

> Apple, the Apple logo and App Store are trademarks of Apple Inc.

## Posting

- **Post from the Instagram iPhone app.** Schedulers post through Instagram's API, which limits
  images to 4:5 and crops the whole carousel to the first slide. In the app, keep each slide at its
  original 3:4 shape when you select them.
- Instagram makes every slide in a carousel the same shape, so all seven are 3:4, videos included.
- Video slides start muted and have no sound. Instagram may show its no-audio icon bottom right, so
  nothing sits there.
- Nothing sits under the slide counter (top right).
- The cover is the first frame of `1-cover.mp4`, which matches the still `1-cover.png`. After posting,
  check the grid tile. If it is off, use ⋯ → Adjust preview.
- Before posting, point the bio link at the App Store listing or usemacro.app (which now links to
  the App Store).

## Making them

Sources are in `../../x/` (`ig-1-cover.html` to `ig-7-closer.html`, sharing `ig.css`), so they use
the same fonts, phone frame, captures and animation code as the X posts. Each page is designed at
720 × 960.

- Videos: `./video.sh ig-1-cover`, `ig-2-drags`, `ig-3-voice`, `ig-4-roughly`, `ig-5-week`,
  `ig-6-privacy` or `ig-7-closer` writes `x/png/<name>.mp4` at 1080 × 1440 (H.264, 60 fps,
  faststart). Copy it to this folder under the slide's name.
- The glows on slides 2 and 5 take the colour of what's on screen (`x/glow-tint.js`): the step on 2,
  the day that has just landed on 5.
- The background glows' drift is `x/ig-drift.js`, shared by every slide with glows (all but 4; on
  the closer it is only the icon's glow, breathing in place). Each glow travels a small closed loop
  and breathes, and is back where it started at the end of the video, so the stills are untouched
  and the background closes each loop.
- The cover and the closer, whose phones move, carry `<meta name="x-supersample" content="2">`:
  `video.sh` records them at 3x and scales each frame down to 1080 × 1440. At 1.5x a capture moving by fractions of a pixel aliases (its hairlines flicker and jump
  a row at a time); this way it moves smoothly.
- The week's build-up (`x/week-anim.js`) is made from `summary-1735.png` itself: the empty days are
  its own dots and bare chart, the circles and bars that land are its own pixels, and the count and
  averages are typeset in SF Pro and SF Pro Rounded (the Mac's system fonts) to match it, running
  through the demo week's real numbers. The ring is drawn as the app draws today's (2 pt of
  its blue around the marker and inside the bar's frame), and the letters and labels it colours are
  typeset in SF Pro at the capture's sizes, weights and colours, placed to match its own Friday. Its last
  frame is the capture untouched.
- Stills: `./render.sh ig-1-cover` renders at 1440 × 1920. Bring it down with
  `sips -z 1440 1080 png/ig-1-cover.png --out ../instagram/launch/1-cover.png`.
- The voice slide's captures are `x/assets/today-after-wrap(-bare).png` and `voice-logged-wrap.png`: the
  scratch build of the app logging "Double chicken wrap from Nando's" through its own estimator at
  6:22 pm. `ig-3-voice.html` names them, and the word timings, with `data-*` attributes on `#stage`.
- Slides 2, 5 and 7 show one day. The closer's three phones are `entry-calories-580.png`, `today-dinner-580.png` (the end of
  slide 2: 1,735 / 2,200, 120 / 160 g) and `summary-1735.png`, the Summary captured from the same demo
  data (`-demoWeek YES -captureSaladLunch YES -captureMeal "17:30,dinner,580,50,🌯" -captureSummary YES`),
  where Friday, today, is still under its goal. The demo week's Monday is 1,800 kcal and 98 g in the
  scratch build used for the captures (the app's own demo data has a 2,270 kcal Monday, on target for
  calories but short on protein, whose green bar read as on track beside its amber marker).
- `ig-handwriting.js` is `src/components/handwriting.ts` with `export const` changed to `var`.

`old-4x5/` holds the first attempt (4:5, the X cards reused). It isn't for posting.

## Alt text

1. The Macro app icon above the name "Macro", the line "Food tracking, without the fixation." and Apple's "Download on the App Store" badge. Below, an iPhone on Today: 2,005 of 2,200 calories, 154 of 160 g protein, with carbs and fat marked Estimated.
2. "How it works. Two drags and you're done." A finger drags calories up to 580, taps, drags protein to 50 g and picks the suggested burrito emoji, then the day's log appears with dinner added.
3. "Voice, needs iOS 26. Or just say what you ate." A finger holds the blue plus, which stretches into a listening bar while a speech bubble fills with "Double chicken wrap from Nando's". Macro logs Nando's Double Chicken Wrap to dinner: 740 calories and 74 g of protein.
4. "Why it works. Roughly right every day beats perfectly right for a week." Two hand-drawn lines of loops write themselves: a neat grey line of seven identical loops stops at a full stop, and a loose green line keeps going off the edge.
5. "Summary. Your week, at a glance." Macro's weekly summary fills in a day at a time, with a blue ring that jumps to each day as it lands. Monday is amber, under its goal, and its bar stops short of the goal line; Tuesday to Thursday are green and ticked. The count climbs to 3 of 4 days on track, with daily averages of 2,025 calories and 137 g of protein, and the ring ends on today, Friday, still short of its goal. The glow behind the phone turns amber or green with each day.
6. "Privacy. Your food is your business. Estimates run on your iPhone, not in a data centre." Four ticked rows: No server, no account. No ads, trackers or analytics. Meals kept on your iPhone. Synced only to your own iCloud. 
7. The Macro app icon glowing green and blue on a dark background, above "Track your food without the fixation.", then Apple's "Download on the App Store" badge with usemacro.app under it. Three iPhones rise from the bottom: Today in front, with 1,735 of 2,200 calories and 120 of 160 g protein, and behind it the calorie step at 580 on the left and the week's summary on the right.
