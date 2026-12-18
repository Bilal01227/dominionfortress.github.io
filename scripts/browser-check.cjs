// CI only. Use Playwright against a local static server. Block all external traffic.
// Run from the project root with the static preview on port 8031.
const {chromium} = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const base = 'http://127.0.0.1:8031';
const paths = [...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname);
(async () => {
  const browser = await chromium.launch({headless:true});
  try {
    const context = await browser.newContext({viewport:{width:390,height:844}});
    const errors = [];
    const page = await context.newPage();
    page.on('pageerror',e => errors.push(e.message));
    let lead, fail = true;
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin === base) return route.continue();
      if (url.pathname.endsWith('/capture-sales-lead-v2')) {
        const headers = {'access-control-allow-origin':base,'access-control-allow-methods':'POST,OPTIONS','access-control-allow-headers':'content-type,apikey'};
        if (route.request().method() === 'OPTIONS') return route.fulfill({status:204,headers});
        lead = route.request().postDataJSON();
        return route.fulfill({status:fail ? 503 : 200,headers,json:{ok:!fail}});
      }
      return route.abort();
    });
    for (const width of [360,1440]) {
      await page.setViewportSize({width,height:840});
      for (const route of paths) {
        const res = await page.goto(base+route);
        assert.equal(res.status(),200,route);
        const bad = await page.evaluate(() => {
          if (document.documentElement.scrollWidth <= innerWidth+1) return [];
          return [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > innerWidth+1 && !e.closest('.scroll')).slice(0,5).map(e => e.tagName+'.'+e.className);
        });
        if (bad.length) errors.push('Overflow at '+width+' '+route+' '+bad);
        assert.equal(await page.locator('main h1:visible').count(),1,route);
        if (['/','/audits/','/get-started/','/tools/supabase-rls-checklist/'].includes(route)) {
          await page.screenshot({path:'preview-'+width+'-'+(route.split('/')[1]||'home')+'.png'});
        }
      }
      console.log('Rendered '+paths.length+' pages at '+width+'px');
    }
    await page.setViewportSize({width:390,height:844});
    await page.goto(base+'/');
    await page.locator('.df-menu-toggle').click();
    assert(await page.locator('.df-global-links').isVisible());
    await page.keyboard.press('Escape');
    assert(!(await page.locator('.df-global-links').isVisible()));
    await page.locator('.df-theme-toggle').click();
    await page.reload();
    assert.equal(await page.locator('html').getAttribute('data-df-theme'),'light');
    await page.locator('.df-theme-toggle').click();
    await page.goto(base+'/tools/');
    await page.locator('#tool-filter').fill('headers grader');
    assert.deepEqual((await page.locator('[data-tool]:visible').evaluateAll(cards => cards.map(card => card.pathname))).sort(),
      ['/tools/security-headers-checker/', '/tools/security-headers-grader/']);
    await page.locator('#tool-filter').fill('headers grader locally');
    assert.equal(await page.locator('[data-tool]:visible').count(),1);
    assert(await page.locator('[data-tool][href="/tools/security-headers-grader/"]').isVisible());
    for (const slug of ['supabase-rls-checklist','api-security-checklist','ai-app-launch-checklist']) {
      await page.goto(base+'/tools/'+slug+'/');
      assert(await page.locator('.item .flag').evaluateAll(flags => flags.length && flags.every(flag =>
        flag.offsetHeight <= Math.ceil(parseFloat(getComputedStyle(flag).lineHeight)))));
      await page.locator('#checks input').first().check();
      await page.reload();
      assert.match(await page.innerText('#count'),/^1 of /);
      assert.match(await page.textContent('#summary'),/- \[x\]/);
    }
    await page.goto(base+'/tools/csp-header-generator/');
    await page.check('#supabase');
    await page.fill('#project','exampleproject');
    await page.check('#stripe');
    for (const sel of ['#cloudflare','#vercel']) JSON.parse(await page.textContent(sel));
    assert.match(await page.textContent('#header'),/exampleproject\.supabase\.co/);
    await page.goto(base+'/tools/security-headers-grader/');
    await page.fill('#raw','HTTP/2 200\nX-Content-Type-Options: nosniff');
    await page.click('#grade');
    assert.match(await page.innerText('#rating'),/1\/8/);
    const fixes = await page.textContent('#fixes');
    await page.fill('#raw','X-Content-Type-Options: nosniff\n'+fixes);
    await page.click('#grade');
    assert.match(await page.innerText('#rating'),/Grade A/);
    await page.goto(base+'/get-started/?offer=audit&stack=nextjs#project-form');
    assert.match(await page.inputValue('#service'),/Supabase/);
    assert.match(await page.inputValue('#requirement'),/Next.js/);
    await page.fill('#name','Sample Tester');
    await page.fill('#email','test@example.test');
    await page.fill('#requirement','Example workflow to review on a local test.');
    await page.check('#privacy_acknowledged');
    await page.click('#submit');
    await page.waitForSelector('#error:visible');
    assert.equal(lead.email,'test@example.test');
    assert.match(await page.locator('#error a').first().getAttribute('href'),/^mailto:/);
    fail = false;
    await page.click('#submit');
    await page.waitForSelector('#success:visible');
    assert.deepEqual(errors,[]);
    console.log('Passed mobile navigation, theme, directory search, local tools and mocked intake.');
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
