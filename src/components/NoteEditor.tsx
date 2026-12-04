import { Trash2, X } from 'lucide-react';
import { type ReactNode, useLayoutEffect, useRef, useState } from 'react';
import type { Note } from '../types/note';
import { isNoteEmpty } from '../lib/notes';
import { formatRelative } from '../lib/time';
import { useNotesStore } from '../store/useNotesStore';
import { Checklist } from './Checklist';
import { ConfirmDialog } from './ConfirmDialog';
import { TagInput } from './TagInput';

interface NoteEditorProps {
  note: Note;
  knownTags: string[];
  now: Date;
  onClose: () => void;
}

export function NoteEditor({ note, knownTags, now, onClose }: NoteEditorProps) {
  const updateNote = useNotesStore((s) => s.updateNote);
  const deleteNote = useNotesStore((s) => s.deleteNote);
  const [confirming, setConfirming] = useState(false);
  const body = useRef<HTMLTextAreaElement>(null);

  // Grow the body with its text instead of scrolling inside it.
  useLayoutEffect(() => {
    const el = body.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [note.body]);

  return (
    <aside
      aria-label="Editor catatan"
      className="editor-enter flex w-[clamp(360px,40vw,500px)] shrink-0 flex-col border-l border-line bg-bg"
    >
      <div className="flex items-center justify-end gap-1 px-4 pt-3">
        <IconButton label="Hapus catatan" onClick={() => setConfirming(true)} danger>
          <Trash2 size={16} aria-hidden="true" />
        </IconButton>
        <IconButton label="Tutup (Esc)" onClick={onClose}>
          <X size={17} aria-hidden="true" />
        </IconButton>
      </div>

      <div className="nexo-scroll min-h-0 flex-1 overflow-y-auto px-8 pt-2 pb-10">
        <input
          value={note.title}
          autoFocus={isNoteEmpty(note)}
          onChange={(e) => updateNote(note.id, { title: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              body.current?.focus();
            }
          }}
          placeholder="Judul"
          aria-label="Judul catatan"
          className="font-display w-full bg-transparent text-[22px] leading-tight font-semibold tracking-[-0.01em] text-ink outline-none"
        />
        <textarea
          ref={body}
          value={note.body}
          onChange={(e) => updateNote(note.id, { body: e.target.value })}
          rows={2}
          placeholder="Tulis apa yang ingin dikerjakan…"
          aria-label="Isi catatan"
          className="mt-3 block w-full resize-none overflow-hidden bg-transparent text-[14px] leading-[1.6] text-ink outline-none"
        />
        <Checklist note={note} />
        <TagInput note={note} knownTags={knownTags} />
      </div>

      <footer className="border-t border-line px-8 py-2.5 text-[12px] text-muted">
        Diubah {formatRelative(note.updatedAt, now)}, tersimpan otomatis
      </footer>

      <ConfirmDialog
        open={confirming}
        title="Hapus catatan ini?"
        message="Catatan beserta checklist dan tag-nya akan hilang dan tidak bisa dikembalikan."
        confirmLabel="Hapus"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          deleteNote(note.id);
        }}
      />
    </aside>
  );
}

interface IconButtonProps {
  label: string;
  onClick: () => void;
  danger?: boolean;
  children: ReactNode;
}

function IconButton({ label, onClick, danger, children }: IconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`nexo-transition grid size-8 place-items-center rounded-lg text-muted hover:bg-hover ${
        danger ? 'hover:text-danger' : 'hover:text-ink'
      }`}
    >
      {children}
    </button>
  );
}
