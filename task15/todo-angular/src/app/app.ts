import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgFor, NgIf } from '@angular/common';
import { TodoService, type Todo, type Filter, type Sort } from './todo.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
  imports: [FormsModule, NgFor, NgIf],
})
export class App {
  title = 'todo·angular';
  today = new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });

  newTitle = '';
  query = '';
  filter: Filter = 'all';
  sort: Sort = 'new';
  filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'Все' },
    { id: 'active', label: 'Активные' },
    { id: 'done', label: 'Готовые' },
  ];

  editingId: number | null = null;
  editTitle = '';
  undo: { label: string; items: Todo[] } | null = null;
  private undoTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(public store: TodoService) {}

  get visible(): Todo[] {
    return this.store.visible(this.filter, this.query, this.sort);
  }

  get stats(): { total: number; done: number; active: number } {
    return this.store.stats();
  }

  get progress(): number {
    const s = this.stats;
    return s.total ? Math.round((s.done / s.total) * 100) : 0;
  }

  countFor(f: Filter): number {
    const s = this.stats;
    return f === 'active' ? s.active : f === 'done' ? s.done : s.total;
  }

  add(): void {
    const t = this.newTitle.trim();
    if (!t) return;
    this.store.add(t);
    this.newTitle = '';
  }

  toggle(todo: Todo): void {
    this.store.toggle(todo.id);
  }

  startEdit(todo: Todo): void {
    this.editingId = todo.id;
    this.editTitle = todo.title;
  }

  saveEdit(): void {
    const t = this.editTitle.trim();
    if (this.editingId !== null && t) this.store.rename(this.editingId, t);
    this.cancelEdit();
  }

  cancelEdit(): void {
    this.editingId = null;
    this.editTitle = '';
  }

  remove(todo: Todo): void {
    this.store.remove(todo.id);
    this.offerUndo(`Удалена «${todo.title}»`, [todo]);
  }

  clearDone(): void {
    const removed = this.store.clearCompleted();
    if (removed.length) this.offerUndo(`Убрано выполненных: ${removed.length}`, removed);
  }

  restore(): void {
    if (this.undo) this.store.restore(this.undo.items);
    this.dismissUndo();
  }

  trackById(_index: number, todo: Todo): number {
    return todo.id;
  }

  fmtDate(iso: string): string {
    return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
  }

  private offerUndo(label: string, items: Todo[]): void {
    this.dismissUndo();
    this.undo = { label, items };
    this.undoTimer = setTimeout(() => this.dismissUndo(), 6000);
  }

  private dismissUndo(): void {
    if (this.undoTimer) clearTimeout(this.undoTimer);
    this.undoTimer = null;
    this.undo = null;
  }
}
