/* Depth-based parallax for the lab hero, Dec 3 2026 (Ginko, preview only).
   The scene is a doorway view: far decor moves least, mid creatures
   more, the guide and foreground most, so the room breathes as you
   scroll and as your pointer moves across it. It uses the CSS
   `translate` property (not `transform`), so it never fights the
   creatures' own transform animations or their transform attributes.
   Listen on the whole hero section, not the scene div: the hero copy
   overlay sits on top of the scene and swallows pointer events over
   most of the hero, so a listener on the scene alone almost never
   fires. Amplitudes are deliberately visible now (±22px pointer,
   ±22px scroll, ±5px idle breathe) — the earlier ±10px / ±2px pass
   was sub-pixel on the far layers and read as no movement at all.
   Fully still under prefers-reduced-motion, and with no JS the
   scene is simply static. */
(function () {
  var hero = document.querySelector('.hero-lab');
  if (!hero) return;
  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  var layers = Array.prototype.slice.call(
    document.querySelectorAll('.hero-lab__art .lab-depth')
  ).map(function (el) {
    return { el: el, depth: parseFloat(el.getAttribute('data-depth')) || 0.5 };
  });
  if (!layers.length) return;

  var pointer = { x: 0, y: 0 };
  var target = { x: 0, y: 0 };
  var current = { x: 0, y: 0 };
  var start = Date.now();

  function onScroll() {
    var rect = hero.getBoundingClientRect();
    var vh = window.innerHeight || 1;
    /* -1 when the hero is a screen above the viewport centre,
       +1 when a screen below; 0 when centred. */
    var progress = (rect.top + rect.height / 2 - vh / 2) / vh;
    if (progress > 1) progress = 1;
    if (progress < -1) progress = -1;
    target.y = progress * 22;
  }

  hero.addEventListener('pointermove', function (e) {
    var rect = hero.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    pointer.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  });
  hero.addEventListener('pointerleave', function () {
    pointer.x = 0;
    pointer.y = 0;
  });

  var raf = window.requestAnimationFrame || function (fn) { setTimeout(fn, 16); };
  function tick() {
    target.x = pointer.x * 22;
    /* A slow breathing drift, ±5px over ~8s, so the room feels alive
       even when the pointer is still. */
    var breathe = Math.sin((Date.now() - start) / 1300) * 5;
    current.x += (target.x - current.x) * 0.06;
    current.y += (target.y - current.y) * 0.06;
    for (var i = 0; i < layers.length; i++) {
      var layer = layers[i];
      var x = current.x * layer.depth;
      var y = (current.y + breathe) * layer.depth;
      layer.el.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
    }
    raf(tick);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  raf(tick);
})();
