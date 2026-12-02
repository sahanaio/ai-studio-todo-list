import React from 'react';
import { ArrowUpDown, Search, RotateCcw } from 'lucide-react';
import { CATEGORIES, PRIORITIES } from '../constants/quotes';
import {
  Category,
  DueDateFilter,
  FilterState,
  Priority,
  SortOption,
  StatusFilter,
} from '../types/todo';

interface TaskFiltersBarProps {
  filters: FilterState;
  onChangeFilters: (next: Partial<FilterState>) => void;
  onResetFilters: () => void;
  hideStatusFilter?: boolean;
  hideCategoryFilter?: boolean;
  hideDueDateFilter?: boolean;
}

export const TaskFiltersBar: React.FC<TaskFiltersBarProps> = ({
  filters,
  onChangeFilters,
  onResetFilters,
  hideStatusFilter = false,
  hideCategoryFilter = false,
  hideDueDateFilter = false,
}) => {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.priority !== 'all' ||
    (!hideCategoryFilter && filters.category !== 'all') ||
    (!hideStatusFilter && filters.status !== 'all') ||
    (!hideDueDateFilter && filters.dueDate !== 'all');

  return (
    <div className="rounded-2xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] p-3 sm:p-4 space-y-3">
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search input */}
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-[#8A7F96] dark:text-[#8F849E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => onChangeFilters({ search: e.target.value })}
            placeholder="Search tasks by title, description, or #tag..."
            aria-label="Search tasks"
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FAF7F4] dark:bg-[#15121B] text-sm text-[#26212E] dark:text-[#F4EFF8] placeholder-[#9489A1] dark:placeholder-[#7E738D] focus:outline-none focus:border-[#6D54B5] dark:focus:border-[#B7A2F2] transition-colors"
          />
        </div>

        {/* Sort selector */}
        <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FAF7F4] dark:bg-[#15121B] text-xs sm:text-sm text-[#5C5368] dark:text-[#B8AEC4] shrink-0">
          <ArrowUpDown className="w-3.5 h-3.5 text-[#6D54B5] dark:text-[#B7A2F2] shrink-0" />
          <span className="whitespace-nowrap">Sort:</span>
          <select
            value={filters.sortBy}
            onChange={(e) => onChangeFilters({ sortBy: e.target.value as SortOption })}
            aria-label="Sort tasks"
            className="bg-transparent font-medium text-[#26212E] dark:text-[#F4EFF8] focus:outline-none cursor-pointer"
          >
            <option value="custom" className="bg-[#FFFDFB] dark:bg-[#1E1A26]">
              Manual Order
            </option>
            <option value="newest" className="bg-[#FFFDFB] dark:bg-[#1E1A26]">
              Newest First
            </option>
            <option value="oldest" className="bg-[#FFFDFB] dark:bg-[#1E1A26]">
              Oldest First
            </option>
            <option value="priority" className="bg-[#FFFDFB] dark:bg-[#1E1A26]">
              Priority (High–Low)
            </option>
            <option value="due-date" className="bg-[#FFFDFB] dark:bg-[#1E1A26]">
              Due Date (Soonest)
            </option>
          </select>
        </label>
      </div>

      {/* Filter selects */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <select
          value={filters.priority}
          onChange={(e) => onChangeFilters({ priority: e.target.value as Priority | 'all' })}
          aria-label="Filter by priority"
          className="px-3 py-1.5 rounded-lg border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FAF7F4] dark:bg-[#15121B] text-[#26212E] dark:text-[#F4EFF8] focus:outline-none focus:border-[#6D54B5] cursor-pointer"
        >
          <option value="all">All Priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p} Priority
            </option>
          ))}
        </select>

        {!hideCategoryFilter && (
          <select
            value={filters.category}
            onChange={(e) => onChangeFilters({ category: e.target.value as Category | 'all' })}
            aria-label="Filter by category"
            className="px-3 py-1.5 rounded-lg border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FAF7F4] dark:bg-[#15121B] text-[#26212E] dark:text-[#F4EFF8] focus:outline-none focus:border-[#6D54B5] cursor-pointer"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}

        {!hideStatusFilter && (
          <select
            value={filters.status}
            onChange={(e) => onChangeFilters({ status: e.target.value as StatusFilter })}
            aria-label="Filter by status"
            className="px-3 py-1.5 rounded-lg border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FAF7F4] dark:bg-[#15121B] text-[#26212E] dark:text-[#F4EFF8] focus:outline-none focus:border-[#6D54B5] cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="overdue">Overdue</option>
          </select>
        )}

        {!hideDueDateFilter && (
          <select
            value={filters.dueDate}
            onChange={(e) => onChangeFilters({ dueDate: e.target.value as DueDateFilter })}
            aria-label="Filter by due date"
            className="px-3 py-1.5 rounded-lg border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FAF7F4] dark:bg-[#15121B] text-[#26212E] dark:text-[#F4EFF8] focus:outline-none focus:border-[#6D54B5] cursor-pointer"
          >
            <option value="all">Any Due Date</option>
            <option value="today">Due Today</option>
            <option value="upcoming">Upcoming</option>
            <option value="overdue">Overdue</option>
            <option value="no-date">No Due Date</option>
          </select>
        )}

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[#6D54B5] dark:text-[#B7A2F2] hover:bg-[#EFEAF9] dark:hover:bg-[#2E2543] font-medium transition-colors cursor-pointer ml-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );
};
