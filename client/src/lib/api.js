/**
 * RAY BUZZ API client.
 *
 * One place for every network call. All requests go to /api (Vite proxies this
 * to the Express server in development; in production the server serves the
 * build itself). The browser uses an owner session token for admin requests.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';
const ADMIN_TOKEN_KEY = 'raybuzz.admin.token';

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'NETWORK_ERROR' } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function request(path, { method = 'GET', body, signal, auth = false, timeoutMs = 20000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const onAbort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  else if (signal) signal.addEventListener('abort', onAbort, { once: true });

  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = getAdminToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });

    const text = await response.text();
    const data = safeJson(text);

    if (!response.ok) {
      throw new ApiError(data?.error ?? `Request failed (${response.status}).`, {
        status: response.status,
        code: data?.code ?? 'REQUEST_FAILED',
      });
    }

    if (!data || typeof data !== 'object') {
      throw new ApiError('The API returned an unreadable response.', { code: 'INVALID_RESPONSE' });
    }
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error.name === 'AbortError') {
      throw new ApiError('The request timed out. Please check your connection and try again.', {
        code: 'TIMEOUT',
      });
    }
    throw new ApiError('Could not reach the server. Make sure the API is running.', {
      code: 'OFFLINE',
    });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/* ── Admin token storage ─────────────────────────────────── */
export function getAdminToken() {
  try {
    return window.localStorage.getItem(ADMIN_TOKEN_KEY) ?? '';
  } catch {
    return '';
  }
}

export function setAdminToken(token) {
  try {
    if (token) window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
    else window.localStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    /* storage may be blocked (private mode) — admin simply won't persist */
  }
}

/* ── Public endpoints ────────────────────────────────────── */
export const api = {
  catalog: (options = {}) => request('/catalog', options),
  chatStatus: (options = {}) => request('/chat/status', options),
  chatWelcome: (options = {}) => request('/chat/welcome', options),
  chat: ({ message, history, signal }) =>
    request('/chat', { method: 'POST', body: { message, history }, signal, timeoutMs: 60000 }),

  /* ── Admin endpoints ───────────────────────────────────── */
  adminStatus: (options = {}) => request('/admin/status', options),
  adminLogin: (password) =>
    request('/admin/login', { method: 'POST', body: { password }, auth: false }),
  adminCatalog: (options = {}) => request('/admin/catalog', { ...options, auth: true }),
  createProduct: (product) =>
    request('/admin/products', { method: 'POST', body: product, auth: true }),
  updateProduct: (id, patch) =>
    request(`/admin/products/${encodeURIComponent(id)}`, { method: 'PATCH', body: patch, auth: true }),
  deleteProduct: (id) =>
    request(`/admin/products/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true }),
  createCategory: (category) =>
    request('/admin/categories', { method: 'POST', body: category, auth: true }),
  updateCategory: (id, patch) =>
    request(`/admin/categories/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: patch,
      auth: true,
    }),
  deleteCategory: (id) =>
    request(`/admin/categories/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true }),
};