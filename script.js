// 1. Sticky Glass Header on Scroll
const header = document.getElementById('siteHeader');
const onScroll = () => {
  header.classList.toggle('is-scrolled', window.scrollY > 32);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// 2. Smooth Scroll Reveal (Hero + 2nd section heading reveal immediately; rest trigger early so zero blank gaps)
document.querySelectorAll('#hero .reveal, #metrics .split-head.reveal').forEach((el) => {
  requestAnimationFrame(() => el.classList.add('is-visible'));
});
const reveals = document.querySelectorAll('.reveal:not(#hero .reveal):not(#metrics .split-head.reveal)');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.01, rootMargin: '0px 0px 80px 0px' });
reveals.forEach((el) => revealObserver.observe(el));

// 3. Animated Counters for Metrics Section
const counters = document.querySelectorAll('.counter');
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = Number(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const duration = 1100;
    const start = performance.now();

    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(eased * target);
      el.textContent = `${val}${p >= 1 ? suffix : ''}`;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.4 });
counters.forEach((c) => counterObserver.observe(c));

// 4. WOW 3D Magnetic Tilt + Energy Surge + Interactive Particle Field on Hero
const hero = document.getElementById('hero');
const heroVisual = document.getElementById('heroVisual');
const pulseSurge = document.getElementById('pulseSurge');
const heroPrimaryCta = document.getElementById('heroPrimaryCta');
const canvas = document.getElementById('heroParticles');

const triggerSurge = () => {
  if (!pulseSurge) return;
  pulseSurge.classList.remove('is-surging');
  void pulseSurge.offsetWidth;
  pulseSurge.classList.add('is-surging');
};

if (heroPrimaryCta) heroPrimaryCta.addEventListener('mouseenter', triggerSurge);
if (hero) hero.addEventListener('click', (e) => {
  if (!e.target.closest('a, button')) triggerSurge();
});

// Smooth damped 3D tilt following cursor
let targetX = 0, targetY = 0, curX = 0, curY = 0;
if (hero && heroVisual && window.matchMedia('(pointer: fine)').matches) {
  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    targetX = (e.clientX - rect.left) / rect.width - 0.5;
    targetY = (e.clientY - rect.top) / rect.height - 0.5;
  });
  hero.addEventListener('mouseleave', () => {
    targetX = 0;
    targetY = 0;
  });
  const animateTilt = () => {
    curX += (targetX - curX) * 0.08;
    curY += (targetY - curY) * 0.08;
    heroVisual.style.transform = `translate3d(${curX * -26}px, ${curY * -16}px, 0) rotateY(${curX * 7}deg) rotateX(${curY * -5}deg)`;
    requestAnimationFrame(animateTilt);
  };
  requestAnimationFrame(animateTilt);
}

// Luminous electric micro-particles orbiting/rising around the Pulse Core
if (canvas && hero && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0;
  const resize = () => {
    w = canvas.width = hero.offsetWidth;
    h = canvas.height = hero.offsetHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  const particles = Array.from({ length: 38 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1.1 + Math.random() * 2.2,
    vy: 0.00025 + Math.random() * 0.00055,
    vx: (Math.random() - 0.5) * 0.00025,
    a: 0.25 + Math.random() * 0.65,
    phase: Math.random() * Math.PI * 2,
  }));

  const drawParticles = (t) => {
    ctx.clearRect(0, 0, w, h);
    for (const p of particles) {
      p.y -= p.vy;
      p.x += p.vx + curX * 0.0008;
      if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
      if (p.x < 0) p.x = 1;
      if (p.x > 1) p.x = 0;
      const px = p.x * w;
      const py = p.y * h;
      const twinkle = 0.55 + 0.45 * Math.sin(t * 0.0025 + p.phase);
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(130, 212, 255, ${(p.a * twinkle).toFixed(2)})`;
      ctx.shadowBlur = 10;
      ctx.shadowColor = 'rgba(59, 130, 255, 0.9)';
      ctx.fill();
    }
    requestAnimationFrame(drawParticles);
  };
  requestAnimationFrame(drawParticles);
}

// 4b. Interactive 4-Row Protocols Accordion (01-04)
const accordion = document.getElementById('protocolsAccordion');
if (accordion) {
  accordion.querySelectorAll('.acc-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.acc-item');
      const isOpen = item.classList.contains('is-open');
      accordion.querySelectorAll('.acc-item').forEach((other) => {
        other.classList.remove('is-open');
        other.querySelector('.acc-trigger')?.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

// 5. Mouse-Tracking Spotlight on Dark Service Cards
document.querySelectorAll('.spotlight').forEach((card) => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    card.style.setProperty('--my', `${e.clientY - rect.top}px`);
  });
});

// 6. Russian Phone Mask (+7 (999) 999-99-99)
const formatPhone = (val) => {
  let digits = val.replace(/\D/g, '');
  if (!digits) return '';
  if (digits[0] === '8' || digits[0] === '7') digits = digits.slice(1);
  digits = digits.slice(0, 10);
  let out = '+7';
  if (digits.length > 0) out += ' (' + digits.slice(0, 3);
  if (digits.length >= 3) out += ')';
  if (digits.length > 3) out += ' ' + digits.slice(3, 6);
  if (digits.length > 6) out += '-' + digits.slice(6, 8);
  if (digits.length > 8) out += '-' + digits.slice(8, 10);
  return out;
};

document.querySelectorAll('[data-phone-mask]').forEach((input) => {
  input.addEventListener('input', (e) => {
    e.target.value = formatPhone(e.target.value);
    e.target.closest('.field')?.classList.remove('has-error');
  });
});

// 7. File Upload Label Feedback
const schemeFile = document.getElementById('schemeFile');
const fileLabel = document.getElementById('fileLabel');
if (schemeFile && fileLabel) {
  schemeFile.addEventListener('change', () => {
    const f = schemeFile.files?.[0];
    fileLabel.textContent = f ? `Файл: ${f.name}` : 'Прикрепить однолинейную схему или ТЗ';
  });
}

// 8. Select Pricing Niche -> Smooth Scroll to Quote Form & Pre-fill
document.querySelectorAll('[data-select-niche]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const niche = btn.dataset.selectNiche;
    const nameInput = document.getElementById('nameInput');
    if (nameInput) nameInput.value = niche;
    document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => document.getElementById('phoneInput')?.focus(), 550);
  });
});

// 9. Main Quote Form Validation & Success State
const quoteForm = document.getElementById('quoteForm');
const formSuccess = document.getElementById('formSuccess');
const resetFormBtn = document.getElementById('resetFormBtn');

if (quoteForm) {
  quoteForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const phoneInput = document.getElementById('phoneInput');
    const digits = phoneInput.value.replace(/\D/g, '');
    if (digits.length < 11) {
      phoneInput.closest('.field').classList.add('has-error');
      phoneInput.focus();
      return;
    }
    Array.from(quoteForm.children).forEach((ch) => {
      if (ch !== formSuccess) ch.style.display = 'none';
    });
    formSuccess.classList.add('is-visible');
  });
}

if (resetFormBtn && quoteForm) {
  resetFormBtn.addEventListener('click', () => {
    quoteForm.reset();
    fileLabel.textContent = 'Прикрепить однолинейную схему или ТЗ';
    Array.from(quoteForm.children).forEach((ch) => {
      if (ch !== formSuccess) ch.style.display = '';
    });
    formSuccess.classList.remove('is-visible');
  });
}

// 10. Modal (Callback / Service Details)
const modal = document.getElementById('callbackModal');
const modalTitle = document.getElementById('modalTitle');
const modalForm = document.getElementById('modalForm');
const modalSuccess = document.getElementById('modalSuccess');

const openModal = (titleText) => {
  modalTitle.textContent = titleText || 'Заказать звонок';
  modalForm.style.display = '';
  modalSuccess.classList.remove('is-visible');
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  setTimeout(() => document.getElementById('modalPhone')?.focus(), 200);
};
const closeModal = () => {
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
};

document.querySelectorAll('[data-open-modal]').forEach((el) => {
  el.addEventListener('click', () => openModal(el.dataset.openModal));
});
document.querySelectorAll('[data-close-modal]').forEach((el) => {
  el.addEventListener('click', closeModal);
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
    closeDrawer();
  }
});

if (modalForm) {
  modalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const mp = document.getElementById('modalPhone');
    if (mp.value.replace(/\D/g, '').length < 11) {
      mp.closest('.field').classList.add('has-error');
      mp.focus();
      return;
    }
    modalForm.style.display = 'none';
    modalSuccess.classList.add('is-visible');
    modalForm.reset();
  });
}

// 11. Mobile Burger Drawer
const burgerBtn = document.getElementById('burgerBtn');
const mobileDrawer = document.getElementById('mobileDrawer');

const openDrawer = () => {
  mobileDrawer.classList.add('is-open');
  mobileDrawer.setAttribute('aria-hidden', 'false');
  burgerBtn.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
};
const closeDrawer = () => {
  mobileDrawer.classList.remove('is-open');
  mobileDrawer.setAttribute('aria-hidden', 'true');
  burgerBtn.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
};

burgerBtn?.addEventListener('click', openDrawer);
document.querySelectorAll('[data-close-drawer]').forEach((el) => {
  el.addEventListener('click', closeDrawer);
});

// 12. Infinite Marquee Clone for Client Circles on Mobile (<= 960px)
const clientsTrack = document.getElementById('clientsTrack');
if (clientsTrack) {
  const syncMarquee = () => {
    const isMobile = window.innerWidth <= 960;
    const hasClones = clientsTrack.dataset.cloned === 'true';
    if (isMobile && !hasClones) {
      const originals = Array.from(clientsTrack.children);
      originals.forEach((node) => {
        const clone = node.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.dataset.marqueeClone = 'true';
        clientsTrack.appendChild(clone);
      });
      clientsTrack.dataset.cloned = 'true';
    } else if (!isMobile && hasClones) {
      clientsTrack.querySelectorAll('[data-marquee-clone]').forEach((n) => n.remove());
      clientsTrack.dataset.cloned = 'false';
    }
  };
  syncMarquee();
  window.addEventListener('resize', syncMarquee);
}

// 13. Floating Contact Widget (Telegram, Max, Email)
const contactFab = document.getElementById('contactFab');
const contactFabBtn = document.getElementById('contactFabBtn');
const contactFabMenu = document.getElementById('contactFabMenu');

if (contactFab && contactFabBtn && contactFabMenu) {
  const setFab = (open) => {
    contactFab.classList.toggle('is-open', open);
    contactFabBtn.setAttribute('aria-expanded', String(open));
    contactFabMenu.setAttribute('aria-hidden', String(!open));
  };
  contactFabBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setFab(!contactFab.classList.contains('is-open'));
  });
  document.addEventListener('click', (e) => {
    if (!contactFab.contains(e.target)) setFab(false);
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setFab(false);
  });
}

// 14. Russian Typograph: bind hanging prepositions & conjunctions with NBSP
(() => {
  const re = /(^|[\s«(])(в|во|и|с|со|к|ко|о|об|у|а|на|по|до|за|от|из|не|ни|но|да|же|ли|бы|то|для|при|без|под|над|про|или)\s+/gi;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const tag = node.parentElement?.tagName;
      if (!tag || tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') return NodeFilter.FILTER_REJECT;
      return node.nodeValue && node.nodeValue.trim().length > 2 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((n) => {
    // Run twice to catch consecutive short words like "в и" or "и с"
    n.nodeValue = n.nodeValue.replace(re, '$1$2\u00A0').replace(re, '$1$2\u00A0');
  });
})();
