import React, { useState } from 'react';
import { CATEGORIES, CATEGORY_STYLES } from '../constants/quotes';
import { Category, Priority, Task } from '../types/todo';
import { QuickAddTask } from './QuickAddTask';
import { TaskItem } from './TaskItem';
import { EmptyStateIllustration } from './EmptyStateIllustration';

interface CategoriesViewProps {
  tasks: Task[];
  defaultPriority: Priority;
  onQuickAdd: (payload: {
    title: string;
    priority: Priority;
    category: Category;
    dueDate: string;
  }) => void;
  onOpenNewTaskModalForCategory: (category: Category) => void;
  onToggleComplete: (id: string) => void;
  onToggleImportant: (id: string) => void;
  onEdit: (task: Task) => void;
  onRequestDelete: (task: Task) => void;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  tasks,
  defaultPriority,
  onQuickAdd,
  onOpenNewTaskModalForCategory,
  onToggleComplete,
  onToggleImportant,
  onEdit,
  onRequestDelete,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<Category>('Personal');

  const categoryTasks = tasks
    .filter((t) => t.category === selectedCategory)
    .sort((a, b) => a.order - b.order);
  const pendingInCategory = categoryTasks.filter((t) => !t.completed);
  const completedInCategory = categoryTasks.filter((t) => t.completed);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#26212E] dark:text-[#F4EFF8]">
          Categories
        </h2>
        <p className="text-sm text-[#685E75] dark:text-[#B8AEC4] mt-0.5">
          Browse progress across Personal, College, Work, Shopping, and Others.
        </p>
      </div>

      {/* Category Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {CATEGORIES.map((category) => {
          const items = tasks.filter((t) => t.category === category);
          const done = items.filter((t) => t.completed).length;
          const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;
          const isSelected = selectedCategory === category;
          const meta = CATEGORY_STYLES[category];

          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`text-left rounded-2xl border p-4 transition-colors cursor-pointer ${
                isSelected
                  ? 'border-[#6D54B5] dark:border-[#B7A2F2] bg-[#F4EFF8] dark:bg-[#282136]'
                  : 'border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] hover:border-[#D2C3E1] dark:hover:border-[#493E5E]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-base font-semibold text-[#26212E] dark:text-[#F4EFF8]">
                  {category}
                </span>
                <span className="font-mono-tabular text-xs font-medium text-[#685E75] dark:text-[#B8AEC4]">
                  {items.length}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#685E75] dark:text-[#B8AEC4] line-clamp-2 min-h-[2rem]">
                {meta.description}
              </p>
              <div className="mt-3">
                <div className="w-full h-1.5 rounded-full bg-[#E9E1EC] dark:bg-[#322B3E] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#6D54B5] dark:bg-[#B7A2F2] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="mt-1.5 font-mono-tabular text-[11px] text-[#8A7F96] dark:text-[#8F849E]">
                  {done} of {items.length} completed
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Category Tasks */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#26212E] dark:text-[#F4EFF8]">
              {selectedCategory} Tasks
            </h3>
            <p className="text-xs text-[#685E75] dark:text-[#B8AEC4] font-mono-tabular">
              {pendingInCategory.length} pending · {completedInCategory.length} completed
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenNewTaskModalForCategory(selectedCategory)}
            className="self-start sm:self-auto px-3.5 py-2 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] text-xs font-medium text-[#6D54B5] dark:text-[#B7A2F2] hover:bg-[#F4EFF8] dark:hover:bg-[#282136] transition-colors cursor-pointer"
          >
            + Detailed {selectedCategory} Task
          </button>
        </div>

        <QuickAddTask
          key={selectedCategory}
          defaultPriority={defaultPriority}
          defaultCategory={selectedCategory}
          placeholder={`Quick add a task to ${selectedCategory}...`}
          onQuickAdd={onQuickAdd}
        />

        {categoryTasks.length === 0 ? (
          <EmptyStateIllustration
            variant="tasks"
            title={`No tasks in ${selectedCategory}`}
            description={`Keep your ${selectedCategory.toLowerCase()} plans organized by adding your first task here.`}
            actionLabel={`Add ${selectedCategory} Task`}
            onAction={() => onOpenNewTaskModalForCategory(selectedCategory)}
          />
        ) : (
          <div className="space-y-2.5">
            {categoryTasks.map((task) => (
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
      </div>
    </div>
  );
};
