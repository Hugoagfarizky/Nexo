import { describe, expect, it } from 'vitest';
import {
  addTag,
  checklistProgress,
  createItem,
  createNote,
  dropBlankItems,
  insertItem,
  isNoteEmpty,
  patchNote,
  removeTag,
} from './notes';

const T0 = '2026-12-01T10:00:00.000Z';
const T1 = '2026-12-01T11:00:00.000Z';

describe('notes', () => {
  it('treats a note with only tags as empty', () => {
    const note = { ...createNote(T0, ['kerja']), checklist: [createItem('  ')] };
    expect(isNoteEmpty(note)).toBe(true);
    expect(isNoteEmpty({ ...note, body: 'isi' })).toBe(false);
  });

  it('inserts an item after another, or at the end', () => {
    const a = createItem('a');
    const b = createItem('b');
    const c = createItem('c');
    let note = insertItem(insertItem(createNote(T0), a), b);
    note = insertItem(note, c, a.id);
    expect(note.checklist.map((i) => i.text)).toEqual(['a', 'c', 'b']);
  });

  it('stamps updatedAt only when the note changed', () => {
    const note = createNote(T0);
    const notes = [note];
    expect(patchNote(notes, note.id, (n) => n, T1)[0].updatedAt).toBe(T0);
    expect(patchNote(notes, note.id, (n) => ({ ...n, title: 'x' }), T1)[0].updatedAt).toBe(T1);
  });

  it('normalizes tags and ignores duplicates', () => {
    let note = addTag(createNote(T0), '  #Kerja ');
    note = addTag(note, 'kerja');
    note = addTag(note, '   ');
    expect(note.tags).toEqual(['kerja']);
    expect(removeTag(note, 'kerja').tags).toEqual([]);
    expect(removeTag(note, 'lain')).toBe(note);
  });

  it('counts progress over non-blank items only', () => {
    const note = {
      ...createNote(T0),
      checklist: [
        { id: '1', text: 'a', done: true },
        { id: '2', text: 'b', done: false },
        { id: '3', text: '', done: false },
      ],
    };
    expect(checklistProgress(note)).toEqual({ done: 1, total: 2 });
    expect(dropBlankItems(note).checklist).toHaveLength(2);
  });
});
