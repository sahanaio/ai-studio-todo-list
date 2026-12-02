import React, { useEffect, useRef, useState } from 'react';
import { Download, Moon, RotateCcw, Sun, Trash2, Upload } from 'lucide-react';
import { CATEGORIES, PRIORITIES } from '../constants/quotes';
import { AppSettings, Category, Priority, Task } from '../types/todo';
import { normalizeTaskList } from '../utils/storage';

interface SettingsViewProps {
  settings: AppSettings;
  tasksCount: number;
  completedCount: number;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onClearCompleted: () => void;
  onClearAllTasks: () => void;
  onLoadStarterTasks: () => void;
  onImportTasks: (tasks: Task[]) => void;
  tasks: Task[];
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  tasksCount,
  completedCount,
  onUpdateSettings,
  onClearCompleted,
  onClearAllTasks,
  onLoadStarterTasks,
  onImportTasks,
  tasks,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState('');
  const [goalInput, setGoalInput] = useState(String(settings.dailyGoal));

  useEffect(() => {
    setGoalInput(String(settings.dailyGoal));
  }, [settings.dailyGoal]);

  const handleExport = () => {
    const payload = JSON.stringify(tasks, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vellum-tasks-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) {
          setImportError('Invalid backup file: expected a JSON array of tasks.');
          return;
        }
        const normalized = normalizeTaskList(parsed);
        if (parsed.length > 0 && normalized.length === 0) {
          setImportError('No valid tasks were found in the imported file.');
          return;
        }
        onImportTasks(normalized);
      } catch {
        setImportError('Could not parse JSON file. Please check the file format.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleToggleBrowserNotifications = async () => {
    if (settings.browserNotificationsEnabled) {
      onUpdateSettings({ browserNotificationsEnabled: false });
      return;
    }
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        onUpdateSettings({ browserNotificationsEnabled: true });
      } else if (Notification.permission !== 'denied') {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          onUpdateSettings({ browserNotificationsEnabled: true });
        }
      }
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#26212E] dark:text-[#F4EFF8]">
          Settings
        </h2>
        <p className="text-sm text-[#685E75] dark:text-[#B8AEC4] mt-0.5">
          Personalize your workspace, theme, deadline reminders, and data backups.
        </p>
      </div>

      {/* Personalization & Appearance */}
      <section className="rounded-2xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] p-6 space-y-5">
        <h3 className="font-display text-base font-semibold text-[#26212E] dark:text-[#F4EFF8]">
          Personalization & Theme
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="settings-name"
              className="block text-xs font-medium text-[#5C5368] dark:text-[#B8AEC4] mb-1.5"
            >
              Your Name (for greeting)
            </label>
            <input
              id="settings-name"
              type="text"
              value={settings.userName}
              onChange={(e) => onUpdateSettings({ userName: e.target.value })}
              placeholder="e.g., Elena"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FAF7F4] dark:bg-[#15121B] text-sm text-[#26212E] dark:text-[#F4EFF8] focus:outline-none focus:border-[#6D54B5]"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[#5C5368] dark:text-[#B8AEC4] mb-1.5">
              Color Theme
            </span>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F4EFF8] dark:bg-[#15121B] border border-[#E9E1EC] dark:border-[#322B3E]">
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'light' })}
                className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  settings.theme === 'light'
                    ? 'bg-[#FFFDFB] text-[#26212E] shadow-xs'
                    : 'text-[#685E75] dark:text-[#B8AEC4]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'dark' })}
                className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  settings.theme === 'dark'
                    ? 'bg-[#2A2338] text-[#F4EFF8] shadow-xs'
                    : 'text-[#685E75] dark:text-[#B8AEC4]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Dark</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Productivity & Defaults */}
      <section className="rounded-2xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] p-6 space-y-5">
        <h3 className="font-display text-base font-semibold text-[#26212E] dark:text-[#F4EFF8]">
          Productivity & Task Defaults
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="settings-goal"
              className="block text-xs font-medium text-[#5C5368] dark:text-[#B8AEC4] mb-1.5"
            >
              Daily Task Goal
            </label>
            <input
              id="settings-goal"
              type="number"
              min={1}
              max={50}
              value={goalInput}
              onChange={(e) => {
                setGoalInput(e.target.value);
                const parsed = Number(e.target.value);
                if (e.target.value !== '' && Number.isFinite(parsed) && parsed >= 1 && parsed <= 50) {
                  onUpdateSettings({ dailyGoal: Math.round(parsed) });
                }
              }}
              onBlur={() => {
                const parsed = Number(goalInput);
                const clamped = Math.max(1, Math.min(50, Math.round(parsed) || 1));
                setGoalInput(String(clamped));
                onUpdateSettings({ dailyGoal: clamped });
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FAF7F4] dark:bg-[#15121B] text-sm font-mono-tabular text-[#26212E] dark:text-[#F4EFF8] focus:outline-none focus:border-[#6D54B5]"
            />
          </div>

          <div>
            <label
              htmlFor="settings-priority"
              className="block text-xs font-medium text-[#5C5368] dark:text-[#B8AEC4] mb-1.5"
            >
              Default Priority
            </label>
            <select
              id="settings-priority"
              value={settings.defaultPriority}
              onChange={(e) =>
                onUpdateSettings({ defaultPriority: e.target.value as Priority })
              }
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
              htmlFor="settings-category"
              className="block text-xs font-medium text-[#5C5368] dark:text-[#B8AEC4] mb-1.5"
            >
              Default Category
            </label>
            <select
              id="settings-category"
              value={settings.defaultCategory}
              onChange={(e) =>
                onUpdateSettings({ defaultCategory: e.target.value as Category })
              }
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#F0E9F3] dark:border-[#2C2438]">
          <div>
            <label
              htmlFor="settings-lead-hours"
              className="block text-xs font-medium text-[#5C5368] dark:text-[#B8AEC4] mb-1.5"
            >
              Upcoming Deadline Window
            </label>
            <select
              id="settings-lead-hours"
              value={settings.deadlineLeadHours}
              onChange={(e) =>
                onUpdateSettings({ deadlineLeadHours: Number(e.target.value) })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FAF7F4] dark:bg-[#15121B] text-sm text-[#26212E] dark:text-[#F4EFF8] focus:outline-none focus:border-[#6D54B5] cursor-pointer"
            >
              <option value={6}>Within 6 hours</option>
              <option value={12}>Within 12 hours</option>
              <option value={24}>Within 24 hours</option>
              <option value={48}>Within 48 hours</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="settings-quote-rotate"
              className="block text-xs font-medium text-[#5C5368] dark:text-[#B8AEC4] mb-1.5"
            >
              Quote Rotation Interval
            </label>
            <select
              id="settings-quote-rotate"
              value={settings.quoteAutoRotateSeconds}
              onChange={(e) =>
                onUpdateSettings({ quoteAutoRotateSeconds: Number(e.target.value) })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FAF7F4] dark:bg-[#15121B] text-sm text-[#26212E] dark:text-[#F4EFF8] focus:outline-none focus:border-[#6D54B5] cursor-pointer"
            >
              <option value={15}>Every 15 seconds</option>
              <option value={25}>Every 25 seconds</option>
              <option value={60}>Every 60 seconds</option>
              <option value={0}>Manual only</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <label className="inline-flex items-center gap-2.5 text-sm text-[#26212E] dark:text-[#F4EFF8] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.deadlineAlertsEnabled}
              onChange={(e) =>
                onUpdateSettings({ deadlineAlertsEnabled: e.target.checked })
              }
              className="w-4 h-4 accent-[#6D54B5] rounded cursor-pointer"
            />
            <span>Show dashboard deadline reminders</span>
          </label>

          {'Notification' in window && (
            <button
              type="button"
              onClick={handleToggleBrowserNotifications}
              className="self-start sm:self-auto px-3 py-1.5 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] text-xs font-medium text-[#5C5368] dark:text-[#B8AEC4] hover:bg-[#F4EFF8] dark:hover:bg-[#282136] transition-colors cursor-pointer"
            >
              {settings.browserNotificationsEnabled
                ? 'Disable Desktop Alerts'
                : 'Enable Desktop Alerts'}
            </button>
          )}
        </div>
      </section>

      {/* Data Management */}
      <section className="rounded-2xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26] p-6 space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-[#26212E] dark:text-[#F4EFF8]">
            Data & Backups
          </h3>
          <p className="text-xs text-[#685E75] dark:text-[#B8AEC4] mt-0.5 font-mono-tabular">
            Currently storing {tasksCount} total {tasksCount === 1 ? 'task' : 'tasks'} locally in your browser.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] text-xs font-medium text-[#26212E] dark:text-[#F4EFF8] hover:bg-[#F4EFF8] dark:hover:bg-[#282136] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] text-xs font-medium text-[#26212E] dark:text-[#F4EFF8] hover:bg-[#F4EFF8] dark:hover:bg-[#282136] transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={onLoadStarterTasks}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E9E1EC] dark:border-[#322B3E] text-xs font-medium text-[#6D54B5] dark:text-[#B7A2F2] hover:bg-[#F4EFF8] dark:hover:bg-[#282136] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Load Sample Tasks</span>
          </button>

          {completedCount > 0 && (
            <button
              type="button"
              onClick={onClearCompleted}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#EAD4DB] dark:border-[#513440] text-xs font-medium text-[#C43E59] dark:text-[#F095A8] hover:bg-[#F9ECEF] dark:hover:bg-[#34222B] transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Completed ({completedCount})</span>
            </button>
          )}

          {tasksCount > 0 && (
            <button
              type="button"
              onClick={onClearAllTasks}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#EAD4DB] dark:border-[#513440] text-xs font-medium text-[#C43E59] dark:text-[#F095A8] hover:bg-[#F9ECEF] dark:hover:bg-[#34222B] transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete All Tasks</span>
            </button>
          )}
        </div>

        {importError && (
          <p className="text-xs text-[#C43E59] dark:text-[#F095A8]" role="alert">
            {importError}
          </p>
        )}
      </section>
    </div>
  );
};
