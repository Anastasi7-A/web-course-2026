# Zen-Money на Next.js — часть 1 (занятие 12)

Перенос проекта «Zen-Money» (backend на Express + SQLite и отдельный фронтенд)
на Next.js App Router: каркас, интерфейс на React-компонентах и бэкенд внутри
Next.js в виде API routes.

## Цель работы

Увидеть, что серверная логика, написанная руками в Express, и API routes Next.js
устроены по одному и тому же принципу: **запрос → обработчик → SQL → JSON-ответ**.
Меняется только синтаксис и способ объявления роутов: вместо `app.get(...)` —
файл `route.js` с экспортируемой функцией `GET`, а адреса роутов задаёт структура
папок (файловый роутинг). Осваиваем App Router, Route Handlers и разделение
серверных и клиентских компонентов.

## Что сделано

1. **Каркас проекта**: `create-next-app` (App Router, JavaScript без TypeScript,
   без Tailwind, без `src/`), dev-сервер на Turbopack, порт 3000.
2. **Интерфейс перенесён на React-компоненты**, минимум два роута:
    - `app/page.js` — список операций + сводка «Доходы / Расходы / Баланс» + фильтры;
    - `app/add/page.js` — форма добавления операции; с `?id=N` — режим редактирования;
    - навигация через `next/link` (компонент `NavLinks`), не через `<a href>`.
3. **Все 6 сценариев бэкенда из лабораторной 8–9 перенесены в `app/api/`**
   как Route Handlers Next.js (см. таблицу API ниже).
4. **База данных**: та же библиотека `better-sqlite3`; подключение вынесено
   в `lib/db.js` и импортируется всеми route handlers — соединение открывается
   один раз (singleton через `globalThis`, переживает hot-reload в dev-режиме),
   а не заново в каждом файле. Структура таблиц идентична части 8–9; при первом
   запросе база создаётся автоматически со стартовыми категориями.
   Старую базу `finance.db` можно подключить через `DB_PATH` в `.env.local`.
5. **Клиентские компоненты** помечены `"use client"` (используют
   `useState`/`useEffect`/события); все запросы — только к относительным
   `/api/...`: теперь всё в одном проекте и на одном порту.
6. **Функциональность Zen-Money сохранена**: фильтрация в SQL на сервере,
   сводка считается на клиенте, полный CRUD через интерфейс, создание своих
   категорий, тема и последний фильтр в `localStorage` (только настройки
   интерфейса; данные — исключительно в SQLite).

## Express → Next.js: тот же принцип, другой синтаксис

| Express (лабораторная 8–9) | Next.js Route Handler (эта работа) |
|---|---|
| `app.get('/categories', handler)` | `export async function GET()` в `app/api/categories/route.js` |
| `req.query` | `new URL(request.url).searchParams` |
| `req.params.id` | `params` (через `await params`) в `app/api/transactions/[id]/route.js` |
| `req.body` (middleware `express.json()`) | `await request.json()` |
| `res.json(...)`, `res.status(400).json(...)` | `NextResponse.json(data, { status })` |
| `cors()` + `express.json()` глобально | не нужны: клиент и API на одном origin, тело разбирается вручную |
| сервер на 3001 + клиент на отдельном порту | один проект, один порт 3000 |
| `try/catch` в каждом роуте → 500 | так же: `try/catch` в каждом handler → 500 |

## Структура проекта

```
zen-money-next/
├── app/
│   ├── layout.js              — общий каркас: шапка, навигация (next/link), тема, шрифты
│   ├── globals.css            — дизайн-система: темы, карточки, таблица, формы, анимации
│   ├── page.js                — роут /: список операций + сводка + фильтры
│   ├── add/page.js            — роут /add: форма добавления / редактирования (?id=N)
│   └── api/
│       ├── categories/route.js          — GET, POST
│       ├── transactions/route.js        — GET (searchParams), POST
│       └── transactions/[id]/route.js   — PUT, DELETE
├── components/
│   ├── TransactionsView.js    — "use client": список, сводка, фильтры, удаление
│   ├── AddView.js             — "use client": общая загрузка категорий для форм
│   ├── TransactionForm.js     — "use client": добавление / редактирование операции
│   ├── CategoryForm.js        — "use client": создание своей категории
│   ├── NavLinks.js            — "use client": навигация next/link + активный пункт
│   ├── ThemeToggle.js         — "use client": тема, сохраняется в localStorage
│   └── Toast.js               — сообщения об успехе / ошибках
├── lib/
│   ├── db.js                  — единственное подключение better-sqlite3, схема, seed
│   ├── validate.js            — серверная валидация входных данных
│   └── api-client.js          — fetch-обёртка клиента, относительные /api/...
└── next.config.mjs            — serverExternalPackages: ['better-sqlite3']
```

## База данных

```sql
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
```

- Файл `zen-money.db` создаётся автоматически при первом запросе к API;
  включены `foreign_keys` и WAL. Если таблица категорий пуста — добавляются
  «Еда» (expense), «Зарплата» (income), «Транспорт» (expense).
- Переиспользование базы из лабораторной 8–9: `.env.local` со строкой
  `DB_PATH=D:\Git_exe\web-course-2026\task10\server\finance.db`.
- Файлы БД (`zen-money.db`, `zen-money.db-*`) добавлены в `.gitignore`.

## Запуск

```bash
npm install
npm run dev        # http://localhost:3000
```

Старый Express-сервер на 3001 для этого проекта не нужен: API и интерфейс
живут в одном Next.js-приложении.

## API (те же 6 сценариев, что в Express)

| Метод | Роут | Что делает | Успех |
|---|---|---|---|
| GET | `/api/categories` | все категории | 200 |
| POST | `/api/categories` | создать категорию (`name`, `type`) | 201 |
| GET | `/api/transactions` | операции + фильтры из searchParams | 200 |
| POST | `/api/transactions` | создать операцию | 201 |
| PUT | `/api/transactions/[id]` | обновить операцию | 200 |
| DELETE | `/api/transactions/[id]` | удалить операцию | 200 |

Фильтры GET `/api/transactions`: `category_id`, `type` (`income`/`expense`),
`from`, `to` (диапазон дат, формат YYYY-MM-DD). Условия собираются в SQL `WHERE`
с плейсхолдерами `?` — фильтрация происходит на сервере, не на клиенте.
Ответ через `JOIN` содержит `category_name` и `category_type`.

Валидация на сервере: `amount` — число больше 0; `category_id` — целое
и существует в таблице категорий; `date` — обязательная строка;
`name` категории — непустая строка; `type` — только `income`/`expense`.

Коды ошибок: 400 — не прошла валидация / некорректный JSON; 404 — операция
с таким id не найдена (PUT/DELETE); 500 — непредвиденная ошибка (try/catch
в каждом handler). Тело ошибки всегда `{ "error": "..." }`.

## Интерфейс

- `/` — карточки сводки (доходы зелёным, расходы красным, баланс), панель
  фильтров (тип, категория, диапазон дат) с кнопками «Применить»/«Сбросить»,
  таблица операций: доходы зелёные, расходы красные; ведёт на `/add?id=N`,
  удаляет с подтверждением. Сводка считается на клиенте по загруженной выборке.
- `/add` — форма операции: тип управляет списком категорий (из GET /api/categories),
  сумма, дата, комментарий; клиентская валидация для UX (не заменяет серверную).
  Ниже — форма создания своей категории. В режиме редактирования — «Сохранить
  изменения» (PUT) и «Отмена».
- Тема (светлая/тёмная) и последний фильтр сохраня