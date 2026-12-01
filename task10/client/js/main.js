// client/js/main.js — состояние, обработчики, связка api и ui
import * as api from './api.js';
import * as ui from './ui.js';

const $ = (id) => document.getElementById(id);
const FILTERS_KEY = 'finance.filters';   // в localStorage — только настройки!
const THEME_KEY = 'finance.theme';

let categories = [];
let currentTransactions = [];
let editingId = null;
let filters = JSON.parse(localStorage.getItem(FILTERS_KEY) || '{}');

const saveFilters = () => localStorage.setItem(FILTERS_KEY, JSON.stringify(filters));

async function loadCategories() {
    try {
        categories = await api.getCategories();
        ui.renderFilterCategories(categories, filters.category_id);
        const prev = $('form-category').value;
        ui.renderFormCategories(categories, $('form-type').value);
        if (prev) $('form-category').value = prev;
    } catch (err) {
        ui.showMessage(err.message, true);
    }
}

async function loadTransactions() {
    try {
        currentTransactions = await api.getTransactions(filters);
        ui.renderTransactions(currentTransactions);
        ui.renderSummary(currentTransactions);
    } catch (err) {
        ui.showMessage(err.message, true);
    }
}

function resetTransactionForm() {
    editingId = null;
    ui.resetForm();
    ui.renderFormCategories(categories, $('form-type').value);
}

$('filters-apply').addEventListener('click', async () => {
    filters = {
        category_id: $('filter-category').value,
        type: $('filter-type').value,
        from: $('filter-from').value,
        to: $('filter-to').value,
    };
    saveFilters();
    await loadTransactions();
});

$('filters-reset').addEventListener('click', async () => {
    filters = {};
    saveFilters();
    $('filter-type').value = '';
    $('filter-category').value = '';
    $('filter-from').value = '';
    $('filter-to').value = '';
    await loadTransactions();
});

$('form-type').addEventListener('change', () => {
    ui.renderFormCategories(categories, $('form-type').value);
});

$('transaction-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const amount = Number($('form-amount').value);
    const categoryId = Number($('form-category').value);
    const date = $('form-date').value;
    const comment = $('form-comment').value.trim();

    if (!Number.isFinite(amount) || amount <= 0) {
        return ui.showMessage('Сумма должна быть числом больше 0', true);
    }
    if (!categoryId) return ui.showMessage('Выбери категорию', true);
    if (!date) return ui.showMessage('Укажи дату', true);

    const payload = { amount, category_id: categoryId, date, comment: comment || null };

    try {
        if (editingId) {
            await api.updateTransaction(editingId, payload);
            ui.showMessage('Операция обновлена');
        } else {
            await api.createTransaction(payload);
            ui.showMessage('Операция добавлена');
        }
        resetTransactionForm();
        await loadTransactions();
    } catch (err) {
        ui.showMessage(err.message, true);
    }
});

$('form-cancel').addEventListener('click', resetTransactionForm);

$('transactions-body').addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const id = Number(btn.dataset.id);

    if (btn.dataset.action === 'delete') {
        if (!confirm(`Удалить операцию #${id}?`)) return;
        try {
            await api.deleteTransaction(id);
            ui.showMessage('Операция удалена');
            if (editingId === id) resetTransactionForm();
            await loadTransactions();
        } catch (err) {
            ui.showMessage(err.message, true);
        }
        return;
    }

    const t = currentTransactions.find((x) => x.id === id);
    if (!t) return;
    editingId = id;
    $('form-type').value = t.category_type;
    ui.renderFormCategories(categories, t.category_type);
    ui.fillForm(t);
    $('form-category').value = String(t.category_id);
    $('transaction-form').scrollIntoView({ behavior: 'smooth' });
});

$('category-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('category-name').value.trim();
    const type = $('category-type').value;
    if (!name) return ui.showMessage('Название категории не может быть пустым', true);
    try {
        await api.createCategory({ name, type });
        ui.showMessage(`Категория «${name}» создана`);
        $('category-form').reset();
        await loadCategories();
    } catch (err) {
        ui.showMessage(err.message, true);
    }
});

$('theme-toggle').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, next);
    ui.applyTheme(next);
});

async function init() {
    ui.applyTheme(localStorage.getItem(THEME_KEY) || 'light');
    $('filter-type').value = filters.type || '';
    $('filter-from').value = filters.from || '';
    $('filter-to').value = filters.to || '';
    $('form-date').value = new Date().toISOString().slice(0, 10);

    await loadCategories();
    if (filters.category_id && !categories.some((c) => c.id === Number(filters.category_id))) {
        delete filters.category_id;
        saveFilters();
        $('filter-category').value = '';
    }
    await loadTransactions();
}

init();