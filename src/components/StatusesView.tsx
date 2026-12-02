import React, { useMemo, useState } from 'react';
import { Bookmark, Check, Copy, Plus, Search, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { StatusCategory, StatusItem } from '../types';
import type { Translations } from '../i18n';
import { useToast } from './ToastProvider';

interface StatusesViewProps {
  statuses: StatusItem[];
  savedIds: string[];
  t: Translations;
  onToggleFavorite: (statusId: string) => Promise<void>;
  onAddCustomStatus: (payload: {
    text: string;
    author: string;
    category: StatusCategory;
  }) => Promise<boolean>;
  onDeleteCustomStatus: (id: string) => Promise<void>;
  onTrackCopy: () => void;
}

const CATEGORIES: StatusCategory[] = [
  'Motivation',
  'Focus',
  'Mindfulness',
  'Success',
  'Creativity',
  'Gratitude',
];

export function StatusesView({
  statuses,
  savedIds,
  t,
  onToggleFavorite,
  onAddCustomStatus,
  onDeleteCustomStatus,
  onTrackCopy,
}: StatusesViewProps) {
  const { showToast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<'All' | 'Favorites' | StatusCategory>('All');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Custom status modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [text, setText] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<StatusCategory>('Motivation');
  const [submitting, setSubmitting] = useState(false);
  const [textError, setTextError] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return statuses.filter((s) => {
      if (selectedCategory === 'Favorites' && !savedIds.includes(s.id)) return false;
      if (
        selectedCategory !== 'All' &&
        selectedCategory !== 'Favorites' &&
        s.category !== selectedCategory
      ) {
        return false;
      }
      if (
        q &&
        !s.text.toLowerCase().includes(q) &&
        !s.author.toLowerCase().includes(q) &&
        !s.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [statuses, savedIds, selectedCategory, search]);

  const handleCopy = async (item: StatusItem) => {
    try {
      await navigator.clipboard.writeText(`"${item.text}" — ${item.author}`);
      setCopiedId(item.id);
      onTrackCopy();
      showToast('Status copied to clipboard.', 'success');
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      showToast('Failed to copy status.', 'error');
    }
  };

  const handleCreateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (trimmed.length < 5 || trimmed.length > 240) {
      setTextError('Status must be between 5 and 240 characters.');
      return;
    }
    setSubmitting(true);
    const ok = await onAddCustomStatus({
      text: trimmed,
      author: author.trim(),
      category,
    });
    setSubmitting(false);
    if (ok) {
      setText('');
      setAuthor('');
      setTextError('');
      setIsAddOpen(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {t.statuses.title}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t.statuses.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setTextError('');
            setIsAddOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-semibold shadow-lg shadow-violet-600/25 hover:opacity-95 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t.statuses.addCustom}</span>
        </button>
      </div>

      {/* Category & Search Controls */}
      <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {(['All', 'Favorites', ...CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            const label =
              cat === 'All'
                ? t.statuses.allCategories
                : cat === 'Favorites'
                  ? `${t.statuses.favoritesOnly} (${savedIds.length})`
                  : cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-sm'
                    : 'bg-slate-200/70 dark:bg-slate-900/80 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="relative lg:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by quote or author..."
            className="w-full min-h-[44px] pl-10 pr-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No quotes or statuses match this filter yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const isSaved = savedIds.includes(item.id);
            const isCopied = copiedId === item.id;
            return (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <p className="text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                    “{item.text}”
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <span>{item.author}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{item.category}</span>
                    {item.isCustom && (
                      <>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="text-violet-600 dark:text-indigo-300 font-medium">
                          Personal
                        </span>
                      </>
                    )}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-slate-800/70">
                  <button
                    type="button"
                    onClick={() => void handleCopy(item)}
                    className="min-h-[40px] px-3.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 inline-flex items-center gap-1.5 transition-colors"
                  >
                    {isCopied ? (
                      <Check className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    <span>{isCopied ? 'Copied' : 'Copy'}</span>
                  </button>

                  <div className="flex items-center gap-1">
                    {item.isCustom && (
                      <button
                        type="button"
                        onClick={() => void onDeleteCustomStatus(item.id)}
                        aria-label="Delete custom status"
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void onToggleFavorite(item.id)}
                      aria-label={isSaved ? 'Remove from favorites' : 'Save to favorites'}
                      className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                        isSaved
                          ? 'bg-violet-600/15 text-violet-600 dark:text-indigo-300'
                          : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-white/10'
                      }`}
                    >
                      <Bookmark
                        className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
                      />
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Add Custom Status Modal */}
      <AnimatePresence>
        {isAddOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setIsAddOpen(false)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#0e1222] border border-slate-200 dark:border-violet-500/20 p-6 shadow-2xl"
            >
              <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {t.statuses.addCustom}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateCustom} className="space-y-4">
                <div>
                  <label
                    htmlFor="custom-quote"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Status or Quote Text
                  </label>
                  <textarea
                    id="custom-quote"
                    rows={3}
                    value={text}
                    onChange={(e) => {
                      setText(e.target.value);
                      if (textError) setTextError('');
                    }}
                    placeholder="Write a thought worth keeping..."
                    className="w-full p-3.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
                  />
                  {textError && <p className="mt-1 text-xs text-rose-500">{textError}</p>}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="custom-author"
                      className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      Author (Optional)
                    </label>
                    <input
                      id="custom-author"
                      type="text"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      placeholder="Your name"
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="custom-category"
                      className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      Category
                    </label>
                    <select
                      id="custom-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as StatusCategory)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="min-h-[44px] px-5 rounded-xl text-sm font-semibold text-slate-500 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-[44px] px-6 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-semibold"
                  >
                    {submitting ? 'Saving...' : 'Save Status'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
