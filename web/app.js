'use strict';

/* ============================================================
   INMORTAL TATUAJE — app.js
  Vanilla JS: navbar scroll, menú hamburguesa, fade-in de
  secciones al scroll y galería dinámica.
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
     4. FADE-IN DE SECCIONES AL SCROLL (IntersectionObserver)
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
      5. SMOOTH SCROLL PARA NAVEGADORES SIN SOPORTE NATIVO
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

  /* ----------------------------------------------------------
      6. LIGHTBOX — ampliar imagen al hacer clic/touch
  ---------------------------------------------------------- */
  var lightbox     = null;
  var imgWrap      = null;
  var lightboxImg  = null;
  var isAnimating  = false;

  function buildLightbox() {
    lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Vista ampliada de imagen');

    imgWrap = document.createElement('div');
    imgWrap.className = 'lightbox-img-wrap';

    lightboxImg = document.createElement('img');
    lightboxImg.className = 'lightbox-img';
    lightboxImg.setAttribute('alt', '');

    var closeBtn = document.createElement('button');
    closeBtn.className = 'lightbox-close';
    closeBtn.setAttribute('aria-label', 'Cerrar imagen');
    closeBtn.innerHTML = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="1" y1="1" x2="13" y2="13"/><line x1="13" y1="1" x2="1" y2="13"/></svg>';
    closeBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      closeLightbox();
    });

    imgWrap.appendChild(lightboxImg);
    imgWrap.appendChild(closeBtn);
    lightbox.appendChild(imgWrap);
    document.body.appendChild(lightbox);

    // Cerrar al clicar el fondo (fuera del wrap)
    lightbox.addEventListener('click', function (e) {
      if (!imgWrap.contains(e.target)) {
        closeLightbox();
      }
    });

    // Evitar propagación al hacer clic sobre la imagen
    imgWrap.addEventListener('click', function (e) {
      e.stopPropagation();
    });
  }

  function openLightbox(src, alt) {
    if (!lightbox) buildLightbox();
    if (isAnimating) return;
    isAnimating = true;

    lightboxImg.setAttribute('src', src);
    lightboxImg.setAttribute('alt', alt || 'Imagen ampliada');
    lightbox.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    // Doble rAF para que el navegador aplique el estado inicial antes de la transición
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        lightbox.classList.add('open');
        isAnimating = false;
      });
    });
  }

  function closeLightbox() {
    if (!lightbox || isAnimating) return;
    isAnimating = true;

    lightbox.classList.remove('open');

    // Esperar a que termine la transición CSS
    lightbox.addEventListener('transitionend', function handler() {
      lightbox.style.display = 'none';
      lightboxImg.setAttribute('src', '');
      document.body.style.overflow = '';
      isAnimating = false;
      lightbox.removeEventListener('transitionend', handler);
    }, { once: true });
  }

  // Cerrar con Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('open')) {
      closeLightbox();
    }
  });

  function bindGalleryItemEvents() {
    var galleryItems = document.querySelectorAll('.gallery-item');
    galleryItems.forEach(function (item) {
      var img = item.querySelector('img');
      if (!img) return;

      item.addEventListener('click', function () {
        openLightbox(img.src, img.getAttribute('alt'));
      });

      // Accesibilidad: activar con Enter/Space si el item tiene foco
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'button');
      item.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(img.src, img.getAttribute('alt'));
        }
      });
    });
  }

  bindGalleryItemEvents();

  /* ----------------------------------------------------------
      7. GALERÍA — manifiesto de imágenes (con fallback a las imágenes
        estáticas si el manifiesto no responde o no hay imágenes)
  ---------------------------------------------------------- */
  var GALLERY_PAGE_SIZE = 6;

  function shuffleArray(array) {
    var shuffled = array.slice();
    for (var i = shuffled.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = temp;
    }
    return shuffled;
  }

  // Muestra solo los primeros GALLERY_PAGE_SIZE elementos; "Ver más" revela el resto.
  function applyGalleryPagination() {
    var grid = document.getElementById('galleryGrid');
    var showMoreBtn = document.getElementById('galleryShowMore');
    if (!grid || !showMoreBtn) return;

    var items = Array.prototype.slice.call(grid.children);
    items.forEach(function (item, index) {
      item.hidden = index >= GALLERY_PAGE_SIZE;
    });

    if (items.length > GALLERY_PAGE_SIZE) {
      showMoreBtn.hidden = false;
      showMoreBtn.onclick = function () {
        items.forEach(function (item) { item.hidden = false; });
        showMoreBtn.hidden = true;
      };
    } else {
      showMoreBtn.hidden = true;
    }
  }

  function escapeHtml(value) {
    var div = document.createElement('div');
    div.textContent = value || '';
    return div.innerHTML;
  }

  function renderGalleryImages(images, manifestUrl) {
    var grid = document.getElementById('galleryGrid');
    if (!grid || !images.length) return;

    grid.innerHTML = shuffleArray(images).map(function (image) {
      var imageUrl = new URL(image.image, manifestUrl).href;
      var alt = escapeHtml(image.alt || 'Trabajo de tatuaje — Inmortal Tatuaje');
      return (
        '<div class="gallery-item">' +
          '<img src="' + escapeHtml(imageUrl) + '" alt="' + alt + '" loading="lazy" />' +
          '<div class="gallery-overlay"><span>Ver trabajo</span></div>' +
        '</div>'
      );
    }).join('');

    bindGalleryItemEvents();
    applyGalleryPagination();

    var note = document.getElementById('galleryNote');
    if (note) note.textContent = 'Trabajos recientes de Inmortal Tatuaje.';
  }

  function loadGalleryManifest() {
    var isLocalDev = ['localhost', '127.0.0.1', ''].indexOf(window.location.hostname) !== -1;
    var meta = document.querySelector('meta[name="gallery-manifest-url"]');
    // Local dev serves the same gallery/ folder (symlinked into web/) instead of Blob Storage.
    var manifestUrl = isLocalDev ? 'gallery/gallery.json' : (meta && meta.content);
    if (!manifestUrl) return;

    // Resolve to an absolute URL so relative image paths can be resolved against it below.
    var absoluteManifestUrl = new URL(manifestUrl, window.location.href).href;

    fetch(absoluteManifestUrl)
      .then(function (response) {
        if (!response.ok) throw new Error('Feed request failed: ' + response.status);
        return response.json();
      })
      .then(function (data) {
        renderGalleryImages(data.images || [], absoluteManifestUrl);
      })
      .catch(function () {
      });
  }

  loadGalleryManifest();

  // Aplica la paginación también a la galería estática de respaldo (mientras carga el manifiesto).
  applyGalleryPagination();

}());
