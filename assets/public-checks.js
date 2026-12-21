/* Public-only checks. DNS requests use public DNS-over-HTTPS; header analysis stays in this tab. */
(() => {
  'use strict';
  const form = document.querySelector('#public-tool');
  const result = document.querySelector('#result');
  const status = document.querySelector('#status');
  if (!form || !result || !status) return;

  function node(tag, text, parent = result) {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = String(text);
    parent.append(el);
    return el;
  }
  function row(label, value) {
    const p = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = label + ': ';
    p.append(strong, document.createTextNode(value));
    result.append(p);
  }
  function domainFrom(raw) {
    const value = String(raw || '').trim().replace(/^https?:\/\//i, '').split(/[/?#]/)[0].replace(/:\d+$/, '').replace(/\.$/, '').toLowerCase();
    if (!value || value.length > 253 || !/^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(value)) {
      throw new Error('Enter a valid public domain name such as example.com.');
    }
    return value;
  }
  async function dns(name, type) {
    const url = new URL('https://cloudflare-dns.com/dns-query');
    url.searchParams.set('name', name);
    url.searchParams.set('type', type);
    const response = await fetch(url, {headers: {accept: 'application/dns-json'}, cache: 'no-store', signal: AbortSignal.timeout(12000)});
    if (!response.ok) throw new Error('Public DNS resolver returned HTTP ' + response.status);
    const data = await response.json();
    if (data.Status !== 0 && data.Status !== 3) throw new Error('DNS lookup did not complete for ' + name);
    return (data.Answer || []).filter(answer => answer.type === ({A:1, NS:2, CNAME:5, SOA:6, MX:15, TXT:16, AAAA:28}[type]));
  }
  function records(title, answers) {
    node('h3', title);
    if (!answers.length) return node('p', 'No public record returned.');
    const ul = node('ul');
    for (const answer of answers) node('li', answer.data, ul);
  }
  async function runDns(domain, mode) {
    status.textContent = 'Querying public DNS records…';
    const queryTypes = mode === 'email'
      ? [['MX', domain, 'MX'], ['TXT', domain, 'TXT'], ['DMARC', '_dmarc.' + domain, 'TXT']]
      : [['A', domain, 'A'], ['AAAA', domain, 'AAAA'], ['NS', domain, 'NS'], ['MX', domain, 'MX'], ['TXT', domain, 'TXT'], ['DMARC', '_dmarc.' + domain, 'TXT']];
    const responses = await Promise.all(queryTypes.map(async ([label, name, type]) => {
      try { return [label, await dns(name, type), null]; }
      catch (error) { return [label, [], error.message || 'Lookup failed']; }
    }));
    result.replaceChildren();
    node('h2', 'Public DNS results for ' + domain);
    const byName = Object.fromEntries(responses.map(([name, answers, error]) => [name, {answers, error}]));
    for (const name of (mode === 'email' ? ['MX','TXT','DMARC'] : ['A','AAAA','NS','MX','TXT','DMARC'])) {
      const item = byName[name];
      node('h3', name + (item.error ? ' — lookup issue' : ''));
      if (item.error) { node('p', item.error); continue; }
      if (!item.answers.length) { node('p', 'No public record returned.'); continue; }
      const ul = node('ul');
      for (const answer of item.answers) node('li', answer.data, ul);
    }
    const txt = byName.TXT.answers.map(x => x.data).join(' ');
    const dmarc = byName.DMARC.answers.map(x => x.data).join(' ');
    row('SPF', /v=spf1/i.test(txt) ? 'An SPF TXT record was detected. Review all authorized senders and the DNS lookup limit.' : 'No SPF TXT record was detected at the root domain.');
    row('DMARC', /v=DMARC1/i.test(dmarc) ? 'A DMARC record was detected. Review policy, rua reporting and alignment.' : 'No DMARC TXT record was detected at _dmarc.' + domain + '.');
    node('p', 'These are public DNS observations, not a deliverability test or a security certification.');
    status.textContent = 'DNS lookup finished. A resolver or network error is not evidence that the domain is insecure.';
  }
  function gradeHeaders(raw) {
    const headers = new Map();
    for (const line of String(raw).split(/\r?\n/)) {
      const match = line.match(/^\s*([!#$%&'*+.^_\x60|~0-9A-Za-z-]+)\s*:\s*(.*?)\s*$/);
      if (!match) continue;
      const key = match[1].toLowerCase();
      headers.set(key, (headers.get(key) || []).concat(match[2]));
    }
    const has = name => headers.has(name);
    const csp = has('content-security-policy') || has('content-security-policy-report-only');
    const frame = has('x-frame-options') || /frame-ancestors\s+[^;]+/i.test((headers.get('content-security-policy') || []).join(';'));
    const hsts = /max-age=(?:\d{8,})/i.test((headers.get('strict-transport-security') || []).join(';'));
    const checks = [
      ['Content Security Policy', csp, 'Set a tested Content-Security-Policy. Start with Report-Only if policy compatibility is unknown.'],
      ['Strict Transport Security', hsts, 'After HTTPS readiness is verified, use a suitable HSTS max-age and consider includeSubDomains carefully.'],
      ['Clickjacking protection', frame, 'Use CSP frame-ancestors or X-Frame-Options according to legitimate embedding needs.'],
      ['MIME sniffing protection', (headers.get('x-content-type-options') || []).some(v => /^nosniff$/i.test(v.trim())), 'Set X-Content-Type-Options: nosniff.'],
      ['Referrer Policy', has('referrer-policy'), 'Set a deliberate Referrer-Policy such as strict-origin-when-cross-origin.'],
      ['Permissions Policy', has('permissions-policy'), 'Define a Permissions-Policy that disables browser capabilities not used by the product.']
    ];
    result.replaceChildren();
    node('h2', 'Local response-header review');
    node('p', 'No network request was made. This is a presence check, not a proof that each policy is correct for your application.');
    const passed = checks.filter(x => x[1]).length;
    node('p', 'Result: ' + passed + ' of ' + checks.length + ' controls detected.');
    const ul = node('ul');
    for (const [name, ok, advice] of checks) {
      const li = node('li', (ok ? 'PASS — ' : 'REVIEW — ') + name + (ok ? '' : '. ' + advice), ul);
    }
    status.textContent = 'Local header review complete.';
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    result.replaceChildren();
    try {
      const mode = result.dataset.mode;
      if (mode === 'headers') {
        const raw = document.querySelector('#address').value;
        if (!raw.trim()) throw new Error('Paste an HTTP response header block first.');
        gradeHeaders(raw);
      } else {
        const domain = domainFrom(document.querySelector('#address').value);
        await runDns(domain, mode === 'email' ? 'email' : 'domain');
      }
    } catch (error) {
      result.replaceChildren();
      node('p', error.message || 'The check could not be completed.');
      status.textContent = 'Check stopped. Correct the input or try again.';
    }
  });
})();