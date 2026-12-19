/* ==========================================================================
   FGTW MOTORS — INTERACTIVE JAVASCRIPT LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* --- 0. Prefetch Internal Links on Hover/Touch for Instant Navigation --- */
  const prefetchedUrls = new Set();
  const saveData = navigator.connection && navigator.connection.saveData;
  if (!saveData) {
    const prefetchLink = (anchor) => {
      if (!anchor || !anchor.href) return;
      let url;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch (_) {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      if (url.hash && url.pathname === window.location.pathname) return;
      const key = url.pathname + url.search;
      if (prefetchedUrls.has(key)) return;
      prefetchedUrls.add(key);

      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.as = 'document';
      link.href = key;
      document.head.appendChild(link);
    };

    const handleIntent = (e) => {
      const anchor = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (anchor) prefetchLink(anchor);
    };

    document.addEventListener('mouseover', handleIntent, { passive: true });
    document.addEventListener('touchstart', handleIntent, { passive: true });
  }

  /* --- 1. Sticky Navigation & Active Link Highlight --- */
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    // Header shrink on scroll
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Active link highlighting on scroll
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      const sectionHeight = section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href === `#${current}` || (current === 'hero' && href === '/')) {
        link.classList.add('active');
      }
    });
  });

  /* --- 2. Mobile Drawer Navigation --- */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const closeDrawerBtn = document.getElementById('closeDrawerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerLinks = document.querySelectorAll('.drawer-link');

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileDrawer.classList.add('open');
    });

    closeDrawerBtn.addEventListener('click', () => {
      mobileDrawer.classList.remove('open');
    });

    drawerLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
      });
    });
  }

  /* --- 3. Filter Tabs for Services Grid --- */
  const tabBtns = document.querySelectorAll('.tab-btn');
  const serviceCards = document.querySelectorAll('.service-card');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active class from all
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      serviceCards.forEach(card => {
        if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 200);
        }
      });
    });
  });

  /* --- 4. Interactive Before & After Visual Slider --- */
  const sliderContainer = document.getElementById('beforeAfterSlider');
  const beforeImgContainer = document.getElementById('beforeImgContainer');
  const sliderHandle = document.getElementById('sliderHandle');

  if (sliderContainer && beforeImgContainer && sliderHandle) {
    let isDragging = false;

    const setSliderPosition = (x) => {
      const rect = sliderContainer.getBoundingClientRect();
      let position = x - rect.left;

      if (position < 0) position = 0;
      if (position > rect.width) position = rect.width;

      const percentage = (position / rect.width) * 100;
      beforeImgContainer.style.width = `${percentage}%`;
      sliderHandle.style.left = `${percentage}%`;
    };

    // Mouse Events
    sliderContainer.addEventListener('mousedown', (e) => {
      isDragging = true;
      setSliderPosition(e.clientX);
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      setSliderPosition(e.clientX);
    });

    window.addEventListener('mouseup', () => {
      isDragging = false;
    });

    // Touch Events for Mobile
    sliderContainer.addEventListener('touchstart', (e) => {
      isDragging = true;
      setSliderPosition(e.touches[0].clientX);
    });

    window.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      setSliderPosition(e.touches[0].clientX);
    });

    window.addEventListener('touchend', () => {
      isDragging = false;
    });
  }

  /* --- 5. Interactive Booking Modal System --- */
  const bookingModal = document.getElementById('bookingModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const openBookingBtns = document.querySelectorAll('.open-booking-btn');
  const selectedServiceSelect = document.getElementById('selectedService');
  const bookingForm = document.getElementById('bookingForm');

  // Set default booking date to tomorrow
  const bookingDateInput = document.getElementById('bookingDate');
  if (bookingDateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    bookingDateInput.value = tomorrow.toISOString().split('T')[0];
  }

  openBookingBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const requestedService = btn.getAttribute('data-service');

      if (requestedService && selectedServiceSelect) {
        // Pre-select service in dropdown if matching option exists
        for (let i = 0; i < selectedServiceSelect.options.length; i++) {
          if (selectedServiceSelect.options[i].value.toLowerCase().includes(requestedService.toLowerCase())) {
            selectedServiceSelect.selectedIndex = i;
            break;
          }
        }
      }

      bookingModal.classList.add('active');
    });
  });

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
      bookingModal.classList.remove('active');
    });
  }

  // Close modal when clicking outside modal card
  if (bookingModal) {
    bookingModal.addEventListener('click', (e) => {
      if (e.target === bookingModal) {
        bookingModal.classList.remove('active');
      }
    });
  }

  /* --- 5b. Every enquiry form sends its details to WhatsApp --- */
  // Same approach as the /lp/ landing pages: no backend, the form opens a WhatsApp
  // chat to the studio with the customer's details already typed in.
  const WA_NUMBER = '447724355082';
  const enquiryForms = document.querySelectorAll('#bookingForm, #modalForm, #quickContactForm, #contactPageForm, #aboutContactForm');

  const phoneOk = (v) => /^(\+?44|0)\d{9,10}$/.test(v.replace(/[^\d+]/g, ''));
  const niceDate = (iso) => {
    const d = new Date(iso + 'T12:00:00');
    if (isNaN(d)) return iso;
    return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  };
  const todayIso = new Date().toISOString().split('T')[0];

  enquiryForms.forEach((form) => {
    form.removeAttribute('onsubmit');
    form.onsubmit = null;
    form.setAttribute('novalidate', '');

    const tel = form.querySelector('input[type="tel"]');
    if (tel) tel.addEventListener('input', () => tel.setCustomValidity(''));
    form.querySelectorAll('input[type="date"]').forEach((d) => { if (!d.min) d.min = todayIso; });

    const note = document.createElement('p');
    note.className = 'form-whatsapp-note';
    note.setAttribute('role', 'status');
    note.hidden = true;
    form.appendChild(note);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (tel) tel.setCustomValidity(tel.value && !phoneOk(tel.value) ? 'Please enter a UK phone number, e.g. 07123 456789' : '');
      if (!form.reportValidity()) return;

      const isBooking = !!form.querySelector('input[type="date"]');
      const lines = [isBooking
        ? 'Hi FGTW Motors, I would like to book an appointment.'
        : 'Hi FGTW Motors, I would like a free quote.', ''];

      form.querySelectorAll('input, select, textarea').forEach((field) => {
        if (field.type === 'submit' || field.type === 'hidden') return;
        let value = field.value.trim();
        if (field.tagName === 'SELECT' && field.selectedIndex >= 0) value = field.options[field.selectedIndex].text.trim();
        if (!value) return;
        if (field.type === 'date') value = niceDate(value);
        const label = form.querySelector('label[for="' + field.id + '"]');
        const name = label ? label.textContent.trim().replace(/\s*\/\s*WhatsApp$/i, '') : (field.name || field.id);
        lines.push(name + ': ' + value);
      });
      lines.push('', '(Sent from ' + window.location.pathname + ' on the website)');

      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'generate_lead', form_id: form.id, page_path: window.location.pathname });
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', { form_id: form.id, page_path: window.location.pathname });
      }

      const url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
      note.textContent = 'WhatsApp has opened with your details. Press send there and we will reply shortly. Nothing opened? Message us on WhatsApp at 07724 355082.';
      note.hidden = false;
      const win = window.open(url, '_blank', 'noopener');
      if (!win) window.location.href = url;
    });
  });

  /* --- 6. GSAP & ScrollTrigger Animations --- */
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    // A. Hero Section Video Scroll Scrub & Interactive Phase Sequence
    const heroVideo = document.getElementById('heroVideo');
    const heroWrapper = document.getElementById('hero-scroll-wrapper');
    const scrubBarFill = document.getElementById('scrubBarFill');
    const scrubProgressPercent = document.getElementById('scrubProgressPercent');

    if (heroVideo && heroWrapper) {
      // Ensure video doesn't play automatically; scroll controls playback
      heroVideo.pause();

      // Defer full video buffering until after critical assets load so navigation stays fast
      const enableFullVideoBuffer = () => {
        if (heroVideo.preload !== 'auto') {
          heroVideo.preload = 'auto';
        }
      };
      if (document.readyState === 'complete') {
        setTimeout(enableFullVideoBuffer, 500);
      } else {
        window.addEventListener('load', () => setTimeout(enableFullVideoBuffer, 500), { once: true });
      }
      window.addEventListener('scroll', enableFullVideoBuffer, { once: true, passive: true });

      let videoScrollInitialized = false;

      const initVideoScroll = () => {
        if (videoScrollInitialized) return;
        videoScrollInitialized = true;

        // Ensure video currentTime is 0 at top
        try {
          heroVideo.currentTime = 0;
        } catch (e) {
          console.warn('Video currentTime setup:', e);
        }

        // 1. Create Pinned GSAP Scroll Timeline
        const heroTimeline = gsap.timeline({
          scrollTrigger: {
            trigger: heroWrapper,
            start: 'top top',
            end: '+=2400',
            pin: '#hero',
            scrub: 0.8,
            anticipatePin: 1,
            onUpdate: (self) => {
              // Smooth video frame scrubbing linked to scroll progress (0.0 to 1.0)
              if (heroVideo.duration && !isNaN(heroVideo.duration)) {
                const targetTime = self.progress * heroVideo.duration;
                if (Math.abs(heroVideo.currentTime - targetTime) > 0.03) {
                  heroVideo.currentTime = targetTime;
                }
              }
              // Update interactive progress bar UI
              const percentage = Math.round(self.progress * 100);
              if (scrubBarFill) scrubBarFill.style.width = percentage + '%';
              if (scrubProgressPercent) scrubProgressPercent.innerText = percentage + '%';
            }
          }
        });

        // 2. Multi-Phase Content Transitions
        heroTimeline
          // Phase 1 Fade Out (Intro -> Feature Showcase)
          .to('.hero-phase-1', {
            opacity: 0,
            y: -25,
            duration: 0.22,
            ease: 'power2.inOut',
            onStart: () => {
              const el = document.querySelector('.hero-phase-1');
              if (el) el.style.pointerEvents = 'none';
            },
            onReverseComplete: () => {
              const el = document.querySelector('.hero-phase-1');
              if (el) el.style.pointerEvents = 'auto';
            }
          }, 0.22)
          
          // Phase 2 Fade In & Reveal
          .fromTo('.hero-phase-2', {
            opacity: 0,
            y: 35,
            visibility: 'hidden'
          }, {
            opacity: 1,
            y: 0,
            visibility: 'visible',
            duration: 0.25,
            ease: 'power2.out',
            onStart: () => {
              const el = document.querySelector('.hero-phase-2');
              if (el) el.style.pointerEvents = 'auto';
            },
            onReverseComplete: () => {
              const el = document.querySelector('.hero-phase-2');
              if (el) el.style.pointerEvents = 'none';
            }
          }, 0.30)
          
          // Feature Cards Micro-stagger
          .from('.hero-feature-card', {
            opacity: 0,
            y: 20,
            stagger: 0.06,
            duration: 0.18,
            ease: 'power2.out'
          }, 0.34)
          
          // Phase 2 Fade Out
          .to('.hero-phase-2', {
            opacity: 0,
            y: -25,
            duration: 0.22,
            ease: 'power2.inOut',
            onStart: () => {
              const el = document.querySelector('.hero-phase-2');
              if (el) el.style.pointerEvents = 'none';
            }
          }, 0.62)

          // Phase 3 Fade In (Trust Metrics & Final Booking CTA)
          .fromTo('.hero-phase-3', {
            opacity: 0,
            y: 35,
            visibility: 'hidden'
          }, {
            opacity: 1,
            y: 0,
            visibility: 'visible',
            duration: 0.25,
            ease: 'power2.out',
            onStart: () => {
              const el = document.querySelector('.hero-phase-3');
              if (el) el.style.pointerEvents = 'auto';
            },
            onReverseComplete: () => {
              const el = document.querySelector('.hero-phase-3');
              if (el) el.style.pointerEvents = 'none';
            }
          }, 0.68);

        // Fade out mouse scroll indicator as user begins scrolling
        gsap.to('.scroll-mouse-indicator', {
          opacity: 0,
          scrollTrigger: {
            trigger: heroWrapper,
            start: 'top top',
            end: '+=180',
            scrub: true
          }
        });
      };

      if (heroVideo.readyState >= 1) {
        initVideoScroll();
      } else {
        heroVideo.addEventListener('loadedmetadata', initVideoScroll);
        setTimeout(initVideoScroll, 400);
      }
    }

    // B. Section Title & Subtitle Reveals
    const sectionHeaders = document.querySelectorAll('.section-header');
    sectionHeaders.forEach(header => {
      gsap.from(header, {
        y: 40,
        opacity: 0,
        duration: 0.9,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: header,
          start: 'top 85%',
          toggleActions: 'play none none reverse'
        }
      });
    });

    // C. ScrollTrigger.batch() for 14 Service Cards
    ScrollTrigger.batch('.service-card', {
      interval: 0.08,
      batchMax: 4,
      onEnter: batch => gsap.to(batch, {
        opacity: 1,
        y: 0,
        stagger: 0.12,
        duration: 0.7,
        ease: 'power2.out',
        overwrite: true
      }),
      onLeaveBack: batch => gsap.to(batch, {
        opacity: 0,
        y: 35,
        duration: 0.4,
        overwrite: true
      }),
      start: 'top 88%'
    });

    // Refresh ScrollTrigger when filter tab is clicked
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        setTimeout(() => {
          ScrollTrigger.refresh();
        }, 220);
      });
    });

    // D. Owner Message Section Animation
    gsap.from('.owner-image-frame', {
      scale: 0.92,
      opacity: 0,
      duration: 1,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: '#owner-message',
        start: 'top 75%',
        toggleActions: 'play none none reverse'
      }
    });

    gsap.from('.owner-text-col > *', {
      x: 40,
      opacity: 0,
      duration: 0.8,
      stagger: 0.15,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: '#owner-message',
        start: 'top 75%',
        toggleActions: 'play none none reverse'
      }
    });

    // E. Why Choose Us Batch Reveal
    ScrollTrigger.batch('.why-card', {
      onEnter: batch => gsap.to(batch, {
        opacity: 1,
        y: 0,
        stagger: 0.15,
        duration: 0.8,
        ease: 'power2.out',
        overwrite: true
      }),
      onLeaveBack: batch => gsap.to(batch, {
        opacity: 0,
        y: 40,
        duration: 0.4,
        overwrite: true
      }),
      start: 'top 85%'
    });



  }

});


