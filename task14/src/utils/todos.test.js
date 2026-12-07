import { describe, test, expect } from 'vitest';
import { filterTodos } from './todos';

const sampleTodos = [
    { id: 1, text: 'Выучить Jest', completed: false },
    { id: 2, text: 'Написать тесты', completed: true },
    { id: 3, text: 'Сдать лабораторную', completed: false },
];

describe('filterTodos', () => {
    test('обычный случай: фильтр all возвращает все задачи', () => {
        expect(filterTodos(sampleTodos, 'all')).toEqual(sampleTodos);
    });

    test('обычный случай: фильтр completed возвращает только выполненные задачи', () => {
        expect(filterTodos(sampleTodos, 'completed')).toEqual([
            { id: 2, text: 'Написать тесты', completed: true },
        ]);
    });

    test('краевой случай: пустой список задач', () => {
        expect(filterTodos([], 'active')).toEqual([]);
    });

    test('отсутствие совпадений: нет активных задач, если все выполнены', () => {
        const completedOnly = [
            { id: 1, text: 'Задача 1', completed: true },
            { id: 2, text: 'Задача 2', completed: true },
        ];

        expect(filterTodos(completedOnly, 'active')).toEqual([]);
    });

    test('некорректные входные данные: todos не является массивом', () => {
        expect(() => filterTodos(null, 'all')).toThrow(TypeError);
        expect(() => filterTodos('не массив', 'all')).toThrow(
            'todos должен быть массивом'
        );
    });

    test('некорректные входные данные: неизвестный фильтр', () => {
        expect(() => filterTodos(sampleTodos, 'finished')).toThrow(RangeError);
        expect(() => filterTodos(sampleTodos, 'finished')).toThrow(
            'Неизвестный фильтр: finished'
        );
    });
});