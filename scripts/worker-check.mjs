import fs from 'node:fs';
import assert from 'node:assert/strict';
const source=fs.readFileSync('workers/intake-worker/index.js','utf8');
assert.doesNotMatch(source,/console\.(?:log|info|warn|error)\s*\(/,'Worker must not log submitted details.');
const url='data:text/javascript;base64,'+Buffer.from(source).toString('base64');
const {default:worker}=await import(url);
const originalFetch=globalThis.fetch,sent=[];
let turnstileValid=true;
globalThis.fetch=async(target,options={})=>{
 const t=String(target);
 if(t.includes('api.resend.com')){sent.push(JSON.parse(options.body));return new Response('{"id":"mock-email-id"}',{status:200,headers:{'content-type':'application/json'}});}
 if(t.includes('siteverify'))return new Response(JSON.stringify({success:turnstileValid,hostname:'dominion-fortress.com',action:'intake'}),{status:200,headers:{'content-type':'application/json'}});
 throw new Error('Unexpected upstream request.');
};
const env={RESEND_API_KEY:'test-secret-only-in-memory',RESEND_FROM:'Dominion Fortress <verified@example.test>',PRIMARY_EMAIL:'contact.dominionfortress@gmail.com',RATE_LIMITER:{limit:async()=>({success:true})}};
const origin='https://dominion-fortress.com';
const payload={workEmail:'security@example.test',appUrl:'https://app.example.test',stack:'Next.js + Supabase',tier:'Tier 1: Pre-Launch Review',scopeNote:'Review tenant separation before launch.',website_url:'',turnstileToken:'',requestId:'worker-test-001'};
const request=(data,headers={})=>new Request('https://intake.example.test/submit',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...headers},body:JSON.stringify(data)});
try{
 const preflight=await worker.fetch(new Request('https://intake.example.test/submit',{method:'OPTIONS',headers:{Origin:origin}}),env);
 assert.equal(preflight.status,204);assert.equal(preflight.headers.get('access-control-allow-origin'),origin);
 const bad=await worker.fetch(new Request('https://intake.example.test/submit',{method:'POST',headers:{Origin:'https://evil.example','Content-Type':'application/json'},body:JSON.stringify(payload)}),env);
 assert.equal(bad.status,403);
 const spam=await worker.fetch(request({...payload,website_url:'bot-filled'}),env);assert.equal(spam.status,202);assert.equal(sent.length,0);
 const invalid=await worker.fetch(request({...payload,workEmail:'not-an-email'}),env);assert.equal(invalid.status,400);
 const limited=await worker.fetch(request(payload),{...env,RATE_LIMITER:{limit:async()=>({success:false})}});assert.equal(limited.status,429);
 const tooLarge=await worker.fetch(request({...payload,scopeNote:'x'.repeat(9000)}),env);assert.equal(tooLarge.status,413);
 turnstileValid=false;
 const denied=await worker.fetch(request({...payload,turnstileToken:'bad-token'}),{...env,TURNSTILE_SECRET:'turnstile-test-secret'});assert.equal(denied.status,403);
 turnstileValid=true;
 const accepted=await worker.fetch(request({...payload,turnstileToken:'valid-token'}),{...env,TURNSTILE_SECRET:'turnstile-test-secret'});
 assert.equal(accepted.status,200);
 const body=await accepted.json();assert.equal(body.received,true);assert.match(body.message,/one business day/i);
 assert.equal(sent.length,2);
 assert.deepEqual(sent[0].to,['contact.dominionfortress@gmail.com']);assert.deepEqual(sent[0].reply_to,['security@example.test']);
 assert.deepEqual(sent[1].to,['security@example.test']);assert.match(sent[1].text,/one business day/i);
 assert.match(sent[1].text,/security-testing-policy/);assert.match(sent[0].text,/Review tenant separation/);
 console.log('WORKER TEST PASSED: CORS, honeypot, payload size, validation, rate limit, Turnstile and both Resend messages.');
}finally{globalThis.fetch=originalFetch;}
