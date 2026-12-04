import { beforeEach, describe, expect, it, vi } from 'vitest';

const saved: unknown[] = [];
vi.mock('../lib/storage', () => ({
  loadData: vi.fn(async () => ({ version: 1, notes: [] })),
  saveData: vi.fn(async (data: unknown) => {
    saved.push(data);
  }),
}));

const { useNotesStore, flushSave } = await import('./useNotesStore');
const store = () => useNotesStore.getState();

describe('useNotesStore', () => {
  beforeEach(async () => {
    useNotesStore.setState({ notes: [], status: 'loading', selectedId: null, activeTag: null, query: '' });
    await store().load();
    saved.length = 0;
  });

  it('drops a new note left empty', () => {
    const id = store().createNote();
    expect(store().selectedId).toBe(id);
    store().selectNote(null);
    expect(store().notes).toHaveLength(0);
  });

  it('keeps a note with text and removes its blank items on leave', () => {
    const id = store().createNote();
    store().updateNote(id, { title: 'Rencana' });
    store().addItem(id);
    store().selectNote(null);
    expect(store().notes).toHaveLength(1);
    expect(store().notes[0].checklist).toHaveLength(0);
  });

  it('gives a new note the active tag and clears the search', () => {
    const first = store().createNote();
    store().updateNote(first, { title: 'A' });
    store().addTag(first, 'kerja');
    store().setActiveTag('kerja');
    store().setQuery('abc');
    const id = store().createNote();
    const note = store().notes.find((n) => n.id === id);
    expect(note?.tags).toEqual(['kerja']);
    expect(store().query).toBe('');
  });

  it('clears the tag filter when its last note loses the tag', () => {
    const id = store().createNote();
    store().updateNote(id, { title: 'A' });
    store().addTag(id, 'ide');
    store().setActiveTag('ide');
    store().removeTag(id, 'ide');
    store().selectNote(null);
    expect(store().activeTag).toBeNull();
  });

  it('adds an item right after another', () => {
    const id = store().createNote();
    const a = store().addItem(id);
    store().addItem(id);
    const c = store().addItem(id, a);
    const items = store().notes[0].checklist.map((i) => i.id);
    expect(items.indexOf(c)).toBe(1);
  });

  it('saves edits but not the initial load', async () => {
    const id = store().createNote();
    store().updateNote(id, { title: 'Simpan saya' });
    await flushSave();
    expect(saved).toHaveLength(1);
    expect(JSON.stringify(saved[0])).toContain('Simpan saya');
  });
});
