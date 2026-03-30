// ===========================
// Mobile Menu Toggle
// ===========================
const hamburger = document.querySelector('.hamburger');
const mobileMenu = document.querySelector('.mobile-menu');

if (hamburger && mobileMenu) {
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  const toggleMenu = () => {
    const isActive = mobileMenu.classList.toggle('active');
    hamburger.classList.toggle('open', isActive);
    hamburger.setAttribute('aria-expanded', isActive ? 'true' : 'false');
  };

  hamburger.addEventListener('click', toggleMenu);

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('active');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });
}

// ===========================
// Events Slider
// ===========================
const eventsSlider = document.getElementById('eventsSlider');
const prevSlide = document.getElementById('prevSlide');
const nextSlide = document.getElementById('nextSlide');
const eventsSliderWrapper = document.querySelector('.events-slider-wrapper');

if (eventsSlider && prevSlide && nextSlide) {
  const slides = Array.from(eventsSlider.children);
  const totalSlides = slides.length;
  let currentIndex = 0;
  let slidesToShow = determineSlidesToShow();
  let isAnimating = false;
  let autoSlideInterval = null;

  function determineSlidesToShow() {
    const width = window.innerWidth;
    if (width <= 480) return 1;
    if (width <= 768) return 2;
    return 4;
  }

  function getSlideGap() {
    return parseFloat(getComputedStyle(eventsSlider).gap) || 20;
  }

  function getSlideStep() {
    const slideWidth = slides[0]?.getBoundingClientRect().width || 0;
    return slideWidth + getSlideGap();
  }

  function updateSlider() {
    const step = getSlideStep();
    const maxIndex = Math.max(0, totalSlides - slidesToShow);

    if (currentIndex < 0) currentIndex = 0;
    if (currentIndex > maxIndex) currentIndex = maxIndex;

    eventsSlider.style.transition = 'transform 0.45s ease-in-out';
    eventsSlider.style.transform = `translateX(${-currentIndex * step}px)`;

    slides.forEach((slide, idx) => {
      const inActiveGroup = idx >= currentIndex && idx < currentIndex + slidesToShow;
      slide.classList.toggle('active-event', inActiveGroup);
    });
  }

  function setIndex(idx) {
    if (isAnimating) return;
    const maxIndex = Math.max(0, totalSlides - slidesToShow);
    currentIndex = Math.max(0, Math.min(maxIndex, idx));
    isAnimating = true;
    updateSlider();
  }

  eventsSlider.addEventListener('transitionend', () => {
    isAnimating = false;
  });

  prevSlide.addEventListener('click', () => {
    setIndex(currentIndex - slidesToShow);
  });

  nextSlide.addEventListener('click', () => {
    setIndex(currentIndex + slidesToShow);
  });

  slides.forEach((slide, idx) => {
    slide.addEventListener('click', () => setIndex(Math.floor(idx / slidesToShow) * slidesToShow));
  });

  let isTouchDragging = false;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchDeltaX = 0;

  function startAutoSlide() {
    stopAutoSlide();
    autoSlideInterval = setInterval(() => {
      const maxIndex = Math.max(0, totalSlides - slidesToShow);
      setIndex(currentIndex < maxIndex ? currentIndex + 1 : 0);
    }, 7000);
  }

  function stopAutoSlide() {
    if (autoSlideInterval) {
      clearInterval(autoSlideInterval);
      autoSlideInterval = null;
    }
  }

  function onTouchStart(event) {
    if (!event.touches || event.touches.length !== 1) return;
    stopAutoSlide();

    isTouchDragging = true;
    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;
    touchDeltaX = 0;

    eventsSlider.style.transition = 'none';
  }

  function onTouchMove(event) {
    if (!isTouchDragging || !event.touches || event.touches.length !== 1) return;

    const currentX = event.touches[0].clientX;
    const currentY = event.touches[0].clientY;
    touchDeltaX = currentX - touchStartX;
    const touchDeltaY = currentY - touchStartY;

    if (Math.abs(touchDeltaY) > Math.abs(touchDeltaX)) {
      // allow vertical scroll
      return;
    }

    event.preventDefault();

    const step = getSlideStep();
    const translate = -currentIndex * step + touchDeltaX;
    eventsSlider.style.transform = `translateX(${translate}px)`;
  }

  function onTouchEnd() {
    if (!isTouchDragging) return;

    isTouchDragging = false;
    eventsSlider.style.transition = 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)';

    const step = getSlideStep();
    const threshold = step * 0.2;

    if (touchDeltaX < -threshold) {
      setIndex(currentIndex + 1);
    } else if (touchDeltaX > threshold) {
      setIndex(currentIndex - 1);
    } else {
      updateSlider();
    }

    startAutoSlide();
  }

  eventsSlider.addEventListener('touchstart', onTouchStart, { passive: true });
  eventsSlider.addEventListener('touchmove', onTouchMove, { passive: false });
  eventsSlider.addEventListener('touchend', onTouchEnd);
  eventsSlider.addEventListener('touchcancel', onTouchEnd);

  if (eventsSliderWrapper) {
    eventsSliderWrapper.addEventListener('mouseenter', stopAutoSlide);
    eventsSliderWrapper.addEventListener('mouseleave', startAutoSlide);
  }

  window.addEventListener('resize', () => {
    slidesToShow = determineSlidesToShow();
    setIndex(currentIndex);
  });

  updateSlider();
  startAutoSlide();
}

// ===========================
// About Page Slider Support
// ===========================

function setupHorizontalSlider(containerSelector) {
  const container = document.querySelector(containerSelector);
  if (!container) return;

  const slides = Array.from(container.children);
  let currentIndex = 0;
  let isDragging = false;
  let startX = 0;
  let scrollStart = 0;
  let isHovering = false;
  let autoSlideInterval;

  function getSlidesPerView() {
    const width = window.innerWidth;
    if (width < 768) return 1;
    if (width < 1024) return 2;
    return 3;
  }

  function clampIndex(index) {
    const maxIndex = Math.max(0, slides.length - getSlidesPerView());
    return Math.min(maxIndex, Math.max(0, index));
  }

  function updateActiveSlide() {
    slides.forEach((slide, i) => {
      slide.classList.toggle('active-slide', i === currentIndex);
    });
  }

  function scrollToIndex(index) {
    currentIndex = clampIndex(index);
    const target = slides[currentIndex];
    if (!target) return;

    const offsetLeft = target.offsetLeft;
    container.scrollTo({ left: offsetLeft, behavior: 'smooth' });
    updateActiveSlide();
  }

  function nextSlide() {
    scrollToIndex(currentIndex + 1);
  }

  function prevSlide() {
    scrollToIndex(currentIndex - 1);
  }

  function startAutoSlide() {
    clearInterval(autoSlideInterval);
    autoSlideInterval = setInterval(() => {
      if (!isHovering && !isDragging) {
        const maxIndex = Math.max(0, slides.length - getSlidesPerView());
        currentIndex = currentIndex < maxIndex ? currentIndex + 1 : 0;
        scrollToIndex(currentIndex);
      }
    }, 5000);
  }

  function stopAutoSlide() {
    clearInterval(autoSlideInterval);
  }

  function onDragStart(event) {
    isDragging = true;
    container.classList.add('dragging');
    startX = event.type.startsWith('touch') ? event.touches[0].clientX : event.clientX;
    scrollStart = container.scrollLeft;
  }

  function onDragMove(event) {
    if (!isDragging) return;
    const clientX = event.type.startsWith('touch') ? event.touches[0].clientX : event.clientX;
    const delta = startX - clientX;
    container.scrollLeft = scrollStart + delta;
  }

  function onDragEnd() {
    if (!isDragging) return;
    isDragging = false;
    container.classList.remove('dragging');

    const slideWidth = slides[0]?.offsetWidth || 0;
    if (!slideWidth) {
      return;
    }

    const scrolled = container.scrollLeft;
    currentIndex = Math.round(scrolled / (slideWidth + 16));
    scrollToIndex(currentIndex);

    setTimeout(startAutoSlide, 1200);
  }

  container.addEventListener('mouseenter', () => {
    isHovering = true;
    stopAutoSlide();
  });

  container.addEventListener('mouseleave', () => {
    isHovering = false;
    startAutoSlide();
  });

  container.addEventListener('mousedown', onDragStart);
  container.addEventListener('touchstart', onDragStart, { passive: true });

  window.addEventListener('mousemove', onDragMove);
  window.addEventListener('touchmove', onDragMove, { passive: true });

  window.addEventListener('mouseup', onDragEnd);
  window.addEventListener('touchend', onDragEnd);

  window.addEventListener('resize', () => {
    scrollToIndex(currentIndex);
  });

  // Start automatic slide cycling by default
  startAutoSlide();

  // Expose a small API for built-in next/prev button support
  return {
    next: nextSlide,
    prev: prevSlide,
    destroy: () => {
      stopAutoSlide();
    }
  };
}

function setupTestimonialCarousel(sliderSelector, dotsSelector) {
  const slider = document.querySelector(sliderSelector);
  const dotsContainer = document.querySelector(dotsSelector);
  if (!slider || !dotsContainer) return;

  const cards = Array.from(slider.querySelectorAll('.testimonial-card'));
  let activeIndex = 0;
  let autoSlide = null;

  function updateCarousel() {
    cards.forEach((card, idx) => {
      const isActive = idx === activeIndex;
      card.classList.toggle('active', isActive);
      card.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    const positionOffset = (activeIndex - 1) * 7;
    slider.style.transform = `translateX(${positionOffset}%)`;

    const dots = Array.from(dotsContainer.querySelectorAll('.testimonial-dot'));
    dots.forEach((dot, idx) => dot.classList.toggle('active', idx === activeIndex));
  }

  function setActive(index) {
    if (index < 0) index = cards.length - 1;
    if (index >= cards.length) index = 0;
    activeIndex = index;
    updateCarousel();
  }

  function nextActive() {
    setActive(activeIndex + 1);
  }

  function startAutoSlide() {
    stopAutoSlide();
    autoSlide = setInterval(nextActive, 7000);
  }

  function stopAutoSlide() {
    if (autoSlide) {
      clearInterval(autoSlide);
      autoSlide = null;
    }
  }

  cards.forEach((card, idx) => {
    card.addEventListener('click', () => setActive(idx));
    card.addEventListener('mouseenter', () => stopAutoSlide());
    card.addEventListener('mouseleave', () => startAutoSlide());
  });

  slider.addEventListener('mouseenter', stopAutoSlide);
  slider.addEventListener('mouseleave', startAutoSlide);
  dotsContainer.addEventListener('mouseenter', stopAutoSlide);
  dotsContainer.addEventListener('mouseleave', startAutoSlide);

  dotsContainer.innerHTML = '';
  cards.forEach((_, idx) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'testimonial-dot';
    dot.setAttribute('aria-label', `Show testimonial ${idx + 1}`);
    dot.addEventListener('click', () => setActive(idx));
    dotsContainer.appendChild(dot);
  });

  setActive(0);
  startAutoSlide();
}

// ===========================
// About Page Layout Optimization
// ===========================

// Function to equalize card heights in grids for visual balance
function equalizeCardHeights() {
  // Equalize values cards in grid
  const valuesGrid = document.querySelector('.values-grid');
  if (valuesGrid) {
    const valueCards = valuesGrid.querySelectorAll('.value-item');
    let maxHeight = 0;
    valueCards.forEach(card => {
      card.style.minHeight = 'auto'; // Reset
      const height = card.offsetHeight;
      if (height > maxHeight) maxHeight = height;
    });
    valueCards.forEach(card => {
      card.style.minHeight = maxHeight + 'px';
    });
  }

  // Equalize goals list items
  const goalsList = document.querySelector('.goals-list');
  if (goalsList) {
    const goalItems = goalsList.querySelectorAll('.goal-item');
    let maxHeight = 0;
    goalItems.forEach(item => {
      item.style.minHeight = 'auto';
      const height = item.offsetHeight;
      if (height > maxHeight) maxHeight = height;
    });
    goalItems.forEach(item => {
      item.style.minHeight = maxHeight + 'px';
    });
  }

  // Equalize mechanisms steps
  const mechanismsSteps = document.querySelector('.mechanisms-steps');
  if (mechanismsSteps) {
    const stepItems = mechanismsSteps.querySelectorAll('.step-item');
    let maxHeight = 0;
    stepItems.forEach(item => {
      item.style.minHeight = 'auto';
      const height = item.offsetHeight;
      if (height > maxHeight) maxHeight = height;
    });
    stepItems.forEach(item => {
      item.style.minHeight = maxHeight + 'px';
    });
  }

  // Equalize story items for consistent timeline
  const storyTimeline = document.querySelector('.story-timeline');
  if (storyTimeline) {
    const storyItems = storyTimeline.querySelectorAll('.story-item');
    let maxHeight = 0;
    storyItems.forEach(item => {
      item.style.minHeight = 'auto';
      const height = item.offsetHeight;
      if (height > maxHeight) maxHeight = height;
    });
    storyItems.forEach(item => {
      item.style.minHeight = maxHeight + 'px';
    });
  }
}

// Function to adjust spacing and alignment based on screen size
function adjustLayoutSpacing() {
  const aboutBlocks = document.querySelectorAll('.about-block');
  const screenWidth = window.innerWidth;

  aboutBlocks.forEach(block => {
    if (screenWidth < 768) {
      block.style.marginBottom = '30px'; // Reduce spacing on mobile
    } else if (screenWidth < 1024) {
      block.style.marginBottom = '60px'; // Medium spacing on tablet
    } else {
      block.style.marginBottom = '80px'; // Full spacing on desktop
    }
  });

  // Center align about-content on larger screens
  const aboutContents = document.querySelectorAll('.about-content');
  aboutContents.forEach(content => {
    if (screenWidth >= 1024) {
      content.style.maxWidth = '1200px';
      content.style.margin = '0 auto';
    } else {
      content.style.maxWidth = 'none';
      content.style.margin = '0';
    }
  });
}

// Function to ensure proper grid alignment and direction
function optimizeGridLayout() {
  const grids = document.querySelectorAll('.values-grid, .goals-list, .mechanisms-steps');
  grids.forEach(grid => {
    // Ensure grid items are properly aligned
    const items = grid.children;
    Array.from(items).forEach(item => {
      item.style.display = 'flex';
      item.style.flexDirection = 'column';
      item.style.justifyContent = 'space-between';
    });
  });

  // Adjust story timeline direction for better flow
  const storyTimeline = document.querySelector('.story-timeline');
  if (storyTimeline) {
    const screenWidth = window.innerWidth;
    if (screenWidth < 768) {
      storyTimeline.style.flexDirection = 'column';
    } else {
      storyTimeline.style.flexDirection = 'column'; // Keep vertical for timeline effect
    }
  }
}

// Initialize layout optimizations on page load and resize
document.addEventListener('DOMContentLoaded', () => {
  equalizeCardHeights();
  adjustLayoutSpacing();
  optimizeGridLayout();
  setupTestimonialCarousel('#testimonialsSlider', '#testimonialDots');
});

window.addEventListener('resize', () => {
  // Debounce resize events for performance
  clearTimeout(window.resizeTimeout);
  window.resizeTimeout = setTimeout(() => {
    equalizeCardHeights();
    adjustLayoutSpacing();
    optimizeGridLayout();
  }, 250);
});

// ===========================
// Intersection Observer - Scroll Reveal Animation
// ===========================
// Lightweight scroll-reveal effect for .reveal-on-scroll elements
if ('IntersectionObserver' in window) {
  const revealOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
  };

  const revealOnScroll = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Add a small delay for staggered animations
        setTimeout(() => {
          entry.target.classList.add('revealed');
        }, 50);
        observer.unobserve(entry.target);
      }
    });
  }, revealOptions);

  // Observe all reveal-on-scroll elements
  document.querySelectorAll('.reveal-on-scroll').forEach(element => {
    revealOnScroll.observe(element);
  });
}

// ===========================
// Sliding Square Grid Animation
// ===========================
// Custom Intersection Observer for slide-in cards
if ('IntersectionObserver' in window) {
  const slideInOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const slideInObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Add animated class to trigger animations
        entry.target.classList.add('animated');
        observer.unobserve(entry.target);
      }
    });
  }, slideInOptions);

  // Observe all slide-in-card elements
  document.querySelectorAll('.slide-in-card').forEach(card => {
    slideInObserver.observe(card);
  });
}

// ===========================
// Team Data + Dynamic Grid
// ===========================
const teamMembers = [
  {
    name: 'Nechirvan Najeeb Mohammed',
    role: 'Executive Director & Founder',
    photo: 'assets/006.jpg'
  },
  {
    name: 'Kazheen Abduljabar Saeed',
    role: 'Project Manager',
    photo: 'assets/007.jpg'
  },
  {
    name: 'Hivi Mohammed Fathi',
    role: 'Media & Communications Officer',
    photo: 'assets/009.jpg'
  },
  {
    name: 'Eman Jalal Taha',
    role: 'Finance Coordinator',
    photo: 'assets/011.jpg'
  },
  {
    name: 'Derin Ismail Bakr',
    role: 'IT Assistant',
    photo: 'assets/008.PNG'
  },
  {
    name: 'Zayton Abdulqadir Hameed',
    role: 'Activity Facilitator',
    photo: 'assets/010.jpg'
  }
];

function generateBio(member) {
  const base = `As ${member.role.toLowerCase()}, ${member.name} drives high-performance delivery and uplifts others through professional development. `;
  const points = {
    'executive director & founder': [
      'He sets organizational strategy while ensuring inclusivity and long-term impact.',
      'He forms partnerships that scale opportunities for youth leaders.',
      'He mentors senior and junior teams to operate with accountability.',
      'He reinforces the mission to turn ambition into practical achievement.'
    ],
    'project manager': [
      'She manages programs with precision, timelines, and stakeholder alignment.',
      'She improves operational efficiency with adaptive planning and risk mitigation.',
      'She ensures every project delivers measurable impact on youth outcomes.',
      'She empowers teams through clear communication and performance feedback.'
    ],
    'media & communications officer': [
      'She crafts narratives that elevate our mission across channels.',
      'She strengthens brand voice while safeguarding trust with community members.',
      'She drives engagement with consistent, innovative content strategy.',
      'She supports event promotion and storytelling for program success.'
    ],
    'finance coordinator': [
      'She maintains fiscal discipline and strengthens budget transparency.',
      'She supports strategic investment for ambitious program growth.',
      'She provides timely reports to stakeholders and partners.',
      'She optimizes resource allocation while protecting program sustainability.'
    ],
    'it assistant': [
      'He ensures reliable technology systems and secure data workflows.',
      'He supports training platforms and digital learning tools.',
      'He keeps operations running smoothly with proactive troubleshooting.',
      'He assists teams in using efficient tech stacks to scale impact.'
    ],
    'activity facilitator': [
      'He leads interactive sessions that increase participant engagement.',
      'He bridges program goals with real community action steps.',
      'He supports learners with mentorship and practical facilitation.',
      'He captures feedback and helps continuously improve programming.'
    ]
  };

  const key = member.role.toLowerCase();
  const uses = points[key] || [];
  const selected = uses.slice(0, 4);

  return [base.trim(), ...selected].join(' ');
}

function renderTeamGrid() {
  const grid = document.getElementById('team-grid');
  if (!grid) return;

  grid.innerHTML = teamMembers.map(member => {
    const bioText = generateBio(member);
    return `
      <article class="team-card">
        <div class="team-photo-wrapper"><img src="${member.photo}" alt="${member.name}" class="team-photo" /></div>
        <h3>${member.name}</h3>
        <p class="team-role">${member.role}</p>
        <button class="team-info-btn" aria-expanded="false" aria-label="Show bio for ${member.name}"><i class="fas fa-plus"></i></button>
        <div class="team-bio" aria-hidden="true"><p>${bioText}</p></div>
      </article>
    `;
  }).join('');

  setupTeamInfoToggle();
}

function setupTeamInfoToggle() {
  const infoButtons = document.querySelectorAll('.team-info-btn');

  infoButtons.forEach(button => {
    button.addEventListener('click', () => {
      const card = button.closest('.team-card');
      const bio = card.querySelector('.team-bio');
      const isOpen = button.getAttribute('aria-expanded') === 'true';

      if (isOpen) {
        button.setAttribute('aria-expanded', 'false');
        button.querySelector('i').classList.replace('fa-minus', 'fa-plus');
        bio.classList.remove('active');
        window.setTimeout(() => bio.setAttribute('aria-hidden', 'true'), 400);
      } else {
        button.setAttribute('aria-expanded', 'true');
        button.querySelector('i').classList.replace('fa-plus', 'fa-minus');
        bio.setAttribute('aria-hidden', 'false');
        bio.classList.add('active');
      }
    });
  });
}

function loadFooter() {
  // If a footer is already in the HTML, do not attempt dynamic fetch.
  if (document.querySelector('.site-footer')) return;

  fetch('footer.html')
    .then(response => {
      if (!response.ok) {
        throw new Error(`footer.html fetch failed with status ${response.status}`);
      }
      return response.text();
    })
    .then(data => {
      if (data.trim()) {
        document.body.insertAdjacentHTML('beforeend', data);
      }
    })
    .catch(error => console.warn('Footer not loaded (ignored if missing):', error));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    renderTeamGrid();
    loadFooter();
  });
} else {
  renderTeamGrid();
  loadFooter();
}

