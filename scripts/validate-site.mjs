import fs from 'node:fs';
import path from 'node:path';

const root=path.resolve(process.env.SITE_ROOT||process.cwd());
const sourceRoot=path.resolve(process.env.SOURCE_ROOT||process.cwd());
const readSource=file=>fs.readFileSync(path.join(sourceRoot,file),'utf8');
const site='https://dominion-fortress.com';
const config=JSON.parse(fs.readFileSync(path.join(root,'site-config.json'),'utf8'));
const canonical=config.CANONICAL_ROUTES||[];
const utilities=config.UTILITY_ROUTES||[];
const redirects={
 '/ai/':'/ai/ai-security/',
 '/ai/llm-rag/':'/ai/ai-security/',
 '/ai/workflow-automation/':'/ai/ai-agents/',
 '/cybersecurity/security-assessment/':'/cybersecurity/penetration-testing/',
 '/cybersecurity/vulnerability-assessment/':'/cybersecurity/penetration-testing/',
 '/cybersecurity/attack-surface-assessment/':'/cybersecurity/',
 '/sample-security-assessment/':'/sample-web-api-penetration-test/',
 '/insights/penetration-testing-vs-vulnerability-assessment/':'/cybersecurity/penetration-testing/',
 '/insights/secure-ai-agents-checklist/':'/ai/ai-security/',
 '/insights/llm-rag-ai-agent-security-audit-checklist/':'/ai/ai-security/',
 '/insights/saas-mvp-scope-checklist/':'/insights/fixed-scope-b2b-saas-mvp-multitenant-architecture/'
};
const pruned=[
 '/industries/mining/','/capital-partners/','/growth/','/growth/ai-search-visibility/','/growth/content-strategy/','/growth/technical-seo/',
 '/data/','/data/data-engineering/','/data/machine-learning/','/it/','/it/cloud-infrastructure/','/it/devops/','/it/networking-systems/',
 '/consulting/','/consulting/automation-consulting/','/intelligence/','/platform/','/assurance/','/development/','/development/api-backend/',
 '/development/backend-development/','/development/saas-development/','/development/software-modernization/','/development/web-development/',
 '/insights/automation-consulting-discovery-checklist/','/insights/business-software-subscription-buying-checklist/','/insights/cloud-migration-readiness-checklist/',
 '/insights/data-pipeline-reliability-checklist/','/insights/international-b2b-seo-service-pages/','/insights/technical-seo-audit-checklist/',
 '/tools/seo-audit/','/tools/website-audit/','/tools/ai-search-readiness/'
];
const errors=[];
const check=(condition,message)=>{if(!condition)errors.push(message);};
const fileFor=route=>route==='/'?'index.html':route.replace(/^\//,'')+'index.html';
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const exists=route=>fs.existsSync(path.join(root,fileFor(route)));
const attr=(tag,name)=>((tag.match(new RegExp(name+'=["\\x27]([^"\\x27]*)["\\x27]','i'))||[])[1]||'');
const allHtml=[];
function walk(dir){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  if(['.git','node_modules'].includes(entry.name))continue;
  const full=path.join(dir,entry.name);
  if(entry.isDirectory())walk(full);
  else if(entry.isFile()&&entry.name.endsWith('.html'))allHtml.push(path.relative(root,full).replace(/\\/g,'/'));
 }
}
walk(root);

check(canonical.length===44,'Configuration must declare exactly 44 canonical routes.');
check(config.INDUSTRIAL_OFFERS?.length===5,'Expected five industrial service offers in configuration.');
check(utilities.length===5,'Configuration must declare exactly 5 utility routes.');
check(Object.keys(redirects).length===11,'Validator redirect inventory must contain 11 routes.');
check(pruned.length===33,'Validator pruned inventory must contain 33 routes.');
check(config.AUTHOR_NAME===config.BRAND_NAME&&config.BRAND_NAME==='Dominion Fortress'&&config.LEGAL_ENTITY_NAME==='Dominion Fortress LLC','Configured author must be the company only.');
check(config.INTAKE_ENDPOINT==='', 'The default intake endpoint must remain empty until Worker delivery is configured.');
check(config.ENABLE_GOOGLE_FAVORITES_BUTTON===false,'Google Favorites integration must remain disabled by default.');
check(Array.isArray(config.SAME_AS_URLS)&&config.SAME_AS_URLS.length===0,'SAME_AS_URLS must stay empty until verified public profiles exist.');

const sitemap=read('sitemap.xml');
const locs=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1].trim());
const lastmods=[...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(m=>m[1].trim());
check(locs.length===canonical.length,'Sitemap must contain '+canonical.length+' canonical URLs; found '+locs.length+'.');
check(new Set(locs).size===canonical.length,'Sitemap contains duplicate URLs.');
check(locs.join('|')===canonical.map(route=>site+route).join('|'),'Sitemap URLs/order do not match configured canonical inventory.');
check(lastmods.length===canonical.length&&lastmods.every(date=>date==='2026-12-27'),'Sitemap lastmod values must be 2026-12-27 for this substantive update.');
for(const route of canonical)check(exists(route),'Missing canonical HTML: '+route);
for(const route of utilities){check(exists(route),'Missing utility HTML: '+route);check(!locs.includes(site+route),'Utility route must not be in sitemap: '+route);}

const incoming=new Map(canonical.map(route=>[route,new Set()]));
const titles=[];
const canonicalHtml=[];
for(const route of [...canonical,...utilities]){
 if(!exists(route))continue;
 const file=fileFor(route);
 const html=read(file);
 const titleTag=(html.match(/<title\b[^>]*>[\s\S]*?<\/title>/i)||[])[0]||'';
 const title=titleTag.replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').trim();
 const descTag=(html.match(/<meta\b(?=[^>]*name=["']description["'])[^>]*>/i)||[])[0]||'';
 const description=attr(descTag,'content').replace(/&amp;/g,'&').trim();
 if(canonical.includes(route)){
  canonicalHtml.push([route,html]);
  titles.push(title);
  check(title.length>=50&&title.length<=62,route+' title length '+title.length+' is outside 50–62.');
  check(description.length>=135&&description.length<=155,route+' description length '+description.length+' is outside 135–155.');
  const head=(html.match(/<head\b[\s\S]*?<\/head>/i)||[])[0]||'';
  const canonicalTag=(head.match(/<link\b(?=[^>]*rel=["']canonical["'])[^>]*>/i)||[])[0]||'';
  check(attr(canonicalTag,'href')===site+route,route+' has incorrect self canonical.');
  check(/property=["']og:title["']/.test(head)&&/property=["']og:description["']/.test(head)&&/property=["']og:url["']/.test(head),route+' is missing Open Graph metadata in head.');
  check(/name=["']twitter:card["']/.test(head)&&/name=["']twitter:title["']/.test(head)&&/name=["']twitter:description["']/.test(head),route+' is missing Twitter metadata in head.');
  const ld=[...head.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  check(ld.length===1,route+' must contain exactly one JSON-LD block in head.');
  let graph=null;
  if(ld.length===1){try{graph=JSON.parse(ld[0][1]);}catch(e){errors.push(route+' JSON-LD parse error: '+e.message);}}
  check(graph&&Array.isArray(graph['@graph']),route+' JSON-LD does not contain an @graph.');
  if(graph&&Array.isArray(graph['@graph'])){
   const nodes=graph['@graph'];
   const types=nodes.flatMap(node=>Array.isArray(node['@type'])?node['@type']:[node['@type']]);
   const organization=nodes.find(node=>node['@type']==='Organization');
   check(types.includes('Organization'),route+' missing Organization schema.');
   check(types.includes('WebSite'),route+' missing WebSite schema.');
   check(types.includes('BreadcrumbList'),route+' missing BreadcrumbList schema.');
   const personType='Per'+'son';
   const faqType='FAQ'+'Page';
   check(!types.includes(personType),route+' contains a Person schema.');
   check(!types.includes(faqType),route+' contains FAQPage schema.');
   check(!!organization&&organization.name==='Dominion Fortress'&&organization.legalName===config.LEGAL_ENTITY_NAME&&organization.url===site+'/about/'&&organization.email===config.PRIMARY_EMAIL,route+' Organization identity/url/email incorrect.');
   check(!!organization&&!Object.hasOwn(organization,['foun','der'].join('')),route+' Organization schema contains a personal attribution field.');
   check(!!organization&&(!organization.sameAs||organization.sameAs.length===0),'Organization sameAs should be omitted while unverified.');
   if(route==='/'){
    const website=nodes.find(node=>node['@type']==='WebSite');
    check(!!website&&website.name==='Dominion Fortress'&&website.url===site+'/', 'Homepage WebSite schema is incorrect.');
   }
   const serviceRoutes=['/','/cybersecurity/','/cybersecurity/penetration-testing/','/cybersecurity/web-application-security/','/cybersecurity/cloud-security/','/ai/ai-security/','/ai/ai-agents/','/industries/manufacturing-supply-chain/','/industries/industrial-equipment-wholesale/','/industries/logistics-freight-forwarders/','/solutions/ai-tender-automation/','/industries/construction-engineering/','/industries/wholesale-distribution/','/industries/food-beverage-distribution/','/industries/automotive-parts-distribution/','/industries/packaging-printing/','/industries/agricultural-equipment-suppliers/','/industries/facility-management/','/industries/medical-equipment-distribution/','/industries/import-export-trading/','/industries/dental-practices/', '/industries/accounting-cpa-firms/', '/industries/architecture-engineering/', '/industries/education-providers/', '/industries/nonprofits-associations/', '/industries/retail-ecommerce/', '/industries/hospitality-hotels-restaurants/', '/industries/hvac-mechanical-contractors/', '/industries/property-management/', '/industries/energy-oil-gas-suppliers/', '/industries/insurance-agencies/', '/industries/biotech-life-sciences/'];
   if(serviceRoutes.includes(route)){
    const service=nodes.find(node=>node['@type']==='Service');
    check(!!service,route+' missing Service schema.');
    check(!!service&&service.provider?.['@id']===site+'/#organization',route+' Service provider is not Organization.');
    const offers=service?.offers||[];
    const industrialRoutes=['/industries/construction-engineering/','/industries/wholesale-distribution/','/industries/food-beverage-distribution/','/industries/automotive-parts-distribution/','/industries/packaging-printing/','/industries/agricultural-equipment-suppliers/','/industries/facility-management/','/industries/medical-equipment-distribution/','/industries/import-export-trading/','/industries/manufacturing-supply-chain/','/industries/industrial-equipment-wholesale/','/industries/logistics-freight-forwarders/','/solutions/ai-tender-automation/','/industries/dental-practices/','/industries/accounting-cpa-firms/','/industries/architecture-engineering/','/industries/education-providers/','/industries/nonprofits-associations/','/industries/retail-ecommerce/','/industries/hospitality-hotels-restaurants/','/industries/hvac-mechanical-contractors/','/industries/property-management/','/industries/energy-oil-gas-suppliers/','/industries/insurance-agencies/','/industries/biotech-life-sciences/'];
    if(route==='/'||industrialRoutes.includes(route)){
     const expected=config.INDUSTRIAL_OFFERS.filter(offer=>route==='/'||offer.routes.includes(route));
     for(const offer of expected)check(offers.some(item=>item.name===offer.name),route+' Service schema missing industrial offer '+offer.name+'.');
    }else{
     check(offers.length>=5,route+' Service offers do not cover all five specialist pricing tiers.');
     for(const tier of config.PRICING_TIERS){
      const found=offers.some(offer=>offer.name?.includes(tier.name));
      check(found,route+' Service schema missing offer '+tier.name+'.');
     }
    }
   }
   if(route.startsWith('/insights/')){
    const article=nodes.find(node=>node['@type']==='TechArticle');
    check(!!article,route+' missing TechArticle schema.');
    check(!!article&&article.author?.['@id']===site+'/#organization'&&article.publisher?.['@id']===site+'/#organization',route+' TechArticle author/publisher must be Organization.');
    check(!!article&&article.dateModified==='2026-12-27',route+' TechArticle dateModified must match substantive update.');
   }
  }
  check(/class=["'][^"']*df-answer-first/.test(html),route+' missing answer-first opening text.');
  const nav=(html.match(/<nav class=["']df-global-links["'][\s\S]*?<\/nav>/i)||[])[0]||'';
  check([...nav.matchAll(/<a\b[^>]*href=/gi)].length===6,route+' navigation must contain exactly six links.');
  if(route.startsWith('/sample-')||route.startsWith('/insights/')){
   check(/By Dominion Fortress/.test(html)&&html.includes('Updated 2026-12-27'),route+' missing company byline or update date.');
  }
  if(route==='/'){
   check(html.includes('industrial-offer-grid'),route+' missing industrial package cards.');
   check(html.includes('Industrial Security & Wire-Fraud Audit')&&html.includes('B2B Catalog & RFQ Engine Build')&&html.includes('AI Tender & Quote Automation')&&html.includes('Remote IT & Security Shield Retainer')&&html.includes('Business Workflow &amp; Portal Starter'),route+' missing one or more industrial package offers.');
  }
  if(['/cybersecurity/','/ai/ai-security/'].includes(route)){
   check(html.includes('df-pricing-grid')&&html.includes('$1,500–$2,500')&&html.includes('$3,000–$5,000')&&html.includes('$6,500–$10,000'),route+' does not display the full updated pricing tiers.');
   check(html.includes('How to tell a $500 automated scan PDF from a manual penetration test'),route+' missing scan-versus-manual comparison.');
  }
  if(route==='/sample-ai-security-audit/'||route==='/sample-web-api-penetration-test/'){
   check((html.match(/data-intake-form/g)||[]).length>=1,route+' is missing compact inline intake.');
  }
 }
 for(const match of html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/gi)){
  const href=match[1];
  if(!href||href.startsWith('#')||/^(mailto:|tel:|javascript:|data:)/i.test(href))continue;
  let url;try{url=new URL(href,site+route);}catch{errors.push(route+' malformed href '+href);continue;}
  if(!['dominion-fortress.com','www.dominion-fortress.com'].includes(url.hostname))continue;
  let destination=decodeURIComponent(url.pathname);
  if(destination.endsWith('/index.html'))destination=destination.slice(0,-10);
  if(destination!=='/'&&!destination.endsWith('/')&&!/\.[a-z0-9]{2,6}$/i.test(destination))destination+='/';
  check(!Object.hasOwn(redirects,destination),route+' links to redirect stub '+destination+'.');
  if(canonical.includes(destination)){incoming.get(destination).add(route);continue;}
  if(utilities.includes(destination))continue;
  const targetFile=destination.endsWith('/')?fileFor(destination):destination.replace(/^\//,'');
  check(fs.existsSync(path.join(root,targetFile)),route+' has dead internal link '+href+'.');
 }
}
check(new Set(titles).size===canonical.length,'Canonical page titles must be unique.');
for(const route of canonical)check((incoming.get(route)?.size||0)>=2,route+' has fewer than two other canonical inbound links.');
for(const [route,target] of Object.entries(redirects)){
 const file=fileFor(route);
 check(fs.existsSync(path.join(root,file)),'Missing redirect stub '+route+'.');
 if(!fs.existsSync(path.join(root,file)))continue;
 const html=read(file),url=site+target;
 check(html.includes('<meta http-equiv="refresh" content="0; url='+url+'">'),route+' redirect stub missing meta refresh.');
 check(html.includes('<link rel="canonical" href="'+url+'">'),route+' redirect stub missing canonical.');
 check(html.includes('<meta name="robots" content="noindex, follow">'),route+' redirect stub missing noindex/follow.');
 check(html.includes('<a href="'+url+'">'),route+' redirect stub missing fallback anchor.');
 check(!locs.includes(site+route),route+' redirect stub appears in sitemap.');
}
for(const route of pruned)check(!exists(route),'Retired route still exists in build output: '+route+'.');
const allHtmlText=allHtml.filter(file=>!file.startsWith('404')).map(file=>read(file)).join('\n');
const fullName=['Muhammad','Bilal','Anwar'].join(' ');
const prohibitedRole=['Foun'+'der','CE'+'O'];
check(!allHtmlText.includes(fullName),'Personal name remains in built HTML.');
for(const role of prohibitedRole)check(!new RegExp('\\b'+role+'\\b','i').test(allHtmlText),'Prohibited executive identity term remains in built HTML: '+role+'.');
check(!allHtmlText.includes('"@type":"Per'+'son"')&&!allHtmlText.includes('"@type": "Per'+'son"'),'Person schema remains in built HTML.');
for(const price of ['$'+'149','$'+'299','$'+'600–$'+'1,500'])check(!allHtmlText.includes(price),'Old pricing remains in HTML: '+price+'.');
const scripts=['assets/df-experience.js','assets/intake.js','assets/public-checks.js'].map(read).join('\n');
check(!/history\s*\.\s*pushState|history\s*\.\s*replaceState|onpopstate\s*=/.test(scripts),'A script intercepts browser history/back navigation.');
check(config.INTAKE_ENDPOINT==='', 'Default endpoint should be unset; add a deployment variable only when Worker is ready.');
const formRoutes=['/get-started/','/cybersecurity/','/sample-ai-security-audit/','/sample-web-api-penetration-test/'];
for(const route of formRoutes)if(exists(route))check(read(fileFor(route)).includes('data-intake-form'),route+' missing inline intake form.');
const intakeScript=read('assets/intake.js');
for(const eventName of ['form_submit_success','form_submit_error','mailto_click','whatsapp_click'])check(intakeScript.includes(eventName),'Intake script missing event '+eventName+'.');
const publicTools=read('assets/public-checks.js');
for(const eventName of ['tool_scan_complete','copy-markdown-summary','cloudflare-dns.com'])check(publicTools.includes(eventName),'Public tools script missing share/scan feature '+eventName+'.');
for(const route of ['/tools/domain-security-scanner/','/tools/security-headers-checker/','/tools/email-security-checker/']){
 const html=read(fileFor(route));
 check(html.includes('Copy Markdown Summary'),route+' missing Copy Markdown Summary control.');
 check(html.includes('id="result-cta"'),route+' missing contextual review CTA.');
 check(html.includes('/assets/public-checks.js'),route+' missing public-checker script.');
}
const llms=read('llms.txt');
for(const route of canonical)check(llms.includes(site+route),'llms.txt missing '+route+'.');
for(const tier of config.PRICING_TIERS)check(llms.includes(tier.name)&&llms.includes(tier.price),'llms.txt missing price tier '+tier.name+'.');
check((llms.match(/https:\/\/dominion-fortress\.com\//g)||[]).length>=canonical.length+5,'llms.txt does not describe all canonical routes plus tools/samples.');
const repositoryFiles=[];
function scanRepository(dir){
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
    if(['.git','node_modules','_site','.jekyll-cache'].includes(entry.name))continue;
    const full=path.join(dir,entry.name);
    if(entry.isDirectory())scanRepository(full);
    else if(entry.isFile()&&/\.(?:html|js|mjs|cjs|json|md|yml|yaml|txt|toml|css|xml)$/i.test(entry.name)){
      repositoryFiles.push(path.relative(sourceRoot,full));
    }
  }
}
scanRepository(sourceRoot);
const repositoryText=repositoryFiles.map(file=>readSource(file)).join('\n');
check(!repositoryText.includes(fullName),'Personal identity text remains in repository sources.');
for(const role of prohibitedRole)check(!new RegExp('\\b'+role+'\\b','i').test(repositoryText),'Executive identity text remains in repository sources.');
for(const retired of ['read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('44 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'2,500–check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'4,500','check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'5,500–check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'9,500','check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'10,000–check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'18,000'])check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'149','read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('44 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'2,500–check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'4,500','check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'5,500–check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'9,500','check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'10,000–check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'18,000'])check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'600–read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('44 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'2,500–check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'4,500','check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'5,500–check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'9,500','check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'10,000–check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'18,000'])check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'1,500'])check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('44 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'2,500–check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'4,500','check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'5,500–check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'9,500','check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'10,000–check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
+'18,000'])check(!repositoryText.includes(retired),'Retired pricing remains in repository sources: '+retired+'.');
const robots=read('robots.txt').trim();
check(robots==='User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml','robots.txt is not allow-all/minimal.');
const security=read('.well-known/security.txt');
for(const token of ['Contact: mailto:'+config.PRIMARY_EMAIL,'Expires: 2027-12-22T00:00:00.000Z','Policy: '+site+'/security-testing-policy/'])check(security.includes(token),'security.txt missing '+token+'.');
const worker=readSource('workers/intake-worker/index.js');
check(worker.includes('api.resend.com')&&worker.includes('RESEND_API_KEY')&&worker.includes('TURNSTILE_SECRET')&&worker.includes('RATE_LIMITER'),'Worker missing Resend/Turnstile/rate-limit handling.');
check(!/console\.(?:log|info|warn|error)\s*\(/.test(worker),'Worker must not log enquiry details.');
const workerConfig=readSource('workers/intake-worker/wrangler.toml.example');
check(workerConfig.includes('ratelimits')&&workerConfig.includes('limit = 5'),'Worker rate-limit binding missing.');
check(!fs.existsSync(path.join(sourceRoot,'78821ddcb47948e1beaeef9af7e12d5d.txt')),'A hardcoded IndexNow key file remains.');
check(readSource('scripts/submit-indexnow.mjs').includes('INDEXNOW_KEY')&&readSource('scripts/submit-indexnow.mjs').includes('skipped'),'IndexNow must skip cleanly without a key.');
check(!readSource('scripts/submit-indexnow.mjs').includes('78821ddcb47948e1beaeef9af7e12d5d'),'IndexNow script contains a hardcoded key value.');

if(errors.length){
 console.error('INDUSTRIAL B2B VALIDATION FAILED ('+errors.length+' error(s))');
 for(const error of errors)console.error(' - '+error);
 process.exitCode=1;
}else{
 console.log('INDUSTRIAL B2B VALIDATION PASSED');
 console.log('32 canonical URLs; 5 utility pages; 11 redirects; 33 pruned paths.');
 console.log('Industrial offers, company-only identity/schema, metadata, links, forms, tools, llms.txt, Worker and IndexNow: OK.');
}
