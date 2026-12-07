import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, test, expect, vi, beforeEach } from 'vitest'
import TodoList from './TodoList'

const todos = [
    { id: '1', text: 'Первая задача', completed: false, isFavorite: false },
    { id: '2', text: 'Вторая задача', completed: true, isFavorite: true },
]

describe('TodoList', () => {
    let user

    beforeEach(() => {
        user = userEvent.setup()
    })

    test('при пустом списке показывает сообщение «Список задач пуст»', () => {
        render(
            <TodoList todos={[]} onToggle={vi.fn()} onDelete={vi.fn()} onToggleFavorite={vi.fn()} />
        )

        expect(screen.getByText(/Список задач пуст/)).toBeInTheDocument()
    })

    test('рендерит все переданные задачи', () => {
        render(
            <TodoList todos={todos} onToggle={vi.fn()} onDelete={vi.fn()} onToggleFavorite={vi.fn()} />
        )

        expect(screen.getAllByRole('listitem')).toHaveLength(2)
        expect(screen.getByText('Первая задача')).toBeInTheDocument()
        expect(screen.getByText('Вторая задача')).toBeInTheDocument()
    })

    test('клик по «✕» во втором элементе вызывает onDelete именно с его id', async () => {
        const onDelete = vi.fn()
        render(
            <TodoList todos={todos} onToggle={vi.fn()} onDelete={onDelete} onToggleFavorite={vi.fn()} />
        )

        const items = screen.getAllByRole('listitem')
        await user.click(within(items[1]).getByRole('button', { name: '✕' }))

        expect(onDelete).toHaveBeenCalledTimes(1)
        expect(onDelete).toHaveBeenCalledWith('2')
    })
})