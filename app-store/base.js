// Shared helpers for every slide.
//
// 1. Callouts: <div class="crop" data-src="assets/..png" data-box="x y w h" data-s="1.2" data-r="92">
//    crops the box (in the capture's native 1320 x 2868 pixels) out of the capture and shows it
//    at scale data-s. data-r is the corner radius in native pixels (999 = pill). Position with left/top.
//
//    Or lift it straight out of a phone on the slide: data-over="<id of the .device>" and
//    data-lift="1.25" place the callout centred on the very spot it occupies in that phone's screen,
//    at 1.25x the size it is shown there (data-dx / data-dy nudge it, in canvas pixels).
//
// 2. Size: ?size=63 renders the same 1320 x 2868 design into a 1206 x 2622 page (6.3" displays).
(function () {
  var stage = document.getElementById('stage');
  var origin = stage.getBoundingClientRect();

  document.querySelectorAll('.crop').forEach(function (el) {
    var b = el.dataset.box.trim().split(/\s+/).map(Number);
    var r = parseFloat(el.dataset.r || '0');
    var s = parseFloat(el.dataset.s || '1');
    var over = el.dataset.over && document.querySelector('#' + el.dataset.over + ' .scr');
    if (over) {
      var rect = over.getBoundingClientRect();
      var sc = rect.width / 1320;
      s = sc * parseFloat(el.dataset.lift || '1');
      var cx = rect.left - origin.left + (b[0] + b[2] / 2) * sc + parseFloat(el.dataset.dx || '0');
      var cy = rect.top - origin.top + (b[1] + b[3] / 2) * sc + parseFloat(el.dataset.dy || '0');
      el.style.left = cx - b[2] * s / 2 + 'px';
      el.style.top = cy - b[3] * s / 2 + 'px';
    }
    el.style.width = b[2] * s + 'px';
    el.style.height = b[3] * s + 'px';
    el.style.borderRadius = r >= 999 ? '999px' : r * s + 'px';
    el.style.backgroundImage = 'url("' + el.dataset.src + '")';
    el.style.backgroundSize = 1320 * s + 'px auto';
    el.style.backgroundPosition = (-b[0] * s) + 'px ' + (-b[1] * s) + 'px';
    el.dataset.scale = s.toFixed(3);   // for checking: keep it at 1.5 or below
  });

  var size = new URLSearchParams(location.search).get('size');
  if (size === '63') {
    var W = 1206, H = 2622;
    document.documentElement.style.width = document.body.style.width = W + 'px';
    document.documentElement.style.height = document.body.style.height = H + 'px';
    // CSS zoom rather than a transform: a scaled layer left stray unclipped tiles in headless
    // Chrome. Scaled by height, so the design reaches the very bottom (by width it left a 2px
    // white line there); the under-1px it overshoots on the right is clipped.
    stage.style.zoom = H / 2868;
  }
})();
