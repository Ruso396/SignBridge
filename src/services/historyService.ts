import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

import type { HistoryEntry, TextLanguage } from '@/types/sign';

const DB_NAME = 'signbridge.db';
const WEB_STORAGE_KEY = 'signbridge.history.v1';
const MAX_HISTORY_ROWS = 100;

type WebStorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

type HistoryRow = {
  id: number;
  sourceText: string;
  language: string;
  signLabels: string;
  supportedCount: number;
  unsupportedCount: number;
  createdAt: number;
};

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

function getWebStorage(): WebStorageLike | null {
  if (Platform.OS !== 'web') {
    return null;
  }

  return (globalThis as typeof globalThis & { localStorage?: WebStorageLike }).localStorage ?? null;
}

function parseSignLabels(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function normalizeLanguage(value: string): TextLanguage {
  return value === 'ta' ? 'ta' : 'en';
}

async function getDatabase() {
  if (!databasePromise) {
    databasePromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS translation_history (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          source_text TEXT NOT NULL,
          language TEXT NOT NULL,
          sign_labels_json TEXT NOT NULL,
          supported_count INTEGER NOT NULL,
          unsupported_count INTEGER NOT NULL,
          created_at INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_translation_history_created_at
          ON translation_history (created_at DESC);
      `);
      return db;
    })();
  }

  return databasePromise;
}

function readWebHistory(): HistoryEntry[] {
  const storage = getWebStorage();
  if (!storage) {
    return [];
  }

  try {
    const raw = storage.getItem(WEB_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter((entry): entry is HistoryEntry => {
        return (
          typeof entry === 'object' &&
          entry !== null &&
          typeof entry.id === 'number' &&
          typeof entry.sourceText === 'string' &&
          typeof entry.createdAt === 'number'
        );
      })
      .map((entry) => ({
        ...entry,
        language: normalizeLanguage(String(entry.language)),
        signLabels: Array.isArray(entry.signLabels) ? entry.signLabels : [],
        supportedCount: Number(entry.supportedCount) || 0,
        unsupportedCount: Number(entry.unsupportedCount) || 0,
      }));
  } catch {
    return [];
  }
}

function writeWebHistory(entries: HistoryEntry[]) {
  const storage = getWebStorage();
  if (!storage) {
    return;
  }

  storage.setItem(WEB_STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_HISTORY_ROWS)));
}

export type AddHistoryInput = {
  sourceText: string;
  language: TextLanguage;
  signLabels: string[];
  supportedCount: number;
  unsupportedCount: number;
};

export async function addHistoryEntry(input: AddHistoryInput): Promise<HistoryEntry> {
  const createdAt = Date.now();

  if (Platform.OS === 'web') {
    const entry: HistoryEntry = {
      id: createdAt,
      sourceText: input.sourceText,
      language: input.language,
      signLabels: input.signLabels,
      supportedCount: input.supportedCount,
      unsupportedCount: input.unsupportedCount,
      createdAt,
    };

    writeWebHistory([entry, ...readWebHistory()]);
    return entry;
  }

  const db = await getDatabase();
  const result = await db.runAsync(
    `INSERT INTO translation_history
      (source_text, language, sign_labels_json, supported_count, unsupported_count, created_at)
      VALUES (?, ?, ?, ?, ?, ?)`,
    input.sourceText,
    input.language,
    JSON.stringify(input.signLabels),
    input.supportedCount,
    input.unsupportedCount,
    createdAt
  );

  await db.runAsync(
    `DELETE FROM translation_history
     WHERE id NOT IN (
       SELECT id FROM translation_history ORDER BY created_at DESC LIMIT ?
     )`,
    MAX_HISTORY_ROWS
  );

  return {
    id: result.lastInsertRowId,
    sourceText: input.sourceText,
    language: input.language,
    signLabels: input.signLabels,
    supportedCount: input.supportedCount,
    unsupportedCount: input.unsupportedCount,
    createdAt,
  };
}

export async function getRecentHistory(limit = 15): Promise<HistoryEntry[]> {
  if (Platform.OS === 'web') {
    return readWebHistory().slice(0, limit);
  }

  const db = await getDatabase();
  const rows = await db.getAllAsync<HistoryRow>(
    `SELECT
       id,
       source_text AS sourceText,
       language,
       sign_labels_json AS signLabels,
       supported_count AS supportedCount,
       unsupported_count AS unsupportedCount,
       created_at AS createdAt
     FROM translation_history
     ORDER BY created_at DESC
     LIMIT ?`,
    limit
  );

  return rows.map((row) => ({
    id: row.id,
    sourceText: row.sourceText,
    language: normalizeLanguage(row.language),
    signLabels: parseSignLabels(row.signLabels),
    supportedCount: row.supportedCount,
    unsupportedCount: row.unsupportedCount,
    createdAt: row.createdAt,
  }));
}

export async function clearHistory(): Promise<void> {
  if (Platform.OS === 'web') {
    const storage = getWebStorage();
    storage?.removeItem(WEB_STORAGE_KEY);
    return;
  }

  const db = await getDatabase();
  await db.runAsync('DELETE FROM translation_history');
}

export async function deleteHistoryEntry(id: number): Promise<void> {
  if (Platform.OS === 'web') {
    writeWebHistory(readWebHistory().filter((entry) => entry.id !== id));
    return;
  }

  const db = await getDatabase();
  await db.runAsync('DELETE FROM translation_history WHERE id = ?', id);
}
