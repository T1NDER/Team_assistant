'use client';

import { useStore } from '@/store';
import {
  FolderKanban, CheckSquare, AlertTriangle, Users, TrendingUp, Clock,
  ArrowUpRight, ArrowDownRight, Calendar
} from 'lucide-react';
import { TaskStatus, ProjectStatus } from '@/types';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';

const COLORS = ['#3b82f6', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444'];

export default function DashboardPage() {
  const { projects, tasks, risks, users } = useStore();

  // Stats
  const activeProjects = projects.filter((p) => p.status === 'active').length;
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'done').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length;
  const highRisks = risks.filter((r) => r.level === 'high' || r.level === 'critical').length;
  const totalHours = tasks.reduce((sum, t) => sum + t.loggedHours, 0);

  // Task status distribution
  const taskStatusData = [
    { name: 'Бэклог', value: tasks.filter((t) => t.status === 'backlog').length },
    { name: 'К выполнению', value: tasks.filter((t) => t.status === 'todo').length },
    { name: 'В работе', value: tasks.filter((t) => t.status === 'in_progress').length },
    { name: 'На ревью', value: tasks.filter((t) => t.status === 'review').length },
    { name: 'Готово', value: tasks.filter((t) => t.status === 'done').length },
  ];

  // Workload data
  const workloadData = users.map((u) => ({ name: u.name.split(' ')[0], workload: u.workload }));

  // Recent tasks
  const recentTasks = [...tasks].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5);

  // Upcoming deadlines
  const upcomingDeadlines = tasks
    .filter((t) => t.dueDate && t.status !== 'done')
    .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''))
    .slice(0, 5);

  const statCards = [
    { label: 'Активные проекты', value: activeProjects, icon: FolderKanban, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/30' },
    { label: 'Всего задач', value: totalTasks, icon: CheckSquare, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/30' },
    { label: 'Выполнено', value: `${Math.round((completedTasks / totalTasks) * 100)}%`, icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/30' },
    { label: 'Высокие риски', value: highRisks, icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/30' },
    { label: 'Часов затрачено', value: totalHours, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/30' },
    { label: 'Участников', value: users.length, icon: Users, color: 'text-cyan-500', bg: 'bg-cyan-50 dark:bg-cyan-900/30' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Дашборд</h1>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between mb-2">
              <div className={`p-2 rounded-lg ${stat.bg}`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </div>
            <p className="text-2xl font-bold dark:text-white">{stat.value}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task distribution */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="font-semibold text-slate-800 dark:text-white mb-4">Распределение задач</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={taskStatusData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                label
              >
                {taskStatusData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Workload */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="font-semibold text-slate-800 dark:text-white mb-4">Загрузка сотрудников</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={workloadData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="workload" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent tasks */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="font-semibold text-slate-800 dark:text-white mb-4">Последние задачи</h2>
          <div className="space-y-3">
            {recentTasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-700 last:border-0">
                <div>
                  <p className="text-sm font-medium dark:text-white">{task.title}</p>
                  <p className="text-xs text-slate-400">{task.projectId}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  task.status === 'done' ? 'bg-green-100 text-green-700' :
                  task.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                  'bg-slate-100 text-slate-600'
                }`}>
                  {task.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming deadlines */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="font-semibold text-slate-800 dark:text-white mb-4">Ближайшие дедлайны</h2>
          <div className="space-y-3">
            {upcomingDeadlines.map((task) => {
              const days = Math.ceil((new Date(task.dueDate!).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
              return (
                <div key={task.id} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-700 last:border-0">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <div>
                      <p className="text-sm font-medium dark:text-white">{task.title}</p>
                      <p className="text-xs text-slate-400">{task.dueDate}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-medium ${
                    days < 0 ? 'text-red-500' : days <= 3 ? 'text-orange-500' : 'text-green-500'
                  }`}>
                    {days < 0 ? `Просрочено ${Math.abs(days)}д` : `${days}д`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
