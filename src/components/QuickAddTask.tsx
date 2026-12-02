import React, { useEffect, useState } from 'react';
import { Calendar, Flag, Folder, Plus } from 'lucide-react';
import { CATEGORIES, PRIORITIES } from '../constants/quotes';
import { Category, Priority } from '../types/todo';
import { getTodayStr } from '../utils/dateUtils';

interface QuickAddTaskProps {
  defaultPriority: Priority;
  defaultCategory: Category;
  defaultDueDate?: string;
  placeholder?: string;
  onQuickAdd: (payload: {
    title: string;
    priority: Priority;
    category: Category;
    dueDate: string;
  }) => void;
}

export const QuickAddTask: React.FC<QuickAddTaskProps> = ({
  defaultPriority,
  defaultCategory,
  defaultDueDate = '',
  placeholder = 'Quick add a task — press Enter to save...',
  onQuickAdd,
}) => {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>(defaultPriority);
  const [category, setCategory] = useState<Category>(defaultCategory);
  const [dueDate, setDueDate] = useState<string>(defaultDueDate);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setPriority(defaultPriority);
  }, [defaultPriority]);

  useEffect(() => {
    setCategory(defaultCategory);
  }, [defaultCategory]);

  useEffect(() => {
    setDueDate(defaultDueDate);
  }, [defaultDueDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Please enter a task title before adding.');
      return;
    }
    if (trimmed.length > 160) {
      setError('Task title must be 160 characters or fewer.');
      return;
    }

    onQuickAdd({
      title: trimmed,
      priority,
      category,
      dueDate,
    });
    setTitle('');
    setPriority(defaultPriority);
    setCategory(defaultCategory);
    setDueDate(defaultDueDate);
    setError('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] p-3 sm:p-4 transition-colors"
    >
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="w-8 h-8 rounded-xl bg-[#EFEAF9] dark:bg-[#2E2543] flex items-center justify-center shrink-0 text-[#6D54B5] dark:text-[#B7A2F2]">
          <Plus className="w-4 h-4" />
        </div>

        <input
          type="text"
          value={title}
          onFocus={() => setExpanded(true)}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError('');
          }}
          placeholder={placeholder}
          aria-label="Quick add task title"
          className="flex-1 min-w-0 bg-transparent text-sm sm:text-[15px] text-[#26212E] dark:text-[#F4EFF8] placeholder-[#9489A1] dark:placeholder-[#7E738D] focus:outline-none"
        />

        <button
          type="submit"
          className="px-3.5 py-2 rounded-xl bg-[#6D54B5] hover:bg-[#5B449D] text-white dark:bg-[#B7A2F2] dark:hover:bg-[#C6B4F6] dark:text-[#15121B] text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Add Task
        </button>
      </div>

      {error && (
        <p className="mt-2 pl-10 text-xs text-[#C43E59] dark:text-[#F095A8]" role="alert">
          {error}
        </p>
      )}

      {expanded && (
        <div className="mt-3 pt-3 pl-0 sm:pl-11 border-t border-[#F0E9F3] dark:border-[#2B2437] flex flex-wrap items-center gap-2.5 text-xs">
          <label className="flex items-center gap-1.5 text-[#685E75] dark:text-[#B8AEC4] bg-[#F6F2F9] dark:bg-[#262033] px-2.5 py-1.5 rounded-lg">
            <Flag className="w-3.5 h-3.5 text-[#6D54B5] dark:text-[#B7A2F2]" />
            <span className="sr-only">Priority</span>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="bg-transparent text-[#26212E] dark:text-[#F4EFF8] focus:outline-none cursor-pointer"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p} className="bg-[#FFFDFB] dark:bg-[#1E1A26]">
                  {p} Priority
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-1.5 text-[#685E75] dark:text-[#B8AEC4] bg-[#F6F2F9] dark:bg-[#262033] px-2.5 py-1.5 rounded-lg">
            <Folder className="w-3.5 h-3.5 text-[#C8768E] dark:text-[#E592A8]" />
            <span className="sr-only">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="bg-transparent text-[#26212E] dark:text-[#F4EFF8] focus:outline-none cursor-pointer"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c} className="bg-[#FFFDFB] dark:bg-[#1E1A26]">
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-1.5 text-[#685E75] dark:text-[#B8AEC4] bg-[#F6F2F9] dark:bg-[#262033] px-2.5 py-1.5 rounded-lg">
            <Calendar className="w-3.5 h-3.5 text-[#6D54B5] dark:text-[#B7A2F2]" />
            <span className="sr-only">Due Date</span>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="bg-transparent font-mono-tabular text-[#26212E] dark:text-[#F4EFF8] focus:outline-none cursor-pointer"
            />
          </label>

          {!dueDate && (
            <button
              type="button"
              onClick={() => setDueDate(getTodayStr())}
              className="px-2.5 py-1.5 rounded-lg text-[#6D54B5] dark:text-[#B7A2F2] hover:bg-[#EFEAF9] dark:hover:bg-[#2E2543] font-medium transition-colors cursor-pointer"
            >
              Set Today
            </button>
          )}
        </div>
      )}
    </form>
  );
};
