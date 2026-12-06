import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { validateCategory } from '@/lib/validate';

export async function GET() {
    try {
        const rows = db.prepare('SELECT * FROM categories ORDER BY id').all();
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

        const error = validateCategory(body);
        if (error) return NextResponse.json({ error }, { status: 400 });

        const info = db
            .prepare('INSERT INTO categories (name, type) VALUES (?, ?)')
            .run(body.name.trim(), body.type);
        const created = db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid);
        return NextResponse.json(created, { status: 201 });
    } catch (err) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}