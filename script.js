/* Lightweight site script: menu, reveal on scroll, dark mode,
   lightbox, project filters, skill bars, counters, testimonials, form (mock). */

(() => {
  // helpers
  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));

  // DOM elements
  const hamburger = $('#hamburger');
  const nav = $('#nav');
  const navLinks = $$('.nav-link');
  const yearEl = $('#year');
  const topBtn = $('#topBtn');
  const floatingHire = $('#floatingHire');
  const toggleTheme = $('#toggleTheme');
  const body = document.documentElement; // we'll toggle class on root

  // set year
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* -------------------
     Advanced Hamburger
     ------------------- */
  hamburger.addEventListener('click', () => {
    const expanded = hamburger.classList.toggle('open');
    const open = hamburger.classList.contains('open');
    hamburger.setAttribute('aria-expanded', String(open));
    // toggle nav on small screens
    if (window.innerWidth <= 720) {
      if (nav.style.display === 'flex') nav.style.display = 'none';
      else {
        nav.style.display = 'flex';
        nav.style.flexDirection = 'column';
        nav.style.position = 'absolute';
        nav.style.right = '18px';
        nav.style.top = '62px';
        nav.style.background = 'var(--card)';
        nav.style.padding = '12px';
        nav.style.borderRadius = '10px';
        nav.style.boxShadow = 'var(--shadow)';
      }
    }
  });

  // close nav when link clicked (mobile)
  navLinks.forEach(a => a.addEventListener('click', () => {
    if (window.innerWidth <= 720) {
      nav.style.display = 'none';
      hamburger.classList.remove('open');
    }
  }));

  /* -------------------
     Smooth scroll for anchor links
     ------------------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    const id = a.getAttribute('href').slice(1);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* -------------------
     Reveal on scroll
     ------------------- */
  const reveals = $$('.reveal');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(ent => {
      if (ent.isIntersecting) {
        ent.target.classList.add('revealed');
        // Animate skill bars & counters when about section appears
        if (ent.target.closest('#about')) {
          animateSkills();
          animateCounters();
        }
      }
    });
  }, { threshold: 0.18 });

  reveals.forEach(r => obs.observe(r));

  /* -------------------
     Skill Bars
     ------------------- */
  function animateSkills() {
    $$('.skill').forEach(s => {
      const level = parseInt(s.getAttribute('data-level') || '80', 10);
      const fill = s.querySelector('.skill-fill');
      if (fill) fill.style.width = level + '%';
    });
  }

  /* -------------------
     Counters
     ------------------- */
  let countersAnimated = false;
  function animateCounters() {
    if (countersAnimated) return;
    countersAnimated = true;
    $$('.stat-number').forEach(el => {
      const target = parseInt(el.getAttribute('data-target') || '0', 10);
      const duration = 1200;
      const start = 0;
      const startTime = performance.now();
      (function step(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        el.textContent = Math.floor(progress * (target - start) + start);
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target;
      })(startTime);
    });
  }

  /* -------------------
     Top button show/hide
     ------------------- */
  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) topBtn.style.display = 'block';
    else topBtn.style.display = 'none';
  });
  topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* -------------------
     Dark mode toggle (persist)
     ------------------- */
  const THEME_KEY = 'emmanuel-theme';
  const root = document.documentElement;
  function setTheme(isDark) {
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
  }
  const saved = localStorage.getItem(THEME_KEY);
  setTheme(saved === 'dark');
  toggleTheme && toggleTheme.addEventListener('click', e => {
    e.preventDefault();
    setTheme(!root.classList.contains('dark'));
  });

  /* -------------------
     Lightbox
     ------------------- */
  const lightbox = $('#lightbox');
  const lbImage = $('#lbImage');
  const lbClose = $('#lbClose');
  $$('.open-lightbox').forEach(btn => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-src');
      if (src) {
        lbImage.src = src;
        lightbox.style.display = 'flex';
        lightbox.setAttribute('aria-hidden', 'false');
      }
    });
  });
  function closeLB() { lightbox.style.display = 'none'; lightbox.setAttribute('aria-hidden', 'true'); lbImage.src = ''; }
  lbClose && lbClose.addEventListener('click', closeLB);
  lightbox && lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLB(); });

  /* -------------------
     Project Filters
     ------------------- */
  const filterBtns = $$('.filter-btn');
  const projects = $$('.project');
  filterBtns.forEach(btn => btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.getAttribute('data-filter');
    projects.forEach(p => {
      const cat = p.getAttribute('data-category');
      if (f === 'all' || f === cat) p.style.display = '';
      else p.style.display = 'none';
    });
  }));

  /* -------------------
     Testimonials slider (simple)
     ------------------- */
  const testiEls = $$('.testi');
  let testiIndex = 0;
  const prevTesti = $('#prevTesti');
  const nextTesti = $('#nextTesti');
  function showTesti(i) {
    testiEls.forEach((t, idx) => t.style.display = idx === i ? 'block' : 'none');
  }
  if (testiEls.length) { showTesti(0); }
  prevTesti && prevTesti.addEventListener('click', () => { testiIndex = (testiIndex - 1 + testiEls.length) % testiEls.length; showTesti(testiIndex); });
  nextTesti && nextTesti.addEventListener('click', () => { testiIndex = (testiIndex + 1) % testiEls.length; showTesti(testiIndex); });
  // auto-advance
  setInterval(() => { testiIndex = (testiIndex + 1) % testiEls.length; showTesti(testiIndex); }, 6000);

  /* -------------------
     Contact form (mock): show success message (no backend)
     ------------------- */
  const contactForm = $('#contactForm');
  const formMsg = $('#formMsg');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      formMsg.textContent = 'Sending...';
      setTimeout(() => {
        formMsg.textContent = 'Message sent — Emmanuel will reply soon. Thank you!';
        contactForm.reset();
      }, 900);
    });
  }

  /* -------------------
     Micro-animations for hover etc already via CSS
     ------------------- */

  // small accessibility: hide nav if user resizes to desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth > 720) {
      nav.style.display = 'flex';
      nav.style.position = '';
      nav.style.flexDirection = 'row';
      nav.style.background = 'transparent';
      nav.style.padding = '';
      nav.style.boxShadow = '';
    } else {
      nav.style.display = 'none';
      hamburger.classList.remove('open');
    }
  });

})();

