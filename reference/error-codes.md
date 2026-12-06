---
description: "Every error code the Armith API returns, with its number, name and meaning, grouped by what to do about it."
---

# Error codes

An error response looks like this:

```json
{ "status": "failed", "errors": [{ "code": "BLURRY_IMAGE", "numericCode": 3001, "message": "…", "field": "frontImageUrl" }] }
```

Match on `code` (the name), not on `message`: the message text can change. The number is stable too. How to fix each family is in [Common errors](/troubleshooting/common-errors); what to show the applicant is in [Handle results](/guides/rest-api/handle-results). Statuses are in [Status codes](/reference/status-codes).

This table was generated from the API's own error table on 2026-12-06.


## Missing ID data

The ID check could not read a field. Ask the person to retake the photo.

| Number | Code | Meaning |
|---|---|---|
| 1001 | `MISSING_FIRST_NAME` | First name could not be detected on ID card. |
| 1002 | `MISSING_IDENTITY_NUMBER` | Identity number could not be detected on ID card. |
| 1003 | `MISSING_DOB` | Date of birth could not be detected on ID card. |
| 1004 | `MISSING_EXPIRY_DATE` | Expiry date could not be detected on ID card. |
| 1005 | `MISSING_GENDER` | Gender could not be detected on ID card. |
| 1006 | `MISSING_NATIONALITY` | Nationality could not be detected on ID card. |
| 1007 | `MISSING_SERIAL_NUMBER` | Serial number could not be detected on ID card. |
| 1008 | `MISSING_LAST_NAME` | Last name could not be detected on ID card. |

## Invalid data or logic

A value was read but fails a rule (format, expiry, age).

| Number | Code | Meaning |
|---|---|---|
| 2001 | `INVALID_IDENTITY_NUMBER` | Identity number format or checksum is invalid. |
| 2002 | `INVALID_DOB_FORMAT` | Date of birth format is invalid. Expected YYYY-MM-DD. |
| 2003 | `INVALID_DOB_LOGIC` | Date of birth logic is invalid (age constraints). |
| 2004 | `INVALID_EXPIRY_FORMAT` | Expiry date format is invalid. Expected YYYY-MM-DD. |
| 2005 | `EXPIRED_ID` | ID card has expired. |
| 2006 | `EXPIRED_DOCUMENT` | Document has expired. |
| 2007 | `INVALID_AGE` | Age is outside the allowed range. |
| 2008 | `EXPIRY_WARNING` | Document is nearing expiry. |
| 2009 | `PLACEHOLDER_DATA_DETECTED` | Placeholder or test data detected; real document values are required. |

## Image quality

The photo is not good enough. Ask for a new photo; do not retry the same file.

| Number | Code | Meaning |
|---|---|---|
| 3001 | `BLURRY_IMAGE` | ID card image is too blurry to read clearly. |
| 3002 | `DAMAGED_ID` | ID card appears to be damaged or corrupted. |
| 3003 | `WRONG_CONTENT` | Uploaded image does not contain a valid ID card document. |
| 3004 | `POOR_DOCUMENT_CONDITION` | Document condition is not acceptable for verification. |
| 3005 | `MISSING_HOLOGRAM` | Hologram could not be detected on the document. |
| 3006 | `INVALID_MRZ_FORMAT` | MRZ format is invalid for this document type. |
| 3007 | `LOW_DOCUMENT_VITALITY` | Document vitality score is below the required threshold (possible screen or copy capture). |
| 3008 | `MRZ_CROSS_VALIDATION_FAILED` | MRZ fields do not match the visually extracted identity data (TC, dates, names, or sex). |
| 3009 | `MRZ_CHECKSUM_INVALID` | MRZ check digits do not validate (possible forgery or misread); manual review required. |

## Selfie, liveness and face match

The selfie did not pass. Ask for a new selfie.

| Number | Code | Meaning |
|---|---|---|
| 4001 | `LOW_MATCH_CONFIDENCE` | Face match confidence is below acceptable threshold. |
| 4002 | `NO_FACE_DETECTED` | No face could be detected in the provided image. |
| 4003 | `MULTIPLE_FACES` | Multiple faces detected. Please provide a single-person selfie. |
| 4004 | `POOR_IMAGE_QUALITY` | Image quality is too poor for accurate verification. |
| 4005 | `SPOOFING_DETECTED` | Potential spoofing or fake image detected. |
| 4006 | `INSUFFICIENT_LIGHTING` | Image lighting is insufficient for accurate verification. |
| 4007 | `FACE_TOO_SMALL` | Face in image is too small for accurate verification. |
| 4008 | `FACE_PARTIALLY_COVERED` | Face is partially covered or obscured. |
| 4009 | `LOW_LIVENESS_CONFIDENCE` | Liveness / vitality confidence is below the required threshold. |
| 4010 | `SELFIE_VALIDATION_FAILED` | Selfie verifier reported validation.status=fail. |
| 4012 | `LLM_BIOMETRIC_DISAGREEMENT` | The AI reviewer disagrees with the biometric models; a human must review this case. |
| 4013 | `INVALID_FACE_COUNT` | The selfie must contain exactly one face. |
| 4014 | `BIOMETRIC_FACE_MATCH_UNAVAILABLE` | The face match provider is unavailable. |
| 4015 | `BIOMETRIC_LIVENESS_UNAVAILABLE` | The liveness provider is unavailable. |

## Screening (AML, PEP)

A screening result needs your compliance team. Never show hit details to the applicant.

| Number | Code | Meaning |
|---|---|---|
| 4101 | `SANCTIONS_HIT` | Identity matched a sanctions watchlist. |
| 4102 | `PEP_HIT` | Politically exposed person (PEP) match requires review. |
| 4103 | `AML_MISCONFIGURED` | AML screening is required but no screening provider is configured. |
| 4104 | `AML_NOT_CONFIGURED` | AML screening is required but no screening provider is configured. |
| 4105 | `AML_UNAVAILABLE` | AML screening is required but the screening vendor could not complete the check; manual review required. |
| 4106 | `SANCTIONS_REVIEW` | Possible sanctions list match (below auto-reject confidence) requires manual review. |

## Video Ident (below Beta)

Video Ident is on hold. See Feature status.

| Number | Code | Meaning |
|---|---|---|
| 4301 | `VIDEOCALL_NOT_REQUIRED` | Video Ident is not enabled for this tenant. |
| 4301 | `VIDEOCALL_NOT_ENABLED` | Video Ident is not enabled for this tenant. |
| 4302 | `VIDEOCALL_REQUIRED` | Video Ident is not a KYC checkpoint; enable the product in Settings to start a session. |
| 4303 | `VIDEOCALL_TIMEOUT` | The video identification session timed out while waiting for an agent or call quality. |
| 4304 | `VIDEOCALL_QUALITY` | Video call quality is below the required threshold. |
| 4305 | `VIDEOCALL_LIVENESS` | Active liveness during the video call is below the required threshold. |
| 4306 | `VIDEOCALL_DEEPFAKE` | Deepfake or injection risk during the video call exceeds the allowed maximum. |
| 4307 | `VIDEOCALL_NO_AGENT` | No identification agent joined the video session. |
| 4308 | `VIDEOCALL_RECORDING_FAILED` | The video identification recording could not be stored. |
| 4309 | `VIDEOCALL_NOT_CONFIGURED` | Live video is not configured (missing LiveKit credentials). |
| 4310 | `VIDEOCALL_LOW_MATCH` | Live face match against the ID portrait is below the required threshold. |
| 4311 | `VIDEOCALL_TOO_SHORT` | The video identification call was shorter than the required duration. |
| 4312 | `VIDEOCALL_DOCUMENT_NOT_SHOWN` | The identity document was not shown on camera during the call. |
| 4313 | `VIDEOCALL_CONSENT_REQUIRED` | Recording consent is required before starting video identification. |
| 4314 | `VIDEOCALL_KYC_REQUIRED` | Video Ident can start only after KYC is approved. |
| 4315 | `VIDEOCALL_NO_FRAMES` | Not enough scored live frames were received to complete Video Ident. |
| 4316 | `VIDEOCALL_ALREADY_CLAIMED` | Another agent already claimed this Video Ident session. |

## System

Something failed on our side or at a provider. Retry later with the same Idempotency-Key.

| Number | Code | Meaning |
|---|---|---|
| 5001 | `INVALID_IMAGE_URL` | Provided image URL is invalid or inaccessible. |
| 5002 | `EXTRACTION_PROVIDER_ERROR` | The extraction service returned an error during verification. |
| 5003 | `INVALID_JSON_RESPONSE` | AI response was not valid JSON format. |
| 5004 | `INTERNAL_ERROR` | An internal server error occurred. |
| 5005 | `VERIFICATION_ERROR` | Verification error occurred. |
| 5006 | `LOW_CONFIDENCE` | Confidence score is below acceptable threshold. |

## Flow and preconditions

The request is not valid at this point in the flow, or a limit was reached.

| Number | Code | Meaning |
|---|---|---|
| 6001 | `INVALID_REQUEST` | Invalid request parameters. |
| 6010 | `PROFILE_ID_REQUIRED` | profileId is required before selfie verification when both ID card and selfie are required. |
| 6011 | `ID_CARD_VERIFICATION_REQUIRED` | ID card must be verified before selfie verification for this configuration. |
| 6012 | `PROFILE_ACCESS_DENIED` | You do not have access to this verification profile. |
| 6013 | `UNSUPPORTED_COUNTRY` | No validator is available for this country. |
| 6014 | `PARTIAL_IMPLEMENTATION` | Country validation is partially implemented. |
| 6015 | `IMAGE_TOO_LARGE` | Uploaded object exceeds the maximum allowed size for verification images. |
| 6016 | `UNSUPPORTED_IMAGE_TYPE` | Image content type is not allowed for KYC uploads. |
| 6017 | `IMAGE_RESOLUTION_TOO_LOW` | Image resolution is below minimum width, height, or megapixel thresholds for verification. |
| 6018 | `ADVERSARIAL_IMAGE_DETECTED` | Image failed adversarial pattern preflight checks and cannot be sent for verification. |
| 6019 | `CAPTURE_SESSION_READ_ONLY` | Capture session tokens are read-only. Use an API key or signed-in session for uploads and verification. |
| 6020 | `RETURN_URL_NOT_ALLOWED` | returnUrl is not on the allowed list for this tenant. |
| 6021 | `SESSION_CHANNEL_MISMATCH` | Session channel does not match the requested capture flow. |
| 6022 | `RESULT_CODE_INVALID` | Result code is invalid, expired, or already used. |
| 6024 | `STORAGE_ACCESS_DENIED` | This image URL points to storage outside your tenant prefix. |
| 6025 | `RESULT_CODE_NOT_READY` | Result code can only be minted after verification reaches a terminal status. |
| 6026 | `SELFIE_NOT_REQUIRED` | Selfie verification is not part of this workflow. |
| 6027 | `WORKFLOW_NOT_FOUND` | The requested verification workflow was not found for this account. |

## eID chip (NFC)

The chip check failed. See eID NFC.

| Number | Code | Meaning |
|---|---|---|
| 7001 | `MISSING_CHIP_DATA` | NFC chip data is required but was not provided. |
| 7002 | `SOD_SIGNATURE_INVALID` | Document Security Object signature is invalid. |
| 7003 | `CHIP_VISUAL_MISMATCH` | Chip data does not match visual/MRZ extraction. |
| 7004 | `UNKNOWN_SIGNATURE_ALGORITHM` | Signature algorithm is not recognized. |
| 7005 | `INVALID_DOCUMENT_NUMBER` | Chip document number appears too short or malformed. |
