'use client';

import { useCallback, useEffect, useState } from 'react';
import { getCategories } from '@/lib/api-client';
import TransactionForm from '@/components/TransactionForm';
import CategoryForm from '@/components/CategoryForm';
import { useMessage, Toast } from '@/components/Toast';

export default function AddView({ editId }) {
    const [categories, setCategories] = useState([]);
    const [message, notify] = useMessage();

    const reload = useCallback(async () => {
        try {
            setCategories(await getCategories());
        } catch (err) {
            notify(err.message, true);
        }
    }, [notify]);

    useEffect(() => {
        reload();
    }, [reload]);

    return (
        <div className="add-grid">
            <TransactionForm categories={categories} editId={editId} notify={notify} />
            <CategoryForm onCreated={reload} notify={notify} />
            <Toast message={message} />
        </div>
    );
}