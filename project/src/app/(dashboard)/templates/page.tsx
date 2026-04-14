'use client';

import { useStore } from '@/store';
import { FileText, Plus, X, ArrowRight, CheckSquare, Target } from 'lucide-react';
import { statusLabels } from '@/utils/helpers';
import { useState } from 'react';
import { ProjectStatus } from '@/types';

export default function TemplatesPage() {
  const { templates, addProject } = useStore();
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [projectName, setProjectName] = useState('');

  const handleCreateFromTemplate = () => {
    const template = templates.find(t => t.id === selectedTemplate);
    if (!template || !projectName) return;

    addProject({
      name: projectName,
      description: template.description,
      status: ProjectStatus.PLANNING,
      methodology: template.methodology,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      milestones: template.defaultMilestones.map((m, i) => ({
        id: `m${Date.now()}${i}`, name: m.name, date: m.date, description: m.description || '', completed: false,
      })),
      teamIds: [],
      templateId: template.id,
    });
    setShowCreateModal(false);
    setProjectName('');
    setSelectedTemplate(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <FileText className="w-6 h-6" /> Шаблоны проектов
        </h1>
      </div>

      <p className="text-slate-500 dark:text-slate-400">
        Выберите шаблон для быстрого создания проекта с предустановленными вехами и задачами.
      </p>

      {/* Template cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map(template => (
          <div key={template.id} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <FileText className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <h3 className="font-medium dark:text-white">{template.name}</h3>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-200">
                      {statusLabels[template.methodology]}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">{template.description}</p>

              {/* Milestones */}
              <div className="mb-3">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2 flex items-center gap-1">
                  <Target className="w-3 h-3" /> Вехи ({template.defaultMilestones.length})
                </p>
                <div className="space-y-1">
                  {template.defaultMilestones.slice(0, 3).map((m, i) => (
                    <div key={i} className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>{m.name}</span>
                      <span>{m.date}</span>
                    </div>
                  ))}
                  {template.defaultMilestones.length > 3 && (
                    <p className="text-xs text-slate-400">+{template.defaultMilestones.length - 3} ещё</p>
                  )}
                </div>
              </div>

              {/* Default tasks */}
              {template.defaultTasks.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2 flex items-center gap-1">
                    <CheckSquare className="w-3 h-3" /> Задачи ({template.defaultTasks.length})
                  </p>
                  <div className="space-y-1">
                    {template.defaultTasks.slice(0, 3).map((t, i) => (
                      <p key={i} className="text-xs text-slate-500 dark:text-slate-400 truncate">{t.title}</p>
                    ))}
                    {template.defaultTasks.length > 3 && (
                      <p className="text-xs text-slate-400">+{template.defaultTasks.length - 3} ещё</p>
                    )}
                  </div>
                </div>
              )}

              <button
                onClick={() => { setSelectedTemplate(template.id); setShowCreateModal(true); }}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2 rounded-lg text-sm hover:bg-blue-700 transition"
              >
                Создать проект <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create from template modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold dark:text-white">Создать проект из шаблона</h2>
                <button onClick={() => setShowCreateModal(false)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
                  <X className="w-5 h-5 dark:text-white" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Название проекта *</label>
                  <input
                    type="text"
                    value={projectName}
                    onChange={e => setProjectName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                    placeholder="Мой новый проект"
                  />
                </div>

                {selectedTemplate && (
                  <div className="bg-slate-50 dark:bg-slate-750 rounded-lg p-3">
                    {(() => {
                      const tmpl = templates.find(t => t.id === selectedTemplate);
                      if (!tmpl) return null;
                      return (
                        <div className="space-y-2 text-sm">
                          <p><span className="text-slate-500">Шаблон:</span> <span className="dark:text-white">{tmpl.name}</span></p>
                          <p><span className="text-slate-500">Методология:</span> <span className="dark:text-white">{statusLabels[tmpl.methodology]}</span></p>
                          <p><span className="text-slate-500">Вехи:</span> <span className="dark:text-white">{tmpl.defaultMilestones.length}</span></p>
                          <p><span className="text-slate-500">Задачи:</span> <span className="dark:text-white">{tmpl.defaultTasks.length}</span></p>
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>

              <button
                onClick={handleCreateFromTemplate}
                disabled={!projectName}
                className="w-full mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50"
              >
                Создать
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
