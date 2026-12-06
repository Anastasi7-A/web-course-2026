'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getTransaction, deleteTransaction } from '@/lib/api-client';

export default function TransactionDetail({ id }) {
    const router = useRouter();
    const [item, setItem] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!id) {
            setError('Некорректный id операции в URL');
            return;
        }
        setItem(null);
        setError(null);
        getTransaction(id)
            .then(setItem)
            .catch((err) => setError(err.message));
    }, [id]);

    const remove = async () => {
        if (!window.confirm(`Удалить операцию #${id}?`)) return;
        try {
            await deleteTransaction(id);
            router.push('/');
        } catch (err) {
            setError(err.message);
        }
    };

    if (error) {
        return (
            <section className="panel detail">
                <h2>Операция не найдена</h2>
                <p className="hint">{error}</p>
                <Link className="btn-link" href="/">← Вернуться к списку</Link>
            </section>
        );
    }

    if (!item) {
        return (
            <section className="panel detail" aria-busy="true">
                <div className="skeleton skeleton-title" />
                <div className="skeleton skeleton-amount" />
                <div className="skeleton" />
                <div className="skeleton" />
            </section>
        );
    }

    const income = item.category_type === 'income';

    return (
        <section className="panel detail">
            <div className="panel-head">
                <h2>Операция #{item.id}</h2>
                <Link className="btn-link" href="/">← Все операции</Link>
            </div>

            <p className={`detail-amount ${income ? 'income' : 'expense'}`}>
                {income ? '+' : '−'}{item.amount.toFixed(2)}
            </p>

            <dl className="detail-grid">
                <div>
                    <dt>Категория</dt>
                    <dd>{item.category_name}</dd>
                </div>
                <div>
                    <dt>Тип</dt>
                    <dd>
                        <span className={`badge ${item.category_type}`}>{income ? 'Доход' : 'Расход'}</span>
                    </dd>
                </div>
                <div>
                    <dt>Дата</dt>
                    <dd>{item.date}</dd>
                </div>
                <div>
                    <dt>Комментарий</dt>
                    <dd>{item.comment || '—'}</dd>
                </div>
            </dl>

            <div className="row">
                <Link className="btn-primary" href={`/add?id=${item.id}`}>Редактировать</Link>
                <button type="button" className="secondary" onClick={remove}>Удалить</button>
            </div>
        </section>
    );
}