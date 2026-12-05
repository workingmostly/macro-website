// The Summary tab's week building up, for ig-5-week.html and live-5-week.html (Instagram slide 5, X
// card 5). frames.mjs drives window.Anim.seek(t).
//
// Everything is the real capture (assets/summary-1735.png, 1320 x 2868), worked in its native pixels:
// the week starts empty, Monday to Thursday each land in turn (the day's circle comes in where the
// quiet "still to come" dot was and its bar rises), then Friday, today, fills in inside its blue
// ring. The app rings today in blue (the marker, its letter, its bar and the bar's label); here that
// ring is on whichever day has just landed, as if the week were being lived: it goes from one day
// and is on the next the moment that day lands, as the app's would at midnight (it never slides),
// and ends on Friday, where the capture has it. The empty week is made from the capture itself: the dot is Saturday's, a bar's column is
// rebuilt from the bare chart between two bars (its band, gridlines and dashed goal line, kept in
// step with the dashes), and Friday's starts as Saturday's ghost bar. Each piece is the capture's
// own pixels, so once a day has landed it is exactly the screenshot.
//
// The numbers are typeset as WeeklySummaryView sets them (SF Pro Rounded bold with monospaced
// digits, the rest SF Pro) and change as the app's would, from the demo week's meals: the count
// goes 0 of 0 days, 0 of 1 day (Monday was under), 1 of 2, 2 of 3; the averages start as
// "—", nothing logged yet, then Monday's, then the running averages (whole numbers, as
// GoalAdherence divides). Once Thursday is in, all of it is the capture's own "3 of 4 days",
// 2,025 kcal and 137 g. The On track pill stays as captured.
(function () {
  var SRC = 'assets/summary-1735.png', W = 1320, H = 2868;
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function prog(t, a, b) { return clamp((t - a) / (b - a)); }
  function out(x) { x = clamp(x); return 1 - Math.pow(1 - x, 3); }

  // Native-pixel geometry, measured from the capture.
  var CIRCLE_Y = 748.5, DOT = { cx: 981.5, cy: 748.5 };       // Saturday's dot, 24 px
  var BAR_BOTTOM = 1993, PLOT_TOP = 1570, RADIUS = 15;          // bars: 5pt corners at 3x
  var PAD = 5;                    // each column's cover runs this far into the bare chart either side and
                                  // below, so its soft edge, scaled down, never shows the bar beneath
  var GAP = { x: 209, w: 63 };    // bare chart between Monday and Tuesday; 63 px is three dashes (4 + 3 pt)
  var DAYS = [                    // Monday to Friday: the circle's centre, the bar's columns and top,
                                  // the bar's own frame (left, top: what the blue outline traces) and
                                  // the centre of its label under the chart
    { cx: 176.5, x0: 127, x1: 209, top: 1666, bx: 128.6, bt: 1668, lx: 168 },
    { cx: 337.5, x0: 272, x1: 354, top: 1632, bx: 273.6, bt: 1634, lx: 313 },
    { cx: 498.5, x0: 417, x1: 498, top: 1595, bx: 418.6, bt: 1597, lx: 458 },
    { cx: 659.5, x0: 562, x1: 643, top: 1610, bx: 563.6, bt: 1612, lx: 602.5 },
    { cx: 820.5, x0: 707, x1: 788, top: 1552, bx: 708, bt: 1555, lx: 747, today: true }   // the whole column, its blue outline too
  ];
  // Today's ring, as WeeklySummaryView draws it at 3x: 2pt of blue (as captured) around the 30pt
  // marker, 38pt across; and the same 2pt traced inside the bar's frame, 5pt corners. Bars are
  // 0.55 of a day's width. The letter and the bar's label go bold and blue; otherwise the letter is
  // medium and the label regular, in the secondary grey. The letter is caption (12pt), the label caption2 (11pt).
  var BLUE = '#0088ff', GREY = '#8a8a8e', RING = 6, RING_R = 57, BAR_W = 79.8;   // the capture's blue and grey
  var RING_CY = 749;                     // the ring's centre, on the pixel grid's edges (the circles' 748.5 is a pixel's centre)
  var LETTER_Y = 835, LABEL_Y = 2011;    // their capital height's top, as captured
  var FRAME_BOTTOM = 1992;               // the outline's bottom edge (the bars' own, under the plot's 1993 line)

  // What the text says before Monday (0) and after each of Monday to Wednesday (1-3). The demo week:
  // Mon 1,800 kcal 98 g, Tue 1,990 / 150, Wed 2,200 / 149, Thu 2,110 / 154 (MacroApp's demo meals,
  // with Monday a light day, under on both). Averages are whole numbers, rounded down, as the app's.
  var STAGES = [
    { hits: 0, days: 0, cal: null, pro: null },
    { hits: 0, days: 1, cal: 1800, pro: 98 },
    { hits: 1, days: 2, cal: 1895, pro: 124 },
    { hits: 2, days: 3, cal: 1996, pro: 132 }
  ];
  // The typeset blocks: a white plate over the capture's text, and the line placed on it (dx, dy
  // calibrated so "3 of 4 days", "2,025 kcal" and "137 g" land on the capture's to a pixel).
  var BLOCKS = {
    count:  { x: 96,  y: 520,  w: 380, h: 125, dx: 1, dy: -5 },
    calNum: { x: 86,  y: 1080, w: 540, h: 90,  dx: 4, dy: 4 },
    proNum: { x: 715, y: 1080, w: 530, h: 90,  dx: 5, dy: 2 },
    calCap: { x: 86,  y: 1172, w: 540, h: 50,  dx: 5, dy: 3 },
    proCap: { x: 715, y: 1172, w: 530, h: 50,  dx: 6, dy: 2 }
  };

  var T = { first: 0.5, every: 0.5, today: 2.6, pop: 0.35, rise: 0.55, todayRise: 0.85, end: 5.4 };
  DAYS.forEach(function (d, i) { d.at = d.today ? T.today : T.first + i * T.every; d.rise = d.today ? T.todayRise : T.rise; });

  var css = [
    // The system's own variable fonts, so each line can have the optical size iOS gives its point size
    "@font-face { font-family: 'SF Rounded'; src: url('file:///System/Library/Fonts/SFNSRounded.ttf'); font-weight: 1 1000; }",
    "@font-face { font-family: 'SF Pro'; src: url('file:///System/Library/Fonts/SFNS.ttf'); font-weight: 1 1000; }",
    // The capture sized as the slide sizes its screenshots (so with nothing moving it is the slide as
    // it was), and over it the moving pieces in its native pixels, scaled to fit
    '.wk-app { position:absolute; inset:0; overflow:hidden; }',
    '.wk-app > img { position:absolute; left:0; top:0; width:100%; height:100%; object-fit:cover; object-position:top; display:block; }',
    '.wk-over { position:absolute; left:0; top:0; width:' + W + 'px; height:' + H + 'px; transform-origin:0 0; }',
    '.wk-app canvas, .wk-sprite { position:absolute; }',
    '.wk-sprite { background:url(' + SRC + ') no-repeat; background-size:' + W + 'px ' + H + 'px; }',
    '.wk-text { position:absolute; background:#fff; }',
    // the ring and the outline that go from day to day, and the letters and labels they colour
    '.wk-ring, .wk-outline { position:absolute; box-sizing:border-box; border:' + RING + 'px solid ' + BLUE + '; }',
    '.wk-ring { border-radius:50%; } .wk-outline { border-radius:15px; }',
    ".wk-lab { position:absolute; background:#fff; text-align:center; font-family:'SF Pro'; line-height:1; white-space:nowrap; }",
    '.wk-text p { position:absolute; left:0; top:0; display:flex; align-items:baseline; white-space:nowrap; margin:0; color:#8a8a8e; }',
    ".wk-text b { font-family:'SF Rounded'; font-weight:700; font-variant-numeric:tabular-nums; color:#000; line-height:1; }",
    '.wk-text span { font-family:\'SF Pro\'; line-height:1; }',
    // the count: 40pt rounded bold, then title3 (20pt) semibold, 6pt apart
    // (letter-spacing stands in for the tracking iOS adds at each point size, which Chrome doesn't)
    '.wk-count p { gap:19px; } .wk-count b { font-size:120px; }',
    '.wk-count span { font-size:60px; font-weight:600; letter-spacing:0.95px; }',
    // an average: 26pt rounded bold, then the unit in subheadline (15pt) semibold, 3pt apart
    '.wk-num p { gap:10px; } .wk-num b { font-size:78px; letter-spacing:0.95px; }',
    '.wk-num span { font-size:45px; font-weight:600; font-variation-settings:"opsz" 15; letter-spacing:-1.2px; }',
    // under it: caption (12pt), in the Text cut as iOS draws it
    '.wk-cap span { font-size:36px; font-weight:400; font-variation-settings:"opsz" 12; }'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  if (document.fonts && document.fonts.load) { document.fonts.load("700 120px 'SF Rounded'"); document.fonts.load("600 60px 'SF Pro'"); }

  var app, over, base, built = false, plates = [], sprites = [], text = {}, ring, outline, labs = [];

  function mount(scr) {
    app = document.createElement('div'); app.className = 'wk-app';
    base = document.createElement('img'); base.src = SRC; base.alt = '';
    over = document.createElement('div'); over.className = 'wk-over';
    app.appendChild(base); app.appendChild(over);
    scr.insertBefore(app, scr.firstChild);
    // as object-fit: cover with object-position: top places the capture (base.css)
    var k = Math.max(scr.clientWidth / W, scr.clientHeight / H);
    over.style.transform = 'translateX(' + (scr.clientWidth - W * k) / 2 + 'px) scale(' + k + ')';
    var old = scr.querySelector(':scope > img'); if (old) old.style.display = 'none';
  }

  function place(el, x, y, w, h) {
    el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.width = w + 'px'; el.style.height = h + 'px';
    over.appendChild(el); return el;
  }
  function canvasAt(x, y, w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; return place(c, x, y, w, h);
  }
  function sprite(x, y, w, h) {
    var s = document.createElement('div'); s.className = 'wk-sprite';
    s.style.backgroundPosition = -x + 'px ' + -y + 'px';
    return place(s, x, y, w, h);
  }
  function block(name, kind) {
    var k = BLOCKS[name], el = document.createElement('div');
    el.className = 'wk-text ' + kind;
    el.innerHTML = '<p style="left:' + k.dx + 'px; top:' + k.dy + 'px"><b></b><span></span></p>';
    place(el, k.x, k.y, k.w, k.h);
    return { el: el, b: el.querySelector('b'), span: el.querySelector('span') };
  }

  // The empty week, piece by piece, from the capture (decoded by the time the first frame is asked for)
  function build() {
    built = true;
    DAYS.forEach(function (d, i) {
      // The circle: a white disc over it (inside Friday's ring), and Saturday's dot in the middle
      // (Friday's covers its ring too, which is drawn with the others' until Friday is done)
      var half = d.today ? 62 : 50, cx0 = Math.floor(d.cx - half), cy0 = Math.floor(CIRCLE_Y - half);
      var c = canvasAt(cx0, cy0, 2 * half, 2 * half), g = c.getContext('2d');
      g.drawImage(base, cx0, cy0, 2 * half, 2 * half, 0, 0, 2 * half, 2 * half);
      g.fillStyle = '#fff'; g.beginPath(); g.arc(d.cx - cx0, CIRCLE_Y - cy0, d.today ? 60 : 48, 0, 2 * Math.PI); g.fill();
      g.drawImage(base, DOT.cx - 16, DOT.cy - 16, 32, 32, d.cx - cx0 - 16, CIRCLE_Y - cy0 - 16, 32, 32);

      // The bar's column: the bare chart, or for Friday, Saturday's ghost bar and label
      var x0 = d.x0 - PAD, y0 = d.today ? 1540 : PLOT_TOP, w = d.x1 - d.x0 + 1 + 2 * PAD, h = BAR_BOTTOM + PAD - y0 + 1;
      var b = canvasAt(x0, y0, w, h), gb = b.getContext('2d');
      if (d.today) gb.drawImage(base, x0 + 145, y0, w, h, 0, 0, w, h);
      else for (var x = x0; x < x0 + w; x++) {
        var sx = GAP.x + (((x - GAP.x) % GAP.w) + GAP.w) % GAP.w;   // the same place in the dashes' cycle
        gb.drawImage(base, sx, y0, 1, h, x - x0, 0, 1, h);
      }
      plates.push([c, b]);

      // What lands: the real circle (inside the ring, for Friday) and the real bar
      var circle = sprite(d.cx - 48, CIRCLE_Y - 48, 96, 96); circle.style.borderRadius = '50%';
      sprites.push([circle, sprite(x0, y0, w, h)]);
    });
    // The letter and the label as they look ringed (Monday to Thursday) or not (Friday), each on a
    // white plate over the capture's; shown while the ring is on that day (Friday's until it is)
    DAYS.forEach(function (d, i) {
      var on = !d.today;
      labs.push([lab('MTWTF'[i], d.cx, LETTER_Y, on ? 700 : 500, on, 12), lab(['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i], d.lx, LABEL_Y, on ? 700 : 400, on, 11)]);
    });
    outline = document.createElement('div'); outline.className = 'wk-outline'; over.appendChild(outline);
    ring = document.createElement('div'); ring.className = 'wk-ring'; place(ring, 0, RING_CY - RING_R, 2 * RING_R, 2 * RING_R);
    text.count = block('count', 'wk-count');
    text.calNum = block('calNum', 'wk-num'); text.proNum = block('proNum', 'wk-num');
    text.calCap = block('calCap', 'wk-cap'); text.proCap = block('proCap', 'wk-cap');
  }

  // a plate 120 x 44 centred on x, its type (pt at 3x) with its capital height starting at capTop
  // (in a line box of 1em, SF Pro's capitals start 0.15em down)
  function lab(s, x, capTop, weight, blue, pt) {
    var el = document.createElement('div'); el.className = 'wk-lab'; el.textContent = s;
    el.style.fontWeight = weight; el.style.color = blue ? BLUE : GREY;
    el.style.fontSize = 3 * pt + 'px'; el.style.fontVariationSettings = '"opsz" ' + pt;
    el.style.paddingTop = '4px'; place(el, x - 60, capTop - 0.45 * pt - 4, 120, 44);
    return el;
  }

  // The ringed day at t: the last to have landed (-1 before Monday). It switches the moment the next
  // day lands, as the app's today does; nothing slides or fades between days.
  function ringedAt(t) {
    var on = -1; DAYS.forEach(function (d, i) { if (t >= d.at) on = i; }); return on;
  }
  function barFrame(i, t) {   // the bar's frame as it stands at t (it rises from the bottom as it lands)
    var d = DAYS[i], h = (FRAME_BOTTOM - d.bt) * out(prog(t, d.at, d.at + d.rise));
    if (d.today) h = FRAME_BOTTOM - d.bt;   // Friday's frame is its whole column, there before its bar
    return { x: d.bx, y: FRAME_BOTTOM - h, h: h };
  }

  function fmt(n) { return n.toLocaleString('en-GB'); }
  function setText(s) {
    if (!s) { for (var k in text) text[k].el.style.display = 'none'; return; }
    for (var j in text) text[j].el.style.display = 'block';
    text.count.b.textContent = s.hits;
    text.count.span.textContent = 'of ' + s.days + ' ' + (s.days === 1 ? 'day' : 'days');
    [['calNum', s.cal, 'kcal'], ['proNum', s.pro, 'g']].forEach(function (a) {
      text[a[0]].b.textContent = a[1] == null ? '—' : fmt(a[1]);
      text[a[0]].span.textContent = a[1] == null ? '' : a[2];
    });
    // "daily average" is the capture's own once there is one; before that, nothing logged yet
    text.calCap.el.style.display = text.proCap.el.style.display = s.cal == null || s.cap ? 'block' : 'none';
    text.calCap.span.textContent = text.proCap.span.textContent = s.cap || 'nothing logged yet';
  }

  function seek(t) {
    if (!built) build();
    DAYS.forEach(function (d, i) {
      // each piece's cover goes the moment that piece has landed, so it is then the capture itself
      var landing = t >= d.at;
      plates[i][0].style.display = t >= d.at + T.pop ? 'none' : 'block';
      plates[i][1].style.display = t >= d.at + d.rise ? 'none' : 'block';
      var circle = sprites[i][0], bar = sprites[i][1];
      var showCircle = landing && t < d.at + T.pop, showBar = landing && t < d.at + d.rise;
      circle.style.display = showCircle ? 'block' : 'none';
      bar.style.display = showBar ? 'block' : 'none';
      if (showCircle) {
        var p = prog(t, d.at, d.at + T.pop);
        circle.style.transform = 'scale(' + (0.35 + 0.65 * out(p)) + ')';
        circle.style.opacity = clamp(p / 0.45);
      }
      if (showBar) {
        var y0 = d.today ? 1540 : PLOT_TOP, h = BAR_BOTTOM - (d.top - 4);   // to just over the bar's top
        var top = (d.top - 4 - y0) + h * (1 - out(prog(t, d.at, d.at + d.rise)));
        bar.style.clipPath = 'inset(' + top + 'px ' + PAD + 'px 0 ' + PAD + 'px round ' + RADIUS + 'px ' + RADIUS + 'px 0 0)';
      }
    });
    // The ring and the outline, on the ringed day, and the letters and labels they colour. Once
    // Friday's covers are gone, all of it is the capture's own (its ring, outline, F and Fri, in the
    // same blue, where these were drawn).
    var on = ringedAt(t), done = t >= DAYS[4].at + Math.max(T.pop, DAYS[4].rise);
    ring.style.display = outline.style.display = on < 0 || done ? 'none' : 'block';
    if (on >= 0 && !done) {
      ring.style.left = (DAYS[on].cx + 0.5 - RING_R) + 'px';
      var f = barFrame(on, t);
      outline.style.left = f.x + 'px'; outline.style.top = f.y + 'px';
      outline.style.width = BAR_W + 'px'; outline.style.height = f.h + 'px';
      outline.style.visibility = f.h > 2 * RING ? 'visible' : 'hidden';   // not until there's a bar to trace
    }
    labs.forEach(function (pair, i) {
      var show = DAYS[i].today ? on !== i && !done : on === i;
      pair.forEach(function (el) { el.style.display = show ? 'block' : 'none'; });
    });

    // The text as of the last day to land; from Thursday on, the capture's own
    var n = 0; for (var i = 0; i < 4; i++) if (t >= DAYS[i].at) n = i + 1;
    setText(api.forceStage || STAGES[n]);
  }

  // forceStage: a stage object to hold the text at, to check the typesetting against the capture
  // (e.g. { hits: 3, days: 4, cal: 2025, pro: 137, cap: 'daily average' }).
  var api = { mount: mount, seek: seek, duration: T.end, T: T, DAYS: DAYS, BLOCKS: BLOCKS, forceStage: null };
  window.WeekAnim = api;
})();
