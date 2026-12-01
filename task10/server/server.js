// server/server.js
const express = require('express');
const cors = require('cors');

const categoriesRouter = require('./routes/categories');
const transactionsRouter = require('./routes/transactions');

require('./db');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/categories', categoriesRouter);
app.use('/transactions', transactionsRouter);

app.get('/', (req, res) => {
    res.json({
        message: 'Finance API работает',
        endpoints: ['GET /categories', 'GET /transactions']
    });
});

app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});