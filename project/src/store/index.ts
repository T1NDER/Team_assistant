import { create } from 'zustand';
import type {
  Project, Task, User, Risk, Notification, Sprint, TimeEntry, ProjectTemplate,
  Methodology, ProjectStatus, TaskStatus, TaskPriority,
} from '@/types';
import { generateId } from '@/utils/helpers';

interface AppState {
  // Projects
  projects: Project[];
  addProject: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateProject: (id: string, data: Partial<Project>) => void;
  deleteProject: (id: string) => void;

  // Tasks
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'loggedHours' | 'checklist' | 'attachments' | 'tags'>) => void;
  updateTask: (id: string, data: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (taskId: string, status: TaskStatus) => void;

  // Users
  users: User[];
  addUser: (user: Omit<User, 'id'>) => void;
  updateUser: (id: string, data: Partial<User>) => void;

  // Risks
  risks: Risk[];
  addRisk: (risk: Omit<Risk, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateRisk: (id: string, data: Partial<Risk>) => void;
  deleteRisk: (id: string) => void;

  // Notifications
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Sprints
  sprints: Sprint[];
  addSprint: (sprint: Omit<Sprint, 'id'>) => void;
  updateSprint: (id: string, data: Partial<Sprint>) => void;

  // Time entries
  timeEntries: TimeEntry[];
  addTimeEntry: (entry: Omit<TimeEntry, 'id'>) => void;
  deleteTimeEntry: (id: string) => void;

  // Templates
  templates: ProjectTemplate[];

  // UI state
  currentProjectId: string | null;
  setCurrentProjectId: (id: string | null) => void;
  currentTaskView: 'kanban' | 'list' | 'calendar';
  setCurrentTaskView: (view: 'kanban' | 'list' | 'calendar') => void;

  // Sidebar
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;

  // Active page
  currentPage: string;
  setCurrentPage: (page: string) => void;
}

// Seed data
const seedUsers: User[] = [
  { id: 'u1', name: 'Алексей Иванов', email: 'alex@example.com', role: 'Project Manager', workload: 75 },
  { id: 'u2', name: 'Мария Петрова', email: 'maria@example.com', role: 'Developer', workload: 90 },
  { id: 'u3', name: 'Дмитрий Сидоров', email: 'dmitry@example.com', role: 'Designer', workload: 60 },
  { id: 'u4', name: 'Елена Козлова', email: 'elena@example.com', role: 'QA Engineer', workload: 45 },
  { id: 'u5', name: 'Сергей Волков', email: 'sergey@example.com', role: 'Developer', workload: 80 },
];

const seedProjects: Project[] = [
  {
    id: 'p1', name: 'CRM система', description: 'Разработка CRM системы для отдела продаж',
    status: 'active' as ProjectStatus, methodology: 'scrum' as Methodology,
    startDate: '2026-01-15', endDate: '2026-06-30',
    milestones: [
      { id: 'm1', name: 'MVP', date: '2026-03-01', description: 'Базовый функционал', completed: false },
      { id: 'm2', name: 'Beta', date: '2026-05-01', description: 'Расширенная версия', completed: false },
      { id: 'm3', name: 'Release', date: '2026-06-30', description: 'Финальный релиз', completed: false },
    ],
    teamIds: ['u1', 'u2', 'u3', 'u4'], createdAt: '2026-01-15', updatedAt: '2026-04-14',
  },
  {
    id: 'p2', name: 'Мобильное приложение', description: 'Приложение для клиентов на React Native',
    status: 'planning' as ProjectStatus, methodology: 'kanban' as Methodology,
    startDate: '2026-02-01', endDate: '2026-08-31',
    milestones: [
      { id: 'm4', name: 'Прототип', date: '2026-03-15', completed: false },
      { id: 'm5', name: 'App Store', date: '2026-08-31', completed: false },
    ],
    teamIds: ['u2', 'u5', 'u3'], createdAt: '2026-02-01', updatedAt: '2026-04-14',
  },
];

const seedTasks: Task[] = [
  { id: 't1', projectId: 'p1', title: 'Дизайн главной страницы', description: 'Создать макет главной страницы CRM', status: 'done' as TaskStatus, priority: 'high' as TaskPriority, assigneeId: 'u3', reporterId: 'u1', startDate: '2026-01-20', dueDate: '2026-02-15', estimatedHours: 40, loggedHours: 38, checklist: [], attachments: [], tags: ['design', 'ui'], createdAt: '2026-01-20', updatedAt: '2026-02-14' },
  { id: 't2', projectId: 'p1', title: 'API авторизации', description: 'Реализовать JWT авторизацию', status: 'in_progress' as TaskStatus, priority: 'critical' as TaskPriority, assigneeId: 'u2', reporterId: 'u1', startDate: '2026-02-01', dueDate: '2026-03-01', estimatedHours: 60, loggedHours: 35, checklist: [{ id: 'c1', text: 'JWT токены', completed: true }, { id: 'c2', text: 'Refresh tokens', completed: false }], attachments: [], tags: ['backend', 'auth'], createdAt: '2026-02-01', updatedAt: '2026-04-10' },
  { id: 't3', projectId: 'p1', title: 'Тестирование модуля контактов', description: 'Написать unit-тесты', status: 'todo' as TaskStatus, priority: 'medium' as TaskPriority, assigneeId: 'u4', reporterId: 'u1', dueDate: '2026-04-30', estimatedHours: 30, loggedHours: 0, checklist: [], attachments: [], tags: ['testing'], createdAt: '2026-03-01', updatedAt: '2026-03-01' },
  { id: 't4', projectId: 'p1', title: 'Интеграция с почтой', description: 'Подключить SMTP для уведомлений', status: 'backlog' as TaskStatus, priority: 'low' as TaskPriority, assigneeId: 'u5', dueDate: '2026-05-15', estimatedHours: 20, loggedHours: 0, checklist: [], attachments: [], tags: ['backend'], createdAt: '2026-03-15', updatedAt: '2026-03-15' },
  { id: 't5', projectId: 'p2', title: 'Навигация приложения', description: 'Реализовать навигацию между экранами', status: 'in_progress' as TaskStatus, priority: 'high' as TaskPriority, assigneeId: 'u2', dueDate: '2026-04-20', estimatedHours: 25, loggedHours: 15, checklist: [], attachments: [], tags: ['mobile'], createdAt: '2026-03-01', updatedAt: '2026-04-12' },
  { id: 't6', projectId: 'p2', title: 'Экран профиля', description: 'Дизайн и вёрстка профиля пользователя', status: 'review' as TaskStatus, priority: 'medium' as TaskPriority, assigneeId: 'u3', dueDate: '2026-04-25', estimatedHours: 20, loggedHours: 18, checklist: [], attachments: [], tags: ['design', 'mobile'], createdAt: '2026-03-10', updatedAt: '2026-04-13' },
];

const seedRisks: Risk[] = [
  { id: 'r1', projectId: 'p1', title: 'Задержка интеграции с внешним API', description: 'Сторонний API может быть нестабилен', level: 'high' as any, status: 'mitigating' as any, impact: 8, probability: 6, mitigationPlan: 'Подготовить fallback-механизм', ownerId: 'u2', createdAt: '2026-02-15', updatedAt: '2026-04-01' },
  { id: 'r2', projectId: 'p1', title: 'Нехватка ресурсов', description: 'Возможна нехватка разработчиков в Q2', level: 'medium' as any, status: 'monitored' as any, impact: 7, probability: 4, mitigationPlan: 'Рассмотреть аутсорсинг', ownerId: 'u1', createdAt: '2026-03-01', updatedAt: '2026-03-01' },
  { id: 'r3', projectId: 'p2', title: 'Отклонение от требований App Store', description: 'Приложение может не пройти модерацию', level: 'low' as any, status: 'identified' as any, impact: 5, probability: 3, mitigationPlan: 'Изучить guidelines заранее', createdAt: '2026-03-15', updatedAt: '2026-03-15' },
];

const seedNotifications: Notification[] = [
  { id: 'n1', userId: 'u1', type: 'deadline' as any, title: 'Дедлайн через 3 дня', message: 'Задача "API авторизации" истекает 1 мая', read: false, createdAt: '2026-04-14', relatedTaskId: 't2', relatedProjectId: 'p1' },
  { id: 'n2', userId: 'u1', type: 'task_change' as any, title: 'Задача обновлена', message: 'Задача "Дизайн главной страницы" перемещена в Done', read: false, createdAt: '2026-04-13', relatedTaskId: 't1', relatedProjectId: 'p1' },
  { id: 'n3', userId: 'u2', type: 'assigment' as any, title: 'Новая задача', message: 'Вам назначена задача "Навигация приложения"', read: true, createdAt: '2026-04-10', relatedTaskId: 't5', relatedProjectId: 'p2' },
];

const seedTemplates: ProjectTemplate[] = [
  {
    id: 'tmpl1', name: 'Scrum проект', description: 'Стандартный Scrum проект со спринтами',
    methodology: 'scrum' as Methodology,
    defaultMilestones: [
      { name: 'Sprint 1', date: '2026-05-01' },
      { name: 'Sprint 2', date: '2026-06-01' },
      { name: 'Release', date: '2026-07-01' },
    ],
    defaultTasks: [
      { title: 'Планирование спринта', description: '', status: 'todo' as TaskStatus, priority: 'high' as TaskPriority },
      { title: 'Daily standup', description: '', status: 'todo' as TaskStatus, priority: 'medium' as TaskPriority },
      { title: 'Ретроспектива', description: '', status: 'todo' as TaskStatus, priority: 'medium' as TaskPriority },
    ],
  },
  {
    id: 'tmpl2', name: 'Kanban поток', description: 'Непрерывный поток задач без спринтов',
    methodology: 'kanban' as Methodology,
    defaultMilestones: [{ name: 'Запуск', date: '2026-06-01' }],
    defaultTasks: [
      { title: 'Настроить доску', description: '', status: 'todo' as TaskStatus, priority: 'high' as TaskPriority },
      { title: 'Определить WIP лимиты', description: '', status: 'todo' as TaskStatus, priority: 'medium' as TaskPriority },
    ],
  },
  {
    id: 'tmpl3', name: 'Waterfall проект', description: 'Каскадная модель с фазами',
    methodology: 'waterfall' as Methodology,
    defaultMilestones: [
      { name: 'Требования', date: '2026-04-01' },
      { name: 'Дизайн', date: '2026-05-01' },
      { name: 'Разработка', date: '2026-07-01' },
      { name: 'Тестирование', date: '2026-08-01' },
      { name: 'Деплой', date: '2026-09-01' },
    ],
    defaultTasks: [],
  },
];

export const useStore = create<AppState>((set, get) => ({
  projects: seedProjects,
  addProject: (data) => set((state) => ({
    projects: [...state.projects, { ...data, id: generateId(), createdAt: new Date().toISOString().split('T')[0], updatedAt: new Date().toISOString().split('T')[0] }],
  })),
  updateProject: (id, data) => set((state) => ({
    projects: state.projects.map((p) => p.id === id ? { ...p, ...data, updatedAt: new Date().toISOString().split('T')[0] } : p),
  })),
  deleteProject: (id) => set((state) => ({
    projects: state.projects.filter((p) => p.id !== id),
    tasks: state.tasks.filter((t) => t.projectId !== id),
    risks: state.risks.filter((r) => r.projectId !== id),
  })),

  tasks: seedTasks,
  addTask: (data) => set((state) => ({
    tasks: [...state.tasks, { ...data, id: generateId(), loggedHours: 0, checklist: [], attachments: [], tags: [], createdAt: new Date().toISOString().split('T')[0], updatedAt: new Date().toISOString().split('T')[0] }],
  })),
  updateTask: (id, data) => set((state) => ({
    tasks: state.tasks.map((t) => t.id === id ? { ...t, ...data, updatedAt: new Date().toISOString().split('T')[0] } : t),
  })),
  deleteTask: (id) => set((state) => ({
    tasks: state.tasks.filter((t) => t.id !== id),
  })),
  moveTask: (taskId, status) => set((state) => ({
    tasks: state.tasks.map((t) => t.id === taskId ? { ...t, status, updatedAt: new Date().toISOString().split('T')[0] } : t),
  })),

  users: seedUsers,
  addUser: (data) => set((state) => ({
    users: [...state.users, { ...data, id: generateId() }],
  })),
  updateUser: (id, data) => set((state) => ({
    users: state.users.map((u) => u.id === id ? { ...u, ...data } : u),
  })),

  risks: seedRisks,
  addRisk: (data) => set((state) => ({
    risks: [...state.risks, { ...data, id: generateId(), createdAt: new Date().toISOString().split('T')[0], updatedAt: new Date().toISOString().split('T')[0] }],
  })),
  updateRisk: (id, data) => set((state) => ({
    risks: state.risks.map((r) => r.id === id ? { ...r, ...data, updatedAt: new Date().toISOString().split('T')[0] } : r),
  })),
  deleteRisk: (id) => set((state) => ({
    risks: state.risks.filter((r) => r.id !== id),
  })),

  notifications: seedNotifications,
  addNotification: (data) => set((state) => ({
    notifications: [...state.notifications, { ...data, id: generateId(), read: false, createdAt: new Date().toISOString().split('T')[0] }],
  })),
  markNotificationRead: (id) => set((state) => ({
    notifications: state.notifications.map((n) => n.id === id ? { ...n, read: true } : n),
  })),
  markAllNotificationsRead: () => set((state) => ({
    notifications: state.notifications.map((n) => ({ ...n, read: true })),
  })),

  sprints: [],
  addSprint: (data) => set((state) => ({
    sprints: [...state.sprints, { ...data, id: generateId() }],
  })),
  updateSprint: (id, data) => set((state) => ({
    sprints: state.sprints.map((s) => s.id === id ? { ...s, ...data } : s),
  })),

  timeEntries: [],
  addTimeEntry: (data) => set((state) => ({
    timeEntries: [...state.timeEntries, { ...data, id: generateId() }],
  })),
  deleteTimeEntry: (id) => set((state) => ({
    timeEntries: state.timeEntries.filter((e) => e.id !== id),
  })),

  templates: seedTemplates,

  currentProjectId: null,
  setCurrentProjectId: (id) => set({ currentProjectId: id }),
  currentTaskView: 'kanban',
  setCurrentTaskView: (view) => set({ currentTaskView: view }),

  sidebarOpen: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  currentPage: 'dashboard',
  setCurrentPage: (page) => set({ currentPage: page }),
}));
