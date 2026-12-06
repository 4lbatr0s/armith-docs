/**
 * The operations of public/openapi.yaml in one flat shape, shared by the request tester generator and the
 * one-page-per-endpoint generator, so an endpoint is described in the spec and nowhere else.
 */
const METHODS = ['get', 'post', 'put', 'patch', 'delete'];

export const operationId = (op) => `${op.method}-${op.path}`.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();

const authOf = (op) => {
  const names = new Set((op.security || []).flatMap((s) => Object.keys(s)));
  if (names.has('apiKeyAuth') && names.has('captureSession')) return 'apiKeyOrSession';
  if (names.has('apiKeyAuth')) return 'apiKey';
  if (names.has('captureSession')) return 'captureSession';
  return 'none';
};

export function operations(spec) {
  const out = [];
  for (const [path, item] of Object.entries(spec.paths)) {
    for (const method of METHODS) {
      const op = item[method];
      if (!op) continue;
      const params = [...(item.parameters || []), ...(op.parameters || [])].filter((p) => p.in === 'path');
      const bodyExample = op.requestBody?.content?.['application/json']?.example;
      const responses = [];
      for (const [status, resp] of Object.entries(op.responses || {})) {
        for (const ex of Object.values(resp.content?.['application/json']?.examples || {})) {
          responses.push({ status: Number(status), label: ex.summary || status, body: ex.value });
        }
      }
      out.push({
        tag: op.tags?.[0] || 'Other',
        summary: op.summary || '',
        description: (op.description || '').trim(),
        method: method.toUpperCase(),
        path,
        auth: authOf(op),
        body: bodyExample === undefined ? undefined : JSON.stringify(bodyExample, null, 2),
        pathParams: params.map((p) => ({ name: p.name, example: p.example, description: p.description })),
        responses
      });
    }
  }
  return out;
}
