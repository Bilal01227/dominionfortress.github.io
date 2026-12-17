# Dominion Fortress — Rebuild Summary

**Repository:** `Bilal01227/dominionfortress.github.io`  
**Target branch:** `main` (PR only; do not merge automatically)  
**Working branch:** `rebuild/b2b-security-focus`  
**Site stack:** Static HTML on the existing GitHub Pages deployment. No framework, package manager, bundler or build step was introduced.

## Executive summary

The public site has been narrowed to **SaaS, API, Supabase and AI-built application security audits** for startup founders, CTOs and SaaS teams. The homepage, primary navigation, security overview, About page, audit hub, three audit landing pages, tools hub and Supabase RLS checklist now align around that niche.

Dominion Fortress remains described as an independent early-stage practice. The site does not claim fabricated customer logos, testimonials, certifications, rankings, review counts, audited client outcomes or security guarantees. Public sample reports remain illustrative. DF Assurance is described as a **prototype / early-access monitoring concept**; fully autonomous production patching is not presented as a live feature.

## Offers published consistently

| Offer | Price | Scope summary |
|---|---:|---|
| Free 10-Min External Surface Check | $0 | Manual review of passive public signals: DNS, TLS, SPF/DMARC, HTTP headers and public exposure signals. |
| AI-Built / Supabase Security Audit | $149–$299 fixed | 48–72 hours; manual RLS/role, Storage, Edge Function, auth/RBAC and frontend-exposure review; prioritized report and walkthrough. Audit fee credited toward a Fix Sprint when agreed. |
| Remediation Fix Sprint | $600–$1,500 fixed | Patch agreed Critical/High findings, re-test and provide a v2 verification report. |
| Web App & API VAPT | $2,000–$5,000 fixed | Authorized OWASP-aligned testing, authentication/RBAC and business logic, relevant cloud posture, executive and developer findings, and one re-test. |
| Hardening Kits & Continuous Monitoring | Coming soon / Waitlist | No checkout or dead purchase button. |

Final scope, authorization, exclusions, access, test windows, timeline and fee are agreed in writing before work begins.

## Created and modified files

**Compared with `main`:**
- **8 created files**
- **97 modified files**
- **0 deleted files**
- **105 total changed paths** including this summary file. The branch currently contains five commits: one consolidated rebuild commit plus four follow-up QA corrections.

Created pages and reference files:
- `account-recovery/index.html` — retained legacy URL with `noindex, follow` retirement notice.
- `audits/index.html`
- `audits/supabase-security/index.html`
- `audits/ai-built-apps/index.html`
- `audits/api-web-vapt/index.html`
- `tools/supabase-rls-checklist/index.html` — client-side interactive checklist, live checked count, progress indicator and copyable summary.
- `site-config.json` — human-readable reference sheet only; it is not loaded by runtime JavaScript.
- `REBUILD_SUMMARY.md` — this handover.

The 97 modified files include the homepage and global experience script, About, Cybersecurity, Tools, Methodology, Insights index, intake and trust pages, sample reports, existing tools, noindex metadata on off-niche routes, `sitemap.xml`, `robots.txt`, `llms.txt`, validation scripts and GitHub Actions workflows.

## Search architecture and route inventory

- Sitemap before rebuild: **70 URLs**.
- Sitemap after rebuild: **27 canonical, indexable URLs**.
- Retained HTML routes marked `noindex, follow`: **65**.
- The sitemap excludes all noindex routes, the account-recovery retirement URL, the legacy service sprawl and the shareable report route.
- The canonical convention remains `https://dominion-fortress.com/<path>/` with trailing slashes.
- `/cybersecurity/` remains an indexable 200-intent security overview with its own canonical and links to the new audit pages.
- The actual sample-report URL retained in navigation is `/sample-security-assessment/`; there was no existing `/sample-report/` route to replace it with.
- Existing Insights and Methodology URLs are retained. The Insights index is focused on the real security-related articles.

### Retained noindex URLs

Every URL below is retained in the repository and should continue to serve a page with `noindex, follow`. Recommended next action: keep the URL live for continuity and review traffic/backlinks before deciding whether to consolidate or add a per-path 301. No route was hard-deleted.

- https://dominion-fortress.com/account-recovery/
- https://dominion-fortress.com/ai/ai-agents/
- https://dominion-fortress.com/ai/ai-security/
- https://dominion-fortress.com/ai/
- https://dominion-fortress.com/ai/llm-rag/
- https://dominion-fortress.com/ai/workflow-automation/
- https://dominion-fortress.com/capital-partners/
- https://dominion-fortress.com/case-studies/
- https://dominion-fortress.com/consulting/automation-consulting/
- https://dominion-fortress.com/consulting/
- https://dominion-fortress.com/cybersecurity/api-security/
- https://dominion-fortress.com/cybersecurity/attack-surface-assessment/
- https://dominion-fortress.com/cybersecurity/cloud-security/
- https://dominion-fortress.com/cybersecurity/penetration-testing/
- https://dominion-fortress.com/cybersecurity/red-team/
- https://dominion-fortress.com/cybersecurity/security-assessment/
- https://dominion-fortress.com/cybersecurity/vulnerability-assessment/
- https://dominion-fortress.com/cybersecurity/web-application-security/
- https://dominion-fortress.com/data/data-engineering/
- https://dominion-fortress.com/data/
- https://dominion-fortress.com/data/machine-learning/
- https://dominion-fortress.com/development/api-backend/
- https://dominion-fortress.com/development/api-development/
- https://dominion-fortress.com/development/backend-development/
- https://dominion-fortress.com/development/
- https://dominion-fortress.com/development/saas-development/
- https://dominion-fortress.com/development/software-modernization/
- https://dominion-fortress.com/development/web-development/
- https://dominion-fortress.com/df-assurance/
- https://dominion-fortress.com/digital-store/
- https://dominion-fortress.com/finance/bookkeeping-reporting/
- https://dominion-fortress.com/finance/financial-modeling/
- https://dominion-fortress.com/finance/fpa-cash-flow/
- https://dominion-fortress.com/finance/
- https://dominion-fortress.com/growth/ai-search-visibility/
- https://dominion-fortress.com/growth/content-strategy/
- https://dominion-fortress.com/growth/
- https://dominion-fortress.com/growth/technical-seo/
- https://dominion-fortress.com/industries/mining/
- https://dominion-fortress.com/insights/automation-consulting-discovery-checklist/
- https://dominion-fortress.com/insights/business-software-subscription-buying-checklist/
- https://dominion-fortress.com/insights/cloud-migration-readiness-checklist/
- https://dominion-fortress.com/insights/data-pipeline-reliability-checklist/
- https://dominion-fortress.com/insights/fixed-scope-b2b-saas-mvp-multitenant-architecture/
- https://dominion-fortress.com/insights/international-b2b-seo-service-pages/
- https://dominion-fortress.com/insights/saas-mvp-scope-checklist/
- https://dominion-fortress.com/insights/technical-seo-audit-checklist/
- https://dominion-fortress.com/intelligence/
- https://dominion-fortress.com/it/cloud-infrastructure/
- https://dominion-fortress.com/it/devops-automation/
- https://dominion-fortress.com/it/devops/
- https://dominion-fortress.com/it/
- https://dominion-fortress.com/it/networking-systems/
- https://dominion-fortress.com/platform/
- https://dominion-fortress.com/scan/
- https://dominion-fortress.com/solutions/ai-automation/
- https://dominion-fortress.com/solutions/attack-surface/
- https://dominion-fortress.com/solutions/cloud-security/
- https://dominion-fortress.com/solutions/saas-development/
- https://dominion-fortress.com/solutions/security-audit/
- https://dominion-fortress.com/solutions/seo-ai-search/
- https://dominion-fortress.com/tools/ai-search-readiness/
- https://dominion-fortress.com/tools/report/
- https://dominion-fortress.com/tools/seo-audit/
- https://dominion-fortress.com/tools/website-audit/

## Technical and security implementation

- Global navigation is six links plus the **Get Free Check** CTA: Audits, Free Tools, Sample Report, Insights, Methodology and About.
- The primary CTA links to the existing Domain Security Scanner.
- The homepage includes direct routes to the audit hub, the real sample report and the Supabase RLS checklist.
- The RLS checklist is 100% client-side: checkbox state and copy summary stay in the browser.
- Existing Supabase Edge Function endpoints were retained. No live function was changed.
- The public domain scanner performs public DNS lookups and a bounded HTTP(S) request to the entered domain. It does not exploit vulnerabilities. The separate free 10-minute manual review is limited to passive public signals. Do not describe the automated HTTP request as purely passive.
- Tool result areas expose both next steps: **Request Free 10-Min Manual Review** and **Book 48-Hr Audit ($149–$299)**.
- Existing dynamic tool output uses escaping helpers for user/API-provided strings before inserting result markup; no unescaped user-controlled output sink was identified in the reviewed tool pages.
- `site-config.json` contains the current domain contact references, the existing verified-in-repository Cal.com URL, offer ladder and a Turnstile site-key placeholder.
- `CNAME` was not changed. No `package.json`, `_headers`, `_redirects`, framework, bundler or Supabase migration was added.
- No Supabase table, RLS policy, Edge Function, project setting or production data was modified.

## Contact, booking and form configuration

- Security/audit contact: `security@dominion-fortress.com`
- General contact: `hello@dominion-fortress.com`
- Internal DMARC reference only: `dmarc@dominion-fortress.com`
- Booking URL retained from the existing repository: `https://cal.com/dominion-fortress/discovery`
- No booking placeholder was introduced.

**Before merging:**
1. Confirm `security@dominion-fortress.com` and `hello@dominion-fortress.com` are provisioned, monitored and deliverable.
2. Confirm the retained Cal.com URL still opens the intended booking flow.
3. The Turnstile placeholder in `site-config.json` is not active. To enable it, populate `turnstileSiteKey`, render the widget on the intake form, and implement server-side token verification in the lead-capture service before treating the form as protected by Turnstile. No live Edge Function was changed in this rebuild.

## Cloudflare and redirects

No Cloudflare headers, SSL, DNS or redirect configuration was changed, and no redirect file was added to the repository. The current recommendation is **not** to add blanket redirects: all legacy routes are retained with `noindex, follow`, and `/cybersecurity/` remains a live canonical overview.

For a later retirement decision only, consider exact per-path Cloudflare 301 rules after checking Search Console clicks, backlinks and referral traffic:
- `/account-recovery/` → `/audits/` only if the legacy consumer service is permanently retired and a redirect is judged more useful than the present retirement notice.
- `/digital-store/` → `/tools/` only if the old store is permanently retired and its backlinks are relevant to the tool hub.
- Any other retired service URL should map individually to the closest relevant destination; do not use a broad wildcard redirect that sends unrelated paths to the audit hub.

These are recommendations for later review, **not active rules**.

## Verification performed in this rebuild

| Check | Result |
|---|---|
| Sitemap URL count | 27 (from 70 before rebuild) |
| Noindex HTML route inventory | 65 retained routes listed above |
| Indexable page title/description lengths | 27 pages checked; titles ≤60 characters and descriptions ≤155 characters |
| Heading check | 27 indexable pages checked; one H1 each |
| Canonicals | 27 indexable pages checked; self-canonical, trailing slash |
| JSON-LD syntax | All structured-data blocks on the 27 indexable pages parsed successfully |
| Inline JavaScript syntax | Inline scripts on all 27 indexable pages parsed successfully; shared `df-experience.js` and `sales-machine.js` parsed successfully |
| Root-relative internal links | All `href` and `src` paths on the 27 indexable pages checked against the repository tree; no broken paths found |
| Legacy contact/messaging source scan | Previously identified legacy link files, global scripts, intake, privacy and documentation were rechecked; no legacy messaging URLs or retired contact references were found in those checked files |
| Private credentials | No new private credential was added. The existing public Supabase publishable client key remains in the intake form to preserve its current public client integration; it is not a service-role key. |
| Existing infrastructure | `CNAME` unchanged; Supabase production read-only; no SQL migrations or Edge Function deployments |

The pull-request GitHub Actions run completed successfully on December 17, 2026. The `Site quality checks` workflow passed after QA corrections. It confirmed 27 indexable URLs, 65 noindex HTML routes, valid JSON-LD and no broken root-relative internal paths. The branch is not deployed, so deployed HTTP 200 checks remain reserved for the post-deployment smoke workflow. Do not interpret repository file existence as proof that the deployed site has already served the new routes.

## After the pull request is merged

1. Verify both domain mailboxes and the existing Cal.com booking flow.
2. Decide whether to activate Turnstile and complete the server-side verification work before enabling it.
3. Submit the updated `https://dominion-fortress.com/sitemap.xml` in Google Search Console.
4. Request indexing for:
   - `/`
   - `/audits/`
   - `/audits/supabase-security/`
   - `/audits/ai-built-apps/`
   - `/audits/api-web-vapt/`
   - `/tools/supabase-rls-checklist/`
5. Monitor indexing and query performance for the new audit pages, then decide whether any remaining legacy noindex route needs a specific redirect.

**PR policy:** Keep the pull request open for review. Do not merge automatically.
