export const getAuthToken = () => localStorage.getItem('etlab_token');
export const setAuthToken = (token) => localStorage.setItem('etlab_token', token);
export const removeAuthToken = () => localStorage.removeItem('etlab_token');

export const getCurrentUser = () => {
  const user = localStorage.getItem('etlab_user');
  return user ? JSON.parse(user) : null;
};

export const setCurrentUser = (user) => {
  localStorage.setItem('etlab_user', JSON.stringify(user));
};

export const removeCurrentUser = () => {
  localStorage.removeItem('etlab_user');
};

export const logout = () => {
  removeAuthToken();
  removeCurrentUser();
  window.location.href = '/login';
};

/**
 * Custom fetch wrapper that automatically appends the JWT token and handles auth errors.
 */
export const apiFetch = async (url, options = {}) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401 || response.status === 403) {
    // If the token is invalid or expired, clear storage and redirect
    removeAuthToken();
    removeCurrentUser();
    // Redirect only if not already on the login page to avoid infinite reload
    if (!window.location.pathname.includes('/login')) {
      window.location.href = '/login';
    }
    throw new Error('Session expired or unauthorized access');
  }

  return response;
};
