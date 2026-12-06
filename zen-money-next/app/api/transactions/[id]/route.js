import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { validateTransaction } from '@/lib/validate';

export async function GET(request, { params }) {
    try {
        const { id } = await params;
        const numId = Number(id);
        if (!Number.isInteger(numId)) {
            return NextResponse.json({ error: 'id должен быть целым числом' }, { status: 400 });
        }

        const row = db
            .prepare(
                `SELECT t.*, c.name AS category_name, c.type AS category_type
         FROM transactions t
         JOIN categories c ON c.id = t.category_id
         WHERE t.id = ?`
            )
            .get(numId);
        if (!row) {
            return NextResponse.json({ error: `Операция с id=${numId} не найдена` }, { status: 404 });
        }
        return NextResponse.json(row);
    } catch (err) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

export async function PUT(request, { params }) {
    try {
        const { id } = await params;
        const numId = Number(id);
        if (!Number.isInteger(numId)) {
            return NextResponse.json({ error: 'id должен быть целым числом' }, { status: 400 });
        }

        const existing = db.prepare('SELECT * FROM transactions WHERE id = ?').get(numId);
        if (!existing) {
            return NextResponse.json({ error: `Операция с id=${numId} не найдена` }, { status: 404 });
        }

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

        db.prepare(
            'UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?'
        ).run(body.amount, body.category_id, body.date, body.comment ?? null, numId);

        const updated = db.prepare('SELECT * FROM transactions WHERE id = ?').get(numId);
        return NextResponse.json(updated);
    } catch (err) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    try {
        const { id } = await params;
        const numId = Number(id);
        if (!Number.isInteger(numId)) {
            return NextResponse.json({ error: 'id должен быть целым числом' }, { status: 400 });
        }

        const existing = db.prepare('SELECT * FROM transactions WHERE id = ?').get(numId);
        if (!existing) {
            return NextResponse.json({ error: `Операция с id=${numId} не найдена` }, { status: 404 });
        }

        db.prepare('DELETE FROM transactions WHERE id = ?').run(numId);
        return NextResponse.json({ message: 'Операция удалена', id: numId });
    } catch (err) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}