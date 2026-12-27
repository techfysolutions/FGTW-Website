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

  /* --- 2. Overlays: shared behaviour for the mobile menu and booking pop-up ---
     Locks the page behind, closes on Escape, keeps Tab inside, and hands focus
     back to whatever opened it. */
  const overlays = [];
  const createOverlay = ({ panel, setOpen, focusTarget }) => {
    let opener = null;
    const overlay = {
      panel,
      open() {
        if (overlays.includes(overlay)) return;
        opener = document.activeElement;
        overlays.push(overlay);
        setOpen(true);
        document.body.classList.add('is-locked');
        focusTarget.focus({ preventScroll: true });
      },
      close() {
        const index = overlays.indexOf(overlay);
        if (index === -1) return;
        overlays.splice(index, 1);
        setOpen(false);
        if (!overlays.length) document.body.classList.remove('is-locked');
        if (opener) opener.focus({ preventScroll: true });
      }
    };
    return overlay;
  };

  document.addEventListener('keydown', (e) => {
    const top = overlays[overlays.length - 1];
    if (!top) return;
    if (e.key === 'Escape') {
      top.close();
    } else if (e.key === 'Tab') {
      const items = top.panel.querySelectorAll('a[href], button, input, select, textarea');
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === top.panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* --- 2b. Mobile Drawer Navigation --- */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const closeDrawerBtn = document.getElementById('closeDrawerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (mobileMenuBtn && mobileDrawer && closeDrawerBtn) {
    const scrim = document.createElement('div');
    scrim.className = 'drawer-scrim';
    mobileDrawer.before(scrim);

    const drawer = createOverlay({
      panel: mobileDrawer,
      focusTarget: closeDrawerBtn,
      setOpen: (isOpen) => {
        mobileDrawer.classList.toggle('open', isOpen);
        scrim.classList.toggle('open', isOpen);
        mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
      }
    });

    mobileMenuBtn.addEventListener('click', drawer.open);
    closeDrawerBtn.addEventListener('click', drawer.close);
    scrim.addEventListener('click', drawer.close);
    mobileDrawer.querySelectorAll('.drawer-link, .open-booking-btn').forEach(el => {
      el.addEventListener('click', drawer.close);
    });
  }

  /* --- 3. Filter Tabs for Services Grid --- */
  const tabBtns = document.querySelectorAll('.tab-btn');
  const serviceCards = document.querySelectorAll('.service-card');

  tabBtns.forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });

      const filterValue = btn.getAttribute('data-filter');
      serviceCards.forEach(card => {
        card.hidden = filterValue !== 'all' && card.getAttribute('data-category') !== filterValue;
      });
    });
  });

  /* --- 5. Interactive Booking Modal System --- */
  const bookingModal = document.getElementById('bookingModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const openBookingBtns = document.querySelectorAll('.open-booking-btn');
  const selectedServiceSelect = document.getElementById('selectedService');
  const bookingForm = document.getElementById('bookingForm');

  const booking = bookingModal && createOverlay({
    panel: bookingModal.querySelector('.modal-card'),
    focusTarget: bookingModal.querySelector('.modal-card'),
    setOpen: (isOpen) => bookingModal.classList.toggle('active', isOpen)
  });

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

      if (booking) booking.open();
    });
  });

  if (booking) {
    if (closeModalBtn) closeModalBtn.addEventListener('click', booking.close);

    // Close when clicking outside the card
    bookingModal.addEventListener('click', (e) => {
      if (e.target === bookingModal) booking.close();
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

  /* --- 6. Home hero: scroll-driven studio video ---
     The only scroll animation on the site. Everything else appears straight away. */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    const heroVideo = document.getElementById('heroVideo');
    const heroWrapper = document.getElementById('hero-scroll-wrapper');
    const scrubBarFill = document.getElementById('scrubBarFill');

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

        // 1. Pin the hero and tie the video to scroll
        const heroTimeline = gsap.timeline({
          scrollTrigger: {
            trigger: heroWrapper,
            start: 'top top',
            end: '+=1800',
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
              if (scrubBarFill) scrubBarFill.style.transform = 'scaleX(' + self.progress + ')';
            }
          }
        });

        // 2. Three text steps, one at a time: each leaves before the next arrives.
        // autoAlpha also sets visibility, so hidden steps can't be clicked or tabbed into.
        const leave = { autoAlpha: 0, y: -24, duration: 0.14, ease: 'power2.inOut' };
        const hidden = { autoAlpha: 0, y: 24 };
        const enter = { autoAlpha: 1, y: 0, duration: 0.14, ease: 'power2.out' };
        heroTimeline
          .to('.hero-phase-1', { ...leave }, 0.16)
          .fromTo('.hero-phase-2', { ...hidden }, { ...enter }, 0.3)
          .to('.hero-phase-2', { ...leave }, 0.6)
          .fromTo('.hero-phase-3', { ...hidden }, { ...enter }, 0.74)
          .to({}, { duration: 0.12 }); // hold the last step before the page moves on
      };

      if (heroVideo.readyState >= 1) {
        initVideoScroll();
      } else {
        heroVideo.addEventListener('loadedmetadata', initVideoScroll);
        setTimeout(initVideoScroll, 400);
      }
    }
  }

});


