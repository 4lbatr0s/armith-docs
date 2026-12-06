#!/usr/bin/env node
/**
 * Builds the REST tester's endpoint list from public/openapi.yaml, so the spec is the only place an
 * endpoint is described. Output: .vitepress/generated/playground.json (not committed). Runs before
 * `docs:dev` and `docs:build`.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { load } from 'js-yaml';

import { operationId, operations } from './operations.mjs';

const spec = load(readFileSync('public/openapi.yaml', 'utf8'));

const endpoints = operations(spec).map((op) => ({
  id: operationId(op),
  tag: op.tag,
  title: op.summary || `${op.method} ${op.path}`,
  description: op.description,
  method: op.method,
  path: op.path.replace(/\{([^}]+)\}/g, ':$1'),
  auth: op.auth,
  body: op.body,
  pathParams: op.pathParams,
  responseExamples: op.responses
}));

mkdirSync('.vitepress/generated', { recursive: true });
writeFileSync('.vitepress/generated/playground.json', JSON.stringify({ tagOrder: (spec.tags || []).map((t) => t.name), endpoints }));
console.log(`playground: ${endpoints.length} endpoints from public/openapi.yaml`);
