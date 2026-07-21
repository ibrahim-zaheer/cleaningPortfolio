/**
 * Hometown Shine Cleaning — script.js
 * Vanilla JS: Scroll animations, sticky nav, mobile menu,
 * lightbox, form validation, and scroll-to-top.
 * No external libraries — runs in any modern browser.
 */

'use strict';

/* ==========================================================
   UTILITY
   ========================================================== */
const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

/* ==========================================================
   DOM READY
   ========================================================== */
document.addEventListener('DOMContentLoaded', () => {
  initFooterYear();
  initStickyHeader();
  initMobileMenu();
  initScrollFadeIn();
  initSmoothScroll();
  initLightbox();
  initQuoteForm();
  initScrollTop();
  initPricingHighlight();
});

/* ==========================================================
   1. FOOTER YEAR — auto-updates copyright
   ========================================================== */
function initFooterYear() {
  const yearEl = $('#footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* ==========================================================
   2. STICKY HEADER — adds .scrolled class for shadow
   ========================================================== */
function initStickyHeader() {
  const header = $('#site-header');
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
}

/* ==========================================================
   3. MOBILE MENU — hamburger toggle
   ========================================================== */
function initMobileMenu() {
  const btn   = $('#hamburger-btn');
  const menu  = $('#mobile-menu');
  if (!btn || !menu) return;

  const open = () => {
    btn.classList.add('open');
    menu.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    btn.classList.remove('open');
    menu.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  btn.addEventListener('click', () => {
    btn.classList.contains('open') ? close() : open();
  });

  // Close on link click
  $$('a', menu).forEach(link => {
    link.addEventListener('click', close);
  });

  // Close on Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) close();
  });
}

/* ==========================================================
   4. SCROLL FADE-IN — IntersectionObserver
   ========================================================== */
function initScrollFadeIn() {
  const targets = $$('.fade-in');
  if (!targets.length) return;

  // Immediately reveal elements that are already in view on load
  const reveal = entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  };

  const observer = new IntersectionObserver(reveal, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  targets.forEach(el => observer.observe(el));
}

/* ==========================================================
   5. SMOOTH SCROLL — native CSS handles this, but we also
      handle anchor clicks to account for sticky nav offset
   ========================================================== */
function initSmoothScroll() {
  const NAV_HEIGHT = parseInt(
    getComputedStyle(document.documentElement).getPropertyValue('--nav-height')
  ) || 72;

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT - 8;

      window.scrollTo({ top, behavior: 'smooth' });

      // Update URL without jumping
      history.pushState(null, '', targetId);
    });
  });
}

/* ==========================================================
   6. LIGHTBOX — click gallery images to enlarge
   ========================================================== */
function initLightbox() {
  const lightbox  = $('#lightbox');
  const lbImg     = $('#lightbox-img');
  const lbClose   = $('#lightbox-close');

  if (!lightbox || !lbImg) return;

  const openLB = (src, alt) => {
    lbImg.src = src;
    lbImg.alt = alt || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lbClose?.focus();
  };

  const closeLB = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lbImg.src = '';
    lbImg.alt = '';
  };

  // Attach click handlers to all gallery images
  $$('[data-lightbox]').forEach(img => {
    img.style.cursor = 'zoom-in';
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', `View enlarged: ${img.alt}`);

    const trigger = () => openLB(img.src, img.alt);
    img.addEventListener('click', trigger);
    img.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); trigger(); }
    });
  });

  // Close handlers
  lbClose?.addEventListener('click', closeLB);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLB(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLB();
  });
}

/* ==========================================================
   7. QUOTE FORM — client-side validation + success state
   ========================================================== */
function initQuoteForm() {
  const form     = $('#quote-form');
  const success  = $('#form-success');
  const formWrap = $('#quote-form-wrap');
  if (!form) return;

  /* --- Field validation helpers --- */
  const rules = {
    'field-name':    { required: true, label: 'your full name' },
    'field-phone':   { required: true, pattern: /^[\d\s\(\)\-\+\.]{7,}$/, label: 'a valid phone number' },
    'field-email':   { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, label: 'a valid email address' },
    'field-address': { required: true, label: 'your address or city' },
    'field-service': { required: true, label: 'a service' }
  };

  const showError = (field, msgEl, text) => {
    field.classList.add('error');
    field.setAttribute('aria-invalid', 'true');
    if (msgEl) { msgEl.textContent = text; msgEl.classList.add('show'); }
  };

  const clearError = (field, msgEl) => {
    field.classList.remove('error');
    field.setAttribute('aria-invalid', 'false');
    if (msgEl) msgEl.classList.remove('show');
  };

  // Live validation on blur
  Object.entries(rules).forEach(([id, rule]) => {
    const field  = $(`#${id}`, form);
    const msgEl  = $(`#error-${id.replace('field-', '')}`, form);
    if (!field) return;

    field.addEventListener('blur', () => {
      validateField(field, msgEl, rule);
    });

    field.addEventListener('input', () => {
      if (field.classList.contains('error')) validateField(field, msgEl, rule);
    });
  });

  function validateField(field, msgEl, rule) {
    const val = field.value.trim();
    if (rule.required && !val) {
      showError(field, msgEl, `Please enter ${rule.label}.`);
      return false;
    }
    if (rule.pattern && val && !rule.pattern.test(val)) {
      showError(field, msgEl, `Please enter ${rule.label}.`);
      return false;
    }
    clearError(field, msgEl);
    return true;
  }

  /* --- Form submit --- */
  form.addEventListener('submit', e => {
    e.preventDefault();

    let valid = true;

    Object.entries(rules).forEach(([id, rule]) => {
      const field = $(`#${id}`, form);
      const msgEl = $(`#error-${id.replace('field-', '')}`, form);
      if (field && !validateField(field, msgEl, rule)) valid = false;
    });

    if (!valid) {
      // Focus first error field
      const firstError = form.querySelector('.error');
      firstError?.focus();
      return;
    }

    // -------------------------------------------------------
    // SUCCESS — no backend yet, just show confirmation UI
    // TODO: Replace this block with a real fetch() to your
    //       form handler (Formspree, Netlify Forms, EmailJS)
    //       and show the success message only on a 2xx response.
    // -------------------------------------------------------
    form.style.display = 'none';
    success?.classList.add('show');
    formWrap?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    success?.focus();
  });
}

/* ==========================================================
   8. SCROLL-TO-TOP BUTTON
   ========================================================== */
function initScrollTop() {
  const btn = $('#scroll-top');
  if (!btn) return;

  const toggle = () => {
    btn.classList.toggle('visible', window.scrollY > 500);
  };

  window.addEventListener('scroll', toggle, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ==========================================================
   9. PRICING HIGHLIGHT — highlight card when "Get This Quote"
      query param is present (e.g. from an email link)
   ========================================================== */
function initPricingHighlight() {
  const params = new URLSearchParams(window.location.search);
  const plan   = params.get('plan');
  if (!plan) return;

  const cardMap = {
    basic:    '#pricing-basic',
    standard: '#pricing-standard',
    deep:     '#pricing-deep'
  };

  const targetId = cardMap[plan.toLowerCase()];
  if (!targetId) return;

  const card = $(targetId);
  if (card) {
    card.style.outline = '3px solid var(--color-accent)';
    card.style.outlineOffset = '4px';
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}
