import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'cartly_auth_token_v1';

export function resolveApiBaseUrl(rawUrl = import.meta.env?.VITE_API_URL) {
  const trimmed = (rawUrl || 'http://localhost:5000/api').trim().replace(/\/+$/, '');
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
}

export function getStoredToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

export function clearStoredToken() {
  setStoredToken('');
}

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data;
  if (Array.isArray(data?.errors) && data.errors.length > 0 && data.errors[0]?.message) {
    return data.errors[0].message;
  }
  if (typeof data?.message === 'string' && data.message.trim()) {
    return data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Server took too long to respond (cold start). Please try again in a moment.';
  }
  if (!error?.response && error?.request) {
    return 'Unable to reach the backend server. Please check your connection or API URL.';
  }
  if (typeof error?.message === 'string' && error.message.trim()) {
    return error.message;
  }
  return fallback;
}

const api = axios.create({
  baseURL: resolveApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error?.config;
    const status = error?.response?.status;
    const method = (config?.method || 'get').toLowerCase();
    const isTransient =
      !error?.response ||
      error?.code === 'ECONNABORTED' ||
      status === 502 ||
      status === 503 ||
      status === 504;

    if (config && method === 'get' && isTransient) {
      const retryCount = config._retryCount || 0;
      if (retryCount < 2) {
        config._retryCount = retryCount + 1;
        await new Promise((resolve) => setTimeout(resolve, 1500 * config._retryCount));
        return api(config);
      }
    }

    const reqUrl = config?.url || '';
    const isAuthAttempt = reqUrl.includes('/auth/login') || reqUrl.includes('/auth/register');

    if (status === 401 && !isAuthAttempt && getStoredToken()) {
      clearStoredToken();
      window.dispatchEvent(new CustomEvent('cartly:unauthorized'));
    }

    error.userMessage = extractErrorMessage(error);
    return Promise.reject(error);
  }
);

export default api;
