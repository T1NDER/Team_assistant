import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function formatHours(hours: number): string {
  return `${hours}ч`;
}

export function daysRemaining(date: string): number {
  const target = new Date(date);
  const now = new Date();
  const diff = target.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function calculateProgress(current: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((current / total) * 100);
}

export function predictCompletionDate(startDate: string, dueDate: string, progress: number): string | null {
  if (progress <= 0 || progress >= 100) return null;
  const start = new Date(startDate).getTime();
  const due = new Date(dueDate).getTime();
  const totalDuration = due - start;
  const estimatedTotal = totalDuration / (progress / 100);
  const predictedEnd = new Date(start + estimatedTotal);
  return predictedEnd.toISOString().split('T')[0];
}

export const statusLabels: Record<string, string> = {
  backlog: 'Бэклог',
  todo: 'К выполнению',
  in_progress: 'В работе',
  review: 'На ревью',
  done: 'Готово',
  planning: 'Планирование',
  active: 'Активный',
  on_hold: 'На паузе',
  completed: 'Завершён',
  archived: 'Архив',
  scrum: 'Scrum',
  kanban: 'Kanban',
  waterfall: 'Waterfall',
  hybrid: 'Гибридный',
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
  critical: 'Критический',
  identified: 'Выявлен',
  mitigating: 'Митигация',
  monitored: 'Мониторинг',
  closed: 'Закрыт',
};

export const priorityColors: Record<string, string> = {
  low: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  high: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
  critical: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
};

export const statusColors: Record<string, string> = {
  backlog: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200',
  todo: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
  in_progress: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200',
  review: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-200',
  done: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200',
};
