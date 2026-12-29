import React, { useState } from 'react';
import { Calendar, CheckCircle2, Circle, Plus, Trash2, Sliders } from 'lucide-react';
import { backendApi } from '../api';
import { useApp } from '../context/AppContext';
import type { TextSize, ThemeMode } from '../types';

export function DailyAssistancePage() {
  const { token, routines, setRoutines, tasks, setTasks, preferences, updatePreferences } = useApp();
  const [title, setTitle] = useState('');
  const [scheduledTime, setScheduledTime] = useState('09:00');
  const [description, setDescription] = useState('');
  const [taskName, setTaskName] = useState('');
  const [selectedRoutineId, setSelectedRoutineId] = useState<string>('');

  const addRoutine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (token) {
      const created = await backendApi.createRoutine(token, {
        title: title.trim(),
        scheduledTime,
        description: description.trim(),
      });
      setRoutines((prev) => [...prev, created]);
    } else {
      setRoutines((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          title: title.trim(),
          description: description.trim(),
          scheduledTime,
          icon: 'calendar',
          completionStatus: false,
        },
      ]);
    }
    setTitle('');
    setDescription('');
  };

  const toggleRoutine = async (id: string, current: boolean) => {
    setRoutines((prev) =>
      prev.map((r) => (r.id === id ? { ...r, completionStatus: !current } : r))
    );
    if (token) {
      await backendApi.updateRoutine(token, id, { completionStatus: !current }).catch(() => {});
    }
  };

  const removeRoutine = async (id: string) => {
    setRoutines((prev) => prev.filter((r) => r.id !== id));
    if (token) {
      await backendApi.deleteRoutine(token, id).catch(() => {});
    }
  };

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskName.trim()) return;
    const routineId = selectedRoutineId || null;
    if (token) {
      const created = await backendApi.createTask(token, {
        taskName: taskName.trim(),
        routineId,
      });
      setTasks((prev) => [...prev, created]);
    } else {
      setTasks((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          routineId,
          taskName: taskName.trim(),
          completionStatus: false,
        },
      ]);
    }
    setTaskName('');
  };

  const toggleTask = async (id: string, current: boolean) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completionStatus: !current } : t))
    );
    if (token) {
      await backendApi.updateTask(token, id, { completionStatus: !current }).catch(() => {});
    }
  };

  const removeTask = async (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (token) {
      await backendApi.deleteTask(token, id).catch(() => {});
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Daily Assistance</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Plan daily routines, break tasks into manageable steps, and customize your interface.
          Works independently of the screening module.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Daily Routine Planner & Visual Schedule */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-sky-600" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Daily Routine &amp; Visual Schedule
            </h2>
          </div>

          <form onSubmit={addRoutine} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Activity title (e.g., Morning walk)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                required
              />
              <input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                aria-label="Scheduled time"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                required
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Optional note"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
          </form>

          <ul className="space-y-2.5">
            {routines.length === 0 && (
              <li className="text-sm text-slate-500">No routines added yet.</li>
            )}
            {routines.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800"
              >
                <button
                  type="button"
                  onClick={() => toggleRoutine(r.id, r.completionStatus)}
                  className="flex items-center gap-3 text-left flex-1"
                >
                  {r.completionStatus ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-400 shrink-0" />
                  )}
                  <div>
                    <p
                      className={`text-sm font-medium ${
                        r.completionStatus ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      <span className="font-mono text-xs text-sky-600 mr-2">{r.scheduledTime}</span>
                      {r.title}
                    </p>
                    {r.description && <p className="text-xs text-slate-500">{r.description}</p>}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => removeRoutine(r.id)}
                  aria-label={`Delete ${r.title}`}
                  className="text-slate-400 hover:text-red-600 p-1"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Task Breakdown & Personal Preferences */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Task Step Breakdown
            </h2>
            <form onSubmit={addTask} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                placeholder="Small step (e.g., Pack water bottle)"
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                required
              />
              {routines.length > 0 && (
                <select
                  value={selectedRoutineId}
                  onChange={(e) => setSelectedRoutineId(e.target.value)}
                  aria-label="Link to routine"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="">Standalone</option>
                  {routines.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
                </select>
              )}
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Add Step
              </button>
            </form>

            <ul className="space-y-2">
              {tasks.length === 0 && (
                <li className="text-sm text-slate-500">No task steps added yet.</li>
              )}
              {tasks.map((t) => (
                <li
                  key={t.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-800"
                >
                  <button
                    type="button"
                    onClick={() => toggleTask(t.id, t.completionStatus)}
                    className="flex items-center gap-2.5 text-left flex-1"
                  >
                    {t.completionStatus ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Circle className="h-4 w-4 text-slate-400 shrink-0" />
                    )}
                    <span
                      className={`text-sm ${
                        t.completionStatus ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      {t.taskName}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeTask(t.id)}
                    aria-label={`Delete ${t.taskName}`}
                    className="text-slate-400 hover:text-red-600 p-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div className="flex items-center gap-2">
              <Sliders className="h-5 w-5 text-sky-600" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Accessibility &amp; Personal Preferences
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 text-sm">
              <label className="block">
                <span className="font-medium text-slate-700 dark:text-slate-200">Text Size</span>
                <select
                  value={preferences.textSize}
                  onChange={(e) => updatePreferences({ textSize: e.target.value as TextSize })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="small">Small</option>
                  <option value="medium">Medium (Default)</option>
                  <option value="large">Large</option>
                  <option value="x-large">Extra Large</option>
                </select>
              </label>

              <label className="block">
                <span className="font-medium text-slate-700 dark:text-slate-200">Theme</span>
                <select
                  value={preferences.theme}
                  onChange={(e) => updatePreferences({ theme: e.target.value as ThemeMode })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="high-contrast">High Contrast</option>
                </select>
              </label>
            </div>

            <label className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={preferences.accessibilitySettings.reducedMotion}
                onChange={(e) =>
                  updatePreferences({
                    accessibilitySettings: {
                      ...preferences.accessibilitySettings,
                      reducedMotion: e.target.checked,
                    },
                  })
                }
                className="h-4 w-4 rounded border-slate-300 text-sky-600"
              />
              Enable Reduced Motion
            </label>
          </section>
        </div>
      </div>
    </div>
  );
}
