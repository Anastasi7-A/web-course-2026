// server/routes/categories.js
const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
    try {
        const rows = db.prepare('SELECT * FROM categories ORDER BY id').all();
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', (req, res) => {
    try {
        const { name, type } = req.body;

        // Валидация
        if (!name || typeof name !== 'string' || name.trim() === '') {
            return res.status(400).json({ error: 'Поле name обязательно и должно быть строкой' });
        }
        if (type !== 'income' && type !== 'expense') {
            return res.status(400).json({ error: "Поле type должно быть 'income' или 'expense'" });
        }

        const stmt = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
        const info = stmt.run(name.trim(), type);

        const created = db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid);
        res.status(201).json(created);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;