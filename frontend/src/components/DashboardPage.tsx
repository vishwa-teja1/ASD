import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, ListChecks, ShieldCheck } from 'lucide-react';
import { backendApi } from '../api';
import { useApp } from '../context/AppContext';
import type { ScreeningRecord } from '../types';

export function DashboardPage() {
  const { token, routines, tasks, preferences } = useApp();
  const [history, setHistory] = useState<ScreeningRecord[]>([]);

  useEffect(() => {
    if (!token) return;
    backendApi.getScreeningHistory(token).then(setHistory).catch(() => {});
  }, [token]);

  const completedRoutines = routines.filter((r) => r.completionStatus).length;
  const upcomingRoutines = routines.filter((r) => !r.completionStatus);
  const completedTasks = tasks.filter((t) => t.completionStatus).length;
  const routinePct = routines.length ? Math.round((completedRoutines / routines.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Progress Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Overview of your daily routines, task steps, and saved preferences. Routine completion is
          for personal organization only and is not a clinical measure.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-sky-600 text-sm font-medium">
            <Clock className="h-4 w-4" /> Daily Routines
          </div>
          <p className="mt-2 text-2xl font-bold">
            {completedRoutines} / {routines.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">{routinePct}% completed</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-emerald-600 text-sm font-medium">
            <ListChecks className="h-4 w-4" /> Completed Tasks
          </div>
          <p className="mt-2 text-2xl font-bold">
            {completedTasks} / {tasks.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">Step-by-step progress</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-indigo-600 text-sm font-medium">
            <CheckCircle2 className="h-4 w-4" /> Saved Preferences
          </div>
          <p className="mt-2 text-sm font-semibold capitalize">
            {preferences.theme} theme &bull; {preferences.textSize} text
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Reduced motion: {preferences.accessibilitySettings.reducedMotion ? 'On' : 'Off'}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Upcoming Activities
          </h2>
          {upcomingRoutines.length === 0 ? (
            <p className="text-sm text-slate-500">All scheduled activities are completed.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {upcomingRoutines.map((r) => (
                <li key={r.id} className="flex justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800">
                  <span>{r.title}</span>
                  <span className="font-mono text-xs text-sky-600">{r.scheduledTime}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Consented Screening History
            </h2>
          </div>
          {!token ? (
            <p className="text-sm text-slate-500">
              Sign in to view screening history saved with your explicit consent.
            </p>
          ) : history.length === 0 ? (
            <p className="text-sm text-slate-500">No consented screening records saved.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {history.map((rec) => (
                <li key={rec.id} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <div className="flex justify-between font-medium">
                    <span>AQ-10: {rec.resultReference.aq10TotalScore}/10</span>
                    <span>{(rec.resultReference.probabilityScore * 100).toFixed(1)}%</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {new Date(rec.screeningDate).toLocaleDateString()} &bull; Model v{rec.modelVersion}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
