const fs = require('fs');
const path = require('path');
const { SITE, createContext, resolve, expand, headTags, pageUrl, missing } = require('./components.js');

const root = __dirname;
const dist = path.join(root, 'dist');
const today = new Date().toISOString().slice(0, 10);
const languages = Object.keys(SITE.languages);

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist);

const pages = fs.readdirSync(root)
  .filter(file => file.endsWith('.html'))
  .sort((a, b) => (a === 'index.html' ? -1 : b === 'index.html' ? 1 : a.localeCompare(b)));

languages.forEach(lang => {
  const isDefault = lang === SITE.defaultLang;
  const prefix = isDefault ? '' : '../';
  const outDir = isDefault ? dist : path.join(dist, lang);
  fs.mkdirSync(outDir, { recursive: true });

  pages.forEach(file => {
    const ctx = createContext(file, lang, true);
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    const body = source
      .match(/<body>([\s\S]*)<\/body>/)[1]
      .replace(/\s*<script src="(components|site\.config|lang\/[\w-]+)\.js"><\/script>/g, '')
      .replace('src="script.js"', `src="${prefix}script.js"`);
    const resolved = resolve(body, ctx);
    const html = [
      '<!DOCTYPE html>',
      `<html lang="${lang}">`,
      '<head>',
      '  <meta charset="UTF-8">',
      '  <meta name="viewport" content="width=device-width, initial-scale=1.0">',
      `  ${headTags(ctx, resolved)}`,
      `  <link rel="stylesheet" href="${prefix}style.css">`,
      '</head>',
      `<body>${expand(resolved, ctx)}</body>`,
      '</html>',
      ''
    ].join('\n');
    fs.writeFileSync(path.join(outDir, file), html);
  });
});

['style.css', 'script.js'].forEach(file => fs.copyFileSync(path.join(root, file), path.join(dist, file)));

const entries = [];
pages.filter(file => !(SITE.pages[file] || {}).noindex).forEach(file => {
  const { priority } = SITE.pages[file] || {};
  languages.forEach(lang => {
    entries.push([
      '  <url>',
      `    <loc>${pageUrl(lang, file)}</loc>`,
      `    <lastmod>${today}</lastmod>`,
      priority === undefined ? '' : `    <priority>${priority.toFixed(1)}</priority>`,
      ...languages.map(code => `    <xhtml:link rel="alternate" hreflang="${code}" href="${pageUrl(code, file)}"/>`),
      '  </url>'
    ].filter(Boolean).join('\n'));
  });
});

fs.writeFileSync(path.join(dist, 'sitemap.xml'), [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...entries,
  '</urlset>',
  ''
].join('\n'));

fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url.replace(/\/$/, '')}/sitemap.xml\n`);

if (missing.size) {
  console.warn(`Clés de traduction manquantes :\n${[...missing].join('\n')}`);
}

console.log(`${pages.length} pages x ${languages.length} langues générées dans dist/ (${entries.length} URL dans le sitemap)`);
