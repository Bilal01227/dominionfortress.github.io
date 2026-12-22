import fs from 'node:fs';
import path from 'node:path';

const root=process.cwd();
const configPath=path.join(root,'site-config.json');
const config=JSON.parse(fs.readFileSync(configPath,'utf8'));
const SITE=String(config.SITE_URL||'https://dominion-fortress.com').replace(/\/+$/,'');
const ORG_ID=SITE+'/#organization';
const AUTHOR_REF={'@id':ORG_ID};
const TODAY='2026-12-22';
if(config.CANONICAL_ROUTES?.length!==18)throw new Error('Expected exactly 18 canonical routes.');
if(config.AUTHOR_NAME!=='Dominion Fortress')throw new Error('AUTHOR_NAME must be company-only.');
if(!Array.isArray(config.SAME_AS_URLS))throw new Error('SAME_AS_URLS must be an array.');
config.INTAKE_ENDPOINT=String(process.env.INTAKE_ENDPOINT||config.INTAKE_ENDPOINT||'').trim();
config.ENABLE_GOOGLE_FAVORITES_BUTTON=false;
fs.writeFileSync(configPath,JSON.stringify(config,null,2)+'\n');

const answerFirst={
'/':'Manual security testing validates real application attack paths. Dominion Fortress tests web applications, APIs, cloud environments and AI-enabled SaaS against agreed scope, with evidence, remediation and a defined retest.',
'/about/':'Independent security engineering follows written authorization. Dominion Fortress documents its methodology, scope, evidence, standards references, testing limits and delivery responsibilities without fabricated client credentials.',
'/cybersecurity/':'B2B security testing exposes real application weaknesses. Services cover penetration testing, web and API security, cloud configuration, AI and LLM security, and multi-tenant SaaS hardening.',
'/cybersecurity/penetration-testing/':'Manual testing validates exploitable web and API weaknesses. Engagements include chained proof-of-concept evidence, CVSS-scored findings, reproduction steps, remediation guidance and one scoped retest.',
'/cybersecurity/web-application-security/':'Web application reviews test identity, access and data controls. Testing covers authentication, authorization, sessions, business logic, input handling, sensitive workflows and browser security controls.',
'/cybersecurity/cloud-security/':'Cloud reviews assess identity, exposure and configuration risks. Scope can include one cloud account, IAM permissions, storage access, secrets, network exposure and operational controls.',
'/ai/ai-security/':'AI security testing validates model, retrieval and tool boundaries. Reviews cover prompt injection, RAG permissions, model data handling, agent permissions, secrets and tenant isolation in one agreed AI workflow.',
'/ai/ai-agents/':'Agent security constrains tools, data access and actions. Engineering controls include least privilege, server-side authorization, validated arguments, human approval, audit trails and bounded execution.',
'/tools/':'Automated public checks reveal DNS, email and header gaps. The free tools inspect public MX, SPF, DKIM-selector, DMARC and browser headers without authenticated testing.',
'/tools/domain-security-scanner/':'Domain checks inspect public DNS and HTTPS signals. The automated lookup reviews A/AAAA, nameservers, MX and TXT records; remediation starts with owner-verified DNS and transport configuration.',
'/tools/security-headers-checker/':'Header checks review browser security policies from response data. Paste a redacted header block to inspect CSP, HSTS, framing, MIME, referrer and permissions controls locally.',
'/tools/email-security-checker/':'Email checks inspect public sender-authentication DNS records. Review MX, SPF, selected DKIM selectors and DMARC; confirm provider-specific settings before changing mail policy.',
'/sample-ai-security-audit/':'This illustrative report demonstrates manual AI-app findings. The fictional example shows chained proof-of-concept evidence, root cause, remediation diffs, verification and report boundaries.',
'/sample-web-api-penetration-test/':'This illustrative report demonstrates manual web/API testing. The fictional example shows CVSS rationale, reproducible evidence, impact, remediation actions and retest criteria.',
'/insights/':'These guides explain practical B2B software security. Topics include Supabase RLS, Next.js App Router, multi-tenant architecture and evidence-based penetration-test scoping.',
'/insights/supabase-rls-nextjs-production-hardening/':'Tenant-aware RLS protects organization data. This guide covers auth.uid() membership policies, server-only privileged keys, Server Action authorization and browser security headers.',
'/insights/fixed-scope-b2b-saas-mvp-multitenant-architecture/':'A focused MVP starts with explicit tenant boundaries. Scope the core workflow, roles, data ownership, integrations, acceptance tests and operating responsibilities before expanding features.',
'/insights/soc2-hipaa-penetration-testing-cost-scope/':'Penetration tests provide technical evidence, not attestation. This guide separates test scope, PHI boundaries, reporting and retesting from SOC 2 reports and HIPAA obligations.'
};

function escapeHtml(value){
 return String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function allOffers(){
 const out=[];
 for(const tier of config.PRICING_TIERS){
  if(tier.monthlyOptions&&tier.monthlyOptions.length){
   for(const option of tier.monthlyOptions)out.push({tier,option});
  }else out.push({tier});
 }
 return out;
}
function pricingHtml(){
 const cards=config.PRICING_TIERS.map(tier=>{
  const cohort=tier.id==='tier-1'?'<p class="df-cohort-label">'+escapeHtml(config.COHORT_OFFER)+'</p>':'';
  const detail=tier.monthlyOptions&&tier.monthlyOptions.length
   ?'<ul>'+tier.monthlyOptions.map(o=>'<li>'+escapeHtml(o.name)+': <strong>$'+o.low.toLocaleString('en-US')+'–$'+o.high.toLocaleString('en-US')+'/mo</strong></li>').join('')+'</ul>'
   :'';
  let stack='Web/API';
  if(tier.id==='tier-1')stack='AI/LLM/Agent';
  if(tier.id==='tier-3')stack='Next.js + Supabase';
  const href='/get-started/?tier='+encodeURIComponent(tier.tierSelect)+'&stack='+encodeURIComponent(stack);
  return '<article class="df-price-card"><h3>'+escapeHtml(tier.name)+'</h3><p class="df-price-value">'+escapeHtml(tier.price)+'</p><p class="df-price-scope">'+escapeHtml(tier.scope)+'</p>'+detail+cohort+'<a class="button" href="'+href+'">'+escapeHtml(tier.cta)+'</a></article>';
 }).join('\n');
 return '<section class="df-pricing" aria-labelledby="df-pricing-title"><p class="section-label">Engagement options</p><h2 id="df-pricing-title">Transparent security testing prices</h2><p>USD planning ranges. Every scope, access requirement, exclusion and test window is agreed in writing before active testing.</p><div class="df-pricing-grid">'+cards+'</div><div class="df-scan-comparison"><h3>How to tell a $500 automated scan PDF from a manual penetration test</h3><p>An automated scan lists tool-detected signals. A manual test validates whether a real attacker can chain weaknesses across authenticated workflows, roles, tenants and business logic. Deliverables include reproducible proof-of-concept steps, impact context, practical remediation and the included retest window—not a scanner-score dump.</p><ul><li>Manual route and authorization testing, not only an automated score export.</li><li>Chained proof-of-concept evidence with clear root cause and business impact.</li><li>Developer-ready remediation and repeatable verification steps.</li><li>One included retest within the tier stated window.</li></ul></div><div class="df-commercial-terms"><strong>Commercial terms:</strong> '+escapeHtml(config.COMMERCIAL_TERMS)+'</div></section>';
}
const pricingPages=new Set(['/','/cybersecurity/','/ai/ai-security/','/get-started/']);
for(const route of config.CANONICAL_ROUTES){
 const file=route==='/'?'index.html':route.replace(/^\//,'')+'index.html';
 const full=path.join(root,file);
 if(!fs.existsSync(full))throw new Error('Missing canonical page: '+route);
 let html=fs.readFileSync(full,'utf8');
 html=html.replace(/<p\b[^>]*class=["'][^"']*df-answer-first[^"']*["'][^>]*>[\s\S]*?<\/p>/gi,'');
 const lead=answerFirst[route];
 const match=html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/i);
 if(!match)throw new Error('Missing H1: '+route);
 const sentence=lead.split('.')[0]+'.';
 const supporting=lead.slice(lead.indexOf('.')+1);
 html=html.replace(match[0],match[0]+'<p class="df-answer-first"><strong>'+escapeHtml(sentence)+'</strong>'+escapeHtml(supporting)+'</p>');
 if(pricingPages.has(route)){
  const markup=pricingHtml();
  const marker=/<([a-z0-9]+)\b([^>]*\bdata-pricing-mount\b[^>]*)>[\s\S]*?<\/\1>/i;
  if(marker.test(html))html=html.replace(marker,markup);
  else{
   const end=html.toLowerCase().lastIndexOf('</main>');
   if(end<0)throw new Error('No main closing tag for pricing on '+route);
   html=html.slice(0,end)+markup+html.slice(end);
  }
 }
 html=html.replace(/<link\b(?=[^>]*rel=["']canonical["'])[^>]*>\s*/gi,'');
 html=html.replace(/<\/head>/i,'<link rel="canonical" href="'+SITE+route+'">\n</head>');
 fs.writeFileSync(full,html);
}

function walk(dir){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  if(['_site','.git','node_modules'].includes(entry.name))continue;
  const full=path.join(dir,entry.name);
  if(entry.isDirectory())walk(full);
  else if(entry.isFile()&&entry.name.endsWith('.html')){
   let html=fs.readFileSync(full,'utf8');
   const blocks=[...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
   if(blocks.length){
    let graph;
    try{graph=JSON.parse(blocks[0][1]);}catch(error){throw new Error('Invalid JSON-LD in '+path.relative(root,full)+': '+error.message);}
    if(!Array.isArray(graph['@graph']))graph={'@context':'https://schema.org','@graph':[graph]};
    graph['@graph']=graph['@graph'].filter(node=>node['@type']!=='Person'&&node['@type']!=='FAQPage');
    const organization={'@type':'Organization','@id':ORG_ID,'name':config.BRAND_NAME,'url':SITE+'/about/','logo':SITE+'/Dominion%20Fortress%20Logo.jpg','email':config.PRIMARY_EMAIL};
    if(config.SAME_AS_URLS.length)organization.sameAs=config.SAME_AS_URLS;
    const oi=graph['@graph'].findIndex(node=>node['@type']==='Organization');
    if(oi>=0)graph['@graph'][oi]={...graph['@graph'][oi],...organization};
    else graph['@graph'].unshift(organization);
    for(const node of graph['@graph']){
     if(node['@type']==='Organization'){
      delete node.founder;delete node.sameAs;
      Object.assign(node,organization);
     }
     if(['TechArticle','Article','NewsArticle','WebPage','WebSite'].includes(node['@type'])){
      if(node.author||node['@type']==='TechArticle')node.author=AUTHOR_REF;
      if(node.publisher||['TechArticle','Article','NewsArticle','WebPage','WebSite'].includes(node['@type']))node.publisher=AUTHOR_REF;
     }
     if(node['@type']==='TechArticle')node.dateModified=TODAY;
    }
    const relative=path.relative(root,full);
    const route=config.CANONICAL_ROUTES.find(r=>relative===(r==='/'?'index.html':r.replace(/^\//,'')+'index.html'));
    if(route==='/'){
     let website=graph['@graph'].find(n=>n['@type']==='WebSite');
     if(!website){website={'@type':'WebSite','@id':SITE+'/#website'};graph['@graph'].push(website);}
     website.name=config.BRAND_NAME;website.url=SITE+'/';website.publisher=AUTHOR_REF;
    }
    const serviceRoutes=['/','/cybersecurity/','/cybersecurity/penetration-testing/','/cybersecurity/web-application-security/','/cybersecurity/cloud-security/','/ai/ai-security/','/ai/ai-agents/'];
    if(serviceRoutes.includes(route)){
     let service=graph['@graph'].find(n=>n['@type']==='Service');
     if(!service){service={'@type':'Service','@id':SITE+route+'#service','name':'Authorized security testing','provider':AUTHOR_REF,'url':SITE+route};graph['@graph'].push(service);}
     service.provider=AUTHOR_REF;service.areaServed='Worldwide';
     service.offers=allOffers().map(item=>{
      const tier=item.tier,option=item.option;
      const min=option?option.low:tier.low,max=option?option.high:tier.high;
      const unit=option?' per month':' per engagement';
      return {'@type':'Offer','name':option?tier.name+' — '+option.name:tier.name,'description':tier.scope,'priceCurrency':'USD','priceSpecification':{'@type':'PriceSpecification','priceCurrency':'USD','minPrice':min,'maxPrice':max,'unitText':unit.trim()},'url':SITE+'/get-started/'};
     });
    }
    const block='<script type="application/ld+json">'+JSON.stringify(graph)+'</script>';
    html=html.replace(/<script\b[^>]*type=["']application\/ld\+json["'][\s\S]*?<\/script>/gi,'');
    html=html.replace(/<\/head>/i,block+'\n</head>');
   }
   fs.writeFileSync(full,html);
  }
 }
}
walk(root);

const sitemapPath=path.join(root,'sitemap.xml');
let sitemap=fs.readFileSync(sitemapPath,'utf8');
const locs=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1].trim());
if(locs.length!==18||locs.some((url,i)=>url!==SITE+config.CANONICAL_ROUTES[i]))throw new Error('sitemap.xml must contain exactly the configured 18 canonical routes.');
sitemap=sitemap.replace(/<lastmod>[^<]*<\/lastmod>/g,'<lastmod>'+TODAY+'</lastmod>');
fs.writeFileSync(sitemapPath,sitemap);
const llms=[
'# Dominion Fortress','',
'> Independent B2B security engineering for penetration testing, web/API security, cloud reviews, AI/LLM security and multi-tenant SaaS hardening.','',
'Company: '+config.BRAND_NAME,'Website: '+SITE+'/','About: '+SITE+'/about/','Contact: '+config.PRIMARY_EMAIL,'WhatsApp: https://wa.me/447352407926','',
'## Pricing (USD)',...config.PRICING_TIERS.map(t=>' - '+t.name+': '+t.price+' — '+t.scope),'',
'## Free public tools',
'- '+SITE+'/tools/domain-security-scanner/ — automated public DNS and HTTPS signals.',
'- '+SITE+'/tools/security-headers-checker/ — local response-header review for CSP, HSTS and browser controls.',
'- '+SITE+'/tools/email-security-checker/ — public MX, SPF, selected DKIM-selector and DMARC lookups.','',
'## Illustrative sample reports',
'- '+SITE+'/sample-ai-security-audit/ — fictional AI-app findings with proof-of-concept, remediation and verification examples.',
'- '+SITE+'/sample-web-api-penetration-test/ — fictional web/API report with CVSS rationale and retest criteria.','',
'## Canonical pages',
...config.CANONICAL_ROUTES.map(route=>'- '+SITE+route+' — '+(config.PAGE_SUMMARIES[route]||'Dominion Fortress security information.')),'',
'## Engagement and authorization',
'Commercial terms: '+config.COMMERCIAL_TERMS,
'Active testing begins only after written authorization and agreed rules of engagement.',
'Public examples are illustrative only. Frameworks are references for mapping and scope; no certification or independent attestation is implied.',''
].join('\n');
fs.writeFileSync(path.join(root,'llms.txt'),llms);
console.log('PR32 build: pricing, organization-only schema, exact sitemap and llms.txt generated.');
