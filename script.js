/* ============================================================
   IRON FORGE GYM  |  script.js
   ============================================================ */

(function () {
  'use strict';

  /* ---------- DOM refs ---------- */
  const navbar       = document.getElementById('navbar');
  const hamburger    = document.getElementById('hamburger');
  const mobileOverlay = document.getElementById('mobileOverlay');
  const overlayClose = document.getElementById('overlayClose');
  const overlayLinks = document.querySelectorAll('.overlay-link');
  const contactForm  = document.getElementById('contactForm');

  /* ============================================================
     NAVBAR — scroll shadow
     ============================================================ */
  function handleScroll() {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleScroll, { passive: true });

  /* ============================================================
     MOBILE MENU — full-screen overlay
     ============================================================ */
  function openMenu() {
    hamburger.classList.add('is-open');
    mobileOverlay.classList.add('is-open');
    overlayClose.classList.add('is-visible');   // show the fixed close button
    mobileOverlay.setAttribute('aria-hidden', 'false');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';    // prevent background scroll
  }

  function closeMenu() {
    hamburger.classList.remove('is-open');
    mobileOverlay.classList.remove('is-open');
    overlayClose.classList.remove('is-visible'); // hide the close button
    mobileOverlay.setAttribute('aria-hidden', 'true');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';           // restore scroll
  }

  hamburger.addEventListener('click', openMenu);
  overlayClose.addEventListener('click', closeMenu);

  // Close when any overlay link is clicked
  overlayLinks.forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  // Close on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });

  // Clicking the backdrop (outside the nav) closes the menu
  mobileOverlay.addEventListener('click', function (e) {
    if (e.target === mobileOverlay) closeMenu();
  });

  /* ============================================================
     SMOOTH SCROLL — all anchor links
     ============================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const id = this.getAttribute('href');
      if (id === '#') return; // skip pure "#" links
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        // Offset for fixed navbar height (~70px)
        const offset = navbar.offsetHeight + 8;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  /* ============================================================
     SCROLL ANIMATIONS — Intersection Observer
     ============================================================ */
  const fadeEls = document.querySelectorAll('.fade-up');

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target); // animate once
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    }
  );

  fadeEls.forEach(function (el) { observer.observe(el); });

  /* ============================================================
     CONTACT FORM — redirect to WhatsApp with dynamic message
     ============================================================ */
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var name    = (document.getElementById('cName')    || {}).value || '';
      var phone   = (document.getElementById('cPhone')   || {}).value || '';
      var program = (document.getElementById('cProgram') || {}).value || '';
      var message = (document.getElementById('cMessage') || {}).value || '';

      // Require at least a name
      if (!name.trim()) {
        var nameEl = document.getElementById('cName');
        if (nameEl) { nameEl.focus(); nameEl.style.borderColor = 'var(--accent)'; }
        return;
      }

      var parts = ['Hello, my name is ' + name.trim() + '.'];
      if (phone.trim())   parts.push('Phone: ' + phone.trim() + '.');
      if (program && program !== '')
                          parts.push('I am interested in: ' + program + '.');
      if (message.trim()) parts.push('Message: ' + message.trim());

      var text = parts.join(' ');
      var url  = 'https://wa.me/905355798871?text=' + encodeURIComponent(text);

      // Brief button feedback then open WhatsApp
      var btn  = contactForm.querySelector('button[type="submit"]');
      var orig = btn.textContent;
      btn.textContent      = 'Opening WhatsApp...';
      btn.style.background = '#25D366';
      btn.disabled         = true;

      setTimeout(function () {
        window.open(url, '_blank', 'noopener,noreferrer');
        btn.textContent      = orig;
        btn.style.background = '';
        btn.disabled         = false;
        contactForm.reset();
      }, 600);
    });
  }

  /* ============================================================
     ANIMATED COUNTER — hero stats (runs once on page load)
     ============================================================ */
  function animateCounter(el, target, duration) {
    var start = 0;
    var startTime = null;
    var suffix = el.textContent.replace(/[0-9]/g, ''); // e.g. "+" or "K+"

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      el.textContent = Math.floor(progress * target) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // Run counters after hero animations complete (~1.2s)
  setTimeout(function () {
    var counters = [
      { selector: '.stat-num:nth-child(1)', target: 5,  suffix: 'K+' },
      // Using a simpler approach — just query all .stat-num elements
    ];

    document.querySelectorAll('.stat-num').forEach(function (el) {
      var raw = el.textContent;
      var num = parseInt(raw, 10);
      if (!isNaN(num)) {
        var suffix = raw.replace(String(num), '');
        var count  = 0;
        var duration = 1200;
        var startTime = null;

        function step(ts) {
          if (!startTime) startTime = ts;
          var progress = Math.min((ts - startTime) / duration, 1);
          // Ease-out
          var eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.floor(eased * num) + suffix;
          if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      }
    });
  }, 1200);

  /* ============================================================
     SCROLL TO TOP BUTTON — created dynamically, works on all pages
     ============================================================ */
  var scrollTopBtn = document.createElement('button');
  scrollTopBtn.className = 'scroll-top-btn';
  scrollTopBtn.setAttribute('aria-label', 'Scroll to top');
  scrollTopBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>';
  document.body.appendChild(scrollTopBtn);

  window.addEventListener('scroll', function () {
    if (window.scrollY > 300) {
      scrollTopBtn.classList.add('is-visible');
    } else {
      scrollTopBtn.classList.remove('is-visible');
    }
  }, { passive: true });

  scrollTopBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ============================================================
     ACTIVE NAV LINK — highlight current section while scrolling
     ============================================================ */
  var sections   = document.querySelectorAll('section[id]');
  var navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

  function updateActiveLink() {
    var scrollY = window.scrollY + navbar.offsetHeight + 60;

    sections.forEach(function (section) {
      var top    = section.offsetTop;
      var height = section.offsetHeight;
      var id     = section.getAttribute('id');

      if (scrollY >= top && scrollY < top + height) {
        navAnchors.forEach(function (a) {
          a.classList.remove('active-link');
          if (a.getAttribute('href') === '#' + id) {
            a.classList.add('active-link');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });

})();
