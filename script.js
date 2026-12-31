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

  /* --- 5c. Social button: a circle on the left that opens the social links ---
     Built here so every page shares one list. Order below is order on screen. */
  const socialLinks = [
    ['whatsapp', 'WhatsApp', 'https://wa.me/' + WA_NUMBER, 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z'],
    ['instagram', 'Instagram', 'https://www.instagram.com/fgtwmotor/', 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z'],
    ['facebook', 'Facebook', 'https://www.facebook.com/fgtw.motor.7/', 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z']
  ];

  const socialDock = document.createElement('div');
  socialDock.className = 'social-dock';
  socialDock.innerHTML = `
    <button type="button" class="social-dock-toggle" aria-expanded="false" aria-controls="socialDockList" aria-label="Social media and WhatsApp">
      <svg class="icon-share" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>
      <svg class="icon-close" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
    <ul class="social-dock-list" id="socialDockList">${socialLinks.map(([key, name, href, path], i) => `
      <li style="--step: ${socialLinks.length - 1 - i}">
        <a href="${href}" target="_blank" rel="noopener" class="social-dock-link">
          <span class="social-dock-icon is-${key}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="${path}"/></svg></span>
          <span class="social-dock-label">${name}</span>
        </a>
      </li>`).join('')}
    </ul>`;
  document.body.appendChild(socialDock);

  const socialToggle = socialDock.querySelector('.social-dock-toggle');
  const setSocialOpen = (isOpen) => {
    socialDock.classList.toggle('open', isOpen);
    socialToggle.setAttribute('aria-expanded', String(isOpen));
  };
  socialToggle.addEventListener('click', () => setSocialOpen(!socialDock.classList.contains('open')));
  socialDock.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setSocialOpen(false)));
  document.addEventListener('pointerdown', (e) => {
    if (!socialDock.contains(e.target)) setSocialOpen(false);
  });
  socialDock.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !socialDock.contains(e.relatedTarget)) setSocialOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !socialDock.classList.contains('open')) return;
    if (socialDock.contains(document.activeElement)) socialToggle.focus({ preventScroll: true });
    setSocialOpen(false);
  });

  /* --- 6. Reveal on scroll ---
     Each element plays once. Only things still below the screen are prepared, so
     nothing already in view flickers, and with no script the page is simply visible. */
  const reveals = [
    ['reveal-photo', '.media-frame, .service-showcase-frame'],
    ['reveal-card', '.service-card'],
    ['reveal-line', '.why-card, .process-step'],
    ['reveal-rise', [
      '.section-header', '.brand-section > .container:first-child', '.brand-box', '.services-more',
      '.owner-text-col', '.owner-text-content', '.promise-banner', '.contact-wrapper > *',
      '.studio-info-grid', '.container-form > .quick-contact-card', '.faq-list', '.sidebar-card',
      '.catalog-cta .container', '.owner-message-section > .container > .text-center', '.footer-content > *'
    ].join(', ')]
  ];

  if ('IntersectionObserver' in window) {
    // Shrinking gaps, so a row arrives as a wave rather than a metronome
    const delays = [0, 90, 165, 225, 275, 315, 345, 365];

    const show = (el, delay) => {
      el.style.setProperty('--delay', delay + 'ms');
      el.classList.add('is-visible');
    };

    // A fully masked photo counts as off screen, so its parent is watched instead
    const revealFor = new Map();

    const revealObserver = new IntersectionObserver((entries) => {
      const perGroup = new Map();
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        revealObserver.unobserve(target);
        const el = revealFor.get(target);
        if (el.classList.contains('is-visible')) return;
        const position = perGroup.get(target.parentElement) || 0;
        perGroup.set(target.parentElement, position + 1);
        show(el, delays[Math.min(position, delays.length - 1)]);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    const pending = [];
    reveals.forEach(([kind, selector]) => {
      document.querySelectorAll(selector).forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) return;
        pending.push([el, kind]);
      });
    });
    pending.forEach(([el, kind]) => {
      el.classList.add('reveal', kind);
      const watched = kind === 'reveal-photo' ? el.parentElement : el;
      revealFor.set(watched, el);
      revealObserver.observe(watched);
    });

    // Never keep someone waiting for content they asked for directly
    const showNow = (el) => { if (!el.classList.contains('is-visible')) show(el, 0); };
    document.addEventListener('focusin', (e) => {
      const el = e.target.closest('.reveal');
      if (el) showNow(el);
    });
    tabBtns.forEach((btn) => btn.addEventListener('click', () => serviceCards.forEach((card) => {
      if (card.classList.contains('reveal')) showNow(card);
    })));
  }

  /* --- 7. Home hero: scroll-driven studio video --- */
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

        // Ask for one frame at a time. Setting currentTime again before the last
        // seek has finished cancels it, which on phones looks like a frozen video.
        let targetTime = 0;
        const seek = () => {
          if (heroVideo.seeking || !heroVideo.duration) return;
          if (Math.abs(heroVideo.currentTime - targetTime) > 0.03) heroVideo.currentTime = targetTime;
        };
        heroVideo.addEventListener('seeked', seek);

        // iPhones only paint seeked frames once a video has played, so play it
        // muted for an instant. Low Power Mode refuses; the first touch retries.
        const prime = () => {
          const started = heroVideo.play();
          if (!started) return;
          started.then(() => {
            heroVideo.pause();
            document.removeEventListener('touchend', prime);
            seek();
          }).catch(() => {});
        };
        document.addEventListener('touchend', prime, { passive: true });
        prime();

        // 1. Pin the hero and tie the video to scroll
        const heroTimeline = gsap.timeline({
          // The timeline trails the scroll slightly, so the car glides with the text
          onUpdate() {
            const progress = this.progress();
            targetTime = progress * (heroVideo.duration || 0);
            seek();
            if (scrubBarFill) scrubBarFill.style.transform = 'scaleX(' + progress + ')';
          },
          scrollTrigger: {
            trigger: heroWrapper,
            start: 'top top',
            end: '+=1800',
            pin: '#hero',
            scrub: 0.8,
            anticipatePin: 1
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


