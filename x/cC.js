// Builds the 2160 x 900 panorama into #pano; each card's HTML offsets #pano to show its slice.
// Load before base.js (base.js sizes the .crop callouts).
(function () {
  var A = '../app-store/assets/';
  var tick = '<i><svg viewBox="0 0 12 12" fill="none"><path d="M2.5 6.2l2.3 2.3 4.7-5" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg></i>';
  var chev = function (c) { return '<svg class="chev" viewBox="0 0 24 24" fill="none"><path d="M5 15l7-7 7 7" stroke="' + c + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };
  var html = [
    // ---------- Fills: one level across the strip ----------
    '<div class="fill g" style="left:0; width:360px; top:var(--lvl1)"></div>',
    '<div class="fill b" style="left:360px; width:1080px; top:var(--lvl)"></div>',
    '<div class="fill n" style="left:1440px; width:720px; top:var(--lvl)"></div>',

    // ---------- Card 1: two drags ----------
    '<div class="top" style="left:60px"><img src="' + A + 'icons/AppIcon-1024.png" alt=""><span class="name">Macro</span></div>',
    '<div class="hl" style="left:56px">Two drags.<br><span class="m">You’re done.</span></div>',
    // calories column (x 0-360), fill edge at --lvl1
    '<div class="tip" style="left:180px; top:var(--lvl1)"></div>',
    '<div style="position:absolute; left:180px; top:calc(var(--lvl1) - 98px)">' + chev('rgba(10,10,10,.45)') + '</div>',
    '<div class="lab" style="left:0; width:360px; top:594px; color:var(--green)">Calories</div>',
    '<div class="crop flat" data-src="' + A + 'screens/entry-calories-mid.png" data-box="330 1236 660 360" data-s="0.4" style="left:48px; top:646px"></div>',
    '<div class="unit" style="left:0; width:360px; top:788px">kcal</div>',
    // protein column (x 360-720), fill edge at --lvl
    '<div class="tip" style="left:540px; top:var(--lvl)"></div>',
    '<div style="position:absolute; left:540px; top:calc(var(--lvl) - 98px)">' + chev('rgba(10,10,10,.45)') + '</div>',
    '<div class="lab" style="left:360px; width:360px; top:594px; color:var(--blue)">Protein</div>',
    '<div class="crop flat" data-src="assets/entry-protein-74.png" data-box="400 1236 520 360" data-s="0.4" style="left:436px; top:646px"></div>',
    '<div class="unit" style="left:360px; width:360px; top:788px">grams</div>',

    // ---------- Card 2: voice ----------
    '<div class="top" style="left:776px"><span class="eye" style="color:var(--blue)">Voice · needs iOS&nbsp;26</span></div>',
    '<div class="hl" style="left:776px">Or just say<br><span class="m">what you ate.</span></div>',
    '<div class="say" style="right:calc(2160px - 1384px); top:500px">Egg on toast<br>and a flat white</div>',
    '<div class="crop" data-src="' + A + 'screens/voice-logged.png" data-box="62 2534 1196 169" data-s="0.5" data-r="999" style="left:781px; top:724px"></div>',

    // ---------- Card 3: privacy ----------
    '<div class="top" style="left:1496px"><span class="eye" style="color:var(--muted)">Privacy</span></div>',
    '<div class="hl" style="left:1496px">Your food is<br><span class="m">your business.</span></div>',
    '<div class="rows" style="left:1496px; top:500px">',
    '<div>' + tick + 'No account</div><div>' + tick + 'No ads</div><div>' + tick + 'Never sent to me</div></div>',
    '<div class="soon" style="left:1496px; top:752px"><img src="' + A + 'icons/AppIcon-1024.png" alt=""><span>Coming soon<br>to the App Store</span></div>'
  ].join('');
  var pano = document.getElementById('pano');
  pano.innerHTML = html;
  pano.style.left = (-720 * (parseInt(pano.dataset.card, 10) - 1)) + 'px';
})();
