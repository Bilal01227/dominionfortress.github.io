(() => {
  'use strict';
  const SITE='https://dominion-fortress.com';
  const EMAIL='contact.dominionfortress@gmail.com';
  const WA='447352407926';
  let delegatedEventsReady=false;
  const emit=(name,detail={})=>{
    window.dataLayer=window.dataLayer||[];
    window.dataLayer.push({event:name,...detail});
    window.dispatchEvent(new CustomEvent('df:'+name,{detail}));
  };
  function enableContactEvents(){
    if(delegatedEventsReady)return;
    delegatedEventsReady=true;
    document.addEventListener('click',event=>{
      const link=event.target.closest('a[data-mailto],a[data-whatsapp]');
      if(!link)return;
      emit(link.hasAttribute('data-mailto')?'mailto_click':'whatsapp_click',{placement:link.closest('[data-intake-form]')?.dataset.placement||'direct-contact'});
    });
  }
  const clean=value=>String(value||'').trim();
  function prepareFallback(form,payload,status){
    const subject='Security enquiry — Dominion Fortress';
    const body=[
      'Security enquiry — Dominion Fortress',
      'Work email: '+payload.workEmail,
      'Application/domain: '+payload.appUrl,
      'Stack: '+payload.stack,
      'Requested scope: '+payload.tier,
      'Scope note: '+(payload.scopeNote||'Not supplied'),
      '',
      'Please reply within one business day.',
      'Authorized testing policy: '+SITE+'/security-testing-policy/'
    ].join('\n');
    const fallback=form.querySelector('[data-fallback]');
    fallback.querySelector('[data-mailto]').href='mailto:'+EMAIL+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    fallback.querySelector('[data-whatsapp]').href='https://wa.me/'+WA+'?text='+encodeURIComponent(body);
    fallback.hidden=false;
    status.textContent='The online form could not send this request. It has not been received yet; send the prepared email or WhatsApp message below.';
    fallback.scrollIntoView({block:'nearest',behavior:'smooth'});
  }
  function setupForm(form,config){
    if(form.dataset.ready==='1')return;
    form.dataset.ready='1';
    const status=form.querySelector('[data-intake-status]'),button=form.querySelector('[type="submit"]');
    const stack=form.elements.stack,tier=form.elements.tier;
    const params=new URLSearchParams(location.search);
    if(params.get('stack')&&[...stack.options].some(option=>option.value===params.get('stack')))stack.value=params.get('stack');
    if(params.get('tier')&&[...tier.options].some(option=>option.value===params.get('tier')))tier.value=params.get('tier');
    const siteKey=String(config.TURNSTILE_SITE_KEY||'');
    if(siteKey){
      const slot=form.querySelector('[data-turnstile]');
      if(slot){
        const render=()=>{if(!window.turnstile)return;window.turnstile.render(slot,{sitekey:siteKey,action:'intake',callback:token=>{form.elements.turnstileToken.value=token;},'expired-callback':()=>{form.elements.turnstileToken.value='';}});};
        slot.hidden=false;
        if(window.turnstile)render();
        else if(!document.querySelector('script[data-turnstile-api]')){
          const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.defer=true;script.dataset.turnstileApi='1';script.onload=render;document.head.append(script);
        }else document.querySelector('script[data-turnstile-api]').addEventListener('load',render,{once:true});
      }
    }
    form.addEventListener('submit',async event=>{
      event.preventDefault();
      form.querySelector('[data-fallback]').hidden=true;
      if(!form.reportValidity())return;
      const payload={
        workEmail:clean(form.elements.workEmail.value),
        appUrl:clean(form.elements.appUrl.value),
        stack:stack.value,
        tier:tier.value,
        scopeNote:clean(form.elements.scopeNote.value),
        website_url:clean(form.elements.website_url.value),
        turnstileToken:clean(form.elements.turnstileToken.value),
        requestId:window.crypto?.randomUUID?window.crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(16).slice(2)
      };
      if(payload.website_url){form.reset();status.textContent='Thank you.';return;}
      button.disabled=true;button.textContent='Sending securely…';status.textContent='Submitting your scope…';
      try{
        const endpoint=String(config.INTAKE_ENDPOINT||'').trim();
        if(!endpoint)throw new Error('Intake endpoint is not configured.');
        const controller=new AbortController(),timeout=window.setTimeout(()=>controller.abort(),15000);
        let response;
        try{response=await fetch(endpoint,{method:'POST',headers:{'content-type':'application/json','idempotency-key':payload.requestId},body:JSON.stringify(payload),signal:controller.signal,mode:'cors',credentials:'omit'});}
        finally{window.clearTimeout(timeout);}
        const result=await response.json().catch(()=>({}));
        if(!response.ok||result.ok!==true)throw new Error(result.error||'The intake endpoint rejected the request.');
        form.reset();form.querySelector('[data-fallback]').hidden=true;form.querySelector('[data-success]').hidden=false;
        status.textContent='Received — we reply within 1 business day.';button.textContent='Request received';
        emit('form_submit_success',{tier:payload.tier,stack:payload.stack});
        window.DFTrackEvent?.('generate_lead',{method:'secure_intake_form'});
      }catch(error){
        emit('form_submit_error',{reason:error.name==='AbortError'?'timeout':'endpoint_unavailable'});
        window.DFTrackEvent?.('intake_delivery_error',{reason:error.name==='AbortError'?'timeout':'endpoint_unavailable'});
        prepareFallback(form,payload,status);button.textContent='Use direct contact';
      }finally{button.disabled=false;}
    });
  }
  async function start(){
    enableContactEvents();
    let config={INTAKE_ENDPOINT:'',TURNSTILE_SITE_KEY:''};
    try{const response=await fetch('/site-config.json',{cache:'no-store'});if(response.ok)config={...config,...await response.json()};}catch{}
    document.querySelectorAll('[data-intake-form]').forEach(form=>setupForm(form,config));
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();