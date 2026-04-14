// Enums
export enum Methodology {
  SCRUM = 'scrum',
  KANBAN = 'kanban',
  WATERFALL = 'waterfall',
  HYBRID = 'hybrid',
}

export enum TaskStatus {
  BACKLOG = 'backlog',
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  REVIEW = 'review',
  DONE = 'done',
}

export enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum ProjectStatus {
  PLANNING = 'planning',
  ACTIVE = 'active',
  ON_HOLD = 'on_hold',
  COMPLETED = 'completed',
  ARCHIVED = 'archived',
}

export enum RiskLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum RiskStatus {
  IDENTIFIED = 'identified',
  MITIGATING = 'mitigating',
  MONITORED = 'monitored',
  CLOSED = 'closed',
}

export enum NotificationType {
  DEADLINE = 'deadline',
  TASK_CHANGE = 'task_change',
  ASSIGMENT = 'assignment',
  COMMENT = 'comment',
  RISK = 'risk',
}

// Interfaces
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
  workload: number; // percentage
  vacationStart?: string;
  vacationEnd?: string;
  sickLeave?: boolean;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  methodology: Methodology;
  startDate: string;
  endDate: string;
  milestones: Milestone[];
  teamIds: string[];
  templateId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Milestone {
  id: string;
  name: string;
  date: string;
  description?: string;
  completed: boolean;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId?: string;
  reporterId?: string;
  startDate?: string;
  dueDate?: string;
  estimatedHours?: number;
  loggedHours: number;
  checklist: ChecklistItem[];
  attachments: string[];
  tags: string[];
  parentId?: string; // for subtasks
  sprintId?: string;
  storyPoints?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface Comment {
  id: string;
  taskId: string;
  userId: string;
  content: string;
  createdAt: string;
}

export interface Sprint {
  id: string;
  projectId: string;
  name: string;
  startDate: string;
  endDate: string;
  goal: string;
  status: 'planned' | 'active' | 'completed';
}

export interface Resource {
  id: string;
  userId: string;
  projectId: string;
  allocation: number; // percentage
  role: string;
}

export interface Risk {
  id: string;
  projectId: string;
  title: string;
  description: string;
  level: RiskLevel;
  status: RiskStatus;
  impact: number; // 1-10
  probability: number; // 1-10
  mitigationPlan: string;
  ownerId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  relatedTaskId?: string;
  relatedProjectId?: string;
}

export interface TimeEntry {
  id: string;
  userId: string;
  taskId: string;
  date: string;
  hours: number;
  description: string;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  methodology: Methodology;
  defaultMilestones: Omit<Milestone, 'id' | 'completed'>[];
  defaultTasks: { title: string; description: string; status: TaskStatus; priority: TaskPriority }[];
}
