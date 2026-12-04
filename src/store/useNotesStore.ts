import { create } from 'zustand';
import type { Note } from '../types/note';
import * as ops from '../lib/notes';
import { loadData, saveData } from '../lib/storage';

export const SAVE_DELAY_MS = 400;

type Status = 'loading' | 'ready' | 'error';

interface NotesState {
  notes: Note[];
  status: Status;
  saveFailed: boolean;
  selectedId: string | null;
  activeTag: string | null;
  query: string;

  load: () => Promise<void>;
  createNote: () => string;
  selectNote: (id: string | null) => void;
  updateNote: (id: string, patch: Partial<Pick<Note, 'title' | 'body'>>) => void;
  deleteNote: (id: string) => void;
  addItem: (noteId: string, afterId?: string) => string;
  updateItemText: (noteId: string, itemId: string, text: string) => void;
  toggleItem: (noteId: string, itemId: string) => void;
  removeItem: (noteId: string, itemId: string) => void;
  addTag: (noteId: string, raw: string) => void;
  removeTag: (noteId: string, tag: string) => void;
  setActiveTag: (tag: string | null) => void;
  setQuery: (query: string) => void;
}

const now = () => new Date().toISOString();

/**
 * Leaving a note tidies it: an empty note is dropped and blank checklist
 * items are removed. Neither counts as an edit, so `updatedAt` stays.
 */
function tidyLeaving(notes: Note[], id: string | null): Note[] {
  if (!id) return notes;
  const note = notes.find((n) => n.id === id);
  if (!note) return notes;
  if (ops.isNoteEmpty(note)) return notes.filter((n) => n.id !== id);
  const tidy = ops.dropBlankItems(note);
  return tidy === note ? notes : notes.map((n) => (n.id === id ? tidy : n));
}

/** Clears the tag filter once no note carries that tag any more. */
function keepTag(notes: Note[], tag: string | null): string | null {
  return tag && notes.some((n) => n.tags.includes(tag)) ? tag : null;
}

export const useNotesStore = create<NotesState>()((set, get) => {
  const edit = (id: string, change: (note: Note) => Note) =>
    set((s) => ({ notes: ops.patchNote(s.notes, id, change, now()) }));

  return {
    notes: [],
    status: 'loading',
    saveFailed: false,
    selectedId: null,
    activeTag: null,
    query: '',

    load: async () => {
      try {
        const data = await loadData();
        set({ notes: data.notes, status: 'ready' });
      } catch (error) {
        console.error('Nexo: gagal memuat data', error);
        set({ status: 'error' });
      }
    },

    createNote: () => {
      const { notes, selectedId, activeTag } = get();
      const note = ops.createNote(now(), activeTag ? [activeTag] : []);
      set({ notes: [note, ...tidyLeaving(notes, selectedId)], selectedId: note.id, query: '' });
      return note.id;
    },

    selectNote: (id) => {
      const { notes, selectedId, activeTag } = get();
      if (id === selectedId) return;
      const next = tidyLeaving(notes, selectedId);
      set({ notes: next, selectedId: id, activeTag: keepTag(next, activeTag) });
    },

    updateNote: (id, patch) => edit(id, (note) => ({ ...note, ...patch })),

    deleteNote: (id) =>
      set((s) => {
        const notes = s.notes.filter((n) => n.id !== id);
        return {
          notes,
          selectedId: s.selectedId === id ? null : s.selectedId,
          activeTag: keepTag(notes, s.activeTag),
        };
      }),

    addItem: (noteId, afterId) => {
      const item = ops.createItem();
      edit(noteId, (note) => ops.insertItem(note, item, afterId));
      return item.id;
    },

    updateItemText: (noteId, itemId, text) => edit(noteId, (note) => ops.updateItem(note, itemId, { text })),

    toggleItem: (noteId, itemId) =>
      edit(noteId, (note) => {
        const item = note.checklist.find((i) => i.id === itemId);
        return item ? ops.updateItem(note, itemId, { done: !item.done }) : note;
      }),

    removeItem: (noteId, itemId) => edit(noteId, (note) => ops.removeItem(note, itemId)),

    addTag: (noteId, raw) => edit(noteId, (note) => ops.addTag(note, raw)),

    removeTag: (noteId, tag) => edit(noteId, (note) => ops.removeTag(note, tag)),

    setActiveTag: (tag) => {
      const { notes, selectedId } = get();
      const next = tidyLeaving(notes, selectedId);
      const selectedStillShown = next.some((n) => n.id === selectedId && (!tag || n.tags.includes(tag)));
      set({ notes: next, activeTag: tag, selectedId: selectedStillShown ? selectedId : null });
    },

    setQuery: (query) => set({ query }),
  };
});

/* ---------- Autosave ---------- */

let saveTimer: ReturnType<typeof setTimeout> | null = null;

export async function flushSave(): Promise<void> {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  const { notes, status } = useNotesStore.getState();
  if (status !== 'ready') return;
  try {
    await saveData({ version: 1, notes });
    if (useNotesStore.getState().saveFailed) useNotesStore.setState({ saveFailed: false });
  } catch (error) {
    console.error('Nexo: gagal menyimpan', error);
    useNotesStore.setState({ saveFailed: true });
  }
}

useNotesStore.subscribe((state, prev) => {
  // Loading replaces the notes too; only edits made after that are saved.
  if (prev.status !== 'ready' || state.notes === prev.notes) return;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => void flushSave(), SAVE_DELAY_MS);
});
