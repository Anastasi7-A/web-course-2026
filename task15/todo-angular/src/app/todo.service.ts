import { Injectable } from '@angular/core';

export interface Todo {
  id: number;
  title: string;
  done: boolean;
  createdAt: string;
}

export type Filter = 'all' | 'active' | 'done';
export type Sort = 'new' | 'old' | 'title' | 'active';

@Injectable({ providedIn: 'root' })
export class TodoService {
  private readonly key = 'todo-angular.v1';
  private todos: Todo[] = this.load();
  private nextId = this.todos.reduce((m, t) => Math.max(m, t.id), 0) + 1;

  private load(): Todo[] {
    try {
      const raw = localStorage.getItem(this.key);
      if (raw) return JSON.parse(raw) as Todo[];
    } catch {
      /* повреждённое хранилище — начинаем с seed */
    }
    const now = Date.now();
    const day = 86400000;
    return [
      { id: 1, title: 'Установить Angular CLI', done: true, createdAt: new Date(now - day * 3).toISOString() },
      { id: 2, title: 'Создать проект ng new todo-angular', done: true, createdAt: new Date(now - day * 2).toISOString() },
      { id: 3, title: 'Вынести данные в сервис с DI', done: false, createdAt: new Date(now - day).toISOString() },
      { id: 4, title: 'Подключить FormsModule и ngModel', done: false, createdAt: new Date(now - 3600000 * 5).toISOString() },
      { id: 5, title: 'Сравнить Angular и React в README', done: false, createdAt: new Date(now - 3600000).toISOString() },
    ];
  }

  private save(): void {
    try {
      localStorage.setItem(this.key, JSON.stringify(this.todos));
    } catch {
      /* приватный режим — работаем без персистентности */
    }
  }

  stats(): { total: number; done: number; active: number } {
    const total = this.todos.length;
    const done = this.todos.filter((t) => t.done).length;
    return { total, done, active: total - done };
  }

  visible(filter: Filter, query: string, sort: Sort): Todo[] {
    const q = query.trim().toLowerCase();
    const list = this.todos.filter(
      (t) =>
        (filter === 'active' ? !t.done : filter === 'done' ? t.done : true) &&
        (!q || t.title.toLowerCase().includes(q))
    );
    switch (sort) {
      case 'old':
        return list.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      case 'title':
        return list.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
      case 'active':
        return list.sort((a, b) => Number(a.done) - Number(b.done));
      default:
        return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
  }

  add(title: string): void {
    this.todos = [...this.todos, { id: this.nextId++, title, done: false, createdAt: new Date().toISOString() }];
    this.save();
  }

  toggle(id: number): void {
    this.todos = this.todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    this.save();
  }

  rename(id: number, title: string): void {
    this.todos = this.todos.map((t) => (t.id === id ? { ...t, title } : t));
    this.save();
  }

  remove(id: number): void {
    this.todos = this.todos.filter((t) => t.id !== id);
    this.save();
  }

  clearCompleted(): Todo[] {
    const removed = this.todos.filter((t) => t.done);
    this.todos = this.todos.filter((t) => !t.done);
    this.save();
    return removed;
  }

  restore(items: Todo[]): void {
    const ids = new Set(this.todos.map((t) => t.id));
    this.todos = [...this.todos, ...items.filter((t) => !ids.has(t.id))];
    this.save();
  }
}
