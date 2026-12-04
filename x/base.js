// Callouts: <div class="crop" data-src="../app-store/assets/screens/x.png" data-box="x y w h" data-s="0.5" data-r="92">
// crops the box (in the capture's native 1320 x 2868 pixels) and shows it at scale data-s.
// Posts render at 2x, so keep data-s at 0.75 or below to stay sharp. data-r is the corner radius in
// native pixels (999 = pill). Position with left/top.
// Or lift it out of a phone on the page: data-over="<id of the .device>" and data-lift="1.25" centre it on
// its own spot in that phone's screen at 1.25x the size shown there (data-dx / data-dy nudge it).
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
    el.dataset.scale = s.toFixed(3);
  });
})();
