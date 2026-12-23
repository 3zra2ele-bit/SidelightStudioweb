/* ==========================================================================
   SideLight Studio — script.js
   Progressive enhancement only. Without JavaScript the page still renders
   fully in English; this file adds the EN/AR language switch (Arabic is RTL),
   the mobile menu, scroll reveal, header state and the screenshot lightbox.
   ========================================================================== */
(function () {
  'use strict';

  var html = document.documentElement;
  html.classList.add('js');

  var STORAGE_KEY = 'sls-lang';

  var META = {
    en: {
      title: 'SideLight Studio — Games from the edge of the light',
      description: 'SideLight Studio is an independent game studio. Play UNION10 — Old Pc, Old Year, a PS1-style Arabic horror mystery, on Android and Windows. Echo in 8 Realms is in development.',
      ogTitle: 'SideLight Studio — Games from the edge of the light',
      ogDescription: 'Play UNION10 — Old Pc, Old Year, a PS1-style Arabic horror mystery, on Android and Windows. Echo in 8 Realms is in development.'
    },
    ar: {
      title: 'سايدلايت ستوديو — ألعاب من على حدّ الضوء',
      description: 'سايدلايت ستوديو استوديو ألعاب مستقل. العب UNION10 — Old Pc, Old Year، لغز رعب عربي بأسلوب بلايستيشن 1، على أندرويد وويندوز. ولعبة Echo in 8 Realms قيد التطوير.',
      ogTitle: 'سايدلايت ستوديو — ألعاب من على حدّ الضوء',
      ogDescription: 'العب UNION10 — Old Pc, Old Year، لغز رعب عربي بأسلوب بلايستيشن 1، على أندرويد وويندوز. ولعبة Echo in 8 Realms قيد التطوير.'
    }
  };

  function safeGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (err) {
      return null;
    }
  }

  function safeSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (err) {
      /* Private mode or storage disabled: the switch still works for this visit. */
    }
  }

  function normalizeLang(value) {
    return value === 'ar' ? 'ar' : 'en';
  }

  var langButtons = Array.prototype.slice.call(document.querySelectorAll('[data-set-lang]'));
  var lightbox = document.getElementById('lightbox');
  var shots = Array.prototype.slice.call(document.querySelectorAll('.shot'));
  var currentLang = 'en';
  var lightboxIndex = 0;

  function setMeta(selector, content) {
    var el = document.querySelector(selector);
    if (el) {
      el.setAttribute('content', content);
    }
  }

  /* Updates every element that carries data-en / data-ar. Elements with
     data-i18n="attr" get that attribute translated; all others get their
     text replaced. Text nodes with class t-en / t-ar are toggled by CSS. */
  function localizeTree(lang) {
    var nodes = document.querySelectorAll('[data-en][data-ar]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var value = lang === 'ar' ? el.getAttribute('data-ar') : el.getAttribute('data-en');
      if (value === null) {
        continue;
      }
      var attr = el.getAttribute('data-i18n');
      if (attr) {
        el.setAttribute(attr, value);
      } else {
        el.textContent = value;
      }
    }
  }

  function renderLightbox() {
    if (!lightbox || !shots.length) {
      return;
    }
    var shot = shots[lightboxIndex];
    var full = shot.getAttribute('data-full') || '';
    var alt = shot.getAttribute(currentLang === 'ar' ? 'data-alt-ar' : 'data-alt-en') || '';
    var captionEn = shot.getAttribute('data-caption-en') || '';
    var captionAr = shot.getAttribute('data-caption-ar') || '';
    var img = document.getElementById('lb-img');
    var capEn = lightbox.querySelector('.lb-caption .t-en');
    var capAr = lightbox.querySelector('.lb-caption .t-ar');
    var count = document.getElementById('lb-count');

    if (img) {
      img.setAttribute('src', full);
      img.setAttribute('alt', alt);
    }
    if (capEn) {
      capEn.textContent = captionEn;
    }
    if (capAr) {
      capAr.textContent = captionAr;
    }
    if (count) {
      count.textContent = (lightboxIndex + 1) + ' / ' + shots.length;
    }
  }

  function stepLightbox(delta) {
    if (!shots.length) {
      return;
    }
    lightboxIndex = (lightboxIndex + delta + shots.length) % shots.length;
    renderLightbox();
  }

  function openLightbox(index) {
    if (!lightbox || !shots.length) {
      return;
    }
    lightboxIndex = (index + shots.length) % shots.length;
    renderLightbox();
    if (typeof lightbox.showModal === 'function') {
      if (!lightbox.open) {
        lightbox.showModal();
      }
    } else {
      lightbox.setAttribute('open', '');
    }
    html.classList.add('lightbox-open');
  }

  function closeLightbox() {
    if (!lightbox) {
      return;
    }
    if (typeof lightbox.close === 'function' && lightbox.open) {
      lightbox.close();
    } else {
      lightbox.removeAttribute('open');
      html.classList.remove('lightbox-open');
    }
  }

  function applyLanguage(lang, persist) {
    currentLang = normalizeLang(lang);
    html.setAttribute('data-lang', currentLang);
    html.setAttribute('lang', currentLang);
    html.setAttribute('dir', currentLang === 'ar' ? 'rtl' : 'ltr');
    if (persist) {
      safeSet(STORAGE_KEY, currentLang);
    }

    localizeTree(currentLang);

    for (var i = 0; i < langButtons.length; i++) {
      var btn = langButtons[i];
      btn.setAttribute('aria-pressed', btn.getAttribute('data-set-lang') === currentLang ? 'true' : 'false');
    }

    var meta = META[currentLang];
    document.title = meta.title;
    setMeta('meta[name="description"]', meta.description);
    setMeta('meta[property="og:title"]', meta.ogTitle);
    setMeta('meta[property="og:description"]', meta.ogDescription);
    setMeta('meta[name="twitter:title"]', meta.ogTitle);
    setMeta('meta[name="twitter:description"]', meta.ogDescription);

    if (lightbox && lightbox.open) {
      renderLightbox();
    }
  }

  /* ------------------------------ Language ------------------------------ */
  langButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyLanguage(btn.getAttribute('data-set-lang'), true);
    });
  });

  var initialLang = 'en';
  try {
    var params = new URLSearchParams(window.location.search);
    var fromQuery = params.get('lang');
    if (fromQuery === 'ar' || fromQuery === 'en') {
      initialLang = fromQuery;
      safeSet(STORAGE_KEY, fromQuery);
    } else {
      initialLang = normalizeLang(safeGet(STORAGE_KEY) || 'en');
    }
  } catch (err) {
    initialLang = normalizeLang(safeGet(STORAGE_KEY) || 'en');
  }
  applyLanguage(initialLang, false);

  /* ------------------------------- Header ------------------------------- */
  var header = document.getElementById('site-header');
  var navToggle = document.getElementById('nav-toggle');
  var primaryNav = document.getElementById('primary-nav');

  function setNavOpen(open) {
    if (!header || !navToggle) {
      return;
    }
    header.classList.toggle('nav-open', open);
    document.body.classList.toggle('nav-open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  if (header && navToggle && primaryNav) {
    navToggle.addEventListener('click', function () {
      setNavOpen(!header.classList.contains('nav-open'));
    });

    primaryNav.addEventListener('click', function (event) {
      var link = event.target && event.target.closest ? event.target.closest('a') : null;
      if (link) {
        setNavOpen(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && header.classList.contains('nav-open')) {
        setNavOpen(false);
        navToggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (!header.classList.contains('nav-open')) {
        return;
      }
      if (header.contains(event.target)) {
        return;
      }
      setNavOpen(false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 920 && header.classList.contains('nav-open')) {
        setNavOpen(false);
      }
    });
  }

  function onScroll() {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 10);
    }
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ------------------------------- Reveal ------------------------------- */
  var revealNodes = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (err) {
    reduceMotion = false;
  }

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealNodes.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealNodes.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ------------------------------ Lightbox ------------------------------ */
  if (lightbox && shots.length) {
    shots.forEach(function (shot, index) {
      shot.addEventListener('click', function () {
        openLightbox(index);
      });
    });

    var lbClose = document.getElementById('lb-close');
    var lbPrev = document.getElementById('lb-prev');
    var lbNext = document.getElementById('lb-next');

    if (lbClose) {
      lbClose.addEventListener('click', closeLightbox);
    }
    if (lbPrev) {
      lbPrev.addEventListener('click', function () {
        stepLightbox(-1);
      });
    }
    if (lbNext) {
      lbNext.addEventListener('click', function () {
        stepLightbox(1);
      });
    }

    lightbox.addEventListener('close', function () {
      html.classList.remove('lightbox-open');
    });

    lightbox.addEventListener('cancel', function () {
      html.classList.remove('lightbox-open');
    });

    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox || (event.target && event.target.classList && event.target.classList.contains('lightbox-shell'))) {
        closeLightbox();
      }
    });

    lightbox.addEventListener('keydown', function (event) {
      var rtl = html.getAttribute('dir') === 'rtl';
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepLightbox(rtl ? 1 : -1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepLightbox(rtl ? -1 : 1);
      }
    });
  }
})();
