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
const legacyEmails = ['contact' + '@' + 'dominionfortress.com', 'contact' + '@' + 'dominion-fortress.com', 'www.bilalanwar01' + '@' + 'gmail.com'];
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
const servicesPage = fs.readFileSync(path.join(root, 'services/index.html'), 'utf8');
if (!siteRoutes.has('/services/')) throw new Error('Services hub must be included in the indexable sitemap.');
if (!homepage.includes('href="/services/"') || !homepage.includes('connected-capabilities')) {
  throw new Error('Homepage must link to the visible Secure / Build / Discover service section.');
}
for (const required of ['/cybersecurity/','/development/','/ai/','/growth/']) {
  if (!servicesPage.includes('href="' + required + '"')) {
    throw new Error('Services hub is missing division link: ' + required);
  }
}
for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  if (/Request Free 10-Min Manual Review/i.test(html)) {
    throw new Error('The free passive check CTA must not be labeled as a manual application review: ' + file);
  }
}
if (/Free 10-Min Manual Review/i.test(homepage)) {
  throw new Error('The homepage must distinguish the free passive external check from the paid manual app audit.');
}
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
if (sharedJs.includes('.innerHTML')) throw new Error('Use safe DOM updates for shared controls.');
const salesMachine = fs.readFileSync(path.join(root, 'assets/sales-machine.js'), 'utf8');
if (!salesMachine.includes("G-1JRZ8TH5SY")
    || !salesMachine.includes("lead_submitted:'generate_lead'")
    || !salesMachine.includes("analytics_storage:'granted'")
    || !salesMachine.includes("analytics_storage:'denied'")
    || !salesMachine.includes("sendGA4(eventName,metadata,slug);")
    || !salesMachine.includes("track('email_click'")
    || !salesMachine.includes("track('book_call_click'")) {
  throw new Error('Consent-gated GA4 lead and page analytics are not configured.');
}
const privacyPage = fs.readFileSync(path.join(root, 'privacy/index.html'), 'utf8');
if (!privacyPage.includes('Google Analytics 4 (GA4)')) {
  throw new Error('Privacy notice must disclose consent-gated GA4 analytics.');
}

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

// Check the static version a crawler sees before it runs JavaScript.
const titles = new Set(), descriptions = new Set(), graph = new Map();
const site = 'https://dominion-fortress.com';
const config = JSON.parse(fs.readFileSync('site-config.json', 'utf8'));
let structured = 0, faqCount = 0;
for (const file of htmlFiles) {
  const source = fs.readFileSync(file, 'utf8');
  const route = routeFor(file);
  const requirePage = (condition, message) => {
    if (!condition) throw new Error(file + ' — ' + message);
  };
  const title = source.match(/<title>([^<]+)<\/title>/i)?.[1] || '';
  const desc = source.match(/<meta name="description" content="([^"]+)"/i)?.[1] || '';
  const decoded = value => value.replace(/&(?:amp|lt|gt|quot|#x27);/g, c => ({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#x27;':"'"}[c]));
  for (const [name,raw,seen,limit] of [['title',title,titles,60],['description',desc,descriptions,155]]) {
    const value = decoded(raw).trim();
    requirePage(value.length > 0 && value.length <= limit, name+' length '+value.length);
    requirePage(!seen.has(value), 'duplicate '+name);
    seen.add(value);
  }
  requirePage((source.match(/<h1\b/gi)||[]).length === 1,'expected one H1');
  requirePage(source.includes('<html lang="en"'), 'missing document language');
  requirePage(source.includes('mailto:'+config.email) && source.includes(config.whatsapp), 'contact details');
  requirePage(source.includes(config.booking), 'missing booking link');
  const image = source.match(/property="og:image" content="([^"]+)"/)?.[1];
  requirePage(image?.startsWith(site+'/') && knownFiles.has(decodeURIComponent(image.slice(site.length+1))), 'invalid preview image');
  requirePage(source.includes('name="twitter:image" content="'+image+'"'),'missing social card image');
  const nodes = [];
  for (const block of source.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    const data = JSON.parse(block[1]);
    nodes.push(...(data['@graph'] || [data]));
    structured++;
  }
  const get = type => nodes.find(node=>node['@type']===type);
  requirePage(get('Organization')?.email === config.email, 'organization email');
  requirePage(route==='/' || get('BreadcrumbList'), 'breadcrumbs');
  requirePage(!/AggregateRating/i.test(source),'unsupported rating');
  if (/^\/audits\//.test(route)) requirePage(get('Service')?.offers && get('FAQPage'), 'missing service or FAQ');
  if (/^\/insights\/.+/.test(route)) requirePage(get('Article'), 'missing article');
  if (/^\/tools\/.+/.test(route) && siteRoutes.has(route)) requirePage(get('SoftwareApplication')?.offers?.price==='0','tool price');
  if (get('FAQPage')) {
    const answers = [...source.matchAll(/<details><summary>([^<]+)<\/summary><p>([^<]+)<\/p><\/details>/g)];
    for (const entry of get('FAQPage').mainEntity) {
      requirePage(answers.some(a=>decoded(a[1])===entry.name && decoded(a[2])===entry.acceptedAnswer.text),'FAQ mismatch');
      faqCount++;
    }
  }
  const neighbors = new Set();
  for (const match of source.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
    const u = new URL(decoded(match[1]),site+route);
    if (u.origin !== site) continue;
    if (siteRoutes.has(u.pathname)) neighbors.add(u.pathname);
    const target = decodeURIComponent(u.pathname).slice(1) + (u.pathname.endsWith('/')?'index.html':'');
    requirePage(knownFiles.has(target),'missing target '+target);
    if (u.hash) requirePage(fs.readFileSync(target,'utf8').includes('id="'+decodeURIComponent(u.hash.slice(1))+'"'),'broken fragment '+match[1]);
  }
  graph.set(route,neighbors);
}
const depth = new Map([['/',0]]);
for (const [from,level] of depth) {
  for (const to of graph.get(from)) if (!depth.has(to)) depth.set(to,level+1);
}
const orphans = [...siteRoutes].filter(route=>!depth.has(route));
if (orphans.length) throw new Error('Unreachable from home: '+orphans.join(', '));
for (const f of files.filter(f=>f.endsWith('.js'))) {
  const code = fs.readFileSync(f,'utf8');
  new vm.Script(code,{filename:f});
  if (/\b(?:innerHTML|outerHTML|insertAdjacentHTML)\b/.test(code)) throw new Error(f+' contains an HTML sink');
}
for (const f of sourceFiles) {
  const s = fs.readFileSync(f,'utf8');
  if (/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY|sb_secret_[\w-]{10,}|(?:service_role|secret_key)\s*[:=]\s*['"][^'"]{12,}/i.test(s))
    throw new Error('Potential sensitive credential in '+f);
  for (const jwt of s.matchAll(/\beyJ[\w-]+\.(eyJ[\w-]+)\.[\w-]+/g)) {
    const payload = Buffer.from(jwt[1],'base64url').toString();
    if (payload.includes('service_role')) throw new Error('Privileged token in '+f);
  }
}
console.log(structured+' parsed JSON-LD blocks, '+faqCount+' visible FAQ matches, '+titles.size+' unique titles and descriptions.');
console.log(depth.size+' sitemap URLs reachable from home. Maximum link depth '+Math.max(...depth.values())+'.');
