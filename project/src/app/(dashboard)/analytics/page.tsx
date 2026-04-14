'use client';

import { useStore } from '@/store';
import { useMemo } from 'react';
import { BarChart3, TrendingUp, Calendar, Target, Clock, AlertTriangle, ArrowUpRight } from 'lucide-react';
import { cn, formatDate, daysRemaining, predictCompletionDate, calculateProgress } from '@/utils/helpers';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend, Area, AreaChart, Cell
} from 'recharts';

export default function AnalyticsPage() {
  const { projects, tasks, risks } = useStore();

  // Gantt-like data
  const ganttData = useMemo(() => {
    return projects.map(p => {
      const projectTasks = tasks.filter(t => t.projectId === p.id);
      const completed = projectTasks.filter(t => t.status === 'done').length;
      const progress = projectTasks.length > 0 ? Math.round((completed / projectTasks.length) * 100) : 0;
      const predictedEnd = predictCompletionDate(p.startDate, p.endDate, progress);
      return { ...p, progress, taskCount: projectTasks.length, completedTasks: completed, predictedEnd };
    });
  }, [projects, tasks]);

  // Burndown simulation
  const burndownData = useMemo(() => {
    // Generate ideal vs actual burndown for active projects
    const activeProject = projects.find(p => p.status === 'active');
    if (!activeProject) return [];

    const projectTasks = tasks.filter(t => t.projectId === activeProject.id);
    const total = projectTasks.length;
    const start = new Date(activeProject.startDate).getTime();
    const end = new Date(activeProject.endDate).getTime();
    const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    
    const doneByDate: Record<string, number> = {};
    projectTasks.filter(t => t.status === 'done').forEach(t => {
      if (t.updatedAt) {
        doneByDate[t.updatedAt] = (doneByDate[t.updatedAt] || 0) + 1;
      }
    });

    const data = [];
    let cumulative = 0;
    for (let i = 0; i <= totalDays; i += Math.max(1, Math.floor(totalDays / 20))) {
      const date = new Date(start + i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      const idealRemaining = Math.max(0, total - (total * (i / totalDays)));
      cumulative += Object.entries(doneByDate)
        .filter(([d]) => d <= dateStr)
        .reduce((sum, [, count]) => sum + count, 0);
      const actualRemaining = Math.max(0, total - cumulative);
      
      data.push({
        date: dateStr.slice(5),
        ideal: Math.round(idealRemaining),
        actual: actualRemaining,
      });
    }
    return data;
  }, [projects, tasks]);

  // Velocity (tasks completed per period)
  const velocityData = useMemo(() => {
    const sorted = tasks.filter(t => t.status === 'done').sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));
    const byMonth: Record<string, number> = {};
    sorted.forEach(t => {
      const month = t.updatedAt.slice(0, 7);
      byMonth[month] = (byMonth[month] || 0) + 1;
    });
    return Object.entries(byMonth).map(([month, count]) => ({ month, completed: count }));
  }, [tasks]);

  // Risk trend
  const riskByProject = projects.map(p => ({
    name: p.name.substring(0, 15),
    total: risks.filter(r => r.projectId === p.id).length,
    high: risks.filter(r => r.projectId === p.id && (r.level === 'high' || r.level === 'critical')).length,
  }));

  // Completion predictions
  const predictions = ganttData.filter(p => p.progress > 0 && p.progress < 100);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
        <BarChart3 className="w-6 h-6" /> Аналитика
      </h1>

      {/* Predictions */}
      {predictions.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
          <h2 className="font-semibold text-blue-800 dark:text-blue-300 mb-3 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" /> Прогноз завершения
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {predictions.map(p => {
              const isDelayed = p.predictedEnd && p.predictedEnd > p.endDate;
              return (
                <div key={p.id} className="bg-white/70 dark:bg-slate-800/70 rounded-lg p-3">
                  <p className="font-medium dark:text-white text-sm">{p.name}</p>
                  <div className="flex items-center justify-between mt-2 text-xs">
                    <span className="text-slate-500">Прогресс: {p.progress}%</span>
                    {p.predictedEnd && (
                      <span className={cn('flex items-center gap-1 font-medium', isDelayed ? 'text-red-500' : 'text-green-500')}>
                        {isDelayed && <AlertTriangle className="w-3 h-3" />}
                        Прогноз: {formatDate(p.predictedEnd)}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Burndown */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <Target className="w-5 h-5" /> Burndown Chart
          </h2>
          {burndownData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={burndownData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="ideal" stroke="#94a3b8" strokeDasharray="5 5" dot={false} name="Идеальный" />
                <Line type="monotone" dataKey="actual" stroke="#3b82f6" dot={false} strokeWidth={2} name="Фактический" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-slate-400 text-center py-10">Нет активных проектов для отображения</p>
          )}
        </div>

        {/* Velocity */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5" /> Скорость команды
          </h2>
          {velocityData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={velocityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="completed" stroke="#10b981" fill="#10b981" fillOpacity={0.2} name="Завершено" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-slate-400 text-center py-10">Нет завершённых задач</p>
          )}
        </div>
      </div>

      {/* Risks by project */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
        <h2 className="font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" /> Риски по проектам
        </h2>
        {riskByProject.filter(p => p.total > 0).length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={riskByProject.filter(p => p.total > 0)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="total" fill="#94a3b8" name="Всего" radius={[4, 4, 0, 0]} />
              <Bar dataKey="high" fill="#ef4444" name="Высокие/Критич." radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-slate-400 text-center py-10">Нет рисков</p>
        )}
      </div>

      {/* Gantt-like overview */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
        <h2 className="font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5" /> Обзор проектов (Гант)
        </h2>
        <div className="space-y-3">
          {ganttData.map(p => {
            const start = new Date(p.startDate).getTime();
            const end = new Date(p.endDate).getTime();
            const now = Date.now();
            const totalDuration = end - start;
            const elapsed = Math.max(0, now - start);
            const progress = totalDuration > 0 ? Math.min(100, Math.round((elapsed / totalDuration) * 100)) : 0;
            const isDelayed = p.predictedEnd && p.predictedEnd > p.endDate;

            return (
              <div key={p.id} className="border border-slate-100 dark:border-slate-700 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-medium dark:text-white text-sm">{p.name}</p>
                    <p className="text-xs text-slate-400">{formatDate(p.startDate)} — {formatDate(p.endDate)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium dark:text-white">{p.progress}%</p>
                    <p className="text-xs text-slate-400">{p.completedTasks}/{p.taskCount} задач</p>
                  </div>
                </div>

                {/* Timeline bar */}
                <div className="relative h-4 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  {/* Current position */}
                  <div
                    className="absolute top-0 h-full bg-slate-300 dark:bg-slate-600"
                    style={{ width: `${progress}%` }}
                  />
                  {/* Progress */}
                  <div
                    className={cn(
                      'absolute top-0 h-full rounded-full',
                      isDelayed ? 'bg-red-500' : 'bg-blue-500'
                    )}
                    style={{ width: `${p.progress}%` }}
                  />
                </div>

                {isDelayed && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <ArrowUpRight className="w-3 h-3" />
                    Возможная задержка до {formatDate(p.predictedEnd!)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
