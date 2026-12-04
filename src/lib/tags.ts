import type { Note } from '../types/note';

export const MAX_TAG_LENGTH = 24;

export function normalizeTag(raw: string): string {
  return raw
    .trim()
    .replace(/^#+/, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .slice(0, MAX_TAG_LENGTH)
    .trim();
}

export function normalizeTags(raw: string[]): string[] {
  const out: string[] = [];
  for (const tag of raw) {
    const normalized = normalizeTag(tag);
    if (normalized && !out.includes(normalized)) out.push(normalized);
  }
  return out;
}

export interface TagCount {
  name: string;
  count: number;
}

/** Every tag in use with how many notes carry it, sorted by name. */
export function collectTags(notes: Note[]): TagCount[] {
  const counts = new Map<string, number>();
  for (const note of notes) {
    for (const tag of note.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name, 'id'));
}
