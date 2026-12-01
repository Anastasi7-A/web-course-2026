# Финансовый трекер — серверная часть (Express + SQLite)

Часть 1 лабораторной работы (занятие 10): собственный REST API для учёта личных финансов.

## Зачем эта работа

Раньше REST API «подделывал» `json-server`: запросы уходили, ответы приходили, но что
происходит внутри — было не видно. В этой работе сервер написан **вручную**: своя
маршрутизация, свои SQL-запросы к реальной базе данных, своя валидация и коды ответов.
Цель — увидеть API изнутри и понять, как backend обрабатывает каждый запрос.

**Предметная область:** учёт доходов и расходов. Есть категории (тип `income` или
`expense`) и операции (сумма, категория, дата, комментарий).

## Стек и зачем каждая библиотека

| Библиотека | Зачем |
|---|---|
| `express` | сам сервер: маршруты, middleware, разбор запросов |
| `better-sqlite3` | работа с SQLite синхронно, без промисов — проще для первого знакомства с БД |
| `cors` | чтобы фронтенд с другого порта (Live Server и т.п.) мог обращаться к API без блокировки браузером |

## Структура проекта

```
server/
├── server.js            — точка входа: middleware, подключение роутов, запуск на порту 3001
├── db.js                — создание БД и таблиц, стартовые категории
├── routes/
│   ├── categories.js    — GET / POST /categories
│   └── transactions.js  — GET / POST / PUT / DELETE /transactions
├── test.http            — запросы для проверки API (IntelliJ HTTP Client)
├── finance.db           — файл БД (создаётся автоматически, в git не попадает)
└── README.md
```

Код разбит на файлы: ни один не длиннее 150 строк, каждый отвечает за свою зону.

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

- Связь: `transactions.category_id → categories.id`. Внешние ключи включены
  (`PRAGMA foreign_keys = ON`), SQLite не даст привязать операцию к несуществующей категории.
- Дата хранится как `TEXT` в формате `YYYY-MM-DD` — такой формат корректно сравнивается
  как строка, поэтому диапазон дат фильтруется прямо в SQL (`date >= ? AND date <= ?`).
- При первом запуске, если таблица `categories` пустая, добавляются стартовые категории:
  **Еда** (expense), **Зарплата** (income), **Транспорт** (expense).

## Установка и запуск

```bash
npm install     # установка зависимостей
npm start       # запуск (или node server.js)
```

Сервер доступен на `http://localhost:3001`. Файл `finance.db` и таблицы создаются
автоматически при первом старте.

## API

| Метод | Роут | Что делает | Успех |
|---|---|---|---|
| GET | `/categories` | все категории | 200 |
| POST | `/categories` | создать категорию (`name`, `type`) | 201 |
| GET | `/transactions` | все операции + фильтры (см. ниже) | 200 |
| POST | `/transactions` | создать операцию | 201 |
| PUT | `/transactions/:id` | обновить операцию по id | 200 |
| DELETE | `/transactions/:id` | удалить операцию по id | 200 |

### Фильтрация GET /transactions

| Параметр | Пример | Что делает |
|---|---|---|
| `category_id` | `?category_id=1` | операции конкретной категории |
| `type` | `?type=expense` | только доходы или только расходы |
| `from`, `to` | `?from=2026-01-01&to=2026-12-31` | диапазон дат |

Параметры можно комбинировать: `?type=expense&from=2026-12-01&to=2026-12-31`.

**Важно:** фильтрация происходит в SQL-запросе (`WHERE`), а не на клиенте. Условия
собираются динамически, значения передаются через плейсхолдеры `?` (prepared statements) —
это заодно защищает от SQL-инъекций. В ответ через `JOIN` добавляются поля
`category_name` и `category_type`, чтобы фронтенду не пришлось делать второй запрос.

### Валидация (на сервере, клиенту не доверяем)

- `POST /categories`: `name` — непустая строка, `type` — только `income` / `expense`.
- `POST/PUT /transactions`: `amount` — число **больше 0**; `category_id` — целое и
  **существует** в таблице категорий; `date` — обязательная строка.

### Коды ошибок

| Код | Когда | Тело |
|---|---|---|
| 400 | не прошла валидация (amount ≤ 0, несуществующая категория, плохой type…) | `{ "error": "..." }` |
| 404 | операция с таким id не найдена (PUT / DELETE) | `{ "error": "..." }` |
| 500 | непредвиденная ошибка — каждый роут обёрнут в try/catch, сервер не «падает» | `{ "error": "..." }` |

## Как запрос проходит через сервер

1. `cors()` — добавляет заголовки, разрешающие запросы с других источников.
2. `express.json()` — разбирает JSON-тело запроса в `req.body`.
3. Роутер (`routes/...`) — валидирует данные, собирает SQL, выполняет его через prepared statements.
4. Ответ: нужный статус (200/201/400/404) + JSON. При исключении — 500 с текстом ошибки.

## Проверка API (логи IntelliJ HTTP Client)

Все роуты проверены через файл `test.http` (встроенный HTTP-клиент IntelliJ IDEA):
запросы запускаются по порядку, ответы сохранены автоматически.

### GET /categories → 200
```json
[{"id":1,"name":"Еда","type":"expense"},{"id":2,"name":"Зарплата","type":"income"},{"id":3,"name":"Транспорт","type":"expense"}]
```

### POST /categories → 201
```json
{"id":4,"name":"Развлечения","type":"expense"}
```

### GET /transactions?type=expense&from=2026-01-01&to=2026-12-31 → 200
```json
[{"id":1,"amount":500,"category_id":1,"date":"2026-12-01","comment":"Обед","category_name":"Еда","category_type":"expense"}]
```

### POST /transactions → 201
```json
{"id":1,"amount":500,"category_id":1,"date":"2026-12-01","comment":"Обед"}
```

### PUT /transactions/1 → 200
```json
{"id":1,"amount":600,"category_id":1,"date":"2026-12-01","comment":"Обед в кафе"}
```

### DELETE /transactions/1 → 200
```json
{"message":"Операция удалена","id":1}
```

### DELETE /transactions/9999 → 404
```json
{"error":"Операция с id=9999 не найдена"}
```

### POST /transactions (amount = -5) → 400
```json
{"error":"amount должен быть числом больше 0"}
```

## Часть 2 (следующий этап)

Фронтенд (HTML/CSS/JS) к этому API: список операций с фильтрами, формы создания и
редактирования, удаление, отображение доходов/расходов.