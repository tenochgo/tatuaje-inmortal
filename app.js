'use strict';

/* ============================================================
   INMORTAL TATUAJE — app.js
   Vanilla JS: navbar scroll, menú hamburguesa, highlight de
   horario del día actual, fade-in de secciones al scroll.
   ============================================================ */

(function () {

  /* ----------------------------------------------------------
     1. AÑO DINÁMICO EN EL FOOTER
  ---------------------------------------------------------- */
  var yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ----------------------------------------------------------
     2. NAVBAR — efecto al hacer scroll
  ---------------------------------------------------------- */
  var navbar = document.getElementById('navbar');

  function handleNavbarScroll() {
    if (window.scrollY > 24) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleNavbarScroll, { passive: true });
  handleNavbarScroll(); // estado inicial

  /* ----------------------------------------------------------
     3. MENÚ HAMBURGUESA
  ---------------------------------------------------------- */
  var navToggle = document.getElementById('navToggle');
  var navLinks  = document.getElementById('navLinks');

  function openMenu() {
    navLinks.classList.add('open');
    navToggle.classList.add('active');
    navToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    navLinks.classList.remove('open');
    navToggle.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  navToggle.addEventListener('click', function () {
    if (navLinks.classList.contains('open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  // Cerrar al hacer clic en cualquier link
  var links = navLinks.querySelectorAll('.nav-link');
  links.forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  // Cerrar al hacer clic fuera del menú
  document.addEventListener('click', function (e) {
    if (navLinks.classList.contains('open') && !navbar.contains(e.target)) {
      closeMenu();
    }
  });

  // Cerrar con la tecla Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      closeMenu();
      navToggle.focus();
    }
  });

  /* ----------------------------------------------------------
     4. HIGHLIGHT DEL DÍA ACTUAL EN HORARIOS
  ---------------------------------------------------------- */
  var dayNames = [
    'Domingo', 'Lunes', 'Martes', 'Miércoles',
    'Jueves', 'Viernes', 'Sábado'
  ];
  var todayName = dayNames[new Date().getDay()];

  var scheduleRows = document.querySelectorAll('.schedule-row');
  scheduleRows.forEach(function (row) {
    var dayEl = row.querySelector('.schedule-day');
    if (dayEl && dayEl.textContent.trim() === todayName) {
      row.classList.add('today');
    }
  });

  /* ----------------------------------------------------------
     5. FADE-IN DE SECCIONES AL SCROLL (IntersectionObserver)
  ---------------------------------------------------------- */
  var sections = document.querySelectorAll('.section');

  if ('IntersectionObserver' in window) {
    var observerOpts = {
      threshold: 0.07,
      rootMargin: '0px 0px -30px 0px'
    };

    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          sectionObserver.unobserve(entry.target);
        }
      });
    }, observerOpts);

    sections.forEach(function (section) {
      section.classList.add('fade-in-ready');
      sectionObserver.observe(section);
    });
  }

  /* ----------------------------------------------------------
     6. SMOOTH SCROLL PARA NAVEGADORES SIN SOPORTE NATIVO
        (fallback básico — los modernos usan scroll-behavior:smooth en CSS)
  ---------------------------------------------------------- */
  var anchorLinks = document.querySelectorAll('a[href^="#"]');
  anchorLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      var targetId = link.getAttribute('href');
      if (targetId === '#') return;
      var target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      var navH = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-h') || '66',
        10
      );
      var top = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

}());
