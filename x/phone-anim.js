// The phone animations for the launch post: card 1 (two drags) and card 2 (voice).
// Each scene is mounted into a .device's .scr and the card around it, then seek(t) draws second t
// of its video. post-1.html / post-2.html show one still frame; frames.mjs records the loop
// (it drives window.Anim, which each page points at its scene).
//
// The screens are Macro's own, rebuilt in the captures' native 1320 x 2868 pixels (3x, so 1pt is
// 3 native px). Status bar, "Adding Dinner" row, Today and the voice bars are real captures; what
// moves is typeset the way the app sets it:
//   entry readout (InputView.centerReadout): caption 13pt semibold, kerning 1.6, in the accent;
//     the number 128pt ultralight, monospaced digits, kerning -6; the unit 17pt secondary.
//   fill (InputView.backgroundFill): accent at 14% below a line (1pt in the app, drawn 2pt here), value / 800 kcal or / 80 g.
//   step bars: two, as with Food emojis off.
//   Today totals (TodayView.statColumn): title2 semibold, subheadline "/ goal", a ProgressView.
// And it behaves as the app does:
//   a new meal opens at 500 kcal and 30 g (MacroApp.newSession);
//   the drag is geared (DragScale + DragPrecision.choosing, below): the finger travels a short way
//     and the fill moves further, landing on the grid (10 kcal, 1 g);
//   a tap moves on; the entry screen comes and goes with a hard cut (presented withoutAnimation);
//   voice logs straight from Today: Listening, Estimating, then the logged banner.
// The liberties: the drag's fingertip is drawn (a recording can't show one), and the parts that
// carry the message are lifted out of the phone at about 2x so they read in the feed.
(function () {
  var A = 'assets/';
  var H = 2868;

  // ---------- Shared ----------
  var css = [
    '.md-app { position:absolute; left:0; top:0; width:1320px; height:' + H + 'px; transform-origin:0 0; overflow:hidden; background:#f2f2f7;',
    '  font-family:-apple-system, "SF Pro Text", system-ui, sans-serif; -webkit-font-smoothing:antialiased; }',
    '.md-app img { position:absolute; left:0; top:0; width:1320px; height:' + H + 'px; display:block; }',
    '.md-today, .md-entry { position:absolute; inset:0; }',
    '.md-entry { background:#fff; }',
    '.md-fill { position:absolute; left:0; right:0; bottom:0; }',
    // the capture's status bar and "Adding Dinner" row, multiplied so a high fill shows through
    '.md-band { position:absolute; left:0; top:0; width:1320px; height:300px; overflow:hidden; mix-blend-mode:multiply; }',
    '.md-band img { height:' + H + 'px; }',
    '.md-steps { position:absolute; left:40px; top:150px; width:1240px; height:32px; background:#fff; }',
    '.md-steps i { position:absolute; top:12px; height:9px; width:593px; border-radius:4.5px; background:#b2b2b2; }',
    '.md-ro { position:absolute; left:0; width:1320px; text-align:center; }',
    '.md-cap { font-size:39px; font-weight:600; letter-spacing:5.8px; text-indent:5.8px; position:relative; left:-2px; line-height:48px; }',
    '.md-num { font-size:384px; font-weight:100; letter-spacing:-20.5px; text-indent:-20.5px; position:relative; left:8px; line-height:460px; color:#000; font-variant-numeric:tabular-nums; }',
    '.md-unit { margin-top:35px; font-size:52px; line-height:61px; color:#8a8a8e; }',
    '.md-mask { position:absolute; background:#fff; }',
    '.md-tot { position:absolute; display:flex; align-items:baseline; gap:14px; white-space:nowrap; font-variant-numeric:tabular-nums; }',
    '.md-tot b { font-size:66px; font-weight:600; color:#000; letter-spacing:0.2px; }',
    '.md-tot span { font-size:45px; color:#8a8a8e; }',
    '.md-bar { position:absolute; height:12px; border-radius:6px; background:#e3e3e5; overflow:hidden; }',
    '.md-bar i { position:absolute; left:0; top:0; bottom:0; border-radius:6px; }',
    // lifted parts: out of the phone, onto the card
    '.md-lift { position:absolute; overflow:hidden; background:#fff; border-radius:30px; z-index:30; transform-origin:50% 50%;',
    '  box-shadow:0 0 0 1px rgba(0,0,0,.04), 0 26px 50px -20px rgba(0,30,20,.40); }',
    '.md-lift .md-app { overflow:visible; background:#fff; }',
    '.md-crop { position:absolute; overflow:hidden; border-radius:999px; }',
    '.md-crop img { position:absolute; display:block; }',
    '.md-pill { position:absolute; z-index:30; border-radius:999px; box-shadow:0 22px 40px -18px rgba(0,50,120,.50); }',
    // what's said, in the card's speech bubble (post.css .say), one word at a time
    '.md-say { z-index:31; transform-origin:8% 100%; white-space:nowrap; font-size:41px; padding:15px 28px 18px; border-radius:40px 40px 40px 10px; }',
    '.md-say span { transition:none; }',
    // the site's ghost touch: a grey fingertip with a white ring, visible on white and on the tints
    '.md-tip { position:absolute; width:0; height:0; z-index:40; }',
    '.md-tip b { position:absolute; left:calc(var(--d) / -2); top:calc(var(--d) / -2); width:var(--d); height:var(--d); border-radius:50%;',
    '  background:rgba(60,60,67,.28); box-shadow:0 0 0 calc(var(--d) / 30) rgba(255,255,255,.92), 0 calc(var(--d) / 13) calc(var(--d) / 4) rgba(0,0,0,.22); }',
    '.md-tip u { position:absolute; left:calc(var(--d) / -2); top:calc(var(--d) / -2); width:var(--d); height:var(--d); border-radius:50%;',
    '  border:calc(var(--d) / 30) solid rgba(60,60,67,.45); box-sizing:border-box; }'
  ].join('\n');
  var styled = false;
  function style() { if (styled) return; styled = true; var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); }

  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function prog(t, a, b) { return clamp((t - a) / (b - a)); }
  function inOut(x) { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function out(x) { x = clamp(x); return 1 - Math.pow(1 - x, 3); }
  function fmt(n) { return Math.round(n).toLocaleString('en-GB'); }
  function mix(a, b, k) { return a + (b - a) * k; }

  // Today's totals on the capture: masked, then typeset so they can count up
  function totals() {
    return [
      '<div class="md-mask" style="left:150px; top:520px; width:445px; height:150px"></div>',
      '<div class="md-mask" style="left:640px; top:520px; width:430px; height:150px"></div>',
      '<div class="md-tot" data-k="tc" style="left:168px; top:532px"><b></b><span>/ 2,200</span></div>',
      '<div class="md-tot" data-k="tp" style="left:658px; top:532px"><b></b><span>/ 160 g</span></div>',
      '<div class="md-bar" style="left:168px; top:645px; width:392px"><i data-k="bc" style="background:#34c759"></i></div>',
      '<div class="md-bar" style="left:658px; top:645px; width:392px"><i data-k="bp" style="background:#0088ff"></i></div>'
    ].join('');
  }
  function grab(root) { var o = {}; root.querySelectorAll('[data-k]').forEach(function (n) { o[n.dataset.k] = n; }); return o; }
  function setTotals(list, cal, pro) {
    list.forEach(function (o) {
      o.tc.firstChild.textContent = fmt(cal); o.tp.firstChild.textContent = fmt(pro);
      o.bc.style.width = (100 * Math.min(1, cal / 2200)) + '%'; o.bp.style.width = (100 * Math.min(1, pro / 160)) + '%';
    });
  }
  // The phone's screen, scaled from native pixels; returns the app layer and its scale
  function screen(scr, html) {
    style();
    var app = document.createElement('div'); app.className = 'md-app'; app.innerHTML = html;
    scr.appendChild(app);
    var k = scr.clientWidth / 1320;
    app.style.transform = 'scale(' + k + ')';
    return { app: app, k: k };
  }
  // A crop of a capture (native box [x, y, w, h]) at s css px per native px
  function crop(src, b, s) {
    var d = document.createElement('div'); d.className = 'md-crop';
    d.style.width = b[2] * s + 'px'; d.style.height = b[3] * s + 'px';
    d.innerHTML = '<img src="' + src + '" alt="" style="width:' + 1320 * s + 'px; left:' + -b[0] * s + 'px; top:' + -b[1] * s + 'px">';
    return d;
  }
  function tipEl(parent, d) {
    var t = document.createElement('div'); t.className = 'md-tip'; t.style.setProperty('--d', d + 'px');
    t.innerHTML = '<u></u><b></b>'; parent.appendChild(t);
    return { el: t, ring: t.firstChild, dot: t.lastChild };
  }
  function drawTip(tp, x, y, alpha, ring) {
    tp.el.style.display = alpha > 0 ? 'block' : 'none';
    if (!(alpha > 0)) return;
    tp.el.style.left = x + 'px'; tp.el.style.top = y + 'px';
    tp.dot.style.opacity = alpha;
    tp.dot.style.transform = 'scale(' + (ring > 0 ? 1 : 0.92 + 0.08 * alpha) + ')';
    tp.ring.style.opacity = ring > 0 ? 1 - ring : 0;
    tp.ring.style.transform = 'scale(' + (1 + ring * 0.9) + ')';
  }
  // Where a phone's screen sits on the card's host, and its native scale
  function place(scr, host) {
    var r = scr.getBoundingClientRect(), h = host.getBoundingClientRect();
    return { x: r.left - h.left, y: r.top - h.top, w: r.width, k: r.width / 1320 };
  }

  // ---------- The app's drag gearing (Macro/Support/DragScale.swift) ----------
  function Scale(base, growth, max, step) {
    this.b = base; this.g = growth; this.m = max; this.step = step;
    this.ceil = growth > 0 ? Math.max(0, max - base) / growth : Infinity;
  }
  Scale.prototype.grow = function (v) { return Math.log1p(this.g * v / this.b) / this.g; };
  Scale.prototype.pos = function (v) { v = Math.max(0, v); return v <= this.ceil ? this.grow(v) : this.grow(this.ceil) + (v - this.ceil) / this.m; };
  Scale.prototype.val = function (p) {
    var cp = this.grow(this.ceil);
    return p <= cp ? this.b / this.g * Math.expm1(this.g * p) : this.ceil + (p - cp) * this.m;
  };
  // DragPrecision.choosing: a new meal, barely damped (width 40pt, start gain 0.5)
  function travel(d) { var a = Math.abs(d), t = a <= 40 ? 0.5 * a + 0.5 * a * a / 80 : 30 + (a - 40); return d < 0 ? -t : t; }
  function untravel(t) { return t <= 30 ? -40 + Math.sqrt(1600 + 160 * t) : t + 10; }  // the drag (pt) that travels t
  // The value after dragging d points up from start, snapped as the app snaps it
  Scale.prototype.at = function (start, d) {
    var raw = this.val(this.pos(start) + travel(d));
    if (Math.abs(raw - start) < this.step / 2) return start;
    return Math.round(raw / this.step) * this.step;
  };
  // How far a finger drags to take start to v
  Scale.prototype.dragFor = function (start, v) { return untravel(this.pos(v) - this.pos(start)); };

  // =====================================================================================
  // Card 1: two drags. Calories 500 -> 580 (a touch past, then back), protein 30 -> 42, then Today.
  // =====================================================================================
  var drag = (function () {
    var C = {
      cal: { max: 800, start: 500, end: 580, peak: 610, scale: new Scale(0.6, 0.0025, 3, 10), accent: '#34c759', tint: '#e3f7e8', cap: 'CALORIES', unit: 'Kcal', done: 1, y0: 1460 },
      pro: { max: 80, start: 30, end: 42, peak: 45, scale: new Scale(0.07, 0.0028, 0.3, 1), accent: '#0088ff', tint: '#dbeeff', cap: 'PROTEIN', unit: 'Grams', done: 2, y0: 1500 }
    };
    var DAY0 = { cal: 1275, pro: 80 };
    var T = {
      down1: 0.40,               // cut in to the entry screen at 0; the fingertip lands
      drag1: [0.55, 1.75],       // up past 580, then back onto it
      up1: 1.95,
      tap1: 2.30,                // confirm: protein
      down2: 2.80,
      drag2: [2.95, 4.15],
      up2: 4.35,
      tap2: 4.70,                // confirm: logged, back to Today (a cut)
      lift: [4.95, 5.27],        // Today's totals lift out of the phone, still the day before
      count: [5.60, 6.40],       // then take the meal
      drop: [7.20, 7.55],
      end: 7.85
    };
    var OFFSET = 1.95;           // video time 0 = loop 1.95: 580 just set, the finger still down (the still and the poster)
    var CUT = 0.12;              // a tap: the next screen follows as the finger lifts
    var LB = [110, 465, 1000, 225], LS = 0.608;   // the lifted totals: native box on Today, and its scale
    var el = {}, tots = [], lift, liftFrom, liftTo, tip, k;
    for (var f in C) {           // the finger's travel (pt) to the peak and to the end, from the app's gearing
      C[f].dPeak = C[f].scale.dragFor(C[f].start, C[f].peak);
      C[f].dEnd = C[f].scale.dragFor(C[f].start, C[f].end);
    }

    function mount(scr, host) {
      var s = screen(scr, [
        '<div class="md-today" data-e="today"><img src="' + A + 'today-after-730.png" alt="">' + totals() + '</div>',
        '<div class="md-entry" data-e="entry">',
        '<div class="md-fill" data-e="fill"></div>',
        '<div class="md-band"><img src="' + A + 'entry-calories-580.png" alt="">',
        '<div class="md-steps"><i data-e="s1" style="left:20px"></i><i data-e="s2" style="left:627px"></i></div></div>',
        '<div class="md-ro" style="top:1130px"><div class="md-cap" data-e="cap"></div><div class="md-num" data-e="num"></div><div class="md-unit" data-e="unit"></div></div>',
        '</div>'
      ].join(''));
      k = s.k;
      s.app.querySelectorAll('[data-e]').forEach(function (n) { el[n.dataset.e] = n; });
      tots.push(grab(s.app));
      tip = tipEl(s.app, 180);
      var p = place(scr, host);
      lift = document.createElement('div'); lift.className = 'md-lift';
      lift.style.width = LB[2] * LS + 'px'; lift.style.height = LB[3] * LS + 'px';
      var inner = document.createElement('div'); inner.className = 'md-app';
      inner.style.transform = 'scale(' + LS + ') translate(' + -LB[0] + 'px,' + -LB[1] + 'px)';
      inner.innerHTML = '<img src="' + A + 'today-after-730.png" alt="">' + totals();
      lift.appendChild(inner); host.appendChild(lift);
      tots.push(grab(inner));
      var cy = p.y + (LB[1] + LB[3] / 2) * k;
      liftFrom = { x: p.x + (LB[0] + LB[2] / 2) * k, y: cy, s: k / LS };
      liftTo = { x: p.x + p.w / 2, y: cy };
    }

    // The finger's drag (pt up from where it landed) through a step: up past the peak, back to the end
    function dragAt(c, t, a, b) {
      var m = a + (b - a) * 0.6;
      return t < m ? c.dPeak * inOut(prog(t, a, m)) : mix(c.dPeak, c.dEnd, inOut(prog(t, m, b)));
    }

    function seek(tv) {
      var t = (tv + OFFSET) % T.end;
      var onEntry = t < T.tap2 + CUT;
      var f = t < T.tap1 + CUT ? 'cal' : 'pro', c = C[f];
      var d = f === 'cal' ? dragAt(c, t, T.drag1[0], T.drag1[1]) : dragAt(c, t, T.drag2[0], T.drag2[1]);
      var v = c.scale.at(c.start, d);
      el.entry.style.display = onEntry ? 'block' : 'none';
      el.today.style.visibility = onEntry ? 'hidden' : 'visible';
      el.fill.style.top = H * (1 - v / c.max) + 'px';
      el.fill.style.background = c.tint;
      el.fill.style.boxShadow = 'inset 0 6px 0 ' + c.accent;   // the app's 1pt line is 3 px; 6 keeps its colour through the video's 4:2:0
      el.s1.style.background = '#000';
      el.s2.style.background = c.done >= 2 ? '#000' : '#b2b2b2';
      el.cap.textContent = c.cap; el.cap.style.color = c.accent;
      el.num.textContent = fmt(v);
      el.unit.textContent = c.unit;

      var kk = t < T.tap2 ? 1 : inOut(prog(t, T.count[0], T.count[1]));
      setTotals(tots, DAY0.cal + C.cal.end * kk, DAY0.pro + C.pro.end * kk);

      var a = out(prog(t, T.lift[0], T.lift[1])) * (1 - inOut(prog(t, T.drop[0], T.drop[1])));
      lift.style.display = a > 0 ? 'block' : 'none';
      lift.style.left = mix(liftFrom.x, liftTo.x, a) - LB[2] * LS / 2 + 'px';
      lift.style.top = mix(liftFrom.y, liftTo.y, a) - LB[3] * LS / 2 + 'px';
      lift.style.transform = 'scale(' + mix(liftFrom.s, 1, a) + ')';

      // Fingertip: lands right of the number, travels as far as the app's gearing needs (3 px per pt)
      var x = 1130, y = 0, alpha = 0, ring = 0;
      function dragTip(d0, a, b, u, ff) {
        if (t < d0 - 0.12 || t > u + 0.18) return false;
        y = C[ff].y0 - 3 * dragAt(C[ff], t, a, b);
        alpha = Math.min(prog(t, d0 - 0.12, d0), 1 - prog(t, u, u + 0.18));
        return true;
      }
      function tapTip(at) {
        if (t < at - 0.14 || t > at + 0.36) return false;
        x = 960; y = 860;
        alpha = Math.min(prog(t, at - 0.14, at), 1 - prog(t, at + 0.08, at + 0.32));
        ring = prog(t, at, at + 0.36);
        return true;
      }
      dragTip(T.down1, T.drag1[0], T.drag1[1], T.up1, 'cal') || tapTip(T.tap1) ||
      dragTip(T.down2, T.drag2[0], T.drag2[1], T.up2, 'pro') || tapTip(T.tap2);
      if (!onEntry) alpha = 0;
      drawTip(tip, x, y, alpha, ring);
    }
    return { mount: mount, seek: seek, duration: T.end, T: T, C: C };
  })();

  // =====================================================================================
  // Card 2: voice. Hold the +, say "Egg on toast and a flat white", let go; Estimating; logged.
  // The real frames: voice/h01-h07 Listening, h08-h10 Estimating, screens/voice-logged the banner,
  // and the round + from Today. Today's totals go from 1,275 / 80 to 1,755 / 106, as in the real
  // logged capture.
  // As in VoiceAddButton: the bar opens the moment the + is touched, stretching leftward out of it
  // (spring 0.34 / 0.82); while held, the glass swells a little (the Listening captures are about
  // 3.6% bigger than the resting bar) and settles when the finger lifts; the banner stays 2.2 s,
  // then folds back into the + (spring 0.3 / 0.9).
  // =====================================================================================
  var voice = (function () {
    var LISTEN = [1, 3, 6, 2, 4, 7, 5, 3, 6, 1, 4, 7, 2, 6].map(function (n) { return A + 'voice/h0' + n + '.png'; });
    // h08 is the lighter glass just after letting go: shown once, then h09 / h10 cycle
    var EST = [8, 9, 10].map(function (n) { return A + 'voice/h' + (n < 10 ? '0' : '') + n + '.png'; });
    var LOGGED = '../app-store/assets/screens/voice-logged.png';
    var BL = [36, 2526, 1248, 186];   // the Listening bar on its frames (swollen under the finger)
    var BE = [58, 2530, 1204, 178];   // the bar at rest: Estimating and the logged banner
    var BP = [1087, 2533, 172, 172];  // the + on Today, the bar's trailing end (inset 3 px clear of the '42g' beside it)
    var BG = [1123, 2569, 100, 100];  // the + glyph alone, on the flat blue inside the +'s rim
    var BLUE = '#0087fd';             // that blue
    var S = 0.487;                    // lifted scale: the bar 586 px wide
    var FPS = 7.5;                    // how often the waveform frame changes
    var WORDS = [['Egg', 0.95], ['on', 1.18], ['toast', 1.42], ['and', 1.86], ['a', 2.02], ['flat', 2.22], ['white', 2.52]];
    var T = {
      down: 0.45,                // the finger lands on the +, and the bar opens
      say: [0.80, 2.90],         // talking
      up: 3.05,                  // let go
      est: [3.10, 4.05],         // Estimating
      logged: 4.05,              // the banner
      count: [4.20, 5.00],       // Today's totals take it
      fold: 6.25,                // 2.2 s later the banner folds back into the +, and the bubble goes
      dip: [7.05, 7.25],         // the screen dims to reset for the next take, and comes back after the loop
      end: 7.40
    };
    var OFFSET = 5.20;           // video time 0: logged and counted, the bubble still up (the still and the poster)
    var tots = [], app, veil, pill, layers = {}, bubble, words = [], tip, geo = {};

    // A spring's step response (SwiftUI's response / dampingFraction), 0 -> 1
    function spring(x, response, damping) {
      if (x <= 0) return 0;
      var w = 2 * Math.PI / response, wd = w * Math.sqrt(1 - damping * damping);
      return 1 - Math.exp(-damping * w * x) * (Math.cos(wd * x) + damping * w / wd * Math.sin(wd * x));
    }

    function mount(scr, host) {
      var s = screen(scr, '<img src="' + A + 'today-after-730.png" alt="">' + totals() +
        '<div style="position:absolute; left:0; right:0; top:150px; bottom:0; background:#f2f2f7"></div>');
      app = s.app; veil = app.lastChild;
      tots.push(grab(app));
      var p = place(scr, host);
      geo.cx = p.x + p.w / 2; geo.y = 742;
      geo.right = geo.cx + BE[2] * S / 2;
      // the lifted bar: a blue capsule anchored at its trailing end, the frames laid in it from the right
      pill = document.createElement('div'); pill.className = 'md-pill';
      pill.style.cssText = 'overflow:hidden; background:' + BLUE + '; height:' + BE[3] * S + 'px; top:' + (geo.y - BE[3] * S / 2) + 'px;' +
        'transform-origin:calc(100% - ' + BE[2] * S / 2 + 'px) 50%';
      function lay(c, box) {
        c.style.left = 'auto'; var inset = box === BL ? [0, 0] : [BE[0] + BE[2] - box[0] - box[2], box[1] - BE[1]];   // Listening is fitted to the bar below
        c.style.right = inset[0] * S + 'px'; c.style.top = inset[1] * S + 'px';
        c.style.transformOrigin = '100% 0';
        if (box === BL) c.style.transform = 'scale(' + BE[2] / BL[2] + ',' + BE[3] / BL[3] + ')';
        pill.appendChild(c); return c;
      }
      layers.listen = LISTEN.map(function (src) { return lay(crop(src, BL, S), BL); });
      layers.est = EST.map(function (src) { return lay(crop(src, BE, S), BE); });
      layers.logged = lay(crop(LOGGED, BE, S), BE);
      layers.plus = lay(crop(A + 'today-after-730.png', BP, S), BP);        // with its glass rim, at rest
      layers.glyph = lay(crop(A + 'today-after-730.png', BG, S), BG);       // the + alone, as the bar opens or folds
      layers.glyph.style.borderRadius = '0';
      host.appendChild(pill);
      // the finger holds the + (the mic, once open)
      tip = tipEl(host, 50);
      geo.tipX = geo.right - (BE[0] + BE[2] - 1173) * S;   // the +'s centre, 89 px in from the bar's end
      // what's said
      bubble = document.createElement('div'); bubble.className = 'say md-say';
      bubble.style.left = geo.cx - 360 + 56 + 'px'; bubble.style.top = '417px';
      bubble.innerHTML = WORDS.map(function (w, i) { return '<span>' + w[0] + '</span>' + (i < WORDS.length - 1 ? ' ' : ''); }).join('');
      host.appendChild(bubble);
      words = Array.prototype.slice.call(bubble.querySelectorAll('span'));
    }

    function seek(tv) {
      var t = (tv + OFFSET) % T.end;
      // Today's totals: 1,275 / 80 until logged, then 1,755 / 106. They go back for the next take only
      // while the screen is dimmed across the loop, so they're never seen going down.
      var kk = inOut(prog(t, T.count[0], T.count[1]));
      setTotals(tots, 1275 + 480 * kk, 80 + 26 * kk);
      veil.style.opacity = Math.max(inOut(prog(t, T.dip[0], T.dip[1])), 1 - inOut(prog(t, 0.05, 0.30)));

      // The bar: opens out of the + on touch, folds back into it after the banner
      var open = spring(t - T.down, 0.34, 0.82), fold = spring(t - T.fold, 0.3, 0.9);
      var wide = clamp(open - fold);   // the spring's overshoot is left out: the frames are fixed at the bar's width
      var w = mix(BE[3], BE[2], wide) * S;   // round at rest: as wide as the bar is tall
      pill.style.width = w + 'px'; pill.style.left = geo.right - w + 'px';
      // the glass swells while held and settles when let go
      var held = prog(t, T.down, T.down + 0.2) * (1 - spring(t - T.up, 0.3, 0.9));
      pill.style.transform = 'scale(' + mix(1, BL[2] / BE[2], held) + ')';
      // what's in it: the + until it opens, the frames while open, the + again as it folds
      var content = Math.min(prog(t, T.down + 0.05, T.down + 0.22), 1 - prog(t, T.fold, T.fold + 0.12));
      layers.glyph.style.opacity = 1 - content;
      layers.plus.style.opacity = (1 - content) * (1 - clamp(wide * 300));  // the rim only while it is a circle
      var phase = t < T.est[0] ? 'listen' : t < T.logged ? 'est' : 'logged';
      var n = Math.floor(t * FPS);
      function show(c, on) { c.style.display = on && content > 0 ? 'block' : 'none'; c.style.opacity = content; }
      layers.listen.forEach(function (c, i) { show(c, phase === 'listen' && i === n % LISTEN.length); });
      var e = Math.floor((t - T.est[0]) * FPS), ei = e < 1 ? 0 : 1 + (e - 1) % 2;
      layers.est.forEach(function (c, i) { show(c, phase === 'est' && i === ei); });
      show(layers.logged, phase === 'logged');

      // The bubble pops in with the first word and grows as the words are said; it goes as the bar folds
      var pop = out(prog(t, WORDS[0][1], WORDS[0][1] + 0.16));
      var leave = inOut(prog(t, T.fold, T.fold + 0.3));
      bubble.style.display = pop > 0 && leave < 1 ? 'block' : 'none';
      bubble.style.opacity = pop * (1 - leave);
      bubble.style.transform = 'scale(' + mix(0.85, 1, pop) * mix(1, 0.94, leave) + ')';
      words.forEach(function (wd, i) { wd.style.display = t >= WORDS[i][1] ? 'inline' : 'none'; });

      // The finger: lands on the +, holds while Listening, lets go for Estimating
      var alpha = Math.min(prog(t, T.down - 0.12, T.down), 1 - prog(t, T.up, T.up + 0.18));
      drawTip(tip, geo.tipX, geo.y, t < T.up + 0.18 ? alpha : 0, 0);
    }
    return { mount: mount, seek: seek, duration: T.end, T: T };
  })();

  window.MacroAnim = { drag: drag, voice: voice };
})();
