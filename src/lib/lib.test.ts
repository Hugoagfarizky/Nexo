import { describe, expect, it } from 'vitest';
import type { Note } from '../types/note';
import { sanitizeData } from './data';
import { visibleNotes } from './search';
import { collectTags, normalizeTag } from './tags';
import { formatRelative } from './time';

const note = (id: string, updatedAt: string, extra: Partial<Note> = {}): Note => ({
  id,
  title: '',
  body: '',
  checklist: [],
  tags: [],
  createdAt: updatedAt,
  updatedAt,
  ...extra,
});

describe('search', () => {
  const notes = [
    note('a', '2026-12-01T10:00:00Z', { title: 'Belajar Rust', tags: ['kerja'] }),
    note('b', '2026-12-03T10:00:00Z', { body: 'beli kopi', tags: ['pribadi'] }),
    note('c', '2026-12-02T10:00:00Z', { checklist: [{ id: '1', text: 'Kirim RUST report', done: false }] }),
  ];

  it('sorts newest first', () => {
    expect(visibleNotes(notes, { tag: null, query: '' }).map((n) => n.id)).toEqual(['b', 'c', 'a']);
  });

  it('matches title, body and checklist, case-insensitively', () => {
    expect(visibleNotes(notes, { tag: null, query: 'rust' }).map((n) => n.id)).toEqual(['c', 'a']);
    expect(visibleNotes(notes, { tag: null, query: ' KOPI ' }).map((n) => n.id)).toEqual(['b']);
  });

  it('filters by tag and query together', () => {
    expect(visibleNotes(notes, { tag: 'kerja', query: 'rust' }).map((n) => n.id)).toEqual(['a']);
  });
});

describe('tags', () => {
  it('normalizes', () => {
    expect(normalizeTag('##  Ide   Baru ')).toBe('ide baru');
    expect(normalizeTag('x'.repeat(40))).toHaveLength(24);
  });

  it('counts tags across notes, sorted by name', () => {
    const notes = [note('a', 'x', { tags: ['kerja', 'ide'] }), note('b', 'x', { tags: ['kerja'] })];
    expect(collectTags(notes)).toEqual([
      { name: 'ide', count: 1 },
      { name: 'kerja', count: 2 },
    ]);
  });
});

describe('sanitizeData', () => {
  it('falls back to empty data for junk', () => {
    expect(sanitizeData(null)).toEqual({ version: 1, notes: [] });
    expect(sanitizeData({ notes: 'x' })).toEqual({ version: 1, notes: [] });
  });

  it('keeps usable notes and repairs fields', () => {
    const data = sanitizeData(
      {
        version: 1,
        notes: [
          { id: 'a', title: 'Halo', tags: ['Kerja', 'kerja', 3], checklist: [{ id: 'i', text: 'x', done: 1 }, {}] },
          { title: 'tanpa id' },
          { id: 'a', title: 'duplikat' },
        ],
      },
      'NOW',
    );
    expect(data.notes).toHaveLength(1);
    expect(data.notes[0]).toEqual({
      id: 'a',
      title: 'Halo',
      body: '',
      checklist: [{ id: 'i', text: 'x', done: false }],
      tags: ['kerja'],
      createdAt: 'NOW',
      updatedAt: 'NOW',
    });
  });
});

describe('formatRelative', () => {
  const now = new Date(2026, 11, 4, 15, 0);
  const at = (d: Date) => d.toISOString();

  it('uses words for recent times', () => {
    expect(formatRelative(at(new Date(2026, 11, 4, 14, 59, 40)), now)).toBe('baru saja');
    expect(formatRelative(at(new Date(2026, 11, 4, 14, 55)), now)).toBe('5 menit lalu');
    expect(formatRelative(at(new Date(2026, 11, 4, 12, 0)), now)).toBe('3 jam lalu');
    expect(formatRelative(at(new Date(2026, 11, 3, 23, 0)), now)).toBe('kemarin');
    expect(formatRelative(at(new Date(2026, 11, 1, 9, 0)), now)).toBe('3 hari lalu');
  });

  it('uses a date for older times', () => {
    expect(formatRelative(at(new Date(2026, 10, 12, 9, 0)), now)).toBe('12 Nov');
    expect(formatRelative(at(new Date(2025, 10, 12, 9, 0)), now)).toBe('12 Nov 2025');
  });
});
