const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';

async function request(path, options = {}) {
  const { token, ...fetchOptions } = options;
  const headers = { ...(fetchOptions.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  const isFormData = typeof FormData !== 'undefined' && fetchOptions.body instanceof FormData;
  if (fetchOptions.body && !isFormData && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...fetchOptions,
    headers,
  });
  const contentType = response.headers.get('content-type') || '';
  const result = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message = typeof result === 'object' && result !== null
      ? result.detail || result.message
      : result;
    const error = new Error(
      Array.isArray(message)
        ? message.map((entry) => entry.msg || String(entry)).join(' ')
        : message || `Request failed (${response.status}).`
    );
    error.status = response.status;
    throw error;
  }

  return result;
}

export const api = {
  auth: {
    login: async ({ email, password }) => {
      const body = new URLSearchParams({ username: email, password });
      return request('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
    },
    signup: async ({ full_name, email, password }) =>
      request('/users/', {
        method: 'POST',
        body: JSON.stringify({ full_name, email, password }),
      }),
    me: async (token) => request('/auth/me', { token }),
  },
  expenses: {
    list: async (token) => request('/expenses/', { token }),
    extract: async (file, token) => {
      const body = new FormData();
      body.append('file', file);
      return request('/expenses/extract', {
        method: 'POST',
        token,
        body,
      });
    },
    confirm: async (expense, token) =>
      request('/expenses/confirm', {
        method: 'POST',
        token,
        body: JSON.stringify(expense),
      }),
  },
};
