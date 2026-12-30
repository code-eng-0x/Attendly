const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace(/\/$/, '');
const TOKEN_KEY = 'attendly_token';

export class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export async function request(path, { method = 'GET', body, token, ...options } = {}) {
  const headers = new Headers(options.headers);
  if (body !== undefined) headers.set('Content-Type', 'application/json');
  const authToken = token === null ? null : token ?? localStorage.getItem(TOKEN_KEY);
  if (authToken) headers.set('Authorization', `Bearer ${authToken}`);

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body)
    });
  } catch {
    throw new ApiError('Could not reach Attendly. Check your connection and API URL.', 0, 'NETWORK_ERROR');
  }

  if (response.status === 204) return null;
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && authToken) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event('attendly:unauthorized'));
    }
    throw new ApiError(
      payload?.error?.message || 'Something went wrong. Please try again.',
      response.status,
      payload?.error?.code || 'REQUEST_FAILED'
    );
  }
  return payload?.data;
}

export const authApi = {
  register: (body) => request('/auth/register', { method: 'POST', body, token: null }),
  login: (body) => request('/auth/login', { method: 'POST', body, token: null }),
  logout: () => request('/auth/logout', { method: 'POST' })
};

export function resourceApi(path) {
  return {
    list: (query = '') => request(`${path}${query}`),
    create: (body) => request(path, { method: 'POST', body }),
    update: (id, body) => request(`${path}/${id}`, { method: 'PUT', body }),
    remove: (id) => request(`${path}/${id}`, { method: 'DELETE' })
  };
}

export { API_URL, TOKEN_KEY };
