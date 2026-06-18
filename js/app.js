/* ============================================================
   TravelEase – app.js
   Features:
   1. Sticky header on scroll
   2. Mobile nav toggle
   3. Hero image slider with auto-play
   4. Destination search (hero + services page)
   5. Category filter (services page)
   6. Booking form validation
   7. Booking summary display
   8. Modal confirmation
   9. Newsletter form handling
   10. URL query param — pre-select package
   ============================================================ */

'use strict';

/* ── DOM Ready ── */
document.addEventListener('DOMContentLoaded', function () {
  initHeader();
  initMobileNav();
  initHeroSlider();
  initHeroSearch();
  initPackageFilter();
  initBookingForm();
  initModal();
  initNewsletter();
  prefillPackageFromURL();
});

/* ============================================================
   1. STICKY HEADER
   ============================================================ */
function initHeader() {
  var header = document.getElementById('site-header');
  if (!header) return;

  // Only toggle scrolled state on pages that start transparent (hero page)
  var isHeroPage = header.classList.contains('site-header--hero');
  if (!isHeroPage) return; // solid pages stay solid always

  function onScroll() {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ============================================================
   2. MOBILE NAV TOGGLE
   ============================================================ */
function initMobileNav() {
  var toggle = document.getElementById('nav-toggle');
  var navLinks = document.getElementById('nav-links');
  if (!toggle || !navLinks) return;

  toggle.addEventListener('click', function () {
    var isOpen = navLinks.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  // Close nav when a link is clicked
  navLinks.querySelectorAll('.nav-link').forEach(function (link) {
    link.addEventListener('click', function () {
      navLinks.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Close nav when clicking outside
  document.addEventListener('click', function (e) {
    if (!header && !toggle.contains(e.target) && !navLinks.contains(e.target)) {
      navLinks.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}

/* ============================================================
   3. HERO IMAGE SLIDER
   ============================================================ */
function initHeroSlider() {
  var slides = document.querySelectorAll('.hero-slide');
  var dotsContainer = document.getElementById('slide-dots');
  var prevBtn = document.getElementById('slide-prev');
  var nextBtn = document.getElementById('slide-next');

  if (!slides.length) return;

  var current = 0;
  var total = slides.length;
  var autoTimer = null;

  // Build dots
  if (dotsContainer) {
    dotsContainer.innerHTML = '';
    for (var i = 0; i < total; i++) {
      var dot = document.createElement('button');
      dot.className = 'dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      dot.setAttribute('data-index', i);
      dot.addEventListener('click', function () {
        goTo(parseInt(this.getAttribute('data-index')));
        resetTimer();
      });
      dotsContainer.appendChild(dot);
    }
  }

  function goTo(index) {
    slides[current].classList.remove('active');
    updateDot(current, false);
    current = (index + total) % total;
    slides[current].classList.add('active');
    updateDot(current, true);
  }

  function updateDot(index, active) {
    if (!dotsContainer) return;
    var dots = dotsContainer.querySelectorAll('.dot');
    if (dots[index]) {
      dots[index].classList.toggle('active', active);
    }
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function startTimer() {
    autoTimer = setInterval(next, 5000);
  }

  function resetTimer() {
    clearInterval(autoTimer);
    startTimer();
  }

  if (prevBtn) prevBtn.addEventListener('click', function () { prev(); resetTimer(); });
  if (nextBtn) nextBtn.addEventListener('click', function () { next(); resetTimer(); });

  // Keyboard support
  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { prev(); resetTimer(); }
    if (e.key === 'ArrowRight') { next(); resetTimer(); }
  });

  startTimer();
}

/* ============================================================
   4. HERO SEARCH (redirects to services with query)
   ============================================================ */
function initHeroSearch() {
  var form = document.getElementById('hero-search-form');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var input = document.getElementById('hero-dest');
    var query = input ? input.value.trim() : '';
    if (query) {
      window.location.href = 'services.html?search=' + encodeURIComponent(query);
    } else {
      window.location.href = 'services.html';
    }
  });
}

/* ============================================================
   5. PACKAGE SEARCH + CATEGORY FILTER (services.html)
   ============================================================ */
function initPackageFilter() {
  var searchInput = document.getElementById('pkg-search');
  var filterBtns = document.querySelectorAll('.filter-btn');
  var cards = document.querySelectorAll('#pkg-grid .pkg-card');
  var noResults = document.getElementById('no-results');
  var resultsCount = document.getElementById('results-count');
  var clearBtn = document.getElementById('clear-search');

  if (!cards.length) return;

  var currentFilter = 'all';
  var currentSearch = '';

  // Pre-fill search from URL query param
  var urlParams = new URLSearchParams(window.location.search);
  var searchParam = urlParams.get('search');
  if (searchParam && searchInput) {
    searchInput.value = searchParam;
    currentSearch = searchParam.toLowerCase();
  }

  function applyFilters() {
    var visible = 0;

    cards.forEach(function (card) {
      var category = card.getAttribute('data-category') || '';
      var name = (card.getAttribute('data-name') || '').toLowerCase();
      var desc = (card.querySelector('.pkg-desc') ? card.querySelector('.pkg-desc').textContent : '').toLowerCase();
      var title = (card.querySelector('.pkg-title') ? card.querySelector('.pkg-title').textContent : '').toLowerCase();

      var matchesFilter = (currentFilter === 'all') || (category === currentFilter);
      var matchesSearch = !currentSearch ||
        name.includes(currentSearch) ||
        title.includes(currentSearch) ||
        desc.includes(currentSearch) ||
        category.includes(currentSearch);

      if (matchesFilter && matchesSearch) {
        card.style.display = '';
        visible++;
      } else {
        card.style.display = 'none';
      }
    });

    if (noResults) noResults.hidden = visible > 0;
    if (resultsCount) {
      resultsCount.textContent = visible + ' package' + (visible !== 1 ? 's' : '') + ' found';
    }
  }

  // Search input
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      currentSearch = this.value.trim().toLowerCase();
      applyFilters();
    });
  }

  // Category filter buttons
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) { b.classList.remove('active'); });
      this.classList.add('active');
      currentFilter = this.getAttribute('data-filter');
      applyFilters();
    });
  });

  // Clear search button
  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      currentSearch = '';
      currentFilter = 'all';
      if (searchInput) searchInput.value = '';
      filterBtns.forEach(function (b) { b.classList.remove('active'); });
      var allBtn = document.querySelector('.filter-btn[data-filter="all"]');
      if (allBtn) allBtn.classList.add('active');
      applyFilters();
    });
  }

  applyFilters();
}

/* ============================================================
   6. BOOKING FORM VALIDATION + 7. SUMMARY + 8. MODAL
   ============================================================ */
function initBookingForm() {
  var form = document.getElementById('booking-form');
  if (!form) return;

  var summaryBox = document.getElementById('booking-summary');
  var summaryGrid = document.getElementById('summary-grid');

  /* ── Validation helpers ── */
  function showError(fieldId, errorId, message) {
    var field = document.getElementById(fieldId);
    var errEl = document.getElementById(errorId);
    if (field) field.classList.add('error');
    if (errEl) errEl.textContent = message;
  }

  function clearError(fieldId, errorId) {
    var field = document.getElementById(fieldId);
    var errEl = document.getElementById(errorId);
    if (field) field.classList.remove('error');
    if (errEl) errEl.textContent = '';
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function isValidPhone(phone) {
    return /^[+\d\s\-()]{7,20}$/.test(phone);
  }

  function isValidDate(dateStr) {
    if (!dateStr) return false;
    var selected = new Date(dateStr);
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    return selected >= today;
  }

  /* ── Real-time validation on blur ── */
  function addBlurValidation(fieldId, errorId, validateFn) {
    var field = document.getElementById(fieldId);
    if (!field) return;
    field.addEventListener('blur', function () {
      var result = validateFn(this.value);
      if (result) {
        showError(fieldId, errorId, result);
      } else {
        clearError(fieldId, errorId);
      }
    });
    field.addEventListener('input', function () {
      clearError(fieldId, errorId);
    });
  }

  addBlurValidation('full-name', 'full-name-error', function (val) {
    if (!val.trim()) return 'Full name is required.';
    if (val.trim().length < 2) return 'Please enter your full name.';
    return '';
  });

  addBlurValidation('email', 'email-error', function (val) {
    if (!val.trim()) return 'Email address is required.';
    if (!isValidEmail(val)) return 'Please enter a valid email address.';
    return '';
  });

  addBlurValidation('phone', 'phone-error', function (val) {
    if (!val.trim()) return 'Contact number is required.';
    if (!isValidPhone(val)) return 'Please enter a valid phone number.';
    return '';
  });

  addBlurValidation('travel-date', 'date-error', function (val) {
    if (!val) return 'Please select a preferred travel date.';
    if (!isValidDate(val)) return 'Travel date must be today or in the future.';
    return '';
  });

  addBlurValidation('travelers', 'travelers-error', function (val) {
    if (!val) return 'Number of travelers is required.';
    var n = parseInt(val);
    if (isNaN(n) || n < 1) return 'Must be at least 1 traveler.';
    if (n > 50) return 'Maximum 50 travelers per booking.';
    return '';
  });

  var packageSel = document.getElementById('package');
  if (packageSel) {
    packageSel.addEventListener('change', function () {
      clearError('package', 'package-error');
    });
  }

  /* ── Full form validation on submit ── */
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var hasErrors = false;

    // Full Name
    var nameVal = document.getElementById('full-name') ? document.getElementById('full-name').value.trim() : '';
    if (!nameVal || nameVal.length < 2) {
      showError('full-name', 'full-name-error', 'Full name is required (minimum 2 characters).');
      hasErrors = true;
    } else {
      clearError('full-name', 'full-name-error');
    }

    // Email
    var emailVal = document.getElementById('email') ? document.getElementById('email').value.trim() : '';
    if (!emailVal) {
      showError('email', 'email-error', 'Email address is required.');
      hasErrors = true;
    } else if (!isValidEmail(emailVal)) {
      showError('email', 'email-error', 'Please enter a valid email address.');
      hasErrors = true;
    } else {
      clearError('email', 'email-error');
    }

    // Phone
    var phoneVal = document.getElementById('phone') ? document.getElementById('phone').value.trim() : '';
    if (!phoneVal) {
      showError('phone', 'phone-error', 'Contact number is required.');
      hasErrors = true;
    } else if (!isValidPhone(phoneVal)) {
      showError('phone', 'phone-error', 'Please enter a valid phone number.');
      hasErrors = true;
    } else {
      clearError('phone', 'phone-error');
    }

    // Package
    var pkgVal = document.getElementById('package') ? document.getElementById('package').value : '';
    if (!pkgVal) {
      showError('package', 'package-error', 'Please select a tour package.');
      hasErrors = true;
    } else {
      clearError('package', 'package-error');
    }

    // Date
    var dateVal = document.getElementById('travel-date') ? document.getElementById('travel-date').value : '';
    if (!dateVal) {
      showError('travel-date', 'date-error', 'Preferred travel date is required.');
      hasErrors = true;
    } else if (!isValidDate(dateVal)) {
      showError('travel-date', 'date-error', 'Travel date must be today or in the future.');
      hasErrors = true;
    } else {
      clearError('travel-date', 'date-error');
    }

    // Travelers
    var travelersVal = document.getElementById('travelers') ? document.getElementById('travelers').value : '';
    var travelersNum = parseInt(travelersVal);
    if (!travelersVal) {
      showError('travelers', 'travelers-error', 'Number of travelers is required.');
      hasErrors = true;
    } else if (isNaN(travelersNum) || travelersNum < 1) {
      showError('travelers', 'travelers-error', 'Must be at least 1 traveler.');
      hasErrors = true;
    } else if (travelersNum > 50) {
      showError('travelers', 'travelers-error', 'Maximum 50 travelers per booking.');
      hasErrors = true;
    } else {
      clearError('travelers', 'travelers-error');
    }

    // Terms
    var termsChecked = document.getElementById('agree-terms') ? document.getElementById('agree-terms').checked : false;
    if (!termsChecked) {
      var termsErr = document.getElementById('terms-error');
      if (termsErr) termsErr.textContent = 'You must agree to the Terms & Conditions.';
      hasErrors = true;
    } else {
      var termsErrClear = document.getElementById('terms-error');
      if (termsErrClear) termsErrClear.textContent = '';
    }

    if (hasErrors) {
      // Scroll to first error
      var firstError = form.querySelector('.error');
      if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // ── All valid: show summary ──
    var messageVal = document.getElementById('message') ? document.getElementById('message').value.trim() : '';
    var formattedDate = dateVal ? new Date(dateVal + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '';

    var summaryData = [
      { label: 'Full Name', value: nameVal },
      { label: 'Email', value: emailVal },
      { label: 'Contact', value: phoneVal },
      { label: 'Package', value: pkgVal },
      { label: 'Travel Date', value: formattedDate },
      { label: 'Travelers', value: travelersNum + ' person' + (travelersNum !== 1 ? 's' : '') },
      { label: 'Message', value: messageVal || '—' }
    ];

    if (summaryGrid) {
      summaryGrid.innerHTML = summaryData.map(function (row) {
        return '<div class="summary-row"><span>' + row.label + '</span><span>' + escapeHtml(row.value) + '</span></div>';
      }).join('');
    }

    if (summaryBox) {
      summaryBox.hidden = false;
      summaryBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // Show modal
    showModal(
      'Booking Confirmed!',
      'Thank you, ' + escapeHtml(nameVal) + '! Your booking for <strong>' + escapeHtml(pkgVal) + '</strong> has been received. Our team will contact you at ' + escapeHtml(emailVal) + ' within 24 hours.'
    );

    // Reset form
    form.reset();
  });
}

/* ============================================================
   8. MODAL
   ============================================================ */
function initModal() {
  var overlay = document.getElementById('modal-overlay');
  var closeBtn = document.getElementById('modal-close');
  var okBtn = document.getElementById('modal-ok');

  if (!overlay) return;

  function closeModal() {
    overlay.hidden = true;
    document.body.style.overflow = '';
  }

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (okBtn) okBtn.addEventListener('click', closeModal);

  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) closeModal();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !overlay.hidden) closeModal();
  });
}

function showModal(title, message) {
  var overlay = document.getElementById('modal-overlay');
  var titleEl = document.getElementById('modal-title');
  var msgEl = document.getElementById('modal-msg');

  if (!overlay) return;

  if (titleEl) titleEl.textContent = title;
  if (msgEl) msgEl.innerHTML = message;

  overlay.hidden = false;
  document.body.style.overflow = 'hidden';

  var okBtn = document.getElementById('modal-ok');
  if (okBtn) okBtn.focus();
}

/* ============================================================
   9. NEWSLETTER FORM
   ============================================================ */
function initNewsletter() {
  var forms = document.querySelectorAll('.nl-form');
  forms.forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = form.querySelector('input[type="email"]');
      var email = input ? input.value.trim() : '';
      if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showModal('Subscribed!', 'Thank you for subscribing! You\'ll start receiving exclusive travel deals and tips at <strong>' + escapeHtml(email) + '</strong>.');
        form.reset();
      }
    });
  });
}

/* ============================================================
   10. PRE-FILL PACKAGE FROM URL (?package=...)
   ============================================================ */
function prefillPackageFromURL() {
  var pkgSelect = document.getElementById('package');
  if (!pkgSelect) return;

  var urlParams = new URLSearchParams(window.location.search);
  var packageParam = urlParams.get('package');
  if (!packageParam) return;

  var decoded = decodeURIComponent(packageParam);
  var options = pkgSelect.querySelectorAll('option');
  options.forEach(function (opt) {
    if (opt.value.toLowerCase() === decoded.toLowerCase() ||
        opt.value.replace(/\s+/g, ' ').toLowerCase() === decoded.replace(/\+/g, ' ').toLowerCase()) {
      opt.selected = true;
    }
  });
}

/* ============================================================
   UTILITY
   ============================================================ */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
