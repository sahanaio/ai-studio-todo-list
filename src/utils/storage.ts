import { AppSettings, DailyActivity, Task } from '../types/todo';
import { addDaysToDateStr, getTodayStr } from './dateUtils';

const TASKS_KEY = 'vellum_tasks_v1';
const INITIALIZED_KEY = 'vellum_initialized_v1';
const SETTINGS_KEY = 'vellum_settings_v1';
const ACTIVITY_KEY = 'vellum_daily_activity_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  userName: '',
  theme: 'light',
  dailyGoal: 5,
  defaultPriority: 'Medium',
  defaultCategory: 'Personal',
  deadlineAlertsEnabled: true,
  deadlineLeadHours: 24,
  browserNotificationsEnabled: false,
  quoteAutoRotateSeconds: 25,
};

export function createStarterTasks(): Task[] {
  const today = getTodayStr();
  const tomorrow = addDaysToDateStr(today, 1);
  const inThreeDays = addDaysToDateStr(today, 3);
  const yesterday = addDaysToDateStr(today, -1);
  const nowIso = new Date().toISOString();

  return [
    {
      id: 'starter-1',
      title: 'Finalize quarterly product roadmap slides',
      description: 'Review Q1 milestone timeline and align delivery dates with the design team.',
      priority: 'High',
      category: 'Work',
      tags: ['roadmap', 'presentation'],
      dueDate: today,
      dueTime: '17:00',
      completed: false,
      completedAt: null,
      isImportant: true,
      createdAt: nowIso,
      updatedAt: nowIso,
      order: 0,
    },
    {
      id: 'starter-2',
      title: 'Submit cognitive psychology reading notes',
      description: 'Summarize chapters 4 and 5 with key experimental takeaways.',
      priority: 'Medium',
      category: 'College',
      tags: ['seminar', 'notes'],
      dueDate: tomorrow,
      dueTime: '11:30',
      completed: false,
      completedAt: null,
      isImportant: false,
      createdAt: nowIso,
      updatedAt: nowIso,
      order: 1,
    },
    {
      id: 'starter-3',
      title: 'Pick up matcha, oat milk, and fresh flowers',
      description: 'Stop by the neighborhood market on the way home.',
      priority: 'Low',
      category: 'Shopping',
      tags: ['groceries'],
      dueDate: today,
      dueTime: '18:30',
      completed: false,
      completedAt: null,
      isImportant: false,
      createdAt: nowIso,
      updatedAt: nowIso,
      order: 2,
    },
    {
      id: 'starter-4',
      title: 'Evening 20-minute Pilates & stretching session',
      description: 'Focus on posture reset after desk hours.',
      priority: 'Medium',
      category: 'Personal',
      tags: ['wellness'],
      dueDate: today,
      dueTime: '',
      completed: true,
      completedAt: nowIso,
      isImportant: false,
      createdAt: nowIso,
      updatedAt: nowIso,
      order: 3,
    },
    {
      id: 'starter-5',
      title: 'Renew library studio pass & print portfolio drafts',
      description: 'Check print center hours before heading to campus.',
      priority: 'High',
      category: 'Others',
      tags: ['errand'],
      dueDate: yesterday,
      dueTime: '15:00',
      completed: false,
      completedAt: null,
      isImportant: true,
      createdAt: nowIso,
      updatedAt: nowIso,
      order: 4,
    },
    {
      id: 'starter-6',
      title: 'Plan weekend coffee catch-up with Maya',
      description: 'Reserve a quiet table at the botanical café.',
      priority: 'Low',
      category: 'Personal',
      tags: ['friends'],
      dueDate: inThreeDays,
      dueTime: '10:30',
      completed: false,
      completedAt: null,
      isImportant: false,
      createdAt: nowIso,
      updatedAt: nowIso,
      order: 5,
    },
  ];
}

const VALID_PRIORITIES = new Set(['High', 'Medium', 'Low']);
const VALID_CATEGORIES = new Set(['Personal', 'College', 'Work', 'Shopping', 'Others']);

export function normalizeTask(raw: unknown, fallbackOrder: number): Task | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const title = typeof obj.title === 'string' ? obj.title.trim() : '';
  if (!title) return null;

  const nowIso = new Date().toISOString();
  const priority =
    typeof obj.priority === 'string' && VALID_PRIORITIES.has(obj.priority)
      ? (obj.priority as Task['priority'])
      : 'Medium';
  const category =
    typeof obj.category === 'string' && VALID_CATEGORIES.has(obj.category)
      ? (obj.category as Task['category'])
      : 'Others';
  const completed = Boolean(obj.completed);

  return {
    id:
      typeof obj.id === 'string' && obj.id.trim()
        ? obj.id
        : `task-${Date.now()}-${fallbackOrder}`,
    title: title.slice(0, 160),
    description: typeof obj.description === 'string' ? obj.description : '',
    priority,
    category,
    tags: Array.isArray(obj.tags)
      ? obj.tags
          .filter((t): t is string => typeof t === 'string')
          .map((t) => t.trim().replace(/^#/, '').toLowerCase())
          .filter(Boolean)
      : [],
    dueDate: typeof obj.dueDate === 'string' ? obj.dueDate : '',
    dueTime: typeof obj.dueTime === 'string' ? obj.dueTime : '',
    completed,
    completedAt: completed
      ? typeof obj.completedAt === 'string'
        ? obj.completedAt
        : nowIso
      : null,
    isImportant: Boolean(obj.isImportant),
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : nowIso,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : nowIso,
    order: typeof obj.order === 'number' && Number.isFinite(obj.order) ? obj.order : fallbackOrder,
  };
}

export function normalizeTaskList(rawList: unknown): Task[] {
  if (!Array.isArray(rawList)) return [];
  return rawList
    .map((item, idx) => normalizeTask(item, idx))
    .filter((t): t is Task => t !== null);
}

export function loadTasks(): Task[] {
  try {
    const initialized = localStorage.getItem(INITIALIZED_KEY);
    const raw = localStorage.getItem(TASKS_KEY);
    if (!initialized && !raw) {
      const starter = createStarterTasks();
      localStorage.setItem(INITIALIZED_KEY, 'true');
      localStorage.setItem(TASKS_KEY, JSON.stringify(starter));
      return starter;
    }
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return normalizeTaskList(parsed);
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(INITIALIZED_KEY, 'true');
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.error('Failed to save tasks to localStorage:', err);
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-color-scheme: dark)').matches;
      return {
        ...DEFAULT_SETTINGS,
        theme: prefersDark ? 'dark' : 'light',
      };
    }
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save settings:', err);
  }
}

export function loadDailyActivity(): Record<string, number> {
  try {
    const raw = localStorage.getItem(ACTIVITY_KEY);
    if (!raw) {
      // Seed subtle starter history so the 7-day chart is meaningful on first visit
      const today = getTodayStr();
      const seed: Record<string, number> = {
        [addDaysToDateStr(today, -6)]: 3,
        [addDaysToDateStr(today, -5)]: 4,
        [addDaysToDateStr(today, -4)]: 2,
        [addDaysToDateStr(today, -3)]: 5,
        [addDaysToDateStr(today, -2)]: 4,
        [addDaysToDateStr(today, -1)]: 3,
        [today]: 1,
      };
      localStorage.setItem(ACTIVITY_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function saveDailyActivity(activity: Record<string, number>): void {
  try {
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activity));
  } catch (err) {
    console.error('Failed to save activity:', err);
  }
}

export function getActivityList(
  activityMap: Record<string, number>,
  dates: { dateStr: string; label: string }[]
): (DailyActivity & { label: string })[] {
  return dates.map((d) => ({
    date: d.dateStr,
    label: d.label,
    completedCount: activityMap[d.dateStr] ?? 0,
  }));
}
