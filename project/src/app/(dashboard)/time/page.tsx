'use client';

import { useStore } from '@/store';
import { useState } from 'react';
import { Clock, Plus, Trash2, X, Calendar, User } from 'lucide-react';
import { formatDate } from '@/utils/helpers';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

export default function TimePage() {
  const { timeEntries, tasks, users, addTimeEntry, deleteTimeEntry } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ userId: '', taskId: '', date: new Date().toISOString().split('T')[0], hours: 0, description: '' });

  const handleAdd = () => {
    addTimeEntry(formData);
    setShowModal(false);
    setFormData({ userId: '', taskId: '', date: new Date().toISOString().split('T')[0], hours: 0, description: '' });
  };

  // Hours by user
  const hoursByUser = users.map(u => {
    const userEntries = timeEntries.filter(e => e.userId === u.id);
    return { name: u.name.split(' ')[0], hours: userEntries.reduce((sum, e) => sum + e.hours, 0) };
  }).filter(d => d.hours > 0);

  // Hours by task
  const hoursByTask = tasks.map(t => {
    const taskEntries = timeEntries.filter(e => e.taskId === t.id);
    return { name: t.title.substring(0, 20), hours: taskEntries.reduce((sum, e) => sum + e.hours, 0) };
  }).filter(d => d.hours > 0).slice(0, 10);

  const totalHours = timeEntries.reduce((sum, e) => sum + e.hours, 0);
  const avgHours = timeEntries.length > 0 ? Math.round(totalHours / timeEntries.length * 10) / 10 : 0;

  const USER_COLORS = ['#3b82f6', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444', '#06b6d4', '#ec4899', '#84cc16'];
  const TASK_COLORS = ['#3b82f6', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Clock className="w-6 h-6" /> Учёт времени
        </h1>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm">
          <Plus className="w-4 h-4" /> Добавить запись
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <p className="text-2xl font-bold dark:text-white">{totalHours}ч</p>
          <p className="text-xs text-slate-500 mt-1">Всего затрачено</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <p className="text-2xl font-bold dark:text-white">{timeEntries.length}</p>
          <p className="text-xs text-slate-500 mt-1">Записей</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <p className="text-2xl font-bold dark:text-white">{avgHours}ч</p>
          <p className="text-xs text-slate-500 mt-1">Среднее за запись</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="font-semibold text-slate-800 dark:text-white mb-4">Часы по сотрудникам</h2>
          {hoursByUser.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={hoursByUser}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="hours" radius={[4, 4, 0, 0]}>
                  {hoursByUser.map((_, i) => <Cell key={i} fill={USER_COLORS[i % USER_COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-slate-400 text-center py-10">Нет записей</p>
          )}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="font-semibold text-slate-800 dark:text-white mb-4">Часы по задачам</h2>
          {hoursByTask.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={hoursByTask}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="hours" radius={[4, 4, 0, 0]}>
                  {hoursByTask.map((_, i) => <Cell key={i} fill={TASK_COLORS[i % TASK_COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-slate-400 text-center py-10">Нет записей</p>
          )}
        </div>
      </div>

      {/* Time entries table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-750 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="text-left p-3 font-medium text-slate-600 dark:text-slate-300">Дата</th>
                <th className="text-left p-3 font-medium text-slate-600 dark:text-slate-300">Сотрудник</th>
                <th className="text-left p-3 font-medium text-slate-600 dark:text-slate-300">Задача</th>
                <th className="text-left p-3 font-medium text-slate-600 dark:text-slate-300">Описание</th>
                <th className="text-left p-3 font-medium text-slate-600 dark:text-slate-300">Часы</th>
                <th className="p-3 w-16"></th>
              </tr>
            </thead>
            <tbody>
              {timeEntries.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-center text-slate-400">Нет записей</td></tr>
              ) : (
                [...timeEntries].sort((a, b) => b.date.localeCompare(a.date)).map(entry => {
                  const user = users.find(u => u.id === entry.userId);
                  const task = tasks.find(t => t.id === entry.taskId);
                  return (
                    <tr key={entry.id} className="border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750">
                      <td className="p-3 dark:text-slate-300">{formatDate(entry.date)}</td>
                      <td className="p-3 dark:text-slate-300">{user?.name || '—'}</td>
                      <td className="p-3 dark:text-slate-300">{task?.title || '—'}</td>
                      <td className="p-3 text-slate-500 dark:text-slate-400 max-w-xs truncate">{entry.description}</td>
                      <td className="p-3 font-medium dark:text-white">{entry.hours}ч</td>
                      <td className="p-3">
                        <button onClick={() => deleteTimeEntry(entry.id)} className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20">
                          <Trash2 className="w-3.5 h-3.5 text-red-400" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold dark:text-white">Добавить запись времени</h2>
                <button onClick={() => setShowModal(false)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
                  <X className="w-5 h-5 dark:text-white" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Сотрудник *</label>
                  <select value={formData.userId} onChange={e => setFormData(p => ({ ...p, userId: e.target.value }))} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm">
                    <option value="">Выберите</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Задача</label>
                  <select value={formData.taskId} onChange={e => setFormData(p => ({ ...p, taskId: e.target.value }))} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm">
                    <option value="">Не выбрана</option>
                    {tasks.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Дата</label>
                  <input type="date" value={formData.date} onChange={e => setFormData(p => ({ ...p, date: e.target.value }))} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Часы *</label>
                  <input type="number" min="0.5" max="24" step="0.5" value={formData.hours || ''} onChange={e => setFormData(p => ({ ...p, hours: Number(e.target.value) }))} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Описание</label>
                  <input type="text" value={formData.description} onChange={e => setFormData(p => ({ ...p, description: e.target.value }))} placeholder="Над чем работали" className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm" />
                </div>
              </div>

              <button onClick={handleAdd} disabled={!formData.userId || !formData.hours} className="w-full mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50">Добавить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
