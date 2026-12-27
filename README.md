# Dominion Fortress

Independent B2B security engineering for authorized penetration testing, web/API security, cloud security, AI/LLM testing and multi-tenant SaaS hardening.

Website: https://dominion-fortress.com/
Contact: contact.dominionfortress@gmail.com
WhatsApp: https://wa.me/447352407926

## Intake Worker deployment

The zero-database Cloudflare Worker is in `workers/intake-worker/`.

1. Copy `wrangler.toml.example` to `wrangler.toml`.
2. Replace the sample Rate Limiting namespace ID with a unique namespace ID from your Cloudflare account.
3. Replace `RESEND_FROM` with a sender identity verified by Resend.
4. Store the Resend API token as a Worker secret; never commit it:

   ```sh
   npx wrangler secret put RESEND_API_KEY
   ```

5. Deploy from the Worker directory with `npx wrangler deploy`.
6. Attach a Worker custom domain or route, such as `intake.dominion-fortress.com`.
7. Optionally create a Turnstile widget for the production domain and store its secret using `npx wrangler secret put TURNSTILE_SECRET`. Configure the matching public site key in `site-config.json`.
8. After testing both notification and confirmation email delivery, set `INTAKE_ENDPOINT` in `site-config.json` (or as the build environment variable) to the deployed HTTPS `/submit` endpoint and redeploy the static site.

Until an endpoint is configured and reachable, the form reports that the enquiry has not been received and offers prepared email/WhatsApp fallbacks. The Worker does not use a database or log prospect fields.

## IndexNow setup

IndexNow notification is disabled safely until a key is configured.

1. Create a 32-character hexadecimal IndexNow key.
2. Add it to the repository Actions variable `INDEXNOW_KEY` or the repository secret with that name.
3. Add a plain-text file at the published site root. Name the file using the exact key value followed by `.txt`; its only contents must be that same key value.
4. Commit and push the verification file to `main`. The deploy workflow checks the key and file match before notifying IndexNow.

When the variable/secret is absent, the workflow exits successfully without sending a request. Do not commit a key value into workflow source or the IndexNow submission script.

## Security and methodology

- Active testing requires written authorization and agreed rules of engagement.
- Public tools are automated public-signal checks, not manual penetration tests.
- OWASP, PTES and NIST publications are references for technical scoping and risk context; they are not certifications or attestations held by Dominion Fortress.
- The two public sample reports are illustrative and fictional.
