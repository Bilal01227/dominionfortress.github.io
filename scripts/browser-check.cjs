const {chromium}=require('playwright');
const base=process.env.SITE_BASE||'http://127.0.0.1:8031';
const routes=['/','/about/','/cybersecurity/','/cybersecurity/penetration-testing/','/cybersecurity/web-application-security/','/cybersecurity/cloud-security/','/ai/ai-security/','/ai/ai-agents/','/tools/','/tools/domain-security-scanner/','/tools/security-headers-checker/','/tools/email-security-checker/','/sample-ai-security-audit/','/sample-web-api-penetration-test/','/insights/','/insights/supabase-rls-nextjs-production-hardening/','/insights/fixed-scope-b2b-saas-mvp-multitenant-architecture/','/insights/soc2-hipaa-penetration-testing-cost-scope/','/privacy/','/security-testing-policy/','/get-started/','/client-experience/','/methodology/'];
(async()=>{
 const browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:1440,height:950}});
 let dnsCalls=0;
 await context.route('https://cloudflare-dns.com/dns-query**',async route=>{
  dnsCalls++;
  const u=new URL(route.request().url()),name=u.searchParams.get('name'),type=u.searchParams.get('type');
  let answer=[];
  if(type==='A')answer=[{name,type:1,TTL:300,data:'203.0.113.10'}];
  else if(type==='AAAA')answer=[{name,type:28,TTL:300,data:'2001:db8::10'}];
  else if(type==='NS')answer=[{name,type:2,TTL:300,data:'ns1.example.net'}];
  else if(type==='MX')answer=[{name,type:15,TTL:300,data:'10 mail.example.com'}];
  else if(type==='TXT')answer=[{name,type:16,TTL:300,data:name.startsWith('_dmarc.')?'"v=DMARC1; p=quarantine"':'"v=spf1 include:mail.example.net -all"'}];
  await route.fulfill({status:200,contentType:'application/dns-json',body:JSON.stringify({Status:0,Answer:answer})});
 });
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 for(const route of routes){
  const response=await page.goto(base+route,{waitUntil:'domcontentloaded'});
  if(!response||response.status()!==200)throw new Error(route+' returned '+(response&&response.status()));
  if(!(await page.locator('h1').count()))throw new Error(route+' missing H1');
  await page.setViewportSize({width:390,height:844});
  if(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1))throw new Error(route+' overflows at 390px');
  await page.setViewportSize({width:1440,height:950});
 }
 await page.goto(base+'/tools/domain-security-scanner/');
 await page.fill('#address','example.com');await page.locator('#public-tool button').click();
 await page.waitForFunction(()=>document.querySelector('#result')?.innerText.includes('SPF'));
 await page.goto(base+'/tools/email-security-checker/');
 await page.fill('#address','example.com');await page.locator('#public-tool button').click();
 await page.waitForFunction(()=>document.querySelector('#result')?.innerText.includes('DMARC'));
 await page.goto(base+'/tools/security-headers-checker/');
 await page.fill('#address',[
  "HTTP/2 200",
  "Strict-Transport-Security: max-age=31536000",
  "Content-Security-Policy: default-src 'self'; frame-ancestors 'none'",
  "X-Content-Type-Options: nosniff",
  "Referrer-Policy: strict-origin-when-cross-origin",
  "Permissions-Policy: geolocation=()"
].join('\n'));
 await page.locator('#public-tool button').click();
 await page.waitForFunction(()=>document.querySelector('#result')?.innerText.includes('6 of 6'));
 await page.goto(base+'/get-started/');
 await page.fill('#name','Test User');await page.fill('#email','test@example.com');
 await page.fill('#requirement','Please review a multi-tenant SaaS workflow before launch.');
 await page.locator('#privacy_acknowledged').check();await page.locator('#submit').click();
 await page.waitForSelector('#success[style*="block"]');
 const email=await page.locator('#email-draft').getAttribute('href');
 const whatsapp=await page.locator('#whatsapp-draft').getAttribute('href');
 if(!email||!email.startsWith('mailto:')||!whatsapp||!whatsapp.startsWith('https://wa.me/'))throw new Error('intake did not make both message drafts');
 if(!dnsCalls)throw new Error('DNS-over-HTTPS checks did not execute');
 if(errors.length)throw new Error('browser runtime errors: '+errors.join('; '));
 console.log('BROWSER CHECK PASSED: '+routes.length+' routes, all three public tools and local intake drafts.');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});