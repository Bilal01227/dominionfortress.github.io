import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(process.env.SITE_ROOT||process.cwd());
const site='https://dominion-fortress.com';
const routes=['/','/about/','/cybersecurity/','/cybersecurity/penetration-testing/','/cybersecurity/web-application-security/','/cybersecurity/cloud-security/','/ai/ai-security/','/ai/ai-agents/','/tools/','/tools/domain-security-scanner/','/tools/security-headers-checker/','/tools/email-security-checker/','/sample-ai-security-audit/','/sample-web-api-penetration-test/','/insights/','/insights/supabase-rls-nextjs-production-hardening/','/insights/fixed-scope-b2b-saas-mvp-multitenant-architecture/','/insights/soc2-hipaa-penetration-testing-cost-scope/'];
const utilities=['/privacy/','/security-testing-policy/','/get-started/','/client-experience/','/methodology/'];
const redirects={'/ai/':'/ai/ai-security/','/ai/llm-rag/':'/ai/ai-security/','/ai/workflow-automation/':'/ai/ai-agents/','/cybersecurity/security-assessment/':'/cybersecurity/penetration-testing/','/cybersecurity/vulnerability-assessment/':'/cybersecurity/penetration-testing/','/cybersecurity/attack-surface-assessment/':'/cybersecurity/','/sample-security-assessment/':'/sample-web-api-penetration-test/','/insights/penetration-testing-vs-vulnerability-assessment/':'/cybersecurity/penetration-testing/','/insights/secure-ai-agents-checklist/':'/ai/ai-security/','/insights/llm-rag-ai-agent-security-audit-checklist/':'/ai/ai-security/','/insights/saas-mvp-scope-checklist/':'/insights/fixed-scope-b2b-saas-mvp-multitenant-architecture/'};
const pruned=['/industries/mining/','/capital-partners/','/growth/','/growth/ai-search-visibility/','/growth/content-strategy/','/growth/technical-seo/','/data/','/data/data-engineering/','/data/machine-learning/','/it/','/it/cloud-infrastructure/','/it/devops/','/it/networking-systems/','/consulting/','/consulting/automation-consulting/','/intelligence/','/platform/','/assurance/','/development/','/development/api-backend/','/development/backend-development/','/development/saas-development/','/development/software-modernization/','/development/web-development/','/insights/automation-consulting-discovery-checklist/','/insights/business-software-subscription-buying-checklist/','/insights/cloud-migration-readiness-checklist/','/insights/data-pipeline-reliability-checklist/','/insights/international-b2b-seo-service-pages/','/insights/technical-seo-audit-checklist/','/tools/seo-audit/','/tools/website-audit/','/tools/ai-search-readiness/'];
const errors=[];
const check=(ok,msg)=>{if(!ok)errors.push(msg);};
const fileFor=r=>r==='/'?'index.html':r.replace(/^\//,'')+'index.html';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const exists=r=>fs.existsSync(path.join(root,fileFor(r)));
const getAttr=(tag,name)=>((tag.match(new RegExp(name+'=["\\x27]([^"\\x27]*)["\\x27]','i'))||[])[1]||'');
const xml=read('sitemap.xml');
const locs=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1].trim());
const mods=[...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(x=>x[1].trim());
check(locs.length===18,'sitemap must contain exactly 18 URLs; found '+locs.length);
check(new Set(locs).size===18,'duplicate sitemap URLs');
check(locs.join('|')===routes.map(x=>site+x).join('|'),'sitemap URLs do not match the exact 18-route inventory');
check(mods.length===18&&mods.every(x=>x==='2026-12-22'),'all lastmod values must be valid 2026-12-22 page-update dates');
for(const r of routes)check(exists(r),'missing canonical built page '+r);
for(const r of utilities){check(exists(r),'missing utility page '+r);check(!locs.includes(site+r),'utility page appears in sitemap '+r);}
const incoming=new Map(routes.map(r=>[r,new Set()]));
const titles=[];
for(const route of [...routes,...utilities]){
 if(!exists(route))continue;
 const html=read(fileFor(route));
 const title=((html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||'').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').trim();
 if(routes.includes(route)){
  const descTag=html.match(/<meta\b(?=[^>]*name=["']description["'])[^>]*>/i)?.[0]||'';
  const desc=getAttr(descTag,'content').replace(/&amp;/g,'&').trim();
  check(title.length>=50&&title.length<=62,route+' title chars '+title.length+' not 50–62');
  check(desc.length>=135&&desc.length<=155,route+' description chars '+desc.length+' not 135–155');
  titles.push(title);
  const canonical=html.match(/<link\b(?=[^>]*rel=["']canonical["'])[^>]*>/i)?.[0]||'';
  check(getAttr(canonical,'href')===site+route,route+' canonical is not self-referencing');
  check(/property=["']og:title["']/.test(html)&&/property=["']og:description["']/.test(html)&&/property=["']og:url["']/.test(html),route+' missing Open Graph metadata');
  check(/name=["']twitter:card["']/.test(html),route+' missing Twitter Card metadata');
  check(/<header class=["']df-global-nav["']/.test(html)&&/<footer class=["']base-foot["']/.test(html),route+' missing shared nav/footer');
  const nav=(html.match(/<nav class=["']df-global-links["'][\s\S]*?<\/nav>/i)||[])[0]||'';
  check([...nav.matchAll(/<a\b[^>]*href=/gi)].length===6,route+' nav must have six links');
  const blocks=[...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  check(blocks.length===1,route+' must contain exactly one JSON-LD block');
  let graph=null;
  if(blocks.length===1){try{graph=JSON.parse(blocks[0][1]);}catch(e){errors.push(route+' JSON-LD parse error: '+e.message);}}
  check(graph&&Array.isArray(graph['@graph']),route+' JSON-LD must have an @graph array');
  if(graph&&Array.isArray(graph['@graph'])){
   const types=graph['@graph'].flatMap(x=>Array.isArray(x['@type'])?x['@type']:[x['@type']]);
   for(const t of ['Organization','Person','WebSite','BreadcrumbList','FAQPage'])check(types.includes(t),route+' JSON-LD missing '+t);
   if(['/cybersecurity/','/cybersecurity/penetration-testing/','/cybersecurity/web-application-security/','/cybersecurity/cloud-security/','/ai/ai-security/','/ai/ai-agents/'].includes(route))check(types.includes('Service'),route+' missing Service schema');
   if(route.startsWith('/insights/')){
    const article=graph['@graph'].find(x=>x['@type']==='TechArticle');
    check(!!article,route+' missing TechArticle');
    check(!!article&&article.dateModified==='2026-12-22'&&!!article.author,route+' TechArticle needs author and dateModified');
   }
  }
  check(/id=["'](?:df-trust-faq|tool-faq)["']/.test(html),route+' missing visible FAQ content');
  if(route.startsWith('/insights/')||route.startsWith('/sample-'))check(html.includes('Muhammad Bilal Anwar')&&html.includes('Last updated: 2026-12-22'),route+' missing byline or last-updated date');
 }
 for(const match of html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/gi)){
  const href=match[1];
  if(!href||href.startsWith('#')||/^(mailto:|tel:|javascript:|data:)/i.test(href))continue;
  let url;try{url=new URL(href,site+route);}catch{errors.push(route+' invalid link '+href);continue;}
  if(!['dominion-fortress.com','www.dominion-fortress.com'].includes(url.hostname))continue;
  let dest=decodeURIComponent(url.pathname);
  if(dest.endsWith('/index.html'))dest=dest.slice(0,-10);
  if(dest!=='/'&&!dest.endsWith('/')&&!/\.[a-z0-9]{2,6}$/i.test(dest))dest+='/';
  check(!Object.hasOwn(redirects,dest),route+' links to redirect stub '+dest);
  if(routes.includes(dest)){incoming.get(dest).add(route);continue;}
  if(utilities.includes(dest))continue;
  const staticPath=dest.endsWith('/')?fileFor(dest):dest.replace(/^\//,'');
  check(fs.existsSync(path.join(root,staticPath)),route+' broken internal href '+href);
 }
}
check(new Set(titles).size===18,'all canonical page titles must be unique');
for(const r of routes)check((incoming.get(r)?.size||0)>=2,r+' has fewer than two other-page inbound links');
for(const [r,target] of Object.entries(redirects)){
 const file=fileFor(r);
 check(fs.existsSync(path.join(root,file)),'missing redirect stub '+r);
 if(!fs.existsSync(path.join(root,file)))continue;
 const html=read(file),canonical=site+target;
 check(html.includes('<meta http-equiv="refresh" content="0; url='+canonical+'">'),r+' missing exact meta refresh');
 check(html.includes('<link rel="canonical" href="'+canonical+'">'),r+' missing redirect canonical');
 check(html.includes('<meta name="robots" content="noindex, follow">'),r+' missing noindex,follow');
 check(html.includes('<a href="'+canonical+'">'),r+' missing fallback link');
 check(!locs.includes(site+r),r+' redirect is in sitemap');
}
for(const r of pruned)check(!fs.existsSync(path.join(root,fileFor(r))),'pruned route still built: '+r);
check(read('robots.txt').trim()==='User-agent: *\nAllow: /\nSitemap: https://dominion-fortress.com/sitemap.xml','robots.txt is not the required minimal allow-all policy');
const sec=read('.well-known/security.txt');
for(const v of ['Contact: mailto:contact.dominionfortress@gmail.com','Expires: 2027-12-22T00:00:00.000Z','Canonical: https://dominion-fortress.com/.well-known/security.txt','Policy: https://dominion-fortress.com/security-testing-policy/'])check(sec.includes(v),'security.txt missing '+v);
const tooljs=read('assets/public-checks.js').toLowerCase();
check(!tooljs.includes('supabase')&&!tooljs.includes('qowjbytxepdkmatvidcj'),'public tools still contain Supabase runtime references');
check(tooljs.includes('cloudflare-dns.com')&&tooljs.includes('content-security-policy'),'public tools missing DNS or local header behavior');
const intake=read('get-started/index.html');
check(!intake.includes('capture-sales-lead-v2')&&!intake.includes('qowjbytxepdkmatvidcj'),'intake still calls Supabase');
check(intake.includes('email-draft')&&intake.includes('whatsapp-draft'),'intake missing local email/WhatsApp drafts');
const home=read('index.html');
const hnav=(home.match(/<nav class=["']df-global-links["'][\s\S]*?<\/nav>/i)||[])[0]||'';
const hfoot=(home.match(/<footer class=["']base-foot["'][\s\S]*?<\/footer>/i)||[])[0]||'';
const hmain=(home.match(/<main\b[\s\S]*?<\/main>/i)||[])[0]||'';
check(!/(mining|digital software store|account recovery|data engineering|technical SEO agency)/i.test(hnav+hfoot+hmain),'homepage/nav/footer mentions removed pillars');
if(errors.length){console.error('SITE VALIDATION FAILED ('+errors.length+' errors)');for(const e of errors)console.error(' - '+e);process.exitCode=1;}else{console.log('SITE VALIDATION PASSED');console.log('18 canonical URLs; 5 utility pages; 11 static redirect stubs.');console.log('Sitemap, metadata, canonicals, JSON-LD, internal links, inbound links, route pruning, robots.txt, security.txt, intake and public tools all passed.');}