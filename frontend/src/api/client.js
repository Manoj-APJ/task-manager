/**
 * Resolves the final API request URL based on environment configuration.
 * Handles:
 * - Empty / undefined VITE_API_BASE_URL (defaults to '/api' for Vite dev proxy or rewrites)
 * - Full domain URLs with or without trailing slashes (e.g., 'https://backend.com', 'https://backend.com/api')
 * - Automatic prevention of duplicate '/api/api' or missing '/api' route prefixes.
 */
export const getApiUrl = (endpoint = '') => {
  const envBase = (import.meta.env?.VITE_API_BASE_URL || '').trim();
  const rawEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

  if (!envBase) {
    return `/api${rawEndpoint.startsWith('/api/') ? rawEndpoint.slice(4) : rawEndpoint}`;
  }

  const cleanBase = envBase.replace(/\/+$/, '');

  // If base already ends with /api and endpoint starts with /api/
  if (cleanBase.endsWith('/api') && rawEndpoint.startsWith('/api/')) {
    return `${cleanBase}${rawEndpoint.slice(4)}`;
  }

  // If base does not end with /api and endpoint does not start with /api/
  if (!cleanBase.endsWith('/api') && !rawEndpoint.startsWith('/api/')) {
    return `${cleanBase}/api${rawEndpoint}`;
  }

  return `${cleanBase}${rawEndpoint}`;
};

export const apiFetch = async (endpoint, options = {}) => {
  let token = null;
  try {
    token = typeof localStorage !== 'undefined' ? localStorage.getItem('token') : null;
  } catch (e) {
    // Ignore restricted localStorage access
  }

  const headers = {
    ...(options.headers || {})
  };

  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const isBlob = typeof Blob !== 'undefined' && options.body instanceof Blob;

  if (!isFormData && !isBlob && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (token && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let body = options.body;
  if (
    body &&
    typeof body === 'object' &&
    !isFormData &&
    !isBlob &&
    headers['Content-Type']?.includes('application/json')
  ) {
    body = JSON.stringify(body);
  }

  const config = {
    ...options,
    headers,
    body
  };

  const targetUrl = getApiUrl(endpoint);
  let response;

  try {
    response = await fetch(targetUrl, config);
  } catch (networkErr) {
    const error = new Error(
      networkErr.message === 'Failed to fetch'
        ? 'Unable to connect to the backend server. Please verify the API URL and CORS settings.'
        : networkErr.message || 'Network request failed'
    );
    error.status = 0;
    error.code = 'NETWORK_ERROR';
    throw error;
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers?.get('content-type') || '';
  let data = null;

  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => null);
  } else {
    const text = await response.text().catch(() => '');
    try {
      data = JSON.parse(text);
    } catch {
      data = text ? { message: text } : null;
    }
  }

  if (!response.ok) {
    const errorMessage =
      data?.error?.message ||
      data?.message ||
      (typeof data === 'string' ? data : null) ||
      response.statusText ||
      `Request failed with status ${response.status}`;

    const errorCode = data?.error?.code || data?.code || 'REQUEST_FAILED';

    const error = new Error(errorMessage);
    error.status = response.status;
    error.code = errorCode;
    error.data = data;
    throw error;
  }

  return data;
};
