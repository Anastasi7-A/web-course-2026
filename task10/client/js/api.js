// client/js/api.js — единственный модуль, который знает про сервер
const BASE_URL = 'http://localhost:3001';

async function request(path, options = {}) {
    let res;
    try {
        res = await fetch(BASE_URL + path, {
            headers: { 'Content-Type': 'application/json' },
            ...options,
        });
    } catch {
        throw new Error('Сервер недоступен. Запусти backend: npm start в папке server/');
    }

    const data = await res.json().catch(() => null);
    if (!res.ok) {

        throw new Error(data?.error || `Ошибка сервера (${res.status})`);
    }
    return data;
}

export const getCategories = () => request('/categories');

export const createCategory = (category) =>
    request('/categories', { method: 'POST', body: JSON.stringify(category) });

export function getTransactions(filters = {}) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
        if (value) params.set(key, value);
    }
    const qs = params.toString();
    return request('/transactions' + (qs ? `?${qs}` : ''));
}

export const createTransaction = (t) =>
    request('/transactions', { method: 'POST', body: JSON.stringify(t) });

export const updateTransaction = (id, t) =>
    request(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(t) });

export const deleteTransaction = (id) =>
    request(`/transactions/${id}`, { method: 'DELETE' });