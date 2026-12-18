/* Render only text and validated links from the existing passive services. */
(() => {
  'use strict';
  const api = 'https://qowjbytxepdkmatvidcj.supabase.co/functions/v1/';
  const form = document.querySelector('#public-tool');
  const result = document.querySelector('#result');
  const mode = result.dataset.mode;
  const status = document.getElementById('status');
  function row(value, type = 'p', cls = 'finding') {
    const el = document.createElement(type);
    el.className = cls;
    el.textContent = String(value ?? '');
    result.append(el);
    return el;
  }
  function share(id) {
    if (id && mode !== 'report') {
      row('Share report URL ↗', 'a', 'btn secondary').href = '/tools/report/?id=' + encodeURIComponent(id);
    }
    row('Print / Save PDF', 'button', 'btn secondary').onclick = () => window.print();
  }
  function display(data) {
    const x = data.result || {};
    const audit = ['seo','ai','website'].includes(mode);
    const score = audit ? x.score : data.score;
    if (score == null || !Number.isFinite(Number(score))) throw new Error('No score was returned.');
    row(audit ? 'Website results' : data.domain || 'Domain results', 'h2', '');
    row(score + '/100', 'div', 'score');
    if (audit) {
      row(x.pages_scanned + ' public pages checked');
      if (mode === 'ai') {
        for (const [k, label] of Object.entries({robots_txt:'robots.txt',sitemap:'sitemap.xml',llms_txt:'llms.txt'})) {
          let u;
          try { u = new URL(x.ai_search?.[k]); } catch { continue; }
          if (['http:', 'https:'].includes(u.protocol) && !u.username && !u.password) {
            const a = row(label + ' ↗ ', 'a', '');
            a.href = u.href;
            a.rel = 'noopener noreferrer nofollow';
            a.target = '_blank';
          }
        }
      }
      for (const p of x.pages || []) {
        row(p.title || p.url, 'h3', '');
        if (mode === 'seo') row((p.findings || []).join(' · ') || 'No findings returned for this page.');
        else {
          const detail = mode === 'ai' ? 'Internal links: ' + p.internal_links : 'Images without alt: ' + p.images_without_alt + ' · HSTS: ' + (p.headers?.hsts ? 'Yes' : 'No');
          row('H1: ' + p.h1_count + ' · Words: ' + p.word_count + ' · JSON-LD: ' + p.jsonld_blocks + ' · ' + detail);
        }
      }
      return;
    }
    if (mode === 'report') row('Report ' + data.id + ' · ' + new Date(data.created_at).toLocaleString());
    if (mode === 'domain') {
      const summary = x.summary || {};
      row('HTTP ' + (summary.http_status ?? 'unknown') + ' · HTTPS ' + (summary.https ? 'detected' : 'unverified'));
      for (const c of data.checks || []) row(c.name + (c.present ? ' — detected' : ' — missing'));
    }
    if (mode !== 'email') {
      for (const h of x.checks?.headers || []) row(h.name + (h.present ? ' — present' : ' — missing'));
    }
    const email = x.checks?.email_security;
    if (mode !== 'headers' && email) {
      row('SPF: ' + (email.spf ? 'detected' : 'not detected') + ' · DMARC: ' + (email.dmarc ? 'detected' : 'not detected'));
      if (x.checks?.dns?.mx) row('MX records: ' + x.checks.dns.mx.length);
    }
    for (const f of x.findings || []) row(f.severity + ' — ' + f.message);
    if (mode === 'domain') {
      row('Discuss these results', 'a', 'btn').href = '/get-started/?service=Cybersecurity%20%26%20Penetration%20Testing&source=domain-scanner&domain=' + encodeURIComponent(data.domain) + '&score=' + encodeURIComponent(score);
      row('Ask on WhatsApp ↗', 'a', 'btn secondary').href = 'https://wa.me/447352407926?text=' + encodeURIComponent('I would like to discuss my public check for ' + data.domain + '. Score: ' + score + '/100.');
      window.DFTrack?.('scanner_completed',{metadata:{score,findings:x.findings?.length || 0}});
    }
    share(data.report_id);
  }
  async function run(path, options) {
    result.replaceChildren();
    status.textContent = 'Checking public signals…';
    const button = form?.querySelector('button');
    if (button) button.disabled = true;
    try {
      const response = await fetch(api + path, {...options, signal:AbortSignal.timeout(45000)});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Service unavailable');
      display(data);
      status.textContent = 'Check complete.';
    } catch {
      result.replaceChildren();
      status.textContent = 'Results are unavailable. Please try again or request a free manual review below.';
      if (mode === 'domain') window.DFTrack?.('scanner_error');
    } finally {
      if (button) button.disabled = false;
    }
  }
  if (mode === 'report') {
    const id = new URLSearchParams(location.search).get('id');
    if (/^[0-9a-f-]{36}$/i.test(id || '')) run('public-assessment-report?id=' + encodeURIComponent(id), {});
    else status.textContent = 'A valid shared report link is required.';
    return;
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    const value = document.querySelector('#address').value.trim();
    if (!value) return;
    const site = ['seo','ai','website'].includes(mode);
    if (mode === 'domain') {
      let sid = crypto.randomUUID();
      try { sid = localStorage.df_sid || sid; localStorage.df_sid = sid; } catch {}
      run('public-domain-scan?domain=' + encodeURIComponent(value) + '&session_id=' + encodeURIComponent(sid), {method:'GET',cache:'no-store'});
    } else {
      const payload = site ? {url:value,max_pages:mode === 'website' ? 8 : 10} : {domain:value};
      run(site ? 'website-audit-v4' : 'public-domain-scan', {
        method:'POST', headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)
      });
    }
  });
})();
