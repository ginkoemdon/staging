/* Gamified lab entrance — DRAFT, Dec 2 2026, preview only (experiment/lab-entrance).
   Redesign: the overlay is the front of a retro space-age lab building.
   Two ways in: drag the lab ID badge onto the wall-mounted card reader
   (pointer events, mouse and touch), or tap "Scan badge to enter". Either
   path plays the same ceremony: badge taps the reader -> scan beep, reader
   light turns green, "Access granted" + chime -> doors slide open (whoosh)
   onto the persistent lab hero (the landing page's own lab scene).
   - Drag is an enhancement only: the badge is not focusable, the Scan
     button stays the accessible path (keyboard, screen reader).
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

  /* Language: status and reader lines come from the dictionary
     (assets/js/lang.js) so the entrance speaks French too. The
     current keys are tracked so a language switch mid-entrance
     re-renders them in the new language. */
  var L = window.PlaygroundLang;
  function t(key) { return L ? L.t(key) : key; }
  var statusKey = null; /* key of the status line currently shown, if any */
  var readerKey = 'entrance.readerReady';
  function setStatus(key) {
    statusKey = key;
    if (statusEl) statusEl.textContent = key ? t(key) : '';
  }
  function setReader(key) {
    readerKey = key;
    if (readerScreen) readerScreen.textContent = t(key);
  }
  if (L) L.onChange(function () {
    if (statusEl && statusKey) statusEl.textContent = t(statusKey);
    if (readerScreen && readerKey) readerScreen.textContent = t(readerKey);
    if (soundBtn) soundBtn.setAttribute('aria-label', t(soundOn ? 'sound.on' : 'sound.off'));
  });

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- Sound: Web Audio synth, created lazily on the first gesture. --- */
  var audioCtx = null;
  var soundOn = true;
  try { soundOn = localStorage.getItem('playground-sound') !== 'off'; } catch (e) {}
  if (soundBtn) {
    soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
    soundBtn.setAttribute('aria-label', t(soundOn ? 'sound.on' : 'sound.off'));
  }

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
    setStatus('entrance.scanning');
    setReader('entrance.scanningShort');
    if (reduceMotion) {
      /* No door animation: grant access and go straight in. */
      setStatus('entrance.granted');
      statusEl.classList.add('is-ok');
      setReader('entrance.grantedShort');
      chime();
      finish(true);
      return;
    }
    setTimeout(function () {
      root.classList.remove('is-scanning');
      root.classList.add('is-granted');
      setStatus('entrance.granted');
      statusEl.classList.add('is-ok');
      setReader('entrance.grantedShort');
      chime();
      setTimeout(function () {
        root.classList.add('is-opening');
        whoosh();
        setTimeout(function () { finish(false); }, 900);
      }, 450);
    }, 600);
  }

  /* --- Drag to scan: drag the badge onto the reader (mouse + touch).
       Enhancement only — the Scan button stays the accessible path.
       The badge is not focusable; the drag never starts a text
       selection or a native image drag. On drop over the reader the
       same scan() ceremony plays; dropped anywhere else, the badge
       springs back to its spot. --- */
  var badgeEl = document.getElementById('lab-badge');
  var readerEl = document.getElementById('lab-reader');
  var dragging = false;
  var dragStart = null; /* {x, y} pointer position at drag start */
  var dragOver = false;

  function overReader() {
    if (!badgeEl || !readerEl) return false;
    var b = badgeEl.getBoundingClientRect();
    var r = readerEl.getBoundingClientRect();
    var bcx = b.left + b.width / 2, bcy = b.top + b.height / 2;
    var rcx = r.left + r.width / 2, rcy = r.top + r.height / 2;
    return Math.abs(bcx - rcx) < 170 && Math.abs(bcy - rcy) < 170;
  }
  if (badgeEl && readerEl && window.PointerEvent) {
    badgeEl.addEventListener('dragstart', function (e) { e.preventDefault(); });
    badgeEl.addEventListener('pointerdown', function (e) {
      if (finished) return;
      dragging = true;
      dragStart = { x: e.clientX, y: e.clientY };
      try { badgeEl.setPointerCapture(e.pointerId); } catch (err) {}
      badgeEl.style.transition = 'none';
      root.classList.add('is-dragging');
      setStatus('entrance.dropBadge');
      e.preventDefault();
    });
    badgeEl.addEventListener('pointermove', function (e) {
      if (!dragging || !dragStart) return;
      var dx = e.clientX - dragStart.x, dy = e.clientY - dragStart.y;
      var tilt = Math.max(-6, Math.min(6, dx * 0.02));
      badgeEl.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + tilt + 'deg)';
      var over = overReader();
      if (over !== dragOver) {
        dragOver = over;
        readerEl.classList.toggle('is-targeted', over);
        setReader(over ? 'entrance.release' : 'entrance.readerReady');
      }
    });
    var endDrag = function () {
      if (!dragging) return;
      dragging = false;
      dragStart = null;
      var wasOver = dragOver;
      dragOver = false;
      readerEl.classList.remove('is-targeted');
      setReader('entrance.readerReady');
      root.classList.remove('is-dragging');
      /* Clear the inline drag transform so the CSS scan lean (or the
         spring-back transition) takes over. */
      badgeEl.style.transition = '';
      badgeEl.style.transform = '';
      if (wasOver) {
        scan();
      } else {
        setStatus('entrance.badgeReady');
      }
    };
    badgeEl.addEventListener('pointerup', endDrag);
    badgeEl.addEventListener('pointercancel', endDrag);
  }

  if (scanBtn) scanBtn.addEventListener('click', scan);
  if (skipBtn) skipBtn.addEventListener('click', function () { finish(true); });
  if (soundBtn) soundBtn.addEventListener('click', function () {
    soundOn = !soundOn;
    soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
    soundBtn.setAttribute('aria-label', t(soundOn ? 'sound.on' : 'sound.off'));
    try { localStorage.setItem('playground-sound', soundOn ? 'on' : 'off'); } catch (e) {}
    if (soundOn) beep();
  });

  if (scanBtn) scanBtn.focus();
})();
