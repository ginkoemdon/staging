/* Cartoon Ginko guide tour, Dec 2 2026 — preview only (experiment/lab-entrance).
   The guide in the lab hero is clickable: her button opens a short
   dialogue tour. The opening lines are Ginko's own words, verbatim; the
   lines after them are a draft in her voice for her to rewrite.
   Accessibility: the dialogue is a real dialog (role="dialog") but NOT
   modal — focus moves in on open, Escape closes and returns focus to
   the guide button, Tab can leave freely (no focus trap). Nothing
   autoplays: the dialogue only opens on a click. The character art
   itself is a STAND-IN until Ginko sends her emoji (Memoji) as the
   likeness reference; this script does not draw the character. */
(function () {
  var btn = document.getElementById('lab-guide-btn');
  var dialog = document.getElementById('lab-guide-dialog');
  var lineEl = document.getElementById('lab-guide-line');
  var nextBtn = document.getElementById('lab-guide-next');
  var closeBtn = document.getElementById('lab-guide-close');
  if (!btn || !dialog || !lineEl || !nextBtn || !closeBtn) return;

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Line 1 is Ginko's own words, verbatim. Lines 2-5 are a draft tour
     in her voice (senior, warm, playful) for her to rewrite. The
     lines live in the language dictionary (assets/js/lang.js) so the
     tour speaks French too; this file just picks the current line. */
  var L = window.PlaygroundLang;
  function lines() {
    if (L) return [L.t('guide.line1'), L.t('guide.line2'), L.t('guide.line3'), L.t('guide.line4'), L.t('guide.line5')];
    return [
      'Hey, fancy seeing you here. I see you broke into the lab. Hehe. Well, I\u2019m glad you\u2019re here. Let me show you around. This is where we let\u2026',
      '\u2026AI off the leash \u2014 but with a human holding the other end. Every prototype down below started as a \u201cwhat if\u201d and got built the same week.',
      'Those little creatures? They\u2019re my AI agents. Each one runs a different experiment \u2014 one stirs the pot, one reads the prompts, one just carries flasks around looking busy.',
      'Everything in here is made to be tested by real people, especially the people most products forget. That\u2019s the whole point of this lab.',
      'Have a wander. The experiments are just below \u2014 and if something breaks, that\u2019s not a bug, that\u2019s data. Hehe.'
    ];
  }
  var idx = 0;

  function nextLabel() {
    return (L ? L.t('guide.next') : 'Next');
  }
  function lastLabel() {
    return (L ? L.t('guide.seeExperiments') : 'See the experiments');
  }
  function renderLine() {
    var ls = lines();
    lineEl.textContent = ls[idx];
    nextBtn.textContent = (idx === ls.length - 1) ? lastLabel() : nextLabel();
  }

  function open() {
    idx = 0;
    renderLine();
    dialog.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    dialog.focus();
  }
  function close(returnFocus) {
    dialog.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    if (returnFocus) btn.focus();
  }
  function next() {
    idx += 1;
    var ls = lines();
    if (idx >= ls.length) {
      close(true);
      var work = document.getElementById('featured-work');
      if (work) {
        work.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }
      return;
    }
    renderLine();
  }

  /* If the language switches while the dialogue is open, re-render
     the current line in the new language. */
  if (L) L.onChange(function () { if (!dialog.hidden) renderLine(); });

  btn.addEventListener('click', function () {
    if (dialog.hidden) open(); else close(false);
  });
  nextBtn.addEventListener('click', next);
  closeBtn.addEventListener('click', function () { close(true); });
  dialog.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close(true);
    }
  });
})();

/* Floor variant switcher, Dec 2 2026 (Ginko, preview only), updated
   Dec 3 2026 for the perspective floor: compare the lab floor —
   ?floor=brown (warm brown + tangerine, default) or ?floor=egg
   (egg + tangerine). Sets data-floor on <html>; the check fills
   come from CSS classes .fl-dark / .fl-orange on #lab-floor.
   Anything else leaves the default brown floor alone. */
(function () {
  var params = new URLSearchParams(window.location.search);
  var floor = params.get('floor');
  if (floor !== 'egg' && floor !== 'brown') return;
  document.documentElement.setAttribute('data-floor', floor);
})();
