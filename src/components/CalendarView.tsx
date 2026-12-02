import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Category, Priority, Task } from '../types/todo';
import { getCalendarGrid, getTodayStr, isTaskOverdue } from '../utils/dateUtils';
import { QuickAddTask } from './QuickAddTask';
import { TaskItem } from './TaskItem';
import { EmptyStateIllustration } from './EmptyStateIllustration';

interface CalendarViewProps {
  tasks: Task[];
  defaultPriority: Priority;
  defaultCategory: Category;
  onQuickAdd: (payload: {
    title: string;
    priority: Priority;
    category: Category;
    dueDate: string;
  }) => void;
  onOpenNewTaskModalForDate: (dateStr: string) => void;
  onToggleComplete: (id: string) => void;
  onToggleImportant: (id: string) => void;
  onEdit: (task: Task) => void;
  onRequestDelete: (task: Task) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarView: React.FC<CalendarViewProps> = ({
  tasks,
  defaultPriority,
  defaultCategory,
  onQuickAdd,
  onOpenNewTaskModalForDate,
  onToggleComplete,
  onToggleImportant,
  onEdit,
  onRequestDelete,
}) => {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(getTodayStr());

  const cells = useMemo(() => getCalendarGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const tasksByDate = useMemo(() => {
    const map: Record<string, Task[]> = {};
    for (const task of tasks) {
      if (!task.dueDate) continue;
      if (!map[task.dueDate]) map[task.dueDate] = [];
      map[task.dueDate].push(task);
    }
    for (const dateKey of Object.keys(map)) {
      map[dateKey].sort((a, b) => {
        const aTime = a.dueTime || '99:99';
        const bTime = b.dueTime || '99:99';
        if (aTime !== bTime) return aTime.localeCompare(bTime);
        return a.order - b.order;
      });
    }
    return map;
  }, [tasks]);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleGoToToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDate(getTodayStr());
  };

  const selectedDayTasks = tasksByDate[selectedDate] ?? [];

  const selectedDateLabel = (() => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
  })();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#26212E] dark:text-[#F4EFF8]">
            Calendar
          </h2>
          <p className="text-sm text-[#685E75] dark:text-[#B8AEC4] mt-0.5">
            Select any day to review scheduled tasks or add a new deadline.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Previous month"
            className="p-2 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] text-[#5C5368] dark:text-[#B8AEC4] hover:bg-[#F4EFF8] dark:hover:bg-[#282136] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleGoToToday}
            className="px-3.5 py-2 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] text-xs font-medium text-[#26212E] dark:text-[#F4EFF8] hover:bg-[#F4EFF8] dark:hover:bg-[#282136] cursor-pointer whitespace-nowrap"
          >
            Today
          </button>

          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Next month"
            className="p-2 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] text-[#5C5368] dark:text-[#B8AEC4] hover:bg-[#F4EFF8] dark:hover:bg-[#282136] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Monthly Grid */}
        <section className="xl:col-span-7 rounded-2xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-semibold text-[#26212E] dark:text-[#F4EFF8]">
              {monthLabel}
            </h3>
            <span className="font-mono-tabular text-xs text-[#8A7F96] dark:text-[#8F849E]">
              {tasks.filter((t) => t.dueDate).length} scheduled tasks
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="text-center text-xs font-medium text-[#8A7F96] dark:text-[#8F849E] py-1.5"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((cell) => {
              const dayTasks = tasksByDate[cell.dateStr] ?? [];
              const pendingCount = dayTasks.filter((t) => !t.completed).length;
              const hasOverdue = dayTasks.some((t) => isTaskOverdue(t));
              const isSelected = cell.dateStr === selectedDate;

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateStr)}
                  className={`min-h-[68px] sm:min-h-[82px] p-1.5 sm:p-2 rounded-xl border text-left flex flex-col justify-between transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#6D54B5] bg-[#EFEAF9] dark:border-[#B7A2F2] dark:bg-[#2C2342]'
                      : cell.isToday
                      ? 'border-[#DF8AA2] bg-[#FBF2F4] dark:border-[#7C4558] dark:bg-[#2A1E25]'
                      : 'border-[#F0E9F3] dark:border-[#2A2336] hover:border-[#D4C5E2] dark:hover:border-[#453A5C]'
                  } ${!cell.isCurrentMonth ? 'opacity-45' : ''}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`font-mono-tabular text-xs font-medium ${
                        isSelected
                          ? 'text-[#4D388C] dark:text-[#E5DCFC] font-semibold'
                          : cell.isToday
                          ? 'text-[#9E3E59] dark:text-[#F095A8] font-semibold'
                          : 'text-[#26212E] dark:text-[#F4EFF8]'
                      }`}
                    >
                      {cell.dayNumber}
                    </span>
                    {dayTasks.length > 0 && (
                      <span
                        className={`font-mono-tabular text-[10px] font-semibold ${
                          hasOverdue
                            ? 'text-[#C43E59] dark:text-[#F095A8]'
                            : pendingCount > 0
                            ? 'text-[#6D54B5] dark:text-[#B7A2F2]'
                            : 'text-[#2F7A5B] dark:text-[#7CD0A8]'
                        }`}
                      >
                        {dayTasks.length}
                      </span>
                    )}
                  </div>

                  {dayTasks.length > 0 && (
                    <div className="mt-1 space-y-0.5 w-full overflow-hidden">
                      {dayTasks.slice(0, 2).map((t) => (
                        <p
                          key={t.id}
                          className={`text-[10px] leading-tight truncate ${
                            t.completed
                              ? 'line-through text-[#8A7F96] dark:text-[#7A6E8C]'
                              : isTaskOverdue(t)
                              ? 'text-[#C43E59] dark:text-[#F095A8] font-medium'
                              : 'text-[#5C5368] dark:text-[#CFC5DD]'
                          }`}
                        >
                          {t.title}
                        </p>
                      ))}
                      {dayTasks.length > 2 && (
                        <p className="text-[10px] text-[#8A7F96] dark:text-[#8F849E]">
                          +{dayTasks.length - 2} more
                        </p>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Selected Day Schedule Panel */}
        <section className="xl:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] p-5 flex items-center justify-between gap-3">
            <div>
              <p className="font-mono-tabular text-xs text-[#6D54B5] dark:text-[#B7A2F2]">
                Selected Date
              </p>
              <h3 className="font-display text-lg font-semibold text-[#26212E] dark:text-[#F4EFF8] mt-0.5">
                {selectedDateLabel}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onOpenNewTaskModalForDate(selectedDate)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6D54B5] hover:bg-[#5B449D] text-white dark:bg-[#B7A2F2] dark:hover:bg-[#C6B4F6] dark:text-[#15121B] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Task</span>
            </button>
          </div>

          <QuickAddTask
            key={selectedDate}
            defaultPriority={defaultPriority}
            defaultCategory={defaultCategory}
            defaultDueDate={selectedDate}
            placeholder={`Add task for ${selectedDateLabel}...`}
            onQuickAdd={onQuickAdd}
          />

          {selectedDayTasks.length === 0 ? (
            <EmptyStateIllustration
              variant="calendar"
              title="No tasks scheduled"
              description={`Your schedule for ${selectedDateLabel} is open. Add a task above whenever you're ready.`}
              actionLabel="Add Task for This Day"
              onAction={() => onOpenNewTaskModalForDate(selectedDate)}
            />
          ) : (
            <div className="space-y-2.5">
              {selectedDayTasks.map((task) => (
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
      </div>
    </div>
  );
};
