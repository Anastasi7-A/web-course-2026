import { memo } from 'react'

/**
 * @param {{
 *   todo: { id: string, text: string, completed: boolean },
 *   onToggle: (id: string) => void,
 *   onDelete: (id: string) => void
 *   onToggleFavorite: (id: string) => void
 * }} props
 */

const TodoItem = memo(function TodoItem({ todo, onToggle, onDelete, onToggleFavorite}) {
    return (
        <li className={`todo-item ${todo.completed ? 'completed' : ''}`}>
            <label>
                <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => onToggle(todo.id)}
                />
                <span>{todo.text}</span>
            </label>

            <div style={{ display: 'flex', gap: '8px' }}>
                <button
                    className="favorite-btn"
                    onClick={() => onToggleFavorite(todo.id)}
                    style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '20px',
                        padding: '4px'
                    }}
                    title={todo.isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'}
                >
                    {todo.isFavorite ? '⭐' : '☆'}
                </button>

            <button className="delete-btn" onClick={() => onDelete(todo.id)}>
                ✕
            </button>
            </div>
        </li>
    )
})

export default TodoItem