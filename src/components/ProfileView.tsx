import React, { useState } from 'react';
import { Bookmark, Check, Copy, Edit3, Trash2 } from 'lucide-react';
import type { LifeAppDatabase, StatusItem, UserProfile } from '../types';
import type { Translations } from '../i18n';
import { useToast } from './ToastProvider';

interface ProfileViewProps {
  db: LifeAppDatabase;
  allStatuses: StatusItem[];
  t: Translations;
  onUpdateProfile: (payload: Partial<UserProfile>) => Promise<boolean>;
  onToggleFavorite: (statusId: string) => Promise<void>;
}

const AVATAR_STYLES: Array<{ id: UserProfile['avatarStyle']; label: string; gradient: string }> = [
  { id: 'emblem', label: 'Obsidian Gem', gradient: 'from-violet-600 to-blue-600' },
  { id: 'violet', label: 'Violet Glow', gradient: 'from-purple-600 to-indigo-600' },
  { id: 'ocean', label: 'Deep Ocean', gradient: 'from-blue-600 to-cyan-500' },
  { id: 'aurora', label: 'Aurora', gradient: 'from-indigo-500 to-emerald-500' },
];

export function ProfileView({
  db,
  allStatuses,
  t,
  onUpdateProfile,
  onToggleFavorite,
}: ProfileViewProps) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(db.profile.fullName);
  const [username, setUsername] = useState(db.profile.username);
  const [role, setRole] = useState(db.profile.role);
  const [bio, setBio] = useState(db.profile.bio);
  const [avatarStyle, setAvatarStyle] = useState<UserProfile['avatarStyle']>(
    db.profile.avatarStyle
  );
  const [saving, setSaving] = useState(false);
  const [avatarImgFailed, setAvatarImgFailed] = useState(false);

  const savedStatuses = allStatuses.filter((s) => db.savedStatusIds.includes(s.id));

  const initials = db.profile.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      showToast('Display name must be at least 2 characters.', 'error');
      return;
    }
    if (!/^[a-z0-9._-]{2,30}$/i.test(username.trim())) {
      showToast('Username must be 2-30 valid characters (letters, numbers, . _ -).', 'error');
      return;
    }
    setSaving(true);
    const ok = await onUpdateProfile({
      fullName: fullName.trim(),
      username: username.trim().toLowerCase(),
      role: role.trim(),
      bio: bio.trim(),
      avatarStyle,
    });
    setSaving(false);
    if (ok) {
      setEditing(false);
    }
  };

  const handleCopyQuote = async (item: StatusItem) => {
    try {
      await navigator.clipboard.writeText(`"${item.text}" — ${item.author}`);
      showToast('Saved status copied.', 'success');
    } catch {
      showToast('Unable to copy.', 'error');
    }
  };

  const joinedDate = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    year: 'numeric',
  }).format(new Date(db.profile.joinedAt));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          {t.profile.title}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {t.profile.subtitle}
        </p>
      </div>

      {/* Profile Header & Edit Card */}
      <div className="glass-card rounded-3xl p-6">
        {!editing ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              {db.profile.avatarStyle === 'emblem' && !avatarImgFailed ? (
                <img
                  src="/src/assets/images/life_app_avatar_emblem_1796205632156.jpg"
                  alt={db.profile.fullName}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarImgFailed(true)}
                  className="w-20 h-20 rounded-2xl object-cover border border-violet-500/25 shrink-0"
                />
              ) : (
                <div
                  className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${
                    AVATAR_STYLES.find((a) => a.id === db.profile.avatarStyle)?.gradient ??
                    'from-violet-600 to-blue-600'
                  } text-white font-display text-2xl font-bold flex items-center justify-center shrink-0 shadow-lg`}
                >
                  {initials || 'LA'}
                </div>
              )}
              <div className="space-y-1 min-w-0">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white truncate">
                  {db.profile.fullName}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                  @{db.profile.username} · {db.profile.role || 'Member'} · Joined {joinedDate}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                  {db.profile.bio}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setFullName(db.profile.fullName);
                setUsername(db.profile.username);
                setRole(db.profile.role);
                setBio(db.profile.bio);
                setAvatarStyle(db.profile.avatarStyle);
                setEditing(true);
              }}
              className="min-h-[44px] px-5 rounded-2xl bg-slate-900 dark:bg-white/10 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 shrink-0"
            >
              <Edit3 className="w-4 h-4" />
              <span>{t.profile.editProfile}</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="prof-name"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Display Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
              <div>
                <label
                  htmlFor="prof-user"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Username
                </label>
                <input
                  id="prof-user"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="prof-role"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Role or Tagline
              </label>
              <input
                id="prof-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div>
              <label
                htmlFor="prof-bio"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Bio ({bio.length}/160)
              </label>
              <textarea
                id="prof-bio"
                rows={2}
                maxLength={160}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full p-3.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                Avatar Style
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {AVATAR_STYLES.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setAvatarStyle(style.id)}
                    className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                      avatarStyle === style.id
                        ? 'border-violet-500 bg-violet-600/15 text-slate-900 dark:text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <span className={`w-4 h-4 rounded-full bg-gradient-to-br ${style.gradient}`} />
                    <span className="truncate">{style.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="min-h-[44px] px-5 rounded-xl text-sm font-semibold text-slate-500 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] px-6 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                <span>{saving ? 'Saving...' : t.profile.saveProfile}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Real Usage Statistics */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300">
          {t.profile.usageStats}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'Completed Reminders', val: db.stats.remindersCompletedTotal },
            { label: 'Passwords Generated', val: db.stats.passwordsGenerated },
            { label: 'Random Picks', val: db.stats.randomPicks },
            { label: 'Translations', val: db.stats.translationsDone },
            { label: 'Quotes Copied', val: db.stats.quotesCopied },
          ].map((stat) => (
            <div key={stat.label} className="glass-card rounded-2xl p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {stat.val}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Saved Items */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Bookmark className="w-4 h-4 text-violet-500" />
          <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            {t.profile.savedItems} ({savedStatuses.length})
          </h3>
        </div>

        <div className="glass-card rounded-2xl divide-y divide-slate-200/70 dark:divide-slate-800/70">
          {savedStatuses.length === 0 ? (
            <p className="p-6 text-sm text-slate-500 dark:text-slate-400 text-center">
              Bookmark statuses in the Status Collection to keep your favorites here.
            </p>
          ) : (
            savedStatuses.map((item) => (
              <div
                key={item.id}
                className="p-4 flex items-start justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    “{item.text}”
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.author} · {item.category}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleCopyQuote(item)}
                    aria-label="Copy saved quote"
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:text-violet-600 dark:hover:text-indigo-300"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void onToggleFavorite(item.id)}
                    aria-label="Remove from saved items"
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
