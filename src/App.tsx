import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { PRIORITY_ORDER } from './constants/quotes';
import {
  AppSettings,
  Category,
  FilterState,
  NavSection,
  Priority,
  Task,
  ToastMessage,
} from './types/todo';
import {
  getTodayStr,
  isTaskDeadlineApproaching,
  isTaskDueToday,
  isTaskOverdue,
  isTaskUpcoming,
  toLocalDateStr,
} from './utils/dateUtils';
import {
  createStarterTasks,
  loadDailyActivity,
  loadSettings,
  loadTasks,
  saveDailyActivity,
  saveSettings,
  saveTasks,
} from './utils/storage';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { TaskListView } from './components/TaskListView';
import { CategoriesView } from './components/CategoriesView';
import { CalendarView } from './components/CalendarView';
import { SettingsView } from './components/SettingsView';
import { TaskModal } from './components/TaskModal';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { ToastContainer } from './components/ToastContainer';

const DEFAULT_FILTERS: FilterState = {
  search: '',
  priority: 'all',
  category: 'all',
  status: 'all',
  dueDate: 'all',
  sortBy: 'custom',
};

type ConfirmDialogState =
  | { type: 'single'; task: Task }
  | { type: 'clear-completed' }
  | { type: 'clear-all' }
  | null;

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const tasksRef = useRef<Task[]>(tasks);
  tasksRef.current = tasks;
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [activityMap, setActivityMap] = useState<Record<string, number>>(() =>
    loadDailyActivity()
  );

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalInitialDate, setModalInitialDate] = useState('');
  const [modalInitialCategory, setModalInitialCategory] = useState<Category | undefined>(
    undefined
  );

  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const notifiedIdsRef = useRef<Set<string>>(new Set());

  const pushToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'default') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  // Sync light/dark theme class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    saveSettings(settings);
  }, [settings]);

  // Persist tasks
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  // Persist daily productivity activity
  useEffect(() => {
    saveDailyActivity(activityMap);
  }, [activityMap]);

  // Compute upcoming & overdue deadline alerts
  const alertTasks = useMemo(() => {
    return tasks
      .filter(
        (t) =>
          !t.completed &&
          (isTaskOverdue(t) || isTaskDeadlineApproaching(t, settings.deadlineLeadHours))
      )
      .sort((a, b) => {
        const aDate = `${a.dueDate}T${a.dueTime || '23:59'}`;
        const bDate = `${b.dueDate}T${b.dueTime || '23:59'}`;
        return aDate.localeCompare(bDate);
      });
  }, [tasks, settings.deadlineLeadHours]);

  // Optional desktop notifications for upcoming deadlines
  useEffect(() => {
    if (
      !settings.browserNotificationsEnabled ||
      typeof window === 'undefined' ||
      !('Notification' in window) ||
      Notification.permission !== 'granted'
    ) {
      return;
    }

    for (const task of alertTasks) {
      if (!notifiedIdsRef.current.has(task.id)) {
        notifiedIdsRef.current.add(task.id);
        new Notification('Upcoming Task Deadline', {
          body: `${task.title} (${task.dueDate}${task.dueTime ? ` at ${task.dueTime}` : ''})`,
        });
      }
    }
  }, [alertTasks, settings.browserNotificationsEnabled]);

  // Sidebar live counts
  const sidebarCounts = useMemo(() => {
    return {
      allPending: tasks.filter((t) => !t.completed).length,
      today: tasks.filter((t) => !t.completed && (isTaskDueToday(t) || isTaskOverdue(t))).length,
      upcoming: tasks.filter((t) => isTaskUpcoming(t)).length,
      completed: tasks.filter((t) => t.completed).length,
      important: tasks.filter((t) => !t.completed && (t.isImportant || t.priority === 'High'))
        .length,
    };
  }, [tasks]);

  const handleUpdateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const handleQuickAdd = useCallback(
    (payload: {
      title: string;
      priority: Priority;
      category: Category;
      dueDate: string;
    }) => {
      const nowIso = new Date().toISOString();
      const id = `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setTasks((prev) => {
        const minOrder = prev.reduce((min, t) => Math.min(min, t.order), 0);
        const newTask: Task = {
          id,
          title: payload.title,
          description: '',
          priority: payload.priority,
          category: payload.category,
          tags: [],
          dueDate: payload.dueDate,
          dueTime: '',
          completed: false,
          completedAt: null,
          isImportant: payload.priority === 'High',
          createdAt: nowIso,
          updatedAt: nowIso,
          order: minOrder - 1,
        };
        return [newTask, ...prev];
      });
      pushToast('Task added', payload.title, 'success');
    },
    [pushToast]
  );

  const handleOpenNewTaskModal = useCallback(
    (options?: { date?: string; category?: Category }) => {
      setEditingTask(null);
      setModalInitialDate(options?.date ?? '');
      setModalInitialCategory(options?.category);
      setTaskModalOpen(true);
    },
    []
  );

  const handleOpenEditModal = useCallback((task: Task) => {
    setEditingTask(task);
    setModalInitialDate('');
    setModalInitialCategory(undefined);
    setTaskModalOpen(true);
  }, []);

  const handleSaveTaskModal = useCallback(
    (data: {
      title: string;
      description: string;
      priority: Priority;
      category: Category;
      tags: string[];
      dueDate: string;
      dueTime: string;
      isImportant: boolean;
      completed: boolean;
    }) => {
      const nowIso = new Date().toISOString();
      const today = getTodayStr();
      if (editingTask) {
        const wasCompleted = editingTask.completed;
        const nextCompleted = data.completed;
        const completedAt =
          nextCompleted === wasCompleted
            ? editingTask.completedAt
            : nextCompleted
            ? nowIso
            : null;

        setTasks((prev) =>
          prev.map((t) =>
            t.id === editingTask.id
              ? {
                  ...t,
                  ...data,
                  completedAt,
                  updatedAt: nowIso,
                }
              : t
          )
        );

        if (nextCompleted !== wasCompleted) {
          const targetDate = nextCompleted
            ? today
            : editingTask.completedAt
            ? toLocalDateStr(new Date(editingTask.completedAt))
            : today;
          setActivityMap((prev) => {
            const current = prev[targetDate] ?? 0;
            return {
              ...prev,
              [targetDate]: nextCompleted ? current + 1 : Math.max(0, current - 1),
            };
          });
        }
        pushToast('Task updated', data.title, 'success');
      } else {
        const id = `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        setTasks((prev) => {
          const minOrder = prev.reduce((min, t) => Math.min(min, t.order), 0);
          const created: Task = {
            id,
            ...data,
            completed: false,
            completedAt: null,
            createdAt: nowIso,
            updatedAt: nowIso,
            order: minOrder - 1,
          };
          return [created, ...prev];
        });
        pushToast('Task created', data.title, 'success');
      }
      setTaskModalOpen(false);
      setEditingTask(null);
    },
    [editingTask, pushToast]
  );

  const handleToggleComplete = useCallback(
    (id: string) => {
      const target = tasksRef.current.find((t) => t.id === id);
      if (!target) return;

      const today = getTodayStr();
      const nowIso = new Date().toISOString();
      const nextCompleted = !target.completed;
      const activityDate = nextCompleted
        ? today
        : target.completedAt
        ? toLocalDateStr(new Date(target.completedAt))
        : today;

      setTasks((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                completed: nextCompleted,
                completedAt: nextCompleted ? nowIso : null,
                updatedAt: nowIso,
              }
            : t
        )
      );

      setActivityMap((actPrev) => {
        const current = actPrev[activityDate] ?? 0;
        return {
          ...actPrev,
          [activityDate]: nextCompleted ? current + 1 : Math.max(0, current - 1),
        };
      });

      if (nextCompleted) {
        pushToast('Task completed', target.title, 'success');
      }
    },
    [pushToast]
  );

  const handleToggleImportant = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, isImportant: !t.isImportant, updatedAt: new Date().toISOString() }
          : t
      )
    );
  }, []);

  const handleReorderTasks = useCallback((draggedId: string, targetId: string) => {
    setTasks((prev) => {
      const sorted = [...prev].sort((a, b) => a.order - b.order);
      const fromIdx = sorted.findIndex((t) => t.id === draggedId);
      const toIdx = sorted.findIndex((t) => t.id === targetId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const [moved] = sorted.splice(fromIdx, 1);
      sorted.splice(toIdx, 0, moved);
      return sorted.map((t, index) => ({ ...t, order: index }));
    });
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (!confirmDialog) return;
    if (confirmDialog.type === 'single') {
      const deletedTitle = confirmDialog.task.title;
      setTasks((prev) => prev.filter((t) => t.id !== confirmDialog.task.id));
      pushToast('Task deleted', deletedTitle);
    } else if (confirmDialog.type === 'clear-completed') {
      setTasks((prev) => prev.filter((t) => !t.completed));
      pushToast('Cleared completed tasks');
    } else if (confirmDialog.type === 'clear-all') {
      setTasks([]);
      pushToast('All tasks deleted');
    }
    setConfirmDialog(null);
  }, [confirmDialog, pushToast]);

  const handleChangeFilters = useCallback((next: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...next }));
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  // Section-scoped base tasks before applying user search/filters/sorting
  const sectionBaseTasks = useMemo(() => {
    switch (activeSection) {
      case 'today':
        return tasks.filter((t) => isTaskDueToday(t) || isTaskOverdue(t));
      case 'upcoming':
        return tasks.filter((t) => isTaskUpcoming(t));
      case 'completed':
        return tasks.filter((t) => t.completed);
      case 'important':
        return tasks.filter((t) => t.isImportant || t.priority === 'High');
      default:
        return tasks;
    }
  }, [tasks, activeSection]);

  const filteredAndSortedTasks = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    const filtered = sectionBaseTasks.filter((task) => {
      if (query) {
        const haystack = [
          task.title,
          task.description,
          task.category,
          ...task.tags,
          ...task.tags.map((tag) => `#${tag}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      if (filters.priority !== 'all' && task.priority !== filters.priority) {
        return false;
      }

      if (filters.category !== 'all' && task.category !== filters.category) {
        return false;
      }

      if (activeSection !== 'completed') {
        if (filters.status === 'pending' && task.completed) return false;
        if (filters.status === 'completed' && !task.completed) return false;
        if (filters.status === 'overdue' && !isTaskOverdue(task)) return false;
      }

      if (activeSection !== 'today' && activeSection !== 'upcoming') {
        if (filters.dueDate === 'today' && !isTaskDueToday(task)) return false;
        if (filters.dueDate === 'upcoming' && !isTaskUpcoming(task)) return false;
        if (filters.dueDate === 'overdue' && !isTaskOverdue(task)) return false;
        if (filters.dueDate === 'no-date' && task.dueDate !== '') return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (filters.sortBy) {
        case 'newest': {
          const cmp = b.createdAt.localeCompare(a.createdAt);
          return cmp !== 0 ? cmp : a.order - b.order;
        }
        case 'oldest': {
          const cmp = a.createdAt.localeCompare(b.createdAt);
          return cmp !== 0 ? cmp : a.order - b.order;
        }
        case 'priority': {
          const cmp = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
          return cmp !== 0 ? cmp : a.order - b.order;
        }
        case 'due-date': {
          if (!a.dueDate && !b.dueDate) return a.order - b.order;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          const aKey = `${a.dueDate}T${a.dueTime || '23:59'}`;
          const bKey = `${b.dueDate}T${b.dueTime || '23:59'}`;
          const cmp = aKey.localeCompare(bKey);
          return cmp !== 0 ? cmp : a.order - b.order;
        }
        case 'custom':
        default:
          return a.order - b.order;
      }
    });
  }, [sectionBaseTasks, filters, activeSection]);

  const handleSectionSelect = (section: NavSection) => {
    setActiveSection(section);
    setFilters((prev) => ({
      ...DEFAULT_FILTERS,
      sortBy: prev.sortBy,
    }));
  };

  const renderMainContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return (
          <DashboardView
            tasks={tasks}
            settings={settings}
            activityMap={activityMap}
            alertTasks={alertTasks}
            onNavigate={handleSectionSelect}
            onQuickAdd={handleQuickAdd}
            onOpenNewTaskModal={() => handleOpenNewTaskModal()}
            onToggleComplete={handleToggleComplete}
            onToggleImportant={handleToggleImportant}
            onEdit={handleOpenEditModal}
            onRequestDelete={(task) => setConfirmDialog({ type: 'single', task })}
          />
        );

      case 'my-tasks':
        return (
          <TaskListView
            title="My Tasks"
            subtitle="All tasks across your workspace. Search, filter, or drag to organize."
            tasks={filteredAndSortedTasks}
            totalUnfilteredCount={sectionBaseTasks.length}
            filters={filters}
            onChangeFilters={handleChangeFilters}
            onResetFilters={handleResetFilters}
            defaultPriority={settings.defaultPriority}
            defaultCategory={settings.defaultCategory}
            emptyVariant="tasks"
            emptyTitle="Your task list is clear"
            emptyDescription="Add your first task using the quick bar above or click Create a Task to add full details."
            onQuickAdd={handleQuickAdd}
            onOpenNewTaskModal={() => handleOpenNewTaskModal()}
            onToggleComplete={handleToggleComplete}
            onToggleImportant={handleToggleImportant}
            onEdit={handleOpenEditModal}
            onRequestDelete={(task) => setConfirmDialog({ type: 'single', task })}
            onReorderTasks={handleReorderTasks}
          />
        );

      case 'today':
        return (
          <TaskListView
            title="Today"
            subtitle="Tasks scheduled for today along with any overdue items."
            tasks={filteredAndSortedTasks}
            totalUnfilteredCount={sectionBaseTasks.length}
            filters={filters}
            onChangeFilters={handleChangeFilters}
            onResetFilters={handleResetFilters}
            defaultPriority={settings.defaultPriority}
            defaultCategory={settings.defaultCategory}
            defaultDueDate={getTodayStr()}
            hideDueDateFilter
            emptyVariant="tasks"
            emptyTitle="Nothing scheduled for today"
            emptyDescription="Enjoy a calm schedule, or add a task for today right above."
            onQuickAdd={handleQuickAdd}
            onOpenNewTaskModal={() => handleOpenNewTaskModal({ date: getTodayStr() })}
            onToggleComplete={handleToggleComplete}
            onToggleImportant={handleToggleImportant}
            onEdit={handleOpenEditModal}
            onRequestDelete={(task) => setConfirmDialog({ type: 'single', task })}
            onReorderTasks={handleReorderTasks}
          />
        );

      case 'upcoming':
        return (
          <TaskListView
            title="Upcoming"
            subtitle="Pending tasks scheduled for tomorrow and future dates."
            tasks={filteredAndSortedTasks}
            totalUnfilteredCount={sectionBaseTasks.length}
            filters={filters}
            onChangeFilters={handleChangeFilters}
            onResetFilters={handleResetFilters}
            defaultPriority={settings.defaultPriority}
            defaultCategory={settings.defaultCategory}
            hideDueDateFilter
            hideStatusFilter
            emptyVariant="tasks"
            emptyTitle="No upcoming tasks"
            emptyDescription="Plan ahead by assigning a future due date to any new task."
            onQuickAdd={handleQuickAdd}
            onOpenNewTaskModal={() => handleOpenNewTaskModal()}
            onToggleComplete={handleToggleComplete}
            onToggleImportant={handleToggleImportant}
            onEdit={handleOpenEditModal}
            onRequestDelete={(task) => setConfirmDialog({ type: 'single', task })}
            onReorderTasks={handleReorderTasks}
          />
        );

      case 'completed':
        return (
          <TaskListView
            title="Completed"
            subtitle="Everything you have checked off. Great work."
            tasks={filteredAndSortedTasks}
            totalUnfilteredCount={sectionBaseTasks.length}
            filters={filters}
            onChangeFilters={handleChangeFilters}
            onResetFilters={handleResetFilters}
            defaultPriority={settings.defaultPriority}
            defaultCategory={settings.defaultCategory}
            showQuickAdd={false}
            hideStatusFilter
            emptyVariant="completed"
            emptyTitle="No completed tasks yet"
            emptyDescription="Once you mark tasks as complete, they will appear here for your records."
            headerAction={
              sectionBaseTasks.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setConfirmDialog({ type: 'clear-completed' })}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#EAD4DB] dark:border-[#513440] text-xs font-medium text-[#C43E59] dark:text-[#F095A8] hover:bg-[#F9ECEF] dark:hover:bg-[#34222B] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear Completed</span>
                </button>
              ) : undefined
            }
            onQuickAdd={handleQuickAdd}
            onOpenNewTaskModal={() => handleOpenNewTaskModal()}
            onToggleComplete={handleToggleComplete}
            onToggleImportant={handleToggleImportant}
            onEdit={handleOpenEditModal}
            onRequestDelete={(task) => setConfirmDialog({ type: 'single', task })}
            onReorderTasks={handleReorderTasks}
          />
        );

      case 'important':
        return (
          <TaskListView
            title="Important"
            subtitle="Starred tasks and high-priority items requiring focus."
            tasks={filteredAndSortedTasks}
            totalUnfilteredCount={sectionBaseTasks.length}
            filters={filters}
            onChangeFilters={handleChangeFilters}
            onResetFilters={handleResetFilters}
            defaultPriority="High"
            defaultCategory={settings.defaultCategory}
            emptyVariant="important"
            emptyTitle="No important tasks"
            emptyDescription="Star any task or set its priority to High to highlight it here."
            onQuickAdd={handleQuickAdd}
            onOpenNewTaskModal={() => handleOpenNewTaskModal()}
            onToggleComplete={handleToggleComplete}
            onToggleImportant={handleToggleImportant}
            onEdit={handleOpenEditModal}
            onRequestDelete={(task) => setConfirmDialog({ type: 'single', task })}
            onReorderTasks={handleReorderTasks}
          />
        );

      case 'categories':
        return (
          <CategoriesView
            tasks={tasks}
            defaultPriority={settings.defaultPriority}
            onQuickAdd={handleQuickAdd}
            onOpenNewTaskModalForCategory={(cat) =>
              handleOpenNewTaskModal({ category: cat })
            }
            onToggleComplete={handleToggleComplete}
            onToggleImportant={handleToggleImportant}
            onEdit={handleOpenEditModal}
            onRequestDelete={(task) => setConfirmDialog({ type: 'single', task })}
          />
        );

      case 'calendar':
        return (
          <CalendarView
            tasks={tasks}
            defaultPriority={settings.defaultPriority}
            defaultCategory={settings.defaultCategory}
            onQuickAdd={handleQuickAdd}
            onOpenNewTaskModalForDate={(dateStr) =>
              handleOpenNewTaskModal({ date: dateStr })
            }
            onToggleComplete={handleToggleComplete}
            onToggleImportant={handleToggleImportant}
            onEdit={handleOpenEditModal}
            onRequestDelete={(task) => setConfirmDialog({ type: 'single', task })}
          />
        );

      case 'settings':
        return (
          <SettingsView
            settings={settings}
            tasks={tasks}
            tasksCount={tasks.length}
            completedCount={tasks.filter((t) => t.completed).length}
            onUpdateSettings={handleUpdateSettings}
            onClearCompleted={() => setConfirmDialog({ type: 'clear-completed' })}
            onClearAllTasks={() => setConfirmDialog({ type: 'clear-all' })}
            onLoadStarterTasks={() => {
              setTasks(createStarterTasks());
              pushToast('Sample tasks loaded', 'Starter workspace restored.', 'success');
            }}
            onImportTasks={(imported) => {
              setTasks(imported);
              pushToast('Backup imported', `${imported.length} tasks loaded.`, 'success');
            }}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex bg-[#FAF7F4] dark:bg-[#15121B] text-[#26212E] dark:text-[#F4EFF8]">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={handleSectionSelect}
        counts={sidebarCounts}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          activeSection={activeSection}
          theme={settings.theme}
          onToggleTheme={handleToggleTheme}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenNewTaskModal={() =>
            handleOpenNewTaskModal({
              date: activeSection === 'today' ? getTodayStr() : '',
            })
          }
          alertTasks={alertTasks}
          onSelectAlertTask={(task) => handleOpenEditModal(task)}
        />

        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8 max-w-[1200px] w-full mx-auto">
          {renderMainContent()}
        </main>
      </div>

      <TaskModal
        isOpen={taskModalOpen}
        editingTask={editingTask}
        initialDate={modalInitialDate}
        initialCategory={modalInitialCategory}
        defaultPriority={settings.defaultPriority}
        defaultCategory={settings.defaultCategory}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTaskModal}
      />

      <ConfirmDeleteModal
        isOpen={confirmDialog !== null}
        title={
          confirmDialog?.type === 'clear-completed'
            ? 'Clear Completed Tasks?'
            : confirmDialog?.type === 'clear-all'
            ? 'Delete All Tasks?'
            : 'Delete Task?'
        }
        message={
          confirmDialog?.type === 'single'
            ? `Are you sure you want to permanently delete "${confirmDialog.task.title}"? This action cannot be undone.`
            : confirmDialog?.type === 'clear-completed'
            ? 'Are you sure you want to permanently remove all completed tasks?'
            : 'Are you sure you want to permanently delete every task in your workspace? This cannot be undone.'
        }
        confirmLabel={
          confirmDialog?.type === 'clear-completed'
            ? 'Clear Completed'
            : confirmDialog?.type === 'clear-all'
            ? 'Delete All'
            : 'Delete Task'
        }
        onCancel={() => setConfirmDialog(null)}
        onConfirm={handleConfirmDelete}
      />

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
