// Shared helpers for every slide.
//
// 1. Callouts: <div class="crop" data-src="assets/..png" data-box="x y w h" data-s="1.2" data-r="92">
//    crops the box (in the capture's native 1320 x 2868 pixels) out of the capture and shows it
//    at scale data-s. data-r is the corner radius in native pixels. Position with left/top.
//
// 2. Size: ?size=63 renders the same 1320 x 2868 design into a 1206 x 2622 page (6.3" displays).
(function () {
  document.querySelectorAll('.crop').forEach(function (el) {
    var b = el.dataset.box.trim().split(/\s+/).map(Number);
    var s = parseFloat(el.dataset.s || '1');
    var r = parseFloat(el.dataset.r || '0');
    var srcW = parseFloat(el.dataset.srcw || '1320');
    el.style.width = b[2] * s + 'px';
    el.style.height = b[3] * s + 'px';
    el.style.borderRadius = r >= 999 ? '999px' : r * s + 'px';
    el.style.backgroundImage = 'url("' + el.dataset.src + '")';
    el.style.backgroundSize = srcW * s + 'px auto';
    el.style.backgroundPosition = (-b[0] * s) + 'px ' + (-b[1] * s) + 'px';
  });

  var size = new URLSearchParams(location.search).get('size');
  if (size === '63') {
    var W = 1206, H = 2622;
    document.documentElement.style.width = document.body.style.width = W + 'px';
    document.documentElement.style.height = document.body.style.height = H + 'px';
    document.getElementById('stage').style.transform = 'scale(' + W / 1320 + ',' + H / 2868 + ')';
  }
})();
