# Dominion Fortress SEO changelog

This file records dated, reproducible Search Console baselines and source changes. Search Console dates are Pacific Time; complete windows exclude the most recent approximately three days. Query rows can omit anonymized/low-volume queries, so visible query totals are not treated as full-site totals.

## 2026-12-26 — weekly gated review

- **Mode:** A — indexing and architecture unblock. Tier-1 full-set coverage is not yet known; this run inspected 10 rotating Tier-1 URLs.
- **Current 28 days:** 2026-11-26 to 2026-12-23 — 4 clicks, 103 impressions, 3.88% CTR, impression-weighted average position 9.36.
- **Previous 28 days:** 2026-10-29 to 2026-11-25 — 3 clicks, 90 impressions, 3.33% CTR, impression-weighted average position 3.64.
- **Three-month page leaders (2026-09-24 to 2026-12-23):** homepage 12 clicks / 279 impressions / 4.30% CTR / position 5.8; cybersecurity hub 18 impressions; digital store 16; AI hub 7; development hub 7. These are page-level rows, not query-intent proof.
- **Branded vs non-branded:** Google's `brandedClassification` dimension returned no rows. All 16 visible current query rows were brand/brand-adjacent or misspellings (50 visible impressions). No priority non-branded query theme appeared in visible query rows. Do not interpret this as proof that anonymized queries are all branded.
- **Priority non-branded baseline:** 0 confirmed visible clicks and impressions; average position unavailable. Continue regex classification for dominion/fortress and misspellings when query rows are available.
- **Generative AI search scope:** 0 clicks / 12 impressions (5 page rows); this is a separate feature subset, not additive to organic totals. Share of total organic: 0% clicks and approximately 11.65% impressions.
- **Country context, three months:** Pakistan 7 clicks / 168 impressions; US 4 / 68; UK 0 / 4; Canada 0 / 2; UAE no rows returned. Pakistan is not a customer-acquisition target; review whether its visibility reflects brand/navigation demand rather than target-market demand.
- **Tier-1 inspection sample:** 10 inspected; 5 indexed (homepage, about, cybersecurity hub, AI security, AI agents); 5 discovered-not-indexed (penetration testing, web application security, cloud security, vulnerability assessment, get-started). Indexed pages had successful fetches, sitemap inclusion and matching user/Google canonicals. Discovered pages had no last-crawl time.
- **Open PRs:** #25, #30, #31, #32. #31 is mergeable; #32 is stacked on #31 and non-mergeable; #25 is a separate non-mergeable rebuild; #30 is metadata-only. A review comment was added to #31 requesting preservation of staged Tier-2 service page source as noindex/out-of-sitemap rather than deleting it. No merge/deploy approval.
- **Next check:** inspect the remaining rotating Tier-1 URLs; recheck discovered-page crawl status; reconcile PR #31's Tier-2 route treatment before merge; measure non-branded queries and target-market traffic separately.
- **Guardrails:** no paid OpenSEO credits, paid keyword data, rank tracking, test leads, messages, merge or production deployment.

