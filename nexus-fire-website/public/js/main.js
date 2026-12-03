const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.primary-navigation');
const preloader = document.querySelector('#site-preloader');
const siteHeader = document.querySelector('.site-header');
const scrollProgressFill = document.querySelector('.scroll-progress-fill');
const parallaxImages = document.querySelectorAll('.parallax-img');
const parallaxStates = Array.from(parallaxImages, (image) => ({ image, currentY: 0 }));
const prefersReducedMotion = window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let scrollFrame = 0;
let lastScrollY = window.scrollY || window.pageYOffset;
let lastFrameTime = performance.now();
let scrollDirection = lastScrollY > 0 ? 'up' : 'down';
let smoothedScrollVelocity = 0;
document.documentElement.dataset.scrollDir = scrollDirection;

const updateScrollEffects = () => {
  scrollFrame = 0;
  const scrollY = window.scrollY || window.pageYOffset;
  const now = performance.now();
  const deltaY = scrollY - lastScrollY;
  const elapsed = Math.max(now - lastFrameTime, 1);

  if (deltaY !== 0) scrollDirection = deltaY > 0 ? 'down' : 'up';
  document.documentElement.dataset.scrollDir = scrollDirection;
  smoothedScrollVelocity += (deltaY / elapsed - smoothedScrollVelocity) * 0.2;
  document.documentElement.style.setProperty('--scroll-velocity', smoothedScrollVelocity.toFixed(3));
  lastScrollY = scrollY;
  lastFrameTime = now;

  if (siteHeader) {
    siteHeader.classList.toggle('is-compact', scrollY > 40);

    if (!prefersReducedMotion) {
      const menuIsOpen = menuToggle && menuToggle.getAttribute('aria-expanded') === 'true';
      const shouldShow = scrollY < 100 || scrollDirection === 'up' || menuIsOpen;
      const shouldHide = scrollY > 120 && scrollDirection === 'down' && !menuIsOpen;

      if (shouldShow) {
        siteHeader.classList.remove('is-hidden');
        siteHeader.classList.toggle('is-scroll-visible', scrollY >= 100 || menuIsOpen);
      } else if (shouldHide) {
        siteHeader.classList.add('is-hidden');
        siteHeader.classList.remove('is-scroll-visible');
      }
    }
  }

  if (scrollProgressFill) {
    const scrollableHeight = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
    const progress = scrollableHeight ? Math.min(scrollY / scrollableHeight, 1) : 0;
    scrollProgressFill.style.setProperty('--scroll-progress', progress.toFixed(4));
  }

  let parallaxIsSettling = false;
  if (!prefersReducedMotion && parallaxStates.length) {
    const viewportHeight = window.innerHeight;
    const viewportCenter = viewportHeight / 2;

    parallaxStates.forEach((state) => {
      const { image } = state;
      const frame = image.closest('.photo-reveal') || image;
      const bounds = frame.getBoundingClientRect();
      const distanceFromCenter = bounds.top + bounds.height / 2 - viewportCenter;
      const normalizedDistance = Math.max(-1, Math.min(1, distanceFromCenter / ((viewportHeight + bounds.height) / 2)));
      const targetY = normalizedDistance * 22;
      state.currentY += (targetY - state.currentY) * 0.08;

      if (Math.abs(targetY - state.currentY) < 0.05) {
        state.currentY = targetY;
      } else {
        parallaxIsSettling = true;
      }

      image.style.setProperty('--parallax-y', `${state.currentY.toFixed(2)}px`);
    });
  }

  if (parallaxIsSettling || Math.abs(smoothedScrollVelocity) > 0.01) requestScrollUpdate();
};

const requestScrollUpdate = () => {
  if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScrollEffects);
};

window.addEventListener('scroll', requestScrollUpdate, { passive: true });
window.addEventListener('resize', requestScrollUpdate, { passive: true });
window.addEventListener('load', requestScrollUpdate, { once: true });
requestScrollUpdate();

if (preloader) {
  const rememberPreloaderShown = () => {
    try {
      window.sessionStorage.setItem('nexusPreloaderShown', 'true');
    } catch (error) {
      console.warn('Unable to save the preloader session state.', error);
    }
  };

  if (prefersReducedMotion) {
    preloader.remove();
    rememberPreloaderShown();
  } else if (preloader.classList.contains('preloader-hidden')) {
    preloader.remove();
  } else {
    const startedAt = Date.now();
    let readyHandled = false;
    let fallbackTimer;

    const hidePreloader = () => {
      preloader.classList.add('preloader-hidden');
      preloader.setAttribute('aria-hidden', 'true');
      rememberPreloaderShown();
      window.setTimeout(() => preloader.remove(), 650);
    };

    const handlePageReady = () => {
      if (readyHandled) return;
      readyHandled = true;
      window.clearTimeout(fallbackTimer);
      window.setTimeout(hidePreloader, Math.max(0, 2200 - (Date.now() - startedAt)));
    };

    window.addEventListener('load', handlePageReady, { once: true });
    fallbackTimer = window.setTimeout(handlePageReady, 2800);
    if (document.readyState === 'complete') handlePageReady();
  }
}

document.querySelectorAll('.service-photo img').forEach((image) => {
  const removeUnavailableImage = () => {
    if (image.complete && image.naturalWidth === 0) image.remove();
  };

  image.addEventListener('error', () => image.remove(), { once: true });
  removeUnavailableImage();
});

const revealElements = document.querySelectorAll('.reveal, .reveal-up, .reveal-stagger');

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  revealElements.forEach((element) => element.classList.add('is-visible'));
} else if (revealElements.length) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const element = entry.target;
      const isVisible = element.classList.contains('is-visible');
      const isWellOutsideViewport = entry.boundingClientRect.top > window.innerHeight + 60 ||
        entry.boundingClientRect.bottom < -60;
      const shouldShow = entry.isIntersecting && !isVisible;
      const shouldHide = !entry.isIntersecting && isVisible && isWellOutsideViewport;
      if (!shouldShow && !shouldHide) return;

      const now = performance.now();
      const lastRevealTime = Number(element.dataset.lastRevealTime);
      if (Number.isFinite(lastRevealTime) && now - lastRevealTime < 100) return;

      element.classList.toggle('is-visible', shouldShow);
      element.dataset.lastRevealTime = String(now);
    });
  }, { threshold: 0.06, rootMargin: '0px 0px 0px 0px' });

  revealElements.forEach((element) => revealObserver.observe(element));
  document.documentElement.classList.add('motion-ready');
}

document.querySelectorAll('[data-service-showcase]').forEach((showcase) => {
  const choices = showcase.querySelectorAll('[data-service-index]');
  const panels = showcase.querySelectorAll('[data-service-panel]');
  if (!choices.length || !panels.length) return;

  const activateService = (activeIndex) => {
    choices.forEach((choice) => {
      const isActive = Number(choice.dataset.serviceIndex) === activeIndex;
      choice.classList.toggle('is-active', isActive);
      choice.setAttribute('aria-pressed', String(isActive));
    });

    panels.forEach((panel) => {
      const isActive = Number(panel.dataset.servicePanel) === activeIndex;
      panel.classList.toggle('is-active', isActive);
      panel.setAttribute('aria-hidden', String(!isActive));
      panel.toggleAttribute('inert', !isActive);
    });
  };

  choices.forEach((choice) => {
    const activate = () => activateService(Number(choice.dataset.serviceIndex));
    choice.addEventListener('click', activate);
    choice.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'touch') activate();
    });
  });
});

document.querySelectorAll('[data-approach-selector]').forEach((selector) => {
  const steps = selector.querySelectorAll('[data-approach-step]');
  const details = selector.querySelectorAll('[data-approach-detail]');
  if (!steps.length) return;

  const activateStep = (activeIndex) => {
    steps.forEach((step) => {
      const isActive = Number(step.dataset.approachStep) === activeIndex;
      step.classList.toggle('is-active', isActive);
      step.setAttribute('aria-pressed', String(isActive));
    });

    selector.style.setProperty('--step-progress', `${((activeIndex + 1) / steps.length) * 100}%`);

    const stageButtons = selector.querySelectorAll('.process-stage');
    stageButtons.forEach((stage) => {
      const stageIndex = Number(stage.dataset.approachStep);
      stage.classList.toggle('is-active', stageIndex === activeIndex);
      stage.classList.toggle('is-complete', stageIndex < activeIndex);
      stage.setAttribute('aria-pressed', String(stageIndex === activeIndex));
    });
    selector.querySelectorAll('.readiness-mobile-step').forEach((step) => {
      const stepIndex = Number(step.dataset.approachStep);
      step.classList.toggle('is-complete', stepIndex < activeIndex);
    });

    details.forEach((detail) => {
      const isActive = Number(detail.dataset.approachDetail) === activeIndex;
      detail.classList.toggle('is-active', isActive);
      detail.setAttribute('aria-hidden', String(!isActive));
      detail.toggleAttribute('inert', !isActive);
    });
  };

  steps.forEach((step) => {
    const activate = () => activateStep(Number(step.dataset.approachStep));
    step.addEventListener('click', activate);
    step.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        activate();
      }
    });
    step.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'touch') activate();
    });
  });

  activateStep(0);
});

document.querySelectorAll('[data-consultation-wizard]').forEach((form) => {
  const steps = Array.from(form.querySelectorAll('[data-consultation-step]'));
  const progressItems = Array.from(form.querySelectorAll('[data-consultation-progress]'));
  const serviceGroup = form.querySelector('[data-consultation-service-group]');
  const sendingOverlay = form.querySelector('[data-consultation-sending-overlay]');
  const submitButton = form.querySelector('[data-consultation-submit]');
  const submitLabel = form.querySelector('[data-submit-label]');
  const submitSpinner = form.querySelector('[data-submit-spinner]');
  const submitArrow = form.querySelector('[data-submit-arrow]');
  if (!steps.length || !progressItems.length) return;

  let currentStep = Math.min(Math.max(Number(form.dataset.currentStep) || 1, 1), steps.length);
  let isSubmitting = false;

  const updateChoiceCards = (container) => {
    container.querySelectorAll('.consultation-choice-card').forEach((card) => {
      const input = card.querySelector('input');
      card.classList.toggle('is-selected', Boolean(input && input.checked));
    });
  };

  form.querySelectorAll('.consultation-choice-grid, .walkthrough-choice').forEach(updateChoiceCards);

  const isValidEmail = (email) => /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i.test(email);
  const isValidSingaporePhone = (phone) => /^(?:\+?65[\s-]?)?[689]\d{3}[\s-]?\d{4}$/.test(String(phone || '').trim());

  const setFieldError = (fieldName, message) => {
    const error = form.querySelector(`[data-field-error="${fieldName}"]`);
    const group = form.querySelector(`[data-field-group="${fieldName}"]`);
    const controls = Array.from(form.querySelectorAll(`[name="${fieldName}"]`));
    if (error) {
      error.textContent = message;
      error.hidden = !message;
    }
    if (group) group.setAttribute('aria-invalid', String(Boolean(message)));
    controls.forEach((control) => {
      control.setAttribute('aria-invalid', String(Boolean(message)));
      control.setCustomValidity(message);
    });
  };

  const getControlError = (control) => {
    const value = control.value.trim();
    if (!value) return 'This field is required.';
    if (control.type === 'email' && (!isValidEmail(value) || control.validity.typeMismatch)) {
      return 'Enter a valid email address, such as name@example.com.';
    }
    if (control.name === 'phone' && !isValidSingaporePhone(value)) {
      return 'Enter an 8-digit Singapore number starting with 6, 8, or 9 (you may include +65).';
    }
    if (control.minLength > 0 && value.length < control.minLength) {
      return `Enter at least ${control.minLength} characters.`;
    }
    if (control.maxLength > 0 && value.length > control.maxLength) {
      return `Enter no more than ${control.maxLength} characters.`;
    }
    if (control.validity.tooLong) return 'This entry is too long.';
    return '';
  };

  const setStep = (stepNumber, focusStep = false) => {
    currentStep = Math.min(Math.max(stepNumber, 1), steps.length);
    form.dataset.currentStep = String(currentStep);

    steps.forEach((step) => {
      const isActive = Number(step.dataset.consultationStep) === currentStep;
      step.hidden = !isActive;
      step.classList.toggle('is-entering', isActive);
    });

    progressItems.forEach((item) => {
      const itemStep = Number(item.dataset.consultationProgress);
      item.classList.toggle('is-active', itemStep === currentStep);
      item.classList.toggle('is-complete', itemStep < currentStep);
      if (itemStep === currentStep) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });

    window.requestAnimationFrame(() => {
      steps[currentStep - 1].classList.remove('is-entering');
      if (focusStep) steps[currentStep - 1].querySelector('legend').focus({ preventScroll: true });
    });
  };

  const validateStep = (stepNumber, reportValidity = true) => {
    const step = steps[stepNumber - 1];
    if (!step) return true;

    if (stepNumber === 1) {
      const premise = step.querySelector('input[name="premise"]:checked');
      const teamSize = step.querySelector('select[name="teamSize"]');
      const premiseError = premise ? '' : 'Select the premise or sector type that best matches your site.';
      const teamSizeError = teamSize && teamSize.value ? '' : 'Select an estimated number of staff or fire wardens.';
      setFieldError('premise', premiseError);
      setFieldError('teamSize', teamSizeError);
      const firstInvalid = premiseError
        ? step.querySelector('input[name="premise"]')
        : teamSizeError ? teamSize : null;
      if (firstInvalid && reportValidity) firstInvalid.focus();
      return !firstInvalid;
    }

    if (stepNumber === 2) {
      const hasService = step.querySelector('input[name="services"]:checked');
      const message = hasService ? '' : 'Select at least one solution required.';
      setFieldError('services', message);
      if (!hasService && reportValidity) step.querySelector('input[name="services"]').focus();
      return Boolean(hasService);
    }

    let firstInvalid = null;
    step.querySelectorAll('input[required], select[required], textarea[required]').forEach((control) => {
      const message = getControlError(control);
      setFieldError(control.name, message);
      if (message && !firstInvalid) firstInvalid = control;
    });
    if (firstInvalid && reportValidity) firstInvalid.focus();
    return !firstInvalid;
  };

  form.querySelectorAll('[data-consultation-next]').forEach((button) => {
    button.addEventListener('click', () => {
      if (validateStep(currentStep)) setStep(currentStep + 1, true);
    });
  });

  form.querySelectorAll('[data-consultation-back]').forEach((button) => {
    button.addEventListener('click', () => setStep(currentStep - 1, true));
  });

  if (serviceGroup) {
    serviceGroup.addEventListener('change', () => {
      updateChoiceCards(serviceGroup);
      if (serviceGroup.querySelector('input[name="services"]:checked')) {
        setFieldError('services', '');
      }
    });
  }

  form.querySelectorAll('input[type="radio"], .walkthrough-choice input').forEach((input) => {
    input.addEventListener('change', () => {
      updateChoiceCards(input.closest('.consultation-choice-grid') || input.closest('.walkthrough-choice'));
      if (input.name === 'premise') setFieldError('premise', '');
    });
  });

  form.querySelectorAll('input, select, textarea').forEach((control) => {
    const clearIfValid = () => {
      const message = getControlError(control);
      if (!message) setFieldError(control.name, '');
    };
    control.addEventListener('input', clearIfValid);
    control.addEventListener('change', clearIfValid);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (currentStep < 3) {
      if (validateStep(currentStep)) setStep(currentStep + 1, true);
      return;
    }

    if (!validateStep(3, false)) {
      setStep(3);
      validateStep(3);
      return;
    }

    for (let stepNumber = 1; stepNumber < 3; stepNumber += 1) {
      if (validateStep(stepNumber, false)) continue;
      setStep(stepNumber);
      validateStep(stepNumber);
      return;
    }

    isSubmitting = true;
    form.setAttribute('aria-busy', 'true');
    submitButton.disabled = true;
    submitLabel.textContent = 'Submitting request...';
    submitSpinner.hidden = false;
    submitArrow.hidden = true;
    sendingOverlay.hidden = false;
    sendingOverlay.setAttribute('aria-hidden', 'false');
    window.setTimeout(() => form.submit(), 1150);
  });

  setStep(currentStep);
});

document.querySelectorAll('.general-enquiry-form').forEach((form) => {
  const isValidEmail = (email) => /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i.test(email);
  const getError = (control) => {
    const value = control.value.trim();
    if (!value) return 'This field is required.';
    if (control.type === 'email' && (!isValidEmail(value) || control.validity.typeMismatch)) {
      return 'Enter a valid email address, such as name@example.com.';
    }
    if (control.minLength > 0 && value.length < control.minLength) {
      return `Enter at least ${control.minLength} characters.`;
    }
    if (control.maxLength > 0 && value.length > control.maxLength) {
      return `Enter no more than ${control.maxLength} characters.`;
    }
    return '';
  };
  const showError = (control, message) => {
    const error = form.querySelector(`[data-field-error="${control.name}"]`);
    if (error) {
      error.textContent = message;
      error.hidden = !message;
    }
    control.setAttribute('aria-invalid', String(Boolean(message)));
    control.setCustomValidity(message);
  };

  form.addEventListener('submit', (event) => {
    let firstInvalid = null;
    form.querySelectorAll('input[required], textarea[required]').forEach((control) => {
      const message = getError(control);
      showError(control, message);
      if (message && !firstInvalid) firstInvalid = control;
    });

    if (firstInvalid) {
      event.preventDefault();
      firstInvalid.focus();
    }
  });

  form.querySelectorAll('input, textarea').forEach((control) => {
    const clearIfValid = () => {
      if (!getError(control)) showError(control, '');
    };
    control.addEventListener('input', clearIfValid);
    control.addEventListener('change', clearIfValid);
  });
});

if (menuToggle && navigation) {
  const closeMenu = () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
    navigation.classList.remove('is-open');
    document.body.classList.remove('menu-open');
  };

  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
    navigation.classList.toggle('is-open', !isOpen);
    document.body.classList.toggle('menu-open', !isOpen);
  });

  navigation.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });

  document.addEventListener('click', (event) => {
    if (!navigation.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
  });
}
