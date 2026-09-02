document.addEventListener('DOMContentLoaded', function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Mobile nav ---- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('nav.primary');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---- Hero terminal typewriter (once, on load) ---- */
  var terminalBody = document.querySelector('[data-typewriter]');
  if (terminalBody) {
    var lines = Array.prototype.slice.call(terminalBody.querySelectorAll('.t-line'));
    if (reduceMotion) {
      lines.forEach(function (l) { l.style.opacity = 1; });
    } else {
      lines.forEach(function (l) { l.style.opacity = 0; });
      var i = 0;
      function revealLine() {
        if (i >= lines.length) return;
        lines[i].style.transition = 'opacity .25s ease';
        lines[i].style.opacity = 1;
        i++;
        setTimeout(revealLine, 220);
      }
      setTimeout(revealLine, 300);
    }
  }

  /* ---- Carousels ---- */
  document.querySelectorAll('[data-carousel]').forEach(function (root) {
    var track = root.querySelector('.carousel-track');
    var slides = Array.prototype.slice.call(root.querySelectorAll('.carousel-slide'));
    var prevBtn = root.querySelector('[data-prev]');
    var nextBtn = root.querySelector('[data-next]');
    var dotsWrap = root.querySelector('.carousel-dots');
    if (!track || slides.length === 0) return;

    var index = 0;
    var timer = null;
    var autoplayMs = 5500;

    slides.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      dot.addEventListener('click', function () { goTo(i); resetAutoplay(); });
      if (dotsWrap) dotsWrap.appendChild(dot);
    });

    function update() {
      track.style.transform = 'translateX(-' + (index * 100) + '%)';
      if (dotsWrap) {
        Array.prototype.forEach.call(dotsWrap.children, function (d, i) {
          d.classList.toggle('active', i === index);
        });
      }
    }
    function goTo(i) { index = (i + slides.length) % slides.length; update(); }
    function next() { goTo(index + 1); }
    function prev() { goTo(index - 1); }

    if (nextBtn) nextBtn.addEventListener('click', function () { next(); resetAutoplay(); });
    if (prevBtn) prevBtn.addEventListener('click', function () { prev(); resetAutoplay(); });

    function startAutoplay() { if (!reduceMotion && slides.length > 1) timer = setInterval(next, autoplayMs); }
    function stopAutoplay() { if (timer) { clearInterval(timer); timer = null; } }
    function resetAutoplay() { stopAutoplay(); startAutoplay(); }

    root.addEventListener('mouseenter', stopAutoplay);
    root.addEventListener('mouseleave', startAutoplay);
    root.addEventListener('focusin', stopAutoplay);
    root.addEventListener('focusout', startAutoplay);

    update();
    startAutoplay();
  });

  /* ---- Scroll reveal ---- */
  var revealSelectors = '.feature-row, .t-step, .service-block, .value-item, .project-card, .cta-banner, .stat-card, .mini-stat, .contact-grid > *';
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(revealSelectors));
  revealEls.forEach(function (el, i) {
    el.classList.add('reveal');
    el.style.transitionDelay = ((i % 4) * 0.08) + 's';
  });

  if ('IntersectionObserver' in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ---- Counters ---- */
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var isDecimal = target % 1 !== 0;
    if (reduceMotion) { el.textContent = target + suffix; return; }
    var duration = 1100;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var value = target * progress;
      el.textContent = (isDecimal ? value.toFixed(1) : Math.floor(value)) + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target + suffix;
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && counters.length) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { countObserver.observe(el); });
  } else {
    counters.forEach(function (el) { el.textContent = el.getAttribute('data-count') + (el.getAttribute('data-suffix') || ''); });
  }

  /* ---- Contact form -> Email ---- */
  var contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = contactForm.querySelector('#name').value.trim();
      var email = contactForm.querySelector('#email').value.trim();
      var type = contactForm.querySelector('#type').value;
      var stage = contactForm.querySelector('#budget').value;
      var message = contactForm.querySelector('#message').value.trim();

      var subject = 'New project inquiry from ' + name;
      var body = 'Name: ' + name + '\n' +
        'Email: ' + email + '\n' +
        'Project type: ' + type + '\n' +
        'Project stage: ' + stage + '\n\n' +
        'Details:\n' + message;

      var note = document.getElementById('form-note');
      if (note) note.style.display = 'block';

      window.location.href = 'mailto:anucodelab@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }
});