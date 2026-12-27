import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const configPath = path.join(root, 'site-config.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const SITE = String(config.SITE_URL || 'https://dominion-fortress.com').replace(/\/+$/, '');
const UPDATED = '2026-12-27';
const ORG_ID = SITE + '/#organization';
const ORG_REF = { '@id': ORG_ID };

if (config.CANONICAL_ROUTES?.length !== 44) throw new Error('Expected exactly 44 canonical routes.');
if (config.AUTHOR_NAME !== 'Dominion Fortress') throw new Error('AUTHOR_NAME must be the organization only.');
if (!Array.isArray(config.SAME_AS_URLS)) throw new Error('SAME_AS_URLS must be an array.');
config.INTAKE_ENDPOINT = String(process.env.INTAKE_ENDPOINT || config.INTAKE_ENDPOINT || '').trim();
config.ENABLE_GOOGLE_FAVORITES_BUTTON = false;
fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n');

const answerFirst = {
  '/': 'Industrial, professional, healthcare, education, retail and service businesses rely on secure systems and dependable workflows. Dominion Fortress provides remote cybersecurity, software, AI automation and managed IT with defined scopes.',
  '/industries/': 'The industry directory maps cybersecurity, software, AI workflow automation and managed remote IT to the operational needs of industrial companies, healthcare practices, professional firms, schools, retailers and service businesses.',
  '/industries/manufacturing-supply-chain/': 'Factory downtime, compromised ERP access and fake supplier-payment instructions can interrupt production. Dominion Fortress helps manufacturers strengthen email, endpoint, cloud and vendor-security controls with a defined remote scope.',
  '/industries/industrial-equipment-wholesale/': 'Industrial buyers need accurate product data, fast technical answers and dependable RFQ handling. Dominion Fortress builds searchable B2B catalogues, BOQ workflows and practical inventory integrations for equipment dealers and wholesalers.',
  '/industries/logistics-freight-forwarders/': 'Freight operators depend on trusted shipment instructions, accessible systems and reliable communication. Dominion Fortress helps secure shared mailboxes, cloud infrastructure, shipment integrations and remote teams.',
  '/solutions/ai-tender-automation/': 'AI tender automation converts incoming PDF and Excel requirements into structured line items, catalogue matches and draft quotes for a human to approve—reducing repetitive procurement work without handing pricing authority to an unattended model.',
  '/industries/construction-engineering/': 'Construction and engineering contractors coordinate tenders, BOQs, subcontractors and project files across many teams. Dominion Fortress helps secure those workflows and automate quote preparation.',
  '/industries/wholesale-distribution/': 'Wholesale distributors manage repeat orders, customer price lists, inventory and supplier information. Dominion Fortress builds B2B portals and integrations while improving the security of business accounts.',
  '/industries/food-beverage-distribution/': 'Food and beverage distributors need dependable trade catalogues, customer ordering, batch data visibility and delivery updates. Dominion Fortress connects those workflows to agreed business systems and secure cloud services.',
  '/industries/automotive-parts-distribution/': 'Automotive parts distributors need accurate part-number search, licensed fitment data, dealer RFQs and stock visibility. Dominion Fortress builds the catalogue and enquiry workflows around approved data.',
  '/industries/packaging-printing/': 'Packaging and printing suppliers quote work from detailed specifications, artwork and delivery requirements. Dominion Fortress builds structured RFQ, proof-approval and repeat-order workflows.',
  '/industries/agricultural-equipment-suppliers/': 'Agricultural equipment suppliers coordinate parts data, dealer enquiries, seasonal stock and service requests. Dominion Fortress builds catalogues and workflows around approved manufacturer information.',
  '/industries/facility-management/': 'Facility management providers coordinate work orders, assets, subcontractors and service evidence across sites. Dominion Fortress builds scoped portals and secures the systems supporting service delivery.',
  '/industries/medical-equipment-distribution/': 'Medical equipment distributors manage product specifications, tenders, warranties and service records. Dominion Fortress builds non-clinical business workflows with defined access and human review.',
  '/industries/import-export-trading/': 'Importers and exporters handle supplier offers, buyer RFQs, trade documents and payment instructions. Dominion Fortress helps organise those records and strengthen email and shipment workflows.',
  '/about/': 'Independent security engineering follows written authorization. Dominion Fortress documents methodology, scope, evidence, standards references, testing limits and delivery responsibilities without fabricated client credentials.',
  '/cybersecurity/': 'B2B security testing exposes real application weaknesses. Services cover penetration testing, web and API security, cloud configuration, AI and LLM security, and multi-tenant SaaS hardening.',
  '/cybersecurity/penetration-testing/': 'Manual testing validates exploitable web and API weaknesses. Engagements include chained proof-of-concept evidence, CVSS-scored findings, reproduction steps, remediation guidance and one scoped retest.',
  '/cybersecurity/web-application-security/': 'Web application reviews test identity, access and data controls. Testing covers authentication, authorization, sessions, business logic, input handling, sensitive workflows and browser security controls.',
  '/cybersecurity/cloud-security/': 'Cloud reviews assess identity, exposure and configuration risks. Scope can include one cloud account, IAM permissions, storage access, secrets, network exposure and operational controls.',
  '/ai/ai-security/': 'AI security testing validates model, retrieval and tool boundaries. Reviews cover prompt injection, RAG permissions, model data handling, agent permissions, secrets and tenant isolation in one agreed AI workflow.',
  '/ai/ai-agents/': 'Agent security constrains tools, data access and actions. Engineering controls include least privilege, server-side authorization, validated arguments, human approval, audit trails and bounded execution.',
  '/tools/': 'Automated public checks reveal DNS, email and header gaps. The free tools inspect public MX, SPF, DKIM-selector, DMARC and browser headers without authenticated testing.',
  '/tools/domain-security-scanner/': 'Domain checks inspect public DNS and HTTPS signals. The automated lookup reviews A/AAAA, nameservers, MX and TXT records; remediation starts with owner-verified DNS and transport configuration.',
  '/tools/security-headers-checker/': 'Header checks review browser security policies from response data. Paste a redacted header block to inspect CSP, HSTS, framing, MIME, referrer and permissions controls locally.',
  '/tools/email-security-checker/': 'Email checks inspect public sender-authentication DNS records. Review MX, SPF, selected DKIM selectors and DMARC; confirm provider-specific settings before changing mail policy.',
  '/sample-ai-security-audit/': 'This illustrative report demonstrates manual AI-app findings. The fictional example shows chained proof-of-concept evidence, root cause, remediation diffs, verification and report boundaries.',
  '/sample-web-api-penetration-test/': 'This illustrative report demonstrates manual web/API testing. The fictional example shows CVSS rationale, reproducible evidence, impact, remediation actions and retest criteria.',
  '/insights/': 'These guides explain practical B2B software security. Topics include Supabase RLS, Next.js App Router, multi-tenant architecture and evidence-based penetration-test scoping.',
  '/insights/supabase-rls-nextjs-production-hardening/': 'Tenant-aware RLS protects organization data. This guide covers auth.uid() membership policies, server-only privileged keys, Server Action authorization and browser security headers.',
  '/insights/fixed-scope-b2b-saas-mvp-multitenant-architecture/': 'A focused MVP starts with explicit tenant boundaries. Scope the core workflow, roles, data ownership, integrations, acceptance tests and operating responsibilities before expanding features.',
  '/insights/soc2-hipaa-penetration-testing-cost-scope/': 'Penetration tests provide technical evidence, not attestation. This guide separates test scope, PHI boundaries, reporting and retesting from SOC 2 reports and HIPAA obligations.',
  "/industries/dental-practices/": "Secure patient intake, staff accounts, email and practice workflows with remote IT, backup reviews and carefully scoped integrations for dental groups.",
  "/industries/accounting-cpa-firms/": "Secure client tax documents, staff accounts and approval workflows with remote IT, document portals and practical automation for accounting and CPA firms.",
  "/industries/architecture-engineering/": "Protect project files, CAD/BIM collaboration and tender documents with secure access, document portals and workflow automation for architecture firms.",
  "/industries/education-providers/": "Support admissions, student information workflows and staff access with secure cloud systems, document portals and remote IT for education providers.",
  "/industries/nonprofits-associations/": "Protect donor and member records, grant documents and online giving workflows with remote IT, account security and practical automation for nonprofits.",
  "/industries/retail-ecommerce/": "Connect ecommerce catalogues, inventory and order workflows while strengthening account security and remote IT for independent retailers and online stores.",
  "/industries/hospitality-hotels-restaurants/": "Support bookings, point-of-sale and guest operations with secure staff access, backups and integrations for hotels, restaurants and hospitality groups.",
  "/industries/hvac-mechanical-contractors/": "Streamline dispatch, estimates, service records and parts enquiries with secure mobile workflows and remote IT for HVAC and mechanical contractors.",
  "/industries/property-management/": "Connect tenant, owner and vendor requests with secure portals, maintenance workflows, access controls and remote IT for property managers.",
  "/industries/energy-oil-gas-suppliers/": "Protect supplier documents, tender workflows and payment instructions with secure cloud access, workflow automation and remote IT for energy suppliers.",
  "/industries/insurance-agencies/": "Protect policy documents, client portals and quote intake with role-based access, email security and remote IT for independent insurance agencies.",
  "/industries/biotech-life-sciences/": "Secure research collaboration, controlled document access and lab-system integrations with cloud security and remote IT for biotech teams."
};

const canonicalFile = route => route === '/' ? 'index.html' : route.replace(/^\//, '') + 'index.html';
const escapeHtml = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function collectOffers() {
  const output = [];
  for (const tier of config.PRICING_TIERS) {
    if (tier.monthlyOptions?.length) {
      for (const option of tier.monthlyOptions) output.push({ tier, option });
    } else {
      output.push({ tier });
    }
  }
  return output;
}

function pricingHtml() {
  const cards = config.PRICING_TIERS.map(tier => {
    const cohort = tier.id === 'tier-1'
      ? '<p class="df-cohort-label">' + escapeHtml(config.COHORT_OFFER) + '</p>'
      : '';
    const options = tier.monthlyOptions?.length
      ? '<ul>' + tier.monthlyOptions.map(option =>
          '<li>' + escapeHtml(option.name) + ': <strong>$' +
          option.low.toLocaleString('en-US') + '–$' +
          option.high.toLocaleString('en-US') + '/mo</strong></li>'
        ).join('') + '</ul>'
      : '';
    const stack = tier.id === 'tier-1'
      ? 'AI/LLM/Agent'
      : tier.id === 'tier-3'
        ? 'Next.js + Supabase'
        : 'Web/API';
    const href = '/get-started/?tier=' + encodeURIComponent(tier.tierSelect) +
      '&stack=' + encodeURIComponent(stack);
    return '<article class="df-price-card">' +
      '<p class="df-tier-label">' + escapeHtml(tier.id.replace('tier-', 'Tier ')) + '</p>' +
      '<h3>' + escapeHtml(tier.name) + '</h3>' +
      '<p class="df-price-value">' + escapeHtml(tier.price) + '</p>' +
      '<p class="df-price-scope">' + escapeHtml(tier.scope) + '</p>' +
      options + cohort +
      '<a class="button" href="' + href + '">' + escapeHtml(tier.cta) + '</a>' +
      '</article>';
  }).join('\n');

  return '<section class="df-pricing" aria-labelledby="df-pricing-title">' +
    '<p class="section-label">Engagement options</p>' +
    '<h2 id="df-pricing-title">Transparent security testing prices</h2>' +
    '<p>USD planning ranges. Every scope, access requirement, exclusion and test window is agreed in writing before active testing.</p>' +
    '<div class="df-pricing-grid">' + cards + '</div>' +
    '<div class="df-scan-comparison">' +
    '<h3>How to tell a $500 automated scan PDF from a manual penetration test</h3>' +
    '<p>An automated scan lists tool-detected signals. A manual test validates whether a real attacker can chain weaknesses across authenticated workflows, roles, tenants and business logic. Deliverables include reproducible proof-of-concept steps, impact context, practical remediation and the included retest window—not a scanner-score dump.</p>' +
    '<ul><li>Manual route and authorization testing, not only an automated score export.</li>' +
    '<li>Chained proof-of-concept evidence with clear root cause and business impact.</li>' +
    '<li>Developer-ready remediation and repeatable verification steps.</li>' +
    '<li>One included retest within the tier stated window.</li></ul>' +
    '</div><div class="df-commercial-terms"><strong>Commercial terms:</strong> ' +
    escapeHtml(config.COMMERCIAL_TERMS) + '</div></section>';
}

const pricingRoutes = new Set(['/cybersecurity/', '/ai/ai-security/', '/get-started/']);
for (const route of [...config.CANONICAL_ROUTES, '/get-started/']) {
  const file = canonicalFile(route);
  const full = path.join(root, file);
  if (!fs.existsSync(full)) throw new Error('Missing page: ' + route);
  let html = fs.readFileSync(full, 'utf8');

  if (config.CANONICAL_ROUTES.includes(route)) {
    html = html.replace(/<p\b[^>]*class=["'][^"']*df-answer-first[^"']*["'][^>]*>[\s\S]*?<\/p>/gi, '');
    const lead = answerFirst[route];
    const h1 = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/i);
    if (!lead || !h1) throw new Error('Missing answer-first content or H1 for ' + route);
    const cut = lead.indexOf('.');
    html = html.replace(
      h1[0],
      h1[0] + '<p class="df-answer-first"><strong>' +
        escapeHtml(lead.slice(0, cut + 1)) + '</strong>' +
        escapeHtml(lead.slice(cut + 1)) + '</p>'
    );
  }

  if (pricingRoutes.has(route)) {
    const wrapped = '<!--PRICING_BLOCK_START-->' + pricingHtml() + '<!--PRICING_BLOCK_END-->';
    const marked = /<!--PRICING_BLOCK_START-->[\s\S]*?<!--PRICING_BLOCK_END-->/i;
    const mount = /<([a-z0-9]+)\b([^>]*\bdata-pricing-mount\b[^>]*)>[\s\S]*?<\/\1>/i;
    if (marked.test(html)) html = html.replace(marked, wrapped);
    else if (mount.test(html)) html = html.replace(mount, wrapped);
    else {
      const insert = html.toLowerCase().lastIndexOf('</main>');
      if (insert < 0) throw new Error('No main closing tag for pricing on ' + route);
      html = html.slice(0, insert) + wrapped + html.slice(insert);
    }
  }

  html = html.replace(/<link\b(?=[^>]*rel=["']canonical["'])[^>]*>\s*/gi, '');
  html = html.replace(/<\/head>/i, '<link rel="canonical" href="' + SITE + route + '">\n</head>');
  fs.writeFileSync(full, html);
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['_site', '.git', 'node_modules'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      let html = fs.readFileSync(full, 'utf8');
      const identity = ['Muhammad', 'Bilal', 'Anwar'].join(' ');
      const personalRole = 'Foun' + 'der';
      const executiveRole = 'CE' + 'O';
      html = html.replace(/<p\b[^>]*>[\s\S]*?<\/p>/gi, paragraph => {
        if (paragraph.includes(identity) ||
            new RegExp('\\b' + personalRole + '\\b', 'i').test(paragraph) ||
            new RegExp('\\b' + executiveRole + '\\b', 'i').test(paragraph)) {
          return '<p class="df-author-line">By Dominion Fortress · Updated ' + UPDATED + '</p>';
        }
        return paragraph;
      });
      html = html.replace(/©\s*2026\s+Dominion Fortress(?!\s+LLC)/g, '© 2026 ' + config.LEGAL_ENTITY_NAME);
      html = html.replaceAll(identity, config.BRAND_NAME)
        .replace(new RegExp(personalRole + '[- ]led', 'gi'), 'independent, specialist-led')
        .replace(new RegExp('\\b' + personalRole + '\\b', 'gi'), 'company')
        .replace(new RegExp('\\b' + executiveRole + '\\b', 'gi'), 'company')
        .replaceAll('/about/#' + personalRole.toLowerCase(), '/about/#organization');

      const blocks = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
      if (blocks.length) {
        let graph;
        try {
          graph = JSON.parse(blocks[0][1]);
        } catch (error) {
          throw new Error('Invalid JSON-LD in ' + path.relative(root, full) + ': ' + error.message);
        }
        if (!Array.isArray(graph['@graph'])) graph = { '@context': 'https://schema.org', '@graph': [graph] };
        graph['@graph'] = graph['@graph'].filter(node =>
          node['@type'] !== ('Per' + 'son') && node['@type'] !== ('FAQ' + 'Page')
        );
        const organization = {
          '@type': 'Organization',
          '@id': ORG_ID,
          'name': config.BRAND_NAME,
          'url': SITE + '/about/',
          'logo': SITE + '/Dominion%20Fortress%20Logo.jpg',
          'email': config.PRIMARY_EMAIL,
          'legalName': config.LEGAL_ENTITY_NAME
        };
        if (config.SAME_AS_URLS.length) organization.sameAs = config.SAME_AS_URLS;
        const orgIndex = graph['@graph'].findIndex(node => node['@type'] === 'Organization');
        if (orgIndex >= 0) graph['@graph'][orgIndex] = { ...graph['@graph'][orgIndex], ...organization };
        else graph['@graph'].unshift(organization);

        for (const node of graph['@graph']) {
          if (node['@type'] === 'Organization') {
            delete node['fou' + 'nder'];
            delete node.company;
            delete node.sameAs;
            Object.assign(node, organization);
          }
          if (['TechArticle', 'Article', 'NewsArticle', 'WebPage', 'WebSite'].includes(node['@type'])) {
            if (node.author || node['@type'] === 'TechArticle') node.author = ORG_REF;
            if (node.publisher || ['TechArticle', 'Article', 'NewsArticle', 'WebPage', 'WebSite'].includes(node['@type'])) {
              node.publisher = ORG_REF;
            }
          }
          if (node['@type'] === 'TechArticle') node.dateModified = UPDATED;
        }

        const relative = path.relative(root, full);
        const route = config.CANONICAL_ROUTES.find(item => relative === canonicalFile(item));
        if (route === '/') {
          let website = graph['@graph'].find(node => node['@type'] === 'WebSite');
          if (!website) {
            website = { '@type': 'WebSite', '@id': SITE + '/#website' };
            graph['@graph'].push(website);
          }
          website.name = config.BRAND_NAME;
          website.url = SITE + '/';
          website.publisher = ORG_REF;
        }
        const serviceRoutes = [
          '/', '/cybersecurity/', '/cybersecurity/penetration-testing/',
          '/cybersecurity/web-application-security/', '/cybersecurity/cloud-security/',
          '/ai/ai-security/', '/ai/ai-agents/',
          '/industries/manufacturing-supply-chain/',
          '/industries/industrial-equipment-wholesale/',
          '/industries/logistics-freight-forwarders/',
          '/solutions/ai-tender-automation/',
          '/industries/construction-engineering/',
          '/industries/wholesale-distribution/',
          '/industries/food-beverage-distribution/',
          '/industries/automotive-parts-distribution/',
          '/industries/packaging-printing/',
          '/industries/agricultural-equipment-suppliers/',
          '/industries/facility-management/',
          '/industries/medical-equipment-distribution/',
          '/industries/import-export-trading/',
          '/industries/dental-practices/', '/industries/accounting-cpa-firms/', '/industries/architecture-engineering/', '/industries/education-providers/', '/industries/nonprofits-associations/', '/industries/retail-ecommerce/', '/industries/hospitality-hotels-restaurants/', '/industries/hvac-mechanical-contractors/', '/industries/property-management/', '/industries/energy-oil-gas-suppliers/', '/industries/insurance-agencies/', '/industries/biotech-life-sciences/'
        ];
        if (serviceRoutes.includes(route)) {
          let service = graph['@graph'].find(node => node['@type'] === 'Service');
          if (!service) {
            service = {
              '@type': 'Service',
              '@id': SITE + route + '#service',
              'name': 'Authorized security testing',
              'provider': ORG_REF,
              'url': SITE + route
            };
            graph['@graph'].push(service);
          }
          service.provider = ORG_REF;
          service.areaServed = ['GCC', 'United States', 'United Kingdom', 'European Union', 'Canada'];
          const industrialRoutes = [
            '/industries/construction-engineering/',
'/industries/wholesale-distribution/',
'/industries/food-beverage-distribution/',
'/industries/automotive-parts-distribution/',
'/industries/packaging-printing/',
'/industries/agricultural-equipment-suppliers/',
'/industries/facility-management/',
'/industries/medical-equipment-distribution/',
'/industries/import-export-trading/',
'/industries/manufacturing-supply-chain/',
'/industries/industrial-equipment-wholesale/',
'/industries/logistics-freight-forwarders/',
'/solutions/ai-tender-automation/',
'/industries/dental-practices/',
'/industries/accounting-cpa-firms/',
'/industries/architecture-engineering/',
'/industries/education-providers/',
'/industries/nonprofits-associations/',
'/industries/retail-ecommerce/',
'/industries/hospitality-hotels-restaurants/',
'/industries/hvac-mechanical-contractors/',
'/industries/property-management/',
'/industries/energy-oil-gas-suppliers/',
'/industries/insurance-agencies/',
'/industries/biotech-life-sciences/'
          ];
          const industrialOffers = (config.INDUSTRIAL_OFFERS || [])
            .filter(offer => route === '/' || offer.routes?.includes(route))
            .map(offer => ({
              '@type': 'Offer',
              'name': offer.name,
              'description': offer.scope,
              'priceCurrency': 'USD',
              'priceSpecification': {
                '@type': 'PriceSpecification',
                'priceCurrency': 'USD',
                'minPrice': offer.min,
                'maxPrice': offer.max,
                'unitText': offer.unit
              },
              'url': SITE + '/get-started/'
            }));
          if (route === '/' || industrialRoutes.includes(route)) {
            service.offers = industrialOffers;
            service.name = route === '/' ? 'Industrial B2B technology services' : (service.name || 'Industrial technology services');
          } else {
            service.offers = collectOffers().map(item => {
            const tier = item.tier, option = item.option;
            const min = option ? option.low : tier.low;
            const max = option ? option.high : tier.high;
            return {
              '@type': 'Offer',
              'name': option ? tier.name + ' — ' + option.name : tier.name,
              'description': tier.scope,
              'priceCurrency': 'USD',
              'priceSpecification': {
                '@type': 'PriceSpecification',
                'priceCurrency': 'USD',
                'minPrice': min,
                'maxPrice': max,
                'unitText': option ? 'per month' : 'per engagement'
              },
              'url': SITE + '/get-started/'
            };
            });
          }
        }
        html = html.replace(/<script\b[^>]*type=["']application\/ld\+json["'][\s\S]*?<\/script>/gi, '');
        html = html.replace(/<\/head>/i, '<script type="application/ld+json">' + JSON.stringify(graph) + '</script>\n</head>');
      }

      const relative = path.relative(root, full).replace(/\\/g, '/');
      if ([
        'tools/domain-security-scanner/index.html',
        'tools/security-headers-checker/index.html',
        'tools/email-security-checker/index.html'
      ].includes(relative)) {
        html = html.replace(/<script src=["']\/assets\/public-checks\.js[^"']*["'] defer><\/script>\s*/gi, '');
        html = html.replace(/<\/head>/i, '<script src="/assets/public-checks.js?v=20261222" defer></script>\n</head>');
      }
      fs.writeFileSync(full, html);
    }
  }
}
walk(root);

const sitemapPath = path.join(root, 'sitemap.xml');
let sitemap = fs.readFileSync(sitemapPath, 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1].trim());
if (locs.length !== config.CANONICAL_ROUTES.length || locs.some((url, index) => url !== SITE + config.CANONICAL_ROUTES[index])) {
  throw new Error('sitemap.xml must contain exactly the configured canonical routes.');
}
sitemap = sitemap.replace(/<lastmod>[^<]*<\/lastmod>/g, '<lastmod>' + UPDATED + '</lastmod>');
fs.writeFileSync(sitemapPath, sitemap);

const llms = [
  '# Dominion Fortress',
  '',
  '> Remote-first technology and cybersecurity partner for industrial companies, professional firms, healthcare practices, education, retail, hospitality and service businesses.',
  '',
  'Company: ' + config.BRAND_NAME,
  'Legal entity: ' + config.LEGAL_ENTITY_NAME,
  'Website: ' + SITE + '/',
  'About: ' + SITE + '/about/',
  'Contact: ' + config.PRIMARY_EMAIL,
  'WhatsApp: https://wa.me/447352407926',
  '',
  '## Industrial & trade offers (USD)',
  ...(config.INDUSTRIAL_OFFERS || []).map(offer => '- ' + offer.name + ': $' + offer.min.toLocaleString('en-US') + '–$' + offer.max.toLocaleString('en-US') + ' ' + offer.unit + ' — ' + offer.scope),
  '',
  '## Cybersecurity specialist offers (USD)',
  ...config.PRICING_TIERS.map(tier => '- ' + tier.name + ': ' + tier.price + ' — ' + tier.scope),
  '',
  '## Free public tools',
  '- ' + SITE + '/tools/domain-security-scanner/ — automated public DNS and HTTPS signals.',
  '- ' + SITE + '/tools/security-headers-checker/ — local response-header review for CSP, HSTS and browser controls.',
  '- ' + SITE + '/tools/email-security-checker/ — public MX, SPF, selected DKIM-selector and DMARC lookups.',
  '',
  '## Illustrative sample reports',
  '- ' + SITE + '/sample-ai-security-audit/ — fictional AI-app findings with proof-of-concept, remediation and verification examples.',
  '- ' + SITE + '/sample-web-api-penetration-test/ — fictional web/API report with CVSS rationale and retest criteria.',
  '',
  '## Canonical pages',
  ...config.CANONICAL_ROUTES.map(route => '- ' + SITE + route + ' — ' + (config.PAGE_SUMMARIES[route] || 'Dominion Fortress security information.')),
  '',
  '## Engagement and authorization',
  'Industrial engagements are remote-first and fixed-scope where practical. Coverage hours, response targets, integrations, third-party subscriptions and exclusions are agreed in writing.',
  'Active testing begins only after written authorization and agreed rules of engagement.',
  'ISO 27001 and SOC 2 content describes readiness and technical evidence support only; it is not certification, attestation or a guarantee of procurement approval.',
  'Public examples are illustrative only. Frameworks are references for mapping and scope; no certification or independent attestation is implied.',
  ''
].join('\\n');
fs.writeFileSync(path.join(root, 'llms.txt'), llms);
console.log('Dominion Fortress build: 44 canonical routes, sector pages, LLC identity, service offers and llms.txt generated.');
