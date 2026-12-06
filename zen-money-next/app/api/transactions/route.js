import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { validateTransaction } from '@/lib/validate';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const categoryId = searchParams.get('category_id');
        const type = searchParams.get('type');
        const from = searchParams.get('from');
        const to = searchParams.get('to');

        const conditions = [];
        const params = [];
        if (categoryId) {
            conditions.push('t.category_id = ?');
            params.push(Number(categoryId));
        }
        if (type) {
            conditions.push('c.type = ?');
            params.push(type);
        }
        if (from) {
            conditions.push('t.date >= ?');
            params.push(from);
        }
        if (to) {
            conditions.push('t.date <= ?');
            params.push(to);
        }
        const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

        const rows = db
            .prepare(
                `SELECT t.*, c.name AS category_name, c.type AS category_type
         FROM transactions t
         JOIN categories c ON c.id = t.category_id
         ${where}
         ORDER BY t.date DESC, t.id DESC`
            )
            .all(...params);
        return NextResponse.json(rows);
    } catch (err) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        let body;
        try {
            body = await request.json();
        } catch {
            return NextResponse.json({ error: 'Некорректный JSON в теле запроса' }, { status: 400 });
        }

        const error = validateTransaction(body);
        if (error) return NextResponse.json({ error }, { status: 400 });

        const category = db.prepare('SELECT id FROM categories WHERE id = ?').get(body.category_id);
        if (!category) {
            return NextResponse.json(
                { error: `Категории с id=${body.category_id} не существует` },
                { status: 400 }
            );
        }

        const info = db
            .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
            .run(body.amount, body.category_id, body.date, body.comment ?? null);
        const created = db.prepare('SELECT * FROM transactions WHERE id = ?').get(info.lastInsertRowid);
        return NextResponse.json(created, { status: 201 });
    } catch (err) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}