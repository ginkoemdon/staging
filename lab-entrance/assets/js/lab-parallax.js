/* Depth-based parallax for the lab hero, Dec 3 2026 (Ginko, preview only).
   The scene is a doorway view: far decor moves least, mid creatures
   more, the guide and foreground most, so the room breathes as you
   scroll and as your pointer moves across it.

   HOW IT WORKS, and why it is built this way: an earlier pass drove
   the layers from a requestAnimationFrame loop. That works in a live
   browser, but it goes still whenever frames are throttled (a
   backgrounded tab, a screenshot harness that only produces a frame
   on capture), so a fresh check measured 0.00-0.07px of movement and
   the parallax read as missing. This version does NOT depend on the
   frame loop for pointer or scroll: the handlers write the target
   straight into CSS custom properties on the hero (--px / --py), and
   each layer's `translate` is computed from them in CSS with a
   compositor transition, so the shift glides to its new position
   even if the main thread only produces one frame afterwards.
   The slow ambient breathe is the only part left on the frame loop,
   and it is progressive enhancement: if it never runs, the room is
   simply still until you move the pointer or scroll.
   Layers use the CSS `translate` property (not `transform`), so the
   parallax never fights the creatures' own transform animations or
   their transform attributes. Fully still under
   prefers-reduced-motion, and with no JS the scene is simply static. */
(function () {
  var hero = document.querySelector('.hero-lab');
  if (!hero) return;
  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  var layers = Array.prototype.slice.call(
    document.querySelectorAll('.hero-lab__art .lab-depth')
  );
  if (!layers.length) return;
  /* Per-layer depth as a CSS variable, so the stylesheet can scale
     the shared --px / --py offsets: far decor barely moves, the
     foreground moves most. */
  layers.forEach(function (el) {
    el.style.setProperty('--depth', parseFloat(el.getAttribute('data-depth')) || 0.5);
  });

  var pointer = { x: 0, y: 0 };
  var scrollProgress = 0;

  function apply() {
    hero.style.setProperty('--px', (pointer.x * 30).toFixed(1) + 'px');
    hero.style.setProperty('--py', (pointer.y * 16 + scrollProgress * 30).toFixed(1) + 'px');
  }

  function onScroll() {
    var rect = hero.getBoundingClientRect();
    var vh = window.innerHeight || 1;
    /* -1 when the hero is a screen above the viewport centre,
       +1 when a screen below; 0 when centred. */
    var progress = (rect.top + rect.height / 2 - vh / 2) / vh;
    if (progress > 1) progress = 1;
    if (progress < -1) progress = -1;
    scrollProgress = progress;
    apply();
  }

  /* Listen on the whole hero section, not the scene div: the hero
     copy overlay sits on top of the scene and swallows pointer
     events over most of the hero, so a listener on the scene alone
     almost never fires. */
  hero.addEventListener('pointermove', function (e) {
    var rect = hero.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    pointer.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    apply();
  });
  hero.addEventListener('pointerleave', function () {
    pointer.x = 0;
    pointer.y = 0;
    apply();
  });

  /* A slow breathing drift, ±5px over ~8s, so the room feels alive
     even when the pointer is still. Writes --breathe only; the CSS
     adds it to the same translate, scaled by each layer's depth. */
  var start = Date.now();
  var raf = window.requestAnimationFrame || function (fn) { setTimeout(fn, 16); };
  (function breathe() {
    var b = Math.sin((Date.now() - start) / 1300) * 5;
    hero.style.setProperty('--breathe', b.toFixed(2) + 'px');
    raf(breathe);
  })();

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
