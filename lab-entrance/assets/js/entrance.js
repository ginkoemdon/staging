/* Gamified lab entrance — DRAFT, Dec 2 2026, preview only (experiment/lab-entrance).
   Flow: visitor taps "Scan badge to enter" -> the badge taps the
   wall-mounted card reader beside the double doors -> scan beep, reader
   light turns green, "Access granted" + chime -> doors slide open (whoosh)
   onto the persistent lab hero (the landing page's own lab scene).
   - Sounds are synthesised with the Web Audio API (no audio files) and
     only ever start from a user gesture, never autoplay.
   - "Skip entrance" and Escape go straight in. Once per browser session
     (sessionStorage); add ?entrance=1 to the URL to see it again.
   - prefers-reduced-motion: the scan/door animation is skipped entirely.
   - Focus is trapped in the overlay while it is open; on exit, focus
     moves to <main>. The access-granted moment is announced via
     aria-live (the status line). */
(function () {
  var root = document.getElementById('lab-entrance');
  if (!root || root.hidden) return;

  var scanBtn = document.getElementById('lab-scan');
  var skipBtn = document.getElementById('lab-skip');
  var statusEl = document.getElementById('lab-status');
  var readerScreen = document.getElementById('lab-reader-screen');
  var soundBtn = document.getElementById('lab-sound-toggle');
  var main = document.getElementById('main');

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- Sound: Web Audio synth, created lazily on the first gesture. --- */
  var audioCtx = null;
  var soundOn = true;
  try { soundOn = localStorage.getItem('playground-sound') !== 'off'; } catch (e) {}
  if (soundBtn) soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');

  function ac() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  function tone(freq, startAt, dur, type, vol) {
    var ctx = ac();
    if (!ctx || !soundOn) return;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    var t = ctx.currentTime + (startAt || 0);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }
  function beep() { /* two quick blips, like a card reader */
    tone(880, 0, 0.12, 'sine', 0.22);
    tone(1318, 0.14, 0.14, 'sine', 0.18);
  }
  function whoosh() { /* filtered noise sweep, like doors sliding open */
    var ctx = ac();
    if (!ctx || !soundOn) return;
    var dur = 0.85;
    var buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    var src = ctx.createBufferSource();
    src.buffer = buffer;
    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.1;
    var t = ctx.currentTime;
    filter.frequency.setValueAtTime(320, t);
    filter.frequency.exponentialRampToValueAtTime(2600, t + dur * 0.7);
    var gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.16, t + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t);
    src.stop(t + dur);
  }
  function chime() { /* soft two-note chime, access granted */
    tone(659.25, 0, 0.55, 'triangle', 0.2);
    tone(987.77, 0.09, 0.7, 'triangle', 0.16);
  }

  /* --- Focus: trap inside the overlay while it is open. --- */
  var focusables = [soundBtn, scanBtn, skipBtn].filter(function (el) { return !!el; });
  function trapTab(e) {
    if (e.key !== 'Tab') return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  }
  root.addEventListener('keydown', trapTab);
  root.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); finish(true); }
  });

  /* Keep the page behind the overlay out of the tab order while open. */
  var siblings = [];
  Array.prototype.forEach.call(document.body.children, function (el) {
    if (el !== root && el.tagName !== 'SCRIPT') {
      siblings.push(el);
      el.setAttribute('inert', '');
    }
  });

  var finished = false;
  function finish(instant) {
    if (finished) return;
    finished = true;
    try { sessionStorage.setItem('playground-entrance-seen', '1'); } catch (e) {}
    siblings.forEach(function (el) { el.removeAttribute('inert'); });
    document.documentElement.classList.remove('lab-entrance-open');
    var remove = function () {
      if (root.parentNode) root.parentNode.removeChild(root);
      if (main) main.focus({ preventScroll: true });
    };
    if (instant || reduceMotion) { remove(); return; }
    root.classList.add('is-done');
    setTimeout(remove, 480);
  }

  function scan() {
    if (finished) return;
    beep();
    root.classList.add('is-scanning');
    statusEl.textContent = 'Scanning badge…';
    if (readerScreen) readerScreen.textContent = 'Scanning…';
    if (reduceMotion) {
      /* No door animation: grant access and go straight in. */
      statusEl.textContent = 'Access granted — welcome to the lab.';
      statusEl.classList.add('is-ok');
      if (readerScreen) readerScreen.textContent = 'Access granted';
      chime();
      finish(true);
      return;
    }
    setTimeout(function () {
      root.classList.remove('is-scanning');
      root.classList.add('is-granted');
      statusEl.textContent = 'Access granted — welcome to the lab.';
      statusEl.classList.add('is-ok');
      if (readerScreen) readerScreen.textContent = 'Access granted';
      chime();
      setTimeout(function () {
        root.classList.add('is-opening');
        whoosh();
        setTimeout(function () { finish(false); }, 900);
      }, 450);
    }, 600);
  }

  if (scanBtn) scanBtn.addEventListener('click', scan);
  if (skipBtn) skipBtn.addEventListener('click', function () { finish(true); });
  if (soundBtn) soundBtn.addEventListener('click', function () {
    soundOn = !soundOn;
    soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
    soundBtn.setAttribute('aria-label',
      soundOn ? 'Sound on. Turn sound off.' : 'Sound off. Turn sound on.');
    try { localStorage.setItem('playground-sound', soundOn ? 'on' : 'off'); } catch (e) {}
    if (soundOn) beep();
  });

  if (scanBtn) scanBtn.focus();
})();
