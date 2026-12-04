# X (Twitter) posts

A launch thread of six images plus a profile header, in the App Store screenshots' visual language,
laid out landscape. Like `app-store/` and `instagram/`, this folder sits outside `public/`, so it
never ships with the site. Fonts, captures and icons are shared from `../app-store/assets/`.

| File | Size | Says |
| ---- | ---- | ---- |
| `png/00-header.png` / `.jpg` | 3000 × 1000 (1500 × 500 at 2x) | Profile header: the app icon, "Macro", "Food tracking, without the fixation.", "For iPhone", and three phones rising from the bottom. The bottom-left is left empty for the profile photo |
| `png/01-launch.png` | 3200 × 1800 (16:9) | Out now for iPhone. Food tracking, without the fixation. Today in front of the Summary |
| `png/02-drag.png` | 3200 × 1800 | How it works. Log a meal in two drags. The calories step mid-drag |
| `png/03-voice.png` | 3200 × 1800 | Voice · needs iOS 26. Just say what you ate. What was said, the Listening bar and the logged banner, then Today |
| `png/04-week.png` | 3200 × 1800 | Summary. Your week, ticked off. The Summary tab with the week's ticks lifted out |
| `png/05-privacy.png` | 3200 × 1800 | Privacy. Your food is your business. No account, no server, no ads, no trackers or analytics |
| `png/06-widgets.png` | 3200 × 1800 | Macro+ · Widgets. What's left, at a glance. The real widget previews |

16:9 is the shape X shows uncropped for a single image, on phones and the web. Post **one image per
post** (a thread), not several in one post: X crops multi-image posts to other shapes. The header
JPEG is there because X limits headers to 2 MB.

## The announcement post (in review): a three-card carousel

Since mid-2026 X shows a post with several images as a sideways-scrolling carousel on iPhone,
Android and the web. Every card shares one height and takes its width from its image's shape; in
posts with three or more images anything wider than about 20:17 has its sides cut. So every card
here is **4:5** (`post-1.png` to `post-3.png`, 1440 × 1800), which shows whole and the same size on
every client. On an iPhone a card is only about 197 × 246 points, with card 1 and most of card 2
visible together, so each card has one idea in very large type. (X hasn't published these rules;
they come from people measuring the live app: note.com/munou_ac and splitimage.io, Aug–Oct 2026.)

**Post these: `png/still-1.png`, `still-2.png`, `still-3.png`** (1440 × 1800). They're the thread
images' look (`01-launch`, `02-drag`, `03-voice`, `05-privacy`: white, a soft two-colour glow, an all-black
Inter Tight headline, the real app in the site's phone frame) laid out at 4:5, each its own page
(`still-N.html`, sharing `still.css`). `./preview.sh still-` mocks them in the feed.

| File | Says |
| ---- | ---- |
| `png/still-1.png` | Macro. Two drags and you're done. An iPhone adding dinner, the calories step mid-drag at 580 |
| `png/still-2.png` | Voice · needs iOS 26. Or just say what you ate. "Egg on toast and a flat white", the Listening bar, the logged banner (480 kcal · 26 g), and Today at 1,755 / 106 |
| `png/still-3.png` | Privacy. Your food is your business. The site's list: no account, no server, no ads, no trackers or analytics. Macro, coming soon to the App Store |

Alt text for the stills:

1. Macro's app icon and name above the headline "Two drags and you're done." Below, an iPhone adding dinner: a fingertip drags a green fill up the screen to 580 calories.
2. "Voice, needs iOS 26. Or just say what you ate." A speech bubble says "Egg on toast and a flat white". Below it, Macro's blue Listening bar, then the logged meal: egg on toast and flat white, 480 kcal, 26 g, with a tick. Below, an iPhone showing Today: 1,755 of 2,200 calories and 106 of 160 g protein.
3. "Privacy. Your food is your business." Four ticked rows: No account. No server. No ads. No trackers or analytics. Then the Macro icon and "Coming soon to the App Store".

**Or, animated: `png/video-1.mp4` and `video-2.mp4`** (1080 × 1350, H.264, 30 fps, no sound) with
`still-3.png`. Everything happens on the phone's screen, as the app does it; nothing pops out.
- Card 1 (8.4 s, `video-1.html` = `still-1.html` plus `still-anim.js`): it opens mid-drag, the finger
  already moving up from the 500 default. Calories go to 580, a tap; protein 35 to 50, a tap; the food
  step shows the app's suggested emoji (a burrito), a tap; and it ends on the Log page, where the app
  goes after the last step, with the dinner in the day's totals: 1,735 / 2,200 kcal, 120 / 160 g. Each
  screen comes in with a cut. The entry screen is rebuilt over the real status and step bars, with the
  drag geared as in `DragScale`; the food step and the Log page are real captures (`entry-emoji`,
  `today-dinner-580`). In those the demo day's lunch is a 520 / 32 salad rather than its 640 / 42
  burrito, so the Log page doesn't show a second burrito that could be taken for this dinner.
  Liberty: protein starts at 35 rather than the app's 30, so its fill is in view.
- Card 2 (8.6 s, `video-2.html`, its own layout): talking happens at the bottom of Today, so the card
  shows the bottom of the phone, rising out of the background under the bubble, the list scrolled so
  Dinner is clear of the tab bar. A fingertip touches and holds the +, which opens straight into the
  Listening bar as the tabs fade (as the app does); the words "A big bowl of spaghetti bolognese" fill
  the bubble; it lets go, Estimating, then "Spaghetti bolognese 830 kcal · 45g ✓" for 2.2 s as the meal
  lands in Dinner, and the bar folds back into the +. The screens are captures of the app logging that
  sentence through its own estimator at 6:22 pm (`today-before-voice`, `voice-logged-dinner`,
  `today-after-voice`, and `-bare` versions without the tabs and +); the Listening and Estimating bars
  are the `voice/h0N` and `h10` captures. Only the bar's shape changing is drawn, as a clip of those.
`./video.sh video-1` re-records one; `video-1.html?t=2` shows any moment as a still.

The animated version below (two videos and a still) was an earlier attempt, kept for reference.

| File | Says |
| ---- | ---- |
| `png/post-1.mp4` | Macro. Two drags and you're done. An iPhone logs dinner: drag calories from the 500 default to 580, tap, drag protein from 30 to 42, tap, and Today's totals lift out of the phone and count up to 1,855 kcal and 122 g. 7.85 s loop |
| `png/post-2.mp4` | Voice · needs iOS 26. Or just say what you ate. The same iPhone on Today: a finger holds the round blue +, the bar stretches out of it, "Egg on toast and a flat white" appears word by word while the real Listening bar moves, let go, Estimating, then the real logged banner (480 kcal · 26 g), the totals go up, and the banner folds back into the +. 7.4 s loop |
| `png/post-3.png` | Privacy. Your food is your business. No account, no ads, nothing sent to me. Macro, coming soon to the App Store |
| `png/post-1.png`, `post-2.png` | The two videos' first frames as stills, if you'd rather post images |

Both videos are 1080 × 1350, H.264, 30 fps, no sound, about 1 MB. X lets one post mix videos and
images and shows them at the same height. Videos autoplay muted in the feed. Each video starts on
its strongest frame (580 just set; the meal logged), which is also what X shows before it plays.

The three are slices of one 2160 × 900 strip (`post.js`, styled by `post.css`; each `post-N.html`
shows its slice). Each card is one plain field with no lines: Apple's light grey (#f5f5f7) behind
the phones, because a coloured tint blurs into the app's own fills, and night for card 3. So the
only fill line on card 1 is the one moving inside the phone. Cards 1 and 2 have the same phone in
the same place. `./preview.sh post-` mocks the post in the X iPhone app at true size
(`png/preview-post-feed.png`, `preview-post-strip.png`). The `cA-`, `cB-` and `cC-` files are earlier
design directions; `p1`–`p3` are an attempt sized for X's old grid.

**The phones** (`phone-anim.js`) are Macro's screens rebuilt at the captures' native 1320 × 2868
pixels. The status bar, "Adding Dinner" row, Today screen and voice bars are real captures
(`assets/`, `assets/voice/h01`–`h10`, and `../app-store/assets/screens/voice-logged.png`). The parts
that move (the fill, the big number, the step bars, Today's totals) are typeset with the same fonts,
sizes and colours as `InputView` and `TodayView`, and line up with the captures to within a pixel
or two. They also behave as the app does:
- A new meal opens at 500 kcal and 30 g.
- The drag is geared exactly as in `DragScale` with `DragPrecision.choosing`, so the finger moves
  a short way (about 65 pt) while the fill moves further, landing on 10 kcal and 1 g steps.
- There are two steps, as with Food emojis off, and a tap moves on.
- The entry screen comes and goes with a hard cut.
- Voice opens the moment the + is touched, stretching leftward out of it with the app's spring; the
  glass swells slightly while held; then Listening, Estimating, and the banner, which folds back into
  the + after 2.2 s, as in `VoiceAddButton`.

The liberties: the fingertip is drawn, and the totals (card 1) and the voice bar and its + (card 2) are
lifted out of the phone at about 2x so they read in the feed. The fill's edge line is drawn 2 pt
instead of 1 pt so its colour survives video compression. Card 2's loop resets Today's totals while
the screen briefly dims, so they're never seen going down. Each scene's timeline is `T` in
`phone-anim.js`, in seconds; `post-1.html?t=2.5` shows any moment as a still. It's built this way,
not screen-recorded, because a recording can't show a fingertip and the demo data depends on the
time of day.

**Post** (272 characters):

> I've spent the last few months building Macro, and I've just submitted it to the App Store for review.
>
> It's the quickest way to track what you eat on iPhone. Two drags and you're done, or just say what you ate.
>
> No account, no ads, and nothing you log is ever sent to me.

**Alt text:**

1. Video: Macro's app icon and name above the headline "Two drags and you're done." Below, an iPhone adds dinner: a fingertip drags a green fill up the screen to 580 calories and taps, then drags a blue fill up to 42 grams of protein and taps again. The Today screen's totals, shown enlarged, count up to 1,855 of 2,200 calories and 122 of 160 g protein.
2. Video: "Voice, needs iOS 26. Or just say what you ate." Beside an iPhone showing Today, a fingertip holds Macro's round blue plus button, which stretches into a Listening bar while a speech bubble fills in: "Egg on toast and a flat white". The bar shows Estimating, then the logged meal: egg on toast and flat white, 480 kcal, 26 g, with a tick. Today's totals rise to 1,755 calories and 106 g protein.
3. "Privacy. Your food is your business." On a dark card, green ticks next to "No account", "No ads" and "Nothing sent to me", then the Macro icon and "Coming soon to the App Store".

## Render

```sh
./render.sh            # all
./render.sh 03-voice   # one (name without .html)
```

Needs Google Chrome in /Applications. Each page sets its design size in
`<meta name="x-size" content="WxH">` (default 1600x900) and renders at 2x into `png/`. The script then
checks every image's size, that it's opaque, and that it's under X's limits.

```sh
./video.sh post-1      # png/post-1.mp4 (and post-2)
```

Records an animated card (one that sets `window.Anim` from `phone-anim.js`) frame by frame in headless Chrome
(`frames.mjs`, Node 22+) at 1080 × 1350 and 30 fps, then `encode.swift` (built on first run with
Xcode's `swiftc`) writes the H.264 MP4 with AVFoundation, so no ffmpeg is needed. About 30 seconds.

## Edit

Each post is one HTML file. The copy is in `<div class="copy">`: `.eyebrow` (the coloured caps label),
`h1` (`<br>` for line breaks, `&nbsp;` to keep words together) and `.sub`. The brand row
("Macro | On the App Store") is the same on every post. `base.css` holds the shared layout: copy on
the left, centred above the brand row; the picture on the right half. `base.js` sizes the cropped
callouts (`.crop`, as in `app-store/`). Posts render at 2x, so keep phones at `--w: 700px` or less and
crops at `data-s` 0.75 or less to stay sharp.

Copy rules, as for the App Store: British English, no prices, don't say "free", say "needs iOS 26"
wherever voice is the subject, and say "Macro+" on the widgets post.

## The thread

Post the App Store link in the first post. Replies with links get less reach, so the rest of the
thread has none. Each post is under 280 characters.

**1. `01-launch.png`**

> Macro is out now on the App Store.
>
> It's a calorie and protein tracker for iPhone, without the fixation: log a meal in two drags, or just say what you ate.
>
> https://apps.apple.com/app/id6810695439

**2. `02-drag.png`**

> No barcodes to scan, no food database to search, nothing to weigh.
>
> Drag up for calories, then again for protein, and it's logged. Roughly right every day beats perfectly right for a week.

**3. `03-voice.png`**

> Or hold the plus and say what you had.
>
> Macro works out the calories and protein on your iPhone, from UK food data including supermarket products and chain restaurant meals. Nothing you say is sent to us.
>
> (Needs iOS 26, and works best with Apple Intelligence.)

**4. `04-week.png`**

> The Summary tab gives you a straight answer: how many days landed both goals, and what the rest of the week needs to even out.
>
> A big Saturday isn't a failure. It's just part of the week.

**5. `05-privacy.png`**

> No account, no server, no ads, no analytics.
>
> Your meals stay on your iPhone, and in your own iCloud if you sync. We can't see them.

**6. `06-widgets.png`**

> Macro+ adds Home Screen and Lock Screen widgets and a choice of app icons, and helps fund Macro's development.
>
> Logging, goals, voice and the weekly summary don't need it.

**7. No image**

> Macro is a tool for keeping count, not medical advice. If counting calories has been hard for you before, it's worth talking to your GP first.
>
> https://usemacro.app

Profile bio, if you want one (160 max): *Food tracking, without the fixation. Calories and protein
for iPhone, in two drags or a sentence. No account, no ads.*

## Alt text

X allows 1,000 characters. Add it on each image before posting.

- **Header:** The Macro app icon, a dark tile with a green fork and a blue knife, next to the word "Macro". Below: "Food tracking, without the fixation. For iPhone." On the right, three iPhones rise from the bottom edge, showing the week's summary, today's calories and protein, and a meal being dragged to 580 calories.
- **1:** "Out now for iPhone. Food tracking, without the fixation. Calories and protein, in two drags or a sentence." Two iPhones. In front, Macro's Today screen: 2,005 of 2,200 calories, 154 of 160 g protein, with carbs and fat estimated, and breakfast and lunch logged. Behind, the week's summary, on track.
- **2:** "How it works. Log a meal in two drags. Drag up for calories, then again for protein. No barcodes, no food database." An iPhone adding dinner: a fingertip drags a green fill up the screen to 580 calories.
- **3:** "Voice, needs iOS 26. Just say what you ate. Hold the plus, say what you had, let go. Worked out on your iPhone from UK food data." A speech bubble says "Two eggs on toast and a flat white". Below it, a blue Listening bar with a waveform, then a banner: "Egg on toast and flat white, 480 kcal, 26 g", with a tick. Below, the meal added to Today.
- **4:** "Summary. Your week, ticked off. How many days landed both goals, and what the rest of the week needs." Macro's This week screen, on track, with Monday and Tuesday ticked, daily averages of 2,110 calories and 154 g protein, and a bar chart of the week's calories.
- **5:** "Privacy. Your food is your business. Your meals stay on your iPhone, and in your own iCloud if you sync." A blue card with four ticked rows: No account. No server. No ads. No trackers or analytics.
- **6:** "Macro+ widgets. What's left, at a glance. Home Screen and Lock Screen widgets come with Macro+." Four widgets: a calories ring with 445 kcal left; bars with 445 kcal and 54 g protein left; two rings for calories and protein with an add button; and a Lock Screen line, "445 kcal left, 54 g left", above the time.
