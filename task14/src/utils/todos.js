export function filterTodos(todos, filter = 'all') {
    if (!Array.isArray(todos)) {
        throw new TypeError('todos должен быть массивом');
    }

    switch (filter) {
        case 'all':
            return todos;

        case 'active':
            return todos.filter(todo => !todo.completed);

        case 'completed':
            return todos.filter(todo => todo.completed);

        default:
            throw new RangeError(`Неизвестный фильтр: ${filter}`);
    }
}