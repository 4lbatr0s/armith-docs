<script setup>
import { ref, computed, watch, onMounted } from 'vue';
// Generated from public/openapi.yaml by scripts/gen-playground.mjs (runs before docs:dev and docs:build).
import playground from '../generated/playground.json';

const PLAYGROUND_ENDPOINTS = playground.endpoints;
const PLAYGROUND_TAG_ORDER = playground.tagOrder;

// Only these hosts can receive a key from this page. A free text field would let a pasted link or a
// typo send a key to any server. Add a host here only when it exists and answers.
const SANDBOX_URL = import.meta.env.VITE_BACKEND_URL || 'https://armith.mountain42.dev';
const BASE_URLS = [{ label: 'Sandbox', value: SANDBOX_URL }];
const baseUrl = ref(SANDBOX_URL);
// Another site must not show this form inside a frame (clickjacking on a form that takes a key).
const framed = ref(false);
onMounted(() => {
  framed.value = window.top !== window.self;
});
const apiKey = ref('');
const sessionToken = ref('');
const selectedId = ref(PLAYGROUND_ENDPOINTS[0].id);
const method = ref('GET');
const pathField = ref('/health');
const body = ref('');
const pathParamValues = ref({});
const loading = ref(false);
const liveResponse = ref('');
const selectedSuccessIx = ref(0);
const selectedErrorIx = ref(0);

const byTag = computed(() => {
  const map = Object.fromEntries(PLAYGROUND_TAG_ORDER.map((t) => [t, []]));
  for (const ep of PLAYGROUND_ENDPOINTS) {
    if (!map[ep.tag]) map[ep.tag] = [];
    map[ep.tag].push(ep);
  }
  return map;
});

const selectedEndpoint = computed(() =>
  PLAYGROUND_ENDPOINTS.find((e) => e.id === selectedId.value)
);

const showPathParams = computed(
  () => !!(selectedEndpoint.value && selectedEndpoint.value.pathParams?.length)
);

const jsonBodyUsesLargeEditor = computed(() => {
  const m = method.value;
  const hasBodyText = !!body.value.trim();
  const isBareMethod = m === 'GET' || m === 'HEAD' || m === 'DELETE';
  return !isBareMethod || hasBodyText;
});

function colonPrefix(name) {
  return ':' + name;
}

function resolvePathFromParams(ep, params) {
  let pth = ep.path;
  for (const pr of ep.pathParams || []) {
    const raw = params[pr.name]?.trim?.() ?? '';
    if (raw) pth = pth.replace(`:${pr.name}`, encodeURIComponent(raw));
  }
  return pth;
}

function syncFromEndpoint() {
  const ep = selectedEndpoint.value;
  if (!ep) return;
  method.value = ep.method;
  const pv = {};
  for (const p of ep.pathParams || []) pv[p.name] = p.example ?? '';
  pathParamValues.value = pv;
  pathField.value = resolvePathFromParams(ep, pv);
  body.value = ep.body ?? '';
  selectedSuccessIx.value = 0;
  selectedErrorIx.value = 0;
}

watch(selectedId, syncFromEndpoint, { immediate: true });

watch(
  pathParamValues,
  () => {
    const ep = selectedEndpoint.value;
    if (!ep) return;
    pathField.value = resolvePathFromParams(ep, pathParamValues.value);
  },
  { deep: true }
);

const activeExamples = computed(() => selectedEndpoint.value?.responseExamples ?? []);
const successExamples = computed(() => activeExamples.value.filter((ex) => Number(ex.status) < 400));
const errorExamples = computed(() => activeExamples.value.filter((ex) => Number(ex.status) >= 400));

const successPreview = computed(() => {
  const ex = successExamples.value[selectedSuccessIx.value];
  if (!ex || ex.body === undefined) return '—';
  return JSON.stringify(ex.body, null, 2);
});

const errorPreview = computed(() => {
  const ex = errorExamples.value[selectedErrorIx.value];
  if (!ex || ex.body === undefined) return '—';
  return JSON.stringify(ex.body, null, 2);
});

function authNote(ep) {
  if (!ep) return '';
  if (ep.auth === 'none') return 'No authentication required.';
  if (ep.auth === 'captureSession') return 'Send a capture token in X-Verification-Session. API keys are rejected on this route.';
  if (ep.auth === 'apiKeyOrSession') return 'Send your API key in x-api-key, or a capture token in X-Verification-Session.';
  return 'Send your API key in x-api-key.';
}

const shq = (text) => `'${String(text).replace(/'/g, `'\\''`)}'`;
const curlCommand = computed(() => {
  const base = baseUrl.value.replace(/\/+$/, '');
  const p = pathField.value.startsWith('/') ? pathField.value : `/${pathField.value}`;
  const m = method.value.toUpperCase();
  // The real key is never written into the command: it reads it from an environment variable.
  const lines = [`curl -X ${m} ${shq(base + p)}`, `  -H "x-api-key: $ARMITH_API_KEY"`];
  if (!['GET', 'HEAD'].includes(m) && body.value.trim()) {
    lines.push(`  -H 'Content-Type: application/json'`, `  -d ${shq(body.value)}`);
  }
  return lines.join(' \\\n');
});
const copied = ref(false);
async function copyCurl() {
  try {
    await navigator.clipboard.writeText(curlCommand.value);
    copied.value = true;
    setTimeout(() => (copied.value = false), 1600);
  } catch {
    copied.value = false;
  }
}

function pickEndpoint(ep) {
  selectedId.value = ep.id;
}

function methodClass(methodName) {
  const key = String(methodName || 'get').toLowerCase();
  return `api-playground-method-badge api-playground-method-${key}`;
}

function pathParamValue(name) {
  return pathParamValues.value[name] ?? '';
}

function setPathParam(name, ev) {
  const v = typeof ev === 'string' ? ev : ev?.target?.value ?? '';
  pathParamValues.value = { ...pathParamValues.value, [name]: v };
}

async function sendRequest() {
  loading.value = true;
  liveResponse.value = '';

  try {
    if (pathField.value.includes(':')) {
      liveResponse.value =
        'Cannot send: URL still contains a path placeholder (:param). Fill all path parameter fields.';
      loading.value = false;
      return;
    }

    const base = baseUrl.value.replace(/\/+$/, '');
    const p = pathField.value.startsWith('/') ? pathField.value : `/${pathField.value}`;
    const url = `${base}${p}`;

    const headers = {};
    const m = method.value.toUpperCase();
    if (apiKey.value.trim()) headers['x-api-key'] = apiKey.value.trim();
    if (sessionToken.value.trim()) headers['X-Verification-Session'] = sessionToken.value.trim();
    const hasBody = !['GET', 'HEAD'].includes(m) && body.value.trim().length > 0;
    if (hasBody) headers['Content-Type'] = 'application/json';

    // No cookies, no cache, no referrer, no redirects: the key goes to this host only.
    const init = { method: m, headers, credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', redirect: 'error' };
    if (hasBody) init.body = body.value;

    const res = await fetch(url, init);
    const text = await res.text();
    let formatted = text;
    try {
      formatted = JSON.stringify(JSON.parse(text), null, 2);
    } catch {
      formatted = text;
    }
    liveResponse.value = `HTTP ${res.status} ${res.statusText}\n\n${formatted}`;
  } catch (error) {
    liveResponse.value = `Request failed: ${error.message}`;
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <p v-if="framed" class="api-playground-auth-hint">
    For your safety, this tester does not run inside another page. Open it directly on the Armith docs site.
  </p>
  <div v-else class="api-playground-root">
    <section class="api-playground-panel">
      <h3 class="api-playground-heading">Credentials</h3>
      <div class="api-playground-grid-2">
        <label class="api-playground-field">
          <span>API key (<code>x-api-key</code>)</span>
          <input v-model="apiKey" type="password" autocomplete="off" placeholder="ak_live_…" />
        </label>
        <label class="api-playground-field">
          <span>Capture token (<code>X-Verification-Session</code>)</span>
          <input v-model="sessionToken" type="password" autocomplete="off" placeholder="Capture session token" />
        </label>
      </div>
      <label class="api-playground-field">
        <span>Base URL</span>
        <select v-model="baseUrl" class="api-playground-select">
          <option v-for="b in BASE_URLS" :key="b.value" :value="b.value">{{ b.label }}: {{ b.value }}</option>
        </select>
      </label>
      <p class="api-playground-auth-hint">Use test keys (<code>ak_test_…</code>) only. Keys stay in this tab and are never stored. If the sandbox blocks calls from this page (CORS), use <strong>Copy as curl</strong> and run the call in your terminal.</p>
    </section>

    <div class="api-playground-layout">
      <div class="api-playground-catalog" role="navigation" aria-label="All REST endpoints">
        <h3 class="api-playground-catalog-title">Endpoints</h3>
        <p class="api-playground-catalog-meta">{{ PLAYGROUND_ENDPOINTS.length }} operations</p>
        <template v-for="tag in PLAYGROUND_TAG_ORDER" :key="tag">
          <div v-if="(byTag[tag] || []).length" class="api-playground-tag-block">
            <h4 class="api-playground-tag-title">{{ tag }}</h4>
            <ul class="api-playground-endpoint-list">
              <li v-for="ep in byTag[tag]" :key="ep.id">
                <button
                  type="button"
                  class="api-playground-endpoint-btn"
                  :class="{ 'is-active': ep.id === selectedId }"
                  @click="pickEndpoint(ep)"
                >
                  <span class="api-playground-endpoint-row">
                    <span class="api-playground-mini-method">{{ ep.method }}</span>
                    <code class="api-playground-endpoint-path">{{ ep.path }}</code>
                  </span>
                  <span class="api-playground-endpoint-title">{{ ep.title }}</span>
                </button>
              </li>
            </ul>
          </div>
        </template>
      </div>

      <div class="api-playground-main">
        <section class="api-playground-panel">
          <h3 class="api-playground-heading">Request</h3>

          <p v-if="selectedEndpoint" class="api-playground-desc">{{ selectedEndpoint.description }}</p>
          <p v-if="selectedEndpoint" class="api-playground-auth-hint">{{ authNote(selectedEndpoint) }}</p>

          <div v-if="showPathParams" class="api-playground-path-params">
            <div v-for="p in selectedEndpoint.pathParams" :key="p.name" class="api-playground-field">
              <div class="api-playground-path-label">
                Segment <code>{{ colonPrefix(p.name) }}</code>
                <span v-if="p.description"> · {{ p.description }}</span>
              </div>
              <input
                type="text"
                spellcheck="false"
                :value="pathParamValue(p.name)"
                @input="setPathParam(p.name, $event)"
              />
            </div>
          </div>

          <div class="api-playground-method-row">
            <span :class="methodClass(method)">{{ method }}</span>
            <label class="api-playground-field api-playground-path-grow">
              <span>Request URL — path plus optional query string</span>
              <input v-model="pathField" type="text" spellcheck="false" />
            </label>
          </div>

          <label v-if="jsonBodyUsesLargeEditor" class="api-playground-field">
            <span>JSON body</span>
            <textarea v-model="body" rows="12" spellcheck="false" class="api-playground-code"></textarea>
          </label>
          <label v-else class="api-playground-field">
            <span>JSON body (optional for DELETE)</span>
            <textarea
              v-model="body"
              rows="6"
              spellcheck="false"
              class="api-playground-code"
              placeholder="Usually empty for GET/DELETE"
            ></textarea>
          </label>

          <div class="api-playground-actions">
            <button type="button" class="armith-btn-primary api-playground-send" :disabled="loading" @click="sendRequest">
              {{ loading ? 'Sending…' : 'Send request' }}
            </button>
            <button type="button" class="api-playground-tab" @click="copyCurl">{{ copied ? 'Copied' : 'Copy as curl' }}</button>
          </div>
        </section>

        <section class="api-playground-panel api-playground-panel-dark">
          <h3 class="api-playground-heading">Reference responses</h3>
          <p class="api-playground-desc">
            When you select an endpoint below, expected success and error response examples appear in separate panels.
          </p>

          <div class="api-playground-response-grid">
            <section class="api-playground-response-card is-success">
              <h4 class="api-playground-response-title">Success response</h4>
              <div v-if="successExamples.length" class="api-playground-tabs">
                <button
                  v-for="(ex, i) in successExamples"
                  :key="`s-${i}`"
                  type="button"
                  class="api-playground-tab is-success"
                  :class="{ 'is-active': selectedSuccessIx === i }"
                  @click="selectedSuccessIx = i"
                >
                  {{ ex.status }} — {{ ex.label }}
                </button>
              </div>
              <pre class="api-playground-pre">{{ successPreview }}</pre>
            </section>

            <section class="api-playground-response-card is-error">
              <h4 class="api-playground-response-title">Error response</h4>
              <div v-if="errorExamples.length" class="api-playground-tabs">
                <button
                  v-for="(ex, i) in errorExamples"
                  :key="`e-${i}`"
                  type="button"
                  class="api-playground-tab is-error"
                  :class="{ 'is-active': selectedErrorIx === i }"
                  @click="selectedErrorIx = i"
                >
                  {{ ex.status }} — {{ ex.label }}
                </button>
              </div>
              <pre class="api-playground-pre">{{ errorPreview }}</pre>
            </section>
          </div>
        </section>

        <section class="api-playground-panel">
          <h3 class="api-playground-heading">Live response</h3>
          <pre class="api-playground-pre api-playground-live">{{ liveResponse || '… Send a request to see status, headers (via browser), and body here.' }}</pre>
        </section>
      </div>
    </div>
  </div>
</template>
