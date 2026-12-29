import { useEffect, useState } from 'react';
import { BarChart3, Info } from 'lucide-react';
import { mlApi } from '../api';
import { useApp } from '../context/AppContext';
import type { GlobalImportance } from '../types';

export function ExplanationPage() {
  const { lastExplanation, setActiveSection } = useApp();
  const [globalImportance, setGlobalImportance] = useState<GlobalImportance[]>([]);
  const [configured, setConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    mlApi
      .getStatus()
      .then((res) => {
        setConfigured(Boolean(res.configured));
        if (res.global_importance) {
          setGlobalImportance(res.global_importance);
        }
      })
      .catch(() => setConfigured(false));
  }, []);

  const items = lastExplanation?.global_importance || globalImportance;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <BarChart3 className="h-6 w-6 text-sky-600" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Explainable AI (SHAP)
          </h1>
        </div>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          SHAP (SHapley Additive exPlanations) shows how each input feature contributed to the
          machine learning model&apos;s output. It explains <strong>model behavior</strong>, not
          medical causation.
        </p>

        {configured === false && !lastExplanation && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
            The ML model is not configured yet. Train the model with a documented dataset in{' '}
            <code>ml_service/</code> to view genuine SHAP explanations.
          </div>
        )}
      </div>

      {lastExplanation ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Individual Prediction Explanation (SHAP Waterfall)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {lastExplanation.plain_language_summary}
          </p>
          <p className="text-xs text-slate-500">Base value: {lastExplanation.base_value}</p>

          <div className="space-y-2.5 pt-2">
            {lastExplanation.contributions.map((c) => {
              const widthPct = Math.min(100, Math.abs(c.shap_value) * 200);
              const isPos = c.direction === 'positive';
              return (
                <div key={c.feature} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-700 dark:text-slate-200">{c.feature}</span>
                    <span className={isPos ? 'text-sky-700 dark:text-sky-300' : 'text-emerald-700 dark:text-emerald-300'}>
                      {c.shap_value >= 0 ? `+${c.shap_value}` : c.shap_value}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${isPos ? 'bg-sky-600' : 'bg-emerald-600'}`}
                      style={{ width: `${Math.max(4, widthPct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
            <Info className="h-5 w-5 text-sky-600 shrink-0" />
            <span>Complete a screening submission to view an individual SHAP explanation.</span>
          </div>
          <button
            type="button"
            onClick={() => setActiveSection('screening')}
            className="shrink-0 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
          >
            Go to Screening
          </button>
        </div>
      )}

      {items.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Global Feature Importance (Mean |SHAP|)
          </h2>
          <div className="space-y-2">
            {items.map((item) => (
              <div key={item.feature} className="flex items-center justify-between text-sm">
                <span className="text-slate-700 dark:text-slate-200">{item.feature}</span>
                <span className="font-mono text-xs text-slate-500">
                  {item.mean_abs_shap.toFixed(4)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
