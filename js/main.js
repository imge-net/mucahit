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
    tr: 'Dr. Mücahit Soylu — İnönü Üniversitesi, Yazılım Mühendisliği Bölümü',
    en: 'Dr. Mücahit Soylu — Assistant Professor of Software Engineering, İnönü University'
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
    if (lang !== 'tr' && lang !== 'en') lang = 'en';
    doc.setAttribute('lang', lang);

    document.querySelectorAll('[data-tr]').forEach(function (el) {
      var value = el.getAttribute('data-' + lang);
      if (value !== null) el.textContent = value;
    });
    document.querySelectorAll('[data-tr-aria]').forEach(function (el) {
      var value = el.getAttribute('data-' + lang + '-aria');
      if (value !== null) el.setAttribute('aria-label', value);
    });

    document.title = (ACADEMIC && ACADEMIC.seo && ACADEMIC.seo.title && ACADEMIC.seo.title[lang]) || TITLES[lang];
    if (ACADEMIC && ACADEMIC.seo && ACADEMIC.seo.description) {
      var desc = ACADEMIC.seo.description[lang];
      var md = document.querySelector('meta[name="description"]');
      if (md) md.setAttribute('content', desc);
      var ogt = document.querySelector('meta[property="og:title"]');
      if (ogt) ogt.setAttribute('content', document.title);
      var ogd = document.querySelector('meta[property="og:description"]');
      if (ogd) ogd.setAttribute('content', desc);
    }

    if (langTr && langEn) {
      langTr.setAttribute('aria-pressed', String(lang === 'tr'));
      langEn.setAttribute('aria-pressed', String(lang === 'en'));
    }

    try {
      localStorage.setItem('ms-lang', lang);
      if (/[?&]lang=(tr|en)\b/.test(window.location.search) && window.history && history.replaceState) {
        history.replaceState(null, '', window.location.pathname + window.location.search.replace(/([?&]lang=)(tr|en)\b/, '$1' + lang) + window.location.hash);
      }
    } catch (e) { /* yoksay */ }

    applyFilterLabels();
    rebuildScrollWords();
    updateScrollWords();

    var activeLink = document.querySelector('.main-nav a.active');
    if (activeLink) moveIndicator(activeLink);
  }

  function currentLang() {
    try {
      var m = (window.location.search || '').match(/[?&]lang=(tr|en)\b/);
      if (m) return m[1];
      var stored = localStorage.getItem('ms-lang');
      if (stored === 'tr' || stored === 'en') return stored;
    } catch (e) { /* yoksay */ }
    return 'en';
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
        var link = sectionMap[entry.target.id] || sectionMap[navExtraMap[entry.target.id]];
        if (!link) return;
        navLinks.forEach(function (a) { a.classList.remove('active'); });
        link.classList.add('active');
        moveIndicator(link);
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  Object.keys(sectionMap).forEach(function (id) {
    navObserver.observe(document.getElementById(id));
  });
  var navExtraMap = { education: 'about', experience: 'about', selected: 'publications', news: 'publications' };
  Object.keys(navExtraMap).forEach(function (id) {
    var el = document.getElementById(id);
    if (el) navObserver.observe(el);
  });

  /* ---------------------------------------------------------
     4) Görünüm animasyonları (reveal)
  --------------------------------------------------------- */
  var revealObserver = new IntersectionObserver(function (entries, observer) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  function setupReveals(scope) {
    var els = (scope || document).querySelectorAll('.reveal:not(.visible)');
    Array.prototype.forEach.call(els, function (el) {
      var siblings = el.parentElement ? el.parentElement.children : [];
      var idx = Array.prototype.indexOf.call(siblings, el);
      el.style.setProperty('--reveal-delay', Math.min(idx * 70, 350) + 'ms');
      revealObserver.observe(el);
    });
  }
  setupReveals(document);

  /* ---------------------------------------------------------
     5) Zaman çizelgesi: scroll ile çizilen çizgi
  --------------------------------------------------------- */
  var timelineObserver = null;
  if ('IntersectionObserver' in window) {
    timelineObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
  }
  function setupTimelines(scope) {
    var tls = (scope || document).querySelectorAll('.timeline:not(.in-view)');
    Array.prototype.forEach.call(tls, function (t) {
      if (timelineObserver) timelineObserver.observe(t); else t.classList.add('in-view');
    });
  }
  setupTimelines(document);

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
  var stageScenes = [];

  function collectShowcase() {
    if (!showcase) return;
    showcaseSlides = Array.prototype.slice.call(showcase.querySelectorAll('.stage-slide'));
    showcaseSteps = Array.prototype.slice.call(showcase.querySelectorAll('.research-step'));
    showcaseDots = Array.prototype.slice.call(showcase.querySelectorAll('.stage-dots span'));
    stageProgress = showcase.querySelector('.stage-progress span');
  }
  collectShowcase();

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
      stageScenes.forEach(function (sc, i) {
        if (sc) sc.activate(i === best);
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
     9) Projeler: yatay kaydırmalı galeri (karusel)
  --------------------------------------------------------- */
  var track = document.getElementById('projects-track');
  var prevBtn = document.getElementById('proj-prev');
  var nextBtn = document.getElementById('proj-next');
  var refreshCarouselButtons = function () {};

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
    refreshCarouselButtons = updateCarouselButtons;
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
     11) Araştırma sahnesi — "7" gibi oluşan graf parçacıkları
     Hero'daki 7 sahnesiyle aynı motor: ışık noktaları saçılmış
     yörüngeden toplanarak az düğümlü bir graf kurar, bekler,
     dağılır ve döngüye girer. Sahnenin etkin slaytının tuvali
     çalışır; renkler referans palettir (koyu sahne zemini).
     --------------------------------------------------------- */
  var SHAPES = {
    partition: {
      seed: 6101, scale: 1.3,
      nodes: [
        { x: 215, y: 240, r: 24, c: 0 }, { x: 335, y: 288, r: 24, c: 0 },
        { x: 200, y: 425, r: 24, c: 0 }, { x: 320, y: 458, r: 24, c: 0 },
        { x: 487, y: 243, r: 24, c: 1 }, { x: 603, y: 288, r: 24, c: 1 },
        { x: 472, y: 430, r: 24, c: 1 }, { x: 588, y: 460, r: 24, c: 1 }
      ],
      edges: [
        [215, 240, 335, 288, 0, 0.86], [335, 288, 320, 458, 0, 0.86],
        [320, 458, 200, 425, 0, 0.86], [200, 425, 215, 240, 0, 0.86],
        [215, 240, 320, 458, 0, 0.86],
        [487, 243, 603, 288, 1, 0.86], [603, 288, 588, 460, 1, 0.86],
        [588, 460, 472, 430, 1, 0.86], [472, 430, 487, 243, 1, 0.86],
        [487, 243, 588, 460, 1, 0.86],
        [335, 288, 487, 243, 3, 0.96], [320, 458, 472, 430, 3, 0.96]
      ]
    },
    gnn: {
      seed: 6202, scale: 1.24, dy: -11,
      nodes: [
        { x: 210, y: 250, r: 22, c: 1 }, { x: 210, y: 345, r: 22, c: 3 }, { x: 210, y: 440, r: 22, c: 1 },
        { x: 400, y: 215, r: 22, c: 0 }, { x: 400, y: 315, r: 22, c: 0 },
        { x: 400, y: 415, r: 22, c: 3 }, { x: 400, y: 515, r: 22, c: 0 },
        { x: 590, y: 250, r: 22, c: 2 }, { x: 590, y: 345, r: 22, c: 3 }, { x: 590, y: 440, r: 22, c: 2 }
      ],
      edges: [
        [210, 250, 400, 215, 1, 0.82], [210, 250, 400, 315, 1, 0.82],
        [210, 345, 400, 315, 1, 0.82], [210, 440, 400, 415, 1, 0.82],
        [210, 440, 400, 515, 1, 0.82],
        [400, 215, 590, 250, 0, 0.82], [400, 315, 590, 250, 0, 0.82],
        [400, 315, 590, 345, 0, 0.82], [400, 515, 590, 440, 0, 0.82],
        [210, 345, 400, 415, 3, 1], [400, 415, 590, 345, 3, 1]
      ]
    },
    cyber: {
      seed: 6303, scale: 1.28, dy: -19,
      nodes: [
        { x: 400, y: 355, r: 30, c: 3 },
        { x: 225, y: 245, r: 23, c: 1 },
        { x: 580, y: 235, r: 23, c: 0 },
        { x: 235, y: 480, r: 23, c: 0 },
        { x: 585, y: 470, r: 23, c: 1 }
      ],
      edges: [
        [400, 355, 225, 245, 3, 1], [400, 355, 580, 235, 0, 0.82],
        [400, 355, 235, 480, 0, 0.82], [400, 355, 585, 470, 3, 1],
        [225, 245, 235, 480, 1, 0.75], [580, 235, 585, 470, 0, 0.7],
        [225, 245, 580, 235, 1, 0.65]
      ]
    },
    viz: {
      seed: 6404, scale: 1.14, dx: -16, dy: 10,
      nodes: [
        { x: 400, y: 350, r: 32, c: 0 },
        { x: 400, y: 165, r: 22, c: 1 },
        { x: 623, y: 292, r: 22, c: 0 },
        { x: 538, y: 505, r: 22, c: 3 },
        { x: 262, y: 505, r: 22, c: 2 },
        { x: 177, y: 292, r: 22, c: 3 },
        { x: 672, y: 470, r: 15, c: 0 }
      ],
      edges: [
        [400, 350, 400, 165, 1, 0.86], [400, 350, 623, 292, 0, 0.86],
        [400, 350, 538, 505, 3, 0.92], [400, 350, 262, 505, 2, 0.86],
        [400, 350, 177, 292, 3, 0.92], [538, 505, 672, 470, 3, 0.85]
      ]
    }
  };

  var shapeCanvases = document.querySelectorAll('.stage-shape');
  if (shapeCanvases.length) {
    Array.prototype.forEach.call(shapeCanvases, function (cv) {
      var scene = initShapeScene(cv, SHAPES[cv.getAttribute('data-shape')]);
      if (scene) stageScenes.push(scene);
    });
    if ('IntersectionObserver' in window && showcase) {
      new IntersectionObserver(function (entries) {
        var vis = entries[0].isIntersecting;
        stageScenes.forEach(function (sc) { sc.setVisible(vis); });
      }, { threshold: 0.05 }).observe(showcase.querySelector('.showcase-stage'));
    }
  }

  function initShapeScene(canvas, def) {
    var ctx = canvas.getContext('2d');
    if (!ctx || !def) return null;

    var LW = 800, LH = 680, CX = 400, CY = 356;
    var TAU = Math.PI * 2, DURATION = 10, HOLD = 7.04;
    var seed = def.seed || 7027;
    function rand() { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296; }
    function ease(x) { return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); }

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
    // 0 turkuaz, 1 mavi, 2 nane, 3 kehribar — koyu temada referans palet,
    // açık temada aynı tonların açık zeminde okunur koyu varyantı
    var PALETTES = {
      dark: ['32,241,215', '86,173,255', '169,255,246', '255,187,91'],
      light: ['0,150,134', '40,112,204', '24,146,134', '186,116,16']
    };
    var sprites = {};
    Object.keys(PALETTES).forEach(function (th) {
      sprites[th] = PALETTES[th].map(makeSprite);
    });
    function currentTheme() { return doc.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }

    // --- hedef noktalar: düğüm diskleri + kenar çizgileri
    // Şekil, tuvali dolduracak şekilde ölçeklenir (def.scale / dx / dy)
    var K = def.scale || 1, DX = def.dx || 0, DY = def.dy || 0;
    function mx(x) { return CX + DX + (x - CX) * K; }
    function my(y) { return CY + DY + (y - CY) * K; }

    var points = [];
    function addPoint(x, y, c, s, w) {
      points.push({
        x: x - CX, y: y - CY, c: c, s: s * K, w: w,
        a: rand() * TAU, r: 260 + rand() * 140,
        z: (rand() - 0.5) * 45, phase: rand(),
        delay: 0.54 * Math.min(1, Math.max(0, (y - 100) / 480)) + 0.46 * rand()
      });
    }
    def.nodes.forEach(function (n) {
      var nx = mx(n.x), ny = my(n.y), nr = n.r * K;
      var step = 4.2 * K;
      for (var gy = -nr; gy <= nr; gy += step) {
        for (var gx = -nr; gx <= nr; gx += step) {
          var jx = gx + (rand() - 0.5) * step, jy = gy + (rand() - 0.5) * step;
          var dd = Math.sqrt(jx * jx + jy * jy) / nr;
          if (dd > 1) continue;
          if (rand() > 0.55 + 0.45 * (1 - dd * dd)) continue;
          addPoint(nx + jx, ny + jy, n.c, (5.4 + rand() * 4.4) * (1.04 - 0.28 * dd), 1);
        }
      }
    });
    (def.edges || []).forEach(function (e) {
      var x1 = mx(e[0]), y1 = my(e[1]), x2 = mx(e[2]), y2 = my(e[3]), c = e[4], w = e[5] || 0.72;
      var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
      var ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      var n = Math.max(1, Math.round(len / 5));
      for (var i = 0; i < n; i++) {
        var d0 = (i + 0.5) * len / n;
        for (var k = 0; k < 2; k++) {
          var off = (rand() - 0.5) * 5.5;
          var al = d0 + (rand() - 0.5) * (len / n);
          addPoint(x1 + ux * al + nx * off, y1 + uy * al + ny * off, c, 4.0 + rand() * 2.6, w);
        }
      }
    });

    function draw(t) {
      var cw = canvas.width, chh = canvas.height;
      if (!cw || !chh) return;
      var th = currentTheme();
      var ink = sprites[th];
      var light = th === 'light';
      var sc = Math.min(cw / LW, chh / LH);
      var ox = (cw - LW * sc) / 2, oy = (chh - LH * sc) / 2;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cw, chh);
      ctx.setTransform(sc, 0, 0, sc, ox, oy);
      ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
      ctx.globalAlpha = 1;
      var a = t * TAU / DURATION;

      function dot(x, y, r, c, b) {
        ctx.globalAlpha = b * ease(x / 105) * ease((LW - x) / 72) * ease(y / 80) * ease((LH - y) / 80);
        ctx.drawImage(ink[c], x - r, y - r, r * 2, r * 2);
      }

      // Parçacıklar: saçılmış yörüngeden hedefe yaklaşıp grafı kurar, sonra dağılır
      for (var n = 0; n < points.length; n++) {
        var p = points[n];
        var f = ease((t - 0.08 - 1.15 * p.delay) / 1.25) * (1 - ease((t - HOLD - 1.38 * p.phase) / 1.58));
        var u2 = p.a + a * 2 + p.r * 0.011;
        var b2 = 1.2 * Math.sin(u2 * 2 + a) + p.phase * 5;
        var r2 = p.r + 25 * Math.cos(b2), v2 = r2 * Math.sin(u2);
        var ox = r2 * Math.cos(u2), oy = (v2 * 0.86 + 53 * Math.cos(b2 + u2)) * 0.8, oz = 117 * Math.sin(u2) + 65 * Math.sin(b2);
        var theta = 0.15 * Math.sin(a * 2);
        var tx = p.x * Math.cos(theta) + p.z * Math.sin(theta);
        var tz = p.z * Math.cos(theta) - p.x * Math.sin(theta);
        var zz = oz + (tz - oz) * f;
        var depth = 1050 / (1050 - zz);
        var fx = CX + (ox + (tx - ox) * f) * depth;
        var fy = CY + (oy + (p.y - oy) * f) * depth + 6 * Math.sin(a);
        var alpha = p.w * (0.39 + 0.32 * f) * (0.84 + 0.16 * Math.sin(a * 3 + p.a));
        if (light) alpha = alpha * 1.16;
        dot(fx, fy, p.s * depth, p.c, alpha);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    var active = false, visible = true, running = false, job = 0, begin = 0, at = 0, prev = -1;

    function resize() {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var nw = Math.round(w * dpr), nh = Math.round(h * dpr);
      if (canvas.width !== nw || canvas.height !== nh) {
        canvas.width = nw;
        canvas.height = nh;
      }
    }

    function frame(now) {
      if (!running) return;
      if (now - prev > 1000 / 32) {
        at = ((now - begin) / 1000) % DURATION;
        draw(at);
        prev = now;
      }
      job = requestAnimationFrame(frame);
    }

    function sync() {
      var should = active && visible && !document.hidden && !reduceMotion;
      if (should) {
        if (!running) {
          begin = performance.now() - at * 1000;
          prev = -1;
          running = true;
          job = requestAnimationFrame(frame);
        }
      } else {
        running = false;
        cancelAnimationFrame(job);
        if (active && reduceMotion && canvas.width) draw(HOLD);
      }
    }

    resize();
    document.addEventListener('visibilitychange', sync);
    // Tema değişince (açık/koyu) sahne paleti de değişir; duraklamışsa anında yeniden çiz
    new MutationObserver(function () {
      if (!running && active && canvas.width) draw(at || HOLD);
    }).observe(doc, { attributes: true, attributeFilter: ['data-theme'] });
    var resizeTimer = 0;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        resize();
        if (!running && active && canvas.width) draw(at || HOLD);
      }, 150);
    });

    return {
      activate: function (on) {
        active = on;
        if (on) {
          at = 0;
          resize();
          if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
        sync();
      },
      setVisible: function (v) { visible = v; sync(); }
    };
  }

  /* =========================================================
     11b) Akademik veri kaynağı (data/academic.json) ve bölüm render'ı
     Tüm akademik listeler tek JSON kaynağından beslenir; görsel
     bileşenler mevcut CSS sınıflarıyla (card, pub-item, timeline...)
     oluşturulur, böylece tasarım dili değişmez.
  ========================================================= */
  var ACADEMIC = null;
  var AREA_BY_ID = {};

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pair(t) { return (typeof t === 'string') ? { en: t, tr: t } : t; }
  function iAttr(obj) {
    var p = pair(obj);
    return ' data-tr="' + escHtml(p.tr) + '" data-en="' + escHtml(p.en) + '"';
  }
  function lObj(obj) { return pair(obj); }
  function clip(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1).trim() + '…' : s; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtMonthDay(iso) {
    if (!iso || iso.length < 10) return null;
    var d = parseInt(iso.slice(8, 10), 10), m = parseInt(iso.slice(5, 7), 10), y = iso.slice(0, 4);
    if (!d || !m) return null;
    var trM = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    var enM = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return {
      en: d + ' ' + enM[m - 1] + ' ' + y,
      tr: d + ' ' + trM[m - 1] + ' ' + y
    };
  }

  /* ---------- yardımcılar: AOs / yayın bağlantıları ---------- */
  function pubPrimaryUrl(p) {
    var l = p.links || {};
    return l.doi || l.landing || l.scholar || null;
  }
  function pubAuthorsHtml(p) {
    return (p.authors || []).map(function (a) {
      return a.me ? '<strong>' + escHtml(a.n) + '</strong>' : escHtml(a.n);
    }).join(', ');
  }
  function pubIndexLabel(p) {
    var parts = [];
    if (p.index) parts.push(p.index);
    if (p.quartile) parts.push(p.quartile);
    return parts.join(' · ');
  }
  var OA_LABEL = {
    gold: { en: 'Open Access (Gold)', tr: 'Açık Erişim (Gold)' },
    green: { en: 'Open Access (Green, repository copy)', tr: 'Açık Erişim (Green, depo kopyası)' },
    bronze: { en: 'Open Access (Bronze)', tr: 'Açık Erişim (Bronze)' },
    diamond: { en: 'Open Access (Diamond)', tr: 'Açık Erişim (Diamond)' },
    hybrid: { en: 'Open Access (Hybrid)', tr: 'Açık Erişim (Hybrid)' },
    closed: { en: 'Closed access', tr: 'Kapalı erişim' }
  };
  function bibtexFor(p) {
    var first = (p.authors && p.authors[0] ? p.authors[0].a : 'soylu').split(',')[0].toLowerCase().replace(/[^a-z]/g, '');
    var words = String(p.title.en || '').replace(/[^A-Za-z0-9ÇĞİÖŞÜçğıöşü ]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 3; });
    var key = first + p.year + (words[0] || 'ref').toLowerCase().replace(/[^a-z0-9]/g, '');
    var lines = ['@' + p.bibType + '{' + key + ','];
    lines.push('  author = {' + (p.authors || []).map(function (a) { return a.a; }).join(' and ') + '},');
    lines.push('  title = {' + p.title.en + '},');
    if (p.type === 'article') lines.push('  journal = {' + p.venue.en + '},');
    else if (p.type === 'conf') lines.push('  booktitle = {' + p.venue.en + '},');
    else lines.push('  school = {' + p.venue.en + '},');
    lines.push('  year = {' + p.year + '},');
    if (p.volume) lines.push('  volume = {' + p.volume + '},');
    if (p.issue) lines.push('  number = {' + p.issue + '},');
    if (p.pages) lines.push('  pages = {' + String(p.pages).replace(/–/g, '--') + '},');
    if (p.doi) lines.push('  doi = {' + p.doi + '},');
    var u = pubPrimaryUrl(p);
    if (u && u !== p.links.scholar) lines.push('  url = {' + u + '},');
    lines.push('}');
    return lines.join('\n');
  }
  function apaAuthors(p) {
    var a = (p.authors || []).map(function (x) { return x.a; });
    if (!a.length) return '';
    if (a.length === 1) return a[0];
    if (a.length === 2) return a[0] + ', & ' + a[1];
    return a.slice(0, -1).join(', ') + ', & ' + a[a.length - 1];
  }
  function apaFor(p) {
    var title = String(p.title.en || '').replace(/[.?!]+$/, '');
    var s = apaAuthors(p) + ' (' + p.year + '). ' + title + '. ';
    if (p.type === 'article') {
      s += p.venue.en;
      if (p.volume) s += ', ' + p.volume + (p.issue ? '(' + p.issue + ')' : '');
      if (p.pages) s += ', ' + p.pages;
      s += '.';
    } else if (p.type === 'conf') {
      s += 'In ' + p.venue.en + (p.pages ? ' (pp. ' + p.pages + ')' : '') + '.';
    } else {
      var kind = p.id === 'thesis2025-phd' ? 'Doctoral dissertation' : "Master's thesis";
      s += '[' + kind + ']. ' + p.venue.en + '.';
    }
    var u = p.links && (p.links.doi || p.links.landing);
    if (u) s += ' ' + u;
    return s;
  }

  /* ---------- yayın öğesi (mevcut pub-item bileşeni) ---------- */
  function pubItemHtml(p) {
    var url = pubPrimaryUrl(p);
    var title = pair(p.title);
    var titleLink = url
      ? '<a href="' + escHtml(url) + '" target="_blank" rel="noopener"' + iAttr(title) + '>' + escHtml(title.en) + '</a>'
      : '<span' + iAttr(title) + '>' + escHtml(title.en) + '</span>';

    // venue + cilt/sayı/sayfa
    var venue = pair(p.venue);
    var after = '';
    if (p.type === 'article') {
      var bits = [];
      if (p.volume) bits.push(escHtml(p.volume) + (p.issue ? '(' + escHtml(p.issue) + ')' : ''));
      if (p.pages) bits.push(escHtml(p.pages));
      if (bits.length) after = ' <span class="pub-detail">' + bits.join(', ') + '</span>';
    } else if (p.type === 'conf') {
      if (p.pages) after = ' <span class="pub-detail">' + escHtml(p.pages) + '</span>';
    }
    var indexLabel = pubIndexLabel(p);
    var badges = '';
    if (indexLabel) badges += ' <span class="pub-jcr">' + escHtml(indexLabel) + '</span>';
    if (p.citations !== null && p.citations !== undefined) {
      badges += ' <span class="pub-cites"><i class="fa-solid fa-quote-right" aria-hidden="true"></i> ' + p.citations + '</span>';
    }

    var meta = pubAuthorsHtml(p) + ' · <em' + iAttr(venue) + '>' + escHtml(venue.en) + '</em>' + after +
      ' <span class="pub-meta-extra">' + badges + '</span>';

    // bağlantı satırı
    var links = [];
    if (p.links) {
      if (p.links.doi) links.push('<a href="' + escHtml(p.links.doi) + '" target="_blank" rel="noopener"><span data-tr="DOI" data-en="DOI">DOI</span></a>');
      else if (p.links.landing) links.push('<a href="' + escHtml(p.links.landing) + '" target="_blank" rel="noopener"><span data-tr="Yayın sayfası" data-en="Publication page">Publication page</span></a>');
      if (p.links.pdf) links.push('<a href="' + escHtml(p.links.pdf) + '" target="_blank" rel="noopener"><span data-tr="Tam metin (PDF)" data-en="Full text (PDF)">Full text (PDF)</span></a>');
      if (p.links.landing && p.links.doi && p.links.landing !== p.links.doi) {
        links.push('<a href="' + escHtml(p.links.landing) + '" target="_blank" rel="noopener"><span data-tr="Yayınevi sayfası" data-en="Publisher page">Publisher page</span></a>');
      }
      if (p.links.scholar) links.push('<a href="' + escHtml(p.links.scholar) + '" target="_blank" rel="noopener">Google Scholar</a>');
      if (p.links.code) links.push('<a href="' + escHtml(p.links.code) + '" target="_blank" rel="noopener"><span data-tr="Kod" data-en="Code">Code</span></a>');
      if (p.links.dataset) links.push('<a href="' + escHtml(p.links.dataset) + '" target="_blank" rel="noopener"><span data-tr="Veri kümesi" data-en="Dataset">Dataset</span></a>');
      if (p.links.reproducibility) links.push('<a href="' + escHtml(p.links.reproducibility) + '" target="_blank" rel="noopener"><span data-tr="Yeniden üretilebilirlik paketi" data-en="Reproducibility package">Reproducibility package</span></a>');
    }
    links.push('<a href="publication.html?id=' + encodeURIComponent(p.id) + '"><span data-tr="Kalıcı sayfa" data-en="Permalink">Permalink</span></a>');

    // ayrıntılar
    var det = '';
    if (p.abstract) {
      det += '<div class="pub-abstract"><span class="area-label" data-tr="Özet (kaynak dilde)" data-en="Abstract (source language)">Abstract (source language)</span>' +
        '<p lang="' + (p.abstractLang || 'en') + '">' + escHtml(p.abstract) + '</p></div>';
    }
    if (p.keywords && p.keywords.length) {
      det += '<span class="area-label" data-tr="Anahtar Kelimeler" data-en="Keywords">Keywords</span><div class="chip-row">' +
        p.keywords.map(function (k) { return '<span class="chip">' + escHtml(k) + '</span>'; }).join('') + '</div>';
    }

    var kv = [];
    function addKv(label, value) { if (value) kv.push('<div><dt' + iAttr(label) + '>' + escHtml(label.en) + '</dt><dd>' + value + '</dd></div>'); }
    addKv({ en: 'Type', tr: 'Tür' }, '<span' + iAttr(p.typeLabel) + '>' + escHtml(p.typeLabel.en) + '</span>');
    addKv({ en: 'Year', tr: 'Yıl' }, String(p.year));
    addKv({ en: 'Venue', tr: 'Dergi / Konferans', tr2: '' }, '<span' + iAttr(venue) + '>' + escHtml(venue.en) + '</span>');
    if (p.volume) addKv({ en: 'Volume', tr: 'Cilt' }, escHtml(p.volume));
    if (p.issue) addKv({ en: 'Issue', tr: 'Sayı' }, escHtml(p.issue));
    if (p.pages) addKv({ en: 'Pages', tr: 'Sayfa' }, escHtml(p.pages));
    if (p.articleNumber) addKv({ en: 'Article number', tr: 'Makale numarası' }, escHtml(p.articleNumber));
    if (p.doi) addKv({ en: 'DOI', tr: 'DOI' }, '<a href="https://doi.org/' + escHtml(p.doi) + '" target="_blank" rel="noopener">' + escHtml(p.doi) + '</a>');
    if (p.oa) {
      var oa = OA_LABEL[p.oa.status] || (p.oa.isOa ? OA_LABEL.green : OA_LABEL.closed);
      addKv({ en: 'Open access', tr: 'Açık erişim' }, '<span' + iAttr(oa) + '>' + escHtml(oa.en) + '</span>' + (p.oa.url ? ' · <a href="' + escHtml(p.oa.url) + '" target="_blank" rel="noopener">' + escHtml(clip(p.oa.url.replace(/^https?:\/\//, ''), 48)) + '</a>' : ''));
    }
    if (indexLabel) addKv({ en: 'Index / quartile', tr: 'İndeks / çeyrek' }, escHtml(indexLabel));
    if (p.citations !== null && p.citations !== undefined) {
      addKv({ en: 'Citations', tr: 'Atıf' }, p.citations + (p.citationsSource ? ' <span class="pub-cites-src">(' + escHtml(p.citationsSource) + ', 2026-12-29)</span>' : ''));
    }
    if (det || kv.length) {
      det = (det ? det : '') + (kv.length ? '<dl class="pub-kv">' + kv.join('') + '</dl>' : '') +
        '<span class="area-label">BibTeX</span><pre class="pub-code">' + escHtml(bibtexFor(p)) + '</pre>' +
        '<span class="area-label">APA 7</span><p class="pub-apa">' + escHtml(apaFor(p)) + '</p>';
    }

    var search = [p.title.en, p.title.tr, p.venue.en, p.venue.tr, (p.authors || []).map(function (a) { return a.n; }).join(' '),
      (p.keywords || []).join(' '), p.year, p.index || '', p.quartile || ''].join(' ').toLowerCase();

    return '<article class="pub-item reveal" data-id="' + escHtml(p.id) + '" data-type="' + escHtml(p.type) + '" data-year="' + p.year +
      '" data-areas="' + escHtml((p.areas || []).join(' ')) + '" data-search="' + escHtml(search) + '">' +
      '<span class="pub-badge ' + p.badgeClass + '"' + iAttr(p.typeLabel) + '>' + escHtml(p.typeLabel.en) + '</span>' +
      '<div class="pub-body">' +
        '<h3>' + titleLink + '</h3>' +
        '<p class="pub-meta">' + meta + '</p>' +
        '<p class="pub-meta pub-links">' + links.join('<span aria-hidden="true">·</span>') + '</p>' +
        (det ? '<details class="pub-more"><summary><span data-tr="Ayrıntılar · BibTeX · APA" data-en="Details · BibTeX · APA">Details · BibTeX · APA</span></summary>' + det + '</details>' : '') +
      '</div>' +
    '</article>';
  }

  function renderPublications(data) {
    var list = document.getElementById('pub-list');
    if (!list) return;
    var pubs = data.publications.slice().sort(function (a, b) { return b.year - a.year; });
    var html = '';
    var curYear = null;
    pubs.forEach(function (p) {
      if (p.year !== curYear) {
        curYear = p.year;
        html += '<div class="pub-year reveal"><span>' + p.year + '</span></div>';
      }
      html += pubItemHtml(p);
    });
    list.innerHTML = html;

    // sayaçlar
    var counts = { all: pubs.length, article: 0, conf: 0, thesis: 0 };
    pubs.forEach(function (p) { if (counts[p.type] !== undefined) counts[p.type]++; });
    Array.prototype.forEach.call(document.querySelectorAll('.filter-btn .filter-count'), function (c) {
      var k = c.getAttribute('data-count-for');
      if (counts[k] !== undefined) c.textContent = String(counts[k]);
    });

    // yıl & alan & arama kontrolleri
    var ctrl = document.getElementById('pub-controls');
    if (ctrl) {
      var years = [];
      pubs.forEach(function (p) { if (years.indexOf(p.year) === -1) years.push(p.year); });
      var selTr = '<option value="">' + escHtml((doc.getAttribute('lang') === 'tr') ? 'Tüm yıllar' : 'All years') + '</option>';
      // options are re-labelled by applyLangLang() below via data attributes on a hidden template
      var yearOpts = '<option value="">' + 'All years' + '</option>' + years.map(function (y) { return '<option value="' + y + '">' + y + '</option>'; }).join('');
      var areaOpts = '<option value="">' + 'All research areas' + '</option>' + data.researchAreas.map(function (a) {
        return '<option value="' + escHtml(a.id) + '"' + iAttr(a.name) + '>' + escHtml(a.name.en) + '</option>';
      }).join('');
      ctrl.innerHTML =
        '<select class="pub-select" id="pub-year" aria-label="Year filter">' + yearOpts + '</select>' +
        '<select class="pub-select" id="pub-area" aria-label="Research area filter">' + areaOpts + '</select>' +
        '<input class="pub-search" id="pub-search" type="search" autocomplete="off" placeholder="Search title, author, keyword…" aria-label="Search publications">' +
        '<span class="meta" id="pub-count"></span>';
      setupPublicationFilters(data);
      applyFilterLabels();
    }
  }

  /* ---------- filtre: tür + yıl + alan + arama ---------- */
  function setupPublicationFilters(data) {
    var pubList = document.getElementById('pub-list');
    if (!pubList) return;
    var items = Array.prototype.slice.call(pubList.querySelectorAll('.pub-item'));
    var years = Array.prototype.slice.call(pubList.querySelectorAll('.pub-year'));
    var groups = years.map(function (yh) {
      var list = [];
      var el = yh.nextElementSibling;
      while (el && !el.classList.contains('pub-year')) {
        if (el.classList.contains('pub-item')) list.push(el);
        el = el.nextElementSibling;
      }
      return { year: yh, items: list };
    });
    var state = { type: 'all', year: '', area: '', q: '' };
    var filterBtns = Array.prototype.slice.call(document.querySelectorAll('#publications .filter-btn'));

    function hideEl(el) {
      clearTimeout(el._ft);
      el.classList.add('filter-out');
      el._ft = setTimeout(function () { el.hidden = true; }, 230);
    }
    function showEl(el) {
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
    }
    function match(it) {
      if (state.type !== 'all' && it.getAttribute('data-type') !== state.type) return false;
      if (state.year && it.getAttribute('data-year') !== state.year) return false;
      if (state.area && (' ' + it.getAttribute('data-areas') + ' ').indexOf(' ' + state.area + ' ') === -1) return false;
      if (state.q && it.getAttribute('data-search').indexOf(state.q) === -1) return false;
      return true;
    }
    function apply() {
      var shown = 0;
      groups.forEach(function (g) {
        var any = false;
        g.items.forEach(function (it) {
          if (match(it)) { any = true; shown++; showEl(it); } else hideEl(it);
        });
        if (any) showEl(g.year); else hideEl(g.year);
      });
      var cnt = document.getElementById('pub-count');
      if (cnt) cnt.textContent = shown + ' / ' + items.length;
    }
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.type = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        apply();
      });
    });
    var yearSel = document.getElementById('pub-year');
    var areaSel = document.getElementById('pub-area');
    var search = document.getElementById('pub-search');
    if (yearSel) yearSel.addEventListener('change', function () { state.year = yearSel.value; apply(); });
    if (areaSel) areaSel.addEventListener('change', function () { state.area = areaSel.value; apply(); });
    if (search) search.addEventListener('input', function () { state.q = search.value.trim().toLowerCase(); apply(); });
    apply();
  }
  function applyFilterLabels() {
    var tr = doc.getAttribute('lang') === 'tr';
    var ys = document.getElementById('pub-year');
    if (ys && ys.options.length) ys.options[0].textContent = tr ? 'Tüm yıllar' : 'All years';
    var as = document.getElementById('pub-area');
    if (as && as.options.length) as.options[0].textContent = tr ? 'Tüm araştırma alanları' : 'All research areas';
    var srch = document.getElementById('pub-search');
    if (srch) srch.setAttribute('placeholder', tr ? 'Başlık, yazar veya anahtar kelime ara…' : 'Search title, author, keyword…');
  }

  /* ---------- Araştırma: vitrin adımları, alanlar, altyapı, iş birlikleri ---------- */
  function renderShowcase(data) {
    var host = document.getElementById('showcase-steps');
    if (!host) return;
    var html = '';
    (data.showcase || []).forEach(function (id, i) {
      var a = AREA_BY_ID[id];
      if (!a) return;
      html += '<article class="research-step' + (i === 0 ? ' is-current' : '') + '">' +
        '<span class="step-num" aria-hidden="true">' + pad2(i + 1) + '</span>' +
        '<h3' + iAttr(a.name) + '>' + escHtml(a.name.en) + '</h3>' +
        '<p' + iAttr(a.desc) + '>' + escHtml(a.desc.en) + '</p>' +
        '<div class="chip-row">' + a.subtopics.map(function (s) { return '<span class="chip"' + iAttr(s) + '>' + escHtml(s.en) + '</span>'; }).join('') + '</div>' +
        '</article>';
    });
    host.innerHTML = html;
  }

  function renderResearchAreas(data, pubById, projById, ossById) {
    var host = document.getElementById('research-areas');
    if (!host) return;
    var html = '';
    data.researchAreas.forEach(function (a) {
      var status = a.status === 'supported'
        ? { en: 'Publication-supported', tr: 'Yayınla desteklenen' }
        : { en: 'Ongoing research', tr: 'Devam eden araştırma' };
      html += '<article class="card reveal">' +
        '<span class="icon-tile" aria-hidden="true"><i class="' + a.icon + '"></i></span>' +
        '<span class="chip area-status"' + iAttr(status) + '>' + escHtml(status.en) + '</span>' +
        '<h3' + iAttr(a.name) + '>' + escHtml(a.name.en) + '</h3>' +
        '<p' + iAttr(a.desc) + '>' + escHtml(a.desc.en) + '</p>' +
        '<div class="chip-row">' + (a.subtopics || []).map(function (s) { return '<span class="chip"' + iAttr(s) + '>' + escHtml(s.en) + '</span>'; }).join('') + '</div>';

      if (a.pubs && a.pubs.length) {
        html += '<span class="area-label" data-tr="İlgili Yayınlar" data-en="Related Publications">Related Publications</span><ul class="area-list">';
        a.pubs.forEach(function (id) {
          var p = pubById[id]; if (!p) return;
          var u = pubPrimaryUrl(p);
          var t = pair(p.title);
          html += '<li>' + (u ? '<a href="' + escHtml(u) + '" target="_blank" rel="noopener"' + iAttr(t) + '>' + escHtml(t.en) + '</a>' : '<span' + iAttr(t) + '>' + escHtml(t.en) + '</span>') + ' <span class="meta">(' + p.year + ')</span></li>';
        });
        html += '</ul>';
      }
      if (a.projects && a.projects.length) {
        html += '<span class="area-label" data-tr="İlgili Projeler" data-en="Related Projects">Related Projects</span><ul class="area-list">';
        a.projects.forEach(function (id) {
          var pr = projById[id]; if (!pr) return;
          var t = pair(pr.title);
          html += '<li>' + (pr.link ? '<a href="' + escHtml(pr.link) + '" target="_blank" rel="noopener"' + iAttr(t) + '>' + escHtml(t.en) + '</a>' : '<span' + iAttr(t) + '>' + escHtml(t.en) + '</span>') + ' <span class="meta">(' + (pr.number || pr.program || '') + ')</span></li>';
        });
        html += '</ul>';
      }
      if (a.oss && a.oss.length) {
        html += '<span class="area-label" data-tr="Açık Bilim Çıktıları" data-en="Open-Science Outputs">Open-Science Outputs</span><ul class="area-list">';
        a.oss.forEach(function (id) {
          var o = ossById[id]; if (!o) return;
          var t = pair(o.title);
          html += '<li>' + (o.url ? '<a href="' + escHtml(o.url) + '" target="_blank" rel="noopener"' + iAttr(t) + '>' + escHtml(t.en) + '</a>' : '<span' + iAttr(t) + '>' + escHtml(t.en) + '</span>') + ' <span class="meta">(' + escHtml(pair(o.typeLabel).en) + ', ' + o.year + ')</span></li>';
        });
        html += '</ul>';
      }
      html += '</article>';
    });
    host.innerHTML = html;
  }

  function renderInfrastructure(data) {
    var host = document.getElementById('infrastructure-grid');
    if (!host) return;
    host.innerHTML = (data.infrastructure || []).map(function (it) {
      return '<article class="card reveal">' +
        '<span class="icon-tile" aria-hidden="true"><i class="' + it.icon + '"></i></span>' +
        '<h3' + iAttr(it.title) + '>' + escHtml(pair(it.title).en) + '</h3>' +
        '<p' + iAttr(it.desc) + '>' + escHtml(pair(it.desc).en) + '</p>' +
        '</article>';
    }).join('');
  }

  function renderCollaborations(data) {
    var host = document.getElementById('collaborations-grid');
    if (!host) return;
    host.innerHTML = (data.collaborations || []).map(function (c) {
      var items = (c.items || []).map(function (it) { return '<li' + iAttr(it) + '>' + escHtml(pair(it).en) + '</li>'; }).join('');
      return '<article class="card reveal">' + (c.potential ? '<span class="chip area-status" data-tr="Potansiyel" data-en="Potential">Potential</span>' : '') +
        '<h3' + iAttr(c.title) + '>' + escHtml(pair(c.title).en) + '</h3><ul class="area-list">' + items + '</ul></article>';
    }).join('');
  }

  /* ---------- Seçilmiş yayınlar ---------- */
  function renderSelected(data) {
    var host = document.getElementById('selected-list');
    if (!host) return;
    var sel = data.publications.filter(function (p) { return p.selected; })
      .sort(function (a, b) { return b.year - a.year; });
    host.innerHTML = sel.map(pubItemHtml).join('');
  }

  /* ---------- Akademik haberler (otomatik türetim) ---------- */
  function renderNews(data) {
    var host = document.getElementById('news-timeline');
    if (!host) return;
    var items = [];
    function add(date, icon, tag, title, text, url) {
      items.push({ date: date || '', icon: icon, tag: pair(tag), title: pair(title), text: pair(text), url: url || null });
    }
    data.publications.forEach(function (p) {
      if (p.year < 2023) return;
      var tag = p.type === 'article' ? { en: 'Journal article', tr: 'Dergi makalesi' }
        : p.type === 'conf' ? { en: 'Conference paper', tr: 'Konferans bildirisi' }
        : { en: 'PhD thesis', tr: 'Doktora tezi' };
      var text = {
        en: p.venue.en + (p.doi ? ' · DOI: ' + p.doi : ''),
        tr: p.venue.tr + (p.doi ? ' · DOI: ' + p.doi : '')
      };
      add(p.date, 'fa-solid fa-file-lines', tag, p.title, text, pubPrimaryUrl(p));
    });
    data.projects.forEach(function (pr) {
      if (pr.kind !== 'research' || !pr.start || pr.start < '2024-01-01') return;
      var label = pr.statusLabel || { en: '', tr: '' };
      add(pr.start, 'fa-solid fa-diagram-project', { en: 'Project', tr: 'Proje' }, pr.title,
        { en: (pr.funder || '') + (pr.number ? ' · ' + pr.number : '') + ' · ' + (label.en || ''),
          tr: (pr.funder || '') + (pr.number ? ' · ' + pr.number : '') + ' · ' + (label.tr || '') }, pr.link);
    });
    (data.activities.editorial || []).forEach(function (e) {
      var d = (e.period || '').slice(0, 7);
      add(d.length === 7 ? d + '-01' : d, 'fa-solid fa-pen-nib', { en: 'Editorial', tr: 'Editörlük' }, e.title, e.role, e.url);
    });
    (data.activities.conferences || []).forEach(function (c) {
      add(c.date, 'fa-solid fa-users', { en: 'Conference', tr: 'Konferans' }, c.title, c.role, c.url);
    });
    (data.openScience || []).forEach(function (o) {
      if (!o.date || o.date < '2026-01-01') return;
      var pub = pair(o.publisher || { en: '', tr: '' });
      add(o.date, 'fa-solid fa-box-open', o.typeLabel, o.title, { en: pub.en + (o.doi ? ' · DOI: ' + o.doi : ''), tr: pub.tr + (o.doi ? ' · DOI: ' + o.doi : '') }, o.url);
    });
    items.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    host.innerHTML = items.slice(0, 12).map(function (it) {
      var d = fmtMonthDay(it.date);
      var dateHtml = d
        ? '<span' + iAttr(d) + '>' + escHtml(d.en) + '</span>'
        : '<span>' + escHtml((it.date || '').slice(0, 4)) + '</span>';
      return '<article class="timeline-item reveal"><div class="timeline-marker" aria-hidden="true"><i class="' + it.icon + '"></i></div>' +
        '<div class="timeline-content"><span class="timeline-date">' + dateHtml + ' · <span' + iAttr(it.tag) + '>' + escHtml(it.tag.en) + '</span></span>' +
        '<h3' + iAttr(it.title) + '>' + escHtml(it.title.en) + '</h3>' +
        '<p' + iAttr(it.text) + '>' + escHtml(it.text.en) + '</p>' +
        (it.url ? '<a class="card-link" href="' + escHtml(it.url) + '" target="_blank" rel="noopener"><span data-tr="Görüntüle" data-en="View">View</span> <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>' : '') +
        '</div></article>';
    }).join('');
  }

  /* ---------- Projeler ---------- */
  function projectCardHtml(p) {
    var role = pair(p.role || { en: '', tr: '' });
    var status = pair(p.statusLabel || { en: '', tr: '' });
    var period = (p.start || '') + ' – ' + (p.end || '');
    var chips = '';
    if (p.program) chips += '<span class="chip">' + escHtml(p.program) + '</span>';
    if (p.scope) chips += '<span class="chip" data-tr="' + (p.scope === 'international' ? 'Uluslararası' : 'Ulusal') + '" data-en="' + (p.scope === 'international' ? 'International' : 'National') + '">' + (p.scope === 'international' ? 'International' : 'National') + '</span>';
    if (p.number) chips += '<span class="chip">' + escHtml(p.number) + '</span>';
    return '<article class="card reveal">' +
      '<p class="kicker">' + escHtml(p.funder || '') + (p.program ? ' · ' + escHtml(p.program) : '') + '</p>' +
      '<h3' + iAttr(p.title) + '>' + escHtml(pair(p.title).en) + '</h3>' +
      '<p class="meta"><span' + iAttr(role) + '>' + escHtml(role.en) + '</span> · <span' + iAttr(status) + '>' + escHtml(status.en) + '</span>' + (period.replace(/ – .?$/, '').trim() ? ' · ' + escHtml(period) : '') + '</p>' +
      '<p' + iAttr(p.desc) + '>' + escHtml(pair(p.desc).en) + '</p>' +
      (chips ? '<div class="chip-row">' + chips + '</div>' : '') +
      (p.link ? '<a class="card-link" href="' + escHtml(p.link) + '" target="_blank" rel="noopener"><span data-tr="Proje sayfası" data-en="Project page">Project page</span> <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>' : '') +
      '</article>';
  }
  function appliedProjectHtml(p) {
    var label = pair(p.title);
    return '<article class="card project-card reveal">' +
      '<div class="project-head"><h3' + iAttr(label) + '>' + escHtml(label.en) + '</h3><span class="project-year">' + escHtml(p.year || '') + '</span></div>' +
      '<p' + iAttr(p.desc) + '>' + escHtml(pair(p.desc).en) + '</p>' +
      '<div class="chip-row">' + (p.tech || []).map(function (t) { return '<span class="chip">' + escHtml(t) + '</span>'; }).join('') + '</div>' +
      (p.link ? '<a class="card-link" href="' + escHtml(p.link) + '" target="_blank" rel="noopener"><span>' + escHtml(p.linkLabel || p.link) + '</span> <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>' : '') +
      '</article>';
  }
  function renderProjects(data) {
    var host = document.getElementById('projects-research');
    if (host) {
      var groups = [
        { key: 'funded', label: { en: 'Funded research projects', tr: 'Desteklenen araştırma projeleri' } },
        { key: 'international', label: { en: 'International research collaborations', tr: 'Uluslararası araştırma iş birlikleri' } },
        { key: 'ongoing', label: { en: 'Ongoing research', tr: 'Devam eden araştırmalar' } },
        { key: 'completed', label: { en: 'Completed research', tr: 'Tamamlanan araştırmalar' } }
      ];
      var html = '';
      groups.forEach(function (g) {
        var list = data.projects.filter(function (p) { return p.kind === 'research' && (p.categories || []).indexOf(g.key) !== -1; });
        if (!list.length) return;
        html += '<div class="group-head reveal"><p class="eyebrow"' + iAttr(g.label) + '>' + escHtml(g.label.en) + '</p></div><div class="grid-2">' +
          list.map(projectCardHtml).join('') + '</div>';
      });
      host.innerHTML = html;
    }
    var track = document.getElementById('projects-track');
    if (track) {
      track.innerHTML = data.projects.filter(function (p) { return p.kind === 'applied'; }).map(appliedProjectHtml).join('');
    }
  }

  /* ---------- Açık bilim ---------- */
  function renderOpenScience(data) {
    var host = document.getElementById('openscience-groups');
    if (!host) return;
    var groups = [
      { key: 'software', label: { en: 'Research Software', tr: 'Araştırma Yazılımı' } },
      { key: 'source', label: { en: 'Source Code', tr: 'Kaynak Kodu' } },
      { key: 'datasets', label: { en: 'Datasets', tr: 'Veri Kümeleri' } },
      { key: 'reproducibility', label: { en: 'Reproducibility Packages', tr: 'Yeniden Üretilebilirlik Paketleri' } },
      { key: 'supplementary', label: { en: 'Supplementary Materials', tr: 'Ek Materyaller' } }
    ];
    var html = '';
    groups.forEach(function (g) {
      var items = (data.openScience || []).filter(function (o) { return o.type === g.key; });
      if (!items.length) return;
      html += '<div class="group-head reveal"><p class="eyebrow"' + iAttr(g.label) + '>' + escHtml(g.label.en) + '</p></div><div class="grid-2">';
      items.forEach(function (o) {
        var t = pair(o.title);
        var pub = o.publisher ? pair(o.publisher) : { en: '', tr: '' };
        var descSrc = o.description ? pair(o.description) : null;
        var desc = descSrc ? descSrc : (o.abstract ? { en: clip(o.abstract, 300), tr: clip(o.abstract, 300) } : { en: '', tr: '' });
        var metaParts = [];
        if (o.authors && o.authors.length) metaParts.push(escHtml(o.authors.join(', ')));
        if (pub.en) metaParts.push('<span' + iAttr(pub) + '>' + escHtml(pub.en) + '</span>');
        metaParts.push(String(o.year));
        if (o.doi) metaParts.push('<a href="https://doi.org/' + escHtml(o.doi) + '" target="_blank" rel="noopener">' + escHtml(o.doi) + '</a>');
        html += '<article class="card reveal">' +
          '<p class="kicker"><span' + iAttr(o.typeLabel) + '>' + escHtml(pair(o.typeLabel).en) + '</span> · ' + o.year + '</p>' +
          '<h3' + iAttr(t) + '>' + escHtml(t.en) + '</h3>' +
          '<p class="pub-meta">' + metaParts.join(' · ') + '</p>' +
          (desc.en ? '<p' + iAttr(desc) + '>' + escHtml(desc.en) + '</p>' : '') +
          ((o.keywords && o.keywords.length) ? '<div class="chip-row">' + o.keywords.slice(0, 5).map(function (k) { return '<span class="chip">' + escHtml(k) + '</span>'; }).join('') + '</div>' : '') +
          (o.url ? '<a class="card-link" href="' + escHtml(o.url) + '" target="_blank" rel="noopener"><span data-tr="Kalıcı bağlantı" data-en="Persistent link">Persistent link</span> <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>' : '') +
          '</article>';
      });
      html += '</div>';
    });
    host.innerHTML = html;
  }

  /* ---------- Öğretim ---------- */
  function courseCardHtml(c) {
    return '<article class="card course-card reveal">' +
      '<span class="icon-tile" aria-hidden="true"><i class="' + (c.icon || 'fa-solid fa-book-open') + '"></i></span>' +
      '<span class="chip area-status">' + escHtml(c.code) + (c.year ? ' · ' + c.year + '–' + String(c.year + 1).slice(-2) : '') + '</span>' +
      '<h3' + iAttr(c.name) + '>' + escHtml(pair(c.name).en) + '</h3>' +
      (c.desc ? '<p' + iAttr(c.desc) + '>' + escHtml(pair(c.desc).en) + '</p>' : '') +
      (c.link ? '<a class="card-link" href="' + escHtml(c.link) + '" target="_blank" rel="noopener"><span data-tr="Ders sayfası" data-en="Course page">Course page</span> <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>' : '') +
      '</article>';
  }
  function courseLineHtml(c) {
    var n = pair(c.name);
    return '<li><strong>' + escHtml(c.code) + '</strong> — <span' + iAttr(n) + '>' + escHtml(n.en) + '</span>' + (c.year ? ' <span class="meta">(' + c.year + ')</span>' : '') +
      (c.link ? ' · <a href="' + escHtml(c.link) + '" target="_blank" rel="noopener"><span data-tr="Ders sayfası" data-en="Course page">Course page</span></a>' : '') + '</li>';
  }
  function renderTeaching(data) {
    var t = data.teaching || {};
    var courses = t.courses || [];
    var current = courses.filter(function (c) { return c.year === 2026; });
    var hostC = document.getElementById('teaching-current');
    if (hostC) hostC.innerHTML = current.map(courseCardHtml).join('');

    var earlier = courses.filter(function (c) { return c.year !== 2026; });
    var ug = earlier.filter(function (c) { return c.level === 'undergraduate'; });
    var grad = earlier.filter(function (c) { return c.level === 'graduate'; });
    var hostA = document.getElementById('teaching-archive');
    if (hostA) {
      var html = '';
      if (ug.length) {
        html += '<article class="card reveal"><h3 data-tr="Lisans Dersleri" data-en="Undergraduate Courses">Undergraduate Courses</h3><ul class="area-list">' + ug.map(courseLineHtml).join('') + '</ul></article>';
      }
      if (grad.length) {
        html += '<article class="card reveal"><h3 data-tr="Lisansüstü Dersler" data-en="Graduate Courses">Graduate Courses</h3><ul class="area-list">' + grad.map(courseLineHtml).join('') + '</ul></article>';
      }
      hostA.innerHTML = html;
    }
    var hostS = document.getElementById('teaching-supervision');
    if (hostS && t.supervision) {
      var s = t.supervision;
      hostS.innerHTML = '<article class="card research-note reveal">' +
        '<span class="icon-tile" aria-hidden="true"><i class="fa-solid fa-user-graduate"></i></span>' +
        '<div><h3' + iAttr(s.title) + '>' + escHtml(pair(s.title).en) + '</h3>' +
        '<p' + iAttr(s.note) + '>' + escHtml(pair(s.note).en) + '</p>' +
        '<div class="chip-row">' + (s.topics || []).map(function (x) { return '<span class="chip"' + iAttr(x) + '>' + escHtml(pair(x).en) + '</span>'; }).join('') + '</div>' +
        '<a class="card-link" href="mailto:mucahit@inonu.edu.tr"><span data-tr="E-posta ile iletişim" data-en="Contact by e-mail">Contact by e-mail</span> <i class="fa-solid fa-envelope" aria-hidden="true"></i></a></div></article>';
    }
  }

  /* ---------- Akademik faaliyetler ---------- */
  function renderActivities(data) {
    var host = document.getElementById('activities-groups');
    if (!host) return;
    var a = data.activities || {};
    var html = '';
    if ((a.editorial || []).length) {
      html += '<div class="group-head reveal"><p class="eyebrow" data-tr="Editörlük Faaliyetleri" data-en="Editorial Activities">Editorial Activities</p></div><div class="grid-2">';
      a.editorial.forEach(function (e) {
        html += '<article class="card reveal"><p class="kicker">' + escHtml(e.org) + (e.issn ? ' · ISSN ' + escHtml(e.issn) : '') + '</p>' +
          '<h3' + iAttr(e.title) + '>' + escHtml(pair(e.title).en) + '</h3>' +
          '<p class="meta"><span' + iAttr(e.role) + '>' + escHtml(pair(e.role).en) + '</span> · ' + escHtml(e.period) + '</p>' +
          (e.url ? '<a class="card-link" href="' + escHtml(e.url) + '" target="_blank" rel="noopener"><span data-tr="Dergi kurulu" data-en="Editorial board">Editorial board</span> <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>' : '') + '</article>';
      });
      html += '</div>';
    }
    if ((a.conferences || []).length) {
      html += '<div class="group-head reveal"><p class="eyebrow" data-tr="Kongre ve Sempozyumlar" data-en="Conferences &amp; Symposia">Conferences &amp; Symposia</p></div><div class="grid-2">';
      a.conferences.forEach(function (c) {
        html += '<article class="card reveal"><p class="kicker">' + escHtml(c.org || '') + ' · ' + escHtml(c.date || '') + '</p>' +
          '<h3' + iAttr(c.title) + '>' + escHtml(pair(c.title).en) + '</h3>' +
          '<p class="meta"><span' + iAttr(c.role) + '>' + escHtml(pair(c.role).en) + '</span>' + (c.place ? ' · ' + escHtml(c.place) : '') + '</p>' +
          (c.url ? '<a class="card-link" href="' + escHtml(c.url) + '" target="_blank" rel="noopener"><span data-tr="Etkinlik sayfası" data-en="Event page">Event page</span> <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>' : '') + '</article>';
      });
      html += '</div>';
    }
    if ((a.peerReview || []).length) {
      html += '<div class="group-head reveal"><p class="eyebrow" data-tr="Hakemlik Faaliyetleri" data-en="Peer Review Activities">Peer Review Activities</p></div>' +
        '<div class="grid-2"><article class="card reveal"><span class="icon-tile" aria-hidden="true"><i class="fa-solid fa-check-double"></i></span>' +
        '<h3 data-tr="Hakemlik yapılan dergiler" data-en="Journals reviewed">Journals reviewed</h3><ul class="area-list">' +
        a.peerReview.map(function (r) {
          return '<li><strong>' + escHtml(r.journal) + '</strong> · ' + escHtml(r.period || '') + (r.index ? ' · ' + escHtml(r.index) : '') + ' · ISSN ' + escHtml(r.issn || '') + '</li>';
        }).join('') + '</ul></article></div>';
    }
    if ((a.workingGroups || []).length) {
      html += '<div class="group-head reveal"><p class="eyebrow" data-tr="Uluslararası Çalışma Grupları" data-en="International Working Groups">International Working Groups</p></div>' +
        '<div class="grid-2"><article class="card reveal"><span class="icon-tile" aria-hidden="true"><i class="fa-solid fa-people-group"></i></span>' +
        '<h3 data-tr="Çalışma grupları" data-en="Working groups">Working groups</h3><ul class="area-list">' +
        a.workingGroups.map(function (w) {
          return '<li>' + (w.url ? '<a href="' + escHtml(w.url) + '" target="_blank" rel="noopener">' + escHtml(w.title) + '</a>' : escHtml(w.title)) + (w.period ? ' <span class="meta">(' + escHtml(w.period) + ')</span>' : '') + '</li>';
        }).join('') + '</ul></article></div>';
    }
    host.innerHTML = html;
  }

  /* ---------- Eğitim, tezler, deneyim ---------- */
  function timelineItemHtml(icon, datePair, titlePair, linePair, notePair) {
    var d = pair(datePair);
    return '<article class="timeline-item reveal"><div class="timeline-marker" aria-hidden="true"><i class="' + icon + '"></i></div>' +
      '<div class="timeline-content"><span class="timeline-date"' + iAttr(d) + '>' + escHtml(d.en) + '</span>' +
      '<h3' + iAttr(titlePair) + '>' + escHtml(pair(titlePair).en) + '</h3>' +
      '<p' + iAttr(linePair) + '>' + escHtml(pair(linePair).en) + '</p>' +
      (notePair ? '<p class="meta"' + iAttr(notePair) + '>' + escHtml(pair(notePair).en) + '</p>' : '') +
      '</div></article>';
  }
  function renderEducation(data) {
    var host = document.getElementById('edu-timeline');
    if (host) {
      host.innerHTML = (data.education || []).map(function (e) {
        var line = { en: pair(e.field).en + ' · ' + pair(e.org).en, tr: pair(e.field).tr + ' · ' + pair(e.org).tr };
        return timelineItemHtml(e.icon || 'fa-solid fa-graduation-cap', e.period, e.title, line, e.note);
      }).join('');
    }
    var hostT = document.getElementById('thesis-grid');
    if (hostT) {
      var theses = data.publications.filter(function (p) { return p.type === 'thesis'; })
        .sort(function (a, b) { return b.year - a.year; });
      hostT.innerHTML = theses.map(function (p) {
        var label = p.thesisLabel || { en: 'Thesis', tr: 'Tez' };
        var lab = { en: label.en + ' · ' + p.year, tr: label.tr + ' · ' + p.year };
        var abs = p.abstract ? clip(p.abstract, 460) : null;
        return '<article class="card thesis-card reveal">' +
          '<span class="thesis-type"' + iAttr(lab) + '>' + escHtml(lab.en) + '</span>' +
          '<h3' + iAttr(p.title) + '>' + escHtml(pair(p.title).en) + '</h3>' +
          (abs ? '<p lang="' + (p.abstractLang || 'en') + '"' + iAttr(abs) + '>' + escHtml(abs) + '</p>' : '') +
          '</article>';
      }).join('');
    }
  }
  function renderExperience(data) {
    var host = document.getElementById('exp-timeline');
    if (!host) return;
    host.innerHTML = (data.experience || []).map(function (e) {
      var d = { en: e.period, tr: e.periodTr || e.period };
      return timelineItemHtml(e.icon || 'fa-solid fa-briefcase', d, e.title, e.org, null);
    }).join('');
  }

  /* ---------- Akademik göstergeler ---------- */
  function renderMetrics(data) {
    var host = document.getElementById('academic-metrics');
    if (!host) return;
    var m = data.metrics;
    var html = '';
    function tiles(items, srcId, retrieved) {
      return '<div class="metrics-grid">' + items.map(function (it) {
        return '<div class="metric-tile"><span class="metric-value">' + it.value + '</span>' +
          '<span class="metric-label"' + iAttr(it.label) + '>' + escHtml(pair(it.label).en) + '</span>' +
          '<span class="metric-source">' + escHtml(srcName(srcId)) + ' · ' + escHtml(retrieved) + '</span></div>';
      }).join('') + '</div>';
    }
    function srcName(id) { return id === 'openalex' ? 'OpenAlex' : (id === 'akademi' ? 'Akademi' : 'Portal'); }

    // 1) Resmî kurum verisi
    var off = m.official;
    html += '<div class="metric-section"><h3 data-tr="İnönü Üniversitesi Akademik Veri Sistemi" data-en="İnönü University Academic Data System">İnönü University Academic Data System</h3>' +
      '<p class="metric-src"><a href="' + escHtml(off.sourceUrl) + '" target="_blank" rel="noopener">' + escHtml(off.sourceUrl.replace(/^https?:\/\//, '')) + '</a> · <span data-tr="alınma tarihi" data-en="retrieved">retrieved</span> ' + escHtml(off.retrieved) + '</p>' +
      tiles(off.items, 'akademi', off.retrieved) +
      '<div class="metric-section"><h3 data-tr="Yıllara Göre Yayın ve Atıf" data-en="Publications and Citations by Year">Publications and Citations by Year</h3>' +
      '<p class="metric-note"' + iAttr(off.yearlyNote) + '>' + escHtml(pair(off.yearlyNote).en) + '</p>';
    var maxPub = 1;
    off.yearly.forEach(function (r) { if (r.publications > maxPub) maxPub = r.publications; });
    html += '<div class="metric-chart"><div class="metric-row metric-row-head"><span data-tr="Yıl" data-en="Year">Year</span><span></span>' +
      '<span class="metric-num" data-tr="Yayın" data-en="Pubs">Pubs</span><span class="metric-num" data-tr="Atıf" data-en="Cites">Cites</span></div>';
    off.yearly.forEach(function (r) {
      var w = Math.round((r.publications / maxPub) * 100);
      html += '<div class="metric-row"><span>' + r.year + '</span><span class="metric-bar"><b style="width:' + w + '%"></b></span>' +
        '<span class="metric-num">' + r.publications + '</span><span class="metric-num">' + r.citations + '</span></div>';
    });
    html += '</div></div></div>';

    // 2) OpenAlex
    var oa = m.openalex;
    html += '<div class="metric-section"><h3 data-tr="OpenAlex Yazar Kaydı" data-en="OpenAlex Author Record">OpenAlex Author Record</h3>' +
      '<p class="metric-src"><a href="' + escHtml(oa.sourceUrl) + '" target="_blank" rel="noopener">' + escHtml(oa.sourceUrl.replace(/^https?:\/\//, '')) + '</a> · <span data-tr="alınma tarihi" data-en="retrieved">retrieved</span> ' + escHtml(oa.retrieved) + '</p>' +
      tiles(oa.items, 'openalex', oa.retrieved) +
      '<p class="metric-note"' + iAttr(oa.note) + '>' + escHtml(pair(oa.note).en) + '</p></div>';

    // 3) Portal kayıtlarından türetilen sayımlar
    var der = m.derived;
    html += '<div class="metric-section"><h3 data-tr="Portal Yayın Kayıtları" data-en="Publication Records in this Portal">Publication Records in this Portal</h3>' +
      '<p class="metric-src"' + iAttr(der.source) + '>' + escHtml(pair(der.source).en) + ' · ' + escHtml(der.retrieved) + '</p>' +
      tiles(der.items, 'portal', der.retrieved) + '</div>';

    host.innerHTML = html;
  }

  /* ---------- ana render ---------- */
  function renderAcademic(data) {
    AREA_BY_ID = {};
    (data.researchAreas || []).forEach(function (a) { AREA_BY_ID[a.id] = a; });
    var pubById = {}, ossById = {}, projById = {};
    (data.publications || []).forEach(function (p) { pubById[p.id] = p; });
    (data.openScience || []).forEach(function (o) { ossById[o.id] = o; });
    (data.projects || []).forEach(function (p) { projById[p.id] = p; });

    renderShowcase(data);
    renderResearchAreas(data, pubById, projById, ossById);
    renderInfrastructure(data);
    renderCollaborations(data);
    renderPublications(data);
    renderSelected(data);
    renderNews(data);
    renderProjects(data);
    renderOpenScience(data);
    renderTeaching(data);
    renderActivities(data);
    renderEducation(data);
    renderExperience(data);
    renderMetrics(data);
  }

  function initAcademicPortal() {
    if (typeof fetch !== 'function') return;
    fetch('data/academic.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data) return;
        ACADEMIC = data;
        renderAcademic(data);
        collectShowcase();
        showcaseActive = -1;
        setupReveals(document);
        setupTimelines(document);
        refreshCarouselButtons();
        applyLang(doc.getAttribute('lang') === 'tr' ? 'tr' : currentLang());
        updateShowcase();
        updateScroll();
        var activeLink = document.querySelector('.main-nav a.active');
        if (activeLink) moveIndicator(activeLink);
      })
      .catch(function () { /* veri kaynağına erişilemezse statik doğrulanmış içerik korunur */ });
  }

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  applyTheme(doc.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  applyLang(currentLang());
  updateScroll();
  initAcademicPortal();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      var activeLink = document.querySelector('.main-nav a.active');
      if (activeLink) moveIndicator(activeLink);
    });
  }
})();