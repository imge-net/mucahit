/* ============================================================
   Mücahit Soylu — Akademik Kişisel Site
   Dil (TR/EN), tema, grafik animasyonu ve etkileşimler
   ============================================================ */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
     1) Dil yönetimi (TR / EN)
  --------------------------------------------------------- */
  var TITLES = {
    tr: 'Dr. Mücahit Soylu — İnönü Üniversitesi',
    en: 'Dr. Mücahit Soylu — İnönü University'
  };

  var langTr = document.getElementById('lang-tr');
  var langEn = document.getElementById('lang-en');

  function applyLang(lang) {
    if (lang !== 'tr' && lang !== 'en') lang = 'tr';

    doc.setAttribute('lang', lang);

    /* Metin ve aria-label çevirileri */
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
     2) Tema yönetimi (açık / koyu)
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
    drawGraphStatic(); /* graf rengini temaya göre yenile */
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      applyTheme(doc.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  /* ---------------------------------------------------------
     2b) Tasarım değiştirici (klasik / editoryal)
  --------------------------------------------------------- */
  var designToggle = document.getElementById('design-toggle');

  function applyDesign(design) {
    if (design === 'alt') doc.setAttribute('data-design', 'alt');
    else doc.removeAttribute('data-design');
    if (designToggle) {
      designToggle.setAttribute('aria-pressed', String(design === 'alt'));
    }
    try {
      if (design === 'alt') localStorage.setItem('ms-design', 'alt');
      else localStorage.removeItem('ms-design');
    } catch (e) { /* yoksay */ }
    drawGraphStatic(); /* tasarım değişince graf rengini yenile */
  }

  if (designToggle) {
    designToggle.addEventListener('click', function () {
      applyDesign(doc.getAttribute('data-design') === 'alt' ? 'classic' : 'alt');
    });
  }

  /* ---------------------------------------------------------
     3) Üst menü: kaydırma durumu, aktif bağlantı, mobil menü
  --------------------------------------------------------- */
  var header = document.getElementById('site-header');
  var navToggle = document.getElementById('nav-toggle');
  var mainNav = document.getElementById('main-nav');
  var toTop = document.getElementById('to-top');

  window.addEventListener('scroll', function () {
    var y = window.scrollY || doc.scrollTop;
    if (header) header.classList.toggle('scrolled', y > 8);
    if (toTop) toTop.classList.toggle('visible', y > 600);
  }, { passive: true });

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var open = mainNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
      var icon = navToggle.querySelector('i');
      if (icon) icon.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    });
    mainNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        mainNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        var icon = navToggle.querySelector('i');
        if (icon) icon.className = 'fa-solid fa-bars';
      }
    });
  }

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* Bölüm vurgusu (nav active) */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.main-nav a[href^="#"]'));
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
        if (link) link.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  Object.keys(sectionMap).forEach(function (id) {
    navObserver.observe(document.getElementById(id));
  });

  /* ---------------------------------------------------------
     4) Görünüm animasyonları (reveal) — hafif kademeli
  --------------------------------------------------------- */
  var revealEls = document.querySelectorAll('.reveal');
  revealEls.forEach(function (el, i) {
    /* Aynı ebeveyn içindeki kardeşlere küçük gecikme ver */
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
     5) Hero: graf ağı canvas animasyonu (tematik: graf teorisi)
  --------------------------------------------------------- */
  var canvas = document.getElementById('graph-canvas');
  var ctx = canvas ? canvas.getContext('2d') : null;
  var nodes = [];
  var W = 0, H = 0, dpr = 1;
  var animRunning = false;

  function graphColors() {
    var dark = doc.getAttribute('data-theme') === 'dark';
    var alt = doc.getAttribute('data-design') === 'alt';
    if (alt) {
      return {
        node: dark ? 'rgba(224, 120, 86, 0.7)' : 'rgba(155, 34, 38, 0.45)',
        edge: dark ? 'rgba(236, 229, 214, 0.08)' : 'rgba(43, 38, 32, 0.08)'
      };
    }
    return {
      node: dark ? 'rgba(217, 166, 46, 0.75)' : 'rgba(150, 112, 10, 0.55)',
      edge: dark ? 'rgba(207, 224, 242, 0.10)' : 'rgba(22, 50, 79, 0.10)'
    };
  }

  function sizeCanvas() {
    if (!canvas || !canvas.parentElement) return;
    var rect = canvas.parentElement.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width;
    H = rect.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function buildNodes() {
    nodes = [];
    var count = Math.max(22, Math.min(46, Math.round(W * H / 26000)));
    for (var i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: 1.4 + Math.random() * 2.2
      });
    }
  }

  function drawGraph() {
    if (!ctx) return;
    var colors = graphColors();
    ctx.clearRect(0, 0, W, H);

    var linkDist = Math.min(W, H) * 0.28;

    /* Kenarlar */
    ctx.lineWidth = 1;
    for (var i = 0; i < nodes.length; i++) {
      for (var j = i + 1; j < nodes.length; j++) {
        var dx = nodes[i].x - nodes[j].x;
        var dy = nodes[i].y - nodes[j].y;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < linkDist) {
          ctx.strokeStyle = colors.edge;
          ctx.globalAlpha = 1 - d / linkDist;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;

    /* Düğümler */
    ctx.fillStyle = colors.node;
    for (var k = 0; k < nodes.length; k++) {
      var n = nodes[k];
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function stepGraph() {
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < -20) n.x = W + 20; else if (n.x > W + 20) n.x = -20;
      if (n.y < -20) n.y = H + 20; else if (n.y > H + 20) n.y = -20;
    }
    drawGraph();
  }

  function loop() {
    if (!animRunning) return;
    stepGraph();
    requestAnimationFrame(loop);
  }

  function drawGraphStatic() {
    if (ctx && W > 0) drawGraph();
  }

  function initGraph() {
    if (!canvas || !ctx) return;
    sizeCanvas();
    buildNodes();
    drawGraph();
    if (!reduceMotion && !animRunning) {
      animRunning = true;
      requestAnimationFrame(loop);
    }
  }

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (!canvas) return;
      sizeCanvas();
      buildNodes();
      drawGraph();
    }, 180);
  });

  /* Sekme gizliyken animasyonu durdur */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      animRunning = false;
    } else if (!reduceMotion && nodes.length) {
      animRunning = true;
      requestAnimationFrame(loop);
    }
  });

  /* ---------------------------------------------------------
     6) Başlatma
  --------------------------------------------------------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  applyTheme(doc.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  applyDesign(doc.getAttribute('data-design') === 'alt' ? 'alt' : 'classic');
  applyLang(currentLang());
  initGraph();
})();