'use client';

import { useStore } from '@/store';
import { useState, useMemo } from 'react';
import {
  CheckSquare, Plus, Edit2, Trash2, X, GripVertical, Calendar as Cal,
  User, Flag, ListChecks, Paperclip, ChevronDown, Search, Filter,
  LayoutGrid, List, Calendar
} from 'lucide-react';
import { cn, statusLabels, priorityColors, statusColors, formatDate, daysRemaining } from '@/utils/helpers';
import type { Task, TaskStatus, TaskPriority, User as UserType } from '@/types';
import { TaskStatus as TS, TaskPriority as TP } from '@/types';

const COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: TS.BACKLOG, label: 'Бэклог' },
  { status: TS.TODO, label: 'К выполнению' },
  { status: TS.IN_PROGRESS, label: 'В работе' },
  { status: TS.REVIEW, label: 'На ревью' },
  { status: TS.DONE, label: 'Готово' },
];

const PRIORITIES: { value: TaskPriority; label: string }[] = [
  { value: TP.LOW, label: 'Низкий' },
  { value: TP.MEDIUM, label: 'Средний' },
  { value: TP.HIGH, label: 'Высокий' },
  { value: TP.CRITICAL, label: 'Критический' },
];

export default function TasksPage() {
  const { tasks, users, projects, currentProjectId, addTask, updateTask, deleteTask, moveTask, currentTaskView, setCurrentTaskView } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState<TaskPriority | ''>('');
  const [filterAssignee, setFilterAssignee] = useState<string>('');
  const [draggedTask, setDraggedTask] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    projectId: currentProjectId || projects[0]?.id || '',
    title: '', description: '', status: TS.TODO as TaskStatus,
    priority: TP.MEDIUM as TaskPriority, assigneeId: '', reporterId: '',
    startDate: '', dueDate: '', estimatedHours: 0, storyPoints: 0, tags: '',
  });

  const filteredTasks = useMemo(() => {
    let filtered = tasks;
    if (currentProjectId) filtered = filtered.filter(t => t.projectId === currentProjectId);
    if (searchQuery) filtered = filtered.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()));
    if (filterPriority) filtered = filtered.filter(t => t.priority === filterPriority);
    if (filterAssignee) filtered = filtered.filter(t => t.assigneeId === filterAssignee);
    return filtered;
  }, [tasks, currentProjectId, searchQuery, filterPriority, filterAssignee]);

  const openCreate = () => {
    setEditingTask(null);
    setFormData({
      projectId: currentProjectId || projects[0]?.id || '', title: '', description: '',
      status: TS.TODO, priority: TP.MEDIUM, assigneeId: '', reporterId: '',
      startDate: '', dueDate: '', estimatedHours: 0, storyPoints: 0, tags: '',
    });
    setShowModal(true);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setFormData({
      projectId: task.projectId, title: task.title, description: task.description,
      status: task.status, priority: task.priority, assigneeId: task.assigneeId || '',
      reporterId: task.reporterId || '', startDate: task.startDate || '',
      dueDate: task.dueDate || '', estimatedHours: task.estimatedHours || 0,
      storyPoints: task.storyPoints || 0, tags: task.tags.join(', '),
    });
    setShowModal(true);
  };

  const handleSubmit = () => {
    const data = {
      ...formData,
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
    };
    if (editingTask) {
      updateTask(editingTask.id, data);
    } else {
      addTask(data);
    }
    setShowModal(false);
  };

  const handleDragStart = (taskId: string) => setDraggedTask(taskId);
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = (status: TaskStatus) => {
    if (draggedTask) {
      moveTask(draggedTask, status);
      setDraggedTask(null);
    }
  };

  const getAssignee = (id?: string) => users.find(u => u.id === id);
  const getProject = (id: string) => projects.find(p => p.id === id);

  // Kanban view
  const KanbanView = () => (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {COLUMNS.map(col => {
        const columnTasks = filteredTasks.filter(t => t.status === col.status);
        return (
          <div
            key={col.status}
            className="flex-shrink-0 w-72 bg-slate-100 dark:bg-slate-800/50 rounded-xl p-3"
            onDragOver={handleDragOver}
            onDrop={() => handleDrop(col.status)}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-sm dark:text-white">{col.label}</h3>
              <span className="text-xs bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded-full">{columnTasks.length}</span>
            </div>
            <div className="space-y-2 min-h-[100px]">
              {columnTasks.map(task => {
                const assignee = getAssignee(task.assigneeId);
                const days = task.dueDate ? daysRemaining(task.dueDate) : null;
                return (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={() => handleDragStart(task.id)}
                    className="bg-white dark:bg-slate-800 rounded-lg p-3 border border-slate-200 dark:border-slate-700 cursor-move hover:shadow-md transition"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <p className="text-sm font-medium dark:text-white line-clamp-2">{task.title}</p>
                      <div className="flex gap-1 flex-shrink-0 ml-2">
                        <button onClick={() => openEdit(task)} className="p-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
                          <Edit2 className="w-3 h-3 text-slate-400" />
                        </button>
                        <button onClick={() => deleteTask(task.id)} className="p-0.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20">
                          <Trash2 className="w-3 h-3 text-red-400" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full', priorityColors[task.priority])}>
                        {statusLabels[task.priority]}
                      </span>
                      {task.storyPoints && (
                        <span className="text-[10px] bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200 px-1.5 py-0.5 rounded-full">
                          {task.storyPoints} SP
                        </span>
                      )}
                    </div>

                    {task.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 line-clamp-2">{task.description}</p>
                    )}

                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <div className="flex items-center gap-2">
                        {assignee && (
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {assignee.name.split(' ')[0]}
                          </span>
                        )}
                        {days !== null && (
                          <span className={cn(days < 0 ? 'text-red-500' : days <= 3 ? 'text-orange-500' : '')}>
                            <Cal className="w-3 h-3 inline mr-0.5" />
                            {days < 0 ? `${Math.abs(days)}д` : `${days}д`}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        {task.checklist.length > 0 && (
                          <span className="flex items-center gap-0.5">
                            <ListChecks className="w-3 h-3" />
                            {task.checklist.filter(c => c.completed).length}/{task.checklist.length}
                          </span>
                        )}
                        {task.attachments.length > 0 && (
                          <span className="flex items-center gap-0.5">
                            <Paperclip className="w-3 h-3" />
                            {task.attachments.length}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Progress bar for logged hours */}
                    {task.estimatedHours && task.estimatedHours > 0 && (
                      <div className="mt-2">
                        <div className="h-1 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className={cn(
                              'h-full rounded-full',
                              task.loggedHours / task.estimatedHours > 1 ? 'bg-red-500' : 'bg-green-500'
                            )}
                            style={{ width: `${Math.min((task.loggedHours / task.estimatedHours) * 100, 100)}%` }}
                          />
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5">{task.loggedHours}/{task.estimatedHours}ч</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );

  // List view
  const ListView = () => (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 dark:bg-slate-750 border-b border-slate-200 dark:border-slate-700">
          <tr>
            <th className="text-left p-3 font-medium text-slate-600 dark:text-slate-300">Задача</th>
            <th className="text-left p-3 font-medium text-slate-600 dark:text-slate-300">Статус</th>
            <th className="text-left p-3 font-medium text-slate-600 dark:text-slate-300">Приоритет</th>
            <th className="text-left p-3 font-medium text-slate-600 dark:text-slate-300">Исполнитель</th>
            <th className="text-left p-3 font-medium text-slate-600 dark:text-slate-300">Дедлайн</th>
            <th className="text-left p-3 font-medium text-slate-600 dark:text-slate-300">Часы</th>
            <th className="p-3 w-20"></th>
          </tr>
        </thead>
        <tbody>
          {filteredTasks.map(task => {
            const assignee = getAssignee(task.assigneeId);
            const project = getProject(task.projectId);
            const days = task.dueDate ? daysRemaining(task.dueDate) : null;
            return (
              <tr key={task.id} className="border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750">
                <td className="p-3">
                  <p className="font-medium dark:text-white">{task.title}</p>
                  <p className="text-xs text-slate-400">{project?.name}</p>
                </td>
                <td className="p-3">
                  <span className={cn('text-xs px-2 py-1 rounded-full', statusColors[task.status])}>
                    {statusLabels[task.status]}
                  </span>
                </td>
                <td className="p-3">
                  <span className={cn('text-xs px-2 py-1 rounded-full', priorityColors[task.priority])}>
                    {statusLabels[task.priority]}
                  </span>
                </td>
                <td className="p-3 text-slate-600 dark:text-slate-300">{assignee?.name || '—'}</td>
                <td className="p-3">
                  {task.dueDate ? (
                    <span className={cn(days !== null && days < 0 ? 'text-red-500' : days !== null && days <= 3 ? 'text-orange-500' : 'dark:text-slate-300')}>
                      {formatDate(task.dueDate)}
                    </span>
                  ) : '—'}
                </td>
                <td className="p-3 text-slate-600 dark:text-slate-300">{task.loggedHours}/{task.estimatedHours || '—'}</td>
                <td className="p-3">
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(task)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
                      <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                    <button onClick={() => deleteTask(task.id)} className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20">
                      <Trash2 className="w-3.5 h-3.5 text-red-400" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  // Calendar view
  const CalendarView = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startDay = firstDay === 0 ? 6 : firstDay - 1; // Monday start

    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const blanks = Array.from({ length: startDay }, (_, i) => i);

    const monthTasks = filteredTasks.filter(t => {
      if (!t.dueDate) return false;
      const d = new Date(t.dueDate);
      return d.getFullYear() === year && d.getMonth() === month;
    });

    const monthName = now.toLocaleString('ru-RU', { month: 'long', year: 'numeric' });

    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
        <h3 className="font-semibold text-slate-800 dark:text-white capitalize mb-4">{monthName}</h3>
        <div className="grid grid-cols-7 gap-1">
          {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(d => (
            <div key={d} className="text-center text-xs font-medium text-slate-400 py-2">{d}</div>
          ))}
          {blanks.map(b => <div key={`b-${b}`} />)}
          {days.map(day => {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayTasks = monthTasks.filter(t => t.dueDate === dateStr);
            const isToday = day === now.getDate();
            return (
              <div key={day} className={cn(
                'min-h-[60px] p-1 border border-slate-100 dark:border-slate-700 rounded',
                isToday && 'bg-blue-50 dark:bg-blue-900/20 border-blue-300 dark:border-blue-700'
              )}>
                <span className={cn('text-xs', isToday ? 'font-bold text-blue-600' : 'text-slate-500 dark:text-slate-400')}>{day}</span>
                {dayTasks.slice(0, 2).map(t => (
                  <div key={t.id} className={cn(
                    'text-[10px] px-1 py-0.5 rounded mt-0.5 truncate',
                    t.priority === 'critical' ? 'bg-red-100 text-red-700' :
                    t.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                    'bg-slate-100 text-slate-600'
                  )}>
                    {t.title}
                  </div>
                ))}
                {dayTasks.length > 2 && (
                  <span className="text-[10px] text-slate-400">+{dayTasks.length - 2}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <CheckSquare className="w-6 h-6" /> Задачи
        </h1>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm"
        >
          <Plus className="w-4 h-4" /> Новая задача
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* View toggle */}
        <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
          <button
            onClick={() => setCurrentTaskView('kanban')}
            className={cn(
              'p-1.5 rounded transition',
              currentTaskView === 'kanban' ? 'bg-white dark:bg-slate-700 shadow' : ''
            )}
          >
            <LayoutGrid className="w-4 h-4 text-slate-600 dark:text-slate-300" />
          </button>
          <button
            onClick={() => setCurrentTaskView('list')}
            className={cn(
              'p-1.5 rounded transition',
              currentTaskView === 'list' ? 'bg-white dark:bg-slate-700 shadow' : ''
            )}
          >
            <List className="w-4 h-4 text-slate-600 dark:text-slate-300" />
          </button>
          <button
            onClick={() => setCurrentTaskView('calendar')}
            className={cn(
              'p-1.5 rounded transition',
              currentTaskView === 'calendar' ? 'bg-white dark:bg-slate-700 shadow' : ''
            )}
          >
            <Calendar className="w-4 h-4 text-slate-600 dark:text-slate-300" />
          </button>
        </div>

        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Поиск задач..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
          />
        </div>

        <select
          value={filterPriority}
          onChange={e => setFilterPriority(e.target.value as TaskPriority | '')}
          className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
        >
          <option value="">Все приоритеты</option>
          {PRIORITIES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
        </select>

        <select
          value={filterAssignee}
          onChange={e => setFilterAssignee(e.target.value)}
          className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
        >
          <option value="">Все исполнители</option>
          {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
      </div>

      {/* Views */}
      {currentTaskView === 'kanban' && <KanbanView />}
      {currentTaskView === 'list' && <ListView />}
      {currentTaskView === 'calendar' && <CalendarView />}

      {/* Task Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold dark:text-white">{editingTask ? 'Редактировать задачу' : 'Новая задача'}</h2>
                <button onClick={() => setShowModal(false)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
                  <X className="w-5 h-5 dark:text-white" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Название *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Описание</label>
                  <textarea
                    value={formData.description}
                    onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Статус</label>
                    <select
                      value={formData.status}
                      onChange={e => setFormData(prev => ({ ...prev, status: e.target.value as TaskStatus }))}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                    >
                      {COLUMNS.map(c => <option key={c.status} value={c.status}>{c.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Приоритет</label>
                    <select
                      value={formData.priority}
                      onChange={e => setFormData(prev => ({ ...prev, priority: e.target.value as TaskPriority }))}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                    >
                      {PRIORITIES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Исполнитель</label>
                    <select
                      value={formData.assigneeId}
                      onChange={e => setFormData(prev => ({ ...prev, assigneeId: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                    >
                      <option value="">Не назначен</option>
                      {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Проект</label>
                    <select
                      value={formData.projectId}
                      onChange={e => setFormData(prev => ({ ...prev, projectId: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                    >
                      {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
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
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Дедлайн</label>
                    <input
                      type="date"
                      value={formData.dueDate}
                      onChange={e => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Оценка (часы)</label>
                    <input
                      type="number"
                      value={formData.estimatedHours}
                      onChange={e => setFormData(prev => ({ ...prev, estimatedHours: Number(e.target.value) }))}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium dark:text-slate-300 mb-1">Story Points</label>
                    <input
                      type="number"
                      value={formData.storyPoints}
                      onChange={e => setFormData(prev => ({ ...prev, storyPoints: Number(e.target.value) }))}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium dark:text-slate-300 mb-1">Теги (через запятую)</label>
                  <input
                    type="text"
                    value={formData.tags}
                    onChange={e => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white text-sm"
                    placeholder="backend, frontend, bug"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700">
                  Отмена
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!formData.title}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50"
                >
                  {editingTask ? 'Сохранить' : 'Создать'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
