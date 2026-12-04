import { X } from 'lucide-react';
import { useState } from 'react';
import type { Note } from '../types/note';
import { MAX_TAG_LENGTH } from '../lib/tags';
import { useNotesStore } from '../store/useNotesStore';

interface TagInputProps {
  note: Note;
  /** Tags used elsewhere, offered as suggestions. */
  knownTags: string[];
}

export function TagInput({ note, knownTags }: TagInputProps) {
  const addTag = useNotesStore((s) => s.addTag);
  const removeTag = useNotesStore((s) => s.removeTag);
  const [draft, setDraft] = useState('');

  const commit = () => {
    if (draft.trim()) addTag(note.id, draft);
    setDraft('');
  };

  return (
    <section aria-label="Tag" className="mt-6 flex flex-wrap items-center gap-1.5">
      {note.tags.map((tag) => (
        <span
          key={tag}
          className="flex h-7 items-center gap-1 rounded-lg bg-accent-tint pr-1 pl-2.5 text-[12.5px] text-accent-deep"
        >
          {tag}
          <button
            type="button"
            onClick={() => removeTag(note.id, tag)}
            aria-label={`Lepas tag ${tag}`}
            className="grid size-5 place-items-center rounded-md hover:bg-accent-soft/40"
          >
            <X size={12} aria-hidden="true" />
          </button>
        </span>
      ))}
      <input
        value={draft}
        list="nexo-known-tags"
        maxLength={MAX_TAG_LENGTH + 1}
        onChange={(e) => {
          const value = e.target.value;
          if (value.endsWith(',')) {
            addTag(note.id, value.slice(0, -1));
            setDraft('');
          } else {
            setDraft(value);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commit();
          } else if (e.key === 'Backspace' && draft === '' && note.tags.length > 0) {
            removeTag(note.id, note.tags[note.tags.length - 1]);
          }
        }}
        onBlur={commit}
        placeholder={note.tags.length ? 'Tag lain' : 'Tambah tag'}
        aria-label="Tambah tag"
        className="h-7 w-28 rounded-lg bg-transparent px-2 text-[12.5px] text-ink outline-none focus:bg-hover"
      />
      <datalist id="nexo-known-tags">
        {knownTags
          .filter((tag) => !note.tags.includes(tag))
          .map((tag) => (
            <option key={tag} value={tag} />
          ))}
      </datalist>
    </section>
  );
}
