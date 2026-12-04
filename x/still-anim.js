// Animates the launch post's cards (video-1.html: still-1 plus this; video-2.html: its own layout).
// Nothing pops out of the layout: everything happens on the phone's screen, as the app does it.
// frames.mjs drives window.Anim.seek(t).
//
// Card 1 rebuilds the entry screen in the captures' native 1320 x 2868 px so it can move: the
// status bar and step bars are the real captures (entry-calories-580 / entry-protein-42); the fill and
// the readout are typeset as InputView sets them. The emoji step (entry-emoji.png) and Today (today-dinner-580.png) are captures. The drag is geared as in DragScale with
// DragPrecision.choosing, so the finger travels less than the fill and the two meet at 580 (and 42).
// Card 2 plays a voice log at the bottom of Today: hold the +, it opens into the Listening bar (the
// real frames h01-h07), the words fill the bubble, Estimating (h10), the logged banner, and the meal in
// Dinner. today-*-voice(-bare) and voice-logged-dinner are captures of the app logging the sentence
// (with and without the tabs and +); the bar frames are the same in any scroll position.
(function () {
  var A = 'assets/', S = '../app-store/assets/';
  var H = 2868;
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function prog(t, a, b) { return clamp((t - a) / (b - a)); }
  function inOut(x) { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function out(x) { x = clamp(x); return 1 - Math.pow(1 - x, 3); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function fmt(n) { return Math.round(n).toLocaleString('en-GB'); }

  var css = [
    '.sa-app { position:absolute; left:0; top:0; width:1320px; height:' + H + 'px; transform-origin:0 0; overflow:hidden; background:#fff;',
    '  font-family:-apple-system, "SF Pro Text", system-ui, sans-serif; -webkit-font-smoothing:antialiased; }',
    '.sa-app img { position:absolute; left:0; top:0; width:1320px; height:' + H + 'px; display:block; }',
    '.sa-fill { position:absolute; left:0; right:0; bottom:0; }',
    '.sa-band { position:absolute; left:0; top:0; width:1320px; height:300px; overflow:hidden; }',
    '.sa-ro { position:absolute; left:0; top:1130px; width:1320px; text-align:center; }',
    '.sa-cap { font-size:39px; font-weight:600; letter-spacing:5.8px; text-indent:5.8px; position:relative; left:-2px; line-height:48px; }',
    '.sa-num { font-size:384px; font-weight:100; letter-spacing:-20.5px; text-indent:-20.5px; position:relative; left:8px; line-height:460px; color:#000; font-variant-numeric:tabular-nums; }',
    '.sa-unit { margin-top:35px; font-size:52px; line-height:61px; color:#8a8a8e; }',
    '.sa-mask { position:absolute; background:#fff; }',
    '.sa-tot { position:absolute; display:flex; align-items:baseline; gap:14px; white-space:nowrap; font-variant-numeric:tabular-nums; }',
    '.sa-tot b { font-size:66px; font-weight:600; color:#000; letter-spacing:0.2px; }',
    '.sa-tot span { font-size:46.5px; color:#8a8a8e; }',
    '.sa-bar { position:absolute; height:12px; border-radius:6px; background:#e3e3e5; overflow:hidden; }',
    '.sa-bar i { position:absolute; left:0; top:0; bottom:0; border-radius:6px; }'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // The phone's screen as a native-pixel layer
  function layer(scr, html) {
    var app = document.createElement('div'); app.className = 'sa-app'; app.innerHTML = html;
    scr.insertBefore(app, scr.firstChild);
    app.style.transform = 'scale(' + scr.clientWidth / 1320 + ')';
    var el = {}; app.querySelectorAll('[data-e]').forEach(function (n) { el[n.dataset.e] = n; });
    return el;
  }

  // ---------- DragScale (Macro/Support/DragScale.swift) and DragPrecision.choosing ----------
  function Scale(base, growth, max, step) {
    this.b = base; this.g = growth; this.m = max; this.step = step;
    this.ceil = Math.max(0, max - base) / growth;
  }
  Scale.prototype.grow = function (v) { return Math.log1p(this.g * v / this.b) / this.g; };
  Scale.prototype.pos = function (v) { return v <= this.ceil ? this.grow(v) : this.grow(this.ceil) + (v - this.ceil) / this.m; };
  Scale.prototype.val = function (p) { var cp = this.grow(this.ceil); return p <= cp ? this.b / this.g * Math.expm1(this.g * p) : this.ceil + (p - cp) * this.m; };
  function travel(d) { return d <= 40 ? 0.5 * d + 0.5 * d * d / 80 : 30 + (d - 40); }
  function untravel(t) { return t <= 30 ? -40 + Math.sqrt(1600 + 160 * t) : t + 10; }
  Scale.prototype.at = function (start, d) {         // the value after dragging d pt up, snapped as the app snaps it
    var raw = this.val(this.pos(start) + travel(d));
    return Math.abs(raw - start) < this.step / 2 ? start : Math.round(raw / this.step) * this.step;
  };
  Scale.prototype.dragFor = function (start, v) { return untravel(this.pos(v) - this.pos(start)); };

  // =====================================================================================
  // Card 1: a whole meal, as the app logs it. It opens mid-drag: calories 500 -> 580, tap; protein
  // 35 -> 50 (its line clear of the number, as 580's is), tap; the food emoji (the app's own suggestion for this meal, a burrito), tap; and it ends
  // on the Log page (Today) with this dinner in its totals. Each screen comes in with a cut.
  // =====================================================================================
  var drag = (function () {
    var C = {
      cal: { max: 800, start: 500, end: 580, scale: new Scale(0.6, 0.0025, 3, 10), accent: '#34c759', tint: '#e3f7e8', line: 3,
        cap: 'CALORIES', unit: 'Kcal' },
      pro: { max: 80, start: 35, end: 50, scale: new Scale(0.07, 0.0028, 0.3, 1), accent: '#0088ff', tint: '#dbeeff', line: 4,
        cap: 'PROTEIN', unit: 'Grams' }
    };
    // The finger ends on the fill's edge (as in the still), having travelled what the app's gearing needs (3 px a pt)
    for (var f in C) { var c = C[f]; c.yEnd = H * (1 - c.end / c.max); c.d = c.scale.dragFor(c.start, c.end); c.yLand = c.yEnd + 3 * c.d; }
    var T = {
      cal: { land: -1, drag: [-0.60, 1.00], lift: 1.35 },  // already dragging on the first frame
      pro: { land: 2.40, drag: [2.55, 3.60], lift: 3.90 },
      taps: [1.95, 4.45, 5.65],                    // confirm calories, protein, the emoji (each screen changes as the finger lifts)
      end: 8.40                                    // ends on the Log page
    };
    var CUT = 0.15;
    var el, px, tip, trail, arrow, dragEl;

    function mount(scr) {
      el = layer(scr, [
        '<div data-e="entry" style="position:absolute; inset:0; background:#fff">',
        '<div class="sa-fill" data-e="fill"></div>',
        '<div class="sa-band"><img data-e="band" src="' + A + 'entry-calories-580.png" alt=""><img data-e="band2" src="' + A + 'entry-protein-42.png" alt="" style="display:none"></div>',
        '<div class="sa-ro"><div class="sa-cap" data-e="cap"></div><div class="sa-num" data-e="num"></div><div class="sa-unit" data-e="unit"></div></div>',
        '</div>',
        '<img data-e="emoji" src="' + A + 'entry-emoji.png" alt="" style="display:none">',
        // the Log page with this dinner in: where the app goes after the last step (a real capture: the demo
        // day, its lunch a salad so it isn't another burrito, plus this 580 / 50 dinner)
        '<img data-e="today" src="' + A + 'today-dinner-580.png" alt="" style="display:none">',
      ].join(''));
      var old = scr.querySelector(':scope > img'); if (old) old.style.display = 'none';
      px = scr.clientWidth / 1320;
      dragEl = scr.querySelector('.drag'); tip = dragEl.querySelector('.tip'); trail = dragEl.querySelector('.trail'); arrow = dragEl.querySelector('.arrow');
    }

    function seek(tv) {
      var t = Math.min(tv, T.end);
      var step = t < T.taps[0] + CUT ? 'cal' : t < T.taps[1] + CUT ? 'pro' : t < T.taps[2] + CUT ? 'emoji' : 'today';
      el.entry.style.display = step === 'cal' || step === 'pro' ? 'block' : 'none';
      el.emoji.style.display = step === 'emoji' ? 'block' : 'none';
      el.today.style.display = step === 'today' ? 'block' : 'none';
      var f = step === 'cal' ? 'cal' : 'pro', c = C[f], tt = T[f];
      var k = inOut(prog(t, tt.drag[0], tt.drag[1]));
      var v = c.scale.at(c.start, c.d * k);
      el.fill.style.top = H * (1 - v / c.max) + 'px';
      el.fill.style.background = c.tint;
      el.fill.style.boxShadow = 'inset 0 ' + c.line + 'px 0 ' + c.accent;
      el.band.style.display = f === 'cal' ? 'block' : 'none';
      el.band2.style.display = f === 'pro' ? 'block' : 'none';
      el.cap.textContent = c.cap; el.cap.style.color = c.accent;
      el.num.textContent = fmt(v); el.unit.textContent = c.unit;

      // The fingertip: lands, drags (its trail grows behind it), lifts; and the taps between steps
      var dragging = step === 'cal' || step === 'pro';
      var y = mix(c.yLand, c.yEnd, k), a = dragging ? Math.min(prog(t, tt.land - 0.15, tt.land), 1 - prog(t, tt.lift, tt.lift + 0.2)) : 0;
      var press = 1, show = a > 0, tapping = false;
      T.taps.forEach(function (at) {
        if (show || t < at - 0.4 || t > at + CUT) return;
        tapping = true; y = 1300;
        // fades in as it comes to tap; gone by the cut, so it never sits on the next screen
        a = Math.min(prog(t, at - 0.35, at - 0.1), 1 - prog(t, at, at + CUT));
        press = 1 - 0.2 * Math.sin(Math.PI * prog(t, at - 0.1, at + 0.1)); show = a > 0;
      });
      dragEl.style.display = show ? 'block' : 'none';
      if (!show) return;
      dragEl.style.top = y * px + 'px';
      tip.style.opacity = a; tip.style.transform = 'scale(' + press * (0.94 + 0.06 * a) + ')';
      var fpx = tip.offsetWidth;   // the fingertip's diameter
      // the trail grows with the drag to the still's length (it fades out, so it can run past where the finger landed)
      trail.style.display = !tapping && k > 0 ? 'block' : 'none';
      trail.style.height = mix(fpx * 0.36, fpx * 4.2, k) + 'px';
      trail.style.opacity = a;
      arrow.style.opacity = tapping ? 0 : a * prog(t, tt.drag[0], tt.drag[0] + 0.25);
    }
    return { mount: mount, seek: seek, duration: T.end, T: T, C: C };
  })();

  // =====================================================================================
  // Card 2: talking, where it happens: the bottom of Today, scrolled down so Dinner is clear of the
  // tab bar. The fingertip presses and holds the blue +, which opens straight into the voice bar
  // (Listening, the real waveform frames) as the tabs fade; the words fill the bubble; it lets go, the
  // bar estimates, says what it logged for 2.2 s (as the app does) and folds back into the +, the
  // meal now in Dinner. Every screen is a capture of the app doing this (the sentence run through its
  // own estimator); only the bar's shape changing is drawn, as a clip of those captures.
  // =====================================================================================
  var voice = (function () {
    var V = A + 'voice/';
    var LISTEN = [5, 1, 3, 6, 2, 4, 7, 3, 6, 1, 4].map(function (n) { return V + 'h0' + n + '.png'; });
    var WORDS = [1.10, 1.24, 1.44, 1.68, 1.82, 2.30];   // "A big bowl of spaghetti bolognese", as it's said
    var T = {
      press: 0.45,              // the fingertip touches the +: the bar opens at once (opensOnTouch)
      open: [0.45, 0.80],       // ~ the app's spring
      hold: 0.65,               // the hold registers (0.2 s): "Slide up to cancel"
      speak: 2.85,              // done talking: the waveform settles
      lift: 3.15,               // lets go: Estimating
      logged: [4.10, 4.35],     // the bar says what it logged ...
      fold: [6.55, 6.90],       // ... for 2.2 s, then folds back into the +
      end: 8.60
    };
    // In capture pixels: the + (today-*.png), the Listening bar (h0N), Estimating (h10), the logged banner
    var PLUS = [1084, 2530, 1260, 2704], BAR = [40, 2531, 1280, 2706], EST = [64, 2531, 1268, 2706], LOG = [60, 2530, 1260, 2704];
    var HINT = [795, 2410, 1274, 2502];   // "Slide up to cancel", above the bar in h05
    var el, frames = [], bubble, words, px, dragEl, tip;

    function pill(r) {   // a clip-path that shows only the rounded rect r = [left, top, right, bottom]
      return 'inset(' + r[1] + 'px ' + (1320 - r[2]) + 'px ' + (H - r[3]) + 'px ' + r[0] + 'px round ' + (r[3] - r[1]) / 2 + 'px)';
    }
    function lerp(r, q, k) { return r.map(function (v, i) { return mix(v, q[i], k); }); }
    function fit(node, from, r) {   // lays a capture's bar (at `from`) exactly over the bar's shape now, r
      var sx = (r[2] - r[0]) / (from[2] - from[0]), sy = (r[3] - r[1]) / (from[3] - from[1]);
      node.style.transformOrigin = from[0] + 'px ' + from[1] + 'px';
      node.style.transform = 'translate(' + (r[0] - from[0]) + 'px,' + (r[1] - from[1]) + 'px) scale(' + sx + ',' + sy + ')';
    }

    function mount(scr, stage) {
      var full = 'position:absolute; inset:0';
      // A page can log a different sentence: data-after, data-after-bare and data-logged on #stage name
      // its captures (in assets/), data-words the time each word of the bubble is said.
      var d = stage.dataset, AFTER = d.after || 'today-after-voice.png', LOGGED = d.logged || 'voice-logged-dinner.png';
      if (d.words) WORDS = d.words.split(',').map(Number);
      el = layer(scr, [
        '<img src="' + A + 'today-before-voice.png" alt="">',
        // the tabs and + fade as the bar opens (the same screen without them), and after: the meal is in
        '<img data-e="after" src="' + A + AFTER + '" alt="" style="opacity:0">',
        '<img data-e="bare" src="' + A + 'today-before-voice-bare.png" alt="" style="opacity:0">',
        '<img data-e="bare2" src="' + A + (d.afterBare || 'today-after-voice-bare.png') + '" alt="" style="opacity:0">',
        '<img data-e="hint" src="' + V + 'h05.png" alt="" style="opacity:0; clip-path:' + pill(HINT) + '">',
        '<div data-e="bar" style="' + full + '; display:none">',
        '<div data-e="lis" style="' + full + '"><img src="' + V + 'h05.png" alt="">',
        '<div data-e="wave" style="' + full + '; clip-path:inset(2531px 199px 162px 360px)"></div></div>',
        '<img data-e="est" src="' + V + 'h10.png" alt="" style="opacity:0">',
        '<img data-e="log" src="' + A + LOGGED + '" alt="" style="opacity:0">',
        // folding: the label goes, the bar is plain blue with the + it's becoming
        '<div data-e="plain" style="' + full + '; background:rgb(0,136,254); opacity:0"></div>',
        '<img data-e="plus" src="' + A + AFTER + '" alt="" style="opacity:0; clip-path:' + pill(PLUS) + '">',
        '</div>'
      ].join(''));
      LISTEN.forEach(function (src) {   // the waveform frames: only the strip between the label and the mic changes
        var im = document.createElement('img'); im.src = src; im.alt = ''; im.style.opacity = 0;
        el.wave.appendChild(im); frames.push(im);
      });
      px = scr.clientWidth / 1320;
      dragEl = scr.querySelector('.drag'); tip = dragEl.querySelector('.tip');
      bubble = stage.querySelector('.bubble');
      var txt = bubble.textContent.replace(/[“”]/g, '').split(/\s+/);
      bubble.innerHTML = txt.map(function (w, i) {
        return '<span>' + (i === 0 ? '“' : '') + w + (i === txt.length - 1 ? '”' : '') + '</span>';
      }).join(' ');
      words = Array.prototype.slice.call(bubble.querySelectorAll('span'));
    }

    function seek(tv) {
      var t = Math.min(tv, T.end);
      var ko = out(prog(t, T.open[0], T.open[1])), ke = inOut(prog(t, T.lift, T.lift + 0.2));
      var kl = inOut(prog(t, T.logged[0], T.logged[1])), kf = inOut(prog(t, T.fold[0] + 0.05, T.fold[1]));
      var r = t < T.open[1] ? lerp(PLUS, BAR, ko) : t < T.logged[0] ? lerp(BAR, EST, ke) : t < T.fold[0] ? lerp(EST, LOG, kl) : lerp(LOG, PLUS, kf);
      var open = t >= T.open[0] && t < T.fold[1];
      el.bar.style.display = open ? 'block' : 'none';
      el.bar.style.clipPath = pill(r);
      // what's inside the bar keeps to its shape: Listening -> Estimating -> logged, each laid over it
      if (t < T.open[1]) el.lis.style.transform = 'none'; else fit(el.lis, BAR, r);
      fit(el.est, EST, r); fit(el.log, LOG, r);
      el.est.style.opacity = prog(t, T.lift + 0.06, T.lift + 0.18);
      // a cut, not a dissolve: a dissolve of the two bars reads as doubled text for a few frames
      el.log.style.opacity = t >= T.logged[0] + 0.1 ? 1 : 0;
      el.plain.style.opacity = prog(t, T.fold[0], T.fold[0] + 0.1);
      el.plus.style.opacity = prog(t, T.fold[0] + 0.02, T.fold[0] + 0.12);

      // Under the bar: the tabs fade out as it opens and back in as it folds; the meal lands as it's logged
      var bare = prog(t, T.open[0], T.open[0] + 0.15) * (1 - prog(t, T.fold[0], T.fold[0] + 0.15));
      var landed = t >= T.logged[0] + 0.16 ? 1 : 0;   // the meal cuts in, as above (no ghost Add row)
      el.bare.style.opacity = t < T.fold[0] ? bare : 0;   // the meal is in from here on: never the empty Dinner again
      el.bare2.style.opacity = bare * landed;
      el.after.style.opacity = t >= T.fold[0] ? 1 : 0;
      el.hint.style.opacity = prog(t, T.hold, T.hold + 0.15) * (1 - prog(t, T.lift, T.lift + 0.12));

      // The waveform: quiet until the first word, moving while the words come, settling as they stop
      var talk = t - (WORDS[0] - 0.1), wave = 1 - prog(t, T.speak - 0.1, T.speak + 0.15);
      var fr = talk > 0 ? talk * 6 : 0, n = Math.floor(fr), m = n + 1, kq = fr - n; kq = kq * kq * (3 - 2 * kq);
      var first = fr < 1;   // the very first frame fades in over the bar's own quiet one
      n = n % (frames.length - 1) + 1; m = m % (frames.length - 1) + 1;
      frames.forEach(function (d, i) {
        var o = talk <= 0 ? 0 : i === m ? kq : i === n ? (first ? 0 : 1) : 0;
        d.style.opacity = o * wave; d.style.zIndex = i === m ? 2 : 1;
      });

      // The words, as they're said; the bubble comes with the first
      bubble.style.opacity = out(prog(t, WORDS[0] - 0.08, WORDS[0] + 0.12));
      words.forEach(function (w, i) { w.style.opacity = out(prog(t, WORDS[i], WORDS[i] + 0.12)); });

      // The fingertip: comes to the +, touches, holds while talking, lets go
      var a = Math.min(prog(t, T.press - 0.3, T.press - 0.05), 1 - prog(t, T.lift, T.lift + 0.2));
      dragEl.style.display = a > 0 ? 'block' : 'none';
      if (a <= 0) return;
      var press = 1 - 0.1 * out(prog(t, T.press - 0.08, T.press + 0.1)) + 0.1 * prog(t, T.lift - 0.05, T.lift + 0.1);
      dragEl.style.left = 1172 * px + 'px'; dragEl.style.top = 2617 * px + 'px';
      tip.style.opacity = a; tip.style.transform = 'scale(' + press * (0.94 + 0.06 * a) + ')';
    }
    return { mount: mount, seek: seek, duration: T.end, T: T };
  })();

  window.StillAnim = { drag: drag, voice: voice };
})();
