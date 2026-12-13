import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else files.push(path.relative(root, full).split(path.sep).join('/'));
  }
}
walk(root);

const isVerificationPage = file => /^google[0-9a-f]+\.html$/i.test(path.basename(file));
const htmlFiles = files.filter(file => file.endsWith('.html') && file !== '404.html' && !isVerificationPage(file));
const routeFor = file => file === 'index.html' ? '/' : '/' + file.slice(0, -'index.html'.length);
// Only self-canonical, indexable pages belong in the XML sitemap. Keep alternate
// canonical URLs and noindex pages live, but do not advertise them for indexing.
const expectedRoutes = new Set();
const alternateCanonicalRoutes = [];
const noindexRoutes = [];
for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const route = routeFor(file);
  const robots = html.match(/<meta\b[^>]*name=["']robots["'][^>]*content=["']([^"']+)["']/i)?.[1] || '';
  if (/\bnoindex\b/i.test(robots)) {
    noindexRoutes.push(route);
    continue;
  }
  const canonical = html.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1];
  if (!canonical) throw new Error('Indexable page is missing a canonical URL: ' + file);
  const canonicalUrl = new URL(canonical);
  if (canonicalUrl.origin !== 'https://dominion-fortress.com') throw new Error('Unexpected canonical host in ' + file + ': ' + canonical);
  const canonicalRoute = canonicalUrl.pathname.endsWith('/') ? canonicalUrl.pathname : canonicalUrl.pathname + '/';
  if (canonicalRoute === route) expectedRoutes.add(route);
  else alternateCanonicalRoutes.push({ route, canonicalRoute });
}
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
const normalizedSitemap = sitemapUrls.map(url => {
  const parsed = new URL(url);
  if (parsed.origin !== 'https://dominion-fortress.com') throw new Error('Unexpected sitemap host: ' + url);
  return parsed.pathname;
});
const duplicates = normalizedSitemap.filter((route, i) => normalizedSitemap.indexOf(route) !== i);
const missing = [...expectedRoutes].filter(route => !normalizedSitemap.includes(route));
const extra = [...new Set(normalizedSitemap)].filter(route => !expectedRoutes.has(route));
if (duplicates.length || missing.length || extra.length) {
  console.error({ duplicates, missing, extra });
  throw new Error('Sitemap does not exactly match published HTML routes.');
}
if (!files.includes('privacy/index.html') || !files.includes('security-testing-policy/index.html')) {
  throw new Error('Required privacy or security-testing policy page is missing.');
}

const pagesMissingRuntime = htmlFiles.filter(file => {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  return !html.includes('/assets/sales-machine.js')
    || !html.includes('/assets/df-experience.css')
    || !html.includes('/assets/df-experience.js');
});
if (pagesMissingRuntime.length) throw new Error('Pages missing shared runtime: ' + pagesMissingRuntime.join(', '));
const sourceFiles = files.filter(file => /\.(html|js|txt|xml)$/i.test(file));
const legacyEmails = ['contact' + '@' + 'dominionfortress.com', 'contact.dominionfortress' + '@' + 'gmail.com', 'www.bilalanwar01' + '@' + 'gmail.com'];
const oldEmailFiles = sourceFiles.filter(file => { const content = fs.readFileSync(path.join(root, file), 'utf8'); return legacyEmails.some(email => content.includes(email)); });
if (oldEmailFiles.length) throw new Error('Old contact email found in: ' + oldEmailFiles.join(', '));
const llms = fs.readFileSync(path.join(root, 'llms.txt'), 'utf8');
const siteRoutes = new Set([...expectedRoutes]);
const llmsRoutes = [...llms.matchAll(/https:\/\/dominion-fortress\.com\/[^\s)]+/g)]
  .map(match => match[0].replace(/[.,]$/, '').replace('https://dominion-fortress.com', ''));
const missingLlmsRoutes = [...new Set(llmsRoutes.filter(route => !siteRoutes.has(route)))];
if (missingLlmsRoutes.length) throw new Error('Broken routes in llms.txt: ' + missingLlmsRoutes.join(', '));
if (!files.includes('.well-known/security.txt')) throw new Error('security.txt is missing.');
const securityTxt = fs.readFileSync(path.join(root, '.well-known/security.txt'), 'utf8');
if (!securityTxt.includes('mailto:security@dominion-fortress.com') || !securityTxt.includes('https://dominion-fortress.com/security-testing-policy/')) {
  throw new Error('security.txt contact or policy URL is incorrect.');
}
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'site.webmanifest'), 'utf8'));
if (!manifest.icons?.some(icon => icon.src === '/Dominion%20Fortress%20Logo.jpg')) throw new Error('Favicon missing from web manifest.');
for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  if (!html.includes('rel="icon"') || !html.includes('rel="manifest"')) throw new Error('Favicon/manifest link missing from ' + file);
}
const homepage = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const forbiddenHomepageClaims = [
  /since\s+2010/i,
  /Sarah Johnson|Michael Chen|Emily Roberts/i,
  /\$297\s*\/\s*month/i,
  /finance\s*(?:&|and)\s*accounting/i,
];
for (const pattern of forbiddenHomepageClaims) {
  if (pattern.test(homepage)) throw new Error('Unsupported or inactive homepage claim found: ' + pattern);
}
if (!/href=["']\/digital-store\/["']/i.test(homepage) || !/digital software store/i.test(homepage)) {
  throw new Error('Homepage must retain the accurate Digital software store route.');
}
const intake = fs.readFileSync(path.join(root, 'get-started/index.html'), 'utf8');
for (const required of ['id="project-form"', 'privacy_acknowledged', 'capture-sales-lead-v2', 'id="success"', 'id="error"']) {
  if (!intake.includes(required)) throw new Error('Project intake is missing a required working-flow element: ' + required);
}
const sharedJs = fs.readFileSync(path.join(root, 'assets/df-experience.js'), 'utf8');
if (!sharedJs.includes('contact@dominion-fortress.com')) throw new Error('Verified contact email missing from shared experience script.');

let checkedInlineScripts = 0;
for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = match[1];
    const source = match[2].trim();
    if (!source || /\bsrc\s*=/.test(attrs) || /application\/ld\+json/i.test(attrs)) continue;
    try {
      new vm.Script(source, { filename: file + ':inline-script-' + (++checkedInlineScripts) });
    } catch (error) {
      console.error('Inline script syntax error in ' + file + ': ' + error.message);
      throw error;
    }
  }
}

const knownFiles = new Set(files);
const brokenLinks = [];
for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  for (const match of html.matchAll(/\b(?:href|src)\s*=\s*["']([^"']+)["']/gi)) {
    const value = match[1];
    if (!value.startsWith('/') || value.startsWith('//')) continue;
    let pathname;
    try { pathname = decodeURIComponent(new URL(value, 'https://dominion-fortress.com').pathname); }
    catch { continue; }
    if (pathname === '/') pathname = '/index.html';
    else if (pathname.endsWith('/')) pathname += 'index.html';
    const target = pathname.slice(1);
    if (!knownFiles.has(target)) brokenLinks.push(file + ' -> ' + value);
  }
}
if (brokenLinks.length) {
  console.error('Broken internal links (' + brokenLinks.length + '):');
  for (const link of brokenLinks.slice(0, 50)) console.error(' - ' + link);
  throw new Error('Internal-link validation failed.');
}

console.log('Site quality checks passed.');
console.log('Indexable self-canonical HTML routes in sitemap: ' + sitemapUrls.length);
console.log('Noindex routes excluded: ' + noindexRoutes.length);
console.log('Alternate canonical routes excluded: ' + alternateCanonicalRoutes.length);
console.log('Inline scripts syntax-checked: ' + checkedInlineScripts);
console.log('Internal links checked: no broken root-relative links.');
