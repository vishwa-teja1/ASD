export function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          About the Project
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          The <strong>ASD Detection &amp; Assistance System</strong> combines a React + TypeScript
          frontend, an Express.js REST API, a PostgreSQL/Supabase-compatible database, and a Python
          FastAPI machine learning service with SHAP explainability.
        </p>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Ethical Boundaries &amp; Limitations
        </h2>
        <ul className="list-disc pl-5 text-sm text-slate-600 dark:text-slate-300 space-y-1.5">
          <li>Experimental screening-support tool only; never diagnoses autism.</li>
          <li>Never stores screening history without explicit user consent.</li>
          <li>SHAP values explain model behavior, not medical causation.</li>
          <li>Daily assistance tools operate independently of screening.</li>
        </ul>
      </div>
    </div>
  );
}
