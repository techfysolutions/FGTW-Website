/* FGTW Motors: Google Ads landing pages (/lp/*).
   Tracking: every call, WhatsApp and quote action pushes an event to window.dataLayer
   and, if the Google tag (gtag.js) is on the page, sends the same event with gtag().
   Events: lp_call_click, lp_whatsapp_click, generate_lead (quote form sent).
   In Google Ads, import these as conversions (via GA4) or set a conversion label below. */
(function () {
  'use strict';

  // Optional: paste Google Ads conversion targets here, e.g. 'AW-123456789/AbCdEfGh'.
  var ADS_CONVERSIONS = {
    call: '',
    whatsapp: '',
    lead: ''
  };

  var WA_NUMBER = '447724355082';
  var page = document.body.getAttribute('data-service') || 'Service';

  function track(eventName, kind) {
    var params = { service: page, page_path: location.pathname };
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: eventName }, params));
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
      if (ADS_CONVERSIONS[kind]) {
        window.gtag('event', 'conversion', { send_to: ADS_CONVERSIONS[kind] });
      }
    }
  }

  // Call and WhatsApp clicks
  document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
    a.addEventListener('click', function () { track('lp_call_click', 'call'); });
  });
  document.querySelectorAll('a[href*="wa.me/"]').forEach(function (a) {
    a.addEventListener('click', function () { track('lp_whatsapp_click', 'whatsapp'); });
  });

  // Quote form: validates, then opens WhatsApp with the details filled in
  var form = document.getElementById('quoteForm');
  if (form) {
    var done = document.getElementById('formDone');

    var setInvalid = function (input, bad) {
      var field = input.closest('.field');
      if (field) field.classList.toggle('invalid', bad);
      input.setAttribute('aria-invalid', bad ? 'true' : 'false');
    };

    var checks = {
      name: function (v) { return v.trim().length >= 2; },
      phone: function (v) { var d = v.replace(/[^\d+]/g, ''); return /^(\+?44|0)\d{9,10}$/.test(d); },
      car: function (v) { return v.trim().length >= 2; }
    };

    Object.keys(checks).forEach(function (key) {
      var input = form.elements[key];
      if (!input) return;
      input.addEventListener('blur', function () { if (input.value) setInvalid(input, !checks[key](input.value)); });
      input.addEventListener('input', function () {
        if (input.closest('.field').classList.contains('invalid')) setInvalid(input, !checks[key](input.value));
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      Object.keys(checks).forEach(function (key) {
        var input = form.elements[key];
        if (!input) return;
        var bad = !checks[key](input.value);
        setInvalid(input, bad);
        if (bad && !firstBad) firstBad = input;
      });
      if (firstBad) { firstBad.focus(); return; }

      var v = function (k) { return form.elements[k] ? form.elements[k].value.trim() : ''; };
      var lines = [
        'Hi FGTW Motors, I would like a free quote for ' + page + '.',
        '',
        'Name: ' + v('name'),
        'Phone: ' + v('phone'),
        'Car: ' + v('car')
      ];
      if (v('option')) lines.push('Interested in: ' + v('option'));
      if (v('message')) lines.push('Details: ' + v('message'));
      lines.push('', '(Sent from the ' + page + ' page)');

      track('generate_lead', 'lead');
      var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
      if (done) done.classList.add('show');
      window.open(url, '_blank', 'noopener');
    });
  }

  // Section reveal
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // Tagline: words light up one at a time as they cross a line 60% down the screen
  var tag = document.querySelector('[data-tagline]');
  if (tag) {
    var words = tag.textContent.trim().split(/\s+/);
    tag.innerHTML = words.map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
    var spans = tag.querySelectorAll('.w');
    if (reduce) {
      spans.forEach(function (s) { s.classList.add('on'); });
    } else {
      var ticking = false;
      var update = function () {
        ticking = false;
        var line = window.innerHeight * 0.6;
        var lit = 0;
        spans.forEach(function (s) {
          if (s.getBoundingClientRect().top < line) { s.classList.add('on'); lit++; }
        });
        if (lit === spans.length) window.removeEventListener('scroll', onScroll);
      };
      var onScroll = function () {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      update();
    }
  }
})();
