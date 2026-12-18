/* These utilities process input locally. Never send a pasted header or a checklist item to analytics. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const checklist = $('checks');
  if (checklist) {
    const boxes = [...checklist.querySelectorAll('input[type=checkbox]')];
    const key = 'df-checks-v1:' + location.pathname;
    let state = [];
    try { state = JSON.parse(localStorage.getItem(key) || '[]'); } catch {}
    boxes.forEach(b => b.checked = Array.isArray(state) && state.includes(b.id));
    function update() {
      const done = boxes.filter(b => b.checked);
      $('progress').value = done.length;
      $('count').textContent = done.length + ' of ' + boxes.length + ' reviewed';
      const lines = ['# ' + document.querySelector('h1').textContent, $('count').textContent, 'Self-review only. Unchecked items need a decision.'];
      for (const section of checklist.querySelectorAll('fieldset')) {
        lines.push('', '## ' + section.querySelector('legend').textContent);
        for (const box of section.querySelectorAll('input')) {
          lines.push('- [' + (box.checked ? 'x' : ' ') + '] ' + box.closest('label').textContent.trim());
        }
      }
      $('summary').textContent = lines.join('\n');
      try { localStorage.setItem(key, JSON.stringify(done.map(b => b.id))); } catch {}
    }
    checklist.onchange = update;
    $('reset').onclick = () => {
      if (!boxes.some(b => b.checked) || !confirm('Clear the saved checks for this list?')) return;
      boxes.forEach(b => b.checked = false);
      update();
    };
    update();
  }
  if ($('builder')) {
    function build() {
      const script = ["'self'"], frame = [], style = ["'self'"], connect = ["'self'"], fonts = ["'self'"], images = ["'self'",'data:'];
      const notes = [];
      const ref = $('project').value.trim().toLowerCase();
      if ($('supabase').checked) {
        if (!/^[a-z0-9-]{3,64}$/.test(ref)) {
          $('tips').textContent = 'Enter the Supabase project reference only, without a URL or key.';
          for (const id of ['header','cloudflare','vercel']) $(id).textContent = '';
          return;
        }
        const origin = ref + '.supabase.co';
        connect.push('https://' + origin, 'wss://' + origin);
        images.push('https://' + origin);
      }
      if ($('next').checked) {
        images.push('blob:');
        connect.push('https://vitals.vercel-insights.com');
        notes.push('Next.js with Web Vitals: remove the metrics origin if unused. Inline hydration scripts need per-request nonces or build-time hashes before enforcement. A static rule cannot issue a nonce.');
      }
      if ($('cloud').checked) {
        script.push('https://challenges.cloudflare.com'); frame.push('https://challenges.cloudflare.com');
      }
      if ($('stripe').checked) {
        script.push('https://js.stripe.com');
        frame.push('https://js.stripe.com','https://hooks.stripe.com');
        connect.push('https://api.stripe.com');
        images.push('https://*.stripe.com');
      }
      if ($('paddle').checked) {
        script.push('https://cdn.paddle.com'); frame.push('https://buy.paddle.com');
        connect.push('https://api.paddle.com','https://checkout-service.paddle.com');
      }
      if ($('fonts').checked) {
        style.push('https://fonts.googleapis.com'); fonts.push('https://fonts.gstatic.com');
      }
      const name = $('enforce').checked ? 'Content-Security-Policy' : 'Content-Security-Policy-Report-Only';
      const rules = {
        'default-src':["'self'"],'object-src':["'none'"],'base-uri':["'self'"],'frame-ancestors':["'none'"],
        'script-src':script,'style-src':style,'font-src':fonts,'img-src':images,'connect-src':connect,
        'frame-src':frame.length ? frame : ["'none'"]
      };
      const value = Object.entries(rules).map(([k,v]) => k + ' ' + v.join(' ')).join('; ');
      $('header').textContent = name + ': ' + value;
      $('cloudflare').textContent = JSON.stringify({action:'rewrite',action_parameters:{headers:{[name.toLowerCase()]:{operation:'set',value}}},expression:'true',description:'Application CSP',enabled:true}, null, 2);
      $('vercel').textContent = JSON.stringify({headers:[{source:'/(.*)',headers:[{key:name,value}]}]}, null, 2);
      $('tips').textContent = notes.join(' ') + ' ' + ($('enforce').checked ? 'Enforcement can block scripts. Test on staging first.' : 'Report-only mode does not block resources. Add your own reporting endpoint for violation reports.');
    }
    $('builder').oninput = build;
    build();
  }
  if ($('raw')) {
    const rules = [
      ['Strict-Transport-Security', 'max-age=31536000', v => Number(v.match(/(?:^|;)\s*max-age\s*=\s*(\d+)\s*(?:;|$)/i)?.[1]) >= 31536000],
      ['Content-Security-Policy', "default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'", v => /(?:^|;)\s*default-src\s+'(self|none)'(?:\s*;|$)/i.test(v) && !/unsafe-inline|unsafe-eval|\*/i.test(v)],
      ['X-Frame-Options','DENY', v => /^(deny|sameorigin)$/i.test(v)],
      ['X-Content-Type-Options','nosniff', v => /^nosniff$/i.test(v)],
      ['Referrer-Policy','strict-origin-when-cross-origin', v => /^(strict-origin-when-cross-origin|no-referrer|strict-origin|same-origin)$/i.test(v)],
      ['Permissions-Policy','camera=(), microphone=(), geolocation=()', v => ['camera','microphone','geolocation'].every(k => new RegExp('(?:^|,)\\s*' + k + '\\s*=\\s*\\(\\s*\\)(?:\\s*,|$)','i').test(v))],
      ['Cross-Origin-Opener-Policy','same-origin', v => /^same-origin(-allow-popups)?$/i.test(v)],
      ['Cross-Origin-Resource-Policy','same-origin', v => /^same-(origin|site)$/i.test(v)]
    ];
    $('grade').onclick = () => {
      const headers = new Map();
      for (const line of $('raw').value.split(/\r?\n/)) {
        const i = line.indexOf(':');
        if (i <= 0) continue;
        const key = line.slice(0,i).trim().toLowerCase();
        if (!headers.has(key)) headers.set(key, []);
        headers.get(key).push(line.slice(i+1).trim());
      }
      if (!headers.size) {
        $('rating').textContent = 'Paste response headers, one Name: value per line.';
        $('review').textContent = $('fixes').textContent = '';
        return;
      }
      const fixes = [], notes = [];
      for (const [name,suggestion,test] of rules) {
        const values = headers.get(name.toLowerCase()) || [];
        const ok = values.length === 1 && test(values[0]);
        const reason = !values.length ? 'Missing' : values.length > 1 ? 'Repeated, review manually' : ok ? 'Meets baseline' : 'Review value';
        notes.push(name + ' — ' + reason);
        if (!ok) fixes.push(name + ': ' + suggestion);
      }
      const n = rules.length - fixes.length;
      $('rating').textContent = 'Grade ' + ['F','F','F','E','D','D','C','B','A'][n] + ' · ' + n + '/8 checks';
      $('review').textContent = notes.join('\n');
      $('fixes').textContent = fixes.join('\n') || 'All eight baseline checks met. Review compatibility and actual browser behavior.';
    };
    $('raw').oninput = () => {
      $('review').textContent = $('rating').textContent = $('fixes').textContent = '';
    };
  }
})();
