export type NavSection =
  | 'home'
  | 'screening'
  | 'explanation'
  | 'assistance'
  | 'dashboard'
  | 'resources'
  | 'about'
  | 'auth'
  | 'profile';

export type TextSize = 'small' | 'medium' | 'large' | 'x-large';
export type ThemeMode = 'light' | 'dark' | 'high-contrast';

export interface AccessibilitySettings {
  reducedMotion: boolean;
  screenReaderHints: boolean;
}

export interface UserPreferences {
  textSize: TextSize;
  theme: ThemeMode;
  accessibilitySettings: AccessibilitySettings;
}

export interface User {
  id: string;
  email: string;
  fullName?: string | null;
}

export interface Routine {
  id: string;
  title: string;
  description: string;
  scheduledTime: string;
  icon: string;
  completionStatus: boolean;
}

export interface TaskItem {
  id: string;
  routineId: string | null;
  taskName: string;
  completionStatus: boolean;
}

export interface ScreeningInput {
  A1_Score: 0 | 1;
  A2_Score: 0 | 1;
  A3_Score: 0 | 1;
  A4_Score: 0 | 1;
  A5_Score: 0 | 1;
  A6_Score: 0 | 1;
  A7_Score: 0 | 1;
  A8_Score: 0 | 1;
  A9_Score: 0 | 1;
  A10_Score: 0 | 1;
  age: number;
  gender: 'm' | 'f';
  jundice: 'yes' | 'no';
  austim: 'yes' | 'no';
  used_app_before: 'yes' | 'no';
}

export interface ScreeningPrediction {
  model_version: string;
  model_name: string;
  probability_score: number;
  aq10_total_score: number;
  screening_band: string;
  disclaimer: string;
}

export interface ShapContribution {
  feature: string;
  shap_value: number;
  direction: 'positive' | 'negative';
}

export interface GlobalImportance {
  feature: string;
  mean_abs_shap: number;
}

export interface ScreeningExplanation {
  model_version: string;
  base_value: number;
  contributions: ShapContribution[];
  global_importance: GlobalImportance[];
  plain_language_summary: string;
}

export interface ScreeningRecord {
  id: string;
  consentStatus: boolean;
  modelVersion: string;
  screeningDate: string;
  resultReference: {
    probabilityScore: number;
    aq10TotalScore: number;
    screeningBand: string;
  };
}
