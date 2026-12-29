import { ArrowRight, Brain, CalendarCheck, ShieldAlert, Accessibility, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function HomePage() {
  const { setActiveSection } = useApp();

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-sky-50 via-white to-emerald-50 p-8 sm:p-12 border border-sky-100 shadow-sm dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 dark:border-slate-800">
        <div className="max-w-3xl space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-3.5 py-1 text-xs font-semibold text-sky-800 dark:bg-sky-900/50 dark:text-sky-200">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            ASD Detection &amp; Assistance System
          </span>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
            Understand Patterns. Discover Support. Make Everyday Life Easier.
          </h1>

          <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            An AI-powered screening-support and assistance platform designed to make information more
            understandable and everyday support more accessible.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <button
              type="button"
              onClick={() => setActiveSection('screening')}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2"
            >
              Start Screening
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('assistance')}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-600 bg-white px-6 py-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:bg-slate-800 dark:text-emerald-300 dark:border-emerald-500"
            >
              Explore Assistance
            </button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section aria-labelledby="how-it-works-heading" className="space-y-6">
        <h2 id="how-it-works-heading" className="text-2xl font-bold text-slate-900 dark:text-white">
          How It Works
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300">
              <Brain className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="font-semibold text-slate-900 dark:text-white">1. Structured Screening Support</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Complete the documented AQ-10 Adult screening questionnaire with clear guidance,
              informed consent, and review before submission.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="font-semibold text-slate-900 dark:text-white">2. Explainable AI (SHAP)</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              View transparent SHAP feature contributions showing how each input influenced the
              machine learning model&apos;s output—without claiming medical causation.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
              <CalendarCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="font-semibold text-slate-900 dark:text-white">3. Daily Routine Assistance</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Use the independent visual schedule, step-by-step task breakdown, and accessibility
              preferences to support everyday routines.
            </p>
          </div>
        </div>
      </section>

      {/* Accessibility & Medical Disclaimer */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <Accessibility className="h-6 w-6 text-sky-600" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Accessibility-First Design
            </h2>
          </div>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Built with keyboard navigation, screen-reader-friendly labels, adjustable text sizes,
            light/dark/high-contrast themes, and reduced-motion support to keep the interface calm
            and predictable.
          </p>
        </div>

        <div
          role="note"
          aria-label="Medical Disclaimer"
          className="rounded-2xl border border-amber-200 bg-amber-50 p-6 dark:border-amber-900/60 dark:bg-amber-950/30"
        >
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-6 w-6 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-amber-900 dark:text-amber-200">
              Important Medical Disclaimer
            </h2>
          </div>
          <p className="mt-3 text-sm text-amber-800 dark:text-amber-200/90 leading-relaxed">
            This application is an experimental screening-support and assistance tool,{' '}
            <strong>NOT a medical diagnostic system</strong>. It does not diagnose autism or
            replace qualified healthcare professionals.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 pt-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
        ASD Detection &amp; Assistance System &bull; Open-Source Academic &amp; Healthcare-Support
        Project
      </footer>
    </div>
  );
}
