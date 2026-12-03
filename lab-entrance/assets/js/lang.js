/* Language toggle — EN/FR switch, Dec 3 2026 (Ginko, preview only,
   experiment/lab-entrance). A round button in the nav next to the
   theme toggle, showing the language you switch TO (FR in English
   mode, EN in French mode — same convention as the theme toggle,
   which shows the next theme's icon). Default English; the choice
   persists in localStorage ('playground-lang') and the <html> lang
   attribute is set on switch (the head pre-paint script sets it
   before first paint from the stored choice).
   Switching to French translates EVERY visible string on the
   landing/lab pages to natural Quebec French in Ginko's warm voice
   (nav, eyebrow, headline, subline, buttons, prototype cards and
   descriptions and tags, Rough concepts card, entrance/scan text,
   guide dialogue and bubble, footer) — nothing left behind except
   proper names, which stay as-is in both languages: PEERSPECT, Form
   to Function, Ginko, the lab's name 'AI PLAYGROUND' (Googie sign
   and badge artwork), 'LAB 004' (the wall plaque), the email
   address, and LinkedIn. Switching back restores everything in
   English. Scope is the landing/lab pages only — the prototypes
   have their own pages and branding and are out of scope.
   How it works: static text carries data-i18n (textContent),
   data-i18n-aria (aria-label), data-i18n-title (title) or
   data-i18n-alt (alt). Dynamic strings (entrance status, guide
   tour lines, theme labels) read PlaygroundLang.t() and re-render
   through PlaygroundLang.onChange(). The guide speaks in "tu"
   throughout, like Ginko does. */
(function () {
  var KEY = 'playground-lang';
  var STRINGS = {
    /* Entrance / scan */
    'entrance.title': { en: 'Welcome to the lab', fr: 'Bienvenue au labo' },
    'entrance.lede': { en: 'Drag your badge to the reader, or tap Scan.', fr: 'Glissez votre badge sur le lecteur, ou touchez Scanner.' },
    'entrance.readerLabel': { en: 'Lab access · tap badge here', fr: 'Accès au labo · touchez le badge ici' },
    'entrance.readerReady': { en: 'Ready', fr: 'Prêt' },
    'entrance.scan': { en: 'Scan badge to enter', fr: 'Scanner le badge pour entrer' },
    'entrance.skip': { en: 'Skip entrance', fr: 'Passer l\u2019entrée' },
    'entrance.scanning': { en: 'Scanning badge…', fr: 'Scan du badge…' },
    'entrance.scanningShort': { en: 'Scanning…', fr: 'Scan…' },
    'entrance.granted': { en: 'Access granted — welcome to the lab.', fr: 'Accès accordé — bienvenue au labo.' },
    'entrance.grantedShort': { en: 'Access granted', fr: 'Accès accordé' },
    'entrance.dropBadge': { en: 'Drop the badge on the reader to enter.', fr: 'Déposez le badge sur le lecteur pour entrer.' },
    'entrance.release': { en: 'Release to scan', fr: 'Relâchez pour scanner' },
    'entrance.badgeReady': { en: 'Badge ready.', fr: 'Badge prêt.' },
    'entrance.badgeAlt': { en: 'Ginko\u2019s lab access ID badge', fr: 'Badge d\u2019accès au labo de Ginko' },
    'sound.on': { en: 'Sound on. Turn sound off.', fr: 'Son activé. Couper le son.' },
    'sound.off': { en: 'Sound off. Turn sound on.', fr: 'Son coupé. Activer le son.' },
    /* Nav */
    'nav.skip': { en: 'Skip to main content', fr: 'Aller au contenu principal' },
    'nav.prototypes': { en: 'Prototypes', fr: 'Prototypes' },
    'nav.featured': { en: 'Featured', fr: 'En vedette' },
    'nav.peerspectDesc': { en: 'Your guide to how places actually feel.', fr: 'Votre guide pour savoir comment on se sent vraiment dans un lieu.' },
    'nav.formDesc': { en: 'Turns complicated forms into plain language instructions.', fr: 'Transforme les formulaires compliqués en instructions en langage clair.' },
    'roughConcepts': { en: 'Rough concepts', fr: 'Concepts bruts' },
    'roughConceptsDesc': { en: 'Six early ideas to test and break, on the Rough concepts page.', fr: 'Six idées à tester et à bousculer, sur la page Concepts bruts.' },
    'nav.portfolio': { en: 'Ginko\u2019s Portfolio', fr: 'Portfolio de Ginko' },
    'nav.menu': { en: 'Menu', fr: 'Menu' },
    'nav.home': { en: 'Ginko\u2019s Prototype Playground — home', fr: 'Prototype Playground de Ginko — accueil' },
    /* Hero */
    'hero.eyebrow': { en: 'AI design lab', fr: 'Labo de design IA' },
    'hero.headline': { en: 'AI is the terrain. I map it.', fr: 'L\u2019IA, c\u2019est le terrain. Je le cartographie.' },
    'hero.subline': { en: 'Welcome in, the lab\u2019s messy, curious, and we\u2019re building things you can actually step inside and poke at.', fr: 'Bienvenue ! Le labo est un beau fouillis, plein de curiosité, et on y construit des choses qu\u2019on peut vraiment visiter, toucher et trifouiller.' },
    'hero.cta': { en: 'See the experiments ↓', fr: 'Voir les expériences ↓' },
    /* Guide dialogue — line 1 is Ginko's own words, verbatim;
       lines 2-5 are the draft tour in her voice. */
    'guide.sayHi': { en: 'Say hi', fr: 'Dis bonjour' },
    'guide.sayHello': { en: 'Say hello to Ginko', fr: 'Dire bonjour à Ginko' },
    'guide.title': { en: 'Ginko, in the lab', fr: 'Ginko, dans le labo' },
    'guide.next': { en: 'Next', fr: 'Suivant' },
    'guide.close': { en: 'Close', fr: 'Fermer' },
    'guide.seeExperiments': { en: 'See the experiments', fr: 'Voir les expériences' },
    'guide.line1': { en: 'Hey, fancy seeing you here. I see you broke into the lab. Hehe. Well, I\u2019m glad you\u2019re here. Let me show you around. This is where we let…', fr: 'Salut, quelle belle surprise de te voir ici. Je vois que tu t\u2019es introduit dans le labo. Hihi. En tout cas, je suis contente que tu sois là. Laisse-moi te faire visiter. C\u2019est ici qu\u2019on laisse…' },
    'guide.line2': { en: '…AI off the leash — but with a human holding the other end. Every prototype down below started as a \u201cwhat if\u201d and got built the same week.', fr: '…l\u2019IA en liberté — mais avec un humain qui tient l\u2019autre bout de la laisse. Chaque prototype en bas a commencé par un « et si… » et a été construit la même semaine.' },
    'guide.line3': { en: 'Those little creatures? They\u2019re my AI agents. Each one runs a different experiment — one stirs the pot, one reads the prompts, one just carries flasks around looking busy.', fr: 'Ces petites créatures ? Ce sont mes agents IA. Chacun mène une expérience différente — l\u2019un brasse le chaudron, l\u2019autre lit les consignes, un autre transporte juste des flacons en ayant l\u2019air très occupé.' },
    'guide.line4': { en: 'Everything in here is made to be tested by real people, especially the people most products forget. That\u2019s the whole point of this lab.', fr: 'Tout ici est fait pour être testé par de vraies personnes, surtout celles que la plupart des produits oublient. C\u2019est tout l\u2019intérêt de ce labo.' },
    'guide.line5': { en: 'Have a wander. The experiments are just below — and if something breaks, that\u2019s not a bug, that\u2019s data. Hehe.', fr: 'Va explorer. Les expériences sont juste en bas — et si quelque chose brise, ce n\u2019est pas un bogue, c\u2019est des données. Hihi.' },
    /* Prototype cards */
    'card.peerspectTitle': { en: 'Peerspect: discover places by how they feel', fr: 'Peerspect : découvre les lieux selon ce qu\u2019on y ressent' },
    'card.peerspectDesc': { en: 'For disabled and neurodiverse people, know if a place matches your needs before you go, from peer reports instead of reviews.', fr: 'Pour les personnes handicapées et neurodivergentes, sachez si un lieu répond à vos besoins avant d\u2019y aller, grâce aux témoignages de pairs plutôt qu\u2019aux avis.' },
    'card.viewPrototype': { en: 'View prototype', fr: 'Voir le prototype' },
    'card.tag.accessibility': { en: 'Accessibility', fr: 'Accessibilité' },
    'card.tag.inclusive': { en: 'Inclusive Design', fr: 'Design inclusif' },
    'card.tag.community': { en: 'Community', fr: 'Communauté' },
    'card.formDesc': { en: 'Upload a form, or try a sample, and get plain-language steps to fill it in, one field at a time.', fr: 'Téléversez un formulaire, ou essayez un exemple, et obtenez des étapes en langage clair pour le remplir, un champ à la fois.' },
    'card.tag.plainLanguage': { en: 'Plain Language', fr: 'Langage clair' },
    'card.tag.govForms': { en: 'Government Forms', fr: 'Formulaires gouvernementaux' },
    'card.roughInProgress': { en: 'In progress', fr: 'En cours' },
    'card.roughDesc': { en: 'Starting points to build further. Early concepts, still in progress.', fr: 'Des points de départ à développer. Des concepts en début de parcours, toujours en cours.' },
    'card.seeRough': { en: 'See rough concepts', fr: 'Voir les concepts bruts' },
    'card.tag.earlyConcepts': { en: 'Early concepts', fr: 'Premiers concepts' },
    'card.aria.peerspect': { en: 'PEERSPECT — view prototype', fr: 'PEERSPECT — voir le prototype' },
    'card.aria.form': { en: 'Form to Function — view prototype', fr: 'Form to Function — voir le prototype' },
    'card.aria.rough': { en: 'Rough concepts — view prototypes', fr: 'Concepts bruts — voir les prototypes' },
    /* Footer */
    'footer.hitLine': { en: 'Hit my line', fr: 'Écris-moi' },
    'footer.copyEmail': { en: 'Copy email to clipboard', fr: 'Copier le courriel dans le presse-papiers' },
    'footer.copied': { en: 'Copied!', fr: 'Copié !' },
    'footer.linkedin': { en: 'Visit my LinkedIn profile', fr: 'Visiter mon profil LinkedIn' },
    'footer.backTop': { en: 'Back to top', fr: 'Retour en haut' },
    'footer.made': { en: 'made mindfully', fr: 'fait avec soin' },
    'footer.thanks': { en: '✿ thank you for your cyber frolick ✿', fr: '✿ merci pour ton escapade cybernétique ✿' },
    /* Theme names, for theme.js */
    'theme.light': { en: 'Light', fr: 'Clair' },
    'theme.brown': { en: 'Dark brown', fr: 'Brun foncé' },
    'theme.graphite': { en: 'Dark graphite', fr: 'Graphite foncé' },
    'theme.label': { en: 'Theme: {current}. Switch to {next} theme.', fr: 'Thème : {current}. Passer au thème {next}.' },
    'theme.title': { en: 'Theme: {current} — switch to {next}', fr: 'Thème : {current} — passer à {next}' },
    /* The toggle itself */
    'lang.label': { en: 'Language: English. Switch to French.', fr: 'Langue : français. Passer à l\u2019anglais.' }
  };

  var listeners = [];
  var lang = 'en';
  try { lang = localStorage.getItem(KEY) || 'en'; } catch (e) {}
  if (lang !== 'fr') lang = 'en';

  function t(key, vars) {
    var entry = STRINGS[key];
    var s = entry ? (entry[lang] || entry.en) : key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.split('{' + k + '}').join(vars[k]);
      });
    }
    return s;
  }

  function apply(next) {
    lang = (next === 'fr') ? 'fr' : 'en';
    document.documentElement.setAttribute('lang', lang);
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });
    document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      el.setAttribute('title', t(el.getAttribute('data-i18n-title')));
    });
    document.querySelectorAll('[data-i18n-alt]').forEach(function (el) {
      el.setAttribute('alt', t(el.getAttribute('data-i18n-alt')));
    });
    var btn = document.getElementById('lang-toggle');
    if (btn) {
      /* Shows the language you switch TO, like the theme toggle
         shows the next theme's icon. */
      btn.textContent = (lang === 'en') ? 'FR' : 'EN';
      btn.setAttribute('aria-label', t('lang.label'));
    }
    listeners.forEach(function (fn) { try { fn(lang); } catch (e) {} });
  }

  window.PlaygroundLang = {
    get lang() { return lang; },
    t: t,
    onChange: function (fn) { listeners.push(fn); },
    set: apply
  };

  var toggle = document.getElementById('lang-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      apply(lang === 'en' ? 'fr' : 'en');
    });
  }
  apply(lang);
})();
