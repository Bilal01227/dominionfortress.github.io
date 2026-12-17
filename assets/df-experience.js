/* Dominion Fortress Experience System — progressive enhancement */
(()=>{'use strict';
const mark='<span class="df-brand-emblem" aria-hidden="true">DF</span><span class="df-brand-name">DOMINION<br>FORTRESS</span>';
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
nav.innerHTML='<a class="df-global-brand" href="/" aria-label="Dominion Fortress home">'+mark+'</a><nav class="df-global-links" id="df-site-links" aria-label="Primary navigation"><a href="/audits/">Audits</a><a href="/tools/">Free Tools</a><a href="/sample-security-assessment/">Sample Report</a><a href="/insights/">Insights</a><a href="/methodology/">Methodology</a><a href="/about/">About</a></nav><div class="df-global-actions"><button class="df-theme-toggle" type="button" aria-label="Switch to light theme" aria-pressed="false" title="Switch theme"><span class="df-theme-icon" aria-hidden="true">☼</span><span class="df-theme-label">Light mode</span></button><a class="df-global-cta" href="/tools/domain-security-scanner/">Get Free Check <span aria-hidden="true">↗</span></a><button class="df-menu-toggle" type="button" aria-controls="df-site-links" aria-expanded="false" aria-label="Open navigation menu"><span></span><span></span></button></div>';
body.insertBefore(nav,body.firstChild);
setSiteTheme(document.documentElement.dataset.dfTheme||'dark');
const themeToggle=nav.querySelector('.df-theme-toggle');
if(themeToggle&&!themeToggle.dataset.dfBound){themeToggle.dataset.dfBound='1';themeToggle.addEventListener('click',()=>setSiteTheme(document.documentElement.dataset.dfTheme==='dark'?'light':'dark',true));}

const currentPath=location.pathname.replace(/index[.]html$/,'').replace(/[/]$/,'')||'/';
nav.querySelectorAll('.df-global-links a').forEach(a=>{const target=new URL(a.href,location.origin).pathname.replace(/[/]$/,'')||'/';if(target===currentPath)a.setAttribute('aria-current','page')});
const menu=nav.querySelector('.df-menu-toggle');
const links=nav.querySelector('.df-global-links');
if(menu&&!menu.dataset.dfBound){menu.dataset.dfBound='1';menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));links.classList.toggle('df-open',!open);menu.setAttribute('aria-label',open?'Open navigation menu':'Close navigation menu')});links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');links.classList.remove('df-open')}))}

let siteFooter=document.querySelector('footer');if(!siteFooter){siteFooter=document.createElement('footer');siteFooter.className='df-site-footer';body.appendChild(siteFooter)}siteFooter.classList.add('df-site-footer');if(!siteFooter.querySelector('.df-footer-grid')){siteFooter.innerHTML='';siteFooter.insertAdjacentHTML('beforeend','<div class="df-footer-grid"><div class="df-footer-about"><a class="df-footer-brand" href="/">'+mark+'</a><p>Independent, evidence-led security reviews for SaaS, APIs and AI-built applications.</p><span class="df-footer-tagline">SECURE <i>•</i> SCALE <i>•</i> DOMINATE</span></div><div class="df-footer-column"><h2>Security</h2><a href="/audits/">Security audits</a><a href="/audits/supabase-security/">Supabase audit</a><a href="/audits/ai-built-apps/">AI-built app audit</a><a href="/audits/api-web-vapt/">Web &amp; API VAPT</a><a href="/tools/">Free tools</a><a href="/tools/supabase-rls-checklist/">Supabase RLS checklist</a></div><div class="df-footer-column"><h2>Resources</h2><a href="/sample-security-assessment/">Sample report</a><a href="/insights/">Insights</a><a href="/methodology/">Methodology</a><a href="/about/">About</a><a href="/privacy/">Privacy Notice</a><a href="/security-testing-policy/">Security Testing Policy</a><a href="#" class="df-privacy-settings">Privacy Choices</a></div><div class="df-footer-column"><h2>Start here</h2><a href="/tools/domain-security-scanner/">Get Free Check</a><a href="/get-started/">Request an audit</a><a href="https://cal.com/dominion-fortress/discovery">Book a discovery call</a><p>Remote-first, written-scope engagements.</p></div></div><div class="df-footer-bottom"><span>© <span class="df-current-year"></span> Dominion Fortress. All rights reserved.</span><span>Evidence first. Authorization always.</span><a href="#top" class="df-footer-top">Back to top ↑</a></div>');const year=siteFooter.querySelector('.df-current-year');if(year)year.textContent=String(new Date().getFullYear())}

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


if(!document.querySelector('.df-back-top')){const top=document.createElement('a');top.className='df-back-top';top.href='#';top.setAttribute('aria-label','Back to top');top.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="m6 14 6-6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';body.appendChild(top);const toggle=()=>top.classList.toggle('visible',scrollY>600);addEventListener('scroll',toggle,{passive:true});top.addEventListener('click',e=>{e.preventDefault();scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})})}
const revealTargets=[...document.querySelectorAll('main h2,main .grid,main .card,main article,main .note,main .box,main form,main footer')];if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('df-in-view');observer.unobserve(entry.target)}}),{threshold:.08,rootMargin:'0px 0px -28px 0px'});revealTargets.forEach((el,i)=>{if(i<2)return;el.classList.add('df-reveal');observer.observe(el)})}
const visual=document.querySelector('.hero-visual');if(visual){const pill=visual.querySelector('.live-pill');if(pill){pill.innerHTML='<i aria-hidden="true"></i> INTERACTIVE PREVIEW';pill.setAttribute('aria-label','Animated interface illustration; not a live infrastructure status');}visual.setAttribute('role','group');visual.setAttribute('aria-label','Interactive Dominion Fortress capability visual. Choose Defend, Automate or Build.');
const modes=[...visual.querySelectorAll('[data-df-mode]')];const emblem=visual.querySelector('.core-emblem');const emblemLabel=emblem&&emblem.querySelector('small');const modeMap={DEFEND:{label:'DEFEND',mark:'01'},AUTOMATE:{label:'AUTOMATE',mark:'02'},BUILD:{label:'BUILD',mark:'03'}};
modes.forEach(button=>button.addEventListener('click',()=>{const mode=button.dataset.dfMode;if(!modeMap[mode])return;modes.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));if(emblemLabel)emblemLabel.textContent=modeMap[mode].label;visual.dataset.mode=mode;visual.classList.remove('df-mode-defend','df-mode-automate','df-mode-build');visual.classList.add('df-mode-'+mode.toLowerCase());const pill=visual.querySelector('.live-pill');if(pill)pill.innerHTML='<i aria-hidden="true"></i> '+modeMap[mode].label+' PREVIEW';}));}
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',onReady,{once:true});else onReady();
})();