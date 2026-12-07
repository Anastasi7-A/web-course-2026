# Todo-list на React (Лабораторная №8-9)

## Что сделано
Интерактивный список задач с фильтрацией (все/активные/завершённые), 
сортировкой (по дате и алфавиту), статистикой и сохранением в localStorage.
Реализованы оптимизации рендеринга: React.memo, useMemo, useCallback.

## Как запустить
npm install

npm run dev

Открыть http://localhost:5173 в браузере.

## Структура
- src/App.jsx — главный компонент, хранит состояние
- src/components/ — дочерние компоненты (TodoForm, TodoList, TodoItem, Filters, Stats, SortControls)
- Оптимизации: TodoItem обёрнут в memo, обработчики в useCallback, вычисления в useMemo

## Оптимизации (Лабораторная 9)
- `React.memo` на компоненте `TodoItem` — предотвращает ре-рендер при неизменных props
- `useCallback` на обработчиках `addTodo`, `toggleTodo`, `deleteTodo` — стабильные ссылки функций
- `useMemo` на `filteredTodos`, `sortedTodos`, `stats` — пересчёт только при изменении зависимостей
- `useEffect` для сохранения в `localStorage` с дебаунсом 500мс

# Todo-list (React + Vite) — лабораторная работа №14 «Тестирование приложения»

Учебное приложение «Список задач»: добавление задач, отметка выполнения,
избранное, удаление, фильтрация и сортировка.
В репозиторий добавлены автоматические тесты, написанные в рамках
лабораторной работы №14: юнит-тесты логики без UI и тесты React-компонентов
с помощью React Testing Library.

---

## Технологии

| Назначение              | Инструмент                                              |
|-------------------------|---------------------------------------------------------|
| UI                      | React + Vite                                            |
| Тест-раннер             | Vitest                                                  |
| Тестирование компонентов| @testing-library/react, @testing-library/user-event     |
| Матчеры для DOM         | @testing-library/jest-dom (`toBeInTheDocument` и т. п.) |
| DOM-окружение для тестов| jsdom                                                   |

---

## Структура проекта

```text
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── Filters.jsx
│   │   ├── SortControls.jsx
│   │   ├── Stats.jsx
│   │   ├── TodoForm.jsx
│   │   ├── TodoForm.test.jsx      ← тесты компонента формы
│   │   ├── TodoItem.jsx
│   │   ├── TodoItem.test.jsx      ← тесты элемента списка
│   │   ├── TodoList.jsx
│   │   └── TodoList.test.jsx      ← тесты списка целиком
│   ├── utils/
│   │   ├── todos.js               ← чистая логика (фильтрация)
│   │   └── todos.test.js          ← юнит-тесты логики
│   ├── App.jsx
│   ├── index.css
│   ├── main.jsx
│   └── setupTests.js              ← подключение jest-dom и cleanup
├── vite.config.js                 ← конфигурация Vitest (блок test)
├── package.json
├── README.md
└── tests-result.png      ← скриншот успешного прогона тестов
```

## Запуски тестов

```
npm test                 # однократный прогон всех тестов (vitest run)
npm run test:watch       # режим наблюдения (необязательно)
npx vitest run --coverage# прогон с отчётом о покрытии (нужен @vitest/coverage-v8)
```
