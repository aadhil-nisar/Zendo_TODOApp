const BASE_URL = process.env.REACT_APP_API_URL || '/api';

const request = async (path, options = {}) => {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data;
};

export const todoService = {
  getAll: () => request('/todos'),

  create: (payload) =>
    request('/todos', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  update: (id, payload) =>
    request(`/todos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),

  toggleDone: (id) =>
    request(`/todos/${id}/done`, {
      method: 'PATCH'
    }),

  delete: (id) =>
    request(`/todos/${id}`, {
      method: 'DELETE'
    })
};