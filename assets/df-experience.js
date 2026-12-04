/* Dominion Fortress Experience System — progressive enhancement */
(()=>{'use strict';
const WA='https://wa.me/447352407926?text=Hello%20Dominion%20Fortress%2C%20I%20want%20to%20discuss%20a%20business%20project.%20Name%3A%20%20Company%3A%20%20Website%3A%20%20Service%3A%20%20Budget%3A%20%20Timeline%3A%20%20Email%3A';
const MAIL='mailto:contact.dominionfortress@gmail.com?subject=Project%20enquiry%20-%20Dominion%20Fortress';
const mark='<span class="df-brand-emblem" aria-hidden="true">DF</span><span class="df-brand-name">DOMINION<br>FORTRESS</span>';
const waSvg='<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16.04 3C9.02 3 3.3 8.67 3.3 15.65c0 2.23.59 4.4 1.72 6.3L3.2 28.8l7.05-1.84a12.8 12.8 0 0 0 5.78 1.38h.01c7.02 0 12.74-5.68 12.74-12.66 0-3.38-1.33-6.56-3.75-8.96A12.67 12.67 0 0 0 16.04 3Zm0 23.2h-.01a10.6 10.6 0 0 1-5.4-1.47l-.39-.23-4.18 1.09 1.12-4.06-.25-.41a10.47 10.47 0 0 1-1.62-5.47c0-5.87 4.82-10.65 10.74-10.65 2.86 0 5.55 1.11 7.57 3.12a10.55 10.55 0 0 1 3.14 7.53c0 5.87-4.82 10.65-10.72 10.65Zm5.89-7.98c-.32-.16-1.9-.93-2.2-1.03-.3-.11-.51-.16-.72.16-.21.31-.83 1.03-1.02 1.24-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.84-1.59-1.88-1.78-2.2-.19-.31-.02-.48.14-.64.14-.14.32-.37.48-.55.16-.19.21-.32.32-.53.1-.21.05-.4-.03-.56-.08-.16-.72-1.72-.99-2.36-.26-.62-.52-.54-.72-.55h-.62c-.21 0-.56.08-.85.4-.3.31-1.11 1.08-1.11 2.63 0 1.56 1.14 3.07 1.3 3.28.16.21 2.24 3.4 5.42 4.77.76.33 1.35.53 1.81.67.76.24 1.45.21 1.99.13.61-.09 1.9-.77 2.17-1.51.27-.74.27-1.37.19-1.51-.08-.13-.29-.21-.61-.37Z"/></svg>';
const mailSvg='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 5.5h17v13h-17z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m4 6 8 6.5L20 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const onReady=()=>{const body=document.body;if(!body)return;body.classList.add('df-enhanced');
const themeKey='df-theme';
const setSiteTheme=(theme,persist=false)=>{
 const next=theme==='light'?'light':'dark';
 document.documentElement.dataset.dfTheme=next;body.dataset.theme=next;
 if(body.classList.contains('dfa-page')||location.pathname.replace(/\/+$/,'')==='/assurance'){
  if(next==='light'){
   body.style.setProperty('background','#f3f6fb','important');
   body.style.setProperty('background-color','#f3f6fb','important');
   body.style.setProperty('background-image','radial-gradient(ellipse at 82% 0%,rgba(83,109,254,.08),transparent 35%),radial-gradient(ellipse at 4% 28%,rgba(27,191,174,.06),transparent 31%)','important');
   body.style.setProperty('color','#17213b','important');
   body.style.setProperty('color-scheme','light','important');
  }else{
   body.style.removeProperty('background');body.style.removeProperty('background-color');body.style.removeProperty('background-image');body.style.removeProperty('color');body.style.removeProperty('color-scheme');
  }
 }
 const themeMeta=document.querySelector('meta[name="theme-color"]');if(themeMeta)themeMeta.setAttribute('content',next==='light'?'#f3f6fb':'#070b12');
 const toggle=document.querySelector('.df-theme-toggle');
 if(toggle){const light=next==='light';toggle.setAttribute('aria-pressed',String(light));toggle.setAttribute('aria-label','Switch to '+(light?'dark':'light')+' theme');toggle.title='Switch to '+(light?'dark':'light')+' theme';const icon=toggle.querySelector('.df-theme-icon');const label=toggle.querySelector('.df-theme-label');if(icon)icon.textContent=light?'☾':'☼';if(label)label.textContent=light?'Dark mode':'Light mode'}
 if(persist){try{localStorage.setItem(themeKey,next)}catch(_){}}
};
let savedTheme='dark';try{const storedTheme=localStorage.getItem(themeKey);if(storedTheme==='light'||storedTheme==='dark')savedTheme=storedTheme}catch(_){}
setSiteTheme(savedTheme);

/* Replace page-specific navigation with one accessible global system. */
const oldNav=document.querySelector('body > nav, body > header nav, body nav');
if(oldNav){
  const parent=oldNav.parentElement;
  oldNav.remove();
  if(parent&&parent.tagName==='HEADER'&&(parent.classList.contains('top')||parent.classList.contains('site-header')||parent.classList.contains('dfa-top'))){
    const remaining=[...parent.children].filter(el=>el.textContent.trim());
    if((remaining.length<=1&&/DOMINION|FORTRESS/i.test(parent.textContent))||parent.classList.contains('dfa-top'))parent.remove();
  }
}
let nav=document.createElement('header');
nav.className='df-global-nav';
nav.innerHTML='<a class="df-global-brand" href="/" aria-label="Dominion Fortress home">'+mark+'</a><nav class="df-global-links" id="df-site-links" aria-label="Primary navigation"><a href="/cybersecurity/">Cybersecurity</a><a href="/ai/">AI &amp; Automation</a><a href="/development/">Software</a><a href="/it/">Cloud &amp; IT</a><a href="/data/">Data</a><a href="/growth/">Growth</a><a href="/insights/">Insights</a><a href="/tools/">Free Tools</a></nav><div class="df-global-actions"><button class="df-theme-toggle" type="button" aria-label="Switch to light theme" aria-pressed="false" title="Switch theme"><span class="df-theme-icon" aria-hidden="true">☼</span><span class="df-theme-label">Light mode</span></button><a class="df-global-cta" href="/get-started/">Request a proposal <span aria-hidden="true">↗</span></a><button class="df-menu-toggle" type="button" aria-controls="df-site-links" aria-expanded="false" aria-label="Open navigation menu"><span></span><span></span></button></div>';
body.insertBefore(nav,body.firstChild);
setSiteTheme(document.documentElement.dataset.dfTheme||'dark');
const themeToggle=nav.querySelector('.df-theme-toggle');
if(themeToggle&&!themeToggle.dataset.dfBound){themeToggle.dataset.dfBound='1';themeToggle.addEventListener('click',()=>setSiteTheme(document.documentElement.dataset.dfTheme==='dark'?'light':'dark',true));}

const currentPath=location.pathname.replace(/index[.]html$/,'').replace(/[/]$/,'')||'/';
nav.querySelectorAll('.df-global-links a').forEach(a=>{const target=new URL(a.href,location.origin).pathname.replace(/[/]$/,'')||'/';if(target===currentPath)a.setAttribute('aria-current','page')});
const menu=nav.querySelector('.df-menu-toggle');
const links=nav.querySelector('.df-global-links');
if(menu&&!menu.dataset.dfBound){menu.dataset.dfBound='1';menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));links.classList.toggle('df-open',!open);menu.setAttribute('aria-label',open?'Open navigation menu':'Close navigation menu')});links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');links.classList.remove('df-open')}))}

let siteFooter=document.querySelector('footer');if(!siteFooter){siteFooter=document.createElement('footer');siteFooter.className='df-site-footer';body.appendChild(siteFooter)}siteFooter.classList.add('df-site-footer');if(!siteFooter.querySelector('.df-footer-grid')){siteFooter.innerHTML='';siteFooter.insertAdjacentHTML('beforeend','<div class="df-footer-grid"><div class="df-footer-about"><a class="df-footer-brand" href="/">'+mark+'</a><p>Secure systems. Smarter operations. Software built for what comes next.</p><span class="df-footer-tagline">SECURE <i>•</i> SCALE <i>•</i> DOMINATE</span></div><div class="df-footer-column"><h2>Explore</h2><a href="/cybersecurity/">Cybersecurity services</a><a href="/cybersecurity/penetration-testing/">Penetration testing</a><a href="/ai/workflow-automation/">AI workflow automation</a><a href="/ai/ai-agents/">AI agent development</a><a href="/development/saas-development/">Custom SaaS development</a><a href="/it/cloud-infrastructure/">Cloud infrastructure</a><a href="/cybersecurity/cloud-security/">Cloud security assessment</a><a href="/growth/technical-seo/">Technical SEO services</a></div><div class="df-footer-column"><h2>Company</h2><a href="/about/">About Dominion Fortress</a><a href="/client-experience/">Public Work &amp; Evidence</a><a href="/methodology/">Our Methodology</a><a href="/tools/">Free Tools</a><a href="/get-started/">Request a Proposal</a><a href="/privacy/">Privacy Notice</a><a href="/security-testing-policy/">Security Testing Policy</a><a href="#" class="df-privacy-settings">Privacy Choices</a></div><div class="df-footer-column df-footer-contact"><h2>Contact</h2><a href="mailto:contact.dominionfortress@gmail.com">contact.dominionfortress@gmail.com</a><a href="'+WA+'" target="_blank" rel="noopener noreferrer">WhatsApp project enquiries ↗</a><p>Remote delivery for international clients.</p></div></div><div class="df-footer-bottom"><span>© <span class="df-current-year"></span> Dominion Fortress. All rights reserved.</span><span>Independent technology &amp; security services.</span><a href="#top" class="df-footer-top">Back to top ↑</a></div>');const year=siteFooter.querySelector('.df-current-year');if(year)year.textContent=String(new Date().getFullYear())}

/* Accessible skip navigation */
const primaryMain=document.querySelector('main');
if(primaryMain&&!primaryMain.id)primaryMain.id='main';
if(primaryMain&&!body.querySelector('.df-skip-link')){
  const skip=document.createElement('a');skip.className='df-skip-link';skip.href='#main';skip.textContent='Skip to main content';body.insertBefore(skip,body.firstChild);
}
/* Optional analytics is off until the visitor chooses to allow it. */
const consentKey='df_analytics_consent';
const readConsent=()=>{try{return localStorage.getItem(consentKey)||window.__dfAnalyticsConsent||null}catch(_){return window.__dfAnalyticsConsent||null}};
const consentBanner=()=>{
  let banner=document.querySelector('.df-consent-banner');
  if(!banner){
    banner=document.createElement('section');banner.className='df-consent-banner';banner.setAttribute('aria-label','Privacy choices');banner.setAttribute('aria-live','polite');
    banner.innerHTML='<div class="df-consent-copy"><strong>Privacy choices</strong><p>Optional analytics helps us understand which pages are useful. It stays off unless you allow it. You can change your choice at any time.</p><a href="/privacy/">Read the Privacy Notice</a></div><div class="df-consent-actions"><button type="button" class="df-consent-accept">Allow analytics</button><button type="button" class="df-consent-reject">Reject optional analytics</button></div>';
    body.appendChild(banner);
    banner.querySelector('.df-consent-accept').addEventListener('click',()=>window.DFSetAnalyticsConsent('accepted'));
    banner.querySelector('.df-consent-reject').addEventListener('click',()=>window.DFSetAnalyticsConsent('rejected'));
  }
  banner.hidden=false;
  return banner;
};
window.DFGetAnalyticsConsent=readConsent;
window.DFSetAnalyticsConsent=value=>{
  if(value!=='accepted'&&value!=='rejected')return;
  window.__dfAnalyticsConsent=value;
  try{localStorage.setItem(consentKey,value)}catch(_){}
  const banner=document.querySelector('.df-consent-banner');if(banner)banner.hidden=true;
  window.dispatchEvent(new CustomEvent('df:analytics-consent',{detail:value}));
};
if(readConsent())window.dispatchEvent(new CustomEvent('df:analytics-consent',{detail:readConsent()}));else consentBanner();
document.querySelectorAll('.df-privacy-settings').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();consentBanner();const accept=document.querySelector('.df-consent-accept');if(accept)accept.focus()}));

if(!document.querySelector('.df-scroll-progress')){const bar=document.createElement('div');bar.className='df-scroll-progress';bar.setAttribute('aria-hidden','true');body.appendChild(bar);const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;bar.style.width=(max>0?Math.min(100,scrollY/max*100):0)+'%'};addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update()}
let rail=document.querySelector('.df-contact-rail');if(!rail){rail=document.createElement('div');rail.className='df-contact-rail';rail.setAttribute('aria-label','Quick contact');body.appendChild(rail)}
let wa=rail.querySelector('.df-wa'),mail=rail.querySelector('.df-mail');if(!wa){wa=document.createElement('a');wa.className='df-contact df-wa';rail.appendChild(wa)}if(!mail){mail=document.createElement('a');mail.className='df-contact df-mail';rail.appendChild(mail)}
wa.href=wa.href&&/wa\.me/i.test(wa.href)?wa.href:WA;wa.setAttribute('aria-label','Chat on WhatsApp');wa.title='Chat on WhatsApp';wa.innerHTML=waSvg;mail.href=MAIL;mail.setAttribute('aria-label','Email Dominion Fortress');mail.title='Email Dominion Fortress';mail.innerHTML=mailSvg;
if(!document.querySelector('.df-back-top')){const top=document.createElement('a');top.className='df-back-top';top.href='#';top.setAttribute('aria-label','Back to top');top.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="m6 14 6-6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';body.appendChild(top);const toggle=()=>top.classList.toggle('visible',scrollY>600);addEventListener('scroll',toggle,{passive:true});top.addEventListener('click',e=>{e.preventDefault();scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})})}
const revealTargets=[...document.querySelectorAll('main h2,main .grid,main .card,main article,main .note,main .box,main form,main footer')];if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('df-in-view');observer.unobserve(entry.target)}}),{threshold:.08,rootMargin:'0px 0px -28px 0px'});revealTargets.forEach((el,i)=>{if(i<2)return;el.classList.add('df-reveal');observer.observe(el)})}
const visual=document.querySelector('.hero-visual');if(visual){const pill=visual.querySelector('.live-pill');if(pill){pill.innerHTML='<i aria-hidden="true"></i> INTERACTIVE PREVIEW';pill.setAttribute('aria-label','Animated interface illustration; not a live infrastructure status');}visual.setAttribute('role','group');visual.setAttribute('aria-label','Interactive Dominion Fortress capability visual. Choose Defend, Automate or Build.');
const modes=[...visual.querySelectorAll('[data-df-mode]')];const emblem=visual.querySelector('.core-emblem');const emblemLabel=emblem&&emblem.querySelector('small');const modeMap={DEFEND:{label:'DEFEND',mark:'01'},AUTOMATE:{label:'AUTOMATE',mark:'02'},BUILD:{label:'BUILD',mark:'03'}};
modes.forEach(button=>button.addEventListener('click',()=>{const mode=button.dataset.dfMode;if(!modeMap[mode])return;modes.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));if(emblemLabel)emblemLabel.textContent=modeMap[mode].label;visual.dataset.mode=mode;visual.classList.remove('df-mode-defend','df-mode-automate','df-mode-build');visual.classList.add('df-mode-'+mode.toLowerCase());const pill=visual.querySelector('.live-pill');if(pill)pill.innerHTML='<i aria-hidden="true"></i> '+modeMap[mode].label+' PREVIEW';}));}
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',onReady,{once:true});else onReady();
})();