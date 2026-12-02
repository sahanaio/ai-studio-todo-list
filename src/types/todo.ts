export type Priority = 'High' | 'Medium' | 'Low';

export type Category = 'Personal' | 'College' | 'Work' | 'Shopping' | 'Others';

export type NavSection =
  | 'dashboard'
  | 'my-tasks'
  | 'today'
  | 'upcoming'
  | 'completed'
  | 'important'
  | 'categories'
  | 'calendar'
  | 'settings';

export type SortOption = 'custom' | 'newest' | 'oldest' | 'priority' | 'due-date';

export type StatusFilter = 'all' | 'pending' | 'completed' | 'overdue';

export type DueDateFilter = 'all' | 'today' | 'upcoming' | 'overdue' | 'no-date';

export interface FilterState {
  search: string;
  priority: Priority | 'all';
  category: Category | 'all';
  status: StatusFilter;
  dueDate: DueDateFilter;
  sortBy: SortOption;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  category: Category;
  tags: string[];
  dueDate: string; // YYYY-MM-DD or ''
  dueTime: string; // HH:MM or ''
  completed: boolean;
  completedAt: string | null; // ISO string
  isImportant: boolean;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  order: number;
}

export interface DailyActivity {
  date: string; // YYYY-MM-DD
  completedCount: number;
}

export interface AppSettings {
  userName: string;
  theme: 'light' | 'dark';
  dailyGoal: number;
  defaultPriority: Priority;
  defaultCategory: Category;
  deadlineAlertsEnabled: boolean;
  deadlineLeadHours: number;
  browserNotificationsEnabled: boolean;
  quoteAutoRotateSeconds: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'warning';
}
