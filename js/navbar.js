/**
 * DALLAS STUDIO — High-End Navbar Interactive Engine
 * Handles magnetic pill track, scroll progress, dynamic island,
 * active section observer & mobile glass drawer.
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    const navCapsule = navbar.querySelector('.nav-capsule');
    const navLinksWrapper = navbar.querySelector('.nav-links-wrapper');
    const navLinksList = navbar.querySelector('#navLinksList');
    const floatingPill = navbar.querySelector('#navFloatingPill');
    const navLinks = navbar.querySelectorAll('.nav-link');
    const progressFill = document.getElementById('navProgressFill');

    // Mobile Elements
    const menuToggle = document.getElementById('menuToggleBtn');
    const mobileSheet = document.getElementById('mobileDrawerSheet');
    const mobileOverlay = document.getElementById('mobileDrawerOverlay');
    const mobileCloseBtn = document.getElementById('mobileDrawerCloseBtn');
    const mobileLinks = document.querySelectorAll('.mobile-drawer-link');
    const mobileLangBtns = document.querySelectorAll('.m-lang-btn');

    // ── 1. Magnetic Floating Pill Highlight ──────────────────
    function updateFloatingPill(targetEl, immediate) {
      if (!floatingPill || !targetEl || !navLinksList) return;
      const listRect = navLinksList.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();

      // compensar el zoom CSS del navbar (los rects vienen escalados)
      const k = navLinksList.offsetWidth ? listRect.width / navLinksList.offsetWidth : 1;
      const left = (targetRect.left - listRect.left) / k;
      const width = targetRect.width / k;

      if (immediate) {
        floatingPill.style.transition = 'none';
      } else {
        floatingPill.style.transition = '';
      }

      floatingPill.style.left = left + 'px';
      floatingPill.style.width = width + 'px';
      floatingPill.classList.add('is-active');

      if (immediate) {
        // Force reflow
        void floatingPill.offsetWidth;
        floatingPill.style.transition = '';
      }
    }

    function resetPillToActive() {
      const activeLink = navbar.querySelector('.nav-link.active') || navLinks[0];
      if (activeLink) {
        updateFloatingPill(activeLink);
      } else if (floatingPill) {
        floatingPill.classList.remove('is-active');
      }
    }

    if (navLinks.length > 0 && floatingPill) {
      navLinks.forEach(function (link) {
        link.addEventListener('mouseenter', function () {
          updateFloatingPill(link);
        });
      });

      if (navLinksList) {
        navLinksList.addEventListener('mouseleave', function () {
          resetPillToActive();
        });
      }

      // Initial alignment
      setTimeout(function () {
        resetPillToActive();
      }, 150);
      window.addEventListener('resize', function () {
        resetPillToActive();
      });
    }

    // ── 2. Scroll Progress Bar & Dynamic Island Capsule ─────
    let ticking = false;

    function handleScroll() {
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;

      // Toggle scrolled class for dynamic island contraction
      if (scrollY > 45) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }

      // Progress bar fill
      if (progressFill && docHeight > 0) {
        const percent = Math.min(100, Math.max(0, (scrollY / docHeight) * 100));
        progressFill.style.width = percent + '%';
      }

      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(handleScroll);
        ticking = true;
      }
    }, { passive: true });

    // Initial check
    handleScroll();

    // ── 3. Active Section Observer (IntersectionObserver) ───
    const sectionIds = ['inicio', 'sobre-nosotros', 'servicios', 'portfolio'];
    const sections = sectionIds.map(function (id) {
      return document.getElementById(id);
    }).filter(Boolean);

    function setActiveSection(currentId) {
      navLinks.forEach(function (link) {
        const href = link.getAttribute('href');
        const isActive = href === '#' + currentId;
        link.classList.toggle('active', isActive);
      });

      mobileLinks.forEach(function (mLink) {
        const href = mLink.getAttribute('href');
        const isActive = href === '#' + currentId;
        mLink.classList.toggle('active', isActive);
      });

      resetPillToActive();
    }

    if ('IntersectionObserver' in window && sections.length > 0) {
      const observerOptions = {
        root: null,
        rootMargin: '-20% 0px -50% 0px',
        threshold: 0
      };

      const sectionObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      }, observerOptions);

      sections.forEach(function (sec) {
        sectionObserver.observe(sec);
      });
    }

    // ── 4. Mobile Drawer Controller ─────────────────────────
    function openMobileDrawer() {
      if (!mobileSheet || !mobileOverlay) return;
      mobileSheet.classList.add('is-open');
      mobileOverlay.classList.add('is-open');
      if (menuToggle) {
        menuToggle.classList.add('is-active');
        menuToggle.setAttribute('aria-expanded', 'true');
      }
      mobileSheet.setAttribute('aria-hidden', 'false');
      mobileOverlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (window.__lenis) window.__lenis.stop();
    }

    function closeMobileDrawer() {
      if (!mobileSheet || !mobileOverlay) return;
      mobileSheet.classList.remove('is-open');
      mobileOverlay.classList.remove('is-open');
      if (menuToggle) {
        menuToggle.classList.remove('is-active');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
      mobileSheet.setAttribute('aria-hidden', 'true');
      mobileOverlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (window.__lenis) window.__lenis.start();
    }

    if (menuToggle) {
      menuToggle.addEventListener('click', function (e) {
        e.stopPropagation();
        if (mobileSheet && mobileSheet.classList.contains('is-open')) {
          closeMobileDrawer();
        } else {
          openMobileDrawer();
        }
      });
    }

    if (mobileCloseBtn) {
      mobileCloseBtn.addEventListener('click', closeMobileDrawer);
    }

    if (mobileOverlay) {
      mobileOverlay.addEventListener('click', closeMobileDrawer);
    }

    mobileLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        closeMobileDrawer();
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileSheet && mobileSheet.classList.contains('is-open')) {
        closeMobileDrawer();
      }
    });

    // ── 5. Mobile Language Switcher Sync ───────────────────
    if (mobileLangBtns.length > 0) {
      mobileLangBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          const lang = btn.getAttribute('data-lang');
          mobileLangBtns.forEach(function (b) {
            b.classList.toggle('active', b.getAttribute('data-lang') === lang);
          });
          // Trigger the desktop lang option
          const targetOpt = document.querySelector('.lang-option[data-lang="' + lang + '"]');
          if (targetOpt) {
            targetOpt.click();
          }
        });
      });

      // Keep in sync when desktop language changes
      const observer = new MutationObserver(function () {
        const curLang = document.documentElement.getAttribute('lang') || 'es';
        mobileLangBtns.forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-lang') === curLang);
        });
      });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }
  });
})();
