import React from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Calendar,
  Check,
  GripVertical,
  Pencil,
  Star,
  Trash2,
} from 'lucide-react';
import { Task } from '../types/todo';
import { formatDueDateDisplay, isTaskOverdue } from '../utils/dateUtils';

interface TaskItemProps {
  task: Task;
  draggable?: boolean;
  isDragging?: boolean;
  isDragOver?: boolean;
  onToggleComplete: (id: string) => void;
  onToggleImportant: (id: string) => void;
  onEdit: (task: Task) => void;
  onRequestDelete: (task: Task) => void;
  onDragStart?: (id: string) => void;
  onDragOver?: (e: React.DragEvent, id: string) => void;
  onDrop?: (id: string) => void;
  onDragEnd?: () => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  draggable = false,
  isDragging = false,
  isDragOver = false,
  onToggleComplete,
  onToggleImportant,
  onEdit,
  onRequestDelete,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}) => {
  const overdue = isTaskOverdue(task);
  const dueDisplay = formatDueDateDisplay(task.dueDate, task.dueTime);

  const priorityColorClass =
    task.priority === 'High'
      ? 'text-[#C43E59] dark:text-[#F095A8]'
      : task.priority === 'Medium'
      ? 'text-[#B87022] dark:text-[#EBB06A]'
      : 'text-[#685E75] dark:text-[#B8AEC4]';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: isDragging ? 0.45 : 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      draggable={draggable}
      onDragStart={() => onDragStart?.(task.id)}
      onDragOver={(e) => {
        if (draggable) {
          e.preventDefault();
          onDragOver?.(e, task.id);
        }
      }}
      onDrop={(e) => {
        if (draggable) {
          e.preventDefault();
          onDrop?.(task.id);
        }
      }}
      onDragEnd={() => onDragEnd?.()}
      className={`group rounded-2xl border bg-[#FFFDFB] dark:bg-[#1E1A26] px-3.5 sm:px-4 py-3.5 transition-colors ${
        isDragOver
          ? 'border-[#6D54B5] dark:border-[#B7A2F2] bg-[#F4EFF8] dark:bg-[#272136]'
          : 'border-[#E9E1EC] dark:border-[#322B3E] hover:border-[#D3C4E0] dark:hover:border-[#493E5E]'
      }`}
    >
      <div className="flex items-start gap-2.5 sm:gap-3">
        {draggable && (
          <div
            className="hidden sm:flex items-center pt-1 text-[#BEB3CA] hover:text-[#685E75] dark:text-[#574D68] dark:hover:text-[#B8AEC4] cursor-grab active:cursor-grabbing shrink-0"
            title="Drag to reorder"
            aria-hidden="true"
          >
            <GripVertical className="w-4 h-4" />
          </div>
        )}

        {/* Animated completion checkbox */}
        <button
          type="button"
          onClick={() => onToggleComplete(task.id)}
          aria-label={
            task.completed
              ? `Mark "${task.title}" as incomplete`
              : `Mark "${task.title}" as completed`
          }
          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
            task.completed
              ? 'bg-[#6D54B5] border-[#6D54B5] text-white dark:bg-[#B7A2F2] dark:border-[#B7A2F2] dark:text-[#15121B]'
              : 'border-[#C9BDD6] dark:border-[#534766] hover:border-[#6D54B5] dark:hover:border-[#B7A2F2] bg-transparent'
          }`}
        >
          <motion.span
            initial={false}
            animate={{ scale: task.completed ? 1 : 0, opacity: task.completed ? 1 : 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center justify-center"
          >
            <Check className="w-3.5 h-3.5 stroke-[2.6]" />
          </motion.span>
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3
              className={`text-sm sm:text-[15px] font-medium leading-snug transition-colors ${
                task.completed
                  ? 'line-through text-[#8A7F96] dark:text-[#7D728D]'
                  : 'text-[#26212E] dark:text-[#F4EFF8]'
              }`}
            >
              {task.title}
            </h3>

            {/* Hover / always-accessible actions */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onToggleImportant(task.id)}
                aria-label={
                  task.isImportant ? 'Remove from important' : 'Mark as important'
                }
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  task.isImportant
                    ? 'text-[#C8647F] dark:text-[#E592A8]'
                    : 'text-[#A297AF] hover:text-[#C8647F] dark:text-[#6E637E] dark:hover:text-[#E592A8]'
                }`}
              >
                <Star
                  className={`w-4 h-4 ${task.isImportant ? 'fill-current' : ''}`}
                />
              </button>

              <button
                type="button"
                onClick={() => onEdit(task)}
                aria-label={`Edit "${task.title}"`}
                className="p-1.5 rounded-lg text-[#8A7F96] hover:text-[#26212E] hover:bg-[#F4EFF8] dark:text-[#8F849E] dark:hover:text-[#F4EFF8] dark:hover:bg-[#2A2338] transition-colors cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onRequestDelete(task)}
                aria-label={`Delete "${task.title}"`}
                className="p-1.5 rounded-lg text-[#8A7F96] hover:text-[#C43E59] hover:bg-[#F9ECEF] dark:text-[#8F849E] dark:hover:text-[#F095A8] dark:hover:bg-[#34222B] transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {task.description && (
            <p
              className={`mt-1 text-xs sm:text-[13px] leading-relaxed line-clamp-2 ${
                task.completed
                  ? 'text-[#9C91A8] dark:text-[#6D637C]'
                  : 'text-[#685E75] dark:text-[#B8AEC4]'
              }`}
            >
              {task.description}
            </p>
          )}

          {/* Clean unboxed inline metadata with typographic separators */}
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#685E75] dark:text-[#A499B2]">
            <span className={`font-medium ${priorityColorClass}`}>
              {task.priority} priority
            </span>

            <span aria-hidden="true" className="text-[#CFC4DC] dark:text-[#4A3F5D]">
              ·
            </span>

            <span>{task.category}</span>

            {dueDisplay && (
              <>
                <span aria-hidden="true" className="text-[#CFC4DC] dark:text-[#4A3F5D]">
                  ·
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-mono-tabular ${
                    overdue
                      ? 'text-[#C43E59] dark:text-[#F095A8] font-medium'
                      : ''
                  }`}
                >
                  {overdue ? (
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Calendar className="w-3.5 h-3.5 shrink-0 opacity-75" />
                  )}
                  <span>
                    {overdue ? `Overdue (${dueDisplay})` : dueDisplay}
                  </span>
                </span>
              </>
            )}

            {task.tags.length > 0 && (
              <>
                <span aria-hidden="true" className="text-[#CFC4DC] dark:text-[#4A3F5D]">
                  ·
                </span>
                <span className="text-[#7C6B99] dark:text-[#B9A7DC]">
                  {task.tags.map((tag) => `#${tag}`).join(' ')}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
