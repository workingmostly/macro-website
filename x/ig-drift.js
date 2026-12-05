// The background glows' slow drift on the Instagram videos (ig-*.html). Each glow travels a small
// closed loop, a little out of step with the others, and breathes a touch in size and strength. Every
// path passes through where the glow sits in the page at t = 0 and is back there at t = period, so a
// still rendered at the start or the end is untouched, and the background closes each loop however
// the foreground ends.
//   IgDrift.attach(Anim, { amp: 1 })      wraps Anim.seek; period defaults to Anim.duration
// Options: selector ('#stage .blob'), amp (1 on the slides where a phone does things; 2 on the
// cover, where the glows are all of the motion), move (false: breathe in place, for a glow whose
// box ends at the page's edge, where moving it would show that edge), phase (to set one call's
// glows out of step with another's).
(function () {
  var R = 40, SIZE = 0.06, GLOW = 0.30;   // at amp 1: the loop's radius in px (so up to 2R from rest), size ±, strength ±

  function attach(anim, o) {
    o = o || {};
    var period = o.period || anim.duration, amp = o.amp == null ? 1 : o.amp, move = o.move !== false;
    var els = Array.prototype.slice.call(document.querySelectorAll(o.selector || '#stage .blob'));
    var rest = els.map(function (el) { return { transform: el.style.transform, opacity: el.style.opacity }; });
    var base = els.map(function (el) { return parseFloat(getComputedStyle(el).opacity); });
    var inner = anim.seek;

    anim.seek = function (t) {
      inner.apply(anim, arguments);
      var f = (((t % period) + period) % period) / period;
      var still = f < 1e-9 || f > 1 - 1e-9;
      els.forEach(function (el, i) {
        if (still) { el.style.transform = rest[i].transform; el.style.opacity = rest[i].opacity; return; }
        var u = 2 * Math.PI * f, p = (o.phase || 0) + 0.9 + 2.4 * i, d = i % 2 ? -1 : 1;   // neighbours turn opposite ways
        var x = move ? amp * R * (Math.cos(d * u + p) - Math.cos(p)) : 0;
        var y = move ? amp * R * 0.7 * (Math.sin(d * u + p) - Math.sin(p)) : 0;
        var q = p + 1.3, r = p + 2.6;
        var s = 1 + amp * SIZE * (Math.sin(u + q) - Math.sin(q)) / 2;
        // a glow already at full strength can't brighten, so it only dims and comes back
        var k = amp * GLOW, a = base[i] * (1 + k) <= 1 ? base[i] * (1 + k * (Math.sin(u + r) - Math.sin(r)) / 2)
                                                       : base[i] * (1 - k * (1 - Math.cos(u)) / 2);
        el.style.transform = (rest[i].transform ? rest[i].transform + ' ' : '') +
          'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) scale(' + s.toFixed(4) + ')';
        el.style.opacity = a.toFixed(4);
      });
    };
    return anim;
  }

  window.IgDrift = { attach: attach };
})();
