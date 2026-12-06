---
description: "Write plain rules that hold a case for review or reject it. Rules only make an outcome stricter; they never approve."
---

# Advanced: Policy rules

Rules let you say, in plain terms, "when a case looks like this, hold it for review or reject it". They sit in a
[workflow](/advanced/custom-workflows), are readable by a regulator, and are explainable: every match records the rule
and its reason on the case.

## What a rule is

```json
{
  "id": "high-risk-de",
  "name": "High risk in Germany",
  "enabled": true,
  "when": { "all": [
    { "signal": "country", "op": "eq", "value": "DE" },
    { "signal": "riskScore", "op": "gte", "value": 60 }
  ]},
  "then": { "action": "route_to_review", "reason": "German case with a high risk score" }
}
```

- `when` has exactly one of `all` (every condition) or `any` (at least one), with 1 to 6 conditions.
- `then.action`: `route_to_review` (hold for a person), `reject`, or `flag` (record only, change nothing).
- `then.reason`: 3 to 200 characters, in plain words. Reviewers and the audit trail read it.
- Up to 25 rules per workflow. There is no code evaluation: conditions are data over a fixed list of signals.

## Signals

| Signal | Type | Meaning |
|---|---|---|
| `country` | text | ISO country code of the applicant |
| `riskScore` | number | 0-100 risk score from the checks |
| `idStatus`, `selfieStatus` | text | Status of the ID and selfie checks |
| `faceMatchCosine` | number | Selfie vs ID similarity, 0-1 (only when scored on the cosine scale) |
| `spoofingRisk` | number | 0-1 |
| `chipRead` | yes/no | An NFC chip was read |
| `chipAuthentic` | yes/no | The chip passed server-side authenticity checks |
| `chipPhotoMatch` | yes/no | The chip photo matches the selfie |
| `idNumberValid` | yes/no | The identity number passes its checksum. Turkey only (TC Kimlik No); unknown for other countries. A pass shows the number is well formed, not that it belongs to the applicant |
| `sharedMediaCaseCount` | number | Other cases of your account that reuse byte-identical ID or selfie photos (a retry or a fraud ring). Unknown when the case has no photo hashes |
| `ageYears` | number | Whole years by the calendar (on the birthday the person has just turned the age) |
| `documentDaysToExpiry` | number | Days until the document expires |
| `amlStatus`, `amlHitCount` | text, number | AML screening status and number of hits |

Operators: `eq`, `neq`, `gt`, `gte`, `lt`, `lte` (numbers only), `in`, `nin` (a list of up to 20 values), `exists`.
An **unknown** value (for example no chip was read, so `chipAuthentic` is unknown) never satisfies a comparison; ask
about it explicitly with `exists`. `GET /admin/workflows/rule-catalog` lists the signals, operators, actions and limits.

## Rules only tighten

- `APPROVED` can become `UNDER_REVIEW` (hold) or `REJECTED` (reject).
- `UNDER_REVIEW` can become `REJECTED`.
- Nothing else changes, and **no rule can ever approve a case**. Reject beats hold beats flag.
- A case a rule has held stays held: a later automatic step (for example AML finishing) never releases it, even if you
  edit the rules afterwards. A person resolves it.
- If the rules cannot be evaluated (a database problem), an approval is held for review rather than let through.

The rules run on every path that stores a final status: after the ID check (ID-only workflows), after the selfie check,
and when AML screening finishes. Each match is recorded on the case (`policyMatches`) and in its timeline with the
workflow version.

## Publishing safely

1. `PUT /admin/workflows` with `rules`. Rules are validated (an invalid rule returns `400 INVALID_RULES` saying why);
   omit `rules` to keep the current ones, send `[]` to clear them.
2. Every change bumps the workflow `version`; every version is kept (`GET /admin/workflows/{id}/revisions`), so a
   decision can be traced to the exact rules in force.
3. Before publishing, `POST /admin/workflows/preview` with `{ "rules": [...] }` answers "what would these rules have
   done to my last cases?": counts of would-be holds and rejections, matches per rule, and a few example case ids.
   It is read-only.

The dashboard has a **Policy rules** tab (admin) that does all of this visually.

## Regulation profiles

A profile is a ready-made workflow: steps plus policy rules for one kind of customer. Pick one in **Policy > Start from a profile**, or read the list with `GET /admin/workflows/profiles`. It creates a workflow with the profile's id (for example `tr-crypto`); you can then edit the rules like any other.

| Profile | For | Steps | Notable rules |
|---|---|---|---|
| `eu-light` | Marketplaces, small fintech | ID, selfie, screening | Under 18, expired document, screening hit, high risk, spoofing |
| `eu-strict` | Licensed payment, e-money, lending | + human review | + chip not read, chip failed authenticity, chip photo differs |
| `tr-payments` | Payment and e-money firms in Turkey | ID, selfie, screening | + invalid TC number, chip rules |
| `tr-crypto` | Crypto asset service providers in Turkey | ID, selfie, live video, screening, human review | same as `tr-payments` |

Each profile in `GET /admin/workflows/profiles` also carries an **advisory** `retention` field: `minimumYears` (8 for the Turkey profiles, 5 for `eu-strict`, `null` for `eu-light` because it depends on your licence), a `basis` text and `enforced: false`. Armith does not delete or keep data because of it. Set retention for your deployment yourself (see Data Rights and the retention checklist) and confirm the figure with counsel.

::: warning A starting point, not legal advice
Every profile reflects the public reading of a rule and is marked `confirm_with_counsel`. Check it with your compliance counsel before you rely on it. "Chip not read" holds the case for review; remove that rule if your flow has no NFC step.
:::
