(function(){
if(window.__DF_SALES_MACHINE_BOOTED)return;
window.__DF_SALES_MACHINE_BOOTED=true;
/* Shared assets and privacy-respecting, opt-in first-party analytics. */
(function(){
  if(!document.querySelector('link[href^="/assets/df-experience.css"]')){
    var link=document.createElement('link');link.rel='stylesheet';link.href='/assets/df-experience.css?v=20261219';link.dataset.dfExperience='1';document.head.appendChild(link);
  }
  if(!document.querySelector('script[src^="/assets/df-experience.js"]')){
    var script=document.createElement('script');script.src='/assets/df-experience.js?v=20261219';script.defer=true;script.dataset.dfExperience='1';document.head.appendChild(script);
  }
})();
(function(){
  'use strict';
  const ENDPOINT='https://qowjbytxepdkmatvidcj.supabase.co/functions/v1/track-website-event';
  const GA4_ID='G-1JRZ8TH5SY';
  const PUBLIC_KEY='sb_publishable_d1GZOixUAu5t_HwesfUxVA_7epWwvMV';
  const KEY='df_session_id';
  const START='df_session_started_at';
  let started=false;
  let sid='';
  const noop=function(){};
  let activeTrack=noop;
  let startedAt=Date.now();
  window.DFTrack=noop;

  function consent(){
    try{return window.__dfAnalyticsConsent||localStorage.getItem('df_analytics_consent')||null}
    catch(_){return window.__dfAnalyticsConsent||null}
  }
  function initializeGA4(){
    if(consent()!=='accepted')return;
    window.dataLayer=window.dataLayer||[];
    window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};
    window.gtag('consent','default',{
      analytics_storage:'denied',
      ad_storage:'denied',
      ad_user_data:'denied',
      ad_personalization:'denied'
    });
    window.gtag('consent','update',{analytics_storage:'granted'});
    if(window.__dfGA4Initialized)return;
    window.__dfGA4Initialized=true;
    window.gtag('js',new Date());
    window.gtag('config',GA4_ID,{send_page_view:false,allow_google_signals:false});
    const tag=document.createElement('script');
    tag.async=true;
    tag.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(GA4_ID);
    tag.onerror=()=>{window.__dfGA4Initialized=false};
    document.head.appendChild(tag);
  }
  function sendGA4(eventName,metadata,slug){
    if(consent()!=='accepted'||typeof window.gtag!=='function')return;
    const eventMap={
      page_view:'page_view',
      form_interaction:'form_interaction',
      lead_submitted:'generate_lead',
      whatsapp_click:'whatsapp_click',
      email_click:'email_click',
      book_call_click:'book_call_click',
      scanner_cta_click:'scanner_cta_click',
      cta_click:'cta_click'
    };
    const name=eventMap[eventName];
    if(!name)return;
    const campaignParams=new URLSearchParams();
    const currentParams=new URLSearchParams(location.search);
    ['utm_source','utm_medium','utm_campaign','utm_term','utm_content'].forEach(key=>{
      const value=currentParams.get(key);
      if(value)campaignParams.set(key,value.slice(0,150));
    });
    const campaignQuery=campaignParams.toString();
    const params={
      page_location:location.origin+location.pathname+(campaignQuery?'?'+campaignQuery:''),
      page_path:location.pathname.slice(0,500),
      page_title:(document.title||'').slice(0,200),
      service_slug:String(slug||'').slice(0,100)
    };
    Object.entries(metadata||{}).forEach(([key,value])=>{
      if(typeof value==='string')params[key]=value.slice(0,150);
      else if(typeof value==='number'||typeof value==='boolean')params[key]=value;
    });
    window.gtag('event',name,params);
  }
  function sessionValue(key){
    try{return sessionStorage.getItem(key)||''}catch(_){return ''}
  }
  function setSessionValue(key,value){
    try{sessionStorage.setItem(key,value)}catch(_){}
  }
  function safeReferrer(){
    try{return document.referrer?new URL(document.referrer).origin:''}catch(_){return ''}
  }
  function safeHref(href){
    try{const u=new URL(href,location.href);return u.protocol==='mailto:'?'mailto:':u.origin+u.pathname}catch(_){return ''}
  }
  function send(body,payloadBase){
    try{
      const raw=JSON.stringify({...payloadBase,...body});
      fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','apikey':PUBLIC_KEY},body:raw,keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{});
    }catch(_){}
  }
  function startTracking(){
    if(consent()!=='accepted')return;
    initializeGA4();
    if(started)return;
    started=true;
    sid=sessionValue(KEY);
    if(!sid){
      sid=(crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(36).slice(2));
      setSessionValue(KEY,sid);
    }
    const storedStart=Number(sessionValue(START));
    startedAt=storedStart>0?storedStart:Date.now();
    setSessionValue(START,String(startedAt));
    const params=new URLSearchParams(location.search);
    // Carry only campaign labels and the landing path to subsequent pages after opt-in.
    const campaignKeys = ['utm_source','utm_medium','utm_campaign','utm_term','utm_content'];
    const newCampaign = campaignKeys.some(key => params.has(key));
    if (newCampaign || !sessionValue('df_landing')) setSessionValue('df_landing', location.pathname);
    for (const key of campaignKeys) {
      if (newCampaign) setSessionValue('df_' + key, (params.get(key)||'').slice(0,150));
      else params.set(key, sessionValue('df_' + key));
    }
    const ua=(navigator.userAgent||'').slice(0,80);
    const payloadBase={
      session_id:sid,
      landing_path:sessionValue('df_landing').slice(0,500),
      referrer:safeReferrer(),
      device_type:/Mobi|Android|iPhone/i.test(ua)?'mobile':'desktop',
      browser:ua,
      utm_source:(params.get('utm_source')||'').slice(0,100),
      utm_medium:(params.get('utm_medium')||'').slice(0,100),
      utm_campaign:(params.get('utm_campaign')||'').slice(0,150),
      utm_term:(params.get('utm_term')||'').slice(0,150),
      utm_content:(params.get('utm_content')||'').slice(0,150)
    };
    function serviceSlug(pathname,serviceValue){
      if(serviceValue){
        return String(serviceValue).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,100)||'general-enquiry';
      }
      const parts=String(pathname||'/').split('/').filter(Boolean);
      return parts.length?parts.slice(0,2).join('/').slice(0,100):'home';
    }
    function track(eventName,extra){
      if(consent()!=='accepted')return;
      const metadata=extra&&extra.metadata&&typeof extra.metadata==='object'?extra.metadata:{};
      const slug=(extra&&extra.service_slug)||serviceSlug(location.pathname,eventName==='lead_submitted'?metadata.service:'');
      send({event_name:String(eventName||'').slice(0,80),path:location.pathname.slice(0,500),service_slug:slug,...(extra||{})},payloadBase);
      sendGA4(eventName,metadata,slug);
    }
    activeTrack=track;
    window.DFTrack=track;
    track('page_view',{metadata:{title:(document.title||'').slice(0,200)}});
    const trackedForms=new WeakSet();
    document.addEventListener('focusin',e=>{
      const field=e.target;
      if(!field||!field.closest||!field.matches('input,textarea,select'))return;
      const form=field.closest('form');
      if(!form||trackedForms.has(form))return;
      trackedForms.add(form);
      track('form_interaction',{metadata:{form_id:(form.id||'').slice(0,80)}});
    });
    document.addEventListener('click',e=>{
      const a=e.target&&e.target.closest&&e.target.closest('a,button');
      if(!a)return;
      const label=(a.innerText||a.getAttribute('aria-label')||'').trim().slice(0,100);
      const normalizedLabel=label.toLowerCase();
      if(/allow analytics|reject analytics|keep off|turn off|privacy choices|open navigation menu|close navigation menu/.test(normalizedLabel))return;
      const rawHref=a.getAttribute('href')||'';
      const href=a.href?safeHref(a.href):'';
      if(/^mailto:/i.test(rawHref)){
        track('email_click',{metadata:{label,href:'mailto:'}});
        return;
      }
      if(a.href&&/cal\.com/i.test(a.href)){
        track('book_call_click',{metadata:{label,href:safeHref(a.href)}});
        return;
      }
      if(a.href&&/whatsapp|wa\.me/i.test(a.href)){
        track('whatsapp_click',{metadata:{label}});
        return;
      }
      if(a.href&&/domain-security-scanner|\/scan\//i.test(a.href)){
        track('scanner_cta_click',{metadata:{label}});
        return;
      }
      if(a.closest('form'))return;
      const isCta=a.matches('[data-track-cta],.btn,.button,.submit-button,.df-global-cta')
        ||!!a.closest('.cta,.closing')
        ||/\/get-started\//i.test(rawHref)
        ||/^mailto:/i.test(rawHref);
      if(isCta)track('cta_click',{metadata:{label,href}});
    });
    let hiddenAt=0;
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){hiddenAt=Date.now();track('session_pause')}
      else if(hiddenAt){track('session_resume',{metadata:{away_seconds:Math.round((Date.now()-hiddenAt)/1000)}});hiddenAt=0}
    });
    window.addEventListener('pagehide',()=>{
      const seconds=Math.max(0,Math.round((Date.now()-startedAt)/1000));
      track('page_exit',{metadata:{engaged_seconds:seconds}});
    });
  }

  window.addEventListener('df:analytics-consent',event=>{
    if(event.detail==='accepted'){initializeGA4();if(started)window.DFTrack=activeTrack;else startTracking();}
    else if(event.detail==='rejected'){
      if(typeof window.gtag==='function')window.gtag('consent','update',{analytics_storage:'denied'});
      window.DFTrack=noop;
      try { [KEY,START,'df_landing','df_utm_source','df_utm_medium','df_utm_campaign','df_utm_term','df_utm_content'].forEach(key=>sessionStorage.removeItem(key)); } catch {}
    }
  });
  if(consent()==='accepted')startTracking();
})();
})();
