---
outline: deep
description: "The endpoints you call with an API key or a capture token, how each one authenticates, and a request tester."
---

# REST API Reference

The endpoints you call with an API key or a capture token, how each one authenticates, and a request tester.

<div class="armith-api-hero">
  <div>
    <p class="armith-api-hero-title">Base URLs</p>
    <code>Sandbox: https://armith-backend-live.onrender.com</code><br />
    <span style="font-size: 0.8rem">Production: your own host, given when your account goes live.</span>
  </div>
  <div>
    <p class="armith-api-hero-title">Spec</p>
    <a href="/openapi.yaml">OpenAPI YAML</a>
  </div>
</div>

## Endpoint index

<div class="armith-api-grid">
  <a class="armith-api-card" href="#health">
    <span class="armith-api-card-title">Health</span>
    <span class="armith-api-card-desc">Is the service up.</span>
  </a>
  <a class="armith-api-card" href="#kyc-operations">
    <span class="armith-api-card-title">KYC operations</span>
    <span class="armith-api-card-desc">Upload, verify ID, selfie and eID chip, check status, secure download.</span>
  </a>
  <a class="armith-api-card" href="#integrator-api">
    <span class="armith-api-card-title">Integrator API</span>
    <span class="armith-api-card-desc">Hosted profiles, capture sessions, consent, result codes. API key only.</span>
  </a>
</div>

This page lists the API you call with an API key or a capture token. The dashboard has its own sign-in API, which is not part of the public API: a few guides show a call to it for a signed-in team member (with a short-lived session token). Those calls are not available with an API key and can change without notice. Video Ident and KYB are not in the public API yet: see [Feature status](/concepts/feature-status).

Each endpoint has its own page with an example request in curl, JavaScript and Python, and example responses. Find them in the menu under **API: Health**, **API: KYC** and **API: Integrator**. They are generated from the OpenAPI file.

## Authentication modes

| Mode | Header | Used for |
|------|--------|----------|
| **None** | — | `/health`, `/kyc/countries` |
| **API key** | `x-api-key: ak_live_…` (`ak_test_…` in the sandbox) | `/kyc/*` and the Integrator API, from your server |
| **Capture token** | `X-Verification-Session: <token>` | `/kyc/*` for capture pages and mobile apps. Your server mints it. |

Optional on KYC writes: `Idempotency-Key: <unique>` (24h deduplication).

## Health

### <span class="armith-method armith-method-get">GET</span> `/health`
Liveness probe. Returns `200` when the service is up. No authentication.

## KYC operations

### <span class="armith-method armith-method-post">POST</span> `/kyc/upload-url`
Presigned upload URL for `id-front`, `id-back`, or `selfie`.

### <span class="armith-method armith-method-post">POST</span> `/kyc/secure-download-url`
Short-lived download URL for tenant-owned storage keys.

### <span class="armith-method armith-method-post">POST</span> `/kyc/id-check`
ID extraction + validation. Preflight blur/adversarial gates. Optional `integrationExternalRef`, `integrationMetadata`, `async`, `sandboxScenario`.

### <span class="armith-method armith-method-post">POST</span> `/kyc/selfie-check`
Face match + liveness checks. Requires `profileId` when both ID and selfie are mandatory. Supports `async` and `sandboxScenario`.

### <span class="armith-method armith-method-post">POST</span> `/kyc/eid-challenge`
One-time 8-byte challenge for eID Active Authentication (clone detection): valid two minutes, for one profile, spent by the first upload that uses it. See [eID NFC](/advanced/eid-nfc).

### <span class="armith-method armith-method-post">POST</span> `/kyc/eid-check`
eID NFC chip verification. Upload the raw chip files (`chip.sod` and `chip.dataGroups`, base64); the server verifies them with ICAO passive authentication, DG1 check digits and a chip-vs-card comparison. Client attestations are refused. Include `chip.activeAuthentication` (clone detection) to be eligible for `APPROVED`; without it a passing result is `UNDER_REVIEW`. See [eID NFC](/advanced/eid-nfc).

### <span class="armith-method armith-method-get">GET</span> `/kyc/status/:profileId`
Combined verification progress and checkpoint results (uppercase profile status). Includes sibling `videocall` / `videocallVerification`. `progress.isFullyVerified` is ID + selfie + AML only.

### <span class="armith-method armith-method-get">GET</span> `/kyc/sessions/:id`
Alias for status endpoint (same handler).

### <span class="armith-method armith-method-get">GET</span> `/kyc/countries`
Supported country codes.

## Integrator API

API key only — these endpoints support the hosted capture flow.

### <span class="armith-method armith-method-post">POST</span> `/kyc/profiles`
Create KYC profile + mint hosted capture redirect URL (v2 write token). API key only. Optional `workflowId`. `ttlSeconds` default **900**.

### <span class="armith-method armith-method-post">POST</span> `/kyc/hosted-sessions`
One-shot hosted web capture session (defaults to `channel: web`). API key only.

### <span class="armith-method armith-method-post">POST</span> `/kyc/profiles/:profileId/sessions`
Mint additional capture session for existing profile. API key only.

### <span class="armith-method armith-method-post">POST</span> `/kyc/sessions/consent`
Record capture consent. Write capture token only. Body `{ "purpose" }` (default `identity_verification`). 200 `{ ok, consentCapturedAt, consentPurpose }`.

### <span class="armith-method armith-method-post">POST</span> `/kyc/sessions/complete`
Exchange result `code` (+ optional `state`). Returns `{ profileId, status` (lowercase), `integrationExternalRef }`. Full scores: webhook or `GET /kyc/status/{profileId}`. API key only.

### <span class="armith-method armith-method-post">POST</span> `/kyc/sessions/result-code`
Mint a result code during capture flow. Write capture session auth. 409 `RESULT_CODE_NOT_READY` until terminal; 503 `RESULT_CODE_STORE_UNAVAILABLE` without Redis in production. Default TTL 900s.

---

## Live API Playground

Use the interactive explorer below to test requests and inspect sample + live responses.

::: warning Use test keys only
The tester runs in your browser and may be blocked by CORS. Use **Copy as curl** to run the same call from your terminal, with the key in `ARMITH_API_KEY`. Never paste a live key (`ak_live_…`) into any web page.
:::

<RestApiPlayground />
