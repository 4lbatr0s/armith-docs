# Armith Docs

Product documentation for the Armith API-first KYC platform.

**Live site:** https://armith-docs-standalone.onrender.com

## Local development

```bash
npm install
npm run docs:dev
```

## Build

```bash
npm run docs:build
npm run docs:preview
```

## Deploy (Render static site)

Every commit to `main` goes live. Open a pull request first: the `docs` workflow builds the site and runs the SEO check, and a dead internal link stops the build.

Render settings (dashboard, static site `armith-docs-standalone`):
- Build command: `npm ci && npm run docs:build`. Publish directory: `.vitepress/dist`. Node 22 (`.node-version`).
- Pull request previews: on.
- Headers (Render sets response headers only in the dashboard, under **Headers**, path `/*`):

| Header | Value |
|---|---|
| `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://armith-backend-live.onrender.com; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` |
| `Referrer-Policy` | `no-referrer` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=()` |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |

Each page also carries the CSP (without `frame-ancestors`) and the referrer policy in a `<meta>` tag, so they hold even before the dashboard headers are set. The REST tester refuses to run inside a frame.

Security reports: `public/.well-known/security.txt` (RFC 9116). Renew its `Expires` line every year.

## Design

The docs use the Armith app's design language (`armith/frontend/DESIGN.md`): Inter and IBM Plex Mono self-hosted in `public/fonts/`, colours and sizes from `.vitepress/theme/armith-tokens.css` (a copy of the app's `tokens.css`; keep the two in step), and `.vitepress/theme/armith-docs.css` maps them onto VitePress. Light and dark follow VitePress's toggle.

## Environment

Copy `.env.example` to `.env`. `VITE_APP_URL` is the dashboard link on the home page. Optional `VITE_BACKEND_URL` sets the REST playground default (otherwise sandbox).

## Documentation structure

| Section | Pages |
|---------|-------|
| Start Here | `index.md`, `quickstart.md`, `concepts/` (how-it-works, integration-patterns, terminology) |
| Guides | `guides/rest-api/`, `guides/hosted-capture/`, `guides/mobile-sdk/`, `guides/webhooks/` |
| Reference | `reference/` (authentication, status-codes, configuration, sandbox-testing, limits-and-quotas), `api-reference.md` (REST playground) |
| Advanced | `advanced/` (threshold-tuning, custom-workflows, async-verification, screening, eid-nfc, kyb-verification, manual-review, data-subject-rights) |
| Troubleshooting | `troubleshooting/` (common-errors, faq, debugging-guide) |
| Archive | `archive/` (superseded pages, kept for history — not in sidebar) |

OpenAPI: `public/openapi.yaml`
Playground catalog: `playground-endpoints.js`

Related application repo: **armith**.
