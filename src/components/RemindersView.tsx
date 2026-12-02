import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ReminderItem, ReminderPriority } from '../types';
import type { Translations } from '../i18n';
import { useToast } from './ToastProvider';

interface RemindersViewProps {
  reminders: ReminderItem[];
  t: Translations;
  onCreate: (payload: {
    title: string;
    date: string;
    time: string;
    priority: ReminderPriority;
    notes: string;
  }) => Promise<boolean>;
  onUpdate: (
    id: string,
    payload: Partial<{
      title: string;
      date: string;
      time: string;
      priority: ReminderPriority;
      notes: string;
      completed: boolean;
    }>
  ) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
}

function getTodayDateString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export function RemindersView({
  reminders,
  t,
  onCreate,
  onUpdate,
  onDelete,
}: RemindersViewProps) {
  const { showToast } = useToast();
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed'>('all');
  const [search, setSearch] = useState('');

  // Form modal state (used for both Add & Edit)
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(getTodayDateString());
  const [time, setTime] = useState('12:00');
  const [priority, setPriority] = useState<ReminderPriority>('normal');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const openAddModal = () => {
    setEditingId(null);
    setTitle('');
    setDate(getTodayDateString());
    setTime('12:00');
    setPriority('normal');
    setNotes('');
    setFieldErrors({});
    setIsFormOpen(true);
  };

  const openEditModal = (item: ReminderItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setDate(item.date);
    setTime(item.time);
    setPriority(item.priority);
    setNotes(item.notes);
    setFieldErrors({});
    setIsFormOpen(true);
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    const trimmed = title.trim();
    if (trimmed.length < 2) {
      errors.title = 'Enter at least 2 characters for the reminder title.';
    } else if (trimmed.length > 120) {
      errors.title = 'Title cannot exceed 120 characters.';
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      errors.date = 'Choose a valid date.';
    }
    if (!/^\d{2}:\d{2}$/.test(time)) {
      errors.time = 'Choose a valid time.';
    }
    if (notes.trim().length > 300) {
      errors.notes = 'Notes cannot exceed 300 characters.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      showToast('Please fix the highlighted fields.', 'error');
      return;
    }
    setSubmitting(true);
    let ok = false;
    if (editingId) {
      ok = await onUpdate(editingId, {
        title: title.trim(),
        date,
        time,
        priority,
        notes: notes.trim(),
      });
    } else {
      ok = await onCreate({
        title: title.trim(),
        date,
        time,
        priority,
        notes: notes.trim(),
      });
    }
    setSubmitting(false);
    if (ok) {
      setIsFormOpen(false);
    }
  };

  const filteredReminders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reminders
      .filter((r) => {
        if (filter === 'upcoming' && r.completed) return false;
        if (filter === 'completed' && !r.completed) return false;
        if (q && !r.title.toLowerCase().includes(q) && !r.notes.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`);
      });
  }, [reminders, filter, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {t.reminders.title}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t.reminders.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-semibold shadow-lg shadow-violet-600/25 hover:opacity-95 active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t.reminders.addReminder}</span>
        </button>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="inline-flex p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-900/80 border border-slate-300/60 dark:border-slate-800 self-start">
          {(['all', 'upcoming', 'completed'] as const).map((tab) => {
            const active = filter === tab;
            const label =
              tab === 'all'
                ? t.reminders.all
                : tab === 'upcoming'
                  ? t.reminders.upcoming
                  : t.reminders.completed;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`min-h-[38px] px-4 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="relative flex-1 sm:max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reminders..."
            className="w-full min-h-[44px] pl-10 pr-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>
      </div>

      {/* Reminders List */}
      <div className="space-y-3">
        {filteredReminders.length === 0 ? (
          <div className="glass-card rounded-3xl p-10 text-center space-y-3">
            <p className="text-sm text-slate-500 dark:text-slate-400">{t.reminders.empty}</p>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-2xl bg-slate-900 dark:bg-white/10 text-white text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              <Plus className="w-4 h-4" />
              <span>{t.reminders.addReminder}</span>
            </button>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {filteredReminders.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className="glass-card rounded-2xl p-4 sm:p-5 flex items-start gap-3.5"
              >
                <button
                  type="button"
                  onClick={() => void onUpdate(item.id, { completed: !item.completed })}
                  aria-label={`Toggle "${item.title}"`}
                  className="min-h-[44px] min-w-[44px] -m-1.5 flex items-center justify-center rounded-xl hover:bg-violet-500/10 transition-colors shrink-0"
                >
                  <span
                    className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                      item.completed
                        ? 'bg-gradient-to-br from-violet-600 to-blue-600 border-transparent text-white'
                        : 'border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    {item.completed && <Check className="w-4 h-4" />}
                  </span>
                </button>

                <div className="flex-1 min-w-0">
                  <p
                    className={`text-base font-semibold leading-snug ${
                      item.completed
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {item.title}
                  </p>
                  {item.notes && (
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 break-words">
                      {item.notes}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                      {item.date}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {item.time}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        item.priority === 'urgent'
                          ? 'text-rose-500 dark:text-rose-400 font-semibold'
                          : item.priority === 'important'
                            ? 'text-violet-600 dark:text-violet-400 font-semibold'
                            : ''
                      }
                    >
                      {item.priority}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    aria-label={`Edit "${item.title}"`}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-300 hover:bg-violet-500/10 transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDelete(item.id)}
                    aria-label={`Delete "${item.title}"`}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Add / Edit Modal / Mobile Bottom Sheet */}
      <AnimatePresence>
        {isFormOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setIsFormOpen(false)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#0e1222] border border-slate-200 dark:border-violet-500/20 p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {editingId ? t.reminders.editReminder : t.reminders.addReminder}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  aria-label="Close form"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="rem-title"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    {t.reminders.titleLabel}
                  </label>
                  <input
                    id="rem-title"
                    type="text"
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (fieldErrors.title) setFieldErrors((p) => ({ ...p, title: '' }));
                    }}
                    placeholder={t.reminders.titlePlaceholder}
                    className="w-full min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                  {fieldErrors.title && (
                    <p className="mt-1 text-xs text-rose-500">{fieldErrors.title}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="rem-date"
                      className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      {t.reminders.dateLabel}
                    </label>
                    <input
                      id="rem-date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                    {fieldErrors.date && (
                      <p className="mt-1 text-xs text-rose-500">{fieldErrors.date}</p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="rem-time"
                      className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      {t.reminders.timeLabel}
                    </label>
                    <input
                      id="rem-time"
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                    {fieldErrors.time && (
                      <p className="mt-1 text-xs text-rose-500">{fieldErrors.time}</p>
                    )}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    {t.reminders.priorityLabel}
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['normal', 'important', 'urgent'] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPriority(p)}
                        className={`min-h-[42px] rounded-xl text-xs font-semibold capitalize border transition-all ${
                          priority === p
                            ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white border-transparent'
                            : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rem-notes"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    {t.reminders.notesLabel}
                  </label>
                  <textarea
                    id="rem-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t.reminders.notesPlaceholder}
                    className="w-full p-3.5 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
                  />
                  {fieldErrors.notes && (
                    <p className="mt-1 text-xs text-rose-500">{fieldErrors.notes}</p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="min-h-[44px] px-5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    {t.reminders.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-[44px] px-6 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-semibold shadow-lg shadow-violet-600/25 hover:opacity-95 disabled:opacity-50 transition-opacity"
                  >
                    {submitting ? 'Saving...' : t.reminders.save}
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
