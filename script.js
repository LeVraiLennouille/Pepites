document.addEventListener('DOMContentLoaded', () => {
  const store = {
    get: key => { try { return sessionStorage.getItem(key); } catch (error) { return null; } },
    set: key => { try { sessionStorage.setItem(key, '1'); } catch (error) { return null; } }
  };

  const local = {
    get: key => { try { return localStorage.getItem(key); } catch (error) { return null; } },
    set: (key, value) => { try { localStorage.setItem(key, value); } catch (error) { return null; } }
  };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const applyMotion = paused => {
    if (paused) document.documentElement.dataset.motion = 'paused';
    else delete document.documentElement.dataset.motion;
    document.querySelectorAll('.motion-toggle').forEach(button => button.setAttribute('aria-pressed', paused));
  };
  applyMotion(local.get('motion') === 'paused');
  document.querySelectorAll('.motion-toggle').forEach(button => {
    button.addEventListener('click', () => {
      const next = document.documentElement.dataset.motion !== 'paused';
      local.set('motion', next ? 'paused' : 'running');
      applyMotion(next);
    });
  });
  const motionOff = () => reducedMotion.matches || document.documentElement.dataset.motion === 'paused';

  const focusable = container => [...container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select, textarea, summary, [tabindex]:not([tabindex="-1"])')]
    .filter(el => el.offsetParent !== null || el === document.activeElement);
  const trapFocus = (event, elements) => {
    if (event.key !== 'Tab' || !elements.length) return;
    const first = elements[0];
    const last = elements[elements.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    else if (!elements.includes(document.activeElement)) { event.preventDefault(); first.focus(); }
  };

  const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
  const applyTheme = theme => {
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll('.theme-toggle').forEach(button => button.setAttribute('aria-pressed', theme === 'dark'));
  };
  applyTheme(local.get('theme') || (colorScheme.matches ? 'dark' : 'light'));
  document.querySelectorAll('.theme-toggle').forEach(button => {
    button.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      local.set('theme', next);
      applyTheme(next);
    });
  });
  colorScheme.addEventListener('change', event => {
    if (!local.get('theme')) applyTheme(event.matches ? 'dark' : 'light');
  });

  document.querySelectorAll('.lang-switch a').forEach(link => {
    link.addEventListener('click', () => local.set('lang-choice', link.lang));
  });

  const offers = [...document.querySelectorAll('.lang-banner')];
  if (offers.length && !local.get('lang-choice')) {
    const current = document.documentElement.lang;
    const preferred = (navigator.languages || [navigator.language])
      .map(code => code.slice(0, 2).toLowerCase())
      .find(code => code === current || offers.some(offer => offer.dataset.lang === code));
    const banner = offers.find(offer => offer.dataset.lang === preferred);
    if (banner) {
      banner.classList.add('is-visible');
      banner.querySelector('.lang-banner-close').addEventListener('click', () => {
        local.set('lang-choice', current);
        banner.classList.remove('is-visible');
      });
      banner.querySelector('.lang-banner-link').addEventListener('click', () => local.set('lang-choice', banner.dataset.lang));
    }
  }

  const loader = document.querySelector('.loader');
  if (loader) {
    if (store.get('visited') || motionOff()) {
      loader.remove();
    } else {
      store.set('visited');
      setTimeout(() => loader.classList.add('hidden'), 600);
    }
  }

  const nav = document.querySelector('.nav');
  const backToTop = document.querySelector('.back-to-top');
  const progress = document.createElement('div');
  progress.className = 'read-progress';
  progress.setAttribute('aria-hidden', 'true');
  progress.innerHTML = '<span></span>';
  const progressBar = progress.firstChild;
  const onScroll = () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 50);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max > window.innerHeight * 1.5) {
      if (!progress.isConnected) document.body.appendChild(progress);
      progressBar.style.transform = 'scaleX(' + Math.min(1, window.scrollY / max) + ')';
    } else if (progress.isConnected) {
      progress.remove();
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (backToTop) {
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: motionOff() ? 'instant' : 'smooth' }));
  }

  const burger = document.querySelector('.nav-burger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', open);
    burger.classList.toggle('active', open);
    mobileMenu.classList.toggle('open', open);
    document.body.classList.toggle('is-locked', open);
  };
  if (burger && mobileMenu) {
    burger.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('open')));
    mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => {
      if (mobileMenu.classList.contains('open')) trapFocus(e, [burger, ...mobileMenu.querySelectorAll('a')]);
    });
  }

  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });
    reveals.forEach(el => observer.observe(el));
  }

  const counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    const animateCounters = !motionOff();
    if (animateCounters) counters.forEach(el => { el.textContent = '0' + (el.getAttribute('data-suffix') || ''); });
    const counterObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-count'), 10);
        const suffix = el.getAttribute('data-suffix') || '';
        if (!animateCounters) { el.textContent = target + suffix; counterObserver.unobserve(el); return; }
        const step = Math.ceil(target / 40);
        let current = 0;
        const timer = setInterval(() => {
          current = Math.min(current + step, target);
          el.textContent = current + suffix;
          if (current >= target) clearInterval(timer);
        }, 30);
        counterObserver.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach(el => counterObserver.observe(el));
  }

  const slider = document.querySelector('.row--slider');
  if (slider) {
    let isDown = false, startX, scrollLeft;
    slider.addEventListener('mousedown', e => {
      isDown = true;
      startX = e.pageX - slider.offsetLeft;
      scrollLeft = slider.scrollLeft;
    });
    slider.addEventListener('mouseleave', () => { isDown = false; });
    slider.addEventListener('mouseup', () => { isDown = false; });
    slider.addEventListener('mousemove', e => {
      if (!isDown) return;
      e.preventDefault();
      slider.scrollLeft = scrollLeft - (e.pageX - slider.offsetLeft - startX) * 1.5;
    });
  }

  const filters = document.querySelectorAll('.filter-btn');
  filters.forEach(btn => btn.setAttribute('aria-pressed', btn.classList.contains('active-filter')));
  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      filters.forEach(other => {
        const active = other === btn;
        other.setAttribute('aria-pressed', active);
        other.classList.toggle('active-filter', active);
        other.classList.toggle('btn-secondary', active);
        other.classList.toggle('btn-outline', !active);
      });
      const filter = btn.dataset.filter;
      const portfolioGrid = document.querySelector('.grid--portfolio');
      if (portfolioGrid) portfolioGrid.dataset.filter = filter;
      document.querySelectorAll('.portfolio-item').forEach(item => {
        const visible = filter === 'all' || item.dataset.category === filter;
        item.classList.toggle('is-hidden', !visible);
        item.classList.toggle('is-entering', visible);
      });
    });
  });

  const lightbox = document.querySelector('.lightbox');
  if (lightbox) {
    const image = lightbox.querySelector('.lightbox-image');
    const caption = lightbox.querySelector('.lightbox-caption');
    let current = 0;
    let opener = null;
    const visibleItems = () => [...document.querySelectorAll('.portfolio-item:not(.is-hidden)')];
    const show = index => {
      const items = visibleItems();
      current = (index + items.length) % items.length;
      const item = items[current];
      image.src = item.querySelector('img').src.replace('/600/400', '/1200/800');
      caption.textContent = item.querySelector('h4').textContent + ' · ' + item.querySelector('span').textContent;
      image.alt = caption.textContent;
      const link = lightbox.querySelector('.lightbox-link');
      if (link) {
        link.hidden = !item.dataset.href;
        if (item.dataset.href) link.href = item.dataset.href;
      }
    };
    const close = () => {
      lightbox.classList.remove('is-open');
      document.body.classList.remove('is-locked');
      if (opener) opener.focus();
    };
    const open = item => {
      opener = item;
      show(visibleItems().indexOf(item));
      lightbox.classList.add('is-open');
      document.body.classList.add('is-locked');
      lightbox.querySelector('.lightbox-close').focus();
    };
    document.querySelectorAll('.portfolio-item').forEach(item => {
      item.addEventListener('click', () => open(item));
      item.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open(item);
        }
      });
    });
    lightbox.querySelector('.lightbox-prev').addEventListener('click', () => show(current - 1));
    lightbox.querySelector('.lightbox-next').addEventListener('click', () => show(current + 1));
    lightbox.addEventListener('click', e => {
      if (e.target === lightbox || e.target.hasAttribute('data-close')) close();
    });
    document.addEventListener('keydown', e => {
      if (!lightbox.classList.contains('is-open')) return;
      trapFocus(e, focusable(lightbox));
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
  }

  document.querySelectorAll('.tabs').forEach(tabs => {
    const buttons = [...tabs.querySelectorAll('[role="tab"]')];
    const select = target => {
      buttons.forEach(button => {
        const active = button === target;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-selected', active);
        button.tabIndex = active ? 0 : -1;
        document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
      });
      target.focus();
    };
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => select(button));
      button.addEventListener('keydown', e => {
        const moves = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: buttons.length - 1 };
        if (!(e.key in moves)) return;
        e.preventDefault();
        select(buttons[(moves[e.key] + buttons.length) % buttons.length]);
      });
    });
  });

  let activeModal = null;
  let modalOpener = null;
  const closeModal = () => {
    if (!activeModal) return;
    activeModal.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    if (modalOpener) modalOpener.focus();
    activeModal = null;
  };
  document.querySelectorAll('[data-modal]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const modal = document.getElementById(trigger.dataset.modal);
      if (!modal) return;
      modalOpener = trigger;
      activeModal = modal;
      modal.classList.add('is-open');
      document.body.classList.add('is-locked');
      modal.querySelector('.modal-close').focus();
    });
  });
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', e => {
      if (e.target.hasAttribute('data-close')) closeModal();
    });
  });
  document.addEventListener('keydown', e => {
    if (activeModal) trapFocus(e, focusable(activeModal.querySelector('.modal-dialog')));
    if (e.key !== 'Escape') return;
    closeModal();
    if (mobileMenu && mobileMenu.classList.contains('open')) { setMenu(false); burger.focus(); }
  });

  document.querySelectorAll('.form').forEach(form => {
    const fields = [...form.querySelectorAll('.field')];
    const submit = form.querySelector('[type="submit"]');
    const summary = form.querySelector('.form-summary');
    const showSummary = () => {
      if (!summary) return false;
      const list = summary.querySelector('ul');
      list.innerHTML = '';
      fields.filter(field => field.classList.contains('field--invalid')).forEach(field => {
        const input = field.querySelector('input, textarea, select');
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = '#' + input.id;
        link.textContent = field.querySelector('label').textContent + ' : ' + field.querySelector('.field-error').textContent;
        link.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); input.focus(); });
        item.appendChild(link);
        list.appendChild(item);
      });
      summary.hidden = false;
      summary.focus();
      return true;
    };
    const validate = field => {
      const input = field.querySelector('input, textarea, select');
      const error = field.querySelector('.field-error');
      let message = '';
      if (input.required && !input.value.trim()) {
        message = form.dataset.required;
      } else if (input.type === 'email' && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
        message = form.dataset.invalid;
      }
      field.classList.toggle('field--invalid', Boolean(message));
      field.classList.toggle('field--valid', !message && Boolean(input.value.trim()));
      input.setAttribute('aria-invalid', Boolean(message));
      error.textContent = message;
      return !message;
    };
    const send = async data => {
      const { endpoint, mailto, subject } = form.dataset;
      if (endpoint) {
        const response = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        if (!response.ok) throw new Error(response.status);
        return;
      }
      if (mailto) {
        const lines = [...data.entries()]
          .filter(([name]) => !name.startsWith('_'))
          .map(([name, value]) => `${form.querySelector(`[name="${name}"]`).closest('.field').querySelector('label').textContent}: ${value}`);
        window.location.href = `mailto:${mailto}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
        return;
      }
      await new Promise(resolve => setTimeout(resolve, 800));
    };
    fields.forEach(field => {
      const input = field.querySelector('input, textarea, select');
      const counter = field.querySelector('.field-counter');
      const count = () => {
        if (!counter) return;
        counter.textContent = input.value.length + ' / ' + input.maxLength;
        counter.classList.toggle('is-near', input.value.length >= input.maxLength * 0.9);
      };
      input.addEventListener('input', () => {
        count();
        if (field.classList.contains('field--invalid') || field.classList.contains('field--valid')) validate(field);
      });
      input.addEventListener('change', () => { if (input.value.trim()) validate(field); });
      input.addEventListener('blur', () => { if (input.value.trim()) validate(field); });
      form.addEventListener('reset', () => setTimeout(() => {
        field.classList.remove('field--valid', 'field--invalid');
        input.removeAttribute('aria-invalid');
        count();
      }));
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (form.classList.contains('is-sending')) return;
      form.classList.remove('is-error');
      const results = fields.map(validate);
      if (!results.every(Boolean)) {
        if (!showSummary()) fields[results.indexOf(false)].querySelector('input, textarea, select').focus();
        return;
      }
      if (summary) summary.hidden = true;
      const data = new FormData(form);
      if (data.get('_gotcha')) return;
      const label = submit.innerHTML;
      form.classList.add('is-sending');
      submit.disabled = true;
      submit.textContent = form.dataset.sending;
      try {
        await send(data);
        form.reset();
        form.classList.add('is-sent');
        const done = form.querySelector('.form-success');
        if (done) done.focus();
      } catch (error) {
        form.classList.add('is-error');
      } finally {
        form.classList.remove('is-sending');
        submit.disabled = false;
        submit.innerHTML = label;
      }
    });
  });

  const stickyCta = document.querySelector('.sticky-cta');
  if (stickyCta) {
    const watched = new Set();
    let scrolledPast = false;
    const updateSticky = () => stickyCta.classList.toggle('is-visible', scrolledPast && watched.size === 0);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => (entry.isIntersecting ? watched.add(entry.target) : watched.delete(entry.target)));
        updateSticky();
      });
      document.querySelectorAll('.cta-section .btn, .footer').forEach(target => observer.observe(target));
    }
    window.addEventListener('scroll', () => { scrolledPast = window.scrollY > 400; updateSticky(); }, { passive: true });
  }

  document.querySelectorAll('main img, .footer-brand img').forEach(image => {
    if (image.complete) return;
    image.classList.add('is-loading');
    const settle = () => image.classList.remove('is-loading');
    image.addEventListener('load', settle, { once: true });
    image.addEventListener('error', settle, { once: true });
  });

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const hash = a.getAttribute('href');
      if (hash.length < 2) return;
      let target = null;
      try { target = document.querySelector(hash); } catch (error) { return; }
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: motionOff() ? 'instant' : 'smooth', block: 'start' });
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
  });

  document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (link.target || link.hasAttribute('download') || link.origin !== window.location.origin) return;
    if (link.pathname === window.location.pathname && link.search === window.location.search) return;
    if (motionOff()) return;
    e.preventDefault();
    document.body.classList.add('is-leaving');
    setTimeout(() => { window.location.href = link.href; }, 300);
  });

  window.addEventListener('pageshow', e => {
    if (e.persisted) document.body.classList.remove('is-leaving');
  });
});
