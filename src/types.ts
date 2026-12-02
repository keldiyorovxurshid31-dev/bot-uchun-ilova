export type ThemeMode = 'dark' | 'light';
export type AppLanguage = 'en' | 'uz' | 'es' | 'fr';
export type ReminderPriority = 'normal' | 'important' | 'urgent';
export type StatusCategory =
  | 'Motivation'
  | 'Focus'
  | 'Mindfulness'
  | 'Success'
  | 'Creativity'
  | 'Gratitude';

export type AppScreen =
  | 'dashboard'
  | 'reminders'
  | 'random'
  | 'password'
  | 'statuses'
  | 'translator'
  | 'profile'
  | 'settings';

export interface UserProfile {
  username: string;
  fullName: string;
  role: string;
  bio: string;
  avatarStyle: 'emblem' | 'violet' | 'ocean' | 'aurora';
  joinedAt: string;
}

export interface UserSettings {
  theme: ThemeMode;
  language: AppLanguage;
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  dailySummary: boolean;
}

export interface ReminderItem {
  id: string;
  title: string;
  date: string;
  time: string;
  priority: ReminderPriority;
  notes: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StatusItem {
  id: string;
  text: string;
  author: string;
  category: StatusCategory;
  isCustom?: boolean;
  createdAt?: string;
}

export interface TranslationRecord {
  id: string;
  sourceText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  pronunciation?: string;
  createdAt: string;
}

export interface UsageStats {
  remindersCompletedTotal: number;
  passwordsGenerated: number;
  randomPicks: number;
  translationsDone: number;
  quotesCopied: number;
}

export interface LifeAppDatabase {
  profile: UserProfile;
  settings: UserSettings;
  reminders: ReminderItem[];
  savedStatusIds: string[];
  customStatuses: StatusItem[];
  translationHistory: TranslationRecord[];
  stats: UsageStats;
}
