/* ============================================================
   Mücahit Soylu — Akademik Kişisel Site
   Dil, tema, kaydırma etkileşimleri, vitrin, filtre, karusel
   ============================================================ */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
     1) Dil (TR / EN)
  --------------------------------------------------------- */
  var TITLES = {
    tr: 'Dr. Mücahit Soylu — İnönü Üniversitesi',
    en: 'Dr. Mücahit Soylu — İnönü University'
  };
  var langTr = document.getElementById('lang-tr');
  var langEn = document.getElementById('lang-en');
  var scrollWordEls = Array.prototype.slice.call(document.querySelectorAll('[data-scroll-words]'));

  function splitScrollWords(el) {
    var text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text) return;
    var words = text.split(' ');
    el.textContent = '';
    var frag = document.createDocumentFragment();
    words.forEach(function (w, i) {
      var s = document.createElement('span');
      s.className = 'sw';
      s.textContent = w;
      frag.appendChild(s);
      if (i < words.length - 1) frag.appendChild(document.createTextNode(' '));
    });
    el.appendChild(frag);
    el._words = Array.prototype.slice.call(el.children);
  }

  function rebuildScrollWords() {
    scrollWordEls.forEach(function (el) { splitScrollWords(el); });
  }

  function applyLang(lang) {
    if (lang !== 'tr' && lang !== 'en') lang = 'tr';
    doc.setAttribute('lang', lang);

    document.querySelectorAll('[data-tr]').forEach(function (el) {
      var value = el.getAttribute('data-' + lang);
      if (value !== null) el.textContent = value;
    });
    document.querySelectorAll('[data-tr-aria]').forEach(function (el) {
      var value = el.getAttribute('data-' + lang + '-aria');
      if (value !== null) el.setAttribute('aria-label', value);
    });

    document.title = TITLES[lang];

    if (langTr && langEn) {
      langTr.setAttribute('aria-pressed', String(lang === 'tr'));
      langEn.setAttribute('aria-pressed', String(lang === 'en'));
    }

    try { localStorage.setItem('ms-lang', lang); } catch (e) { /* yoksay */ }

    rebuildScrollWords();
    updateScrollWords();

    var activeLink = document.querySelector('.main-nav a.active');
    if (activeLink) moveIndicator(activeLink);
  }

  function currentLang() {
    try {
      var stored = localStorage.getItem('ms-lang');
      if (stored === 'tr' || stored === 'en') return stored;
    } catch (e) { /* yoksay */ }
    return (navigator.language || 'tr').toLowerCase().indexOf('tr') === 0 ? 'tr' : 'en';
  }

  if (langTr) langTr.addEventListener('click', function () { applyLang('tr'); });
  if (langEn) langEn.addEventListener('click', function () { applyLang('en'); });

  /* ---------------------------------------------------------
     2) Tema (açık / koyu)
  --------------------------------------------------------- */
  var themeToggle = document.getElementById('theme-toggle');

  function applyTheme(theme) {
    doc.setAttribute('data-theme', theme);
    if (themeToggle) {
      var icon = themeToggle.querySelector('i');
      if (icon) icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
      themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Açık temaya geç' : 'Switch to dark theme');
    }
    try { localStorage.setItem('ms-theme', theme); } catch (e) { /* yoksay */ }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      applyTheme(doc.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  /* ---------------------------------------------------------
     3) Kaydırma, üst menü, kayan gösterge, mobil menü
  --------------------------------------------------------- */
  var header = document.getElementById('site-header');
  var navToggle = document.getElementById('nav-toggle');
  var mainNav = document.getElementById('main-nav');
  var toTop = document.getElementById('to-top');
  var progressBar = document.getElementById('scroll-progress-bar');
  var toTopRingCircle = toTop ? toTop.querySelector('.to-top-ring circle') : null;
  var navIndicator = document.querySelector('.nav-indicator');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.main-nav a[href^="#"]'));
  var scrollTicking = false;

  function moveIndicator(link) {
    if (!navIndicator || !link || !link.parentElement) return;
    if (window.matchMedia('(max-width: 880px)').matches) return;
    navIndicator.style.width = link.offsetWidth + 'px';
    navIndicator.style.transform = 'translateX(' + link.offsetLeft + 'px)';
    navIndicator.classList.add('ready');
  }

  function updateScroll() {
    var y = window.scrollY || doc.scrollTop;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    var p = Math.min(1, Math.max(0, y / max));

    if (header) header.classList.toggle('scrolled', y > 8);

    if (toTop) {
      toTop.classList.toggle('visible', y > 600);
      if (toTopRingCircle) {
        toTopRingCircle.style.strokeDashoffset = String(125.66 * (1 - p));
      }
    }
    if (progressBar) progressBar.style.transform = 'scaleX(' + p.toFixed(4) + ')';

    if (y < window.innerHeight * 0.45) {
      navLinks.forEach(function (a) { a.classList.remove('active'); });
      if (navIndicator) navIndicator.classList.remove('ready');
    }

    var heroSection = document.getElementById('hero');
    if (heroSection) {
      var hp = Math.min(1, Math.max(0, y / Math.max(1, heroSection.offsetHeight)));
      heroSection.style.setProperty('--hp', hp.toFixed(3));
    }

    updateShowcase();
    updateScrollWords();

    scrollTicking = false;
  }

  function requestScrollUpdate() {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScroll);
    }
  }

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate, { passive: true });

  function closeMobileNav() {
    if (!mainNav || !navToggle) return;
    mainNav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    var icon = navToggle.querySelector('i');
    if (icon) icon.className = 'fa-solid fa-bars';
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var open = mainNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
      var icon = navToggle.querySelector('i');
      if (icon) icon.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    });
    mainNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMobileNav();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMobileNav();
    });
  }

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* Bölüm vurgusu (nav active + kayan gösterge) */
  var sectionMap = {};
  navLinks.forEach(function (a) {
    var id = a.getAttribute('href').slice(1);
    var section = document.getElementById(id);
    if (section) sectionMap[id] = a;
  });

  var navObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        navLinks.forEach(function (a) { a.classList.remove('active'); });
        var link = sectionMap[entry.target.id];
        if (link) {
          link.classList.add('active');
          moveIndicator(link);
        }
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  Object.keys(sectionMap).forEach(function (id) {
    navObserver.observe(document.getElementById(id));
  });

  /* ---------------------------------------------------------
     4) Görünüm animasyonları (reveal)
  --------------------------------------------------------- */
  var revealEls = document.querySelectorAll('.reveal');
  revealEls.forEach(function (el) {
    var siblings = el.parentElement ? el.parentElement.children : [];
    var idx = Array.prototype.indexOf.call(siblings, el);
    el.style.setProperty('--reveal-delay', Math.min(idx * 70, 350) + 'ms');
  });

  var revealObserver = new IntersectionObserver(function (entries, observer) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  revealEls.forEach(function (el) { revealObserver.observe(el); });

  /* ---------------------------------------------------------
     5) Zaman çizelgesi: scroll ile çizilen çizgi
  --------------------------------------------------------- */
  var timelines = document.querySelectorAll('.timeline');
  if ('IntersectionObserver' in window && timelines.length) {
    var timelineObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    timelines.forEach(function (t) { timelineObserver.observe(t); });
  } else {
    timelines.forEach(function (t) { t.classList.add('in-view'); });
  }

  /* ---------------------------------------------------------
     6) Kaydırmayla aydınlanan metin (Hakkımda)
  --------------------------------------------------------- */
  function updateScrollWords() {
    if (!scrollWordEls.length) return;
    var vh = window.innerHeight || 800;
    scrollWordEls.forEach(function (el) {
      var words = el._words;
      if (!words || !words.length) return;
      if (reduceMotion) {
        words.forEach(function (w) { w.style.opacity = '1'; });
        return;
      }
      var r = el.getBoundingClientRect();
      var p = (vh * 0.82 - r.top) / (Math.max(1, r.height) + vh * 0.32);
      p = Math.min(1, Math.max(0, p));
      var lit = p * words.length;
      for (var i = 0; i < words.length; i++) {
        var o = Math.min(1, Math.max(0, lit - i));
        words[i].style.opacity = (0.16 + o * 0.84).toFixed(3);
      }
    });
  }

  /* ---------------------------------------------------------
     7) Araştırma vitrini (kaydırdıkça değişen figür + adımlar)
  --------------------------------------------------------- */
  var showcase = document.querySelector('.research-showcase');
  var showcaseSlides = [];
  var showcaseSteps = [];
  var showcaseDots = [];
  var stageProgress = null;
  var showcaseActive = -1;

  if (showcase) {
    showcaseSlides = Array.prototype.slice.call(showcase.querySelectorAll('.stage-slide'));
    showcaseSteps = Array.prototype.slice.call(showcase.querySelectorAll('.research-step'));
    showcaseDots = Array.prototype.slice.call(showcase.querySelectorAll('.stage-dots span'));
    stageProgress = showcase.querySelector('.stage-progress span');
  }

  function updateShowcase() {
    if (!showcase || !showcaseSteps.length) return;

    var vh = window.innerHeight || 800;
    var center = vh * 0.5;
    var best = 0;
    var bestDist = Infinity;

    showcaseSteps.forEach(function (step, i) {
      var rect = step.getBoundingClientRect();
      var mid = rect.top + rect.height * 0.5;
      var dist = Math.abs(mid - center);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });

    if (best !== showcaseActive) {
      showcaseActive = best;
      showcaseSlides.forEach(function (slide, i) {
        slide.classList.toggle('is-active', i === best);
      });
      showcaseSteps.forEach(function (step, i) {
        step.classList.toggle('is-current', i === best);
      });
      showcaseDots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === best);
      });
    }

    var activeRect = showcaseSteps[best].getBoundingClientRect();
    var sp = Math.min(1, Math.max(0, (center - activeRect.top) / Math.max(1, activeRect.height)));
    showcase.style.setProperty('--sp', sp.toFixed(3));

    if (stageProgress) {
      var sr = showcase.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (center - sr.top) / Math.max(1, sr.height)));
      stageProgress.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }
  }

  /* ---------------------------------------------------------
     8) Yayın filtresi (Tümü / Makale / Bildiri / Tez)
  --------------------------------------------------------- */
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  var pubList = document.querySelector('.pub-list');

  if (pubList && filterBtns.length) {
    var pubItems = Array.prototype.slice.call(pubList.querySelectorAll('.pub-item'));
    var yearHeadings = Array.prototype.slice.call(pubList.querySelectorAll('.pub-year'));

    var itemType = function (item) {
      var b = item.querySelector('.pub-badge');
      if (b && b.classList.contains('badge-conf')) return 'conf';
      if (b && b.classList.contains('badge-thesis')) return 'thesis';
      return 'article';
    };

    var groups = yearHeadings.map(function (yh) {
      var items = [];
      var el = yh.nextElementSibling;
      while (el && !el.classList.contains('pub-year')) {
        if (el.classList.contains('pub-item')) items.push(el);
        el = el.nextElementSibling;
      }
      return { year: yh, items: items };
    });

    var counts = { all: pubItems.length, article: 0, conf: 0, thesis: 0 };
    pubItems.forEach(function (it) { counts[itemType(it)]++; });
    filterBtns.forEach(function (btn) {
      var key = btn.getAttribute('data-filter');
      var c = btn.querySelector('.filter-count');
      if (c && counts[key] !== undefined) c.textContent = String(counts[key]);
    });

    var hideEl = function (el) {
      clearTimeout(el._ft);
      el.classList.add('filter-out');
      el._ft = setTimeout(function () { el.hidden = true; }, 230);
    };

    var showEl = function (el) {
      clearTimeout(el._ft);
      if (el.hidden) {
        el.hidden = false;
        el.classList.add('visible');
        el.classList.add('filter-out');
        void el.offsetWidth;
        requestAnimationFrame(function () { el.classList.remove('filter-out'); });
      } else {
        el.classList.remove('filter-out');
      }
    };

    var applyFilter = function (filter) {
      groups.forEach(function (g) {
        var anyVisible = false;
        g.items.forEach(function (it) {
          var match = filter === 'all' || itemType(it) === filter;
          if (match) {
            anyVisible = true;
            showEl(it);
          } else {
            hideEl(it);
          }
        });
        if (anyVisible) showEl(g.year);
        else hideEl(g.year);
      });
    };

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        applyFilter(filter);
      });
    });
  }

  /* ---------------------------------------------------------
     9) Projeler: yatay kaydırmalı galeri (karusel)
  --------------------------------------------------------- */
  var track = document.getElementById('projects-track');
  var prevBtn = document.getElementById('proj-prev');
  var nextBtn = document.getElementById('proj-next');

  if (track && prevBtn && nextBtn) {
    var stepSize = function () {
      var card = track.querySelector('.project-card');
      if (!card) return track.clientWidth * 0.8;
      var cs = getComputedStyle(track);
      var gap = parseFloat(cs.columnGap || cs.gap) || 16;
      return card.getBoundingClientRect().width + gap;
    };
    var updateCarouselButtons = function () {
      var max = track.scrollWidth - track.clientWidth - 2;
      prevBtn.disabled = track.scrollLeft <= 2;
      nextBtn.disabled = track.scrollLeft >= max;
    };
    prevBtn.addEventListener('click', function () {
      track.scrollBy({ left: -stepSize(), behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    nextBtn.addEventListener('click', function () {
      track.scrollBy({ left: stepSize(), behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    track.addEventListener('scroll', function () {
      requestAnimationFrame(updateCarouselButtons);
    }, { passive: true });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); nextBtn.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prevBtn.click(); }
    });
    window.addEventListener('resize', updateCarouselButtons);
    updateCarouselButtons();
  }

  /* ---------------------------------------------------------
     10) Başlatma
  --------------------------------------------------------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  applyTheme(doc.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  applyLang(currentLang());
  updateShowcase();
  updateScroll();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      var activeLink = document.querySelector('.main-nav a.active');
      if (activeLink) moveIndicator(activeLink);
    });
  }
})();