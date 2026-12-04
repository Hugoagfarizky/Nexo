import type { ChecklistItem, NexoData, Note } from '../types/note';
import { normalizeTags } from './tags';

export function createEmptyData(): NexoData {
  return { version: 1, notes: [] };
}

function record(raw: unknown): Record<string, unknown> | null {
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : null;
}

function text(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function sanitizeItem(raw: unknown): ChecklistItem | null {
  const r = record(raw);
  const id = r && text(r.id);
  if (!r || !id) return null;
  return { id, text: text(r.text), done: r.done === true };
}

function sanitizeNote(raw: unknown, now: string): Note | null {
  const r = record(raw);
  const id = r && text(r.id);
  if (!r || !id) return null;
  const createdAt = text(r.createdAt, now);
  return {
    id,
    title: text(r.title),
    body: text(r.body),
    checklist: Array.isArray(r.checklist)
      ? r.checklist.map(sanitizeItem).filter((i): i is ChecklistItem => i !== null)
      : [],
    tags: Array.isArray(r.tags) ? normalizeTags(r.tags.filter((t): t is string => typeof t === 'string')) : [],
    createdAt,
    updatedAt: text(r.updatedAt, createdAt),
  };
}

/** Turns whatever was stored into valid version-1 data, keeping every usable note. */
export function sanitizeData(raw: unknown, now = new Date().toISOString()): NexoData {
  const r = record(raw);
  if (!r || !Array.isArray(r.notes)) return createEmptyData();
  const seen = new Set<string>();
  const notes = r.notes
    .map((n) => sanitizeNote(n, now))
    .filter((n): n is Note => n !== null && !seen.has(n.id) && Boolean(seen.add(n.id)));
  return { version: 1, notes };
}
