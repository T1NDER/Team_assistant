'use client';

import { useStore } from '@/store';
import { useState } from 'react';
import {
  Users, Plus, Edit2, Trash2, X, Mail, Briefcase, Calendar,
  TrendingUp, TrendingDown, Clock, AlertCircle, CheckCircle2
} from 'lucide-react';
import { cn } from '@/utils/helpers';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend
} from 'recharts';

const WORKLOAD_COLORS = ['#10b981', '#f59e0b', '#ef4444'];
const ROLE_COLORS: Record<string, string> = {
  'Project Manager': '#3b82f6',
  'Developer': '#8b5cf6',
  'Designer': '#ec4899',
  'QA Engineer': '#f59e0b',
  'DevOps': '#06b6d4',
};

export default function TeamPage() {
  const { users, projects, tasks, timeEntries, updateUser, addUser, deleteTimeEntry } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '', email: '', role: '', workload: 50,
    vacationStart: '', vacationEnd: '', sickLeave: false,
  });

  const openCreate = () => {
    setEditingUser(null);
    setFormData({ name: '', email: '', role: 'Developer', workload: 50, vacationStart: '', vacationEnd: '', sickLeave: false });
    setShowModal(true);
  };

  const openEdit = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;
    setEditingUser(userId);
    setFormData({
      name: user.name, email: user.email, role: user.role, workload: user.workload,
      vacationStart: user.vacationStart || '', vacationEnd: user.vacationEnd || '',
      sickLeave: user.sickLeave || false,
    });
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (editingUser) {
      updateUser(editingUser, formData);
    } else {
      addUser(formData);
    }
    setShowModal(false);
  };

  // Stats
  const totalUsers = users.length;
  const overloaded = users.filter(u => u.workload > 85).length;
  const available = users.filter(u => u.workload < 50).length;
  const onVacation = users.filter(u => u.vacationStart).length;
  const onSickLeave = users.filter(u => u.sickLeave).length;
  const totalHours = timeEntries.reduce((sum, e) => sum + e.hours, 0);

  // Workload distribution
  const workloadData = users.map(u => ({
    name: u.name.split(' ')[0],
    workload: u.workload,
  }));

  // Role distribution
  const roleData = Object.entries(
    users.reduce((acc, u) => {
      acc[u.role] = (acc[u.role] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([role, count]) => ({ role, count }));

  // User task stats
  const getUserStats = (userId: string) => {
    const userTasks = tasks.filter(t => t.assigneeId === userId);
    const completed = userTasks.filter(t => t.status === 'done').length;
    const inProgress = userTasks.filter(t => t.status === 'in_progress').length;
    const userTimeEntries = timeEntries.filter(e => e.userId === userId);
    const totalUserHours = userTimeEntries.reduce((sum, e) => sum + e.hours, 0);
    return { total: userTasks.length, completed, inProgress, hours: totalUserHours };
  };

  // Availability status
  const getStatus = (user: typeof users[0]) => {
    if (user.sickLeave) return { label: 'Больничный', color: 'text-red-500', icon: AlertCircle, bg: 'bg-red-50 dark:bg-red-900/20' };
    if (user.vacationStart) return { label: 'Отпуск', color: 'text-amber-500', icon: Calendar, bg: 'bg-amber-50 dark:bg-amber-900/20' };
    if (user.workload > 85) return { label: 'Перегружен', color: 'text-orange-500', icon: TrendingDown, bg: 'bg-orange-50 dark:bg-orange-900/20' };
    if (user.workload < 50) return { label: 'Доступен', color: 'text-green-500', icon: CheckCircle2, bg: 'bg-green-50 dark:bg-green-900/20' };
    return { label: 'В работе', color: 'text-blue-500', icon: Briefcase, bg: 'bg-blue-50 dark:bg-blue-900/20' };
  };

  const ROLE_OPTIONS = ['Project Manager', 'Developer', 'Designer', 'QA Engineer', 'DevOps', 'Business Analyst'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Users className="w-6 h-6" /> Команда
        </h1>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm"
        >
          <Plus className="w-4 h-4" /> Добавить участника
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <Users className="w-5 h-5 text-blue-500 mb-2" />
          <p className="text-2xl font-bold dark:text-white">{totalUsers}</p>
          <p className="text-xs text-slate-500">Всего</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <CheckCircle2 className="w-5 h-5 text-green-500 mb-2" />
          <p className="text-2xl font-bold dark:text-white">{available}</p>
          <p className="text-xs text-slate-500">Доступны</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <TrendingDown className="w-5 h-5 text-red-500 mb-2" />
          <p className="text-2xl font-bold dark:text-white">{overloaded}</p>
          <p className="text-xs text-slate-500">Перегружены</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <Calendar className="w-5 h-5 text-amber-500 mb-2" />
          <p className="text-2xl font-bold dark:text-white">{onVacation}</p>
          <p className="text-xs text-slate-500">В отпуске</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <AlertCircle className="w-5 h-5 text-purple-500 mb-2" />
          <p className="text-2xl font-bold dark:text-white">{onSickLeave}</p>
          <p className="text-xs text-slate-500">На больничном</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <Clock className="w-5 h-5 text-cyan-500 mb-2" />
          <p className="text-2xl font-bold dark:text-white">{totalHours}ч</p>
          <p className="text-xs text-slate-500">Затрачено</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Workload chart */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="font-semibold text-slate-800 dark:text-white mb-4">Загрузка команды</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={workloadData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="workload" radius={[4, 4, 0, 0]}>
                {workloadData.map((entry, i) => (
                  <Cell
                    key={i}
                    fill={entry.workload > 85 ? WORKLOAD_COLORS[2] : entry.workload > 60 ? WORKLOAD_COLORS[1] : WORKLOAD_COLORS[0]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Role distribution */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="font-semibold text-slate-800 dark:text-white mb-4">Распределение по ролям</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={roleData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                fill="#8884d8"
                dataKey="count"
                label={(props: any) => `${props.payload.role}: ${props.payload.count}`}
              >
                {roleData.map((entry, i) => (
                  <Cell key={i} fill={ROLE_COLORS[entry.role] || WORKLOAD_COLORS[i % WORKLOAD_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* User cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {users.map(user => {
          const stats = getUserStats(user.id);
          const status = getStatus(user);
          const StatusIcon = status.icon;
          const initials = user.name.split(' ').map(n => n[0]).join('');
          const roleColor = ROLE_COLORS[user.role] || '#64748b';

          return (
            <div key={user.id} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              {/* Header */}
              <div className="p-4 border-b border-slate-100 dark:border-slate-700">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white font-medium text-sm"
                      style={{ background: `linear-gradient(135deg, ${roleColor}, ${roleColor}88)` }}
                    >
                      {initials}
                    </div>
                    <div>
                      <h3 className="font-medium dark:text-white">{user.name}</h3>
                      <p className="text-xs text-slate-400">{user.role}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => openEdit(user.id)}
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700"
                    >
                      <Edit2 className="w-4 h-4 text-slate-400" />
                    </button>
                  </div>
                </div>

                {/* Status */}
                <div className={cn('mt-3 flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium', status.bg, status.color)}>
                  <StatusIcon className="w-3.5 h-3.5" />
                  {status.label}
                </div>
              </div>

              {/* Body */}
              <div className="p-4 space-y-3">
                {/* Contact */}
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Mail className="w-3.5 h-3.5" />
                  {user.email}
                </div>

                {/* Workload */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">Загрузка</span>
                    <span className={cn(
                      'font-medium',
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

                {/* Stats */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-50 dark:bg-slate-750 rounded-lg p-2 text-center">
                    <p className="text-lg font-bold dark:text-white">{stats.total}</p>
                    <p className="text-[10px] text-slate-500">Задач</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-750 rounded-lg p-2 text-center">
                    <p className="text-lg font-bold dark:text-white">{stats.completed}</p>
                    <p className="text-[10px] text-slate-500">Выполнено</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-750 rounded-lg p-2 text-center">
                    <p className="text-lg font-bold dark:text-white">{stats.inProgress}</p>
                    <p className="text-[10px] text-slate-500">В работе</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-750 rounded-lg p-2 text-center">
                    <p className="text-lg font-bold dark:text-white">{stats.hours}ч</p>
                    <p className="text-[10px] text-slate-500">Затрачено</p>
                  </div>
                </div>

                {/* Vacation info */}
                {user.vacationStart && (
                  <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 dark:bg-amber-900/20 px-3 py-2 rounded-lg">
                    <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Отпуск: {user.vacationStart} — {user.vacationEnd}</span>
                  </div>
                )}

                {user.sickLeave && (
                  <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>На больничном</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {users.length === 0 && (
        <div className="text-center py-20">
          <Users className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <p className="text-slate-500 dark:text-slate-400">Нет участников. Добавьте первого!</p>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold dark:text-white">
                  {editingUser ? 'Редактировать участника' : 'Новый участник'}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  <X className="w-5 h-5 dark:text-white" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Имя *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                    placeholder="Иван Иванов"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Email *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                    placeholder="ivan@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Роль</label>
                  <select
                    value={formData.role}
                    onChange={e => setFormData(p => ({ ...p, role: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                  >
                    {ROLE_OPTIONS.map(role => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">
                    Загрузка: {formData.workload}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={formData.workload}
                    onChange={e => setFormData(p => ({ ...p, workload: Number(e.target.value) }))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-slate-400 mt-1">
                    <span>0%</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Отпуск с</label>
                    <input
                      type="date"
                      value={formData.vacationStart}
                      onChange={e => setFormData(p => ({ ...p, vacationStart: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Отпуск по</label>
                    <input
                      type="date"
                      value={formData.vacationEnd}
                      onChange={e => setFormData(p => ({ ...p, vacationEnd: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.sickLeave}
                    onChange={e => setFormData(p => ({ ...p, sickLeave: e.target.checked }))}
                    className="rounded border-slate-300 dark:border-slate-600"
                  />
                  <span className="dark:text-slate-300">На больничном</span>
                </label>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  Отмена
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!formData.name || !formData.email}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {editingUser ? 'Сохранить' : 'Добавить'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
