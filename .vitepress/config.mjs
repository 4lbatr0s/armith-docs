import { defineConfig } from 'vitepress';
import { readFileSync } from 'node:fs';
import { load } from 'js-yaml';
import { buildLlms } from '../scripts/llms.mjs';
import { operationId, operations } from '../scripts/operations.mjs';

const HOSTNAME = 'https://armith-docs-standalone.onrender.com';
const SITE_TITLE = 'Armith Docs';
// One menu group per API tag, built from the spec: a new endpoint appears here by editing openapi.yaml only.
const apiGroups = (() => {
  const ops = operations(load(readFileSync('public/openapi.yaml', 'utf8')));
  const tags = [...new Set(ops.map((o) => o.tag))];
  return tags.map((tag) => ({
    text: `API: ${tag}`,
    collapsed: true,
    items: ops.filter((o) => o.tag === tag).map((o) => ({ text: o.summary || `${o.method} ${o.path}`, link: `/api/${operationId(o)}` }))
  }));
})();
const BACKEND = process.env.VITE_BACKEND_URL || 'https://armith-backend-live.onrender.com';
// A <meta> CSP on every page. Render serves static files and takes response headers only from its
// dashboard, so this is the part of the policy a page can carry. It limits where a script on this site can
// send data: this site and the sandbox backend only. frame-ancestors cannot be set from a <meta>: see README, Deploy.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'", // VitePress writes a small inline script for the dark-mode switch
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self' ${BACKEND}`,
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'"
].join('; ');
const SITE_DESCRIPTION = 'Verify ID documents and selfies via REST, hosted capture, or the React Native SDK. HMAC webhooks, sandbox keys, tenant isolation.';

/** Public URL of a page: cleanUrls, and index pages map to their folder. */
export const pageUrl = (relativePath) => {
  const path = relativePath.replace(/\.md$/, '');
  if (path === 'index') return `${HOSTNAME}/`;
  if (path.endsWith('/index')) return `${HOSTNAME}/${path.slice(0, -'index'.length)}`;
  return `${HOSTNAME}/${path}`;
};

export default defineConfig({
  lang: 'en-US',
  title: 'Armith Docs',
  description: 'Verify ID documents and selfies via REST, hosted capture, or the React Native SDK. HMAC webhooks, sandbox keys, tenant isolation.',
  // The generated endpoint pages (api/[operation].md) take their title and description from their params.
  transformPageData(pageData) {
    if (pageData.params?.title) {
      pageData.title = pageData.params.title;
      pageData.description = pageData.params.description;
      pageData.frontmatter.description = pageData.params.description;
    }
  },
  transformHead({ pageData }) {
    const url = pageUrl(pageData.relativePath);
    const title = pageData.frontmatter?.title || pageData.title || SITE_TITLE;
    const description = pageData.frontmatter?.description || pageData.description || SITE_DESCRIPTION;
    const head = [
      ['meta', { 'http-equiv': 'Content-Security-Policy', content: CSP }],
      ['meta', { name: 'referrer', content: 'no-referrer' }],
      ['link', { rel: 'canonical', href: url }],
      ...(pageData.relativePath.startsWith('api/') ? [] : [['link', { rel: 'alternate', type: 'text/markdown', href: `${pageUrl(pageData.relativePath).replace(/\/$/, '/index')}.md` }]]),
      ['meta', { property: 'og:url', content: url }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: description }]
    ];
    if (/^(tr\/)?learn\//.test(pageData.relativePath) || pageData.relativePath === 'tr/tc-kimlik-dogrulama.md') {
      const article = {
        '@context': 'https://schema.org',
        '@type': 'TechArticle',
        headline: title,
        description,
        inLanguage: pageData.relativePath.startsWith('tr/') ? 'tr' : 'en',
        url,
        publisher: { '@type': 'Organization', name: 'Armith' }
      };
      if (pageData.lastUpdated) article.dateModified = new Date(pageData.lastUpdated).toISOString();
      head.push(['script', { type: 'application/ld+json' }, JSON.stringify(article)]);
    }
    return head;
  },
  buildEnd(siteConfig) {
    const r = buildLlms({ srcDir: siteConfig.srcDir, outDir: siteConfig.outDir, sidebar: siteConfig.site.themeConfig.sidebar, host: HOSTNAME });
    console.log(`llms: ${r.pages} Markdown pages copied, ${r.indexed} in llms.txt`);
  },
  appearance: true,
  cleanUrls: true,
  srcExclude: ['README.md'],
  lastUpdated: true,
  sitemap: {
    hostname: 'https://armith-docs-standalone.onrender.com'
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#f8f8f8', media: '(prefers-color-scheme: light)' }],
    ['meta', { name: 'theme-color', content: '#08090a', media: '(prefers-color-scheme: dark)' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { name: 'twitter:card', content: 'summary' }],
    ['link', { rel: 'preload', href: '/fonts/inter-latin-opsz-normal.woff2', as: 'font', type: 'font/woff2', crossorigin: '' }]
  ],
  locales: {
    root: { label: 'English', lang: 'en-US' },
    tr: {
      label: 'Türkçe',
      lang: 'tr-TR',
      link: '/tr/',
      themeConfig: {
        nav: [
          { text: 'Genel bakış', link: '/tr/' },
          { text: 'Hızlı başlangıç', link: '/tr/hizli-baslangic' },
          { text: 'Türkiye kurulum', link: '/tr/turkiye-kurulum' },
          { text: 'English docs', link: '/' }
        ],
        outline: { level: [2, 3], label: 'Bu sayfada' },
        docFooter: { prev: 'Önceki sayfa', next: 'Sonraki sayfa' },
        lastUpdated: { text: 'Son güncelleme' },
        editLink: { pattern: 'https://github.com/4lbatr0s/armith-docs/edit/main/:path', text: 'Bu sayfayı GitHub’da düzenle' },
        returnToTopLabel: 'Başa dön',
        sidebarMenuLabel: 'Menü',
        darkModeSwitchLabel: 'Görünüm',
        langMenuLabel: 'Dil'
      }
    }
  },
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Armith Docs',
    nav: [
      { text: 'Guides', link: '/quickstart', activeMatch: '^/(quickstart|go-live|guides/rest-api|guides/hosted-capture|guides/mobile-sdk|guides/sdks|concepts)' },
      { text: 'API reference', link: '/api-reference', activeMatch: '^/(api-reference|reference/)' },
      { text: 'Webhooks', link: '/guides/webhooks/get-started', activeMatch: '^/guides/webhooks' },
      { text: 'Changelog', link: '/CHANGELOG' },
      {
        text: 'More',
        items: [
          { text: 'Pricing and billing', link: '/pricing' },
          { text: 'Compliance and regions', link: '/advanced/security-and-compliance' },
          { text: 'Learn: TC Kimlik checksum', link: '/learn/tc-kimlik-checksum' },
          { text: 'Learn: MRZ check digits', link: '/learn/mrz-check-digits' },
          { text: 'Learn: NFC chip verification', link: '/learn/nfc-id-chip-verification' },
          { text: 'Learn: KYC cost per verification', link: '/learn/kyc-cost-per-verification' }
        ]
      }
    ],
    search: { provider: 'local' },
    editLink: { pattern: 'https://github.com/4lbatr0s/armith-docs/edit/main/:path', text: 'Edit this page on GitHub' },
    lastUpdated: { text: 'Last updated' },
    outline: { level: [2, 3], label: 'On this page' },
    docFooter: { prev: 'Previous page', next: 'Next page' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/4lbatr0s/armith-docs' }],
    footer: { message: 'Armith: API-first identity verification.', copyright: 'Copyright © 2026 Armith' },
    sidebar: {
      '/tr/': [
        {
          text: 'Türkçe',
          items: [
            { text: 'Özet', link: '/tr/' },
            { text: 'Hızlı başlangıç', link: '/tr/hizli-baslangic' },
            { text: 'Türkiye kurulum rehberi', link: '/tr/turkiye-kurulum' },
            { text: 'TC Kimlik doğrulama', link: '/tr/tc-kimlik-dogrulama' }
          ]
        }
      ],
      '/': [
        {
          text: 'Get started',
          items: [
            { text: 'Overview', link: '/' },
            { text: 'Quickstart (5 min)', link: '/quickstart' },
            { text: 'Choose an integration', link: '/concepts/integration-patterns' },
            { text: 'Sandbox testing', link: '/reference/sandbox-testing' },
            { text: 'Go-live checklist', link: '/go-live' },
            { text: 'Is Armith right for you?', link: '/concepts/is-armith-right-for-you' }
          ]
        },
        {
          text: 'Integrate',
          items: [
            { text: 'REST API: get started', link: '/guides/rest-api/get-started' },
            { text: 'REST API: upload images', link: '/guides/rest-api/upload-images' },
            { text: 'REST API: verify ID', link: '/guides/rest-api/verify-id' },
            { text: 'REST API: verify selfie', link: '/guides/rest-api/verify-selfie' },
            { text: 'REST API: check status', link: '/guides/rest-api/check-status' },
            { text: 'REST API: handle results', link: '/guides/rest-api/handle-results' },
            { text: 'Hosted capture', link: '/guides/hosted-capture/get-started' },
            { text: 'Web SDK', link: '/guides/hosted-capture/web-sdk' },
            { text: 'Mobile SDK', link: '/guides/mobile-sdk/get-started' },
            { text: 'Server SDKs', link: '/guides/sdks' }
          ]
        },
        {
          text: 'Webhooks',
          collapsed: true,
          items: [
            { text: 'Get started', link: '/guides/webhooks/get-started' },
            { text: 'Verify signatures and events', link: '/guides/webhooks/verify-signatures' }
          ]
        },
        {
          text: 'Concepts',
          collapsed: true,
          items: [
            { text: 'How it works', link: '/concepts/how-it-works' },
            { text: 'Feature status', link: '/concepts/feature-status' },
            { text: 'Glossary', link: '/concepts/terminology' },
            { text: 'Policy rules', link: '/advanced/policy-rules' },
            { text: 'Custom workflows', link: '/advanced/custom-workflows' },
            { text: 'Threshold tuning', link: '/advanced/threshold-tuning' },
            { text: 'Async verification', link: '/advanced/async-verification' },
            { text: 'Manual review', link: '/advanced/manual-review' },
            { text: 'Audit and four-eyes', link: '/advanced/audit-and-review' },
            { text: 'Sovereign mode', link: '/advanced/sovereign-mode' }
          ]
        },
        {
          text: 'Compliance and regions',
          collapsed: true,
          items: [
            { text: 'Security and compliance', link: '/advanced/security-and-compliance' },
            { text: 'Data rights (GDPR)', link: '/advanced/data-subject-rights' },
            { text: 'Countries', link: '/advanced/countries' },
            { text: 'Screening (AML/PEP)', link: '/advanced/screening' },
            { text: 'eID NFC', link: '/advanced/eid-nfc' },
            { text: 'CSCA certificates', link: '/advanced/csca-sources' },
            { text: 'Türkçe özet', link: '/tr/' }
          ]
        },
        {
          text: 'Reference',
          collapsed: true,
          items: [
            { text: 'API reference and tester', link: '/api-reference' },
            { text: 'Authentication', link: '/reference/authentication' },
            { text: 'Status codes', link: '/reference/status-codes' },
            { text: 'Error codes', link: '/reference/error-codes' },
            { text: 'Configuration', link: '/reference/configuration' },
            { text: 'Limits and quotas', link: '/reference/limits-and-quotas' },
            { text: 'Pricing and billing', link: '/pricing' }
          ]
        },
        ...apiGroups,
        {
          text: 'Help',
          collapsed: true,
          items: [
            { text: 'Common errors', link: '/troubleshooting/common-errors' },
            { text: 'FAQ', link: '/troubleshooting/faq' },
            { text: 'Debugging guide', link: '/troubleshooting/debugging-guide' },
            { text: 'Changelog', link: '/CHANGELOG' }
          ]
        },
        {
          text: 'Below Beta (not for production)',
          collapsed: true,
          items: [
            { text: 'Video Ident (on hold)', link: '/advanced/video-ident' },
            { text: 'Video Ident: REST guide', link: '/guides/rest-api/verify-videocall' },
            { text: 'KYB (experimental)', link: '/advanced/kyb-verification' }
          ]
        }
      ]
    }
  }
});
