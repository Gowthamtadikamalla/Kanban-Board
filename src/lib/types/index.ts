// ============================================================
// Type definitions for all database entities
// ============================================================

export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done';
export type TaskPriority = 'low' | 'normal' | 'high';

export const TASK_STATUSES: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'in_review', label: 'In Review' },
  { value: 'done', label: 'Done' },
];

export const TASK_PRIORITIES: { value: TaskPriority; label: string; color: string }[] = [
  { value: 'low', label: 'Low', color: '#22c55e' },
  { value: 'normal', label: 'Normal', color: '#3b82f6' },
  { value: 'high', label: 'High', color: '#ef4444' },
];

export const STATUS_CONFIG: Record<TaskStatus, { label: string; color: string; bgColor: string; borderColor: string }> = {
  todo: { label: 'To Do', color: '#6366f1', bgColor: '#eef2ff', borderColor: '#c7d2fe' },
  in_progress: { label: 'In Progress', color: '#f59e0b', bgColor: '#fffbeb', borderColor: '#fde68a' },
  in_review: { label: 'In Review', color: '#8b5cf6', bgColor: '#f5f3ff', borderColor: '#ddd6fe' },
  done: { label: 'Done', color: '#22c55e', bgColor: '#f0fdf4', borderColor: '#bbf7d0' },
};

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  assignee_id: string | null;
  position: number;
  created_at: string;
  updated_at: string;
  // Joined fields
  labels?: Label[];
  comment_count?: number;
  assignee?: TeamMember | null;
}

export interface TeamMember {
  id: string;
  user_id: string;
  name: string;
  color: string;
  created_at: string;
}

export interface Comment {
  id: string;
  task_id: string;
  user_id: string;
  body: string;
  created_at: string;
}

export interface Label {
  id: string;
  user_id: string;
  name: string;
  color: string;
  created_at: string;
}

export interface TaskLabel {
  task_id: string;
  label_id: string;
}

export interface ActivityLog {
  id: string;
  task_id: string;
  user_id: string;
  action: string;
  meta: Record<string, unknown> | null;
  created_at: string;
}

export interface BoardFilters {
  search: string;
  priority: TaskPriority | 'all';
  assignee: string | 'all';
  label: string | 'all';
}

export const DEFAULT_FILTERS: BoardFilters = {
  search: '',
  priority: 'all',
  assignee: 'all',
  label: 'all',
};
