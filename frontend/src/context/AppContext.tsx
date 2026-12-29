import React, { createContext, useContext, useEffect, useState } from 'react';
import { backendApi } from '../api';
import type {
  NavSection,
  Routine,
  ScreeningExplanation,
  ScreeningPrediction,
  TaskItem,
  User,
  UserPreferences,
} from '../types';

interface AppContextValue {
  activeSection: NavSection;
  setActiveSection: (s: NavSection) => void;
  user: User | null;
  token: string | null;
  setAuth: (user: User | null, token: string | null) => void;
  logout: () => void;
  preferences: UserPreferences;
  updatePreferences: (next: Partial<UserPreferences>) => Promise<void>;
  routines: Routine[];
  setRoutines: React.Dispatch<React.SetStateAction<Routine[]>>;
  tasks: TaskItem[];
  setTasks: React.Dispatch<React.SetStateAction<TaskItem[]>>;
  lastPrediction: ScreeningPrediction | null;
  setLastPrediction: (p: ScreeningPrediction | null) => void;
  lastExplanation: ScreeningExplanation | null;
  setLastExplanation: (e: ScreeningExplanation | null) => void;
}

const DEFAULT_PREFS: UserPreferences = {
  textSize: 'medium',
  theme: 'light',
  accessibilitySettings: {
    reducedMotion: false,
    screenReaderHints: true,
  },
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('asd_token'));
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem('asd_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFS);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [lastPrediction, setLastPrediction] = useState<ScreeningPrediction | null>(null);
  const [lastExplanation, setLastExplanation] = useState<ScreeningExplanation | null>(null);

  const setAuth = (nextUser: User | null, nextToken: string | null) => {
    setUser(nextUser);
    setToken(nextToken);
    if (nextToken && nextUser) {
      localStorage.setItem('asd_token', nextToken);
      localStorage.setItem('asd_user', JSON.stringify(nextUser));
    } else {
      localStorage.removeItem('asd_token');
      localStorage.removeItem('asd_user');
    }
  };

  const logout = () => {
    setAuth(null, null);
    setRoutines([]);
    setTasks([]);
    setActiveSection('home');
  };

  useEffect(() => {
    if (!token) return;
    backendApi.getPreferences(token).then(setPreferences).catch(() => {});
    backendApi.getRoutines(token).then(setRoutines).catch(() => {});
    backendApi.getTasks(token).then(setTasks).catch(() => {});
  }, [token]);

  const updatePreferences = async (next: Partial<UserPreferences>) => {
    const merged: UserPreferences = {
      ...preferences,
      ...next,
      accessibilitySettings: {
        ...preferences.accessibilitySettings,
        ...(next.accessibilitySettings || {}),
      },
    };
    setPreferences(merged);
    if (token) {
      await backendApi.updatePreferences(token, merged).catch(() => {});
    }
  };

  return (
    <AppContext.Provider
      value={{
        activeSection,
        setActiveSection,
        user,
        token,
        setAuth,
        logout,
        preferences,
        updatePreferences,
        routines,
        setRoutines,
        tasks,
        setTasks,
        lastPrediction,
        setLastPrediction,
        lastExplanation,
        setLastExplanation,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
