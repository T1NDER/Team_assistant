'use client';

import { useStore } from '@/store';
import { useState } from 'react';
import { AlertTriangle, Plus, Edit2, Trash2, X, Shield, AlertCircle, CheckCircle, Eye } from 'lucide-react';
import { cn, statusLabels } from '@/utils/helpers';
import type { Risk, RiskLevel, RiskStatus } from '@/types';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell
} from 'recharts';

const LEVEL_COLORS: Record<string, string> = {
  low: 'text-blue-500 bg-blue-100 dark:bg-blue-900/30',
  medium: 'text-amber-500 bg-amber-100 dark:bg-amber-900/30',
  high: 'text-orange-500 bg-orange-100 dark:bg-orange-900/30',
  critical: 'text-red-500 bg-red-100 dark:bg-red-900/30',
};

const STATUS_COLORS: Record<string, string> = {
  identified: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
  mitigating: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200',
  monitored: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200',
  closed: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200',
};

export default function RisksPage() {
  const { risks, projects, users, addRisk, updateRisk, deleteRisk } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [editingRisk, setEditingRisk] = useState<any>(null);
  const [expandedRisk, setExpandedRisk] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    projectId: projects[0]?.id || '', title: '', description: '',
    level: 'medium' as RiskLevel, status: 'identified' as RiskStatus,
    impact: 5, probability: 5, mitigationPlan: '', ownerId: '',
  });

  const openCreate = () => {
    setEditingRisk(null);
    setFormData({ projectId: projects[0]?.id || '', title: '', description: '', level: 'medium' as RiskLevel, status: 'identified' as RiskStatus, impact: 5, probability: 5, mitigationPlan: '', ownerId: '' });
    setShowModal(true);
  };

  const openEdit = (risk: any) => {
    setEditingRisk(risk);
    setFormData({
      projectId: risk.projectId, title: risk.title, description: risk.description,
      level: risk.level, status: risk.status, impact: risk.impact, probability: risk.probability,
      mitigationPlan: risk.mitigationPlan, ownerId: risk.ownerId || '',
    });
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (editingRisk) {
      updateRisk(editingRisk.id, formData);
    } else {
      addRisk(formData);
    }
    setShowModal(false);
  };

  const getScore = (risk: any) => risk.impact * risk.probability;

  // Risk distribution by level
  const levelData = [
    { name: 'Низкий', value: risks.filter(r => r.level === 'low').length },
    { name: 'Средний', value: risks.filter(r => r.level === 'medium').length },
    { name: 'Высокий', value: risks.filter(r => r.level === 'high').length },
    { name: 'Критический', value: risks.filter(r => r.level === 'critical').length },
  ];

  // Radar data for top risks
  const radarData = risks.slice(0, 5).map(r => ({
    name: r.title.substring(0, 15) + '...',
    impact: r.impact,
    probability: r.probability,
  }));

  const BAR_COLORS = ['#3b82f6', '#f59e0b', '#f97316', '#ef4444'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <AlertTriangle className="w-6 h-6" /> Риски
        </h1>
        <button onClick={openCreate} className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition text-sm">
          <Plus className="w-4 h-4" /> Новый риск
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {(['identified', 'mitigating', 'monitored', 'closed'] as const).map(status => (
          <div key={status} className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
            <p className={cn('text-2xl font-bold', status === 'closed' ? 'text-green-500' : status === 'mitigating' ? 'text-blue-500' : status === 'monitored' ? 'text-amber-500' : 'text-slate-500')}>
              {risks.filter(r => r.status === status).length}
            </p>
            <p className="text-xs text-slate-500 mt-1">{statusLabels[status]}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="font-semibold text-slate-800 dark:text-white mb-4">Распределение по уровням</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={levelData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {levelData.map((_, i) => <Cell key={i} fill={BAR_COLORS[i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="font-semibold text-slate-800 dark:text-white mb-4">Топ рисков</h2>
          <ResponsiveContainer width="100%" height={250}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="name" tick={{ fontSize: 10 }} />
              <PolarRadiusAxis domain={[0, 10]} tick={{ fontSize: 10 }} />
              <Radar name="Влияние" dataKey="impact" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
              <Radar name="Вероятность" dataKey="probability" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Risk cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {risks.map(risk => {
          const score = getScore(risk);
          const isExpanded = expandedRisk === risk.id;
          const owner = users.find(u => u.id === risk.ownerId);
          const project = projects.find(p => p.id === risk.projectId);

          return (
            <div key={risk.id} className={cn(
              'bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden',
              risk.level === 'critical' && 'border-red-300 dark:border-red-700'
            )}>
              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-2">
                    {risk.level === 'critical' ? (
                      <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    ) : risk.level === 'high' ? (
                      <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                    ) : (
                      <Shield className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h3 className="font-medium dark:text-white">{risk.title}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">{project?.name}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(risk)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
                      <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                    <button onClick={() => deleteRisk(risk.id)} className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20">
                      <Trash2 className="w-3.5 h-3.5 text-red-400" />
                    </button>
                  </div>
                </div>

                {/* Badges */}
                <div className="flex gap-2 mb-3 flex-wrap">
                  <span className={cn('text-xs px-2 py-1 rounded-full font-medium', LEVEL_COLORS[risk.level])}>
                    {statusLabels[risk.level]}
                  </span>
                  <span className={cn('text-xs px-2 py-1 rounded-full', STATUS_COLORS[risk.status])}>
                    {statusLabels[risk.status]}
                  </span>
                  <span className="text-xs px-2 py-1 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-200">
                    Score: {score}
                  </span>
                </div>

                {/* Impact & Probability bars */}
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-500">Влияние</span>
                      <span className="font-medium dark:text-white">{risk.impact}/10</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-red-500 rounded-full" style={{ width: `${risk.impact * 10}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-500">Вероятность</span>
                      <span className="font-medium dark:text-white">{risk.probability}/10</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: `${risk.probability * 10}%` }} />
                    </div>
                  </div>
                </div>

                {owner && (
                  <p className="text-xs text-slate-400">Владелец: {owner.name}</p>
                )}
              </div>

              {/* Expand */}
              <button
                onClick={() => setExpandedRisk(isExpanded ? null : risk.id)}
                className="w-full py-2 border-t border-slate-100 dark:border-slate-700 text-xs text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-750"
              >
                {isExpanded ? 'Свернуть' : 'План митигации ▼'}
              </button>

              {isExpanded && (
                <div className="border-t border-slate-100 dark:border-slate-700 p-4">
                  <p className="text-xs text-slate-400 mb-1">Описание:</p>
                  <p className="text-sm dark:text-slate-300 mb-3">{risk.description}</p>
                  <p className="text-xs text-slate-400 mb-1">План митигации:</p>
                  <p className="text-sm dark:text-slate-300 bg-slate-50 dark:bg-slate-750 p-2 rounded">{risk.mitigationPlan}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {risks.length === 0 && (
        <div className="text-center py-20">
          <Shield className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <p className="text-slate-500 dark:text-slate-400">Нет рисков. Всё под контролем!</p>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold dark:text-white">{editingRisk ? 'Редактировать риск' : 'Новый риск'}</h2>
                <button onClick={() => setShowModal(false)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
                  <X className="w-5 h-5 dark:text-white" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Название *</label>
                  <input type="text" value={formData.title} onChange={e => setFormData(p => ({ ...p, title: e.target.value }))} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Описание</label>
                  <textarea value={formData.description} onChange={e => setFormData(p => ({ ...p, description: e.target.value }))} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm" rows={2} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Уровень</label>
                    <select value={formData.level} onChange={e => setFormData(p => ({ ...p, level: e.target.value as RiskLevel }))} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm">
                      <option value="low">Низкий</option>
                      <option value="medium">Средний</option>
                      <option value="high">Высокий</option>
                      <option value="critical">Критический</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Статус</label>
                    <select value={formData.status} onChange={e => setFormData(p => ({ ...p, status: e.target.value as RiskStatus }))} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm">
                      <option value="identified">Выявлен</option>
                      <option value="mitigating">Митигация</option>
                      <option value="monitored">Мониторинг</option>
                      <option value="closed">Закрыт</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Влияние: {formData.impact}</label>
                    <input type="range" min="1" max="10" value={formData.impact} onChange={e => setFormData(p => ({ ...p, impact: Number(e.target.value) }))} className="w-full" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Вероятность: {formData.probability}</label>
                    <input type="range" min="1" max="10" value={formData.probability} onChange={e => setFormData(p => ({ ...p, probability: Number(e.target.value) }))} className="w-full" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">План митигации</label>
                  <textarea value={formData.mitigationPlan} onChange={e => setFormData(p => ({ ...p, mitigationPlan: e.target.value }))} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm" rows={2} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Проект</label>
                    <select value={formData.projectId} onChange={e => setFormData(p => ({ ...p, projectId: e.target.value }))} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm">
                      {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Владелец</label>
                    <select value={formData.ownerId} onChange={e => setFormData(p => ({ ...p, ownerId: e.target.value }))} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm">
                      <option value="">Не назначен</option>
                      {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700">Отмена</button>
                <button onClick={handleSubmit} disabled={!formData.title} className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg text-sm hover:bg-orange-700 disabled:opacity-50">{editingRisk ? 'Сохранить' : 'Создать'}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
