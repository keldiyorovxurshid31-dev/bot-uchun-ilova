import { useEffect, useState } from 'react';
import {
  BellRing,
  Check,
  ChevronRight,
  Dice5,
  KeyRound,
  Languages,
  Quote,
  Settings,
  User,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { AppScreen, LifeAppDatabase } from '../types';
import type { Translations } from '../i18n';

interface DashboardViewProps {
  db: LifeAppDatabase;
  t: Translations;
  onNavigate: (screen: AppScreen) => void;
  onToggleReminder: (id: string, completed: boolean) => Promise<void>;
}

export function DashboardView({
  db,
  t,
  onNavigate,
  onToggleReminder,
}: DashboardViewProps) {
  const [now, setNow] = useState(() => new Date());
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hour = now.getHours();
  const greeting =
    hour < 12 ? t.greetings.morning : hour < 18 ? t.greetings.afternoon : t.greetings.evening;

  const formattedDate = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(now);

  const formattedTime = new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(now);

  const activeReminders = db.reminders.filter((r) => !r.completed);
  const completedCount = db.reminders.filter((r) => r.completed).length;
  const totalToolsUsed =
    db.stats.passwordsGenerated +
    db.stats.randomPicks +
    db.stats.translationsDone +
    db.stats.quotesCopied;

  const upcomingPreview = [...activeReminders]
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))
    .slice(0, 4);

  const quickTools: Array<{
    id: AppScreen;
    label: string;
    description: string;
    icon: typeof BellRing;
    accent: string;
  }> = [
    {
      id: 'reminders',
      label: t.nav.reminders,
      description: `${activeReminders.length} pending`,
      icon: BellRing,
      accent: 'from-violet-600 to-indigo-600',
    },
    {
      id: 'random',
      label: t.nav.random,
      description: 'Numbers, names & picks',
      icon: Dice5,
      accent: 'from-indigo-600 to-blue-600',
    },
    {
      id: 'password',
      label: t.nav.password,
      description: 'Strong entropy keys',
      icon: KeyRound,
      accent: 'from-blue-600 to-cyan-600',
    },
    {
      id: 'statuses',
      label: t.nav.statuses,
      description: `${db.savedStatusIds.length} saved`,
      icon: Quote,
      accent: 'from-purple-600 to-violet-600',
    },
    {
      id: 'translator',
      label: t.nav.translator,
      description: 'Global text translator',
      icon: Languages,
      accent: 'from-violet-600 to-blue-600',
    },
    {
      id: 'profile',
      label: t.nav.profile,
      description: `@${db.profile.username}`,
      icon: User,
      accent: 'from-indigo-500 to-purple-600',
    },
    {
      id: 'settings',
      label: t.nav.settings,
      description: db.settings.theme === 'dark' ? t.settings.darkMode : t.settings.lightMode,
      icon: Settings,
      accent: 'from-slate-600 to-indigo-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Welcome Card */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="relative overflow-hidden rounded-3xl border border-indigo-500/20 bg-slate-900 text-white shadow-2xl"
      >
        {!heroImgFailed ? (
          <img
            src="/src/assets/images/life_app_hero_mesh_1796205630985.jpg"
            alt="LIFE APP dark indigo ambient backdrop"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover opacity-80"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-violet-950 via-indigo-950 to-slate-950" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#070913]/92 via-[#0c1026]/78 to-indigo-950/65" />

        <div className="relative z-10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-medium tracking-wide text-indigo-300">
              {formattedDate}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              {greeting}, {db.profile.fullName.split(' ')[0]}
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {t.dashboard.subtitle}
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-3 shrink-0">
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 px-5 py-3.5">
              <p className="text-[11px] font-medium text-indigo-200 mb-0.5">Local Time</p>
              <p className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-white tracking-tight">
                {formattedTime}
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Daily Statistics Strip */}
      <section aria-labelledby="stats-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h3
            id="stats-heading"
            className="text-sm font-semibold text-slate-600 dark:text-slate-300"
          >
            {t.dashboard.dailyStats}
          </h3>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="glass-card rounded-2xl p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.dashboard.statActiveReminders}
            </p>
            <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              {activeReminders.length}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {completedCount} completed in list
            </p>
          </div>

          <div className="glass-card rounded-2xl p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.dashboard.statCompletedTotal}
            </p>
            <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              {db.stats.remindersCompletedTotal}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Lifetime resolved
            </p>
          </div>

          <div className="glass-card rounded-2xl p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.dashboard.statSavedStatuses}
            </p>
            <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              {db.savedStatusIds.length}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Bookmarked lines
            </p>
          </div>

          <div className="glass-card rounded-2xl p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.dashboard.statToolsUsed}
            </p>
            <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              {totalToolsUsed}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Total utility runs
            </p>
          </div>
        </div>
      </section>

      {/* Main Split: Quick Access Grid & Upcoming Reminders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section aria-labelledby="quick-access-heading" className="lg:col-span-7 space-y-3">
          <h3
            id="quick-access-heading"
            className="text-sm font-semibold text-slate-600 dark:text-slate-300"
          >
            {t.dashboard.quickAccess}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {quickTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => onNavigate(tool.id)}
                  className="glass-card group text-left rounded-2xl p-4 min-h-[108px] flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                >
                  <div
                    className={`w-10 h-10 rounded-xl bg-gradient-to-br ${tool.accent} text-white flex items-center justify-center shadow-md shadow-indigo-950/20`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="mt-3">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                        {tool.label}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {tool.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="upcoming-heading" className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3
              id="upcoming-heading"
              className="text-sm font-semibold text-slate-600 dark:text-slate-300"
            >
              {t.dashboard.upcomingReminders}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('reminders')}
              className="min-h-[36px] px-3 rounded-xl text-xs font-semibold text-violet-600 dark:text-indigo-300 hover:bg-violet-500/10 transition-colors whitespace-nowrap"
            >
              {t.dashboard.viewAll}
            </button>
          </div>

          <div className="glass-card rounded-2xl divide-y divide-slate-200/70 dark:divide-slate-800/70">
            {upcomingPreview.length === 0 ? (
              <div className="p-6 text-center space-y-3">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {t.dashboard.noUpcoming}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('reminders')}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-semibold shadow-lg shadow-violet-600/20 hover:opacity-95 transition-opacity"
                >
                  {t.reminders.addReminder}
                </button>
              </div>
            ) : (
              upcomingPreview.map((rem) => (
                <div
                  key={rem.id}
                  className="p-4 flex items-start gap-3 min-h-[64px]"
                >
                  <button
                    type="button"
                    onClick={() => void onToggleReminder(rem.id, !rem.completed)}
                    aria-label={`Mark "${rem.title}" completed`}
                    className="mt-0.5 min-h-[40px] min-w-[40px] -m-2 flex items-center justify-center rounded-xl hover:bg-violet-500/10 transition-colors shrink-0"
                  >
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                        rem.completed
                          ? 'bg-gradient-to-br from-violet-600 to-blue-600 border-transparent text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {rem.completed && <Check className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {rem.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
                      {rem.date} · {rem.time} · {rem.priority}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
