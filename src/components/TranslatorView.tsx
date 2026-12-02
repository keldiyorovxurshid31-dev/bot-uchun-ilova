import { useState } from 'react';
import { ArrowLeftRight, Check, Copy, Languages, Loader2, Trash2 } from 'lucide-react';
import type { TranslationRecord, UsageStats } from '../types';
import type { Translations } from '../i18n';
import { useToast } from './ToastProvider';

interface TranslatorViewProps {
  history: TranslationRecord[];
  t: Translations;
  onTranslated: (record: TranslationRecord, stats: UsageStats) => void;
  onDeleteHistory: (id: string) => Promise<void>;
}

const LANGUAGES = [
  'English',
  'Uzbek',
  'Spanish',
  'French',
  'German',
  'Japanese',
  'Korean',
  'Arabic',
  'Turkish',
  'Russian',
  'Chinese (Simplified)',
  'Italian',
  'Portuguese',
  'Hindi',
];

const QUICK_PHRASES = [
  'Good morning! Let us plan today’s priorities.',
  'Where can I find the nearest train station?',
  'Thank you very much for your thoughtful help.',
];

export function TranslatorView({
  history,
  t,
  onTranslated,
  onDeleteHistory,
}: TranslatorViewProps) {
  const { showToast } = useToast();
  const [sourceLang, setSourceLang] = useState('Auto Detect');
  const [targetLang, setTargetLang] = useState('Uzbek');
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [detectedSource, setDetectedSource] = useState('');
  const [pronunciation, setPronunciation] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSwap = () => {
    if (sourceLang === 'Auto Detect') {
      const nextSource = targetLang;
      setSourceLang(nextSource);
      setTargetLang('English');
    } else {
      const prevSource = sourceLang;
      setSourceLang(targetLang);
      setTargetLang(prevSource);
    }
    if (translatedText) {
      setSourceText(translatedText);
      setTranslatedText(sourceText);
    }
  };

  const handleTranslate = async () => {
    const text = sourceText.trim();
    if (!text) {
      showToast('Enter text to translate first.', 'error');
      return;
    }
    if (text.length > 2000) {
      showToast('Text exceeds the 2000-character limit.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          sourceLang,
          targetLang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Translation request failed.', 'error');
        return;
      }

      const record = data.record as TranslationRecord;
      setTranslatedText(record.translatedText);
      setDetectedSource(record.sourceLang);
      setPronunciation(record.pronunciation ?? '');
      onTranslated(record, data.stats as UsageStats);
      showToast('Translation complete.', 'success');
    } catch {
      showToast('Network error while translating.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      showToast('Translated text copied.', 'success');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Unable to copy translation.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          {t.translator.title}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {t.translator.subtitle}
        </p>
      </div>

      {/* Language Bar */}
      <div className="glass-card rounded-3xl p-4 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div>
            <label
              htmlFor="source-lang"
              className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5"
            >
              From
            </label>
            <select
              id="source-lang"
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <option value="Auto Detect">Auto Detect</option>
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap languages"
            className="min-h-[44px] min-w-[44px] sm:mt-5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-violet-600 dark:hover:text-indigo-300 transition-colors mx-auto"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>

          <div>
            <label
              htmlFor="target-lang"
              className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5"
            >
              To
            </label>
            <select
              id="target-lang"
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dual Text Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Source Text
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {sourceText.length}/2000
              </span>
            </div>
            <textarea
              rows={5}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="Type or paste any text to translate..."
              className="w-full p-4 rounded-2xl bg-slate-100/90 dark:bg-[#080b18] border border-slate-200 dark:border-slate-800 text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
            />
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PHRASES.map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => setSourceText(phrase)}
                  className="min-h-[34px] px-3 rounded-xl bg-slate-100 dark:bg-slate-900 text-xs text-slate-600 dark:text-slate-300 hover:bg-violet-500/10 truncate max-w-full"
                >
                  {phrase}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {detectedSource ? `Translated from ${detectedSource}` : 'Translated Output'}
              </span>
              {translatedText && (
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="min-h-[32px] px-3 rounded-xl text-xs font-semibold text-violet-600 dark:text-indigo-300 hover:bg-violet-500/10 inline-flex items-center gap-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : t.translator.copyResult}</span>
                </button>
              )}
            </div>
            <div className="min-h-[154px] p-4 rounded-2xl bg-slate-100/70 dark:bg-[#080b18]/80 border border-slate-200 dark:border-violet-500/20 flex flex-col justify-between">
              {loading ? (
                <div className="flex items-center gap-2.5 text-sm text-violet-600 dark:text-indigo-300 my-auto">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t.translator.translating}</span>
                </div>
              ) : translatedText ? (
                <div className="space-y-2">
                  <p className="text-sm sm:text-base text-slate-900 dark:text-white leading-relaxed whitespace-pre-wrap">
                    {translatedText}
                  </p>
                  {pronunciation && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                      Pronunciation: {pronunciation}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-slate-400 dark:text-slate-500 my-auto">
                  Your translation will appear here.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Action Row */}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              setSourceText('');
              setTranslatedText('');
              setDetectedSource('');
              setPronunciation('');
            }}
            className="min-h-[44px] px-5 rounded-2xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10"
          >
            {t.translator.clear}
          </button>
          <button
            type="button"
            onClick={() => void handleTranslate()}
            disabled={loading}
            className="min-h-[46px] px-6 rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-lg shadow-violet-600/25 hover:opacity-95 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Languages className="w-4 h-4" />
            )}
            <span>{loading ? t.translator.translating : t.translator.translateBtn}</span>
          </button>
        </div>
      </div>

      {/* Persisted Translation History */}
      {history.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            Recent Translations
          </h3>
          <div className="glass-card rounded-2xl divide-y divide-slate-200/70 dark:divide-slate-800/70">
            {history.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="p-4 flex items-start justify-between gap-4"
              >
                <button
                  type="button"
                  onClick={() => {
                    setSourceText(item.sourceText);
                    setTranslatedText(item.translatedText);
                    setTargetLang(item.targetLang);
                    setDetectedSource(item.sourceLang);
                    setPronunciation(item.pronunciation ?? '');
                  }}
                  className="text-left flex-1 min-w-0 space-y-1"
                >
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.sourceLang} → {item.targetLang}
                  </p>
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                    {item.sourceText}
                  </p>
                  <p className="text-sm text-violet-600 dark:text-indigo-300 truncate">
                    {item.translatedText}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => void onDeleteHistory(item.id)}
                  aria-label="Remove translation history item"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-500 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
