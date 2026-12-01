// server/routes/transactions.js
const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
    try {
        const { category_id, type, from, to } = req.query;

        // Собираем динамический SQL с условиями WHERE
        const conditions = [];
        const params = [];

        if (category_id) {
            conditions.push('t.category_id = ?');
            params.push(Number(category_id));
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

        const sql = `
      SELECT t.*, c.name AS category_name, c.type AS category_type
      FROM transactions t
      JOIN categories c ON c.id = t.category_id
      ${where}
      ORDER BY t.date DESC, t.id DESC
    `;

        const rows = db.prepare(sql).all(...params);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', (req, res) => {
    try {
        const { amount, category_id, date, comment } = req.body;

        // Валидация
        if (typeof amount !== 'number' || !(amount > 0)) {
            return res.status(400).json({ error: 'amount должен быть числом больше 0' });
        }
        if (!Number.isInteger(category_id)) {
            return res.status(400).json({ error: 'category_id должен быть целым числом' });
        }
        const category = db.prepare('SELECT id FROM categories WHERE id = ?').get(category_id);
        if (!category) {
            return res.status(400).json({ error: `Категории с id=${category_id} не существует` });
        }
        if (!date || typeof date !== 'string') {
            return res.status(400).json({ error: 'Поле date обязательно (формат YYYY-MM-DD)' });
        }

        const stmt = db.prepare(`
      INSERT INTO transactions (amount, category_id, date, comment)
      VALUES (?, ?, ?, ?)
    `);
        const info = stmt.run(amount, category_id, date, comment ?? null);

        const created = db.prepare('SELECT * FROM transactions WHERE id = ?').get(info.lastInsertRowid);
        res.status(201).json(created);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id', (req, res) => {
    try {
        const id = Number(req.params.id);
        const existing = db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);
        if (!existing) {
            return res.status(404).json({ error: `Операция с id=${id} не найдена` });
        }

        const { amount, category_id, date, comment } = req.body;

        // Валидация
        if (typeof amount !== 'number' || !(amount > 0)) {
            return res.status(400).json({ error: 'amount должен быть числом больше 0' });
        }
        if (!Number.isInteger(category_id)) {
            return res.status(400).json({ error: 'category_id должен быть целым числом' });
        }
        const category = db.prepare('SELECT id FROM categories WHERE id = ?').get(category_id);
        if (!category) {
            return res.status(400).json({ error: `Категории с id=${category_id} не существует` });
        }
        if (!date || typeof date !== 'string') {
            return res.status(400).json({ error: 'Поле date обязательно' });
        }

        db.prepare(`
      UPDATE transactions
      SET amount = ?, category_id = ?, date = ?, comment = ?
      WHERE id = ?
    `).run(amount, category_id, date, comment ?? null, id);

        const updated = db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:id', (req, res) => {
    try {
        const id = Number(req.params.id);
        const existing = db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);
        if (!existing) {
            return res.status(404).json({ error: `Операция с id=${id} не найдена` });
        }

        db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
        res.json({ message: 'Операция удалена', id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;