// DOM Elements
const stickyHeader = document.getElementById('stickyHeader');
const hero = document.getElementById('hero');
const hamburgerBtn = document.getElementById('hamburgerBtn');
const mobileOverlay = document.getElementById('mobileNavOverlay');
const carouselTrack = document.getElementById('carouselTrack');
const carouselPrev = document.getElementById('carouselPrev');
const carouselNext = document.getElementById('carouselNext');
const carouselDots = document.getElementById('carouselDots');
const zoomPreview = document.getElementById('zoomPreview');
const zoomPreviewImg = document.getElementById('zoomPreviewImg');
const stepCards = document.getElementById('stepCards');
const stepPrev = document.getElementById('stepPrev');
const stepNext = document.getElementById('stepNext');
const currentStepLabel = document.getElementById('currentStep');
const stepProgressBar = document.getElementById('stepProgressBar');
const catalogueForm = document.getElementById('catalogueForm');

/* -------------------------------------------
   1. STICKY HEADER
   ------------------------------------------- */
let lastScrollY = 0;

window.addEventListener('scroll', () => {
  const currentScrollY = window.scrollY;
  const heroBottom = hero.offsetTop + hero.offsetHeight;

  if (currentScrollY > heroBottom) {
    // Scrolling down -> show
    if (currentScrollY > lastScrollY) {
      stickyHeader.classList.add('sticky-header--visible');
    } else {
      // Scrolling up -> hide
      stickyHeader.classList.remove('sticky-header--visible');
    }
  } else {
    // Above hero -> hide
    stickyHeader.classList.remove('sticky-header--visible');
  }

  lastScrollY = currentScrollY;
});


/* -------------------------------------------
   2. MOBILE NAVIGATION
   ------------------------------------------- */
let isNavOpen = false;

function toggleNav() {
  isNavOpen = !isNavOpen;
  hamburgerBtn.classList.toggle('hamburger--active', isNavOpen);
  mobileOverlay.classList.toggle('mobile-nav-overlay--open', isNavOpen);
  document.body.classList.toggle('no-scroll', isNavOpen);
}

if (hamburgerBtn) {
  hamburgerBtn.addEventListener('click', toggleNav);
}

if (mobileOverlay) {
  mobileOverlay.addEventListener('click', (e) => {
    // Close only if clicking the overlay background itself
    if (e.target === mobileOverlay) {
      toggleNav();
    }
  });

  // Close when clicking links
  const links = mobileOverlay.querySelectorAll('a');
  links.forEach(link => {
    link.addEventListener('click', () => {
      if (isNavOpen) toggleNav();
    });
  });
}


/* -------------------------------------------
   3. IMAGE CAROUSEL
   ------------------------------------------- */
let carouselIndex = 0;
let autoSlideTimer;

function updateCarousel() {
  if (!carouselTrack) return;
  
  const cards = carouselTrack.children;
  if (cards.length === 0) return;

  // Find width of one card + gap
  const cardWidth = cards[0].offsetWidth;
  const gap = 24; // 1.5rem gap (var(--sp-6))
  const totalMove = cardWidth + gap;

  carouselTrack.style.transform = `translateX(-${carouselIndex * totalMove}px)`;

  // Update dots
  const dots = carouselDots.querySelectorAll('.carousel__dot');
  dots.forEach((dot, index) => {
    if (index === carouselIndex) {
      dot.classList.add('carousel__dot--active');
    } else {
      dot.classList.remove('carousel__dot--active');
    }
  });

  // Update buttons
  let maxIndex = cards.length - 1;
  if (window.innerWidth >= 1024) maxIndex -= 2; // Show 3 cards on desktop
  else if (window.innerWidth >= 768) maxIndex -= 1; // Show 2 cards on tablet

  carouselPrev.disabled = carouselIndex === 0;
  carouselNext.disabled = carouselIndex >= maxIndex;
}

function nextSlide() {
  const cards = carouselTrack.children;
  let maxIndex = cards.length - 1;
  if (window.innerWidth >= 1024) maxIndex -= 2;
  else if (window.innerWidth >= 768) maxIndex -= 1;

  if (carouselIndex < maxIndex) {
    carouselIndex++;
    updateCarousel();
  } else {
    carouselIndex = 0; // Loop back
    updateCarousel();
  }
}

function prevSlide() {
  if (carouselIndex > 0) {
    carouselIndex--;
    updateCarousel();
  }
}

if (carouselPrev && carouselNext) {
  carouselPrev.addEventListener('click', () => {
    prevSlide();
    resetAutoSlide();
  });
  
  carouselNext.addEventListener('click', () => {
    nextSlide();
    resetAutoSlide();
  });
}

// Generate Dots
if (carouselDots && carouselTrack) {
  const cards = carouselTrack.children;
  let maxIndex = cards.length - 1;
  if (window.innerWidth >= 1024) maxIndex -= 2;
  else if (window.innerWidth >= 768) maxIndex -= 1;

  for (let i = 0; i <= maxIndex; i++) {
    const dot = document.createElement('button');
    dot.classList.add('carousel__dot');
    if (i === 0) dot.classList.add('carousel__dot--active');
    
    dot.addEventListener('click', () => {
      carouselIndex = i;
      updateCarousel();
      resetAutoSlide();
    });
    
    carouselDots.appendChild(dot);
  }
}

// Auto Slide & Touch logic
function resetAutoSlide() {
  clearInterval(autoSlideTimer);
  autoSlideTimer = setInterval(nextSlide, 5000);
}

if (carouselTrack) {
  resetAutoSlide();
  
  let touchStartX = 0;
  carouselTrack.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
    clearInterval(autoSlideTimer);
  });
  
  carouselTrack.addEventListener('touchend', e => {
    let touchEndX = e.changedTouches[0].screenX;
    if (touchStartX - touchEndX > 50) nextSlide(); // Swipe left
    if (touchEndX - touchStartX > 50) prevSlide(); // Swipe right
    resetAutoSlide();
  });
}

window.addEventListener('resize', () => {
  carouselIndex = 0;
  updateCarousel();
});


/* -------------------------------------------
   4. ZOOM PREVIEW
   ------------------------------------------- */
const imageWrappers = document.querySelectorAll('.carousel__img-wrapper');

imageWrappers.forEach(wrapper => {
  const img = wrapper.querySelector('.carousel__img');
  
  wrapper.addEventListener('mouseenter', () => {
    if (window.innerWidth < 1024) return; // Only run on desktop
    zoomPreviewImg.src = img.src;
    zoomPreview.classList.add('zoom-preview--active');
  });

  wrapper.addEventListener('mouseleave', () => {
    zoomPreview.classList.remove('zoom-preview--active');
  });

  wrapper.addEventListener('mousemove', (e) => {
    if (window.innerWidth < 1024) return;
    
    const rect = img.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    zoomPreviewImg.style.transformOrigin = `${x}% ${y}%`;
  });
});


/* -------------------------------------------
   5. MANUFACTURING PROCESS
   ------------------------------------------- */
let currentProcessStep = 1;

function updateProcessStep() {
  if (!stepCards) return;
  const totalSteps = 8;
  
  currentStepLabel.textContent = currentProcessStep;
  stepProgressBar.style.width = `${(currentProcessStep / totalSteps) * 100}%`;

  const cards = stepCards.querySelectorAll('.manufacturing__step-card');
  cards.forEach(card => {
    if (parseInt(card.dataset.step) === currentProcessStep) {
      card.classList.add('manufacturing__step-card--active');
    } else {
      card.classList.remove('manufacturing__step-card--active');
    }
  });

  stepPrev.disabled = currentProcessStep === 1;
  stepNext.disabled = currentProcessStep === totalSteps;
}

if (stepPrev && stepNext) {
  stepPrev.addEventListener('click', () => {
    if (currentProcessStep > 1) {
      currentProcessStep--;
      updateProcessStep();
    }
  });

  stepNext.addEventListener('click', () => {
    if (currentProcessStep < 8) {
      currentProcessStep++;
      updateProcessStep();
    }
  });
  
  updateProcessStep();
}


/* -------------------------------------------
   6. FAQ ACCORDION
   ------------------------------------------- */
const faqItems = document.querySelectorAll('.faq__item');

faqItems.forEach(item => {
  item.addEventListener('toggle', () => {
    if (item.open) {
      // Loop through all items and close the others
      faqItems.forEach(otherItem => {
        if (otherItem !== item && otherItem.open) {
          otherItem.open = false;
        }
      });
    }
  });
});


/* -------------------------------------------
   7. FORM SUBMISSION
   ------------------------------------------- */
if (catalogueForm) {
  catalogueForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = catalogueForm.querySelector('button');
    const emailInput = document.getElementById('catalogueEmail');
    
    if (emailInput.value.includes('@')) {
      const originalText = btn.textContent;
      btn.textContent = '✓ Request Sent!';
      btn.style.backgroundColor = '#059669';
      
      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.backgroundColor = '';
        emailInput.value = '';
      }, 3000);
    }
  });
}


/* -------------------------------------------
   8. SCROLL ANIMATIONS (Intersection Observer)
   ------------------------------------------- */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('reveal--visible');
      if (entry.target.classList.contains('reveal-stagger')) {
        entry.target.classList.add('reveal-stagger--visible');
      }
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal, .reveal-stagger').forEach(el => {
  observer.observe(el);
});
