import type { ChecklistItem, Note } from '../types/note';
import { normalizeTag } from './tags';

export function newId(): string {
  return crypto.randomUUID();
}

export function createNote(now: string, tags: string[] = []): Note {
  return { id: newId(), title: '', body: '', checklist: [], tags: [...tags], createdAt: now, updatedAt: now };
}

export function createItem(text = ''): ChecklistItem {
  return { id: newId(), text, done: false };
}

/** A note with nothing typed in it (tags alone do not count). */
export function isNoteEmpty(note: Note): boolean {
  return !note.title.trim() && !note.body.trim() && note.checklist.every((item) => !item.text.trim());
}

/** Applies `change` to one note and stamps `updatedAt`, unless nothing changed. */
export function patchNote(notes: Note[], id: string, change: (note: Note) => Note, now: string): Note[] {
  return notes.map((note) => {
    if (note.id !== id) return note;
    const next = change(note);
    return next === note ? note : { ...next, updatedAt: now };
  });
}

export function insertItem(note: Note, item: ChecklistItem, afterId?: string): Note {
  const checklist = [...note.checklist];
  const index = afterId ? checklist.findIndex((i) => i.id === afterId) : -1;
  if (index === -1) checklist.push(item);
  else checklist.splice(index + 1, 0, item);
  return { ...note, checklist };
}

export function updateItem(note: Note, itemId: string, patch: Partial<Omit<ChecklistItem, 'id'>>): Note {
  return { ...note, checklist: note.checklist.map((i) => (i.id === itemId ? { ...i, ...patch } : i)) };
}

export function removeItem(note: Note, itemId: string): Note {
  return { ...note, checklist: note.checklist.filter((i) => i.id !== itemId) };
}

/** Drops checklist items left blank; returns the same note when there are none. */
export function dropBlankItems(note: Note): Note {
  const checklist = note.checklist.filter((i) => i.text.trim());
  return checklist.length === note.checklist.length ? note : { ...note, checklist };
}

export function addTag(note: Note, raw: string): Note {
  const tag = normalizeTag(raw);
  if (!tag || note.tags.includes(tag)) return note;
  return { ...note, tags: [...note.tags, tag] };
}

export function removeTag(note: Note, tag: string): Note {
  return note.tags.includes(tag) ? { ...note, tags: note.tags.filter((t) => t !== tag) } : note;
}

export function checklistProgress(note: Note): { done: number; total: number } {
  const items = note.checklist.filter((i) => i.text.trim());
  return { done: items.filter((i) => i.done).length, total: items.length };
}
