import React from 'react';
import {
  LayoutDashboard,
  ListTodo,
  Sun,
  CalendarClock,
  CheckCircle2,
  Star,
  FolderKanban,
  CalendarDays,
  Settings,
  X,
} from 'lucide-react';
import { NavSection } from '../types/todo';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  counts: {
    allPending: number;
    today: number;
    upcoming: number;
    completed: number;
    important: number;
  };
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItemConfig {
  id: NavSection;
  label: string;
  icon: React.FC<{ className?: string }>;
  count?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  counts,
  mobileOpen,
  onCloseMobile,
}) => {
  const mainItems: NavItemConfig[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'my-tasks', label: 'My Tasks', icon: ListTodo, count: counts.allPending },
    { id: 'today', label: 'Today', icon: Sun, count: counts.today },
    { id: 'upcoming', label: 'Upcoming', icon: CalendarClock, count: counts.upcoming },
    { id: 'completed', label: 'Completed', icon: CheckCircle2, count: counts.completed },
    { id: 'important', label: 'Important', icon: Star, count: counts.important },
  ];

  const organizeItems: NavItemConfig[] = [
    { id: 'categories', label: 'Categories', icon: FolderKanban },
    { id: 'calendar', label: 'Calendar', icon: CalendarDays },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderNavButton = (item: NavItemConfig) => {
    const Icon = item.icon;
    const isActive = activeSection === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          onSelectSection(item.id);
          onCloseMobile();
        }}
        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
          isActive
            ? 'bg-[#EFEAF9] text-[#4D388C] dark:bg-[#2E2543] dark:text-[#DFD4FA]'
            : 'text-[#5C5368] hover:bg-[#F4EFF8]/70 hover:text-[#26212E] dark:text-[#B8AEC4] dark:hover:bg-[#252030] dark:hover:text-[#F4EFF8]'
        }`}
      >
        <span className="flex items-center gap-3 min-w-0">
          <Icon
            className={`w-4 h-4 shrink-0 ${
              isActive
                ? 'text-[#6D54B5] dark:text-[#B7A2F2]'
                : 'text-[#8A7F96] dark:text-[#8F849E]'
            }`}
          />
          <span className="truncate whitespace-nowrap">{item.label}</span>
        </span>
        {typeof item.count === 'number' && (
          <span
            className={`font-mono-tabular text-xs ml-2 shrink-0 ${
              isActive
                ? 'text-[#6D54B5] dark:text-[#B7A2F2] font-semibold'
                : 'text-[#8A7F96] dark:text-[#8F849E]'
            }`}
          >
            {item.count}
          </span>
        )}
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#FFFDFB] dark:bg-[#1B1723] border-r border-[#E9E1EC] dark:border-[#322B3E] px-4 py-5">
      <div className="flex items-center justify-between px-2 mb-7">
        <button
          type="button"
          onClick={() => {
            onSelectSection('dashboard');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#6D54B5] to-[#C8768E] flex items-center justify-center text-white font-display font-bold text-base shadow-xs">
            V
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-[#26212E] dark:text-[#F4EFF8] whitespace-nowrap">
            Vellum
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 rounded-lg text-[#685E75] hover:bg-[#F4EFF8] dark:text-[#B8AEC4] dark:hover:bg-[#252030] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Primary navigation" className="flex-1 space-y-6 overflow-y-auto">
        <div className="space-y-1">
          <p className="px-3.5 pb-1.5 text-xs font-medium text-[#8A7F96] dark:text-[#8F849E]">
            Workspace
          </p>
          {mainItems.map(renderNavButton)}
        </div>

        <div className="pt-4 border-t border-[#E9E1EC] dark:border-[#322B3E] space-y-1">
          <p className="px-3.5 pb-1.5 text-xs font-medium text-[#8A7F96] dark:text-[#8F849E]">
            Organize
          </p>
          {organizeItems.map(renderNavButton)}
        </div>
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1B1624]/40 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
