import { useState } from 'react';
import { backendApi } from '../api';
import { useApp } from '../context/AppContext';

export function ProfilePage() {
  const { user, token, logout } = useApp();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  if (!user || !token) return null;

  const handleClearHistory = async () => {
    await backendApi.deleteAllScreeningHistory(token);
    setStatusMsg('All saved screening history has been deleted.');
  };

  const handleDeleteAccount = async () => {
    await backendApi.deleteAccount(token);
    logout();
  };

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">User Profile</h1>
      <div className="space-y-1 text-sm">
        <p>
          <strong>Email:</strong> {user.email}
        </p>
        {user.fullName && (
          <p>
            <strong>Name:</strong> {user.fullName}
          </p>
        )}
      </div>

      {statusMsg && (
        <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
          {statusMsg}
        </div>
      )}

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="button"
          onClick={logout}
          className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium dark:border-slate-700"
        >
          Sign Out
        </button>
        <button
          type="button"
          onClick={handleClearHistory}
          className="rounded-xl border border-amber-300 px-4 py-2 text-sm font-medium text-amber-800 dark:border-amber-800 dark:text-amber-300"
        >
          Delete Screening History
        </button>
        <button
          type="button"
          onClick={handleDeleteAccount}
          className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
        >
          Delete Account &amp; All Data
        </button>
      </div>
    </div>
  );
}
