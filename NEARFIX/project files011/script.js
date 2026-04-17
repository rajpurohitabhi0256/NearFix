/* ============================================================
   NEAR FIX - Main JavaScript
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Navbar Scroll Effect ── */
  const navbar = document.querySelector('.navbar');
  const handleScroll = () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll);
  handleScroll();

  /* ── Active Nav Link ── */
  const navLinks = document.querySelectorAll('.nav-links a, .mobile-menu a');
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  /* ── Mobile Menu ── */
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const overlay = document.querySelector('.overlay');

  const toggleMenu = () => {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('active');
    overlay.classList.toggle('active');
    document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
  };

  const closeMenu = () => {
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('active');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  };

  if (hamburger) hamburger.addEventListener('click', toggleMenu);
  if (overlay) overlay.addEventListener('click', closeMenu);
  document.querySelectorAll('.mobile-menu a').forEach(link => link.addEventListener('click', closeMenu));

  /* ── Scroll Reveal Animation ── */
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealElements.forEach(el => revealObserver.observe(el));

  /* ── Counter Animation ── */
  const counters = document.querySelectorAll('.count-up');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.dataset.counted) {
        entry.target.dataset.counted = true;
        const target = parseInt(entry.target.dataset.target);
        const suffix = entry.target.dataset.suffix || '';
        const duration = 1800;
        const step = target / (duration / 16);
        let current = 0;
        const timer = setInterval(() => {
          current += step;
          if (current >= target) {
            current = target;
            clearInterval(timer);
          }
          entry.target.textContent = Math.floor(current) + suffix;
        }, 16);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(el => counterObserver.observe(el));

  /* ── Booking Form Validation ── */
  const bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      const fields = bookingForm.querySelectorAll('[required]');
      fields.forEach(field => {
        const group = field.closest('.form-group');
        const errorMsg = group.querySelector('.error-msg');
        field.classList.remove('error');
        if (errorMsg) errorMsg.style.display = 'none';

        if (!field.value.trim()) {
          field.classList.add('error');
          if (errorMsg) { errorMsg.style.display = 'block'; errorMsg.textContent = 'This field is required.'; }
          valid = false;
        } else if (field.type === 'tel' && !/^[\d\s\+\-\(\)]{8,15}$/.test(field.value)) {
          field.classList.add('error');
          if (errorMsg) { errorMsg.style.display = 'block'; errorMsg.textContent = 'Enter a valid phone number.'; }
          valid = false;
        } else if (field.type === 'date') {
          const chosen = new Date(field.value);
          const today = new Date(); today.setHours(0, 0, 0, 0);
          if (chosen < today) {
            field.classList.add('error');
            if (errorMsg) { errorMsg.style.display = 'block'; errorMsg.textContent = 'Please choose a future date.'; }
            valid = false;
          }
        }
      });

      if (valid) {
        const formContent = bookingForm.querySelector('.form-fields');
        const successMsg = bookingForm.querySelector('.form-success');
        if (formContent) formContent.style.display = 'none';
        if (successMsg) successMsg.style.display = 'block';
      }
    });

    // Real-time validation clear
    bookingForm.querySelectorAll('input, select, textarea').forEach(field => {
      field.addEventListener('input', () => {
        field.classList.remove('error');
        const errorMsg = field.closest('.form-group')?.querySelector('.error-msg');
        if (errorMsg) errorMsg.style.display = 'none';
      });
    });
  }

  /* ── Contact Form Validation ── */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      contactForm.querySelectorAll('[required]').forEach(field => {
        const group = field.closest('.form-group');
        const errorMsg = group.querySelector('.error-msg');
        field.classList.remove('error');
        if (errorMsg) errorMsg.style.display = 'none';

        if (!field.value.trim()) {
          field.classList.add('error');
          if (errorMsg) { errorMsg.style.display = 'block'; errorMsg.textContent = 'This field is required.'; }
          valid = false;
        } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
          field.classList.add('error');
          if (errorMsg) { errorMsg.style.display = 'block'; errorMsg.textContent = 'Enter a valid email address.'; }
          valid = false;
        }
      });

      if (valid) {
        const formContent = contactForm.querySelector('.form-fields');
        const successMsg = contactForm.querySelector('.form-success');
        if (formContent) formContent.style.display = 'none';
        if (successMsg) successMsg.style.display = 'block';
      }
    });

    contactForm.querySelectorAll('input, textarea').forEach(field => {
      field.addEventListener('input', () => {
        field.classList.remove('error');
        const errorMsg = field.closest('.form-group')?.querySelector('.error-msg');
        if (errorMsg) errorMsg.style.display = 'none';
      });
    });
  }

  /* ── Smooth Scroll for anchor links ── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ── Set min date for booking ── */
  const dateInput = document.getElementById('bookDate');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  /* ── Typing effect on hero ── */
  const typingEl = document.querySelector('.typing-text');
  if (typingEl) {
    const texts = ['Electricians', 'Plumbers', 'AC Technicians', 'Cleaners', 'Painters', 'Carpenters'];
    let i = 0, j = 0, deleting = false;
    const type = () => {
      const current = texts[i];
      typingEl.textContent = deleting ? current.substring(0, j--) : current.substring(0, j++);
      if (!deleting && j === current.length + 1) {
        deleting = true;
        setTimeout(type, 1400);
      } else if (deleting && j === 0) {
        deleting = false;
        i = (i + 1) % texts.length;
        setTimeout(type, 300);
      } else {
        setTimeout(type, deleting ? 60 : 90);
      }
    };
    type();
  }

});
