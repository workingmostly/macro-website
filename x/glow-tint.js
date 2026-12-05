// The background glows' colour following the screen, for the launch videos (ig-2/live-2: green for
// the calorie step, blue for protein; ig-5/live-5: green or amber for the day that has just landed).
//   GlowTint.attach(Anim, { start: ['green', 'green'], steps: [{ at: 1.5, len: 0.4, to: ['blue', 'blue'] }, ...] })
// Wraps anim.seek. Each glow ('#stage .blob', in page order) starts at its colour in `start` and eases
// to each step's colour from `at` over `len` seconds, so a loop whose last step goes back to `start`
// closes. Sets the glow's --c (base.css draws the glow from it); ig-drift.js moves and breathes the
// same glows, and the two don't touch each other's properties.
(function () {
  // The page's colours, each with the strength it shows at, so a green, a blue and an amber glow read
  // about as strong as each other (blue is darker, amber brighter).
  var C = { green: [52, 199, 89, 1], blue: [0, 122, 255, 0.78], amber: [255, 149, 0, 0.72] };
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function mix(a, b, p) { return a.map(function (v, i) { return v + (b[i] - v) * p; }); }

  function attach(anim, o) {
    var els = Array.prototype.slice.call(document.querySelectorAll(o.selector || '#stage .blob'));
    var inner = anim.seek;
    anim.seek = function (t) {
      inner.apply(anim, arguments);
      els.forEach(function (el, i) {
        var c = C[o.start[i]];
        o.steps.forEach(function (s) { if (t > s.at) c = mix(c, C[s.to[i]], ease((t - s.at) / s.len)); });
        el.style.setProperty('--c', 'rgba(' + c.slice(0, 3).map(Math.round).join(',') + ',' + c[3].toFixed(3) + ')');
      });
    };
    return anim;
  }
  window.GlowTint = { attach: attach };
})();
