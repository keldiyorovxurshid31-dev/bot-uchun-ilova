import { useState } from 'react';
import { Copy, Dice5, ListChecks, Plus, Shuffle, Trash2, Users } from 'lucide-react';
import { motion } from 'motion/react';
import type { Translations } from '../i18n';
import { useToast } from './ToastProvider';

interface RandomToolsViewProps {
  t: Translations;
  onTrackPick: () => void;
}

export function RandomToolsView({ t, onTrackPick }: RandomToolsViewProps) {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'number' | 'name' | 'choice'>('number');

  // 1. Number Generator state
  const [minVal, setMinVal] = useState('1');
  const [maxVal, setMaxVal] = useState('100');
  const [countVal, setCountVal] = useState('1');
  const [uniqueOnly, setUniqueOnly] = useState(true);
  const [numberResults, setNumberResults] = useState<number[]>([]);
  const [isRollingNum, setIsRollingNum] = useState(false);

  // 2. Name Picker state
  const [names, setNames] = useState<string[]>([
    'Sofia',
    'Liam',
    'Maya',
    'Noah',
    'Amir',
    'Elena',
  ]);
  const [nameInput, setNameInput] = useState('');
  const [removeAfterPick, setRemoveAfterPick] = useState(false);
  const [pickedName, setPickedName] = useState<string | null>(null);
  const [isPickingName, setIsPickingName] = useState(false);

  // 3. Choice Selector state
  const [choices, setChoices] = useState<string[]>([
    'Deep Work Session',
    'Take a 20m Walk',
    'Read 15 Pages',
    'Cook Something Fresh',
  ]);
  const [choiceInput, setChoiceInput] = useState('');
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [choiceHistory, setChoiceHistory] = useState<string[]>([]);
  const [isChoosing, setIsChoosing] = useState(false);

  const handleGenerateNumbers = () => {
    const min = Number(minVal);
    const max = Number(maxVal);
    const count = Number(countVal);

    if (!Number.isInteger(min) || !Number.isInteger(max)) {
      showToast('Minimum and maximum must be whole integers.', 'error');
      return;
    }
    if (min >= max) {
      showToast('Minimum must be smaller than maximum.', 'error');
      return;
    }
    if (!Number.isInteger(count) || count < 1 || count > 12) {
      showToast('Quantity must be between 1 and 12.', 'error');
      return;
    }
    const range = max - min + 1;
    if (uniqueOnly && count > range) {
      showToast(`Range only has ${range} unique numbers available.`, 'error');
      return;
    }

    setIsRollingNum(true);
    window.setTimeout(() => {
      const generated: number[] = [];
      if (uniqueOnly) {
        const used = new Set<number>();
        while (generated.length < count) {
          const val = Math.floor(Math.random() * range) + min;
          if (!used.has(val)) {
            used.add(val);
            generated.push(val);
          }
        }
      } else {
        for (let i = 0; i < count; i += 1) {
          generated.push(Math.floor(Math.random() * range) + min);
        }
      }
      setNumberResults(generated);
      setIsRollingNum(false);
      onTrackPick();
      showToast('Random numbers generated.', 'success');
    }, 240);
  };

  const handleAddName = () => {
    const entries = nameInput
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (entries.length === 0) {
      showToast('Enter at least one name to add.', 'error');
      return;
    }
    setNames((prev) => Array.from(new Set([...prev, ...entries])).slice(0, 60));
    setNameInput('');
    showToast(`Added ${entries.length} name${entries.length > 1 ? 's' : ''}.`, 'success');
  };

  const handlePickName = () => {
    if (names.length < 2) {
      showToast('Add at least 2 names to pick a winner.', 'error');
      return;
    }
    setIsPickingName(true);
    let ticks = 0;
    const interval = window.setInterval(() => {
      const preview = names[Math.floor(Math.random() * names.length)];
      setPickedName(preview);
      ticks += 1;
      if (ticks >= 8) {
        window.clearInterval(interval);
        const winner = names[Math.floor(Math.random() * names.length)];
        setPickedName(winner);
        if (removeAfterPick) {
          setNames((prev) => prev.filter((n) => n !== winner));
        }
        setIsPickingName(false);
        onTrackPick();
        showToast(`Selected: ${winner}`, 'success');
      }
    }, 55);
  };

  const handleAddChoice = () => {
    const trimmed = choiceInput.trim();
    if (trimmed.length < 1) {
      showToast('Enter an option before adding.', 'error');
      return;
    }
    if (choices.includes(trimmed)) {
      showToast('This choice is already in your list.', 'info');
      return;
    }
    setChoices((prev) => [...prev, trimmed].slice(0, 30));
    setChoiceInput('');
  };

  const handleSelectChoice = () => {
    if (choices.length < 2) {
      showToast('Add at least 2 choices to decide.', 'error');
      return;
    }
    setIsChoosing(true);
    window.setTimeout(() => {
      const winner = choices[Math.floor(Math.random() * choices.length)];
      setSelectedChoice(winner);
      setChoiceHistory((prev) => [winner, ...prev].slice(0, 5));
      setIsChoosing(false);
      onTrackPick();
      showToast(`Choice picked: ${winner}`, 'success');
    }, 260);
  };

  const copyText = async (val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      showToast('Copied to clipboard.', 'success');
    } catch {
      showToast('Unable to copy automatically.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          {t.random.title}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {t.random.subtitle}
        </p>
      </div>

      {/* Sub-tool segmented selector */}
      <div className="inline-flex p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-900/80 border border-slate-300/60 dark:border-slate-800">
        {(
          [
            { id: 'number', label: t.random.numberTab, icon: Dice5 },
            { id: 'name', label: t.random.nameTab, icon: Users },
            { id: 'choice', label: t.random.choiceTab, icon: ListChecks },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
                active
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'number' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          <div className="glass-card rounded-3xl p-6 lg:col-span-6 space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="rng-min"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Min
                </label>
                <input
                  id="rng-min"
                  type="number"
                  value={minVal}
                  onChange={(e) => setMinVal(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 font-mono text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
              <div>
                <label
                  htmlFor="rng-max"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Max
                </label>
                <input
                  id="rng-max"
                  type="number"
                  value={maxVal}
                  onChange={(e) => setMaxVal(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 font-mono text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
              <div>
                <label
                  htmlFor="rng-count"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Count
                </label>
                <input
                  id="rng-count"
                  type="number"
                  min={1}
                  max={12}
                  value={countVal}
                  onChange={(e) => setCountVal(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 font-mono text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>

            <label className="flex items-center justify-between min-h-[44px] px-3.5 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 cursor-pointer">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Unique numbers only
              </span>
              <input
                type="checkbox"
                checked={uniqueOnly}
                onChange={(e) => setUniqueOnly(e.target.checked)}
                className="w-5 h-5 accent-violet-600 rounded"
              />
            </label>

            <button
              type="button"
              onClick={handleGenerateNumbers}
              disabled={isRollingNum}
              className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-violet-600/25 hover:opacity-95 active:scale-[0.99] transition-all"
            >
              <Shuffle className={`w-4 h-4 ${isRollingNum ? 'animate-spin' : ''}`} />
              <span>{t.random.generate}</span>
            </button>
          </div>

          <div className="glass-card rounded-3xl p-6 lg:col-span-6 flex flex-col justify-between min-h-[220px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Result
              </span>
              {numberResults.length > 0 && (
                <button
                  type="button"
                  onClick={() => void copyText(numberResults.join(', '))}
                  className="min-h-[36px] px-3 rounded-xl text-xs font-semibold text-violet-600 dark:text-indigo-300 hover:bg-violet-500/10 flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </button>
              )}
            </div>

            <div className="py-6 flex flex-wrap items-center justify-center gap-3">
              {numberResults.length === 0 ? (
                <p className="text-sm text-slate-400 dark:text-slate-500">
                  Set your bounds and roll to generate numbers.
                </p>
              ) : (
                numberResults.map((num, idx) => (
                  <motion.div
                    key={`${num}_${idx}`}
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="min-w-[68px] h-16 px-4 rounded-2xl bg-gradient-to-br from-violet-600/15 to-blue-600/15 border border-violet-500/30 flex items-center justify-center font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white"
                  >
                    {num}
                  </motion.div>
                ))
              )}
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 text-center font-mono tabular-nums">
              Range: {minVal} to {maxVal}
            </p>
          </div>
        </motion.div>
      )}

      {activeTab === 'name' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          <div className="glass-card rounded-3xl p-6 lg:col-span-7 space-y-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddName();
                  }
                }}
                placeholder="Add name or comma-separated list..."
                className="flex-1 min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
              <button
                type="button"
                onClick={handleAddName}
                className="min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-white/10 text-white text-sm font-semibold flex items-center gap-1.5 hover:opacity-90 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>

            <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-1">
              {names.map((name) => (
                <div
                  key={name}
                  className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200"
                >
                  <span>{name}</span>
                  <button
                    type="button"
                    onClick={() => setNames((prev) => prev.filter((n) => n !== name))}
                    aria-label={`Remove ${name}`}
                    className="min-h-[28px] min-w-[28px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <label className="flex items-center justify-between min-h-[44px] px-3.5 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 cursor-pointer">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Remove winner after picking
              </span>
              <input
                type="checkbox"
                checked={removeAfterPick}
                onChange={(e) => setRemoveAfterPick(e.target.checked)}
                className="w-5 h-5 accent-violet-600 rounded"
              />
            </label>

            <button
              type="button"
              onClick={handlePickName}
              disabled={isPickingName}
              className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-violet-600/25 hover:opacity-95 active:scale-[0.99]"
            >
              <Users className="w-4 h-4" />
              <span>{isPickingName ? 'Selecting...' : t.random.pickWinner}</span>
            </button>
          </div>

          <div className="glass-card rounded-3xl p-6 lg:col-span-5 flex flex-col items-center justify-center text-center min-h-[240px] space-y-4">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Selected Name
            </p>
            <div className="min-h-[72px] flex items-center justify-center">
              {pickedName ? (
                <p className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-violet-500 to-blue-500 bg-clip-text text-transparent">
                  {pickedName}
                </p>
              ) : (
                <p className="text-sm text-slate-400 dark:text-slate-500">
                  Ready with {names.length} participants
                </p>
              )}
            </div>
            {pickedName && !isPickingName && (
              <button
                type="button"
                onClick={() => void copyText(pickedName)}
                className="min-h-[40px] px-4 rounded-xl text-xs font-semibold text-violet-600 dark:text-indigo-300 hover:bg-violet-500/10 flex items-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy Name
              </button>
            )}
          </div>
        </motion.div>
      )}

      {activeTab === 'choice' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          <div className="glass-card rounded-3xl p-6 lg:col-span-7 space-y-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={choiceInput}
                onChange={(e) => setChoiceInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddChoice();
                  }
                }}
                placeholder="Add a choice or decision option..."
                className="flex-1 min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
              <button
                type="button"
                onClick={handleAddChoice}
                className="min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-white/10 text-white text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setChoices(['Yes', 'No', 'Maybe Later'])}
                className="min-h-[36px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-violet-500/10"
              >
                Preset: Yes / No / Maybe
              </button>
              <button
                type="button"
                onClick={() =>
                  setChoices(['Homemade Pasta', 'Grilled Salmon', 'Tacos', 'Sushi Bowl'])
                }
                className="min-h-[36px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-violet-500/10"
              >
                Preset: Dinner Ideas
              </button>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto">
              {choices.map((choice) => (
                <div
                  key={choice}
                  className={`flex items-center justify-between px-4 py-2.5 rounded-xl border transition-colors ${
                    selectedChoice === choice
                      ? 'bg-violet-600/15 border-violet-500/40 text-slate-900 dark:text-white font-semibold'
                      : 'bg-slate-100/70 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="text-sm truncate">{choice}</span>
                  <button
                    type="button"
                    onClick={() => setChoices((prev) => prev.filter((c) => c !== choice))}
                    aria-label={`Delete option ${choice}`}
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleSelectChoice}
              disabled={isChoosing}
              className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-violet-600/25 hover:opacity-95"
            >
              <ListChecks className="w-4 h-4" />
              <span>{isChoosing ? 'Choosing...' : t.random.chooseOne}</span>
            </button>
          </div>

          <div className="glass-card rounded-3xl p-6 lg:col-span-5 flex flex-col justify-between min-h-[240px]">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Decision Result
              </p>
              <div className="mt-6 min-h-[64px] flex items-center">
                {selectedChoice ? (
                  <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-tight">
                    {selectedChoice}
                  </p>
                ) : (
                  <p className="text-sm text-slate-400 dark:text-slate-500">
                    Press select to pick randomly from your list.
                  </p>
                )}
              </div>
            </div>

            {choiceHistory.length > 0 && (
              <div className="pt-4 border-t border-slate-200/70 dark:border-slate-800">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                  Recent Picks
                </p>
                <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  {choiceHistory.map((item, i) => (
                    <div key={`${item}_${i}`} className="truncate">
                      {i + 1}. {item}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
