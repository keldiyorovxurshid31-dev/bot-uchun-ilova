import { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Eye, EyeOff, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { Translations } from '../i18n';
import { useToast } from './ToastProvider';

interface PasswordGenViewProps {
  t: Translations;
  onTrackPassword: () => void;
}

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.?';
const AMBIGUOUS = new Set(['0', 'O', '1', 'l', 'I']);

function secureRandomInt(max: number): number {
  const arr = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  let val = 0;
  do {
    crypto.getRandomValues(arr);
    val = arr[0];
  } while (val >= limit);
  return val % max;
}

export function PasswordGenView({ t, onTrackPassword }: PasswordGenViewProps) {
  const { showToast } = useToast();
  const [length, setLength] = useState(18);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [password, setPassword] = useState('');
  const [revealed, setRevealed] = useState(true);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  const buildPassword = useCallback(
    (track: boolean) => {
      const pools: string[] = [];
      const filterChars = (str: string) =>
        excludeAmbiguous ? [...str].filter((c) => !AMBIGUOUS.has(c)).join('') : str;

      if (useUpper) pools.push(filterChars(UPPER));
      if (useLower) pools.push(filterChars(LOWER));
      if (useNumbers) pools.push(filterChars(NUMBERS));
      if (useSymbols) pools.push(filterChars(SYMBOLS));

      if (pools.length === 0) {
        showToast('Enable at least one character type.', 'error');
        return;
      }

      const fullPool = pools.join('');
      const chars: string[] = [];

      // Guarantee at least one character from each active pool
      for (const pool of pools) {
        chars.push(pool[secureRandomInt(pool.length)]);
      }
      while (chars.length < length) {
        chars.push(fullPool[secureRandomInt(fullPool.length)]);
      }

      // Fisher-Yates shuffle
      for (let i = chars.length - 1; i > 0; i -= 1) {
        const j = secureRandomInt(i + 1);
        [chars[i], chars[j]] = [chars[j], chars[i]];
      }

      const next = chars.join('');
      setPassword(next);
      setCopied(false);
      setHistory((prev) => [next, ...prev.filter((p) => p !== next)].slice(0, 5));
      if (track) {
        onTrackPassword();
      }
    },
    [length, useUpper, useLower, useNumbers, useSymbols, excludeAmbiguous, onTrackPassword, showToast]
  );

  useEffect(() => {
    buildPassword(false);
  }, [buildPassword]);

  // Calculate entropy bits
  const poolSize =
    (useUpper ? 26 : 0) +
    (useLower ? 26 : 0) +
    (useNumbers ? 10 : 0) +
    (useSymbols ? SYMBOLS.length : 0);
  const entropy = poolSize > 0 ? Math.round(length * Math.log2(poolSize)) : 0;

  const strength =
    entropy >= 90
      ? { label: 'Very Strong', color: 'bg-emerald-500', text: 'text-emerald-500 dark:text-emerald-400', pct: 100 }
      : entropy >= 65
        ? { label: 'Strong', color: 'bg-blue-500', text: 'text-blue-500 dark:text-blue-400', pct: 76 }
        : entropy >= 45
          ? { label: 'Fair', color: 'bg-amber-500', text: 'text-amber-500 dark:text-amber-400', pct: 52 }
          : { label: 'Weak', color: 'bg-rose-500', text: 'text-rose-500 dark:text-rose-400', pct: 28 };

  const handleTogglePool = (
    current: boolean,
    setter: (val: boolean) => void
  ) => {
    const activeCount = [useUpper, useLower, useNumbers, useSymbols].filter(Boolean).length;
    if (current && activeCount <= 1) {
      showToast('At least one character group must stay enabled.', 'error');
      return;
    }
    setter(!current);
  };

  const handleCopy = async (value = password) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      showToast('Password copied to clipboard.', 'success');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Unable to copy password.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          {t.password.title}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {t.password.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="glass-card rounded-3xl p-6 lg:col-span-7 space-y-6">
          {/* Output box */}
          <div className="rounded-2xl bg-slate-100 dark:bg-[#080b18] border border-slate-200 dark:border-violet-500/20 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="font-mono text-lg sm:text-xl font-semibold text-slate-900 dark:text-white break-all select-all leading-relaxed">
                {revealed ? password : '•'.repeat(password.length)}
              </p>
              <button
                type="button"
                onClick={() => setRevealed((r) => !r)}
                aria-label={revealed ? 'Hide password' : 'Show password'}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/10 shrink-0"
              >
                {revealed ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <div className="space-y-2">
              <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${strength.color}`}
                  style={{ width: `${strength.pct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className={`inline-flex items-center gap-1.5 font-semibold ${strength.text}`}>
                  {entropy >= 65 ? (
                    <ShieldCheck className="w-4 h-4" />
                  ) : (
                    <ShieldAlert className="w-4 h-4" />
                  )}
                  {strength.label}
                </span>
                <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {entropy} bits entropy
                </span>
              </div>
            </div>
          </div>

          {/* Length Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="pw-length"
                className="text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                {t.password.length}
              </label>
              <span className="font-mono text-base font-bold tabular-nums text-violet-600 dark:text-indigo-300">
                {length}
              </span>
            </div>
            <input
              id="pw-length"
              type="range"
              min={8}
              max={64}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              className="w-full h-2 accent-violet-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 tabular-nums">
              <span>8</span>
              <span>24</span>
              <span>48</span>
              <span>64</span>
            </div>
          </div>

          {/* Character Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                label: 'Uppercase (A-Z)',
                checked: useUpper,
                toggle: () => handleTogglePool(useUpper, setUseUpper),
              },
              {
                label: 'Lowercase (a-z)',
                checked: useLower,
                toggle: () => handleTogglePool(useLower, setUseLower),
              },
              {
                label: 'Numbers (0-9)',
                checked: useNumbers,
                toggle: () => handleTogglePool(useNumbers, setUseNumbers),
              },
              {
                label: 'Symbols (!@#$)',
                checked: useSymbols,
                toggle: () => handleTogglePool(useSymbols, setUseSymbols),
              },
              {
                label: 'Avoid Ambiguous (0O1lI)',
                checked: excludeAmbiguous,
                toggle: () => setExcludeAmbiguous((v) => !v),
              },
            ].map((opt) => (
              <label
                key={opt.label}
                className="flex items-center justify-between min-h-[46px] px-4 rounded-xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 cursor-pointer"
              >
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  {opt.label}
                </span>
                <input
                  type="checkbox"
                  checked={opt.checked}
                  onChange={opt.toggle}
                  className="w-5 h-5 accent-violet-600 rounded"
                />
              </label>
            ))}
          </div>

          {/* Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => buildPassword(true)}
              className="min-h-[48px] rounded-2xl bg-slate-900 dark:bg-white/10 text-white text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.99] transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{t.password.generate}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="min-h-[48px] rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-violet-600/25 hover:opacity-95 active:scale-[0.99] transition-all"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? t.password.copied : t.password.copy}</span>
            </button>
          </div>
        </div>

        {/* Session Recent Passwords */}
        <div className="glass-card rounded-3xl p-6 lg:col-span-5 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Recent Session Passwords
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Kept temporarily in memory during this session only.
            </p>
          </div>

          <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
            {history.map((pw, idx) => (
              <div
                key={`${pw}_${idx}`}
                className="py-3 flex items-center justify-between gap-3"
              >
                <span className="font-mono text-xs sm:text-sm text-slate-700 dark:text-slate-300 truncate">
                  {revealed ? pw : '••••••••••••••'}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy(pw)}
                  aria-label="Copy recent password"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:text-violet-600 dark:hover:text-violet-300 hover:bg-violet-500/10 shrink-0"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
