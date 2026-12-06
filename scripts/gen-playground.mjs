#!/usr/bin/env node
/**
 * Builds the REST tester's endpoint list from public/openapi.yaml, so the spec is the only place an
 * endpoint is described. Output: .vitepress/generated/playground.json (not committed). Runs before
 * `docs:dev` and `docs:build`.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { load } from 'js-yaml';

const METHODS = ['get', 'post', 'put', 'patch', 'delete'];
const spec = load(readFileSync('public/openapi.yaml', 'utf8'));

const authOf = (op) => {
  const names = new Set((op.security || []).flatMap((s) => Object.keys(s)));
  if (names.has('apiKeyAuth') && names.has('captureSession')) return 'apiKeyOrSession';
  if (names.has('apiKeyAuth')) return 'apiKey';
  if (names.has('captureSession')) return 'captureSession';
  return 'none';
};

const endpoints = [];
for (const [path, item] of Object.entries(spec.paths)) {
  for (const method of METHODS) {
    const op = item[method];
    if (!op) continue;
    const params = [...(item.parameters || []), ...(op.parameters || [])].filter((p) => p.in === 'path');
    const bodyExample = op.requestBody?.content?.['application/json']?.example;
    const responseExamples = [];
    for (const [status, resp] of Object.entries(op.responses || {})) {
      const examples = resp.content?.['application/json']?.examples || {};
      for (const ex of Object.values(examples)) responseExamples.push({ status: Number(status), label: ex.summary || status, body: ex.value });
    }
    endpoints.push({
      id: `${method}-${path}`.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase(),
      tag: op.tags?.[0] || 'Other',
      title: op.summary || `${method.toUpperCase()} ${path}`,
      description: (op.description || '').trim(),
      method: method.toUpperCase(),
      path: path.replace(/\{([^}]+)\}/g, ':$1'),
      auth: authOf(op),
      body: bodyExample === undefined ? undefined : JSON.stringify(bodyExample, null, 2),
      pathParams: params.map((p) => ({ name: p.name, example: p.example, description: p.description })),
      responseExamples
    });
  }
}

mkdirSync('.vitepress/generated', { recursive: true });
writeFileSync('.vitepress/generated/playground.json', JSON.stringify({ tagOrder: (spec.tags || []).map((t) => t.name), endpoints }));
console.log(`playground: ${endpoints.length} endpoints from public/openapi.yaml`);
