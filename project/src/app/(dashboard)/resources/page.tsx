'use client';

import { useStore } from '@/store';
import { useState } from 'react';
import { Users, Plus, Edit2, X, Calendar, TrendingUp, TrendingDown, Briefcase } from 'lucide-react';
import { cn } from '@/utils/helpers';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

const WORKLOAD_COLORS = ['#10b981', '#f59e0b', '#ef4444'];

export default function ResourcesPage() {
  const { users, projects, timeEntries, updateUser, addTimeEntry } = useStore();
  const [showUserModal, setShowUserModal] = useState(false);
  const [showTimeModal, setShowTimeModal] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [formData, setFormData] = useState({ name: '', email: '', role: '', workload: 50, vacationStart: '', vacationEnd: '', sickLeave: false });
  const [timeData, setTimeData] = useState({ userId: '', taskId: '', date: '', hours: 0, description: '' });

  const openEditUser = (user: any) => {
    setEditingUser(user);
    setFormData({ name: user.name, email: user.email, role: user.role, workload: user.workload, vacationStart: user.vacationStart || '', vacationEnd: user.vacationEnd || '', sickLeave: user.sickLeave || false });
    setShowUserModal(true);
  };

  const handleSaveUser = () => {
    if (editingUser) {
      updateUser(editingUser.id, formData);
    }
    setShowUserModal(false);
  };

  const handleAddTime = () => {
    addTimeEntry(timeData);
    setShowTimeModal(false);
    setTimeData({ userId: '', taskId: '', date: '', hours: 0, description: '' });
  };

  // Workload distribution
  const workloadData = users.map(u => ({
    name: u.name.split(' ')[0],
    workload: u.workload,
    color: u.workload > 85 ? WORKLOAD_COLORS[2] : u.workload > 60 ? WORKLOAD_COLORS[1] : WORKLOAD_COLORS[0],
  }));

  // Overloaded users
  const overloaded = users.filter(u => u.workload > 85);
  const available = users.filter(u => u.workload < 50);
  const onVacation = users.filter(u => u.vacationStart);

  // Total logged hours
  const totalHours = timeEntries.reduce((sum, e) => sum + e.hours, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Users className="w-6 h-6" /> Ресурсы
        </h1>
        <div className="flex gap-2">
          <button
            onClick={() => setShowTimeModal(true)}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition text-sm"
          >
            <Calendar className="w-4 h-4" /> Учёт времени
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-2xl font-bold dark:text-white">{users.length}</p>
          <p className="text-xs text-slate-500">Всего участников</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-2xl font-bold dark:text-white">{available.length}</p>
          <p className="text-xs text-slate-500">Доступны (&lt;50%)</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-2">
            <TrendingDown className="w-5 h-5 text-red-500" />
          </div>
          <p className="text-2xl font-bold dark:text-white">{overloaded.length}</p>
          <p className="text-xs text-slate-500">Перегружены (&gt;85%)</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-2xl font-bold dark:text-white">{totalHours}ч</p>
          <p className="text-xs text-slate-500">Затрачено часов</p>
        </div>
      </div>

      {/* Workload chart */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
        <h2 className="font-semibold text-slate-800 dark:text-white mb-4">Загрузка сотрудников</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={workloadData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
            <Tooltip />
            <Bar dataKey="workload" radius={[4, 4, 0, 0]}>
              {workloadData.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* User cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {users.map(user => {
          const userTimeEntries = timeEntries.filter(e => e.userId === user.id);
          const totalUserHours = userTimeEntries.reduce((sum, e) => sum + e.hours, 0);
          return (
            <div key={user.id} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-medium">
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="font-medium dark:text-white">{user.name}</h3>
                    <p className="text-xs text-slate-400">{user.role}</p>
                  </div>
                </div>
                <button onClick={() => openEditUser(user)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
                  <Edit2 className="w-4 h-4 text-slate-400" />
                </button>
              </div>

              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">Загрузка</span>
                    <span className={cn(
                      user.workload > 85 ? 'text-red-500' : user.workload > 60 ? 'text-amber-500' : 'text-green-500'
                    )}>{user.workload}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all',
                        user.workload > 85 ? 'bg-red-500' : user.workload > 60 ? 'bg-amber-500' : 'bg-green-500'
                      )}
                      style={{ width: `${user.workload}%` }}
                    />
                  </div>
                </div>

                {user.vacationStart && (
                  <div className="flex items-center gap-1 text-xs text-amber-600 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded">
                    <Calendar className="w-3 h-3" />
                    Отпуск: {user.vacationStart} — {user.vacationEnd}
                  </div>
                )}

                {user.sickLeave && (
                  <div className="flex items-center gap-1 text-xs text-red-600 bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded">
                    <Briefcase className="w-3 h-3" />
                    Больничный
                  </div>
                )}

                <div className="text-xs text-slate-400">
                  <p>Затрачено: {totalUserHours}ч</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit user modal */}
      {showUserModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold dark:text-white">Редактировать</h2>
                <button onClick={() => setShowUserModal(false)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
                  <X className="w-5 h-5 dark:text-white" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Имя</label>
                  <input type="text" value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Email</label>
                  <input type="email" value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Роль</label>
                  <input type="text" value={formData.role} onChange={e => setFormData(p => ({ ...p, role: e.target.value }))} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Загрузка: {formData.workload}%</label>
                  <input type="range" min="0" max="100" value={formData.workload} onChange={e => setFormData(p => ({ ...p, workload: Number(e.target.value) }))} className="w-full" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Отпуск с</label>
                    <input type="date" value={formData.vacationStart} onChange={e => setFormData(p => ({ ...p, vacationStart: e.target.value }))} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Отпуск по</label>
                    <input type="date" value={formData.vacationEnd} onChange={e => setFormData(p => ({ ...p, vacationEnd: e.target.value }))} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm" />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={formData.sickLeave} onChange={e => setFormData(p => ({ ...p, sickLeave: e.target.checked }))} className="rounded" />
                  <span className="dark:text-slate-300">Больничный</span>
                </label>
              </div>
              <button onClick={handleSaveUser} className="w-full mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">Сохранить</button>
            </div>
          </div>
        </div>
      )}

      {/* Time entry modal */}
      {showTimeModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold dark:text-white">Учёт времени</h2>
                <button onClick={() => setShowTimeModal(false)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
                  <X className="w-5 h-5 dark:text-white" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Сотрудник</label>
                  <select value={timeData.userId} onChange={e => setTimeData(p => ({ ...p, userId: e.target.value }))} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm">
                    <option value="">Выберите</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Дата</label>
                  <input type="date" value={timeData.date} onChange={e => setTimeData(p => ({ ...p, date: e.target.value }))} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Часы</label>
                  <input type="number" min="0" max="24" value={timeData.hours} onChange={e => setTimeData(p => ({ ...p, hours: Number(e.target.value) }))} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Описание</label>
                  <input type="text" value={timeData.description} onChange={e => setTimeData(p => ({ ...p, description: e.target.value }))} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm" placeholder="Над чем работали" />
                </div>
              </div>
              <button onClick={handleAddTime} disabled={!timeData.userId || !timeData.hours} className="w-full mt-6 px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 disabled:opacity-50">Добавить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
