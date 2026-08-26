/**
 * ANYSIGNS.CA — HOMEPAGE INTERACTIVE CONTROLLER
 * Vanilla ES6 JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
  initLenisScroll();
  initHeroSlider();
  initHeroParallax();
  initHeroProofCounter();
  initModalsAndDrawers();
  initFaqAccordion();
  initProcessStepper();
  initStatsCounter();
  initHeaderScrollState();
  initMobileNavigation();
  initMegaMenu();
  initServiceExplorer();
  initCampaignPosterGallery();
  initTestimonialSlider();
  initCaseStudiesGallery();
  initSolutionsTrack();
  initBgParallax();
  initEditorialStoryMotion();
  initElectionFooterSystem();
});

/* --------------------------------------------------------------------------
   00. GSAP WORD SWAP ANIMATION ("Noticed" -> "Seen" -> "Remembered")
   -------------------------------------------------------------------------- */
function initWordSwapAnimation() {
  const container = document.getElementById('wordSwapContainer');
  if (!container) return;

  const words = container.querySelectorAll('.word-swap-item');
  if (words.length < 2) return;

  let currentIndex = 0;

  function updateWidth(index, animate = true) {
    const targetWord = words[index];
    if (!targetWord) return;
    const w = targetWord.getBoundingClientRect().width;
    if (w > 0) {
      if (animate && typeof gsap !== 'undefined') {
        gsap.to(container, { width: w, duration: 0.35, ease: 'power2.out' });
      } else {
        container.style.width = `${w}px`;
      }
    }
  }

  // Set initial position states & set width immediately
  words.forEach((w, idx) => {
    if (idx === 0) {
      w.classList.add('active');
      if (typeof gsap !== 'undefined') gsap.set(w, { yPercent: 0, opacity: 1 });
    } else {
      w.classList.remove('active');
      if (typeof gsap !== 'undefined') gsap.set(w, { yPercent: 100, opacity: 0 });
    }
  });

  updateWidth(0, false);

  // Recalculate width once custom web fonts finish loading
  if ('fonts' in document) {
    document.fonts.ready.then(() => {
      updateWidth(currentIndex, false);
    });
  }

  if (typeof gsap === 'undefined') return;

  setInterval(() => {
    const currentWord = words[currentIndex];
    const nextIndex = (currentIndex + 1) % words.length;
    const nextWord = words[nextIndex];

    // Measure natural width of next word
    const targetWidth = nextWord.getBoundingClientRect().width;

    // Switch active class so nextWord takes over relative flow cleanly
    currentWord.classList.remove('active');
    nextWord.classList.add('active');

    // Reset GSAP transforms for animation frame
    gsap.set(currentWord, { yPercent: 0, opacity: 1 });
    gsap.set(nextWord, { yPercent: 100, opacity: 0 });

    const tl = gsap.timeline({
      onComplete: () => {
        currentIndex = nextIndex;
      }
    });

    // Animate current word sliding up out
    tl.to(currentWord, {
      yPercent: -100,
      opacity: 0,
      duration: 0.45,
      ease: 'power2.in'
    }, 0);

    // Smoothly adapt container width for next word
    tl.to(container, {
      width: targetWidth,
      duration: 0.4,
      ease: 'power2.inOut'
    }, 0.1);

    // Animate next word sliding up into view
    tl.to(nextWord, {
      yPercent: 0,
      opacity: 1,
      duration: 0.5,
      ease: 'back.out(1.2)'
    }, 0.15);
  }, 2800);
}

/* --------------------------------------------------------------------------
   00B. LENIS SMOOTH MOMENTUM SCROLL & GSAP SCROLLTRIGGER SYNC
   -------------------------------------------------------------------------- */
let lenis = null;

function initLenisScroll() {
  if (typeof Lenis === 'undefined') return;

  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    smoothTouch: false,
    wheelMultiplier: 1.0,
    touchMultiplier: 1.5,
  });

  window.lenis = lenis;

  // Sync GSAP ScrollTrigger cleanly with Lenis ticker
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  } else {
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  // Smooth scroll for internal anchor links with sticky header offset (82px)
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      if (anchor.matches('.btn-trigger-quote')) return;
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#' || targetId.startsWith('#!')) return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        lenis.scrollTo(targetEl, {
          offset: -82,
          duration: 1.2,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        });
      }
    });
  });
}

/* --------------------------------------------------------------------------
   01. HERO PRESS-SHEET SLIDER & EDITORIAL MOTION
   -------------------------------------------------------------------------- */
function initHeroSlider() {
  const visualFrame = document.getElementById('heroVisualFrame');
  const slides = document.querySelectorAll('.hero-slide');
  const indicatorSteps = document.querySelectorAll('.indicator-step');
  
  if (!visualFrame || slides.length === 0) return;

  let currentSlide = 0;
  const slideDuration = 5500; // 5.5s slide transition duration
  let slideTimer = null;
  let progressInterval = null;
  let progressStartTime = null;
  let isPaused = false;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function updateProgressLine(stepIndex, percentage) {
    indicatorSteps.forEach((step, idx) => {
      const fill = step.querySelector('.step-line-fill');
      if (!fill) return;

      if (idx < stepIndex) {
        fill.style.width = '100%';
      } else if (idx === stepIndex) {
        fill.style.width = `${percentage}%`;
      } else {
        fill.style.width = '0%';
      }
    });
  }

  function goToSlide(targetIndex) {
    if (targetIndex === currentSlide && slides[targetIndex].classList.contains('active')) {
      return;
    }

    const oldSlide = currentSlide;
    currentSlide = (targetIndex + slides.length) % slides.length;

    // Handle slide CSS classes
    slides.forEach((slide, idx) => {
      slide.classList.remove('active', 'leaving');
      if (idx === oldSlide) {
        slide.classList.add('leaving');
        setTimeout(() => {
          slide.classList.remove('leaving');
        }, 1000);
      }
    });

    slides[currentSlide].classList.add('active');

    // Update Indicators
    indicatorSteps.forEach((step, idx) => {
      step.classList.toggle('active', idx === currentSlide);
    });

    resetTimer();
  }

  function startTimer() {
    if (prefersReducedMotion) return;

    progressStartTime = Date.now();
    
    if (progressInterval) clearInterval(progressInterval);
    progressInterval = setInterval(() => {
      if (isPaused) return;

      const elapsed = Date.now() - progressStartTime;
      const progress = Math.min((elapsed / slideDuration) * 100, 100);
      updateProgressLine(currentSlide, progress);

      if (elapsed >= slideDuration) {
        goToSlide(currentSlide + 1);
      }
    }, 30);
  }

  function resetTimer() {
    if (progressInterval) clearInterval(progressInterval);
    updateProgressLine(currentSlide, 0);
    startTimer();
  }

  // Hover Pause Behavior
  visualFrame.addEventListener('mouseenter', () => {
    isPaused = true;
  });

  visualFrame.addEventListener('mouseleave', () => {
    isPaused = false;
  });

  // Manual Indicator Step Click
  indicatorSteps.forEach((step, idx) => {
    step.addEventListener('click', () => {
      goToSlide(idx);
    });
  });

  // Mobile Touch Swipe Support
  let touchStartX = 0;
  let touchEndX = 0;

  visualFrame.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  visualFrame.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, { passive: true });

  function handleSwipe() {
    const diff = touchEndX - touchStartX;
    if (Math.abs(diff) > 40) {
      if (diff < 0) {
        goToSlide(currentSlide + 1); // Swipe left -> Next slide
      } else {
        goToSlide(currentSlide - 1); // Swipe right -> Prev slide
      }
    }
  }

  // Start initial timer
  startTimer();
}

/* --------------------------------------------------------------------------
   01B. SUBTLE HERO PARALLAX & PROOF COUNTER
   -------------------------------------------------------------------------- */
function initHeroParallax() {
  const proofPanel = document.getElementById('heroProofPanel');
  
  if (window.innerWidth <= 840 || !proofPanel) return; // Disable parallax on mobile

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    if (scrolled < 800) {
      proofPanel.style.setProperty('--parallax-y', `${scrolled * 0.08}px`);
    }
  }, { passive: true });
}

function initHeroProofCounter() {
  const counterEl = document.getElementById('proofCounter');
  const panel = document.getElementById('heroProofPanel');
  if (!counterEl || !panel) return;

  let animated = false;
  const target = 25;
  const duration = 900; // ms

  function startCount() {
    if (animated) return;
    animated = true;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutCubic
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(ease * target);
      counterEl.textContent = current;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        counterEl.textContent = target;
      }
    }

    requestAnimationFrame(step);
  }

  // Run observer to trigger count-up once in viewport
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        startCount();
        observer.unobserve(panel);
      }
    });
  }, { threshold: 0.2 });

  observer.observe(panel);
}

/* --------------------------------------------------------------------------
   02. MODALS & DRAWERS (QUOTE MODAL, CART DRAWER, SEARCH)
   -------------------------------------------------------------------------- */
function initModalsAndDrawers() {
  const modalBackdrop = document.getElementById('modalBackdrop');
  const quoteModal = document.getElementById('quoteModal');
  const cartDrawer = document.getElementById('cartDrawer');
  const searchModal = document.getElementById('searchModal');

  const closeQuoteBtn = document.getElementById('closeQuoteBtn');
  const cartToggleBtn = document.getElementById('cartToggle');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const searchToggleBtn = document.getElementById('searchToggle');
  const closeSearchBtn = document.getElementById('closeSearchBtn');
  let lastFocusedElement = null;

  document.querySelectorAll('.btn-trigger-quote:not(a):not(button)').forEach((trigger) => {
    trigger.setAttribute('role', 'button');
    trigger.setAttribute('tabindex', '0');
    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        trigger.click();
      }
    });
  });

  function setDialogState(dialog, isOpen) {
    if (!dialog) return;
    dialog.classList.toggle('is-active', isOpen);
    dialog.setAttribute('aria-hidden', String(!isOpen));
  }

  function closeAllModals({ restoreFocus = true } = {}) {
    if (modalBackdrop) {
      modalBackdrop.classList.remove('is-active');
      modalBackdrop.setAttribute('aria-hidden', 'true');
    }
    setDialogState(quoteModal, false);
    setDialogState(cartDrawer, false);
    setDialogState(searchModal, false);
    if (cartToggleBtn) cartToggleBtn.setAttribute('aria-expanded', 'false');
    if (searchToggleBtn) searchToggleBtn.setAttribute('aria-expanded', 'false');
    if (window.lenis) window.lenis.start();

    if (restoreFocus && lastFocusedElement && document.contains(lastFocusedElement)) {
      lastFocusedElement.focus({ preventScroll: true });
      lastFocusedElement = null;
    }
  }

  function openDialog(dialog, toggleButton, useBackdrop = true, preferredFocus = null) {
    if (!dialog) return;
    lastFocusedElement = document.activeElement;
    closeAllModals({ restoreFocus: false });
    if (window.lenis) window.lenis.stop();
    if (useBackdrop && modalBackdrop) {
      modalBackdrop.classList.add('is-active');
      modalBackdrop.setAttribute('aria-hidden', 'false');
    }
    setDialogState(dialog, true);
    if (toggleButton) toggleButton.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => {
      const focusTarget = preferredFocus || dialog.querySelector('button, input, select, a[href], [tabindex]:not([tabindex="-1"])');
      if (focusTarget) focusTarget.focus({ preventScroll: true });
      else dialog.focus({ preventScroll: true });
    });
  }

  // Event delegation keeps quote triggers functional when interactive sections
  // update their CTA class after initial page load.
  document.addEventListener('click', (e) => {
    const quoteTrigger = e.target.closest('.btn-trigger-quote, #openQuoteBtn');
    if (!quoteTrigger) return;
    e.preventDefault();
    openDialog(quoteModal, quoteTrigger, true, closeQuoteBtn);
  });

  if (closeQuoteBtn) {
    closeQuoteBtn.addEventListener('click', closeAllModals);
  }

  // Open Cart Drawer
  if (cartToggleBtn) {
    cartToggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openDialog(cartDrawer, cartToggleBtn, true, closeCartBtn);
    });
  }

  if (closeCartBtn) {
    closeCartBtn.addEventListener('click', closeAllModals);
  }

  // Open Search Modal
  if (searchToggleBtn) {
    searchToggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const input = searchModal.querySelector('input');
      openDialog(searchModal, searchToggleBtn, false, input);
    });
  }

  if (closeSearchBtn) {
    closeSearchBtn.addEventListener('click', closeAllModals);
  }

  // Backdrop click
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', closeAllModals);
  }

  // Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
      return;
    }

    if (e.key === 'Tab') {
      const activeDialog = document.querySelector('.quote-modal.is-active, .cart-drawer.is-active, .search-modal.is-active');
      if (!activeDialog) return;
      const focusable = [...activeDialog.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')]
        .filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Quote Form Submission
  const quoteForm = document.getElementById('quoteForm');
  if (quoteForm) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = quoteForm.querySelector('button[type="submit"]');
      submitBtn.textContent = 'Submitting...';
      submitBtn.disabled = true;

      setTimeout(() => {
        alert('Thank you! Your quote request has been received. An AnySigns printing estimator will contact you shortly.');
        quoteForm.reset();
        submitBtn.textContent = 'Submit Quote Request';
        submitBtn.disabled = false;
        closeAllModals();
      }, 1000);
    });
  }

  // File Dropzone Interaction
  const fileDropzone = document.getElementById('fileDropzone');
  const quoteFileInput = document.getElementById('quoteFileInput');
  const fileUploadStatus = document.getElementById('fileUploadStatus');

  if (fileDropzone && quoteFileInput) {
    fileDropzone.addEventListener('click', () => quoteFileInput.click());
    fileDropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        quoteFileInput.click();
      }
    });

    fileDropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      fileDropzone.style.borderColor = 'var(--brand-red)';
    });

    fileDropzone.addEventListener('dragleave', () => {
      fileDropzone.style.borderColor = 'var(--border-color)';
    });

    fileDropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      fileDropzone.style.borderColor = 'var(--border-color)';
      if (e.dataTransfer.files.length > 0) {
        quoteFileInput.files = e.dataTransfer.files;
        handleFileSelection(e.dataTransfer.files[0]);
      }
    });

    quoteFileInput.addEventListener('change', () => {
      if (quoteFileInput.files.length > 0) {
        handleFileSelection(quoteFileInput.files[0]);
      }
    });

    function handleFileSelection(file) {
      if (fileUploadStatus) {
        fileUploadStatus.textContent = `Attached: ${file.name} (${(file.size / (1024 * 1024)).toFixed(2)} MB)`;
        fileUploadStatus.style.color = '#10B981';
      }
    }
  }
}

/* --------------------------------------------------------------------------
   03. FAQ ACCORDION
   -------------------------------------------------------------------------- */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const trigger = item.querySelector('.faq-trigger');
    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      
      // Close all other items
      faqItems.forEach(otherItem => {
        otherItem.classList.remove('is-open');
      });

      if (!isOpen) {
        item.classList.add('is-open');
      }
    });
  });
}

/* --------------------------------------------------------------------------
   04. PROCESS PROGRESS LINE ON SCROLL
   -------------------------------------------------------------------------- */
function initProcessScrollLine() {
  const processSection = document.getElementById('process');
  const progressFill = document.getElementById('processProgressFill');
  const processSteps = document.querySelectorAll('.process-step');

  if (!processSection || !progressFill) return;

  window.addEventListener('scroll', () => {
    const rect = processSection.getBoundingClientRect();
    const windowHeight = window.innerHeight;

    if (rect.top <= windowHeight && rect.bottom >= 0) {
      const totalHeight = rect.height;
      const progress = Math.min(Math.max((windowHeight - rect.top) / totalHeight, 0), 1);
      const fillPercentage = progress * 100;
      progressFill.style.width = `${fillPercentage}%`;

      // Activate steps sequentially
      processSteps.forEach((step, idx) => {
        if (progress > (idx * 0.25)) {
          step.classList.add('is-active');
        }
      });
    }
  });
}

/* --------------------------------------------------------------------------
   05. WORK SHOWCASE SECTION
   -------------------------------------------------------------------------- */

/* --------------------------------------------------------------------------
   06. STATS COUNTER ANIMATION
   -------------------------------------------------------------------------- */
function initStatsCounter() {
  const trustSection = document.getElementById('trust');
  if (!trustSection) return;

  let animated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animated) {
        animated = true;
        animateNumbers();
      }
    });
  }, { threshold: 0.3 });

  observer.observe(trustSection);

  function animateNumbers() {
    const statNums = document.querySelectorAll('.stat-num[data-target]');
    statNums.forEach(el => {
      const target = parseInt(el.getAttribute('data-target'), 10);
      let current = 0;
      const step = Math.ceil(target / 40);
      const timer = setInterval(() => {
        current += step;
        if (current >= target) {
          current = target;
          clearInterval(timer);
          el.textContent = target === 25 ? '25+' : '10,000+';
        } else {
          el.textContent = current;
        }
      }, 30);
    });
  }
}

/* --------------------------------------------------------------------------
   07. HEADER STICKY BEHAVIOR & SHADOW
   -------------------------------------------------------------------------- */
function initHeaderScrollState() {
  const header = document.getElementById('siteHeader');
  if (!header) return;

  let lastScrollY = window.scrollY;

  function handleScroll() {
    const currentScrollY = window.scrollY;

    if (currentScrollY > 40) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }

    if (currentScrollY > lastScrollY && currentScrollY > 120) {
      header.classList.add('header-hidden');
    } else if (currentScrollY < lastScrollY) {
      header.classList.remove('header-hidden');
    }

    lastScrollY = currentScrollY;
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}

/* --------------------------------------------------------------------------
   07B. ACCESSIBLE MOBILE NAVIGATION
   -------------------------------------------------------------------------- */
function initMobileNavigation() {
  const menuButton = document.getElementById('mobileMenuBtn');
  const navigation = document.getElementById('primaryNavigation');
  if (!menuButton || !navigation) return;

  const setMenuState = (isOpen) => {
    navigation.classList.toggle('is-mobile-open', isOpen);
    menuButton.classList.toggle('is-active', isOpen);
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    menuButton.textContent = isOpen ? '×' : '☰';
    document.documentElement.classList.toggle('mobile-nav-open', isOpen);

    if (!isOpen) {
      const megaItem = navigation.querySelector('.nav-item-has-mega');
      const megaTrigger = document.getElementById('productsMenuTrigger');
      megaItem?.classList.remove('is-open');
      megaTrigger?.setAttribute('aria-expanded', 'false');
    }
  };

  menuButton.addEventListener('click', () => {
    setMenuState(menuButton.getAttribute('aria-expanded') !== 'true');
  });

  navigation.addEventListener('click', (event) => {
    if (event.target.closest('a[href]')) setMenuState(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      setMenuState(false);
      menuButton.focus();
    }
  });

  window.matchMedia('(min-width: 769px)').addEventListener('change', (event) => {
    if (event.matches) setMenuState(false);
  });
}

/* --------------------------------------------------------------------------
   07C. RESPONSIVE PRODUCT MEGA MENU
   -------------------------------------------------------------------------- */
function initMegaMenu() {
  const menuItem = document.querySelector('.nav-item-has-mega');
  const trigger = document.getElementById('productsMenuTrigger');
  const menu = document.getElementById('megaMenu');
  if (!menuItem || !trigger || !menu) return;

  const desktopQuery = window.matchMedia('(min-width: 769px)');

  const setMenuState = (isOpen) => {
    menuItem.classList.toggle('is-open', isOpen);
    trigger.setAttribute('aria-expanded', String(isOpen));
  };

  trigger.addEventListener('click', () => {
    setMenuState(trigger.getAttribute('aria-expanded') !== 'true');
  });

  menuItem.addEventListener('pointerenter', () => {
    if (desktopQuery.matches) setMenuState(true);
  });

  menuItem.addEventListener('pointerleave', () => {
    if (desktopQuery.matches && !menu.contains(document.activeElement)) {
      setMenuState(false);
    }
  });

  menuItem.addEventListener('focusin', () => {
    if (desktopQuery.matches) setMenuState(true);
  });

  menuItem.addEventListener('focusout', (event) => {
    if (desktopQuery.matches && !menuItem.contains(event.relatedTarget)) {
      setMenuState(false);
    }
  });

  document.addEventListener('pointerdown', (event) => {
    if (!menuItem.contains(event.target)) setMenuState(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && trigger.getAttribute('aria-expanded') === 'true') {
      setMenuState(false);
      trigger.focus();
    }
  });

  desktopQuery.addEventListener('change', () => setMenuState(false));
}

/* --------------------------------------------------------------------------
   08. SWISS SERVICE EXPLORER CONTROLLER & GSAP MOTION
   -------------------------------------------------------------------------- */
function initServiceExplorer() {
  const section = document.getElementById('service-finder');
  if (!section) return;

  const switcherBtns = document.querySelectorAll('.service-switcher-btn');
  const railStrips = document.querySelectorAll('.service-rail-strip');
  
  const tagEl = document.getElementById('serviceActiveTag');
  const headlineEl = document.getElementById('serviceActiveHeadline');
  const descEl = document.getElementById('serviceActiveDesc');
  const contextTagsEl = document.getElementById('serviceActiveContextTags');
  const ctaEl = document.getElementById('serviceActiveCta');
  const imgEl = document.getElementById('serviceActiveImg');
  const imgContainer = document.querySelector('.service-image-container');

  // Service Data Registry (4 Core Categories)
  const services = [
    {
      index: "01",
      tag: "01 / BUSINESS",
      title: "BUSINESS SIGNS",
      railLabel: "BUSINESS",
      headline: "Signs that put your business out front.",
      description: "Storefront, directional and promotional signage made for everyday visibility.",
      contextTags: ["Storefront", "Directional", "Promotional"],
      ctaLabelOnly: "View Business Signs",
      href: "#product-universe",
      isModal: false,
      image: "assets/images/storefront.png",
      alt: "Business Signage Storefront"
    },
    {
      index: "02",
      tag: "02 / YARD",
      title: "YARD SIGNS",
      railLabel: "YARD",
      headline: "Get the message onto the street.",
      description: "Lawn and Coroplast signs for real estate, contractors, campaigns and local events.",
      contextTags: ["Real Estate", "Campaigns", "Events"],
      ctaLabelOnly: "View Yard Signs",
      href: "#product-universe",
      isModal: false,
      image: "assets/images/hero_lawn.png",
      alt: "Yard & Lawn Signs"
    },
    {
      index: "03",
      tag: "03 / STICKERS",
      title: "STICKERS",
      railLabel: "STICKERS",
      headline: "Your brand, wherever it sticks.",
      description: "Custom vinyl stickers, decals and labels cut and printed around your artwork.",
      contextTags: ["Vinyl Decals", "Die-Cut", "Labels"],
      ctaLabelOnly: "Shop Stickers",
      href: "#product-universe",
      isModal: false,
      image: "assets/images/hero_stickers.png",
      alt: "Stickers and Decals"
    },
    {
      index: "04",
      tag: "04 / DISPLAYS",
      title: "DISPLAYS",
      railLabel: "DISPLAYS",
      headline: "Make the room notice you.",
      description: "Banners and portable displays made for events, retail spaces and promotions.",
      contextTags: ["Roll-Up Banners", "Trade Show", "Retail"],
      ctaLabelOnly: "View Displays",
      href: "#product-universe",
      isModal: false,
      image: "assets/images/hero_banner.png",
      alt: "Banners and Displays"
    }
  ];

  let activeIndex = 0;
  let isAnimating = false;

  function updateControlsUI(index) {
    switcherBtns.forEach((btn, idx) => {
      btn.classList.toggle('active', idx === index);
    });

    railStrips.forEach((strip, idx) => {
      strip.classList.toggle('active', idx === index);
    });
  }

  function setActiveCategory(targetIndex, force = false) {
    if ((targetIndex === activeIndex && !force) || isAnimating) return;
    isAnimating = true;

    const data = services[targetIndex];
    activeIndex = targetIndex;

    updateControlsUI(targetIndex);

    if (typeof gsap === 'undefined') {
      if (tagEl) tagEl.textContent = data.tag;
      if (headlineEl) headlineEl.textContent = data.headline;
      if (descEl) descEl.textContent = data.description;
      if (contextTagsEl) {
        contextTagsEl.innerHTML = data.contextTags.map((t, i) => 
          `<span class="context-tag">${t}</span>${i < data.contextTags.length - 1 ? '<span class="context-tag-dot">•</span>' : ''}`
        ).join('');
      }
      if (ctaEl) {
        const label = ctaEl.querySelector('.cta-label');
        if (label) label.textContent = data.ctaLabelOnly;
        ctaEl.setAttribute('href', data.href);
        if (data.isModal) {
          ctaEl.classList.add('btn-trigger-quote');
        } else {
          ctaEl.classList.remove('btn-trigger-quote');
        }
      }
      if (imgEl) {
        imgEl.src = data.image;
        imgEl.alt = data.alt;
      }
      isAnimating = false;
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        isAnimating = false;
      }
    });

    const currentCopyElements = [tagEl, headlineEl, descEl, contextTagsEl, ctaEl].filter(Boolean);
    
    // 1. Fade out copy
    tl.to(currentCopyElements, {
      y: -18,
      opacity: 0,
      duration: 0.25,
      ease: 'power2.in',
      stagger: 0.02
    }, 0);

    // 2. Reveal Image
    let newImg = document.createElement('img');
    newImg.src = data.image;
    newImg.alt = data.alt;
    newImg.className = 'service-active-img new-incoming-img';
    newImg.style.position = 'absolute';
    newImg.style.inset = '0';
    newImg.style.width = '100%';
    newImg.style.height = '100%';
    newImg.style.objectFit = 'cover';
    newImg.style.zIndex = '2';
    
    gsap.set(newImg, {
      clipPath: 'inset(0 0 0 100%)',
      scale: 1.04
    });

    if (imgContainer) {
      imgContainer.appendChild(newImg);
    }

    tl.to(newImg, {
      clipPath: 'inset(0 0 0 0%)',
      scale: 1,
      duration: 0.65,
      ease: 'power3.inOut',
      onComplete: () => {
        if (imgEl) {
          imgEl.src = data.image;
          imgEl.alt = data.alt;
        }
        if (newImg && newImg.parentNode) {
          newImg.parentNode.removeChild(newImg);
        }
      }
    }, 0.15);

    // 3. Update copy text values mid-timeline
    tl.add(() => {
      if (tagEl) tagEl.textContent = data.tag;
      if (headlineEl) headlineEl.textContent = data.headline;
      if (descEl) descEl.textContent = data.description;
      if (contextTagsEl) {
        contextTagsEl.innerHTML = data.contextTags.map((t, i) => 
          `<span class="context-tag">${t}</span>${i < data.contextTags.length - 1 ? '<span class="context-tag-dot">•</span>' : ''}`
        ).join('');
      }
      if (ctaEl) {
        const label = ctaEl.querySelector('.cta-label');
        if (label) label.textContent = data.ctaLabelOnly;
        ctaEl.setAttribute('href', data.href);
        if (data.isModal) {
          ctaEl.classList.add('btn-trigger-quote');
          ctaEl.onclick = null;
        } else {
          ctaEl.classList.remove('btn-trigger-quote');
          ctaEl.onclick = null;
        }
      }
      gsap.set(currentCopyElements, { y: 24, opacity: 0 });
    }, 0.28);

    // 4. Reveal Copy with stagger
    tl.to(currentCopyElements, {
      y: 0,
      opacity: 1,
      duration: 0.45,
      ease: 'power3.out',
      stagger: 0.05
    }, 0.32);
  }

  // Auto-advance Timer Setup (every 4.5 seconds)
  let autoTimer = null;
  const autoInterval = 4500;

  function startAutoTimer() {
    stopAutoTimer();
    autoTimer = setInterval(() => {
      const nextIndex = (activeIndex + 1) % services.length;
      setActiveCategory(nextIndex);
    }, autoInterval);
  }

  function stopAutoTimer() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  // Pause timer when mouse hovers over showcase panel
  const showcasePanelEl = document.getElementById('serviceShowcasePanel');
  if (showcasePanelEl) {
    showcasePanelEl.addEventListener('mouseenter', stopAutoTimer);
    showcasePanelEl.addEventListener('mouseleave', startAutoTimer);
  }

  switcherBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const catIndex = parseInt(btn.getAttribute('data-category'), 10);
      setActiveCategory(catIndex);
      startAutoTimer();
    });
  });

  railStrips.forEach((strip) => {
    strip.addEventListener('click', () => {
      const catIndex = parseInt(strip.getAttribute('data-category'), 10);
      setActiveCategory(catIndex);
      startAutoTimer();
    });
  });

  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    const eyebrow = section.querySelector('.service-eyebrow');
    const headingLines = section.querySelectorAll('.heading-line');
    const rightCopy = section.querySelector('.service-intro-right');
    const showcasePanel = section.querySelector('.service-showcase-panel');

    const entranceTl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 78%',
        toggleActions: 'play none none none'
      }
    });

    if (eyebrow) {
      entranceTl.fromTo(eyebrow, 
        { opacity: 0, y: 12 }, 
        { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 0
      );
    }

    if (headingLines.length > 0) {
      entranceTl.fromTo(headingLines,
        { yPercent: 105, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.08 },
        0.1
      );
    }

    if (rightCopy) {
      entranceTl.fromTo(rightCopy,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
        0.25
      );
    }

    if (switcherBtns.length > 0) {
      entranceTl.fromTo(switcherBtns,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.04 },
        0.35
      );
    }

    if (showcasePanel) {
      entranceTl.fromTo(showcasePanel,
        { clipPath: 'inset(0 0 100% 0)' },
        { clipPath: 'inset(0 0 0% 0)', duration: 0.95, ease: 'power3.inOut' },
        0.4
      );
    }
  }

  updateControlsUI(0);
  startAutoTimer();
}

/* --------------------------------------------------------------------------
   SECTION 03 — EDITORIAL CAMPAIGN POSTER GALLERY CAROUSEL CONTROLLER
   -------------------------------------------------------------------------- */
function initCampaignPosterGallery() {
  const section = document.querySelector('.poster-gallery-section');
  const viewport = document.getElementById('posterCarouselViewport');
  const track = document.getElementById('posterCarouselTrack');
  const cards = document.querySelectorAll('.poster-card');
  const digitWheel = document.getElementById('posterCurrentIndex');
  const prevBtn = document.getElementById('posterPrevBtn');
  const nextBtn = document.getElementById('posterNextBtn');

  if (!section || !viewport || !track || cards.length === 0) return;

  // 1. Initial Stagger Entrance Animation with GSAP ScrollTrigger
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.fromTo(cards, 
      { y: 50, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 80%',
          toggleActions: 'play none none reverse'
        }
      }
    );
  }

  // Calculate card scroll step distance
  const getScrollStep = () => {
    const cardRect = cards[0].getBoundingClientRect();
    return cardRect.width + 24;
  };

  // Active Index & Button State Update Function
  function updateCarouselState() {
    const viewportRect = viewport.getBoundingClientRect();
    const viewportCenter = viewportRect.left + viewportRect.width / 2;
    let closestIndex = 0;
    let minDistance = Infinity;

    cards.forEach((card, idx) => {
      const rect = card.getBoundingClientRect();
      const cardCenter = rect.left + rect.width / 2;
      const distance = Math.abs(viewportCenter - cardCenter);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = idx;
      }
    });

    if (digitWheel) {
      digitWheel.style.transform = `translateY(-${closestIndex * 18}px)`;
    }

    cards.forEach((card, idx) => {
      if (idx === closestIndex) {
        card.classList.add('is-active-card');
        card.classList.remove('is-neighbor');
      } else {
        card.classList.remove('is-active-card');
        card.classList.add('is-neighbor');
      }
    });

    // Update button states
    if (prevBtn) prevBtn.disabled = viewport.scrollLeft <= 5;
    if (nextBtn) {
      const maxScroll = viewport.scrollWidth - viewport.clientWidth;
      nextBtn.disabled = viewport.scrollLeft >= maxScroll - 5;
    }
  }

  // 2. Button Control Events
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      viewport.scrollBy({ left: -getScrollStep(), behavior: 'smooth' });
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      viewport.scrollBy({ left: getScrollStep(), behavior: 'smooth' });
    });
  }

  // 3. Viewport Scroll Listener
  viewport.addEventListener('scroll', updateCarouselState, { passive: true });

  // 4. Mouse Drag-to-Scroll & Momentum Controller
  let isDown = false;
  let startX = 0;
  let scrollLeftStart = 0;
  let hasDragged = false;
  let velocity = 0;
  let lastX = 0;
  let lastTime = 0;
  let momentumID = null;

  viewport.addEventListener('mousedown', (e) => {
    isDown = true;
    hasDragged = false;
    viewport.classList.add('is-dragging');
    startX = e.pageX - viewport.offsetLeft;
    scrollLeftStart = viewport.scrollLeft;
    lastX = e.pageX;
    lastTime = Date.now();
    velocity = 0;
    if (momentumID) cancelAnimationFrame(momentumID);
  });

  viewport.addEventListener('mouseleave', () => {
    if (!isDown) return;
    isDown = false;
    viewport.classList.remove('is-dragging');
    applyMomentum();
  });

  viewport.addEventListener('mouseup', () => {
    if (!isDown) return;
    isDown = false;
    viewport.classList.remove('is-dragging');
    applyMomentum();
  });

  viewport.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - viewport.offsetLeft;
    const walk = (x - startX) * 1.25;
    if (Math.abs(walk) > 4) {
      hasDragged = true;
    }
    viewport.scrollLeft = scrollLeftStart - walk;

    const now = Date.now();
    const dt = now - lastTime;
    if (dt > 0) {
      velocity = (lastX - e.pageX) / dt;
    }
    lastX = e.pageX;
    lastTime = now;
  });

  // Momentum Inertia Coasting
  function applyMomentum() {
    if (Math.abs(velocity) < 0.08) return;
    let currentVel = velocity * 12;

    function step() {
      if (Math.abs(currentVel) < 0.4) return;
      viewport.scrollLeft += currentVel;
      currentVel *= 0.93;
      momentumID = requestAnimationFrame(step);
    }
    step();
  }

  // Prevent link click when dragging cards
  cards.forEach((card) => {
    card.addEventListener('click', (e) => {
      if (hasDragged) {
        e.preventDefault();
        e.stopPropagation();
        hasDragged = false;
      }
    }, true);
  });

  // Initial State Setup
  updateCarouselState();
}

/* --------------------------------------------------------------------------
   SECTION 05 — GSAP HORIZONTAL CARD STACKING SHOWCASE CONTROLLER
   -------------------------------------------------------------------------- */
function initShowcaseScroll() {
  const section = document.getElementById('our-work');
  const viewport = document.getElementById('stackStageViewport');
  const container = document.getElementById('stackStageContainer');
  const cards = document.querySelectorAll('.stack-card');
  const counterActive = document.getElementById('stackCurrentNum');
  const dots = document.querySelectorAll('.stack-dot');
  const prevBtn = document.getElementById('stackPrevBtn');
  const nextBtn = document.getElementById('stackNextBtn');

  if (!section || !viewport || !container || cards.length === 0) return;

  const totalCards = cards.length;
  let currentIndex = 0;
  let scrollTimeline = null;

  // 1. BEFORE / AFTER Interactive Image Toggle Handlers
  cards.forEach((card) => {
    const toggleBtns = card.querySelectorAll('.stack-view-toggle-btn');
    const imgBefore = card.querySelector('.stack-img-before');
    const imgAfter = card.querySelector('.stack-img-after');

    toggleBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const view = btn.getAttribute('data-view');
        
        toggleBtns.forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');

        if (view === 'before') {
          if (imgAfter) imgAfter.classList.remove('is-active');
          if (imgBefore) imgBefore.classList.add('is-active');
        } else {
          if (imgBefore) imgBefore.classList.remove('is-active');
          if (imgAfter) imgAfter.classList.add('is-active');
        }
      });
    });
  });

  // UI state update (counter numbers + dot indicators)
  function updateActiveUI(idx) {
    currentIndex = Math.min(Math.max(idx, 0), totalCards - 1);
    
    if (counterActive) {
      counterActive.textContent = `0${currentIndex + 1}`;
    }

    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === currentIndex);
    });
  }

  // 2. GSAP ScrollTrigger Vertical Stacking Animation (Desktop >= 992px)
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    mm.add('(min-width: 992px)', () => {
      // Set initial positions of cards vertically from bottom to top
      cards.forEach((card, index) => {
        if (index === 0) {
          gsap.set(card, { yPercent: 0, scale: 1, opacity: 1, filter: 'brightness(1)' });
        } else {
          gsap.set(card, { yPercent: 105, scale: 1, opacity: 1, filter: 'brightness(1)' });
        }
      });

      // Create Pinned Vertical Stacking Timeline
      scrollTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top+=82',
          end: `+=${totalCards * 850}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          fastScrollEnd: true,
          preventOverlaps: true,
          onUpdate: (self) => {
            const progress = self.progress;
            const activeIndex = Math.min(
              Math.floor(progress * totalCards),
              totalCards - 1
            );
            updateActiveUI(activeIndex);
          }
        }
      });

      // Animate cards stacking vertically from bottom to up over previous cards
      cards.forEach((card, index) => {
        if (index === 0) return;

        const prevCards = Array.from(cards).slice(0, index);

        // Current card slides up from bottom (yPercent: 105 -> 0)
        scrollTimeline.to(card, {
          yPercent: 0,
          duration: 1,
          ease: 'power2.inOut'
        });

        // Previous cards scale down slightly and dim for 3D depth effect
        prevCards.forEach((pCard, pIndex) => {
          const depth = index - pIndex;
          scrollTimeline.to(pCard, {
            scale: 1 - depth * 0.035,
            filter: `brightness(${Math.max(0.72, 1 - depth * 0.08)})`,
            duration: 1,
            ease: 'power2.inOut'
          }, '<');
        });
      });

      return () => {
        if (scrollTimeline) scrollTimeline.kill();
        gsap.set(cards, { clearProps: 'all' });
      };
    });

    // Refresh ScrollTrigger when images load to ensure precise height calculation
    window.addEventListener('load', () => ScrollTrigger.refresh());
    window.addEventListener('resize', () => ScrollTrigger.refresh());
  }

  // 3. Navigation Controls Handlers
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const targetIndex = Math.max(0, currentIndex - 1);
      jumpToCard(targetIndex);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const targetIndex = Math.min(totalCards - 1, currentIndex + 1);
      jumpToCard(targetIndex);
    });
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = parseInt(dot.getAttribute('data-index'), 10);
      jumpToCard(idx);
    });
  });

  function jumpToCard(index) {
    updateActiveUI(index);
    
    if (scrollTimeline && scrollTimeline.scrollTrigger) {
      const st = scrollTimeline.scrollTrigger;
      const stepProgress = index / (totalCards - 1);
      const targetScroll = st.start + (st.end - st.start) * stepProgress;
      
      if (window.lenis) {
        window.lenis.scrollTo(targetScroll, { duration: 0.8 });
      } else {
        window.scrollTo({ top: targetScroll, behavior: 'smooth' });
      }
    }
  }
}

/* --------------------------------------------------------------------------
   SECTION 04 — WORLD-CLASS SWISS EDITORIAL WORKFLOW STAGE CONTROLLER
   -------------------------------------------------------------------------- */
function initProcessStepper() {
  const container = document.getElementById('processWorkflowWrapper');
  const tabs = document.querySelectorAll('.process-step-tab');
  const stageTitle = document.getElementById('processStageTitle');
  const stageDesc = document.getElementById('processStageDesc');
  const ctaText = document.getElementById('processCtaText');
  const pillsContainer = document.getElementById('processFeaturePills');
  const graphicCards = document.querySelectorAll('.visual-photo-card, .visual-graphic-card');

  if (!container || tabs.length === 0) return;

  const STEP_DURATION = 5000; // 5 seconds interval per step

  const stepsData = [
    {
      title: 'Tell us what you need',
      desc: 'Choose a standard product or send your project idea, size, quantity and custom specifications.',
      cta: 'Start Your Project Quote',
      pills: [
        'Instant Price Calculation',
        'Any Custom Size & Material',
        'No Minimum Order Quantity'
      ]
    },
    {
      title: 'We prepare it',
      desc: 'Upload print-ready vector artwork or request assistance from our in-house graphic design team.',
      cta: 'Submit Vector Artwork',
      pills: [
        'Free Graphic File Review',
        'In-House Design Assistance',
        '300 DPI CMYK Optimization'
      ]
    },
    {
      title: 'Approve & print',
      desc: 'Review your digital print proof and details thoroughly before high-precision production begins.',
      cta: 'Preview Print Proofing',
      pills: [
        '100% Digital Proof Approval',
        'Pantone Color Matching 99.8%',
        'Swiss Precision Printing'
      ]
    },
    {
      title: 'Pickup or delivery',
      desc: 'Receive your finished order via local pickup or tracked nationwide delivery across Canada.',
      cta: 'Explore Shipping Options',
      pills: [
        'Studio Pickup in Ontario',
        'Nationwide Tracked Express',
        'Guaranteed Delivery Window'
      ]
    }
  ];

  let currentStep = 0;
  let autoTimer = null;

  function resetProgressBars() {
    tabs.forEach((tab) => {
      const fill = tab.querySelector('.step-tab-progress-fill');
      if (fill) {
        fill.style.transition = 'none';
        fill.style.width = '0%';
      }
    });
  }

  function startProgressFill(idx) {
    resetProgressBars();
    const activeTab = tabs[idx];
    if (!activeTab) return;
    const fill = activeTab.querySelector('.step-tab-progress-fill');
    if (fill) {
      setTimeout(() => {
        fill.style.transition = `width ${STEP_DURATION}ms linear`;
        fill.style.width = '100%';
      }, 30);
    }
  }

  function setStep(idx) {
    currentStep = idx;

    // 1. Update Tabs Active State
    tabs.forEach((tab, i) => {
      tab.classList.remove('is-active', 'is-completed');
      tab.setAttribute('aria-selected', i === idx ? 'true' : 'false');
      if (i < idx) {
        tab.classList.add('is-completed');
      } else if (i === idx) {
        tab.classList.add('is-active');
      }
    });

    // 2. Animate Tab Progress Fill
    startProgressFill(idx);

    // 3. Update Content
    const data = stepsData[idx];
    if (stageTitle) stageTitle.textContent = data.title;
    if (stageDesc) stageDesc.textContent = data.desc;
    if (ctaText) ctaText.textContent = data.cta;

    // 4. Update Feature Pills
    if (pillsContainer && data.pills) {
      pillsContainer.innerHTML = data.pills.map(p => `<span class="proc-pill">${p}</span>`).join('');
    }

    // 5. Update Visual Stage Photo Cards
    graphicCards.forEach((card, i) => {
      card.classList.remove('is-active');
      if (i === idx) {
        card.classList.add('is-active');
      }
    });

    // 6. Smooth GSAP entrance animation for text stage
    if (typeof gsap !== 'undefined') {
      const stageContent = document.querySelector('.process-stage-content');
      if (stageContent) {
        gsap.fromTo(stageContent, { opacity: 0.75, y: 6 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' });
      }
    }
  }

  // Smooth Auto-Flow Timer Loop
  function startAutoCycle() {
    stopAutoCycle();
    autoTimer = setInterval(() => {
      const nextIdx = (currentStep + 1) % stepsData.length;
      setStep(nextIdx);
    }, STEP_DURATION);
  }

  function stopAutoCycle() {
    if (autoTimer) clearInterval(autoTimer);
  }

  // CLICK-ONLY Handlers (no mouseenter step switching)
  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      stopAutoCycle();
      setStep(idx);
      startAutoCycle();
    });
  });

  // Initial call
  setStep(0);
  startAutoCycle();
}

/* --------------------------------------------------------------------------
   SECTION 09 — EDITORIAL COMMUNITY TESTIMONIAL SLIDER CONTROLLER
   -------------------------------------------------------------------------- */
function initTestimonialSlider() {
  const stage = document.getElementById('testimonialStage');
  const slides = document.querySelectorAll('.testimonial-slide');
  const prevBtn = document.getElementById('testimonialPrevBtn');
  const nextBtn = document.getElementById('testimonialNextBtn');

  if (!stage || slides.length === 0) return;

  let currentIdx = 0;
  let autoTimer = null;
  const slideDuration = 6000;

  function showSlide(idx) {
    const targetIdx = (idx + slides.length) % slides.length;
    currentIdx = targetIdx;

    slides.forEach((slide, i) => {
      if (i === targetIdx) {
        slide.classList.add('is-active');
      } else {
        slide.classList.remove('is-active');
      }
    });
  }

  function startAutoCycle() {
    stopAutoCycle();
    autoTimer = setInterval(() => {
      showSlide(currentIdx + 1);
    }, slideDuration);
  }

  function stopAutoCycle() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      stopAutoCycle();
      showSlide(currentIdx - 1);
      startAutoCycle();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      stopAutoCycle();
      showSlide(currentIdx + 1);
      startAutoCycle();
    });
  }

  stage.addEventListener('mouseenter', stopAutoCycle);
  stage.addEventListener('mouseleave', startAutoCycle);

  // Initial state
  showSlide(0);
  startAutoCycle();
}

/* --------------------------------------------------------------------------
   SECTION — CASE STUDIES CAROUSEL GALLERY CONTROLLER
   -------------------------------------------------------------------------- */
function initCaseStudiesGallery() {
  const section = document.getElementById('case-studies');
  const viewport = document.getElementById('caseCarouselViewport');
  const track = document.getElementById('caseCarouselTrack');
  if (!section || !viewport || !track) return;

  const cards = section.querySelectorAll('.poster-card');
  const prevBtn = document.getElementById('casePrevBtn');
  const nextBtn = document.getElementById('caseNextBtn');

  if (cards.length === 0) return;

  // Initial Stagger Entrance Animation with GSAP ScrollTrigger
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.fromTo(cards, 
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 80%',
          toggleActions: 'play none none reverse'
        }
      }
    );
  }

  const getScrollStep = () => {
    const cardRect = cards[0].getBoundingClientRect();
    return cardRect.width + 24;
  };

  function updateCarouselState() {
    const viewportRect = viewport.getBoundingClientRect();
    const viewportCenter = viewportRect.left + viewportRect.width / 2;
    let closestIndex = 0;
    let minDistance = Infinity;

    cards.forEach((card, idx) => {
      const rect = card.getBoundingClientRect();
      const cardCenter = rect.left + rect.width / 2;
      const distance = Math.abs(viewportCenter - cardCenter);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = idx;
      }
    });

    cards.forEach((card, idx) => {
      if (idx === closestIndex) {
        card.classList.add('is-active-card');
        card.classList.remove('is-neighbor');
      } else {
        card.classList.remove('is-active-card');
        card.classList.add('is-neighbor');
      }
    });

    if (prevBtn) prevBtn.disabled = viewport.scrollLeft <= 5;
    if (nextBtn) {
      const maxScroll = viewport.scrollWidth - viewport.clientWidth;
      nextBtn.disabled = viewport.scrollLeft >= maxScroll - 5;
    }
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      viewport.scrollBy({ left: -getScrollStep(), behavior: 'smooth' });
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      viewport.scrollBy({ left: getScrollStep(), behavior: 'smooth' });
    });
  }

  viewport.addEventListener('scroll', updateCarouselState, { passive: true });

  // Mouse Drag & Momentum Controller
  let isDown = false;
  let startX = 0;
  let scrollLeftStart = 0;
  let hasDragged = false;
  let velocity = 0;
  let lastX = 0;
  let lastTime = 0;
  let momentumID = null;

  viewport.addEventListener('mousedown', (e) => {
    isDown = true;
    hasDragged = false;
    viewport.classList.add('is-dragging');
    startX = e.pageX - viewport.offsetLeft;
    scrollLeftStart = viewport.scrollLeft;
    lastX = e.pageX;
    lastTime = Date.now();
    velocity = 0;
    if (momentumID) cancelAnimationFrame(momentumID);
  });

  viewport.addEventListener('mouseleave', () => {
    if (!isDown) return;
    isDown = false;
    viewport.classList.remove('is-dragging');
    applyMomentum();
  });

  viewport.addEventListener('mouseup', () => {
    if (!isDown) return;
    isDown = false;
    viewport.classList.remove('is-dragging');
    applyMomentum();
  });

  viewport.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - viewport.offsetLeft;
    const walk = (x - startX) * 1.25;
    if (Math.abs(walk) > 4) {
      hasDragged = true;
    }
    viewport.scrollLeft = scrollLeftStart - walk;

    const now = Date.now();
    const dt = now - lastTime;
    if (dt > 0) {
      velocity = (lastX - e.pageX) / dt;
    }
    lastX = e.pageX;
    lastTime = now;
  });

  function applyMomentum() {
    if (Math.abs(velocity) < 0.08) return;
    let currentVel = velocity * 12;

    function step() {
      if (Math.abs(currentVel) < 0.4) return;
      viewport.scrollLeft += currentVel;
      currentVel *= 0.93;
      momentumID = requestAnimationFrame(step);
    }
    step();
  }

  cards.forEach((card) => {
    card.addEventListener('click', (e) => {
      if (hasDragged) {
        e.preventDefault();
        e.stopPropagation();
        hasDragged = false;
      }
    }, true);
  });

  updateCarouselState();
}

/* --------------------------------------------------------------------------
   20. MINIMAL SOLUTIONS CAROUSEL TRACK CONTROLLER
   -------------------------------------------------------------------------- */
function initSolutionsTrack() {
  const track = document.getElementById('solutionsCardsTrack');
  const fill = document.getElementById('solutionsTrackFill');
  if (!track) return;

  function updateFill() {
    if (!fill) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (maxScroll <= 0) {
      fill.style.width = '100%';
      return;
    }
    const ratio = Math.min(Math.max(track.scrollLeft / maxScroll, 0), 1);
    const pct = 30 + ratio * 70; // 30% to 100%
    fill.style.width = `${pct}%`;
  }

  track.addEventListener('scroll', updateFill, { passive: true });
  updateFill();

  // Mouse Drag Controller
  let isDown = false;
  let startX = 0;
  let scrollLeftStart = 0;
  let hasDragged = false;

  track.addEventListener('mousedown', (e) => {
    isDown = true;
    hasDragged = false;
    startX = e.pageX - track.offsetLeft;
    scrollLeftStart = track.scrollLeft;
  });

  track.addEventListener('mouseleave', () => { isDown = false; });
  track.addEventListener('mouseup', () => { isDown = false; });

  track.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - track.offsetLeft;
    const walk = (x - startX) * 1.4;
    if (Math.abs(walk) > 4) hasDragged = true;
    track.scrollLeft = scrollLeftStart - walk;
  });
}

/* --------------------------------------------------------------------------
   21. SECTION BG PARALLAX (SECTION 05 TRUST & SECTION 08 SOLUTIONS)
   -------------------------------------------------------------------------- */
function initBgParallax() {
  const trustSection = document.getElementById('trust');
  const trustBg = trustSection ? trustSection.querySelector('.trust-bg-image') : null;

  const solutionsSection = document.getElementById('solutions');
  const solutionsBg = solutionsSection ? solutionsSection.querySelector('.solutions-bg-image') : null;

  if (!trustBg && !solutionsBg) return;

  function updateParallax() {
    if (window.innerWidth <= 768) {
      if (trustBg) trustBg.style.transform = 'none';
      if (solutionsBg) solutionsBg.style.transform = 'none';
      return;
    }

    const windowHeight = window.innerHeight;

    if (trustSection && trustBg) {
      const rect = trustSection.getBoundingClientRect();
      if (rect.top < windowHeight && rect.bottom > 0) {
        const offset = (rect.top + rect.height / 2) - (windowHeight / 2);
        const shiftY = offset * 0.12;
        trustBg.style.transform = `translate3d(0, ${shiftY}px, 0)`;
      }
    }

    if (solutionsSection && solutionsBg) {
      const rect = solutionsSection.getBoundingClientRect();
      if (rect.top < windowHeight && rect.bottom > 0) {
        const offset = (rect.top + rect.height / 2) - (windowHeight / 2);
        const shiftY = offset * 0.12;
        solutionsBg.style.transform = `translate3d(0, ${shiftY}px, 0)`;
      }
    }
  }

  window.addEventListener('scroll', updateParallax, { passive: true });
  window.addEventListener('resize', updateParallax, { passive: true });
  updateParallax();
}

/* --------------------------------------------------------------------------
   21B. EDITORIAL STORY RHYTHM
   A single restrained reveal language ties the existing sections together
   without changing their cards, order, controls, or interaction models.
   -------------------------------------------------------------------------- */
function initEditorialStoryMotion() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  gsap.registerPlugin(ScrollTrigger);

  const storyIntros = document.querySelectorAll([
    '#service-finder .service-intro-grid',
    '#product-universe .poster-intro-grid',
    '#process .process-header',
    '#trust .trust-headline',
    '#election .election-content-box',
    '#solutions .solutions-header-box',
    '#proof .testimonial-header-col',
    '#case-studies .poster-intro-grid',
    '#faq .text-h2'
  ].join(', '));

  storyIntros.forEach((intro) => {
    gsap.fromTo(intro,
      {
        y: 34,
        autoAlpha: 0,
        clipPath: 'inset(0 0 18% 0)'
      },
      {
        y: 0,
        autoAlpha: 1,
        clipPath: 'inset(0 0 0% 0)',
        duration: 0.9,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility,clipPath',
        scrollTrigger: {
          trigger: intro,
          start: 'top 88%',
          once: true
        }
      }
    );
  });

  const supportingCopy = document.querySelectorAll([
    '#service-finder .service-intro-right',
    '#process .process-subline',
    '#trust .trust-copy',
    '#solutions .solutions-minimal-desc',
    '#proof .testimonial-subline'
  ].join(', '));

  supportingCopy.forEach((copy) => {
    gsap.fromTo(copy,
      { y: 16, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.7,
        delay: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: {
          trigger: copy,
          start: 'top 92%',
          once: true
        }
      }
    );
  });
}

/* --------------------------------------------------------------------------
   22. ELECTION 2026 CTA + FOOTER GSAP & SCROLLTRIGGER SYSTEM
   -------------------------------------------------------------------------- */
function initElectionFooterSystem() {
  const ctaSection = document.getElementById('election-cta');
  const campaignPanel = document.getElementById('electionCampaignPanel');
  const imageStage = document.getElementById('electionImageStage');
  const footerSection = document.getElementById('siteFooter');

  if (!ctaSection || !campaignPanel || !footerSection) return;

  // Check if GSAP and ScrollTrigger are available
  if (typeof gsap === 'undefined') return;
  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  // Check for reduced motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

  /* --------------------------------------------------
     0. CINEMATIC FOOTER POINTER, MAGNETIC CTA & PROGRESS
     -------------------------------------------------- */
  const footerMedia = footerSection.querySelector('.footer-cinematic-media img');
  const footerMagneticCta = footerSection.querySelector('[data-footer-magnetic]');
  const footerScrollTop = document.getElementById('footerScrollTop');

  if (!prefersReducedMotion && !hasCoarsePointer) {
    const pointerTarget = { x: 50, y: 50 };
    const pointerCurrent = { x: 50, y: 50 };
    let pointerFrame = null;
    let pointerInside = false;

    const renderFooterPointer = () => {
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.075;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.075;
      footerSection.style.setProperty('--footer-mx', `${pointerCurrent.x.toFixed(2)}%`);
      footerSection.style.setProperty('--footer-my', `${pointerCurrent.y.toFixed(2)}%`);

      const stillMoving = Math.abs(pointerTarget.x - pointerCurrent.x) > 0.08 ||
        Math.abs(pointerTarget.y - pointerCurrent.y) > 0.08;
      if (pointerInside || stillMoving) {
        pointerFrame = requestAnimationFrame(renderFooterPointer);
      } else {
        pointerFrame = null;
      }
    };

    footerSection.addEventListener('pointermove', (event) => {
      const rect = footerSection.getBoundingClientRect();
      pointerTarget.x = ((event.clientX - rect.left) / rect.width) * 100;
      pointerTarget.y = ((event.clientY - rect.top) / rect.height) * 100;
      pointerInside = true;
      if (!pointerFrame) pointerFrame = requestAnimationFrame(renderFooterPointer);
    }, { passive: true });

    footerSection.addEventListener('pointerleave', () => {
      pointerInside = false;
      pointerTarget.x = 50;
      pointerTarget.y = 50;
      if (!pointerFrame) pointerFrame = requestAnimationFrame(renderFooterPointer);
    });

    if (footerMagneticCta) {
      footerMagneticCta.addEventListener('pointermove', (event) => {
        const rect = footerMagneticCta.getBoundingClientRect();
        const x = Math.max(-9, Math.min(9, (event.clientX - rect.left - rect.width / 2) * 0.075));
        const y = Math.max(-7, Math.min(7, (event.clientY - rect.top - rect.height / 2) * 0.075));
        footerMagneticCta.style.setProperty('--footer-magnetic-x', `${x.toFixed(2)}px`);
        footerMagneticCta.style.setProperty('--footer-magnetic-y', `${y.toFixed(2)}px`);
      }, { passive: true });

      footerMagneticCta.addEventListener('pointerleave', () => {
        footerMagneticCta.style.setProperty('--footer-magnetic-x', '0px');
        footerMagneticCta.style.setProperty('--footer-magnetic-y', '0px');
      });
    }
  }

  if (footerScrollTop) {
    const updateFooterProgress = () => {
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / scrollable));
      footerScrollTop.style.setProperty('--footer-scroll-progress', `${(progress * 360).toFixed(2)}deg`);
    };

    footerScrollTop.addEventListener('click', () => {
      if (window.lenis) {
        window.lenis.scrollTo(0, { duration: 1.15 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    window.addEventListener('scroll', updateFooterProgress, { passive: true });
    updateFooterProgress();
  }

  if (footerMedia && typeof ScrollTrigger !== 'undefined' && !prefersReducedMotion) {
    gsap.fromTo(footerMedia,
      { yPercent: -3, scale: 1.08 },
      {
        yPercent: 3,
        scale: 1.03,
        ease: 'none',
        scrollTrigger: {
          trigger: footerSection,
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: true
        }
      }
    );
  }

  /* --------------------------------------------------
     A. ELECTION CTA ENTRANCE ANIMATION
     -------------------------------------------------- */
  const ctaTl = gsap.timeline({
    scrollTrigger: {
      trigger: ctaSection,
      start: 'top 75%',
      toggleActions: 'play none none reverse'
    }
  });

  if (prefersReducedMotion) {
    ctaTl.to(campaignPanel, { opacity: 1, duration: 0.6 });
  } else {
    // 1. Red Campaign panel rises from y: 70 & vertical clip-path reveal
    ctaTl.fromTo(campaignPanel, 
      { 
        y: 70, 
        opacity: 0,
        clipPath: 'polygon(32px 0%, 100% 0%, 100% 0%, 0% 0%, 0% 32px)' 
      },
      { 
        y: 0, 
        opacity: 1,
        clipPath: 'polygon(32px 0%, 100% 0%, 100% 100%, 0% 100%, 0% 32px)', 
        duration: 1.0, 
        ease: 'power3.out' 
      }
    );

    // 2. Headline lines reveal upward
    const headlineLines = ctaSection.querySelectorAll('.headline-line');
    if (headlineLines.length > 0) {
      ctaTl.fromTo(headlineLines,
        { yPercent: 110, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.75, ease: 'power3.out', stagger: 0.08 },
        '-=0.7'
      );
    }

    // 3. CTA buttons fade upward
    const actionRow = ctaSection.querySelector('.election-actions-row');
    if (actionRow) {
      ctaTl.fromTo(actionRow,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out' },
        '-=0.55'
      );
    }

    // 4. Campaign image enters slightly later from the right
    if (imageStage) {
      ctaTl.fromTo(imageStage,
        { x: 70, opacity: 0 },
        { x: 0, opacity: 1, duration: 1.1, ease: 'power3.out' },
        '-=0.85'
      );
    }
  }

  /* --------------------------------------------------
     B. CTA → FOOTER SIGNATURE PINNING/SLIDING TRANSITION
     "One printed sheet sliding away to reveal the next sheet underneath"
     -------------------------------------------------- */
  if (typeof ScrollTrigger !== 'undefined' && !prefersReducedMotion) {
    // Only apply scrubbed sliding animation on desktop screens (> 768px)
    ScrollTrigger.matchMedia({
      "(min-width: 769px)": function() {
        gsap.to(campaignPanel, {
          y: -110,
          scale: 0.985,
          ease: 'none',
          scrollTrigger: {
            trigger: ctaSection,
            start: 'bottom 85%',
            end: 'bottom 20%',
            scrub: true
          }
        });

        // Subtle lift for overflowing image as sheet pulls up
        if (imageStage) {
          gsap.to(imageStage, {
            y: -35,
            ease: 'none',
            scrollTrigger: {
              trigger: ctaSection,
              start: 'bottom 85%',
              end: 'bottom 20%',
              scrub: true
            }
          });
        }
      }
    });
  }

  /* --------------------------------------------------
     C. FOOTER SEQUENTIAL REVEAL ANIMATION
     -------------------------------------------------- */
  const footerTl = gsap.timeline({
    scrollTrigger: {
      trigger: footerSection,
      start: 'top 75%',
      toggleActions: 'play none none reverse'
    }
  });

  if (prefersReducedMotion) {
    footerTl.to(footerSection, { opacity: 1, duration: 0.6 });
  } else {
    // 1. Quiet context row sets the scene
    const contextItems = footerSection.querySelectorAll('.footer-context-row > span');
    if (contextItems.length > 0) {
      footerTl.fromTo(contextItems,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', stagger: 0.07 }
      );
    }

    // 2. Hero headline lines reveal upward through mask
    const heroLines = footerSection.querySelectorAll('.hero-line');
    if (heroLines.length > 0) {
      footerTl.fromTo(heroLines,
        { yPercent: 110, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.95, ease: 'power3.out', stagger: 0.1 },
        '-=0.25'
      );
    }

    // 3. Footer hero CTA link reveal
    const heroCta = footerSection.querySelector('.footer-project-cta');
    if (heroCta) {
      footerTl.fromTo(heroCta,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' },
        '-=0.6'
      );
    }

    // 4. Navigation groups animate as complete units
    const navCols = footerSection.querySelectorAll('.footer-brand-col, .footer-nav-col');
    if (navCols.length > 0) {
      footerTl.fromTo(navCols,
        { y: 22, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out', stagger: 0.07 },
        '-=0.45'
      );
    }

    // 5. Social icons and return control scale in
    const socialIcons = footerSection.querySelectorAll('.footer-social-icon, .footer-scroll-top');
    if (socialIcons.length > 0) {
      footerTl.fromTo(socialIcons,
        { scale: 0.85, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.5)', stagger: 0.05 },
        '-=0.3'
      );
    }
  }

  /* --------------------------------------------------
     D. LARGE SUBLIMINAL BACKGROUND WORD (ANYSIGNS) HORIZONTAL SCRUB
     -------------------------------------------------- */
  const watermark = document.getElementById('footerSubliminalWatermark');
  if (watermark && typeof ScrollTrigger !== 'undefined' && !prefersReducedMotion) {
    gsap.fromTo(watermark,
      { x: '-52%' },
      {
        x: '-48%',
        ease: 'none',
        scrollTrigger: {
          trigger: footerSection,
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: true
        }
      }
    );
  }
}
