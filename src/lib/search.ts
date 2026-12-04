import type { Note } from '../types/note';

export interface NoteFilter {
  tag: string | null;
  query: string;
}

function matches(note: Note, query: string): boolean {
  return (
    note.title.toLowerCase().includes(query) ||
    note.body.toLowerCase().includes(query) ||
    note.checklist.some((item) => item.text.toLowerCase().includes(query))
  );
}

/** Notes in the current view, most recently changed first. */
export function visibleNotes(notes: Note[], { tag, query }: NoteFilter): Note[] {
  const q = query.trim().toLowerCase();
  return notes
    .filter((note) => (!tag || note.tags.includes(tag)) && (!q || matches(note, q)))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
