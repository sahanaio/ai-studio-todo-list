import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { MOTIVATIONAL_QUOTES } from '../constants/quotes';
import { AppSettings, Category, NavSection, Priority, Task } from '../types/todo';
import {
  formatDueDateDisplay,
  formatFullTodayDate,
  getGreeting,
  getLast7Days,
  getTodayStr,
  isTaskDueToday,
  isTaskOverdue,
} from '../utils/dateUtils';
import { getActivityList } from '../utils/storage';
import { QuickAddTask } from './QuickAddTask';
import { TaskItem } from './TaskItem';
import { EmptyStateIllustration } from './EmptyStateIllustration';

interface DashboardViewProps {
  tasks: Task[];
  settings: AppSettings;
  activityMap: Record<string, number>;
  alertTasks: Task[];
  onNavigate: (section: NavSection) => void;
  onQuickAdd: (payload: {
    title: string;
    priority: Priority;
    category: Category;
    dueDate: string;
  }) => void;
  onOpenNewTaskModal: () => void;
  onToggleComplete: (id: string) => void;
  onToggleImportant: (id: string) => void;
  onEdit: (task: Task) => void;
  onRequestDelete: (task: Task) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  tasks,
  settings,
  activityMap,
  alertTasks,
  onNavigate,
  onQuickAdd,
  onOpenNewTaskModal,
  onToggleComplete,
  onToggleImportant,
  onEdit,
  onRequestDelete,
}) => {
  const [quoteIdx, setQuoteIdx] = useState(() =>
    Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)
  );

  useEffect(() => {
    if (settings.quoteAutoRotateSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setQuoteIdx((prev) => (prev + 1) % MOTIVATIONAL_QUOTES.length);
    }, settings.quoteAutoRotateSeconds * 1000);
    return () => window.clearInterval(timer);
  }, [settings.quoteAutoRotateSeconds]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const overdueTasks = tasks.filter((t) => isTaskOverdue(t)).length;

  const todayStr = getTodayStr();
  const todayCompletedCount = activityMap[todayStr] ?? 0;
  const dailyGoal = Math.max(1, settings.dailyGoal);
  const dailyGoalPct = Math.min(100, Math.round((todayCompletedCount / dailyGoal) * 100));
  const overallCompletionPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const last7Days = getActivityList(activityMap, getLast7Days());
  const maxDailyCount = Math.max(
    dailyGoal,
    ...last7Days.map((d) => d.completedCount),
    1
  );

  // Compute current active streak (consecutive days up to today or yesterday with >=1 completion)
  let streakDays = 0;
  for (let i = last7Days.length - 1; i >= 0; i--) {
    if (last7Days[i].completedCount > 0) {
      streakDays++;
    } else if (i < last7Days.length - 1) {
      break;
    }
  }

  // Focus list: overdue + due today (incomplete first), then up to 6 pending tasks
  const focusTasks = [...tasks]
    .filter((t) => !t.completed && (isTaskDueToday(t) || isTaskOverdue(t)))
    .sort((a, b) => {
      const aOver = isTaskOverdue(a) ? 0 : 1;
      const bOver = isTaskOverdue(b) ? 0 : 1;
      if (aOver !== bOver) return aOver - bOver;
      return a.order - b.order;
    })
    .slice(0, 6);

  const fallbackTasks =
    focusTasks.length > 0
      ? focusTasks
      : tasks.filter((t) => !t.completed).slice(0, 5);

  const currentQuote = MOTIVATIONAL_QUOTES[quoteIdx];
  const greeting = getGreeting(settings.userName);
  const todayDateLabel = formatFullTodayDate();

  return (
    <div className="space-y-7">
      {/* Hero Greeting & Quote Split */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-7 rounded-2xl border border-[#E9E1EC] dark:border-[#322B3E] bg-gradient-to-br from-[#F4EFF8] via-[#FFFDFB] to-[#F9ECEF] dark:from-[#241E30] dark:via-[#1E1A26] dark:to-[#2B1F28] p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <p className="font-mono-tabular text-xs font-medium text-[#6D54B5] dark:text-[#B7A2F2]">
              {todayDateLabel}
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#26212E] dark:text-[#F4EFF8] leading-tight text-balance">
              {greeting}
            </h2>
            <p className="mt-2 text-sm text-[#685E75] dark:text-[#B8AEC4] max-w-xl">
              {pendingTasks === 0 && totalTasks > 0
                ? 'Every task on your list is complete. Take a well-earned breather.'
                : `You have ${pendingTasks} pending ${
                    pendingTasks === 1 ? 'task' : 'tasks'
                  }${overdueTasks > 0 ? ` and ${overdueTasks} overdue` : ''} to focus on.`}
            </p>
          </div>

          {/* Daily Productivity Progress Bar */}
          <div className="mt-6 pt-5 border-t border-[#E6DCEB]/80 dark:border-[#352C44]">
            <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
              <span className="font-medium text-[#26212E] dark:text-[#F4EFF8]">
                Daily Productivity Progress
              </span>
              <span className="font-mono-tabular text-[#5C5368] dark:text-[#B8AEC4]">
                {todayCompletedCount} / {dailyGoal} daily goal · {overallCompletionPct}% overall
              </span>
            </div>
            <div
              className="w-full h-2.5 rounded-full bg-[#E9E1EC] dark:bg-[#322B3E] overflow-hidden"
              role="progressbar"
              aria-valuenow={dailyGoalPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Daily productivity goal progress"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#6D54B5] to-[#D47A92] dark:from-[#B7A2F2] dark:to-[#E592A8] transition-all duration-300"
                style={{ width: `${dailyGoalPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Motivational Quote Card */}
        <div className="xl:col-span-5 rounded-2xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] p-6 sm:p-7 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#8A7F96] dark:text-[#8F849E]">
              Daily Reflection
            </span>
            <button
              type="button"
              onClick={() =>
                setQuoteIdx((prev) => (prev + 1) % MOTIVATIONAL_QUOTES.length)
              }
              aria-label="Next motivational quote"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6D54B5] dark:text-[#B7A2F2] hover:underline cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>New Quote</span>
            </button>
          </div>

          <blockquote className="my-5">
            <p className="font-display text-lg sm:text-xl font-medium text-[#26212E] dark:text-[#F4EFF8] leading-relaxed">
              “{currentQuote.text}”
            </p>
          </blockquote>

          <p className="text-xs font-medium text-[#685E75] dark:text-[#B8AEC4]">
            — {currentQuote.author}
          </p>
        </div>
      </section>

      {/* 4-Column KPI Summary Strip */}
      <section aria-label="Task metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('my-tasks')}
          className="text-left rounded-2xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] p-5 hover:border-[#CBBBE0] dark:hover:border-[#4B3E62] transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-[#685E75] dark:text-[#B8AEC4]">
            Total Tasks
          </p>
          <p className="mt-2 font-mono-tabular text-3xl font-semibold text-[#26212E] dark:text-[#F4EFF8]">
            {totalTasks}
          </p>
          <p className="mt-1 text-xs text-[#8A7F96] dark:text-[#8F849E]">
            Across all categories
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('completed')}
          className="text-left rounded-2xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] p-5 hover:border-[#CBBBE0] dark:hover:border-[#4B3E62] transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-[#685E75] dark:text-[#B8AEC4]">
            Completed
          </p>
          <p className="mt-2 font-mono-tabular text-3xl font-semibold text-[#2F7A5B] dark:text-[#7CD0A8]">
            {completedTasks}
          </p>
          <p className="mt-1 text-xs text-[#8A7F96] dark:text-[#8F849E]">
            {overallCompletionPct}% completion rate
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('my-tasks')}
          className="text-left rounded-2xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] p-5 hover:border-[#CBBBE0] dark:hover:border-[#4B3E62] transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-[#685E75] dark:text-[#B8AEC4]">
            Pending
          </p>
          <p className="mt-2 font-mono-tabular text-3xl font-semibold text-[#6D54B5] dark:text-[#B7A2F2]">
            {pendingTasks}
          </p>
          <p className="mt-1 text-xs text-[#8A7F96] dark:text-[#8F849E]">
            Remaining in queue
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('today')}
          className="text-left rounded-2xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] p-5 hover:border-[#CBBBE0] dark:hover:border-[#4B3E62] transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-[#685E75] dark:text-[#B8AEC4]">
            Overdue
          </p>
          <p
            className={`mt-2 font-mono-tabular text-3xl font-semibold ${
              overdueTasks > 0
                ? 'text-[#C43E59] dark:text-[#F095A8]'
                : 'text-[#26212E] dark:text-[#F4EFF8]'
            }`}
          >
            {overdueTasks}
          </p>
          <p className="mt-1 text-xs text-[#8A7F96] dark:text-[#8F849E]">
            {overdueTasks > 0 ? 'Needs attention' : 'On schedule'}
          </p>
        </button>
      </section>

      {/* Upcoming Deadline Notice (when enabled and alerts exist) */}
      {settings.deadlineAlertsEnabled && alertTasks.length > 0 && (
        <section className="rounded-2xl border border-[#EAD4DB] dark:border-[#513440] bg-[#FBF2F4] dark:bg-[#271C23] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <AlertCircle className="w-5 h-5 text-[#C43E59] dark:text-[#F095A8] shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <p className="text-sm font-semibold text-[#26212E] dark:text-[#F4EFF8]">
                {alertTasks.length} upcoming or overdue{' '}
                {alertTasks.length === 1 ? 'deadline' : 'deadlines'}
              </p>
              <p className="text-xs text-[#685E75] dark:text-[#B8AEC4] mt-0.5">
                Next up: “{alertTasks[0].title}” ·{' '}
                {formatDueDateDisplay(alertTasks[0].dueDate, alertTasks[0].dueTime)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('today')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E3E59] dark:text-[#F095A8] hover:underline shrink-0 cursor-pointer"
          >
            <span>Review Deadlines</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </section>
      )}

      {/* Quick Add */}
      <QuickAddTask
        defaultPriority={settings.defaultPriority}
        defaultCategory={settings.defaultCategory}
        defaultDueDate={todayStr}
        placeholder="Quick add a task for today..."
        onQuickAdd={onQuickAdd}
      />

      {/* Main Content Split: Focus Tasks + 7-Day Daily Productivity Tracker */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Focus Tasks */}
        <section className="xl:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#26212E] dark:text-[#F4EFF8]">
                {focusTasks.length > 0 ? "Today's Focus & Overdue" : 'Up Next'}
              </h3>
              <p className="text-xs text-[#685E75] dark:text-[#B8AEC4]">
                Complete, edit, or prioritize your immediate tasks.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('my-tasks')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#6D54B5] dark:text-[#B7A2F2] hover:underline cursor-pointer whitespace-nowrap"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {fallbackTasks.length === 0 ? (
            <EmptyStateIllustration
              variant="completed"
              title="All caught up"
              description="You have no pending tasks right now. Add a new task or plan ahead on your calendar."
              actionLabel="Add a Task"
              onAction={onOpenNewTaskModal}
            />
          ) : (
            <div className="space-y-2.5">
              {fallbackTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggleComplete={onToggleComplete}
                  onToggleImportant={onToggleImportant}
                  onEdit={onEdit}
                  onRequestDelete={onRequestDelete}
                />
              ))}
            </div>
          )}
        </section>

        {/* Daily Productivity Tracker (7-Day Activity Chart) */}
        <section className="xl:col-span-5 rounded-2xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#26212E] dark:text-[#F4EFF8]">
                Daily Productivity Tracker
              </h3>
              <p className="text-xs text-[#685E75] dark:text-[#B8AEC4] mt-0.5">
                Tasks completed over the last 7 days
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono-tabular text-lg font-semibold text-[#6D54B5] dark:text-[#B7A2F2]">
                {streakDays}d
              </p>
              <p className="text-xs text-[#8A7F96] dark:text-[#8F849E]">streak</p>
            </div>
          </div>

          {/* Bar chart */}
          <div className="grid grid-cols-7 gap-2 pt-2 items-end h-40">
            {last7Days.map((day) => {
              const heightPct = Math.max(
                8,
                Math.round((day.completedCount / maxDailyCount) * 100)
              );
              const isToday = day.date === todayStr;
              return (
                <div
                  key={day.date}
                  className="flex flex-col items-center justify-end h-full gap-2"
                >
                  <span className="font-mono-tabular text-xs text-[#685E75] dark:text-[#B8AEC4]">
                    {day.completedCount}
                  </span>
                  <div className="w-full max-w-[30px] h-24 rounded-xl bg-[#F4EFF8] dark:bg-[#272134] flex items-end overflow-hidden p-0.5">
                    <div
                      className={`w-full rounded-lg transition-all duration-300 ${
                        isToday
                          ? 'bg-gradient-to-t from-[#6D54B5] to-[#D47A92] dark:from-[#B7A2F2] dark:to-[#E592A8]'
                          : 'bg-[#C4B4E4] dark:bg-[#6E5C99]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span
                    className={`text-[11px] whitespace-nowrap ${
                      isToday
                        ? 'font-semibold text-[#6D54B5] dark:text-[#B7A2F2]'
                        : 'text-[#8A7F96] dark:text-[#8F849E]'
                    }`}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[#F0E9F3] dark:border-[#2C2438] flex items-center justify-between text-xs text-[#685E75] dark:text-[#B8AEC4]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2F7A5B] dark:text-[#7CD0A8]" />
              <span>Goal: {dailyGoal} tasks/day</span>
            </span>
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="inline-flex items-center gap-1 text-[#6D54B5] dark:text-[#B7A2F2] font-medium hover:underline cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Open Calendar</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
