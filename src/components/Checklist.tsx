import { Check, Plus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Note } from '../types/note';
import { checklistProgress } from '../lib/notes';
import { useNotesStore } from '../store/useNotesStore';

export function Checklist({ note }: { note: Note }) {
  const addItem = useNotesStore((s) => s.addItem);
  const updateItemText = useNotesStore((s) => s.updateItemText);
  const toggleItem = useNotesStore((s) => s.toggleItem);
  const removeItem = useNotesStore((s) => s.removeItem);

  const inputs = useRef(new Map<string, HTMLInputElement>());
  const [focusId, setFocusId] = useState<string | null>(null);

  // Focus an item once it exists in the DOM (after add, or after deleting the one below it).
  useEffect(() => {
    if (!focusId) return;
    const input = inputs.current.get(focusId);
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
    setFocusId(null);
  }, [focusId, note.checklist]);

  const { done, total } = checklistProgress(note);

  return (
    <section aria-label="Checklist" className="mt-6">
      {note.checklist.length > 0 && (
        <div className="mb-1 flex items-baseline justify-between">
          <h2 className="text-[12px] font-semibold text-muted">Checklist</h2>
          {total > 0 && (
            <span className="text-[12px] tabular-nums text-muted">
              {done} dari {total} selesai
            </span>
          )}
        </div>
      )}

      <ul>
        {note.checklist.map((item, index) => (
          <li key={item.id} className="group flex items-center gap-3 py-1">
            <button
              type="button"
              role="checkbox"
              aria-checked={item.done}
              aria-label={item.text ? `Tandai "${item.text}"` : 'Tandai item'}
              onClick={() => toggleItem(note.id, item.id)}
              className={`nexo-transition grid size-[18px] shrink-0 place-items-center rounded-full border-[1.5px] ${
                item.done ? 'border-accent bg-accent text-white' : 'border-line-strong hover:border-accent'
              }`}
            >
              {item.done && <Check size={12} strokeWidth={3} className="check-pop" aria-hidden="true" />}
            </button>
            <input
              ref={(el) => {
                if (el) inputs.current.set(item.id, el);
                else inputs.current.delete(item.id);
              }}
              value={item.text}
              onChange={(e) => updateItemText(note.id, item.id, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  setFocusId(addItem(note.id, item.id));
                } else if (e.key === 'Backspace' && item.text === '') {
                  e.preventDefault();
                  const previous = note.checklist[index - 1] ?? note.checklist[index + 1];
                  removeItem(note.id, item.id);
                  if (previous) setFocusId(previous.id);
                }
              }}
              placeholder="Item baru"
              aria-label="Teks item"
              className={`nexo-transition min-w-0 flex-1 bg-transparent py-1 text-[14px] outline-none ${
                item.done ? 'text-muted line-through decoration-muted/60' : 'text-ink'
              }`}
            />
            <button
              type="button"
              onClick={() => removeItem(note.id, item.id)}
              aria-label="Hapus item"
              className="nexo-transition grid size-6 shrink-0 place-items-center rounded-md text-muted opacity-0 group-hover:opacity-100 hover:bg-hover hover:text-ink focus-visible:opacity-100"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => setFocusId(addItem(note.id))}
        className="nexo-transition mt-1 flex h-8 items-center gap-3 rounded-md pr-2 text-[13px] text-muted hover:text-accent-strong"
      >
        <span className="grid size-[18px] place-items-center">
          <Plus size={15} aria-hidden="true" />
        </span>
        Tambah item
      </button>
    </section>
  );
}
