---
description: "Change verification thresholds one key at a time, measure, and keep what works. Includes guardrails and the two face-match scales."
---

# Advanced: Threshold Tuning

> You probably don't need this. Start with the `balanced` preset ([Configuration →](/reference/configuration)). Come here only when metrics show a systematic problem.

## Method

1. Pull 50–100 recent rejections: `GET /admin/verifications?status=REJECTED`.
2. Group by `rejectionReasons` / error code.
3. Change **one** key at a time in Admin → Settings, measure for a week.

## Common Moves

| Symptom | Knob | Direction |
|---------|------|-----------|
| Blurry images reaching LLM | `idMinCaptureSharpness` / `selfieMinCaptureSharpness` | Raise (0.38 → 0.42 = stricter) |
| Good users failing on slight blur | Same | Lower (→ 0.32) **or** fix capture UX first |
| Strangers passing face match | `matchConfidence` (LLM fallback, 0-100) or `minFaceMatchCosine` (biometric service) | Raise (92 → 95+) / (0.363 → 0.45+) |
| Too many `UNDER_REVIEW` | `riskScoreCeiling` (def. 55), auto-review bands | Raise ceiling / widen bands |
| Too many hard rejects | Preset | `lenient` |
| Risky docs passing | Preset / `maxTamperingRisk` | `strict` / lower ceiling |

## Two face-match scales

With the biometric service (OpenCV SFace) the match score is a **cosine similarity**: a genuine pair usually scores 0.3 to 0.7. It is reported as `matchConfidence` = cosine × 100 with `matchScale: "cosine"`, so `55` means 0.55, **not 55%**. The decision uses a cosine threshold: `FACE_MATCH_MIN_COSINE` (platform floor, default 0.363) which a tenant can only **raise** with `selfieThresholds.minFaceMatchCosine`. The 0-100 `matchConfidence` minimum applies only to the LLM fallback (`matchScale: "percent"`). The dashboard shows each score against the matching minimum. The cut-offs are not yet calibrated on your own data.

## Guardrails

- **ID is lenient** (warnings can still approve); **selfie/eID are strict** (any error rejects). Don't try to make ID strict via thresholds alone — use workflows + manual review.
- LLM quality is capped by capture sharpness (`effectiveQuality = min(llmQuality, captureSharpness)`), so raising LLM floors without fixing capture won't help blurry traffic.
- Screening (`requireAml`) and eID are post-steps — tune them separately ([Screening →](/advanced/screening), [eID →](/advanced/eid-nfc)).
- Video Ident defaults to `agent_required`. Do not switch to `auto` expecting Groq stills to `APPROVE` — the clean path is `UNDER_REVIEW` until an agent disposes. `minFrameCount` (default 3) is fail-closed.

Snapshot of thresholds used per verification is returned on `GET /kyc/status/:profileId` (`thresholds`) — use it to debug "why did this reject?".
## Public benchmark (face match)

On the public LFW DevTest list (1,000 pairs: 500 same person, 500 different), the default face-match threshold of 0.363 gave 0 false matches in 500 different-person pairs (95% upper bound 0.76%) and rejected 5.6% of genuine pairs (28 of 500). The equal error rate was 5.0% at a threshold of 0.25. LFW is web photos of public figures: this is a sanity check, **not** a measure of ID-photo-versus-selfie accuracy on your traffic. Measure your own labelled set as described above. Liveness was not measured. Run date 2026-11-17, SFace with YuNet, OpenCV 5.0.0.
