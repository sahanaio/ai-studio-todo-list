import { Task } from '../types/todo';

/**
 * Returns local YYYY-MM-DD string for a given Date (default: now).
 */
export function toLocalDateStr(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayStr(): string {
  return toLocalDateStr(new Date());
}

export function addDaysToDateStr(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  return toLocalDateStr(dt);
}

/**
 * Computes personalized time-of-day greeting.
 */
export function getGreeting(userName?: string): string {
  const hour = new Date().getHours();
  let prefix = 'Good evening';
  if (hour >= 5 && hour < 12) {
    prefix = 'Good morning';
  } else if (hour >= 12 && hour < 17) {
    prefix = 'Good afternoon';
  }
  const cleanName = userName?.trim();
  return cleanName
    ? `${prefix}, ${cleanName}! Ready to get things done?`
    : `${prefix}! Ready to get things done?`;
}

export function formatFullTodayDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function isTaskOverdue(task: Task, now: Date = new Date()): boolean {
  if (task.completed || !task.dueDate) return false;
  const todayStr = toLocalDateStr(now);
  if (task.dueDate < todayStr) return true;
  if (task.dueDate === todayStr && task.dueTime) {
    const [h, m] = task.dueTime.split(':').map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return false;
    const dueDt = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      h,
      m,
      0
    );
    return dueDt.getTime() < now.getTime();
  }
  return false;
}

export function isTaskDueToday(task: Task): boolean {
  if (!task.dueDate) return false;
  return task.dueDate === getTodayStr();
}

export function isTaskUpcoming(task: Task): boolean {
  if (!task.dueDate || task.completed) return false;
  return task.dueDate > getTodayStr();
}

/**
 * Returns true if an incomplete task is due within leadHours.
 */
export function isTaskDeadlineApproaching(
  task: Task,
  leadHours: number = 24,
  now: Date = new Date()
): boolean {
  if (task.completed || !task.dueDate) return false;
  const [y, mo, d] = task.dueDate.split('-').map(Number);
  if (Number.isNaN(y) || Number.isNaN(mo) || Number.isNaN(d)) return false;
  const [h, mi] = task.dueTime ? task.dueTime.split(':').map(Number) : [23, 59];
  const safeH = Number.isNaN(h) ? 23 : h;
  const safeMi = Number.isNaN(mi) ? 59 : mi;
  const dueDt = new Date(y, mo - 1, d, safeH, safeMi, 0);
  const diffMs = dueDt.getTime() - now.getTime();
  const leadMs = leadHours * 60 * 60 * 1000;
  return diffMs >= 0 && diffMs <= leadMs;
}

export function formatDueDateDisplay(dueDate: string, dueTime?: string): string {
  if (!dueDate) return '';
  const today = getTodayStr();
  const tomorrow = addDaysToDateStr(today, 1);
  const yesterday = addDaysToDateStr(today, -1);

  let datePart = '';
  if (dueDate === today) {
    datePart = 'Today';
  } else if (dueDate === tomorrow) {
    datePart = 'Tomorrow';
  } else if (dueDate === yesterday) {
    datePart = 'Yesterday';
  } else {
    const [y, m, d] = dueDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    datePart = dt.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: dt.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
    });
  }

  if (dueTime) {
    return `${datePart} · ${formatTimeDisplay(dueTime)}`;
  }
  return datePart;
}

export function formatTimeDisplay(timeStr: string): string {
  if (!timeStr) return '';
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export interface CalendarCell {
  dateStr: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
}

/**
 * Generates a 42-cell (6-week) calendar grid starting on Sunday for the given year & month (0-indexed).
 */
export function getCalendarGrid(year: number, month: number): CalendarCell[] {
  const firstDayOfMonth = new Date(year, month, 1);
  const startWeekday = firstDayOfMonth.getDay(); // 0 = Sun
  const startDate = new Date(year, month, 1 - startWeekday);
  const todayStr = getTodayStr();

  const cells: CalendarCell[] = [];
  for (let i = 0; i < 42; i++) {
    const current = new Date(
      startDate.getFullYear(),
      startDate.getMonth(),
      startDate.getDate() + i
    );
    const dateStr = toLocalDateStr(current);
    cells.push({
      dateStr,
      dayNumber: current.getDate(),
      isCurrentMonth: current.getMonth() === month,
      isToday: dateStr === todayStr,
    });
  }
  return cells;
}

/**
 * Returns the last 7 days as YYYY-MM-DD strings (oldest to newest = today).
 */
export function getLast7Days(): { dateStr: string; label: string }[] {
  const today = getTodayStr();
  const result: { dateStr: string; label: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const dateStr = addDaysToDateStr(today, -i);
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    result.push({
      dateStr,
      label: i === 0 ? 'Today' : dt.toLocaleDateString('en-US', { weekday: 'short' }),
    });
  }
  return result;
}
