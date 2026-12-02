import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  LifeAppDatabase,
  ReminderItem,
  ReminderPriority,
  StatusCategory,
  StatusItem,
  ThemeMode,
  AppLanguage,
} from './src/types.ts';

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'life-app-db.json');

const ALLOWED_PRIORITIES: ReminderPriority[] = ['normal', 'important', 'urgent'];
const ALLOWED_THEMES: ThemeMode[] = ['dark', 'light'];
const ALLOWED_LANGUAGES: AppLanguage[] = ['en', 'uz', 'es', 'fr'];
const ALLOWED_AVATARS = ['emblem', 'violet', 'ocean', 'aurora'] as const;
const ALLOWED_CATEGORIES: StatusCategory[] = [
  'Motivation',
  'Focus',
  'Mindfulness',
  'Success',
  'Creativity',
  'Gratitude',
];

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function createInitialDb(): LifeAppDatabase {
  const today = getTodayDateString();
  const nowIso = new Date().toISOString();
  return {
    profile: {
      username: 'alex.rivera',
      fullName: 'Alex Rivera',
      role: 'Product Designer',
      bio: 'Designing calm everyday routines, focused sprints, and thoughtful tools.',
      avatarStyle: 'emblem',
      joinedAt: nowIso,
    },
    settings: {
      theme: 'dark',
      language: 'en',
      notificationsEnabled: true,
      soundEnabled: true,
      dailySummary: true,
    },
    reminders: [
      {
        id: 'rem_welcome_1',
        title: 'Morning deep work block',
        date: today,
        time: '09:30',
        priority: 'important',
        notes: 'Silence notifications and finish top priority deliverable.',
        completed: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'rem_welcome_2',
        title: 'Hydrate and afternoon walk',
        date: today,
        time: '15:00',
        priority: 'normal',
        notes: 'Step outside for 15 minutes of fresh air.',
        completed: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
    ],
    savedStatusIds: ['st_1', 'st_5'],
    customStatuses: [],
    translationHistory: [],
    stats: {
      remindersCompletedTotal: 0,
      passwordsGenerated: 0,
      randomPicks: 0,
      translationsDone: 0,
      quotesCopied: 0,
    },
  };
}

let writeQueue: Promise<void> = Promise.resolve();
let cachedDb: LifeAppDatabase | null = null;

async function ensureDb(): Promise<LifeAppDatabase> {
  if (cachedDb) return cachedDb;
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<LifeAppDatabase>;
    const defaults = createInitialDb();
    cachedDb = {
      profile: { ...defaults.profile, ...(parsed.profile ?? {}) },
      settings: { ...defaults.settings, ...(parsed.settings ?? {}) },
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : defaults.reminders,
      savedStatusIds: Array.isArray(parsed.savedStatusIds)
        ? parsed.savedStatusIds
        : defaults.savedStatusIds,
      customStatuses: Array.isArray(parsed.customStatuses)
        ? parsed.customStatuses
        : defaults.customStatuses,
      translationHistory: Array.isArray(parsed.translationHistory)
        ? parsed.translationHistory
        : defaults.translationHistory,
      stats: { ...defaults.stats, ...(parsed.stats ?? {}) },
    };
    return cachedDb;
  } catch {
    const initial = createInitialDb();
    cachedDb = initial;
    await persistDb(initial);
    return initial;
  }
}

async function persistDb(db: LifeAppDatabase): Promise<void> {
  cachedDb = db;
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmpPath = `${DB_FILE}.${crypto.randomUUID()}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
    await fs.rename(tmpPath, DB_FILE);
  });
  await writeQueue;
}

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

async function startServer() {
  await ensureDb();
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/state', async (_req: Request, res: Response) => {
    try {
      const db = await ensureDb();
      res.json(db);
    } catch {
      res.status(500).json({ error: 'Failed to load workspace state.' });
    }
  });

  app.post('/api/reminders', async (req: Request, res: Response) => {
    try {
      const db = await ensureDb();
      const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
      const date = typeof req.body?.date === 'string' ? req.body.date.trim() : '';
      const time = typeof req.body?.time === 'string' ? req.body.time.trim() : '';
      const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim() : '';
      const priority = ALLOWED_PRIORITIES.includes(req.body?.priority)
        ? (req.body.priority as ReminderPriority)
        : 'normal';

      if (title.length < 2 || title.length > 120) {
        res.status(400).json({ error: 'Title must be between 2 and 120 characters.' });
        return;
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        res.status(400).json({ error: 'Valid date (YYYY-MM-DD) is required.' });
        return;
      }
      if (!/^\d{2}:\d{2}$/.test(time)) {
        res.status(400).json({ error: 'Valid time (HH:MM) is required.' });
        return;
      }
      if (notes.length > 300) {
        res.status(400).json({ error: 'Notes must be 300 characters or fewer.' });
        return;
      }

      const nowIso = new Date().toISOString();
      const item: ReminderItem = {
        id: `rem_${crypto.randomUUID().slice(0, 10)}`,
        title,
        date,
        time,
        priority,
        notes,
        completed: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      db.reminders.unshift(item);
      await persistDb(db);
      res.status(201).json(item);
    } catch {
      res.status(500).json({ error: 'Failed to create reminder.' });
    }
  });

  app.patch('/api/reminders/:id', async (req: Request, res: Response) => {
    try {
      const db = await ensureDb();
      const idx = db.reminders.findIndex((r) => r.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Reminder not found.' });
        return;
      }

      const current = db.reminders[idx];
      const next: ReminderItem = { ...current, updatedAt: new Date().toISOString() };

      if (req.body?.title !== undefined) {
        const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
        if (title.length < 2 || title.length > 120) {
          res.status(400).json({ error: 'Title must be between 2 and 120 characters.' });
          return;
        }
        next.title = title;
      }
      if (req.body?.date !== undefined) {
        const date = typeof req.body.date === 'string' ? req.body.date.trim() : '';
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
          res.status(400).json({ error: 'Valid date (YYYY-MM-DD) is required.' });
          return;
        }
        next.date = date;
      }
      if (req.body?.time !== undefined) {
        const time = typeof req.body.time === 'string' ? req.body.time.trim() : '';
        if (!/^\d{2}:\d{2}$/.test(time)) {
          res.status(400).json({ error: 'Valid time (HH:MM) is required.' });
          return;
        }
        next.time = time;
      }
      if (req.body?.notes !== undefined) {
        const notes = typeof req.body.notes === 'string' ? req.body.notes.trim() : '';
        if (notes.length > 300) {
          res.status(400).json({ error: 'Notes must be 300 characters or fewer.' });
          return;
        }
        next.notes = notes;
      }
      if (req.body?.priority !== undefined) {
        if (!ALLOWED_PRIORITIES.includes(req.body.priority)) {
          res.status(400).json({ error: 'Invalid priority value.' });
          return;
        }
        next.priority = req.body.priority;
      }
      if (typeof req.body?.completed === 'boolean') {
        if (!current.completed && req.body.completed) {
          db.stats.remindersCompletedTotal += 1;
        }
        next.completed = req.body.completed;
      }

      db.reminders[idx] = next;
      await persistDb(db);
      res.json({ reminder: next, stats: db.stats });
    } catch {
      res.status(500).json({ error: 'Failed to update reminder.' });
    }
  });

  app.delete('/api/reminders/:id', async (req: Request, res: Response) => {
    try {
      const db = await ensureDb();
      const before = db.reminders.length;
      db.reminders = db.reminders.filter((r) => r.id !== req.params.id);
      if (db.reminders.length === before) {
        res.status(404).json({ error: 'Reminder not found.' });
        return;
      }
      await persistDb(db);
      res.json({ ok: true, id: req.params.id });
    } catch {
      res.status(500).json({ error: 'Failed to delete reminder.' });
    }
  });

  app.patch('/api/profile', async (req: Request, res: Response) => {
    try {
      const db = await ensureDb();
      const username =
        typeof req.body?.username === 'string'
          ? req.body.username.trim().toLowerCase()
          : db.profile.username;
      const fullName =
        typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : db.profile.fullName;
      const role = typeof req.body?.role === 'string' ? req.body.role.trim() : db.profile.role;
      const bio = typeof req.body?.bio === 'string' ? req.body.bio.trim() : db.profile.bio;
      const avatarStyle =
        req.body?.avatarStyle && ALLOWED_AVATARS.includes(req.body.avatarStyle)
          ? req.body.avatarStyle
          : db.profile.avatarStyle;

      if (!/^[a-z0-9._-]{2,30}$/.test(username)) {
        res.status(400).json({
          error: 'Username must be 2-30 characters using letters, numbers, dots, or underscores.',
        });
        return;
      }
      if (fullName.length < 2 || fullName.length > 50) {
        res.status(400).json({ error: 'Display name must be between 2 and 50 characters.' });
        return;
      }
      if (role.length > 50) {
        res.status(400).json({ error: 'Role must be 50 characters or fewer.' });
        return;
      }
      if (bio.length > 160) {
        res.status(400).json({ error: 'Bio must be 160 characters or fewer.' });
        return;
      }

      db.profile = {
        ...db.profile,
        username,
        fullName,
        role,
        bio,
        avatarStyle,
      };
      await persistDb(db);
      res.json(db.profile);
    } catch {
      res.status(500).json({ error: 'Failed to update profile.' });
    }
  });

  app.patch('/api/settings', async (req: Request, res: Response) => {
    try {
      const db = await ensureDb();
      const theme =
        req.body?.theme !== undefined
          ? ALLOWED_THEMES.includes(req.body.theme)
            ? (req.body.theme as ThemeMode)
            : null
          : db.settings.theme;
      const language =
        req.body?.language !== undefined
          ? ALLOWED_LANGUAGES.includes(req.body.language)
            ? (req.body.language as AppLanguage)
            : null
          : db.settings.language;

      if (!theme || !language) {
        res.status(400).json({ error: 'Invalid theme or language option.' });
        return;
      }

      db.settings = {
        theme,
        language,
        notificationsEnabled:
          typeof req.body?.notificationsEnabled === 'boolean'
            ? req.body.notificationsEnabled
            : db.settings.notificationsEnabled,
        soundEnabled:
          typeof req.body?.soundEnabled === 'boolean'
            ? req.body.soundEnabled
            : db.settings.soundEnabled,
        dailySummary:
          typeof req.body?.dailySummary === 'boolean'
            ? req.body.dailySummary
            : db.settings.dailySummary,
      };
      await persistDb(db);
      res.json(db.settings);
    } catch {
      res.status(500).json({ error: 'Failed to save settings.' });
    }
  });

  app.post('/api/statuses/favorite', async (req: Request, res: Response) => {
    try {
      const db = await ensureDb();
      const statusId = typeof req.body?.statusId === 'string' ? req.body.statusId.trim() : '';
      if (!statusId || statusId.length > 64) {
        res.status(400).json({ error: 'Invalid status identifier.' });
        return;
      }

      const exists = db.savedStatusIds.includes(statusId);
      if (exists) {
        db.savedStatusIds = db.savedStatusIds.filter((id) => id !== statusId);
      } else {
        db.savedStatusIds.unshift(statusId);
      }
      await persistDb(db);
      res.json({ savedStatusIds: db.savedStatusIds, isSaved: !exists });
    } catch {
      res.status(500).json({ error: 'Failed to update saved statuses.' });
    }
  });

  app.post('/api/statuses/custom', async (req: Request, res: Response) => {
    try {
      const db = await ensureDb();
      const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const author = typeof req.body?.author === 'string' ? req.body.author.trim() : '';
      const category = ALLOWED_CATEGORIES.includes(req.body?.category)
        ? (req.body.category as StatusCategory)
        : 'Motivation';

      if (text.length < 5 || text.length > 240) {
        res.status(400).json({ error: 'Status text must be between 5 and 240 characters.' });
        return;
      }
      if (author.length > 60) {
        res.status(400).json({ error: 'Author name must be 60 characters or fewer.' });
        return;
      }

      const item: StatusItem = {
        id: `custom_${crypto.randomUUID().slice(0, 10)}`,
        text,
        author: author || db.profile.fullName,
        category,
        isCustom: true,
        createdAt: new Date().toISOString(),
      };
      db.customStatuses.unshift(item);
      db.savedStatusIds.unshift(item.id);
      await persistDb(db);
      res.status(201).json({ item, savedStatusIds: db.savedStatusIds });
    } catch {
      res.status(500).json({ error: 'Failed to save custom status.' });
    }
  });

  app.delete('/api/statuses/custom/:id', async (req: Request, res: Response) => {
    try {
      const db = await ensureDb();
      const before = db.customStatuses.length;
      db.customStatuses = db.customStatuses.filter((s) => s.id !== req.params.id);
      if (db.customStatuses.length === before) {
        res.status(404).json({ error: 'Custom status not found.' });
        return;
      }
      db.savedStatusIds = db.savedStatusIds.filter((id) => id !== req.params.id);
      await persistDb(db);
      res.json({ ok: true, savedStatusIds: db.savedStatusIds });
    } catch {
      res.status(500).json({ error: 'Failed to delete custom status.' });
    }
  });

  app.post('/api/stats/track', async (req: Request, res: Response) => {
    try {
      const db = await ensureDb();
      const rawMetric = req.body?.metric;
      if (
        rawMetric !== 'passwordsGenerated' &&
        rawMetric !== 'randomPicks' &&
        rawMetric !== 'translationsDone' &&
        rawMetric !== 'quotesCopied'
      ) {
        res.status(400).json({ error: 'Invalid stat metric.' });
        return;
      }
      const metric: 'passwordsGenerated' | 'randomPicks' | 'translationsDone' | 'quotesCopied' =
        rawMetric;
      db.stats[metric] += 1;
      await persistDb(db);
      res.json(db.stats);
    } catch {
      res.status(500).json({ error: 'Failed to record usage metric.' });
    }
  });

  app.post('/api/stats/reset', async (_req: Request, res: Response) => {
    try {
      const db = await ensureDb();
      db.stats = {
        remindersCompletedTotal: 0,
        passwordsGenerated: 0,
        randomPicks: 0,
        translationsDone: 0,
        quotesCopied: 0,
      };
      db.translationHistory = [];
      await persistDb(db);
      res.json({ stats: db.stats, translationHistory: db.translationHistory });
    } catch {
      res.status(500).json({ error: 'Failed to reset statistics.' });
    }
  });

  app.post('/api/translate', async (req: Request, res: Response) => {
    try {
      const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const sourceLang =
        typeof req.body?.sourceLang === 'string' ? req.body.sourceLang.trim() : 'Auto Detect';
      const targetLang =
        typeof req.body?.targetLang === 'string' ? req.body.targetLang.trim() : '';

      if (text.length < 1 || text.length > 2000) {
        res.status(400).json({ error: 'Enter between 1 and 2000 characters to translate.' });
        return;
      }
      if (!targetLang || targetLang.length > 40) {
        res.status(400).json({ error: 'Please select a valid target language.' });
        return;
      }

      if (!ai) {
        res.status(503).json({
          error:
            'Translation service requires GEMINI_API_KEY in Settings > Secrets to process live translations.',
        });
        return;
      }

      const prompt = [
        `Translate the following text into ${targetLang}.`,
        sourceLang === 'Auto Detect'
          ? 'Detect the source language automatically.'
          : `The source language is ${sourceLang}.`,
        'Preserve natural tone, formatting, and punctuation.',
        'Provide a brief romanization/pronunciation guide only if the target script is non-Latin (otherwise empty string).',
        '',
        `Text:\n"""\n${text}\n"""`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              translatedText: {
                type: Type.STRING,
                description: 'The accurate natural translation.',
              },
              detectedSourceLanguage: {
                type: Type.STRING,
                description: 'The detected or confirmed source language name in English.',
              },
              pronunciation: {
                type: Type.STRING,
                description: 'Latin phonetic reading if non-Latin target script, else empty string.',
              },
            },
            required: ['translatedText', 'detectedSourceLanguage', 'pronunciation'],
          },
        },
      });

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson) as {
        translatedText?: string;
        detectedSourceLanguage?: string;
        pronunciation?: string;
      };

      const translatedText = (parsed.translatedText ?? '').trim();
      if (!translatedText) {
        res.status(502).json({ error: 'Translation returned empty output. Please try again.' });
        return;
      }

      const db = await ensureDb();
      const record = {
        id: `tr_${crypto.randomUUID().slice(0, 10)}`,
        sourceText: text,
        translatedText,
        sourceLang: parsed.detectedSourceLanguage || sourceLang,
        targetLang,
        pronunciation: (parsed.pronunciation ?? '').trim(),
        createdAt: new Date().toISOString(),
      };
      db.translationHistory.unshift(record);
      if (db.translationHistory.length > 20) {
        db.translationHistory = db.translationHistory.slice(0, 20);
      }
      db.stats.translationsDone += 1;
      await persistDb(db);

      res.json({ record, stats: db.stats });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Translation failed.';
      res.status(500).json({ error: msg });
    }
  });

  app.delete('/api/translate/:id', async (req: Request, res: Response) => {
    try {
      const db = await ensureDb();
      db.translationHistory = db.translationHistory.filter((t) => t.id !== req.params.id);
      await persistDb(db);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to delete translation record.' });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LIFE APP server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
