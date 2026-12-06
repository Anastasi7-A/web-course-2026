'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createTransaction, updateTransaction, getTransactions } from '@/lib/api-client';

export default function TransactionForm({ categories, editId, notify }) {
    const router = useRouter();
    const [type, setType] = useState('expense');
    const [categoryId, setCategoryId] = useState('');
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState('');
    const [comment, setComment] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        setDate(new Date().toISOString().slice(0, 10));
    }, []);

    useEffect(() => {
        if (!editId) return;
        getTransactions()
            .then((list) => {
                const t = list.find((x) => x.id === editId);
                if (!t) {
                    notify(`Операция #${editId} не найдена`, true);
                    return;
                }
                setType(t.category_type);
                setCategoryId(String(t.category_id));
                setAmount(String(t.amount));
                setDate(t.date);
                setComment(t.comment ?? '');
            })
            .catch((err) => notify(err.message, true));
    }, [editId, notify]);

    const options = [];
    for (const c of categories) {
        if (c.type === type) options.push(c);
    }

    useEffect(() => {
        if (categoryId && !options.some((c) => String(c.id) === categoryId)) setCategoryId('');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [type, categories, categoryId]);

    const submit = async (e) => {
        e.preventDefault();
        const value = Number(amount);
        if (!Number.isFinite(value) || value <= 0) return notify('Сумма должна быть числом больше 0', true);
        if (!categoryId) return notify('Выбери категорию', true);
        if (!date) return notify('Укажи дату', true);

        const payload = {
            amount: value,
            category_id: Number(categoryId),
            date,
            comment: comment.trim() || null,
        };

        setSaving(true);
        try {
            if (editId) {
                await updateTransaction(editId, payload);
                router.push('/');
            } else {
                await createTransaction(payload);
                notify('Операция добавлена');
                setAmount('');
                setComment('');
            }
        } catch (err) {
            notify(err.message, true);
        } finally {
            setSaving(false);
        }
    };

    return (
        <section className="panel">
            <h2>{editId ? `Редактирование операции #${editId}` : 'Новая операция'}</h2>
            <form onSubmit={submit} noValidate>
                <label>
                    Тип
                    <select value={type} onChange={(e) => setType(e.target.value)}>
                        <option value="expense">Расход</option>
                        <option value="income">Доход</option>
                    </select>
                </label>
                <label>
                    Категория
                    <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                        <option value="">— выбери категорию —</option>
                        {options.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                </label>
                <label>
                    Сумма
                    <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                    />
                </label>
                <label>
                    Дата
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </label>
                <label>
                    Комментарий
                    <input
                        type="text"
                        maxLength={200}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Необязательно"
                    />
                </label>
                <div className="row">
                    <button type="submit" disabled={saving}>
                        {editId ? 'Сохранить изменения' : 'Добавить операцию'}
                    </button>
                    {editId && (
                        <button type="button" className="secondary" onClick={() => router.push('/')}>
                            Отмена
                        </button>
                    )}
                </div>
            </form>
        </section>
    );
}