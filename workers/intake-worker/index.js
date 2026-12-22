const ALLOWED_ORIGIN = "https://dominion-fortress.com";
const SITE_URL = "https://dominion-fortress.com";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STACKS = new Set([
  "Web/API",
  "Cloud",
  "AI/LLM/Agent",
  "Next.js + Supabase",
  "Lovable / Bolt / Cursor / Replit",
  "Not sure"
]);
const TIERS = new Set([
  "Tier 1: Pre-Launch Review",
  "Tier 2: Web/API Pentest",
  "Tier 3: Full AI-SaaS Audit",
  "Tier 4: Retainer",
  "General Scoping"
]);
const MAX_BODY_BYTES = 8192;
const RATE_LIMIT = 5;
const RATE_WINDOW_SECONDS = 60;

function json(data, status, origin, remaining) {
  const headers = new Headers({
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "vary": "Origin",
    "ratelimit-policy": RATE_LIMIT + ";w=" + RATE_WINDOW_SECONDS,
    "ratelimit-limit": String(RATE_LIMIT),
    "ratelimit-window": String(RATE_WINDOW_SECONDS)
  });
  if (Number.isInteger(remaining)) headers.set("ratelimit-remaining", String(Math.max(0, remaining)));
  if (origin === ALLOWED_ORIGIN) {
    headers.set("access-control-allow-origin", ALLOWED_ORIGIN);
    headers.set("access-control-allow-methods", "POST, OPTIONS");
    headers.set("access-control-allow-headers", "Content-Type, Idempotency-Key");
    headers.set("access-control-max-age", "600");
  }
  if (status === 429) headers.set("retry-after", String(RATE_WINDOW_SECONDS));
  return new Response(status === 204 ? null : JSON.stringify(data), { status, headers });
}

function clean(value, max) {
  return typeof value === "string"
    ? value.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0, max)
    : "";
}
function escapeHtml(value) {
  return value.replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}
function validUrl(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) &&
      !!url.hostname && !url.username && !url.password &&
      !["localhost", "127.0.0.1", "0.0.0.0", "::1"].includes(url.hostname);
  } catch {
    return false;
  }
}
async function verifyTurnstile(token, request, env) {
  if (!env.TURNSTILE_SECRET) return true;
  if (!token || token.length > 2048) return false;
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      secret: env.TURNSTILE_SECRET,
      response: token,
      remoteip: request.headers.get("CF-Connecting-IP") || undefined,
      idempotency_key: crypto.randomUUID()
    })
  });
  if (!response.ok) return false;
  const data = await response.json();
  return data.success === true &&
    (!data.hostname || data.hostname === "dominion-fortress.com") &&
    (!data.action || data.action === "intake");
}
async function sendResend(env, payload, idempotencyKey) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "authorization": "Bearer " + env.RESEND_API_KEY,
      "content-type": "application/json",
      "idempotency-key": idempotencyKey,
      "user-agent": "Dominion-Fortress-Intake-Worker/1.0"
    },
    body: JSON.stringify(payload)
  });
  return response.ok;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (origin !== ALLOWED_ORIGIN) return json({ ok: false, error: "Origin not allowed." }, 403, "");
    const url = new URL(request.url);
    if (url.pathname !== "/submit") return json({ ok: false, error: "Not found." }, 404, origin);
    if (request.method === "OPTIONS") return json({ ok: true }, 204, origin, RATE_LIMIT);
    if (request.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405, origin);
    if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
      return json({ ok: false, error: "Expected application/json." }, 415, origin);
    }
    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > MAX_BODY_BYTES) return json({ ok: false, error: "Request too large." }, 413, origin);
    let raw;
    try { raw = await request.text(); } catch { return json({ ok: false, error: "Invalid request." }, 400, origin); }
    if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
      return json({ ok: false, error: "Request too large." }, 413, origin);
    }
    let body;
    try { body = JSON.parse(raw); } catch { return json({ ok: false, error: "Invalid request." }, 400, origin); }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return json({ ok: false, error: "Invalid request." }, 400, origin);
    }
    if (clean(body.website_url, 200) || clean(body.company_website, 200)) {
      return json({ ok: true, received: true }, 202, origin, RATE_LIMIT);
    }

    let remaining = RATE_LIMIT;
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    if (env.RATE_LIMITER?.limit) {
      try {
        const limit = await env.RATE_LIMITER.limit({ key: ip });
        if (!limit.success) return json({ ok: false, error: "Please try again in a minute." }, 429, origin, 0);
        remaining = RATE_LIMIT - 1;
      } catch {
        return json({ ok: false, error: "Intake is temporarily unavailable." }, 503, origin);
      }
    }

    const workEmail = clean(body.workEmail, 254).toLowerCase();
    const appUrl = clean(body.appUrl, 2048);
    const stack = clean(body.stack, 80);
    const tier = clean(body.tier, 80);
    const note = clean(body.scopeNote, 1200);
    const token = clean(body.turnstileToken, 2048);
    const rawRequestId = clean(body.requestId, 100);
    const requestId = /^[a-zA-Z0-9_-]{8,100}$/.test(rawRequestId) ? rawRequestId : crypto.randomUUID();

    if (!EMAIL_RE.test(workEmail)) return json({ ok: false, error: "Enter a valid work email." }, 400, origin, remaining);
    if (!validUrl(appUrl)) return json({ ok: false, error: "Enter a valid http or https application/domain URL." }, 400, origin, remaining);
    if (!STACKS.has(stack)) return json({ ok: false, error: "Choose a supported technology stack." }, 400, origin, remaining);
    if (!TIERS.has(tier)) return json({ ok: false, error: "Choose an engagement scope." }, 400, origin, remaining);

    try {
      if (!await verifyTurnstile(token, request, env)) {
        return json({ ok: false, error: "Bot verification failed. Refresh the check and try again." }, 403, origin, remaining);
      }
    } catch {
      return json({ ok: false, error: "Bot verification is temporarily unavailable." }, 503, origin, remaining);
    }
    if (!env.RESEND_API_KEY || !env.RESEND_FROM || !env.PRIMARY_EMAIL) {
      return json({ ok: false, error: "Email delivery is not configured yet." }, 503, origin, remaining);
    }

    const internalText = [
      "New Dominion Fortress security enquiry", "",
      "Work email: " + workEmail,
      "Application/domain: " + appUrl,
      "Stack: " + stack,
      "Requested scope: " + tier,
      "Scope note: " + (note || "Not supplied"), "",
      "Reply within one business day.",
      "Authorized testing policy: " + SITE_URL + "/security-testing-policy/",
      "Request reference: " + requestId
    ].join("\n");
    const email = escapeHtml(workEmail);
    const safeUrl = escapeHtml(appUrl);
    const safeStack = escapeHtml(stack);
    const safeTier = escapeHtml(tier);
    const safeNote = escapeHtml(note || "Not supplied").replace(/\n/g, "<br>");
    const reference = escapeHtml(requestId);
    try {
      const internalSent = await sendResend(env, {
        from: env.RESEND_FROM,
        to: [env.PRIMARY_EMAIL],
        reply_to: [workEmail],
        subject: "New security enquiry — " + tier,
        text: internalText,
        html: "<h2>New security enquiry</h2><p><strong>Work email:</strong> " + email +
          "</p><p><strong>Application/domain:</strong> " + safeUrl +
          "</p><p><strong>Stack:</strong> " + safeStack +
          "</p><p><strong>Requested scope:</strong> " + safeTier +
          "</p><p><strong>Scope note:</strong><br>" + safeNote +
          "</p><p>Reply within one business day.</p><p><a href=\"" + SITE_URL +
          "/security-testing-policy/\">Authorized testing policy</a></p><p>Reference: " + reference + "</p>"
      }, requestId + "-internal");
      if (!internalSent) return json({ ok: false, error: "Email delivery failed. Use a direct contact option." }, 502, origin, remaining);

      const confirmation = [
        "Thank you for contacting Dominion Fortress.",
        "We received your enquiry and reply within one business day.", "",
        "Application/domain: " + appUrl,
        "Stack: " + stack,
        "Requested scope: " + tier,
        "Scope note: " + (note || "Not supplied"), "",
        "Do not send passwords, private keys or customer records.",
        "Active testing requires written authorization and agreed rules of engagement.",
        "Policy: " + SITE_URL + "/security-testing-policy/",
        "Reference: " + requestId
      ].join("\n");
      const prospectSent = await sendResend(env, {
        from: env.RESEND_FROM,
        to: [workEmail],
        subject: "Enquiry received — Dominion Fortress",
        text: confirmation,
        html: "<p>Thank you for contacting Dominion Fortress. <strong>We received your enquiry and reply within one business day.</strong></p>" +
          "<p><strong>Application/domain:</strong> " + safeUrl +
          "</p><p><strong>Stack:</strong> " + safeStack +
          "</p><p><strong>Requested scope:</strong> " + safeTier +
          "</p><p><strong>Scope note:</strong><br>" + safeNote +
          "</p><p>Do not email passwords, private keys or production customer data. Active testing requires written authorization and agreed rules of engagement.</p>" +
          "<p><a href=\"" + SITE_URL + "/security-testing-policy/\">Read the authorized testing policy</a></p><p>Reference: " + reference + "</p>"
      }, requestId + "-confirmation");
      if (!prospectSent) return json({ ok: false, error: "Confirmation email could not be sent. Use a direct contact option." }, 502, origin, remaining);
      return json({
        ok: true,
        received: true,
        message: "Received — we reply within 1 business day.",
        requestId
      }, 200, origin, remaining);
    } catch {
      return json({ ok: false, error: "Email delivery is temporarily unavailable." }, 502, origin, remaining);
    }
  }
};
