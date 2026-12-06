---
description: "Changes that affect people who use the Armith API, the dashboard or the hosted pages, newest first."
---

# Changelog

Changes that affect people who use the Armith API, the dashboard or the hosted pages. The API version is in `public/openapi.yaml` (now 1.2.0). Dates are UTC.

## 2026-12-06

- **Changed** The dashboard and the hosted capture pages are at `https://armith-app.mountain42.dev` (they were at `armith.onrender.com`, which is shut down). Hosted links you create now use this host.
- **Changed** The sandbox host in all examples is now `https://armith.mountain42.dev` (it was `armith-backend-live.onrender.com`, which is being shut down). Replace the host in your calls. Keys and routes are the same.
- **Changed** The public API reference and `openapi.yaml` now describe only the API you call with an API key or a capture token (16 operations). The dashboard's own API (`/admin/*`, `/config`, webhook and API-key management, and the ops routes) is not part of the public API and is no longer listed. Those routes did not change.
- **Changed** Video Ident and KYB are below Beta, so their routes are not in the public spec. See Feature status.
- **Removed** The shared production host `api.armith.com` from the docs: it does not exist yet. You get your own host when your account goes live.
- **Added** One reference page for each of the 16 endpoints, with an example request in curl, JavaScript and Python and example responses.
- **Added** "Copy as curl" in the request tester. The tester sends no cookies and runs only against the sandbox.

## 2026-11-17

- **Fixed** Hosted capture with a **sandbox** key could not finish: the page cannot send `sandboxScenario`, so the first ID check answered `400 SANDBOX_SCENARIO_REQUIRED`. A sandbox capture session now defaults to `approved`. API-key calls still must name their scenario.
- **Fixed** Hosted web links created through `POST /kyc/profiles` or `/kyc/hosted-sessions` showed "invalid link" (the page expected a profile id the token does not carry yet).
- **Changed** Deleting a personal account in the sign-in provider used to delete only the account row and leave live API keys, webhooks and applicant data behind with no owner record. It now closes the account like an organisation does (keys revoked, webhooks off, applicant data kept for retention) and erases the operator's own email and name.
- **Fixed** An invalid request body on `POST /kyc/id-check`, `/kyc/selfie-check`, `/kyc/profiles`, `/kyc/hosted-sessions` and `/kyc/sessions/complete` answered `500 INTERNAL_ERROR` instead of `400` with the list of invalid fields (a library upgrade renamed a field the validator read). It now answers `400` with `details`.
- **Fixed** A malformed id in an admin URL (for example in `DELETE /admin/api-keys/{id}`) answered `500`. It now answers `400 INVALID_ID`.
- **Fixed** Calls to the admin, config and KYB admin APIs with no credentials were redirected (`302`) to the home page. They now answer `401` JSON.
- **Fixed** The video desk "claim" call (`POST /admin/videocall/{id}/claim`) answered `500` for everyone since a database library upgrade. Video Ident is still on hold.
- **Fixed** `DELETE /admin/verifications/{profileId}` deleted a case that was on legal hold. It now answers `409 LEGAL_HOLD` and keeps the case, like the data-subject erase and the retention jobs already did.
- **Fixed** Hosted capture on the web (`/w/start`) showed "invalid link" for every session created with `POST /kyc/profiles` or `POST /kyc/hosted-sessions`, because the page expected a profile id that those calls do not return yet. The page now accepts both token types. If you saw this error on a fresh link, create a new session after updating.
- **Added** Public benchmark of face matching on the LFW test list, with its limits: see [Threshold tuning](/advanced/threshold-tuning).
- **Added** 21 more admin routes in the OpenAPI spec (audit, usage, regulation profiles, re-verification, workflow revisions, manual review, webhook retry, data-subject export).
- **Added** Monthly usage report: Dashboard > Cases > "Usage CSV", or `GET /admin/account/usage/export.csv?months=12` (admin role). One row per month with the number of cases per status.
- **Added** German and French on the hosted applicant pages (machine translation, native review is pending). The language menu lists them. Missing text falls back to English.
- **Added** Guide: [Getting CSCA certificates](/advanced/csca-sources) and an import script that checks certificates before you load them.

## 2026-11-16

- **Added** API key scopes: `kyc:read` and `kyc:write`. A key with no scope keeps full access, so existing keys do not change. Set scopes when you create a key, or use "Make read-only" in the dashboard.
- **Added** One webhook delivery log under Integrations.
- **Added** Saved case filters are kept per user and organisation. They never store search text.
- **Changed** Stricter security headers on the API (CSP, HSTS, Referrer-Policy, Permissions-Policy, no-store by default).
- **Changed** The biometrics service accepts the previous and the new token during a token rotation, so a rotation needs no downtime.
- **Added** Android test app: reading the chip of an ID card by NFC (preview, not yet tested on a real card).

## 2026-11-14 to 2026-11-15

- **Added** Policy rules: readable conditions that can hold a case for review or reject it. Rules can only tighten an outcome, never approve.
- **Added** Tamper-evident audit chain, per-case audit pack and four-eyes approval.
- **Added** Compliance role (read-only audit access).
- **Added** Sandbox test people for EU countries; Node and Python SDKs; `@armith/web` helper for hosted capture.
- **Added** Video Ident modes: human, AI, or AI then human, with legal minimums per country.
- **Added** Sovereign mode: read the ID card from its machine-readable zone with no third-party AI.
- **Added** On-device capture guidance in eight languages (EN, TR, DE, FR, ES, IT, NL, PL).
- **Changed** New dashboard design ("Ink & Paper") for all pages, including hosted capture.
- **Changed** Personal data is encrypted at rest with envelope encryption.
- **Fixed** Selfie camera crash on some Android devices.
- **Fixed** `/admin/webhooks` crash for organisation sessions.
