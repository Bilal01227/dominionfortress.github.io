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
const htmlFiles = files.filter(file => file.endsWith('.html') && file !== '404.html' && !/^google[0-9a-f]+\.html$/i.test(path.basename(file)));
const routeFor = file => file === 'index.html' ? '/' : '/' + file.slice(0, -'index.html'.length);
const expectedRoutes = new Set();
const noindexRoutes = [];
const titles = new Map();
for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const route = routeFor(file);
  const robots = html.match(/<meta\b[^>]*name=["']robots["'][^>]*content=["']([^"']+)["']/i)?.[1] || '';
  if (/\bnoindex\b/i.test(robots)) {
    noindexRoutes.push(route);
    continue;
  }
  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '').replace(/<[^>]*>/g, '').trim();
  const description = (html.match(/<meta\b[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i)?.[1] || '').trim();
  const canonical = html.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1];
  if (!title || !description || !canonical) throw new Error('Missing title, description or canonical: ' + file);
  if (title.length > 60) throw new Error('Title exceeds 60 characters: ' + file + ' (' + title.length + ')');
  if (description.length > 155) throw new Error('Meta description exceeds 155 characters: ' + file + ' (' + description.length + ')');
  if (titles.has(title)) throw new Error('Duplicate title in ' + titles.get(title) + ' and ' + file + ': ' + title);
  titles.set(title, file);
  const parsed = new URL(canonical);
  if (parsed.origin !== 'https://dominion-fortress.com') throw new Error('Unexpected canonical host in ' + file);
  const canonicalRoute = parsed.pathname.endsWith('/') ? parsed.pathname : parsed.pathname + '/';
  if (canonicalRoute !== route) throw new Error('Canonical does not match route in ' + file + ': ' + canonical);
  expectedRoutes.add(route);
}
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
const sitemapRoutes = sitemapUrls.map(url => {
  const parsed = new URL(url);
  if (parsed.origin !== 'https://dominion-fortress.com') throw new Error('Unexpected sitemap host: ' + url);
  return parsed.pathname;
});
const duplicates = sitemapRoutes.filter((route, i) => sitemapRoutes.indexOf(route) !== i);
const missing = [...expectedRoutes].filter(route => !sitemapRoutes.includes(route));
const extra = [...new Set(sitemapRoutes)].filter(route => !expectedRoutes.has(route));
if (duplicates.length || missing.length || extra.length) throw new Error('Sitemap mismatch: ' + JSON.stringify({ duplicates, missing, extra }));

for (const required of ['privacy/index.html', 'security-testing-policy/index.html', 'account-recovery/index.html']) {
  if (!files.includes(required)) throw new Error('Required trust/legacy route missing: ' + required);
}
const sourceFiles = files.filter(file => /\.(html|js|mjs|txt|xml|md|json|yml|yaml)$/i.test(file));
const pagesMissingRuntime = htmlFiles.filter(file => {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  return !html.includes('/assets/sales-machine.js') || !html.includes('/assets/df-experience.css') || !html.includes('/assets/df-experience.js');
});
if (pagesMissingRuntime.length) throw new Error('Pages missing shared runtime: ' + pagesMissingRuntime.join(', '));

const llms = fs.readFileSync(path.join(root, 'llms.txt'), 'utf8');
const llmsRoutes = [...llms.matchAll(/https:\/\/dominion-fortress\.com\/[^\s)]+/g)]
  .map(match => match[0].replace(/[.,]$/, '').replace('https://dominion-fortress.com', ''));
const missingLlmsRoutes = [...new Set(llmsRoutes.filter(route => !expectedRoutes.has(route)))];
if (missingLlmsRoutes.length) throw new Error('Broken/non-indexable routes in llms.txt: ' + missingLlmsRoutes.join(', '));

const securityTxt = fs.readFileSync(path.join(root, '.well-known/security.txt'), 'utf8');
if (!securityTxt.includes('mailto:security@dominion-fortress.com') || !securityTxt.includes('/security-testing-policy/')) {
  throw new Error('security.txt is missing required contact or policy URL.');
}
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'site.webmanifest'), 'utf8'));
if (!manifest.icons?.some(icon => icon.src === '/Dominion%20Fortress%20Logo.jpg')) throw new Error('Favicon missing from web manifest.');
for (const file of htmlFiles.filter(file => !noindexRoutes.includes(routeFor(file)))) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  if (!html.includes('rel="icon"') || !html.includes('rel="manifest"')) throw new Error('Favicon/manifest missing from indexable page ' + file);
}

const homepage = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const required of ['SaaS, APIs and AI-built apps', 'Free 10-Min External Surface Check', '/audits/supabase-security/', '/tools/supabase-rls-checklist/']) {
  if (!homepage.includes(required)) throw new Error('Homepage missing security-focused content: ' + required);
}
const intake = fs.readFileSync(path.join(root, 'get-started/index.html'), 'utf8');
for (const required of ['id="project-form"', 'privacy_acknowledged', 'capture-sales-lead-v2', 'id="success"', 'id="error"']) {
  if (!intake.includes(required)) throw new Error('Project intake missing working-flow element: ' + required);
}
const sharedJs = fs.readFileSync(path.join(root, 'assets/df-experience.js'), 'utf8');
if (!sharedJs.includes('href="/audits/"') || !sharedJs.includes('Get Free Check')) throw new Error('Focused global navigation is missing.');

let checkedInlineScripts = 0;
for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = match[1];
    const source = match[2].trim();
    if (!source || /\bsrc\s*=/.test(attrs) || /application\/ld\+json/i.test(attrs)) continue;
    try { new vm.Script(source, { filename: file + ':inline-script-' + (++checkedInlineScripts) }); }
    catch (error) { throw new Error('Inline script syntax error in ' + file + ': ' + error.message); }
  }
}

const structuredDataErrors = [];
for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  for (const match of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try { JSON.parse(match[1]); }
    catch (error) { structuredDataErrors.push(file + ': ' + error.message); }
  }
}
if (structuredDataErrors.length) throw new Error('Invalid JSON-LD: ' + structuredDataErrors.join('; '));

const legacyContactStrings = [
  'contact.dominionfortress' + '@' + 'g' + 'mail.com',
  'contact' + '@' + 'dominion-fortress.com'
];
const legacyContactFiles = sourceFiles.filter(file => legacyContactStrings.some(value => fs.readFileSync(path.join(root, file), 'utf8').includes(value)));
if (legacyContactFiles.length) throw new Error('Legacy contact address remains in: ' + legacyContactFiles.join(', '));
const badContactPattern = new RegExp('wa[.]me/|' + 'what' + 's' + 'app', 'i');
const badContactFiles = sourceFiles.filter(file => file !== 'scripts/validate-site.mjs' && badContactPattern.test(fs.readFileSync(path.join(root, file), 'utf8')));
if (badContactFiles.length) throw new Error('Legacy messaging CTA remains in: ' + badContactFiles.join(', '));
const privateSecretPattern = new RegExp('sb_secret_[A-Za-z0-9_-]+|' + 'SUPABASE' + '[_]SERVICE' + '[_]ROLE' + '[_]KEY|-----BEGIN (?:RSA |EC )?PRIVATE KEY-----|ghp_[A-Za-z0-9]{20,}', 'i');
const secretFiles = sourceFiles.filter(file => file !== 'scripts/validate-site.mjs' && privateSecretPattern.test(fs.readFileSync(path.join(root, file), 'utf8')));
if (secretFiles.length) throw new Error('Potential private secret found in: ' + secretFiles.join(', '));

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
if (brokenLinks.length) throw new Error('Broken internal paths: ' + brokenLinks.slice(0, 50).join('; '));

console.log('Site quality checks passed.');
console.log('Indexable URLs in sitemap: ' + sitemapUrls.length);
console.log('Noindex HTML routes: ' + noindexRoutes.length);
console.log('JSON-LD blocks parsed: valid.');
console.log('Internal root-relative paths: no broken links.');
