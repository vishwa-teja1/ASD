const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';
const ML_BASE = import.meta.env.VITE_ML_API_BASE_URL || 'http://localhost:8000';

async function request<T>(url: string, options: RequestInit = {}, token?: string | null): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const backendApi = {
  register: (payload: { email: string; password: string; fullName?: string }) =>
    request<{ token: string; user: { id: string; email: string; fullName?: string | null } }>(
      `${API_BASE}/api/auth/register`,
      { method: 'POST', body: JSON.stringify(payload) }
    ),
  login: (payload: { email: string; password: string }) =>
    request<{ token: string; user: { id: string; email: string; fullName?: string | null } }>(
      `${API_BASE}/api/auth/login`,
      { method: 'POST', body: JSON.stringify(payload) }
    ),
  deleteAccount: (token: string) =>
    request<{ message: string }>(`${API_BASE}/api/auth/account`, { method: 'DELETE' }, token),

  getPreferences: (token: string) =>
    request<any>(`${API_BASE}/api/preferences`, {}, token),
  updatePreferences: (token: string, prefs: any) =>
    request<any>(`${API_BASE}/api/preferences`, { method: 'PUT', body: JSON.stringify(prefs) }, token),

  getRoutines: (token: string) => request<any[]>(`${API_BASE}/api/routines`, {}, token),
  createRoutine: (token: string, body: any) =>
    request<any>(`${API_BASE}/api/routines`, { method: 'POST', body: JSON.stringify(body) }, token),
  updateRoutine: (token: string, id: string, body: any) =>
    request<any>(`${API_BASE}/api/routines/${id}`, { method: 'PUT', body: JSON.stringify(body) }, token),
  deleteRoutine: (token: string, id: string) =>
    request<any>(`${API_BASE}/api/routines/${id}`, { method: 'DELETE' }, token),

  getTasks: (token: string) => request<any[]>(`${API_BASE}/api/tasks`, {}, token),
  createTask: (token: string, body: any) =>
    request<any>(`${API_BASE}/api/tasks`, { method: 'POST', body: JSON.stringify(body) }, token),
  updateTask: (token: string, id: string, body: any) =>
    request<any>(`${API_BASE}/api/tasks/${id}`, { method: 'PUT', body: JSON.stringify(body) }, token),
  deleteTask: (token: string, id: string) =>
    request<any>(`${API_BASE}/api/tasks/${id}`, { method: 'DELETE' }, token),

  getScreeningHistory: (token: string) =>
    request<any[]>(`${API_BASE}/api/screening/history`, {}, token),
  saveScreeningHistory: (token: string, body: any) =>
    request<any>(`${API_BASE}/api/screening/history`, { method: 'POST', body: JSON.stringify(body) }, token),
  deleteAllScreeningHistory: (token: string) =>
    request<any>(`${API_BASE}/api/screening/history`, { method: 'DELETE' }, token),
};

export const mlApi = {
  getStatus: () => request<any>(`${ML_BASE}/api/model/status`),
  predict: (payload: any) =>
    request<any>(`${ML_BASE}/api/screening/predict`, { method: 'POST', body: JSON.stringify(payload) }),
  explain: (payload: any) =>
    request<any>(`${ML_BASE}/api/screening/explain`, { method: 'POST', body: JSON.stringify(payload) }),
};
