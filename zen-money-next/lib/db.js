import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH =
    process.env.DB_PATH ||
    (process.env.VERCEL
        ? path.join('/tmp', 'zen-money.db')
        : path.join(process.cwd(), 'zen-money.db'));

const SCHEMA = `
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
);

CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  amount REAL NOT NULL,
  category_id INTEGER NOT NULL,
  date TEXT NOT NULL,
  comment TEXT,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);
`;

function open() {
    const db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    db.exec(SCHEMA);

    const { c } = db.prepare('SELECT COUNT(*) AS c FROM categories').get();
    if (c === 0) {
        const insert = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
        insert.run('Еда', 'expense');
        insert.run('Зарплата', 'income');
        insert.run('Транспорт', 'expense');
    }
    return db;
}

const globalForDb = globalThis;
const db = globalForDb.__zenMoneyDb ?? open();
if (process.env.NODE_ENV !== 'production') globalForDb.__zenMoneyDb = db;

export default db;