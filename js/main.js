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
     10) Hero görseli — "7" parçacık animasyonu
     Kaynak: konferans/01 · intro-seven sahnesi. Işık noktaları
     saçılmış halden toplanarak el yazısıyla bir "7" oluşturur,
     bekler, dağılır ve döngüye girer. Zemin şeffaftır; renkler
     referans palettir (koyu temada birebir, açık temada aynı
     tonların koyu varyantı).
     --------------------------------------------------------- */
  var sevenCanvas = document.querySelector('.hero-seven');
  if (sevenCanvas) initSevenParticles(sevenCanvas);

  function initSevenParticles(canvas) {
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 28×28 el yazısı "7" ızgarası (satır satır, 0–255 yoğunluk)
    var DIGIT = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,35,60,85,107,117,116,113,110,107,101,92,83,66,24,0,0,0,0,0,0,0,0,0,0,0,8,60,125,177,206,225,239,245,244,243,241,240,236,232,226,207,132,23,0,0,0,0,0,0,0,0,0,36,121,194,242,255,255,255,255,255,255,255,255,255,255,255,255,255,199,57,0,0,0,0,0,0,0,0,0,111,226,255,255,250,231,215,201,197,202,209,216,225,245,255,255,255,173,41,0,0,0,0,0,0,0,0,0,115,224,237,198,140,95,70,54,49,54,62,71,98,180,255,255,208,87,0,0,0,0,0,0,0,0,0,0,40,110,111,61,14,0,0,0,0,0,0,0,62,193,255,239,129,15,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,9,125,239,255,177,49,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,67,196,255,219,94,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,33,151,247,249,150,26,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,12,117,228,255,205,74,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,87,207,255,243,135,16,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,51,177,255,255,189,59,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,121,238,255,223,105,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,48,185,255,248,148,28,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,107,232,255,201,69,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,47,178,255,246,135,13,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,20,127,236,255,209,72,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,10,107,216,255,254,155,24,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,87,204,255,255,210,85,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,44,175,255,255,229,122,16,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,72,212,255,238,142,32,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,41,158,206,148,44,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,41,66,31,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];

    var tau = Math.PI * 2, duration = 10, still = 4.6;
    var sin = Math.sin, cos = Math.cos;
    function ease(x) { return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); }
    var seed = 7027;
    function rand() { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296; }

    // Referans palet ("7" animasyonu): turkuaz, mavi, nane, kehribar
    var PALETTES = {
      dark: ['32,241,215', '86,173,255', '169,255,246', '255,187,91'],
      light: ['0,150,134', '40,112,204', '24,146,134', '186,116,16']
    };
    function makeSprite(rgb) {
      var c = document.createElement('canvas');
      c.width = c.height = 48;
      var k = c.getContext('2d');
      var g = k.createRadialGradient(24, 24, 0, 24, 24, 24);
      [[0, 1], [0.14, 1], [0.23, 0.77], [0.35, 0.22], [0.58, 0.06], [1, 0]].forEach(function (s) {
        g.addColorStop(s[0], 'rgba(' + rgb + ',' + s[1] + ')');
      });
      k.fillStyle = g;
      k.fillRect(0, 0, 48, 48);
      return c;
    }
    var sprites = {};
    Object.keys(PALETTES).forEach(function (th) {
      sprites[th] = PALETTES[th].map(function (rgb) { return makeSprite(rgb); });
    });
    var TRAILS = { dark: ['#29efcf', '#43bafa'], light: ['#0b8f7f', '#2b6fc9'] };

    // Parçacıklar: '7' ızgarasındaki her hücre, yoğunluğu kadar nokta üretir
    var points = [];
    for (var gy = 0; gy < 28; gy++) {
      for (var gx = 0; gx < 28; gx++) {
        var v = DIGIT[gy * 28 + gx];
        if (!v) continue;
        var reps = Math.ceil(19 * v / 255);
        for (var j = 0; j < reps; j++) {
          var u = gx + rand(), w = gy + rand(), z = (rand() - 0.5) * 45;
          var a0 = rand() * tau, r0 = 229 + rand() * 106;
          points.push({
            x: (u - 14) * 25, y: (w - 15.3) * 25, z: z, a: a0, r: r0,
            phase: rand(), size: 4.5 + rand() * 9,
            color: rand() < 0.16 ? 2 : rand() < (w - 4) / 26 ? 1 : 0,
            delay: 0.54 * (w - 4) / 22 + 0.46 * rand()
          });
        }
      }
    }
    var stars = [];
    for (var s = 0; s < 385; s++) {
      stars.push({ x: rand() * 800, y: rand() * 900, p: rand() * tau, s: Math.pow(rand(), 3) * 8 + 2 });
    }

    var running = false, inView = true, job = 0, begin = 0, at = 0, prev = -1;

    function currentTheme() { return doc.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }

    function draw(t) {
      if (!canvas.width) return;
      var th = currentTheme();
      var ink = sprites[th];
      var sx = canvas.width / 800, sy = canvas.height / 900;
      var a = t * tau / duration;

      ctx.setTransform(sx, 0, 0, sy, 0, 0);
      ctx.clearRect(0, 0, 800, 900);
      ctx.globalCompositeOperation = th === 'dark' ? 'lighter' : 'source-over';
      ctx.globalAlpha = 1;

      function dot(x, y, r, c, b) {
        ctx.globalAlpha = b * ease(x / 105) * ease((800 - x) / 72) * ease(y / 80) * ease((900 - y) / 80);
        ctx.drawImage(ink[c], x - r, y - r, r * 2, r * 2);
      }

      // Yıldız tozu
      for (var i = 0; i < stars.length; i++) {
        var st = stars[i];
        dot(st.x + 11 * cos(a + st.p), st.y + 14 * sin(a + st.p), st.s, 1, 0.38 + 0.24 * sin(2 * a + st.p));
      }

      // İki yörüngede ilerleyen ince ışık izleri
      var trails = TRAILS[th];
      for (var oj = 0; oj < 2; oj++) {
        for (var k = 0; k < 18; k++) {
          var x0 = 0, y0 = 0;
          var b = k / 18 * tau + 0.4 * sin(a);
          var ang = (oj ? -0.64 : 0.49) + 0.08 * cos(a + oj);
          var ca = cos(ang), sa = sin(ang);
          ctx.lineWidth = 0.85;
          ctx.strokeStyle = trails[oj];
          ctx.beginPath();
          for (var q = 0; q <= 150; q++) {
            var uu = q / 150 * tau;
            var rr = 335 + 19 * sin(3 * uu + b + a) + 13 * cos(b);
            var xx = rr * cos(uu), yy = (241 + 28 * cos(b)) * sin(uu) + 24 * sin(uu * 2 + a + b);
            x0 = 403 + xx * ca - yy * sa;
            y0 = 443 + xx * sa + yy * ca;
            ctx.lineTo(x0, y0);
            if (k % 3 === 0 && (q + 7 * k) % 17 === 0) dot(x0, y0, 5 + k * 0.19, oj, 0.52);
          }
          ctx.globalAlpha = 0.105;
          ctx.stroke();
        }
      }

      // "7" parçacıkları: saçılmış yörüngeden hedefe yaklaşır, sonra dağılır
      for (var n = 0; n < points.length; n++) {
        var p = points[n];
        var f = ease((t - 0.12 - 1.58 * p.delay) / 1.56) * (1 - ease((t - 7.04 - 1.38 * p.phase) / 1.58));
        var u2 = p.a + a * 2 + p.r * 0.011;
        var b2 = 1.2 * sin(u2 * 2 + a) + p.phase * 5;
        var r2 = p.r + 25 * cos(b2), v2 = r2 * sin(u2);
        var ox = r2 * cos(u2), oy = v2 * 0.86 + 53 * cos(b2 + u2), oz = 117 * sin(u2) + 65 * sin(b2);
        var theta = 0.15 * sin(a * 2);
        var tx = p.x * cos(theta) + p.z * sin(theta);
        var tz = p.z * cos(theta) - p.x * sin(theta);
        var zz = oz + (tz - oz) * f;
        var depth = 1050 / (1050 - zz);
        var px = 400 + (ox + (tx - ox) * f) * depth;
        var py = 445 + (oy + (p.y - oy) * f) * depth + 6 * sin(a);
        dot(px, py, p.size * depth, p.color, (0.39 + 0.32 * f) * (0.84 + 0.16 * sin(a * 3 + p.a)));
      }

      // Çevrede dönen iri parıltılar (her 5.'si kehribar)
      for (var h = 0; h < 15; h++) {
        var hu = a + tau * h / 15, hr = 322 + 24 * cos(h * 4 + a);
        dot(400 + cos(hu) * hr, 445 + sin(hu) * hr * 0.96, 14 + 8 * cos(a + h), h % 5 === 0 ? 3 : 0, 0.82);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    function resize() {
      var cssW = canvas.clientWidth;
      if (!cssW) return;
      var w = Math.round(cssW * Math.min(window.devicePixelRatio || 1, 2));
      if (canvas.width !== w) {
        canvas.width = w;
        canvas.height = Math.round(w * 900 / 800);
      }
      if (!running) draw(at || still);
    }

    function frame(now) {
      if (!running) return;
      if (now - prev > 1000 / 32) {
        at = ((now - begin) / 1000) % duration;
        draw(at);
        prev = now;
      }
      job = requestAnimationFrame(frame);
    }
    function start(reset) {
      cancelAnimationFrame(job);
      if (reduceMotion || !inView || document.hidden) { draw(still); return; }
      if (reset) at = 0;
      begin = performance.now() - 1000 * at;
      prev = -1;
      running = true;
      job = requestAnimationFrame(frame);
    }
    function stop() { running = false; cancelAnimationFrame(job); }

    resize();
    if (reduceMotion) draw(still);
    else start(true);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView && !reduceMotion) start(false); else stop();
      }, { threshold: 0.05 }).observe(canvas);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else if (!reduceMotion && inView) start(false);
    });
    var resizeTimer = 0;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { resize(); if (!running) draw(at || still); }, 150);
    });
  }

  /* ---------------------------------------------------------
     11) Araştırma sahnesi — yıldız tozu ve yörünge izleri
     "7" sahnesindeki gibi: sahnede süzülen parıltılı yıldızlar
     ve yavaşça dalgalanan yörünge izleri. Tuval, slayt
     görsellerinin arkasında şeffaf zeminde çalışır; renkler
     referans palettir.
     --------------------------------------------------------- */
  var stageStars = document.querySelector('.stage-stars');
  if (stageStars) initStageStars(stageStars);

  function initStageStars(canvas) {
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var TAU = Math.PI * 2;
    var DUR = 16;
    var seed = 5027;
    function rand() { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296; }

    function sprite(rgb) {
      var c = document.createElement('canvas');
      c.width = c.height = 32;
      var k = c.getContext('2d');
      var g = k.createRadialGradient(16, 16, 0, 16, 16, 16);
      [[0, 1], [0.16, 1], [0.3, 0.65], [0.5, 0.18], [0.75, 0.04], [1, 0]].forEach(function (s) {
        g.addColorStop(s[0], 'rgba(' + rgb + ',' + s[1] + ')');
      });
      k.fillStyle = g;
      k.fillRect(0, 0, 32, 32);
      return c;
    }
    var inks = {
      teal: sprite('50,241,215'),
      blue: sprite('86,173,255'),
      mint: sprite('169,255,246'),
      amber: sprite('255,187,91')
    };
    var keys = ['teal', 'teal', 'teal', 'blue', 'blue', 'mint', 'amber'];

    var stars = [];
    seed = 5027;
    for (var i = 0; i < 64; i++) {
      stars.push({
        nx: rand(), ny: rand(), p: rand() * TAU, tw: 1.1 + rand() * 1.8,
        s: 1.3 + Math.pow(rand(), 2.2) * 5.2,
        color: keys[Math.floor(rand() * keys.length)],
        amp: 0.38 + rand() * 0.5
      });
    }

    var running = false, inView = true, job = 0, begin = 0, prev = -1, at = 0;
    var cw = 0, ch = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      cw = w; ch = h;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      if (!running) draw(at || 3.2);
    }

    function draw(t) {
      var w = canvas.width, h = canvas.height;
      if (!w || !h) return;
      var sc = dpr;
      var a = t * TAU / DUR;

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';

      function dot(x, y, r, key, b) {
        if (b <= 0.01) return;
        ctx.globalAlpha = b > 1 ? 1 : b;
        ctx.drawImage(inks[key], x - r, y - r, r * 2, r * 2);
      }

      // İki yörünge izi: hafifçe dalgalanan elipsler + üzerlerinde süzülen noktalar
      for (var j = 0; j < 2; j++) {
        var rx = w * 0.41 + Math.sin(a * 0.5 + j * 2.1) * w * 0.012;
        var ry = h * 0.3 + Math.cos(a * 0.43 + j) * h * 0.014;
        var cy = h * 0.44;
        ctx.strokeStyle = j ? 'rgb(86,173,255)' : 'rgb(50,241,215)';
        ctx.lineWidth = Math.max(0.6, sc * 0.7);
        ctx.globalAlpha = 0.075;
        ctx.beginPath();
        ctx.ellipse(w / 2, cy, rx, ry, 0, 0, TAU);
        ctx.stroke();
        for (var k = 0; k < 14; k++) {
          var u = (j ? -0.7 : 0.9) * a + TAU * k / 14 + j * 0.6;
          var px = w / 2 + Math.cos(u) * rx;
          var py = cy + Math.sin(u) * ry;
          var pr = (1.4 + 1.7 * Math.abs(Math.sin(u * 2 + a))) * sc;
          dot(px, py, pr, j ? 'blue' : 'teal', 0.3 + 0.22 * Math.sin(a * 2 + k * 1.3 + j));
        }
      }
      ctx.globalAlpha = 1;

      // Yıldız tozu: sahnede yavaşça süzülüp parıldar
      for (var n = 0; n < stars.length; n++) {
        var st = stars[n];
        var x = st.nx * w + Math.cos(a + st.p) * 9 * sc;
        var y = st.ny * h + Math.sin(a * 1.1 + st.p) * 11 * sc;
        var alpha = st.amp * (0.3 + 0.5 * (0.5 + 0.5 * Math.sin(a * st.tw + st.p)));
        dot(x, y, st.s * sc * 1.55, st.color, alpha);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    function frame(now) {
      if (!running) return;
      if (now - prev > 1000 / 30) {
        at = ((now - begin) / 1000) % DUR;
        draw(at);
        prev = now;
      }
      job = requestAnimationFrame(frame);
    }
    function start() {
      cancelAnimationFrame(job);
      if (reduceMotion || !inView || document.hidden) { draw(3.2); return; }
      begin = performance.now() - 1000 * at;
      prev = -1;
      running = true;
      job = requestAnimationFrame(frame);
    }
    function stop() { running = false; cancelAnimationFrame(job); }

    // Not: yıldızlar normalize koordinatlarla çizilir; resize bir sonraki karede yansır
    resize();
    if (reduceMotion) draw(3.2);
    else start();

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView && !reduceMotion) start(); else stop();
      }, { threshold: 0.05 }).observe(canvas);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else if (!reduceMotion && inView) start();
    });
    var resizeTimer = 0;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { resize(); if (!running) draw(at || 3.2); }, 150);
    });
  }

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