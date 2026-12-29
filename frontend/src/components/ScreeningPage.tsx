import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { backendApi, mlApi } from '../api';
import { useApp } from '../context/AppContext';
import type { ScreeningInput } from '../types';

// Documented AQ-10 Adult Screening Items (Allison et al., 2012)
const AQ10_QUESTIONS = [
  { key: 'A1_Score', text: 'I often notice small sounds when others do not.' },
  { key: 'A2_Score', text: 'I usually concentrate more on the whole picture, rather than the small details.' },
  { key: 'A3_Score', text: 'I find it easy to do more than one thing at once.' },
  { key: 'A4_Score', text: 'If there is an interruption, I can switch back to what I was doing very quickly.' },
  { key: 'A5_Score', text: 'I find it easy to "read between the lines" when someone is talking to me.' },
  { key: 'A6_Score', text: 'I know how to tell if someone listening to me is getting bored.' },
  { key: 'A7_Score', text: 'When I am reading a story, I find it difficult to work out the characters’ intentions.' },
  { key: 'A8_Score', text: 'I like to collect information about categories of things (e.g., types of cars, birds, trains, plants).' },
  { key: 'A9_Score', text: 'I find it easy to work out what someone is thinking or feeling just by looking at their face.' },
  { key: 'A10_Score', text: 'I find it difficult to work out people’s intentions.' },
] as const;

const INITIAL_FORM: ScreeningInput = {
  A1_Score: 0,
  A2_Score: 0,
  A3_Score: 0,
  A4_Score: 0,
  A5_Score: 0,
  A6_Score: 0,
  A7_Score: 0,
  A8_Score: 0,
  A9_Score: 0,
  A10_Score: 0,
  age: 25,
  gender: 'f',
  jundice: 'no',
  austim: 'no',
  used_app_before: 'no',
};

export function ScreeningPage() {
  const { token, setLastPrediction, setLastExplanation, setActiveSection, lastPrediction } = useApp();
  const [consentGiven, setConsentGiven] = useState(false);
  const [storeHistoryConsent, setStoreHistoryConsent] = useState(false);
  const [step, setStep] = useState(0); // 0..9 = AQ10, 10 = demographics, 11 = review
  const [form, setForm] = useState<ScreeningInput>(INITIAL_FORM);
  const [answered, setAnswered] = useState<Record<string, boolean>>({});
  const [mlStatus, setMlStatus] = useState<{ configured: boolean; message?: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    mlApi
      .getStatus()
      .then((res) => setMlStatus(res))
      .catch(() => setMlStatus({ configured: false, message: 'ML service is unreachable.' }));
  }, []);

  const totalSteps = 12;
  const progressPct = Math.round(((step + 1) / totalSteps) * 100);

  const handleSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      const [pred, exp] = await Promise.all([mlApi.predict(form), mlApi.explain(form)]);
      setLastPrediction(pred);
      setLastExplanation(exp);

      if (token && storeHistoryConsent) {
        await backendApi.saveScreeningHistory(token, {
          consentStatus: true,
          modelVersion: pred.model_version,
          resultReference: {
            probabilityScore: pred.probability_score,
            aq10TotalScore: pred.aq10_total_score,
            screeningBand: pred.screening_band,
          },
        });
      }
    } catch (err: any) {
      setError(err.message || 'Unable to run screening prediction.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          ASD Screening Support (AQ-10 Adult)
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Based on the documented AQ-10 Adult screening questionnaire. Intended for adults (18+).
          This tool provides experimental ML-based screening support only and is{' '}
          <strong>not a medical diagnosis</strong>.
        </p>

        {mlStatus && !mlStatus.configured && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"
          >
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">ML Model Not Configured</p>
              <p className="mt-1">{mlStatus.message}</p>
            </div>
          </div>
        )}

        {!consentGiven ? (
          <div className="mt-6 space-y-4 rounded-xl border border-sky-100 bg-sky-50/60 p-5 dark:border-sky-900/40 dark:bg-sky-950/20">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-sky-600 shrink-0 mt-0.5" />
              <div className="text-sm text-slate-700 dark:text-slate-200 space-y-2">
                <p className="font-semibold">Informed Consent &amp; Limitations</p>
                <p>
                  By continuing, you acknowledge that this questionnaire is an experimental
                  screening-support tool, does not diagnose autism, and does not replace a
                  qualified healthcare professional.
                </p>
              </div>
            </div>
            <label className="flex items-center gap-3 text-sm font-medium text-slate-800 dark:text-slate-100 cursor-pointer">
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
              I understand the limitations and consent to proceed.
            </label>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {/* Progress */}
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                <span>
                  Step {step + 1} of {totalSteps}
                </span>
                <span>{progressPct}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-sky-600 transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {step < 10 && (
              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
                  Question {step + 1} of 10
                </p>
                <h2 className="text-lg font-medium text-slate-900 dark:text-white">
                  {AQ10_QUESTIONS[step].text}
                </h2>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  {[
                    { label: 'Agree / Yes (1)', value: 1 as const },
                    { label: 'Disagree / No (0)', value: 0 as const },
                  ].map((opt) => {
                    const key = AQ10_QUESTIONS[step].key;
                    const selected = Boolean(answered[key]) && form[key] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setForm({ ...form, [key]: opt.value });
                          setAnswered((prev) => ({ ...prev, [key]: true }));
                          setStep((s) => Math.min(totalSteps - 1, s + 1));
                        }}
                        className={`rounded-xl border-2 p-4 text-left text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                          selected
                            ? 'border-sky-600 bg-sky-50 text-sky-900 shadow-sm dark:bg-sky-900/40 dark:text-sky-100'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300 hover:bg-sky-50/40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 10 && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Additional Context
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm">
                    <span className="font-medium text-slate-700 dark:text-slate-200">Age (1–25 months)</span>
                    <input
                      type="number"
                      min={1}
                      max={25}
                      value={form.age}
                      onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="font-medium text-slate-700 dark:text-slate-200">Gender</span>
                    <select
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value as 'm' | 'f' })}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="f">Female</option>
                      <option value="m">Male</option>
                    </select>
                  </label>
                  <label className="block text-sm">
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      Born with jaundice?
                    </span>
                    <select
                      value={form.jundice}
                      onChange={(e) => setForm({ ...form, jundice: e.target.value as 'yes' | 'no' })}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="no">No</option>
                      <option value="yes">Yes</option>
                    </select>
                  </label>
                  <label className="block text-sm">
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      Immediate family member with ASD?
                    </span>
                    <select
                      value={form.austim}
                      onChange={(e) => setForm({ ...form, austim: e.target.value as 'yes' | 'no' })}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="no">No</option>
                      <option value="yes">Yes</option>
                    </select>
                  </label>
                </div>
              </div>
            )}

            {step === 11 && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Review Your Responses
                </h2>
                <div className="rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-800 space-y-1">
                  <p>
                    <strong>AQ-10 Total Score:</strong>{' '}
                    {AQ10_QUESTIONS.reduce((acc, q) => acc + form[q.key], 0)} / 10
                  </p>
                  <p>
                    <strong>Age:</strong> {form.age} months | <strong>Gender:</strong>{' '}
                    {form.gender === 'f' ? 'Female' : 'Male'}
                  </p>
                </div>

                {token && (
                  <label className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={storeHistoryConsent}
                      onChange={(e) => setStoreHistoryConsent(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-sky-600"
                    />
                    I explicitly consent to saving this screening summary to my account history.
                  </label>
                )}
              </div>
            )}

            {error && (
              <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
                {error}
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium disabled:opacity-40 dark:border-slate-700"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>

              {step === 10 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(totalSteps - 1, s + 1))}
                  className="inline-flex items-center gap-1 rounded-xl bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-700"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              )}
              {step === totalSteps - 1 && (
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {loading ? 'Analyzing...' : 'Submit for Screening Support'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {lastPrediction && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm dark:border-emerald-900/50 dark:bg-slate-900 space-y-4">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-5 w-5" />
            <h2 className="text-lg font-semibold">Screening Support Output</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-3 text-sm">
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <p className="text-slate-500">Model Probability</p>
              <p className="text-xl font-bold">{(lastPrediction.probability_score * 100).toFixed(1)}%</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <p className="text-slate-500">AQ-10 Score</p>
              <p className="text-xl font-bold">{lastPrediction.aq10_total_score} / 10</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <p className="text-slate-500">Model</p>
              <p className="text-sm font-semibold">{lastPrediction.model_name}</p>
            </div>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">{lastPrediction.disclaimer}</p>
          <button
            type="button"
            onClick={() => setActiveSection('explanation')}
            className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
          >
            View SHAP AI Explanation
          </button>
        </div>
      )}
    </div>
  );
}
