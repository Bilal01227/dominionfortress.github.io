/* Enhance static controls. Navigation, contacts and copy remain readable without JS. */
(() => {
  'use strict';
  const find = selector => document.querySelector(selector);
  const nav = find('.df-global-nav');
  const menu = find('.df-menu-toggle');
  const links = find('#df-site-links');
  if (nav && menu && links) {
    const expand = open => {
      links.classList.toggle('df-open', open);
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', (open ? 'Close' : 'Open') + ' navigation menu');
    };
    menu.addEventListener('click', () => expand(!links.classList.contains('df-open')));
    links.addEventListener('click', () => expand(false));
    document.addEventListener('click', e => { if (!nav.contains(e.target)) expand(false); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && links.classList.contains('df-open')) { expand(false); menu.focus(); }
    });
  }
  const themeKey = 'df-theme';
  const toggle = find('.df-theme-toggle');
  const theme = value => {
    const next = value === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.dfTheme = document.body.dataset.theme = next;
    const meta = find('meta[name="theme-color"]');
    if (meta) meta.content = next === 'light' ? '#f3f6fb' : '#070b12';
    if (toggle) {
      toggle.textContent = next === 'light' ? '☾' : '☼';
      toggle.title = 'Switch to ' + (next === 'light' ? 'dark' : 'light') + ' theme';
      toggle.setAttribute('aria-label', toggle.title);
    }
    if (document.body.classList.contains('dfa-page')) {
      document.body.style.setProperty('background', next === 'light' ? '#f3f6fb' : '#070b12', 'important');
      document.body.style.setProperty('color', next === 'light' ? '#17213b' : '#f2f6ff', 'important');
    }
    return next;
  };
  try { theme(localStorage.getItem(themeKey)); } catch { theme('dark'); }
  if (toggle) toggle.onclick = () => {
    const next = theme(document.body.dataset.theme === 'dark' ? 'light' : 'dark');
    try { localStorage.setItem(themeKey,next); } catch {}
  };

  const consentKey = 'df_analytics_consent';
  if (!find('#privacy-options')) {
    const footer = find('footer');
    if (footer) {
      const details = document.createElement('details');
      details.id = 'privacy-options';
      const summary = document.createElement('summary');
      summary.textContent = 'Privacy choices';
      const status = document.createElement('p');
      status.id = 'privacy-choice';
      status.setAttribute('aria-live','polite');
      status.textContent = 'Optional analytics off';
      const actions = document.createElement('div');
      actions.className = 'df-privacy-actions';
      const allow = document.createElement('button');
      allow.type = 'button';
      allow.dataset.consent = 'accepted';
      allow.textContent = 'Allow analytics';
      const reject = document.createElement('button');
      reject.type = 'button';
      reject.dataset.consent = 'rejected';
      reject.textContent = 'Turn off';
      actions.append(allow,reject);
      details.append(summary,status,actions);
      footer.append(details);
    }
  }
  window.DFGetAnalyticsConsent = () => {
    if (window.__dfAnalyticsConsent) return window.__dfAnalyticsConsent;
    try { return localStorage.getItem(consentKey); } catch { return null; }
  };
  const choices = find('#privacy-choice');
  const showChoice = () => {
    if (choices) choices.textContent = 'Optional analytics ' + (window.DFGetAnalyticsConsent() === 'accepted' ? 'on' : 'off');
  };
  window.DFSetAnalyticsConsent = value => {
    if (!['accepted','rejected'].includes(value)) return;
    window.__dfAnalyticsConsent = value;
    try { localStorage.setItem(consentKey, value); } catch {}
    window.dispatchEvent(new CustomEvent('df:analytics-consent', {detail:value}));
    if (window.gtag) window.gtag('consent','update',{analytics_storage:value==='accepted'?'granted':'denied'});
    if (value === 'accepted') ensureAnalytics();
    showChoice();
  };
  document.querySelectorAll('[data-consent]').forEach(b => b.onclick = () => window.DFSetAnalyticsConsent(b.dataset.consent));
  showChoice();

  // Google Analytics loads only after explicit opt-in. Enquiry content is never sent.
  const ga4Id = 'G-1JRZ8TH5SY';
  function ensureAnalytics() {
    if (window.DFGetAnalyticsConsent() !== 'accepted') return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
    if (!window.__dfGa4Configured) {
      window.gtag('js', new Date());
      window.gtag('config', ga4Id, {send_page_view:false});
      window.gtag('event','page_view',{
        page_path:location.pathname,
        page_location:location.origin + location.pathname,
        page_title:document.title
      });
      window.__dfGa4Configured = true;
    }
    if (!document.querySelector('script[data-df-ga4]')) {
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ga4Id);
      script.dataset.dfGa4 = '1';
      document.head.append(script);
    }
  }

  window.DFTrackEvent = (name, parameters = {}) => {
    if (window.DFGetAnalyticsConsent() !== 'accepted' || !/^[a-z0-9_]{2,40}$/.test(name)) return false;
    ensureAnalytics();
    const safe = {};
    for (const key of ['method','placement','reason']) {
      if (typeof parameters[key] === 'string') safe[key] = parameters[key].slice(0,40);
    }
    window.gtag('event', name, safe);
    return true;
  };

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    const placement = link.closest('.df-global-nav') ? 'header' :
      link.closest('footer') ? 'footer' :
      link.closest('form') ? 'form' : 'content';
    if (href.toLowerCase().startsWith('mailto:')) {
      window.DFTrackEvent('contact_click', {method:'email',placement});
      return;
    }
    let target;
    try { target = new URL(href, location.href); } catch {}
    if (target && ['wa.me','api.whatsapp.com'].includes(target.hostname.toLowerCase())) {
      window.DFTrackEvent('contact_click', {method:'whatsapp',placement});
      return;
    }
    if (target && target.origin === location.origin &&
        (target.pathname === '/get-started/' || target.pathname === '/get-started')) {
      window.DFTrackEvent('project_cta_click', {placement});
    }
  });

  if (window.DFGetAnalyticsConsent() === 'accepted') ensureAnalytics();

  const bar = find('.mobile-check');
  if (bar && 'IntersectionObserver' in window) {
    const covered = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const e of entries) e.isIntersecting ? covered.add(e.target) : covered.delete(e.target);
      bar.hidden = covered.size > 0;
    }, {rootMargin:'0px 0px 84px'});
    document.querySelectorAll('footer, form, .actions').forEach(node => observer.observe(node));
  }

  const query = find('#tool-filter');
  if (query) {
    const cards = [...document.querySelectorAll('[data-tool]')];
    query.oninput = () => {
      const words = query.value.trim().toLowerCase().split(/\s+/);
      cards.forEach(card => card.hidden = !words.every(w => (card.innerText + ' ' + card.textContent + ' ' + card.dataset.tool).toLowerCase().includes(w)));
      document.querySelectorAll('[data-category]').forEach(group => group.hidden = !group.querySelector('[data-tool]:not([hidden])'));
      const n = cards.filter(c => !c.hidden).length;
      find('#filter-status').textContent = n ? n + ' of ' + cards.length + ' tools' : 'No matches. Try “headers” or “API”.';
    };
    query.oninput();
  }

  document.querySelectorAll('button[data-copy]').forEach(button => {
    button.onclick = async () => {
      const target = document.getElementById(button.dataset.copy);
      const content = target.value || target.textContent;
      if (!content.trim()) return;
      const status = button.nextElementSibling;
      try {
        await navigator.clipboard.writeText(content);
        status.textContent = 'Copied';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(target);
        getSelection().removeAllRanges();
        getSelection().addRange(range);
        status.textContent = 'Select and copy the text manually.';
      }
    };
  });
})();
