/**
 * After the build: copies every page's Markdown next to its HTML (`/path.md`), and writes `llms.txt` (an index
 * with a short description per page) and `llms-full.txt` (all pages in reading order). Built from the sidebar
 * and each page's front matter, so there is nothing to keep in step by hand. llms.txt is an index for tools,
 * not access control: everything here is already public.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const RULES = `## Rules an agent integrating Armith should follow
- Never trust client-asserted chip flags: send raw chip files to \`/kyc/eid-check\`; the server decides.
- The AI never decides a verification; a human reviewer or deterministic rules do.
- Use an \`Idempotency-Key\` on verification POSTs.
- Never log API keys or applicant data.
- Use only features marked Stable or Beta in Feature status. Video Ident and KYB are below Beta.
`;

const frontMatter = (text) => {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return { data: {}, body: text };
  const data = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([A-Za-z_-]+):\s*(.*)$/);
    if (kv) data[kv[1]] = kv[2].replace(/^"(.*)"$/, '$1').replace(/\\"/g, '"');
  }
  return { data, body: text.slice(m[0].length) };
};

const walk = (dir, base = dir) =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (['node_modules', '.vitepress', '.github', 'public'].includes(name)) return [];
    return statSync(full).isDirectory() ? walk(full, base) : full.endsWith('.md') ? [full.slice(base.length + 1)] : [];
  });

const fileOf = (link) => (link === '/' ? 'index.md' : `${link.replace(/^\//, '').replace(/\/$/, '')}${link.endsWith('/') ? '/index' : ''}.md`);

export function buildLlms({ srcDir, outDir, sidebar, host }) {
  const skip = new Set(['README.md', '404.md', 'api/[operation].md']);
  const pages = walk(srcDir).filter((f) => !skip.has(f));
  for (const f of pages) {
    mkdirSync(dirname(join(outDir, f)), { recursive: true });
    const { body } = frontMatter(readFileSync(join(srcDir, f), 'utf8'));
    writeFileSync(join(outDir, f), body.replace(/^\n+/, ''));
  }
  const url = (f) => `${host}/${f}`;
  const lines = [
    '# Armith',
    '',
    '> Identity verification (KYC) API: ID document reading, selfie face match, liveness, webhooks, multi-tenant. Türkiye and the EU.',
    '',
    `Docs: ${host}`,
    `OpenAPI: ${host}/openapi.yaml`,
    `Full text of every page: ${host}/llms-full.txt`,
    ''
  ];
  const full = ['# Armith documentation', ''];
  const seen = new Set();
  for (const group of sidebar['/'] || []) {
    lines.push(`## ${group.text}`);
    for (const item of group.items) {
      const f = fileOf(item.link);
      if (!existsSync(join(srcDir, f)) || seen.has(f)) continue;
      seen.add(f);
      const { data, body } = frontMatter(readFileSync(join(srcDir, f), 'utf8'));
      lines.push(`- [${item.text}](${url(f)})${data.description ? `: ${data.description}` : ''}`);
      full.push(`<!-- ${url(f)} -->`, body.replace(/^\n+/, '').trim(), '', '---', '');
    }
    lines.push('');
  }
  lines.push(RULES);
  writeFileSync(join(outDir, 'llms.txt'), lines.join('\n'));
  writeFileSync(join(outDir, 'llms-full.txt'), full.join('\n'));
  return { pages: pages.length, indexed: seen.size };
}
