'use client';

import { useStore } from '@/store';
import { useState } from 'react';
import {
  FolderKanban, Plus, Edit2, Trash2, X, Calendar, Users,
  ChevronRight, Target, Clock
} from 'lucide-react';
import { cn, statusLabels, formatDate, daysRemaining } from '@/utils/helpers';
import type { Project, Methodology, ProjectStatus, Milestone } from '@/types';
import { ProjectStatus as PS, Methodology as M } from '@/types';

export default function ProjectsPage() {
  const { projects, users, templates, addProject, updateProject, deleteProject, setCurrentProjectId, setCurrentPage } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [expandedProject, setExpandedProject] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '', description: '', status: PS.PLANNING as ProjectStatus,
    methodology: M.SCRUM as Methodology, startDate: '', endDate: '',
    teamIds: [] as string[], templateId: '',
    milestones: [] as Omit<Milestone, 'id' | 'completed'>[],
  });

  const openCreate = () => {
    setEditingProject(null);
    setFormData({ name: '', description: '', status: PS.PLANNING, methodology: M.SCRUM, startDate: '', endDate: '', teamIds: [], templateId: '', milestones: [] });
    setShowModal(true);
  };

  const openEdit = (project: Project) => {
    setEditingProject(project);
    setFormData({
      name: project.name, description: project.description, status: project.status,
      methodology: project.methodology, startDate: project.startDate, endDate: project.endDate,
      teamIds: project.teamIds, templateId: project.templateId || '', milestones: project.milestones.map(m => ({ name: m.name, date: m.date, description: m.description })),
    });
    setShowModal(true);
  };

  const handleTemplateChange = (templateId: string) => {
    const template = templates.find(t => t.id === templateId);
    if (template) {
      setFormData(prev => ({
        ...prev,
        templateId,
        methodology: template.methodology,
        milestones: template.defaultMilestones,
      }));
    }
  };

  const handleSubmit = () => {
    const milestones = formData.milestones.map((m, i) => ({
      id: editingProject ? editingProject.milestones[i]?.id || `m${Date.now()}${i}` : `m${Date.now()}${i}`,
      name: m.name, date: m.date, description: m.description || '', completed: editingProject ? editingProject.milestones[i]?.completed || false : false,
    }));

    if (editingProject) {
      updateProject(editingProject.id, { ...formData, milestones });
    } else {
      addProject({ ...formData, milestones });
    }
    setShowModal(false);
  };

  const toggleTeamMember = (userId: string) => {
    setFormData(prev => ({
      ...prev,
      teamIds: prev.teamIds.includes(userId)
        ? prev.teamIds.filter(id => id !== userId)
        : [...prev.teamIds, userId],
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <FolderKanban className="w-6 h-6" /> Проекты
        </h1>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm"
        >
          <Plus className="w-4 h-4" /> Новый проект
        </button>
      </div>

      {/* Project cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {projects.map((project) => {
          const isExpanded = expandedProject === project.id;
          const team = users.filter(u => project.teamIds.includes(u.id));
          const completedMilestones = project.milestones.filter(m => m.completed).length;
          const progress = project.milestones.length > 0 ? Math.round((completedMilestones / project.milestones.length) * 100) : 0;

          return (
            <div key={project.id} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-800 dark:text-white">{project.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{project.description}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(project)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
                      <Edit2 className="w-4 h-4 text-slate-400" />
                    </button>
                    <button onClick={() => deleteProject(project.id)} className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20">
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                </div>

                {/* Badges */}
                <div className="flex gap-2 mb-3 flex-wrap">
                  <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200">
                    {statusLabels[project.methodology]}
                  </span>
                  <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200">
                    {statusLabels[project.status]}
                  </span>
                </div>

                {/* Progress */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-slate-500 mb-1">
                    <span>Прогресс</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
                  </div>
                </div>

                {/* Info */}
                <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {formatDate(project.startDate)}</span>
                  <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {team.length}</span>
                  <span className="flex items-center gap-1"><Target className="w-3 h-3" /> {project.milestones.length} вех</span>
                </div>
              </div>

              {/* Expand */}
              <button
                onClick={() => setExpandedProject(isExpanded ? null : project.id)}
                className="w-full py-2 border-t border-slate-100 dark:border-slate-700 text-xs text-slate-500 flex items-center justify-center gap-1 hover:bg-slate-50 dark:hover:bg-slate-750"
              >
                {isExpanded ? 'Свернуть' : 'Подробнее'} <ChevronRight className="w-3 h-3" />
              </button>

              {isExpanded && (
                <div className="border-t border-slate-100 dark:border-slate-700 p-4 space-y-3">
                  {/* Team */}
                  <div>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">Команда</p>
                    <div className="flex flex-wrap gap-1">
                      {team.map(u => (
                        <span key={u.id} className="text-xs px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded-full">{u.name}</span>
                      ))}
                    </div>
                  </div>
                  {/* Milestones */}
                  <div>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">Вехи</p>
                    <div className="space-y-1">
                      {project.milestones.map(m => (
                        <div key={m.id} className="flex items-center justify-between text-xs">
                          <span className={m.completed ? 'line-through text-slate-400' : 'dark:text-slate-300'}>{m.name}</span>
                          <span className="text-slate-400">{formatDate(m.date)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* Actions */}
                  <button
                    onClick={() => { setCurrentProjectId(project.id); setCurrentPage('tasks'); }}
                    className="w-full text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 py-2 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50"
                  >
                    Перейти к задачам →
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {projects.length === 0 && (
        <div className="text-center py-20">
          <FolderKanban className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <p className="text-slate-500 dark:text-slate-400">Нет проектов. Создайте первый!</p>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold dark:text-white">{editingProject ? 'Редактировать проект' : 'Новый проект'}</h2>
                <button onClick={() => setShowModal(false)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
                  <X className="w-5 h-5 dark:text-white" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Название *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                    placeholder="Название проекта"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Описание</label>
                  <textarea
                    value={formData.description}
                    onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                    rows={2}
                    placeholder="Описание проекта"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Методология</label>
                    <select
                      value={formData.methodology}
                      onChange={e => setFormData(prev => ({ ...prev, methodology: e.target.value as Methodology }))}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                    >
                      {Object.values(M).map(m => <option key={m} value={m}>{statusLabels[m]}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Статус</label>
                    <select
                      value={formData.status}
                      onChange={e => setFormData(prev => ({ ...prev, status: e.target.value as ProjectStatus }))}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                    >
                      {Object.values(PS).map(s => <option key={s} value={s}>{statusLabels[s]}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Дата начала</label>
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={e => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Дата окончания</label>
                    <input
                      type="date"
                      value={formData.endDate}
                      onChange={e => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                    />
                  </div>
                </div>

                {/* Template */}
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Шаблон (опционально)</label>
                  <select
                    value={formData.templateId}
                    onChange={e => handleTemplateChange(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                  >
                    <option value="">Без шаблона</option>
                    {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>

                {/* Team */}
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-2">Команда</label>
                  <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto border border-slate-200 dark:border-slate-600 rounded-lg p-2">
                    {users.map(u => (
                      <label key={u.id} className="flex items-center gap-2 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.teamIds.includes(u.id)}
                          onChange={() => toggleTeamMember(u.id)}
                          className="rounded border-slate-300"
                        />
                        <span className="dark:text-slate-300">{u.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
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
                  disabled={!formData.name}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {editingProject ? 'Сохранить' : 'Создать'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
