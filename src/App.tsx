import { NotebookPen, SearchX } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { EmptyState } from './components/EmptyState';
import { NoteCard } from './components/NoteCard';
import { NoteEditor } from './components/NoteEditor';
import { SearchBar } from './components/SearchBar';
import { Sidebar } from './components/Sidebar';
import { visibleNotes } from './lib/search';
import { collectTags } from './lib/tags';
import { flushSave, useNotesStore } from './store/useNotesStore';

/** Re-renders every minute so "5 menit lalu" stays true. */
function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

export default function App() {
  const notes = useNotesStore((s) => s.notes);
  const status = useNotesStore((s) => s.status);
  const saveFailed = useNotesStore((s) => s.saveFailed);
  const selectedId = useNotesStore((s) => s.selectedId);
  const activeTag = useNotesStore((s) => s.activeTag);
  const query = useNotesStore((s) => s.query);
  const { load, createNote, selectNote, setActiveTag, setQuery } = useNotesStore.getState();

  const searchRef = useRef<HTMLInputElement>(null);
  const now = useNow();

  const tags = useMemo(() => collectTags(notes), [notes]);
  const shown = useMemo(() => visibleNotes(notes, { tag: activeTag, query }), [notes, activeTag, query]);
  const selected = notes.find((n) => n.id === selectedId) ?? null;

  useEffect(() => {
    void load();
    const flush = () => void flushSave();
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, [load]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        createNote();
      } else if (mod && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      } else if (e.key === 'Escape' && !document.querySelector('dialog[open]')) {
        if (useNotesStore.getState().selectedId) selectNote(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [createNote, selectNote]);

  const heading = activeTag ? `#${activeTag}` : 'Semua catatan';

  return (
    <div className="flex h-full">
      <Sidebar
        total={notes.length}
        tags={tags}
        activeTag={activeTag}
        onSelectTag={setActiveTag}
        onCreate={createNote}
      />

      <main className="flex min-w-0 flex-1">
        <section aria-label={heading} className="flex min-w-0 flex-1 flex-col">
          <header className="flex flex-wrap items-center gap-x-6 gap-y-3 px-7 pt-6 pb-4">
            <h1 className="font-display min-w-0 truncate text-[22px] font-semibold tracking-[-0.015em] text-ink">
              {heading}
            </h1>
            <div className="ml-auto flex w-full max-w-[280px] justify-end">
              <SearchBar value={query} onChange={setQuery} inputRef={searchRef} />
            </div>
          </header>

          {status === 'error' && (
            <p role="alert" className="mx-7 mb-3 rounded-lg bg-danger-tint px-4 py-2.5 text-[13px] text-danger-ink">
              Data catatan tidak bisa dibaca. Perubahan tidak disimpan sampai Nexo dibuka ulang.
            </p>
          )}
          {saveFailed && (
            <p role="alert" className="mx-7 mb-3 rounded-lg bg-danger-tint px-4 py-2.5 text-[13px] text-danger-ink">
              Perubahan terakhir belum tersimpan. Nexo akan mencoba lagi saat kamu mengetik.
            </p>
          )}

          <div className="nexo-scroll min-h-0 flex-1 overflow-y-auto px-7 pb-8">
            {status !== 'ready' ? null : notes.length === 0 ? (
              <EmptyState
                icon={<NotebookPen size={22} aria-hidden="true" />}
                title="Belum ada yang dicatat."
                hint="Tulis hal pertama yang ingin kamu kerjakan."
                action={{ label: 'Catatan baru', onClick: createNote }}
              />
            ) : shown.length === 0 ? (
              <EmptyState
                icon={<SearchX size={22} aria-hidden="true" />}
                title="Tidak ada catatan yang cocok."
                hint={query ? `Tidak ada yang berisi “${query.trim()}”.` : undefined}
                action={{ label: 'Hapus pencarian', onClick: () => setQuery('') }}
              />
            ) : (
              <ul className="grid gap-2">
                {shown.map((note) => (
                  <li key={note.id}>
                    <NoteCard
                      note={note}
                      now={now}
                      active={note.id === selectedId}
                      onOpen={() => selectNote(note.id === selectedId ? null : note.id)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {selected && (
          <NoteEditor
            key={selected.id}
            note={selected}
            now={now}
            knownTags={tags.map((t) => t.name)}
            onClose={() => selectNote(null)}
          />
        )}
      </main>
    </div>
  );
}
