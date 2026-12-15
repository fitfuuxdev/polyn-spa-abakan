(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const body = document.body;
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const prefersReduced = () => reducedMotion.matches;
  const formatNumber = (value) => value.toLocaleString('ru-RU');
  const formatPrice = (value) => `${formatNumber(value)}\u00A0₽`;

  const header = $('#site-header');
  const scrollProgress = $('.scroll-progress span');
  const hero = $('.hero');
  const heroArch = $('.hero__photo--main');
  const toast = $('#toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3400);
  }

  function onScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 24);
    const doc = root;
    const max = doc.scrollHeight - window.innerHeight;
    if (scrollProgress) {
      scrollProgress.style.width = `${max > 0 ? Math.max(0, Math.min(100, (y / max) * 100)) : 0}%`;
    }
    if (heroArch && window.innerWidth > 960 && !prefersReduced()) {
      heroArch.style.translate = `0 ${Math.min(y * 0.04, 26).toFixed(1)}px`;
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const navToggle = $('.nav-toggle');
  const mobileNav = $('#mobile-nav');

  function closeMenu(returnFocus = true) {
    if (!body.classList.contains('menu-open')) return;
    body.classList.remove('menu-open');
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Открыть меню');
      if (returnFocus) navToggle.focus({ preventScroll: true });
    }
    if (mobileNav) {
      mobileNav.setAttribute('aria-hidden', 'true');
      mobileNav.inert = true;
    }
  }

  function openMenu() {
    body.classList.add('menu-open');
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', 'true');
      navToggle.setAttribute('aria-label', 'Закрыть меню');
    }
    if (mobileNav) {
      mobileNav.setAttribute('aria-hidden', 'false');
      mobileNav.inert = false;
      window.setTimeout(() => {
        const firstLink = $('.mobile-nav__links a', mobileNav);
        if (firstLink) firstLink.focus({ preventScroll: true });
      }, 120);
    }
  }

  if (mobileNav) mobileNav.inert = true;

  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', () => {
      if (body.classList.contains('menu-open')) closeMenu();
      else openMenu();
    });
    $$('.mobile-nav__links a', mobileNav).forEach((link) => {
      link.addEventListener('click', () => {
        body.classList.remove('menu-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Открыть меню');
        mobileNav.setAttribute('aria-hidden', 'true');
        mobileNav.inert = true;
      });
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1024 && body.classList.contains('menu-open')) closeMenu(false);
    });
  }

  if (finePointer.matches && !prefersReduced()) {
    const cursor = $('.cursor');
    if (cursor) {
      const cursorLabel = $('.cursor__label', cursor);
      let targetX = window.innerWidth / 2;
      let targetY = window.innerHeight / 2;
      let currentX = targetX;
      let currentY = targetY;
      let active = false;
      let rafId = null;

      const interactiveSelector = 'a, button, input, select, textarea, [data-cursor]';

      const cursorTick = () => {
        currentX += (targetX - currentX) * 0.22;
        currentY += (targetY - currentY) * 0.22;
        cursor.style.left = `${currentX.toFixed(1)}px`;
        cursor.style.top = `${currentY.toFixed(1)}px`;
        rafId = window.requestAnimationFrame(cursorTick);
      };

      document.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch' || prefersReduced()) return;
        targetX = event.clientX;
        targetY = event.clientY;
        if (!active) {
          active = true;
          cursor.classList.add('is-active');
          if (!rafId) rafId = window.requestAnimationFrame(cursorTick);
        }
        const target = event.target instanceof Element ? event.target.closest(interactiveSelector) : null;
        const label = target && target.dataset ? target.dataset.cursor : '';
        cursor.classList.toggle('is-hover', Boolean(target) && !label);
        cursor.classList.toggle('is-label', Boolean(label));
        if (label && cursorLabel) cursorLabel.textContent = label;
      }, { passive: true });

      document.addEventListener('pointerleave', () => {
        active = false;
        cursor.classList.remove('is-active');
      });
    }
  }

  if (finePointer.matches && !prefersReduced()) {
    $$('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (event) => {
        if (prefersReduced()) return;
        const rect = el.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) / rect.width;
        const y = (event.clientY - rect.top - rect.height / 2) / rect.height;
        el.style.transform = `translate(${(x * 6).toFixed(1)}px, ${(y * 4).toFixed(1)}px)`;
      }, { passive: true });
      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });

    $$('.tilt, .gallery__item').forEach((el) => {
      el.addEventListener('pointermove', (event) => {
        if (prefersReduced()) return;
        const rect = el.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        const strength = el.classList.contains('gallery__item') ? 2.4 : 4.2;
        el.style.setProperty('--ry', `${(x * strength * 2).toFixed(2)}deg`);
        el.style.setProperty('--rx', `${(-y * strength * 2).toFixed(2)}deg`);
      }, { passive: true });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
  }

  if (hero && finePointer.matches) {
    hero.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch' || prefersReduced()) return;
      const rect = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`);
      hero.style.setProperty('--my', `${(((event.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`);
    }, { passive: true });
  }

  const revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !prefersReduced()) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -7% 0px' });
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  function formatCounter(value, decimals) {
    return value.toLocaleString('ru-RU', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  function animateCounter(el) {
    const target = Number.parseFloat(el.dataset.count || '0');
    const decimals = Number.parseInt(el.dataset.decimals || '0', 10);
    const duration = 1500;
    const startTime = performance.now();

    if (prefersReduced() || !Number.isFinite(target)) {
      el.textContent = formatCounter(target || 0, decimals);
      return;
    }

    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatCounter(target * eased, decimals);
      if (progress < 1) window.requestAnimationFrame(step);
      else el.textContent = formatCounter(target, decimals);
    };
    window.requestAnimationFrame(step);
  }

  const countEls = $$('[data-count]');
  countEls.forEach((el) => {
    const decimals = Number.parseInt(el.dataset.decimals || '0', 10);
    if (!prefersReduced()) el.textContent = formatCounter(0, decimals);
  });
  if ('IntersectionObserver' in window && !prefersReduced()) {
    const countObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });
    countEls.forEach((el) => countObserver.observe(el));
  } else {
    countEls.forEach((el) => {
      const target = Number.parseFloat(el.dataset.count || '0');
      const decimals = Number.parseInt(el.dataset.decimals || '0', 10);
      el.textContent = formatCounter(target || 0, decimals);
    });
  }

  function scrollToSelector(selector) {
    const target = $(selector);
    if (!target) return;
    const offset = window.innerWidth <= 767 ? 76 : 94;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: prefersReduced() ? 'auto' : 'smooth' });
  }

  $$('[data-scroll-to]').forEach((el) => {
    el.addEventListener('click', () => {
      const selector = el.dataset.scrollTo;
      if (!selector) return;
      if (body.classList.contains('menu-open')) closeMenu(false);
      scrollToSelector(selector);
    });
  });

  const serviceRows = $$('.service-row');
  const serviceItems = $$('.service-item');
  const serviceFilters = $$('[data-filter]');
  const visibleCount = $('[data-visible-count]');
  const servicePreview = $('#service-preview');
  let previewRaf = null;
  let lastPreviewPos = { x: 0, y: 0 };

  const serviceInfo = {};
  serviceRows.forEach((row) => {
    const data = row.dataset;
    serviceInfo[data.id] = {
      id: data.id,
      category: data.category,
      catLabel: data.catLabel,
      title: data.title,
      price: Number.parseFloat(data.price || '0'),
      priceLabel: data.priceLabel,
      from: data.from === 'true',
      img: data.img,
      detail: data.detail,
      duration: data.duration || ''
    };
  });

  serviceFilters.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      serviceFilters.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      let shown = 0;
      serviceItems.forEach((item) => {
        const visible = filter === 'all' || item.dataset.category === filter;
        item.hidden = !visible;
        if (visible) {
          item.classList.add('is-visible');
          item.style.setProperty('--d', String(Math.min(shown, 7)));
          shown += 1;
        }
      });
      if (visibleCount) visibleCount.textContent = String(shown);
      if (servicePreview) servicePreview.classList.remove('is-visible');
    });
  });

  function positionPreview(x, y) {
    lastPreviewPos = { x, y };
    if (!servicePreview) return;
    if (previewRaf) return;
    previewRaf = window.requestAnimationFrame(() => {
      previewRaf = null;
      servicePreview.style.left = `${lastPreviewPos.x}px`;
      servicePreview.style.top = `${lastPreviewPos.y}px`;
    });
  }

  if (servicePreview && finePointer.matches && !prefersReduced()) {
    const previewImg = $('img', servicePreview);
    const previewCaption = $('span', servicePreview);
    serviceRows.forEach((row) => {
      row.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'mouse' || row.offsetParent === null) return;
        const info = serviceInfo[row.dataset.id];
        if (!info) return;
        if (previewImg) previewImg.src = info.img;
        if (previewCaption) previewCaption.textContent = info.title;
        positionPreview(event.clientX, event.clientY);
        servicePreview.classList.add('is-visible');
      });
      row.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse') return;
        positionPreview(event.clientX, event.clientY);
      }, { passive: true });
      row.addEventListener('pointerleave', () => {
        servicePreview.classList.remove('is-visible');
      });
    });
    window.addEventListener('scroll', () => {
      servicePreview.classList.remove('is-visible');
    }, { passive: true });
  }

  const dialogs = $$('dialog');
  const serviceDialog = $('#service-dialog');
  const bookingDialog = $('#booking-dialog');
  const lightbox = $('#lightbox');

  function syncModalState() {
    const anyOpen = dialogs.some((dialog) => dialog.open);
    body.classList.toggle('modal-open', anyOpen);
  }

  const dialogObserver = new MutationObserver(syncModalState);

  dialogs.forEach((dialog) => {
    dialogObserver.observe(dialog, { attributes: true, attributeFilter: ['open'] });
    dialog.addEventListener('close', syncModalState);
    dialog.addEventListener('cancel', () => window.setTimeout(syncModalState, 0));
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  });

  $$('[data-close-dialog]').forEach((button) => {
    button.addEventListener('click', () => {
      const dialog = button.closest('dialog');
      if (dialog) {
        dialog.close();
        syncModalState();
      }
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && body.classList.contains('menu-open')) {
      closeMenu(true);
    }
  });

  let activeServiceId = 'stone';

  function openServiceDialog(row) {
    if (!serviceDialog || !row) return;
    const info = serviceInfo[row.dataset.id];
    if (!info) return;
    activeServiceId = info.id;
    const modalImg = $('#service-modal-img');
    const cat = $('#service-modal-cat');
    const title = $('#service-modal-title');
    const price = $('#service-modal-price');
    const duration = $('#service-modal-duration');
    const desc = $('#service-modal-desc');

    if (modalImg) {
      modalImg.src = info.img;
      modalImg.alt = info.title;
    }
    if (cat) cat.textContent = info.catLabel;
    if (title) title.textContent = info.title;
    if (price) price.textContent = info.priceLabel;
    if (duration) duration.textContent = info.duration;
    if (desc) {
      desc.replaceChildren();
      info.detail.split('|').forEach((text) => {
        const p = document.createElement('p');
        p.textContent = text;
        desc.appendChild(p);
      });
    }
    serviceDialog.showModal();
    syncModalState();
  }

  serviceRows.forEach((row) => {
    row.addEventListener('click', () => openServiceDialog(row));
  });

  const bookingForm = $('#booking-form');
  const bookingService = $('#booking-service');
  const bookingName = $('#booking-name');
  const bookingPhone = $('#booking-phone');
  const bookingDate = $('#booking-date');
  const bookingFirst = $('#booking-first');
  const bookingComment = $('#booking-comment');
  const bookingResult = $('#booking-result');
  const bookingMessage = $('#booking-message');
  const bookingSubmit = $('#booking-form button[type="submit"]');
  const bookingSubmitLabel = bookingSubmit ? $('span', bookingSubmit) : null;
  const bookingCopy = $('#booking-copy');
  const bookingEdit = $('#booking-edit');
  let activePlanIds = null;

  function planTotal(items) {
    const unique = Array.from(new Set(items));
    const sum = unique.reduce((total, id) => total + ((serviceInfo[id] && serviceInfo[id].price) || 0), 0);
    const from = unique.some((id) => serviceInfo[id] && serviceInfo[id].from);
    return { sum, from, label: `${from ? 'от ' : ''}${formatPrice(sum)}` };
  }

  function planDescription(items) {
    const unique = Array.from(new Set(items));
    return unique.map((id) => (serviceInfo[id] ? serviceInfo[id].title : id)).join(' + ');
  }

  function populateBookingSelect(planIds, serviceId) {
    if (!bookingService) return;
    bookingService.replaceChildren();
    const placeholder = new Option('Выберите услугу или подбор', '');
    placeholder.disabled = true;
    bookingService.add(placeholder);

    if (planIds && planIds.length) {
      const planOption = new Option(`Подбор: ${planDescription(planIds)} — ${planTotal(planIds).label}`, '__plan__');
      bookingService.add(planOption);
    }

    serviceRows.forEach((row) => {
      const info = serviceInfo[row.dataset.id];
      if (!info) return;
      bookingService.add(new Option(`${info.title} — ${info.priceLabel}`, info.id));
    });

    if (planIds && planIds.length) bookingService.value = '__plan__';
    else if (serviceId && serviceInfo[serviceId]) bookingService.value = serviceId;
    else bookingService.value = '';
  }

  function clearFieldError(input) {
    if (!input) return;
    const field = input.closest('.field');
    if (!field) return;
    field.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    const error = $('.field__error', field);
    if (error) error.textContent = '';
  }

  function setFieldError(input, message) {
    if (!input) return;
    const field = input.closest('.field');
    if (!field) return;
    field.classList.add('is-invalid');
    input.setAttribute('aria-invalid', 'true');
    const error = $('.field__error', field);
    if (error) {
      error.textContent = message;
      if (error.id) input.setAttribute('aria-describedby', error.id);
    }
  }

  function clearBookingErrors() {
    [bookingService, bookingName, bookingPhone].forEach(clearFieldError);
  }

  function openBooking(options = {}) {
    if (!bookingDialog || !bookingForm) return;
    activePlanIds = Array.isArray(options.plan) && options.plan.length ? Array.from(new Set(options.plan)) : null;
    const serviceId = options.serviceId || '';
    bookingForm.reset();
    clearBookingErrors();
    populateBookingSelect(activePlanIds, serviceId);
    if (bookingResult) bookingResult.hidden = true;
    if (bookingForm) bookingForm.hidden = false;
    if (bookingMessage) bookingMessage.value = '';
    if (bookingSubmitLabel) bookingSubmitLabel.textContent = 'Подготовить заявку';
    if (serviceDialog && serviceDialog.open) serviceDialog.close();
    if (!bookingDialog.open) {
      bookingDialog.showModal();
    }
    syncModalState();
    window.setTimeout(() => {
      if (activePlanIds || serviceId) {
        if (bookingName) bookingName.focus({ preventScroll: true });
      } else if (bookingService) {
        bookingService.focus({ preventScroll: true });
      }
    }, 90);
  }

  $$('[data-booking]').forEach((button) => {
    button.addEventListener('click', () => {
      if (body.classList.contains('menu-open')) closeMenu(false);
      openBooking();
    });
  });

  const serviceModalBook = $('#service-modal-book');
  if (serviceModalBook) {
    serviceModalBook.addEventListener('click', () => openBooking({ serviceId: activeServiceId }));
  }

  [bookingService, bookingName, bookingPhone].forEach((input) => {
    if (!input) return;
    input.addEventListener('input', () => clearFieldError(input));
    input.addEventListener('change', () => clearFieldError(input));
  });

  async function copyText(text) {
    if (!text) return false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (error) {}
    try {
      const helper = document.createElement('textarea');
      helper.value = text;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.top = '0';
      helper.style.left = '-9999px';
      helper.style.opacity = '0';
      body.appendChild(helper);
      helper.focus();
      helper.select();
      const ok = document.execCommand('copy');
      helper.remove();
      return ok;
    } catch (error) {
      return false;
    }
  }

  function buildBookingMessage() {
    const name = bookingName ? bookingName.value.trim() : '';
    const phone = bookingPhone ? bookingPhone.value.trim() : '';
    const date = bookingDate ? bookingDate.value.trim() : '';
    const comment = bookingComment ? bookingComment.value.trim() : '';
    const firstVisit = bookingFirst ? bookingFirst.value : '';
    let serviceText = '';

    if (bookingService && bookingService.value === '__plan__' && activePlanIds) {
      serviceText = `подбор: ${planDescription(activePlanIds)} (${planTotal(activePlanIds).label})`;
    } else if (bookingService) {
      const selected = serviceInfo[bookingService.value];
      serviceText = selected ? `${selected.title} — ${selected.priceLabel}` : '';
    }

    const lines = [
      'Здравствуйте, Светлана! Хочу записаться в «Полынь-СПА».',
      `Меня зовут ${name}.`,
      `Телефон: ${phone}.`,
      `Услуга: ${serviceText}.`
    ];
    if (date) lines.push(`Удобный день и время: ${date}.`);
    if (firstVisit === 'Да, впервые') lines.push('Я у вас впервые.');
    if (firstVisit === 'Нет, уже была') lines.push('Я уже была у вас.');
    if (comment) lines.push(`Комментарий: ${comment}`);
    lines.push('Подскажите, пожалуйста, ближайшее свободное время.');
    return lines.join('\n');
  }

  if (bookingForm) {
    bookingForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearBookingErrors();
      let valid = true;
      let firstInvalid = null;

      const name = bookingName ? bookingName.value.trim() : '';
      const phoneDigits = bookingPhone ? bookingPhone.value.replace(/\D/g, '') : '';

      if (bookingService && !bookingService.value) {
        setFieldError(bookingService, 'Выберите услугу или подбор.');
        if (!firstInvalid) firstInvalid = bookingService;
        valid = false;
      }
      if (name.length < 2) {
        setFieldError(bookingName, 'Напишите, как к вам обращаться.');
        if (!firstInvalid) firstInvalid = bookingName;
        valid = false;
      }
      if (phoneDigits.length < 10) {
        setFieldError(bookingPhone, 'Укажите телефон — не менее 10 цифр.');
        if (!firstInvalid) firstInvalid = bookingPhone;
        valid = false;
      }

      if (!valid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const message = buildBookingMessage();
      if (bookingMessage) bookingMessage.value = message;
      const copied = await copyText(message);
      if (bookingResult) {
        bookingResult.hidden = false;
        window.setTimeout(() => {
          bookingResult.scrollIntoView({ block: 'nearest', behavior: prefersReduced() ? 'auto' : 'smooth' });
        }, 60);
      }
      if (bookingSubmitLabel) bookingSubmitLabel.textContent = 'Обновить заявку';
      showToast(copied ? 'Заявка готова и скопирована' : 'Заявка готова — скопируйте текст вручную');
    });
  }

  if (bookingCopy) {
    bookingCopy.addEventListener('click', async () => {
      if (!bookingMessage) return;
      const ok = await copyText(bookingMessage.value);
      if (ok) showToast('Текст заявки скопирован');
      else {
        bookingMessage.focus();
        bookingMessage.select();
        showToast('Текст выделен — скопируйте его вручную');
      }
    });
  }

  if (bookingEdit) {
    bookingEdit.addEventListener('click', () => {
      if (bookingResult) bookingResult.hidden = true;
      if (bookingSubmitLabel) bookingSubmitLabel.textContent = 'Подготовить заявку';
      if (bookingName) bookingName.focus();
    });
  }

  const builderPlans = {
    relax: {
      badge: 'Расслабиться телом',
      plans: {
        short: {
          title: 'Короткая пауза',
          items: ['barrel', 'symphony'],
          why: 'Мягкий вход через кедровый пар и ароматический протокол — чтобы замедлиться без долгого визита.'
        },
        medium: {
          title: 'Мягкое тепло и тишина',
          items: ['barrel', 'stone'],
          why: 'Сначала прогревание в фито-бочке, затем тепло вулканических камней — классическое сочетание для глубокого расслабления.'
        },
        long: {
          title: 'Полное погружение',
          items: ['barrel', 'stone', 'symphony'],
          why: 'Прогревание, стоун-процедура и протокол с эфирными маслами doTERRA. Формат, когда вечер принадлежит только вам.'
        }
      }
    },
    tension: {
      badge: 'Снять зажимы',
      plans: {
        short: {
          title: 'Разгрузка за час',
          items: ['barrel', 'reset'],
          why: 'Прогревание помогает мышцам расслабиться, а техника Reset мягко снимает напряжение с челюсти и лица.'
        },
        medium: {
          title: 'Снять панцирь',
          items: ['barrel', 'reset', 'symphony'],
          why: 'Кедровая бочка, работа с челюстным суставом и ароматический протокол — бережная перезагрузка нервной системы.'
        },
        long: {
          title: 'Глубокое расслабление',
          items: ['barrel', 'stone', 'reset'],
          why: 'Три этапа: прогреть тело, растворить мышечные зажимы тёплыми камнями и отпустить напряжение в лице.'
        }
      }
    },
    head: {
      badge: 'Перезагрузить голову',
      plans: {
        short: {
          title: 'Ясная голова',
          items: ['thoughts'],
          why: 'Мягкая работа с зонами напряжения головы и шеи с эфирными маслами doTERRA.'
        },
        medium: {
          title: 'Тишина в мыслях',
          items: ['barrel', 'thoughts'],
          why: 'Сначала тело прогревается в кедровой бочке, затем — ментальная перезагрузка с любимым ароматом.'
        },
        long: {
          title: 'Вечер без спешки',
          items: ['barrel', 'thoughts', 'forest'],
          why: 'Прогревание, работа с головой и ритуал для ног. Полный вечер, чтобы вернуться в тело и выдохнуть.'
        }
      }
    },
    face: {
      badge: 'Позаботиться о лице',
      plans: {
        short: {
          title: 'Свежесть кожи',
          items: ['usclean'],
          why: 'Деликатное ультразвуковое очищение — база, с которой начинается уход за лицом.'
        },
        medium: {
          title: 'Сияние и увлажнение',
          items: ['usclean', 'algae'],
          why: 'Очищение и альгинатная маска: поры, увлажнение и эффект отдохнувшего лица.'
        },
        long: {
          title: 'Полный уход',
          items: ['usclean', 'hiro', 'algae'],
          why: 'Очищение, хиромассаж лица и альгинатная маска — последовательный уход для тонуса и сияния кожи.'
        }
      }
    }
  };

  const builderResult = $('.builder-result');
  const builderTitle = $('#builder-result-title');
  const builderList = $('#builder-result-list');
  const builderWhy = $('#builder-result-why');
  const builderTotal = $('#builder-result-total');
  const builderBadge = $('#builder-badge');
  const builderBook = $('#builder-book');
  const goalButtons = $$('.builder-option[data-goal]');
  const durationButtons = $$('.builder-time[data-duration]');
  let builderGoal = 'relax';
  let builderDuration = 'medium';
  let builderToken = 0;

  function currentBuilderPlan() {
    return builderPlans[builderGoal].plans[builderDuration];
  }

  function applyBuilderPlan() {
    const plan = currentBuilderPlan();
    const total = planTotal(plan.items);
    if (builderTitle) builderTitle.textContent = plan.title;
    if (builderWhy) builderWhy.textContent = plan.why;
    if (builderTotal) builderTotal.textContent = total.label;
    if (builderBadge) builderBadge.textContent = builderPlans[builderGoal].badge;
    if (builderBook) builderBook.dataset.plan = plan.items.join(',');
    if (builderList) {
      builderList.replaceChildren();
      plan.items.forEach((id) => {
        const info = serviceInfo[id];
        if (!info) return;
        const li = document.createElement('li');
        const name = document.createElement('span');
        const price = document.createElement('span');
        name.textContent = info.title;
        price.textContent = info.priceLabel;
        li.append(name, price);
        builderList.appendChild(li);
      });
    }
  }

  function renderBuilder(animate = true) {
    const token = ++builderToken;
    if (!builderResult) {
      applyBuilderPlan();
      return;
    }
    if (animate && !prefersReduced()) {
      builderResult.classList.add('is-swapping');
      window.setTimeout(() => {
        if (token !== builderToken) return;
        applyBuilderPlan();
        builderResult.classList.remove('is-swapping');
      }, 160);
    } else {
      builderResult.classList.remove('is-swapping');
      applyBuilderPlan();
    }
  }

  goalButtons.forEach((button) => {
    button.addEventListener('click', () => {
      builderGoal = button.dataset.goal;
      goalButtons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      renderBuilder(true);
    });
  });

  durationButtons.forEach((button) => {
    button.addEventListener('click', () => {
      builderDuration = button.dataset.duration;
      durationButtons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      renderBuilder(true);
    });
  });

  if (builderBook) {
    builderBook.addEventListener('click', () => {
      const plan = currentBuilderPlan();
      openBooking({ plan: plan.items });
    });
  }

  renderBuilder(false);

  const galleryItems = $$('.gallery__item');
  const galleryFilters = $$('[data-gallery-filter]');
  const galleryTrack = $('#gallery-track');
  const galleryPrev = $('#gallery-prev');
  const galleryNext = $('#gallery-next');
  const galleryProgress = $('#gallery-progress');
  const lightboxImg = $('#lightbox-img');
  const lightboxCaption = $('#lightbox-caption');
  const lightboxCounter = $('#lightbox-counter');
  const lightboxPrev = $('#lightbox-prev');
  const lightboxNext = $('#lightbox-next');
  let lightboxIndex = 0;
  let galleryDrag = null;
  let gallerySuppressClick = false;

  function galleryStep() {
    if (!galleryTrack) return 420;
    const firstVisible = galleryItems.find((item) => !item.hidden);
    if (!firstVisible) return galleryTrack.clientWidth * 0.7;
    const gap = Number.parseFloat(getComputedStyle(galleryTrack).columnGap || getComputedStyle(galleryTrack).gap || '18') || 18;
    return firstVisible.getBoundingClientRect().width + gap;
  }

  function updateGalleryControls() {
    if (!galleryTrack) return;
    const max = Math.max(0, galleryTrack.scrollWidth - galleryTrack.clientWidth);
    if (galleryPrev) galleryPrev.disabled = galleryTrack.scrollLeft <= 2;
    if (galleryNext) galleryNext.disabled = galleryTrack.scrollLeft >= max - 2;
    if (galleryProgress) {
      const ratio = max <= 0 ? 1 : (galleryTrack.scrollLeft + galleryTrack.clientWidth) / galleryTrack.scrollWidth;
      galleryProgress.style.width = `${Math.max(16, Math.min(100, ratio * 100))}%`;
    }
  }

  galleryFilters.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.galleryFilter;
      galleryFilters.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      galleryItems.forEach((item) => {
        item.hidden = !(filter === 'all' || item.dataset.galleryCat === filter);
      });
      if (galleryTrack) galleryTrack.scrollTo({ left: 0, behavior: 'auto' });
      updateGalleryControls();
    });
  });

  if (galleryTrack) {
    if (galleryPrev) {
      galleryPrev.addEventListener('click', () => {
        galleryTrack.scrollBy({ left: -galleryStep(), behavior: prefersReduced() ? 'auto' : 'smooth' });
      });
    }
    if (galleryNext) {
      galleryNext.addEventListener('click', () => {
        galleryTrack.scrollBy({ left: galleryStep(), behavior: prefersReduced() ? 'auto' : 'smooth' });
      });
    }
    galleryTrack.addEventListener('scroll', () => {
      window.requestAnimationFrame(updateGalleryControls);
    }, { passive: true });
    galleryTrack.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      galleryDrag = { x: event.clientX, left: galleryTrack.scrollLeft, id: event.pointerId, moved: false };
      galleryTrack.classList.add('is-dragging');
      if (galleryTrack.setPointerCapture) galleryTrack.setPointerCapture(event.pointerId);
    });
    galleryTrack.addEventListener('pointermove', (event) => {
      if (!galleryDrag) return;
      const dx = event.clientX - galleryDrag.x;
      if (Math.abs(dx) > 5) galleryDrag.moved = true;
      galleryTrack.scrollLeft = galleryDrag.left - dx;
    });
    const endGalleryDrag = (event) => {
      if (!galleryDrag) return;
      const current = galleryDrag;
      galleryDrag = null;
      galleryTrack.classList.remove('is-dragging');
      if (galleryTrack.releasePointerCapture && event.pointerId !== undefined) {
        try { galleryTrack.releasePointerCapture(current.id); } catch (error) {}
      }
      if (current.moved) {
        gallerySuppressClick = true;
        window.setTimeout(() => { gallerySuppressClick = false; }, 0);
      }
      updateGalleryControls();
    };
    galleryTrack.addEventListener('pointerup', endGalleryDrag);
    galleryTrack.addEventListener('pointercancel', endGalleryDrag);
    window.addEventListener('resize', updateGalleryControls);
    if ('ResizeObserver' in window) {
      const galleryObserver = new ResizeObserver(() => updateGalleryControls());
      galleryObserver.observe(galleryTrack);
    }
    updateGalleryControls();
    window.setTimeout(updateGalleryControls, 300);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateGalleryControls).catch(() => {});
  }

  function renderLightbox(animate = true) {
    if (!lightboxImg || !galleryItems.length) return;
    const item = galleryItems[lightboxIndex];
    const img = $('img', item);
    const small = $('.gallery__cap small', item);
    const strong = $('.gallery__cap strong', item);
    if (!img) return;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || '';
    if (lightboxCaption) {
      lightboxCaption.textContent = [strong ? strong.textContent : '', small ? small.textContent : ''].filter(Boolean).join(' · ');
    }
    if (lightboxCounter) lightboxCounter.textContent = `${lightboxIndex + 1} / ${galleryItems.length}`;
    if (animate && !prefersReduced() && typeof lightboxImg.animate === 'function') {
      lightboxImg.animate(
        [{ opacity: 0, transform: 'scale(.97)' }, { opacity: 1, transform: 'scale(1)' }],
        { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' }
      );
    }
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lightboxIndex = ((index % galleryItems.length) + galleryItems.length) % galleryItems.length;
    if (!lightbox.open) {
      lightbox.showModal();
    }
    renderLightbox(false);
    syncModalState();
  }

  function stepLightbox(direction) {
    if (!galleryItems.length) return;
    lightboxIndex = (lightboxIndex + direction + galleryItems.length) % galleryItems.length;
    renderLightbox(true);
  }

  galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => {
      if (gallerySuppressClick) return;
      openLightbox(index);
    });
  });

  if (lightboxPrev) lightboxPrev.addEventListener('click', () => stepLightbox(-1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => stepLightbox(1));
  if (lightbox) {
    lightbox.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepLightbox(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepLightbox(1);
      }
    });
  }

  const faqItems = $$('.faq-item');
  faqItems.forEach((item) => {
    const button = $('.faq-item__q', item);
    if (!button) return;
    button.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      faqItems.forEach((other) => {
        if (other === item) return;
        other.classList.remove('is-open');
        const otherButton = $('.faq-item__q', other);
        if (otherButton) otherButton.setAttribute('aria-expanded', 'false');
      });
      item.classList.toggle('is-open', !isOpen);
      button.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  const reviewStage = $('.reviews__stage');
  const reviewQuote = $('#review-quote');
  const reviewName = $('#review-name');
  const reviewDate = $('#review-date');
  const reviewInitials = $('#review-initials');
  const reviewCounter = $('#review-counter');
  const reviewPrev = $('#review-prev');
  const reviewNext = $('#review-next');
  const reviewTabs = $$('.review-tab');
  const reviews = [
    {
      name: 'Надежда С',
      initials: 'НС',
      theme: 'clay',
      date: '29 мая 2026 · 2ГИС',
      text: '«Впервые была на процедуре „Релакс головы“ — это такое наслаждение. Аромомасла и волшебные руки Светланы расслабляют и уносят в царство Морфея. За процедуру отдохнула, и все мысли вылетели из головы. Обязательно вернусь ещё!»'
    },
    {
      name: 'Юлия Ладнюк',
      initials: 'ЮЛ',
      theme: 'honey',
      date: '9 июня 2026 · 2ГИС',
      text: '«Человек на своём месте, со своей философией. Подход мастера полностью соответствует слогану — бережно и нежно. Это не типовой массаж как в салонах „на потоке“, это индивидуальный подход и изучение каждого тела. Очень приятный интерьер, музыка и очень удобная кушетка».'
    },
    {
      name: 'Юлия Решетникова',
      initials: 'ЮР',
      theme: 'sage',
      date: '28 октября 2025 · 2ГИС',
      text: '«У Светланы чудесные руки, от прикосновения которых ты просто улетаешь. Сходить расслабиться однозначно сюда».'
    },
    {
      name: 'Наталья Колмакова',
      initials: 'НК',
      theme: 'plum',
      date: '22 января 2025 · 2ГИС',
      text: '«Такой тщательной, скрупулёзной работы и душевного отношения к клиентам, как у Светланы, ещё нужно поискать! После первого сеанса я спала как младенец, а каждый раз — ощущение, что тело как новое».'
    },
    {
      name: 'Евгения Разживина',
      initials: 'ЕР',
      theme: 'clay',
      date: '11 февраля 2026 · 2ГИС',
      text: '«Иду на аромат и предвкушение блаженства... Массаж? Нет! Это настоящая терапия! Света, я многолетний и верный поклонник твоих волшебных ручек».'
    },
    {
      name: 'Городской житель',
      initials: 'ГЖ',
      theme: 'honey',
      date: '18 января 2026 · 2ГИС',
      text: '«Ваше мастерство — это не просто массаж, это терапия тела и даже моего „я“. Спина в порядке, зажимы сняты, но эффект гораздо больше, чем снятый спазм или расслабление».'
    },
    {
      name: 'Анна',
      initials: 'А',
      theme: 'sage',
      date: '5 июня 2025 · 2ГИС',
      text: '«Её нежные волшебные руки и волшебная энергетика подарили невероятное расслабление! Массаж лица и головы растопил весь стресс, а альгинатная маска — просто магия, лицо сияет!»'
    }
  ];
  let reviewIndex = 0;
  let reviewToken = 0;
  let reviewAutoTimer = null;
  let reviewHoverPaused = false;
  let reviewPauseUntil = 0;

  function formatReviewNumber(index) {
    const total = String(reviews.length).padStart(2, '0');
    return `${String(index + 1).padStart(2, '0')} / ${total}`;
  }

  function applyReview() {
    const review = reviews[reviewIndex];
    if (!review) return;
    if (reviewQuote) reviewQuote.textContent = review.text;
    if (reviewName) reviewName.textContent = review.name;
    if (reviewDate) reviewDate.textContent = review.date;
    if (reviewInitials) {
      reviewInitials.textContent = review.initials;
      reviewInitials.className = `avatar avatar--${review.theme}`;
    }
    if (reviewCounter) reviewCounter.textContent = formatReviewNumber(reviewIndex);
    reviewTabs.forEach((tab) => {
      const active = Number(tab.dataset.reviewIndex) === reviewIndex;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-pressed', String(active));
    });
  }

  function showReview(index, animate = true) {
    if (!reviews.length) return;
    const nextIndex = ((index % reviews.length) + reviews.length) % reviews.length;
    reviewIndex = nextIndex;
    const token = ++reviewToken;
    if (!reviewStage || !animate || prefersReduced()) {
      if (reviewStage) reviewStage.classList.remove('is-swapping');
      applyReview();
      return;
    }
    reviewStage.classList.add('is-swapping');
    window.setTimeout(() => {
      if (token !== reviewToken) return;
      applyReview();
      reviewStage.classList.remove('is-swapping');
    }, 220);
  }

  function pauseReviewAuto(ms = 14000) {
    reviewPauseUntil = Date.now() + ms;
  }

  function stopReviewAuto() {
    if (reviewAutoTimer) {
      window.clearInterval(reviewAutoTimer);
      reviewAutoTimer = null;
    }
  }

  function startReviewAuto() {
    stopReviewAuto();
    if (!reviewQuote || prefersReduced()) return;
    reviewAutoTimer = window.setInterval(() => {
      if (document.hidden || reviewHoverPaused || Date.now() < reviewPauseUntil) return;
      showReview(reviewIndex + 1, true);
    }, 7000);
  }

  if (reviewQuote) {
    applyReview();
    reviewTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        pauseReviewAuto();
        showReview(Number(tab.dataset.reviewIndex), true);
      });
    });
    if (reviewPrev) {
      reviewPrev.addEventListener('click', () => {
        pauseReviewAuto();
        showReview(reviewIndex - 1, true);
      });
    }
    if (reviewNext) {
      reviewNext.addEventListener('click', () => {
        pauseReviewAuto();
        showReview(reviewIndex + 1, true);
      });
    }
    if (reviewStage) {
      reviewStage.addEventListener('pointerenter', () => { reviewHoverPaused = true; });
      reviewStage.addEventListener('pointerleave', () => { reviewHoverPaused = false; });
      reviewStage.addEventListener('focusin', () => { reviewHoverPaused = true; });
      reviewStage.addEventListener('focusout', () => { reviewHoverPaused = false; });
    }
    startReviewAuto();
  }

  if (typeof reducedMotion.addEventListener === 'function') {
    reducedMotion.addEventListener('change', () => {
      if (prefersReduced()) stopReviewAuto();
      else startReviewAuto();
    });
  }

  const navSections = ['rituals', 'builder', 'master', 'gallery', 'reviews', 'contacts']
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navLinks = $$('[data-nav-link]');

  if ('IntersectionObserver' in window && navSections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === id);
        });
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    navSections.forEach((section) => navObserver.observe(section));
  }

  window.addEventListener('pageshow', syncModalState);
})();
