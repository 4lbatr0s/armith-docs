---
description: "A checklist to run through before you send real applicants through Armith: keys, IP allowlist, webhooks, retries, outcomes, limits and logging."
---

# Go-live checklist

Work through this list in the sandbox first, then with a live key. Each line links to the page that explains it.

## Keys and access
- ☐ Create a **live** key (`ak_live_…`) in **Dashboard → Integrations → API keys**. Keep it in your server's secrets manager. Never put it in a web page or a mobile app. See [Authentication](/reference/authentication).
- ☐ Use one key per environment, and revoke a key you no longer use.
- ☐ Set the **IP allowlist** (up to 24 CIDRs) to your servers. A call from another address answers `403 ACCOUNT_IP_FORBIDDEN`.
- ☐ Your server mints capture tokens for the browser or app. The browser or app never holds an API key.

## Webhooks
- ☐ Create a webhook with an **HTTPS** URL and store its signing key (shown once). See [Webhooks: get started](/guides/webhooks/get-started).
- ☐ **Verify the signature** on the raw body before you read the event. See [Verify signatures](/guides/webhooks/verify-signatures).
- ☐ Act on `verification.completed`, `verification.failed` and `verification.manual_review_resolved`. The browser redirect is for the applicant, not for your decision.
- ☐ Answer fast with a `2xx`. Armith retries failed deliveries with backoff, so handle the same event twice without a second effect.

## Calls and retries
- ☐ Send an `Idempotency-Key` on every verification `POST`, so a retry does not count twice.
- ☐ On a `5xx` or a `failed` status, retry with backoff and the same key. On `429` (`PLAN_LIMIT_REACHED`), stop and tell your team; the sandbox key never uses quota. See [Limits and quotas](/reference/limits-and-quotas).

## Outcomes
- ☐ Handle every status: `approved`, `pending`, `rejected`, `failed` and `under_review`. See [Status codes](/reference/status-codes) and [Error codes](/reference/error-codes).
- ☐ For image errors, ask the applicant for a new photo. Do not retry the same file. See [Handle results](/guides/rest-api/handle-results).
- ☐ Run every [sandbox scenario](/reference/sandbox-testing) (`approved`, `rejected_blur`, `rejected_tampering`, `rejected_mismatch`, `under_review`) through your whole flow.

## Data and compliance
- ☐ Show your own consent text and information notice before capture. You are usually the data controller. See [Security and compliance](/advanced/security-and-compliance).
- ☐ Decide how long you keep applicant data, and how you answer a deletion request. See [Data rights](/advanced/data-subject-rights).
- ☐ Do not log API keys, tokens or applicant data.
- ☐ Use only features marked Stable or Beta. See [Feature status](/concepts/feature-status).

## Operations
- ☐ Alert on a rising share of `failed` results and on webhook failures.
- ☐ Know who answers at your company when a result is `under_review`: the case waits for a person.
- ☐ Save the support contact. Support is by email, with no uptime guarantee. See [Is Armith right for you?](/concepts/is-armith-right-for-you).
