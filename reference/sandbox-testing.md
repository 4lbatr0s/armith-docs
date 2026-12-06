---
description: "Test every outcome with a sandbox key and a scenario, without quota or real documents."
---

# Sandbox Testing

Test without LLM calls or quota. Use a **Sandbox** key (`ak_test_...`, Dashboard → Integrations → API Keys) + `sandboxScenario` on `id-check` / `selfie-check`. Any image URL works — no upload needed.

```bash
curl -X POST "https://armith-backend-live.onrender.com/kyc/id-check" \
  -H "x-api-key: ak_test_YOUR_KEY" -H "Content-Type: application/json" \
  -d '{"countryCode": "TR", "frontImageUrl": "https://example.com/test.jpg", "sandboxScenario": "approved"}'
```

| Scenario | ID | Selfie | Profile | Error |
|----------|----|--------|---------|-------|
| `approved` | approved | approved | `APPROVED` | — |
| `rejected_blur` | rejected | — | `REJECTED` | `BLURRY_IMAGE` (3001) |
| `rejected_tampering` | rejected | — | `REJECTED` | `LOW_DOCUMENT_VITALITY` (with `LOW_CONFIDENCE`) |
| `rejected_mismatch` | rejected | rejected | `REJECTED` | `LOW_MATCH_CONFIDENCE` |
| `under_review` | under_review | under_review | `UNDER_REVIEW` | — |

## Test people per country

The sandbox returns a **synthetic person** for the country you send, in that country's number format and with a
machine-readable zone that has valid check digits, so every scenario behaves the same in every country. They are
invented (the German one uses the official "Erika Mustermann" specimen name); never use them as real data.

| Country | Name | Document number | Nationality |
|---|---|---|---|
| DE | Erika Mustermann | `L01X00T47` | DEU |
| FR | Camille Martin | `XJ1234567` | FRA |
| ES | Ana Garcia Lopez | `12345678Z` | ESP |
| IT | Giulia Rossi | `CA00000AA` | ITA |
| NL | Sanne de Vries | `SPECI2021` | NLD |
| PL | Anna Kowalska | `ABA300000` | POL |
| GB | Olivia Smith | `GB1234567` | GBR |
| TR | (original sandbox person) | `10000000146` | |

**Checklist:** test happy path **and** each rejection (your UX copy), `Idempotency-Key` replay, full flow (upload → ID → selfie → status → webhook), error callbacks (`?error=cancelled/expired`) for hosted. Use `ak_test_` in all dev/CI pipelines — never `ak_live_` for tests.

Video Ident has **no** `sandboxScenario`. LiveKit is stubbed only when `NODE_ENV` is `test` or `development`. Production Video Ident needs real LiveKit credentials.

## Hosted capture with a sandbox key
A link created with a sandbox key (`POST /kyc/profiles` or `/kyc/hosted-sessions`) works in the hosted capture page end to end. The applicant's browser cannot send `sandboxScenario`, so a sandbox **capture session** defaults to `approved`. Calls made with the sandbox **API key** itself must still send `sandboxScenario`; without it they answer `400 SANDBOX_SCENARIO_REQUIRED`.
