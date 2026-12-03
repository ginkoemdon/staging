/* Theme toggle — three-way cycle, Nov 28 2026.
   Light -> Dark brown -> Dark graphite -> Light.
   The choice persists in localStorage ('playground-theme'); with no
   stored choice the pre-paint script in each page's <head> follows
   prefers-color-scheme (dark -> brown, the default dark theme).
   The button shows the icon of the NEXT theme, and its label names
   the current and next theme. Only pages that share css/style.css
   load this file. PEERSPECT and Form to Function have their own
   themes and are left alone. Theme names come from the language
   dictionary (assets/js/lang.js) when it is loaded, so the label
   speaks French too; it re-applies when the language changes. */
(function () {
  var KEY = 'playground-theme';
  var ORDER = ['light', 'brown', 'graphite'];
  var L = window.PlaygroundLang;
  function nameOf(theme) {
    return L ? L.t('theme.' + theme) : { light: 'Light', brown: 'Dark brown', graphite: 'Dark graphite' }[theme];
  }
  function current() { return document.documentElement.getAttribute('data-theme') || 'light'; }
  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = (theme === 'light') ? 'light' : 'dark';
    var btn = document.querySelector('.theme-toggle');
    if (btn) {
      var next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length];
      var label = L
        ? L.t('theme.label', { current: nameOf(theme), next: nameOf(next) })
        : 'Theme: ' + nameOf(theme) + '. Switch to ' + nameOf(next) + ' theme.';
      var title = L
        ? L.t('theme.title', { current: nameOf(theme), next: nameOf(next) })
        : 'Theme: ' + nameOf(theme) + ' — switch to ' + nameOf(next);
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', title);
    }
  }
  var btn = document.querySelector('.theme-toggle');
  if (!btn) return;
  apply(current());
  if (L) L.onChange(function () { apply(current()); });
  btn.addEventListener('click', function () {
    var next = ORDER[(ORDER.indexOf(current()) + 1) % ORDER.length];
    try { localStorage.setItem(KEY, next); } catch (e) {}
    apply(next);
  });
})();

/* Footer button magnetic hovers, Dec 2 2026 (Ginko) — copied from
   Webflow IX2 (mindfullydesign.webflow.io):
   - Email button, "Move Button Around" (a-372, MOUSE_MOVE on the
     .text-up-button): the button translates up to ±5px on X and Y,
     following the mouse inside the button (smoothing 50, 500ms).
   - LinkedIn, "Social Button Hover" (a-374, MOUSE_MOVE on the
     .social-1-link-block): the ring follows the mouse ±20% and the
     icon ±40%.
   This JS only sets the --mx/--my / --cmx/--cmy / --imx/--imy
   custom properties; the 500ms CSS transitions in css/style.css
   are the smoothing, and the values return to 0 on mouse leave.
   Hover-capable pointers only, and skipped entirely under
   prefers-reduced-motion. */
(function () {
  if (!window.matchMedia) return;
  if (!window.matchMedia('(hover: hover)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function rel(e, rect) {
    return {
      x: (e.clientX - rect.left) / rect.width * 2 - 1,
      y: (e.clientY - rect.top) / rect.height * 2 - 1
    };
  }
  document.querySelectorAll('.email-copy').forEach(function (btn) {
    btn.addEventListener('mousemove', function (e) {
      var r = rel(e, btn.getBoundingClientRect());
      btn.style.setProperty('--mx', (r.x * 5).toFixed(1) + 'px');
      btn.style.setProperty('--my', (r.y * 5).toFixed(1) + 'px');
    });
    btn.addEventListener('mouseleave', function () {
      btn.style.setProperty('--mx', '0px');
      btn.style.setProperty('--my', '0px');
    });
  });
  document.querySelectorAll('.footer-social').forEach(function (link) {
    link.addEventListener('mousemove', function (e) {
      var r = rel(e, link.getBoundingClientRect());
      link.style.setProperty('--cmx', (r.x * 20).toFixed(1) + '%');
      link.style.setProperty('--cmy', (r.y * 20).toFixed(1) + '%');
      link.style.setProperty('--imx', (r.x * 40).toFixed(1) + '%');
      link.style.setProperty('--imy', (r.y * 40).toFixed(1) + '%');
    });
    link.addEventListener('mouseleave', function () {
      link.style.setProperty('--cmx', '0%');
      link.style.setProperty('--cmy', '0%');
      link.style.setProperty('--imx', '0%');
      link.style.setProperty('--imy', '0%');
    });
  });
})();
