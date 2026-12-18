# Dominion Fortress website release

19 December 2026 · `rebuild/max-clicks-expansion` → `main` · Review before merging

## What changed

The previous sitemap had **70** URLs. The proposed sitemap has **91**. All original canonical entries remain, with seven audit pages, five local tools, eight new engineering guides and one restored account recovery checklist.

All **57 URLs** in the supplied Discovered – currently not indexed report are present, self-canonical and linked in the proposed release. The current branch of the site was missing `/insights/account-recovery-owner-checklist/`. It now explains official recovery steps for an account owner. The separate `/account-recovery/` service did not exist on main and remains out of the sitemap and primary navigation. The existing joint Supabase and Next.js article remains a production architecture overview. The SQL and Server Action articles address separate tasks.

The homepage distinguishes the free passive review, $149–$299 manual audit, $600–$1,500 sprint and $2,000–$5,000 VAPT. The audit fee is fully credited toward a Fix Sprint within 14 days. The audit delivery range is 48–72 hours after scope and access are agreed. Hardening Kits and DF Assurance Monitoring are waitlist offers. No payment or automatic booking occurs.

Static HTML carries navigation, pricing, contact options, canonical URLs, preview metadata and structured data. Search and interactive checks enhance the static pages. The intake selects the requested offer and can prepare an email draft on failure. First-party campaign attribution, page and CTA events operate with analytics consent. Supabase must be available to receive form submissions and events. No advertising, external outreach, CRM integration or synthetic visits are enabled.

## Verification

| Check | Result on the proposed files |
| --- | --- |
| Local HTTP crawl | 91 of 91 sitemap routes returned 200. All 57 supplied paths passed. |
| Discovery from the homepage | 91 reachable by static links, maximum two hops. Zero orphans. |
| Internal destinations | Zero broken page, fragment, script, stylesheet or social-image paths. All 12 distinct local resources in the HTTP check loaded. |
| Metadata | 107 distinct titles at most 60 characters and 107 distinct descriptions at most 155 characters. One H1 on every route. |
| JSON-LD | 107 parsed blocks. All 65 schema questions and answers match visible disclosures. |
| Security checks | No hardcoded privileged key matches, raw HTML insertion sinks or syntax errors in shipped JavaScript. Published client keys and existing request routes retained. |
| Protected files | Original CNAME, Google verification file, business verification tag and security disclosure contact preserved. |
| Runtime | No framework, package manifest, build step, country gating or new backend. All 44 store images have dimensions and lazy loading. |
| Browser checks | See the pull request’s preview job for Chromium results on 360px and 1440px viewports, local tools and simulated intake success and failure. |

Run `node scripts/validate-site.mjs` from the repository root for the static checks. The preview job installs Playwright in temporary runner storage and blocks outbound browser requests. Its screenshots cover the homepage, comparison, form and RLS checklist. The runtime workflow now validates committed files instead of writing directly to main. Deployment checks use the new headline and contact details.

Local HTTP status describes a static server. Production DNS, final Pages responses, third-party availability, end-to-end lead delivery, Google indexing and actual sales require post-release confirmation. The checks are not a formal accessibility certification or a security assessment. No real enquiry was sent or meeting booked.

## Later swap

The current public contact is `contact.dominionfortress@gmail.com`, WhatsApp is [global](https://wa.me/447352407926), and the [existing Cal.com event](https://cal.com/dominion-fortress/discovery) is preserved. **No booking placeholders** are linked. `site-config.json` is a reference sheet only.

- **Email** — verify `security@dominion-fortress.com` can receive sales mail before switching. Change all 107 route files listed below, `404.html`, `llms.txt`, `site-config.json` and `.github/workflows/post-deploy-smoke.yml`. Include the intake failure draft in `get-started/index.html`. Preserve the dedicated disclosure contact in `.well-known/security.txt` and `security-testing-policy/index.html`. Update any historic references in `docs/SEO-GROWTH-PLAYBOOK.md` separately.
- **Booking** — change the Cal.com event in all 107 route files, `404.html`, `site-config.json` and `llms.txt`. Check availability in a signed-out browser.
- **WhatsApp** — update all 107 route files, `404.html`, `assets/public-checks.js`, `site-config.json` and `llms.txt`. Match `wa.me` links, readable digits and Organization contactPoint. Keep email and intake available for every audience. There are no regional checks.
- Run the validator after any swap. Every listed path maps directly to the file at that path followed by `index.html`. The root maps to `index.html`. Keep `google92ea7c15924bb70f.html` unchanged.

## After merge

1. Wait for Pages deployment and the public smoke checks. Confirm HTTPS, the expected main heading, canonical destinations, robots and sitemap on the custom domain. Verify the intake with an approved test message, confirm actual receipt and check the booking calendar. Test WhatsApp without sharing confidential material.
2. Resubmit [sitemap.xml](https://dominion-fortress.com/sitemap.xml) in the correct Search Console property. Use URL Inspection and Test Live URL for small daily batches within the available quota. Start with `/`, `/audits/`, `/audits/supabase-security/` and `/audits/lovable-security-audit/`. Next review `/tools/supabase-rls-checklist/`, `/tools/csp-header-generator/` and `/tools/security-headers-grader/`. Check the restored owner guide and pages still in the original 57. Request indexing once per changed priority URL. Avoid repeat submissions.
3. Over 3–6 weeks, compare the Page indexing report, selected canonicals and last crawl dates. Review Queries and the Generative AI report where available. Separate branded terms from buyer searches. Use the supplied September 17–December 16 query list as a baseline, not a total traffic or sales count.
4. Compare non-brand impressions, clicks and CTR with tool completions, form interactions, successful submissions and confirmed qualified conversations. Campaign URLs can use `utm_source`, `utm_medium` and `utm_campaign`. Avoid personal information in campaign labels. A WhatsApp or email click alone is not a sale. Check individual landing pages with high impressions and few enquiries before changing their offer or title.

Google decides whether and when to crawl and index each URL. See [recrawl guidance](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl) and [crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable).

## 21 new or restored pages

**Top-level pages**

- `/audits/`

**audits**

- `/audits/api-web-vapt/`
- `/audits/bolt-security-audit/`
- `/audits/cursor-security-audit/`
- `/audits/lovable-security-audit/`
- `/audits/nextjs-security-audit/`
- `/audits/supabase-security/`

**insights**

- `/insights/account-recovery-owner-checklist/`
- `/insights/ai-app-pre-launch-security/`
- `/insights/nextjs-app-router-security/`
- `/insights/owasp-api-security-top-10/`
- `/insights/supabase-anon-vs-service-role/`
- `/insights/supabase-edge-functions-security/`
- `/insights/supabase-rls-policies/`
- `/insights/supabase-storage-security/`
- `/insights/vendor-security-questionnaire-without-soc-2/`

**tools**

- `/tools/ai-app-launch-checklist/`
- `/tools/api-security-checklist/`
- `/tools/csp-header-generator/`
- `/tools/security-headers-grader/`
- `/tools/supabase-rls-checklist/`

## 70 upgraded canonical pages

**Top-level pages**

- `/`
- `/about/`
- `/ai/`
- `/assurance/`
- `/capital-partners/`
- `/client-experience/`
- `/consulting/`
- `/cybersecurity/`
- `/data/`
- `/development/`
- `/digital-store/`
- `/get-started/`
- `/growth/`
- `/insights/`
- `/intelligence/`
- `/it/`
- `/methodology/`
- `/platform/`
- `/privacy/`
- `/sample-ai-security-audit/`
- `/sample-security-assessment/`
- `/sample-web-api-penetration-test/`
- `/security-testing-policy/`
- `/tools/`

**ai**

- `/ai/ai-agents/`
- `/ai/ai-security/`
- `/ai/llm-rag/`
- `/ai/workflow-automation/`

**consulting**

- `/consulting/automation-consulting/`

**cybersecurity**

- `/cybersecurity/api-security/`
- `/cybersecurity/attack-surface-assessment/`
- `/cybersecurity/cloud-security/`
- `/cybersecurity/penetration-testing/`
- `/cybersecurity/red-team/`
- `/cybersecurity/security-assessment/`
- `/cybersecurity/vulnerability-assessment/`
- `/cybersecurity/web-application-security/`

**data**

- `/data/data-engineering/`
- `/data/machine-learning/`

**development**

- `/development/api-backend/`
- `/development/backend-development/`
- `/development/saas-development/`
- `/development/software-modernization/`
- `/development/web-development/`

**growth**

- `/growth/ai-search-visibility/`
- `/growth/content-strategy/`
- `/growth/technical-seo/`

**industries**

- `/industries/mining/`

**insights**

- `/insights/automation-consulting-discovery-checklist/`
- `/insights/business-software-subscription-buying-checklist/`
- `/insights/cloud-migration-readiness-checklist/`
- `/insights/data-pipeline-reliability-checklist/`
- `/insights/fixed-scope-b2b-saas-mvp-multitenant-architecture/`
- `/insights/international-b2b-seo-service-pages/`
- `/insights/llm-rag-ai-agent-security-audit-checklist/`
- `/insights/penetration-testing-vs-vulnerability-assessment/`
- `/insights/saas-mvp-scope-checklist/`
- `/insights/secure-ai-agents-checklist/`
- `/insights/soc2-hipaa-penetration-testing-cost-scope/`
- `/insights/supabase-rls-nextjs-production-hardening/`
- `/insights/technical-seo-audit-checklist/`

**it**

- `/it/cloud-infrastructure/`
- `/it/devops/`
- `/it/networking-systems/`

**tools**

- `/tools/ai-search-readiness/`
- `/tools/domain-security-scanner/`
- `/tools/email-security-checker/`
- `/tools/security-headers-checker/`
- `/tools/seo-audit/`
- `/tools/website-audit/`

## 16 retained alternate, utility and noindex routes

These retain their prior consolidation or exclusion decisions. The shared results page stays out of search. The separate `404.html` fallback also received the shared contact links.

**Top-level pages**

- `/case-studies/`
- `/df-assurance/`
- `/finance/`
- `/scan/`

**development**

- `/development/api-development/`

**finance**

- `/finance/bookkeeping-reporting/`
- `/finance/financial-modeling/`
- `/finance/fpa-cash-flow/`

**it**

- `/it/devops-automation/`

**solutions**

- `/solutions/ai-automation/`
- `/solutions/attack-surface/`
- `/solutions/cloud-security/`
- `/solutions/saas-development/`
- `/solutions/security-audit/`
- `/solutions/seo-ai-search/`

**tools**

- `/tools/report/`
