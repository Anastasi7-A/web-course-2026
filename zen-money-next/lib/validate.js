export function validateCategory(body) {
    if (!body || typeof body.name !== 'string' || body.name.trim() === '') {
        return 'Поле name обязательно и должно быть непустой строкой';
    }
    if (body.type !== 'income' && body.type !== 'expense') {
        return "Поле type должно быть 'income' или 'expense'";
    }
    return null;
}

export function validateTransaction(body) {
    if (!body || typeof body.amount !== 'number' || !(body.amount > 0)) {
        return 'amount должен быть числом больше 0';
    }
    if (!Number.isInteger(body.category_id)) {
        return 'category_id должен быть целым числом';
    }
    if (!body.date || typeof body.date !== 'string') {
        return 'Поле date обязательно (формат YYYY-MM-DD)';
    }
    return null;
}