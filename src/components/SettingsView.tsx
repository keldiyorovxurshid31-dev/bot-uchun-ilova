import { useState } from 'react';
import { Bell, Download, Globe, Moon, RotateCcw, Sun, Volume2 } from 'lucide-react';
import type { AppLanguage, LifeAppDatabase, ThemeMode, UserSettings } from '../types';
import type { Translations } from '../i18n';
import { useToast } from './ToastProvider';

interface SettingsViewProps {
  db: LifeAppDatabase;
  t: Translations;
  onUpdateSettings: (payload: Partial<UserSettings>) => Promise<void>;
  onResetStats: () => Promise<void>;
}

const APP_LANGUAGES: Array<{ code: AppLanguage; label: string; native: string }> = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'uz', label: 'Uzbek', native: 'O‘zbekcha' },
  { code: 'es', label: 'Spanish', native: 'Español' },
  { code: 'fr', label: 'French', native: 'Français' },
];

export function SettingsView({
  db,
  t,
  onUpdateSettings,
  onResetStats,
}: SettingsViewProps) {
  const { showToast } = useToast();
  const [confirmReset, setConfirmReset] = useState(false);

  const handleThemeChange = (theme: ThemeMode) => {
    void onUpdateSettings({ theme });
  };

  const handleLanguageChange = (language: AppLanguage) => {
    void onUpdateSettings({ language });
  };

  const handleNotificationToggle = async () => {
    const next = !db.settings.notificationsEnabled;
    if (next && typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        try {
          const perm = await Notification.requestPermission();
          if (perm === 'denied') {
            showToast('Browser blocked push alerts; in-app alerts remain active.', 'info');
          }
        } catch {
          // Ignore permission prompt errors inside restricted iframes
        }
      }
    }
    await onUpdateSettings({ notificationsEnabled: next });
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `life-app-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Workspace backup exported.', 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          {t.settings.title}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {t.settings.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Theme & Appearance */}
        <section className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            {db.settings.theme === 'dark' ? (
              <Moon className="w-5 h-5 text-violet-400" />
            ) : (
              <Sun className="w-5 h-5 text-amber-500" />
            )}
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t.settings.appearance}
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleThemeChange('dark')}
              className={`min-h-[56px] px-4 rounded-2xl border flex items-center justify-center gap-2.5 text-sm font-semibold transition-all ${
                db.settings.theme === 'dark'
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white border-transparent shadow-lg shadow-violet-600/20'
                  : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Moon className="w-4 h-4" />
              <span>{t.settings.darkMode}</span>
            </button>
            <button
              type="button"
              onClick={() => handleThemeChange('light')}
              className={`min-h-[56px] px-4 rounded-2xl border flex items-center justify-center gap-2.5 text-sm font-semibold transition-all ${
                db.settings.theme === 'light'
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white border-transparent shadow-lg shadow-violet-600/20'
                  : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Sun className="w-4 h-4" />
              <span>{t.settings.lightMode}</span>
            </button>
          </div>
        </section>

        {/* Language Selection */}
        <section className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Globe className="w-5 h-5 text-blue-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t.settings.language}
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {APP_LANGUAGES.map((lang) => {
              const active = db.settings.language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleLanguageChange(lang.code)}
                  className={`min-h-[52px] px-4 rounded-2xl border text-left transition-all ${
                    active
                      ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white border-transparent shadow-md'
                      : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <p className="text-sm font-semibold">{lang.native}</p>
                  <p
                    className={`text-xs ${
                      active ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {lang.label}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Notifications & Sounds */}
        <section className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Bell className="w-5 h-5 text-violet-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t.settings.notifications}
            </h3>
          </div>

          <div className="space-y-3">
            <label className="flex items-center justify-between min-h-[52px] px-4 rounded-2xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 cursor-pointer">
              <div className="pr-3">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t.settings.enableNotifications}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Receive alerts when reminders reach their scheduled time
                </p>
              </div>
              <input
                type="checkbox"
                checked={db.settings.notificationsEnabled}
                onChange={() => void handleNotificationToggle()}
                className="w-5 h-5 accent-violet-600 rounded shrink-0"
              />
            </label>

            <label className="flex items-center justify-between min-h-[52px] px-4 rounded-2xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 cursor-pointer">
              <div className="flex items-center gap-2.5 pr-3">
                <Volume2 className="w-4 h-4 text-slate-500 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {t.settings.alertSounds}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Subtle chime on task completion & reminder alerts
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={db.settings.soundEnabled}
                onChange={(e) => void onUpdateSettings({ soundEnabled: e.target.checked })}
                className="w-5 h-5 accent-violet-600 rounded shrink-0"
              />
            </label>

            <label className="flex items-center justify-between min-h-[52px] px-4 rounded-2xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 cursor-pointer">
              <div className="pr-3">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t.settings.dailySummary}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Show daily focus reminders on Dashboard launch
                </p>
              </div>
              <input
                type="checkbox"
                checked={db.settings.dailySummary}
                onChange={(e) => void onUpdateSettings({ dailySummary: e.target.checked })}
                className="w-5 h-5 accent-violet-600 rounded shrink-0"
              />
            </label>
          </div>
        </section>

        {/* Data Management */}
        <section className="glass-card rounded-3xl p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t.settings.dataControls}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Your reminders, profile, saved statuses, preferences, and usage statistics are persisted on the server database.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <button
              type="button"
              onClick={handleExport}
              className="w-full min-h-[48px] px-5 rounded-2xl bg-slate-900 dark:bg-white/10 text-white text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-90"
            >
              <Download className="w-4 h-4" />
              <span>{t.settings.exportBackup}</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full min-h-[48px] px-5 rounded-2xl border border-rose-500/30 text-rose-500 dark:text-rose-400 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-rose-500/10"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.settings.resetStats}</span>
              </button>
            ) : (
              <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-rose-600 dark:text-rose-300">
                  Reset all activity counters?
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-[36px] px-3 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await onResetStats();
                      setConfirmReset(false);
                    }}
                    className="min-h-[36px] px-3 rounded-xl bg-rose-600 text-white text-xs font-semibold"
                  >
                    Confirm
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
