import React, { useState, useEffect } from 'react';
import { CheckCircle2, Plus, Star, X } from 'lucide-react';
import { CATEGORIES, PRIORITIES } from '../constants/quotes';
import { Category, Priority, Task } from '../types/todo';

interface TaskModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  initialDate?: string;
  initialCategory?: Category;
  defaultPriority: Priority;
  defaultCategory: Category;
  onClose: () => void;
  onSave: (data: {
    title: string;
    description: string;
    priority: Priority;
    category: Category;
    tags: string[];
    dueDate: string;
    dueTime: string;
    isImportant: boolean;
    completed: boolean;
  }) => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  editingTask,
  initialDate = '',
  initialCategory,
  defaultPriority,
  defaultCategory,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>(defaultPriority);
  const [category, setCategory] = useState<Category>(defaultCategory);
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [isImportant, setIsImportant] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<{
    title?: string;
    dueTime?: string;
    tags?: string;
  }>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setPriority(editingTask.priority);
      setCategory(editingTask.category);
      setDueDate(editingTask.dueDate);
      setDueTime(editingTask.dueTime);
      setIsImportant(editingTask.isImportant);
      setCompleted(editingTask.completed);
      setTags(editingTask.tags);
    } else {
      setTitle('');
      setDescription('');
      setPriority(defaultPriority);
      setCategory(initialCategory ?? defaultCategory);
      setDueDate(initialDate);
      setDueTime('');
      setIsImportant(false);
      setCompleted(false);
      setTags([]);
    }
    setTagInput('');
    setErrors({});
  }, [isOpen, editingTask, initialDate, initialCategory, defaultPriority, defaultCategory]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const parseTagTokens = (raw: string): { valid: string[]; error?: string } => {
    const parts = raw
      .split(',')
      .map((s) => s.trim().replace(/^#/, '').toLowerCase())
      .filter(Boolean);
    for (const token of parts) {
      if (token.length > 24) {
        return { valid: [], error: 'Each tag must be 24 characters or fewer.' };
      }
    }
    return { valid: parts };
  };

  const handleAddTag = () => {
    if (!tagInput.trim()) return;
    const { valid, error } = parseTagTokens(tagInput);
    if (error) {
      setErrors((prev) => ({ ...prev, tags: error }));
      return;
    }
    const newUnique = valid.filter((t) => !tags.includes(t));
    if (newUnique.length === 0 && valid.length > 0) {
      setErrors((prev) => ({ ...prev, tags: 'That tag is already added.' }));
      return;
    }
    setTags((prev) => [...prev, ...newUnique]);
    setTagInput('');
    setErrors((prev) => ({ ...prev, tags: undefined }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { title?: string; dueTime?: string; tags?: string } = {};

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      nextErrors.title = 'Task title is required.';
    } else if (trimmedTitle.length > 160) {
      nextErrors.title = 'Task title must be 160 characters or fewer.';
    }

    if (dueTime && !dueDate) {
      nextErrors.dueTime = 'Select a due date when specifying a due time.';
    }

    let finalTags = [...tags];
    if (tagInput.trim()) {
      const { valid, error } = parseTagTokens(tagInput);
      if (error) {
        nextErrors.tags = error;
      } else {
        for (const t of valid) {
          if (!finalTags.includes(t)) finalTags.push(t);
        }
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      title: trimmedTitle,
      description: description.trim(),
      priority,
      category,
      tags: finalTags,
      dueDate,
      dueTime,
      isImportant,
      completed,
    });
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#181320]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E9E1EC] dark:border-[#322B3E] flex items-center justify-between">
          <h2
            id="task-modal-title"
            className="font-display text-lg font-semibold text-[#26212E] dark:text-[#F4EFF8]"
          >
            {editingTask ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#8A7F96] hover:bg-[#F4EFF8] dark:text-[#8F849E] dark:hover:bg-[#2A2338] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div>
            <label
              htmlFor="task-title"
              className="block text-xs font-medium text-[#5C5368] dark:text-[#B8AEC4] mb-1.5"
            >
              Title *
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="e.g., Prepare design sprint agenda"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FAF7F4] dark:bg-[#15121B] text-sm text-[#26212E] dark:text-[#F4EFF8] focus:outline-none focus:border-[#6D54B5] dark:focus:border-[#B7A2F2]"
              autoFocus
            />
            {errors.title && (
              <p className="mt-1 text-xs text-[#C43E59] dark:text-[#F095A8]" role="alert">
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="task-desc"
              className="block text-xs font-medium text-[#5C5368] dark:text-[#B8AEC4] mb-1.5"
            >
              Description
            </label>
            <textarea
              id="task-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add helpful context, links, or sub-steps..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FAF7F4] dark:bg-[#15121B] text-sm text-[#26212E] dark:text-[#F4EFF8] focus:outline-none focus:border-[#6D54B5] dark:focus:border-[#B7A2F2] resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="task-priority"
                className="block text-xs font-medium text-[#5C5368] dark:text-[#B8AEC4] mb-1.5"
              >
                Priority
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FAF7F4] dark:bg-[#15121B] text-sm text-[#26212E] dark:text-[#F4EFF8] focus:outline-none focus:border-[#6D54B5] cursor-pointer"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-category"
                className="block text-xs font-medium text-[#5C5368] dark:text-[#B8AEC4] mb-1.5"
              >
                Category
              </label>
              <select
                id="task-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FAF7F4] dark:bg-[#15121B] text-sm text-[#26212E] dark:text-[#F4EFF8] focus:outline-none focus:border-[#6D54B5] cursor-pointer"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="task-due-date"
                className="block text-xs font-medium text-[#5C5368] dark:text-[#B8AEC4] mb-1.5"
              >
                Due Date
              </label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  if (errors.dueTime) setErrors((prev) => ({ ...prev, dueTime: undefined }));
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FAF7F4] dark:bg-[#15121B] text-sm font-mono-tabular text-[#26212E] dark:text-[#F4EFF8] focus:outline-none focus:border-[#6D54B5]"
              />
            </div>

            <div>
              <label
                htmlFor="task-due-time"
                className="block text-xs font-medium text-[#5C5368] dark:text-[#B8AEC4] mb-1.5"
              >
                Due Time (optional)
              </label>
              <input
                id="task-due-time"
                type="time"
                value={dueTime}
                onChange={(e) => {
                  setDueTime(e.target.value);
                  if (errors.dueTime) setErrors((prev) => ({ ...prev, dueTime: undefined }));
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FAF7F4] dark:bg-[#15121B] text-sm font-mono-tabular text-[#26212E] dark:text-[#F4EFF8] focus:outline-none focus:border-[#6D54B5]"
              />
            </div>
          </div>
          {errors.dueTime && (
            <p className="-mt-2 text-xs text-[#C43E59] dark:text-[#F095A8]" role="alert">
              {errors.dueTime}
            </p>
          )}

          {/* Custom Tags */}
          <div>
            <label
              htmlFor="task-tags"
              className="block text-xs font-medium text-[#5C5368] dark:text-[#B8AEC4] mb-1.5"
            >
              Custom Tags
            </label>
            <div className="flex gap-2">
              <input
                id="task-tags"
                type="text"
                value={tagInput}
                onChange={(e) => {
                  setTagInput(e.target.value);
                  if (errors.tags) setErrors((prev) => ({ ...prev, tags: undefined }));
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Type tag and press Enter (e.g., urgent)"
                className="flex-1 px-3.5 py-2 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FAF7F4] dark:bg-[#15121B] text-sm text-[#26212E] dark:text-[#F4EFF8] focus:outline-none focus:border-[#6D54B5]"
              />
              <button
                type="button"
                onClick={handleAddTag}
                aria-label="Add tag"
                className="px-3.5 py-2 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#F4EFF8] dark:bg-[#2A2338] text-xs font-medium text-[#4D388C] dark:text-[#DFD4FA] hover:bg-[#E8DFF6] dark:hover:bg-[#352C47] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {errors.tags && (
              <p className="mt-1 text-xs text-[#C43E59] dark:text-[#F095A8]" role="alert">
                {errors.tags}
              </p>
            )}
            {tags.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 text-[#6D54B5] dark:text-[#B7A2F2] bg-[#F4EFF8] dark:bg-[#2A2338] px-2.5 py-1 rounded-lg"
                  >
                    <span>#{tag}</span>
                    <button
                      type="button"
                      onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                      aria-label={`Remove tag ${tag}`}
                      className="hover:text-[#C43E59] cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Important & Completion Toggles */}
          <div className="pt-1 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsImportant((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                isImportant
                  ? 'border-[#DF8AA2] bg-[#F9ECEF] text-[#9E3E59] dark:border-[#703C4E] dark:bg-[#34222B] dark:text-[#F095A8]'
                  : 'border-[#E9E1EC] dark:border-[#322B3E] text-[#685E75] dark:text-[#B8AEC4]'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${isImportant ? 'fill-current' : ''}`} />
              <span>{isImportant ? 'Marked as Important' : 'Mark as Important'}</span>
            </button>

            {editingTask && (
              <button
                type="button"
                onClick={() => setCompleted((prev) => !prev)}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                  completed
                    ? 'border-[#86C3A7] bg-[#EDF7F2] text-[#2F7A5B] dark:border-[#396853] dark:bg-[#1D2F27] dark:text-[#7CD0A8]'
                    : 'border-[#E9E1EC] dark:border-[#322B3E] text-[#685E75] dark:text-[#B8AEC4]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{completed ? 'Completed' : 'Mark Completed'}</span>
              </button>
            )}
          </div>

          <div className="pt-4 border-t border-[#E9E1EC] dark:border-[#322B3E] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] text-sm font-medium text-[#5C5368] dark:text-[#B8AEC4] hover:bg-[#F4EFF8] dark:hover:bg-[#252030] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#6D54B5] hover:bg-[#5B449D] text-white dark:bg-[#B7A2F2] dark:hover:bg-[#C6B4F6] dark:text-[#15121B] text-sm font-medium transition-colors cursor-pointer"
            >
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
