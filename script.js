function activateTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  const btn = document.querySelector(`.tab-btn[data-tab="${tabName}"]`);
  const content = document.getElementById(`tab-${tabName}`);
  if (btn) btn.classList.add('active');
  if (content) content.classList.add('active');
}
 
document.addEventListener('DOMContentLoaded', () => {
 
  // ============================================================
  // 1. NAVBAR — Scroll effect + Active link highlighting
  // ============================================================
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
 
  window.addEventListener('scroll', () => {
    // Scroll shadow
    navbar.classList.toggle('scrolled', window.scrollY > 20);
 
    // Active nav link on scroll
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      if (window.scrollY >= sectionTop) current = section.getAttribute('id');
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
 
    // Back to top button
    document.getElementById('backToTop').classList.toggle('visible', window.scrollY > 400);
  });
 
  // ============================================================
  // 2. MOBILE HAMBURGER MENU
  // ============================================================
  const hamburger = document.getElementById('hamburger');
  const navLinksEl = document.getElementById('navLinks');
 
  hamburger.addEventListener('click', () => {
    navLinksEl.classList.toggle('open');
    const isOpen = navLinksEl.classList.contains('open');
    hamburger.setAttribute('aria-expanded', isOpen);
    // Animate hamburger to X
    const spans = hamburger.querySelectorAll('span');
    if (isOpen) {
      spans[0].style.transform = 'translateY(7px) rotate(45deg)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
    } else {
      spans[0].style.transform = '';
      spans[1].style.opacity = '';
      spans[2].style.transform = '';
    }
  });
 
  // Close mobile menu on nav link click
  navLinksEl.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navLinksEl.classList.remove('open');
      hamburger.querySelectorAll('span').forEach(s => {
        s.style.transform = ''; s.style.opacity = '';
      });
    });
  });
 
  // ============================================================
  // 3. PRICING TABS
  // ============================================================
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
 
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      const activeContent = document.getElementById('tab-' + target);
      if (activeContent) activeContent.classList.add('active');
    });
  });
 
// ============================================================
  // 4. FAQ ACCORDION
  // ============================================================
  const accordionBtns = document.querySelectorAll('.accordion-btn');

  accordionBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const body = btn.parentElement.querySelector('.accordion-body');
      const isOpen = btn.classList.contains('active');

      // Close all first
      accordionBtns.forEach(b => {
        b.classList.remove('active');
        const bd = b.parentElement.querySelector('.accordion-body');
        if (bd) bd.classList.remove('open');
      });

      // Open clicked one if it was closed
      if (!isOpen && body) {
        btn.classList.add('active');
        body.classList.add('open');
      }
    });
  });
 
  // ============================================================
  // 5. CONTACT FORM — Conditional Fields
  // ============================================================
  const serviceSelect = document.getElementById('service');
  const conditionalFields = document.querySelectorAll('.conditional-field');
 
  if (serviceSelect) {
    serviceSelect.addEventListener('change', () => {
      conditionalFields.forEach(f => f.style.display = 'none');
      const val = serviceSelect.value;
      const mapping = {
        hardware: 'field-hardware',
        software: 'field-software',
        security: 'field-security',
        training: 'field-training',
        cloud: 'field-cloud',
        webdev: 'field-webdev',
      };
      if (mapping[val]) {
        const el = document.getElementById(mapping[val]);
        if (el) el.style.display = 'flex';
      }
    });
  }
 
  // ============================================================
  // 6. FORM VALIDATION
  // ============================================================
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
 
      // Helper: show/clear error
      const setError = (inputId, errorId, condition) => {
        const input = document.getElementById(inputId);
        const error = document.getElementById(errorId);
        if (!input || !error) return;
        if (condition) {
          input.classList.add('error');
          error.classList.add('show');
          valid = false;
        } else {
          input.classList.remove('error');
          error.classList.remove('show');
        }
      };
 
      // Validate fields
      setError('name', 'nameError', !document.getElementById('name').value.trim());
 
      const emailVal = document.getElementById('email').value.trim();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
      setError('email', 'emailError', !emailOk);
 
      const phoneVal = document.getElementById('phone').value.trim();
      setError('phone', 'phoneError', phoneVal.length < 7);
 
      const serviceVal = document.getElementById('service').value;
      setError('service', 'serviceError', !serviceVal);
 
      if (valid) {
        // Show loading state
        const btnText = document.getElementById('btnText');
        const btnLoading = document.getElementById('btnLoading');
        const submitBtn = document.getElementById('submitBtn');
        btnText.style.display = 'none';
        btnLoading.style.display = 'flex';
        submitBtn.disabled = true;
 
        // Submit via Netlify Function (dual email)
        const formData = new FormData(contactForm);
        const payload = Object.fromEntries(formData.entries());

        fetch('/.netlify/functions/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            showSuccess();
          } else {
            alert('Something went wrong. Please try again.');
            btnText.style.display = 'flex';
            btnLoading.style.display = 'none';
            submitBtn.disabled = false;
          }
        })
        .catch(() => {
          alert('Network error. Please try again.');
          btnText.style.display = 'flex';
          btnLoading.style.display = 'none';
          submitBtn.disabled = false;
        });
      }
    });
 
    function showSuccess() {
      contactForm.style.display = 'none';
      document.getElementById('formSuccess').style.display = 'block';
    }
 
    // Clear errors on input
    contactForm.querySelectorAll('input, select, textarea').forEach(el => {
      el.addEventListener('input', () => {
        el.classList.remove('error');
        const errId = el.id + 'Error';
        const err = document.getElementById(errId);
        if (err) err.classList.remove('show');
      });
    });
  }
 
  // ============================================================
  // 7. BACK TO TOP BUTTON
  // ============================================================
  document.getElementById('backToTop').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
 
  // ============================================================
  // 8. SMOOTH REVEAL ANIMATIONS (Intersection Observer)
  // ============================================================
  const observerOptions = {
    root: null, threshold: 0.1, rootMargin: '0px 0px -50px 0px'
  };
 
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);
 
  const animateEls = document.querySelectorAll(
    '.service-card, .why-card, .about-content, .bundle-card, .contact-info, .contact-form-wrap'
  );
 
  animateEls.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = `opacity 0.6s ease ${i * 0.05}s, transform 0.6s ease ${i * 0.05}s`;
    observer.observe(el);
  });
 
});