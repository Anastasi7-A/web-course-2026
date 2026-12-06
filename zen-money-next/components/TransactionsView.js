'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { getCategories, getTransactions, deleteTransaction } from '@/lib/api-client';
import { useMessage, Toast } from '@/components/Toast';

const EMPTY_FILTERS = { category_id: '', type: '', from: '', to: '' };

export default function TransactionsView() {
    const [categories, setCategories] = useState([]);
    const [items, setItems] = useState([]);
    const [filters, setFilters] = useState(EMPTY_FILTERS);
    const [message, notify] = useMessage();

    const loadItems = useCallback(
        async (f) => {
            try {
                setItems(await getTransactions(f));
            } catch (err) {
                notify(err.message, true);
            }
        },
        [notify]
    );

    useEffect(() => {
        let saved = EMPTY_FILTERS;
        try {
            saved = { ...EMPTY_FILTERS, ...JSON.parse(localStorage.getItem('zen.filters') || '{}') };
        } catch {}
        setFilters(saved);
        getCategories()
            .then(setCategories)
            .catch((err) => notify(err.message, true));
        loadItems(saved);
    }, [loadItems, notify]);

    const set = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value }));

    const apply = () => {
        localStorage.setItem('zen.filters', JSON.stringify(filters));
        loadItems(filters);
    };

    const reset = () => {
        setFilters(EMPTY_FILTERS);
        localStorage.setItem('zen.filters', JSON.stringify(EMPTY_FILTERS));
        loadItems(EMPTY_FILTERS);
    };

    const remove = async (id) => {
        if (!window.confirm(`Удалить операцию #${id}?`)) return;
        try {
            await deleteTransaction(id);
            notify('Операция удалена');
            loadItems(filters);
        } catch (err) {
            notify(err.message, true);
        }
    };

    let income = 0;
    let expense = 0;
    for (const t of items) {
        if (t.category_type === 'income') income += t.amount;
        else expense += t.amount;
    }

    return (
        <div className="stack">
            <section className="summary">
                <article className="card income">
                    <span>Доходы</span>
                    <strong>{income.toFixed(2)}</strong>
                </article>
                <article className="card expense">
                    <span>Расходы</span>
                    <strong>{expense.toFixed(2)}</strong>
                </article>
                <article className="card balance">
                    <span>Баланс</span>
                    <strong>{(income - expense).toFixed(2)}</strong>
                </article>
            </section>
            <p className="hint">Сводка считается на клиенте по текущей выборке; фильтрация выполняется в SQL на сервере.</p>

            <section className="panel filters">
                <label>
                    Тип
                    <select value={filters.type} onChange={set('type')}>
                        <option value="">Все</option>
                        <option value="income">Доходы</option>
                        <option value="expense">Расходы</option>
                    </select>
                </label>
                <label>
                    Категория
                    <select value={filters.category_id} onChange={set('category_id')}>
                        <option value="">Все категории</option>
                        {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.name} ({c.type === 'income' ? 'доход' : 'расход'})
                            </option>
                        ))}
                    </select>
                </label>
                <label>
                    С
                    <input type="date" value={filters.from} onChange={set('from')} />
                </label>
                <label>
                    По
                    <input type="date" value={filters.to} onChange={set('to')} />
                </label>
                <button type="button" onClick={apply}>Применить</button>
                <button type="button" className="secondary" onClick={reset}>Сбросить</button>
            </section>

            <section className="panel">
                <div className="panel-head">
                    <h2>Операции</h2>
                    <Link className="btn-link" href="/add">+ Новая операция</Link>
                </div>
                <div className="table-wrap">
                    <table>
                        <thead>
                        <tr>
                            <th>Дата</th>
                            <th>Категория</th>
                            <th>Тип</th>
                            <th>Комментарий</th>
                            <th>Сумма</th>
                            <th aria-label="Действия" />
                        </tr>
                        </thead>
                        <tbody>
                        {items.length === 0 && (
                            <tr>
                                <td colSpan={6} className="empty">Операций нет</td>
                            </tr>
                        )}
                        {items.map((t, i) => (
                            <tr
                                key={t.id}
                                className={t.category_type}
                                style={{ animationDelay: `${Math.min(i, 12) * 45}ms` }}
                            >
                                <td>{t.date}</td>
                                <td>{t.category_name}</td>
                                <td className="type">{t.category_type === 'income' ? 'Доход' : 'Расход'}</td>
                                <td className="comment">{t.comment || '—'}</td>
                                <td className="amount">
                                    {t.category_type === 'income' ? '+' : '−'}{t.amount.toFixed(2)}
                                </td>
                                <td className="actions">
                                    <Link className="icon-btn" href={`/transaction/${t.id}`} title="Подробнее">👁️</Link>
                                    <button type="button" className="icon-btn" onClick={() => remove(t.id)} title="Удалить">🗑️</button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </section>

            <Toast message={message} />
        </div>
    );
}