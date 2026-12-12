((root) => {
  const SITE = root.SITE_CONFIG || require('./site.config.js');
  const ICONS = {
    instagram: 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z',
    linkedin: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
    facebook: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z'
  };

  const dictionaries = {};
  const missing = new Set();

  const dictionary = lang => {
    if (!dictionaries[lang]) {
      dictionaries[lang] = (root.I18N && root.I18N[lang]) || require(`./lang/${lang}.js`);
    }
    return dictionaries[lang];
  };

  const createContext = (page, lang, build) => {
    const t = key => {
      const value = dictionary(lang)[key];
      if (value === undefined) {
        missing.add(`${lang}:${key}`);
        return key;
      }
      return value;
    };
    const tIn = (target, key) => {
      const value = dictionary(target)[key];
      if (value === undefined) {
        missing.add(`${target}:${key}`);
        return key;
      }
      return value;
    };
    const prefix = lang === SITE.defaultLang ? '' : '../';
    const langHref = (target, file) => {
      if (target === lang) return build ? file : `${file}${target === SITE.defaultLang ? '' : `?lang=${target}`}`;
      if (build) return `${prefix}${target === SITE.defaultLang ? '' : `${target}/`}${file}`;
      return `${file}${target === SITE.defaultLang ? '' : `?lang=${target}`}`;
    };
    const to = href => (!build && lang !== SITE.defaultLang && /^[\w-]+\.html(#[\w-]+)?$/.test(href || '') ? href.replace(/^([\w-]+\.html)/, `$1?lang=${lang}`) : href);
    const asset = file => `${build ? prefix : ''}${file}`;
    return { page, lang, build, t, tIn, langHref, to, asset };
  };

  const registry = {};
  const define = (tag, render) => { registry[tag] = render; };
  const cx = (...names) => names.filter(Boolean).join(' ');
  const reveal = delay => (delay === undefined ? '' : delay === '' ? 'reveal' : `reveal reveal-delay-${delay}`);
  const attr = (name, value) => (value ? ` ${name}="${value}"` : '');
  const img = (n, extra = '') => `<img src="https://picsum.photos/600/400?random=${n}"${/\balt=/.test(extra) ? '' : ' alt=""'}${/\bwidth=/.test(extra) ? '' : ' width="600" height="400"'}${extra}>`;
  const heading = a => {
    const accent = a.accent ? `<span class="text-accent">${a.accent}</span>` : '';
    const after = a.after ? (/^[.!?,;:]/.test(a.after) ? a.after : ` ${a.after}`) : '';
    return [a.title, accent].filter(Boolean).join(' ') + after;
  };
  const list = (value, separator = '|') => (value || '').split(separator).filter(Boolean);

  const button = (a, ctx) => {
    const tag = a.tag || 'a';
    const classes = cx('btn', `btn-${a.variant || 'primary'}`, a.size && `btn-${a.size}`, reveal(a.reveal), a.class);
    const href = tag === 'a' ? attr('href', ctx.to(a.href || '#')) : attr('type', a.type || 'button');
    return `<${tag}${attr('class', classes)}${href}${attr('data-filter', a.filter)}${attr('data-modal', a.modal)}>${a.label}</${tag}>`;
  };

  let uid = 0;

  define('c-loader', () => `<div class="loader" aria-hidden="true"><div class="loader-text">${img(1, ' class="loader-logo"')}</div><div class="loader-bar"><div class="loader-bar-fill"></div></div></div>`);

  const themeButton = ctx => `<button type="button" class="theme-toggle" aria-label="${ctx.t('ui.theme')}" aria-pressed="false"></button>`;
  const motionButton = ctx => `<button type="button" class="motion-toggle" aria-label="${ctx.t('ui.motion')}" aria-pressed="false"></button>`;
  const topButton = ctx => `<button type="button" class="back-to-top" aria-label="${ctx.t('ui.top')}">${ctx.t('ui.top.short')}</button>`;
  define('c-back-to-top', (a, inner, ctx) => topButton(ctx));

  define('c-lang-banner', (a, inner, ctx) => Object.keys(SITE.languages)
    .filter(code => code !== ctx.lang)
    .map(code => `<div class="lang-banner" data-lang="${code}" role="region" aria-label="${ctx.tIn(code, 'ui.langbanner.text')}"><p lang="${code}">${ctx.tIn(code, 'ui.langbanner.text')}</p>${button({ label: ctx.tIn(code, 'ui.langbanner.switch'), href: ctx.langHref(code, ctx.page), size: 'sm', class: 'lang-banner-link' }, { to: href => href })}<button type="button" class="lang-banner-close" aria-label="${ctx.tIn(code, 'ui.langbanner.close')}">×</button></div>`)
    .join(''));

  define('c-lightbox', (a, inner, ctx) => `<div class="lightbox" role="dialog" aria-modal="true" aria-label="${ctx.t('ui.gallery')}"><button type="button" class="lightbox-close" data-close aria-label="${ctx.t('ui.close')}">×</button><button type="button" class="lightbox-nav lightbox-prev" aria-label="${ctx.t('ui.prev')}">‹</button><figure class="lightbox-figure"><img class="lightbox-image"><figcaption class="lightbox-caption"></figcaption><a class="btn btn-primary lightbox-link" href="#" hidden>${ctx.t('ui.case-study')}</a></figure><button type="button" class="lightbox-nav lightbox-next" aria-label="${ctx.t('ui.next')}">›</button></div>`);

  define('c-modal', (a, inner, ctx) => `<div class="modal" id="${a.id}" role="dialog" aria-modal="true" aria-labelledby="${a.id}-title"><div class="modal-backdrop" data-close></div><div class="card modal-dialog"><button type="button" class="modal-close" data-close aria-label="${ctx.t('ui.close')}">×</button><h3 id="${a.id}-title">${a.title}</h3>${inner}</div></div>`);

  define('c-nav', (a, inner, ctx) => {
    const link = ([href, key], extra) => `<a href="${ctx.to(href)}"${attr('class', cx(extra, href === ctx.page && 'active'))}>${ctx.t(key)}</a>`;
    const links = SITE.nav.map(item => link(item)).join('');
    const languages = Object.keys(SITE.languages);
    const switcher = languages.length > 1
      ? `<div class="lang-switch" role="group" aria-label="${ctx.t('ui.language')}">${languages.map(code => `<a href="${ctx.langHref(code, ctx.page)}" hreflang="${code}" lang="${code}"${code === ctx.lang ? ' class="is-active" aria-current="true"' : ''}>${SITE.languages[code].label}</a>`).join('')}</div>`
      : '';
    return `<nav class="nav" role="navigation" aria-label="${ctx.t('site.label')}"><div class="nav-inner"><a href="${ctx.to('index.html')}" class="nav-logo">${img(2, ` alt="${ctx.t('site.name')}"`)}</a><div class="nav-links">${links}${link(SITE.cta, 'nav-cta')}</div><div class="nav-tools">${switcher}</div><button type="button" class="nav-burger" aria-label="${ctx.t('ui.menu')}" aria-expanded="false" aria-controls="mobile-menu"><span></span><span></span><span></span></button></div></nav><div class="mobile-menu" id="mobile-menu">${links}${link(SITE.cta)}</div>`;
  });

  define('c-footer', (a, inner, ctx) => {
    const column = (title, links) => `<div class="footer-col"><h4>${ctx.t(title)}</h4>${links.map(([href, key]) => `<a href="${ctx.to(href)}">${ctx.t(key)}</a>`).join('')}</div>`;
    return `<footer class="footer"><div class="footer-inner"><div class="footer-top"><div><div class="footer-brand">${img(3, ` alt="${ctx.t('site.name')}"`)}</div><p class="footer-desc">${ctx.t('footer.desc')}</p></div>${column('footer.title.1', [...SITE.nav, SITE.cta])}${column('footer.title.2', SITE.services.map(key => ['services.html', key]))}${column('footer.title.3', SITE.legal)}</div><div class="footer-bottom"><span>${ctx.t('footer.copy')}</span><span class="footer-credit">${ctx.t('footer.credit')} <a href="${SITE.credit.url}">${SITE.credit.name}</a></span><div class="footer-tools">${themeButton(ctx)}${motionButton(ctx)}${topButton(ctx)}</div></div></div></footer>`;
  });

  define('c-img', a => `<img${attr('class', a.class)} src="https://picsum.photos/600/400?random=${a.n}" alt="${a.alt || ''}" width="${a.width || 600}" height="${a.height || 400}" loading="${a.loading || 'lazy'}">`);

  define('c-btn', (a, inner, ctx) => button(a, ctx));

  define('c-wave', () => '<div class="wavy-line" aria-hidden="true"><svg focusable="false" viewBox="0 0 1440 60" preserveAspectRatio="none"><path d="M0 30 Q360 0 720 30 Q1080 60 1440 30 L1440 60 L0 60Z"/></svg></div>');

  const ART_404 = '<svg class="art-404" viewBox="0 0 520 220" focusable="false" aria-hidden="true"><path class="art-blob" d="M260 38c40 0 82 18 92 56s-6 84-48 100-92 4-116-30-6-86 28-112c14-10 28-14 44-14z"/><g class="art-four"><path d="M140 30 50 150h125M140 30v160"/><path d="M435 30 345 150h125M435 30v160"/></g><g class="art-glass"><circle cx="248" cy="100" r="26"/><path d="m268 120 28 28"/></g><circle class="art-dot" cx="304" cy="54" r="11"/><circle class="art-dot art-dot--sm" cx="206" cy="46" r="5"/><circle class="art-dot art-dot--sm" cx="318" cy="168" r="6"/></svg>';

  define('c-page-header', (a, inner) => `<header class="page-header${a.size ? ` page-header--${a.size}` : ''}">${a.art === '404' ? ART_404 : ''}${a.code ? `<div class="error-code">${a.code}</div>` : ''}<h1 class="reveal">${heading(a)}</h1>${a.text ? `<p class="reveal reveal-delay-1">${a.text}</p>` : ''}${inner.trim() ? `<div class="row row--actions">${inner}</div>` : ''}</header>`);

  define('c-section-head', a => `<div class="section-head reveal${a.align ? ` section-head--${a.align}` : ''}"><span class="section-label">${a.label}</span><h2 class="section-title">${heading(a)}</h2>${a.text ? `<p class="section-desc">${a.text}</p>` : ''}</div>`);

  define('c-pepite-cta', (a, inner, ctx) => `<div class="card pepite-cta reveal"><div class="pepite-cta-logo"><img src="${ctx.asset('pepite.svg')}" alt="" width="190" height="68" loading="lazy"></div><div class="pepite-cta-body"><h2>${heading(a)}</h2><p>${a.text}</p>${button({ label: a.label, href: a.href || 'a-propos.html#pepite' }, ctx)}</div></div>`);
  define('c-cta', (a, inner, ctx) => `<section class="cta-section"><h2 class="reveal">${heading(a)}</h2><p class="reveal reveal-delay-1">${a.text}</p>${button({ label: a.label, href: a.href || 'contact.html', reveal: '2' }, ctx)}</section>`);

  define('c-marquee', (a, inner, ctx) => `<section class="stats-bar" aria-label="${ctx.t('ui.stats')}"><div class="stats-track">${inner}${`<div class="stats-dup" aria-hidden="true">${inner}</div>`.repeat(3)}</div></section>`);

  define('c-stats-band', (a, inner, ctx) => `<section class="stats-bar" aria-label="${ctx.t('ui.stats')}"><div class="stats-static">${inner}</div></section>`);

  define('c-stat', a => {
    if (a.variant === 'block') {
      const counter = 'animate' in a ? `${attr('data-count', a.value)}${attr('data-suffix', a.suffix)}>${a.value}${a.suffix || ''}` : `>${a.value}${a.suffix || ''}`;
      return `<div class="stat-block ${reveal(a.reveal) || 'reveal'}"><div class="number"${counter}</div><p class="label">${a.label}</p></div>`;
    }
    return `<div class="stat-item"><span class="number">${a.value}${a.suffix || ''}</span><span class="label">${a.label}</span></div>`;
  });

  const ICON_SVG = {"home": "<path d=\"m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/><path d=\"M9 22V12h6v10\"/>", "mail": "<rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/><path d=\"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7\"/>", "message-circle": "<path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22z\"/>", "mouse-pointer": "<path d=\"m3 3 7.07 16.97 2.51-7.39 7.39-2.51z\"/><path d=\"m13 13 6 6\"/>", "rocket": "<path d=\"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z\"/><path d=\"m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z\"/><path d=\"M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0\"/><path d=\"M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5\"/>", "eye": "<path d=\"M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>", "smartphone": "<rect width=\"14\" height=\"20\" x=\"5\" y=\"2\" rx=\"2\"/><path d=\"M12 18h.01\"/>", "file-text": "<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>", "target": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"6\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>", "lightbulb": "<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\"/><path d=\"M9 18h6\"/><path d=\"M10 22h4\"/>", "users": "<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><path d=\"M16 3.13a4 4 0 0 1 0 7.75\"/>", "palette": "<circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\"/><path d=\"M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.13-.29-.29-.44-.65-.44-1.13a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.55-2.5 5.55-5.55C21.97 6.01 17.46 2 12 2z\"/>", "code": "<path d=\"m16 18 6-6-6-6\"/><path d=\"m8 6-6 6 6 6\"/>", "search": "<circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/>", "layout": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 9h18\"/><path d=\"M9 21V9\"/>", "sparkles": "<path d=\"m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3z\"/>"};
  const iconHtml = name => ICON_SVG[name] ? `<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">${ICON_SVG[name]}</svg>` : (name || '');
  const initials = name => {
    const words = String(name || '').replace(/[\[\]:]/g, ' ').split(/\s+/).filter(Boolean);
    if (!words.length || String(name).trim().startsWith('[')) return '?';
    return (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase();
  };

  define('c-service-card', (a, inner, ctx) => {
    const action = a.action === 'button'
      ? button({ label: a.label, href: a.href, variant: 'outline', size: 'sm' }, ctx)
      : `<a href="${ctx.to(a.href)}" class="service-link">${a.label} <span class="arrow">→</span></a>`;
    return `<article class="${cx('card', 'service-card', a.size && `service-card--${a.size}`, reveal(a.reveal))}"><div class="service-icon" aria-hidden="true">${iconHtml(a.icon)}</div><h3>${a.title}</h3><p>${a.text}</p>${action}</article>`;
  });

  define('c-testimonial', (a, inner, ctx) => `<div class="${cx('card', 'testimonial-card', reveal(a.reveal) || 'reveal')}"><span class="testimonial-quote" aria-hidden="true">“</span><p class="testimonial-text">${a.text}</p><div class="testimonial-person"><span class="testimonial-avatar" aria-hidden="true">${a.photo ? `<img src="${ctx.asset(a.photo)}" alt="" width="48" height="48" loading="lazy">` : initials(a.author)}</span><div><div class="testimonial-author">${a.author}</div>${a.role ? `<div class="testimonial-role">${a.role}</div>` : ''}</div></div></div>`);

  define('c-process-step', a => `<div class="${cx('process-step', reveal(a.reveal) || 'reveal')}">${a.icon ? `<div class="process-icon" aria-hidden="true">${iconHtml(a.icon)}</div>` : ''}<h4>${a.title}</h4><p>${a.text}</p></div>`);

  define('c-value-card', a => `<div class="${cx('card', 'value-card', reveal(a.reveal) || 'reveal')}"><div class="service-icon value-icon" aria-hidden="true">${iconHtml(a.icon)}</div><h4>${a.title}</h4><p>${a.text}</p></div>`);

  define('c-portfolio-item', (a, inner, ctx) => `<div class="${cx('portfolio-item', 'featured' in a && 'portfolio-item--featured', reveal(a.reveal) || 'reveal')}" data-category="${a.category}"${a.href ? ` data-href="${ctx.to(a.href)}"` : ''} tabindex="0" role="button" aria-haspopup="dialog">${img(a.n, ' loading="lazy"')}<div class="portfolio-overlay"><span class="portfolio-cat">${a.text}</span><h4>${a.title}</h4><span class="portfolio-more" aria-hidden="true">${ctx.t('ui.project')}</span></div></div>`);

  define('c-chip', a => `<span class="chip">${a.label}</span>`);

  define('c-checklist', a => `<ul class="checklist">${list(a.items).map(item => `<li>${item}</li>`).join('')}</ul>`);

  define('c-legal-block', (a, inner) => `<div class="legal-block reveal"><h3>${a.title}</h3>${inner}</div>`);

  define('c-spec-group', (a, inner) => `<section class="spec-group"><h3 class="spec-title"><code>${a.name}</code></h3><div class="spec-grid${a.wide === undefined ? '' : ' spec-grid--wide'}">${inner}</div></section>`);

  define('c-spec', (a, inner) => `<figure class="spec"><div class="spec-demo">${inner}</div><figcaption><code>${a.label}</code></figcaption></figure>`);

  define('c-swatch', a => `<div class="swatch" data-swatch="${a.token}"><span>--color-${a.token}</span></div>`);

  define('c-layout', (a, inner, ctx) => `<a class="skip-link" href="#main">${ctx.t('ui.skip')}</a>${a.loader === 'false' ? '' : '<c-loader></c-loader>'}<c-nav></c-nav><main id="main" tabindex="-1">${inner}</main>${inner.includes('<c-form ') ? '' : `<a class="btn btn-primary sticky-cta" href="${ctx.to('contact.html')}">${ctx.t('ui.contact-cta')}</a>`}<c-footer></c-footer><c-lang-banner></c-lang-banner>${inner.includes('<c-portfolio-item') ? '<c-lightbox></c-lightbox>' : ''}`);

  define('c-section', (a, inner) => `<section${attr('id', a.id)} class="${cx('section', a.variant && `section--${a.variant}`)}"><div class="${cx('section-inner', 'narrow' in a && 'section-inner--narrow')}">${inner}</div></section>`);

  define('c-grid', (a, inner) => `<div class="grid grid--${a.type}">${inner}</div>`);

  define('c-row', (a, inner, ctx) => `<div class="${cx('row', `row--${a.type}`, reveal(a.reveal))}"${a.type === 'slider' ? ` tabindex="0" role="group" aria-label="${ctx.t('ui.slider')}"` : ''}>${inner}</div>`);

  define('c-section-foot', (a, inner) => `<div class="section-foot reveal"><p>${a.text}</p>${inner}</div>`);

  define('c-tabs', (a, inner) => {
    const group = `tabs-${++uid}`;
    const items = [...inner.matchAll(/<c-tab label="([^"]*)">([\s\S]*?)<\/c-tab>/g)];
    const tabs = items.map(([, label], i) => `<button type="button" role="tab" class="${cx('tab', !i && 'is-active')}" id="${group}-tab-${i}" aria-controls="${group}-panel-${i}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}">${label}</button>`).join('');
    const panels = items.map(([, , content], i) => `<div role="tabpanel" class="tab-panel" id="${group}-panel-${i}" aria-labelledby="${group}-tab-${i}"${i ? ' hidden' : ''}>${content}</div>`).join('');
    return `<div class="tabs reveal"><div class="tab-list" role="tablist">${tabs}</div>${panels}</div>`;
  });

  define('c-hero', (a, inner, ctx) => `<header class="hero"><div class="hero-inner"><div class="hero-content"><div class="hero-badge"><span class="emoji" aria-hidden="true">${a.icon}</span> ${a.badge}</div><h1><span class="line">${a.line1}</span><span class="line"><span class="highlight text-accent">${a.highlight}</span> ${a.line2}</span><span class="line">${a.line3}<span class="text-accent">.</span></span></h1><p class="hero-text">${a.text}</p><div class="hero-buttons">${button({ label: a.primary, href: a['primary-href'] }, ctx)}${button({ label: a.secondary, href: a['secondary-href'], variant: 'outline' }, ctx)}</div></div><div class="hero-visual"><div class="hero-img-wrapper">${img(a.n, ' width="420" height="500" loading="eager"')}</div><div class="hero-deco hero-deco--dot" aria-hidden="true"></div><div class="hero-deco hero-deco--blob" aria-hidden="true"></div><div class="hero-deco hero-deco--ring" aria-hidden="true"></div><svg class="deco-squiggle deco-squiggle--wave" aria-hidden="true" focusable="false" viewBox="0 0 80 80"><path class="draw-in" d="M10 40 Q25 10 40 40 Q55 70 70 40"/></svg><svg class="deco-squiggle deco-squiggle--cross float" aria-hidden="true" focusable="false" viewBox="0 0 60 60"><circle cx="30" cy="30" r="8"/><path d="M30 10 L30 50 M10 30 L50 30"/></svg></div></div></header>`);

  define('c-about-hero', (a, inner, ctx) => `<div class="about-hero reveal"><div class="about-img">${a.src ? `<img src="${ctx.asset(a.src)}" alt="${a.alt || ''}" width="600" height="500" loading="lazy">` : img(a.n, ' width="600" height="500" loading="lazy"')}</div><div class="about-text"><span class="section-label">${a.label}</span><h2>${heading(a)}</h2>${inner}${button({ label: a.button, href: a.href || 'contact.html' }, ctx)}</div></div>`);

  const contactDetail = ([icon, label, text]) => `<div class="contact-detail"><div class="contact-detail-icon" aria-hidden="true">${icon}</div><div class="contact-detail-text"><strong>${label}</strong>${text}</div></div>`;
  const socialLink = (name, ctx) => `<a href="#" class="social-link" aria-label="${name.charAt(0).toUpperCase() + name.slice(1)}"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="${ICONS[name]}"/></svg></a>`;

  define('c-contact-card', (a, inner, ctx) => `<div class="contact-wrap reveal"><div class="card contact-info"><h3>${a.title}<span class="text-accent">${a.accent}</span></h3>${SITE.contact.map(([icon, label, text]) => contactDetail([icon, ctx.t(label), ctx.t(text)])).join('')}<hr class="divider"><p class="contact-note">${a.note}</p><div class="contact-socials">${SITE.socials.map(name => socialLink(name, ctx)).join('')}</div></div></div>`);

  const form = (a, fields, ctx, modifier = '', note = '') => `<form class="${cx('form', modifier)}" novalidate${attr('data-endpoint', SITE.form.endpoint)}${attr('data-mailto', SITE.form.mailto)} data-subject="${ctx.t('form.subject')}" data-required="${ctx.t('form.required')}" data-invalid="${ctx.t('form.invalid')}" data-sending="${ctx.t('form.sending')}"><input class="visually-hidden" type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">${modifier ? '' : `<div class="form-summary" role="alert" tabindex="-1" hidden><p>${ctx.t('form.summary')}</p><ul></ul></div>`}${fields}${button({ tag: 'button', type: 'submit', label: a.submit }, ctx)}${note ? `<p class="form-note">${ctx.t(note)} <a href="${ctx.to('confidentialite.html')}">${ctx.t('ui.privacy')}</a></p>` : ''}<p class="form-error" role="alert">${ctx.t('form.error')}</p><p class="form-success" role="status" tabindex="-1">${a.success}</p></form>`;

  define('c-form', (a, inner, ctx) => `<div class="card form-card reveal"><h3>${heading(a)}</h3>${form(a, inner, ctx, '', 'form.privacy.contact')}</div>`);

  define('c-field', a => {
    const id = `field-${++uid}`;
    const required = 'required' in a ? ' required' : '';
    const autocomplete = { name: 'name', email: 'email', tel: 'tel' }[a.name] || { email: 'email', tel: 'tel' }[a.type];
    const common = `id="${id}" name="${a.name}" placeholder="${a.placeholder || ''}"${required}${autocomplete ? ` autocomplete="${autocomplete}"` : ''} aria-describedby="${id}-error"`;
    const controls = {
      textarea: `<textarea ${common} rows="${a.rows || 5}" maxlength="${a.maxlength || 1000}"></textarea>`,
      select: `<select id="${id}" name="${a.name}"${required} aria-describedby="${id}-error"><option value="">${a.placeholder || ''}</option>${list(a.options).map(option => `<option>${option}</option>`).join('')}</select>`
    };
    const control = controls[a.type] || `<input type="${a.type || 'text'}" ${common}>`;
    return `<div class="field"><label${'hidelabel' in a ? ' class="visually-hidden"' : ''} for="${id}">${a.label}</label><div class="field-control">${control}<span class="field-icon" aria-hidden="true"></span></div><div class="field-meta"><span class="field-error" id="${id}-error"></span>${a.type === 'textarea' ? `<span class="field-counter" aria-hidden="true">0 / ${a.maxlength || 1000}</span>` : ''}</div></div>`;
  });

  define('c-newsletter', (a, inner, ctx) => `<section class="newsletter"><div class="newsletter-inner"><h2 class="reveal">${heading(a)}</h2><p class="reveal reveal-delay-1">${a.text}</p>${form(a, `<c-field hidelabel type="email" name="email" label="${a.label}" placeholder="${a.placeholder}" required></c-field>`, ctx, 'form--inline', 'form.privacy.newsletter')}</div></section>`);

  define('c-faq', (a, inner) => `<div class="faq">${inner}</div>`);

  define('c-faq-item', a => `<details class="${cx('faq-item', reveal(a.reveal) || 'reveal')}" name="faq"><summary>${a.question}<span class="faq-icon" aria-hidden="true"></span></summary><div class="faq-answer"><p>${a.answer}</p></div></details>`);

  define('c-pricing-card', (a, inner, ctx) => {
    const featured = 'featured' in a;
    const features = list(a.features).map(item => `<li>${item}</li>`).join('');
    const action = button({ label: a.label, href: a.href || 'contact.html', variant: 'primary' }, ctx);
    return `<div class="${cx('card', 'pricing-card', featured && 'pricing-card--featured', reveal(a.reveal) || 'reveal')}">${a.badge ? `<span class="pricing-badge">${a.badge}</span>` : ''}<div class="pricing-price"><span class="pricing-amount">${a.price}</span><span class="pricing-currency">${a.currency || '€'}</span><span class="pricing-period">${a.period}</span></div><h3 class="pricing-name">${a.name}</h3><p class="pricing-text">${a.text}</p><ul class="checklist">${features}</ul>${action}</div>`;
  });

  define('c-team-card', a => `<div class="${cx('card', 'team-card', reveal(a.reveal) || 'reveal')}">${img(a.n, ` alt="${a.name}" loading="lazy"`)}<div class="team-card-body"><span class="team-role">${a.role}</span><h4>${a.name}</h4><p>${a.text}</p></div></div>`);

  define('c-timeline', (a, inner) => `<div class="timeline">${inner}</div>`);

  define('c-timeline-item', a => `<div class="${cx('timeline-item', reveal(a.reveal) || 'reveal')}"><span class="timeline-year">${a.year}</span><h4>${a.title}</h4><p>${a.text}</p></div>`);

  define('c-logos', a => `<div class="logos reveal">${Array.from({ length: Number(a.count || 6) }, (_, i) => img(Number(a.n) + i, ' loading="lazy"')).join('')}</div>`);

  const parseAttrs = raw => {
    const attrs = {};
    raw.replace(/([\w-]+)(?:="([^"]*)")?/g, (match, name, value) => { attrs[name] = value === undefined ? '' : value; return match; });
    return attrs;
  };

  const resolve = (html, ctx) => html.replace(/\{\{([\w.-]+)\}\}/g, (match, key) => ctx.t(key));

  const expand = (html, ctx) => {
    uid = 0;
    let output = resolve(html, ctx);
    const open = new RegExp(`<(${Object.keys(registry).join('|')})((?:\\s+[\\w-]+(?:="[^"]*")?)*)\\s*>`);
    for (let guard = 0; guard < 100000; guard++) {
      const match = open.exec(output);
      if (!match) return output;
      const [opening, tag, rawAttrs] = match;
      const start = match.index + opening.length;
      const tagPattern = new RegExp(`<(/?)${tag}(?=[\\s>])`, 'g');
      tagPattern.lastIndex = start;
      let depth = 1;
      let end = -1;
      let found;
      while ((found = tagPattern.exec(output))) {
        depth += found[1] ? -1 : 1;
        if (!depth) { end = found.index; break; }
      }
      const closing = output.indexOf('>', end) + 1;
      output = output.slice(0, match.index) + registry[tag](parseAttrs(rawAttrs), output.slice(start, end), ctx) + output.slice(closing);
    }
    return output;
  };

  const THEME_BOOT = "try{var t=localStorage.getItem('theme');if(!t){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){}";

  const baseUrl = () => SITE.url.replace(/\/$/, '');
  const pageUrl = (lang, file) => `${baseUrl()}/${lang === SITE.defaultLang ? '' : `${lang}/`}${file === 'index.html' ? '' : file}`;
  const pageTitle = ctx => ctx.t(`seo.${ctx.page.replace(/\.html$/, '')}.title`);

  const compact = object => Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined && value !== null && value !== '' && !(Array.isArray(value) && !value.length)));

  const localBusiness = (ctx, base) => {
    const business = SITE.business;
    return compact({
      '@type': business.type,
      '@id': `${base}/#localbusiness`,
      name: ctx.t('site.name'),
      description: ctx.t('business.description'),
      url: `${base}/`,
      image: SITE.ogImage,
      logo: SITE.logo,
      telephone: business.telephone,
      email: business.email,
      priceRange: business.priceRange,
      address: compact({
        '@type': 'PostalAddress',
        streetAddress: business.address.street,
        postalCode: business.address.postalCode,
        addressLocality: business.address.city,
        addressRegion: business.address.region,
        addressCountry: business.address.country
      }),
      geo: business.geo ? { '@type': 'GeoCoordinates', latitude: business.geo.latitude, longitude: business.geo.longitude } : undefined,
      openingHoursSpecification: business.hours.map(hours => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: hours.days, opens: hours.opens, closes: hours.closes })),
      areaServed: business.areaServed,
      sameAs: business.sameAs
    });
  };

  const person = (ctx, base) => compact({
    '@type': 'Person',
    '@id': `${base}/#person`,
    name: SITE.person.name,
    jobTitle: ctx.t('person.jobTitle'),
    description: ctx.t('person.description'),
    image: SITE.person.image,
    url: pageUrl(ctx.lang, ctx.page),
    worksFor: { '@id': `${base}/#organization` },
    sameAs: SITE.person.sameAs
  });

  const structuredData = (ctx, html) => {
    const base = baseUrl();
    const graph = [
      { '@type': 'Organization', '@id': `${base}/#organization`, name: ctx.t('site.name'), url: `${base}/`, logo: SITE.logo },
      { '@type': 'WebSite', '@id': `${base}/#website`, name: ctx.t('site.name'), url: pageUrl(ctx.lang, 'index.html'), inLanguage: ctx.lang, publisher: { '@id': `${base}/#organization` } }
    ];
    if (ctx.page !== 'index.html') {
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: ctx.t('nav.index'), item: pageUrl(ctx.lang, 'index.html') },
          { '@type': 'ListItem', position: 2, name: pageTitle(ctx), item: pageUrl(ctx.lang, ctx.page) }
        ]
      });
    }
    const schema = (SITE.pages[ctx.page] || {}).schema || [];
    if (schema.includes('LocalBusiness')) graph.push(localBusiness(ctx, base));
    if (schema.includes('Person')) graph.push(person(ctx, base));
    const questions = [...html.matchAll(/<c-faq-item((?:\s+[\w-]+(?:="[^"]*")?)*)\s*>/g)].map(match => parseAttrs(match[1]));
    if (questions.length) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: questions.map(q => ({ '@type': 'Question', name: q.question, acceptedAnswer: { '@type': 'Answer', text: q.answer } }))
      });
    }
    const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
    return `<script type="application/ld+json">${json}</script>`;
  };

  const headTags = (ctx, html) => {
    const page = SITE.pages[ctx.page] || {};
    const description = ctx.t(`seo.${ctx.page.replace(/\.html$/, '')}.description`);
    const title = ctx.page === 'index.html' ? pageTitle(ctx) : `${pageTitle(ctx)} | ${ctx.t('site.name')}`;
    const url = pageUrl(ctx.lang, ctx.page);
    const favicon = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">${SITE.favicon}</text></svg>`)}`;
    const codes = Object.keys(SITE.languages);
    return [
      `<script>${THEME_BOOT}</script>`,
      `<title>${title}</title>`,
      `<meta name="description" content="${description}">`,
      page.noindex ? '<meta name="robots" content="noindex">' : '',
      `<link rel="canonical" href="${url}">`,
      ...codes.map(code => `<link rel="alternate" hreflang="${code}" href="${pageUrl(code, ctx.page)}">`),
      `<link rel="alternate" hreflang="x-default" href="${pageUrl(SITE.defaultLang, ctx.page)}">`,
      `<link rel="icon" href="${favicon}">`,
      `<meta name="theme-color" content="${SITE.themeColor}">`,
      `<meta name="theme-color" content="${SITE.themeColorDark}" media="(prefers-color-scheme: dark)">`,
      '<meta property="og:type" content="website">',
      `<meta property="og:site_name" content="${ctx.t('site.name')}">`,
      `<meta property="og:title" content="${title}">`,
      `<meta property="og:description" content="${description}">`,
      `<meta property="og:url" content="${url}">`,
      `<meta property="og:image" content="${SITE.ogImage}">`,
      `<meta property="og:locale" content="${SITE.languages[ctx.lang].locale}">`,
      ...codes.filter(code => code !== ctx.lang).map(code => `<meta property="og:locale:alternate" content="${SITE.languages[code].locale}">`),
      '<meta name="twitter:card" content="summary_large_image">',
      `<meta name="twitter:title" content="${title}">`,
      `<meta name="twitter:description" content="${description}">`,
      `<meta name="twitter:image" content="${SITE.ogImage}">`,
      structuredData(ctx, html)
    ].filter(Boolean).join('\n  ');
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SITE, createContext, resolve, expand, headTags, pageUrl, missing };
  }

  if (typeof document !== 'undefined') {
    const requested = new URLSearchParams(location.search).get('lang');
    const lang = SITE.languages[requested] ? requested : SITE.defaultLang;
    const ctx = createContext(location.pathname.split('/').pop() || 'index.html', lang, false);
    document.documentElement.lang = lang;
    document.querySelectorAll('c-layout').forEach(layout => {
      const source = resolve(layout.outerHTML, ctx);
      document.head.insertAdjacentHTML('beforeend', headTags(ctx, source));
      layout.outerHTML = expand(source, ctx);
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
