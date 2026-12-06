---
description: "Choose an integration path and make your first verification in about five minutes."
---

# Quickstart

In about five minutes you run one ID check in the sandbox and read its result. Then you pick how to build it into your product.

## Your first verification

You need a **sandbox key** (`ak_test_…`). Create one in **Dashboard → Integrations → API keys** and choose "Sandbox". Sandbox calls cost nothing, use no quota and need no real document: any image URL works.

1. Set your key in your shell.

   ```bash
   export ARMITH_API_KEY="ak_test_YOUR_KEY"
   ```

2. Run an ID check. `sandboxScenario` tells the sandbox which outcome to return.

   ::: code-group

   ```bash [curl]
   curl -X POST "https://armith-backend-live.onrender.com/kyc/id-check" \
     -H "x-api-key: $ARMITH_API_KEY" \
     -H "Content-Type: application/json" \
     -d '{"countryCode": "TR", "frontImageUrl": "https://example.com/test.jpg", "sandboxScenario": "approved"}'
   ```

   ```ts [Node]
   import { Armith } from '@armith/node';

   const armith = new Armith({ apiKey: process.env.ARMITH_API_KEY! });
   const outcome = await armith.verifyId({
     countryCode: 'TR',
     frontImageUrl: 'https://example.com/test.jpg',
     sandboxScenario: 'approved'
   });
   console.log(outcome);
   ```

   ```python [Python]
   import os
   from armith import Armith

   armith = Armith(os.environ["ARMITH_API_KEY"])
   outcome = armith.verify_id({
       "countryCode": "TR",
       "frontImageUrl": "https://example.com/test.jpg",
       "sandboxScenario": "approved",
   })
   print(outcome)
   ```

   :::

3. Read the answer. A successful check returns `status: "approved"` and a `profileId`. Keep the `profileId`.

4. Ask for the status of that profile.

   ```bash
   curl "https://armith-backend-live.onrender.com/kyc/status/PROFILE_ID" \
     -H "x-api-key: $ARMITH_API_KEY"
   ```

   You see `APPROVED`. Change `sandboxScenario` to `rejected_blur` or `under_review` and run step 2 again to see the other outcomes. All scenarios are in [Sandbox testing](/reference/sandbox-testing).

Next, pick how to build it into your product.

## Choose how to integrate

| You want | Use |
|---|---|
| Full control of the screens, any backend language | [Option A: REST API](#option-a-rest-api-backend-to-backend) |
| The fastest web integration, no capture screens to build | [Option B: hosted capture](#option-b-hosted-capture-pages-redirect) |
| A native camera in a React Native app | [Option C: mobile SDK](#option-c-mobile-sdk-react-native) |

Examples below use a sandbox key. Switch to a live key (`ak_live_…`) only after the [go-live checklist](/go-live).

---

## Option A: REST API (backend to backend)

**Best for:** Custom frontends, server-side flows, any language

### Before you start
- Armith account with dashboard access
- API key from **Integrations → API Keys** (select "Live" for production, "Sandbox" for testing)
- Backend server that can send HTTP requests

### Steps

```bash
# 1. Health check
curl -sS "https://armith-backend-live.onrender.com/health"

# 2. Get upload URL for ID front
curl -X POST "https://armith-backend-live.onrender.com/kyc/upload-url" \
  -H "x-api-key: ak_test_YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '{"fileType": "image/jpeg", "documentType": "id-front"}'
# Save the "downloadUrl" from response

# 3. Upload your ID image to the uploadUrl
curl -X PUT "UPLOAD_URL_FROM_STEP_2" \
  -H "Content-Type: image/jpeg" \
  --data-binary "@./id-front.jpg"

# 4. Run ID verification
curl -X POST "https://armith-backend-live.onrender.com/kyc/id-check" \
  -H "x-api-key: ak_test_YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "countryCode": "TR",
    "frontImageUrl": "DOWNLOAD_URL_FROM_STEP_2"
  }'
# Save the "profileId" from response

# 5. Check status
curl -X GET "https://armith-backend-live.onrender.com/kyc/status/PROFILE_ID" \
  -H "x-api-key: ak_test_YOUR_KEY"
```

**Next:** [Full REST API Guide →](/guides/rest-api/get-started)

---

## Option B: Hosted capture pages (redirect)

**Best for:** Web apps, quick integration, no capture UI to build

### Before you start
- Armith account with dashboard access
- API key from **Integrations → API Keys**
- A callback URL in your app (e.g., `https://yourapp.com/kyc/callback`)

### Steps

```bash
# 1. Create a KYC session (your backend)
curl -X POST "https://armith-backend-live.onrender.com/kyc/profiles" \
  -H "x-api-key: ak_test_YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "integrationExternalRef": "order-12345",
    "countryCode": "TR",
    "channel": "web",
    "returnUrl": "https://yourapp.com/kyc/callback",
    "state": "csrf-token-abc123"
  }'
# Save "redirectUrl" and "profileId" from response

# 2. Redirect user to redirectUrl in their browser
# User completes ID capture + selfie on Armith's hosted page

# 3. User redirects back to your returnUrl with ?code=xxx&state=xxx

# 4. Exchange code for result (your backend)
curl -X POST "https://armith-backend-live.onrender.com/kyc/sessions/complete" \
  -H "x-api-key: ak_test_YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '{"code": "CODE_FROM_CALLBACK", "state": "csrf-token-abc123"}'
```

**Next:** [Full Hosted Capture Guide →](/guides/hosted-capture/get-started)

---

## Option C: Mobile SDK (React Native)

**Best for:** React Native mobile apps, native camera experience

### Before you start
- React Native project (Expo dev client or bare RN)
- Armith account with API key
- Backend endpoint to create sessions

### Setup

```bash
# Install from Git (not yet on npm)
npm install github:armith/kyc-react-native
# Optional camera UI:
npm install github:armith/kyc-capture
```

### Basic flow

```tsx
import { ArmithKyc } from '@armith/kyc-react-native';

const kyc = new ArmithKyc({ 
  apiBaseUrl: 'https://armith-backend-live.onrender.com' 
});

// 1. Your backend creates session, returns redirectUrl
// 2. Open Armith's hosted capture in WebView or browser
kyc.openSessionUrl(redirectUrl); // e.g., https://armith.onrender.com/m/start?t=...

// 3. Or use headless SDK with your own camera UI:
await kyc.startIdVerification({
  frontUri: imageUri,
  countryCode: 'TR'
});

await kyc.startSelfieVerification({ selfieUri: selfieUri });

const result = await kyc.pollStatus();
// result.status === 'APPROVED' | 'REJECTED' | etc.
```

**Next:** [Full Mobile SDK Guide →](/guides/mobile-sdk/get-started)

---

## Common mistakes

| Issue | Fix |
|-------|-----|
| `401 Unauthorized` | Check API key prefix: `ak_live_` for production, `ak_test_` for sandbox |
| `403 IP Forbidden` | Add your server IP to **Integrations → API Keys → IP Allowlist** |
| `BLURRY_IMAGE` | Ask user to retake photo with better lighting/focus |
| `PROFILE_ID_REQUIRED` | Run `id-check` first, use returned `profileId` for selfie |
| Monthly limit hit (20/mo free) | Upgrade plan or use `ak_test_` keys |

---

## What next?

- [Go-live checklist](/go-live): before real applicants use it
- [Choose an integration](/concepts/integration-patterns): a deeper comparison
- [Authentication](/reference/authentication): API keys, sessions, idempotency
- [Webhooks](/guides/webhooks/get-started): results without polling
- [Error codes](/reference/error-codes) and [common errors](/troubleshooting/common-errors): what each one means and how to fix it