

import type { Task, Category, User } from '../types';

const TASKS_KEY = 'todo_app_tasks';
const CATEGORIES_KEY = 'todo_app_categories';
const USER_KEY = 'todo_app_user';

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'trabalho',
    name: 'Trabalho',
    color: 'bg-sky-50 text-sky-700',
    borderColor: 'border-sky-200',
  },
  {
    id: 'pessoal',
    name: 'Pessoal',
    color: 'bg-emerald-50 text-emerald-700',
    borderColor: 'border-emerald-200',
  },
  {
    id: 'estudos',
    name: 'Estudos',
    color: 'bg-amber-50 text-amber-700',
    borderColor: 'border-amber-200',
  },
  {
    id: 'saude',
    name: 'Saúde',
    color: 'bg-rose-50 text-rose-700',
    borderColor: 'border-rose-200',
  }
];

export const storage = {
  // Tasks
  getTasks(): Task[] {
    const data = localStorage.getItem(TASKS_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveTasks(tasks: Task[]): void {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  },

  // Categories
  getCategories(): Category[] {
    const data = localStorage.getItem(CATEGORIES_KEY);
    if (!data) {
      this.saveCategories(DEFAULT_CATEGORIES);
      return DEFAULT_CATEGORIES;
    }
    return JSON.parse(data);
  },

  saveCategories(categories: Category[]): void {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
  },

  // User Authentication
  getUser(): User | null {
    const data = localStorage.getItem(USER_KEY);
    return data ? JSON.parse(data) : null;
  },

  saveUser(user: User): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  clearUser(): void {
    localStorage.removeItem(USER_KEY);
  }
};
