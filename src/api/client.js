// All calls to the server go through this file

async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    credentials: 'same-origin',
    ...options,
    headers: {
      'X-Requested-With': 'portfolio',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });

  let data = {};
  try {
    data = await res.json();
  } catch {
    /* no body */
  }

  if (!res.ok) {
    const error = new Error(data.error || 'Something went wrong. Please try again.');
    error.status = res.status;
    throw error;
  }
  return data;
}

export const fetchContent = () => request('/content');
export const me = () => request('/auth/me');
export const login = (credentials) =>
  request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) });
export const logout = () => request('/auth/logout', { method: 'POST' });
export const saveContent = (content) =>
  request('/content', { method: 'PUT', body: JSON.stringify({ content }) });
