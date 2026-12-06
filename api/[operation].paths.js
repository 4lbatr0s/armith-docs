/**
 * One reference page per API operation, generated from public/openapi.yaml (dynamic route:
 * /api/<operation>). The spec is the only place an endpoint is described. Each page has the
 * request, the response examples and a call in curl, JavaScript and Python.
 */
import { readFileSync } from 'node:fs';
import { load } from 'js-yaml';
import { operationId, operations } from '../scripts/operations.mjs';

const BASE = 'https://armith-backend-live.onrender.com';

const json = (value) => JSON.stringify(value, null, 2);

function authText(auth) {
  if (auth === 'none') return 'No authentication.';
  if (auth === 'captureSession') return 'Send a capture token in the `X-Verification-Session` header. API keys are rejected on this route.';
  if (auth === 'apiKeyOrSession') return 'Send your API key in `x-api-key`, or a capture token in `X-Verification-Session`.';
  return 'Send your API key in the `x-api-key` header.';
}

function samples(op) {
  const url = `${BASE}${op.path.replace(/\{([^}]+)\}/g, (_, n) => `<${n}>`)}`;
  const keyHeader = op.auth === 'captureSession' ? ['X-Verification-Session', '$ARMITH_CAPTURE_TOKEN'] : ['x-api-key', '$ARMITH_API_KEY'];
  const hasAuth = op.auth !== 'none';
  const body = op.body;

  const curl = [`curl -X ${op.method} "${url}"`];
  if (hasAuth) curl.push(`  -H "${keyHeader[0]}: ${keyHeader[1]}"`);
  if (body) curl.push(`  -H "Content-Type: application/json"`, `  -d '${body.replace(/'/g, `'\\''`)}'`);

  const envName = op.auth === 'captureSession' ? 'ARMITH_CAPTURE_TOKEN' : 'ARMITH_API_KEY';
  const js = [`const res = await fetch("${url}", {`, `  method: "${op.method}",`];
  const jsHeaders = [];
  if (hasAuth) jsHeaders.push(`    "${keyHeader[0]}": process.env.${envName}`);
  if (body) jsHeaders.push(`    "Content-Type": "application/json"`);
  if (jsHeaders.length) js.push(`  headers: {`, jsHeaders.join(',\n'), `  },`);
  if (body) js.push(`  body: JSON.stringify(${body.split('\n').join('\n  ')})`);
  js.push(`});`, `console.log(res.status, await res.json());`);

  const py = [`import os, requests`, ``, `res = requests.request(`, `    "${op.method}",`, `    "${url}",`];
  const pyHeaders = [];
  if (hasAuth) pyHeaders.push(`"${keyHeader[0]}": os.environ["${envName}"]`);
  if (pyHeaders.length) py.push(`    headers={${pyHeaders.join(', ')}},`);
  if (body) py.push(`    json=${body.replace(/\btrue\b/g, 'True').replace(/\bfalse\b/g, 'False').replace(/\bnull\b/g, 'None').split('\n').join('\n    ')},`);
  py.push(`)`, `print(res.status_code, res.json())`);

  return ['::: code-group', '', '```bash [curl]', curl.join(' \\\n'), '```', '', '```js [JavaScript]', js.join('\n'), '```', '', '```python [Python]', py.join('\n'), '```', '', ':::'].join('\n');
}

function page(op) {
  const out = [
    `# ${op.summary || `${op.method} ${op.path}`}`,
    '',
    `<span class="armith-method armith-method-${op.method.toLowerCase()}">${op.method}</span> \`${op.path}\``,
    ''
  ];
  if (op.description) out.push(op.description.trim(), '');
  out.push('## Authentication', '', authText(op.auth), '');
  if (op.pathParams.length) {
    out.push('## Path parameters', '', '| Name | Description |', '|---|---|');
    for (const p of op.pathParams) out.push(`| \`${p.name}\` | ${(p.description || '').replace(/\|/g, '\\|') || '—'}${p.example ? ` Example: \`${p.example}\`.` : ''} |`);
    out.push('');
  }
  out.push('## Example request', '', samples(op), '');
  if (op.body) out.push('## Request body', '', '```json', op.body, '```', '');
  out.push('## Responses', '');
  if (!op.responses.length) out.push('See the status codes in [Error codes](/reference/error-codes).', '');
  for (const r of op.responses) {
    out.push(`### ${r.status}: ${r.label}`, '', '```json', json(r.body), '```', '');
  }
  out.push('Errors are listed in [Error codes](/reference/error-codes). Try this call in the [request tester](/api-reference#live-api-playground).', '');
  return out.join('\n');
}

export default {
  paths() {
    const spec = load(readFileSync('public/openapi.yaml', 'utf8'));
    return operations(spec).map((op) => ({
      // title and description reach the page through transformPageData in .vitepress/config.mjs
      params: { operation: operationId(op), title: op.summary || `${op.method} ${op.path}`, description: `${op.method} ${op.path}: ${op.summary || ''}`.trim() },
      content: page(op)
    }));
  }
};
