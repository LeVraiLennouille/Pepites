(function (root) {
  const config = {
    url: 'https://example.com',
    favicon: '🚀',
    themeColor: '#0f4c3a',
    themeColorDark: '#0a1612',
    ogImage: 'https://picsum.photos/1200/630?random=99',
    logo: 'https://picsum.photos/600/400?random=2',
    defaultLang: 'fr',
    exclude: ['styleguide.html'],
    sitemap: 'jekyll',
    outDir: 'dist',
    business: {
      type: 'ProfessionalService',
      telephone: '+33000000000',
      email: 'contact@example.com',
      priceRange: '€€',
      address: { street: '1 rue Lorem', postalCode: '00000', city: 'Lorem', region: 'Ipsum', country: 'FR' },
      geo: null,
      hours: [{ days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '18:00' }],
      areaServed: ['FR'],
      sameAs: []
    },
    person: {
      name: 'Lorem Ipsum',
      image: 'https://picsum.photos/600/400?random=5',
      sameAs: []
    },
    languages: {
      fr: { label: 'FR', locale: 'fr_FR' },
      en: { label: 'EN', locale: 'en_US' }
    },
    nav: [['index.html', 'nav.index'], ['services.html', 'nav.services'], ['portfolio.html', 'nav.portfolio'], ['a-propos.html', 'nav.about']],
    cta: ['contact.html', 'nav.contact'],
    credit: { name: 'Lennouille.fr', url: 'https://lennouille.fr' },
    services: ['footer.service.1', 'footer.service.2', 'footer.service.3', 'footer.service.4'],
    legal: [['mentions-legales.html', 'legal.mentions'], ['cgv.html', 'legal.cgv'], ['confidentialite.html', 'legal.privacy']],
    contact: [['📍', 'contact.1.label', 'contact.1.text'], ['📧', 'contact.2.label', 'contact.2.text'], ['⏰', 'contact.3.label', 'contact.3.text'], ['⚡', 'contact.4.label', 'contact.4.text']],
    socials: ['instagram', 'linkedin', 'facebook'],
    form: {
      endpoint: '',
      mailto: ''
    },
    pages: {
    'index.html': { priority: 1.0, schema: ['LocalBusiness'] },
    'services.html': { priority: 0.8 },
    'a-propos.html': { priority: 0.7, schema: ['Person'] },
    'portfolio.html': { priority: 0.8 },
    'contact.html': { priority: 0.7, schema: ['LocalBusiness'] },
    'mentions-legales.html': { priority: 0.3 },
    'cgv.html': { priority: 0.3 },
    'confidentialite.html': { priority: 0.3 },
    '404.html': { noindex: true },
    'styleguide.html': { noindex: true }
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = config;
  } else {
    root.SITE_CONFIG = config;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
