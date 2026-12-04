// Builds the 2160 x 900 panorama into #pano; each post-N.html offsets #pano to show its slice.
// Load before base.js. Styles in post.css. The phones on cards 1 and 2 are played by phone-anim.js.
(function () {
  var A = '../app-store/assets/';
  var tick = '<i><svg viewBox="0 0 12 12" fill="none"><path d="M2.5 6.2l2.3 2.3 4.7-5" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg></i>';
  // the same phone on cards 1 and 2: centred, running off the bottom edge
  var phone = function (id, cardX) {
    return '<div class="device run" id="' + id + '" style="--w:var(--phw); left:calc(' + (cardX + 360) + 'px - var(--phw) / 2); top:var(--pht); height:calc(900px - var(--pht))">' +
      '<div class="scr"><div class="island"></div></div></div>';
  };
  var html = [
    // ---------- One colour field per card, no lines ----------
    '<div class="bg c1"></div><div class="bg c2"></div><div class="bg c3"></div>',

    // ---------- Card 1: two drags ----------
    '<div class="top" style="left:56px"><img src="' + A + 'icons/AppIcon-1024.png" alt=""><span class="name">Macro</span></div>',
    '<div class="hl" style="left:56px">Two drags.<br><span class="m">You’re done.</span></div>',
    phone('ph1', 0),

    // ---------- Card 2: voice. The bubble and the lifted voice bar are added by phone-anim.js ----------
    '<div class="top" style="left:776px"><span class="eye" style="color:var(--blue)">Voice · needs iOS&nbsp;26</span></div>',
    '<div class="hl" style="left:776px">Or just say<br><span class="m">what you ate.</span></div>',
    phone('ph2', 720),

    // ---------- Card 3: privacy ----------
    '<div class="top" style="left:1496px"><span class="eye" style="color:var(--green)">Privacy</span></div>',
    '<div class="hl night" style="left:1496px">Your food is<br><span class="m">your business.</span></div>',
    '<div class="rows" style="left:1496px; top:var(--rows)">',
    '<div>' + tick + 'No account</div><div>' + tick + 'No ads</div><div>' + tick + 'Nothing sent to me</div></div>',
    '<div class="soon" style="left:1496px; top:var(--soon)"><div class="lock"><img src="' + A + 'icons/AppIcon-1024.png" alt=""><span class="name">Macro</span></div>',
    '<div class="where">Coming soon to the App Store</div></div>'
  ].join('');
  var pano = document.getElementById('pano');
  pano.innerHTML = html;
  pano.style.left = (-720 * (parseInt(pano.dataset.card, 10) - 1)) + 'px';
  var bg = new URLSearchParams(location.search).get('bg');
  if (bg) pano.classList.add('bg-' + bg);
})();
