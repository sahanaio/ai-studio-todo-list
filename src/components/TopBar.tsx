import React, { useState, useRef, useEffect } from 'react';
import { Bell, Menu, Moon, Plus, Sun, Clock, AlertCircle } from 'lucide-react';
import { NavSection, Task } from '../types/todo';
import { formatDueDateDisplay, isTaskOverdue } from '../utils/dateUtils';

interface TopBarProps {
  activeSection: NavSection;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  onOpenNewTaskModal: () => void;
  alertTasks: Task[];
  onSelectAlertTask: (task: Task) => void;
}

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  'my-tasks': 'My Tasks',
  today: 'Today',
  upcoming: 'Upcoming',
  completed: 'Completed',
  important: 'Important',
  categories: 'Categories',
  calendar: 'Calendar',
  settings: 'Settings',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  theme,
  onToggleTheme,
  onOpenMobileMenu,
  onOpenNewTaskModal,
  alertTasks,
  onSelectAlertTask,
}) => {
  const [alertsOpen, setAlertsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setAlertsOpen(false);
      }
    };
    if (alertsOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [alertsOpen]);

  return (
    <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 flex items-center justify-between gap-4 bg-[#FAF7F4]/90 dark:bg-[#15121B]/90 backdrop-blur-md border-b border-[#E9E1EC] dark:border-[#322B3E]">
      {/* Left: Mobile drawer trigger + current section breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-1 rounded-xl text-[#5C5368] hover:bg-[#EFEAF9] dark:text-[#B8AEC4] dark:hover:bg-[#252030] transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-[#8A7F96] dark:text-[#8F849E] whitespace-nowrap">
            Workspace
          </span>
          <span className="hidden sm:inline text-[#C9BFD3] dark:text-[#4D4361]" aria-hidden="true">
            /
          </span>
          <h1 className="font-display text-base sm:text-lg font-semibold text-[#26212E] dark:text-[#F4EFF8] truncate">
            {SECTION_TITLES[activeSection]}
          </h1>
        </div>
      </div>

      {/* Right: Deadline notifications, Theme toggle, Primary CTA */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div className="relative" ref={popoverRef}>
          <button
            type="button"
            onClick={() => setAlertsOpen((prev) => !prev)}
            aria-label={`Deadline alerts (${alertTasks.length})`}
            className="relative flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] text-[#5C5368] hover:text-[#26212E] dark:text-[#B8AEC4] dark:hover:text-[#F4EFF8] transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {alertTasks.length > 0 && (
              <span className="font-mono-tabular text-xs font-semibold text-[#C43E59] dark:text-[#F095A8]">
                {alertTasks.length}
              </span>
            )}
          </button>

          {alertsOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] shadow-lg overflow-hidden z-40">
              <div className="px-4 py-3 border-b border-[#E9E1EC] dark:border-[#322B3E] flex items-center justify-between">
                <span className="text-sm font-semibold text-[#26212E] dark:text-[#F4EFF8]">
                  Upcoming & Overdue Deadlines
                </span>
                <span className="font-mono-tabular text-xs text-[#8A7F96] dark:text-[#8F849E]">
                  {alertTasks.length} {alertTasks.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-[#F0E9F3] dark:divide-[#2A2336]">
                {alertTasks.length === 0 ? (
                  <div className="px-4 py-8 text-center text-sm text-[#685E75] dark:text-[#B8AEC4]">
                    All clear. No urgent deadlines right now.
                  </div>
                ) : (
                  alertTasks.map((task) => {
                    const overdue = isTaskOverdue(task);
                    return (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => {
                          onSelectAlertTask(task);
                          setAlertsOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-[#F4EFF8]/60 dark:hover:bg-[#262033] transition-colors flex items-start gap-3 cursor-pointer"
                      >
                        {overdue ? (
                          <AlertCircle className="w-4 h-4 text-[#C43E59] dark:text-[#F095A8] shrink-0 mt-0.5" />
                        ) : (
                          <Clock className="w-4 h-4 text-[#B87022] dark:text-[#EBB06A] shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-[#26212E] dark:text-[#F4EFF8] truncate">
                            {task.title}
                          </p>
                          <p
                            className={`text-xs mt-0.5 font-mono-tabular ${
                              overdue
                                ? 'text-[#C43E59] dark:text-[#F095A8]'
                                : 'text-[#685E75] dark:text-[#B8AEC4]'
                            }`}
                          >
                            {overdue ? 'Overdue' : 'Due soon'} ·{' '}
                            {formatDueDateDisplay(task.dueDate, task.dueTime)}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="p-2 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] text-[#5C5368] hover:text-[#26212E] dark:text-[#B8AEC4] dark:hover:text-[#F4EFF8] transition-colors cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onOpenNewTaskModal}
          className="flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-[#6D54B5] hover:bg-[#5B449D] text-white dark:bg-[#B7A2F2] dark:hover:bg-[#C6B4F6] dark:text-[#15121B] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>New Task</span>
        </button>
      </div>
    </header>
  );
};
