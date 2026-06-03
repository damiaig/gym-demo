/* ============================================================
   AURAFIT LAB — script.js
   ============================================================ */

/* ── 1. NAV: scroll detection ── */
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

/* ── 2. HAMBURGER / MOBILE MENU ── */
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.toggle('open');
  hamburger.classList.toggle('active', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Close mobile menu on any link click
mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('active');
    document.body.style.overflow = '';
  });
});

/* ── 3. SCROLL REVEAL ── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.scroll-reveal').forEach((el, i) => {
  // Stagger delay for grid children
  el.style.transitionDelay = `${(i % 4) * 0.08}s`;
  revealObserver.observe(el);
});

/* ── 4. ANIMATED COUNTERS ── */
function animateCounter(el, target, suffix = '') {
  const duration = 2000;
  const start = performance.now();
  const isLarge = target >= 1_000_000;

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const ease = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(ease * target);

    if (isLarge) {
      el.textContent = (value / 1_000_000).toFixed(1) + 'M' + suffix;
    } else if (target >= 1000) {
      el.textContent = value.toLocaleString() + suffix;
    } else {
      el.textContent = value + suffix;
    }

    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      animateCounter(el, target);
      counterObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.counter-num[data-target]').forEach(el => {
  counterObserver.observe(el);
});

/* ── 5. BOOKING SYSTEM ── */
/* ============================================================
AURAFIT LAB — FIXED BOOKING MODULE
============================================================ */

(function bookingModule() {

  // Modal Elements
  const bookingModal = document.getElementById('bookingModal');
  const modalClose = document.getElementById('modalClose');
  
  // Open modal buttons
  document.querySelectorAll('.open-booking').forEach(btn => {
  btn.addEventListener('click', e => {
  e.preventDefault();
  bookingModal.classList.add('open');
  document.body.style.overflow = 'hidden';
  });
  });
  
  // Close modal
  function closeModal() {
  bookingModal.classList.remove('open');
  document.body.style.overflow = '';
  }
  
  modalClose.addEventListener('click', closeModal);
  
  bookingModal.addEventListener('click', e => {
  if (e.target === bookingModal) {
  closeModal();
  }
  });
  
  // State
  let currentStep = 1;
  let selectedDate = null;
  let selectedTime = null;
  let selectedClass = null;
  
  // Calendar state
  const today = new Date();
  let calYear = today.getFullYear();
  let calMonth = today.getMonth();
  
  const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
  ];
  
  /* ---------------------------
  SHOW STEP
  --------------------------- */
  
  function showStep(step) {
  
 
  document.querySelectorAll('.booking-panel').forEach(panel => {
    panel.classList.add('hidden');
  });
  
  document.getElementById(`mstep${step}`).classList.remove('hidden');
  
  document.querySelectorAll('.bs-step').forEach(s => {
  
    const n = parseInt(s.dataset.step, 10);
  
    s.classList.remove('active', 'completed');
  
    if (n === step) {
      s.classList.add('active');
    } else if (n < step) {
      s.classList.add('completed');
    }
  
  });
  
  currentStep = step;
 
  
  }
  
  /* ---------------------------
  CALENDAR
  --------------------------- */
  
  function renderCalendar() {
  
 
  const calMonthEl = document.getElementById('calMonth');
  const calDaysEl = document.getElementById('calDays');
  
  calMonthEl.textContent = `${MONTHS[calMonth]} ${calYear}`;
  calDaysEl.innerHTML = '';
  
  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const startOffset = (firstDay === 0 ? 6 : firstDay - 1);
  
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  
  for (let i = 0; i < startOffset; i++) {
  
    const empty = document.createElement('div');
    empty.className = 'cal-day empty';
  
    calDaysEl.appendChild(empty);
  }
  
  for (let d = 1; d <= daysInMonth; d++) {
  
    const dayEl = document.createElement('div');
  
    dayEl.className = 'cal-day';
    dayEl.textContent = d;
  
    const thisDate = new Date(calYear, calMonth, d);
  
    const todayMidnight = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );
  
    if (thisDate < todayMidnight) {
  
      dayEl.classList.add('past');
  
    } else {
  
      if (thisDate.getTime() === todayMidnight.getTime()) {
        dayEl.classList.add('today');
      }
  
      if (
        selectedDate &&
        selectedDate.getFullYear() === calYear &&
        selectedDate.getMonth() === calMonth &&
        selectedDate.getDate() === d
      ) {
        dayEl.classList.add('selected');
      }
  
      dayEl.addEventListener('click', () => {
  
        calDaysEl.querySelectorAll('.cal-day.selected')
          .forEach(el => el.classList.remove('selected'));
  
        dayEl.classList.add('selected');
  
        selectedDate = new Date(calYear, calMonth, d);
  
        document.getElementById('mstep2Next').disabled = false;
      });
    }
  
    calDaysEl.appendChild(dayEl);
  }
 
  
  }
  
  document.getElementById('calPrev').addEventListener('click', () => {
  
 
  calMonth--;
  
  if (calMonth < 0) {
    calMonth = 11;
    calYear--;
  }
  
  renderCalendar();
 
  });
  
  document.getElementById('calNext').addEventListener('click', () => {
  
 
  calMonth++;
  
  if (calMonth > 11) {
    calMonth = 0;
    calYear++;
  }
  
  renderCalendar();
  
  
  });
  
  renderCalendar();
  
  /* ---------------------------
  STEP 1 -> STEP 2
  --------------------------- */
  
  document.getElementById('mstep1Next').addEventListener('click', () => {
 
  showStep(2);
 
  
  });
  
  /* ---------------------------
  STEP 2 -> STEP 3
  --------------------------- */
  
  document.getElementById('mstep2Next').addEventListener('click', () => {
 
  if (!selectedDate) return;
  
  const label = selectedDate.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });
  
  document.getElementById('selectedDateLabel').textContent = label;
  
  showStep(3);
 
  
  });
  
  document.getElementById('mstep2Back').addEventListener('click', () => {
  
 
  showStep(1);
   
  
  });
  
  /* ---------------------------
  TIME SLOTS
  --------------------------- */
  
  document.querySelectorAll('.time-slot:not(.booked)').forEach(btn => {
  
 
  btn.addEventListener('click', () => {
  
    document.querySelectorAll('.time-slot')
      .forEach(b => b.classList.remove('selected'));
  
    btn.classList.add('selected');
  
    selectedTime = btn.textContent;
  
    document.getElementById('mstep3Next').disabled = false;
  });
 
  
  });
  
  /* ---------------------------
  STEP 3 -> STEP 4
  --------------------------- */
  
  document.getElementById('mstep3Next').addEventListener('click', () => {
  
 
  if (!selectedTime) return;
  
  showStep(4);
 
  
  });
  
  document.getElementById('mstep3Back').addEventListener('click', () => {
  
 
  showStep(2);
 
  
  });
  
  /* ---------------------------
  CLASS TYPES
  --------------------------- */
  
  document.querySelectorAll('.class-type-btn').forEach(btn => {
  
 
  btn.addEventListener('click', () => {
  
    document.querySelectorAll('.class-type-btn')
      .forEach(b => b.classList.remove('selected'));
  
    btn.classList.add('selected');
  
    selectedClass = btn.dataset.class;
  
    document.getElementById('mstep4Next').disabled = false;
  });
 
  
  });
  
  /* ---------------------------
  STEP 4 -> STEP 5
  --------------------------- */
  
  document.getElementById('mstep4Next').addEventListener('click', () => {
  
 
  if (!selectedClass) return;
  
  const dateStr = selectedDate.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  
  document.getElementById('confirmDetails').innerHTML = `
    <div class="confirm-detail-row">
      <span class="cdr-label">Date</span>
      <span class="cdr-value">${dateStr}</span>
    </div>
  
    <div class="confirm-detail-row">
      <span class="cdr-label">Time</span>
      <span class="cdr-value">${selectedTime}</span>
    </div>
  
    <div class="confirm-detail-row">
      <span class="cdr-label">Class</span>
      <span class="cdr-value">${selectedClass}</span>
    </div>
  `;
  
  showStep(5);
 
  
  });
  
  document.getElementById('mstep4Back').addEventListener('click', () => {
  
 
  showStep(3);
 
  
  });
  
  /* ---------------------------
  RESET
  --------------------------- */
  
  document.getElementById('bookAnother').addEventListener('click', () => {
  
 
  selectedDate = null;
  selectedTime = null;
  selectedClass = null;
  
  document.querySelectorAll('.selected').forEach(el => {
    el.classList.remove('selected');
  });
  
  document.getElementById('mstep2Next').disabled = true;
  document.getElementById('mstep3Next').disabled = true;
  document.getElementById('mstep4Next').disabled = true;
  
  renderCalendar();
  
  showStep(1);
 
  
  });
  
  })();
  

/* ── 6. SMOOTH SCROLL for anchor links ── */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80; // nav height
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ── 7. PARALLAX on hero orbs (subtle) ── */
const orbs = document.querySelectorAll('.hero-orb');
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  orbs.forEach((orb, i) => {
    const speed = (i + 1) * 0.08;
    orb.style.transform = `translateY(${y * speed}px)`;
  });
}, { passive: true });

/* ── 8. ACTIVE nav link highlight on scroll ── */
const sections = document.querySelectorAll('section[id], footer[id]');
const navLinks = document.querySelectorAll('.nav-links a:not(.nav-cta)');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navLinks.forEach(a => {
        a.style.color = a.getAttribute('href') === `#${id}`
          ? 'var(--text-primary)'
          : '';
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObserver.observe(s));

/* ── 9. PROGRAM CARD ripple on click ── */
document.querySelectorAll('.program-card, .pricing-card').forEach(card => {
  card.addEventListener('click', function (e) {
    const rect = card.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.style.cssText = `
      position: absolute;
      border-radius: 50%;
      background: rgba(0,255,136,0.15);
      width: 10px; height: 10px;
      top: ${e.clientY - rect.top - 5}px;
      left: ${e.clientX - rect.left - 5}px;
      transform: scale(0);
      animation: rippleOut 0.5s ease-out forwards;
      pointer-events: none;
    `;
    card.appendChild(ripple);
    setTimeout(() => ripple.remove(), 500);
  });
});

// Inject ripple keyframe once
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
  @keyframes rippleOut {
    to { transform: scale(30); opacity: 0; }
  }
`;
document.head.appendChild(rippleStyle);