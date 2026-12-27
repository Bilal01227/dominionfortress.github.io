const fs=require('fs');
const {chromium}=require('playwright');
const base=process.env.SITE_BASE||'http://127.0.0.1:8031';
const siteConfig=JSON.parse(fs.readFileSync('site-config.json','utf8'));
const canonicalRoutes=siteConfig.CANONICAL_ROUTES||[];
const utilityRoutes=siteConfig.UTILITY_ROUTES||[];
const stagedRoutes=siteConfig.STAGED_NOINDEX_ROUTES||[];
const routes=[...new Set([...canonicalRoutes,...utilityRoutes,...stagedRoutes])];
if(canonicalRoutes.length!==38||utilityRoutes.length!==5||stagedRoutes.length!==5||routes.length!==48){
 throw new Error('Expected 38 canonical, 5 utility and 5 staged routes.');
}
(async()=>{
 const browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:1440,height:960},permissions:['clipboard-read','clipboard-write']});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 let dnsRequests=0,gaLoads=0;
 await context.route('https://www.googletagmanager.com/**',async route=>{
  gaLoads++;
  await route.fulfill({status:200,contentType:'text/javascript',body:'window.__dfGaStubLoaded=true;'});
 });
 await context.route('https://cloudflare-dns.com/dns-query**',async route=>{
  dnsRequests++;
  const u=new URL(route.request().url()),name=u.searchParams.get('name'),type=u.searchParams.get('type');
  let answer=[];
  if(type==='A')answer=[{name,type:1,TTL:300,data:'203.0.113.10'}];
  else if(type==='AAAA')answer=[{name,type:28,TTL:300,data:'2001:db8::10'}];
  else if(type==='NS')answer=[{name,type:2,TTL:300,data:'ns1.example.test'}];
  else if(type==='MX')answer=[{name,type:15,TTL:300,data:'10 mail.example.test'}];
  else if(type==='TXT'){
   const data=name.startsWith('_dmarc.')?'"v=DMARC1; p=quarantine"':name.includes('._domainkey.')?'"v=DKIM1; k=rsa; p=MOCKPUBLICKEY"':'"v=spf1 include:mail.example.test -all"';
   answer=[{name,type:16,TTL:300,data}];
  }
  await route.fulfill({status:200,contentType:'application/dns-json',body:JSON.stringify({Status:0,Answer:answer})});
 });
 for(const route of routes){
  const response=await page.goto(base+route,{waitUntil:'domcontentloaded'});
  if(!response||response.status()!==200)throw new Error(route+' returned '+(response&&response.status()));
  if(!(await page.locator('h1').count()))throw new Error(route+' has no H1.');
  if(stagedRoutes.includes(route)){
   const robots=await page.locator('meta[name="robots"]').getAttribute('content');
   if(!robots||!robots.includes('noindex')||!robots.includes('follow'))throw new Error(route+' must remain noindex,follow.');
  }
  await page.setViewportSize({width:390,height:844});
  if(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1))throw new Error(route+' overflows at 390px.');
  await page.setViewportSize({width:1440,height:960});
 }
 const toolCases=[
  {route:'/tools/domain-security-scanner/',value:'example.test',expected:'SPF',tier:'Tier 1: Pre-Launch Review'},
  {route:'/tools/security-headers-checker/',value:["HTTP/2 200","Strict-Transport-Security: max-age=31536000","Content-Security-Policy: default-src 'self'; frame-ancestors 'none'","X-Content-Type-Options: nosniff","Referrer-Policy: strict-origin-when-cross-origin","Permissions-Policy: geolocation=()"].join('\n'),expected:'6 of 6',tier:'Tier 2: Web/API Pentest'},
  {route:'/tools/email-security-checker/',value:'example.test',expected:'DMARC',tier:'Tier 2: Web/API Pentest'}
 ];
 for(const item of toolCases){
  await page.goto(base+item.route,{waitUntil:'domcontentloaded'});
  await page.fill('#address',item.value);
  await page.locator('#public-tool button[type="submit"]').click();
  await page.waitForFunction(expected=>document.querySelector('#result')?.innerText.includes(expected),item.expected);
  const copy=page.locator('#copy-markdown-summary');
  if(!(await copy.isEnabled()))throw new Error(item.route+' Copy Markdown Summary is not enabled after results.');
  await copy.click();
  await page.waitForFunction(()=>document.querySelector('#copy-markdown-status')?.innerText.toLowerCase().includes('copied'));
  const markdown=await page.evaluate(()=>navigator.clipboard.readText());
  if(!markdown.includes('# Dominion Fortress')||!markdown.includes('Automated observations'))throw new Error(item.route+' copied Markdown is incomplete.');
  const href=await page.locator('#result-cta').getAttribute('href');
  if(!href||!href.includes(encodeURIComponent(item.tier)))throw new Error(item.route+' CTA did not preselect matching tier.');
 }
 // The shared script provides privacy controls on every page and never loads GA4 before opt-in.
 await page.goto(base+'/',{waitUntil:'domcontentloaded'});
 if(!(await page.locator('#privacy-options').count()))throw new Error('Homepage is missing global privacy choices.');
 if(await page.locator('script[data-df-ga4]').count())throw new Error('GA4 loaded before explicit consent.');
 await page.locator('#privacy-options > summary').click();
 const gaRequest=page.waitForRequest(req=>req.url().includes('googletagmanager.com/gtag/js'));
 await page.locator('[data-consent="accepted"]').click();
 await gaRequest;
 await page.waitForFunction(()=>window.__dfGa4Configured===true);
 if(gaLoads!==1)throw new Error('GA4 should load exactly once after opt-in.');
 const allowed=await page.evaluate(()=>window.DFTrackEvent('contact_click',{method:'email',placement:'test'}));
 if(allowed!==true)throw new Error('Consent-approved event was not accepted.');
 await page.locator('[data-consent="rejected"]').click();
 const suppressed=await page.evaluate(()=>window.DFTrackEvent('contact_click',{method:'email',placement:'test'}));
 if(suppressed!==false)throw new Error('Analytics events were not blocked after opt-out.');

 // The main intake creates local email/WhatsApp drafts; it does not claim to transmit or store.
 await page.goto(base+'/get-started/?service=Business%20Security%20Baseline%20Audit',{waitUntil:'domcontentloaded'});
 const projectForm=page.locator('#project-form');
 if(!(await projectForm.count()))throw new Error('Main project enquiry form did not render.');
 await projectForm.locator('[name="name"]').fill('Test Contact');
 await projectForm.locator('[name="email"]').fill('security@example.test');
 await projectForm.locator('[name="service"]').selectOption('Business Security Baseline Audit');
 await projectForm.locator('[name="requirement"]').fill('Review company email security, cloud access and supplier payment approval workflow.');
 await projectForm.locator('details summary').first().click();
 await projectForm.locator('[name="project_type"]').selectOption({label:'Agency / white-label partnership'});
 await projectForm.locator('[name="company"]').fill('Example Manufacturing Ltd');
 await projectForm.locator('[name="country"]').fill('United Kingdom');
 await projectForm.locator('[name="budget_range"]').selectOption({label:'$1,000–$3,000'});
 await projectForm.locator('[name="timeline"]').selectOption({label:'Within 1 month'});
 await projectForm.locator('[name="privacy_acknowledged"]').check();
 await projectForm.locator('#submit').click();
 await page.waitForFunction(()=>document.querySelector('#success')&&getComputedStyle(document.querySelector('#success')).display!=='none');
 const emailDraft=await page.locator('#email-draft').getAttribute('href');
 const whatsappDraft=await page.locator('#whatsapp-draft').getAttribute('href');
 if(!emailDraft?.startsWith('mailto:')||!emailDraft.includes('security%40example.test'))throw new Error('Project email draft was not populated.');
 if(!whatsappDraft?.startsWith('https://wa.me/')||!whatsappDraft.includes('security%40example.test'))throw new Error('Project WhatsApp draft was not populated.');
 const decodedDraft=decodeURIComponent(emailDraft);
 for(const expected of ['Example Manufacturing Ltd','United Kingdom','Agency / white-label partnership','$1,000–$3,000','Within 1 month','Business Security Baseline Audit']){
  if(!decodedDraft.includes(expected))throw new Error('Project draft omitted '+expected+'.');
 }
 if(decodedDraft.includes('undefined'))throw new Error('Project draft contains an undefined field.');
 if(!(await page.locator('#success').innerText()).includes('does not send or store your enquiry automatically'))throw new Error('Project form must state the manual-send step.');
 // The cybersecurity page sends users to project intake; sample pages have compact security forms.
 await page.goto(base+'/cybersecurity/',{waitUntil:'domcontentloaded'});
 if(!(await page.locator('a[href^="/get-started/"]').count()))throw new Error('/cybersecurity/ lacks a project intake CTA.');
 for(const route of ['/sample-ai-security-audit/','/sample-web-api-penetration-test/']){
  await page.goto(base+route,{waitUntil:'domcontentloaded'});
  if(!(await page.locator('[data-intake-form]').count()))throw new Error(route+' lacks compact security intake.');
 }
 // Verify every visible secure-enquiry control has an associated label.
 for(const route of ['/sample-ai-security-audit/','/sample-web-api-penetration-test/']){
  await page.goto(base+route,{waitUntil:'domcontentloaded'});
  const forms=page.locator('[data-intake-form]');
  for(let i=0;i<await forms.count();i++){
   const form=forms.nth(i);
   for(const name of ['workEmail','appUrl','stack','tier','scopeNote']){
    const control=form.locator('[name="'+name+'"]');
    const id=await control.getAttribute('id');
    if(!id||!(await form.locator('label[for="'+id+'"]').count()))throw new Error(route+' '+name+' has no associated label.');
   }
  }
 }
 // Test configured secure intake on sample AI report.
 await page.route('**/site-config.json',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({INTAKE_ENDPOINT:'https://intake.mock/submit',TURNSTILE_SITE_KEY:''})}));
 let posted=null;
 await page.route('https://intake.mock/submit',async route=>{
  posted=route.request().postDataJSON();
  await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,received:true,message:'Received — we reply within 1 business day.',requestId:'mock-request-001'})});
 });
 await page.goto(base+'/sample-ai-security-audit/',{waitUntil:'domcontentloaded'});
 const form=page.locator('[data-intake-form]').first();
 await form.locator('[name="workEmail"]').fill('security@example.test');
 await form.locator('[name="appUrl"]').fill('https://app.example.test');
 await form.locator('[name="stack"]').selectOption('Next.js + Supabase');
 await form.locator('[name="tier"]').selectOption('Tier 1: Pre-Launch Review');
 await form.locator('[name="scopeNote"]').fill('Review tenant separation and API permissions before launch.');
 await form.locator('button[type="submit"]').click();
 await page.waitForFunction(()=>document.querySelector('[data-success]')&&!document.querySelector('[data-success]').hidden);
 if(!posted||posted.workEmail!=='security@example.test'||posted.stack!=='Next.js + Supabase'||posted.tier!=='Tier 1: Pre-Launch Review')throw new Error('Configured security intake sent the wrong payload.');
 if(!(await form.locator('[data-intake-status]').innerText()).includes('Received — we reply within 1 business day.'))throw new Error('Security intake did not show the SLA confirmation.');
 // Offline fallback must truthfully say the request has not been received.
 await page.unroute('**/site-config.json');
 await page.route('**/site-config.json',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({INTAKE_ENDPOINT:'',TURNSTILE_SITE_KEY:''})}));
 await page.goto(base+'/sample-web-api-penetration-test/',{waitUntil:'domcontentloaded'});
 const fallback=page.locator('[data-intake-form]').first();
 await fallback.locator('[name="workEmail"]').fill('fallback@example.test');
 await fallback.locator('[name="appUrl"]').fill('https://fallback.example.test');
 await fallback.locator('[name="stack"]').selectOption('Web/API');
 await fallback.locator('[name="tier"]').selectOption('Tier 2: Web/API Pentest');
 await fallback.locator('[name="scopeNote"]').fill('Please check API access rules.');
 await fallback.locator('button[type="submit"]').click();
 await page.waitForFunction(()=>document.querySelector('[data-fallback]')&&!document.querySelector('[data-fallback]').hidden);
 const status=await fallback.locator('[data-intake-status]').innerText();
 if(!status.includes('has not been received yet'))throw new Error('Offline fallback must not claim receipt.');
 const mail=await fallback.locator('[data-mailto]').getAttribute('href');
 const whatsapp=await fallback.locator('[data-whatsapp]').getAttribute('href');
 if(!mail?.startsWith('mailto:')||!mail.includes('fallback%40example.test')||!whatsapp?.startsWith('https://wa.me/'))throw new Error('Fallback contact drafts were not generated.');
 const llmsResponse=await page.goto(base+'/llms.txt',{waitUntil:'domcontentloaded'});
 if(!llmsResponse||llmsResponse.status()!==200)throw new Error('llms.txt is not served.');
 const llms=await llmsResponse.text();
 const sitemapResponse=await page.goto(base+'/sitemap.xml',{waitUntil:'domcontentloaded'});
 if(!sitemapResponse||sitemapResponse.status()!==200)throw new Error('sitemap.xml is not served.');
 const sitemap=await sitemapResponse.text();
 const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 if(urls.length!==canonicalRoutes.length)throw new Error('Built sitemap does not contain the exact canonical inventory.');
 for(const url of urls)if(!llms.includes(url))throw new Error('llms.txt missing '+url);
 for(const route of stagedRoutes){
  const url='https://dominion-fortress.com'+route;
  if(urls.includes(url)||llms.includes(url))throw new Error('Staged noindex route leaked into sitemap or llms.txt: '+route);
 }
 const llmsLines=llms.split(/\\n|\r?\n/);
const requiredPriceLines=[
 ['Pre-Launch AI-App & SaaS Security Review','1,500','2,500'],
 ['Web App & API Penetration Test','3,000','5,000'],
 ['Full AI-SaaS & Multi-Tenant Security Audit (Compliance-Mapped)','6,500','10,000']
];
for(const [offer,low,high] of requiredPriceLines){
 const line=llmsLines.find(item=>item.includes(offer));
 if(!line||!line.includes(low)||!line.includes(high))throw new Error('llms.txt missing configured price range for '+offer+': '+(line||'offer line not found'));
}
 if(dnsRequests<5)throw new Error('Public tools did not call the mocked DNS resolver.');
 if(errors.length)throw new Error('Browser runtime errors: '+errors.join('; '));
 console.log('DOMINION FORTRESS BROWSER CHECK PASSED: 48 routes, desktop/mobile, public tools, project email/WhatsApp drafts, secure intake, fallback, sitemap and pricing.');
 await browser.close();
})().catch(error=>{console.error(error);process.exit(1);});
