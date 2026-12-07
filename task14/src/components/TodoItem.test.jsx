import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, test, expect, vi, beforeEach } from 'vitest'
import TodoItem from './TodoItem'

const todo = {
    id: 'todo-1',
    text: 'Купить молоко',
    completed: false,
    isFavorite: false,
}

describe('TodoItem', () => {
    let user

    beforeEach(() => {
        user = userEvent.setup()
    })

    test('рендерит текст задачи и чекбокс', () => {
        render(
            <TodoItem todo={todo} onToggle={vi.fn()} onDelete={vi.fn()} onToggleFavorite={vi.fn()} />
        )

        expect(screen.getByText('Купить молоко')).toBeInTheDocument()
        expect(screen.getByRole('checkbox')).not.toBeChecked()
    })

    test('клик по чекбоксу вызывает onToggle с id задачи', async () => {
        const onToggle = vi.fn()
        render(
            <TodoItem todo={todo} onToggle={onToggle} onDelete={vi.fn()} onToggleFavorite={vi.fn()} />
        )

        await user.click(screen.getByRole('checkbox'))

        expect(onToggle).toHaveBeenCalledTimes(1)
        expect(onToggle).toHaveBeenCalledWith('todo-1')
    })

    test('клик по кнопке «✕» вызывает onDelete с правильным id', async () => {
        const onDelete = vi.fn()
        render(
            <TodoItem todo={todo} onToggle={vi.fn()} onDelete={onDelete} onToggleFavorite={vi.fn()} />
        )

        await user.click(screen.getByRole('button', { name: '✕' }))

        expect(onDelete).toHaveBeenCalledTimes(1)
        expect(onDelete).toHaveBeenCalledWith('todo-1')
    })

    test('клик по звёздочке вызывает onToggleFavorite с id задачи', async () => {
        const onToggleFavorite = vi.fn()
        render(
            <TodoItem
                todo={todo}
                onToggle={vi.fn()}
                onDelete={vi.fn()}
                onToggleFavorite={onToggleFavorite}
            />
        )

        await user.click(screen.getByTitle('Добавить в избранное'))

        expect(onToggleFavorite).toHaveBeenCalledTimes(1)
        expect(onToggleFavorite).toHaveBeenCalledWith('todo-1')
    })

    test('выполненная задача получает класс completed и отмеченный чекбокс', () => {
        render(
            <TodoItem
                todo={{ ...todo, completed: true }}
                onToggle={vi.fn()}
                onDelete={vi.fn()}
                onToggleFavorite={vi.fn()}
            />
        )

        expect(screen.getByRole('listitem')).toHaveClass('completed')
        expect(screen.getByRole('checkbox')).toBeChecked()
    })

    test('у избранной задачи показывается звезда ⭐ и title «Убрать из избранного»', () => {
        render(
            <TodoItem
                todo={{ ...todo, isFavorite: true }}
                onToggle={vi.fn()}
                onDelete={vi.fn()}
                onToggleFavorite={vi.fn()}
            />
        )

        expect(screen.getByTitle('Убрать из избранного')).toHaveTextContent('⭐')
    })
})