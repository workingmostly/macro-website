# LinkedIn launch post

The X launch cards (`../../x/launch/`), made for LinkedIn to announce that Macro is out now on the
App Store. Same seven cards, same words and the same animation, at **4:5 (1080 × 1350)**.

LinkedIn posts work differently from X and Instagram. A post holds **one video**, or up to 20 images,
or one document, and you can't mix them. LinkedIn retired its native carousels in 2023, so a post can't
swipe through several videos. That makes it one of these:

| File | Post it as | What it is |
| ---- | ---------- | ---------- |
| `macro-launch.mp4` | **a video post (recommended)** | The seven cards in order, each playing once as on X, with a 0.4 s crossfade from one to the next: 1080 × 1350, 60 fps, 41 s, no sound. It opens on the cover and ends on the closer, with Apple's badge and usemacro.app |
| `cover.jpg` | that video's thumbnail | The cover card (the video's first frame), 1080 × 1350, under LinkedIn's 2 MB thumbnail limit |
| `macro-launch.pdf` | a document post (swipeable, but still) | The seven cards as pages, 4:5. LinkedIn shows documents as a swipeable set of pages in the feed, but can't play animation in them. Pages 1, 4, 5, 6 and 7 are the X stills; page 2 is the calorie step mid-drag at 580, and page 3 the wrap logged under "Double chicken wrap from Nando's" |

4:5 is the tallest shape LinkedIn's feed shows uncropped (for images it's the limit, and it's the
vertical ratio LinkedIn recommends for video), and the same shape as the X cards, so nothing was
redrawn.

## Posting the video

- **Post from LinkedIn on the web** (desktop). Only there can you set a thumbnail: after the video
  uploads, choose *Video thumbnail* and pick `cover.jpg`. The iPhone app doesn't offer this, and
  LinkedIn picks a frame itself.
- Leave auto captions off: the video has no sound, and the words are on the cards.
- LinkedIn plays feed videos muted, and loops those under 30 s. At 41 s this one is longer, so it
  shouldn't loop: it plays through once and stops on the closer.
- LinkedIn accepts 60 fps (10 to 60) and up to 30 Mbps; this file is 16 Mbps. LinkedIn re-encodes
  every upload and may play it back at 30 fps, which looks the same for these slow movements.
- Videos have no alt text field on LinkedIn, so the post text carries the words (below).

## Posting the document instead

Start a post, then *More* (or the + on iPhone) → *Add a document*, pick `macro-launch.pdf`, and give
it a title: **Macro: out now on the App Store**. LinkedIn lets anyone who sees the post download the
PDF. Links in a PDF aren't clickable in LinkedIn's viewer (the badge on the pages is only a picture),
so the link goes in the post text. Documents have no alt text field either.

## The post text

846 characters (LinkedIn allows 3,000). The first paragraph (97 characters) is what shows before *…see more* on
a phone:

> Macro is out now on the App Store. It's the quickest way to track calories and protein on iPhone.
>
> Two drags and you're done: one for calories, one for protein, and Macro works out the rest. Or just hold Add and say what you ate, and it estimates it on your iPhone (that part needs iOS 26).
>
> It's built on one idea: roughly right every day beats perfectly right for a week. A day counts when calories land within 10% either way and protein gets close or goes over, and the Summary shows your week at a glance.
>
> And your food is your business. Estimates run on your iPhone, not in a data centre. No account, no ads, no trackers or analytics, and your meals sync only to your own iCloud. Nothing you log is ever sent to me.
>
> Download it here: https://apps.apple.com/app/id6810695439
>
> Apple, the Apple logo and App Store are trademarks of Apple Inc.

The link is clickable in the post. LinkedIn says posts with and without links are both fine, and that
posts without one often get more comments; if you'd rather, leave the *Download it here* line out of
the post and put it as the first comment. The Apple line credits Apple for the badge on the cover and
the closer (Apple asks for it once per post). No hashtags: LinkedIn says they don't affect who sees a post.

## Making it

`../../x/linkedin.sh` records the seven X cards afresh (`live-1-cover.html` to `live-7-closer.html`,
as `video.sh` does: 60 fps, the cover and the closer at 3x and scaled down) and joins them with
`stitch.swift`, so the video is encoded once, straight from the frames. It then builds the PDF
(`pdf.swift`) and the thumbnail. `./linkedin.sh stills` remakes only the PDF and `cover.jpg`. If a card
changes, re-record it for X first (`./video.sh live-…`, `./render.sh live-…`, copied into `x/launch/`),
since the PDF takes its pages from there.
