document.addEventListener('DOMContentLoaded', function () {

  // 1. Initialize AOS (Animate On Scroll)
  AOS.init({
    duration: 800,
    easing: 'ease-out-cubic',
    once: true,
    offset: 60,
    disable: function () {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
  });

  // 2. Navbar background change on scroll
  const mainNav = document.getElementById('mainNav');
  function handleNavScroll() {
    if (window.scrollY > 60) {
      mainNav.classList.add('scrolled');
    } else {
      mainNav.classList.remove('scrolled');
    }
  }
  handleNavScroll();
  window.addEventListener('scroll', handleNavScroll);

  // 3. Collapse mobile nav after clicking a link
  const navLinks = document.querySelectorAll('#navMenu .nav-link');
  const navMenu = document.getElementById('navMenu');
  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      if (navMenu.classList.contains('show')) {
        const bsCollapse = bootstrap.Collapse.getOrCreateInstance(navMenu);
        bsCollapse.hide();
      }
    });
  });

  // 4. Highlight active section link while scrolling
  const sections = document.querySelectorAll('section[id], header[id]');
  function highlightActiveLink() {
    let currentId = '';
    const scrollPos = window.scrollY + 140;
    sections.forEach(function (section) {
      if (scrollPos >= section.offsetTop) {
        currentId = section.getAttribute('id');
      }
    });
    navLinks.forEach(function (link) {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + currentId) {
        link.classList.add('active');
      }
    });
  }
  window.addEventListener('scroll', highlightActiveLink);
  highlightActiveLink();

  // 5. Back-to-top button
  const backToTopBtn = document.getElementById('backToTop');
  function toggleBackToTop() {
    if (window.scrollY > 400) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }
  }
  window.addEventListener('scroll', toggleBackToTop);
  toggleBackToTop();

  // 6. Contact form (front-end demo — connect to a real backend/service)
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }
      formStatus.textContent = 'Thanks for reaching out! I will get back to you soon.';
      formStatus.style.color = '#3B82F6';
      contactForm.reset();
      setTimeout(function () { formStatus.textContent = ''; }, 6000);
    });
  }

  // 7. Dynamic footer year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

});