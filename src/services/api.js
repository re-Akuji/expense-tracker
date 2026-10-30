const BASE_URL = import.meta.env.VITE_API_URL;

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Cannot reach the server. Is the API running?');
  }

  if (response.status === 204) return null;

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.message || 'Something went wrong.');
    error.status = response.status;
    error.errors = data.errors || {};
    throw error;
  }

  return data;
}

export const getExpenses = (date) =>
  request(`/expenses?date=${encodeURIComponent(date)}`);
export const getCategories = () => request('/categories');

export const createExpense = (payload) =>
  request('/expenses', { method: 'POST', body: JSON.stringify(payload) });

export const deleteExpense = (id) =>
  request(`/expenses/${id}`, { method: 'DELETE' });
