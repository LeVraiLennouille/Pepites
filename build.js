const fs = require('fs');
const path = require('path');
const { SITE, createContext, resolve, expand, headTags, pageUrl, missing } = require('./components.js');

const root = __dirname;
const outName = SITE.outDir || 'dist';
if (!/^[\w-]+$/.test(outName)) {
  throw new Error(`outDir doit être un nom de dossier simple, reçu : ${outName}`);
}
const dist = path.join(root, outName);
const useJekyll = SITE.sitemap !== 'build';
const today = new Date().toISOString().slice(0, 10);
const languages = Object.keys(SITE.languages);

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist);

const pages = fs.readdirSync(root)
  .filter(file => file.endsWith('.html') && !(SITE.exclude || []).includes(file))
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

['style.css', 'script.js', 'pepite.svg'].forEach(file => fs.copyFileSync(path.join(root, file), path.join(dist, file)));
fs.cpSync(path.join(root, 'fonts'), path.join(dist, 'fonts'), { recursive: true });
if (fs.existsSync(path.join(root, 'images'))) fs.cpSync(path.join(root, 'images'), path.join(dist, 'images'), { recursive: true });

const site = new URL(SITE.url);
const base = SITE.url.replace(/\/$/, '');
const quote = value => JSON.stringify(value);

const jekyllConfig = ({ exclude, noindex }) => [
  `url: ${quote(site.origin)}`,
  `baseurl: ${quote(site.pathname.replace(/\/$/, ''))}`,
  'plugins:',
  '  - jekyll-sitemap',
  exclude.length ? `exclude:\n${exclude.map(item => `  - ${quote(item)}`).join('\n')}` : '',
  noindex.length ? `defaults:\n${noindex.map(file => `  - scope:\n      path: ${quote(file)}\n    values:\n      sitemap: false`).join('\n')}` : ''
].filter(Boolean).join('\n') + '\n';

const hiddenPages = pages.filter(file => (SITE.pages[file] || {}).noindex);

if (useJekyll) {
  const distNoindex = hiddenPages.flatMap(file => languages.map(lang => (lang === SITE.defaultLang ? file : `${lang}/${file}`)));
  fs.writeFileSync(path.join(dist, '_config.yml'), jekyllConfig({ exclude: [], noindex: distNoindex }));
  fs.writeFileSync(path.join(root, '_config.yml'), jekyllConfig({
    exclude: ['build.js', 'package.json', 'package-lock.json', 'README.md', 'node_modules', 'Gemfile', 'Gemfile.lock', outName, ...(SITE.exclude || [])],
    noindex: hiddenPages
  }));
} else {
  fs.writeFileSync(path.join(dist, '.nojekyll'), '');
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
}

fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`);

if (missing.size) {
  console.warn(`Clés de traduction manquantes :\n${[...missing].join('\n')}`);
}

console.log(`${pages.length} pages x ${languages.length} langues générées dans ${outName}/ (sitemap : ${useJekyll ? 'Jekyll, généré au déploiement' : 'sitemap.xml généré par le build'})`);
