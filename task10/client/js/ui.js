// client/js/ui.js — рендер DOM, никаких запросов
const $ = (id) => document.getElementById(id);

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
    ));
}

export function renderFormCategories(categories, type) {
    const select = $('form-category');
    select.innerHTML = '';
    for (const c of categories) {
        if (c.type !== type) continue;
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = c.name;
        select.append(opt);
    }
    if (!select.options.length) {
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent = '— нет категорий этого типа —';
        select.append(opt);
    }
}

export function renderFilterCategories(categories, selectedId) {
    const select = $('filter-category');
    select.innerHTML = '<option value="">Все категории</option>';
    for (const c of categories) {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = `${c.name} (${c.type === 'income' ? 'доход' : 'расход'})`;
        select.append(opt);
    }
    select.value = selectedId ?? '';
}

export function renderTransactions(transactions) {
    const tbody = $('transactions-body');
    tbody.innerHTML = '';
    if (!transactions.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty">Операций нет</td></tr>';
        return;
    }
    for (const t of transactions) {
        const sign = t.category_type === 'income' ? '+' : '−';
        const tr = document.createElement('tr');
        tr.className = t.category_type;
        tr.innerHTML = `
      <td>${escapeHtml(t.date)}</td>
      <td>${escapeHtml(t.category_name)}</td>
      <td class="type">${t.category_type === 'income' ? 'Доход' : 'Расход'}</td>
      <td>${escapeHtml(t.comment ?? '')}</td>
      <td class="amount">${sign}${t.amount.toFixed(2)}</td>
      <td class="actions">
        <button type="button" data-action="edit" data-id="${t.id}" title="Редактировать">✏️</button>
        <button type="button" data-action="delete" data-id="${t.id}" title="Удалить">🗑️</button>
      </td>`;
        tbody.append(tr);
    }
}

export function renderSummary(transactions) {
    let income = 0;
    let expense = 0;
    for (const t of transactions) {
        if (t.category_type === 'income') income += t.amount;
        else expense += t.amount;
    }
    $('sum-income').textContent = income.toFixed(2);
    $('sum-expense').textContent = expense.toFixed(2);
    $('sum-balance').textContent = (income - expense).toFixed(2);
}

let messageTimer;
export function showMessage(text, isError = false) {
    const box = $('message');
    box.textContent = text;
    box.className = `message show ${isError ? 'error' : 'success'}`;
    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => box.classList.remove('show'), 4000);
}

export function fillForm(t) {
    $('form-amount').value = t.amount;
    $('form-date').value = t.date;
    $('form-comment').value = t.comment ?? '';
    $('form-submit').textContent = 'Сохранить изменения';
    $('form-cancel').hidden = false;
    $('form-title').textContent = `Редактирование операции #${t.id}`;
}

export function resetForm() {
    $('transaction-form').reset();
    $('form-date').value = new Date().toISOString().slice(0, 10);
    $('form-submit').textContent = 'Добавить операцию';
    $('form-cancel').hidden = true;
    $('form-title').textContent = 'Новая операция';
}

export function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    $('theme-toggle').textContent = theme === 'dark' ? '☀️ Светлая' : '🌙 Тёмная';
}