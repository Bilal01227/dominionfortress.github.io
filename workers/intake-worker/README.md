# Dominion Fortress intake Worker

A zero-database Cloudflare Worker that accepts the site's four-field enquiry form and sends two transactional messages through the Resend REST API:

1. Internal notification to `contact.dominionfortress@gmail.com`, with the prospect's address in `Reply-To`.
2. Immediate confirmation to the prospect with the selected scope, one-business-day response SLA and authorized-testing policy link.

The Worker stores no lead records, does not log submitted fields and never exposes the Resend key to the browser.

## Deploy

1. Install Wrangler 4.36.0 or newer and authenticate with the Cloudflare account.
2. Copy `wrangler.toml.example` to `wrangler.toml`.
3. Replace the Rate Limiting namespace ID with a unique integer from your account.
4. Replace `RESEND_FROM` with a sender identity verified in Resend. Verify the sending domain and required DNS records in Resend before sending live mail.
5. Set the Resend API key as a Worker secret:

   ```sh
   npx wrangler secret put RESEND_API_KEY
   ```

6. Deploy from this directory:

   ```sh
   npx wrangler deploy
   ```

7. Add a custom domain/route such as `intake.dominion-fortress.com` in Cloudflare, or use the Worker URL during setup. The form endpoint must end in `/submit`.
8. Set `INTAKE_ENDPOINT` in the root `site-config.json` to the HTTPS Worker URL, for example `https://intake.dominion-fortress.com/submit`, and redeploy the static site.

The Worker allows browser requests only from `https://dominion-fortress.com`; it does not enable wildcard CORS. It enforces email, URL, stack, tier and length checks, a honeypot, a five-per-minute per-IP Cloudflare rate-limit binding and an optional server-verified Turnstile token.

## Optional Turnstile

Create a Turnstile widget for `dominion-fortress.com`. Set its public site key in `site-config.json` as `TURNSTILE_SITE_KEY`, and set the matching secret in the Worker:

```sh
npx wrangler secret put TURNSTILE_SECRET
```

The site renders the widget when a public key is configured. When the Worker has a Turnstile secret, the token is mandatory and verified server-side against the expected host/action. Do not set only the browser key and assume that it blocks bots.

## Configuration and operations

- `RESEND_API_KEY`: secret set with Wrangler; never store it in the repository or static site config.
- `RESEND_FROM`: verified Resend sender in `wrangler.toml`.
- `PRIMARY_EMAIL`, `SITE_URL`, `ALLOWED_ORIGIN`: non-secret Worker vars.
- `RATE_LIMITER`: Cloudflare's approximate, per-location rate limiting binding. Add stronger edge/WAF controls if the threat model requires strict global quotas.
- The Worker returns generic errors and no PII in logs. Resend request bodies necessarily contain the email and scope information required to send the messages; review Resend retention and access controls.

## Local smoke check

With Wrangler installed:

```sh
npx wrangler dev
```

Send a JSON POST with `Origin: https://dominion-fortress.com` and fields `workEmail`, `appUrl`, `stack`, `tier`, `scopeNote`, `website_url`, `turnstileToken` and `requestId`. Use synthetic email/domain details; never use real customer data in test submissions.
