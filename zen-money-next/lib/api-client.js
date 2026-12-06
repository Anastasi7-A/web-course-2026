async function request(path, options = {}) {
    let res;
    try {
        res = await fetch(path, {
            headers: { 'Content-Type': 'application/json' },
            ...options,
        });
    } catch {
        throw new Error('Сервер недоступен. Запусти проект: npm run dev');
    }
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error || `Ошибка сервера (${res.status})`);
    return data;
}

export const getCategories = () => request('/api/categories');

export const createCategory = (category) =>
    request('/api/categories', { method: 'POST', body: JSON.stringify(category) });

export function getTransactions(filters = {}) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
        if (value) params.set(key, value);
    }
    const qs = params.toString();
    return request('/api/transactions' + (qs ? `?${qs}` : ''));
}

export const createTransaction = (t) =>
    request('/api/transactions', { method: 'POST', body: JSON.stringify(t) });

export const updateTransaction = (id, t) =>
    request(`/api/transactions/${id}`, { method: 'PUT', body: JSON.stringify(t) });

export const deleteTransaction = (id) =>
    request(`/api/transactions/${id}`, { method: 'DELETE' });

export const getTransaction = (id) => request(`/api/transactions/${id}`);