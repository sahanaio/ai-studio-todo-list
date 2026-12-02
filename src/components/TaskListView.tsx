import React, { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Category, FilterState, Priority, Task } from '../types/todo';
import { QuickAddTask } from './QuickAddTask';
import { TaskFiltersBar } from './TaskFiltersBar';
import { TaskItem } from './TaskItem';
import { EmptyStateIllustration } from './EmptyStateIllustration';

interface TaskListViewProps {
  title: string;
  subtitle: string;
  tasks: Task[];
  totalUnfilteredCount: number;
  filters: FilterState;
  onChangeFilters: (next: Partial<FilterState>) => void;
  onResetFilters: () => void;
  defaultPriority: Priority;
  defaultCategory: Category;
  defaultDueDate?: string;
  showQuickAdd?: boolean;
  hideStatusFilter?: boolean;
  hideCategoryFilter?: boolean;
  hideDueDateFilter?: boolean;
  emptyVariant?: 'tasks' | 'search' | 'completed' | 'important';
  emptyTitle: string;
  emptyDescription: string;
  headerAction?: React.ReactNode;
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
  onReorderTasks: (draggedId: string, targetId: string) => void;
}

export const TaskListView: React.FC<TaskListViewProps> = ({
  title,
  subtitle,
  tasks,
  totalUnfilteredCount,
  filters,
  onChangeFilters,
  onResetFilters,
  defaultPriority,
  defaultCategory,
  defaultDueDate,
  showQuickAdd = true,
  hideStatusFilter = false,
  hideCategoryFilter = false,
  hideDueDateFilter = false,
  emptyVariant = 'tasks',
  emptyTitle,
  emptyDescription,
  headerAction,
  onQuickAdd,
  onOpenNewTaskModal,
  onToggleComplete,
  onToggleImportant,
  onEdit,
  onRequestDelete,
  onReorderTasks,
}) => {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const isFilteredOut = totalUnfilteredCount > 0 && tasks.length === 0;
  const allowDrag = filters.sortBy === 'custom' && tasks.length > 1;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#26212E] dark:text-[#F4EFF8]">
            {title}
          </h2>
          <p className="text-sm text-[#685E75] dark:text-[#B8AEC4] mt-0.5">
            {subtitle}
          </p>
        </div>
        {headerAction && <div className="shrink-0">{headerAction}</div>}
      </div>

      {showQuickAdd && (
        <QuickAddTask
          defaultPriority={defaultPriority}
          defaultCategory={defaultCategory}
          defaultDueDate={defaultDueDate}
          onQuickAdd={onQuickAdd}
        />
      )}

      <TaskFiltersBar
        filters={filters}
        onChangeFilters={onChangeFilters}
        onResetFilters={onResetFilters}
        hideStatusFilter={hideStatusFilter}
        hideCategoryFilter={hideCategoryFilter}
        hideDueDateFilter={hideDueDateFilter}
      />

      {allowDrag && (
        <p className="text-xs text-[#8A7F96] dark:text-[#8F849E] px-1">
          Tip: Drag tasks using the handle on the left to customize their order.
        </p>
      )}

      {tasks.length === 0 ? (
        isFilteredOut ? (
          <EmptyStateIllustration
            variant="search"
            title="No matching tasks"
            description="None of your tasks match the active search or filter criteria. Try clearing your filters."
            actionLabel="Reset Filters"
            onAction={onResetFilters}
          />
        ) : (
          <EmptyStateIllustration
            variant={emptyVariant}
            title={emptyTitle}
            description={emptyDescription}
            actionLabel={emptyVariant === 'completed' ? undefined : 'Create a Task'}
            onAction={emptyVariant === 'completed' ? undefined : onOpenNewTaskModal}
          />
        )
      ) : (
        <div className="space-y-2.5">
          <AnimatePresence initial={false}>
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                draggable={allowDrag}
                isDragging={draggedId === task.id}
                isDragOver={dragOverId === task.id && draggedId !== task.id}
                onToggleComplete={onToggleComplete}
                onToggleImportant={onToggleImportant}
                onEdit={onEdit}
                onRequestDelete={onRequestDelete}
                onDragStart={(id) => setDraggedId(id)}
                onDragOver={(_, id) =>
                  setDragOverId((prev) => (prev === id ? prev : id))
                }
                onDrop={(targetId) => {
                  if (draggedId && draggedId !== targetId) {
                    onReorderTasks(draggedId, targetId);
                  }
                  setDraggedId(null);
                  setDragOverId(null);
                }}
                onDragEnd={() => {
                  setDraggedId(null);
                  setDragOverId(null);
                }}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
