import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BellRing,
  Dice5,
  Home,
  KeyRound,
  Languages,
  Loader2,
  Quote,
  Settings,
  User,
  Wrench,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  AppScreen,
  LifeAppDatabase,
  ReminderPriority,
  StatusCategory,
  TranslationRecord,
  UserProfile,
  UserSettings,
  UsageStats,
} from './types';
import { getTranslations } from './i18n';
import { CURATED_STATUSES } from './data/statuses';
import { playChime } from './utils/sound';
import { ToastProvider, useToast } from './components/ToastProvider';
import { DashboardView } from './components/DashboardView';
import { RemindersView } from './components/RemindersView';
import { RandomToolsView } from './components/RandomToolsView';
import { PasswordGenView } from './components/PasswordGenView';
import { StatusesView } from './components/StatusesView';
import { TranslatorView } from './components/TranslatorView';
import { ProfileView } from './components/ProfileView';
import { SettingsView } from './components/SettingsView';

function LifeAppShell() {
  const { showToast } = useToast();
  const [db, setDb] = useState<LifeAppDatabase | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [screen, setScreen] = useState<AppScreen>('dashboard');
  const notifiedRemindersRef = useRef<Set<string>>(new Set());

  const fetchState = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetch('/api/state');
      if (!res.ok) throw new Error('Unable to load workspace data.');
      const data = (await res.json()) as LifeAppDatabase;
      setDb(data);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Connection failed.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchState();
  }, [fetchState]);

  // Sync dark/light class with document root
  useEffect(() => {
    if (!db) return;
    const root = document.documentElement;
    if (db.settings.theme === 'dark') {
      root.classList.add('dark');
      document.body.className =
        'bg-[#070913] text-slate-100 antialiased selection:bg-violet-500/30 selection:text-white';
    } else {
      root.classList.remove('dark');
      document.body.className =
        'bg-[#F4F6FB] text-slate-900 antialiased selection:bg-violet-500/20 selection:text-slate-900';
    }
  }, [db]);

  // Check due reminders every 20 seconds when notifications are enabled
  useEffect(() => {
    if (!db || !db.settings.notificationsEnabled) return;

    const checkDue = () => {
      const now = new Date();
      const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
        2,
        '0'
      )}-${String(now.getDate()).padStart(2, '0')}`;
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      for (const rem of db.reminders) {
        const key = `${rem.id}_${rem.date}_${rem.time}`;
        if (
          !rem.completed &&
          rem.date === dateStr &&
          rem.time === timeStr &&
          !notifiedRemindersRef.current.has(key)
        ) {
          notifiedRemindersRef.current.add(key);
          playChime('complete', db.settings.soundEnabled);
          showToast(`Reminder due: ${rem.title}`, 'info');
          if ('Notification' in window && Notification.permission === 'granted') {
            try {
              new Notification('LIFE APP Reminder', { body: rem.title });
            } catch {
              // Ignore browser notification errors in restricted frames
            }
          }
        }
      }
    };

    checkDue();
    const timer = window.setInterval(checkDue, 20000);
    return () => window.clearInterval(timer);
  }, [db, showToast]);

  const allStatuses = useMemo(
    () => [...(db?.customStatuses ?? []), ...CURATED_STATUSES],
    [db?.customStatuses]
  );

  const trackStat = useCallback(
    async (
      metric: 'passwordsGenerated' | 'randomPicks' | 'translationsDone' | 'quotesCopied'
    ) => {
      try {
        const res = await fetch('/api/stats/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ metric }),
        });
        if (res.ok) {
          const stats = (await res.json()) as UsageStats;
          setDb((prev) => (prev ? { ...prev, stats } : prev));
        }
      } catch {
        // Non-blocking analytics increment
      }
    },
    []
  );

  const handleCreateReminder = async (payload: {
    title: string;
    date: string;
    time: string;
    priority: ReminderPriority;
    notes: string;
  }): Promise<boolean> => {
    try {
      const res = await fetch('/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not create reminder.', 'error');
        return false;
      }
      setDb((prev) => (prev ? { ...prev, reminders: [data, ...prev.reminders] } : prev));
      playChime('success', db?.settings.soundEnabled ?? true);
      showToast('Reminder added.', 'success');
      return true;
    } catch {
      showToast('Network error saving reminder.', 'error');
      return false;
    }
  };

  const handleUpdateReminder = async (
    id: string,
    payload: Partial<{
      title: string;
      date: string;
      time: string;
      priority: ReminderPriority;
      notes: string;
      completed: boolean;
    }>
  ): Promise<boolean> => {
    try {
      const res = await fetch(`/api/reminders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not update reminder.', 'error');
        return false;
      }
      setDb((prev) =>
        prev
          ? {
              ...prev,
              reminders: prev.reminders.map((r) => (r.id === id ? data.reminder : r)),
              stats: data.stats,
            }
          : prev
      );
      if (payload.completed === true) {
        playChime('complete', db?.settings.soundEnabled ?? true);
        showToast('Reminder completed.', 'success');
      } else if (payload.completed === undefined) {
        playChime('success', db?.settings.soundEnabled ?? true);
        showToast('Reminder updated.', 'success');
      }
      return true;
    } catch {
      showToast('Network error updating reminder.', 'error');
      return false;
    }
  };

  const handleDeleteReminder = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/reminders/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        showToast('Could not delete reminder.', 'error');
        return false;
      }
      setDb((prev) =>
        prev ? { ...prev, reminders: prev.reminders.filter((r) => r.id !== id) } : prev
      );
      showToast('Reminder deleted.', 'info');
      return true;
    } catch {
      showToast('Network error deleting reminder.', 'error');
      return false;
    }
  };

  const handleToggleFavoriteStatus = async (statusId: string) => {
    try {
      const res = await fetch('/api/statuses/favorite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ statusId }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not update favorites.', 'error');
        return;
      }
      setDb((prev) =>
        prev ? { ...prev, savedStatusIds: data.savedStatusIds } : prev
      );
      playChime('tap', db?.settings.soundEnabled ?? true);
      showToast(data.isSaved ? 'Saved to favorites.' : 'Removed from favorites.', 'info');
    } catch {
      showToast('Network error updating favorites.', 'error');
    }
  };

  const handleAddCustomStatus = async (payload: {
    text: string;
    author: string;
    category: StatusCategory;
  }): Promise<boolean> => {
    try {
      const res = await fetch('/api/statuses/custom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not save custom status.', 'error');
        return false;
      }
      setDb((prev) =>
        prev
          ? {
              ...prev,
              customStatuses: [data.item, ...prev.customStatuses],
              savedStatusIds: data.savedStatusIds,
            }
          : prev
      );
      showToast('Custom status added and saved.', 'success');
      return true;
    } catch {
      showToast('Network error saving status.', 'error');
      return false;
    }
  };

  const handleDeleteCustomStatus = async (id: string) => {
    try {
      const res = await fetch(`/api/statuses/custom/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        showToast('Could not delete status.', 'error');
        return;
      }
      setDb((prev) =>
        prev
          ? {
              ...prev,
              customStatuses: prev.customStatuses.filter((s) => s.id !== id),
              savedStatusIds: data.savedStatusIds,
            }
          : prev
      );
      showToast('Custom status removed.', 'info');
    } catch {
      showToast('Network error removing status.', 'error');
    }
  };

  const handleUpdateProfile = async (payload: Partial<UserProfile>): Promise<boolean> => {
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not update profile.', 'error');
        return false;
      }
      setDb((prev) => (prev ? { ...prev, profile: data } : prev));
      showToast('Profile saved.', 'success');
      return true;
    } catch {
      showToast('Network error updating profile.', 'error');
      return false;
    }
  };

  const handleUpdateSettings = async (payload: Partial<UserSettings>) => {
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not save settings.', 'error');
        return;
      }
      setDb((prev) => (prev ? { ...prev, settings: data } : prev));
      playChime('tap', data.soundEnabled);
      showToast('Preferences saved.', 'success');
    } catch {
      showToast('Network error saving settings.', 'error');
    }
  };

  const handleResetStats = async () => {
    try {
      const res = await fetch('/api/stats/reset', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        showToast('Failed to reset counters.', 'error');
        return;
      }
      setDb((prev) =>
        prev
          ? {
              ...prev,
              stats: data.stats,
              translationHistory: data.translationHistory,
            }
          : prev
      );
      showToast('Usage counters cleared.', 'info');
    } catch {
      showToast('Network error resetting counters.', 'error');
    }
  };

  const handleTranslated = (record: TranslationRecord, stats: UsageStats) => {
    setDb((prev) =>
      prev
        ? {
            ...prev,
            translationHistory: [record, ...prev.translationHistory].slice(0, 20),
            stats,
          }
        : prev
    );
  };

  const handleDeleteTranslationHistory = async (id: string) => {
    try {
      const res = await fetch(`/api/translate/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setDb((prev) =>
          prev
            ? {
                ...prev,
                translationHistory: prev.translationHistory.filter((t) => t.id !== id),
              }
            : prev
        );
      }
    } catch {
      showToast('Could not remove translation history.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#070913] text-slate-100">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center shadow-lg shadow-violet-600/30">
          <Loader2 className="w-6 h-6 animate-spin text-white" />
        </div>
        <p className="text-sm font-medium text-slate-400">Loading LIFE APP workspace...</p>
      </div>
    );
  }

  if (loadError || !db) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center gap-4 bg-[#070913] text-slate-100">
        <p className="text-lg font-bold">Unable to open LIFE APP</p>
        <p className="text-sm text-slate-400 max-w-sm">{loadError}</p>
        <button
          type="button"
          onClick={() => void fetchState()}
          className="min-h-[44px] px-6 rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-semibold"
        >
          Retry
        </button>
      </div>
    );
  }

  const t = getTranslations(db.settings.language);
  const isToolSubscreen =
    screen === 'random' || screen === 'password' || screen === 'translator';

  const desktopNavItems: Array<{ id: AppScreen; label: string; icon: typeof Home }> = [
    { id: 'dashboard', label: t.nav.dashboard, icon: Home },
    { id: 'reminders', label: t.nav.reminders, icon: BellRing },
    { id: 'random', label: t.nav.random, icon: Dice5 },
    { id: 'password', label: t.nav.password, icon: KeyRound },
    { id: 'statuses', label: t.nav.statuses, icon: Quote },
    { id: 'translator', label: t.nav.translator, icon: Languages },
    { id: 'profile', label: t.nav.profile, icon: User },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  const mobileTabs: Array<{
    id: string;
    label: string;
    icon: typeof Home;
    active: boolean;
    onClick: () => void;
  }> = [
    {
      id: 'home',
      label: t.nav.dashboard,
      icon: Home,
      active: screen === 'dashboard',
      onClick: () => setScreen('dashboard'),
    },
    {
      id: 'reminders',
      label: t.nav.reminders,
      icon: BellRing,
      active: screen === 'reminders',
      onClick: () => setScreen('reminders'),
    },
    {
      id: 'tools',
      label: t.nav.toolsGroup,
      icon: Wrench,
      active: isToolSubscreen,
      onClick: () => {
        if (!isToolSubscreen) setScreen('random');
      },
    },
    {
      id: 'statuses',
      label: t.nav.statuses,
      icon: Quote,
      active: screen === 'statuses',
      onClick: () => setScreen('statuses'),
    },
    {
      id: 'profile',
      label: t.nav.profile,
      icon: User,
      active: screen === 'profile' || screen === 'settings',
      onClick: () => setScreen('profile'),
    },
  ];

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      {/* Subtle Ambient Background Gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-40 -left-32 w-96 h-96 rounded-full bg-violet-600/15 dark:bg-violet-600/18 blur-[120px]" />
        <div className="absolute top-1/3 -right-32 w-96 h-96 rounded-full bg-blue-600/12 dark:bg-blue-600/16 blur-[130px]" />
      </div>

      {/* Mobile & Tablet Top App Bar (<= 56px height) */}
      <header className="lg:hidden sticky top-0 z-30 h-14 glass-bar border-b border-slate-200/70 dark:border-slate-800/80 px-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setScreen('dashboard')}
          className="font-display text-base font-extrabold tracking-tight bg-gradient-to-r from-violet-500 to-blue-500 bg-clip-text text-transparent whitespace-nowrap"
        >
          LIFE APP
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setScreen('settings')}
            aria-label={t.nav.settings}
            className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors ${
              screen === 'settings'
                ? 'text-violet-600 dark:text-indigo-300 bg-violet-500/10'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto flex min-h-screen">
        {/* Desktop App Navigation Rail */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 border-r border-slate-200/80 dark:border-slate-800/80 p-5 sticky top-0 h-screen justify-between">
          <div className="space-y-6">
            <button
              type="button"
              onClick={() => setScreen('dashboard')}
              className="px-3 flex items-center gap-2.5 text-left"
            >
              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-white font-display font-extrabold text-sm shadow-md shadow-violet-600/25">
                L
              </span>
              <span className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                LIFE APP
              </span>
            </button>

            <nav aria-label="Primary navigation" className="space-y-1">
              {desktopNavItems.map((item) => {
                const Icon = item.icon;
                const active = screen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setScreen(item.id)}
                    className={`w-full min-h-[44px] px-3.5 rounded-2xl flex items-center gap-3 text-sm font-semibold transition-all whitespace-nowrap ${
                      active
                        ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md shadow-violet-600/20'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <button
            type="button"
            onClick={() => setScreen('profile')}
            className="glass-card rounded-2xl p-3 flex items-center gap-3 text-left hover:border-violet-500/40 transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
              {db.profile.fullName
                .split(' ')
                .slice(0, 2)
                .map((p) => p[0]?.toUpperCase())
                .join('') || 'LA'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {db.profile.fullName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate font-mono">
                @{db.profile.username}
              </p>
            </div>
          </button>
        </aside>

        {/* Main Workspace Content */}
        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 pt-5 pb-24 lg:py-8">
          {/* Mobile Sub-Navigation Switcher when inside Tools or Profile/Settings */}
          {isToolSubscreen && (
            <div className="lg:hidden mb-5 grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-900/80 border border-slate-300/60 dark:border-slate-800">
              {(
                [
                  { id: 'random', label: t.nav.random },
                  { id: 'password', label: t.nav.password },
                  { id: 'translator', label: t.nav.translator },
                ] as const
              ).map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setScreen(sub.id)}
                  className={`min-h-[40px] px-2 rounded-xl text-xs font-semibold truncate transition-all ${
                    screen === sub.id
                      ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>
          )}

          {(screen === 'profile' || screen === 'settings') && (
            <div className="lg:hidden mb-5 grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-900/80 border border-slate-300/60 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setScreen('profile')}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold transition-all ${
                  screen === 'profile'
                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t.nav.profile}
              </button>
              <button
                type="button"
                onClick={() => setScreen('settings')}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold transition-all ${
                  screen === 'settings'
                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t.nav.settings}
              </button>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={screen}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
            >
              {screen === 'dashboard' && (
                <DashboardView
                  db={db}
                  t={t}
                  onNavigate={setScreen}
                  onToggleReminder={async (id, completed) => {
                    await handleUpdateReminder(id, { completed });
                  }}
                />
              )}
              {screen === 'reminders' && (
                <RemindersView
                  reminders={db.reminders}
                  t={t}
                  onCreate={handleCreateReminder}
                  onUpdate={handleUpdateReminder}
                  onDelete={handleDeleteReminder}
                />
              )}
              {screen === 'random' && (
                <RandomToolsView
                  t={t}
                  onTrackPick={() => void trackStat('randomPicks')}
                />
              )}
              {screen === 'password' && (
                <PasswordGenView
                  t={t}
                  onTrackPassword={() => void trackStat('passwordsGenerated')}
                />
              )}
              {screen === 'statuses' && (
                <StatusesView
                  statuses={allStatuses}
                  savedIds={db.savedStatusIds}
                  t={t}
                  onToggleFavorite={handleToggleFavoriteStatus}
                  onAddCustomStatus={handleAddCustomStatus}
                  onDeleteCustomStatus={handleDeleteCustomStatus}
                  onTrackCopy={() => void trackStat('quotesCopied')}
                />
              )}
              {screen === 'translator' && (
                <TranslatorView
                  history={db.translationHistory}
                  t={t}
                  onTranslated={handleTranslated}
                  onDeleteHistory={handleDeleteTranslationHistory}
                />
              )}
              {screen === 'profile' && (
                <ProfileView
                  db={db}
                  allStatuses={allStatuses}
                  t={t}
                  onUpdateProfile={handleUpdateProfile}
                  onToggleFavorite={handleToggleFavoriteStatus}
                />
              )}
              {screen === 'settings' && (
                <SettingsView
                  db={db}
                  t={t}
                  onUpdateSettings={handleUpdateSettings}
                  onResetStats={handleResetStats}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Fixed Mobile / Tablet Bottom Tab Navigation */}
      <nav
        aria-label="Mobile bottom navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 glass-bar border-t border-slate-200/80 dark:border-slate-800/80 pb-safe"
      >
        <div className="grid grid-cols-5 h-16 max-w-2xl mx-auto">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={tab.onClick}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  tab.active
                    ? 'text-violet-600 dark:text-indigo-300'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="text-[11px] font-medium tracking-tight truncate max-w-[64px]">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <LifeAppShell />
    </ToastProvider>
  );
}
