'use client';

import { useState } from 'react';
import { createCategory } from '@/lib/api-client';

export default function CategoryForm({ onCreated, notify }) {
    const [name, setName] = useState('');
    const [type, setType] = useState('expense');

    const submit = async (e) => {
        e.preventDefault();
        if (!name.trim()) return notify('Название категории не может быть пустым', true);
        try {
            await createCategory({ name: name.trim(), type });
            notify(`Категория «${name.trim()}» создана`);
            setName('');
            onCreated();
        } catch (err) {
            notify(err.message, true);
        }
    };

    return (
        <section className="panel">
            <h2>Своя категория</h2>
            <form onSubmit={submit} noValidate>
                <label>
                    Название
                    <input
                        type="text"
                        maxLength={50}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Например: Кофе"
                    />
                </label>
                <label>
                    Тип
                    <select value={type} onChange={(e) => setType(e.target.value)}>
                        <option value="expense">Расход</option>
                        <option value="income">Доход</option>
                    </select>
                </label>
                <button type="submit">Создать категорию</button>
            </form>
        </section>
    );
}