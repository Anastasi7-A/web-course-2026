import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, test, expect, vi, beforeEach } from 'vitest'
import TodoForm from './TodoForm'

describe('TodoForm', () => {
    let user

    beforeEach(() => {
        user = userEvent.setup()
    })

    test('рендерится и содержит поле ввода и кнопку «Добавить»', () => {
        render(<TodoForm onAdd={vi.fn()} />)

        expect(screen.getByRole('textbox')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Добавить' })).toBeInTheDocument()
    })

    test('кнопка «Добавить» заблокирована, пока поле пустое', () => {
        render(<TodoForm onAdd={vi.fn()} />)

        expect(screen.getByRole('button', { name: 'Добавить' })).toBeDisabled()
    })

    test('при вводе текста и клике на «Добавить» onAdd вызывается с введённым текстом', async () => {
        const onAdd = vi.fn()
        render(<TodoForm onAdd={onAdd} />)

        await user.type(screen.getByRole('textbox'), 'Написать тесты')
        await user.click(screen.getByRole('button', { name: 'Добавить' }))

        expect(onAdd).toHaveBeenCalledTimes(1)
        expect(onAdd).toHaveBeenCalledWith('Написать тесты')
    })

    test('после добавления задачи поле ввода очищается', async () => {
        const onAdd = vi.fn()
        render(<TodoForm onAdd={onAdd} />)

        const input = screen.getByRole('textbox')
        await user.type(input, 'Сдать лабораторную')
        await user.click(screen.getByRole('button', { name: 'Добавить' }))

        expect(input).toHaveValue('')
    })

    test('не вызывает onAdd, если введены только пробелы', async () => {
        const onAdd = vi.fn()
        render(<TodoForm onAdd={onAdd} />)

        const input = screen.getByRole('textbox')
        const button = screen.getByRole('button', { name: 'Добавить' })

        await user.type(input, '   ')

        expect(button).toBeDisabled()
        await user.click(button)
        expect(onAdd).not.toHaveBeenCalled()
    })

    test('форму можно отправить по Enter', async () => {
        const onAdd = vi.fn()
        render(<TodoForm onAdd={onAdd} />)

        await user.type(screen.getByRole('textbox'), 'Задача через Enter{Enter}')

        expect(onAdd).toHaveBeenCalledWith('Задача через Enter')
    })
})