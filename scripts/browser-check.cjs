const {chromium}=require('playwright');
const base=process.env.SITE_BASE||'http://127.0.0.1:8031';
const routes=['/','/about/','/cybersecurity/','/cybersecurity/penetration-testing/','/cybersecurity/web-application-security/','/cybersecurity/cloud-security/','/ai/ai-security/','/ai/ai-agents/','/tools/','/tools/domain-security-scanner/','/tools/security-headers-checker/','/tools/email-security-checker/','/sample-ai-security-audit/','/sample-web-api-penetration-test/','/insights/','/insights/supabase-rls-nextjs-production-hardening/','/insights/fixed-scope-b2b-saas-mvp-multitenant-architecture/','/insights/soc2-hipaa-penetration-testing-cost-scope/','/privacy/','/security-testing-policy/','/get-started/','/client-experience/','/methodology/'];

(async()=>{
 const browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:1440,height:960},permissions:['clipboard-read','clipboard-write']});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 let dnsRequests=0;
 await context.route('https://cloudflare-dns.com/dns-query**',async route=>{
  dnsRequests++;
  const u=new URL(route.request().url()),name=u.searchParams.get('name'),type=u.searchParams.get('type');
  let answer=[];
  if(type==='A')answer=[{name,type:1,TTL:300,data:'203.0.113.10'}];
  else if(type==='AAAA')answer=[{name,type:28,TTL:300,data:'2001:db8::10'}];
  else if(type==='NS')answer=[{name,type:2,TTL:300,data:'ns1.example.net'}];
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

 await page.route('**/site-config.json',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({INTAKE_ENDPOINT:'https://intake.mock/submit',TURNSTILE_SITE_KEY:''})}));
 let posted=null;
 await page.route('https://intake.mock/submit',async route=>{
  posted=route.request().postDataJSON();
  await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,received:true,message:'Received — we reply within 1 business day.',requestId:'mock-request-001'})});
 });
 await page.goto(base+'/get-started/',{waitUntil:'domcontentloaded'});
 const form=page.locator('[data-intake-form]').first();
 if(!(await form.count()))throw new Error('Main inline intake form did not render.');
 await form.locator('[name="workEmail"]').fill('security@example.test');
 await form.locator('[name="appUrl"]').fill('https://app.example.test');
 await form.locator('[name="stack"]').selectOption('Next.js + Supabase');
 await form.locator('[name="tier"]').selectOption('Tier 1: Pre-Launch Review');
 await form.locator('[name="scopeNote"]').fill('Review tenant separation and API permissions before launch.');
 await form.locator('button[type="submit"]').click();
 await page.waitForFunction(()=>document.querySelector('[data-success]')&&!document.querySelector('[data-success]').hidden);
 if(!posted||posted.workEmail!=='security@example.test'||posted.stack!=='Next.js + Supabase'||posted.tier!=='Tier 1: Pre-Launch Review')throw new Error('Configured intake did not submit the expected payload.');
 if(!(await form.locator('[data-intake-status]').innerText()).includes('Received — we reply within 1 business day.'))throw new Error('Successful intake did not show the SLA confirmation.');

 await page.unroute('**/site-config.json');
 await page.route('**/site-config.json',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({INTAKE_ENDPOINT:'',TURNSTILE_SITE_KEY:''})}));
 await page.goto(base+'/get-started/',{waitUntil:'domcontentloaded'});
 const fallback=page.locator('[data-intake-form]').first();
 await fallback.locator('[name="workEmail"]').fill('fallback@example.test');
 await fallback.locator('[name="appUrl"]').fill('https://fallback.example.test');
 await fallback.locator('[name="stack"]').selectOption('Web/API');
 await fallback.locator('[name="tier"]').selectOption('Tier 2: Web/API Pentest');
 await fallback.locator('[name="scopeNote"]').fill('Please check API access rules.');
 await fallback.locator('button[type="submit"]').click();
 await page.waitForFunction(()=>document.querySelector('[data-fallback]')&&!document.querySelector('[data-fallback]').hidden);
 const status=await fallback.locator('[data-intake-status]').innerText();
 if(!status.includes('has not been received yet'))throw new Error('Fallback must not claim receipt.');
 const mail=await fallback.locator('[data-mailto]').getAttribute('href');
 const whatsapp=await fallback.locator('[data-whatsapp]').getAttribute('href');
 if(!mail?.startsWith('mailto:')||!mail.includes('fallback%40example.test')||!whatsapp?.startsWith('https://wa.me/'))throw new Error('Fallback contact drafts were not generated.');

 for(const route of ['/cybersecurity/','/sample-ai-security-audit/','/sample-web-api-penetration-test/']){
  await page.goto(base+route,{waitUntil:'domcontentloaded'});
  if(!(await page.locator('[data-intake-form]').count()))throw new Error(route+' lacks compact inline intake.');
 }

 const llmsResponse=await page.goto(base+'/llms.txt',{waitUntil:'domcontentloaded'});
 if(!llmsResponse||llmsResponse.status()!==200)throw new Error('llms.txt is not served.');
 const llms=await llmsResponse.text();
 const sitemapResponse=await page.goto(base+'/sitemap.xml',{waitUntil:'domcontentloaded'});
 if(!sitemapResponse||sitemapResponse.status()!==200)throw new Error('sitemap.xml is not served.');
 const sitemap=await sitemapResponse.text();
 const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 if(urls.length!==18)throw new Error('Built sitemap does not contain exactly 18 URLs.');
 for(const url of urls)if(!llms.includes(url))throw new Error('llms.txt missing '+url);
 for(const price of ['$'+'2,500–$4,500','$'+'5,500–$9,500','$'+'10,000–$18,000'])if(!llms.includes(price))throw new Error('llms.txt missing '+price);
 if(dnsRequests<5)throw new Error('Public tools did not call mocked DNS resolver.');
 if(errors.length)throw new Error('Browser runtime errors: '+errors.join('; '));
 console.log('PR32 BROWSER CHECK PASSED: 23 routes, desktop + 390px mobile, three copyable tools, configured/fallback intake, 4 form placements, llms.txt exact 18 URLs.');
 await browser.close();
})().catch(error=>{console.error(error);process.exit(1);});
